"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { GA_MEASUREMENT_ID, GTM_ID } from "@/lib/seo";

const CONSENT_KEY = "uably-analytics-consent";
const CONSENT_EVENT = "uably:analytics-consent";
const SETTINGS_EVENT = "uably:cookie-settings";

const COPY = {
  en: {
    aria: "Cookie settings",
    title: "Analytics cookies",
    body: "With your permission, we use Google Analytics to understand how this site is used. Nothing is loaded from Google Analytics unless you accept, and the site works the same either way.",
    policy: "Privacy Policy",
    policyHref: "/privacy/",
    decline: "Decline",
    accept: "Accept",
    current: { granted: "Current choice: accepted.", denied: "Current choice: declined." },
  },
  fr: {
    aria: "Paramètres des témoins",
    title: "Témoins d’analyse",
    body: "Avec votre permission, nous utilisons Google Analytics pour comprendre l’utilisation de ce site. Rien n’est chargé depuis Google Analytics sans votre accord, et le site fonctionne de la même façon dans les deux cas.",
    policy: "Politique de confidentialité",
    policyHref: "/fr/confidentialite/",
    decline: "Refuser",
    accept: "Accepter",
    current: { granted: "Choix actuel : accepté.", denied: "Choix actuel : refusé." },
  },
};

// Kept in memory too, so a choice still holds for the visit when storage is blocked.
let consent = null;

function syncFromStorage() {
  try {
    const saved = localStorage.getItem(CONSENT_KEY);
    consent = saved === "granted" || saved === "denied" ? saved : null;
  } catch {
    // Storage is blocked: keep the in-memory choice.
  }
}

function applyConsent() {
  if (consent === "granted") loadGoogle();
  else if (typeof window.gtag === "function") unloadGoogle();
  window.dispatchEvent(new Event(CONSENT_EVENT));
}

function choose(value) {
  consent = value;
  try {
    localStorage.setItem(CONSENT_KEY, value);
  } catch (error) {
    console.warn("Cookie choice applied but could not be saved.", error);
  }
  applyConsent();
}

function addScript(src) {
  const script = document.createElement("script");
  script.async = true;
  script.src = src;
  document.head.appendChild(script);
}

// The only place Google tags are loaded, and only after the visitor accepts.
// GA4 is loaded here and must not also be added as a tag in the GTM container,
// or every hit is counted twice. Client-side navigations are counted by the GA4
// stream's enhanced measurement ("page changes based on browser history events").
function loadGoogle() {
  if (typeof window.gtag === "function") return;
  // GA4 gets its own queue: on a shared one, GTM sees the config command and
  // loads a second copy of gtag.js.
  window.gaDataLayer = [];
  window.gtag = function gtag() {
    window.gaDataLayer.push(arguments);
  };
  // Visitors agree to analytics only, so advertising uses stay off.
  window.gtag("consent", "default", {
    analytics_storage: "granted",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  window.gtag("js", new Date());
  window.gtag("config", GA_MEASUREMENT_ID, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
  addScript(`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}&l=gaDataLayer`);

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
  addScript(`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`);
}

// Loaded scripts cannot be unloaded, so stop GA4, clear its cookies and reload.
function unloadGoogle() {
  window[`ga-disable-${GA_MEASUREMENT_ID}`] = true;
  // ga-disable only blocks new events; GA4 still sends queued ones as the page
  // unloads. The page is about to reload, so drop its outgoing requests.
  window.fetch = () => new Promise(() => {});
  navigator.sendBeacon = () => true;
  const parts = location.hostname.split(".");
  const domains = ["", ...parts.map((_, i) => `; domain=${parts.slice(i).join(".")}`)];
  for (const name of ["_ga", `_ga_${GA_MEASUREMENT_ID.replace(/^G-/, "")}`]) {
    for (const domain of domains) document.cookie = `${name}=; max-age=0; path=/${domain}`;
  }
  location.reload();
}

// Fire a GA4 event. Does nothing unless the visitor accepted analytics.
export function track(event, params) {
  if (typeof window !== "undefined" && typeof window.gtag === "function") {
    window.gtag("event", event, params || {});
  }
}

export function CookieSettingsButton({ children }) {
  return (
    <button type="button" className="cookie-link"
      onClick={(e) => window.dispatchEvent(new CustomEvent(SETTINGS_EVENT, { detail: e.currentTarget }))}>
      {children}
    </button>
  );
}

export function Analytics() {
  const lang = usePathname()?.startsWith("/fr") ? "fr" : "en";
  const [open, setOpen] = useState(false);
  const [choice, setChoice] = useState(null);
  const panelRef = useRef(null);
  const openerRef = useRef(null);

  useEffect(() => {
    const onConsent = () => {
      setChoice(consent);
      setOpen(consent === null);
    };
    const onSettings = (e) => {
      openerRef.current = e.detail;
      setOpen(true);
      requestAnimationFrame(() => panelRef.current?.focus());
    };
    const sync = () => {
      syncFromStorage();
      applyConsent();
    };
    // Keep other tabs, and pages restored from the back/forward cache, in step.
    const onStorage = (e) => { if (e.key === CONSENT_KEY || e.key === null) sync(); };
    const onPageShow = (e) => { if (e.persisted) sync(); };

    window.addEventListener(CONSENT_EVENT, onConsent);
    window.addEventListener(SETTINGS_EVENT, onSettings);
    window.addEventListener("storage", onStorage);
    window.addEventListener("pageshow", onPageShow);
    sync();
    return () => {
      window.removeEventListener(CONSENT_EVENT, onConsent);
      window.removeEventListener(SETTINGS_EVENT, onSettings);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, []);

  if (!open) return null;

  const t = COPY[lang];
  const decide = (value) => {
    choose(value);
    openerRef.current?.focus({ preventScroll: true });
    openerRef.current = null;
  };
  return (
    <section className="cookies" lang={lang} aria-label={t.aria} ref={panelRef} tabIndex={-1}>
      <h2>{t.title}</h2>
      <p>
        {t.body} <a href={t.policyHref}>{t.policy}</a>
      </p>
      {choice ? <p>{t.current[choice]}</p> : null}
      <div>
        <button type="button" className="btn btn-ghost" onClick={() => decide("denied")}>{t.decline}</button>
        <button type="button" className="btn btn-ghost" onClick={() => decide("granted")}>{t.accept}</button>
      </div>
    </section>
  );
}
