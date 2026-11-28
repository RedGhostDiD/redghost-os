"use client";

// GhostMetrics — three G proposals. A is the chosen mark; B and C stay for the
// case study. Strokes use currentColor; the nodes use the brand accents.

import { useId } from "react";

type P = { className?: string; title?: string; mono?: boolean };

/** A · Hexagonal G: a hexagon left open at the top right, closed by a data
 *  line that ends in a node. Cyan-to-green gradient; flat in mono. Chosen. */
export function MarkA({ className, title = "GhostMetrics", mono }: P) {
  const id = useId().replace(/:/g, "");
  const ink = mono ? "currentColor" : `url(#${id})`;
  return (
    <svg viewBox="0 0 48 48" className={className} role="img" aria-label={title || undefined} aria-hidden={title ? undefined : true}>
      {!mono && (
        <defs>
          <linearGradient id={id} x1="6" y1="44" x2="42" y2="4" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#22D3EE" />
            <stop offset="1" stopColor="#39D353" />
          </linearGradient>
        </defs>
      )}
      <path d="M37.6 11.8 L24 4 L6.7 14 V34 L24 44 L41.3 34 V24.5 H25" fill="none" stroke={ink} strokeWidth="4.6" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M30.5 16.8 L24 13 L14.6 18.5 V29.5 L24 35 L32.2 30.2" fill="none" stroke={ink} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" opacity="0.55" />
      <circle cx="24.6" cy="24.5" r="3.4" fill={mono ? "currentColor" : "#22D3EE"} />
    </svg>
  );
}

/** B · Bar G: three rising bars framed by a squared G. */
export function MarkB({ className, title = "GhostMetrics barras" }: P) {
  return (
    <svg viewBox="0 0 48 48" className={className} role="img" aria-label={title}>
      <path d="M42 8 H6 V42 H42 V24 H30" fill="none" stroke="currentColor" strokeWidth="4" />
      <rect x="13" y="30" width="4" height="7" fill="currentColor" />
      <rect x="20" y="24" width="4" height="13" fill="currentColor" />
      <rect x="27" y="29" width="4" height="8" fill="#22D3EE" />
      <rect x="34" y="27" width="4" height="10" fill="#39D353" />
    </svg>
  );
}

/** C · Ghost G: a ghost silhouette with a trend line where the eyes would be. */
export function MarkC({ className, title = "GhostMetrics fantasma" }: P) {
  return (
    <svg viewBox="0 0 48 48" className={className} role="img" aria-label={title}>
      <path d="M8 44 V22 A16 16 0 0 1 40 22 V44 L34.7 39 L29.3 44 L24 39 L18.7 44 L13.3 39 Z" fill="currentColor" />
      <path d="M14 29 L20 23 L25 27 L33 18" fill="none" stroke="#090B0F" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="33" cy="18" r="2.6" fill="#39D353" />
    </svg>
  );
}

/** Lockup: mark + GHOSTMETRICS wordmark. */
export function Lockup({ className, mono }: { className?: string; mono?: boolean }) {
  return (
    <span className={`gm-lockup ${className ?? ""}`}>
      <MarkA className="gm-lockup-mark" title="" mono={mono} />
      <span className="gm-lockup-text">GHOST<b>METRICS</b></span>
    </span>
  );
}
