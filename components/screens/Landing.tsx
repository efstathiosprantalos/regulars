"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ICONS } from "@/lib/activities";
import { PromptBox, SuggestionChip } from "@/components/PromptBox";
import { LANDING_COPY, type Lang } from "@/lib/landingCopy";

const GROUND = "#1F3D2B";
const wrap: React.CSSProperties = { maxWidth: 1120, margin: "0 auto", padding: "0 clamp(20px,4vw,40px)" };

/** Tile look for the four sample cards, in copy order. */
const CARD_LOOK = [
  { live: true, tile: "#6E8B3D", ink: "#F5F0E6", icon: ICONS.soccer },
  { live: false, tile: "#C2643C", ink: "#F5F0E6", icon: ICONS.games },
  { live: false, tile: "#8DB8CC", ink: "#1A2A1F", icon: ICONS.run },
  { live: false, tile: "#D9C9A8", ink: "#1A2A1F", icon: ICONS.climb },
];


const stackAvatar = (bg: string, fg: string, first: boolean): React.CSSProperties => ({
  width: 36,
  height: 36,
  marginLeft: first ? undefined : -10,
  borderRadius: 999,
  background: bg,
  color: fg,
  border: "2px solid #FBF8F1",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: 12,
  fontWeight: 700,
});

/** design/Main.dc.html, in English or Spanish. */
export function Landing({ lang = "en" }: { lang?: Lang }) {
  const t = LANDING_COPY[lang];
  const CARDS = t.cards.map((c, i) => ({ ...c, ...CARD_LOOK[i] }));
  const HOW = t.how;
  const router = useRouter();
  const [prompt, setPrompt] = useState("");

  function start(e: React.FormEvent) {
    e.preventDefault();
    const q = prompt.trim();
    router.push(q ? `/signup?ask=${encodeURIComponent(q)}` : "/signup");
  }

  return (
    <div id="top" lang={lang} className="links-light" style={{ width: "100%", background: "#F5F0E6" }}>
      <div style={{ background: GROUND, color: "#F5F0E6" }}>
        <header>
          <div style={{ ...wrap, height: 80, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
            <a href="#top" aria-label="Up For home" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none" }}>
              <span aria-hidden="true" style={{ width: 18, height: 18, borderRadius: 999, background: "#E8B04B" }} />
              <span style={{ fontSize: 21, fontWeight: 800, letterSpacing: "-0.03em", color: "#F5F0E6", whiteSpace: "nowrap" }}>up for</span>
            </a>
            <div className="header-actions" style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
              <Link
                href={t.switchHref}
                hrefLang={lang === "en" ? "es" : "en"}
                lang={lang === "en" ? "es" : "en"}
                aria-label={t.switchAria}
                className="header-link"
                style={{ fontSize: 15, fontWeight: 600, padding: "12px 14px", textDecoration: "none", whiteSpace: "nowrap" }}
              >
                <span className="lang-full">{t.switchLabel}</span>
                <span className="lang-short" aria-hidden="true">
                  {lang === "en" ? "ES" : "EN"}
                </span>
              </Link>
              <Link href="/login" className="header-link" style={{ fontSize: 15, fontWeight: 600, padding: "12px 14px", textDecoration: "none", whiteSpace: "nowrap" }}>
                {t.login}
              </Link>
              <Link
                href="/signup"
                className="header-cta"
                style={{ display: "inline-flex", alignItems: "center", height: 44, padding: "0 20px", borderRadius: 999, background: "#E8B04B", color: "#1A2A1F", fontSize: 15, fontWeight: 700, textDecoration: "none", whiteSpace: "nowrap" }}
              >
                {t.getStarted}
              </Link>
            </div>
          </div>
        </header>

        <section style={{ padding: "clamp(56px,9vw,112px) 0 clamp(72px,9vw,120px)" }}>
          <form
            onSubmit={start}
            style={{ ...wrap, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 20 }}
          >
            <h1 style={{ margin: 0, maxWidth: 900, fontSize: "clamp(44px,7vw,80px)", lineHeight: 1.02, fontWeight: 800, letterSpacing: "-0.045em", color: "#F5F0E6" }}>
              {t.h1}
            </h1>
            <p style={{ margin: 0, maxWidth: 560, fontSize: "clamp(17px,1.6vw,19px)", lineHeight: 1.55, color: "#C8D5C0" }}>
              {t.sub}
            </p>
            <PromptBox
              label={t.promptLabel}
              placeholder={t.promptPlaceholder}
              submitLabel={t.findPeople}
              voiceLabel={t.sayIt}
              value={prompt}
              onChange={setPrompt}
              inputFontSize={16}
              paddingLeft={28}
              maxWidth={760}
              marginTop={28}
            />
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 8, maxWidth: 760 }}>
              {t.chips.map((c) => (
                <SuggestionChip key={c} label={c} onPick={() => setPrompt(c)} />
              ))}
            </div>
            <p style={{ margin: "8px 0 0", fontSize: 14, color: "#C8D5C0" }}>{t.trust}</p>
          </form>
        </section>
      </div>

      <section aria-labelledby="near-h" style={{ padding: "clamp(64px,8vw,104px) 0", background: "#F5F0E6", color: "#1A2A1F" }}>
        <div style={wrap}>
          <h2 id="near-h" style={{ margin: "0 0 28px", fontSize: 22, fontWeight: 700, letterSpacing: "-0.02em" }}>
            {t.nearTitle}
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,230px),1fr))", gap: "32px 24px" }}>
            {CARDS.map((c) => (
              <article key={c.title} style={{ display: "flex", flexDirection: "column", gap: 12, minWidth: 0 }}>
                <div style={{ aspectRatio: "1 / 1", borderRadius: 20, background: c.tile, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke={c.ink} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d={c.icon} />
                  </svg>
                </div>
                <div style={{ fontSize: 15, lineHeight: 1.45 }}>
                  <div style={{ fontWeight: 700 }}>{c.title}</div>
                  <div style={{ color: "#5E6B5F" }}>{c.city}</div>
                  {c.live ? (
                    <div style={{ display: "flex", alignItems: "center", gap: 6, fontWeight: 600 }}>
                      <span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: 999, background: "#C2643C" }} />
                      {c.when}
                    </div>
                  ) : (
                    <div style={{ fontWeight: 600 }}>{c.when}</div>
                  )}
                  <div style={{ color: "#5E6B5F" }}>{c.going}</div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="how-h" style={{ padding: "clamp(72px,9vw,120px) 0", background: "#E7DCC4", color: "#1A2A1F" }}>
        <div style={{ ...wrap, display: "flex", flexWrap: "wrap", gap: 56, alignItems: "center" }}>
          <div style={{ flex: "1 1 460px", minWidth: 0, display: "flex", flexDirection: "column", gap: 28 }}>
            <h2 id="how-h" style={{ margin: 0, fontSize: "clamp(28px,3.4vw,40px)", lineHeight: 1.1, fontWeight: 800, letterSpacing: "-0.035em" }}>
              {t.howTitle}
            </h2>
            <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column" }}>
              {HOW.map(([k, v], i) => (
                <li
                  key={k}
                  style={{
                    display: "flex",
                    gap: 20,
                    padding: "18px 0",
                    borderTop: "1px solid #CDBF9F",
                    borderBottom: i === HOW.length - 1 ? "1px solid #CDBF9F" : undefined,
                    fontSize: 16,
                    lineHeight: 1.5,
                  }}
                >
                  <span style={{ flex: "0 0 72px", fontWeight: 700 }}>{k}</span>
                  <span style={{ color: "#56624F" }}>{v}</span>
                </li>
              ))}
            </ol>
          </div>
          <div style={{ flex: "1 1 360px", minWidth: 0, display: "flex", justifyContent: "center" }}>
            <div style={{ width: "100%", maxWidth: 400, padding: 24, borderRadius: 28, background: "#FBF8F1", display: "flex", flexDirection: "column", gap: 18 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                <span style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, fontWeight: 700 }}>
                  <span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: 999, background: "#C2643C" }} />
                  {t.sampleIn}
                </span>
                <span style={{ fontSize: 14, color: "#5E6B5F" }}>{t.sampleWhenRel}</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <span style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-0.025em" }}>{t.sampleTitle}</span>
                <span style={{ fontSize: 15, color: "#5E6B5F" }}>{t.sampleMeta}</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div aria-hidden="true" style={{ display: "flex" }}>
                  <span style={stackAvatar("#6E8B3D", "#F5F0E6", true)}>AM</span>
                  <span style={stackAvatar("#C2643C", "#F5F0E6", false)}>JR</span>
                  <span style={stackAvatar("#8DB8CC", "#1A2A1F", false)}>LS</span>
                  <span style={stackAvatar("#E8B04B", "#1A2A1F", false)}>+4</span>
                </div>
                <span style={{ fontSize: 15, fontWeight: 600 }}>{t.sampleGoing}</span>
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <button type="button" tabIndex={-1} aria-hidden="true" style={{ flex: "1 1 0", height: 48, border: 0, borderRadius: 999, background: GROUND, color: "#F5F0E6", font: "inherit", fontSize: 15, fontWeight: 700, cursor: "default" }}>
                  {t.sampleDirections}
                </button>
                <button type="button" tabIndex={-1} aria-hidden="true" style={{ flex: "1 1 0", height: 48, border: "1.5px solid #1A2A1F", borderRadius: 999, background: "transparent", color: "#1A2A1F", font: "inherit", fontSize: 15, fontWeight: 700, cursor: "default" }}>
                  {t.sampleCant}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="join" aria-labelledby="join-h" style={{ padding: "clamp(72px,9vw,120px) 0", background: "#43602F", color: "#F5F0E6" }}>
        <div style={{ ...wrap, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 16 }}>
          <h2 id="join-h" style={{ margin: 0, fontSize: "clamp(30px,4vw,44px)", fontWeight: 800, letterSpacing: "-0.035em" }}>
            {t.joinTitle}
          </h2>
          <p style={{ margin: 0, fontSize: 17, color: "#DCE5D3" }}>{t.joinSub}</p>
          <Link
            href="/signup"
            style={{ marginTop: 12, display: "inline-flex", alignItems: "center", height: 56, padding: "0 32px", borderRadius: 999, background: "#E8B04B", color: "#1A2A1F", fontSize: 17, fontWeight: 700, textDecoration: "none" }}
          >
            {t.getStarted}
          </Link>
        </div>
      </section>

      <footer style={{ background: GROUND }}>
        <div style={{ ...wrap, padding: "28px clamp(20px,4vw,40px)", fontSize: 14, color: "#C8D5C0" }}>© 2026 Up For</div>
      </footer>
    </div>
  );
}
