import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Production must never run with demo mode on (spec section 13).
  ...(process.env.VERCEL_ENV === "production" && process.env.DEMO_MODE === "true"
    ? (() => {
        throw new Error("DEMO_MODE must not be enabled in production.");
      })()
    : {}),
};

export default nextConfig;
