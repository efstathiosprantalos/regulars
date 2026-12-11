"use client";

/** 56×32 toggle used on WhereWhen, Feedback and Profile. Uses aria-pressed like the design. */
export function Switch({
  on,
  onToggle,
  labelledBy,
  disabled,
}: {
  on: boolean;
  onToggle: () => void;
  labelledBy: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      aria-labelledby={labelledBy}
      aria-pressed={on}
      onClick={onToggle}
      disabled={disabled}
      style={{
        flex: "0 0 auto",
        width: 56,
        height: 32,
        padding: 3,
        border: 0,
        borderRadius: 999,
        background: on ? "#1F3D2B" : "#CDBF9F",
        display: "flex",
        justifyContent: on ? "flex-end" : "flex-start",
        cursor: "pointer",
      }}
    >
      <span style={{ width: 26, height: 26, borderRadius: 999, background: "#FBF8F1" }} />
    </button>
  );
}
