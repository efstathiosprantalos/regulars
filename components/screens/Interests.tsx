"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { ACTIVITIES, CATEGORIES } from "@/lib/activities";
import { ToggleChip } from "@/components/ToggleChip";
import { OnboardingHeading, OnboardingShell, backLink, onboardingMain, primaryCta } from "@/components/OnboardingShell";
import { FormError } from "@/components/FormError";

export type SaveResult = { ok: true } | { ok: false; error: string };

/** design/Interests.dc.html */
export function Interests({
  initialSelected,
  initialCustom,
  save,
  backHref,
}: {
  initialSelected: string[];
  initialCustom: string;
  save: (input: { tags: string[]; custom: string }) => Promise<SaveResult>;
  backHref: string;
}) {
  const [sel, setSel] = useState<Set<string>>(new Set(initialSelected));
  const [custom, setCustom] = useState(initialCustom);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const toggle = (slug: string) =>
    setSel((prev) => {
      const n = new Set(prev);
      if (n.has(slug)) n.delete(slug);
      else n.add(slug);
      return n;
    });

  function submit() {
    if (sel.size === 0 && !custom.trim()) {
      setError("Pick at least one thing you're up for.");
      return;
    }
    setError(null);
    startTransition(async () => {
      const res = await save({ tags: [...sel], custom: custom.trim() });
      if (!res.ok) setError(res.error);
    });
  }

  return (
    <OnboardingShell
      step={1}
      footer={
        <>
          <Link href={backHref} style={backLink}>
            Back
          </Link>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <span style={{ fontSize: 14, color: "#5E6B5F" }}>{sel.size} picked</span>
            <button type="button" onClick={submit} disabled={pending} style={primaryCta}>
              Continue
            </button>
          </div>
        </>
      }
    >
      <main style={onboardingMain}>
        <OnboardingHeading title="What are you up for?" sub="Pick a few. We use these to suggest plans. You can change them anytime." />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,380px),1fr))", gap: "36px 40px" }}>
          {CATEGORIES.map((cat) => (
            <section key={cat} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <h2 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>{cat}</h2>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {ACTIVITIES.filter((x) => x.category === cat).map((x) => (
                  <ToggleChip key={x.slug} label={x.label} on={sel.has(x.slug)} onClick={() => toggle(x.slug)} />
                ))}
              </div>
            </section>
          ))}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6, maxWidth: 520 }}>
          <label htmlFor="other" style={{ fontSize: 15, fontWeight: 700 }}>
            Something else?
          </label>
          <input
            id="other"
            type="text"
            maxLength={60}
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            placeholder="Salsa dancing, chess in the park…"
            style={{ height: 52, padding: "0 18px", border: 0, borderRadius: 999, background: "#FBF8F1", font: "inherit", fontSize: 16, color: "#1A2A1F" }}
          />
        </div>
        {error && <FormError message={error} />}
      </main>
    </OnboardingShell>
  );
}
