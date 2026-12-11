/* eslint-disable @next/next/no-img-element */
export const AVATAR_TONES: [string, string][] = [
  ["#6E8B3D", "#F5F0E6"],
  ["#C2643C", "#F5F0E6"],
  ["#8DB8CC", "#1A2A1F"],
  ["#E8B04B", "#1A2A1F"],
  ["#D9C9A8", "#1A2A1F"],
  ["#43602F", "#F5F0E6"],
];

export function initialsOf(name: string) {
  const clean = name.trim();
  if (!clean) return "";
  const parts = clean.split(/\s+/);
  if (parts.length > 1) return (parts[0][0] + parts[1][0]).toUpperCase();
  return clean.slice(0, 2).toUpperCase();
}

/** Stable colour per person, from their id. */
export function toneFor(id: string): [string, string] {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return AVATAR_TONES[h % AVATAR_TONES.length];
}

export function Avatar({
  initials,
  size,
  bg,
  fg,
  fontSize,
  photoUrl,
  ring,
  style,
}: {
  initials: string;
  size: number;
  bg: string;
  fg: string;
  fontSize: number;
  photoUrl?: string | null;
  ring?: string;
  style?: React.CSSProperties;
}) {
  return (
    <span
      aria-hidden="true"
      style={{
        flex: `0 0 ${size}px`,
        width: size,
        height: size,
        borderRadius: 999,
        background: bg,
        color: fg,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize,
        fontWeight: 800,
        overflow: "hidden",
        border: ring,
        ...style,
      }}
    >
      {photoUrl ? (
        <img src={photoUrl} alt="" width={size} height={size} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      ) : (
        initials
      )}
    </span>
  );
}
