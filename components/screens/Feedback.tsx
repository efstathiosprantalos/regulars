"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState, useTransition } from "react";
import { AppNav } from "@/components/AppNav";
import { Switch } from "@/components/Switch";
import { ToggleChip } from "@/components/ToggleChip";
import { FormError } from "@/components/FormError";
import type { ActionResult } from "./Proposal";

export type FeedbackInput = {
  planRating: "loved" | "fine" | "not_for_me";
  spotRating: "great" | "okay" | "change";
  shoutouts: string[];
  moreLikeThis: boolean;
  notes: string;
};

const TONES: [string, string][] = [
  ["#1F3D2B", "#F5F0E6"],
  ["#D9C9A8", "#1A2A1F"],
  ["#C2643C", "#F5F0E6"],
];

function PickRow<T extends string>({ id, options, value, onPick }: { id: string; options: [T, string][]; value: T | null; onPick: (v: T) => void }) {
  return (
    <div role="group" aria-labelledby={id} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,150px),1fr))", gap: 8 }}>
      {options.map(([v, label], i) => {
        const on = value === v;
        return (
          <button
            key={v}
            type="button"
            aria-pressed={on}
            onClick={() => onPick(v)}
            style={{ height: 64, border: 0, borderRadius: 20, background: on ? TONES[i][0] : "#FBF8F1", color: on ? TONES[i][1] : "#1A2A1F", font: "inherit", fontSize: 16, fontWeight: 700, cursor: "pointer" }}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

/** design/Feedback.dc.html */
export function Feedback({
  planId,
  initials,
  context,
  activityName,
  others,
  alreadySent,
  submit,
}: {
  planId: string;
  initials: string;
  context: string;
  activityName: string;
  others: { id: string; name: string }[];
  alreadySent: boolean;
  submit: (input: FeedbackInput) => Promise<ActionResult>;
}) {
  const [rate, setRate] = useState<FeedbackInput["planRating"] | null>(null);
  const [spot, setSpot] = useState<FeedbackInput["spotRating"] | null>(null);
  const [shout, setShout] = useState<Set<string>>(new Set());
  const [more, setMore] = useState(true);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function done() {
    if (!rate || !spot) {
      setError("Pick how the plan and the spot were. That's all we need.");
      return;
    }
    setError(null);
    startTransition(async () => {
      const res = await submit({ planRating: rate, spotRating: spot, shoutouts: [...shout], moreLikeThis: more, notes: notes.trim() });
      if (res.ok) router.push(res.href ?? "/home");
      else setError(res.error);
    });
  }

  const h2: React.CSSProperties = { margin: 0, fontSize: 17, fontWeight: 700 };
  const lower = activityName.toLowerCase();

  return (
    <div style={{ width: "100%", minHeight: "100vh", background: "#F5F0E6" }}>
      <AppNav active="plans" initials={initials} />
      <main style={{ maxWidth: 720, margin: "0 auto", padding: "48px clamp(20px,4vw,40px) 72px", display: "flex", flexDirection: "column", gap: 36 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <span style={{ fontSize: 14, fontWeight: 700, color: "#5E6B5F" }}>{context}</span>
          <h1 style={{ margin: 0, fontSize: "clamp(32px,4.4vw,48px)", lineHeight: 1.08, fontWeight: 800, letterSpacing: "-0.04em" }}>How was {lower}?</h1>
          <p style={{ margin: 0, fontSize: 16, color: "#5E6B5F" }}>Takes 20 seconds. Only we see your answers.</p>
        </div>

        {alreadySent ? (
          <section role="status" style={{ padding: 28, borderRadius: 28, background: "#1F3D2B", color: "#F5F0E6", display: "flex", flexDirection: "column", gap: 12 }}>
            <h2 style={{ margin: 0, fontSize: 24, fontWeight: 800, letterSpacing: "-0.02em" }}>Thanks, we got it.</h2>
            <p style={{ margin: 0, fontSize: 16, lineHeight: 1.5, color: "#C8D5C0" }}>We&apos;ll use it to make your next plan even better.</p>
            <Link href="/home" style={{ alignSelf: "flex-start", marginTop: 8, height: 48, padding: "0 24px", borderRadius: 999, background: "#E8B04B", color: "#1A2A1F", display: "inline-flex", alignItems: "center", fontSize: 15, fontWeight: 700, textDecoration: "none" }}>
              Back to home
            </Link>
          </section>
        ) : (
          <>
            <section aria-labelledby="q1" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <h2 id="q1" style={h2}>
                The plan
              </h2>
              <PickRow id="q1" value={rate} onPick={setRate} options={[["loved", "Loved it"], ["fine", "It was fine"], ["not_for_me", "Not for me"]]} />
            </section>

            <section aria-labelledby="q2" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <h2 id="q2" style={h2}>
                The spot
              </h2>
              <PickRow id="q2" value={spot} onPick={setSpot} options={[["great", "Great spot"], ["okay", "It was okay"], ["change", "Pick somewhere else"]]} />
            </section>

            {others.length > 0 && (
              <section aria-labelledby="q3" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  <h2 id="q3" style={h2}>
                    Who made it fun? <span style={{ fontWeight: 600, color: "#5E6B5F" }}>Optional</span>
                  </h2>
                  <span style={{ fontSize: 14, color: "#5E6B5F" }}>They&apos;ll get a quiet thank-you. No names attached.</span>
                </div>
                <div role="group" aria-labelledby="q3" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {others.map((p) => (
                    <ToggleChip
                      key={p.id}
                      label={p.name}
                      on={shout.has(p.id)}
                      onClick={() =>
                        setShout((prev) => {
                          const n = new Set(prev);
                          if (n.has(p.id)) n.delete(p.id);
                          else n.add(p.id);
                          return n;
                        })
                      }
                    />
                  ))}
                </div>
              </section>
            )}

            <section style={{ padding: 20, borderRadius: 20, background: "#FBF8F1", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <span id="more-label" style={{ fontSize: 16, fontWeight: 700 }}>
                  More plans like this
                </span>
                <span style={{ fontSize: 14, color: "#5E6B5F" }}>We&apos;ll suggest {lower} more often.</span>
              </div>
              <Switch on={more} onToggle={() => setMore(!more)} labelledBy="more-label" />
            </section>

            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label htmlFor="notes" style={{ fontSize: 17, fontWeight: 700 }}>
                Anything else?
              </label>
              <textarea
                id="notes"
                rows={3}
                maxLength={1000}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="The field was busier than expected…"
                style={{ padding: "14px 18px", border: 0, borderRadius: 20, background: "#FBF8F1", font: "inherit", fontSize: 16, lineHeight: 1.5, color: "#1A2A1F", resize: "vertical" }}
              />
            </div>

            {error && <FormError message={error} />}

            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 16, paddingTop: 24, borderTop: "1px solid #E2D9C6" }}>
              <Link href={`/report?plan=${planId}`} style={{ padding: "12px 0", fontSize: 15, fontWeight: 700 }}>
                Something wrong? Report a problem
              </Link>
              <button
                type="button"
                onClick={done}
                disabled={pending}
                style={{ height: 52, padding: "0 36px", border: 0, borderRadius: 999, background: "#E8B04B", color: "#1A2A1F", display: "inline-flex", alignItems: "center", font: "inherit", fontSize: 16, fontWeight: 700, cursor: "pointer" }}
              >
                Done
              </button>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
