import { products, money } from "@/lib/products";
import { SITE } from "@/lib/site";
import { digest } from "@/lib/pay";
import { notifyConfigured, notifyTeam } from "@/lib/notify";
import { promoNote } from "@/lib/promo";

/**
 * POST /api/pharmacy/request — registers a pharmacy order request with the team (email) under the client's reference.
 * Nothing is charged: a pharmacist confirms stock, prescription, total and delivery time first, then the payment.
 * Names and prices are re-read from the catalog (never trusted from the browser); stock is never assumed.
 * Same reference sent twice (double tap, retry) → one email (Resend Idempotency-Key).
 */
const ID_RE = /^CMC-\d{6}-[A-Z2-9]{4}$/;
const byId = new Map(products.map((p) => [p.id, p]));

type In = { list?: string; id?: string; items?: { id?: number; qty?: number; rx?: boolean }[]; contact?: Record<string, string> };

export async function POST(req: Request) {
  let b: In;
  try { b = await req.json(); } catch { return Response.json({ ok: false, error: "invalid" }, { status: 400 }); }
  const id = String(b.id ?? "");
  const c = b.contact ?? {};
  const s = (k: string, max = 200) => String(c[k] ?? "").trim().slice(0, max);
  const items = (Array.isArray(b.items) ? b.items : []).slice(0, 50)
    .map((i) => ({ p: byId.get(Number(i.id)), qty: Math.min(Math.max(Math.trunc(Number(i.qty) || 0), 0), 20), rx: !!i.rx }))
    .filter((i) => i.p && i.qty > 0);
  // Medicines typed by the client: plain text, one per line; the pharmacist checks every line
  const list = String(b.list ?? "").slice(0, 1000).split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 40);
  if (!ID_RE.test(id) || (!items.length && !list.length) || !s("name") || s("phone", 40).replace(/\D/g, "").length < 8 || !s("place", 300))
    return Response.json({ ok: false, error: "invalid" }, { status: 400 });
  if (!notifyConfigured()) return Response.json({ ok: false, error: "config" }, { status: 503 });

  const priced = items.filter((i) => i.p!.price > 0);
  const subtotal = priced.reduce((t, i) => t + i.p!.price * i.qty, 0);
  const rx = items.some((i) => i.rx);
  const lines = [
    `Reference: ${id}`, "",
    ...items.map((i) => `• ${i.qty} × ${i.p!.name}${i.p!.sku ? ` [SKU ${i.p!.sku}]` : ""} — ${i.p!.price > 0 ? `${money(i.p!.price)} each (catalog)` : "price on request"}${i.rx ? " ℞" : ""}`),
    ...(list.length ? ["Typed by the client (not from the catalog):", ...list.map((l) => `• ${l}`)] : []),
    priced.length ? `Catalog subtotal: ${money(subtotal)} USD${priced.length < items.length ? " (priced items only)" : ""}` : "",
    "", `Name: ${s("name")}`, `Phone: ${s("phone", 40)}`, `Delivery: ${s("place", 300)}, ${s("area", 40)}`, `When: ${s("window", 60)}`,
    rx ? `Prescription: ${s("rx", 10) === "have" ? "client has one (photo by WhatsApp)" : "client needs a doctor consultation"}` : "",
    s("instructions", 300) ? `Delivery instructions: ${s("instructions", 300)}` : "",
    s("area", 40) === "Other / not sure" ? "Delivery check: PENDING — outside the usual area or area not confirmed. Confirm route, fee and timing first." : "",
    promoNote(),
    "", "Status: REQUEST RECEIVED — not confirmed, nothing charged.",
    `Next: confirm stock, prescription, total (free delivery from $${SITE.freeDeliveryFrom}) and ETA with the client on WhatsApp before charging.`,
  ].filter((l, i, a) => l !== "" || (i > 0 && a[i - 1] !== ""));
  const ok = await notifyTeam(`CMC pharmacy request ${id}: ${items.length + list.length} item(s)`, lines.join("\n"), `pharmacy-${id}-${digest(lines)}`);
  if (!ok) return Response.json({ ok: false, error: "notify" }, { status: 502 });
  return Response.json({ ok: true, id });
}
