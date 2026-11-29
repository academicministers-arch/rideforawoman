import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.AUTH_URL || "http://localhost:3000"),
  title: { default: "Ride 4 a Woman | Guesthouse & Restaurant in Bwindi", template: "%s | Ride 4 a Woman" },
  description: "A women-focused guesthouse and restaurant close to Bwindi's gorilla trekking headquarters in Uganda. Share your feedback or contact our team.",
};
export const viewport: Viewport = { themeColor: "#2a6e53", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:shadow-soft">Skip to content</a>
        {children}
      </body>
    </html>
  );
}
