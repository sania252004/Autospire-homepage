"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/Header/Header";
import Footer from "@/components/Footer/Footer";
import { services } from "@/lib/data";
import layoutStyles from "@/components/DashboardLayout/DashboardLayout.module.css";
import styles from "./BookShell.module.css";

// emirate  = the location from the address, e.g. "Dubai"
// children = the Book a Service content
export default function BookShell({ emirate: startEmirate, children }) {
  const router = useRouter();
  const [emirate, setEmirateState] = useState(startEmirate || "Dubai");

  // the location picker in the header: update the address so the prices refresh
  function setEmirate(value) {
    setEmirateState(value);
    const query = new URLSearchParams(window.location.search);
    query.set("emirate", value);
    router.replace(`/book?${query.toString()}`);
  }

  // a service picked from the header's Services menu: show the prices for that service
  function openService(id) {
    const found = services.find((s) => s.id === id);
    if (!found) return;
    const query = new URLSearchParams(window.location.search);
    query.set("service", found.title);
    router.push(`/book?${query.toString()}`);
  }

  // "Find a Garage" and "Compare Quotes" live in the homepage search box
  function goTab() {
    router.push("/#top");
  }

  return (
    <>
      <Header
        home="/"
        emirate={emirate}
        setEmirate={setEmirate}
        openService={openService}
        goTab={goTab}
      />

      {/* this wrapper only brings in the page colours used by the booking screens */}
      <div className={layoutStyles.layout}>
        <main className={styles.main}>{children}</main>
      </div>

      <Footer />
    </>
  );
}