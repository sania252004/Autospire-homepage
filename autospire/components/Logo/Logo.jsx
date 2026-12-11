"use client";
import { BRAND } from "@/lib/data";
import styles from "./Logo.module.css";

/* The Karevo emblem: a silver "K" with a turquoise glass chevron.
   Only the official brand colours are used. */

// size  = width of the emblem in pixels
// text  = false shows only the emblem, without the name
// color = optional: paints the whole emblem in ONE flat colour
//         (small icons, print, footer, invoices)
export default function Logo({ size = 62, text = true, color }) {
  const flat = Boolean(color);
  const edge = (colour) => (flat ? "none" : colour);

  return (
    <span className={styles.logo}>

      <svg viewBox="230 262 585 476" width={size} height={Math.round((size * 476) / 585)} aria-hidden="true">

        {/* SILVER K */}
        <polygon points="237,269 493,269 262,497 493,731 237,731" fill={color || "#E8EDF2"} stroke={edge("#8796A8")} strokeWidth="2" />
        {!flat && <polygon points="237,497 262,497 493,731 237,731" fill="#8796A8" opacity=".35" />}

        {/* TURQUOISE GLASS CHEVRON: upper arm and lower arm */}
        <polygon points="345,497 583,269 808,269 575,497" fill={color || "#00D8E8"} stroke={edge("#64F4FF")} strokeWidth="3" strokeLinejoin="round" />
        <polygon points="345,497 575,497 802,731 583,731" fill={color || "#00D8E8"} stroke={edge("#64F4FF")} strokeWidth="3" strokeLinejoin="round" />

        {/* glass shading (hidden in the flat one-colour version) */}
        {!flat && <path d="M808 269 C 700 370 520 460 345 497 L575 497 Z" fill="#008C9E" opacity=".35" />}
        {!flat && <path d="M345 497 C 520 560 700 650 802 731 L583 731 Z" fill="#008C9E" opacity=".55" />}
      </svg>

      {/* the name: Platinum Silver letters, with the E in Electric Turquoise */}
      {text && (
        <span className={styles.name}>
          {BRAND.toUpperCase().split("").map((letter, index) => (
            <span key={index} className={letter === "E" ? styles.accent : undefined}>{letter}</span>
          ))}
        </span>
      )}
    </span>
  );
}