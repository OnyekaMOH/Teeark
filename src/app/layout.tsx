import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
import "./globals.css";
import { themeInitScript } from "@/components/store/ThemeToggle";
import { revealInitScript } from "@/components/store/Reveal";

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display-src",
  display: "swap",
});

const sans = Jost({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-sans-src",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
  title: { default: "Teeark | Women's fashion, new and thrifted", template: "%s | Teeark" },
  description:
    "Teeark is a women's boutique for new and thrifted clothing. Shop dresses, tops, skirts, playsuits and two-piece sets with secure online payment.",
  applicationName: "Teeark",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#fbf6f0",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-NG" data-scroll-behavior="smooth" suppressHydrationWarning className={`${display.variable} ${sans.variable} h-full antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script dangerouslySetInnerHTML={{ __html: revealInitScript }} />
      </head>
      <body className="min-h-full">
        <noscript>
          <div style={{ background: "#f3eadf", color: "#2f221b", padding: "12px 20px", fontSize: 14, textAlign: "center" }}>
            JavaScript is off, so some effects and the video switcher are unavailable. You can still shop, and checkout works. Need help? <a href="/contact" style={{ textDecoration: "underline" }}>Contact us</a>.
          </div>
        </noscript>
        {children}
      </body>
    </html>
  );
}
