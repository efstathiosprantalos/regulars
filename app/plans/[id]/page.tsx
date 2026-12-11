import { PlanDetails } from "@/components/screens/PlanDetails";
import { GOOD_TO_KNOW, ME, PEOPLE_NO_NOTES, SOCCER_VENUE, YOU } from "@/lib/fixtures";

export const metadata = { title: "Plan" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <PlanDetails
      planId={id}
      initials={ME.initials}
      statusLabel="You're in"
      statusDark
      relative="Starts in 3 hours"
      title="Pickup soccer"
      subline="Today, 7:30–9:00 pm · Parque México, south field"
      venue={SOCCER_VENUE}
      goodToKnow={GOOD_TO_KNOW}
      people={[YOU, ...PEOPLE_NO_NOTES]}
      checkInOpen={false}
      isMember
      isPast={false}
      canLeave
      share={async () => {
        "use server";
        return { ok: true, url: "https://upfor.example/share/demo", emailedTo: null };
      }}
      leave={async () => {
        "use server";
        return { ok: true, href: "/plans" };
      }}
    />
  );
}
