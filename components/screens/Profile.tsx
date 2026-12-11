"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState, useTransition } from "react";
import { AppNav } from "@/components/AppNav";
import { Avatar } from "@/components/Avatar";
import { Switch } from "@/components/Switch";
import { InterestPills } from "@/components/InterestPills";
import { DetailRows } from "@/components/DetailRows";
import { FormError } from "@/components/FormError";
import type { ActionResult } from "./Proposal";

export type NotifKey = "new_matches" | "last_minute" | "reminders";

export type ProfileProps = {
  initials: string;
  firstName: string;
  photoUrl: string | null;
  area: string;
  line: string;
  interests: string[];
  customInterest: string | null;
  whereSummary: string;
  freeSummary: string;
  notifs: Record<NotifKey, boolean>;
  trusted: { name: string; email: string } | null;
  blocked: { id: string; name: string }[];
  email: string;
  phoneLast4: string | null;
  setNotif: (key: NotifKey, on: boolean) => Promise<ActionResult>;
  saveTrusted: (input: { name: string; email: string } | null) => Promise<ActionResult>;
  unblock: (id: string) => Promise<ActionResult>;
  logout: () => Promise<void>;
  deleteAccount: () => Promise<ActionResult>;
};

const ITEMS: { id: NotifKey; label: string; sub: string }[] = [
  { id: "new_matches", label: "New plans that match you", sub: "When people nearby are up for your interests" },
  { id: "last_minute", label: "Last-minute plans", sub: "Things starting within the hour, close by" },
  { id: "reminders", label: "Reminders", sub: "Before each plan you’re in" },
];

const card: React.CSSProperties = { padding: "8px 24px", borderRadius: 24, background: "#FBF8F1" };
const h2: React.CSSProperties = { margin: 0, fontSize: 18, fontWeight: 700 };
const smallOutline: React.CSSProperties = {
  flex: "0 0 auto",
  height: 44,
  padding: "0 18px",
  border: "1.5px solid #1A2A1F",
  borderRadius: 999,
  background: "transparent",
  color: "#1A2A1F",
  font: "inherit",
  fontSize: 14,
  fontWeight: 700,
  cursor: "pointer",
};
const linkBtn: React.CSSProperties = { padding: "6px 0", border: 0, background: "none", font: "inherit", fontSize: 14, fontWeight: 700, color: "#1A2A1F", textDecoration: "underline", cursor: "pointer" };

