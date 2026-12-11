"use client";

import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/db/browser";
import type { AskEvent } from "@/lib/askProgress";

/** Live ask_events for the matching page (spec 7.6). RLS limits rows to the requester. */
export function useAskEvents(askId: string, initial: AskEvent[], live: boolean): AskEvent[] {
  const [events, setEvents] = useState(initial);
  useEffect(() => {
    if (!live) return;
    const sb = supabaseBrowser();
    const channel = sb
      .channel(`ask:${askId}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "ask_events", filter: `ask_id=eq.${askId}` }, (msg) => {
        const row = msg.new as AskEvent;
        setEvents((prev) => (prev.some((e) => e.id === row.id) ? prev : [...prev, row]));
      })
      .subscribe();
    return () => {
      sb.removeChannel(channel);
    };
  }, [askId, live]);
  return events;
}

export type MemberRow = { profile_id: string; status: string; late_minutes: number | null; checked_in_at: string | null };

/** Live plan_members for the day-of page. */
export function usePlanMembers(planId: string, initial: MemberRow[], live: boolean): MemberRow[] {
  const [rows, setRows] = useState(initial);
  useEffect(() => {
    if (!live) return;
    const sb = supabaseBrowser();
    const channel = sb
      .channel(`plan:${planId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "plan_members", filter: `plan_id=eq.${planId}` }, (msg) => {
        const row = (msg.new ?? {}) as MemberRow;
        if (!row.profile_id) return;
        setRows((prev) => {
          const i = prev.findIndex((r) => r.profile_id === row.profile_id);
          if (i === -1) return [...prev, row];
          const next = [...prev];
          next[i] = { ...prev[i], ...row };
          return next;
        });
      })
      .subscribe();
    return () => {
      sb.removeChannel(channel);
    };
  }, [planId, live]);
  return rows;
}
