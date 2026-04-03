import "./globals.css";
import type { Metadata } from "next";
import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "BrokerHub – Premium Property Listings",
  description: "Find your dream property with BrokerHub. Browse premium listings across Kathmandu, Pokhara, Chitwan, and beyond.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.variable} min-h-screen bg-canvas-100 antialiased`}>
        {children}
      </body>
    </html>
  );
}
