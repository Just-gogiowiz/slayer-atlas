import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Slayer Atlas — Hypixel SkyBlock",
  description: "An Ironman-focused companion for planning Hypixel SkyBlock Slayer progression."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}