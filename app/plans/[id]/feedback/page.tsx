import { Feedback } from "@/components/screens/Feedback";
import { ME, PEOPLE } from "@/lib/fixtures";

export const metadata = { title: "How was it?" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <Feedback
      planId={id}
      initials={ME.initials}
      context="Today · Parque México"
      activityName="Pickup soccer"
      others={PEOPLE.map((p) => ({ id: p.id, name: p.name }))}
      alreadySent={false}
      submit={async () => {
        "use server";
        return { ok: true, href: "/home" };
      }}
    />
  );
}