/** design/Profile.dc.html */
export function Profile(p: ProfileProps) {
  const [notifs, setNotifs] = useState(p.notifs);
  const [trusted, setTrusted] = useState(p.trusted);
  const [editingTrusted, setEditingTrusted] = useState(false);
  const [tName, setTName] = useState(p.trusted?.name ?? "");
  const [tEmail, setTEmail] = useState(p.trusted?.email ?? "");
  const [blocked, setBlocked] = useState(p.blocked);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function toggle(key: NotifKey) {
    const next = !notifs[key];
    setNotifs({ ...notifs, [key]: next });
    startTransition(async () => {
      const res = await p.setNotif(key, next);
      if (!res.ok) {
        setNotifs((n) => ({ ...n, [key]: !next }));
        setError(res.error);
      }
    });
  }

  function saveTrusted(e: React.FormEvent) {
    e.preventDefault();
    const input = { name: tName.trim(), email: tEmail.trim() };
    if (!input.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) {
      setError("Add a name and a valid email for your trusted contact.");
      return;
    }
    startTransition(async () => {
      const res = await p.saveTrusted(input);
      if (res.ok) {
        setTrusted(input);
        setEditingTrusted(false);
        setError(null);
      } else setError(res.error);
    });
  }

  return (
    <div style={{ width: "100%", minHeight: "100vh", background: "#F5F0E6" }}>
      <AppNav active="profile" initials={p.initials} />
      <main style={{ maxWidth: 1040, margin: "0 auto", padding: "48px clamp(20px,4vw,40px) 72px", display: "flex", flexWrap: "wrap", gap: 32, alignItems: "flex-start" }}>
        <section aria-labelledby="me-h" style={{ flex: "1 1 300px", minWidth: 0, padding: 28, borderRadius: 28, background: "#1F3D2B", color: "#F5F0E6", display: "flex", flexDirection: "column", gap: 16 }}>
          <Avatar initials={p.initials} size={88} bg="#E8B04B" fg="#1A2A1F" fontSize={28} photoUrl={p.photoUrl} style={{ flex: "0 0 auto" }} />
          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <h1 id="me-h" style={{ margin: 0, fontSize: 32, fontWeight: 800, letterSpacing: "-0.035em" }}>
              {p.firstName}
            </h1>
            <span style={{ fontSize: 15, color: "#C8D5C0" }}>{p.area}</span>
          </div>
          {p.line && <p style={{ margin: 0, fontSize: 16, lineHeight: 1.5 }}>{p.line}</p>}
          <Link
            href="/onboarding/profile?edit=1"
            style={{ alignSelf: "flex-start", height: 44, padding: "0 20px", borderRadius: 999, background: "#2C5239", color: "#F5F0E6", display: "inline-flex", alignItems: "center", fontSize: 14, fontWeight: 700, textDecoration: "none" }}
          >
            Edit profile
          </Link>
        </section>

        <div style={{ flex: "2 1 520px", minWidth: 0, display: "flex", flexDirection: "column", gap: 20 }}>
          <section aria-labelledby="int-h" style={{ padding: "20px 24px", borderRadius: 24, background: "#FBF8F1", display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
              <h2 id="int-h" style={h2}>
                Interests
              </h2>
              <Link href="/onboarding/interests?edit=1" style={{ padding: "10px 4px", fontSize: 14, fontWeight: 700 }}>
                Edit
              </Link>
            </div>
            <InterestPills tags={p.interests} custom={p.customInterest} size="md" />
          </section>

          <section aria-labelledby="ww-h" style={card}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, paddingTop: 12 }}>
              <h2 id="ww-h" style={h2}>
                Where and when
              </h2>
              <Link href="/onboarding/where-when?edit=1" style={{ padding: "10px 4px", fontSize: 14, fontWeight: 700 }}>
                Edit
              </Link>
            </div>
            <DetailRows
              labelWidth={120}
              valueSize={15}
              lastPadBottom={18}
              rows={[
                { label: "Area", value: p.whereSummary },
                { label: "Usually free", value: p.freeSummary },
              ]}
            />
          </section>

          <section aria-labelledby="notif-h" style={card}>
            <h2 id="notif-h" style={{ ...h2, margin: "12px 0 0" }}>
              Notifications
            </h2>
            <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
              {ITEMS.map((it, i) => (
                <li key={it.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, padding: "14px 0", borderBottom: i < ITEMS.length - 1 ? "1px solid #E2D9C6" : 0 }}>
                  <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                    <span id={`n-${it.id}`} style={{ fontSize: 15, fontWeight: 700 }}>
                      {it.label}
                    </span>
                    <span style={{ fontSize: 14, color: "#5E6B5F" }}>{it.sub}</span>
                  </span>
                  <Switch on={notifs[it.id]} onToggle={() => toggle(it.id)} labelledBy={`n-${it.id}`} />
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="safety-h" style={{ ...card, background: "#E7DCC4" }}>
            <h2 id="safety-h" style={{ ...h2, margin: "12px 0 0" }}>
              Safety
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 12, padding: "14px 0", borderBottom: "1px solid #CDBF9F" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
                <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  <span style={{ fontSize: 15, fontWeight: 700 }}>Trusted contact</span>
                  <span style={{ fontSize: 14, color: "#56624F" }}>
                    Gets your plan details when you share them. {trusted ? `${trusted.name} · ${trusted.email}` : "Not set."}
                  </span>
                </span>
                {!editingTrusted && (
                  <button type="button" style={smallOutline} onClick={() => setEditingTrusted(true)}>
                    {trusted ? "Change" : "Add"}
                  </button>
                )}
              </div>
              {editingTrusted && (
                <form onSubmit={saveTrusted} style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  <label className="visually-hidden" htmlFor="t-name">
                    Name
                  </label>
                  <input id="t-name" placeholder="Name" value={tName} onChange={(e) => setTName(e.target.value)} style={{ flex: "1 1 140px", height: 44, padding: "0 16px", border: 0, borderRadius: 999, background: "#FBF8F1", font: "inherit", fontSize: 15 }} />
                  <label className="visually-hidden" htmlFor="t-email">
                    Email
                  </label>
                  <input id="t-email" type="email" placeholder="Email" value={tEmail} onChange={(e) => setTEmail(e.target.value)} style={{ flex: "2 1 200px", height: 44, padding: "0 16px", border: 0, borderRadius: 999, background: "#FBF8F1", font: "inherit", fontSize: 15 }} />
                  <button type="submit" disabled={pending} style={{ ...smallOutline, background: "#1F3D2B", color: "#F5F0E6", border: 0 }}>
                    Save
                  </button>
                  <button type="button" onClick={() => setEditingTrusted(false)} style={smallOutline}>
                    Cancel
                  </button>
                </form>
              )}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, padding: "14px 0", borderBottom: "1px solid #CDBF9F" }}>
              <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <span style={{ fontSize: 15, fontWeight: 700 }}>Blocked people</span>
                <span style={{ fontSize: 14, color: "#56624F" }}>You won&apos;t be matched with them again.{blocked.length === 0 ? " None yet." : ""}</span>
              </span>
              {blocked.map((b) => (
                <div key={b.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                  <span style={{ fontSize: 15 }}>{b.name}</span>
                  <button
                    type="button"
                    style={smallOutline}
                    onClick={() =>
                      startTransition(async () => {
                        const res = await p.unblock(b.id);
                        if (res.ok) setBlocked((x) => x.filter((y) => y.id !== b.id));
                        else setError(res.error);
                      })
                    }
                  >
                    Unblock
                  </button>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 16, padding: "12px 0 14px", flexWrap: "wrap" }}>
              <Link href="/report" style={{ padding: "6px 0", fontSize: 14, fontWeight: 700 }}>
                Report a problem
              </Link>
              <Link href="/guidelines" style={{ padding: "6px 0", fontSize: 14, fontWeight: 700 }}>
                Community guidelines
              </Link>
            </div>
          </section>

          <section aria-labelledby="acct-h" style={card}>
            <h2 id="acct-h" style={{ ...h2, margin: "12px 0 0" }}>
              Account
            </h2>
            <DetailRows
              labelWidth={120}
              valueSize={15}
              rows={[
                { label: "Email", value: p.email },
                { label: "Phone", value: p.phoneLast4 ? `Ending in ${p.phoneLast4}` : "Not added" },
              ]}
            />
            <div style={{ borderTop: "1px solid #E2D9C6" }} />
            {error && (
              <div style={{ paddingTop: 12 }}>
                <FormError message={error} />
              </div>
            )}
            {confirmDelete ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 10, padding: "12px 0 14px" }}>
                <p style={{ margin: 0, fontSize: 15, lineHeight: 1.5 }}>This deletes your profile and takes you out of any upcoming plans. You can&apos;t undo it.</p>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() =>
                      startTransition(async () => {
                        const res = await p.deleteAccount();
                        if (res.ok) router.push("/");
                        else setError(res.error);
                      })
                    }
                    style={{ ...smallOutline, background: "#1F3D2B", color: "#F5F0E6", border: 0 }}
                  >
                    Delete my account
                  </button>
                  <button type="button" onClick={() => setConfirmDelete(false)} style={smallOutline}>
                    Keep it
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ display: "flex", gap: 20, padding: "12px 0 14px", flexWrap: "wrap" }}>
                <button type="button" style={linkBtn} onClick={() => startTransition(() => p.logout())}>
                  Log out
                </button>
                <button type="button" onClick={() => setConfirmDelete(true)} style={{ ...linkBtn, color: "#5E6B5F" }}>
                  Delete account
                </button>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
