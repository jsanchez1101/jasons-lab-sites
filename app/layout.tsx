import type { Metadata, Viewport } from "next";
import "./globals.css";

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: "#081125",
};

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
      <body>{children}</body>
    </html>
  );
}
