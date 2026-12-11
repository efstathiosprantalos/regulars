"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState, useTransition } from "react";
import { AppNav } from "@/components/AppNav";
import { VenueMap } from "@/components/VenueMap";
import { PeopleList, type Person } from "@/components/PeopleList";
import { DetailRows } from "@/components/DetailRows";
import { DirectionsButton } from "@/components/DirectionsButton";
import { ShareButton, type ShareResult } from "@/components/ShareButton";
import { FormError } from "@/components/FormError";
import type { ActionResult } from "./Proposal";

export type PlanDetailsProps = {
  planId: string;
  initials: string;
  statusLabel: string;
  statusDark: boolean;
  relative: string;
  title: string;
  subline: string;
  venue: { name: string; address: string; travel: string; lat: number | null; lng: number | null; placeId: string | null };
  goodToKnow: { label: string; value: string }[];
  people: Person[];
  checkInOpen: boolean;
  isMember: boolean;
  isPast: boolean;
  canLeave: boolean;
  share: () => Promise<ShareResult>;
  leave: () => Promise<ActionResult>;
};

const outline: React.CSSProperties = {
  height: 48,
  border: "1.5px solid #1A2A1F",
  borderRadius: 999,
  background: "transparent",
  color: "#1A2A1F",
  font: "inherit",
  fontSize: 15,
  fontWeight: 700,
  cursor: "pointer",
};

