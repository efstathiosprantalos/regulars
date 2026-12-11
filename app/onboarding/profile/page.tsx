import { redirect } from "next/navigation";
import { ProfileSetup } from "@/components/screens/ProfileSetup";
import { INTERESTS, ME } from "@/lib/fixtures";

export const metadata = { title: "Say hi" };

export default function Page() {
  return (
    <ProfileSetup
      initial={{ firstName: ME.firstName, line: ME.line, phone: "", adult: false, guidelines: false, photoPath: null }}
      homeLabel={ME.homeLabel}
      interests={INTERESTS}
      photoUrl={null}
      backHref="/onboarding/where-when"
      uploadPhoto={async () => {
        "use server";
        return { ok: false, error: "Photo upload arrives with sign-in." };
      }}
      save={async () => {
        "use server";
        redirect("/home");
      }}
    />
  );
}
