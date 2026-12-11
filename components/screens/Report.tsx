"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { AppNav } from "@/components/AppNav";
import { ToggleChip } from "@/components/ToggleChip";
import { FormError } from "@/components/FormError";
import type { ActionResult } from "./Proposal";

export type ReportReason = "unsafe" | "harassment" | "not_as_described" | "no_show" | "other";
export type ReportInput = {
  planId: string | null;
  subjectKind: "person" | "place" | "other";
  subjectProfileId: string | null;
  reason: ReportReason;
  details: string;
  alsoBlock: boolean;
};

const REASONS: [ReportReason, string][] = [
  ["unsafe", "Made me feel unsafe"],
  ["harassment", "Harassment or threats"],
  ["not_as_described", "Not who their profile said"],
  ["no_show", "Didn't show up"],
  ["other", "Something else"],
];

type Who = { key: string; label: string; kind: ReportInput["subjectKind"]; profileId: string | null };

/** design/Report.dc.html */
export function Report({
  initials,
  planId,
  about,
  backHref,
  backLabel,
  people,
  initialPersonId,
  submit,
}: {
  initials: string;
  planId: string | null;
  about: string | null;
  backHref: string;
  backLabel: string;
  people: { id: string; name: string }[];
  initialPersonId: string | null;
  submit: (input: ReportInput) => Promise<ActionResult>;
}) {
  const who: Who[] = [
    ...people.map((p) => ({ key: p.id, label: p.name, kind: "person" as const, profileId: p.id })),
    ...(planId ? [{ key: "place", label: "The place", kind: "place" as const, profileId: null }] : []),
    { key: "other", label: "Something else", kind: "other" as const, profileId: null },
  ];
  const [sel, setSel] = useState<string | null>(initialPersonId && people.some((p) => p.id === initialPersonId) ? initialPersonId : null);
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [details, setDetails] = useState("");
  const [block, setBlock] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const chosen = who.find((w) => w.key === sel) ?? null;

  function send() {
    if (!chosen) return setError("Choose who or what this is about.");
    if (!reason) return setError("Choose what happened.");
    setError(null);
    startTransition(async () => {
      const res = await submit({
        planId,
        subjectKind: chosen.kind,
        subjectProfileId: chosen.profileId,
        reason,
        details: details.trim(),
        alsoBlock: block && chosen.kind === "person",
      });
      if (res.ok) setSent(true);
      else setError(res.error);
    });
  }

  const radio: React.CSSProperties = { display: "flex", alignItems: "center", gap: 12, minHeight: 48, padding: "0 16px", borderRadius: 16, background: "#FBF8F1", fontSize: 15 };

  return (
    <div style={{ width: "100%", minHeight: "100vh", background: "#F5F0E6" }}>
      <AppNav active="plans" initials={initials} />
      <main style={{ maxWidth: 720, margin: "0 auto", padding: "40px clamp(20px,4vw,40px) 72px", display: "flex", flexDirection: "column", gap: 28 }}>
        <Link href={backHref} style={{ alignSelf: "flex-start", padding: "10px 0", fontSize: 14, fontWeight: 700, textDecoration: "none" }}>
          ← {backLabel}
        </Link>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <h1 style={{ margin: 0, fontSize: "clamp(32px,4.4vw,44px)", lineHeight: 1.08, fontWeight: 800, letterSpacing: "-0.04em" }}>Report a problem</h1>
          {about && <p style={{ margin: 0, fontSize: 16, color: "#5E6B5F" }}>About: {about}</p>}
        </div>
        <div role="note" style={{ padding: "18px 20px", borderRadius: 20, background: "#E8B04B", fontSize: 16, fontWeight: 600, lineHeight: 1.5 }}>
          If you&apos;re in danger right now, call your local emergency number first.
        </div>

        {!sent ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
            <section aria-labelledby="who-h" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <h2 id="who-h" style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>
                Who or what is this about?
              </h2>
              <div role="group" aria-labelledby="who-h" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {who.map((w) => (
                  <ToggleChip key={w.key} label={w.label} on={sel === w.key} onClick={() => setSel(w.key)} />
                ))}
              </div>
            </section>

            <fieldset style={{ margin: 0, padding: 0, border: 0, display: "flex", flexDirection: "column", gap: 4 }}>
              <legend style={{ padding: 0, marginBottom: 10, fontSize: 17, fontWeight: 700 }}>What happened?</legend>
              {REASONS.map(([v, label]) => (
                <label key={v} style={radio}>
                  <input type="radio" name="what" checked={reason === v} onChange={() => setReason(v)} />
                  {label}
                </label>
              ))}
            </fieldset>

            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label htmlFor="details" style={{ fontSize: 17, fontWeight: 700 }}>
                Tell us more
              </label>
              <textarea
                id="details"
                rows={4}
                maxLength={2000}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="What happened, and when?"
                style={{ padding: "14px 18px", border: 0, borderRadius: 20, background: "#FBF8F1", font: "inherit", fontSize: 16, lineHeight: 1.5, color: "#1A2A1F", resize: "vertical" }}
              />
            </div>

            {chosen?.kind === "person" && (
              <label style={{ display: "flex", alignItems: "center", gap: 12, minHeight: 48, fontSize: 15 }}>
                <input type="checkbox" checked={block} onChange={(e) => setBlock(e.target.checked)} />
                Block this person. You won&apos;t be matched with them again.
              </label>
            )}

            {error && <FormError message={error} />}

            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 16, paddingTop: 24, borderTop: "1px solid #E2D9C6" }}>
              <span style={{ fontSize: 14, color: "#5E6B5F" }}>Reports are private. The person isn&apos;t told who reported them.</span>
              <button
                type="button"
                onClick={send}
                disabled={pending}
                style={{ height: 52, padding: "0 32px", border: 0, borderRadius: 999, background: "#1F3D2B", color: "#F5F0E6", font: "inherit", fontSize: 16, fontWeight: 700, cursor: "pointer" }}
              >
                Send report
              </button>
            </div>
          </div>
        ) : (
          <section role="status" style={{ padding: 28, borderRadius: 28, background: "#1F3D2B", color: "#F5F0E6", display: "flex", flexDirection: "column", gap: 12 }}>
            <h2 style={{ margin: 0, fontSize: 24, fontWeight: 800, letterSpacing: "-0.02em" }}>Thanks for telling us.</h2>
            <p style={{ margin: 0, fontSize: 16, lineHeight: 1.5, color: "#C8D5C0" }}>We&apos;ll review your report and follow up by email.</p>
            <Link
              href="/home"
              style={{ alignSelf: "flex-start", marginTop: 8, height: 48, padding: "0 24px", borderRadius: 999, background: "#E8B04B", color: "#1A2A1F", display: "inline-flex", alignItems: "center", fontSize: 15, fontWeight: 700, textDecoration: "none" }}
            >
              Back to home
            </Link>
          </section>
        )}
      </main>
    </div>
  );
}
