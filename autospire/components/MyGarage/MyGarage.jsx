"use client";

import { useEffect, useState } from "react";
import Icon from "@/components/Icon/Icon";
import ConfirmModal from "@/components/ConfirmModal/ConfirmModal";
import { garages } from "@/lib/data";
import { garagePhone } from "@/lib/bookData";
import { loadBookings } from "@/lib/bookingStore";
import styles from "./MyGarage.module.css";

const SAVED_KEY = "karevo.savedGarages.v1";
const FAV_KEY = "karevo.favouriteGarages.v1";
const STARTER_SAVED = [1, 3];
const STARTER_FAVS = [1];

function loadIds(key, fallback) {
  try {
    const stored = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(stored)) return stored;
  } catch {}
  return fallback;
}

function storeIds(key, ids) {
  try {
    localStorage.setItem(key, JSON.stringify(ids));
  } catch {}
}

/* ---------- AMAZON-STYLE FAVOURITE WISH-LIST ROW ---------- */
function FavouriteListItem({ garage, times, saved, onSave, onRemoveFav }) {
  const photo = `url(/images/garage-${garage.id}.jpg), linear-gradient(135deg,#2a5aa0,#0a2342)`;

  return (
    <article className={styles.favRow}>
      {/* Left: Thumbnail */}
      <div className={styles.favThumb} style={{ backgroundImage: photo }}>
        {garage.premium && <span className={styles.favBadge}>Premium</span>}
      </div>

      {/* Middle: Workshop Info */}
      <div className={styles.favMain}>
        <div className={styles.favTitleLine}>
          <h3>{garage.name}</h3>
          <span className={styles.verified}>
            <Icon name="check" size={12} sw={3} /> Verified
          </span>
          {times > 0 && <span className={styles.favBookedTag}>Booked {times}×</span>}
        </div>

        <div className={styles.favMeta}>
          <span>
            <Icon name="star" size={14} fill="#f5a623" sw={0} />
            <b>{garage.rating}</b> ({garage.reviews} reviews)
          </span>
          <span>
            <Icon name="pin" size={13} fill="currentColor" sw={0} />
            {garage.area} · {garage.distanceKm} km
          </span>
          <span className={styles.favSlot}>
            <Icon name="calendar" size={14} sw={1.8} />
            Next slot: <b>{garage.nextSlot}</b>
          </span>
        </div>

        <div className={styles.favChips}>
          {garage.brands.slice(0, 5).map((brand) => (
            <span key={brand}>{brand}</span>
          ))}
        </div>
      </div>

      {/* Right: Price & Instant Actions */}
      <div className={styles.favRight}>
        <div className={styles.favPrice}>
          <small>Starting from</small>
          <b>AED {garage.from}</b>
        </div>

        <div className={styles.favActions}>
          <a href={`/book?garage=${garage.id}`} className={styles.favBookBtn}>
            Book Now
          </a>
          <a href="/my-quotes" className={styles.favQuoteBtn}>
            Quote
          </a>
          <a
            href={`tel:${garagePhone(garage)}`}
            className={styles.favIconBtn}
            aria-label={`Call ${garage.name}`}
            title="Call garage"
          >
            <Icon name="phone" size={16} sw={1.9} />
          </a>
          <button
            type="button"
            className={styles.favRemoveBtn}
            onClick={onRemoveFav}
            aria-label={`Remove ${garage.name} from Favourites`}
            title="Remove from Favourites"
          >
            ✕
          </button>
        </div>

        {!saved && (
          <button type="button" className={styles.favSaveLink} onClick={onSave}>
            + Also add to Saved Garages
          </button>
        )}
      </div>
    </article>
  );
}

