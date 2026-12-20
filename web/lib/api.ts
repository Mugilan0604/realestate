// Typed client for the FastAPI backend from the architecture plan. Not used by the demo UI until
// NEXT_PUBLIC_API_URL is set; the endpoints mirror the "API surface" table.
import type { City, Enquiry, Property } from "./types";
const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
async function req<T>(path: string, init?: RequestInit): Promise<T> {
  const r = await fetch(BASE + path, { headers: { "Content-Type": "application/json" }, ...init });
  if (!r.ok) throw new Error(`${r.status} ${path}`);
  return r.json();
}
export const api = {
  cities: () => req<City[]>("/cities"),
  properties: (slug: string, qs = "") => req<Property[]>(`/cities/${slug}/properties${qs}`),
  property: (id: number) => req<Property>(`/properties/${id}`),
  createEnquiry: (e: Partial<Enquiry>) => req<Enquiry>("/enquiries", { method: "POST", body: JSON.stringify(e) }),
  chat: (session: string, text: string) => req<{ reply: string }>("/chat/message", { method: "POST", body: JSON.stringify({ session, text }) }),
  login: (email: string, password: string) => req<{ access_token: string }>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
};
