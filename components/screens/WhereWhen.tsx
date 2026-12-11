"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { SLOTS, type SlotId } from "@/lib/slots";
import type { TravelMode } from "@/lib/config";
import { ToggleChip } from "@/components/ToggleChip";
import { Switch } from "@/components/Switch";
import { AreaMapArt } from "@/components/MapArt";
import { FormError } from "@/components/FormError";
import { OnboardingHeading, OnboardingShell, backLink, onboardingMain, primaryCta } from "@/components/OnboardingShell";
import type { SaveResult } from "./Interests";

export type WhereWhenInput = {
  area: string;
  coords: { lat: number; lng: number } | null;
  travelMode: TravelMode;
  slots: SlotId[];
  lastMinute: boolean;
  timezone: string;
};

const DISTS: { id: TravelMode; label: string; sub: string }[] = [
  { id: "walk", label: "Walking", sub: "About 15 min" },
  { id: "ride", label: "Short ride", sub: "About 30 min" },
  { id: "city", label: "Anywhere", sub: "Across the city" },
];

/** design/WhereWhen.dc.html */
export function WhereWhen({
  initial,
  save,
  backHref,
  submitLabel = "Continue",
  step = 2,
}: {
  initial: Omit<WhereWhenInput, "coords" | "timezone">;
  save: (input: WhereWhenInput) => Promise<SaveResult>;
  backHref: string;
  submitLabel?: string;
  step?: 2;
}) {
  const [area, setArea] = useState(initial.area);
  const [coords, setCoords] = useState<WhereWhenInput["coords"]>(null);
  const [dist, setDist] = useState<TravelMode>(initial.travelMode);
  const [slots, setSlots] = useState<Set<SlotId>>(new Set(initial.slots));
  const [lastMin, setLastMin] = useState(initial.lastMinute);
  const [locNote, setLocNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function useMyLocation() {
    if (!("geolocation" in navigator)) {
      setLocNote("Your browser can't share location. Type your neighborhood instead.");
      return;
    }
    setLocNote("Finding you…");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setArea("");
        setLocNote("Got it. We'll use your current area.");
      },
      () => setLocNote("We couldn't get your location. Type your neighborhood instead."),
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 600_000 },
    );
  }

  function submit() {
    if (!area.trim() && !coords) {
      setError("Tell us your neighborhood or use your location.");
      return;
    }
    setError(null);
    startTransition(async () => {
      const res = await save({
        area: area.trim(),
        coords,
        travelMode: dist,
        slots: [...slots],
        lastMinute: lastMin,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      });
      if (!res.ok) setError(res.error);
    });
  }

  return (
    <OnboardingShell
      step={step}
      footer={
        <>
          <Link href={backHref} style={backLink}>
            Back
          </Link>
          <button type="button" onClick={submit} disabled={pending} style={primaryCta}>
            {submitLabel}
          </button>
        </>
      }
    >
      <main style={onboardingMain}>
        <OnboardingHeading title="Where and when?" sub="So we only suggest plans you can actually get to." />
        <div style={{ display: "flex", flexWrap: "wrap", gap: 48, alignItems: "flex-start" }}>
          <section aria-labelledby="where-h" style={{ flex: "1 1 420px", minWidth: 0, display: "flex", flexDirection: "column", gap: 16 }}>
            <h2 id="where-h" style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>
              Where
            </h2>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <div style={{ flex: "1 1 220px", display: "flex", flexDirection: "column", gap: 6, minWidth: 0 }}>
                <label htmlFor="area" style={{ fontSize: 13, fontWeight: 700 }}>
                  Your area
                </label>
                <input
                  id="area"
                  type="text"
                  value={coords && !area ? "Current location" : area}
                  onChange={(e) => {
                    setArea(e.target.value);
                    setCoords(null);
                    setLocNote(null);
                  }}
                  placeholder="Neighborhood or city"
                  autoComplete="address-level2"
                  style={{ height: 52, padding: "0 18px", border: 0, borderRadius: 999, background: "#FBF8F1", font: "inherit", fontSize: 16, color: "#1A2A1F" }}
                />
              </div>
              <button
                type="button"
                onClick={useMyLocation}
                style={{
                  alignSelf: "flex-end",
                  height: 52,
                  padding: "0 18px",
                  border: "1.5px solid #1A2A1F",
                  borderRadius: 999,
                  background: "transparent",
                  font: "inherit",
                  fontSize: 14,
                  fontWeight: 700,
                  color: "#1A2A1F",
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  cursor: "pointer",
                }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM9.5 9.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0" />
                </svg>
                Use my location
              </button>
            </div>
            {locNote && (
              <p role="status" style={{ margin: 0, fontSize: 14, color: "#5E6B5F" }}>
                {locNote}
              </p>
            )}
            <div role="group" aria-label="How far will you go" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,130px),1fr))", gap: 8 }}>
              {DISTS.map((d) => {
                const on = d.id === dist;
                return (
                  <button
                    key={d.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setDist(d.id)}
                    style={{
                      minHeight: 64,
                      padding: "10px 14px",
                      border: 0,
                      borderRadius: 16,
                      background: on ? "#1F3D2B" : "#FBF8F1",
                      color: on ? "#F5F0E6" : "#1A2A1F",
                      font: "inherit",
                      textAlign: "left",
                      display: "flex",
                      flexDirection: "column",
                      gap: 2,
                      cursor: "pointer",
                    }}
                  >
                    <span style={{ fontSize: 15, fontWeight: 700 }}>{d.label}</span>
                    <span style={{ fontSize: 13 }}>{d.sub}</span>
                  </button>
                );
              })}
            </div>
            <AreaMapArt ring={dist === "walk" ? "120px" : dist === "ride" ? "200px" : "320px"} />
          </section>

          <section aria-labelledby="when-h" style={{ flex: "1 1 360px", minWidth: 0, display: "flex", flexDirection: "column", gap: 16 }}>
            <h2 id="when-h" style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>
              When are you usually free?
            </h2>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {SLOTS.map((t) => (
                <ToggleChip
                  key={t.id}
                  label={t.label}
                  on={slots.has(t.id)}
                  onClick={() =>
                    setSlots((prev) => {
                      const n = new Set(prev);
                      if (n.has(t.id)) n.delete(t.id);
                      else n.add(t.id);
                      return n;
                    })
                  }
                />
              ))}
            </div>
            <div style={{ marginTop: 8, padding: 20, borderRadius: 20, background: "#FBF8F1", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <span id="lm-label" style={{ fontSize: 15, fontWeight: 700 }}>
                  Last-minute plans
                </span>
                <span style={{ fontSize: 14, color: "#5E6B5F" }}>Ping me when something nearby starts within the hour.</span>
              </div>
              <Switch on={lastMin} onToggle={() => setLastMin(!lastMin)} labelledBy="lm-label" />
            </div>
            <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, color: "#5E6B5F" }}>Not set in stone. You can always ask for something outside these times.</p>
          </section>
        </div>
        {error && <FormError message={error} />}
      </main>
    </OnboardingShell>
  );
}
