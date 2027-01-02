"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BOOKING_URL } from "@/lib/seo";
import { CookieSettingsButton, track } from "@/components/analytics";
import { Mark } from "@/components/mark";
import { Story } from "@/components/story";

const WORDMARK_SRC = "/uably-wordmark.png";
const DARK_WORDMARK_SRC = "/uably-wordmark-dark.png";
const THEME_KEY = "uably-homepage-theme";

const ICONS = {
  shield: (<><path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6l-8-3Z" /><path d="m9 12 2 2 4-4" /></>),
  merge: (<><circle cx="8" cy="12" r="5" /><circle cx="16" cy="12" r="5" /></>),
  chart: (<><path d="M4 20h16" /><path d="M6 16l4-5 3 3 5-7" /><path d="M14 7h4v4" /></>),
  product: (<><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /><path d="m10 9 1.5 1.5L14 8" /></>),
  cloud: <path d="M7 18a4 4 0 0 1-.6-8A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9H7Z" />,
  blocks: (<><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="8.5" y="14" width="7" height="7" rx="1.5" /><path d="M6.5 10v2h11v-2M12 12v2" /></>),
  cross: (<><path d="M12 3v18M3 12h18" /><circle cx="12" cy="12" r="8" /></>),
  code: <path d="M8 7 3 12l5 5M16 7l5 5-5 5M14 4l-4 16" />,
  alert: (<><path d="M12 3 2 20h20L12 3Z" /><path d="M12 10v4M12 17h.01" /></>),
  lock: (<><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3M12 15v2" /></>),
  user: (<><circle cx="12" cy="8" r="3.5" /><path d="M5 20a7 7 0 0 1 14 0" /></>),
  server: (<><rect x="3" y="4" width="18" height="6" rx="1.5" /><rect x="3" y="14" width="18" height="6" rx="1.5" /><path d="M7 7h.01M7 17h.01" /></>),
};

// Shared by the legal pages.
export function Logo({ size = 32 }) {
  return (
    <span className="uably-wordmark" role="img" aria-label="Uably" style={{ "--wordmark-width": `${Math.round(size * 3.2)}px` }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="uably-wordmark-light" src={WORDMARK_SRC} alt="" width="880" height="342" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="uably-wordmark-dark" src={DARK_WORDMARK_SRC} alt="" width="880" height="342" />
    </span>
  );
}

function Arrow() {
  return (
    <svg viewBox="0 0 14 14" aria-hidden="true">
      <path d="M3 11 11 3M5 3h6v6" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

function BookLink({ location, children }) {
  return (
    <a className="btn btn-primary" href={BOOKING_URL} target="_blank" rel="noopener noreferrer"
      onClick={() => track("book_call", { location })}>
      <span>{children}</span><Arrow />
    </a>
  );
}

function EmailLink({ location, email, className }) {
  return (
    <a className={className} href={`mailto:${email}`}
      onClick={() => track("generate_lead", { method: "email", location })}>
      {email}
    </a>
  );
}

function ThemeToggle({ t }) {
  const [theme, setTheme] = useState("dark");

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === "light" ? "light" : "dark");
  }, []);

  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = next === "dark" ? "#070a14" : "#f5f7fc";
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch (error) {
      console.warn("Theme changed but could not be saved.", error);
    }
    setTheme(next);
  };

  const label = theme === "dark" ? t.theme.toLight : t.theme.toDark;
  return (
    <button type="button" className="icon-btn" onClick={toggle} aria-label={label} title={label}>
      <svg className="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.5A9 9 0 0 1 9.5 3.5a9 9 0 1 0 11 11Z" /></svg>
      <svg className="sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19" /></svg>
    </button>
  );
}

function Header({ t }) {
  return (
    <header className="top">
      <div className="wrap bar">
        <a className="brand" href="#main" aria-label="Uably">
          <Logo size={32} />
        </a>
        <nav className="nav" aria-label={t.nav.aria}>
          <a href="#services">{t.nav.services}</a>
          <a href="#government">{t.nav.government}</a>
          <a href="#approach">{t.nav.approach}</a>
          <a href="#contact">{t.nav.contact}</a>
        </nav>
        <Link className="lang" href={t.lang.href} lang={t.lang.lang} hrefLang={t.lang.hrefLang} aria-label={t.lang.aria}>
          {t.lang.label}
        </Link>
        <ThemeToggle t={t} />
        <BookLink location="nav">{t.book}</BookLink>
      </div>
    </header>
  );
}

function Hero({ t }) {
  const h = t.hero;
  return (
    <section className="hero">
      <div className="wrap hero-grid">
        <div>
          <h1><span>{h.title}</span> <span className="accent">{h.titleAccent}</span></h1>
          <p className="lede">{h.lede}</p>
          <div className="actions">
            <BookLink location="hero">{h.primary}</BookLink>
            <a className="btn btn-ghost" href="#services">{h.secondary}</a>
          </div>
        </div>
        <Mark />
      </div>
    </section>
  );
}

function Proof({ t }) {
  return (
    <div className="wrap">
      <div className="stats reveal">
        {t.stats.map((s) => (
          <div className="stat" key={s.label}>
            <b>{s.value}{s.suffix ? <em>{s.suffix}</em> : null}</b><span>{s.label}</span>
          </div>
        ))}
      </div>
      <div className="logos reveal">
        <span className="label">{t.experience.label}</span>
        <div>{t.experience.names.map((n) => <b key={n}>{n}</b>)}</div>
      </div>
    </div>
  );
}

function SectionHead({ eyebrow, title, dim, intro }) {
  return (
    <div className="head reveal">
      <div><span className="label">{eyebrow}</span><h2><span>{title}</span> <span className="dim">{dim}</span></h2></div>
      <p>{intro}</p>
    </div>
  );
}

function Services({ t }) {
  const s = t.services;
  return (
    <section className="section" id="services">
      <div className="wrap">
        <SectionHead eyebrow={s.eyebrow} title={s.title} dim={s.titleDim} intro={s.intro} />
        <div className="cards">
          {s.items.map((item) => (
            <article key={item.id} id={item.id} className={`card reveal${item.isNew ? " new" : ""}`}>
              <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">{ICONS[item.icon]}</svg>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
              <div className="chips">
                {item.chips.map((c, j) => (
                  <span key={c} translate={item.noTranslateChip === j ? "no" : undefined}>{c}</span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Government({ t }) {
  const g = t.government;
  return (
    <section className="section gov" id="government">
      <div className="wrap">
        <SectionHead eyebrow={g.eyebrow} title={g.title} dim={g.titleDim} intro={g.intro} />
        <div className="gov-grid">
          <div className="gov-rows reveal">
            {g.rows.map((row) => (
              <div className="gov-row" key={row.label}>
                <span className="label">{row.label}</span>
                <p>{row.body}</p>
              </div>
            ))}
          </div>
          <div className="gov-tiles">
            {g.tiles.map((tile) => (
              <div className="gov-tile reveal" key={tile.title}>
                <h3>{tile.title}</h3>
                <p>{tile.body}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="gov-foot reveal">
          <p>{g.note}</p>
          <BookLink location="government">{g.cta}</BookLink>
        </div>
      </div>
    </section>
  );
}

function Approach({ t }) {
  const a = t.approach;
  return (
    <section className="section approach" id="approach">
      <div className="wrap">
        <SectionHead eyebrow={a.eyebrow} title={a.title} dim={a.titleDim} intro={a.intro} />
        <div className="steps">
          {a.steps.map((step, i) => (
            <div className="step reveal" key={step.title}>
              <span className="label">{i + 1}</span>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Closing({ t }) {
  const c = t.contact;
  return (
    <Story
      title={t.centre.title}
      items={t.centre.items.map((item) => (
        <a href={`#${item.id}`}>
          <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">{ICONS[item.icon]}</svg>
          <span>{item.label}</span>
        </a>
      ))}
    >
      <h2>{c.title}</h2>
      <p>{c.body}</p>
      <BookLink location="contact">{c.primary}</BookLink>
      <EmailLink className="door-email" location="contact" email={c.email} />
    </Story>
  );
}

function Footer({ t }) {
  return (
    <footer>
      <div className="wrap foot">
        <span className="brand" aria-label="Uably">
          <Logo size={27} />
        </span>
        <a href="#services">{t.nav.services}</a>
        <a href="#government">{t.nav.government}</a>
        <a href="#approach">{t.nav.approach}</a>
        <EmailLink location="footer" email={t.contact.email} />
        <Link href={t.footer.legalHref}>{t.footer.legalLabel}</Link>
        <CookieSettingsButton>{t.footer.cookies}</CookieSettingsButton>
        <span className="copy">© {new Date().getFullYear()} Uably. {t.footer.rights}.</span>
      </div>
    </footer>
  );
}

function useReveal(rootRef) {
  useEffect(() => {
    const reveals = rootRef.current.querySelectorAll(".reveal");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || !("IntersectionObserver" in window)) {
      reveals.forEach((el) => el.classList.add("in"));
      return undefined;
    }
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      }
    }, { rootMargin: "0px 0px -8% 0px" });
    reveals.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [rootRef]);
}

export default function Site({ copy }) {
  const rootRef = useRef(null);
  useReveal(rootRef);

  return (
    <div className="home" ref={rootRef}>
      <a className="skip" href="#main">{copy.skip}</a>
      <Header t={copy} />
      <main id="main">
        <Hero t={copy} />
        <Proof t={copy} />
        <Services t={copy} />
        <Government t={copy} />
        <Approach t={copy} />
        <Closing t={copy} />
      </main>
      <Footer t={copy} />
    </div>
  );
}
