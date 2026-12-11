import { DayOf } from "@/components/screens/DayOf";
import { ME, PEOPLE_NO_NOTES, SOCCER_VENUE, YOU } from "@/lib/fixtures";

export const metadata = { title: "Check in" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <DayOf
      planId={id}
      meId="me"
      initials={ME.initials}
      placeLine="Today · Parque México, south field"
      heading="Pickup soccer starts in 10 min."
      meetNote="Meet at the south goal, next to the fountain."
      people={[YOU, ...PEOPLE_NO_NOTES]}
      initialMembers={[
        { profile_id: "ana", status: "here", late_minutes: null, checked_in_at: null },
        { profile_id: "mateo", status: "here", late_minutes: null, checked_in_at: null },
        { profile_id: "sam", status: "late", late_minutes: 5, checked_in_at: null },
      ]}
      live={false}
      gettingThere="6 min walk. Enter from Av. México and head for the lit field."
      venue={SOCCER_VENUE}
      checkIn={async () => {
        "use server";
        return { ok: true };
      }}
      setLate={async () => {
        "use server";
        return { ok: true };
      }}
      share={async () => {
        "use server";
        return { ok: true, url: "https://upfor.example/share/demo", emailedTo: null };
      }}
    />
  );
}
