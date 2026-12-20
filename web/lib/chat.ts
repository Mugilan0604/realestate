// Rule-based slot-filling FSM from the plan. `ChatEngine` is the swap point for a real LLM adapter.
import type { Intent, Property, PropertyType, City } from "./types";
import { inr } from "./store";

export type State = "ASK_CITY" | "ASK_INTENT" | "ASK_TYPE" | "ASK_BUDGET" | "ASK_BEDROOMS" | "ASK_LOCALITY" | "SHOW_RESULTS" | "NO_RESULTS" | "ENQUIRY_NAME" | "ENQUIRY_PHONE" | "DONE";
export interface Slots { city?: City; intent?: Intent; type?: PropertyType | "any"; budget?: number; bedrooms?: number | "any"; locality?: string | "any"; name?: string; }
export interface Session { state: State; slots: Slots; results: Property[]; }
export interface BotReply { text: string; chips?: string[]; results?: Property[]; enquiry?: { name: string; phone: string; city?: City }; }
export interface ChatEngine { start(): { session: Session; reply: BotReply }; respond(s: Session, text: string): { session: Session; reply: BotReply }; }

const typeWords: Record<string, PropertyType> = { apartment: "apartment", flat: "apartment", villa: "villa", house: "villa", plot: "plot", land: "plot", commercial: "commercial", office: "commercial", shop: "commercial" };

function parseBudget(t: string): number | undefined {
  const m = t.toLowerCase().replace(/,/g, "").match(/(\d+(\.\d+)?)\s*(cr|crore|l|lac|lakh|lakhs|k)?/);
  if (!m) return undefined;
  const n = parseFloat(m[1]); const u = m[3];
  if (u?.startsWith("cr")) return n * 1e7;
  if (u === "l" || u?.startsWith("lac") || u?.startsWith("lakh")) return n * 1e5;
  if (u === "k") return n * 1e3;
  return n;
}

