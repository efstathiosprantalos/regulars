import Link from "next/link";
import { ActivityTile } from "./ActivityTile";

/** Paper row with tile, title, meta and a trailing element (Home, MyPlans). */
export function ListRow({
  href,
  tile,
  title,
  meta,
  trailing,
  tileSize = 56,
  titleSize = 16,
}: {
  href: string;
  tile: { tile: string; ink: string; icon: string };
  title: string;
  meta: string;
  trailing: React.ReactNode;
  tileSize?: 56 | 64;
  titleSize?: 16 | 17;
}) {
  return (
    <Link
      href={href}
      className="row"
      style={{
        display: "flex",
        alignItems: "center",
        gap: 16,
        padding: 16,
        borderRadius: 24,
        background: "#FBF8F1",
        textDecoration: "none",
      }}
    >
      <ActivityTile
        size={tileSize}
        radius={tileSize === 64 ? 18 : 16}
        iconSize={tileSize === 64 ? 32 : 28}
        {...tile}
      />
      <span style={{ flex: "1 1 auto", minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
        <span style={{ fontSize: titleSize, fontWeight: 700 }}>{title}</span>
        <span style={{ fontSize: 14, color: "#5E6B5F" }}>{meta}</span>
      </span>
      {trailing}
    </Link>
  );
}

export function StatusPill({ label, bg, fg }: { label: string; bg: string; fg: string }) {
  return (
    <span
      style={{
        flex: "0 0 auto",
        padding: "6px 12px",
        borderRadius: 999,
        background: bg,
        color: fg,
        fontSize: 13,
        fontWeight: 700,
      }}
    >
      {label}
    </span>
  );
}
