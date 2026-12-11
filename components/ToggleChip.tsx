"use client";

/** 44px pill toggle. Selected = forest on cream, unselected = paper. */
export function ToggleChip({
  label,
  on,
  onClick,
  fontSize = 15,
}: {
  label: string;
  on: boolean;
  onClick: () => void;
  fontSize?: number;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      style={{
        height: 44,
        padding: "0 18px",
        border: 0,
        borderRadius: 999,
        background: on ? "#1F3D2B" : "#FBF8F1",
        color: on ? "#F5F0E6" : "#1A2A1F",
        font: "inherit",
        fontSize,
        fontWeight: 600,
        cursor: "pointer",
      }}
    >
      {label}
    </button>
  );
}
