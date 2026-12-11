"use client";
import { Fragment, useState } from "react";
import Modal from "@/components/Modal/Modal";
import Icon from "@/components/Icon/Icon";
import LoginModal from "@/components/LoginModal/LoginModal";
import { savedVehicles, vehicleLabel } from "@/lib/data";
import { useAuth } from "@/lib/authStore";
import styles from "./Garages.module.css";
import { useRouter } from "next/navigation";

export default function CompareModal({ list, onClose }) {
  const router = useRouter();
  const { user } = useAuth();
  const [loginOpen, setLoginOpen] = useState(false);

  const bestPrice = Math.min(...list.map((g) => g.from));
  const bestDistance = Math.min(...list.map((g) => g.distanceKm));
  const bestRating = Math.max(...list.map((g) => g.rating));

  const best = (isBest) => (isBest ? <span className={styles.bestTag}>Best</span> : null);

  function handleBook(garageId) {
    if (!user) {
      setLoginOpen(true);
      return;
    }
    const primary = savedVehicles.find((v) => v.primary) || savedVehicles[0];
    const params = new URLSearchParams({ garage: String(garageId) });
    if (primary) params.set("vehicle", vehicleLabel(primary));
    onClose();
    router.push(`/book?${params.toString()}`);
  }

  function handleQuote(garageId) {
    const primary = savedVehicles.find((v) => v.primary) || savedVehicles[0];
    const params = new URLSearchParams({ garage: String(garageId) });
    if (primary) params.set("vehicle", vehicleLabel(primary));
    onClose();
    router.push(`/my-quotes?${params.toString()}`);
  }

  const rows = [
    { label: "Customer rating", cell: (g) => (
      <>
        <span><Icon name="star" size={15} fill="#f5a623" sw={0} /> <b>{g.rating}</b> ({g.reviews} reviews)</span>
        {best(g.rating === bestRating)}
      </>
    ) },
    { label: "Distance", cell: (g) => (
      <>
        <span><b>{g.distanceKm} km</b> from you</span>
        {best(g.distanceKm === bestDistance)}
      </>
    ) },
    { label: "Next appointment", cell: (g) => <b>{g.nextSlot}</b> },
    { label: "Warranty", cell: (g) => <b>{g.warranty}</b> },
    { label: "Services included", cell: (g) => (
      <ul className={styles.tickList}>
        {g.included.map((item) => <li key={item}><Icon name="check" size={14} sw={3} /> {item}</li>)}
      </ul>
    ) },
    { label: "Collection & delivery", cell: (g) => (
      <b className={g.collection ? styles.yes : styles.no}>{g.collection ? "Available" : "Not available"}</b>
    ) },
    { label: "Estimated completion", cell: (g) => <b>{g.completion}</b> },
    { label: "Jobs completed", cell: (g) => <b>{g.jobs.toLocaleString()} on Karevo</b> },
    { label: "Price", cell: (g) => (
      <>
        <span className={styles.priceCell}>from AED {g.from}</span>
        {best(g.from === bestPrice)}
      </>
    ) },
  ];

  // Compact left label column (130px) so garage columns shift left and fit cleanly without clipping
  const columns = {
    gridTemplateColumns: `130px repeat(${list.length}, minmax(185px, 1fr))`,
    minWidth: list.length === 2 ? "540px" : "700px",
  };

  return (
    <>
      <Modal wide onClose={onClose}>
        <div className={styles.compare}>
          <h3>Compare Garages</h3>
          <p className={styles.compareSub}>Side by side. Final price is confirmed when you book or receive a quote.</p>

          <div className={styles.tableWrap}>
            <div className={styles.table} style={columns}>
              <div />
              {list.map((g) => (
                <div key={g.id} className={styles.headCell}>
                  <div
                    className={styles.headPhoto}
                    style={{ backgroundImage: `url(/images/garage-${g.id}.jpg), linear-gradient(135deg,#2a5aa0,#0a2342)` }}
                  />
                  <div className={styles.headName}>
                    <b>{g.name}</b>
                    <span className={styles.badge}><Icon name="check" size={13} sw={3} /> Verified</span>
                  </div>
                  <span className={styles.headArea}>{g.area}, {g.emirate}</span>
                </div>
              ))}

              {rows.map((row) => (
                <Fragment key={row.label}>
                  <div className={`${styles.cell} ${styles.rowLabel}`}>{row.label}</div>
                  {list.map((g) => <div key={g.id} className={styles.cell}>{row.cell(g)}</div>)}
                </Fragment>
              ))}

              {/* Shifted left: compact Action label + left-aligned buttons */}
              <div className={`${styles.cell} ${styles.rowLabel}`}>Action</div>
              {list.map((g) => (
                <div
                  key={g.id}
                  className={`${styles.cell} ${styles.cellActions}`}
                  style={{
                    paddingTop: "14px",
                    paddingBottom: "6px",
                    paddingLeft: "0px",
                    paddingRight: "14px",
                    alignItems: "flex-start",
                    gap: "8px",
                  }}
                >
                  <button
                    type="button"
                    className={styles.bookBtn}
                    style={{ width: "100%", maxWidth: "210px", padding: "10px 14px" }}
                    onClick={() => handleBook(g.id)}
                  >
                    Book Now
                  </button>
                  <button
                    type="button"
                    className={styles.viewBtn}
                    style={{ width: "100%", maxWidth: "210px", padding: "9px 14px" }}
                    onClick={() => handleQuote(g.id)}
                  >
                    Request quote
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Modal>

      <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
    </>
  );
}