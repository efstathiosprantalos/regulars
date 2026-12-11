/**
 * Sample data from the design (Alex, Ana, … in Mexico City). Used by tests, demo mode and the
 * static preview routes. Never shown to real users outside demo mode.
 */
import { ICONS, tileFor } from "@/lib/activities";
import type { Person } from "@/components/PeopleList";
import type { OpenSpot, NextPlan } from "@/components/screens/Home";
import type { PlanRow } from "@/components/screens/MyPlans";
import type { AskEvent } from "@/lib/askProgress";

export const ME = { id: "me", firstName: "Alex", initials: "AL", email: "alex@example.com", homeLabel: "Roma Norte", area: "Roma Norte, Mexico City", line: "New in town and always up for a game." };

export const INTERESTS = ["pickup-soccer", "climbing", "coffee", "board-games"];

export const PEOPLE: Person[] = [
  { id: "ana", initials: "AN", name: "Ana", note: "Plays every week. Also into coffee.", bg: "#6E8B3D", fg: "#F5F0E6" },
  { id: "javier", initials: "JV", name: "Javier", note: "Casual player. Also into board games.", bg: "#C2643C", fg: "#F5F0E6" },
  { id: "lucia", initials: "LU", name: "Lucía", note: "New to the neighborhood.", bg: "#8DB8CC", fg: "#1A2A1F" },
  { id: "mateo", initials: "MA", name: "Mateo", note: "Bringing the ball.", bg: "#E8B04B", fg: "#1A2A1F" },
  { id: "sam", initials: "SA", name: "Sam", note: "Haven’t played in years. Also into climbing.", bg: "#D9C9A8", fg: "#1A2A1F" },
  { id: "priya", initials: "PR", name: "Priya", note: "Up for anything outdoors.", bg: "#43602F", fg: "#F5F0E6" },
];

export const YOU: Person = { id: "me", initials: "AL", name: "You", bg: "#1F3D2B", fg: "#F5F0E6" };

export const NEXT_PLAN: NextPlan = {
  href: "/plans/demo",
  title: "Board games",
  meta: "Fri, 8:00 pm · Café in Roma Norte · 5 going",
  status: "You're in",
  tile: tileFor("board-games"),
};

export const OPEN_SPOTS: OpenSpot[] = [
  { id: "1", title: "Sunset walk", meta: "Today, 6:00 pm · Parque España · 8 min walk", spots: "2 spots", tile: { tile: "#6E8B3D", ink: "#F5F0E6", icon: ICONS.walk }, href: "/invites/demo" },
  { id: "2", title: "Trivia night", meta: "Tonight, 9:00 pm · Bar on Álvaro Obregón · 6 min walk", spots: "1 spot", tile: { tile: "#E8B04B", ink: "#1A2A1F", icon: ICONS.trivia }, href: "/invites/demo" },
  { id: "3", title: "Bouldering", meta: "Sat, 11:00 am · Climbing gym in Narvarte · 20 min ride", spots: "3 spots", tile: { tile: "#D9C9A8", ink: "#1A2A1F", icon: ICONS.climb }, href: "/invites/demo" },
  { id: "4", title: "Sunday brunch", meta: "Sun, 11:00 am · Café in Condesa · 10 min walk", spots: "2 spots", tile: { tile: "#8DB8CC", ink: "#1A2A1F", icon: ICONS.coffee }, href: "/invites/demo" },
];

const t = (n: number) => new Date(Date.UTC(2026, 11, 10, 18, n)).toISOString();

export const ASK_EVENTS: AskEvent[] = [
  { id: "e1", kind: "found", payload: { n: 9, sub: "All within a 15 minute walk" }, created_at: t(0) },
  { id: "e2", kind: "time", payload: { time: "7:30 pm", n: 7, sub: "Enough for a small-sided game" }, created_at: t(1) },
  { id: "e3", kind: "venue", payload: { sub: "Comparing 3 fields with lights, close to everyone" }, created_at: t(2) },
];

export const SOCCER_VENUE = {
  name: "Parque México, south field",
  address: "Av. México, Hipódromo Condesa",
  travel: "6 min walk",
  lat: 19.4122,
  lng: -99.1692,
  placeId: null as string | null,
};

const inS = { status: "You're in", sbg: "#1F3D2B", sfg: "#F5F0E6" };
export const UPCOMING: PlanRow[] = [
  { id: "u1", title: "Pickup soccer", meta: "Today, 7:30 pm · Parque México · 7 going", href: "/plans/demo", tile: { tile: "#6E8B3D", ink: "#F5F0E6", icon: ICONS.soccer }, ...inS },
  { id: "u2", title: "Coffee in 20 min", meta: "Asked 2 min ago · Roma Norte", href: "/asks/demo", tile: { tile: "#8DB8CC", ink: "#1A2A1F", icon: ICONS.coffee }, status: "Finding people", sbg: "#E8B04B", sfg: "#1A2A1F" },
  { id: "u3", title: "Board games", meta: "Fri, 8:00 pm · Café in Roma Norte · 5 going", href: "/plans/demo", tile: { tile: "#C2643C", ink: "#F5F0E6", icon: ICONS.games }, ...inS },
  { id: "u4", title: "Bouldering", meta: "Sat, 11:00 am · Climbing gym in Narvarte · 3 going", href: "/invites/demo", tile: { tile: "#D9C9A8", ink: "#1A2A1F", icon: ICONS.climb }, status: "Waiting for you", sbg: "#E7DCC4", sfg: "#1A2A1F" },
];
export const PAST: PlanRow[] = [
  { id: "p1", title: "Sunrise run", meta: "Sun, Dec 7 · Bosque de Chapultepec · 5 went", href: "/plans/demo/feedback", tile: { tile: "#8DB8CC", ink: "#1A2A1F", icon: ICONS.run }, status: "Rate it", sbg: "#E8B04B", sfg: "#1A2A1F" },
  { id: "p2", title: "Trivia night", meta: "Thu, Dec 4 · Bar on Álvaro Obregón · 6 went", href: "/plans/demo", tile: { tile: "#E8B04B", ink: "#1A2A1F", icon: ICONS.trivia }, status: "Went", sbg: "#E7DCC4", sfg: "#1A2A1F" },
  { id: "p3", title: "Coffee and a walk", meta: "Mon, Dec 1 · Parque España · 4 went", href: "/plans/demo", tile: { tile: "#43602F", ink: "#F5F0E6", icon: ICONS.coffee }, status: "Went", sbg: "#E7DCC4", sfg: "#1A2A1F" },
];

export const GOOD_TO_KNOW = [
  { label: "Bring", value: "Sneakers and water" },
  { label: "Ball", value: "Mateo is bringing one" },
  { label: "Cost", value: "Free" },
  { label: "Level", value: "Any. It's a friendly game." },
];

export const PEOPLE_NO_NOTES: Person[] = PEOPLE.map((p) => ({ id: p.id, initials: p.initials, name: p.name, bg: p.bg, fg: p.fg }));
