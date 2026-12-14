"use client";
import { useState } from "react";
import Icon from "@/components/Icon/Icon";
import Dropdown from "@/components/Dropdown/Dropdown";
import LoginModal from "@/components/LoginModal/LoginModal";
import IssueCapture from "./IssueCapture";
import VehiclePicker from "./VehiclePicker";
import PhotoUpload from "./PhotoUpload";
import { useAuth } from "@/lib/authStore";
import { services, emirates, bookJourney, quoteJourney, garageJourney } from "@/lib/data";
import styles from "./Hero.module.css";

/* ---------- FULL-COLOR UK UNION JACK FLAG BADGE ---------- */
function UkFlag({ size = 32 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={styles.ukFlag}
    >
      <defs>
        <clipPath id="ukFlagClip">
          <rect x="1.5" y="5.5" width="29" height="21" rx="4" />
        </clipPath>
      </defs>

      <g clipPath="url(#ukFlagClip)">
        {/* Royal Blue Field */}
        <rect x="1.5" y="5.5" width="29" height="21" fill="#012169" />

        {/* White Diagonal Saltire */}
        <path
          d="M1.5 5.5 L30.5 26.5 M30.5 5.5 L1.5 26.5"
          stroke="#FFFFFF"
          strokeWidth="4.2"
        />

        {/* Red Diagonal Saltire */}
        <path
          d="M1.5 5.5 L30.5 26.5 M30.5 5.5 L1.5 26.5"
          stroke="#C8102E"
          strokeWidth="2.1"
        />

        {/* White Cross of St George */}
        <path
          d="M16 5.5 V26.5 M1.5 16 H30.5"
          stroke="#FFFFFF"
          strokeWidth="6.4"
        />

        {/* Red Cross of St George */}
        <path
          d="M16 5.5 V26.5 M1.5 16 H30.5"
          stroke="#C8102E"
          strokeWidth="3.8"
        />
      </g>

      {/* Crisp rounded border */}
      <rect
        x="1.5"
        y="5.5"
        width="29"
        height="21"
        rx="4"
        fill="none"
        stroke="#FFFFFF44"
        strokeWidth="1"
      />
    </svg>
  );
}

const TABS = [
  {
    id: "book", icon: "calendar", label: "Book a Service",
    tag: "SERVICES", desc: "See the exact price upfront and book instantly.",
    explainer: "Fixed-price booking: choose a service, see the price before you pay, and book your slot straight away.",
    servicePlaceholder: "Select Service",
    buttonText: "Search", steps: bookJourney,
  },
  {
    id: "quote", icon: "chat", label: "Request Quotations",
    tag: "COMPARE QUOTES", desc: "Describe the problem. Garages compete for your job.",
    explainer: "Competing quotations: your request goes to suitable garages. They send itemised quotes (parts, labour, VAT) and you pick the best.",
    servicePlaceholder: "Service type (optional)",
    buttonText: "Request Quotes", steps: quoteJourney,
  },
  {
    id: "garage", icon: "garage", label: "Find a Garage",
    tag: "BROWSE", desc: "Explore verified garages, ratings and prices.",
    explainer: "Browse verified garages near you, then book a fixed-price service or request a quote.",
    servicePlaceholder: "Select Service (optional)",
    buttonText: "Find Garages", steps: garageJourney,
  },
];

const TRUST_POINTS = [
  { icon: "uk",          line1: "British Owned",   line2: "" },
  { icon: "rta",         line1: "Verified Garages",       line2: "" },
  { icon: "scale",       line1: "Compare Prices",        line2: "" },
  { icon: "diagnostics", line1: "Book Instantly", line2: "" },
  { icon: "tag",     line1: "Transparent Pricing",   line2: "" },
];

