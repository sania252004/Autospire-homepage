"use client";

import { useEffect, useState } from "react";
import Icon from "@/components/Icon/Icon";
import { BRAND, PHONE, TEL, EMAIL, ADDRESS, HOURS } from "@/lib/data";
import { addNotification } from "@/lib/notificationStore";
import styles from "./HelpSupport.module.css";

/* ---------- THE QUESTIONS AND ANSWERS (edit the text here) ---------- */
const TOPICS = ["Booking", "Quotes", "Vehicles", "Account", "Garage partners"];

const FAQS = [
  { topic: "Booking", q: "How does fixed-price booking work?",
    a: "Choose your vehicle and a service, compare garages with fixed prices, pick a time slot and confirm. The price you see, plus 5% VAT, is the price you pay." },
  { topic: "Booking", q: "Can I reschedule or cancel a booking?",
    a: "Yes. Open My Bookings and use Reschedule or Cancel on any booking that is not completed. A new time has to be confirmed by the garage." },
  { topic: "Booking", q: "What do the booking statuses mean?",
    a: "Pending means we are waiting for the garage. Confirmed means the garage accepted. Vehicle collection means your car is being collected. Being serviced means work has started. Completed means it is finished." },
  { topic: "Quotes", q: "How do quotations work?",
    a: "Describe the problem and your request goes to three suitable garages. They reply with itemised quotes (parts, labour, VAT and extras). You compare them and choose one." },
  { topic: "Quotes", q: "How long is a quotation valid?",
    a: "Each quote shows its own countdown. When it runs out you can no longer choose that quote, so decide before the timer ends." },
  { topic: "Quotes", q: "Can I add photos or a video of the problem?",
    a: "Yes. On the Request Quotations tab you can add up to five photos, record the noise your car makes or upload a video." },
  { topic: "Vehicles", q: "How many vehicles can I save?",
    a: "Up to five. Each vehicle has its own dashboard with reminders, history and documents." },
  { topic: "Vehicles", q: "How do service reminders work?",
    a: "Update your mileage in My Vehicles and we alert you 1,000 km before a service is due. Insurance and registration reminders appear 30 days before they expire." },
  { topic: "Account", q: "How do I change my details?",
    a: "Open Profile & Settings from the account menu at the top right of any page." },
  { topic: "Garage partners", q: "I own a garage. How do I join?",
    a: `Use the Partner with ${BRAND} button in the Enquiry section of the homepage. Send us your details and our partner team will get in touch.` },
];

const FORM_TOPICS = ["Booking", "Quotes", "Vehicles", "Account", "Something else"];

/* The messages a customer sent are kept in the browser for now. The backend replaces this later. */
const REQUESTS_KEY = "karevo.supportRequests.v1";

function loadRequests() {
  try {
    const stored = JSON.parse(localStorage.getItem(REQUESTS_KEY));
    if (Array.isArray(stored)) return stored;
  } catch {}
  return [];
}

function storeRequests(list) {
  try {
    localStorage.setItem(REQUESTS_KEY, JSON.stringify(list));
  } catch {}
}