/* ---------- STANDARD GARAGE CARD ---------- */
function GarageCard({ garage, times, saved, favourite, onSave, onRemove, onToggleFavourite }) {
  const photo = `url(/images/garage-${garage.id}.jpg), linear-gradient(135deg,#2a5aa0,#0a2342)`;

  return (
    <article className={`${styles.card} ${favourite ? styles.cardFavourite : ""}`}>
      <div className={styles.photo} style={{ backgroundImage: photo }}>
        {garage.premium && <span className={styles.premium}>Premium</span>}
        {times > 0 && <span className={styles.used}>Booked {times}×</span>}

        <button
          type="button"
          className={`${styles.favBtn} ${favourite ? styles.favBtnActive : ""}`}
          onClick={onToggleFavourite}
          aria-pressed={favourite}
          aria-label={favourite ? `Remove ${garage.name} from Favourites` : `Add ${garage.name} to Favourites`}
        >
          <span className={styles.heartIcon}>{favourite ? "♥" : "♡"}</span>
          <span>{favourite ? "In Favourites" : "Add to Favourites"}</span>
        </button>
      </div>

      <div className={styles.body}>
        <div className={styles.nameRow}>
          <h3>{garage.name}</h3>
          <span className={styles.verified}>
            <Icon name="check" size={13} sw={3} /> Verified
          </span>
        </div>

        <div className={styles.meta}>
          <span>
            <Icon name="star" size={15} fill="#f5a623" sw={0} /> <b>{garage.rating}</b> ({garage.reviews} reviews)
          </span>
          <span>
            <Icon name="pin" size={14} fill="currentColor" sw={0} /> {garage.area} · {garage.distanceKm} km
          </span>
        </div>

        <div className={styles.chips}>
          {garage.brands.slice(0, 4).map((brand) => (
            <span key={brand}>{brand}</span>
          ))}
        </div>

        <ul className={styles.facts}>
          <li>
            <Icon name="calendar" size={16} sw={1.7} /> Next slot: {garage.nextSlot}
          </li>
          <li>
            <Icon name="rta" size={16} sw={1.7} /> Warranty {garage.warranty}
          </li>
          <li>
            <Icon name="car" size={16} sw={1.7} /> {garage.collection ? "Pickup & drop-off" : "Visit the garage"}
          </li>
        </ul>

        <div className={styles.price}>
          From <b>AED {garage.from}</b>
        </div>

        <div className={styles.actions}>
          <a href={`/book?garage=${garage.id}`} className={styles.primary}>
            Book
          </a>
          <a href="/my-quotes" className={styles.outline}>
            Request quote
          </a>
          <a href={`tel:${garagePhone(garage)}`} className={styles.callBtn} aria-label={`Call ${garage.name}`}>
            <Icon name="phone" size={18} sw={1.8} />
          </a>
        </div>

        {saved ? (
          <button type="button" className={styles.linkBtn} onClick={onRemove}>
            Remove from My Garage
          </button>
        ) : (
          <button type="button" className={styles.saveBtn} onClick={onSave}>
            + Save to My Garage
          </button>
        )}
      </div>
    </article>
  );
}

