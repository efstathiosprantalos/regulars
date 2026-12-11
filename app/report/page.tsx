import { Report } from "@/components/screens/Report";
import { ME, PEOPLE } from "@/lib/fixtures";

export const metadata = { title: "Report a problem" };

export default function Page() {
  return (
    <Report
      initials={ME.initials}
      planId="demo"
      about="Pickup soccer · Today, Parque México"
      backHref="/plans/demo"
      backLabel="Back to plan"
      people={PEOPLE.map((p) => ({ id: p.id, name: p.name }))}
      initialPersonId={null}
      submit={async () => {
        "use server";
        return { ok: true };
      }}
    />
  );
}
