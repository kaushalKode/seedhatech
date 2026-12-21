import type { Metadata } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import ClientProviders from "@/components/providers/ClientProviders";

const heading = Space_Grotesk({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["700"],
});

const body = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500"],
});

const accent = JetBrains_Mono({
  variable: "--font-accent",
  subsets: ["latin"],
  weight: ["500"],
});

export const metadata: Metadata = {
  title: "SeedhaTech | Seedhi Deal. Smart Tech.",
  description: "Inspected pre-owned smartphones, gaming consoles and cameras across Delhi NCR and North India.",
  icons: {
    icon: [
      { url: "/assets/seedhatech-horizontal-lockup.png", type: "image/png" },
    ],
    shortcut: "/assets/seedhatech-horizontal-lockup.png",
    apple: "/assets/seedhatech-horizontal-lockup.png",
  },
  openGraph: {
    title: "SeedhaTech | Seedhi Deal. Smart Tech.",
    description: "Inspected pre-owned smartphones, gaming consoles and cameras across Delhi NCR and North India.",
    siteName: "SeedhaTech",
    images: [
      {
        url: "/assets/seedhatech-horizontal-lockup.png",
        width: 970,
        height: 250,
        alt: "SeedhaTech — Seedhi Deal. Smart Tech.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SeedhaTech | Seedhi Deal. Smart Tech.",
    description: "Inspected pre-owned smartphones, gaming consoles and cameras across Delhi NCR and North India.",
    images: ["/assets/seedhatech-horizontal-lockup.png"],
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
        className={`${heading.variable} ${body.variable} ${accent.variable} antialiased`}
        suppressHydrationWarning
      >
        <ClientProviders>
          {children}
        </ClientProviders>
      </body>
    </html>
  );
}
