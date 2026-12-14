"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Icon from "@/components/Icon/Icon";
import Slider from "@/components/Slider/Slider";
import { services } from "@/lib/data";
import styles from "./Services.module.css";

export default function Services({ open, vehicle, emirate = "Dubai" }) {
  const router = useRouter();
  const [showAll, setShowAll] = useState(false);

  function handleCardClick(service) {
    if (service.id === "wash") {
      const params = new URLSearchParams({ emirate });
      if (vehicle) params.set("vehicle", vehicle);
      params.set("service", service.title);
      router.push(`/book?${params.toString()}`);
      return;
    }

    if (typeof open === "function") {
      open(service.id);
    }
  }

  const cards = services.map((service) => (
    <button
      key={service.id}
      type="button"
      className={styles.card}
      onClick={() => handleCardClick(service)}
    >
      <Icon name={service.icon} size={42} sw={1.6} />
      <span>{service.title}</span>
    </button>
  ));

  return (
    <section id="services" className={styles.section}>
      <div className={`wrap ${styles.layout}`}>
        <div className={styles.intro}>
          <h2>Popular Services</h2>
          <p>Everything your car needs,<br />all in one place.</p>

          <button
            type="button"
            className={`btn line ${styles.browseButton}`}
            onClick={() => setShowAll(!showAll)}
          >
            {showAll ? "Show Less" : "Browse All Services"}
            <Icon name={showAll ? "left" : "arrow"} size={18} sw={2.2} />
          </button>
        </div>

        {showAll ? (
          <div className={styles.allGrid}>{cards}</div>
        ) : (
          <Slider variant="services" label="services">{cards}</Slider>
        )}
      </div>
    </section>
  );
}