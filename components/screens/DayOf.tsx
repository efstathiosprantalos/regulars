"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { AppNav } from "@/components/AppNav";
import { Avatar } from "@/components/Avatar";
import { DirectionsButton } from "@/components/DirectionsButton";
import { ShareButton, type ShareResult } from "@/components/ShareButton";
import { usePlanMembers, type MemberRow } from "@/lib/realtime";
import type { ActionResult } from "./Proposal";

export type DayOfPerson = { id: string; initials: string; name: string; bg: string; fg: string; photoUrl?: string | null };

const HERE = { sbg: "#1F3D2B", sfg: "#F5F0E6" };
const WAY = { sbg: "#E7DCC4", sfg: "#1A2A1F" };
const LATE = { sbg: "#E8B04B", sfg: "#1A2A1F" };

export function memberStatus(m: MemberRow | undefined) {
  if (!m) return { label: "On the way", ...WAY };
  if (m.status === "here") return { label: "Here", ...HERE };
  if (m.status === "late") return { label: `Running ${m.late_minutes ?? 5} min late`, ...LATE };
  if (m.status === "left") return { label: "Can't make it", ...WAY };
  if (m.status === "no_show") return { label: "Didn't make it", ...WAY };
  return { label: "On the way", ...WAY };
}

/** design/DayOf.dc.html */
export function DayOf({
  planId,
  meId,
  initials,
  placeLine,
  heading,
  meetNote,
  people,
  initialMembers,
  live,
  gettingThere,
  venue,
  checkIn,
  setLate,
  share,
}: {
  planId: string;
  meId: string;
  initials: string;
  placeLine: string;
  heading: string;
  meetNote: string;
  people: DayOfPerson[];
  initialMembers: MemberRow[];
  live: boolean;
  gettingThere: string;
  venue: { lat: number | null; lng: number | null; name: string; placeId: string | null };
  checkIn: () => Promise<ActionResult>;
  setLate: (minutes: 5 | 15) => Promise<ActionResult>;
  share: () => Promise<ShareResult>;
}) {
  const members = usePlanMembers(planId, initialMembers, live);
  const [optimistic, setOptimistic] = useState<Partial<MemberRow> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const serverMe = members.find((m) => m.profile_id === meId);
  const me = { ...(serverMe ?? { profile_id: meId, status: "going", late_minutes: null, checked_in_at: null }), ...(optimistic ?? {}) } as MemberRow;
  const isIn = me.status === "here";

  function act(next: Partial<MemberRow>, fn: () => Promise<ActionResult>) {
    setOptimistic(next);
    setError(null);
    startTransition(async () => {
      const res = await fn();
      if (!res.ok) {
        setOptimistic(null);
        setError(res.error);
      }
    });
  }

  const lateNote = error ?? (me.status === "late" ? `We let the group know you’re running ${me.late_minutes} min late.` : "Running late? One tap lets the group know.");

  const ordered = [...people].sort((a, b) => (a.id === meId ? -1 : b.id === meId ? 1 : 0));

  return (
    <div style={{ width: "100%", minHeight: "100vh", background: "#F5F0E6" }}>
      <AppNav active="plans" initials={initials} />

      <section style={{ background: "#1F3D2B", color: "#F5F0E6", padding: "clamp(40px,5vw,64px) 0" }}>
        <div style={{ maxWidth: 1040, margin: "0 auto", padding: "0 clamp(20px,4vw,40px)", display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: 28 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, minWidth: 0, flex: "1 1 420px" }}>
            <span style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, fontWeight: 700, color: "#C8D5C0" }}>
              <span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: 999, background: "#E8B04B" }} />
              {placeLine}
            </span>
            <h1 style={{ margin: 0, fontSize: "clamp(34px,4.6vw,52px)", lineHeight: 1.05, fontWeight: 800, letterSpacing: "-0.04em" }}>{heading}</h1>
            <p style={{ margin: 0, fontSize: 16, color: "#C8D5C0" }}>{meetNote}</p>
          </div>
          <div style={{ flex: "0 1 360px", minWidth: 0, display: "flex", flexDirection: "column", gap: 10 }}>
            {!isIn ? (
              <button
                type="button"
                onClick={() => act({ status: "here", late_minutes: null }, checkIn)}
                style={{ height: 60, border: 0, borderRadius: 999, background: "#E8B04B", color: "#1A2A1F", font: "inherit", fontSize: 18, fontWeight: 800, cursor: "pointer" }}
              >
                I&apos;m here
              </button>
            ) : (
              <div role="status" style={{ height: 60, borderRadius: 999, background: "#2C5239", color: "#F5F0E6", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontSize: 17, fontWeight: 700 }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#E8B04B" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
                You&apos;re checked in
              </div>
            )}
            <div style={{ display: "flex", gap: 8 }}>
              {([5, 15] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => act({ status: "late", late_minutes: m }, () => setLate(m))}
                  aria-pressed={me.status === "late" && me.late_minutes === m}
                  style={{ flex: "1 1 0", height: 44, border: 0, borderRadius: 999, background: "#2C5239", color: "#F5F0E6", font: "inherit", fontSize: 14, fontWeight: 700, cursor: "pointer" }}
                >
                  {m} min late
                </button>
              ))}
            </div>
            <p role="status" style={{ margin: 0, minHeight: 20, fontSize: 14, color: "#C8D5C0", textAlign: "center" }}>
              {lateNote}
            </p>
          </div>
        </div>
      </section>

      <main style={{ maxWidth: 1040, margin: "0 auto", padding: "40px clamp(20px,4vw,40px) 64px", display: "flex", flexDirection: "column", gap: 32 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 32, alignItems: "flex-start" }}>
          <section aria-labelledby="here-h" style={{ flex: "1 1 440px", minWidth: 0, display: "flex", flexDirection: "column", gap: 10 }}>
            <h2 id="here-h" style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>
              Who&apos;s here
            </h2>
            <ul aria-live="polite" style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 6 }}>
              {ordered.map((p) => {
                const st = memberStatus(p.id === meId ? me : members.find((m) => m.profile_id === p.id));
                return (
                  <li key={p.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", borderRadius: 18, background: "#FBF8F1" }}>
                    <Avatar initials={p.initials} size={40} bg={p.bg} fg={p.fg} fontSize={13} photoUrl={p.photoUrl} />
                    <span style={{ flex: "1 1 auto", fontSize: 15, fontWeight: 700 }}>{p.id === meId ? "You" : p.name}</span>
                    <span style={{ padding: "5px 11px", borderRadius: 999, background: st.sbg, color: st.sfg, fontSize: 13, fontWeight: 700 }}>{st.label}</span>
                  </li>
                );
              })}
            </ul>
          </section>

          <aside style={{ flex: "1 1 320px", minWidth: 0, display: "flex", flexDirection: "column", gap: 16 }}>
            <section aria-labelledby="getthere-h" style={{ padding: 20, borderRadius: 24, background: "#FBF8F1", display: "flex", flexDirection: "column", gap: 12 }}>
              <h2 id="getthere-h" style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>
                Getting there
              </h2>
              <p style={{ margin: 0, fontSize: 15, lineHeight: 1.5, color: "#5E6B5F" }}>{gettingThere}</p>
              <DirectionsButton
                venue={venue}
                style={{ height: 48, border: 0, borderRadius: 999, background: "#1F3D2B", color: "#F5F0E6", font: "inherit", fontSize: 15, fontWeight: 700, cursor: "pointer" }}
              />
            </section>
            <section aria-labelledby="safe-h" style={{ padding: 20, borderRadius: 24, background: "#E7DCC4", display: "flex", flexDirection: "column", gap: 12 }}>
              <h2 id="safe-h" style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>
                Staying safe
              </h2>
              <ShareButton
                label="Share my location with a friend"
                share={share}
                style={{ height: 48, border: "1.5px solid #1A2A1F", borderRadius: 999, background: "transparent", color: "#1A2A1F", font: "inherit", fontSize: 15, fontWeight: 700, cursor: "pointer" }}
              />
              <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, color: "#56624F" }}>
                In an emergency, call your local emergency number. <Link href={`/report?plan=${planId}`}>Report a problem</Link>
              </p>
            </section>
          </aside>
        </div>

        <Link
          href={`/plans/${planId}/feedback`}
          style={{ alignSelf: "flex-start", display: "inline-flex", alignItems: "center", height: 52, padding: "0 24px", border: "1.5px solid #1A2A1F", borderRadius: 999, fontSize: 15, fontWeight: 700, textDecoration: "none" }}
        >
          Plan&apos;s over? Tell us how it went
        </Link>
      </main>
    </div>
  );
}
