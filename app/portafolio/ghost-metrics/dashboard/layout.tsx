import type { Metadata } from "next";
import Shell from "../_lib/Shell";

export const metadata: Metadata = {
  title: "Panel",
  robots: { index: false, follow: false },
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <Shell>{children}</Shell>;
}
