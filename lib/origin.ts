import "server-only";
import { headers } from "next/headers";
import { publicEnv } from "@/lib/env.public";

/** This deployment's origin (so preview deploys send links back to themselves). */
export async function requestOrigin(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (!host) return publicEnv.appUrl;
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
  return `${proto}://${host}`;
}
