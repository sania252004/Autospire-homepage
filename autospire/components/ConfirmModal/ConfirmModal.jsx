"use client";
import { useEffect } from "react";
import Icon from "@/components/Icon/Icon";
import styles from "./ConfirmModal.module.css";

export default function ConfirmModal({
  open,
  title = "Are you sure?",
  message,
  confirmText = "Yes, Delete",
  cancelText = "No, Keep It",
  danger = true,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!open) return;
    function onKeyDown(e) {
      if (e.key === "Escape") onCancel?.();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className={styles.backdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      onClick={onCancel}
    >
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className={styles.closeBtn}
          onClick={onCancel}
          aria-label="Close confirmation dialog"
        >
          <Icon name="close" size={18} sw={2.2} />
        </button>

        <div className={`${styles.iconBadge} ${danger ? styles.dangerIcon : ""}`}>
          {danger ? (
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 6h18" />
              <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
              <path d="M10 11v6M14 11v6" />
            </svg>
          ) : (
            <Icon name="info" size={24} sw={2} />
          )}
        </div>

        <h3 id="confirm-modal-title" className={styles.title}>
          {title}
        </h3>

        {message && <p className={styles.message}>{message}</p>}

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.cancelBtn}
            onClick={onCancel}
          >
            {cancelText}
          </button>

          <button
            type="button"
            className={`${styles.confirmBtn} ${danger ? styles.dangerBtn : ""}`}
            onClick={onConfirm}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}