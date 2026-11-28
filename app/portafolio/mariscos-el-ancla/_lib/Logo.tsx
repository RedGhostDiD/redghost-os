// Anchor + wave mark. Drawn with strokes in currentColor so it works on any
// surface; the wave takes the accent color through --ma-wave.

export function Ancla({ size = 40, className }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} className={className} aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <g stroke="currentColor" strokeWidth="3">
        <circle cx="24" cy="7.5" r="3.5" />
        <path d="M24 11v25" />
        <path d="M16 17h16" />
        <path d="M9 26c1 7 7 11.5 15 11.5S38 33 39 26" />
        <path d="M6 28.5l3-3 3 3M36 28.5l3-3 3 3" />
      </g>
      <path d="M4 44c3.3-3 6.7-3 10 0s6.7 3 10 0 6.7-3 10 0 6.7 3 10 0" stroke="var(--ma-wave, currentColor)" strokeWidth="3" />
    </svg>
  );
}

export function Lockup({ stacked = false, size = 40 }: { stacked?: boolean; size?: number }) {
  return (
    <span className={`ma-lockup ${stacked ? "is-stacked" : ""}`}>
      <Ancla size={size} />
      <span className="ma-lockup-txt">
        <span className="ma-lockup-small">Mariscos</span>
        <span className="ma-lockup-name">El Ancla</span>
      </span>
    </span>
  );
}

/** Thin wave divider taken from the mark. */
export function Ola({ className = "" }: { className?: string }) {
  return (
    <svg className={`ma-ola ${className}`} viewBox="0 0 240 12" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 6c10-6 20-6 30 0s20 6 30 0 20-6 30 0 20 6 30 0 20-6 30 0 20 6 30 0 20-6 30 0 20 6 30 0" fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/* ---------- line drawings for the public site (decoration only) ---------- */

/** Ship's wheel, drawn in currentColor. */
export function Timon({ className = "" }: { className?: string }) {
  const rayos = Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4);
  return (
    <svg className={className} viewBox="0 0 200 200" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" aria-hidden="true">
      <circle cx="100" cy="100" r="62" />
      <circle cx="100" cy="100" r="52" strokeWidth="3" />
      <circle cx="100" cy="100" r="15" />
      <circle cx="100" cy="100" r="6" fill="currentColor" />
      {rayos.map((a) => {
        const c = Math.cos(a), s = Math.sin(a);
        const r = (n: number) => Math.round(n * 10) / 10;
        return (
          <g key={a}>
            <path d={`M${r(100 + 15 * c)} ${r(100 + 15 * s)}L${r(100 + 84 * c)} ${r(100 + 84 * s)}`} />
            <path d={`M${r(100 + 84 * c)} ${r(100 + 84 * s)}L${r(100 + 96 * c)} ${r(100 + 96 * s)}`} strokeWidth="11" />
          </g>
        );
      })}
    </svg>
  );
}

/** Loose rope with a knot; the dashed overlay reads as twisted fibre. */
export function Cuerda({ className = "" }: { className?: string }) {
  const d = "M6 150C60 150 70 96 120 96s58 46 104 30 30-62 76-66 70 40 120 18 52-40 70-60";
  return (
    <svg className={className} viewBox="0 0 500 170" fill="none" strokeLinecap="round" aria-hidden="true">
      <path d={d} stroke="currentColor" strokeWidth="9" opacity="0.55" />
      <path d={d} stroke="currentColor" strokeWidth="9" strokeDasharray="3 6" opacity="0.9" />
      <path d="M218 128c-14-18 6-40 24-26s-2 40-20 30" stroke="currentColor" strokeWidth="6" opacity="0.8" />
    </svg>
  );
}

/** Big outlined anchor wrapped in rope, for the paper sections' margins. */
export function AnclaDeco({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 160 220" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <g strokeWidth="5">
        <circle cx="80" cy="22" r="12" />
        <path d="M80 34v150M50 58h60" />
        <path d="M20 132c4 34 30 56 60 56s56-22 60-56" />
        <path d="M10 142l10-12 12 10M150 142l-10-12-12 10" />
      </g>
      <path d="M80 60c-40 10-46 40-10 50s30 40-12 54" strokeWidth="5" strokeDasharray="3 5" opacity="0.8" />
    </svg>
  );
}
