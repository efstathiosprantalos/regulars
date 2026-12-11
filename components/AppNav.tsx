import Link from "next/link";

export type NavActive = "home" | "plans" | "profile" | "none";

/** Shared top navigation (design/AppNav.dc.html). */
export function AppNav({ active = "home", initials = "" }: { active?: NavActive; initials?: string }) {
  const on = (k: NavActive) => active === k;
  const tab = (k: NavActive): React.CSSProperties => ({
    padding: "11px 14px",
    borderRadius: 999,
    textDecoration: "none",
    fontSize: 14,
    fontWeight: 700,
    color: "#F5F0E6",
    background: on(k) ? "#2C5239" : "transparent",
  });
  return (
    <nav aria-label="App" style={{ width: "100%", background: "#1F3D2B", color: "#F5F0E6" }}>
      <div
        style={{
          maxWidth: 1120,
          margin: "0 auto",
          padding: "0 clamp(16px,4vw,40px)",
          height: 72,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <Link
          href="/home"
          aria-label="Up For home"
          style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none", color: "#F5F0E6" }}
        >
          <span aria-hidden="true" style={{ width: 16, height: 16, borderRadius: 999, background: "#E8B04B" }} />
          <span style={{ fontSize: 19, fontWeight: 800, letterSpacing: "-0.03em" }}>up for</span>
        </Link>
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <Link href="/home" aria-current={on("home") ? "page" : undefined} style={tab("home")}>
            Home
          </Link>
          <Link href="/plans" aria-current={on("plans") ? "page" : undefined} style={tab("plans")}>
            My plans
          </Link>
          <Link
            href="/profile"
            aria-label="Profile and settings"
            aria-current={on("profile") ? "page" : undefined}
            style={{
              marginLeft: 8,
              width: 44,
              height: 44,
              borderRadius: 999,
              background: "#E8B04B",
              color: "#1A2A1F",
              border: `2px solid ${on("profile") ? "#F5F0E6" : "transparent"}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 14,
              fontWeight: 800,
              textDecoration: "none",
            }}
          >
            {initials}
          </Link>
        </div>
      </div>
    </nav>
  );
}
