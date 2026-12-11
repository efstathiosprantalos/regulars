"use client";

import { ProfileSetup } from "@/components/screens/ProfileSetup";
import { supabaseBrowser } from "@/lib/db/browser";
import { publicEnv } from "@/lib/env.public";

type Props = Omit<React.ComponentProps<typeof ProfileSetup>, "uploadPhoto"> & { userId: string };

/** Uploads the avatar straight from the browser to Storage (RLS limits writes to the user's own folder). */
export function ProfileSetupClient({ userId, ...props }: Props) {
  async function uploadPhoto(file: File) {
    const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
    const path = `${userId}/${Date.now()}.${ext}`;
    const { error } = await supabaseBrowser().storage.from("avatars").upload(path, file, { contentType: file.type, upsert: false });
    if (error) return { ok: false as const, error: "That photo didn't upload. Try again, or try a smaller one." };
    return { ok: true as const, path, url: `${publicEnv.supabaseUrl}/storage/v1/object/public/avatars/${path}` };
  }
  return <ProfileSetup {...props} uploadPhoto={uploadPhoto} />;
}