/* ---------- THE PAGE ---------- */
export default function MyGarage() {
  const [ready, setReady] = useState(false);
  const [savedIds, setSavedIds] = useState([]);
  const [favIds, setFavIds] = useState([]);
  const [usage, setUsage] = useState({});
  const [search, setSearch] = useState("");
  const [pendingRemoveFav, setPendingRemoveFav] = useState(null);

  useEffect(() => {
    setSavedIds(loadIds(SAVED_KEY, STARTER_SAVED));
    setFavIds(loadIds(FAV_KEY, STARTER_FAVS));

    const counts = {};
    loadBookings().forEach((booking) => {
      counts[booking.garage] = (counts[booking.garage] || 0) + 1;
    });
    setUsage(counts);

    setReady(true);
  }, []);

  function save(id) {
    if (savedIds.includes(id)) return;
    const next = [...savedIds, id];
    setSavedIds(next);
    storeIds(SAVED_KEY, next);
  }

  function remove(id) {
    const next = savedIds.filter((x) => x !== id);
    setSavedIds(next);
    storeIds(SAVED_KEY, next);
  }

  function handleToggleFavourite(garage) {
    const exists = favIds.includes(garage.id);
    if (exists) {
      setPendingRemoveFav(garage);
      return;
    }
    const next = [garage.id, ...favIds];
    setFavIds(next);
    storeIds(FAV_KEY, next);
  }

  function confirmRemoveFavourite() {
    if (!pendingRemoveFav) return;
    const next = favIds.filter((x) => x !== pendingRemoveFav.id);
    setFavIds(next);
    storeIds(FAV_KEY, next);
    setPendingRemoveFav(null);
  }

  const favourites = favIds
    .map((id) => garages.find((g) => g.id === id))
    .filter(Boolean);
  const saved = garages.filter((g) => savedIds.includes(g.id));

  const text = search.trim().toLowerCase();
  const others = garages
    .filter((g) => !savedIds.includes(g.id))
    .filter(
      (g) =>
        !text ||
        [g.name, g.area, g.emirate, ...g.offers, ...g.brands]
          .join(" ")
          .toLowerCase()
          .includes(text)
    )
    .sort((a, b) => (usage[b.name] || 0) - (usage[a.name] || 0));

  const garagesUsed = garages.filter((g) => usage[g.name]).length;
  const totalBookings = Object.values(usage).reduce((sum, n) => sum + n, 0);

  return (
    <>
      <section className={styles.banner}>
        <h1>My Garage</h1>
        <p>Your favourite and saved garages, ready to book in one tap.</p>
      </section>

      <div className={styles.page}>
        {/* ---------- 4 NUMBERS ---------- */}
        <div className={styles.stats}>
          <div className={styles.stat}>
            <span className={`${styles.statIcon} ${styles.favStatIcon}`}>
              <Icon name="star" size={26} sw={1.6} />
            </span>
            <div>
              <b>{ready ? favourites.length : "–"}</b>
              <small>Favourite garages</small>
            </div>
          </div>
          <div className={styles.stat}>
            <span className={styles.statIcon}>
              <Icon name="garage" size={26} sw={1.6} />
            </span>
            <div>
              <b>{ready ? saved.length : "–"}</b>
              <small>Saved garages</small>
            </div>
          </div>
          <div className={styles.stat}>
            <span className={styles.statIcon}>
              <Icon name="check" size={26} sw={2} />
            </span>
            <div>
              <b>{ready ? garagesUsed : "–"}</b>
              <small>Garages you have used</small>
            </div>
          </div>
          <div className={styles.stat}>
            <span className={styles.statIcon}>
              <Icon name="calendar" size={26} sw={1.6} />
            </span>
            <div>
              <b>{ready ? totalBookings : "–"}</b>
              <small>Total bookings</small>
            </div>
          </div>
        </div>

        {/* ---------- REDESIGNED AMAZON UK-STYLE FAVOURITES LIST ---------- */}
        <section className={`${styles.section} ${styles.favPanel}`}>
          <div className={styles.favHeader}>
            <div className={styles.favHeaderLeft}>
              <span className={styles.favHeaderHeart} aria-hidden="true">♥</span>
              <div>
                <div className={styles.favTitleRow}>
                  <h2>Your Favourites</h2>
                  <span className={styles.favCountPill}>
                    {ready ? `${favourites.length} ${favourites.length === 1 ? "garage" : "garages"}` : "–"}
                  </span>
                </div>
                <p className={styles.sub}>
                  Your personal wish list of trusted workshops for instant booking and quotes.
                </p>
              </div>
            </div>

            <a href="#browse-garages" className={styles.browseLink}>
              + Add more workshops
            </a>
          </div>

          {ready && favourites.length === 0 ? (
            <div className={styles.favEmpty}>
              <span className={styles.favEmptyHeart}>♡</span>
              <div>
                <b>No favourite garages yet</b>
                <p>
                  Click <b>Add to Favourites</b> on any garage card below to build your personal list.
                </p>
              </div>
            </div>
          ) : (
            <div className={styles.favList}>
              {favourites.map((garage) => (
                <FavouriteListItem
                  key={`fav-${garage.id}`}
                  garage={garage}
                  times={usage[garage.name]}
                  saved={savedIds.includes(garage.id)}
                  onSave={() => save(garage.id)}
                  onRemoveFav={() => setPendingRemoveFav(garage)}
                />
              ))}
            </div>
          )}
        </section>

        {/* ---------- SAVED GARAGES ---------- */}
        <section className={styles.section}>
          <div className={styles.sectionHead}>
            <div>
              <h2>Saved garages</h2>
              <p className={styles.sub}>Book or request a quote straight from here.</p>
            </div>
          </div>

          {ready && saved.length === 0 && (
            <p className={styles.empty}>You have not saved any garages yet. Save your workshops below.</p>
          )}

          <div className={styles.grid}>
            {saved.map((garage) => (
              <GarageCard
                key={garage.id}
                garage={garage}
                times={usage[garage.name]}
                saved
                favourite={favIds.includes(garage.id)}
                onRemove={() => remove(garage.id)}
                onToggleFavourite={() => handleToggleFavourite(garage)}
              />
            ))}
          </div>
        </section>

        {/* ---------- FIND MORE GARAGES ---------- */}
        <section id="browse-garages" className={styles.section}>
          <div className={styles.sectionHead}>
            <div>
              <h2>Find more garages</h2>
              <p className={styles.sub}>Garages you have booked before come first.</p>
            </div>

            <label className={styles.search}>
              <Icon name="search" size={18} sw={1.8} />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, area, service or brand"
                aria-label="Search garages"
              />
            </label>
          </div>

          {ready && others.length === 0 && (
            <p className={styles.empty}>
              {text ? "No garages match your search." : "You have saved every garage we have."}
            </p>
          )}

          <div className={styles.grid}>
            {others.map((garage) => (
              <GarageCard
                key={garage.id}
                garage={garage}
                times={usage[garage.name]}
                saved={false}
                favourite={favIds.includes(garage.id)}
                onSave={() => save(garage.id)}
                onToggleFavourite={() => handleToggleFavourite(garage)}
              />
            ))}
          </div>
        </section>
      </div>

      {/* REMOVE FROM FAVOURITES CONFIRMATION MODAL */}
      <ConfirmModal
        open={Boolean(pendingRemoveFav)}
        title="Remove from Favourites?"
        message={
          pendingRemoveFav
            ? `Are you sure you want to remove ${pendingRemoveFav.name} from your favourite garages?`
            : ""
        }
        confirmText="Yes, Remove"
        cancelText="Keep in Favourites"
        danger
        onConfirm={confirmRemoveFavourite}
        onCancel={() => setPendingRemoveFav(null)}
      />
    </>
  );
}