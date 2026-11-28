import type { Metadata } from "next";
import { DemoBar } from "../_lib/Chrome";

export const metadata: Metadata = { title: "Iniciar sesión", robots: { index: false, follow: true } };

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <><DemoBar />{children}</>;
}
