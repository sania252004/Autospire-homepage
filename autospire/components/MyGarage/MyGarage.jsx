"use client";

import { useEffect, useState } from "react";
import Icon from "@/components/Icon/Icon";
import { garages } from "@/lib/data";
import { garagePhone } from "@/lib/bookData";
import { loadBookings } from "@/lib/bookingStore";
import styles from "./MyGarage.module.css";

/* The saved garages are kept in the browser for now (localStorage).
   The real list will come from the backend later. */
const KEY = "karevo.savedGarages.v1";
const STARTER = [1, 3];   // sample: two garages are saved the first time the page opens

function loadSaved() {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY));
    if (Array.isArray(stored)) return stored;
  } catch {}
  return STARTER;
}

function storeSaved(ids) {
  try {
    localStorage.setItem(KEY, JSON.stringify(ids));
  } catch {}
}

/* ---------- ONE GARAGE CARD ----------
   times  = how many times the customer booked this garage (nothing if never)
   saved  = true when it is in My Garage */
function GarageCard({ garage, times, saved, onSave, onRemove }) {
  // the photo, or a blue gradient if the file is missing
  const photo = `url(/images/garage-${garage.id}.jpg), linear-gradient(135deg,#2a5aa0,#0a2342)`;

  return (
    <article className={styles.card}>

      {/* photo with small tags */}
      <div className={styles.photo} style={{ backgroundImage: photo }}>
        {garage.premium && <span className={styles.premium}>Premium</span>}
        {times > 0 && <span className={styles.used}>Booked {times}×</span>}
      </div>

      <div className={styles.body}>

        {/* name and verified badge */}
        <div className={styles.nameRow}>
          <h3>{garage.name}</h3>
          <span className={styles.verified}><Icon name="check" size={13} sw={3} /> Verified</span>
        </div>

        {/* rating and distance */}
        <div className={styles.meta}>
          <span><Icon name="star" size={15} fill="#f5a623" sw={0} /> <b>{garage.rating}</b> ({garage.reviews} reviews)</span>
          <span><Icon name="pin" size={14} fill="currentColor" sw={0} /> {garage.area} · {garage.distanceKm} km</span>
        </div>

        {/* car brands */}
        <div className={styles.chips}>
          {garage.brands.slice(0, 4).map((brand) => <span key={brand}>{brand}</span>)}
        </div>

        {/* quick facts */}
        <ul className={styles.facts}>
          <li><Icon name="calendar" size={16} sw={1.7} /> Next slot: {garage.nextSlot}</li>
          <li><Icon name="rta" size={16} sw={1.7} /> Warranty {garage.warranty}</li>
          <li><Icon name="car" size={16} sw={1.7} /> {garage.collection ? "Pickup & drop-off" : "Visit the garage"}</li>
        </ul>

        <div className={styles.price}>From <b>AED {garage.from}</b></div>

        {/* buttons */}
        <div className={styles.actions}>
          <a href={`/book?garage=${garage.id}`} className={styles.primary}>Book</a>
          <a href="/my-quotes" className={styles.outline}>Request quote</a>
          <a href={`tel:${garagePhone(garage)}`} className={styles.callBtn} aria-label={`Call ${garage.name}`}>
            <Icon name="phone" size={18} sw={1.8} />
          </a>
        </div>

        {saved ? (
          <button type="button" className={styles.linkBtn} onClick={onRemove}>Remove from My Garage</button>
        ) : (
          <button type="button" className={styles.saveBtn} onClick={onSave}>+ Save to My Garage</button>
        )}

      </div>
    </article>
  );
}

/* ---------- THE PAGE ---------- */
export default function MyGarage() {
  const [ready, setReady] = useState(false);      // false until the browser data is read
  const [savedIds, setSavedIds] = useState([]);   // ids of the saved garages
  const [usage, setUsage] = useState({});         // { "AutoPro Garage": 2, ... }
  const [search, setSearch] = useState("");

  // read the saved garages and the booking history once the page is open
  useEffect(() => {
    setSavedIds(loadSaved());

    const counts = {};
    loadBookings().forEach((booking) => {
      counts[booking.garage] = (counts[booking.garage] || 0) + 1;
    });
    setUsage(counts);

    setReady(true);
  }, []);

  function save(id) {
    const next = [...savedIds, id];
    setSavedIds(next);
    storeSaved(next);
  }

  function remove(id) {
    const next = savedIds.filter((x) => x !== id);
    setSavedIds(next);
    storeSaved(next);
  }

  const saved = garages.filter((g) => savedIds.includes(g.id));

  // garages that are not saved yet, filtered by the search box, ones you have booked first
  const text = search.trim().toLowerCase();
  const others = garages
    .filter((g) => !savedIds.includes(g.id))
    .filter((g) => !text || [g.name, g.area, g.emirate, ...g.offers, ...g.brands].join(" ").toLowerCase().includes(text))
    .sort((a, b) => (usage[b.name] || 0) - (usage[a.name] || 0));

  const garagesUsed = garages.filter((g) => usage[g.name]).length;
  const totalBookings = Object.values(usage).reduce((sum, n) => sum + n, 0);

  return (
    <>
      <section className={styles.banner}>
        <h1>My Garage</h1>
        <p>Your saved garages, ready to book in one tap.</p>
      </section>

      <div className={styles.page}>

        {/* ---------- 3 NUMBERS ---------- */}
        <div className={styles.stats}>
          <div className={styles.stat}>
            <span className={styles.statIcon}><Icon name="garage" size={26} sw={1.6} /></span>
            <div><b>{ready ? saved.length : "–"}</b><small>Saved garages</small></div>
          </div>
          <div className={styles.stat}>
            <span className={styles.statIcon}><Icon name="check" size={26} sw={2} /></span>
            <div><b>{ready ? garagesUsed : "–"}</b><small>Garages you have used</small></div>
          </div>
          <div className={styles.stat}>
            <span className={styles.statIcon}><Icon name="calendar" size={26} sw={1.6} /></span>
            <div><b>{ready ? totalBookings : "–"}</b><small>Total bookings</small></div>
          </div>
        </div>

        {/* ---------- SAVED GARAGES ---------- */}
        <section className={styles.section}>
          <div className={styles.sectionHead}>
            <div>
              <h2>Saved garages</h2>
              <p className={styles.sub}>Book or request a quote straight from here.</p>
            </div>
          </div>

          {ready && saved.length === 0 && (
            <p className={styles.empty}>You have not saved any garages yet. Save your favourites below.</p>
          )}

          <div className={styles.grid}>
            {saved.map((garage) => (
              <GarageCard
                key={garage.id}
                garage={garage}
                times={usage[garage.name]}
                saved
                onRemove={() => remove(garage.id)}
              />
            ))}
          </div>
        </section>

        {/* ---------- FIND MORE GARAGES ---------- */}
        <section className={styles.section}>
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
                onSave={() => save(garage.id)}
              />
            ))}
          </div>
        </section>

      </div>
    </>
  );
}