/** Normalize a phone number to E.164. Bare 10-digit numbers are treated as Mexican (+52), the launch area. */
export function toE164(input: string): string | null {
  const raw = input.trim();
  if (!raw) return null;
  const digits = raw.replace(/[^\d]/g, "");
  let out: string;
  if (raw.startsWith("+")) out = `+${digits}`;
  else if (raw.startsWith("00")) out = `+${digits.slice(2)}`;
  else if (digits.length === 10) out = `+52${digits}`;
  else return null;
  return /^\+[1-9]\d{6,14}$/.test(out) ? out : null;
}
