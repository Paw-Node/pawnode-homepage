import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

const UMAMI_ID = "49fbb889-52ad-4652-ad90-512b2bcf1b1f";

export const metadata: Metadata = {
  metadataBase: new URL("https://pawnode.co"),
  title: "PawNode",
  description: "Begin Fuzzy Infrastructure",
  openGraph: {
    siteName: "PawNode",
    title: "PawNode",
    description: "Begin Fuzzy Infrastructure",
    images: ["/logo-paw.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "PawNode",
    images: ["/logo-paw.png"],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/favicon-32.png", type: "image/png", sizes: "32x32" },
      { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
    ],
    apple: "/apple-touch-icon.png",
  },
};

export const viewport: Viewport = { themeColor: "#0d0b14" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <script
          defer
          src="https://u.pawnode.co/0b747956a67cc900"
          data-website-id={UMAMI_ID}
        />
        <script
          defer
          src="https://u.pawnode.co/recorder.js"
          data-website-id={UMAMI_ID}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
