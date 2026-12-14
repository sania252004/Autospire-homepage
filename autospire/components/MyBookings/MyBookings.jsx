"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Icon from "@/components/Icon/Icon";
import InvoiceModal from "@/components/InvoiceModal/InvoiceModal";
import ConfirmModal from "@/components/ConfirmModal/ConfirmModal";
import { bookingStatuses } from "@/lib/myBookingsData";
import { loadBookings, saveBookings, resetBookings } from "@/lib/bookingStore";
import { addNotification } from "@/lib/notificationStore";
import styles from "./MyBookings.module.css";

const bookingSteps = [
  "Pending",
  "Confirmed",
  "Collected",
  "Being serviced",
  "Completed",
];

/* Crisp, realistic workshop inspection graphic (brake rotor/caliper + DOT 4 reservoir) */
const DEFAULT_INSPECTION_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 420">
    <defs>
      <linearGradient id="studio" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#0b1320"/>
        <stop offset="55%" stop-color="#142238"/>
        <stop offset="100%" stop-color="#09101c"/>
      </linearGradient>
      <radialGradient id="rotorMetal" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#475569"/>
        <stop offset="55%" stop-color="#94a3b8"/>
        <stop offset="82%" stop-color="#cbd5e1"/>
        <stop offset="94%" stop-color="#64748b"/>
        <stop offset="100%" stop-color="#334155"/>
      </radialGradient>
      <radialGradient id="hubDark" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#1e293b"/>
        <stop offset="100%" stop-color="#0f172a"/>
      </radialGradient>
      <linearGradient id="caliperRed" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#ef4444"/>
        <stop offset="50%" stop-color="#b91c1c"/>
        <stop offset="100%" stop-color="#7f1d1d"/>
      </linearGradient>
      <linearGradient id="bottlePlastic" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#e2e8f0" stop-opacity="0.28"/>
        <stop offset="30%" stop-color="#ffffff" stop-opacity="0.45"/>
        <stop offset="80%" stop-color="#94a3b8" stop-opacity="0.22"/>
        <stop offset="100%" stop-color="#cbd5e1" stop-opacity="0.35"/>
      </linearGradient>
      <linearGradient id="darkFluid" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#d97706"/>
        <stop offset="45%" stop-color="#92400e"/>
        <stop offset="100%" stop-color="#451a03"/>
      </linearGradient>
    </defs>

    <rect width="800" height="420" fill="url(#studio)"/>

    <g stroke="#1e293b" stroke-width="1" opacity="0.6">
      <line x1="0" y1="70" x2="800" y2="70"/>
      <line x1="0" y1="140" x2="800" y2="140"/>
      <line x1="0" y1="210" x2="800" y2="210"/>
      <line x1="0" y1="280" x2="800" y2="280"/>
      <line x1="0" y1="350" x2="800" y2="350"/>
      <line x1="415" y1="25" x2="415" y2="395" stroke-dasharray="6 6" stroke="#334155"/>
    </g>

    <g transform="translate(215, 222)">
      <circle r="138" fill="url(#rotorMetal)" stroke="#1e293b" stroke-width="4"/>
      <g fill="#1e293b" opacity="0.75">
        <circle cx="0" cy="-112" r="3.5"/><circle cx="0" cy="-90" r="3.5"/>
        <circle cx="79" cy="-79" r="3.5"/><circle cx="64" cy="-64" r="3.5"/>
        <circle cx="112" cy="0" r="3.5"/><circle cx="90" cy="0" r="3.5"/>
        <circle cx="79" cy="79" r="3.5"/><circle cx="64" cy="64" r="3.5"/>
        <circle cx="0" cy="112" r="3.5"/><circle cx="0" cy="90" r="3.5"/>
        <circle cx="-79" cy="79" r="3.5"/><circle cx="-64" cy="64" r="3.5"/>
        <circle cx="-112" cy="0" r="3.5"/><circle cx="-90" cy="0" r="3.5"/>
        <circle cx="-79" cy="-79" r="3.5"/><circle cx="-64" cy="-64" r="3.5"/>
      </g>
      <circle r="64" fill="url(#hubDark)" stroke="#475569" stroke-width="3"/>
      <circle r="24" fill="#09101c" stroke="#64748b" stroke-width="3"/>
      <g fill="#94a3b8">
        <circle cx="0" cy="-43" r="6"/><circle cx="41" cy="-13" r="6"/>
        <circle cx="25" cy="35" r="6"/><circle cx="-25" cy="35" r="6"/>
        <circle cx="-41" cy="-13" r="6"/>
      </g>
      <path d="M 62 -128 C 122 -96, 152 -32, 146 42 L 104 34 C 108 -22, 86 -72, 42 -96 Z" fill="url(#caliperRed)" stroke="#450a0a" stroke-width="3"/>
      <rect x="92" y="-56" width="22" height="44" rx="6" transform="rotate(24 103 -34)" fill="#fca5a5" opacity="0.35"/>
    </g>

    <rect x="30" y="24" width="215" height="28" rx="7" fill="#0f172a" stroke="#334155"/>
    <text x="137" y="42" fill="#e2e8f0" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="700" text-anchor="middle" letter-spacing="0.5">1. BRAKE ASSEMBLY CHECK</text>

    <g transform="translate(505, 86)">
      <rect x="52" y="0" width="96" height="24" rx="6" fill="#eab308" stroke="#854d0e" stroke-width="2.5"/>
      <rect x="64" y="24" width="72" height="14" fill="#334155"/>
      <rect x="20" y="38" width="160" height="196" rx="26" fill="url(#bottlePlastic)" stroke="#94a3b8" stroke-width="3"/>
      <path d="M 23 118 L 177 118 L 177 208 Q 177 231 154 231 L 46 231 Q 23 231 23 208 Z" fill="url(#darkFluid)"/>
      <line x1="26" y1="92" x2="72" y2="92" stroke="#38bdf8" stroke-width="2"/>
      <text x="78" y="96" fill="#38bdf8" font-family="system-ui, sans-serif" font-size="11" font-weight="700">MAX</text>
      <line x1="26" y1="168" x2="72" y2="168" stroke="#f87171" stroke-width="2"/>
      <text x="78" y="172" fill="#fca5a5" font-family="system-ui, sans-serif" font-size="11" font-weight="700">MIN</text>
      <rect x="12" y="250" width="176" height="46" rx="10" fill="#451a03" stroke="#f59e0b" stroke-width="1.5"/>
      <text x="100" y="270" fill="#fde68a" font-family="system-ui, sans-serif" font-size="12" font-weight="800" text-anchor="middle">DOT 4 FLUID DARKENED</text>
      <text x="100" y="287" fill="#fcd34d" font-family="system-ui, sans-serif" font-size="11" text-anchor="middle">Moisture &gt; 3.2% • Flush Due</text>
    </g>

    <rect x="448" y="24" width="235" height="28" rx="7" fill="#451a03" stroke="#f59e0b"/>
    <text x="565" y="42" fill="#fde68a" font-family="system-ui, sans-serif" font-size="12" font-weight="700" text-anchor="middle" letter-spacing="0.5">2. RESERVOIR FLUID CONDITION</text>
  </svg>
