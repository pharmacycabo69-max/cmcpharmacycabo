"use client";
/**
 * Where the guest is staying, chosen once on a hotel page or /delivery-areas and reused by the pharmacy request,
 * the doctor booking and the IV booking so the guest never types the hotel twice. Lives only in this browser
 * (localStorage); never sent to analytics. Only a place name and an area: no room number, no health data.
 */
import { useSyncExternalStore } from "react";
import { PLACES, ZONES, type PlaceId, type ZoneId } from "@/lib/booking";

/**
 * place: hotel, villa/vacation rental or home, so the IV and doctor bookings start on the right option.
 * id: entry of lib/stays.ts (absent when the guest typed the place). status "check": a delivery check the guest asked
 * for (outside the service area or area unknown): our team confirms first; nothing is booked or charged online.
 */
export type Stay = { name: string; zone: ZoneId | ""; slug?: string; place?: PlaceId; id?: string; status?: "check" };
const KEY = "cmc-stay-v1";
const EVT = "cmc-stay";
const MAX_AGE = 30 * 24 * 3600 * 1000;
let cache: { raw: string | null; v: Stay | null } = { raw: null, v: null };

const isZone = (z: unknown): z is ZoneId => ZONES.some((x) => x.id === z);
const isPlace = (p: unknown): p is PlaceId => PLACES.some((x) => x.id === p);

export function readStay(): Stay | null {
  let raw: string | null = null;
  try { raw = localStorage.getItem(KEY); } catch { return null; }
  if (raw === cache.raw) return cache.v;
  let v: Stay | null = null;
  try {
    const o = raw ? JSON.parse(raw) : null;
    if (o && typeof o.name === "string" && o.name.trim() && Date.now() - Number(o.at || 0) < MAX_AGE) {
      v = { name: o.name.trim().slice(0, 120), zone: isZone(o.zone) ? o.zone : "", slug: typeof o.slug === "string" ? o.slug : undefined, place: isPlace(o.place) ? o.place : typeof o.slug === "string" ? "hotel" : undefined,
        id: typeof o.id === "string" ? o.id.slice(0, 80) : undefined, status: o.status === "check" ? "check" : undefined };
    }
  } catch { /* corrupted: ignore */ }
  cache = { raw, v };
  return v;
}

export function saveStay(s: Stay | null) {
  try {
    if (s && s.name.trim()) localStorage.setItem(KEY, JSON.stringify({ name: s.name.trim().slice(0, 120), zone: s.zone, slug: s.slug, place: s.place ?? (s.slug ? "hotel" : undefined), id: s.id, status: s.status, at: Date.now() }));
    else localStorage.removeItem(KEY);
  } catch { /* private mode */ }
  window.dispatchEvent(new Event(EVT));
}

const subscribe = (cb: () => void) => {
  window.addEventListener(EVT, cb);
  window.addEventListener("storage", cb);
  return () => { window.removeEventListener(EVT, cb); window.removeEventListener("storage", cb); };
};
export const useStay = () => useSyncExternalStore(subscribe, readStay, () => null);

/** The stay a booking may pre-fill: never a pending delivery check (outside the area or area unknown). */
export const bookableStay = () => { const s = readStay(); return s && s.status !== "check" ? s : null; };
