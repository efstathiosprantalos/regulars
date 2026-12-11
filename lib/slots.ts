export const SLOTS = [
  { id: "weekday_morning", label: "Weekday mornings" },
  { id: "weekday_lunch", label: "Weekday lunch" },
  { id: "weekday_evening", label: "Weekday evenings" },
  { id: "weekend_morning", label: "Weekend mornings" },
  { id: "weekend_afternoon", label: "Weekend afternoons" },
  { id: "weekend_evening", label: "Weekend evenings" },
] as const;

export type SlotId = (typeof SLOTS)[number]["id"];
export const SLOT_IDS = SLOTS.map((s) => s.id) as [SlotId, ...SlotId[]];

/** Local-time hour ranges for each slot, [startHour, endHour). */
export const SLOT_HOURS: Record<SlotId, [number, number]> = {
  weekday_morning: [6, 11],
  weekday_lunch: [11, 15],
  weekday_evening: [17, 23],
  weekend_morning: [7, 12],
  weekend_afternoon: [12, 18],
  weekend_evening: [18, 24],
};

/** "Weekday evenings, weekend mornings and afternoons" style summary for the profile page. */
export function describeSlots(ids: SlotId[]): string {
  if (ids.length === 0) return "Not set";
  const groups: Record<"Weekday" | "Weekend", string[]> = { Weekday: [], Weekend: [] };
  for (const s of SLOTS) {
    if (!ids.includes(s.id)) continue;
    const [day, part] = s.label.split(" ");
    groups[day as "Weekday" | "Weekend"].push(part);
  }
  const joinParts = (parts: string[]) =>
    parts.length <= 1 ? parts.join("") : `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
  const out: string[] = [];
  if (groups.Weekday.length) out.push(`weekday ${joinParts(groups.Weekday)}`);
  if (groups.Weekend.length) out.push(`weekend ${joinParts(groups.Weekend)}`);
  const s = out.join(", ");
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export const TRAVEL_LABEL = { walk: "walking distance", ride: "short ride", city: "anywhere in the city" } as const;
