import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { StoreHeader } from "../components/layout/StoreHeader";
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
  title: "Forma Goods B2B",
  description: "Forma Goods business storefront",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        <StoreHeader />
        {children}
      </body>
    </html>
  );
}
