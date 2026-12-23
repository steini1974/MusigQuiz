import type { Metadata, Viewport } from "next";
import { Anybody, Figtree } from "next/font/google";
import "./globals.css";

const anybody = Anybody({
  variable: "--font-anybody",
  subsets: ["latin"],
  axes: ["wdth"],
});

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "BeatRush",
  description: "Das Musikquiz: Erkenne Songs schneller als alle anderen.",
  // Vorerst privat: Suchmaschinen sollen die App nicht aufnehmen.
  robots: { index: false, follow: false },
  appleWebApp: { capable: true, title: "BeatRush", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#ff5a3c",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de" className={`${anybody.variable} ${figtree.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
