import { activity, TONES } from "@/lib/activities";

/** Coloured interest pills (ProfileSetup preview and Profile). */
export function InterestPills({ tags, custom, size }: { tags: string[]; custom?: string | null; size: "sm" | "md" }) {
  const pad = size === "sm" ? "6px 12px" : "8px 14px";
  const fontSize = size === "sm" ? 13 : 14;
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
      {tags.map((slug) => {
        const act = activity(slug);
        if (!act) return null;
        const tone = TONES[act.tone];
        return (
          <span key={slug} style={{ padding: pad, borderRadius: 999, background: tone.tile, color: tone.ink, fontSize, fontWeight: 600 }}>
            {act.label}
          </span>
        );
      })}
      {custom ? (
        <span style={{ padding: pad, borderRadius: 999, background: "#E7DCC4", color: "#1A2A1F", fontSize, fontWeight: 600 }}>{custom}</span>
      ) : null}
    </div>
  );
}
