"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { themeChat } from "@/lib/chat-theme";
import { GA_MEASUREMENT_ID, GTM_ID, SALESIQ_WIDGET_CODE, SALESIQ_WIDGET_URL } from "@/lib/seo";

// Each purpose has its own choice, as Law 25 requires.
const CONSENT_KEYS = { analytics: "uably-analytics-consent", chat: "uably-chat-consent" };
const PURPOSES = Object.keys(CONSENT_KEYS);
const CONSENT_EVENT = "uably:cookie-consent";
const SETTINGS_EVENT = "uably:cookie-settings";
// Names of the cookies and storage entries Zoho SalesIQ sets on this site.
const SALESIQ_STORAGE = /^(zld|zsiq|siq|_zldvfp|isiframeenabled|gdpr_|utsdb$)|-(_zldp|_zldt|_siqid|_uuid|mc_cid|mc_eid)$/i;

const COPY = {
  en: {
    aria: "Cookie settings",
    title: "Your cookie choices",
    body: "Nothing below loads unless you accept it, and you can change your mind at any time.",
    policy: "Privacy Policy",
    policyHref: "/privacy/",
    purposes: {
      analytics: { name: "Analytics", text: "Google Analytics shows us how this site is used." },
      chat: { name: "Live chat and visit tracking", text: "Zoho SalesIQ lets you chat with us, and shows us the pages you view and when you return." },
    },
    decline: "Decline all",
    accept: "Accept all",
    save: "Save my choices",
  },
  fr: {
    aria: "Paramètres des témoins",
    title: "Vos choix de témoins",
    body: "Rien de ce qui suit n’est chargé sans votre accord, et vous pouvez changer d’avis en tout temps.",
    policy: "Politique de confidentialité",
    policyHref: "/fr/confidentialite/",
    purposes: {
      analytics: { name: "Analyse", text: "Google Analytics nous montre comment ce site est utilisé." },
      chat: { name: "Clavardage et suivi des visites", text: "Zoho SalesIQ vous permet de clavarder avec nous et nous indique les pages que vous consultez et vos visites ultérieures." },
    },
    decline: "Tout refuser",
    accept: "Tout accepter",
    save: "Enregistrer mes choix",
  },
};

// Kept in memory too, so a choice still holds for the visit when storage is blocked.
const consent = { analytics: null, chat: null };

function syncFromStorage() {
  try {
    for (const purpose of PURPOSES) {
      const saved = localStorage.getItem(CONSENT_KEYS[purpose]);
      consent[purpose] = saved === "granted" || saved === "denied" ? saved : null;
    }
  } catch {
    // Storage is blocked: keep the in-memory choices.
  }
}

function applyConsent() {
  const dropGoogle = consent.analytics !== "granted" && typeof window.gtag === "function";
  const dropChat = consent.chat !== "granted" && Boolean(window.$zoho?.salesiq);
  if (dropGoogle || dropChat) {
    if (dropGoogle) clearGoogle();
    if (dropChat) clearChat();
    stopAndReload();
  } else {
    if (consent.analytics === "granted") loadGoogle();
    if (consent.chat === "granted") loadChat();
  }
  window.dispatchEvent(new Event(CONSENT_EVENT));
}

function choose(choices) {
  Object.assign(consent, choices);
  try {
    for (const purpose of PURPOSES) localStorage.setItem(CONSENT_KEYS[purpose], consent[purpose]);
  } catch (error) {
    console.warn("Cookie choices applied but could not be saved.", error);
  }
  applyConsent();
}

function addScript(src, id) {
  const script = document.createElement("script");
  if (id) script.id = id;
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

// The only place Zoho SalesIQ (live chat and visitor tracking) is loaded, and
// only after the visitor accepts.
let chatLang = null;
function loadChat() {
  if (window.$zoho?.salesiq) return;
  const lang = location.pathname.startsWith("/fr") ? "fr" : "en";
  chatLang = lang;
  window.$zoho = window.$zoho || {};
  window.$zoho.salesiq = { ready() { window.$zoho.salesiq.language?.(lang); } };
  themeChat();
  addScript(`${SALESIQ_WIDGET_URL}?wc=${SALESIQ_WIDGET_CODE}`, "zsiqscript");
}

function deleteCookies(isMatch) {
  const parts = location.hostname.split(".");
  const domains = ["", ...parts.map((_, i) => `; domain=${parts.slice(i).join(".")}`)];
  for (const name of document.cookie.split("; ").map((c) => c.split("=")[0]).filter(isMatch)) {
    for (const domain of domains) document.cookie = `${name}=; max-age=0; path=/${domain}`;
  }
}

function clearGoogle() {
  window[`ga-disable-${GA_MEASUREMENT_ID}`] = true;
  deleteCookies((name) => name === "_ga" || name.startsWith("_ga_"));
}

function clearChat() {
  deleteCookies((name) => SALESIQ_STORAGE.test(name));
  try {
    for (const store of [localStorage, sessionStorage]) {
      for (const key of Object.keys(store)) if (SALESIQ_STORAGE.test(key)) store.removeItem(key);
    }
  } catch {
    // Storage is blocked, so Zoho could not use it either.
  }
}

// Loaded scripts cannot be unloaded, so the page reloads without them. They
// still send queued events as the page unloads: drop those requests.
function stopAndReload() {
  window.fetch = () => new Promise(() => {});
  navigator.sendBeacon = () => true;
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
  const [accepted, setAccepted] = useState({ analytics: false, chat: false });
  const panelRef = useRef(null);
  const openerRef = useRef(null);

  useEffect(() => {
    const onConsent = () => {
      setAccepted({ analytics: consent.analytics === "granted", chat: consent.chat === "granted" });
      setOpen(PURPOSES.some((purpose) => consent[purpose] === null));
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
    const onStorage = (e) => { if (e.key === null || Object.values(CONSENT_KEYS).includes(e.key)) sync(); };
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

  // Zoho cannot fully change language once loaded, so load the page afresh.
  useEffect(() => {
    if (chatLang && chatLang !== lang) location.reload();
  }, [lang]);

  if (!open) return null;

  const t = COPY[lang];
  const decide = (choices) => {
    choose({ analytics: choices.analytics ? "granted" : "denied", chat: choices.chat ? "granted" : "denied" });
    openerRef.current?.focus({ preventScroll: true });
    openerRef.current = null;
  };
  return (
    <section className="cookies" lang={lang} aria-label={t.aria} ref={panelRef} tabIndex={-1}>
      <h2>{t.title}</h2>
      <p>
        {t.body} <a href={t.policyHref}>{t.policy}</a>
      </p>
      {PURPOSES.map((purpose) => (
        <label key={purpose}>
          <input type="checkbox" checked={accepted[purpose]}
            onChange={(e) => setAccepted({ ...accepted, [purpose]: e.target.checked })} />
          <span><b>{t.purposes[purpose].name}</b> {t.purposes[purpose].text}</span>
        </label>
      ))}
      <div>
        <button type="button" className="btn btn-ghost" onClick={() => decide({})}>{t.decline}</button>
        <button type="button" className="btn btn-ghost" onClick={() => decide({ analytics: true, chat: true })}>{t.accept}</button>
        <button type="button" className="btn btn-ghost" onClick={() => decide(accepted)}>{t.save}</button>
      </div>
    </section>
  );
}
