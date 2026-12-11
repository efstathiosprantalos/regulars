/**
 * The 24 interests from the design, with matching defaults (spec 8, seed data) and the tile look used
 * in list rows. supabase/seed.sql mirrors the matching fields; tests/activities.test.ts keeps them in sync.
 */

export const ICONS = {
  soccer: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 8l3.5 2.5-1.3 4h-4.4l-1.3-4zM12 3v5M15.5 10.5l5-1.5M14.2 14.5l3 4M9.8 14.5l-3 4M8.5 10.5l-5-1.5",
  ball: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18",
  racket: "M14.5 3.5a5 5 0 1 1-6 6a5 5 0 0 1 6-6zM8.5 15.5L4 20M10 14l-1.5-1.5",
  games: "M7 4h10a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3zM9 9h.01M15 9h.01M9 15h.01M15 15h.01M12 12h.01",
  climb: "M3 20l6-10 4 6 3-4 5 8z",
  coffee: "M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 11h2a2 2 0 0 1 0 4h-2M9 3v3M12 3v3",
  run: "M3 12h4l3-7 4 14 3-7h4",
  trivia: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17h.01",
  walk: "M6 19a2 2 0 1 0 0-4a2 2 0 1 0 0 4M18 9a2 2 0 1 0 0-4a2 2 0 1 0 0 4M8 17h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7",
  bike: "M6 18a3 3 0 1 0 0-6a3 3 0 1 0 0 6M18 18a3 3 0 1 0 0-6a3 3 0 1 0 0 6M6 15l4-7h5l3 7M10 8l2 7M14 5h2",
  taco: "M3 17a9 9 0 0 1 18 0zM8 13h.01M12 11h.01M16 13h.01",
  wine: "M8 3h8l-1 6a3 3 0 0 1-6 0zM12 12v8M8 21h8",
  chess: "M9 21h6M8 18h8M10 18l-1-7h6l-1 7M12 3v3M10 5h4M9 11h6",
  gamepad: "M7 8h10a4 4 0 0 1 0 8c-1.5 0-2.5-1-3.5-2h-3C9.5 15 8.5 16 7 16a4 4 0 0 1 0-8zM8 11v2M7 12h2M15.5 11.5h.01M17 13h.01",
  camera: "M4 8h3l2-3h6l2 3h3v11H4zM12 17a3.5 3.5 0 1 0 0-7a3.5 3.5 0 1 0 0 7",
  pencil: "M4 20l4-1L19 8a2 2 0 0 0-3-3L5 16zM14 7l3 3",
  music: "M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0a3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0a3 3 0 0 1 6 0z",
  pottery: "M8 3h8M9 3c0 3-4 5-4 10a7 7 0 0 0 14 0c0-5-4-7-4-10M6 14h12",
  book: "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5M8 7h7",
  film: "M4 4h16v16H4zM8 4v16M16 4v16M4 9h4M4 15h4M16 9h4M16 15h4",
  speech: "M4 5h16v10H9l-5 4zM8 9h8M8 12h5",
  brunch: "M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 11h2a2 2 0 0 1 0 4h-2M9 3v3M12 3v3",
  hike: "M3 20l7-13 4 7 2-3 5 9zM9 9l2 2",
  other: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M8 12h8M12 8v8",
} as const;

export const TONES = {
  grass: { tile: "#6E8B3D", ink: "#F5F0E6" },
  clay: { tile: "#C2643C", ink: "#F5F0E6" },
  sky: { tile: "#8DB8CC", ink: "#1A2A1F" },
  stone: { tile: "#D9C9A8", ink: "#1A2A1F" },
  sun: { tile: "#E8B04B", ink: "#1A2A1F" },
  moss: { tile: "#43602F", ink: "#F5F0E6" },
} as const;

export type Tone = keyof typeof TONES;
export type IconName = keyof typeof ICONS;

export type Activity = {
  slug: string;
  label: string;
  category: string;
  minGroup: number;
  maxGroup: number;
  defaultMinutes: number;
  venueTypes: string[];
  tone: Tone;
  icon: IconName;
};

const a = (
  slug: string,
  label: string,
  category: string,
  minGroup: number,
  maxGroup: number,
  defaultMinutes: number,
  venueTypes: string[],
  tone: Tone,
  icon: IconName,
): Activity => ({ slug, label, category, minGroup, maxGroup, defaultMinutes, venueTypes, tone, icon });

