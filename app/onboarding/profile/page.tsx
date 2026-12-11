import { getViewer } from "@/lib/session";
import { supabaseServer } from "@/lib/db/server";
import { saveProfile } from "@/lib/actions/onboarding";
import { ProfileSetupClient } from "./ProfileSetupClient";
import type { ProfileSetupInput } from "@/components/screens/ProfileSetup";

export const metadata = { title: "Say hi" };

export default async function Page({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const editing = (await searchParams).edit === "1";
  const v = await getViewer();
  const sb = await supabaseServer();
  const { data } = await sb.from("profile_interests").select("tag_slug").eq("profile_id", v.userId);
  const save = async (input: ProfileSetupInput) => {
    "use server";
    return saveProfile(input, editing);
  };
  const attested = !!v.profile.adult_attested_at && !!v.profile.guidelines_accepted_at;
  return (
    <ProfileSetupClient
      userId={v.userId}
      initial={{
        firstName: v.profile.first_name,
        line: v.profile.line,
        phone: v.profile.phone_e164 ?? "",
        adult: attested,
        guidelines: attested,
        photoPath: v.profile.photo_path,
      }}
      homeLabel={v.profile.home_label ?? ""}
      interests={(data ?? []).map((r) => r.tag_slug as string)}
      customInterest={v.profile.custom_interest}
      photoUrl={v.photoUrl}
      backHref={editing ? "/profile" : "/onboarding/where-when"}
      submitLabel={editing ? "Save" : "Finish"}
      editing={editing && attested}
      save={save}
    />
  );
}
