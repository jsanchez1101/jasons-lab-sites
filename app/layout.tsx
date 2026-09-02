import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_ORIGIN ?? "http://localhost:3000"),
  title: "Jason's Safe Space — ML Security & Network Engineering",
  description:
    "Jason Sanchez builds machine-learning security systems, detection pipelines, and local network agents.",
  openGraph: {
    title: "Jason's Safe Space — ML Security & Network Engineering",
    description:
      "Machine-learning security systems, detection pipelines, spiking neural networks, and local network agents.",
    type: "website",
    images: [{ url: "/og.png", width: 1730, height: 909, alt: "Jason's Safe Space" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Jason's Safe Space — ML Security & Network Engineering",
    description:
      "Machine-learning security systems, detection pipelines, spiking neural networks, and local network agents.",
    images: ["/og.png"],
  },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
