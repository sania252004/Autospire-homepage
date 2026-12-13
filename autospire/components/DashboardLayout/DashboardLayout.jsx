"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/authStore";
import { garages } from "@/lib/data";
import Header from "@/components/Header/Header";
import Footer from "@/components/Footer/Footer";
import Icon from "@/components/Icon/Icon";
import LoginModal from "@/components/LoginModal/LoginModal";
import DashboardHeader from "@/components/DashboardHeader/DashboardHeader";
import DashboardSidebar from "@/components/DashboardSidebar/DashboardSidebar";
import styles from "./DashboardLayout.module.css";

const PAGE_COPY = {
  "my-quotes": {
    eyebrow: "COMPETING QUOTATIONS",
    title: "Sign in to view & compare your quotes",
    desc: "Receive itemised parts, labour, and VAT breakdowns from verified UAE workshops and lock in your best offer.",
  },
  "my-bookings": {
    eyebrow: "SERVICE BOOKINGS",
    title: "Sign in to manage your bookings",
    desc: "Track live repair progress, reschedule appointments, or contact your chosen garage directly.",
  },
  "my-vehicles": {
    eyebrow: "MY GARAGE",
    title: "Sign in to access your vehicles",
    desc: "Keep service histories, mileage reminders, and registration details organised for up to 5 vehicles.",
  },
  "my-garage": {
    eyebrow: "SAVED WORKSHOPS",
    title: "Sign in to view your saved garages",
    desc: "Quickly rebook trusted workshops and review your past ratings and warranties.",
  },
  "my-addresses": {
    eyebrow: "SAVED PICKUP LOCATIONS",
    title: "Sign in to manage your saved addresses",
    desc: "Save your home, office, and villa locations across the UAE for one-click vehicle pickup and delivery.",
  },
  account: {
    eyebrow: "ACCOUNT & SETTINGS",
    title: "Sign in to manage your Karevo profile",
    desc: "Update your contact details, preferred emirate, and notification preferences.",
  },
};

export default function DashboardLayout({ activePage, children }) {
  const router = useRouter();
  const { user } = useAuth();
  const [loginOpen, setLoginOpen] = useState(false);
  const [emirate, setEmirate] = useState("Dubai");
  const [contextInfo, setContextInfo] = useState({ vehicle: "", garageName: "", redirect: "/" });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const vehicle = params.get("vehicle") || "";
    const garageId = params.get("garage");
    const em = params.get("emirate");
    if (em) setEmirate(em);

    const matchedGarage = garageId
      ? garages.find((g) => String(g.id) === String(garageId))
      : null;

    setContextInfo({
      vehicle,
      garageName: matchedGarage ? matchedGarage.name : "",
      redirect: window.location.pathname + window.location.search,
    });
  }, []);

  if (!user) {
    const copy = PAGE_COPY[activePage] || {
      eyebrow: "KAREVO MEMBER ACCESS",
      title: "Sign in to your Karevo account",
      desc: "Log in or create a free account to manage your vehicles, compare workshop quotes, and track bookings.",
    };

    const registerHref = `/register?redirect=${encodeURIComponent(contextInfo.redirect)}`;

    return (
      <div className={styles.gateShell}>
        <Header emirate={emirate} setEmirate={setEmirate} />

        <main className={styles.gateMain}>
          <div className="wrap">
            <div className={styles.gateCard}>
              {/* LEFT SIDE: CONTEXT & VALUE HIGHLIGHTS */}
              <div className={styles.gateLeft}>
                <span className={styles.eyebrow}>{copy.eyebrow}</span>
                <h1>{copy.title}</h1>
                <p className={styles.gateDesc}>{copy.desc}</p>

                {(contextInfo.vehicle || contextInfo.garageName) && (
                  <div className={styles.savedContext}>
                    <span className={styles.contextBadge}>
                      <Icon name="check" size={13} sw={3} /> Request saved
                    </span>
                    <div className={styles.contextDetails}>
                      {contextInfo.vehicle && (
                        <span>
                          <Icon name="car" size={16} sw={1.8} /> <b>{contextInfo.vehicle}</b>
                        </span>
                      )}
                      {contextInfo.garageName && (
                        <span>
                          <Icon name="garage" size={16} sw={1.8} /> <b>{contextInfo.garageName}</b>
                        </span>
                      )}
                    </div>
                  </div>
                )}

                <ul className={styles.perksList}>
                  <li>
                    <span className={styles.perkIcon}><Icon name="scale" size={17} sw={1.8} /></span>
                    <div>
                      <b>Transparent itemised quotes</b>
                      <small>Fixed labour &amp; 5% VAT with clear parts estimates</small>
                    </div>
                  </li>
                  <li>
                    <span className={styles.perkIcon}><Icon name="rta" size={17} sw={1.8} /></span>
                    <div>
                      <b>Verified UAE garages</b>
                      <small>Written workmanship warranty on every booking</small>
                    </div>
                  </li>
                  <li>
                    <span className={styles.perkIcon}><Icon name="clock" size={17} sw={1.8} /></span>
                    <div>
                      <b>Instant OTP sign-in</b>
                      <small>No password needed — verify with your UAE mobile number</small>
                    </div>
                  </li>
                </ul>
              </div>

              {/* RIGHT SIDE: CLEAN ACTION PANEL */}
              <div className={styles.gateRight}>
                <div className={styles.lockBadge}>
                  <Icon name="user" size={26} sw={1.8} />
                </div>

                <h2>Continue to Karevo</h2>
                <p className={styles.rightSub}>
                  Log in with your mobile number or create a new account in under 30 seconds.
                </p>

                <div className={styles.actionStack}>
                  <button
                    type="button"
                    className={styles.primaryBtn}
                    onClick={() => setLoginOpen(true)}
                  >
                    Log in with Mobile OTP
                  </button>

                  <a href={registerHref} className={styles.outlineBtn}>
                    Create a Free Account
                  </a>
                </div>

                <div className={styles.gateFooterLinks}>
                  <button
                    type="button"
                    className={styles.backHomeBtn}
                    onClick={() => router.push("/")}
                  >
                    ← Back to Home
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>

        <Footer />

        <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
      </div>
    );
  }

  return (
    <div className={styles.layout}>
      <DashboardHeader />

      <div className={styles.body}>
        <DashboardSidebar activePage={activePage} />
        <main className={styles.content}>{children}</main>
      </div>
    </div>
  );
}