import { CookieSettingsButton } from "@/components/analytics";

export const metadata = { title: "404: This page could not be found." };

// One static page serves every missing URL, English or French, so the settings
// link is labelled in both languages.
export default function NotFound() {
  return (
    <div style={{ minHeight: "100dvh", display: "flex", flexDirection: "column" }}>
      <main style={{ flex: 1, display: "flex", flexWrap: "wrap", alignItems: "center", alignContent: "center", justifyContent: "center", gap: 20, padding: 24 }}>
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 500 }}>404</h1>
        <p style={{ margin: 0, color: "var(--ink-dim)" }}>This page could not be found.</p>
      </main>
      <footer style={{ borderTop: "1px solid var(--line)", padding: "24px 0" }}>
        <div className="wrap" style={{ fontSize: 13, color: "var(--ink-mute)" }}>
          <CookieSettingsButton>Cookie settings / <span lang="fr">Paramètres des témoins</span></CookieSettingsButton>
        </div>
      </footer>
    </div>
  );
}
