"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState, useTransition } from "react";
import { AppNav } from "@/components/AppNav";
import { VenueMap, type VenueMapProps } from "@/components/VenueMap";
import { PeopleList, type Person } from "@/components/PeopleList";
import { DetailRows } from "@/components/DetailRows";
import { FormError } from "@/components/FormError";

export type ActionResult = { ok: true; href?: string } | { ok: false; error: string };

export type ProposalProps = {
  initials: string;
  heading: string;
  when: string;
  placeName: string;
  placeSub: string;
  whyHere: string;
  bring: { label: string; value: string } | null;
  map: VenueMapProps;
  people: Person[];
  status: "pending" | "accepted" | "declined" | "expired" | "closed";
  holdNote: string;
  alternates: { label: string; startsAt: string }[];
  accept: () => Promise<ActionResult>;
  decline: () => Promise<ActionResult>;
  chooseAlternate: (startsAt: string) => Promise<ActionResult>;
  attribution?: boolean;
};

/** design/Proposal.dc.html */
export function Proposal(props: ProposalProps) {
  const { initials, heading, when, placeName, placeSub, whyHere, bring, map, people, status, holdNote, alternates } = props;
  const [showAlt, setShowAlt] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  const run = (fn: () => Promise<ActionResult>) =>
    startTransition(async () => {
      setError(null);
      const res = await fn();
      if (res.ok) {
        if (res.href) router.push(res.href);
      } else setError(res.error);
    });

  const rows = [
    { label: "When", value: when, strong: true },
    {
      label: "Where",
      value: (
        <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <span style={{ fontSize: 16, fontWeight: 600 }}>{placeName}</span>
          <span style={{ fontSize: 14, color: "#5E6B5F" }}>{placeSub}</span>
        </span>
      ),
    },
    { label: "Why here", value: whyHere },
    ...(bring ? [{ label: bring.label, value: bring.value }] : []),
  ];

  const open = status === "pending";

  return (
    <div style={{ width: "100%", minHeight: "100vh", background: "#F5F0E6" }}>
      <AppNav active="home" initials={initials} />
      <main style={{ maxWidth: 1040, margin: "0 auto", padding: "48px clamp(20px,4vw,40px) 56px", display: "flex", flexDirection: "column", gap: 32 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <span style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, fontWeight: 700, color: "#5E6B5F" }}>
            <span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: 999, background: "#C2643C" }} />
            {open ? "Your plan is ready" : status === "accepted" ? "You're in" : status === "declined" ? "You passed on this one" : "This invite has closed"}
          </span>
          <h1 style={{ margin: 0, fontSize: "clamp(32px,4.4vw,48px)", lineHeight: 1.08, fontWeight: 800, letterSpacing: "-0.04em" }}>{heading}</h1>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 32, alignItems: "flex-start" }}>
          <section aria-label="Plan details" style={{ flex: "1 1 440px", minWidth: 0, padding: 24, borderRadius: 28, background: "#FBF8F1", display: "flex", flexDirection: "column", gap: 4 }}>
            <DetailRows rows={rows} labelWidth={110} />
            <VenueMap {...map} variant="proposal" />
          </section>
          <section aria-labelledby="who-h" style={{ flex: "1 1 360px", minWidth: 0, display: "flex", flexDirection: "column", gap: 12 }}>
            <h2 id="who-h" style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>
              Who&apos;s up for it <span style={{ fontWeight: 600, color: "#5E6B5F" }}>· {people.length} {people.length === 1 ? "other" : "others"}</span>
            </h2>
            <PeopleList people={people} size={44} />
          </section>
        </div>
        {showAlt && open && (
          <section aria-labelledby="alt-h" style={{ padding: "20px 24px", borderRadius: 24, background: "#E7DCC4", display: "flex", flexDirection: "column", gap: 12 }}>
            <h2 id="alt-h" style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>
              Other times that work
            </h2>
            {alternates.length > 0 ? (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {alternates.map((a) => (
                  <button
                    key={a.startsAt}
                    type="button"
                    disabled={pending}
                    onClick={() => run(() => props.chooseAlternate(a.startsAt))}
                    style={{ height: 44, padding: "0 18px", border: 0, borderRadius: 999, background: "#FBF8F1", display: "inline-flex", alignItems: "center", font: "inherit", fontSize: 14, fontWeight: 700, color: "#1A2A1F", cursor: "pointer" }}
                  >
                    {a.label}
                  </button>
                ))}
              </div>
            ) : (
              <p style={{ margin: 0, fontSize: 15, color: "#56624F" }}>No other times work for enough people yet. Try asking again with a different time.</p>
            )}
          </section>
        )}
        {error && <FormError message={error} />}
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 16, paddingTop: 24, borderTop: "1px solid #E2D9C6" }}>
          <p style={{ margin: 0, fontSize: 15, color: "#5E6B5F" }}>{holdNote}</p>
          {open ? (
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
              <button
                type="button"
                disabled={pending}
                onClick={() => run(props.decline)}
                style={{ padding: "14px 12px", border: 0, background: "none", font: "inherit", fontSize: 15, fontWeight: 700, color: "#1A2A1F", textDecoration: "underline", cursor: "pointer" }}
              >
                Pass
              </button>
              <button
                type="button"
                onClick={() => setShowAlt(!showAlt)}
                aria-expanded={showAlt}
                style={{ height: 52, padding: "0 24px", border: "1.5px solid #1A2A1F", borderRadius: 999, background: "transparent", font: "inherit", fontSize: 15, fontWeight: 700, color: "#1A2A1F", cursor: "pointer" }}
              >
                Different time
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={() => run(props.accept)}
                style={{ height: 52, padding: "0 32px", border: 0, borderRadius: 999, background: "#E8B04B", color: "#1A2A1F", display: "inline-flex", alignItems: "center", font: "inherit", fontSize: 16, fontWeight: 700, cursor: "pointer" }}
              >
                I&apos;m in
              </button>
            </div>
          ) : (
            <Link href="/home" style={{ height: 52, padding: "0 28px", borderRadius: 999, background: "#E8B04B", color: "#1A2A1F", display: "inline-flex", alignItems: "center", fontSize: 15, fontWeight: 700, textDecoration: "none" }}>
              Back to home
            </Link>
          )}
        </div>
      </main>
    </div>
  );
}
