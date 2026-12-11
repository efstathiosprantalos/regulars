/** Label/value rows separated by lines (Proposal, PlanDetails, Profile). */
export function DetailRows({
  rows,
  labelWidth,
  valueSize = 16,
  lastPadBottom,
}: {
  rows: { label: string; value: React.ReactNode; strong?: boolean }[];
  labelWidth: number;
  valueSize?: 15 | 16;
  lastPadBottom?: number;
}) {
  return (
    <dl style={{ margin: 0, display: "flex", flexDirection: "column" }}>
      {rows.map((r, i) => {
        const last = i === rows.length - 1;
        return (
          <div
            key={r.label}
            style={{
              display: "flex",
              gap: 16,
              padding: last && lastPadBottom ? `14px 0 ${lastPadBottom}px` : "14px 0",
              borderBottom: last ? undefined : "1px solid #E2D9C6",
            }}
          >
            <dt style={{ flex: `0 0 ${labelWidth}px`, fontSize: 14, fontWeight: 700, color: "#5E6B5F" }}>{r.label}</dt>
            <dd style={{ margin: 0, fontSize: valueSize, fontWeight: r.strong ? 600 : undefined, lineHeight: r.strong ? undefined : 1.5 }}>{r.value}</dd>
          </div>
        );
      })}
    </dl>
  );
}
