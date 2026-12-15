"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Icon from "@/components/Icon/Icon";
import styles from "./Faqs.module.css";

const FAQ_ITEMS = [
  {
    q: "What is Karevo?",
    a: "Karevo is a British-owned automotive services marketplace in the UAE that connects vehicle owners with verified garages and mobile mechanics. You can compare fixed-price packages, request competitive repair quotations and book appointments in one place.",
  },
  {
    q: "How does Karevo work?",
    a: "Choose between two simple journeys: select a fixed-price service and book an available workshop slot immediately, or describe your vehicle’s issue with photos and receive up to three competitive quotations from participating garages before choosing your preferred offer.",
  },
  {
    q: "Are all garages verified?",
    a: "Yes. Every participating workshop and mobile service provider undergoes trade-licence, facility and service-quality checks before being listed on Karevo, with earned verification badges and genuine customer ratings displayed on their profile.",
  },
  {
    q: "How do fixed-price bookings work?",
    a: "Select your vehicle’s make, model and year, pick a standardised service package with a clear upfront price (inclusive of VAT), choose a participating garage and time slot, and confirm your booking with no hidden charges.",
  },
  {
    q: "How do I request garage quotations?",
    a: "Use the Compare Quotes option to describe the symptoms or repair required, upload photos or notes, and submit your request. Participating garages review your details and send itemized parts-and-labour quotations so you can compare pricing and ratings.",
  },
  {
    q: "Can I compare different garages?",
    a: "Yes. You can compare up to three garages side-by-side by starting price, customer ratings, review count, vehicle specialisations, collection and delivery availability, and next open appointment slot.",
  },
  {
    q: "Can I pay online?",
    a: "Yes. Depending on the service and workshop option selected at checkout, you can pay securely online through Karevo’s payment gateway or reserve your slot under the applicable booking terms.",
  },
  {
    q: "Can I pay the garage directly?",
    a: "Where Pay at Garage is enabled for a booking or approved additional repair work, you can settle the invoice directly with the workshop upon completion of the service.",
  },
  {
    q: "Can I cancel or change my booking?",
    a: "Yes. You can reschedule or cancel your booking from your My Bookings dashboard before the garage begins work on your vehicle, in line with our Cancellation and Refund Policy. Prepaid bookings cancelled within the permitted window are refunded back to your original payment method.",
  },
  {
    q: "What happens if I have a problem with a garage?",
    a: "All automotive repair and servicing work is carried out by the independent participating garage, which holds direct responsibility for workmanship and applicable parts warranties. If an issue arises, contact Karevo Support with your booking reference and our team will assist in mediating with the workshop.",
  },
  {
    q: "Does Karevo offer emergency breakdown assistance?",
    a: "Yes. Karevo connects drivers with 24/7 roadside recovery, jump-start and flatbed towing providers across the UAE for urgent breakdown assistance.",
  },
  {
    q: "How can my garage join Karevo?",
    a: "Trade-licensed UAE garages and mobile service providers can apply online via our Become a Garage Partner page. Once your trade licence and workshop profile are verified, you can start receiving customer enquiries and bookings.",
  },
];

export default function Faqs({ open = false, onClose }) {
  const [openIndex, setOpenIndex] = useState(0);

  useEffect(() => {
    if (!open) return;

    function onKeyDown(e) {
      if (e.key === "Escape") onClose?.();
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby="faqs-modal-title"
      onClick={onClose}
    >
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className={styles.closeBtn}
          onClick={onClose}
          aria-label="Close FAQs"
        >
          <Icon name="close" size={18} sw={2.2} />
        </button>

        <div className={styles.header}>
          <span className={styles.eyebrow}>FREQUENTLY ASKED QUESTIONS</span>
          <h2 id="faqs-modal-title">Everything You Need to Know</h2>
          <p>Clear answers on bookings, payments, cancellations and garage standards.</p>
        </div>

        <div className={styles.list}>
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.q} className={`${styles.item} ${isOpen ? styles.itemOpen : ""}`}>
                <button
                  type="button"
                  className={styles.trigger}
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                >
                  <span>{item.q}</span>
                  <span className={styles.chevron}>
                    <Icon name="down" size={18} sw={2.4} />
                  </span>
                </button>
                {isOpen && <div className={styles.answer}>{item.a}</div>}
              </div>
            );
          })}
        </div>
      </div>
    </div>,
    document.body
  );
}