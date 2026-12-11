"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { AppNav } from "@/components/AppNav";
import { PromptBox, SuggestionChip } from "@/components/PromptBox";
import { ListRow, StatusPill } from "@/components/ListRow";
import { FormError } from "@/components/FormError";

export type RowTile = { tile: string; ink: string; icon: string };
export type NextPlan = { href: string; title: string; meta: string; status: string; tile: RowTile } | null;
export type OpenSpot = { id: string; title: string; meta: string; spots: string; tile: RowTile; href: string };

export type AskResult =
  | { kind: "clarify"; question: string; options: string[] }
  | { kind: "error"; message: string }
  | { kind: "ok"; href: string };

const DEFAULT_CHIPS = ["Pickup soccer tonight", "Coffee in 20 min", "Climbing Saturday", "Board games this weekend"];

/** design/Home.dc.html */
export function Home({
  firstName,
  initials,
  initialPrompt = "",
  chips = DEFAULT_CHIPS,
  nextPlan,
  openSpots,
  areaNote,
  submitAsk,
}: {
  firstName: string;
  initials: string;
  initialPrompt?: string;
  chips?: string[];
  nextPlan: NextPlan;
  openSpots: OpenSpot[];
  areaNote: string;
  submitAsk: (input: { text: string; answer?: string }) => Promise<AskResult>;
}) {
  const [prompt, setPrompt] = useState(initialPrompt);
  const [clarify, setClarify] = useState<{ question: string; options: string[]; text: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function send(text: string, answer?: string) {
    setError(null);
    startTransition(async () => {
      const res = await submitAsk({ text, answer });
      if (res.kind === "ok") router.push(res.href);
      else if (res.kind === "clarify") setClarify({ question: res.question, options: res.options, text });
      else setError(res.message);
    });
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const text = prompt.trim();
    if (!text) {
      setError("Tell us what you feel like doing first.");
      return;
    }
    setClarify(null);
    send(text);
  }

  const h2: React.CSSProperties = { margin: 0, fontSize: 20, fontWeight: 700, letterSpacing: "-0.02em" };

  return (
    <div style={{ width: "100%", minHeight: "100vh", background: "#F5F0E6" }}>
      <AppNav active="home" initials={initials} />

      <section style={{ background: "#1F3D2B", color: "#F5F0E6", padding: "clamp(40px,6vw,72px) 0 clamp(48px,6vw,72px)" }}>
        <form
          onSubmit={onSubmit}
          style={{ maxWidth: 800, margin: "0 auto", padding: "0 clamp(20px,4vw,40px)", display: "flex", flexDirection: "column", gap: 20 }}
        >
          <h1 style={{ margin: 0, fontSize: "clamp(34px,5vw,52px)", lineHeight: 1.05, fontWeight: 800, letterSpacing: "-0.04em" }}>
            Hey {firstName}. What are you up for?
          </h1>
          <PromptBox
            label="Say it how you'd text a friend"
            placeholder="Pickup soccer tonight, coffee in 20 minutes…"
            value={prompt}
            onChange={(v) => {
              setPrompt(v);
              if (clarify) setClarify(null);
            }}
            inputFontSize={17}
            paddingLeft={24}
            marginTop={8}
            submitting={pending}
          />
          {pending && (
            <p role="status" style={{ margin: 0, fontSize: 15, color: "#C8D5C0" }}>
              Got it. One moment…
            </p>
          )}
          {clarify && !pending && (
            <div role="group" aria-labelledby="clarify-q" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <p id="clarify-q" style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>
                {clarify.question}
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {clarify.options.map((o) => (
                  <button
                    key={o}
                    type="button"
                    onClick={() => send(clarify.text, o)}
                    style={{ height: 44, padding: "0 18px", border: 0, borderRadius: 999, background: "#E8B04B", font: "inherit", fontSize: 14, fontWeight: 700, color: "#1A2A1F", cursor: "pointer" }}
                  >
                    {o}
                  </button>
                ))}
              </div>
            </div>
          )}
          {error && <FormError message={error} />}
          {!clarify && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {chips.map((c) => (
                <SuggestionChip key={c} label={c} onPick={() => setPrompt(c)} />
              ))}
            </div>
          )}
        </form>
      </section>

      <main style={{ maxWidth: 800, margin: "0 auto", padding: "48px clamp(20px,4vw,40px) 72px", display: "flex", flexDirection: "column", gap: 40 }}>
        {nextPlan && (
          <section aria-labelledby="next-h" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <h2 id="next-h" style={h2}>
              Your next plan
            </h2>
            <ListRow
              href={nextPlan.href}
              tile={nextPlan.tile}
              tileSize={64}
              titleSize={17}
              title={nextPlan.title}
              meta={nextPlan.meta}
              trailing={<StatusPill label={nextPlan.status} bg="#1F3D2B" fg="#F5F0E6" />}
            />
          </section>
        )}

        <section aria-labelledby="open-h" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
            <h2 id="open-h" style={h2}>
              Open spots near you
            </h2>
            <span style={{ fontSize: 14, color: "#5E6B5F" }}>{areaNote}</span>
          </div>
          {openSpots.length > 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {openSpots.map((o) => (
                <ListRow
                  key={o.id}
                  href={o.href}
                  tile={o.tile}
                  title={o.title}
                  meta={o.meta}
                  trailing={<span style={{ flex: "0 0 auto", fontSize: 14, fontWeight: 700 }}>{o.spots}</span>}
                />
              ))}
            </div>
          ) : (
            <p style={{ margin: 0, padding: 20, borderRadius: 24, background: "#FBF8F1", fontSize: 15, lineHeight: 1.5, color: "#5E6B5F" }}>
              Nothing open near you right now. Say what you&apos;re up for and we&apos;ll find people.
            </p>
          )}
        </section>
      </main>
    </div>
  );
}
