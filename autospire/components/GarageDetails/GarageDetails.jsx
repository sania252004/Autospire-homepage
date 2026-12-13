"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/Header/Header";
import Footer from "@/components/Footer/Footer";
import Icon from "@/components/Icon/Icon";
import LoginModal from "@/components/LoginModal/LoginModal";
import { garages, savedVehicles, vehicleLabel } from "@/lib/data";
import { useAuth } from "@/lib/authStore";
import styles from "./GarageDetails.module.css";

export default function GarageDetails({ garageId }) {
  const router = useRouter();
  const { user } = useAuth();
  const [emirate, setEmirate] = useState("Dubai");
  const [loginOpen, setLoginOpen] = useState(false);
  const [pendingRedirect, setPendingRedirect] = useState("");
  const [quoteContext, setQuoteContext] = useState(null);

  // Always start at the top of the page when opening a garage's details
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [garageId]);

  const garage = garages.find((g) => String(g.id) === String(garageId));

  if (!garage) {
    return (
      <>
        <Header emirate={emirate} setEmirate={setEmirate} />
        <main className={styles.notFound}>
          <h1>Garage not found</h1>
          <a href="/garages" className="btn">Back to Garages</a>
        </main>
        <Footer />
      </>
    );
  }

  const primary = savedVehicles.find((v) => v.primary) || savedVehicles[0];

  function buildTarget(basePath) {
    const q = new URLSearchParams({ garage: String(garage.id), emirate });
    if (primary) q.set("vehicle", vehicleLabel(primary));
    return `${basePath}?${q.toString()}`;
  }

  function handleBookNow() {
    const target = buildTarget("/book");
    if (!user) {
      setQuoteContext(null);
      setPendingRedirect(target);
      setLoginOpen(true);
      return;
    }
    router.push(target);
  }

  function handleRequestQuote() {
    const target = buildTarget("/my-quotes");
    if (!user) {
      setQuoteContext({
        vehicle: primary ? vehicleLabel(primary) : "",
        garageName: garage.name,
      });
      setPendingRedirect(target);
      setLoginOpen(true);
      return;
    }
    router.push(target);
  }

  return (
    <>
      <Header emirate={emirate} setEmirate={setEmirate} />

      <main className={styles.page}>
        {/* TOP DARK NAVY HEADER BAND */}
        <section className={styles.heroBand}>
          <div className="wrap">
            <button type="button" className={styles.backLink} onClick={() => router.back()}>
              ← Back to garages
            </button>

            <div className={styles.heroGrid}>
              <div className={styles.heroInfo}>
                <div className={styles.badgesRow}>
                  <span className={styles.badge}>
                    <Icon name="check" size={14} sw={3} /> Verified Workshop
                  </span>
                  {garage.premium && <span className={styles.premium}>Premium Partner</span>}
                </div>

                <h1>{garage.name}</h1>

                <p className={styles.meta}>
                  <span>
                    <Icon name="star" size={16} fill="#f5a623" sw={0} /> <b>{garage.rating}</b> ({garage.reviews} reviews)
                  </span>
                  <span className={styles.sep}>·</span>
                  <span>
                    <Icon name="pin" size={15} fill="currentColor" sw={0} /> {garage.address}
                  </span>
                </p>

                <p className={styles.about}>{garage.about}</p>
              </div>

              <div className={styles.heroPhotoWrap}>
                <img
                  src={`/images/garage-${garage.id}.jpg`}
                  alt={garage.name}
                  className={styles.heroPhotoImg}
                />
              </div>
            </div>
          </div>
        </section>

        {/* OPEN TWO-COLUMN CONTENT AREA */}
        <section className={styles.content}>
          <div className="wrap">

            {/* KEY FACTS STRIP (3 COLUMNS) */}
            <div className={styles.facts}>
              <div className={styles.fact}>
                <span className={styles.factIcon}><Icon name="pin" size={20} sw={1.7} /></span>
                <div><small>Distance</small><b>{garage.distanceKm} km from you</b></div>
              </div>
              <div className={styles.fact}>
                <span className={styles.factIcon}><Icon name="calendar" size={20} sw={1.7} /></span>
                <div><small>Earliest appointment</small><b>{garage.nextSlot}</b></div>
              </div>
              <div className={styles.fact}>
                <span className={styles.factIcon}><Icon name="rta" size={20} sw={1.7} /></span>
                <div><small>Warranty</small><b>{garage.warranty}</b></div>
              </div>
              <div className={styles.fact}>
                <span className={styles.factIcon}><Icon name="car" size={20} sw={1.7} /></span>
                <div><small>Collection &amp; delivery</small><b>{garage.collection ? "Available" : "Not available"}</b></div>
              </div>
              <div className={styles.fact}>
                <span className={styles.factIcon}><Icon name="clock" size={20} sw={1.7} /></span>
                <div><small>Estimated completion</small><b>{garage.completion}</b></div>
              </div>
              <div className={styles.fact}>
                <span className={styles.factIcon}><Icon name="check" size={20} sw={2} /></span>
                <div><small>Completed through Karevo</small><b>{garage.jobs.toLocaleString()} jobs</b></div>
              </div>
            </div>

            <hr className={styles.divider} />

            {/* TWO-COLUMN DETAILS */}
            <div className={styles.mainColumns}>
              <div className={styles.col}>
                <div className={styles.block}>
                  <h2>Services offered</h2>
                  <ul className={styles.checkList}>
                    {garage.offers.map((offer) => (
                      <li key={offer}>
                        <span className={styles.tick}><Icon name="check" size={14} sw={3} /></span>
                        {offer}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className={styles.block}>
                  <h2>Specialities</h2>
                  <div className={styles.chips}>
                    {garage.specialities.map((item) => (
                      <span key={item} className={styles.chip}>{item}</span>
                    ))}
                  </div>
                </div>
              </div>

              <div className={styles.col}>
                <div className={styles.block}>
                  <h2>Vehicle brands supported</h2>
                  <div className={styles.chips}>
                    {garage.brands.map((item) => (
                      <span key={item} className={styles.chip}>{item}</span>
                    ))}
                  </div>
                </div>

                <div className={styles.infoSplit}>
                  <div className={styles.block}>
                    <h2>Opening hours</h2>
                    <p className={styles.infoText}>{garage.hours}</p>
                  </div>
                  <div className={styles.block}>
                    <h2>Starting price</h2>
                    <p className={styles.priceText}>Starting from <b>AED {garage.from}</b></p>
                  </div>
                </div>
              </div>
            </div>

            <hr className={styles.divider} />

            {/* TWO-COLUMN ACTION OPTIONS */}
            <div className={styles.bookingOptions}>
              <div className={styles.option}>
                <div className={styles.optionTop}>
                  <span className={styles.optionIcon}><Icon name="tag" size={20} /></span>
                  <div>
                    <h3>Book directly with {garage.name}</h3>
                    <p>See fixed labour &amp; service rates upfront and pick your exact time slot.</p>
                  </div>
                </div>
                <button type="button" className={styles.primaryBtn} onClick={handleBookNow}>
                  Book Now
                </button>
              </div>

              <div className={styles.option}>
                <div className={styles.optionTop}>
                  <span className={styles.optionIcon}><Icon name="scale" size={20} /></span>
                  <div>
                    <h3>Request quote from {garage.name}</h3>
                    <p>Get an itemised quotation directly from this workshop for your vehicle.</p>
                  </div>
                </div>
                <button type="button" className={styles.outlineBtn} onClick={handleRequestQuote}>
                  Request a Quote
                </button>
              </div>
            </div>

          </div>
        </section>
      </main>

      <Footer />

      <LoginModal
        open={loginOpen}
        onClose={() => {
          setLoginOpen(false);
          setQuoteContext(null);
        }}
        savedContext={quoteContext}
        redirectTo={pendingRedirect}
        onSuccess={() => {
          if (pendingRedirect) router.push(pendingRedirect);
        }}
      />
    </>
  );
}