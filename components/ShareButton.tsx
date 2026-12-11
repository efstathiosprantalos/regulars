"use client";

import { useState, useTransition } from "react";

export type ShareResult = { ok: true; url: string; emailedTo: string | null } | { ok: false; error: string };

/** "Share plan with a friend" / "Share my location with a friend": makes a share link, emails the trusted contact, offers the link. */
export function ShareButton({ label, share, style }: { label: string; share: () => Promise<ShareResult>; style: React.CSSProperties }) {
  const [note, setNote] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function go() {
    startTransition(async () => {
      const res = await share();
      if (!res.ok) {
        setNote(res.error);
        return;
      }
      const sent = res.emailedTo ? `We sent it to ${res.emailedTo}. ` : "";
      try {
        if (navigator.share) {
          await navigator.share({ title: "My plan on Up For", url: res.url });
          setNote(`${sent}Shared.`);
          return;
        }
      } catch {
        // The person closed the share sheet; fall through to copying.
      }
      try {
        await navigator.clipboard.writeText(res.url);
        setNote(`${sent}Link copied. It stops working when the plan ends.`);
      } catch {
        setNote(`${sent}Your link: ${res.url}`);
      }
    });
  }

  return (
    <>
      <button type="button" onClick={go} disabled={pending} style={style}>
        {label}
      </button>
      {note && (
        <p role="status" style={{ margin: 0, fontSize: 14, lineHeight: 1.5, color: "#5E6B5F", overflowWrap: "anywhere" }}>
          {note}
        </p>
      )}
    </>
  );
}
