export type PropertyType = "apartment" | "villa" | "plot" | "commercial";
export type Availability = "available" | "sold" | "rented";
export type Intent = "buy" | "rent" | "invest";

export interface City { id: number; name: string; slug: string; intro_text: string; is_active: boolean; }
export interface Property {
  id: number; title: string; description: string; city_id: number; locality: string; address: string;
  price: number; listing: "sale" | "rent"; property_type: PropertyType; category: "residential" | "commercial";
  bedrooms: number; bathrooms: number; built_up_area: number; amenities: string[];
  availability_status: Availability; is_published: boolean; images: string[]; videos?: string[]; created_at: string;
}
export type EnquiryStatus = "new" | "contacted" | "closed";
export interface Enquiry {
  id: number; customer_name: string; phone: string; email: string; interested_city_id: number | null;
  interested_property_id: number | null; budget_min?: number; budget_max?: number;
  source: "chatbot" | "form" | "whatsapp"; status: EnquiryStatus; follow_up_notes: string; created_at: string;
}
