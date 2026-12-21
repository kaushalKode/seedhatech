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
  icons: { icon: "/assets/transparent_logo.png" },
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
