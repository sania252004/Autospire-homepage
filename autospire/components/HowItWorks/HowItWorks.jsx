"use client";
import { useState } from "react";
import styles from "./HowItWorks.module.css";

/* ---------- INLINE STEP & TOGGLE ICONS ---------- */
function StepIcon({ name, size = 20, sw = 1.8 }) {
  const paths = {
    car: (
      <>
        <path d="M5 17H3a1 1 0 0 1-1-1v-4a3.7 3.7 0 0 1 .2-1.1L3.6 7.9A1.5 1.5 0 0 1 5 7h8.2a2 2 0 0 1 1.5.7L17 10s3 .6 4.5 1A2 2 0 0 1 23 13v3a1 1 0 0 1-1 1h-2M9 17h6" />
        <circle cx="7" cy="17" r="2" />
        <circle cx="17" cy="17" r="2" />
      </>
    ),
    garage: (
      <>
        <path d="M3 10l9-7 9 7v11H3z" />
        <path d="M8 21v-6h8v6" />
      </>
    ),
    calendarCheck: (
      <>
        <rect x="3" y="4" width="18" height="17" rx="2" />
        <path d="M3 10h18M8 2v4M16 2v4" />
        <path d="m9 15 2 2 4-4" />
      </>
    ),
    edit: (
      <>
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
      </>
    ),
    layers: (
      <>
        <polygon points="12 2 2 7 12 12 22 7 12 2" />
        <polyline points="2 17 12 22 22 17" />
        <polyline points="2 12 12 17 22 12" />
      </>
    ),
    check: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),
    bolt: <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />,
    quote: (
      <>
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </>
    ),
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={sw}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

/* ---------- OPTION A: FIXED-PRICE BOOKING (5 steps merged into 3) ---------- */
const FIXED_PRICE_STEPS = [
  {
    num: "01",
    icon: "car",
    title: "Select Vehicle & Service",
    desc: "Choose your car’s make, model and year, then browse available services with upfront fixed prices.",
  },
  {
    num: "02",
    icon: "garage",
    title: "Choose Your Garage",
    desc: "Compare participating verified garages, ratings and real-time slot availability.",
  },
  {
    num: "03",
    icon: "calendarCheck",
    title: "Book, Confirm & Track",
    desc: "Pick your date, confirm your slot instantly, and follow live booking status updates.",
  },
];

/* ---------- OPTION B: REQUEST QUOTATIONS (5 steps merged into 3) ---------- */
const QUOTE_STEPS = [
  {
    num: "01",
    icon: "edit",
    title: "Describe & Submit Problem",
    desc: "Explain what your vehicle needs and upload photos or relevant details in seconds.",
  },
  {
    num: "02",
    icon: "layers",
    title: "Receive & Compare Quotes",
    desc: "Get up to three quotes from participating garages and compare pricing, proposed work and ratings.",
  },
  {
    num: "03",
    icon: "check",
    title: "Choose Garage & Confirm",
    desc: "Select your preferred workshop offer and confirm your service with confidence.",
  },
];

function HowItWorks() {
  const [option, setOption] = useState("fixed");

  const steps = option === "fixed" ? FIXED_PRICE_STEPS : QUOTE_STEPS;

  return (
    <section id="how" className={styles.section}>
      <div className="wrap">
        <div className={styles.container}>
          {/* ABOUT INTRO BANNER */}
          <div className={styles.aboutBanner}>
            <p>
              <b>Karevo</b> is a British-owned automotive services marketplace that makes car care in the UAE simpler and more transparent. Whether you need routine servicing, brake repairs, AC work or an RTA pre-inspection, you can explore verified garages, compare prices and ratings, and book with confidence. Choose a fixed-price service and book your slot instantly, or describe the problem and let garages compete for the job.
            </p>
          </div>

          {/* HEADER & OPTION TOGGLE */}
          <header className={styles.head}>
            <h2>How Karevo Works</h2>
            <p>Your service journey made simple, clear, and secure</p>

            <div className={styles.toggleWrap} role="tablist" aria-label="Booking options">
              <button
                type="button"
                role="tab"
                aria-selected={option === "fixed"}
                className={`${styles.toggleBtn} ${option === "fixed" ? styles.toggleActive : ""}`}
                onClick={() => setOption("fixed")}
              >
                <StepIcon name="bolt" size={15} sw={2} />
                Fixed-Price Booking
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={option === "quote"}
                className={`${styles.toggleBtn} ${option === "quote" ? styles.toggleActive : ""}`}
                onClick={() => setOption("quote")}
              >
                <StepIcon name="quote" size={15} sw={2} />
                Request Quotations
              </button>
            </div>
          </header>

          {/* 3 MERGED STEP CARDS */}
          <div className={styles.cardsGrid}>
            {steps.map((step) => (
              <article key={step.num} className={styles.stepCard}>
                <div className={styles.cardTop}>
                  <span className={styles.iconBox}>
                    <StepIcon name={step.icon} size={20} sw={1.9} />
                  </span>
                  <span className={styles.stepNum}>{step.num}</span>
                </div>

                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export { HowItWorks };
export default HowItWorks;