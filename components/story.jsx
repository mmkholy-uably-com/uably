"use client";

import { useEffect, useRef } from "react";
import { Mark } from "@/components/mark";

// Keep in step with the closing scene's media query in app/globals.css.
const SCENE = "(prefers-reduced-motion: no-preference) and (min-height: 600px)";
const GATHERED_AT = 0.45;

function ramp(value, from, to) {
  const x = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return x * x * (3 - 2 * x);
}

// The closing scene: the services gather around the U, which then opens up
// into a doorway framing the contact details. Scrolling drives it.
export function Story({ title, items, children }) {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const story = useRef({ gather: 1, door: 1 });

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const scene = window.matchMedia(SCENE);
    let raf = 0;
    let shown = null;
    let last = 0;

    const range = () => section.offsetHeight - window.innerHeight;
    const target = () => {
      const top = section.getBoundingClientRect().top;
      return Math.min(1, Math.max(0, -top / Math.max(1, range())));
    };

    const show = (gather, door) => {
      story.current = { gather, door };
      stage.style.setProperty("--gather", gather.toFixed(4));
      stage.style.setProperty("--door", door.toFixed(4));
      stage.dataset.step = door > 0.85 ? "door" : gather > 0.5 && door < 0.1 ? "gather" : "";
    };

    const tick = (now) => {
      const goal = target();
      const elapsed = last ? Math.min(now - last, 50) : 16;
      last = now;
      shown = shown === null ? goal : shown + (goal - shown) * (1 - Math.exp(-elapsed / 110));
      const settled = Math.abs(goal - shown) < 0.0005;
      if (settled) shown = goal;
      show(ramp(shown, -0.05, 0.4), ramp(shown, 0.52, 0.9));
      raf = settled ? 0 : requestAnimationFrame(tick);
      if (settled) last = 0;
    };

    const update = () => {
      if (!scene.matches) {
        cancelAnimationFrame(raf);
        raf = 0;
        shown = null;
        show(1, 1);
      } else if (!raf) {
        raf = requestAnimationFrame(tick);
      }
    };

    // Keyboard users reach links before the scene has revealed them.
    const onFocus = (e) => {
      if (!scene.matches || !e.target.matches(":focus-visible")) return;
      const step = e.target.closest(".door-copy") ? "door" : "gather";
      if (stage.dataset.step === step) return;
      const start = section.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: start + range() * (step === "door" ? 1 : GATHERED_AT) });
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    scene.addEventListener("change", update);
    stage.addEventListener("focusin", onFocus);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      scene.removeEventListener("change", update);
      stage.removeEventListener("focusin", onFocus);
    };
  }, []);

  return (
    <section className="story" ref={sectionRef}>
      <div className="story-stage" ref={stageRef}>
        <h2 className="story-title">{title}</h2>
        <ul className="around">
          {items.map((item, i) => <li key={i} style={{ "--i": i }}>{item}</li>)}
        </ul>
        <div className="door">
          <Mark story={story} />
          <div className="door-copy">{children}</div>
        </div>
      </div>
      <span className="story-anchor" id="contact" />
    </section>
  );
}
