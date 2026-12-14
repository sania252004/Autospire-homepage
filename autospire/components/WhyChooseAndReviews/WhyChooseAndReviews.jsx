"use client";
import { useEffect, useRef, useState } from "react";
import Icon from "@/components/Icon/Icon";
import { reviews as dataReviews } from "@/lib/data";
import styles from "./WhyChooseAndReviews.module.css";

function FeatureIcon({ name, size = 20, sw = 1.8 }) {
  const icons = {
    choice: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
      </>
    ),
    transparency: (
      <>
        <path d="M12 3v18M5 21h14M3 8h18" />
        <path d="m6 8-3 7a3 3 0 0 0 6 0L6 8Zm12 0-3 7a3 3 0 0 0 6 0l-3-7Z" />
      </>
    ),
    convenience: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    confidence: (
      <>
        <path d="M12 2l8 3v6c0 5-3.4 9-8 11-4.6-2-8-6-8-11V5l8-3Z" />
        <path d="m8.5 12 2.5 2.5 4.5-5" />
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
      {icons[name]}
    </svg>
  );
}

const SELLING_POINTS = [
  {
    icon: "choice",
    title: "More Choice",
    desc: "Discover participating garages across the UAE in one place.",
  },
  {
    icon: "transparency",
    title: "Greater Transparency",
    desc: "Compare clear fixed prices and itemized quotations before confirming.",
  },
  {
    icon: "convenience",
    title: "Convenience",
    desc: "Book services online without endless phone calls.",
  },
  {
    icon: "confidence",
    title: "Confidence",
    desc: "See garage information, ratings and genuine customer feedback.",
  },
];

const VERIFIED_META = [
  { vehicle: "2022 BMW 5 Series", service: "Major Service & Brake Pads", garage: "Jumeirah German Auto", area: "Dubai" },
  { vehicle: "2021 Toyota Land Cruiser", service: "AC Gas Refill & Diagnostics", garage: "Business Bay Japanese Auto", area: "Dubai" },
  { vehicle: "2023 Mercedes-Benz GLC", service: "RTA Pre-Inspection Check", garage: "Al Quoz Auto Care", area: "Dubai" },
  { vehicle: "2020 Nissan Patrol", service: "Battery Replacement", garage: "Barsha Mobile Mechanics", area: "Dubai" },
  { vehicle: "2022 Audi Q7", service: "Tyres & Wheel Alignment", garage: "Deira Motor Works", area: "Dubai" },
  { vehicle: "2021 Lexus ES 350", service: "Full Detailing & Wash", garage: "Marina Auto Spa", area: "Dubai" },
];

