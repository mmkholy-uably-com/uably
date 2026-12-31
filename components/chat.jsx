"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";

const CHAT_URL = "https://salesiq.zohopublic.ca/widget?wc=3a470ca752d907aa8c703996bbc3f81227f59d39c9ba02b8661acf67d6ba35cf";

export function Chat() {
  const [status, setStatus] = useState("idle");
  const isFrench = usePathname()?.startsWith("/fr");
  const t = isFrench
    ? {
        notice: "Activer la discussion charge Zoho, qui peut utiliser des témoins et suivre votre visite.",
        privacy: "Confidentialité",
        privacyHref: "/fr/confidentialite/",
        enable: "Activer la discussion",
        loading: "Chargement…",
        error: "Impossible de charger la discussion. Veuillez réessayer.",
        retry: "Réessayer",
      }
    : {
        notice: "Enabling chat loads Zoho, which may use cookies and track your visit.",
        privacy: "Privacy policy",
        privacyHref: "/privacy/",
        enable: "Enable chat",
        loading: "Loading…",
        error: "Chat could not be loaded. Please try again.",
        retry: "Try again",
      };

  function enableChat() {
    setStatus("loading");
    window.$zoho = window.$zoho || {};
    window.$zoho.salesiq = window.$zoho.salesiq || { ready: function () {} };
    const script = document.createElement("script");
    script.id = "zsiqscript";
    script.src = CHAT_URL;
    script.defer = true;
    script.onload = () => setStatus("loaded");
    script.onerror = () => {
      script.remove();
      setStatus("error");
    };
    document.head.appendChild(script);
  }

  if (status === "loaded") return null;

  return (
    <aside className="chat-consent" aria-label={t.enable}>
      <p>{t.notice} <a href={t.privacyHref}>{t.privacy}</a></p>
      {status === "error" && <p role="alert">{t.error}</p>}
      <button className="btn btn-primary" type="button" onClick={enableChat} disabled={status === "loading"}>
        {status === "loading" ? t.loading : status === "error" ? t.retry : t.enable}
      </button>
    </aside>
  );
}