export const ACTIVITIES: Activity[] = [
  a("pickup-soccer", "Pickup soccer", "Sports", 6, 14, 90, ["athletic_field", "park", "sports_complex"], "grass", "soccer"),
  a("basketball", "Basketball", "Sports", 4, 10, 90, ["athletic_field", "park", "sports_complex"], "clay", "ball"),
  a("tennis", "Tennis", "Sports", 2, 4, 90, ["sports_complex", "sports_club", "park", "athletic_field"], "sun", "racket"),
  a("volleyball", "Volleyball", "Sports", 4, 12, 90, ["park", "beach", "sports_complex", "athletic_field"], "sky", "ball"),
  a("hiking", "Hiking", "Outdoors", 2, 8, 180, ["hiking_area", "park", "national_park", "state_park"], "moss", "hike"),
  a("running", "Running", "Outdoors", 2, 10, 60, ["park", "athletic_field"], "sky", "run"),
  a("climbing", "Climbing", "Outdoors", 2, 5, 120, ["gym", "fitness_center", "sports_complex"], "stone", "climb"),
  a("cycling", "Cycling", "Outdoors", 2, 8, 120, ["park", "cafe", "coffee_shop"], "grass", "bike"),
  a("coffee", "Coffee", "Food and drink", 2, 4, 60, ["cafe", "coffee_shop"], "sky", "coffee"),
  a("brunch", "Brunch", "Food and drink", 2, 6, 90, ["brunch_restaurant", "breakfast_restaurant", "cafe", "restaurant"], "sky", "brunch"),
  a("tacos", "Tacos", "Food and drink", 2, 6, 60, ["mexican_restaurant", "restaurant"], "clay", "taco"),
  a("wine", "Wine", "Food and drink", 2, 6, 90, ["wine_bar", "bar", "restaurant"], "moss", "wine"),
  a("board-games", "Board games", "Games", 3, 6, 150, ["cafe", "bar", "coffee_shop"], "clay", "games"),
  a("trivia", "Trivia", "Games", 3, 6, 120, ["bar", "pub", "restaurant"], "sun", "trivia"),
  a("chess", "Chess", "Games", 2, 6, 90, ["park", "cafe", "library", "community_center"], "stone", "chess"),
  a("video-games", "Video games", "Games", 2, 6, 120, ["video_arcade", "amusement_center", "internet_cafe", "bar"], "sky", "gamepad"),
  a("photography", "Photography", "Creative", 2, 8, 120, ["park", "plaza", "tourist_attraction", "museum"], "stone", "camera"),
  a("sketching", "Sketching", "Creative", 2, 8, 90, ["park", "cafe", "museum", "art_gallery"], "sun", "pencil"),
  a("live-music", "Live music", "Creative", 2, 8, 150, ["bar", "live_music_venue", "concert_hall", "night_club"], "clay", "music"),
  a("pottery", "Pottery", "Creative", 2, 6, 120, ["art_studio", "community_center", "cultural_center"], "stone", "pottery"),
  a("book-club", "Book club", "Easygoing", 3, 8, 90, ["cafe", "library", "book_store", "coffee_shop"], "moss", "book"),
  a("walks", "Walks", "Easygoing", 2, 8, 60, ["park", "plaza"], "grass", "walk"),
  a("movies", "Movies", "Easygoing", 2, 6, 150, ["movie_theater"], "clay", "film"),
  a("language-exchange", "Language exchange", "Easygoing", 2, 8, 90, ["cafe", "bar", "library", "community_center"], "sky", "speech"),
];

export const CATEGORIES = ["Sports", "Outdoors", "Food and drink", "Games", "Creative", "Easygoing"] as const;

const bySlug = new Map(ACTIVITIES.map((x) => [x.slug, x]));
const byLabel = new Map(ACTIVITIES.map((x) => [x.label.toLowerCase(), x]));

export function activity(slug: string | null | undefined): Activity | undefined {
  return slug ? bySlug.get(slug) : undefined;
}

export function activityByLabel(label: string): Activity | undefined {
  return byLabel.get(label.toLowerCase());
}

/** Tile colours and icon for any tag, including "other". */
export function tileFor(slug: string | null | undefined) {
  const act = activity(slug);
  const tone = TONES[act?.tone ?? "stone"];
  return { tile: tone.tile, ink: tone.ink, icon: ICONS[act?.icon ?? "other"] };
}

/** Every place type any activity may use. Anything outside this set is never a valid venue. */
export const PUBLIC_VENUE_TYPES = new Set(ACTIVITIES.flatMap((x) => x.venueTypes));
