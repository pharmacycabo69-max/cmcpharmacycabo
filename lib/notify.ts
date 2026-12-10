// Team notifications by email (Resend). Server only.
// Env: RESEND_API_KEY, NOTIFY_EMAIL (comma-separated), NOTIFY_FROM (optional).
// `key` is sent as Resend's Idempotency-Key: the same booking, double tap or repeated webhook sends one email.
// Local development without RESEND_API_KEY: the email is printed to the server log instead (never in production).

export const notifyConfigured = () => !!(process.env.RESEND_API_KEY && process.env.NOTIFY_EMAIL) || devLog();
const devLog = () => process.env.NODE_ENV !== "production" && !process.env.RESEND_API_KEY;

export async function notifyTeam(subject: string, text: string, key?: string): Promise<boolean> {
  if (devLog()) {
    console.log(`[notify:dev] ${key ?? ""}\n${subject}\n${text}\n`);
    return true;
  }
  if (process.env.VERCEL_ENV === "preview") subject = `[PREVIEW TEST] ${subject}`; // never mistaken for a real booking
  const apiKey = process.env.RESEND_API_KEY, to = process.env.NOTIFY_EMAIL;
  if (!apiKey || !to) return false;
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", ...(key ? { "Idempotency-Key": key.slice(0, 256) } : {}) },
      body: JSON.stringify({ from: process.env.NOTIFY_FROM || "Bookings <onboarding@resend.dev>", to: to.split(",").map((x) => x.trim()).filter(Boolean), subject, text }),
    });
    return r.ok;
  } catch { return false; }
}