`);

function parseAmount(price) {
  if (typeof price === "number") return price;
  const cleaned = String(price || "0").replace(/[^0-9.]/g, "");
  return Number(cleaned) || 0;
}

function buildBookingInvoice(b) {
  const totalWithVat = parseAmount(b.price);
  const hasFluidAddon = Boolean(b.fluidAccepted);
  const fluidGross = hasFluidAddon ? 140 : 0;
  const baseGross = Math.max(0, totalWithVat - fluidGross);

  const baseExclVat = Number((baseGross / 1.05).toFixed(2));
  const fluidExclVat = Number((fluidGross / 1.05).toFixed(2));

  const items = [
    {
      name: `${b.service} (Parts & Labour)`,
      qty: 1,
      price: baseExclVat,
    },
  ];

  if (hasFluidAddon) {
    items.push({
      name: "DOT 4 Brake Fluid Flush & Replacement (Customer Approved)",
      qty: 1,
      price: fluidExclVat,
    });
  }

  const subtotal = Number(
    items.reduce((sum, item) => sum + item.qty * item.price, 0).toFixed(2),
  );
  const vat = Number((totalWithVat - subtotal).toFixed(2));

  return {
    number: `INV-${String(b.id || "1001").replace(/[^0-9]/g, "")}`,
    title: b.service,
    date: b.date,
    garage: b.garage,
    vehicleName: b.vehicle,
    plate: b.area,
    items,
    subtotal,
    vat,
    total: totalWithVat,
  };
}

/* The brake fluid notice belongs to brake pad bookings only, whatever their position in the list */
function isBrakePadBooking(b) {
  return /brake\s*pad/i.test(b.service || "");
}

/* The notice that asks the customer to approve or discard the brake fluid flush */
function makeFluidRequest(b) {
  return {
    title: "Workshop Inspection: Brake Pad Fluid Replacement",
    detail: `${b.garage} uploaded an inspection photo showing contaminated brake fluid and recommends a DOT 4 brake fluid flush (+ AED 140). Please review the image to approve or discard.`,
    addonPrice: 140,
    image: DEFAULT_INSPECTION_IMAGE,
  };
}

/* ---------- WORKSHOP INSPECTION PHOTO MODAL (APPROVE / DISCARD) ---------- */
function InspectionPhotoModal({ booking, onApprove, onDiscard, onClose }) {
  useEffect(() => {
    if (!booking) return;
    function onKey(e) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [booking, onClose]);

  if (!booking || !booking.fluidRequest) return null;

  return createPortal(
    <div className={styles.modalOverlay} onClick={onClose}>
      <div
        className={styles.modalCard}
        role="dialog"
        aria-modal="true"
        aria-labelledby="inspection-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.modalHead}>
          <div>
            <span className={styles.modalTag}>
              {booking.garage} • {booking.id}
            </span>
            <h3 id="inspection-modal-title">{booking.fluidRequest.title}</h3>
          </div>
          <button
            type="button"
            className={styles.modalClose}
            onClick={onClose}
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className={styles.modalImageWrap}>
          <img
            src={DEFAULT_INSPECTION_IMAGE}
            alt="Brake assembly and DOT 4 fluid reservoir inspection"
            className={styles.modalImage}
          />
        </div>

        <p className={styles.modalDesc}>{booking.fluidRequest.detail}</p>

        <div className={styles.modalFooter}>
          <button
            type="button"
            className={styles.discardBtn}
            onClick={() => onDiscard(booking.id)}
          >
            Discard
          </button>
          <button
            type="button"
            className={styles.approveBtn}
            onClick={() => onApprove(booking.id)}
          >
            Approve
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default function MyBookings() {
  const [filter, setFilter] = useState("all");
  const [list, setList] = useState([]);
  const [notice, setNotice] = useState("");
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [inspectBookingId, setInspectBookingId] = useState(null);
  const [pendingCancelBooking, setPendingCancelBooking] = useState(null);

  useEffect(() => {
    const loaded = loadBookings();
    const hydrated = loaded.map((b) => {
      if (isBrakePadBooking(b) && !["completed", "cancelled"].includes(b.status)) {
        return {
          ...b,
          fluidRequest: makeFluidRequest(b),
          fluidDecision: b.fluidDecision ?? "pending",
        };
      }

      if (!isBrakePadBooking(b)) {
        const { fluidRequest, fluidDecision, ...rest } = b;
        return rest;
      }

      return b;
    });
    setList(hydrated);
  }, []);

  function update(next) {
    setList(next);
    saveBookings(next);
  }

  const visible =
    filter === "all" ? list : list.filter((b) => b.status === filter);
  const count = (key) =>
    key === "all" ? list.length : list.filter((b) => b.status === key).length;

  function say(text) {
    setNotice(text);
    setTimeout(() => setNotice(""), 3500);
  }

  /* Approving the image moves the booking directly to "Collected" (step 2) */
  function handleApproveImage(id) {
    const target = list.find((x) => x.id === id);
    if (!target) return;

    const currentAmount = parseAmount(target.price);
    const addon = target.fluidRequest?.addonPrice || 140;
    const newTotal = currentAmount + addon;

    const nextList = list.map((b) =>
      b.id === id
        ? {
            ...b,
            price: `AED ${newTotal.toLocaleString("en-US")}`,
            status: "collection",
            step: 2,
            fluidDecision: "accepted",
            fluidAccepted: true,
          }
        : b,
    );

    update(nextList);
    setInspectBookingId(null);
    addNotification({
      title: "Brake fluid change approved",
      text: `${target.garage} updated ${target.service} to Collected (New total: AED ${newTotal.toLocaleString("en-US")}).`,
      href: "/my-bookings",
    });
    say("Inspection approved! Your booking has moved directly to Collected.");
  }

  /* Discarding the image cancels the booking */
  function handleDiscardImage(id) {
    const target = list.find((x) => x.id === id);
    if (!target) return;

    const nextList = list.map((b) =>
      b.id === id
        ? {
            ...b,
            status: "cancelled",
            fluidDecision: "declined",
          }
        : b,
    );

    update(nextList);
    setInspectBookingId(null);
    addNotification({
      title: "Booking cancelled",
      text: `You discarded the brake fluid request for ${target.service} at ${target.garage}.`,
      href: "/my-bookings",
    });
    say("Inspection request discarded. The booking has been cancelled.");
  }

  function confirmCancelBooking() {
    if (!pendingCancelBooking) return;
    const b = pendingCancelBooking;
    addNotification({
      title: "Booking cancelled",
      text: `${b.service} with ${b.garage}`,
      href: "/my-bookings",
    });
    update(list.map((item) => (item.id === b.id ? { ...item, status: "cancelled" } : item)));
    setPendingCancelBooking(null);
    say("Booking cancelled.");
  }

  function reschedule(id) {
    const date = window.prompt(
      "Enter a new date and time (e.g. 22 Dec 2026, 10:00 AM):",
    );
    if (!date) return;
    update(
      list.map((b) =>
        b.id === id ? { ...b, date, status: "pending", step: 0 } : b,
      ),
    );
    say("Reschedule request sent. Waiting for the garage to confirm.");
  }

  function resetDemo() {
    resetBookings();
    const fresh = loadBookings().map((b) => {
      if (isBrakePadBooking(b)) {
        return {
          ...b,
          fluidRequest: makeFluidRequest(b),
          fluidDecision: "pending",
          fluidAccepted: false,
        };
      }
      return b;
    });
    update(fresh);
    setInspectBookingId(null);
    say("Demo bookings reset.");
  }

  const activeInspectionBooking =
    list.find((b) => b.id === inspectBookingId) || null;

  return (
    <>
      <section className={styles.banner}>
        <h1>My Bookings</h1>
        <p>Track, reschedule or cancel your service bookings.</p>
      </section>

      <div className={styles.page}>
        {notice && <div className={styles.notice}>{notice}</div>}

        <div className={styles.filters} role="tablist">
          {bookingStatuses.map((s) => (
            <button
              key={s.key}
              role="tab"
              aria-selected={filter === s.key}
              className={`${styles.filter} ${filter === s.key ? styles.filterActive : ""}`}
              onClick={() => setFilter(s.key)}
            >
              {s.label} <span className={styles.count}>{count(s.key)}</span>
            </button>
          ))}
        </div>

        {visible.length === 0 && (
          <div className={styles.empty}>No bookings in this status.</div>
        )}

        {visible.map((b) => {
          const status = bookingStatuses.find((s) => s.key === b.status);
          const active = !["completed", "cancelled"].includes(b.status);
          const showFluidPrompt =
            active && b.fluidRequest && b.fluidDecision === "pending";

          return (
            <article key={b.id} className={styles.card}>
              <div className={styles.cardTop}>
                <div>
                  <div className={styles.ref}>
                    {b.id} •{" "}
                    {b.type === "quote"
                      ? "From quotation"
                      : "Fixed-price booking"}
                  </div>
                  <h3>{b.service}</h3>
                  <p className={styles.sub}>
                    {b.vehicle} • {b.garage}
                  </p>
                </div>
                <span className={`${styles.badge} ${styles[b.status]}`}>
                  {status ? status.label : b.status}
                </span>
              </div>

              <div className={styles.meta}>
                <span>
                  <Icon name="calendar" size={18} sw={1.8} /> {b.date}
                </span>
                <span>
                  <Icon name="pin" size={18} sw={1.8} /> {b.area}
                </span>
                <b
                  className={styles.price}
                  onClick={() => setSelectedInvoice(buildBookingInvoice(b))}
                  title="Click to view invoice"
                >
                  {b.price}
                </b>
              </div>

              {/* Workshop Inspection Notification: Opens Image to Approve or Discard */}
              {showFluidPrompt && (
                <div
                  className={styles.approvalBox}
                  role="region"
                  aria-label="Workshop inspection image notification"
                >
                  <div className={styles.approvalInfo}>
                    <button
                      type="button"
                      className={styles.thumbBtn}
                      onClick={() => setInspectBookingId(b.id)}
                      aria-label="Open workshop inspection photo"
                    >
                      <img
                        src={DEFAULT_INSPECTION_IMAGE}
                        alt="Brake assembly and fluid reservoir preview"
                      />
                    </button>
                    <div>
                      <b>{b.fluidRequest.title}</b>
                      <p>{b.fluidRequest.detail}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    className={styles.viewPhotoBtn}
                    onClick={() => setInspectBookingId(b.id)}
                  >
                    View Inspection Photo
                  </button>
                </div>
              )}

              {active && (
                <ol className={styles.steps}>
                  {bookingSteps.map((step, i) => (
                    <li
                      key={step}
                      className={i <= b.step ? styles.stepDone : ""}
                    >
                      {step}
                    </li>
                  ))}
                </ol>
              )}

              <div className={styles.actions}>
                {active && (
                  <button type="button" onClick={() => reschedule(b.id)}>
                    Reschedule
                  </button>
                )}
                {active && (
                  <button
                    type="button"
                    className={styles.danger}
                    onClick={() => setPendingCancelBooking(b)}
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="button"
                  className={styles.invoiceBtn}
                  onClick={() => setSelectedInvoice(buildBookingInvoice(b))}
                >
                  <Icon name="document" size={17} sw={1.8} /> Invoice Bill
                </button>
                <a href={`tel:${b.phone}`} className={styles.contact}>
                  <Icon name="chat" size={18} sw={1.8} /> Contact garage
                </a>
              </div>
            </article>
          );
        })}

        <button className={styles.resetLink} onClick={resetDemo}>
          Reset demo bookings
        </button>
      </div>

      {/* Inspection Photo Modal with Approve & Discard */}
      <InspectionPhotoModal
        booking={activeInspectionBooking}
        onApprove={handleApproveImage}
        onDiscard={handleDiscardImage}
        onClose={() => setInspectBookingId(null)}
      />

      {/* Itemized VAT Invoice Modal */}
      <InvoiceModal
        invoice={selectedInvoice}
        onClose={() => setSelectedInvoice(null)}
      />

      {/* Cancel Booking Confirmation Modal */}
      <ConfirmModal
        open={Boolean(pendingCancelBooking)}
        title="Cancel This Booking?"
        message={
          pendingCancelBooking
            ? `Are you sure you want to cancel your ${pendingCancelBooking.service} booking (${pendingCancelBooking.id}) with ${pendingCancelBooking.garage}?`
            : ""
        }
        confirmText="Yes, Cancel Booking"
        cancelText="Keep Booking"
        danger
        onConfirm={confirmCancelBooking}
        onCancel={() => setPendingCancelBooking(null)}
      />
    </>
  );
}