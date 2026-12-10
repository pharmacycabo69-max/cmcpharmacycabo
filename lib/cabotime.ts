// Cabo (America/Mazatlan) date helpers shared by the booking wizards. Client-safe.
export const CABO_TZ = "America/Mazatlan";
export const pad = (n: number) => String(n).padStart(2, "0");
export const iso = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;
export const hlabel = (h: number) => `${h % 12 || 12}:00 ${h < 12 ? "AM" : "PM"}`;
export const tlabel = (t: string, es = false) => (t === "ASAP" ? (es ? "Lo antes posible" : "As soon as possible") : hlabel(+t.split(":")[0]));
export const dlabel = (s: string, es = false) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(es ? "es-MX" : "en-US", { weekday: "short", month: "short", day: "numeric" });
};
export const money = (n: number) => `$${Number.isInteger(n) ? n : n.toFixed(2)}`;

/** Current date/hour in Cabo, independent of the visitor's timezone. */
export function caboNow(at = new Date()) {
  const p: Record<string, number> = {};
  new Intl.DateTimeFormat("en-US", { timeZone: CABO_TZ, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric" })
    .formatToParts(at).forEach((x) => { if (x.type !== "literal") p[x.type] = +x.value; });
  return { y: p.year, m: p.month - 1, d: p.day, h: p.hour };
}

/** Random id for one booking attempt: the server derives the folio from it, so a double tap books once. */
export function newNonce(): string {
  const a = new Uint8Array(16);
  crypto.getRandomValues(a);
  return Array.from(a, (b) => b.toString(16).padStart(2, "0")).join("");
}