export default function Hero({
  tab, setTab,
  vehicle, setVehicle,
  service, setService,
  emirate, setEmirate,
  problem, setProblem,
  onSearch,
  onIssueChange,
  onPhotosChange,
}) {
  const { user } = useAuth();
  const [error, setError] = useState("");
  const [loginOpen, setLoginOpen] = useState(false);
  const activeTab = TABS.find((t) => t.id === tab);
  const serviceNames = services.map((s) => s.title);

  function chooseTab(id) {
    setTab(id);
    setError("");
  }

  function submit() {
    if (tab !== "garage" && !vehicle) {
      setError("Please select your vehicle (make, model and year).");
      return;
    }
    if (tab === "book" && !service) {
      setError("Please select a service to see fixed prices.");
      return;
    }
    if (tab === "quote" && !service && !problem.trim()) {
      setError("Please choose a service type or describe the problem so garages can quote.");
      return;
    }
    setError("");

    if (tab === "quote" && !user) {
      setLoginOpen(true);
      return;
    }

    onSearch();
  }

  return (
    <section id="top" className={styles.hero}>
      <div className="wrap">

        <h1>
          Everything your<br />
          <span className={styles.highlight}>Car needs all in one place<br /></span>
        </h1>
        <p className={styles.subtitle}>From routine servicing and repairs to tyres, brakes, air conditioning and emergency assistance,<br />Karevo makes finding and booking trusted automotive services across the UAE simpler.<br/>Compare garages, get competitive quotations and book with confidence. Get garage<br/>quotes for request quotations.
</p>

        {/* THE THREE MAIN ACTIONS */}
        <div
          id="hero-box"
          className={styles.actionCards}
          role="tablist"
          style={{ scrollMarginTop: "92px" }}
        >
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              className={`${styles.actionCard} ${tab === t.id ? styles.active : ""}`}
              onClick={() => chooseTab(t.id)}
            >
              <span className={styles.cardIcon}><Icon name={t.icon} size={26} /></span>
              <span className={styles.cardBody}>
                <span className={styles.cardTag}>{t.tag}</span>
                <b>{t.label}</b>
                <small>{t.desc}</small>
              </span>
            </button>
          ))}
        </div>

        {/* THE WHITE BOX */}
        <div className={styles.searchBox}>
          <p className={styles.explainer}><Icon name="info" size={20} sw={1.8} /> {activeTab.explainer}</p>

          <VehiclePicker onChange={setVehicle} />

          <div className={styles.fieldsRow}>
            <Dropdown icon="servicing" placeholder={activeTab.servicePlaceholder} value={service} onChange={setService} options={serviceNames} />
            <Dropdown icon="pin" placeholder="Select Location" value={emirate} onChange={setEmirate} options={emirates} format={(e) => `${e}, UAE`} />
          </div>

          {tab === "quote" && (
            <>
              <textarea
                className={styles.problem}
                placeholder="Describe the problem (e.g. grinding noise when braking, warning light on, AC not cooling)"
                value={problem}
                onChange={(e) => setProblem(e.target.value)}
              />
              <PhotoUpload onChange={onPhotosChange} />
              <IssueCapture onChange={onIssueChange} />
            </>
          )}

          <div className={styles.actionRow}>
            <span className={styles.formError} role="alert">{error}</span>
            <button className={`btn ${styles.searchButton}`} onClick={submit}>
              <Icon name="search" size={22} sw={2.2} />
              {activeTab.buttonText}
            </button>
          </div>

          <ol className={styles.journey}>
            {activeTab.steps.map((text, i) => (
              <li key={text}><span className={styles.stepNum}>{i + 1}</span>{text}</li>
            ))}
          </ol>
        </div>

        {/* THE 5 TRUST POINTS */}
        <div className={styles.trustRow}>
          {TRUST_POINTS.map((point) => (
            <div key={point.line1} className={styles.trustPoint}>
              {point.icon === "uk" ? (
                <UkFlag size={32} />
              ) : (
                <Icon name={point.icon} size={32} sw={1.4} />
              )}
              <span>
                {point.line1}
                {point.line2 && <><br />{point.line2}</>}
              </span>
            </div>
          ))}
        </div>

      </div>

      <LoginModal
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
        onSuccess={() => onSearch()}
      />
    </section>
  );
}