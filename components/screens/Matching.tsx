"use client";

import Link from "next/link";
import { useTransition } from "react";
import { AppNav } from "@/components/AppNav";
import { MatchingMapArt } from "@/components/MapArt";
import { buildProgress, type AskEvent, type Step } from "@/lib/askProgress";
import { useAskEvents } from "@/lib/realtime";

export type Understood = { activity: string; time: string; distance: string; level: string };

function StepIcon({ state }: { state: Step["state"] }) {
  if (state === "done")
    return (
      <span aria-hidden="true" style={{ flex: "0 0 32px", height: 32, borderRadius: 999, background: "#1F3D2B", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#F5F0E6" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      </span>
    );
  if (state === "active")
    return (
      <span aria-hidden="true" style={{ flex: "0 0 32px", height: 32, borderRadius: 999, background: "#E8B04B", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <span style={{ width: 10, height: 10, borderRadius: 999, background: "#1A2A1F" }} />
      </span>
    );
  return <span aria-hidden="true" style={{ flex: "0 0 32px", height: 32, borderRadius: 999, border: "2px solid #CDBF9F" }} />;
}

const chip = (accent: boolean): React.CSSProperties => ({
  height: 44,
  padding: "0 16px",
  border: 0,
  borderRadius: 999,
  background: accent ? "#6E8B3D" : "#FBF8F1",
  color: accent ? "#F5F0E6" : "#1A2A1F",
  display: "inline-flex",
  alignItems: "center",
  font: "inherit",
  fontSize: 14,
  fontWeight: 700,
  textDecoration: "none",
});

/** design/Matching.dc.html */
export function Matching({
  askId,
  initials,
  rawText,
  understood,
  initialEvents,
  live,
  cancel,
}: {
  askId: string;
  initials: string;
  rawText: string;
  understood: Understood | null;
  initialEvents: AskEvent[];
  live: boolean;
  cancel: () => Promise<void>;
}) {
  const events = useAskEvents(askId, initialEvents, live);
  const p = buildProgress(events);
  const [pending, startTransition] = useTransition();
  const editHref = `/home?prompt=${encodeURIComponent(rawText)}`;
  const closed = p.outcome === "no_match" || p.outcome === "cancelled" || p.outcome === "unsafe";

  return (
    <div style={{ width: "100%", minHeight: "100vh", background: "#F5F0E6" }}>
      <AppNav active="home" initials={initials} />
      <main style={{ maxWidth: 1040, margin: "0 auto", padding: "56px clamp(20px,4vw,40px) 72px", display: "flex", flexDirection: "column", gap: 32 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <span style={{ fontSize: 14, fontWeight: 700, color: "#5E6B5F" }}>You asked for</span>
          <h1 style={{ margin: 0, fontSize: "clamp(32px,4.4vw,48px)", lineHeight: 1.08, fontWeight: 800, letterSpacing: "-0.04em" }}>“{rawText}”</h1>
        </div>
        {understood && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }} role="group" aria-label="What we understood">
            <Link href={editHref} aria-label={`Change activity: ${understood.activity}`} style={chip(true)}>
              {understood.activity}
            </Link>
            <Link href={editHref} aria-label={`Change time: ${understood.time}`} style={chip(false)}>
              {understood.time}
            </Link>
            <Link href={editHref} aria-label={`Change distance: ${understood.distance}`} style={chip(false)}>
              {understood.distance}
            </Link>
            <Link href={editHref} aria-label={`Change level: ${understood.level}`} style={chip(false)}>
              {understood.level}
            </Link>
          </div>
        )}

        {p.outcome === "no_match" || p.outcome === "unsafe" || p.outcome === "cancelled" ? (
          <section role="status" style={{ padding: 28, borderRadius: 28, background: "#FBF8F1", display: "flex", flexDirection: "column", gap: 12 }}>
            <h2 style={{ margin: 0, fontSize: 24, fontWeight: 800, letterSpacing: "-0.02em" }}>
              {p.outcome === "no_match" ? "No one's up for it yet" : p.outcome === "cancelled" ? "You cancelled this one" : "We can't help with that one"}
            </h2>
            <p style={{ margin: 0, fontSize: 16, lineHeight: 1.5, color: "#5E6B5F" }}>
              {p.outcome === "no_match"
                ? p.message ?? "We'll keep looking until your time window ends and let you know if someone turns up."
                : p.outcome === "cancelled"
                  ? "Nothing was booked. Ask again whenever you like."
                  : p.message ?? "Try asking for something else to do."}
            </p>
            {p.suggestions.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {p.suggestions.map((s) => (
                  <Link key={s} href={`/home?prompt=${encodeURIComponent(s)}`} style={{ ...chip(false), background: "#E7DCC4" }}>
                    {s}
                  </Link>
                ))}
              </div>
            )}
          </section>
        ) : (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 40, alignItems: "stretch" }}>
            <ol
              aria-label="Progress"
              aria-live="polite"
              style={{ flex: "1 1 420px", minWidth: 0, listStyle: "none", margin: 0, padding: "8px 24px", borderRadius: 28, background: "#FBF8F1", display: "flex", flexDirection: "column" }}
            >
              {p.steps.map((s, i) => (
                <li key={i} style={{ display: "flex", gap: 16, padding: "18px 0", borderBottom: i < p.steps.length - 1 ? "1px solid #E2D9C6" : undefined }}>
                  <StepIcon state={s.state} />
                  <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                    <span style={{ fontSize: 16, fontWeight: 700, color: s.state === "todo" ? "#5E6B5F" : undefined }}>{s.title}</span>
                    <span style={{ fontSize: 14, color: "#5E6B5F" }}>{s.sub}</span>
                  </span>
                </li>
              ))}
            </ol>
            <MatchingMapArt dots={p.candidates} />
          </div>
        )}

        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
          <p style={{ margin: 0, fontSize: 15, color: "#5E6B5F" }}>
            {closed ? "Up for something else? Ask again from home." : "You can close this page. We'll send you the plan the moment it's ready."}
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {!closed && p.outcome !== "ready" && (
              <button
                type="button"
                disabled={pending}
                onClick={() => startTransition(() => cancel())}
                style={{ height: 52, padding: "0 24px", border: "1.5px solid #1A2A1F", borderRadius: 999, background: "transparent", display: "inline-flex", alignItems: "center", font: "inherit", fontSize: 15, fontWeight: 700, color: "#1A2A1F", cursor: "pointer" }}
              >
                Cancel
              </button>
            )}
            {closed ? (
              <Link href="/home" style={{ height: 52, padding: "0 28px", borderRadius: 999, background: "#E8B04B", color: "#1A2A1F", display: "inline-flex", alignItems: "center", fontSize: 15, fontWeight: 700, textDecoration: "none" }}>
                Back to home
              </Link>
            ) : p.inviteHref ? (
              <Link href={p.inviteHref} style={{ height: 52, padding: "0 28px", borderRadius: 999, background: "#E8B04B", color: "#1A2A1F", display: "inline-flex", alignItems: "center", fontSize: 15, fontWeight: 700, textDecoration: "none" }}>
                See your plan
              </Link>
            ) : (
              <span aria-disabled="true" style={{ height: 52, padding: "0 28px", borderRadius: 999, background: "#E8B04B", color: "#1A2A1F", display: "inline-flex", alignItems: "center", fontSize: 15, fontWeight: 700, opacity: 0.6 }}>
                See your plan
              </span>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
