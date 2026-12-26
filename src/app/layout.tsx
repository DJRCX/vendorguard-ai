import type { Metadata } from "next";
import { AppShell } from "@/components/AppShell";
import "./globals.css";

export const metadata: Metadata = {
  title: "VendorGuard AI — Vendor Risk & Procurement Intelligence",
  description:
    "AI vendor risk, TPRM questionnaires, contract clause intelligence, and renewal governance for mid-market procurement teams.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
