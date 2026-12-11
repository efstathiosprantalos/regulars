"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { initialsOf } from "@/components/Avatar";
import { InterestPills } from "@/components/InterestPills";
import { FormError } from "@/components/FormError";
import { OnboardingHeading, OnboardingShell, backLink, onboardingMain, primaryCta } from "@/components/OnboardingShell";
import type { SaveResult } from "./Interests";

export type ProfileSetupInput = {
  firstName: string;
  line: string;
  phone: string;
  adult: boolean;
  guidelines: boolean;
  photoPath: string | null;
};

const field: React.CSSProperties = { height: 52, padding: "0 18px", border: 0, borderRadius: 999, background: "#FBF8F1", font: "inherit", fontSize: 16, color: "#1A2A1F" };

/** design/ProfileSetup.dc.html */
export function ProfileSetup({
  initial,
  homeLabel,
  interests,
  customInterest,
  photoUrl: initialPhotoUrl,
  uploadPhoto,
  save,
  backHref,
  submitLabel = "Finish",
  editing = false,
}: {
  initial: ProfileSetupInput;
  homeLabel: string;
  interests: string[];
  customInterest?: string | null;
  photoUrl: string | null;
  uploadPhoto: (file: File) => Promise<{ ok: true; path: string; url: string } | { ok: false; error: string }>;
  save: (input: ProfileSetupInput) => Promise<SaveResult>;
  backHref: string;
  submitLabel?: string;
  editing?: boolean;
}) {
  const [name, setName] = useState(initial.firstName);
  const [line, setLine] = useState(initial.line);
  const [phone, setPhone] = useState(initial.phone);
  const [adult, setAdult] = useState(initial.adult);
  const [guidelines, setGuidelines] = useState(initial.guidelines);
  const [photoPath, setPhotoPath] = useState(initial.photoPath);
  const [photoUrl, setPhotoUrl] = useState(initialPhotoUrl);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const fileRef = useRef<HTMLInputElement>(null);

  async function onFile(file: File | undefined) {
    if (!file) return;
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) {
      setError("Use a JPG, PNG or WebP photo.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("That photo is over 5 MB. Try a smaller one.");
      return;
    }
    setError(null);
    setUploading(true);
    const res = await uploadPhoto(file);
    setUploading(false);
    if (res.ok) {
      setPhotoPath(res.path);
      setPhotoUrl(res.url);
    } else setError(res.error);
  }

  function submit() {
    if (!name.trim()) return setError("Add your first name.");
    if (!adult || !guidelines) return setError("Please confirm you're 18 or older and that you'll follow the guidelines.");
    setError(null);
    startTransition(async () => {
      const res = await save({ firstName: name.trim(), line: line.trim(), phone: phone.trim(), adult, guidelines, photoPath });
      if (!res.ok) setError(res.error);
    });
  }

  return (
    <OnboardingShell
      step={3}
      footer={
        <>
          <Link href={backHref} style={backLink}>
            Back
          </Link>
          <button type="button" onClick={submit} disabled={pending || uploading} style={primaryCta}>
            {submitLabel}
          </button>
        </>
      }
    >
      <main style={onboardingMain}>
        <OnboardingHeading title="Say hi." sub="This is what people see when you're in the same plan." />
        <div style={{ display: "flex", flexWrap: "wrap", gap: 48, alignItems: "flex-start" }}>
          <div style={{ flex: "1 1 420px", minWidth: 0, display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                aria-label={photoUrl ? "Change photo" : "Add photo"}
                style={{
                  width: 112,
                  height: 112,
                  flex: "0 0 auto",
                  border: 0,
                  padding: 0,
                  borderRadius: 999,
                  background: "#E7DCC4",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  font: "inherit",
                  fontSize: 13,
                  fontWeight: 700,
                  color: "#56624F",
                  overflow: "hidden",
                  cursor: "pointer",
                }}
              >
                {photoUrl ? <img src={photoUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : uploading ? "Uploading…" : "Add photo"}
              </button>
              <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => onFile(e.target.files?.[0])} />
              <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, color: "#5E6B5F" }}>A clear photo of your face helps people find you when you show up.</p>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label htmlFor="fname" style={{ fontSize: 13, fontWeight: 700 }}>
                First name
              </label>
              <input id="fname" type="text" autoComplete="given-name" maxLength={40} value={name} onChange={(e) => setName(e.target.value)} style={field} />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label htmlFor="line" style={{ fontSize: 13, fontWeight: 700 }}>
                A line about you
              </label>
              <textarea
                id="line"
                rows={2}
                maxLength={80}
                value={line}
                onChange={(e) => setLine(e.target.value)}
                style={{ padding: "14px 18px", border: 0, borderRadius: 20, background: "#FBF8F1", font: "inherit", fontSize: 16, lineHeight: 1.5, color: "#1A2A1F", resize: "none" }}
              />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label htmlFor="phone" style={{ fontSize: 13, fontWeight: 700 }}>
                Phone number
              </label>
              <input id="phone" type="tel" autoComplete="tel" placeholder="+52 55 0000 0000" value={phone} onChange={(e) => setPhone(e.target.value)} style={field} />
              <span style={{ fontSize: 13, color: "#5E6B5F" }}>For plan reminders and safety. Never shown to anyone.</span>
            </div>
            {!editing && (
              <div style={{ display: "flex", flexDirection: "column", gap: 12, paddingTop: 4 }}>
                <label style={{ display: "flex", gap: 12, alignItems: "center", fontSize: 15, minHeight: 44 }}>
                  <input type="checkbox" checked={adult} onChange={(e) => setAdult(e.target.checked)} />
                  I&apos;m 18 or older
                </label>
                <label style={{ display: "flex", gap: 12, alignItems: "center", fontSize: 15, minHeight: 44 }}>
                  <input type="checkbox" checked={guidelines} onChange={(e) => setGuidelines(e.target.checked)} />
                  <span>
                    I&apos;ll meet in public places and follow the <Link href="/guidelines">community guidelines</Link>
                  </span>
                </label>
              </div>
            )}
            {error && <FormError message={error} />}
          </div>
          <aside aria-labelledby="preview-h" style={{ flex: "1 1 320px", minWidth: 0, display: "flex", flexDirection: "column", gap: 12 }}>
            <h2 id="preview-h" style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "#5E6B5F" }}>
              How others see you
            </h2>
            <div style={{ padding: 24, borderRadius: 28, background: "#FBF8F1", display: "flex", flexDirection: "column", gap: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <span
                  aria-hidden="true"
                  style={{ width: 56, height: 56, flex: "0 0 auto", borderRadius: 999, background: "#E8B04B", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, fontWeight: 800, overflow: "hidden" }}
                >
                  {photoUrl ? <img src={photoUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : initialsOf(name)}
                </span>
                <div style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
                  <span style={{ fontSize: 20, fontWeight: 800, letterSpacing: "-0.02em" }}>{name}</span>
                  <span style={{ fontSize: 14, color: "#5E6B5F" }}>{homeLabel}</span>
                </div>
              </div>
              <p style={{ margin: 0, fontSize: 15, lineHeight: 1.5 }}>{line}</p>
              <InterestPills tags={interests} custom={customInterest} size="sm" />
            </div>
          </aside>
        </div>
      </main>
    </OnboardingShell>
  );
}
