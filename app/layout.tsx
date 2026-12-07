import type { Metadata } from "next";
import localFont from "next/font/local";
import { business, siteUrl } from "@/lib/business";
import "./globals.css";

const manrope = localFont({
  src: "./fonts/manrope.woff2",
  weight: "200 800",
  variable: "--font-manrope",
  display: "swap",
});
export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: business.name,
    template: "%s | Centurion Business Machines",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={manrope.variable}>
      <body>{children}</body>
    </html>
  );
}
