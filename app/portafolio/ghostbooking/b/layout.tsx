import { Cinzel, DM_Serif_Display } from "next/font/google";
import { ToastProvider } from "../_lib/ui";
import "./publico.css";

// Title fonts of the demo businesses, so each public page looks like its own brand.
const cinzel = Cinzel({ variable: "--gbp-cinzel", subsets: ["latin"], weight: ["500", "700"] });
const dmserif = DM_Serif_Display({ variable: "--gbp-dmserif", subsets: ["latin"], weight: "400" });

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <div className={`${cinzel.variable} ${dmserif.variable}`}>{children}</div>
    </ToastProvider>
  );
}
