import { redirect } from "next/navigation";
import { Profile } from "@/components/screens/Profile";
import { INTERESTS, ME } from "@/lib/fixtures";

export const metadata = { title: "Profile" };

export default function Page() {
  const ok = async () => {
    "use server";
    return { ok: true as const };
  };
  return (
    <Profile
      initials={ME.initials}
      firstName={ME.firstName}
      photoUrl={null}
      area={ME.area}
      line={ME.line}
      interests={INTERESTS}
      customInterest={null}
      whereSummary="Roma Norte · walking distance"
      freeSummary="Weekday evenings, weekend mornings and afternoons"
      notifs={{ new_matches: true, last_minute: true, reminders: true }}
      trusted={null}
      blocked={[]}
      email={ME.email}
      phoneLast4="0000"
      setNotif={ok}
      saveTrusted={ok}
      unblock={ok}
      deleteAccount={ok}
      logout={async () => {
        "use server";
        redirect("/");
      }}
    />
  );
}
