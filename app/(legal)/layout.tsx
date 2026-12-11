import { Logo } from "@/components/Logo";

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ minHeight: "100vh", background: "#F5F0E6", color: "#1F3D2B" }}>
      <header style={{ maxWidth: 760, margin: "0 auto", padding: "24px clamp(20px,4vw,40px)" }}>
        <Logo href="/" />
      </header>
      <main style={{ maxWidth: 760, margin: "0 auto", padding: "8px clamp(20px,4vw,40px) 80px", fontSize: 16, lineHeight: 1.6 }}>
        {children}
      </main>
    </div>
  );
}
