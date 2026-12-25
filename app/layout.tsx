import type { Metadata } from "next";
import "./styles/fonts.css";
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/chrome.css";
import "./styles/sheets.css";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { MilimPet } from "@/components/MilimPet";
import { CompanionShell } from "@/components/MilimPet/CompanionShell";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";

export const metadata: Metadata = {
  title: { default: "Gaia Research — Open AI Agent Skills and Evidence Lab", template: "%s | Gaia Research" },
  description: "Gaia Research discovers, verifies, and publishes the frontier of AI agent capabilities through open evidence and public ledgers.",
  metadataBase: new URL("https://research.gaiaskilltree.com"),
  openGraph: { type: "website", title: "Gaia Research — Open AI Agent Skills and Evidence Lab", description: "Open evidence for capable agents." },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/assets/brand/icon/favicon-32x32.png", type: "image/png", sizes: "32x32" },
      { url: "/assets/brand/gaia-slime-logo-transparent.png", type: "image/png" },
      { url: "/assets/brand/logo-mark.svg", type: "image/svg+xml" },
    ],
    apple: [
      { url: "/assets/brand/icon/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

// Before the first paint: the reader's saved choice of light, and of still drawings.
const FIRST_PAINT = `(function(d){d.atTop="true";try{if(localStorage.getItem("gaia:light")==="off")d.light="off";if(localStorage.getItem("gaia:still")==="1")d.still="true"}catch(e){}})(document.documentElement.dataset)`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-light="on" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: FIRST_PAINT }} /></head>
      <body>
        <SiteHeader />
        {children}
        <SiteFooter />
        <div id="shell-status" className="sr-only" role="status" aria-live="polite" />
        <MilimPet />
        <CompanionShell />
        <GoogleAnalytics />
      </body>
    </html>
  );
}