/** design/PlanDetails.dc.html */
export function PlanDetails(p: PlanDetailsProps) {
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function leave() {
    startTransition(async () => {
      const res = await p.leave();
      if (res.ok) router.push(res.href ?? "/plans");
      else setError(res.error);
    });
  }

  return (
    <div style={{ width: "100%", minHeight: "100vh", background: "#F5F0E6" }}>
      <AppNav active="plans" initials={p.initials} />
      <main style={{ maxWidth: 1040, margin: "0 auto", padding: "40px clamp(20px,4vw,40px) 72px", display: "flex", flexDirection: "column", gap: 28 }}>
        <Link href="/plans" style={{ alignSelf: "flex-start", padding: "10px 0", fontSize: 14, fontWeight: 700, textDecoration: "none" }}>
          ← My plans
        </Link>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
            <span
              style={{
                padding: "6px 12px",
                borderRadius: 999,
                background: p.statusDark ? "#1F3D2B" : "#E7DCC4",
                color: p.statusDark ? "#F5F0E6" : "#1A2A1F",
                fontSize: 13,
                fontWeight: 700,
              }}
            >
              {p.statusLabel}
            </span>
            <span style={{ fontSize: 14, fontWeight: 600, color: "#5E6B5F" }}>{p.relative}</span>
          </div>
          <h1 style={{ margin: 0, fontSize: "clamp(34px,4.6vw,52px)", lineHeight: 1.05, fontWeight: 800, letterSpacing: "-0.04em" }}>{p.title}</h1>
          <p style={{ margin: 0, fontSize: 17, color: "#5E6B5F" }}>{p.subline}</p>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 32, alignItems: "flex-start" }}>
          <div style={{ flex: "1 1 460px", minWidth: 0, display: "flex", flexDirection: "column", gap: 20 }}>
            <section aria-labelledby="place-h" style={{ padding: 20, borderRadius: 28, background: "#FBF8F1", display: "flex", flexDirection: "column", gap: 16 }}>
              <VenueMap lat={p.venue.lat} lng={p.venue.lng} name={p.venue.name} variant="details" />
              <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <h2 id="place-h" style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>
                  {p.venue.name}
                </h2>
                <span style={{ fontSize: 15, color: "#5E6B5F" }}>
                  {p.venue.address}
                  {p.venue.travel ? ` · ${p.venue.travel}` : ""}
                </span>
              </div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <DirectionsButton
                  venue={p.venue}
                  style={{ flex: "1 1 160px", height: 48, border: 0, borderRadius: 999, background: "#1F3D2B", color: "#F5F0E6", font: "inherit", fontSize: 15, fontWeight: 700, cursor: "pointer" }}
                />
                <a
                  href={`/plans/${p.planId}/calendar`}
                  download
                  style={{ ...outline, flex: "1 1 160px", display: "inline-flex", alignItems: "center", justifyContent: "center", textDecoration: "none" }}
                >
                  Add to calendar
                </a>
              </div>
              {p.venue.placeId && <span style={{ fontSize: 12, color: "#5E6B5F" }}>Place details from Google</span>}
            </section>
            {p.goodToKnow.length > 0 && (
              <section aria-labelledby="know-h" style={{ padding: "8px 24px", borderRadius: 28, background: "#FBF8F1" }}>
                <h2 id="know-h" style={{ margin: "16px 0 4px", fontSize: 18, fontWeight: 700 }}>
                  Good to know
                </h2>
                <DetailRows rows={p.goodToKnow} labelWidth={96} valueSize={15} lastPadBottom={18} />
              </section>
            )}
            {p.isMember && !p.isPast && (
              <Link
                href={`/plans/${p.planId}/now`}
                style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, padding: "18px 24px", borderRadius: 24, background: "#E8B04B", textDecoration: "none" }}
              >
                <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  <span style={{ fontSize: 16, fontWeight: 700 }}>{p.checkInOpen ? "Check-in is open" : "Check-in opens 15 minutes before"}</span>
                  <span style={{ fontSize: 14 }}>Let the group know you&apos;ve arrived.</span>
                </span>
                <span style={{ fontSize: 15, fontWeight: 700 }}>Open check-in →</span>
              </Link>
            )}
            {p.isMember && p.isPast && (
              <Link
                href={`/plans/${p.planId}/feedback`}
                style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, padding: "18px 24px", borderRadius: 24, background: "#E8B04B", textDecoration: "none" }}
              >
                <span style={{ fontSize: 16, fontWeight: 700 }}>How was it?</span>
                <span style={{ fontSize: 15, fontWeight: 700 }}>Tell us →</span>
              </Link>
            )}
          </div>
          <aside style={{ flex: "1 1 320px", minWidth: 0, display: "flex", flexDirection: "column", gap: 20 }}>
            <section aria-labelledby="going-h" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <h2 id="going-h" style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>
                {p.isPast ? "Who went" : "Who's going"} <span style={{ fontWeight: 600, color: "#5E6B5F" }}>· {p.people.length}</span>
              </h2>
              <PeopleList people={p.people} size={40} />
            </section>
            <section aria-label="Plan actions" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {p.isMember && !p.isPast && <ShareButton label="Share plan with a friend" share={p.share} style={outline} />}
              {p.canLeave &&
                (confirmLeave ? (
                  <div style={{ padding: 16, borderRadius: 20, background: "#E7DCC4", display: "flex", flexDirection: "column", gap: 10 }}>
                    <p style={{ margin: 0, fontSize: 15, lineHeight: 1.5 }}>We&apos;ll let the group know you can&apos;t make it. You can&apos;t undo this.</p>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <button type="button" disabled={pending} onClick={leave} style={{ ...outline, flex: "1 1 120px", background: "#1F3D2B", color: "#F5F0E6", border: 0 }}>
                        Yes, I can&apos;t make it
                      </button>
                      <button type="button" onClick={() => setConfirmLeave(false)} style={{ ...outline, flex: "1 1 120px" }}>
                        Keep my spot
                      </button>
                    </div>
                  </div>
                ) : (
                  <button type="button" onClick={() => setConfirmLeave(true)} style={outline}>
                    Can&apos;t make it
                  </button>
                ))}
              {error && <FormError message={error} />}
              <Link href={`/report?plan=${p.planId}`} style={{ alignSelf: "center", padding: 12, fontSize: 14, fontWeight: 700 }}>
                Report a problem
              </Link>
            </section>
          </aside>
        </div>
      </main>
    </div>
  );
}
