"use client";
import { useState } from "react";
import Header from "@/components/Header/Header";
import Footer from "@/components/Footer/Footer";
import Icon from "@/components/Icon/Icon";
import { emirates } from "@/lib/data";
import styles from "./page.module.css";

const SPECIALISATIONS = [
  "General Servicing",
  "Mechanical Repair",
  "Brake Service",
  "Tyres & Alignment",
  "Diagnostics & Electrical",
  "Battery Service",
  "AC & Climate Control",
  "Body & Paint",
  "RTA Pre-Inspection",
  "Car Wash & Detailing",
  "Emergency Recovery",
];

export default function PartnerRegisterPage() {
  const [emirate, setEmirate] = useState("Dubai");
  const [form, setForm] = useState({
    garageName: "",
    contactName: "",
    email: "",
    phone: "",
    emirate: "Dubai",
    area: "",
    tradeLicence: "",
    bays: "1-3",
    mobileService: false,
    collectionDelivery: true,
    services: ["General Servicing", "Mechanical Repair"],
  });
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function toggleService(title) {
    setForm((prev) => {
      const exists = prev.services.includes(title);
      return {
        ...prev,
        services: exists
          ? prev.services.filter((s) => s !== title)
          : [...prev.services, title],
      };
    });
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.garageName.trim() || !form.contactName.trim() || !form.phone.trim() || !form.email.trim()) {
      setError("Please fill in your garage name, contact person, phone number and business email.");
      return;
    }
    if (!form.tradeLicence.trim()) {
      setError("Please enter your UAE Trade Licence number for verification.");
      return;
    }
    if (form.services.length === 0) {
      setError("Please select at least one service category your workshop offers.");
      return;
    }

    setError("");
    setSubmitted(true);
  }

  return (
    <>
      <Header emirate={emirate} setEmirate={setEmirate} />

      <main className={styles.page}>
        <div className="wrap">
          <div className={styles.grid}>
            <div className={styles.infoCol}>
              <span className={styles.badge}>KAREVO GARAGE PARTNER PROGRAM</span>
              <h1>Grow Your Garage with Karevo.</h1>
              <p className={styles.lead}>
                Join the UAE’s trusted automotive services marketplace. Receive qualified customer
                bookings, respond to itemized quotation requests and manage your workshop profile
                in one place.
              </p>

              <div className={styles.benefitsBox}>
                <h3>Why Workshops Partner with Karevo</h3>
                <ul>
                  <li>
                    <Icon name="check" size={16} sw={2.6} />
                    <span>Direct fixed-price bookings &amp; custom quotation leads</span>
                  </li>
                  <li>
                    <Icon name="check" size={16} sw={2.6} />
                    <span>Verified Karevo Workshop badge to build driver trust</span>
                  </li>
                  <li>
                    <Icon name="check" size={16} sw={2.6} />
                    <span>Full control over services, pricing, bays and availability</span>
                  </li>
                  <li>
                    <Icon name="check" size={16} sw={2.6} />
                    <span>Dedicated onboarding &amp; UAE partner support team</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className={styles.formCard}>
              {submitted ? (
                <div className={styles.successBox}>
                  <div className={styles.successIcon}>
                    <Icon name="check" size={28} sw={2.6} />
                  </div>
                  <h2>Partner Application Received</h2>
                  <p>
                    Thank you, <b>{form.contactName}</b>. Our UAE Garage Onboarding team is reviewing
                    <b> {form.garageName}</b> (Trade Licence: <b>{form.tradeLicence}</b>) and will
                    contact you at <b>{form.email}</b> within 1 business day.
                  </p>
                  <a href="/" className={styles.homeBtn}>
                    Return to Homepage
                  </a>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className={styles.form} noValidate>
                  <h2>Workshop Registration</h2>
                  <p className={styles.formSub}>
                    Complete your workshop details below to begin verification.
                  </p>

                  <div className={styles.fields}>
                    <label className={styles.field}>
                      <span>Garage / Company Name *</span>
                      <input
                        type="text"
                        value={form.garageName}
                        onChange={(e) => setForm({ ...form, garageName: e.target.value })}
                        placeholder="e.g. Al Quoz Performance Motors"
                      />
                    </label>

                    <label className={styles.field}>
                      <span>UAE Trade Licence Number *</span>
                      <input
                        type="text"
                        value={form.tradeLicence}
                        onChange={(e) => setForm({ ...form, tradeLicence: e.target.value })}
                        placeholder="e.g. CN-1234567"
                      />
                    </label>

                    <label className={styles.field}>
                      <span>Contact Person Name *</span>
                      <input
                        type="text"
                        value={form.contactName}
                        onChange={(e) => setForm({ ...form, contactName: e.target.value })}
                        placeholder="Full name & role"
                      />
                    </label>

                    <label className={styles.field}>
                      <span>Mobile / WhatsApp Number *</span>
                      <input
                        type="tel"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        placeholder="+971 50 000 0000"
                      />
                    </label>

                    <label className={styles.field}>
                      <span>Business Email *</span>
                      <input
                        type="email"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="service@yourgarage.ae"
                      />
                    </label>

                    <label className={styles.field}>
                      <span>Emirate *</span>
                      <select
                        value={form.emirate}
                        onChange={(e) => setForm({ ...form, emirate: e.target.value })}
                      >
                        {emirates.map((em) => (
                          <option key={em} value={em}>
                            {em}, UAE
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className={styles.field}>
                      <span>Industrial Area / District</span>
                      <input
                        type="text"
                        value={form.area}
                        onChange={(e) => setForm({ ...form, area: e.target.value })}
                        placeholder="e.g. Al Quoz Industrial 3, Umm Ramool"
                      />
                    </label>

                    <label className={styles.field}>
                      <span>Service Bays</span>
                      <select
                        value={form.bays}
                        onChange={(e) => setForm({ ...form, bays: e.target.value })}
                      >
                        <option value="1-3">1 – 3 Service Bays</option>
                        <option value="4-8">4 – 8 Service Bays</option>
                        <option value="9+">9+ Service Bays / Multi-Branch</option>
                      </select>
                    </label>
                  </div>

                  <div className={styles.chipsSection}>
                    <span className={styles.chipsLabel}>Services Offered *</span>
                    <div className={styles.chips}>
                      {SPECIALISATIONS.map((srv) => {
                        const active = form.services.includes(srv);
                        return (
                          <button
                            key={srv}
                            type="button"
                            onClick={() => toggleService(srv)}
                            className={`${styles.chip} ${active ? styles.chipActive : ""}`}
                          >
                            {srv}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className={styles.checks}>
                    <label>
                      <input
                        type="checkbox"
                        checked={form.collectionDelivery}
                        onChange={(e) =>
                          setForm({ ...form, collectionDelivery: e.target.checked })
                        }
                      />
                      <span>We offer customer vehicle collection &amp; delivery</span>
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        checked={form.mobileService}
                        onChange={(e) =>
                          setForm({ ...form, mobileService: e.target.checked })
                        }
                      />
                      <span>We operate mobile service vans</span>
                    </label>
                  </div>

                  {error && <p className={styles.error}>{error}</p>}

                  <button type="submit" className={styles.submitBtn}>
                    Submit Partner Application →
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}