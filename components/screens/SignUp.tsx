"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { RESEND_CODE_COOLDOWN_S } from "@/lib/config";

export type AuthResult = { ok: true; next?: string } | { ok: false; error: string };

export type SignUpProps = {
  initialMode: "signup" | "login";
  /** Sends the magic link + code email. */
  sendEmail: (email: string, next: string) => Promise<AuthResult>;
  /** Verifies the 6-digit code from the email. Returns where to go next. */
  verifyCode: (email: string, code: string) => Promise<AuthResult>;
  /** Starts Google OAuth; returns the provider URL to visit. */
  startGoogle: (next: string) => Promise<{ ok: true; url: string } | { ok: false; error: string }>;
  /** Where to go after sign-in, e.g. carrying an ask typed on the landing page. */
  next: string;
  showApple?: boolean;
  initialError?: string;
};

const outline: React.CSSProperties = {
  height: 52,
  border: "1.5px solid #1A2A1F",
  borderRadius: 999,
  background: "transparent",
  font: "inherit",
  fontSize: 15,
  fontWeight: 700,
  color: "#1A2A1F",
  cursor: "pointer",
};

const primary: React.CSSProperties = {
  height: 52,
  border: 0,
  borderRadius: 999,
  background: "#E8B04B",
  color: "#1A2A1F",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  font: "inherit",
  fontSize: 16,
  fontWeight: 700,
  textDecoration: "none",
  cursor: "pointer",
};

const field: React.CSSProperties = {
  height: 52,
  padding: "0 18px",
  border: 0,
  borderRadius: 999,
  background: "#FBF8F1",
  font: "inherit",
  fontSize: 16,
  color: "#1A2A1F",
};

function ErrorNote({ message }: { message: string }) {
  return (
    <p role="alert" style={{ margin: 0, padding: "12px 16px", borderRadius: 16, background: "#E7DCC4", fontSize: 14, lineHeight: 1.5, color: "#1A2A1F" }}>
      {message}
    </p>
  );
}

