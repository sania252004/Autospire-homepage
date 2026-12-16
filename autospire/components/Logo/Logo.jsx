"use client";
import { useId } from "react";
import styles from "./Logo.module.css";

/* Exact Karevo brand emblem + custom futuristic wordmark
   matching karevo master 1.pdf */

// size    = width of the emblem in pixels
// text    = false shows only the emblem, without the name
// stacked = true places the emblem centered above KAREVO (exact PDF lockup)
// color   = optional single flat colour for print/invoices/small icons
export default function Logo({ size = 62, text = true, stacked = false, color }) {
  const uid = useId().replace(/:/g, "");
  const flat = Boolean(color);
  const edge = (c) => (flat ? "none" : c);

  const silverMain = `${uid}-silver-main`;
  const silverUpper = `${uid}-silver-upper`;
  const silverLower = `${uid}-silver-lower`;
  const cyanUpper = `${uid}-cyan-upper`;
  const cyanLower = `${uid}-cyan-lower`;
  const wordSilver = `${uid}-word-silver`;
  const wordKTop = `${uid}-word-k-top`;
  const wordKBot = `${uid}-word-k-bot`;
  const wordCyanE = `${uid}-word-cyan-e`;
  const wordEGlow = `${uid}-word-e-glow`;
  const glowId = `${uid}-glow`;

  const emblemW = stacked ? Math.max(size, 96) : size;
  const emblemH = Math.round((emblemW * 476) / 585);
  const wordW = stacked ? Math.round(emblemW * 2.15) : Math.round(size * 2.55);
  const wordH = Math.round((wordW * 74) / 650);

  return (
    <span
      className={styles.logo}
      style={
        stacked
          ? {
              display: "inline-flex",
              flexDirection: "column",
              alignItems: "center",
              gap: `${Math.max(10, Math.round(emblemW * 0.14))}px`,
            }
          : {
              display: "inline-flex",
              alignItems: "center",
              gap: "12px",
            }
      }
    >
      {/* 1. BEVELED METALLIC K EMBLEM */}
      <svg
        viewBox="230 262 585 476"
        width={emblemW}
        height={emblemH}
        aria-hidden="true"
        style={{ display: "block", overflow: "visible", flexShrink: 0 }}
      >
        {!flat && (
          <defs>
            {/* Left K-pillar diagonal metallic silver */}
            <linearGradient id={silverMain} x1="237" y1="269" x2="493" y2="731" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="22%" stopColor="#D6E0EA" />
              <stop offset="46%" stopColor="#8E9BAE" />
              <stop offset="72%" stopColor="#E9EEF4" />
              <stop offset="100%" stopColor="#94A3B8" />
            </linearGradient>

            <linearGradient id={silverUpper} x1="237" y1="269" x2="493" y2="497" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
              <stop offset="55%" stopColor="#CBD5E1" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#64748B" stopOpacity="0.35" />
            </linearGradient>

            <linearGradient id={silverLower} x1="237" y1="497" x2="493" y2="731" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#64748B" stopOpacity="0.45" />
              <stop offset="52%" stopColor="#F1F5F9" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#475569" stopOpacity="0.5" />
            </linearGradient>

            {/* Rich saturated turquoise upper arm */}
            <linearGradient id={cyanUpper} x1="345" y1="497" x2="808" y2="269" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#26F2FF" />
              <stop offset="35%" stopColor="#00E0D0" />
              <stop offset="75%" stopColor="#00B8B0" />
              <stop offset="100%" stopColor="#00C4D6" />
            </linearGradient>

            {/* Rich saturated turquoise lower arm */}
            <linearGradient id={cyanLower} x1="345" y1="497" x2="802" y2="731" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#00E5F5" />
              <stop offset="45%" stopColor="#00A8A0" />
              <stop offset="80%" stopColor="#007A74" />
              <stop offset="100%" stopColor="#009E98" />
            </linearGradient>

            <filter id={glowId} x="-18%" y="-18%" width="136%" height="136%">
              <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#00E0D0" floodOpacity="0.7" />
            </filter>
          </defs>
        )}

        {/* SILVER K PILLAR */}
        <polygon
          points="237,269 493,269 262,497 493,731 237,731"
          fill={flat ? color : `url(#${silverMain})`}
          stroke={edge("#CBD5E1")}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {!flat && (
          <>
            <polygon points="237,269 493,269 262,497 237,497" fill={`url(#${silverUpper})`} />
            <polygon points="237,497 262,497 493,731 237,731" fill={`url(#${silverLower})`} />
          </>
        )}

        {/* RICH TURQUOISE GLASS CHEVRON */}
        <g filter={flat ? undefined : `url(#${glowId})`}>
          {/* Upper arm */}
          <polygon
            points="345,497 583,269 808,269 575,497"
            fill={flat ? color : `url(#${cyanUpper})`}
            stroke={edge("#64F4FF")}
            strokeWidth="4"
            strokeLinejoin="round"
          />
          {/* Lower arm */}
          <polygon
            points="345,497 575,497 802,731 583,731"
            fill={flat ? color : `url(#${cyanLower})`}
            stroke={edge("#48E5F5")}
            strokeWidth="4"
            strokeLinejoin="round"
          />

          {!flat && (
            <>
              {/* Diagonal glass depth facet */}
              <polygon points="348,497 482,497 700,729 583,729" fill="#005B66" opacity="0.34" />
              {/* Crisp glowing center crease */}
              <line
                x1="347"
                y1="497"
                x2="575"
                y2="497"
                stroke="#8CFBFF"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </>
          )}
        </g>
      </svg>

      {/* 2. EXACT CUSTOM KAREVO WORDMARK */}
      {text && (
        <svg
          viewBox="0 0 650 74"
          width={wordW}
          height={wordH}
          role="img"
          aria-label="KAREVO"
          style={{ display: "block", overflow: "visible", flexShrink: 0 }}
        >
          {!flat && (
            <defs>
              <linearGradient id={wordSilver} x1="0" y1="4" x2="650" y2="70" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="25%" stopColor="#CBD5E1" />
                <stop offset="50%" stopColor="#F8FAFC" />
                <stop offset="75%" stopColor="#94A3B8" />
                <stop offset="100%" stopColor="#E2E8F0" />
              </linearGradient>

              {/* Dedicated rich turquoise gradients scoped specifically to K chevron (x: 18..84) */}
              <linearGradient id={wordKTop} x1="18" y1="37" x2="84" y2="6" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#26F2FF" />
                <stop offset="45%" stopColor="#00E0D0" />
                <stop offset="100%" stopColor="#00B8B0" />
              </linearGradient>

              <linearGradient id={wordKBot} x1="18" y1="37" x2="84" y2="68" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#00E5F5" />
                <stop offset="50%" stopColor="#00A8A0" />
                <stop offset="100%" stopColor="#007A74" />
              </linearGradient>

              {/* Dedicated bright electric turquoise gradient scoped specifically to E (x: 328..404) */}
              <linearGradient id={wordCyanE} x1="328" y1="6" x2="404" y2="68" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#7DF9FF" />
                <stop offset="40%" stopColor="#00EAFA" />
                <stop offset="80%" stopColor="#00E0D0" />
                <stop offset="100%" stopColor="#38F2FF" />
              </linearGradient>

              <filter id={wordEGlow} x="-25%" y="-25%" width="150%" height="150%">
                <feDropShadow dx="0" dy="0" stdDeviation="2.2" floodColor="#00E5F5" floodOpacity="0.8" />
              </filter>
            </defs>
          )}

          {/* K â€” silver pillar + rich saturated turquoise chevron */}
          <polygon points="2,6 38,6 6,37 38,68 2,68" fill={flat ? color : `url(#${wordSilver})`} />
          <polygon
            points="18,37 52,6 84,6 50,37"
            fill={flat ? color : `url(#${wordKTop})`}
            stroke={edge("#64F4FF")}
            strokeWidth="0.8"
            strokeLinejoin="round"
          />
          <polygon
            points="18,37 50,37 84,68 52,68"
            fill={flat ? color : `url(#${wordKBot})`}
            stroke={edge("#48E5F5")}
            strokeWidth="0.8"
            strokeLinejoin="round"
          />

          {/* A â€” wide angular delta (no crossbar) */}
          <polygon
            points="98,68 142,6 158,6 202,68 183,68 150,21 117,68"
            fill={flat ? color : `url(#${wordSilver})`}
          />

          {/* R â€” wide geometric automotive R */}
          <path
            d="M220,6 H280 C298,6 307,14 307,26.5 C307,38 298,45 280,46 L309,68 H287 L260,47 H236 V68 H220 Z M236,19 V35 H277 C286,35 291,31.5 291,27 C291,22.5 286,19 277,19 Z"
            fill={flat ? color : `url(#${wordSilver})`}
          />

          {/* E â€” three bright glowing electric cyan horizontal bars */}
          <g filter={flat ? undefined : `url(#${wordEGlow})`}>
            <rect
              x="328"
              y="6"
              width="76"
              height="13.5"
              rx="1.5"
              fill={flat ? color : `url(#${wordCyanE})`}
              stroke={edge("#8CFBFF")}
              strokeWidth="0.8"
            />
            <rect
              x="328"
              y="30.25"
              width="76"
              height="13.5"
              rx="1.5"
              fill={flat ? color : `url(#${wordCyanE})`}
              stroke={edge("#8CFBFF")}
              strokeWidth="0.8"
            />
            <rect
              x="328"
              y="54.5"
              width="76"
              height="13.5"
              rx="1.5"
              fill={flat ? color : `url(#${wordCyanE})`}
              stroke={edge("#8CFBFF")}
              strokeWidth="0.8"
            />
          </g>

          {/* V â€” wide geometric V */}
          <polygon
            points="420,6 439,6 471,52 503,6 522,6 479,68 463,68"
            fill={flat ? color : `url(#${wordSilver})`}
          />

          {/* O â€” wide rounded-rectangle O */}
          <path
            d="M562,6 H614 C634,6 644,15 644,37 C644,59 634,68 614,68 H562 C542,68 532,59 532,37 C532,15 542,6 562,6 Z M564,19 C552,19 548,24.5 548,37 C548,49.5 552,55 564,55 H612 C624,55 628,49.5 628,37 C628,24.5 624,19 612,19 Z"
            fill={flat ? color : `url(#${wordSilver})`}
          />
        </svg>
      )}
    </span>
  );
}

