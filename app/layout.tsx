import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lamar.in | Personal Jobseeker CRM",
  description:
    "PWA mobile-first untuk menyimpan loker dari mana saja, melacak lamaran, dan mengecek kesiapan ATS.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Lamar.in",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  themeColor: "#101820",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
