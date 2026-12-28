import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/react";
import { fontVariables } from "../fonts";
import "../globals.css";

export const metadata: Metadata = {
  title: "Admin | MyWay Restaurant",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fontVariables} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <div className="min-h-dvh scheme-dark bg-bronze-950 text-linen">{children}</div>
        <Analytics />
      </body>
    </html>
  );
}