/* ---------- THE PAGE ---------- */
export default function HelpSupport() {
  // search box, topic chip and the question that is open
  const [search, setSearch] = useState("");
  const [topic, setTopic] = useState("All");
  const [openQuestion, setOpenQuestion] = useState("");

  // the contact form
  const [formTopic, setFormTopic] = useState(FORM_TOPICS[0]);
  const [reference, setReference] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sentId, setSentId] = useState("");

  // the customer's earlier messages
  const [requests, setRequests] = useState([]);
  useEffect(() => {
    setRequests(loadRequests());
  }, []);

  // questions that match the topic chip and the search words
  const text = search.trim().toLowerCase();
  const shown = FAQS.filter((faq) => {
    const topicOk = topic === "All" || faq.topic === topic;
    const searchOk = !text || (faq.q + " " + faq.a).toLowerCase().includes(text);
    return topicOk && searchOk;
  });

  function sendMessage(event) {
    event.preventDefault();

    if (message.trim().length < 10) {
      setError("Please write at least a few words so we can help.");
      return;
    }

    const request = {
      id: "HS-" + Math.floor(1000 + Math.random() * 9000),
      topic: formTopic,
      reference: reference.trim(),
      message: message.trim(),
      date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
      status: "Received",
    };

    // TODO: send "request" to your server or email service here

    const next = [request, ...requests].slice(0, 5);   // keep the last 5
    setRequests(next);
    storeRequests(next);

    addNotification({ title: "Support request received", text: `${request.id} · ${request.topic}`, href: "/help" });

    setSentId(request.id);
    setMessage("");
    setReference("");
    setError("");
  }

  return (
    <>
      <section className={styles.banner}>
        <h1>Help & Support</h1>
        <p>Find quick answers or get in touch with our team.</p>
      </section>

      <div className={styles.page}>

        {/* ---------- SEARCH ---------- */}
        <section className={styles.card}>
          <label className={styles.search}>
            <Icon name="search" size={22} sw={1.8} />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search for help, e.g. cancel a booking"
              aria-label="Search help"
            />
          </label>
        </section>

        {/* ---------- WAYS TO REACH US ---------- */}
        <div className={styles.contacts}>
          <a href={TEL} className={styles.contact}>
            <span className={styles.contactIcon}><Icon name="phone" size={24} sw={1.7} /></span>
            <div>
              <small>Call us</small>
              <b>{PHONE}</b>
            </div>
          </a>

          <a href={`mailto:${EMAIL}`} className={styles.contact}>
            <span className={styles.contactIcon}><Icon name="mail" size={24} sw={1.7} /></span>
            <div>
              <small>Email us</small>
              <b>{EMAIL}</b>
            </div>
          </a>

          <div className={styles.contact}>
            <span className={styles.contactIcon}><Icon name="clock" size={24} sw={1.7} /></span>
            <div>
              <small>Opening hours</small>
              {HOURS.map(({ days, time }) => (
                <span key={days} className={styles.hours}>{days}: {time}</span>
              ))}
            </div>
          </div>
        </div>

        {/* ---------- QUESTIONS ---------- */}
        <section className={styles.card}>
          <h2>Frequently asked questions</h2>

          {/* topic chips */}
          <div className={styles.chips}>
            {["All", ...TOPICS].map((name) => (
              <button
                key={name}
                type="button"
                className={`${styles.chip} ${topic === name ? styles.chipOn : ""}`}
                onClick={() => setTopic(name)}
                aria-pressed={topic === name}
              >
                {name}
              </button>
            ))}
          </div>

          {shown.length === 0 && (
            <p className={styles.empty}>
              No answers match your search. Send us a message below and we will help you personally.
            </p>
          )}

          {/* one question: click to open the answer */}
          {shown.map((faq) => {
            const open = openQuestion === faq.q;
            return (
              <div key={faq.q} className={`${styles.faq} ${open ? styles.faqOpen : ""}`}>
                <button
                  type="button"
                  className={styles.question}
                  onClick={() => setOpenQuestion(open ? "" : faq.q)}
                  aria-expanded={open}
                >
                  <span>{faq.q}</span>
                  <span className={styles.arrow}><Icon name="down" size={18} sw={2.4} /></span>
                </button>
                {open && <p className={styles.answer}>{faq.a}</p>}
              </div>
            );
          })}
        </section>

        {/* ---------- SEND A MESSAGE ---------- */}
        <section className={styles.card}>
          <h2>Still need help? Send us a message</h2>
          <p className={styles.sub}>Our team replies during opening hours. {ADDRESS}.</p>

          {sentId && (
            <p className={styles.success} role="status">
              <Icon name="check" size={18} sw={3} />
              Thank you! Your request <b>{sentId}</b> was received. We will get back to you soon.
            </p>
          )}

          <form className={styles.form} onSubmit={sendMessage}>
            <div className={styles.twoColumns}>
              <label>
                Topic
                <select value={formTopic} onChange={(e) => setFormTopic(e.target.value)}>
                  {FORM_TOPICS.map((name) => <option key={name}>{name}</option>)}
                </select>
              </label>

              <label>
                Booking or quote number (optional)
                <input value={reference} onChange={(e) => setReference(e.target.value)} placeholder="e.g. AS-1042" maxLength={30} />
              </label>
            </div>

            <label>
              Your message
              <textarea
                rows={5}
                value={message}
                onChange={(e) => { setMessage(e.target.value); setError(""); }}
                placeholder="Tell us what happened and how we can help"
                maxLength={1000}
              />
            </label>

            {error && <p className={styles.error} role="alert">{error}</p>}

            <button type="submit" className={styles.send}>Send message</button>
          </form>
        </section>

        {/* ---------- EARLIER MESSAGES ---------- */}
        {requests.length > 0 && (
          <section className={styles.card}>
            <h2>Your recent requests</h2>

            {requests.map((request) => (
              <div key={request.id} className={styles.request}>
                <div className={styles.requestTop}>
                  <b>{request.id}</b>
                  <span className={styles.pill}>{request.status}</span>
                </div>
                <small>
                  {request.topic} · {request.date}{request.reference ? ` · ${request.reference}` : ""}
                </small>
                <p>{request.message.length > 110 ? request.message.slice(0, 110) + "…" : request.message}</p>
              </div>
            ))}
          </section>
        )}

      </div>
    </>
  );
}