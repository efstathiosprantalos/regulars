import { Avatar } from "./Avatar";

export type Person = { id: string; initials: string; name: string; note?: string; bg: string; fg: string; photoUrl?: string | null };

/** Paper rows with an avatar (Proposal: 44px with note; PlanDetails: 40px name only). */
export function PeopleList({ people, size }: { people: Person[]; size: 40 | 44 }) {
  const big = size === 44;
  return (
    <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 6 }}>
      {people.map((p) => (
        <li
          key={p.id}
          style={{
            display: "flex",
            alignItems: "center",
            gap: big ? 14 : 12,
            padding: big ? "12px 14px" : "10px 12px",
            borderRadius: big ? 20 : 18,
            background: "#FBF8F1",
          }}
        >
          <Avatar initials={p.initials} size={size} bg={p.bg} fg={p.fg} fontSize={big ? 14 : 13} photoUrl={p.photoUrl} />
          {big ? (
            <span style={{ display: "flex", flexDirection: "column", gap: 1, minWidth: 0 }}>
              <span style={{ fontSize: 15, fontWeight: 700 }}>{p.name}</span>
              {p.note ? <span style={{ fontSize: 14, color: "#5E6B5F" }}>{p.note}</span> : null}
            </span>
          ) : (
            <span style={{ fontSize: 15, fontWeight: 700 }}>{p.name}</span>
          )}
        </li>
      ))}
    </ul>
  );
}
