import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "WeatherNow — Real-time Weather by City",
  description:
    "Search weather for any city worldwide. Powered by multiple providers with automatic fallback and smart caching.",
  keywords: ["weather", "forecast", "city weather", "real-time weather"],
  authors: [{ name: "WeatherNow" }],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
