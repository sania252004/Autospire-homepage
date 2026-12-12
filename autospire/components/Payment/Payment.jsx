"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/Header/Header";
import Footer from "@/components/Footer/Footer";
import Icon from "@/components/Icon/Icon";
import { addBooking } from "@/lib/bookingStore";
import { addNotification } from "@/lib/notificationStore";
import { useAuth } from "@/lib/authStore";
import { money } from "@/lib/quotesData";
import styles from "./Payment.module.css";

const METHODS = [
  {
    id: "card",
    title: "Credit / Debit Card",
    sub: "Visa, Mastercard, American Express",
  },
  {
    id: "upi",
    title: "UPI Payment",
    sub: "Pay instantly via any UPI app / UPI ID",
  },
  {
    id: "garage",
    title: "Pay at Garage",
    sub: "Pay directly at the workshop when your service is done",
  },
];

export default function Payment() {
  const router = useRouter();
  const { user } = useAuth();
  const [emirate, setEmirate] = useState("Dubai");
  const [booking, setBooking] = useState(null);
  const [method, setMethod] = useState("card");

  // Card inputs
  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");

  // UPI input
  const [upiId, setUpiId] = useState("");

  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(false);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem("karevo_pending_booking");
      if (raw) {
        setBooking(JSON.parse(raw));
      }
    } catch {}
  }, []);

  function formatCardNumber(val) {
    const digits = val.replace(/\D/g, "").slice(0, 16);
    return digits.replace(/(.{4})/g, "$1 ").trim();
  }

  function formatExpiry(val) {
    const digits = val.replace(/\D/g, "").slice(0, 4);
    if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return digits;
  }

  function handleCompleteBooking(e) {
    e.preventDefault();
    setError("");

    if (!user) {
      setError("Please log in to complete your payment.");
      return;
    }

    if (method === "card") {
      if (!cardName.trim())
        return setError("Please enter the cardholder name.");
      if (cardNumber.replace(/\s/g, "").length < 16)
        return setError("Please enter a valid 16-digit card number.");
      if (expiry.length < 5)
        return setError("Please enter a valid expiry date (MM/YY).");
      if (cvv.length < 3)
        return setError("Please enter a valid 3 or 4-digit CVV.");
    }

    if (method === "upi") {
      if (!upiId.trim() || !upiId.includes("@")) {
        return setError("Please enter a valid UPI ID (e.g. name@upi).");
      }
    }

    setProcessing(true);

    const paymentLabel =
      method === "card"
        ? `Paid by Card (•••• ${cardNumber.replace(/\s/g, "").slice(-4)})`
        : method === "upi"
          ? `Paid via UPI (${upiId.trim()})`
          : "Pay at Garage";

    setTimeout(() => {
      addBooking({
        id: booking.id,
        type: booking.type,
        service: booking.service,
        vehicle: booking.vehicle,
        garage: booking.garage,
        garageId: booking.garageId,
        area: booking.area,
        date: booking.date,
        price: booking.price,
        paymentMethod: paymentLabel,
        paymentStatus: method === "garage" ? "Pay at Garage" : "Paid",
        pickupAddress: booking.pickupAddress || "",
        pickupPhone: booking.pickupPhone || "",
        status: "confirmed",
        step: 1,
        phone: booking.phone,
      });

      addNotification({
        title: "Booking confirmed",
        text: `${booking.service} at ${booking.garage} · ${booking.date} (${paymentLabel})`,
        href: "/my-bookings",
      });

      try {
        window.sessionStorage.removeItem("karevo_pending_booking");
      } catch {}

      setProcessing(false);
      setCompleted(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 500);
  }

  return (
    <div className={styles.shell}>
      <Header emirate={emirate} setEmirate={setEmirate} />

      <main className={styles.main}>
        <div className="wrap">
          {!booking && !completed ? (
            <div className={styles.emptyCard}>
              <h2>No pending booking found</h2>
              <p>Select a service and garage first to proceed to payment.</p>
              <a href="/book" className={styles.primaryBtn}>
                Book a Service
              </a>
            </div>
          ) : completed ? (
            <div className={styles.successCard}>
              <div className={styles.successIcon}>
                <Icon name="check" size={32} sw={2.8} />
              </div>
              <span className={styles.eyebrow}>BOOKING CONFIRMED</span>
              <h1>You&apos;re all set!</h1>
              <p className={styles.successSub}>
                Booking ID <b>{booking.id}</b> · {booking.service} at{" "}
                <b>{booking.garage}</b> on <b>{booking.date}</b>.
              </p>

              <div className={styles.receiptBox}>
                <div>
                  <span>Vehicle</span>
                  <b>{booking.vehicle}</b>
                </div>
                <div>
                  <span>Total Amount</span>
                  <b>{booking.price}</b>
                </div>
                <div>
                  <span>Payment Method</span>
                  <b>
                    {method === "card"
                      ? `Card ending in ${cardNumber.replace(/\s/g, "").slice(-4)}`
                      : method === "upi"
                        ? `UPI (${upiId})`
                        : "Pay at Garage"}
                  </b>
                </div>
                {booking.pickupAddress && (
                  <div>
                    <span>Pickup &amp; Delivery</span>
                    <b>{booking.pickupAddress}</b>
                  </div>
                )}
              </div>

              <div className={styles.successActions}>
                <a href="/my-bookings" className={styles.primaryBtn}>
                  View in My Bookings
                </a>
                <a href="/" className={styles.outlineBtn}>
                  Back to Home
                </a>
              </div>
            </div>
          ) : (
            <div className={styles.grid}>
              {/* LEFT: PAYMENT OPTIONS */}
              <section className={styles.paymentCard}>
                <button
                  type="button"
                  className={styles.backLink}
                  onClick={() => router.back()}
                >
                  ← Back to review
                </button>
                <h1>Choose payment method</h1>
                <p className={styles.sub}>
                  Pay online now via Card or UPI, or choose to pay directly when
                  you visit the garage.
                </p>

                <div className={styles.methodList}>
                  {METHODS.map((m) => {
                    const active = method === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setMethod(m.id);
                          setError("");
                        }}
                        className={`${styles.methodOption} ${active ? styles.methodActive : ""}`}
                      >
                        <span className={styles.radio}>
                          {active && <span className={styles.radioDot} />}
                        </span>
                        <div className={styles.methodText}>
                          <b>{m.title}</b>
                          <small>{m.sub}</small>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <form
                  onSubmit={handleCompleteBooking}
                  className={styles.formArea}
                >
                  {method === "card" && (
                    <div className={styles.fieldsBox}>
                      <label className={styles.field}>
                        Cardholder Name
                        <input
                          type="text"
                          placeholder="Name on card"
                          value={cardName}
                          onChange={(e) => {
                            setCardName(e.target.value);
                            setError("");
                          }}
                        />
                      </label>

                      <label className={styles.field}>
                        Card Number
                        <input
                          type="text"
                          inputMode="numeric"
                          placeholder="1234 5678 9012 3456"
                          value={cardNumber}
                          onChange={(e) => {
                            setCardNumber(formatCardNumber(e.target.value));
                            setError("");
                          }}
                        />
                      </label>

                      <div className={styles.twoCol}>
                        <label className={styles.field}>
                          Expiry Date
                          <input
                            type="text"
                            inputMode="numeric"
                            placeholder="MM/YY"
                            value={expiry}
                            onChange={(e) => {
                              setExpiry(formatExpiry(e.target.value));
                              setError("");
                            }}
                          />
                        </label>
                        <label className={styles.field}>
                          CVV
                          <input
                            type="password"
                            inputMode="numeric"
                            maxLength={4}
                            placeholder="•••"
                            value={cvv}
                            onChange={(e) => {
                              setCvv(
                                e.target.value.replace(/\D/g, "").slice(0, 4),
                              );
                              setError("");
                            }}
                          />
                        </label>
                      </div>
                    </div>
                  )}

                  {method === "upi" && (
                    <div className={styles.fieldsBox}>
                      <label className={styles.field}>
                        Enter your UPI ID
                        <input
                          type="text"
                          placeholder="yourname@okaxis / yourname@upi"
                          value={upiId}
                          onChange={(e) => {
                            setUpiId(e.target.value);
                            setError("");
                          }}
                        />
                      </label>
                      <small className={styles.upiHint}>
                        A payment request for <b>{booking.price}</b> will be
                        sent to your UPI app.
                      </small>
                    </div>
                  )}
                  {method === "garage" && (
                    <div className={styles.garagePayNote}>
                      <Icon name="garage" size={22} sw={1.8} />
                      <div>
                        <b>No advance online payment required</b>
                        <p>
                          Your slot at <strong>{booking.garage}</strong> is
                          locked in at the fixed price of{" "}
                          <strong>{booking.price}</strong>
                          <br />
                          You can pay by cash or card at the workshop.
                        </p>
                      </div>
                    </div>
                  )}
                  {error && (
                    <p className={styles.error} role="alert">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={processing}
                    className={styles.primaryBtn}
                  >
                    {processing
                      ? "Confirming..."
                      : method === "garage"
                        ? `Confirm Booking (${booking.price} at Garage)`
                        : `Pay ${booking.price} & Confirm Booking`}
                  </button>
                </form>
              </section>

              {/* RIGHT: ORDER & PICKUP SUMMARY */}
              <aside className={styles.summaryCard}>
                <h3>Booking Summary</h3>

                <dl className={styles.summaryList}>
                  <div>
                    <dt>Vehicle</dt>
                    <dd>{booking.vehicle}</dd>
                  </div>
                  <div>
                    <dt>Service</dt>
                    <dd>{booking.service}</dd>
                  </div>
                  <div>
                    <dt>Garage</dt>
                    <dd>
                      {booking.garage}, {booking.area}
                    </dd>
                  </div>
                  <div>
                    <dt>Date &amp; Time</dt>
                    <dd>{booking.date}</dd>
                  </div>
                  <div>
                    <dt>Warranty</dt>
                    <dd>{booking.warranty}</dd>
                  </div>
                  {booking.collection && booking.pickupAddress && (
                    <div className={styles.addressBlock}>
                      <dt>Pickup &amp; Delivery Address</dt>
                      <dd>{booking.pickupAddress}</dd>
                      {booking.pickupPhone && (
                        <small>Contact: {booking.pickupPhone}</small>
                      )}
                    </div>
                  )}
                </dl>

                <div className={styles.priceRows}>
                  <div>
                    <span>{booking.service}</span>
                    <b>{money(booking.baseAmount)}</b>
                  </div>
                  {booking.collectionFee > 0 && (
                    <div>
                      <span>Pickup &amp; delivery</span>
                      <b>{money(booking.collectionFee)}</b>
                    </div>
                  )}
                  <div>
                    <span>VAT (5%)</span>
                    <b>{money(booking.vatAmount)}</b>
                  </div>
                  <div className={styles.totalRow}>
                    <span>Total Payable</span>
                    <b>{booking.price}</b>
                  </div>
                </div>
              </aside>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
