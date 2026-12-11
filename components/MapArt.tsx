/**
 * The illustrated map placeholders from the design, one per screen. Each is decorative (aria-hidden).
 * Real venue maps (components/VenueMap.tsx) fall back to these when no Maps key is configured.
 */
type Blob = { l?: string; r?: string; t?: string; b?: string; w: string; h: string; radius: string; bg: string };

const abs = (b: Blob): React.CSSProperties => ({
  position: "absolute",
  left: b.l,
  right: b.r,
  top: b.t,
  bottom: b.b,
  width: b.w,
  height: b.h,
  borderRadius: b.radius,
  background: b.bg,
});

const roadH = (top: string): React.CSSProperties => ({ position: "absolute", left: 0, right: 0, top, height: 8, background: "#FBF8F1" });
const roadV = (left: string): React.CSSProperties => ({ position: "absolute", top: 0, bottom: 0, left, width: 8, background: "#FBF8F1" });
const pin = (left: string, top: string, size: number, bg: string, border: number, center = true): React.CSSProperties => ({
  position: "absolute",
  left,
  top,
  width: size,
  height: size,
  transform: center ? "translate(-50%,-50%)" : undefined,
  borderRadius: 999,
  background: bg,
  border: `${border}px solid #FBF8F1`,
});

const GRASS = "#6E8B3D";
const SKY = "#8DB8CC";

export function AreaMapArt({ ring }: { ring: string }) {
  return (
    <div aria-hidden="true" style={{ position: "relative", height: 260, borderRadius: 24, background: "#E7DCC4", overflow: "hidden" }}>
      <div style={abs({ l: "8%", t: "14%", w: "34%", h: "38%", radius: "40%", bg: GRASS })} />
      <div style={abs({ r: "6%", b: "10%", w: "28%", h: "30%", radius: "45%", bg: GRASS })} />
      <div style={abs({ r: "14%", t: "8%", w: "18%", h: "22%", radius: "50%", bg: SKY })} />
      <div style={roadH("58%")} />
      <div style={roadV("54%")} />
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: ring,
          height: ring,
          transform: "translate(-50%,-50%)",
          borderRadius: 999,
          border: "2px solid #1F3D2B",
          background: "rgba(31,61,43,0.14)",
          transition: "width 200ms ease, height 200ms ease",
        }}
      />
      <div style={pin("50%", "50%", 16, "#C2643C", 3)} />
    </div>
  );
}

const MATCH_DOTS: [string, string][] = [
  ["18%", "74%"],
  ["46%", "82%"],
  ["70%", "30%"],
  ["78%", "56%"],
  ["56%", "14%"],
  ["8%", "50%"],
];

export function MatchingMapArt({ dots = 6 }: { dots?: number }) {
  return (
    <div
      aria-hidden="true"
      style={{ flex: "1 1 320px", minWidth: 0, minHeight: 300, position: "relative", borderRadius: 28, background: "#E7DCC4", overflow: "hidden" }}
    >
      <div style={abs({ l: "10%", t: "16%", w: "44%", h: "46%", radius: "42%", bg: GRASS })} />
      <div style={abs({ r: "8%", b: "8%", w: "30%", h: "28%", radius: "45%", bg: GRASS })} />
      <div style={roadH("68%")} />
      <div style={roadV("62%")} />
      <div style={pin("32%", "38%", 44, "#E8B04B", 3)} />
      {MATCH_DOTS.slice(0, Math.max(0, Math.min(6, dots))).map(([l, t]) => (
        <div key={l + t} style={pin(l, t, 14, "#C2643C", 2, false)} />
      ))}
      <div style={pin("64%", "76%", 18, "#1F3D2B", 3, false)} />
    </div>
  );
}

export function VenueMapArt({ variant }: { variant: "proposal" | "details" }) {
  const p = variant === "proposal";
  return (
    <div
      aria-hidden="true"
      style={{
        marginTop: p ? 8 : undefined,
        position: "relative",
        height: p ? 180 : 200,
        borderRadius: 20,
        background: "#E7DCC4",
        overflow: "hidden",
      }}
    >
      <div style={abs(p ? { l: "20%", t: "12%", w: "52%", h: "64%", radius: "40%", bg: GRASS } : { l: "18%", t: "10%", w: "54%", h: "66%", radius: "40%", bg: GRASS })} />
      <div style={roadH("82%")} />
      <div style={roadV(p ? "80%" : "82%")} />
      <div style={pin(p ? "46%" : "44%", p ? "44%" : "46%", p ? 24 : 26, "#E8B04B", 4)} />
      <div style={pin(p ? "86%" : "88%", "88%", 16, "#1F3D2B", 3)} />
    </div>
  );
}
