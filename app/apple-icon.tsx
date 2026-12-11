import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Home-screen icon: the logo's sun dot on forest. iOS rounds the corners itself. */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", background: "#1F3D2B", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: 84, height: 84, borderRadius: 999, background: "#E8B04B" }} />
      </div>
    ),
    size,
  );
}