/** design/SignUp.dc.html, plus the "Check your email" state (spec 5, Sign-in). */
export function SignUp({ initialMode, sendEmail, verifyCode, startGoogle, next, showApple = false, initialError }: SignUpProps) {
  const [login, setLogin] = useState(initialMode === "login");
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(initialError ?? null);
  const [pending, startTransition] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setError("That email doesn't look right. Check it and try again.");
      return;
    }
    setError(null);
    startTransition(async () => {
      const res = await sendEmail(value, next);
      if (res.ok) setSentTo(value);
      else setError(res.error);
    });
  }

  function google() {
    setError(null);
    startTransition(async () => {
      const res = await startGoogle(next);
      if (res.ok) window.location.assign(res.url);
      else setError(res.error);
    });
  }

  return (
    <div style={{ width: "100%", minHeight: "100vh", display: "flex", flexWrap: "wrap", background: "#F5F0E6" }}>
      <div
        style={{
          flex: "1 1 440px",
          minWidth: 0,
          background: "#1F3D2B",
          color: "#F5F0E6",
          padding: "clamp(28px,5vw,56px)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 48,
        }}
      >
        <Link href="/" aria-label="Up For home" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none", color: "#F5F0E6" }}>
          <span aria-hidden="true" style={{ width: 16, height: 16, borderRadius: 999, background: "#E8B04B" }} />
          <span style={{ fontSize: 19, fontWeight: 800, letterSpacing: "-0.03em" }}>up for</span>
        </Link>
        <div style={{ display: "flex", flexDirection: "column", gap: 28, maxWidth: 460 }}>
          <p style={{ margin: 0, fontSize: "clamp(32px,4vw,48px)", lineHeight: 1.05, fontWeight: 800, letterSpacing: "-0.04em" }}>
            Say what you&apos;re up for. Then just show up.
          </p>
          <ol style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 14, fontSize: 16, lineHeight: 1.5, color: "#C8D5C0" }}>
            {["Tell us what you feel like doing.", "We find people nearby and the best place.", "You say yes. Nothing is booked until you do."].map((t, i) => (
              <li key={t} style={{ display: "flex", gap: 14, alignItems: "baseline" }}>
                <span
                  style={{
                    flex: "0 0 28px",
                    height: 28,
                    borderRadius: 999,
                    background: "#2C5239",
                    color: "#F5F0E6",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 13,
                    fontWeight: 800,
                  }}
                >
                  {i + 1}
                </span>
                {t}
              </li>
            ))}
          </ol>
        </div>
        <p style={{ margin: 0, fontSize: 13, color: "#C8D5C0" }}>Always somewhere public.</p>
      </div>

      <div style={{ flex: "1 1 440px", minWidth: 0, padding: "clamp(28px,5vw,56px)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        {sentTo ? (
          <CheckEmail
            email={sentTo}
            verifyCode={verifyCode}
            resend={() => sendEmail(sentTo, next)}
            onDifferentEmail={() => {
              setSentTo(null);
              setError(null);
            }}
          />
        ) : (
          <form onSubmit={submit} noValidate style={{ width: "100%", maxWidth: 400, display: "flex", flexDirection: "column", gap: 20 }}>
            <div role="group" aria-label="Sign up or log in" style={{ display: "flex", padding: 4, borderRadius: 999, background: "#E7DCC4" }}>
              {[
                ["Sign up", !login, () => setLogin(false)] as const,
                ["Log in", login, () => setLogin(true)] as const,
              ].map(([label, on, fn]) => (
                <button
                  key={label}
                  type="button"
                  onClick={fn}
                  aria-pressed={on}
                  style={{
                    flex: "1 1 0",
                    height: 44,
                    border: 0,
                    borderRadius: 999,
                    background: on ? "#FBF8F1" : "transparent",
                    font: "inherit",
                    fontSize: 14,
                    fontWeight: 700,
                    color: "#1A2A1F",
                    cursor: "pointer",
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            <h1 style={{ margin: "8px 0 0", fontSize: 32, fontWeight: 800, letterSpacing: "-0.035em" }}>
              {login ? "Welcome back" : "Create your account"}
            </h1>
            {showApple && (
              <button type="button" style={outline} disabled>
                Continue with Apple
              </button>
            )}
            <button type="button" style={outline} onClick={google} disabled={pending}>
              Continue with Google
            </button>
            <div aria-hidden="true" style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 13, color: "#5E6B5F" }}>
              <span style={{ flex: 1, height: 1, background: "#CDBF9F" }} />
              or
              <span style={{ flex: 1, height: 1, background: "#CDBF9F" }} />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label htmlFor="email" style={{ fontSize: 13, fontWeight: 700 }}>
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={field}
              />
            </div>
            {error && <ErrorNote message={error} />}
            <button type="submit" style={primary} disabled={pending}>
              {pending ? "Sending…" : login ? "Log in" : "Continue"}
            </button>
            <p style={{ margin: 0, fontSize: 13, lineHeight: 1.5, color: "#5E6B5F" }}>
              You must be 18 or older to use Up For. By continuing you agree to the <Link href="/terms">Terms</Link> and{" "}
              <Link href="/privacy">Privacy Policy</Link>.
            </p>
          </form>
        )}
      </div>
    </div>
  );
}

function CheckEmail({
  email,
  verifyCode,
  resend,
  onDifferentEmail,
}: {
  email: string;
  verifyCode: SignUpProps["verifyCode"];
  resend: () => Promise<AuthResult>;
  onDifferentEmail: () => void;
}) {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(RESEND_CODE_COOLDOWN_S);
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  function verify(value: string) {
    setError(null);
    startTransition(async () => {
      const res = await verifyCode(email, value);
      if (res.ok) router.push(res.next ?? "/home");
      else setError(res.error);
    });
  }

  function onCodeChange(raw: string) {
    const digits = raw.replace(/\D/g, "").slice(0, 6);
    setCode(digits);
    if (digits.length === 6) verify(digits);
  }

  return (
    <div style={{ width: "100%", maxWidth: 400, display: "flex", flexDirection: "column", gap: 20 }}>
      <h1 style={{ margin: 0, fontSize: 32, fontWeight: 800, letterSpacing: "-0.035em" }}>Check your email</h1>
      <p style={{ margin: 0, fontSize: 16, lineHeight: 1.5, color: "#5E6B5F" }}>
        We sent a sign-in link to <strong style={{ color: "#1A2A1F" }}>{email}</strong>. Tap it, or enter the 6-digit code from the email.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (code.length === 6) verify(code);
        }}
        style={{ display: "flex", flexDirection: "column", gap: 12 }}
      >
        <label htmlFor="code" style={{ fontSize: 13, fontWeight: 700 }}>
          6-digit code
        </label>
        <input
          ref={inputRef}
          id="code"
          name="code"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]{6}"
          maxLength={6}
          value={code}
          onChange={(e) => onCodeChange(e.target.value)}
          onPaste={(e) => {
            e.preventDefault();
            onCodeChange(e.clipboardData.getData("text"));
          }}
          placeholder="000000"
          style={{ ...field, fontSize: 24, fontWeight: 800, letterSpacing: "0.3em", textAlign: "center" }}
        />
        {error && <ErrorNote message={error} />}
        <button type="submit" style={primary} disabled={pending || code.length !== 6}>
          {pending ? "Checking…" : "Sign in"}
        </button>
      </form>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center", justifyContent: "space-between" }}>
        <button
          type="button"
          disabled={cooldown > 0 || pending}
          onClick={() =>
            startTransition(async () => {
              const res = await resend();
              if (res.ok) {
                setNote("We sent a new email.");
                setCooldown(RESEND_CODE_COOLDOWN_S);
              } else setError(res.error);
            })
          }
          style={{ minHeight: 44, padding: "0 4px", border: 0, background: "none", font: "inherit", fontSize: 15, fontWeight: 700, color: "#1A2A1F", textDecoration: "underline", cursor: "pointer" }}
        >
          {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend"}
        </button>
        <button
          type="button"
          onClick={onDifferentEmail}
          style={{ minHeight: 44, padding: "0 4px", border: 0, background: "none", font: "inherit", fontSize: 15, fontWeight: 700, color: "#1A2A1F", textDecoration: "underline", cursor: "pointer" }}
        >
          Use a different email
        </button>
      </div>
      <p role="status" style={{ margin: 0, minHeight: 20, fontSize: 14, color: "#5E6B5F" }}>
        {note}
      </p>
    </div>
  );
}
