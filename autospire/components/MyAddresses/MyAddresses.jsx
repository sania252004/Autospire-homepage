"use client";
import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout/DashboardLayout";
import ConfirmModal from "@/components/ConfirmModal/ConfirmModal";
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
  id: null,
  label: "Home",
  emirate: "Dubai",
  area: "Dubai Marina",
  street: "",
  building: "",
  flat: "",
  landmark: "",
  phone: "",
  notes: "",
  pinnedAddress: "Dubai Marina, Dubai, UAE",
  lat: 25.0805,
  lng: 55.1403,
  isDefault: false,
};

export default function MyAddresses() {
  const { user } = useAuth();
  const [addresses, setAddresses] = useState([]);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [pendingDeleteAddress, setPendingDeleteAddress] = useState(null);

  useEffect(() => {
    const activeUser = user || { id: "guest" };
    const list = getSavedAddresses(activeUser);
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
      setEditing(true);
      setForm((prev) => ({ ...prev, phone: activeUser.phone || "" }));
    }
  }, [user]);

  function notify(msg) {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  }

  function persist(nextList) {
    setAddresses(nextList);
    saveAddresses(user || { id: "guest" }, nextList);
  }

  function updateField(key, val) {
    setError("");
    setForm((prev) => {
      const next = { ...prev, [key]: val };
      if (key === "emirate" && EMIRATE_COORDS[val]) {
        next.lat = EMIRATE_COORDS[val].lat;
        next.lng = EMIRATE_COORDS[val].lng;
        next.pinnedAddress = `${val}, UAE`;
      }
      return next;
    });
  }

  function handleMapLocationPicked(picked) {
    setError("");
    if (!editing) setAddingNewFromMap(picked);
    else {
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
  }

  function setAddingNewFromMap(picked) {
    setEditing(true);
    setForm({
      ...EMPTY_FORM,
      phone: user?.phone || "",
      emirate: picked.emirate || "Dubai",
      area: picked.area || "",
      street: picked.street || "",
      building: picked.building || "",
      landmark: picked.landmark || "",
      pinnedAddress: picked.pinnedAddress || "Dubai, UAE",
      lat: picked.lat,
      lng: picked.lng,
      isDefault: addresses.length === 0,
    });
  }

  function startNew() {
    setForm({
      ...EMPTY_FORM,
      phone: user?.phone || "",
      isDefault: addresses.length === 0,
    });
    setError("");
    setEditing(true);
  }

  function startEdit(addr) {
    setForm({
      ...EMPTY_FORM,
      ...addr,
      phone: addr.phone || addr.mobile || "",
    });
    setError("");
    setEditing(true);
  }

  function handleSave(e) {
    e.preventDefault();
    if (!form.area.trim()) return setError("Please enter the Area / Community.");
    if (!form.street.trim()) return setError("Please enter the Street Name or Number.");
    if (!form.building.trim()) return setError("Please enter the Building or Villa Name.");
    if (!form.phone.trim()) return setError("Please enter a contact mobile number.");

    const finalPinned =
      form.pinnedAddress?.trim() ||
      [form.building, form.street, form.area, form.emirate, "UAE"]
        .filter(Boolean)
        .join(", ");

    const isNew = !form.id;
    const record = {
      ...form,
      id: form.id || `addr-${Date.now()}`,
      area: form.area.trim(),
      street: form.street.trim(),
      building: form.building.trim(),
      flat: (form.flat || "").trim(),
      landmark: (form.landmark || "").trim(),
      phone: form.phone.trim(),
      notes: (form.notes || "").trim(),
      pinnedAddress: finalPinned,
    };

    let updated;
    if (isNew) {
      const makeDefault = record.isDefault || addresses.length === 0;
      updated = [
        ...(makeDefault ? addresses.map((a) => ({ ...a, isDefault: false })) : addresses),
        { ...record, isDefault: makeDefault },
      ];
    } else {
      updated = addresses.map((a) => {
        if (a.id === record.id) return record;
        return record.isDefault ? { ...a, isDefault: false } : a;
      });
    }

    persist(updated);
    setEditing(false);
    setError("");
    notify(isNew ? "Address saved." : "Address updated.");
  }

  function setDefault(id) {
    const updated = addresses.map((a) => ({ ...a, isDefault: a.id === id }));
    persist(updated);
    const chosen = updated.find((a) => a.id === id);
    if (chosen) {
      setForm((prev) => ({
        ...prev,
        lat: chosen.lat || prev.lat,
        lng: chosen.lng || prev.lng,
        pinnedAddress: chosen.pinnedAddress || prev.pinnedAddress,
      }));
    }
    notify("Default pickup address updated.");
  }

  function confirmDeleteAddress() {
    if (!pendingDeleteAddress) return;
    const id = pendingDeleteAddress.id;
    const filtered = addresses.filter((a) => a.id !== id);
    if (filtered.length > 0 && !filtered.some((a) => a.isDefault)) {
      filtered[0].isDefault = true;
    }
    persist(filtered);
    if (filtered.length === 0) {
      setForm({ ...EMPTY_FORM, phone: user?.phone || "", isDefault: true });
      setEditing(true);
    }
    setPendingDeleteAddress(null);
    notify("Address removed.");
  }

  return (
    <DashboardLayout activePage="my-addresses">
      <div className={styles.page}>
        <div className={styles.topRow}>
          <div>
            <h1 className={styles.pageTitle}>My Addresses</h1>
            <p className={styles.pageSub}>
              Save your UAE pickup &amp; delivery locations for doorstep car servicing and recovery.
            </p>
          </div>

          {!editing && (
            <button type="button" className={styles.primaryBtn} onClick={startNew}>
              + Add New Address
            </button>
          )}
        </div>

        {toast && <div className={styles.toast}>{toast}</div>}

        {/* SAVED ADDRESS CARDS */}
        {addresses.length > 0 && (
          <section className={styles.savedSection}>
            <h2 className={styles.sectionHeading}>Saved Locations ({addresses.length})</h2>
            <div className={styles.cardsGrid}>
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
                    <span className={styles.labelPill}>{addr.label || "Home"}</span>
                    {addr.isDefault && <span className={styles.defaultBadge}>✓ Default</span>}
                  </div>

                  <h3 className={styles.cardBuilding}>
                    {addr.building}
                    {addr.flat ? `, ${addr.flat}` : ""}
                  </h3>
                  <p className={styles.cardLine}>
                    {addr.street}, {addr.area}, {addr.emirate}, UAE
                  </p>
                  {addr.landmark && (
                    <p className={styles.cardMeta}>Landmark: {addr.landmark}</p>
                  )}
                  <p className={styles.cardMeta}>Mobile: {addr.phone || addr.mobile}</p>

                  <div className={styles.cardActions} onClick={(e) => e.stopPropagation()}>
                    {!addr.isDefault && (
                      <button
                        type="button"
                        className={styles.linkBtn}
                        onClick={() => setDefault(addr.id)}
                      >
                        Set as Default
                      </button>
                    )}
                    <button
                      type="button"
                      className={styles.linkBtn}
                      onClick={() => startEdit(addr)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className={`${styles.linkBtn} ${styles.deleteLink}`}
                      onClick={() => setPendingDeleteAddress(addr)}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* ADD / EDIT SPLIT FORM + MAP PICKER */}
        {editing && (
          <div className={styles.editorGrid}>
            <form onSubmit={handleSave} className={styles.formCard} noValidate>
              <div className={styles.formHeader}>
                <h2>{form.id ? "Edit Pickup & Delivery Address" : "Add Pickup & Delivery Address"}</h2>
                {addresses.length > 0 && (
                  <button
                    type="button"
                    className={styles.cancelBtn}
                    onClick={() => {
                      setEditing(false);
                      setError("");
                    }}
                  >
                    Cancel
                  </button>
                )}
              </div>

              <div className={styles.pinBanner}>
                <small>
                  <Icon name="pin" size={14} sw={2.2} /> PINPOINT ADDRESS (FROM MAP)
                </small>
                <b>{form.pinnedAddress}</b>
              </div>

              <div className={styles.labelTabs}>
                {["Home", "Work", "Other"].map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => updateField("label", tag)}
                    className={`${styles.labelTab} ${form.label === tag ? styles.labelTabOn : ""}`}
                  >
                    {tag}
                  </button>
                ))}
              </div>

              <div className={styles.fieldsGrid}>
                <label className={styles.field}>
                  <span>Emirate *</span>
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
                  <span>Area / Community *</span>
                  <input
                    type="text"
                    placeholder="e.g. Dubai Marina"
                    value={form.area}
                    onChange={(e) => updateField("area", e.target.value)}
                  />
                </label>

                <label className={styles.field}>
                  <span>Street Name / Number *</span>
                  <input
                    type="text"
                    placeholder="e.g. Al Marsa Street"
                    value={form.street}
                    onChange={(e) => updateField("street", e.target.value)}
                  />
                </label>

                <label className={styles.field}>
                  <span>Building / Villa Name *</span>
                  <input
                    type="text"
                    placeholder="e.g. Marina View Tower"
                    value={form.building}
                    onChange={(e) => updateField("building", e.target.value)}
                  />
                </label>

                <label className={styles.field}>
                  <span>Apartment / Office No.</span>
                  <input
                    type="text"
                    placeholder="e.g. Apt 1402"
                    value={form.flat}
                    onChange={(e) => updateField("flat", e.target.value)}
                  />
                </label>

                <label className={styles.field}>
                  <span>Nearest Landmark</span>
                  <input
                    type="text"
                    placeholder="e.g. Near DMCC Metro"
                    value={form.landmark}
                    onChange={(e) => updateField("landmark", e.target.value)}
                  />
                </label>

                <label className={styles.field}>
                  <span>Contact Mobile *</span>
                  <input
                    type="tel"
                    placeholder="e.g. +971 50 123 4567"
                    value={form.phone}
                    onChange={(e) => updateField("phone", e.target.value)}
                  />
                </label>

                <label className={styles.field}>
                  <span>Parking / Driver Notes</span>
                  <input
                    type="text"
                    placeholder="e.g. Basement B2, Slot 45"
                    value={form.notes}
                    onChange={(e) => updateField("notes", e.target.value)}
                  />
                </label>
              </div>

              <label className={styles.checkboxRow}>
                <input
                  type="checkbox"
                  checked={form.isDefault}
                  onChange={(e) => updateField("isDefault", e.target.checked)}
                />
                <span>Set as default pickup &amp; delivery address</span>
              </label>

              {error && (
                <p className={styles.errorText} role="alert">
                  {error}
                </p>
              )}

              <button type="submit" className={styles.saveBtn}>
                {form.id ? "Update Address" : "Save Address"}
              </button>
            </form>

            <MapPinPicker
              lat={form.lat}
              lng={form.lng}
              pinnedAddress={form.pinnedAddress}
              onLocationPicked={handleMapLocationPicked}
            />
          </div>
        )}

        <ConfirmModal
          open={Boolean(pendingDeleteAddress)}
          title="Delete Saved Address?"
          message={
            pendingDeleteAddress
              ? `Are you sure you want to delete "${pendingDeleteAddress.building || pendingDeleteAddress.label}" (${pendingDeleteAddress.area}) from your saved addresses?`
              : ""
          }
          confirmText="Yes, Delete"
          cancelText="Keep Address"
          danger
          onConfirm={confirmDeleteAddress}
          onCancel={() => setPendingDeleteAddress(null)}
        />
      </div>
    </DashboardLayout>
  );
}