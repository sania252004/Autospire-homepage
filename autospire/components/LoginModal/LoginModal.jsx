"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { loginUser } from "@/lib/authStore";
import styles from "./LoginModal.module.css";

const DEMO_CODE = "123456"; // TODO: remove when real SMS is connected

export default function LoginModal({
  open,
  onClose,
  onSuccess,
  redirectTo,
  savedContext = null,
}) {
  const [mounted, setMounted] = useState(false);
  const [step, setStep] = useState("phone"); // "phone" | "code"
  const [mobile, setMobile] = useState("");
  const [keepLoggedIn, setKeepLoggedIn] = useState(true);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [notRegistered, setNotRegistered] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (open) {
      setStep("phone");
      setCode("");
      setError("");
      setNotRegistered(false);
    }
  }, [open]);

  if (!mounted || !open) return null;

  function close() {
    setStep("phone");
    setCode("");
    setError("");
    setNotRegistered(false);
    onClose?.();
  }

  const targetPath =
    redirectTo ||
    (typeof window !== "undefined" ? window.location.pathname + window.location.search : "/");

  const registerHref = `/register?redirect=${encodeURIComponent(targetPath)}`;

  function sendOtp(event) {
    event.preventDefault();
    if (mobile.replace(/\D/g, "").length < 9) {
      return setError("Please enter a valid mobile number.");
    }
    setError("");
    setNotRegistered(false);
    setStep("code");
  }

  async function verify(event) {
    event.preventDefault();
    if (code.length < 6) return setError("Please enter the 6-digit code.");
    if (code !== DEMO_CODE) return setError("That code is not correct. Please try again.");

    const result = await loginUser({ phone: mobile, remember: keepLoggedIn });
    if (!result.ok) {
      setNotRegistered(true);
      return setError(result.error || "No Karevo account found for this number.");
    }

    const callback = onSuccess;
    close();
    callback?.();
  }

  return createPortal(
    <div className={styles.overlay} onClick={close}>
      <div
        className={styles.box}
        onClick={(event) => event.stopPropagation()}
      >
        <button type="button" className={styles.close} onClick={close} aria-label="Close">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path d="M5 5 L19 19 M19 5 L5 19" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          </svg>
        </button>

        {/* ---------- STEP 1: MOBILE NUMBER ---------- */}
        {step === "phone" && (
          <>
            <h2>Welcome back</h2>
            <p className={styles.sub}>Log in or create an account to manage your vehicles, quotes and bookings.</p>

            <form onSubmit={sendOtp}>
              {error && <p className={styles.alert} role="alert">{error}</p>}

              <label>Mobile number</label>
              <input
                type="tel"
                placeholder="05X XXX XXXX"
                value={mobile}
                onChange={(event) => { setMobile(event.target.value); setError(""); }}
                required
              />

              <div className={styles.row}>
                <label className={styles.check}>
                  <input
                    type="checkbox"
                    checked={keepLoggedIn}
                    onChange={(event) => setKeepLoggedIn(event.target.checked)}
                  />
                  Keep me logged in
                </label>

                <a href="#" className={styles.link}>Forgot password?</a>
              </div>

              <button type="submit" className={styles.button}>Send OTP</button>
            </form>

            <p className={styles.footer}>
              New to Karevo? <a href={registerHref}>Create an account</a>
            </p>
          </>
        )}

        {/* ---------- STEP 2: ENTER 6-DIGIT CODE ---------- */}
        {step === "code" && (
          <>
            <h2>Enter your code</h2>
            <p className={styles.sub}>
              If {mobile} has a Karevo account, we have texted it a one-time code.
            </p>

            <form onSubmit={verify}>
              {error && (
                <div className={styles.alert} role="alert">
                  <p style={{ margin: 0 }}>{error}</p>
                  {notRegistered && (
                    <a
                      href={registerHref}
                      style={{
                        display: "inline-block",
                        marginTop: "8px",
                        fontWeight: 800,
                        textDecoration: "underline",
                        color: "inherit",
                      }}
                    >
                      Register a new account with {mobile} →
                    </a>
                  )}
                </div>
              )}

              <label>Enter the 6-digit code</label>
              <input
                className={styles.codeInput}
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                placeholder="••••••"
                autoFocus
                value={code}
                onChange={(event) => {
                  setCode(event.target.value.replace(/\D/g, "").slice(0, 6));
                  setError("");
                  setNotRegistered(false);
                }}
              />

              <div className={styles.row}>
                <button
                  type="button"
                  className={styles.linkButton}
                  onClick={() => { setStep("phone"); setCode(""); setError(""); setNotRegistered(false); }}
                >
                  Change number
                </button>
                <button type="button" className={styles.linkButton} onClick={() => setCode("")}>
                  Resend code
                </button>
              </div>

              <button type="submit" className={styles.button}>Verify</button>
            </form>

            <p className={styles.footer}>
              Don&apos;t have an account? <a href={registerHref}>Sign up now</a>
            </p>
          </>
        )}
      </div>
    </div>,
    document.body
  );
}