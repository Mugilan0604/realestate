import type { City, Enquiry, Property, PropertyType } from "./types";

const SAMPLE_VIDEO = "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"; // placeholder walkthrough

export const seedCities: City[] = [
  { id: 1, name: "Mumbai", slug: "mumbai", is_active: true, intro_text: "India's financial capital — sea-facing apartments, premium towers and thriving commercial hubs." },
  { id: 2, name: "Bengaluru", slug: "bengaluru", is_active: true, intro_text: "The Silicon Valley of India — tech-corridor homes, gated villas and fast-growing neighbourhoods." },
  { id: 3, name: "Hyderabad", slug: "hyderabad", is_active: true, intro_text: "Hitech City, Gachibowli and beyond — spacious homes with strong appreciation." },
  { id: 4, name: "Chennai", slug: "chennai", is_active: true, intro_text: "A coastal metro with IT corridors, heritage localities and affordable plots." },
];

const localities: Record<number, string[]> = {
  1: ["Bandra West", "Andheri East", "Powai", "Thane West"],
  2: ["Whitefield", "Koramangala", "Sarjapur Road", "HSR Layout"],
  3: ["Gachibowli", "Kondapur", "Madhapur", "Kokapet"],
  4: ["OMR", "Adyar", "Velachery", "Porur"],
};
const base: Record<number, number> = { 1: 1.6, 2: 1.0, 3: 0.85, 4: 0.75 };
const types: PropertyType[] = ["apartment", "apartment", "villa", "apartment", "plot", "commercial", "apartment", "villa"];
const amenityPool = ["Swimming pool", "Gym", "Covered parking", "24x7 security", "Clubhouse", "Power backup", "Children's play area", "Garden"];

export const seedProperties: Property[] = [];
let id = 1;
for (const c of seedCities) {
  types.forEach((t, i) => {
    const loc = localities[c.id][i % 4];
    const rent = i === 1 || i === 6;
    const beds = t === "plot" || t === "commercial" ? 0 : t === "villa" ? 4 : [2, 3, 1, 3][i % 4];
    const area = t === "plot" ? 2400 : t === "commercial" ? 1800 : t === "villa" ? 3200 : 650 + beds * 380;
    const price = rent
      ? Math.round((25000 + beds * 14000) * base[c.id] / 1000) * 1000
      : Math.round((t === "plot" ? 6500000 : t === "villa" ? 22000000 : t === "commercial" ? 18000000 : 4500000 + beds * 3800000) * base[c.id] / 100000) * 100000;
    const label = t[0].toUpperCase() + t.slice(1);
    seedProperties.push({
      id: id, title: `${beds ? beds + " BHK " : ""}${label} in ${loc}`,
      description: `A well-located ${t} in ${loc}, ${c.name}, close to schools, transit and daily conveniences. Ideal for ${rent ? "tenants" : "buyers and investors"} looking for value and connectivity.`,
      city_id: c.id, locality: loc, address: `${10 + i * 7}, Main Road, ${loc}, ${c.name}`, price,
      listing: rent ? "rent" : "sale", property_type: t, category: t === "commercial" ? "commercial" : "residential",
      bedrooms: beds, bathrooms: beds ? Math.max(1, beds - (beds > 2 ? 0 : 1) + 1) : 1, built_up_area: area,
      amenities: amenityPool.slice(i % 3, (i % 3) + 4), availability_status: id % 11 === 0 ? "sold" : "available",
      is_published: true, images: [1, 2, 3].map((n) => `https://picsum.photos/seed/re${id}-${n}/800/560`),
      videos: i % 3 === 0 ? [SAMPLE_VIDEO] : [],
      created_at: new Date(2026, 10, 1 + (id % 28)).toISOString(),
    });
    id++;
  });
}

export const seedEnquiries: Enquiry[] = [
  { id: 1, customer_name: "Aarav Mehta", phone: "+91 98200 11122", email: "aarav@example.com", interested_city_id: 1, interested_property_id: 1, source: "form", status: "new", follow_up_notes: "", created_at: new Date(2026, 11, 14).toISOString() },
  { id: 2, customer_name: "Priya Nair", phone: "+91 98450 33344", email: "priya@example.com", interested_city_id: 2, interested_property_id: null, budget_max: 9000000, source: "chatbot", status: "contacted", follow_up_notes: "Prefers Whitefield, call after 6pm.", created_at: new Date(2026, 11, 16).toISOString() },
  { id: 3, customer_name: "Rohit Reddy", phone: "+91 99890 55566", email: "rohit@example.com", interested_city_id: 3, interested_property_id: 17, source: "whatsapp", status: "closed", follow_up_notes: "Booked site visit, closed.", created_at: new Date(2026, 11, 10).toISOString() },
];
