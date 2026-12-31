// Centralised SEO configuration and structured-data builders.

export const SITE_URL = "https://uably.com";
export const SITE_NAME = "Uably";
export const CONTACT_EMAIL = "contact@uably.com";

// Booking link used by every "book a call" CTA. Override at build time with
// NEXT_PUBLIC_BOOKING_URL (e.g. a Calendly / Cal.com link) without touching code.
export const BOOKING_URL =
  process.env.NEXT_PUBLIC_BOOKING_URL || "https://calendly.com/melkhouly/prospect";

// Google Analytics 4 measurement ID (e.g. "G-XXXXXXXXXX"). Defaults to the
// uably.com web stream; override at build time with NEXT_PUBLIC_GA_ID. Loads
// only after the visitor accepts analytics (see components/analytics.jsx).
export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_ID || "G-38FSTDTW2P";

// Google Tag Manager container ID (e.g. "GTM-XXXXXXX"). Loads only after the
// visitor accepts analytics. Override at build time with NEXT_PUBLIC_GTM_ID.
export const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID || "GTM-TM9L9F9J";

// Zoho SalesIQ (live chat and visitor tracking) widget script, copied from the
// embed code in SalesIQ > Settings > Brands > Installation. The widget code is
// public. Loads only after the visitor accepts live chat and visit tracking.
export const SALESIQ_WIDGET_URL = "https://salesiq.zohopublic.ca/widget";
export const SALESIQ_WIDGET_CODE = process.env.NEXT_PUBLIC_SALESIQ_CODE || "3a470ca752d907aa8c703996bbc3f81227f59d39c9ba02b8661acf67d6ba35cf";

// Contact-form submission endpoint. Point this at a hosted form backend
// (Formspree "https://formspree.io/f/xxxx", Web3Forms "https://api.web3forms.com/submit",
// Getform, Basin, etc.) with NEXT_PUBLIC_FORM_ENDPOINT. Empty = the form falls
// back to opening the visitor's email client (mailto) so leads are never lost.
export const FORM_ENDPOINT = process.env.NEXT_PUBLIC_FORM_ENDPOINT || "";

// Optional public access key some providers require in the request body
// (e.g. Web3Forms). Safe to expose; it only authorizes submissions to your form.
export const FORM_ACCESS_KEY = process.env.NEXT_PUBLIC_FORM_ACCESS_KEY || "";

// Google Search Console HTML-tag verification token. Empty = tag omitted.
export const GSC_VERIFICATION = process.env.NEXT_PUBLIC_GSC_VERIFICATION || "";

// Per-locale, per-page metadata content.
export const META = {
  en: {
    locale: "en_CA",
    home: {
      title: "Uably — Cybersecurity, transformation & transaction advisory",
      description:
        "One experienced principal for cybersecurity, cloud transformation, M&A due diligence, and IPO readiness—from strategy through implementation.",
    },
  },
  fr: {
    locale: "fr_CA",
    home: {
      title: "Uably — Services-conseils en TI et cybersécurité",
      description:
        "Un principal expérimenté pour vos programmes de cybersécurité, de transformation infonuagique, de vérification diligente lors de fusions-acquisitions et de préparation à l’introduction en bourse — de la stratégie à la mise en œuvre.",
    },
  },
};

const PATHS = { en: "/", fr: "/fr" };

// Build a Next.js Metadata object for a given locale's home page.
export function buildHomeMetadata(lang) {
  const m = META[lang].home;
  const path = PATHS[lang];
  const canonical = lang === "en" ? "/" : path;
  return {
    title: m.title,
    description: m.description,
    alternates: {
      canonical,
      languages: {
        "en-CA": "/",
        "fr-CA": "/fr",
        "x-default": "/",
      },
    },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title: m.title,
      description: m.description,
      url: `${SITE_URL}${canonical}`,
      locale: META[lang].locale,
    },
    twitter: {
      card: "summary_large_image",
      title: m.title,
      description: m.description,
    },
  };
}

// schema.org ProfessionalService / Organization node.
export function organizationLd(lang) {
  const desc = META[lang].home.description;
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/uably-wordmark.png`,
    image: `${SITE_URL}/uably-wordmark.png`,
    description: desc,
    email: CONTACT_EMAIL,
    inLanguage: lang === "fr" ? "fr-CA" : "en-CA",
    address: {
      "@type": "PostalAddress",
      streetAddress: "9900 Boulevard Cavendish, Suite 200",
      addressLocality: "Montreal",
      addressRegion: "QC",
      addressCountry: "CA",
    },
    areaServed: [
      { "@type": "Country", name: "Canada" },
      { "@type": "Place", name: "North America" },
    ],
    knowsAbout: [
      "ISO 27001",
      "SOC 2",
      "NIST Cybersecurity Framework",
      "SOX IT General Controls",
      "Quebec Law 25",
      "Government contract security readiness",
      "Reliability status and Secret clearance readiness",
      "Infrastructure hardening",
      "Vulnerability management",
      "IT due diligence",
      "M&A due diligence",
      "IPO readiness",
      "IT product management",
      "Microsoft Defender for Endpoint",
      "Enterprise architecture",
      "Cloud transformation",
      "Azure",
      "AWS",
      "DevSecOps",
      "ServiceNow GRC",
      "ServiceNow IRM",
      "ServiceNow TPRM",
      "ServiceNow ITOM",
      "Everbridge CEM",
      "Business Continuity Management",
      "Fractional CISO",
      "Fractional IT and security leadership",
    ],
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "sales",
      email: CONTACT_EMAIL,
      availableLanguage: ["en", "fr"],
    },
  };
}

// schema.org WebSite node.
export function websiteLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: SITE_NAME,
    publisher: { "@id": `${SITE_URL}/#organization` },
    inLanguage: ["en-CA", "fr-CA"],
  };
}

