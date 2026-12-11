"use client";

import Link from "next/link";
import { useState } from "react";
import { AppNav } from "@/components/AppNav";
import { ListRow, StatusPill } from "@/components/ListRow";
import type { RowTile } from "./Home";

export type PlanRow = { id: string; href: string; title: string; meta: string; status: string; sbg: string; sfg: string; tile: RowTile };

/** design/MyPlans.dc.html */
export function MyPlans({ initials, upcoming, past, initialTab = "upcoming" }: { initials: string; upcoming: PlanRow[]; past: PlanRow[]; initialTab?: "upcoming" | "past" }) {
  const [isPast, setPast] = useState(initialTab === "past");
  const rows = isPast ? past : upcoming;
  const tab = (on: boolean): React.CSSProperties => ({
    height: 44,
    padding: "0 22px",
    border: 0,
    borderRadius: 999,
    background: on ? "#FBF8F1" : "transparent",
    font: "inherit",
    fontSize: 14,
    fontWeight: 700,
    color: "#1A2A1F",
    cursor: "pointer",
  });

  return (
    <div style={{ width: "100%", minHeight: "100vh", background: "#F5F0E6" }}>
      <AppNav active="plans" initials={initials} />
      <main style={{ maxWidth: 800, margin: "0 auto", padding: "48px clamp(20px,4vw,40px) 72px", display: "flex", flexDirection: "column", gap: 28 }}>
        <h1 style={{ margin: 0, fontSize: "clamp(32px,4.4vw,48px)", lineHeight: 1.08, fontWeight: 800, letterSpacing: "-0.04em" }}>My plans</h1>
        <div role="group" aria-label="Show plans" style={{ alignSelf: "flex-start", display: "flex", padding: 4, borderRadius: 999, background: "#E7DCC4" }}>
          <button type="button" aria-pressed={!isPast} onClick={() => setPast(false)} style={tab(!isPast)}>
            Upcoming
          </button>
          <button type="button" aria-pressed={isPast} onClick={() => setPast(true)} style={tab(isPast)}>
            Past
          </button>
        </div>

        {rows.length > 0 ? (
          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 8 }}>
            {rows.map((r) => (
              <li key={r.id}>
                <ListRow href={r.href} tile={r.tile} title={r.title} meta={r.meta} trailing={<StatusPill label={r.status} bg={r.sbg} fg={r.sfg} />} />
              </li>
            ))}
          </ul>
        ) : (
          <p style={{ margin: 0, padding: 20, borderRadius: 24, background: "#FBF8F1", fontSize: 15, lineHeight: 1.5, color: "#5E6B5F" }}>
            {isPast ? "Plans you've been to will show up here." : "No plans yet. Say what you're up for and we'll set one up."}
          </p>
        )}

        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 16, padding: 24, borderRadius: 24, background: "#1F3D2B", color: "#F5F0E6" }}>
          <span style={{ fontSize: 18, fontWeight: 700 }}>Up for something else?</span>
          <Link href="/home" style={{ height: 48, padding: "0 24px", borderRadius: 999, background: "#E8B04B", color: "#1A2A1F", display: "inline-flex", alignItems: "center", fontSize: 15, fontWeight: 700, textDecoration: "none" }}>
            Ask
          </Link>
        </div>
      </main>
    </div>
  );
}
