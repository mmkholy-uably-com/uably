import "./globals.css";
import { SITE_URL, SITE_NAME, GSC_VERIFICATION } from "@/lib/seo";
import { Analytics } from "@/components/analytics";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: {
    default: "Uably — Senior IT Consulting for Enterprises",
    template: "%s",
  },
  description:
    "Senior IT consulting for enterprises, financial institutions and government — cloud transformation, cybersecurity, compliance and ServiceNow GRC.",
  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  icons: {
    icon: "/favicon.svg",
    apple: "/favicon.svg",
  },
  ...(GSC_VERIFICATION ? { verification: { google: GSC_VERIFICATION } } : {}),
};

export const viewport = {
  themeColor: "#070a14",
  width: "device-width",
  initialScale: 1,
};

// Runs before first paint so the saved theme applies without a flash.
const THEME_SCRIPT = `(function(){var d=document.documentElement;d.classList.add("js");var t="dark";try{var s=localStorage.getItem("uably-homepage-theme");if(s==="light"||s==="dark")t=s}catch(e){}d.dataset.theme=t;if(location.pathname.indexOf("/fr")===0)d.lang="fr-CA";var m=document.querySelector(\x27meta[name="theme-color"]\x27);if(m)m.content=t==="dark"?"#070a14":"#f5f7fc";document.addEventListener("DOMContentLoaded",function(){var m=document.querySelector(\x27meta[name="theme-color"]\x27);if(m)m.content=d.dataset.theme==="dark"?"#070a14":"#f5f7fc"})})();`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <script id="theme-init" dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <Analytics />
        {children}
      </body>
    </html>
  );
}
