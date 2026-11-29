import type { Metadata } from "next";
import { Shell } from "../_lib/Panel";
import { ToastProvider } from "../_lib/ui";
import "./panel.css";

export const metadata: Metadata = {
  title: "Panel",
  robots: { index: false, follow: false },
};

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <Shell>{children}</Shell>
    </ToastProvider>
  );
}
