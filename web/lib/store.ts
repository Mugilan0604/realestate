"use client";
// Data access for the demo. If NEXT_PUBLIC_API_URL is set it should call the FastAPI backend
// (see lib/api.ts); otherwise it reads seed data + localStorage overrides so the UI runs standalone.
import { useEffect, useState } from "react";
import type { City, Enquiry, Property } from "./types";
import { seedCities, seedEnquiries, seedProperties } from "./seed";

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try { const v = localStorage.getItem(key); return v ? (JSON.parse(v) as T) : fallback; } catch { return fallback; }
}
function write<T>(key: string, v: T) { localStorage.setItem(key, JSON.stringify(v)); window.dispatchEvent(new Event("re-store")); }

export const db = {
  cities: () => read<City[]>("re_cities", seedCities),
  properties: () => read<Property[]>("re_props", seedProperties),
  enquiries: () => read<Enquiry[]>("re_enq", seedEnquiries),
  saveCities: (v: City[]) => write("re_cities", v),
  saveProperties: (v: Property[]) => write("re_props", v),
  saveEnquiries: (v: Enquiry[]) => write("re_enq", v),
  addEnquiry(e: Omit<Enquiry, "id" | "status" | "follow_up_notes" | "created_at">) {
    const all = db.enquiries();
    const row: Enquiry = { ...e, id: Math.max(0, ...all.map((x) => x.id)) + 1, status: "new", follow_up_notes: "", created_at: new Date().toISOString() };
    db.saveEnquiries([row, ...all]);
    return row;
  },
};

/** Re-renders when the store changes. Starts from seed (SSR-safe) then hydrates from localStorage. */
export function useStore<T>(get: () => T, initial: T): T {
  const [v, setV] = useState<T>(initial);
  useEffect(() => {
    const sync = () => setV(get());
    sync();
    window.addEventListener("re-store", sync);
    return () => window.removeEventListener("re-store", sync);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return v;
}
export const useCities = () => useStore(db.cities, seedCities);
export const useProperties = () => useStore(db.properties, seedProperties);
export const useEnquiries = () => useStore(db.enquiries, seedEnquiries);

export const inr = (n: number) =>
  n >= 10000000 ? `₹${(n / 10000000).toFixed(2)} Cr` : n >= 100000 ? `₹${(n / 100000).toFixed(1)} L` : `₹${n.toLocaleString("en-IN")}`;

// Demo admin auth (replace with POST /auth/login -> JWT when the backend is available)
export const auth = {
  login(email: string, pw: string) {
    if (email === "admin@demo.com" && pw === "admin123") { sessionStorage.setItem("re_admin", "demo-jwt"); return true; }
    return false;
  },
  logout() { sessionStorage.removeItem("re_admin"); },
  isIn: () => typeof window !== "undefined" && !!sessionStorage.getItem("re_admin"),
};
