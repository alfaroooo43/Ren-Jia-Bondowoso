import type { Metadata, Viewport } from "next";
import "./globals.css";

const siteTitle = "Ren Jia Order • Bondowoso";
const siteDescription = "Pesan Xiaolongbao Ayam Kukus Segar (Original & Pedas) dan Chili Oil spesial Ren Jia Bondowoso. Hangat langsung dari kukusan, siap antar atau ambil di tempat!";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000")),
  title: siteTitle,
  description: siteDescription,
  manifest: "/manifest.json",
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    siteName: siteTitle,
    locale: "id_ID",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
  },
  appleWebApp: { capable: true, title: "Ren Jia", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#7A1315",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
