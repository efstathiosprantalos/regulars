import Link from "next/link";

/** Header with step count, progress bar, main and footer shared by the three onboarding steps. */
export function OnboardingShell({
  step,
  children,
  footer,
}: {
  step: 1 | 2 | 3;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  const wrap: React.CSSProperties = { maxWidth: 960, margin: "0 auto", padding: "0 clamp(20px,4vw,40px)" };
  return (
    <div style={{ width: "100%", minHeight: "100vh", background: "#F5F0E6" }}>
      <header style={{ ...wrap, height: 80, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
        <Link href="/" aria-label="Up For home" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none" }}>
          <span aria-hidden="true" style={{ width: 16, height: 16, borderRadius: 999, background: "#E8B04B" }} />
          <span style={{ fontSize: 19, fontWeight: 800, letterSpacing: "-0.03em" }}>up for</span>
        </Link>
        <span style={{ fontSize: 14, fontWeight: 600, color: "#5E6B5F" }}>Step {step} of 3</span>
      </header>
      <div aria-hidden="true" style={{ ...wrap, display: "flex", gap: 6 }}>
        {[1, 2, 3].map((i) => (
          <span key={i} style={{ flex: 1, height: 4, borderRadius: 999, background: i <= step ? "#1F3D2B" : "#E7DCC4" }} />
        ))}
      </div>
      {children}
      <footer style={{ borderTop: "1px solid #E2D9C6" }}>
        <div
          style={{
            ...wrap,
            padding: "20px clamp(20px,4vw,40px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
            flexWrap: "wrap",
          }}
        >
          {footer}
        </div>
      </footer>
    </div>
  );
}

export const onboardingMain: React.CSSProperties = {
  maxWidth: 960,
  margin: "0 auto",
  padding: "56px clamp(20px,4vw,40px) 48px",
  display: "flex",
  flexDirection: "column",
  gap: 40,
};

export const primaryCta: React.CSSProperties = {
  height: 52,
  padding: "0 32px",
  border: 0,
  borderRadius: 999,
  background: "#E8B04B",
  color: "#1A2A1F",
  display: "inline-flex",
  alignItems: "center",
  font: "inherit",
  fontSize: 16,
  fontWeight: 700,
  textDecoration: "none",
  cursor: "pointer",
};

export const backLink: React.CSSProperties = { fontSize: 15, fontWeight: 700, padding: "12px 4px" };

export function OnboardingHeading({ title, sub }: { title: string; sub: string }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <h1 style={{ margin: 0, fontSize: "clamp(32px,4vw,44px)", lineHeight: 1.1, fontWeight: 800, letterSpacing: "-0.035em" }}>{title}</h1>
      <p style={{ margin: 0, fontSize: 17, color: "#5E6B5F" }}>{sub}</p>
    </div>
  );
}
