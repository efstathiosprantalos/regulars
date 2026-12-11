import "server-only";
import { z } from "zod";

const serverSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
  SUPABASE_SECRET_KEY: z.string().min(1),
  ANTHROPIC_API_KEY: z.string().optional(),
  ANTHROPIC_MODEL_FAST: z.string().default("claude-haiku-5-5"),
  ANTHROPIC_MODEL_SMART: z.string().default("claude-sonnet-5-5"),
  GOOGLE_PLACES_API_KEY: z.string().optional(),
  RESEND_API_KEY: z.string().optional(),
  EMAIL_FROM: z.string().default("Up For <hello@example.com>"),
  ADMIN_EMAIL: z.string().optional(),
  CRON_SECRET: z.string().optional(),
  DEMO_MODE: z
    .enum(["true", "false"])
    .default("false")
    .transform((v) => v === "true"),
  VERCEL_ENV: z.string().optional(),
});

export type ServerEnv = z.infer<typeof serverSchema>;

let cached: ServerEnv | null = null;

/** Validated server environment. Throws on first use if required values are missing. */
export function env(): ServerEnv {
  if (cached) return cached;
  const parsed = serverSchema.parse(process.env);
  if (parsed.DEMO_MODE && parsed.VERCEL_ENV === "production") {
    throw new Error("DEMO_MODE must not be enabled in production.");
  }
  cached = parsed;
  return parsed;
}

export function requireEnv<K extends keyof ServerEnv>(key: K): NonNullable<ServerEnv[K]> {
  const value = env()[key];
  if (value === undefined || value === null || value === "") {
    throw new Error(`Missing environment variable ${String(key)}`);
  }
  return value as NonNullable<ServerEnv[K]>;
}
