/** Normalize email before auth API calls */
export function normalizeEmail(email: string): string {
  return email
    .trim()
    .toLowerCase()
    .replace(/[\u200B-\u200D\uFEFF]/g, "");
}

/**
 * Supabase Auth rejects @gmail.com when the part before @ has fewer than 6 characters
 * (e.g. lalit@gmail.com fails; lalit01@gmail.com works).
 */
export function getEmailSignupHint(email: string): string | null {
  const normalized = normalizeEmail(email);
  const match = normalized.match(/^([^@+]+)@gmail\.com$/);
  if (match && match[1].length < 6) {
    return `Gmail addresses need at least 6 letters before @gmail.com. Try something like ${match[1]}01@gmail.com, or use Outlook/Yahoo.`;
  }
  return null;
}

export function mapAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("invalid") && lower.includes("email")) {
    return `${message} — If you use Gmail with a short name (under 6 letters before @), try a longer address like lalit01@gmail.com.`;
  }
  if (lower.includes("not authorized") && lower.includes("email")) {
    return "This email cannot receive confirmation mail on the free Supabase plan. In Supabase Dashboard → Authentication → Providers → Email, turn OFF “Confirm email”, or add custom SMTP.";
  }
  if (lower.includes("already registered") || lower.includes("already exists")) {
    return "This email is already registered. Try logging in instead.";
  }
  if (lower.includes("rate limit") && lower.includes("email")) {
    return (
      "Too many signup emails sent from Supabase (rate limit). Wait about 1 hour, or turn OFF “Confirm email” in Supabase → Authentication → Email, then restart npm run dev and sign up again. For local dev, set SUPABASE_DEV_AUTO_CONFIRM=true in .env.local."
    );
  }
  return message;
}
