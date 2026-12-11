/** Rounded activity tile with a line icon (Home, MyPlans list rows). */
export function ActivityTile({
  size,
  radius,
  iconSize,
  tile,
  ink,
  icon,
}: {
  size: number;
  radius: number;
  iconSize: number;
  tile: string;
  ink: string;
  icon: string;
}) {
  return (
    <span
      aria-hidden="true"
      style={{
        flex: `0 0 ${size}px`,
        height: size,
        borderRadius: radius,
        background: tile,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <svg width={iconSize} height={iconSize} viewBox="0 0 24 24" fill="none" stroke={ink} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d={icon} />
      </svg>
    </span>
  );
}
