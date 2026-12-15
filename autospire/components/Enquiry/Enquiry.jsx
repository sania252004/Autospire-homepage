"use client";
import { useEffect, useState } from "react";
import Icon from "@/components/Icon/Icon";
import { useAuth } from "@/lib/authStore";
import {
  services,
  emirates,
  carModels,
  carMakes,
  carYears,
  BRAND,
  PHONE,
  TEL,
  EMAIL,
  ADDRESS,
  HOURS,
} from "@/lib/data";
import styles from "./Enquiry.module.css";

const PARTNER_HIGHLIGHTS = [
  "Direct bookings & itemized quote requests",
  "Full control over services, bays & pricing",
  "Verified badge to grow your customer base",
];

function parseVehicle(text) {
  const parts = (text || "").split(" ");
  const year = /^\d{4}$/.test(parts[0]) ? parts[0] : "";
  const rest = year ? parts.slice(1).join(" ") : text || "";
  const make = carMakes.find((m) => rest.startsWith(m)) || "";
  const model = make ? rest.slice(make.length).trim() : "";
  return { year, make, model };
}

function ContactItem({ icon, label, children }) {
  return (
    <li>
      <span>
        <Icon name={icon} size={20} />
      </span>
      <div>
        <small>{label}</small>
        {children}
      </div>
    </li>
  );
}

function ThankYou({ onSendAnother }) {
  return (
    <div className={`${styles.form} ${styles.success}`}>
      <Icon name="check" size={40} sw={2.4} />
      <h3>Thank you!</h3>
      <p>Your enquiry has been received. Our team will contact you shortly.</p>
      <button className="btn line" onClick={onSendAnother}>
        Send another enquiry
      </button>
    </div>
  );
}

export default function Enquiry({
  vehicle,
  setVehicle,
  service,
  setService,
  emirate,
  setEmirate,
}) {
  const { user } = useAuth();
  const [sent, setSent] = useState(false);

  const first = parseVehicle(vehicle);
  const [make, setMake] = useState(first.make);
  const [model, setModel] = useState(first.model);
  const [year, setYear] = useState(first.year);

  useEffect(() => {
    if (!vehicle) {
      setMake("");
      setModel("");
      setYear("");
      return;
    }

    const p = parseVehicle(vehicle);
    if (p.make && p.model && p.year) {
      setMake(p.make);
      setModel(p.model);
      setYear(p.year);
    }
  }, [vehicle]);

  function update(nextMake, nextModel, nextYear) {
    setMake(nextMake);
    setModel(nextModel);
    setYear(nextYear);
    setVehicle(
      nextMake && nextModel && nextYear
        ? `${nextYear} ${nextMake} ${nextModel}`
        : "",
    );
  }

  function handleSubmit(event) {
    event.preventDefault();
    setSent(true);
  }

  return (
    <section id="enquiry" className={styles.section}>
      <div className={`wrap ${styles.layout}`} style={{ alignItems: "stretch" }}>
        <div
          className={styles.intro}
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: user ? "flex-start" : "space-between",
            gap: "24px",
          }}
        >
          <div>
            <h2>Enquiry</h2>
            <p>Tell us what your car needs and we will get back to you fast.</p>

            <ul className={styles.contactList} style={{ marginTop: "20px" }}>
              <ContactItem icon="phone" label="Call us">
                <a href={TEL}>{PHONE}</a>
              </ContactItem>
              <ContactItem icon="mail" label="Email">
                <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
              </ContactItem>
              <ContactItem icon="pin" label="Location">
                {ADDRESS}
              </ContactItem>
              <ContactItem icon="clock" label="Opening hours">
                {HOURS.map(({ days, time }) => (
                  <div key={days}>
                    {days}: {time}
                  </div>
                ))}
              </ContactItem>
            </ul>
          </div>

          {/* GARAGE PARTNER BOX (hidden when logged in as a customer) */}
          {!user && (
            <div
              id="partner"
              className={styles.partner}
              style={{
                marginTop: "12px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div>
                <h3>Grow Your Garage with {BRAND}.</h3>
                <p style={{ marginBottom: "14px" }}>
                  Connect with more UAE drivers and grow your workshop through {BRAND}.
                </p>

                <ul
                  style={{
                    listStyle: "none",
                    padding: 0,
                    margin: "0 0 18px",
                    display: "grid",
                    gap: "8px",
                    fontSize: "0.88rem",
                  }}
                >
                  {PARTNER_HIGHLIGHTS.map((item) => (
                    <li
                      key={item}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                      }}
                    >
                      <span style={{ color: "var(--teal)", display: "inline-flex" }}>
                        <Icon name="check" size={14} sw={2.8} />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <a
                href="/partner-register"
                className="btn"
                style={{ alignSelf: "flex-start" }}
              >
                Become a Karevo Partner
              </a>
            </div>
          )}
        </div>

        {sent ? (
          <ThankYou onSendAnother={() => setSent(false)} />
        ) : (
          <form className={styles.form} onSubmit={handleSubmit}>
            <div className={styles.twoColumns}>
              <label>
                Full name
                <input required placeholder="Your name" />
              </label>
              <label>
                Phone
                <input required type="tel" placeholder="+971 5X XXX XXXX" />
              </label>
            </div>

            <div className={styles.twoColumns}>
              <label>
                Email
                <input type="email" placeholder="you@email.com" />
              </label>
              <label>
                Emirate
                <select
                  value={emirate}
                  onChange={(e) => setEmirate(e.target.value)}
                >
                  {emirates.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className={styles.twoColumns}>
              <label>
                Make
                <select
                  value={make}
                  onChange={(e) => update(e.target.value, "", year)}
                >
                  <option value="">Select make</option>
                  {carMakes.map((m) => (
                    <option key={m}>{m}</option>
                  ))}
                </select>
              </label>
              <label>
                Model
                <select
                  value={model}
                  disabled={!make}
                  onChange={(e) => update(make, e.target.value, year)}
                >
                  <option value="">Select model</option>
                  {(carModels[make] || []).map((m) => (
                    <option key={m}>{m}</option>
                  ))}
                </select>
              </label>
            </div>

            <div className={styles.twoColumns}>
              <label>
                Year
                <select
                  value={year}
                  onChange={(e) => update(make, model, e.target.value)}
                >
                  <option value="">Select year</option>
                  {carYears.map((y) => (
                    <option key={y}>{y}</option>
                  ))}
                </select>
              </label>
              <label>
                Service
                <select
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                >
                  <option value="">Select service</option>
                  {services.map((s) => (
                    <option key={s.id}>{s.title}</option>
                  ))}
                </select>
              </label>
            </div>

            <label>
              Message
              <textarea
                rows={4}
                placeholder="Describe the problem or what you need"
              />
            </label>

            <button className="btn" type="submit">
              Send Enquiry <Icon name="arrow" size={18} sw={2.2} />
            </button>
          </form>
        )}
      </div>
    </section>
  );
}