export function createEngine(getCities: () => City[], getProps: () => Property[]): ChatEngine {
  const search = (s: Slots) => getProps().filter((p) =>
    p.is_published && p.availability_status === "available" && p.city_id === s.city!.id &&
    (s.intent === "rent" ? p.listing === "rent" : p.listing === "sale") &&
    (!s.type || s.type === "any" || p.property_type === s.type) &&
    (s.budget ? p.price <= s.budget : true) &&
    (!s.bedrooms || s.bedrooms === "any" || p.bedrooms >= s.bedrooms) &&
    (!s.locality || s.locality === "any" || p.locality.toLowerCase().includes(s.locality.toLowerCase())));

  const ask = (state: State, s: Slots): BotReply => {
    switch (state) {
      case "ASK_CITY": return { text: "Which city are you interested in?", chips: getCities().filter((c) => c.is_active).map((c) => c.name) };
      case "ASK_INTENT": return { text: `Great — ${s.city!.name}! Are you looking to buy, rent or invest?`, chips: ["Buy", "Rent", "Invest"] };
      case "ASK_TYPE": return { text: "What type of property?", chips: ["Apartment", "Villa", "Plot", "Commercial", "Any"] };
      case "ASK_BUDGET": return { text: s.intent === "rent" ? "What's your monthly budget? (e.g. 50k)" : "What's your maximum budget? (e.g. 80 L or 1.5 Cr)" };
      case "ASK_BEDROOMS": return { text: "How many bedrooms (minimum)?", chips: ["1", "2", "3", "4", "Any"] };
      case "ASK_LOCALITY": return { text: "Any preferred locality? (optional)", chips: ["Any"] };
      default: return { text: "" };
    }
  };

  const doSearch = (s: Session): { session: Session; reply: BotReply } => {
    const results = search(s.slots).slice(0, 4);
    if (!results.length) return { session: { ...s, state: "NO_RESULTS", results }, reply: { text: "I couldn't find an exact match. Want me to relax a filter?", chips: ["Remove locality", "Raise budget 25%", "Start over"] } };
    return { session: { ...s, state: "SHOW_RESULTS", results }, reply: { text: `I found ${results.length} matching propert${results.length > 1 ? "ies" : "y"}:`, results, chips: ["Enquire now", "Start over"] } };
  };

  const start = () => ({ session: { state: "ASK_CITY" as State, slots: {}, results: [] }, reply: { ...ask("ASK_CITY", {}), text: "Hi! 👋 I'm your property assistant. Which city are you interested in?" } });

  return {
    start,
    respond(s, text) {
      const t = text.trim(); const low = t.toLowerCase();
      if (low === "start over" || low === "restart") return start();
      const slots = { ...s.slots };
      let next: State | null = null;
      switch (s.state) {
        case "ASK_CITY": {
          const c = getCities().find((c) => low.includes(c.name.toLowerCase()));
          if (!c) return { session: s, reply: { text: "Sorry, I didn't catch the city. Please pick one:", chips: ask("ASK_CITY", slots).chips } };
          slots.city = c; next = "ASK_INTENT"; break;
        }
        case "ASK_INTENT": {
          const i: Intent | undefined = low.includes("rent") ? "rent" : low.includes("invest") ? "invest" : low.includes("buy") || low.includes("purchase") ? "buy" : undefined;
          if (!i) return { session: s, reply: { text: "Please choose buy, rent or invest.", chips: ["Buy", "Rent", "Invest"] } };
          slots.intent = i; next = "ASK_TYPE"; break;
        }
        case "ASK_TYPE": {
          const k = Object.keys(typeWords).find((k) => low.includes(k));
          if (!k && !low.includes("any")) return { session: s, reply: { text: "Pick a type — apartment, villa, plot or commercial (or any).", chips: ask("ASK_TYPE", slots).chips } };
          slots.type = k ? typeWords[k] : "any"; next = "ASK_BUDGET"; break;
        }
        case "ASK_BUDGET": {
          let b = parseBudget(t);
          if (b === undefined) return { session: s, reply: { text: "Please give a number, like 50k, 80 L or 1.5 Cr." } };
          if (!/[a-z]/i.test(t) && slots.intent !== "rent" && b < 1e5) b *= 1e5; // bare "80" => 80 lakh
          slots.budget = b; next = slots.type === "plot" || slots.type === "commercial" ? "ASK_LOCALITY" : "ASK_BEDROOMS"; break;
        }
        case "ASK_BEDROOMS": {
          const n = parseInt(low); slots.bedrooms = isNaN(n) ? "any" : n; next = "ASK_LOCALITY"; break;
        }
        case "ASK_LOCALITY": { slots.locality = low === "any" || low === "no" || low === "skip" ? "any" : t; return doSearch({ ...s, slots }); }
        case "NO_RESULTS": {
          if (low.includes("locality")) slots.locality = "any"; else if (low.includes("budget") && slots.budget) slots.budget *= 1.25; else return start();
          return doSearch({ ...s, slots });
        }
        case "SHOW_RESULTS": {
          if (low.includes("enquir") || low.includes("yes")) return { session: { ...s, state: "ENQUIRY_NAME" }, reply: { text: "Happy to connect you with an agent. What's your name?" } };
          return { session: s, reply: { text: "Tap 'Enquire now' to talk to an agent, or start over.", chips: ["Enquire now", "Start over"] } };
        }
        case "ENQUIRY_NAME": return { session: { ...s, state: "ENQUIRY_PHONE", slots: { ...slots, name: t } }, reply: { text: `Thanks ${t}! What's the best phone number to reach you?` } };
        case "ENQUIRY_PHONE": {
          if (t.replace(/\D/g, "").length < 7) return { session: s, reply: { text: "That doesn't look like a valid phone number — please try again." } };
          return { session: { ...s, state: "DONE" }, reply: { text: "✅ Your enquiry is submitted. Our agent will contact you shortly!", chips: ["Start over"], enquiry: { name: slots.name!, phone: t, city: slots.city } } };
        }
        case "DONE": return start();
      }
      return { session: { ...s, state: next!, slots }, reply: ask(next!, slots) };
    },
  };
}
export { inr };
