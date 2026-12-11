import { redirect } from "next/navigation";
import { Matching } from "@/components/screens/Matching";
import { ASK_EVENTS, ME } from "@/lib/fixtures";

export const metadata = { title: "Finding your people" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <Matching
      askId={id}
      initials={ME.initials}
      rawText="Pickup soccer tonight"
      understood={{ activity: "Pickup soccer", time: "Tonight, after 6 pm", distance: "Walking distance", level: "Any skill level" }}
      initialEvents={id === "design" ? ASK_EVENTS : [...ASK_EVENTS, { id: "e4", kind: "ready", payload: { invite_id: "demo" }, created_at: ASK_EVENTS[2].created_at }]}
      live={false}
      cancel={async () => {
        "use server";
        redirect("/home");
      }}
    />
  );
}
