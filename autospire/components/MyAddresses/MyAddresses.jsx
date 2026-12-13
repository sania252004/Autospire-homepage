"use client";
import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout/DashboardLayout";
import Icon from "@/components/Icon/Icon";
import MapPinPicker from "./MapPinPicker";
import { emirates } from "@/lib/data";
import { useAuth } from "@/lib/authStore";
import {
  getSavedAddresses,
  saveAddresses,
  EMIRATE_COORDS,
} from "@/lib/addressStore";
import styles from "./MyAddresses.module.css";

const EMPTY_FORM = {
  label: "Home",
  emirate: "Dubai",
  area: "",
  street: "",
  building: "",
  flat: "",
  landmark: "",
  phone: "",
  notes: "",
  pinnedAddress: "Dubai Marina, Dubai, UAE",
  lat: 25.0805,
  lng: 55.1403,
};

export default function MyAddresses() {
  const { user } = useAuth();
  const [addresses, setAddresses] = useState([]);
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    const list = getSavedAddresses(user);
    setAddresses(list);
    if (list.length > 0) {
      const def = list.find((a) => a.isDefault) || list[0];
      setForm((prev) => ({
        ...prev,
        lat: def.lat || 25.0805,
        lng: def.lng || 55.1403,
        pinnedAddress:
          def.pinnedAddress || `${def.building}, ${def.area}, ${def.emirate}, UAE`,
      }));
    } else {
      setAdding(true);
      setForm((prev) => ({ ...prev, phone: user.phone || "" }));
    }
  }, [user]);

  function updateField(key, val) {
    setError("");
    setForm((prev) => {
      const next = { ...prev, [key]: val };
      if (key === "emirate" && EMIRATE_COORDS[val]) {
        next.lat = EMIRATE_COORDS[val].lat;
        next.lng = EMIRATE_COORDS[val].lng;
      }
      return next;
    });
  }

  function handleMapLocationPicked(picked) {
    setError("");
    if (!adding) setAdding(true);

    setForm((prev) => ({
      ...prev,
      emirate: picked.emirate || prev.emirate,
      area: picked.clearStale ? (picked.area || "") : (picked.area || prev.area),
      street: picked.clearStale ? (picked.street || "") : (picked.street || prev.street),
      building: picked.clearStale ? (picked.building || "") : (picked.building || prev.building),
      landmark: picked.clearStale ? (picked.landmark || "") : (picked.landmark || prev.landmark),
      pinnedAddress: picked.pinnedAddress || prev.pinnedAddress,
      lat: picked.lat,
      lng: picked.lng,
    }));
  }

  function startNew() {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, phone: user?.phone || "" });
    setError("");
    setAdding(true);
  }

  function startEdit(addr) {
    setEditingId(addr.id);
    setForm({ ...EMPTY_FORM, ...addr });
    setError("");
    setAdding(true);
  }

  function handleSave(e) {
    e.preventDefault();
    if (!form.area.trim() || !form.street.trim() || !form.building.trim()) {
      return setError("Please fill in Area / Community, Street Name, and Building / Villa.");
    }
    if (!form.phone.trim()) {
      return setError("Please enter a contact mobile number.");
    }

    const finalPinned =
      form.pinnedAddress?.trim() ||
      [form.building, form.street, form.area, form.emirate, "UAE"]
        .filter(Boolean)
        .join(", ");

    let updated;
    if (editingId) {
      updated = addresses.map((a) =>
        a.id === editingId ? { ...a, ...form, pinnedAddress: finalPinned } : a
      );
    } else {
      const newAddr = {
        ...form,
        id: `addr-${Date.now()}`,
        pinnedAddress: finalPinned,
        isDefault: addresses.length === 0,
      };
      updated = [...addresses, newAddr];
    }

    setAddresses(updated);
    saveAddresses(user, updated);
    setAdding(false);
    setEditingId(null);
    setError("");
  }

  function setDefault(id) {
    const updated = addresses.map((a) => ({ ...a, isDefault: a.id === id }));
    setAddresses(updated);
    saveAddresses(user, updated);
    const chosen = updated.find((a) => a.id === id);
    if (chosen) {
      setForm((prev) => ({
        ...prev,
        lat: chosen.lat || prev.lat,
        lng: chosen.lng || prev.lng,
        pinnedAddress: chosen.pinnedAddress || prev.pinnedAddress,
      }));
    }
  }

  function deleteAddress(id) {
    const filtered = addresses.filter((a) => a.id !== id);
    if (filtered.length > 0 && !filtered.some((a) => a.isDefault)) {
      filtered[0].isDefault = true;
    }
    setAddresses(filtered);
    saveAddresses(user, filtered);
    if (filtered.length === 0) setAdding(true);
  }

  return (
    <DashboardLayout activePage="my-addresses">
      <div className={styles.pageWrap}>
        <div className={styles.topRow}>
          <h3>Saved Locations ({addresses.length})</h3>
          {!adding && (
            <button type="button" className={styles.primaryBtn} onClick={startNew}>
              + Add New Address
            </button>
          )}
        </div>

        <div className={styles.layout}>
          {/* LEFT COLUMN: ADDRESS FORM & SAVED CARDS */}
          <div className={styles.leftCol}>
            {adding && (
              <form onSubmit={handleSave} className={styles.formCard}>
                <div className={styles.formHeader}>
                  <b>{editingId ? "Edit Address" : "Add Pickup & Delivery Address"}</b>
                  {addresses.length > 0 && (
                    <button
                      type="button"
                      className={styles.linkBtn}
                      onClick={() => {
                        setAdding(false);
                        setEditingId(null);
                        setError("");
                      }}
                    >
                      Cancel
                    </button>
                  )}
                </div>

                {/* Pinpoint Address Box Synced with Map */}
                <div className={styles.pinpointBox}>
                  <div className={styles.pinpointLabel}>
                    <Icon name="pin" size={15} sw={2.2} />
                    <span>Pinpoint Address (from map)</span>
                  </div>
                  <input
                    type="text"
                    value={form.pinnedAddress}
                    onChange={(e) => updateField("pinnedAddress", e.target.value)}
                    placeholder="Move the pin on the map or search a location..."
                  />
                </div>

                {/* Address Type Chips */}
                <div className={styles.labelChips}>
                  {["Home", "Work", "Other"].map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => updateField("label", tag)}
                      className={`${styles.tagBtn} ${form.label === tag ? styles.tagActive : ""}`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>

                <div className={styles.formGrid}>
                  <label className={styles.field}>
                    Emirate *
                    <select
                      value={form.emirate}
                      onChange={(e) => updateField("emirate", e.target.value)}
                    >
                      {emirates.map((em) => (
                        <option key={em} value={em}>
                          {em}, UAE
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className={styles.field}>
                    Area / Community *
                    <input
                      type="text"
                      placeholder="e.g. Dubai Marina, JLT"
                      value={form.area}
                      onChange={(e) => updateField("area", e.target.value)}
                    />
                  </label>

                  <label className={styles.field}>
                    Street Name / Number *
                    <input
                      type="text"
                      placeholder="e.g. Al Marsa Street"
                      value={form.street}
                      onChange={(e) => updateField("street", e.target.value)}
                    />
                  </label>

                  <label className={styles.field}>
                    Building / Villa Name *
                    <input
                      type="text"
                      placeholder="e.g. Marina Crown Tower"
                      value={form.building}
                      onChange={(e) => updateField("building", e.target.value)}
                    />
                  </label>

                  <label className={styles.field}>
                    Apartment / Office No.
                    <input
                      type="text"
                      placeholder="e.g. Apt 1402"
                      value={form.flat}
                      onChange={(e) => updateField("flat", e.target.value)}
                    />
                  </label>

                  <label className={styles.field}>
                    Nearest Landmark
                    <input
                      type="text"
                      placeholder="e.g. Opposite Metro Station"
                      value={form.landmark}
                      onChange={(e) => updateField("landmark", e.target.value)}
                    />
                  </label>

                  <label className={styles.field}>
                    Contact Mobile *
                    <input
                      type="tel"
                      placeholder="e.g. 050 123 4567"
                      value={form.phone}
                      onChange={(e) => updateField("phone", e.target.value)}
                    />
                  </label>

                  <label className={styles.field}>
                    Parking / Driver Notes
                    <input
                      type="text"
                      placeholder="e.g. Basement B2, Slot 45"
                      value={form.notes}
                      onChange={(e) => updateField("notes", e.target.value)}
                    />
                  </label>
                </div>

                {error && (
                  <p className={styles.error} role="alert">
                    {error}
                  </p>
                )}

                <button type="submit" className={styles.primaryBtn}>
                  {editingId ? "Update Address" : "Save Address"}
                </button>
              </form>
            )}

            {/* SAVED ADDRESS CARDS */}
            {addresses.length > 0 && (
              <div className={styles.cardList}>
                {addresses.map((addr) => (
                  <article
                    key={addr.id}
                    className={`${styles.addressCard} ${addr.isDefault ? styles.defaultCard : ""}`}
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        lat: addr.lat || prev.lat,
                        lng: addr.lng || prev.lng,
                        pinnedAddress:
                          addr.pinnedAddress ||
                          `${addr.building}, ${addr.area}, ${addr.emirate}, UAE`,
                      }))
                    }
                  >
                    <div className={styles.cardTop}>
                      <div className={styles.cardTitle}>
                        <span className={styles.typePill}>{addr.label || "Address"}</span>
                        <b>{addr.building}</b>
                        {addr.isDefault && <span className={styles.defaultBadge}>Default</span>}
                      </div>

                      <div className={styles.cardActions} onClick={(e) => e.stopPropagation()}>
                        {!addr.isDefault && (
                          <button type="button" onClick={() => setDefault(addr.id)}>
                            Set Default
                          </button>
                        )}
                        <button type="button" onClick={() => startEdit(addr)}>
                          Edit
                        </button>
                        <button
                          type="button"
                          className={styles.deleteBtn}
                          onClick={() => deleteAddress(addr.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    <p className={styles.fullLine}>
                      {[
                        addr.flat && `Unit ${addr.flat}`,
                        addr.building,
                        addr.street,
                        addr.area,
                        `${addr.emirate}, UAE`,
                      ]
                        .filter(Boolean)
                        .join(", ")}
                    </p>

                    <div className={styles.metaLine}>
                      <span>
                        <Icon name="pin" size={14} sw={2} />{" "}
                        {addr.landmark ? `Near ${addr.landmark}` : addr.emirate}
                      </span>
                      <span>·</span>
                      <span>Mobile: {addr.phone}</span>
                      {addr.notes && (
                        <>
                          <span>·</span>
                          <span>Note: {addr.notes}</span>
                        </>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: EQUAL-HEIGHT MAP CARD */}
          <MapPinPicker
            lat={form.lat}
            lng={form.lng}
            pinnedAddress={form.pinnedAddress}
            onLocationPicked={handleMapLocationPicked}
          />
        </div>
      </div>
    </DashboardLayout>
  );
}