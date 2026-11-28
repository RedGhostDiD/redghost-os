// Minimal line icons (1.6 px stroke, 20 px grid).
type P = { className?: string };
const I = ({ d, className }: P & { d: string }) => (
  <svg viewBox="0 0 20 20" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

export const IcOverview = (p: P) => <I {...p} d="M3 3h6v6H3zM11 3h6v4h-6zM11 9h6v8h-6zM3 11h6v6H3z" />;
export const IcAnalytics = (p: P) => <I {...p} d="M3 16l4.5-5 3.5 3 6-8M13 6h4v4" />;
export const IcSales = (p: P) => <I {...p} d="M3 4h2l2 9h9l1.5-6H6.2M8 17h.01M15 17h.01" />;
export const IcProducts = (p: P) => <I {...p} d="M10 2l7 4v8l-7 4-7-4V6zM3 6l7 4 7-4M10 10v8" />;
export const IcReports = (p: P) => <I {...p} d="M5 2h7l4 4v12H5zM12 2v4h4M8 11h6M8 14h6M8 8h2" />;
export const IcUsers = (p: P) => <I {...p} d="M7.5 9a3 3 0 100-6 3 3 0 000 6zM2 17c0-3 2.5-5 5.5-5s5.5 2 5.5 5M13 3.3a3 3 0 010 5.4M15 12.3c1.8.6 3 2.4 3 4.7" />;
export const IcSettings = (p: P) => <I {...p} d="M10 12.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM16 10l1.6-1.2-1.5-2.6-1.9.6a6 6 0 00-1.6-.9L12.2 4H9.2l-.4 1.9a6 6 0 00-1.6.9l-1.9-.6-1.5 2.6L5.4 10l-1.6 1.2 1.5 2.6 1.9-.6c.5.4 1 .7 1.6.9l.4 1.9h3l.4-1.9c.6-.2 1.1-.5 1.6-.9l1.9.6 1.5-2.6z" />;
export const IcLock = (p: P) => <I {...p} d="M5 9h10v8H5zM7 9V6.5a3 3 0 016 0V9" />;
export const IcUp = (p: P) => <I {...p} d="M10 16V4M5 9l5-5 5 5" />;
export const IcDown = (p: P) => <I {...p} d="M10 4v12M5 11l5 5 5-5" />;
export const IcPlus = (p: P) => <I {...p} d="M10 4v12M4 10h12" />;
export const IcX = (p: P) => <I {...p} d="M5 5l10 10M15 5L5 15" />;
export const IcUpload = (p: P) => <I {...p} d="M10 13V3M6 7l4-4 4 4M3 13v4h14v-4" />;
export const IcDownload = (p: P) => <I {...p} d="M10 3v10M6 9l4 4 4-4M3 13v4h14v-4" />;
export const IcInfo = (p: P) => <I {...p} d="M10 18a8 8 0 100-16 8 8 0 000 16zM10 9v5M10 6h.01" />;
export const IcAlert = (p: P) => <I {...p} d="M10 3l8 14H2zM10 8v4M10 14.5h.01" />;
export const IcSort = (p: P) => <I {...p} d="M7 4v12M4 13l3 3 3-3M13 16V4M10 7l3-3 3 3" />;
export const IcEmpty = (p: P) => <I {...p} d="M3 13l2-8h10l2 8M3 13v4h14v-4M3 13h4l1 2h4l1-2h4" />;
export const IcCheck = (p: P) => <I {...p} d="M4 10.5l4 4 8-9" />;
export const IcShield = (p: P) => <I {...p} d="M10 2l7 3v5c0 4-3 7-7 8-4-1-7-4-7-8V5z" />;
export const IcDb = (p: P) => <I {...p} d="M3 5c0-1.7 3-3 7-3s7 1.3 7 3-3 3-7 3-7-1.3-7-3zM3 5v10c0 1.7 3 3 7 3s7-1.3 7-3V5M3 10c0 1.7 3 3 7 3s7-1.3 7-3" />;
export const IcFilter = (p: P) => <I {...p} d="M3 4h14l-5.5 6.5V16l-3 1.5v-7z" />;
export const IcClock = (p: P) => <I {...p} d="M10 18a8 8 0 100-16 8 8 0 000 16zM10 5v5l3 2" />;
export const IcLogout = (p: P) => <I {...p} d="M8 3H4v14h4M13 6l4 4-4 4M17 10H8" />;
export const IcCalendar = (p: P) => <I {...p} d="M3 5h14v12H3zM3 9h14M7 3v4M13 3v4" />;
export const IcChevron = (p: P) => <I {...p} d="M6 8l4 4 4-4" />;
export const IcBell = (p: P) => <I {...p} d="M5 14V9a5 5 0 0110 0v5l1.5 2h-13zM8.5 18h3" />;
export const IcSearch = (p: P) => <I {...p} d="M9 15a6 6 0 100-12 6 6 0 000 12zM13.5 13.5L17 17" />;
export const IcMenu = (p: P) => <I {...p} d="M3 6h14M3 10h14M3 14h14" />;
export const IcBolt = (p: P) => <I {...p} d="M11 2L4 11h5l-1 7 7-9h-5z" />;
export const IcDollar = (p: P) => <I {...p} d="M10 2v16M14 5.5c-.8-1-2.3-1.5-4-1.5-2.2 0-4 1.1-4 3s1.8 2.6 4 3 4 1.1 4 3-1.8 3-4 3c-1.9 0-3.4-.6-4.2-1.7" />;
export const IcTrend = (p: P) => <I {...p} d="M2 14l5-5 3 3 7-7M12 5h5v5" />;
export const IcPlay = (p: P) => <I {...p} d="M7 5l8 5-8 5z" />;
export const IcArrowR = (p: P) => <I {...p} d="M4 10h12M11 5l5 5-5 5" />;
export const IcGlobe = (p: P) => <I {...p} d="M10 18a8 8 0 100-16 8 8 0 000 16zM2 10h16M10 2c2.2 2.2 3.2 5 3.2 8s-1 5.8-3.2 8c-2.2-2.2-3.2-5-3.2-8s1-5.8 3.2-8z" />;
export const IcChat = (p: P) => <I {...p} d="M3.5 16.5l1-3.4A7 7 0 1110 17a7 7 0 01-3.1-.7zM7.5 7.5c0 2.5 2.5 5 5 5l1-1.5-2-1-1 .8c-.8-.4-1.4-1-1.8-1.8l.8-1-1-2z" />;

/* Category icons for product thumbnails (the demo has no product photos). */
const CAT_ICONS: Record<string, string> = {
  grano: "M10 2.5c3.3 0 5.5 3.4 5.5 7.5s-2.2 7.5-5.5 7.5S4.5 14.1 4.5 10 6.7 2.5 10 2.5zM10 2.5c-1.6 2.5 1.6 5 0 7.5s1.6 5 0 7.5",
  molido: "M5 6h10l1 11H4zM7 6V3h6v3M8 10.5h4",
  metodos: "M5 6h8v11H5zM13 8h2v6h-2M9 6V2.5M6.5 2.5h5M5 11h8",
  snacks: "M10 18a8 8 0 100-16 8 8 0 000 16zM7 7h.01M12.5 8h.01M8 12.5h.01M13 13h.01",
  velas: "M7 9h6v9H7zM10 9V7M10 2.5c1.2 1.3 1.2 2.7 0 3.5-1.2-.8-1.2-2.2 0-3.5z",
  difusores: "M6 11h8v7H6zM8 11V9h4v2M9 9L6.5 2.5M10 9V2M11 9l2.5-6.5",
  regalo: "M3 7h14v3H3zM4 10h12v7H4zM10 7v10M10 7C8.5 4 5.5 4 6.5 7M10 7c1.5-3 4.5-3 3.5 0",
  tazas: "M4 7h10v6a4 4 0 01-4 4H8a4 4 0 01-4-4zM14 9h1.5a2 2 0 010 4H14M7 2.5v2M10.5 2.5v2",
  textil: "M7 3l3 2 3-2 4 3-2 3-2-1v9H7V8L5 9 3 6z",
  papel: "M4 3h12v14H4zM7 7h6M7 10h6M7 13h4",
};
/** Icon for a category id like "org-tostado:grano"; unknown categories get a box. */
export function CatIcon({ id, className }: { id: string; className?: string }) {
  const d = CAT_ICONS[id.split(":").pop() ?? ""];
  return d ? <I d={d} className={className} /> : <IcProducts className={className} />;
}
