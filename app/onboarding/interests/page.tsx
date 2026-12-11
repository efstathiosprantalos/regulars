import { Interests } from "@/components/screens/Interests";
import { getViewer } from "@/lib/session";
import { supabaseServer } from "@/lib/db/server";
import { saveInterests } from "@/lib/actions/onboarding";

export const metadata = { title: "What are you up for?" };

export default async function Page({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const editing = (await searchParams).edit === "1";
  const v = await getViewer();
  const sb = await supabaseServer();
  const { data } = await sb.from("profile_interests").select("tag_slug").eq("profile_id", v.userId);
  const save = async (input: { tags: string[]; custom: string }) => {
    "use server";
    return saveInterests(input, editing);
  };
  return (
    <Interests
      initialSelected={(data ?? []).map((r) => r.tag_slug as string)}
      initialCustom={v.profile.custom_interest ?? ""}
      backHref={editing ? "/profile" : "/"}
      save={save}
    />
  );
}