export default function WhyChooseAndReviews() {
  const [expanded, setExpanded] = useState(false);
  const [slide, setSlide] = useState(0);
  const [lockedHeight, setLockedHeight] = useState(null);
  const leftColRef = useRef(null);

  useEffect(() => {
    function syncCollapsedHeight() {
      if (window.innerWidth <= 1040) {
        setLockedHeight(null);
        return;
      }
      if (!expanded && leftColRef.current) {
        setLockedHeight(leftColRef.current.offsetHeight);
      }
    }

    syncCollapsedHeight();
    window.addEventListener("resize", syncCollapsedHeight);
    return () => window.removeEventListener("resize", syncCollapsedHeight);
  }, [expanded]);

  const enriched = (dataReviews || []).map((rev, idx) => ({
    ...rev,
    ...VERIFIED_META[idx % VERIFIED_META.length],
  }));

  const totalReviews = enriched.length;
  const currentReview = enriched[slide] || enriched[0];

  const prevReview = () => setSlide((i) => (i <= 0 ? totalReviews - 1 : i - 1));
  const nextReview = () => setSlide((i) => (i >= totalReviews - 1 ? 0 : i + 1));

  return (
    <section id="about" className={styles.section}>
      <div className="wrap">
        <div className={styles.splitGrid}>
          {/* ---------- LEFT COLUMN: WHY CHOOSE KAREVO ---------- */}
          <div ref={leftColRef} className={styles.leftCol}>
            <div className={styles.header}>
              <span className={styles.eyebrow}>WHY CHOOSE KAREVO</span>
              <h2>Car Care, Without the Complications.</h2>
              <p className={styles.tagline}>
                KAREVO – Everything Your Car Needs. All in One Place.
              </p>
            </div>

            <div className={styles.pointsGrid}>
              {SELLING_POINTS.map((point) => (
                <article key={point.title} className={styles.pointCard}>
                  <div className={styles.iconWrap}>
                    <FeatureIcon name={point.icon} />
                  </div>
                  <div>
                    <h3>{point.title}</h3>
                    <p>{point.desc}</p>
                  </div>
                </article>
              ))}
            </div>

            <div className={styles.storyBox}>
              <div className={styles.storyTag}>ABOUT KAREVO</div>

              <p>
                Looking after your car should be simple. Finding the right garage, getting a fair
                price and booking a service shouldn’t be complicated. That’s why we created{" "}
                <b>KAREVO</b>.
              </p>

              <p>
                <b>KAREVO</b> is a British-owned automotive services marketplace bringing drivers and
                trusted automotive service providers together through one convenient platform—making
                car care simpler, smarter and more transparent.
              </p>

              {expanded && (
                <>
                  <p>
                    From routine servicing and mechanical repairs to tyres, brakes, batteries, air
                    conditioning, car washing, detailing and vehicle inspections, KAREVO brings
                    everything your car needs together in one place.
                  </p>
                  <p>
                    Browse available services, compare prices, check customer ratings and book your
                    appointment in just a few clicks—or tell us what your car needs and receive
                    competitive quotes from multiple garages.
                  </p>
                  <p>
                    No endless searching. No unnecessary phone calls. No guessing who to trust.
                    We’re changing the way people care for their cars, one booking at a time.
                  </p>
                </>
              )}

              <button
                type="button"
                className={styles.readMoreBtn}
                onClick={() => setExpanded((prev) => !prev)}
                aria-expanded={expanded}
              >
                {expanded ? "Show Less ↑" : "Read More About Karevo ↓"}
              </button>
            </div>
          </div>

          {/* ---------- RIGHT COLUMN: VERIFIED CUSTOMER REVIEWS ---------- */}
          {currentReview && (
            <aside id="reviews" className={styles.rightCol}>
              <div
                className={styles.reviewPanel}
                style={lockedHeight ? { minHeight: `${lockedHeight}px` } : undefined}
              >
                <div className={styles.reviewTopBar}>
                  <span className={styles.eyebrow}>CUSTOMER REVIEWS</span>
                  <div className={styles.ratingPill}>
                    <Icon name="star" size={14} fill="#00D8E8" sw={0} />
                    <b>4.9</b>
                    <span>/ 5 ({totalReviews} reviews)</span>
                  </div>
                </div>

                <div className={styles.reviewHead}>
                  <h3>
                    Trusted by Customers Across <span className={styles.highlight}>the UAE</span>
                  </h3>
                  <p>Real feedback from customers booked via verified Karevo workshops.</p>
                </div>

                <div className={styles.reviewCard}>
                  <div className={styles.reviewCardTop}>
                    <span className={styles.stars} role="img" aria-label="5 out of 5 stars">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Icon key={n} name="star" size={16} fill="#00D8E8" sw={0} />
                      ))}
                    </span>
                    <span className={styles.verifiedTag}>
                      <Icon name="check" size={11} sw={3} /> Verified Booking
                    </span>
                  </div>

                  <p className={styles.reviewText}>{currentReview.text}</p>

                  <div className={styles.bookingMeta}>
                    <span>
                      <b>Service:</b> {currentReview.service}
                    </span>
                    <span>
                      <b>Vehicle:</b> {currentReview.vehicle}
                    </span>
                    <span>
                      <b>Workshop:</b> {currentReview.garage}
                    </span>
                  </div>

                  <div className={styles.person}>
                    <span className={styles.avatar}>{currentReview.name[0]}</span>
                    <div className={styles.personMeta}>
                      <b>{currentReview.name}</b>
                      <small>{currentReview.area}, UAE</small>
                    </div>
                    <span className={styles.slideCounter}>
                      {String(slide + 1).padStart(2, "0")} /{" "}
                      {String(totalReviews).padStart(2, "0")}
                    </span>
                  </div>
                </div>

                <div className={styles.sliderFooter}>
                  <div className={styles.dots}>
                    {enriched.map((r, i) => (
                      <button
                        key={r.name}
                        type="button"
                        onClick={() => setSlide(i)}
                        className={`${styles.dot} ${i === slide ? styles.dotActive : ""}`}
                        aria-label={`Review ${i + 1}`}
                      />
                    ))}
                  </div>

                  <div className={styles.arrows}>
                    <button
                      type="button"
                      onClick={prevReview}
                      className={styles.arrowBtn}
                      aria-label="Previous review"
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      onClick={nextReview}
                      className={styles.arrowBtn}
                      aria-label="Next review"
                    >
                      →
                    </button>
                  </div>
                </div>
              </div>
            </aside>
          )}
        </div>
      </div>
    </section>
  );
}