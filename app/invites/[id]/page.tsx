import { Proposal } from "@/components/screens/Proposal";
import { ME, PEOPLE, SOCCER_VENUE } from "@/lib/fixtures";

export const metadata = { title: "Your plan" };

export default function Page() {
  return (
    <Proposal
      initials={ME.initials}
      heading="Pickup soccer, tonight at 7:30."
      when="Today, 7:30–9:00 pm"
      placeName={SOCCER_VENUE.name}
      placeSub="6 min walk from you"
      whyHere="Lit after dark, free to use and close to all 7 of you."
      bring={{ label: "Bring", value: "Sneakers and water. Mateo has a ball." }}
      map={{ lat: null, lng: null, name: SOCCER_VENUE.name }}
      people={PEOPLE}
      status="pending"
      holdNote="Nothing is booked until you say yes. Your spot is held while you decide."
      alternates={[
        { label: "Tonight, 8:30 pm · 5 people", startsAt: "2026-12-11T02:30:00Z" },
        { label: "Tomorrow, 7:00 pm · 6 people", startsAt: "2026-12-12T01:00:00Z" },
      ]}
      accept={async () => {
        "use server";
        return { ok: true, href: "/plans/demo" };
      }}
      decline={async () => {
        "use server";
        return { ok: true, href: "/home" };
      }}
      chooseAlternate={async () => {
        "use server";
        return { ok: true, href: "/plans/demo" };
      }}
    />
  );
}
