import { WhereWhen, type WhereWhenInput } from "@/components/screens/WhereWhen";
import { getViewer } from "@/lib/session";
import { supabaseServer } from "@/lib/db/server";
import { saveWhereWhen } from "@/lib/actions/onboarding";
import type { SlotId } from "@/lib/slots";

export const metadata = { title: "Where and when?" };

export default async function Page({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const editing = (await searchParams).edit === "1";
  const v = await getViewer();
  const sb = await supabaseServer();
  const { data } = await sb.from("availability_slots").select("slot").eq("profile_id", v.userId);
  const firstTime = v.profile.onboarding_step <= 2 && !v.profile.home_label;
  const save = async (input: WhereWhenInput) => {
    "use server";
    return saveWhereWhen(input, editing);
  };
  return (
    <WhereWhen
      initial={{
        area: v.profile.home_label ?? "",
        travelMode: v.profile.travel_mode,
        slots: firstTime ? ["weekday_evening", "weekend_morning", "weekend_afternoon"] : (data ?? []).map((r) => r.slot as SlotId),
        lastMinute: firstTime ? true : v.profile.last_minute_ok,
      }}
      backHref={editing ? "/profile" : "/onboarding/interests"}
      submitLabel={editing ? "Save" : "Continue"}
      save={save}
    />
  );
}
