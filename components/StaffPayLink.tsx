"use client";

import { useState } from "react";

type Svc = { id: string; name: string; fixedUsd: number; allowedUsd?: number[] };

/** Staff form → /api/staff/pay-link. The staff key is typed each time (a password manager can fill it); never stored or put in the link. */
export function StaffPayLink({ services }: { services: Svc[] }) {
  const [key, setKey] = useState("");
  const [s, setS] = useState(services[0].id);
  const svc = services.find((x) => x.id === s)!;
  const [amount, setAmount] = useState(String(services[0].fixedUsd || ""));
  const [f, setF] = useState({ folio: "", date: "", time: "", hours: "24" });
  const [out, setOut] = useState<{ url?: string; error?: string }>({});
  const [busy, setBusy] = useState(false);
  const field = "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm";

  const pick = (id: string) => { setS(id); const n = services.find((x) => x.id === id)!; setAmount(String(n.fixedUsd || n.allowedUsd?.[0] || "")); };
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setOut({});
    try {
      const r = await fetch("/api/staff/pay-link", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key, service: s, amount, ...f }) });
      setOut(await r.json());
    } catch { setOut({ error: "Network error" }); }
    setBusy(false);
  };

  return (
    <form onSubmit={submit} className="mt-6 space-y-3 text-sm font-medium">
      <label className="block">Staff key<input className={field} type="password" autoComplete="current-password" value={key} onChange={(e) => setKey(e.target.value)} required /></label>
      <label className="block">Folio (from the request email)<input className={field} placeholder="CMC-1A2B3C4D" value={f.folio} onChange={(e) => setF({ ...f, folio: e.target.value })} required /></label>
      <label className="block">Service
        <select className={field} value={s} onChange={(e) => pick(e.target.value)}>
          {services.map((x) => <option key={x.id} value={x.id}>{x.name}{x.fixedUsd ? ` — $${x.fixedUsd}` : ""}</option>)}
        </select>
      </label>
      <label className="block">Amount (USD)
        {svc.allowedUsd
          ? <select className={field} value={amount} onChange={(e) => setAmount(e.target.value)}>{svc.allowedUsd.map((u) => <option key={u} value={u}>${u}</option>)}</select>
          : <input className={field} inputMode="decimal" value={amount} readOnly={!!svc.fixedUsd} onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ""))} required />}
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block">Confirmed date<input className={field} type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} required /></label>
        <label className="block">Time (Cabo)<input className={field} type="time" value={f.time} onChange={(e) => setF({ ...f, time: e.target.value })} required /></label>
      </div>
      <label className="block">Link valid for (hours)<input className={field} inputMode="numeric" value={f.hours} onChange={(e) => setF({ ...f, hours: e.target.value.replace(/\D/g, "") })} /></label>
      <button type="submit" disabled={busy} className="btn btn-primary w-full">{busy ? "Creating…" : "Create link"}</button>
      {out.error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-700">{out.error}</p>}
      {out.url && (
        <div className="rounded-lg bg-brand-soft p-3">
          <p className="font-semibold">Link ready — send it on WhatsApp:</p>
          <p className="mt-1 break-all font-mono text-xs">{out.url}</p>
          <button type="button" className="btn btn-outline mt-2" onClick={() => navigator.clipboard?.writeText(out.url!)}>Copy</button>
        </div>
      )}
    </form>
  );
}
