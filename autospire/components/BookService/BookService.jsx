"use client";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Icon from "@/components/Icon/Icon";
import LoginModal from "@/components/LoginModal/LoginModal";
import { garages, emirates, services, savedVehicles, vehicleLabel, carModels, carMakes, carYears } from "@/lib/data";
import { priceFor, hasFixedPrice, COLLECTION_FEE, VAT, TIMES, garagePhone } from "@/lib/bookData";
import { money } from "@/lib/quotesData";
import { newBookingId } from "@/lib/bookingStore";
import { useAuth } from "@/lib/authStore";
import { getSavedAddresses, saveAddresses } from "@/lib/addressStore";
import styles from "./BookService.module.css";

const STEPS = ["Service", "Garage", "Time slot", "Confirm"];
const STAGE_INDEX = { details: 0, garage: 1, slot: 2, review: 3, done: 3 };

const makeOf = (vehicle) => carMakes.find((m) => vehicle.includes(m)) || "";

export default function BookService() {
  const router = useRouter();
  const params = useSearchParams();
  const { user } = useAuth();
  const primary = savedVehicles.find((v) => v.primary) || savedVehicles[0];
  const saved = savedVehicles.map(vehicleLabel);

  const startVehicle = params.get("vehicle") || (primary ? vehicleLabel(primary) : "");
  const startService = params.get("service") || "";
  const startGarage = Number(params.get("garage")) || null;

  const [vehicle, setVehicle] = useState(startVehicle);
  const [adding, setAdding] = useState(false);
  const [nv, setNv] = useState({ make: "", model: "", year: "" });
  const [service, setService] = useState(startService);
  const [emirate, setEmirate] = useState(params.get("emirate") || "Dubai");
  const [garageId, setGarageId] = useState(startGarage);
  const [days, setDays] = useState([]);
  const [day, setDay] = useState(null);
  const [time, setTime] = useState("");
  const [collection, setCollection] = useState(false);

  // Saved addresses integration
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState("custom");
  const [saveForFuture, setSaveForFuture] = useState(false);

  // Full pickup & delivery address state
  const [address, setAddress] = useState({
    emirate: params.get("emirate") || "Dubai",
    area: "",
    street: "",
    building: "",
    flat: "",
    landmark: "",
    phone: "",
    notes: "",
  });

  const [error, setError] = useState("");
  const [loginOpen, setLoginOpen] = useState(false);

  const [stage, setStage] = useState(() => {
    if (startVehicle && hasFixedPrice(startService)) {
      const pre = garages.find((g) => g.id === startGarage && g.offers.includes(startService));
      return pre ? "slot" : "garage";
    }
    return "details";
  });

  function applySavedAddress(addr) {
    if (!addr) return;
    setSelectedAddressId(addr.id);
    setAddress({
      emirate: addr.emirate || emirate || "Dubai",
      area: addr.area || "",
      street: addr.street || "",
      building: addr.building || "",
      flat: addr.flat || "",
      landmark: addr.landmark || "",
      phone: addr.phone || user?.phone || "",
      notes: addr.notes || "",
    });
  }

  // Load saved addresses and pre-fill default address automatically
  useEffect(() => {
    if (!user) return;
    const list = getSavedAddresses(user);
    setSavedAddresses(list);

    if (list.length > 0) {
      const defaultAddr = list.find((a) => a.isDefault) || list[0];
      applySavedAddress(defaultAddr);
    } else {
      setSelectedAddressId("custom");
      if (user.phone) {
        setAddress((prev) => ({ ...prev, phone: prev.phone || user.phone }));
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  useEffect(() => {
    const now = new Date();
    const list = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
      list.push({
        i,
        today: i === 0,
        label: d.toLocaleDateString("en-GB", { weekday: "short", day: "2-digit", month: "short" }),
        full: d.toLocaleDateString("en-GB", { weekday: "short", day: "2-digit", month: "short", year: "numeric" }),
      });
    }
    setDays(list);
  }, []);

  const garage = garages.find((g) => g.id === garageId);
  const lockedGarage = startGarage ? garages.find((g) => g.id === startGarage) : null;
  const quoteOnly = service && !hasFixedPrice(service);

  const list = lockedGarage
    ? [lockedGarage]
    : garages
        .filter((g) => g.offers.includes(service))
        .sort((a, b) => (b.emirate === emirate) - (a.emirate === emirate) || a.distanceKm - b.distanceKm);

  const base = garage && hasFixedPrice(service) ? priceFor(garage, service) : 0;
  const fee = garage && collection && garage.collection ? COLLECTION_FEE : 0;
  const subtotal = base + fee;
  const vat = Math.round(subtotal * VAT);
  const total = subtotal + vat;

  const formattedAddress = collection
    ? [
        address.flat && `Unit/Flat ${address.flat}`,
        address.building,
        address.street,
        address.area,
        address.emirate,
        address.landmark && `(Near ${address.landmark})`,
      ]
        .filter(Boolean)
        .join(", ")
    : "";

  function slotOff(d, t, index) {
    if (d.today && t.hour <= new Date().getHours() + 1) return true;
    return (garage.id + d.i * 3 + index) % 4 === 0;
  }

  function pickVehicle(value) {
    setError("");
    if (value === "__new") { setAdding(true); setVehicle(""); return; }
    setAdding(false);
    setVehicle(value);
  }

  function changeNewVehicle(key, value) {
    const next = { ...nv, [key]: value };
    if (key === "make") next.model = "";
    setNv(next);
    setVehicle(next.make && next.model && next.year ? `${next.year} ${next.make} ${next.model}` : "");
  }

  function updateAddress(field, value) {
    setError("");
    setAddress((prev) => ({ ...prev, [field]: value }));
  }

  function toGarages() {
    if (!vehicle) return setError("Please select your vehicle (make, model and year).");
    if (!service) return setError("Please select a service.");
    setError("");
    if (lockedGarage) {
      setGarageId(lockedGarage.id);
      setStage("slot");
      return;
    }
    const pre = garages.find((g) => g.id === garageId && g.offers.includes(service));
    setStage(pre ? "slot" : "garage");
  }

  function chooseGarage(id) {
    setGarageId(id);
    setDay(null);
    setTime("");
    setCollection(false);
    setStage("slot");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function toReview() {
    if (!day || !time) return setError("Please choose a date and a time.");
    if (collection && garage?.collection) {
      if (!address.area.trim() || !address.building.trim() || !address.street.trim()) {
        return setError("Please enter your full pickup & delivery address (Area, Street, and Building/Villa).");
      }
      if (!address.phone.trim() || address.phone.replace(/\D/g, "").length < 9) {
        return setError("Please enter a valid contact mobile number for vehicle pickup.");
      }

      // Save newly entered address if user checked the save-for-future option
      if (user && selectedAddressId === "custom" && saveForFuture) {
        const newAddr = {
          ...address,
          id: `addr-${Date.now()}`,
          label: savedAddresses.length === 0 ? "Home" : "Other",
          pinnedAddress: [address.building, address.street, address.area, address.emirate, "UAE"]
            .filter(Boolean)
            .join(", "),
          isDefault: savedAddresses.length === 0,
        };
        const updatedList = [...savedAddresses, newAddr];
        setSavedAddresses(updatedList);
        saveAddresses(user, updatedList);
        setSelectedAddressId(newAddr.id);
        setSaveForFuture(false);
      }
    }
    setError("");
    setStage("review");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function proceedToPayment() {
    if (!user) {
      setError("Please log in or create an account first to complete your booking.");
      setLoginOpen(true);
      return;
    }

    const pendingBooking = {
      id: newBookingId(),
      type: "book",
      service,
      vehicle,
      garage: garage.name,
      garageId: garage.id,
      area: garage.area,
      date: `${day.full}, ${time}`,
      warranty: garage.warranty,
      completion: garage.completion,
      collection: fee > 0,
      pickupAddress: formattedAddress,
      pickupPhone: address.phone.trim(),
      pickupNotes: address.notes.trim(),
      baseAmount: base,
      collectionFee: fee,
      vatAmount: vat,
      totalAmount: total,
      price: money(total),
      phone: garagePhone(garage),
    };

    try {
      window.sessionStorage.setItem("karevo_pending_booking", JSON.stringify(pendingBooking));
    } catch {}

    router.push("/payment");
  }

  const availableServices = lockedGarage
    ? services.filter((s) => lockedGarage.offers.includes(s.title))
    : services;

  const quoteLink = `/my-quotes?${new URLSearchParams({
    ...(lockedGarage ? { garage: String(lockedGarage.id) } : {}),
    vehicle,
    service,
    emirate,
  }).toString()}`;

  const registerHref =
    typeof window !== "undefined"
      ? `/register?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`
      : "/register";

  const vehicleOptions = vehicle && !saved.includes(vehicle) && !adding ? [...saved, vehicle] : saved;
  const stageIndex = STAGE_INDEX[stage];

  return (
    <>
      <section className={styles.banner}>
        <h1>Book a Service</h1>
        <p>
          {lockedGarage
            ? `Booking directly with ${lockedGarage.name}. Pick your service and time slot.`
            : "Fixed prices, no surprises. Pick a garage and a time and you're booked."}
        </p>
      </section>

      <div className={styles.page}>
        <ol className={styles.progress}>
          {STEPS.map((label, i) => (
            <li key={label} className={i <= stageIndex ? styles.progressDone : ""}><span>{i + 1}</span>{label}</li>
          ))}
        </ol>

        {/* STEP 1: VEHICLE AND SERVICE */}
        {stage === "details" && (
          <section className={styles.card}>
            <div className={styles.cardHead}><h3>What do you need?</h3></div>
            {garage && <p className={styles.note}><Icon name="check" size={16} sw={3} /> Booking with <b>{garage.name}</b>. Choose a service they offer.</p>}

            <div className={styles.formGrid}>
              <label className={styles.field}>Your vehicle
                <select value={adding ? "__new" : vehicle} onChange={(e) => pickVehicle(e.target.value)}>
                  <option value="">Select your vehicle</option>
                  {vehicleOptions.map((v) => <option key={v}>{v}</option>)}
                  <option value="__new">Another vehicleâ€¦</option>
                </select>
              </label>
              <label className={styles.field}>Service
                <select value={service} onChange={(e) => { setService(e.target.value); setError(""); }}>
                  <option value="">Select service</option>
                  {availableServices.map((s) => (
                    <option key={s.id} value={s.title}>{s.title}{hasFixedPrice(s.title) ? "" : " (by quotation)"}</option>
                  ))}
                </select>
              </label>
              <label className={styles.field}>Location
                <select value={emirate} onChange={(e) => { setEmirate(e.target.value); if (savedAddresses.length === 0) updateAddress("emirate", e.target.value); }} disabled={Boolean(lockedGarage)}>
                  {emirates.map((e) => <option key={e} value={e}>{e}, UAE</option>)}
                </select>
              </label>
            </div>

            {adding && (
              <div className={styles.formGrid}>
                <label className={styles.field}>Make
                  <select value={nv.make} onChange={(e) => changeNewVehicle("make", e.target.value)}>
                    <option value="">Select make</option>
                    {carMakes.map((m) => <option key={m}>{m}</option>)}
                  </select>
                </label>
                <label className={styles.field}>Model
                  <select value={nv.model} disabled={!nv.make} onChange={(e) => changeNewVehicle("model", e.target.value)}>
                    <option value="">Select model</option>
                    {(carModels[nv.make] || []).map((m) => <option key={m}>{m}</option>)}
                  </select>
                </label>
                <label className={styles.field}>Year
                  <select value={nv.year} onChange={(e) => changeNewVehicle("year", e.target.value)}>
                    <option value="">Select year</option>
                    {carYears.map((y) => <option key={y}>{y}</option>)}
                  </select>
                </label>
              </div>
            )}

            {quoteOnly && (
              <div className={styles.quoteBox}>
                <Icon name="scale" size={24} sw={1.6} />
                <div>
                  <b>{service} is priced by quotation</b>
                  <p>The cost depends on what the garage finds, so we can't show a fixed price. Request a quotation directly.</p>
                </div>
                <a href={quoteLink} className={styles.primaryBtn}>Request quotation</a>
              </div>
            )}

            {error && <p className={styles.error} role="alert">{error}</p>}
            {!quoteOnly && (
              <button className={styles.primaryBtn} onClick={toGarages}>
                {lockedGarage ? "Choose date & time" : "See garages & fixed prices"}
              </button>
            )}
          </section>
        )}

        {/* STEP 2: CHOOSE A GARAGE */}
        {stage === "garage" && (
          <>
            <div className={styles.headRow}>
              <div>
                <h2 className={styles.title}>Fixed prices for {service}</h2>
                <p className={styles.sub}>{vehicle} Â· {emirate}, UAE Â· {list.length} garage{list.length === 1 ? "" : "s"}</p>
              </div>
              <button className={styles.linkBtn} onClick={() => setStage("details")}>â† Change details</button>
            </div>

            {list.length === 0 && <div className={styles.card}><p className={styles.hint}>No garage offers this service yet. Try requesting quotations instead.</p></div>}

            {list.map((g) => {
              const make = makeOf(vehicle);
              const supports = make && g.brands.includes(make);
              return (
                <article
                  key={g.id}
                  className={styles.garageCard}
                  onClick={() => router.push(`/garage-details/${g.id}`)}
                  style={{ cursor: "pointer" }}
                  title={`View ${g.name} details`}
                >
                  <div className={styles.gMain}>
                    <div className={styles.gName}>
                      <b>{g.name}</b>
                      <span className={styles.badge}><Icon name="check" size={13} sw={3} /> Verified</span>
                      {g.emirate !== emirate && <span className={styles.other}>{g.emirate}</span>}
                    </div>
                    <div className={styles.gMeta}>
                      <span><Icon name="star" size={15} fill="#f5a623" sw={0} /> <b>{g.rating}</b> ({g.reviews} reviews)</span>
                      <span><Icon name="pin" size={14} fill="currentColor" sw={0} /> {g.area} Â· {g.distanceKm} km</span>
                    </div>
                    <div className={styles.gFacts}>
                      <span><Icon name="calendar" size={16} sw={1.7} /> Next slot: {g.nextSlot}</span>
                      <span><Icon name="rta" size={16} sw={1.7} /> Warranty {g.warranty}</span>
                      <span><Icon name="clock" size={16} sw={1.7} /> {g.completion}</span>
                      <span><Icon name="car" size={16} sw={1.7} /> {g.collection ? "Pickup & drop-off" : "Visit garage"}</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "14px", flexWrap: "wrap", marginTop: "6px" }}>
                      {make && (
                        <span className={supports ? styles.chipOk : styles.chipWarn}>
                          {supports ? `Specialises in ${make}` : `${make} not in this garage's listed brands`}
                        </span>
                      )}
                      <span style={{ color: "#008C9E", fontSize: "0.84rem", fontWeight: 700, textDecoration: "underline" }}>
                        View garage details â†’
                      </span>
                    </div>
                  </div>
                  <div className={styles.gPrice} onClick={(e) => e.stopPropagation()}>
                    <small>Fixed price</small>
                    <b>{money(priceFor(g, service))}</b>
                    <small>+ 5% VAT</small>
                    <button
                      type="button"
                      className={styles.primaryBtn}
                      onClick={() => chooseGarage(g.id)}
                    >
                      Select garage
                    </button>
                  </div>
                </article>
              );
            })}
          </>
        )}

        {/* STEP 3: DATE, TIME & PICKUP ADDRESS */}
        {stage === "slot" && garage && (
          <section className={styles.card}>
            <div className={styles.cardHead}>
              <h3>Pick a time at {garage.name}</h3>
              <button className={styles.linkBtn} onClick={() => setStage(lockedGarage ? "details" : "garage")}>
                {lockedGarage ? "â† Change service" : "â† Change garage"}
              </button>
            </div>

            <h4 className={styles.label}>Date</h4>
            <div className={styles.dayRow}>
              {days.map((d) => (
                <button key={d.i} className={`${styles.dayBtn} ${day?.i === d.i ? styles.on : ""}`} onClick={() => { setDay(d); setTime(""); setError(""); }} aria-pressed={day?.i === d.i}>
                  {d.today ? "Today" : d.label}
                </button>
              ))}
            </div>

            {day && (
              <>
                <h4 className={styles.label}>Time</h4>
                <div className={styles.timeGrid}>
                  {TIMES.map((t, index) => {
                    const off = slotOff(day, t, index);
                    return (
                      <button key={t.label} disabled={off} className={`${styles.timeBtn} ${time === t.label ? styles.on : ""}`} onClick={() => { setTime(t.label); setError(""); }} aria-pressed={time === t.label}>
                        {t.label}{off && <small>Unavailable</small>}
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {garage.collection && (
              <>
                <label className={styles.check}>
                  <input
                    type="checkbox"
                    checked={collection}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setCollection(checked);
                      setError("");
                      if (checked && savedAddresses.length > 0 && selectedAddressId === "custom" && !address.area) {
                        const def = savedAddresses.find((a) => a.isDefault) || savedAddresses[0];
                        applySavedAddress(def);
                      }
                    }}
                  />
                  Collect and deliver my vehicle (+ {money(COLLECTION_FEE)})
                </label>

                {collection && (
                  <div
                    style={{
                      marginTop: "14px",
                      marginBottom: "18px",
                      padding: "20px",
                      borderRadius: "16px",
                      background: "#F4F7FA",
                      border: "1.5px solid #00E0D066",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "12px",
                        flexWrap: "wrap",
                        marginBottom: "14px",
                        color: "#061A3A",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <Icon name="pin" size={18} sw={2} />
                        <b style={{ fontSize: "0.98rem" }}>Pickup &amp; Delivery Full Address</b>
                      </div>

                      {user && (
                        <a
                          href="/my-addresses"
                          style={{ fontSize: "0.83rem", fontWeight: 700, color: "#008C9E", textDecoration: "none" }}
                        >
                          Manage Saved Addresses â†’
                        </a>
                      )}
                    </div>

                    {/* SAVED ADDRESS PICKER PILLS */}
                    {savedAddresses.length > 0 && (
                      <div style={{ marginBottom: "16px", paddingBottom: "14px", borderBottom: "1px solid #061A3A14" }}>
                        <div style={{ fontSize: "0.75rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.4px", color: "#64748B", marginBottom: "8px" }}>
                          Select saved address
                        </div>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                          {savedAddresses.map((addr) => {
                            const isSelected = selectedAddressId === addr.id;
                            return (
                              <button
                                key={addr.id}
                                type="button"
                                onClick={() => {
                                  setError("");
                                  applySavedAddress(addr);
                                }}
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "8px",
                                  padding: "8px 14px",
                                  borderRadius: "12px",
                                  border: isSelected ? "1.5px solid #061A3A" : "1.5px solid #D5DEE8",
                                  background: isSelected ? "#061A3A" : "#FFFFFF",
                                  color: isSelected ? "#FFFFFF" : "#061A3A",
                                  font: "inherit",
                                  fontSize: "0.84rem",
                                  fontWeight: 700,
                                  cursor: "pointer",
                                }}
                              >
                                <span
                                  style={{
                                    padding: "2px 8px",
                                    borderRadius: "999px",
                                    background: isSelected ? "#00E0D0" : "#00E0D022",
                                    color: isSelected ? "#061A3A" : "#008C9E",
                                    fontSize: "0.72rem",
                                    fontWeight: 800,
                                  }}
                                >
                                  {addr.label || "Saved"}
                                </span>
                                <span>{addr.building}, {addr.area}</span>
                                {addr.isDefault && <small style={{ opacity: 0.78 }}>(Default)</small>}
                              </button>
                            );
                          })}

                          <button
                            type="button"
                            onClick={() => {
                              setError("");
                              setSelectedAddressId("custom");
                              setAddress({
                                emirate: emirate || "Dubai",
                                area: "",
                                street: "",
                                building: "",
                                flat: "",
                                landmark: "",
                                phone: user?.phone || "",
                                notes: "",
                              });
                            }}
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "6px",
                              padding: "8px 14px",
                              borderRadius: "12px",
                              border: selectedAddressId === "custom" ? "1.5px solid #061A3A" : "1.5px solid #D5DEE8",
                              background: selectedAddressId === "custom" ? "#061A3A" : "#FFFFFF",
                              color: selectedAddressId === "custom" ? "#FFFFFF" : "#061A3A",
                              font: "inherit",
                              fontSize: "0.84rem",
                              fontWeight: 700,
                              cursor: "pointer",
                            }}
                          >
                            + Use a different address
                          </button>
                        </div>
                      </div>
                    )}

                    <div className={styles.formGrid}>
                      <label className={styles.field}>
                        Emirate *
                        <select
                          value={address.emirate}
                          onChange={(e) => updateAddress("emirate", e.target.value)}
                        >
                          {emirates.map((e) => (
                            <option key={e} value={e}>{e}, UAE</option>
                          ))}
                        </select>
                      </label>

                      <label className={styles.field}>
                        Area / Community *
                        <input
                          type="text"
                          placeholder="e.g. Dubai Marina, JLT, Al Barsha"
                          value={address.area}
                          onChange={(e) => updateAddress("area", e.target.value)}
                        />
                      </label>

                      <label className={styles.field}>
                        Street Name / Number *
                        <input
                          type="text"
                          placeholder="e.g. Al Marsa Street, Street 4"
                          value={address.street}
                          onChange={(e) => updateAddress("street", e.target.value)}
                        />
                      </label>

                      <label className={styles.field}>
                        Building / Villa Name *
                        <input
                          type="text"
                          placeholder="e.g. Marina Crown Tower / Villa 12"
                          value={address.building}
                          onChange={(e) => updateAddress("building", e.target.value)}
                        />
                      </label>

                      <label className={styles.field}>
                        Apartment / Office No.
                        <input
                          type="text"
                          placeholder="e.g. Apt 1402"
                          value={address.flat}
                          onChange={(e) => updateAddress("flat", e.target.value)}
                        />
                      </label>

                      <label className={styles.field}>
                        Nearest Landmark
                        <input
                          type="text"
                          placeholder="e.g. Opposite DMCC Metro Station"
                          value={address.landmark}
                          onChange={(e) => updateAddress("landmark", e.target.value)}
                        />
                      </label>

                      <label className={styles.field}>
                        Contact Mobile Number *
                        <input
                          type="tel"
                          placeholder="e.g. 050 123 4567"
                          value={address.phone}
                          onChange={(e) => updateAddress("phone", e.target.value)}
                        />
                      </label>

                      <label className={styles.field}>
                        Driver / Parking Instructions
                        <input
                          type="text"
                          placeholder="e.g. Parked in Basement B2, Slot 45"
                          value={address.notes}
                          onChange={(e) => updateAddress("notes", e.target.value)}
                        />
                      </label>
                    </div>

                    {user && selectedAddressId === "custom" && (
                      <label
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "8px",
                          marginTop: "14px",
                          fontSize: "0.85rem",
                          fontWeight: 700,
                          color: "#061A3A",
                          cursor: "pointer",
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={saveForFuture}
                          onChange={(e) => setSaveForFuture(e.target.checked)}
                          style={{ accentColor: "#008C9E", width: "16px", height: "16px" }}
                        />
                        Save this address to My Addresses for future bookings
                      </label>
                    )}
                  </div>
                )}
              </>
            )}

            {error && <p className={styles.error} role="alert">{error}</p>}
            <button className={styles.primaryBtn} onClick={toReview}>Continue to review</button>
          </section>
        )}

        {/* STEP 4: REVIEW AND CONFIRM */}
        {stage === "review" && garage && (
          <section className={styles.card}>
            <div className={styles.cardHead}>
              <h3>Review and confirm</h3>
              <button className={styles.linkBtn} onClick={() => setStage("slot")}>â† Change time</button>
            </div>

            <dl className={styles.summary}>
              <div><dt>Vehicle</dt><dd>{vehicle}</dd></div>
              <div><dt>Service</dt><dd>{service}</dd></div>
              <div><dt>Garage</dt><dd>{garage.name}, {garage.area}</dd></div>
              <div><dt>Date and time</dt><dd>{day.full}, {time}</dd></div>
              <div><dt>Warranty</dt><dd>{garage.warranty}</dd></div>
              <div><dt>Estimated completion</dt><dd>{garage.completion}</dd></div>
              <div><dt>Collection &amp; delivery</dt><dd>{fee > 0 ? "Yes" : "No"}</dd></div>
              {fee > 0 && formattedAddress && (
                <div><dt>Pickup &amp; delivery address</dt><dd>{formattedAddress}</dd></div>
              )}
              {fee > 0 && address.phone && (
                <div><dt>Pickup contact</dt><dd>{address.phone}</dd></div>
              )}
            </dl>

            <dl className={styles.breakdown}>
              <div><dt>{service} (fixed price)</dt><dd>{money(base)}</dd></div>
              {fee > 0 && <div><dt>Pickup &amp; delivery</dt><dd>{money(fee)}</dd></div>}
              <div><dt>VAT (5%)</dt><dd>{money(vat)}</dd></div>
              <div className={styles.totalRow}><dt>Total</dt><dd>{money(total)}</dd></div>
            </dl>

            {!user ? (
              <div
                style={{
                  marginTop: "16px",
                  padding: "16px 18px",
                  borderRadius: "14px",
                  background: "#E8EDF2",
                  border: "1.5px solid #00E0D0",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "14px",
                  flexWrap: "wrap",
                }}
              >
                <div>
                  <b style={{ display: "block", color: "#061A3A", fontSize: "0.98rem" }}>
                    Log in or create an account to confirm your booking
                  </b>
                  <small style={{ color: "#64748B", fontSize: "0.85rem" }}>
                    Your selected service, garage, and time slot are saved.
                  </small>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <button
                    type="button"
                    className={styles.primaryBtn}
                    onClick={() => setLoginOpen(true)}
                  >
                    Log in
                  </button>
                  <a
                    href={registerHref}
                    className={styles.outlineBtn}
                    style={{ textDecoration: "none" }}
                  >
                    Sign up
                  </a>
                </div>
              </div>
            ) : (
              <>
                {error && <p className={styles.error} role="alert">{error}</p>}
                <p className={styles.hint}>Proceed to choose Card, UPI, or Pay at Garage.</p>
                <button className={styles.primaryBtn} onClick={proceedToPayment}>
                  Confirm booking
                </button>
              </>
            )}
          </section>
        )}
      </div>

      <LoginModal open={loginOpen} onClose={() => { setLoginOpen(false); setError(""); }} />
    </>
  );
}
