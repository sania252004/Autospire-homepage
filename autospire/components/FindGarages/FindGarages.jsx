"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Header from "@/components/Header/Header";
import Footer from "@/components/Footer/Footer";
import Icon from "@/components/Icon/Icon";
import CompareModal from "@/components/Garages/CompareModal";
import LoginModal from "@/components/LoginModal/LoginModal";
import { garages, services, emirates, carMakes } from "@/lib/data";
import { priceFor, hasFixedPrice } from "@/lib/bookData";
import { useAuth } from "@/lib/authStore";
import styles from "./FindGarages.module.css";

const MAX_COMPARE = 3;

function link(path, values) {
  const params = new URLSearchParams();
  Object.entries(values).forEach(([key, value]) => {
    if (value) params.set(key, String(value));
  });
  const text = params.toString();
  return text ? `${path}?${text}` : path;
}

function GarageCard({
  garage,
  service,
  vehicleMake,
  carry,
  selected,
  onToggle,
  onOpen,
  onBook,
  onRequestQuote,
}) {
  const photo = `url(/images/garage-${garage.id}.jpg), linear-gradient(135deg,#2a5aa0,#0a2342)`;
  const fixed = service && hasFixedPrice(service) ? priceFor(garage, service) : null;
  const supportsMake = vehicleMake && garage.brands.includes(vehicleMake);
  const quoteHref = link("/my-quotes", { garage: garage.id, ...carry });

  return (
    <article
      className={`${styles.card} ${selected ? styles.cardOn : ""}`}
      onClick={onOpen}
      style={{ cursor: "pointer" }}
    >
      <div className={styles.photo} style={{ backgroundImage: photo }}>
        {garage.premium && <span className={styles.premium}>Premium</span>}

        <button
          type="button"
          className={`${styles.compare} ${selected ? styles.compareOn : ""}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggle();
          }}
          aria-pressed={selected}
        >
          <span className={styles.box}>{selected && <Icon name="check" size={11} sw={3.5} />}</span>
          Compare
        </button>
      </div>

      <div className={styles.body}>
        <div className={styles.nameRow}>
          <h3>{garage.name}</h3>
          <span className={styles.verified}><Icon name="check" size={13} sw={3} /> Verified</span>
        </div>

        <div className={styles.meta}>
          <span><Icon name="star" size={15} fill="#f5a623" sw={0} /> <b>{garage.rating}</b> ({garage.reviews} reviews)</span>
          <span><Icon name="pin" size={14} fill="currentColor" sw={0} /> {garage.area} · {garage.distanceKm} km</span>
        </div>

        {vehicleMake && (
          <span className={supportsMake ? styles.chipOk : styles.chipWarn}>
            {supportsMake ? `Specialises in ${vehicleMake}` : `${vehicleMake} not in its listed brands`}
          </span>
        )}

        <div className={styles.chips}>
          {garage.brands.slice(0, 4).map((brand) => <span key={brand}>{brand}</span>)}
        </div>

        <ul className={styles.facts}>
          <li><Icon name="calendar" size={16} sw={1.7} /> Next slot: {garage.nextSlot}</li>
          <li><Icon name="rta" size={16} sw={1.7} /> Warranty {garage.warranty}</li>
          <li><Icon name="car" size={16} sw={1.7} /> {garage.collection ? "Pickup & drop-off" : "Visit the garage"}</li>
        </ul>

        <div className={styles.price}>
          {fixed ? (
            <>Fixed price <b>AED {fixed}</b> <small>+ 5% VAT</small></>
          ) : (
            <>From <b>AED {garage.from}</b></>
          )}
        </div>

        <div className={styles.actions} onClick={(e) => e.stopPropagation()}>
          <button type="button" className={styles.primary} onClick={onBook}>
            Book
          </button>
          <a
            href={quoteHref}
            className={styles.outline}
            onClick={(e) => onRequestQuote(e, quoteHref)}
          >
            Request quote
          </a>
        </div>
        <button
          type="button"
          className={styles.linkBtn}
          onClick={(e) => {
            e.stopPropagation();
            onOpen();
          }}
        >
          View garage details
        </button>
      </div>
    </article>
  );
}

export default function FindGarages() {
  const router = useRouter();
  const params = useSearchParams();
  const { user } = useAuth();

  const vehicle = params.get("vehicle") || "";
  const vehicleMake = carMakes.find((make) => vehicle.includes(make)) || "";

  const startEmirate = emirates.includes(params.get("emirate")) ? params.get("emirate") : "Dubai";
  const [emirate, setEmirate] = useState(startEmirate);
  const [service, setService] = useState(params.get("service") || "");
  const [pickupOnly, setPickupOnly] = useState(false);
  const [myBrandOnly, setMyBrandOnly] = useState(false);
  const [sort, setSort] = useState("recommended");

  const [selectedIds, setSelectedIds] = useState([]);
  const [showCompare, setShowCompare] = useState(false);
  const [limitMessage, setLimitMessage] = useState("");
  const [loginOpen, setLoginOpen] = useState(false);
  const [pendingUrl, setPendingUrl] = useState("");

  const carry = { vehicle, service, emirate };

  const priceOf = (g) => (service && hasFixedPrice(service) ? priceFor(g, service) : g.from);

  const sorters = {
    recommended: (a, b) => b.rating - a.rating || b.jobs - a.jobs,
    nearest: (a, b) => a.distanceKm - b.distanceKm,
    rating: (a, b) => b.rating - a.rating,
    price: (a, b) => priceOf(a) - priceOf(b),
  };

  const list = garages
    .filter((g) => g.emirate === emirate)
    .filter((g) => !service || g.offers.includes(service))
    .filter((g) => !pickupOnly || g.collection)
    .filter((g) => !myBrandOnly || !vehicleMake || g.brands.includes(vehicleMake))
    .sort(sorters[sort]);

  const selected = garages.filter((g) => selectedIds.includes(g.id));

  function toggleCompare(id) {
    setLimitMessage("");
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((x) => x !== id));
    } else if (selectedIds.length >= MAX_COMPARE) {
      setLimitMessage(`You can compare up to ${MAX_COMPARE} garages. Untick one first.`);
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  }

  function clearFilters() {
    setService("");
    setPickupOnly(false);
    setMyBrandOnly(false);
  }

  function handleBookGarage(garageId) {
    const bookUrl = link("/book", { garage: garageId, ...carry });
    if (!user) {
      setPendingUrl(bookUrl);
      setLoginOpen(true);
      return;
    }
    router.push(bookUrl);
  }

  function handleRequestQuote(e, quoteUrl) {
    e.preventDefault();
    if (!user) {
      setPendingUrl(quoteUrl);
      setLoginOpen(true);
      return;
    }
    router.push(quoteUrl);
  }

  function goTab(tab) {
    if (tab === "garage") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    router.push("/#hero-box");
  }

  return (
    <>
      <Header
        emirate={emirate}
        setEmirate={setEmirate}
        openService={() => router.push("/#services")}
        goTab={goTab}
      />

      <main>
        <section className={styles.banner}>
          <div className="wrap">
            <p className={styles.crumb}><a href="/">Home</a> / Find a Garage</p>
            <h1>Find a Garage</h1>
            <p className={styles.lead}>Compare verified garages, then book a fixed-price service or request a quote.</p>

            {vehicle && (
              <span className={styles.vehicle}>
                <Icon name="car" size={18} sw={1.7} /> Showing garages for your {vehicle}
              </span>
            )}

            <div className={styles.filters}>
              <label>
                Service
                <select value={service} onChange={(e) => setService(e.target.value)}>
                  <option value="">All services</option>
                  {services.map((s) => <option key={s.id} value={s.title}>{s.title}</option>)}
                </select>
              </label>

              <label>
                Emirate
                <select value={emirate} onChange={(e) => setEmirate(e.target.value)}>
                  {emirates.map((name) => <option key={name} value={name}>{name}</option>)}
                </select>
              </label>

              <div className={styles.checks}>
                <label className={styles.checkRow}>
                  <input type="checkbox" checked={pickupOnly} onChange={(e) => setPickupOnly(e.target.checked)} />
                  Pickup &amp; drop-off available
                </label>

                {vehicleMake && (
                  <label className={styles.checkRow}>
                    <input type="checkbox" checked={myBrandOnly} onChange={(e) => setMyBrandOnly(e.target.checked)} />
                    Garages that service my {vehicleMake}
                  </label>
                )}

                <button type="button" className={styles.clear} onClick={clearFilters}>Clear filters</button>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.results}>
          <div className="wrap">
            <div className={styles.resultsBar}>
              <h2>
                {list.length} {list.length === 1 ? "garage" : "garages"} in {emirate}
                {service ? ` for ${service}` : ""}
              </h2>

              <label className={styles.sort}>
                Sort by
                <select value={sort} onChange={(e) => setSort(e.target.value)}>
                  <option value="recommended">Recommended</option>
                  <option value="nearest">Nearest first</option>
                  <option value="rating">Highest rated</option>
                  <option value="price">Lowest price</option>
                </select>
              </label>
            </div>

            {selected.length > 0 && (
              <div className={styles.compareBar}>
                <span>
                  <b>Compare garages ({selected.length}/{MAX_COMPARE})</b>
                  {limitMessage ? <em className={styles.warn}> {limitMessage}</em> : <> Tick up to {MAX_COMPARE} garages to see them side by side.</>}
                </span>
                <span className={styles.compareButtons}>
                  <button type="button" className={styles.primaryBtn} disabled={selected.length < 2} onClick={() => setShowCompare(true)}>
                    Compare now
                  </button>
                  <button type="button" className={styles.clear} onClick={() => { setSelectedIds([]); setLimitMessage(""); }}>
                    Clear
                  </button>
                </span>
              </div>
            )}

            {list.length === 0 ? (
              <div className={styles.empty}>
                <p>No garages match these filters in {emirate}.</p>
                <button type="button" className={styles.primaryBtn} onClick={clearFilters}>Clear filters</button>
              </div>
            ) : (
              <div className={styles.grid}>
                {list.map((garage) => (
                  <GarageCard
                    key={garage.id}
                    garage={garage}
                    service={service}
                    vehicleMake={vehicleMake}
                    carry={carry}
                    selected={selectedIds.includes(garage.id)}
                    onToggle={() => toggleCompare(garage.id)}
                    onOpen={() => router.push(`/garage-details/${garage.id}`)}
                    onBook={() => handleBookGarage(garage.id)}
                    onRequestQuote={handleRequestQuote}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />

      {showCompare && selected.length >= 2 && (
        <CompareModal list={selected} onClose={() => setShowCompare(false)} />
      )}

      <LoginModal
        open={loginOpen}
        onClose={() => {
          setLoginOpen(false);
          setPendingUrl("");
        }}
        onSuccess={() => {
          if (pendingUrl) {
            router.push(pendingUrl);
          }
        }}
      />
    </>
  );
}