/** Prints the activity_tags upsert SQL from lib/activities.ts. Run: pnpm tsx scripts/gen-activity-tags.ts */
import { ACTIVITIES } from "../lib/activities";

const q = (s: string) => `'${s.replace(/'/g, "''")}'`;
export function activityTagsSql() {
  const rows = ACTIVITIES.map(
    (a) => `  (${q(a.slug)}, ${q(a.label)}, ${q(a.category)}, ${a.minGroup}, ${a.maxGroup}, ${a.defaultMinutes}, array[${a.venueTypes.map(q).join(", ")}])`,
  );
  return `-- Generated from lib/activities.ts by scripts/gen-activity-tags.ts. Group sizes are first guesses (open question 1).
insert into public.activity_tags (slug, label, category, min_group, max_group, default_minutes, venue_types) values
${rows.join(",\n")}
on conflict (slug) do update set label = excluded.label, category = excluded.category, min_group = excluded.min_group,
  max_group = excluded.max_group, default_minutes = excluded.default_minutes, venue_types = excluded.venue_types;
`;
}

if (process.argv[1]?.endsWith("gen-activity-tags.ts")) process.stdout.write(activityTagsSql());
