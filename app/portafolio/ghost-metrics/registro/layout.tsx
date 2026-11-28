import type { Metadata } from "next";
import { DemoBar } from "../_lib/Chrome";

export const metadata: Metadata = { title: "Crear cuenta", robots: { index: false, follow: true } };

export default function RegistroLayout({ children }: { children: React.ReactNode }) {
  return <><DemoBar />{children}</>;
}
