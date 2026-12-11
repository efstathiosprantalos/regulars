import Link from "next/link";

/** Sun dot + lowercase wordmark. `size` 16 matches app screens, 18 the landing header. */
export function Logo({ href, size = 16, color }: { href: string; size?: 16 | 18; color?: string }) {
  return (
    <Link
      href={href}
      aria-label="Up For home"
      style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none", color }}
    >
      <span aria-hidden="true" style={{ width: size, height: size, borderRadius: 999, background: "#E8B04B" }} />
      <span style={{ fontSize: size === 18 ? 21 : 19, fontWeight: 800, letterSpacing: "-0.03em", color }}>up for</span>
    </Link>
  );
}
