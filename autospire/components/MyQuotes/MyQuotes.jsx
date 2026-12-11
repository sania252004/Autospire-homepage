"use client";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Icon from "@/components/Icon/Icon";
import { garages, savedVehicles, vehicleLabel } from "@/lib/data";
import { sampleQuotes, priceOf, money, trackSteps } from "@/lib/quotesData";
import styles from "./MyQuotes.module.css";
import { addBooking, newBookingId } from "@/lib/bookingStore";
import { loadQuoteDraft } from "@/lib/quoteDraft";
import { addNotification } from "@/lib/notificationStore";

const STAGES = [
  { id: "sent", label: "Request sent" },
  { id: "compare", label: "Compare quotes" },
  { id: "slot", label: "Choose a slot" },
  { id: "booked", label: "Service Booked" },
];

function countdown(ms) {
  if (ms <= 0) return "Expired";
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return h >= 1 ? `${h}h ${m}m` : `${m}m ${String(s % 60).padStart(2, "0")}s`;
}

export default function MyQuotes() {
  const params = useSearchParams();
  const singleGarageId = params.get("garage");

  const primary = savedVehicles.find((v) => v.primary) || savedVehicles[0];
  const request = {
    vehicle:
      params.get("vehicle") ||
      (primary ? vehicleLabel(primary) : "Your vehicle"),
    service: params.get("service") || "General Servicing",
    problem: params.get("problem") || "",
    emirate: params.get("emirate") || "Dubai",
    noise: params.get("noise") === "1",
    video: params.get("video") === "1",
  };

  const activeSampleQuotes = singleGarageId
    ? (() => {
        const match = sampleQuotes.filter((q) => String(q.garageId) === String(singleGarageId));
        if (match.length > 0) return match;
        const g = garages.find((x) => String(x.id) === String(singleGarageId));
        if (!g) return sampleQuotes;
        return [{ ...sampleQuotes[0], garageId: g.id }];
      })()
    : sampleQuotes;

  const [stage, setStage] = useState("sent");
  const [arrivedAt, setArrivedAt] = useState(null);
  const [now, setNow] = useState(Date.now());
  const [toast, setToast] = useState("");
  const [selectedGarageId, setSelectedGarageId] = useState(null);
  const [chosen, setChosen] = useState(null);
  const [slot, setSlot] = useState("");
  const [collection, setCollection] = useState(true);
  const [bookingId, setBookingId] = useState("");
  const [trackStep, setTrackStep] = useState(0);
  const [photos, setPhotos] = useState([]);

  useEffect(() => {
    setPhotos(loadQuoteDraft().photos || []);
  }, []);

  useEffect(() => {
    if (stage !== "sent") return;
    const timer = setTimeout(receiveQuotes, 5000);
    return () => clearTimeout(timer);
  }, [stage]);

  useEffect(() => {
    const tick = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(tick);
  }, []);

  function receiveQuotes() {
    setArrivedAt(Date.now());
    setNow(Date.now());
    setStage("compare");
    const countLabel = activeSampleQuotes.length === 1
      ? "1 new quotation received"
      : `${activeSampleQuotes.length} new quotations received`;
    setToast(countLabel);
    addNotification({
      title: countLabel,
      text: `For your ${request.vehicle} (${request.service})`,
      href: "/my-quotes",
    });
    setTimeout(() => setToast(""), 4000);
  }

  const quotes = activeSampleQuotes.map((q) => ({
    ...q,
    garage: garages.find((g) => g.id === q.garageId),
    price: priceOf(q),
    left: arrivedAt ? arrivedAt + q.validHours * 3600000 - now : 0,
  }));

  function choose(quote) {
    setSelectedGarageId(quote.garageId);
    setChosen(quote);
    setSlot(quote.garage.nextSlot);
    setStage("slot");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function confirmBooking() {
    const id = newBookingId();
    setBookingId(id);
    addBooking({
      id,
      type: "quote",
      service: request.service,
      vehicle: request.vehicle,
      garage: chosen.garage.name,
      garageId: chosen.garage.id,
      area: chosen.garage.area,
      date: slot,
      price: `Starting from ${money(chosen.price.total)}`,
      status: "confirmed",
      step: 1,
      phone: `+97140000${String(chosen.garage.id).padStart(3, "0")}`,
    });
    addNotification({
      title: "Booking confirmed",
      text: `${chosen.garage.name} · ${slot}`,
      href: "/my-bookings",
    });
    setTrackStep(0);
    setStage("booked");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const stageIndex = STAGES.findIndex((s) => s.id === stage);
  const slots = [
    chosen?.garage.nextSlot,
    "Tomorrow, 9:00 AM",
    "Tomorrow, 2:00 PM",
    "Saturday, 10:00 AM",
  ].filter(Boolean);

  return (
    <>
      <section className={styles.banner}>
        <h1>Quotes</h1>
        <p>
          {singleGarageId
            ? "Review your itemised quotation from your selected garage."
            : "Compare competing quotations, choose your garage and track the job."}
        </p>
      </section>

      <div className={styles.page}>
        {toast && (
          <div className={styles.toast}>
            <Icon name="bell" size={18} sw={1.8} /> {toast}
          </div>
        )}

        <ol className={styles.progress}>
          {STAGES.map((s, i) => (
            <li
              key={s.id}
              className={i <= stageIndex ? styles.progressDone : ""}
            >
              <span>{i + 1}</span>
              {s.label}
            </li>
          ))}
        </ol>

        <section className={styles.card}>
          <div className={styles.cardHead}>
            <h3>Your request</h3>
            <a href="/#hero-box" className={styles.link}>
              Change request
            </a>
          </div>
          <div className={styles.facts}>
            <div>
              <small>Vehicle</small>
              <b>{request.vehicle}</b>
            </div>
            <div>
              <small>Service</small>
              <b>{request.service}</b>
            </div>
            <div>
              <small>Location</small>
              <b>{request.emirate}, UAE</b>
            </div>
            <div>
              <small>Attachments</small>
              <b>
                {!request.noise && !request.video && photos.length === 0
                  ? "None"
                  : [
                      photos.length > 0 &&
                        `${photos.length} photo${photos.length > 1 ? "s" : ""}`,
                      request.noise && "Noise recording",
                      request.video && "Video",
                    ]
                      .filter(Boolean)
                      .join(", ")}
              </b>
            </div>
          </div>
          {request.problem && (
            <p className={styles.problem}>
              <Icon name="chat" size={18} sw={1.8} /> {request.problem}
            </p>
          )}
          {photos.length > 0 && (
            <div className={styles.photoRow}>
              {photos.map((src, i) => (
                <img
                  key={i}
                  src={src}
                  alt={`Problem photo ${i + 1}`}
                  className={styles.photoThumb}
                />
              ))}
            </div>
          )}
        </section>

        {stage === "sent" && (
          <section className={styles.card}>
            <div className={styles.cardHead}>
              <h3>
                {singleGarageId
                  ? "Sending your request to your selected garage…"
                  : "Sending your request to suitable garages…"}
              </h3>
              <button className={styles.link} onClick={receiveQuotes}>
                Skip wait (demo)
              </button>
            </div>
            <ul className={styles.sentList}>
              {activeSampleQuotes.map((q) => {
                const g = garages.find((x) => x.id === q.garageId);
                if (!g) return null;
                return (
                  <li key={g.id}>
                    <span className={styles.pulse} />
                    <div>
                      <b>{g.name}</b>
                      <small>
                        {g.area} · {g.distanceKm} km · ★ {g.rating}
                      </small>
                    </div>
                    <span className={styles.pending}>Preparing quote…</span>
                  </li>
                );
              })}
            </ul>
            <p className={styles.hint}>
              Labour and VAT costs are fixed. Parts prices start from the quoted estimate depending on final inspection.
            </p>
          </section>
        )}

        {stage === "compare" && (
          <>
            <h2 className={styles.title}>
              {singleGarageId ? "Garage Quotation" : "Quotation Comparison"}
            </h2>
            <p className={styles.sub}>
              Fixed labour &amp; VAT · Parts starting from estimate for your {request.vehicle} ({request.service})
            </p>

            <div className={styles.quoteGrid}>
              {quotes.map((q) => {
                const expired = q.left <= 0;
                const isSelected = selectedGarageId === q.garageId;
                const isDimmed = selectedGarageId !== null && !isSelected;

                return (
                  <article
                    key={q.garageId}
                    onClick={() => !expired && setSelectedGarageId(q.garageId)}
                    className={`${styles.quote} ${isSelected ? styles.best : ""} ${isDimmed ? styles.dimmed : ""} ${expired ? styles.expired : ""}`}
                    style={{
                      cursor: expired ? "default" : "pointer",
                      transition: "opacity 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease",
                      ...(isDimmed ? { opacity: 0.58 } : {}),
                    }}
                  >
                    <div className={styles.quoteHead}>
                      <b>{q.garage.name}</b>
                      <span className={styles.stars}>
                        <Icon name="star" size={15} fill="#f5a623" sw={0} />{" "}
                        <b>{q.garage.rating}</b> ({q.garage.reviews} reviews)
                      </span>
                    </div>

                    <dl className={styles.lines}>
                      <div>
                        <dt>Parts (from)</dt>
                        <dd>{money(q.parts)}</dd>
                      </div>
                      <div>
                        <dt>Labour (fixed)</dt>
                        <dd>{money(q.labour)}</dd>
                      </div>
                      {q.extras.map((e) => (
                        <div key={e.label}>
                          <dt>{e.label}</dt>
                          <dd>{money(e.amount)}</dd>
                        </div>
                      ))}
                      <div>
                        <dt>VAT (5% fixed)</dt>
                        <dd>{money(q.price.vat)}</dd>
                      </div>
                    </dl>

                    <ul className={styles.perks}>
                      <li>
                        <Icon name="rta" size={17} sw={1.6} /> Warranty{" "}
                        {q.warranty}
                      </li>
                      <li>
                        <Icon name="clock" size={17} sw={1.6} /> Turnaround{" "}
                        {q.turnaround}
                      </li>
                      <li>
                        <span className={styles.dot} /> Available {q.available}
                      </li>
                    </ul>

                    <div className={styles.expiry}>
                      <Icon name="clock" size={16} sw={1.8} />
                      {expired ? (
                        "Quote expired"
                      ) : (
                        <>
                          Valid for <b>{countdown(q.left)}</b>
                        </>
                      )}
                    </div>

                    <div className={styles.total}>
                      <span>
                        Starting from
                        <small style={{ display: "block", fontSize: "0.72rem", fontWeight: 500, color: "#8796A8" }}>
                          Fixed labour &amp; VAT · parts variable
                        </small>
                      </span>
                      <b>{money(q.price.total)}</b>
                    </div>

                    <button
                      className={styles.chooseBtn}
                      disabled={expired}
                      onClick={(e) => {
                        e.stopPropagation();
                        choose(q);
                      }}
                    >
                      Choose this garage
                    </button>
                  </article>
                );
              })}
            </div>
          </>
        )}

        {stage === "slot" && chosen && (
          <section className={styles.card}>
            <div className={styles.cardHead}>
              <h3>Confirm your booking with {chosen.garage.name}</h3>
              <button
                className={styles.link}
                onClick={() => setStage("compare")}
              >
                ← Back to quotes
              </button>
            </div>

            <h4 className={styles.label}>Choose a time slot</h4>
            <div className={styles.slots}>
              {slots.map((s) => (
                <button
                  key={s}
                  className={`${styles.slot} ${slot === s ? styles.slotOn : ""}`}
                  onClick={() => setSlot(s)}
                  aria-pressed={slot === s}
                >
                  <Icon name="calendar" size={17} sw={1.7} /> {s}
                </button>
              ))}
            </div>

            {chosen.garage.collection && (
              <label className={styles.check}>
                <input
                  type="checkbox"
                  checked={collection}
                  onChange={(e) => setCollection(e.target.checked)}
                />
                Collect and deliver my vehicle (pickup & drop-off available)
              </label>
            )}

            <div className={styles.summary}>
              <div>
                <span>Starting from (fixed labour &amp; 5% VAT)</span>
                <b>{money(chosen.price.total)}</b>
              </div>
              <div>
                <span>Warranty</span>
                <b>{chosen.warranty}</b>
              </div>
              <div>
                <span>Estimated completion</span>
                <b>{chosen.turnaround}</b>
              </div>
            </div>

            <button className={styles.chooseBtn} onClick={confirmBooking}>
              Confirm booking
            </button>
          </section>
        )}

        {stage === "booked" && chosen && (
          <section className={styles.card}>
            <div className={styles.success}>
              <Icon name="check" size={30} sw={2.6} />
              <div>
                <h3>Booking confirmed</h3>
                <p>
                  {bookingId} · {chosen.garage.name} · {slot}
                  {collection && chosen.garage.collection
                    ? " · Pickup & drop-off"
                    : ""}
                </p>
              </div>
              <b className={styles.successTotal}>
                Starting from {money(chosen.price.total)}
              </b>
            </div>

            <h4 className={styles.label}>Job tracking</h4>
            <ol className={styles.track}>
              {trackSteps.map((step, i) => (
                <li
                  key={step}
                  className={i <= trackStep ? styles.trackDone : ""}
                >
                  <span>
                    {i <= trackStep ? (
                      <Icon name="check" size={13} sw={3} />
                    ) : (
                      i + 1
                    )}
                  </span>
                  {step}
                </li>
              ))}
            </ol>

            <div className={styles.actions}>
              <button
                className={styles.outlineBtn}
                disabled={trackStep >= trackSteps.length - 1}
                onClick={() => setTrackStep(trackStep + 1)}
              >
                Advance status (demo)
              </button>
              <a href="/my-bookings" className={styles.outlineBtn}>
                View in My Bookings
              </a>
              <a href="tel:+97140000001" className={styles.outlineBtn}>
                <Icon name="chat" size={17} sw={1.8} /> Contact garage
              </a>
            </div>
          </section>
        )}
      </div>
    </>
  );
}