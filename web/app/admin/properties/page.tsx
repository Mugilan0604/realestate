"use client";
import { useState } from "react";
import AdminShell from "@/components/AdminShell";
import { db, inr, useCities, useProperties } from "@/lib/store";
import type { Property } from "@/lib/types";

const blank = (city_id: number): Property => ({ id: 0, title: "", description: "", city_id, locality: "", address: "", price: 0, listing: "sale", property_type: "apartment", category: "residential",
  bedrooms: 2, bathrooms: 2, built_up_area: 1000, amenities: [], availability_status: "available", is_published: true, images: ["https://picsum.photos/seed/new/800/560"], created_at: new Date().toISOString() });

export default function Properties() {
  const props = useProperties(); const cities = useCities();
  const [edit, setEdit] = useState<Property | null>(null); const [cityF, setCityF] = useState(0);
  const save = (p: Property) => {
    const row = { ...p, category: p.property_type === "commercial" ? "commercial" as const : "residential" as const };
    db.saveProperties(p.id ? props.map((x) => (x.id === p.id ? row : x)) : [{ ...row, id: Math.max(0, ...props.map((x) => x.id)) + 1 }, ...props]);
    setEdit(null);
  };
  const list = props.filter((p) => !cityF || p.city_id === cityF);
  const F = (k: keyof Property, label: string, type = "text") => (
    <label className="text-sm"><span className="text-slate-500">{label}</span>
      <input required={k === "title" || k === "price"} type={type} className="input mt-1" value={String(edit![k] ?? "")} onChange={(e) => setEdit({ ...edit!, [k]: type === "number" ? +e.target.value : e.target.value })} /></label>);
  return (
    <AdminShell title="Properties">
      <div className="mb-4 flex justify-between gap-3">
        <select className="input !w-48" value={cityF} onChange={(e) => setCityF(+e.target.value)}><option value={0}>All cities</option>{cities.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <button className="btn" onClick={() => setEdit(blank(cities[0]?.id ?? 1))}>+ Add property</button>
      </div>
      <div className="card overflow-hidden"><table className="w-full text-left text-sm">
        <thead className="bg-slate-100 text-xs uppercase text-slate-500"><tr><th className="p-3">Title</th><th>City</th><th>Price</th><th>Status</th><th>Published</th><th></th></tr></thead>
        <tbody>{list.map((p) => (
          <tr key={p.id} className="border-t">
            <td className="p-3"><div className="font-medium">{p.title}</div><div className="text-xs text-slate-500">{p.locality}</div></td>
            <td>{cities.find((c) => c.id === p.city_id)?.name}</td><td>{inr(p.price)}</td><td className="capitalize">{p.availability_status}</td><td>{p.is_published ? "Yes" : "No"}</td>
            <td className="space-x-3 whitespace-nowrap pr-3 text-right"><button className="text-brand-600 hover:underline" onClick={() => setEdit(p)}>Edit</button>
              <button className="text-red-600 hover:underline" onClick={() => confirm(`Delete "${p.title}"?`) && db.saveProperties(props.filter((x) => x.id !== p.id))}>Delete</button></td>
          </tr>))}</tbody></table></div>
      {edit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
          <form className="card grid max-h-[90vh] w-full max-w-2xl grid-cols-2 gap-3 overflow-y-auto p-6" onSubmit={(e) => { e.preventDefault(); save(edit); }}>
            <h2 className="col-span-2 text-lg font-semibold">{edit.id ? "Edit" : "New"} property</h2>
            <div className="col-span-2">{F("title", "Title")}</div>
            <label className="text-sm"><span className="text-slate-500">City</span><select className="input mt-1" value={edit.city_id} onChange={(e) => setEdit({ ...edit, city_id: +e.target.value })}>{cities.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
            {F("locality", "Locality")}
            <div className="col-span-2">{F("address", "Address")}</div>
            {F("price", "Price (₹)", "number")}
            <label className="text-sm"><span className="text-slate-500">Listing</span><select className="input mt-1" value={edit.listing} onChange={(e) => setEdit({ ...edit, listing: e.target.value as Property["listing"] })}><option value="sale">Sale</option><option value="rent">Rent</option></select></label>
            <label className="text-sm"><span className="text-slate-500">Type</span><select className="input mt-1" value={edit.property_type} onChange={(e) => setEdit({ ...edit, property_type: e.target.value as Property["property_type"] })}><option>apartment</option><option>villa</option><option>plot</option><option>commercial</option></select></label>
            <label className="text-sm"><span className="text-slate-500">Status</span><select className="input mt-1" value={edit.availability_status} onChange={(e) => setEdit({ ...edit, availability_status: e.target.value as Property["availability_status"] })}><option>available</option><option>sold</option><option>rented</option></select></label>
            {F("bedrooms", "Bedrooms", "number")}{F("bathrooms", "Bathrooms", "number")}{F("built_up_area", "Built-up area (sq ft)", "number")}
            <label className="col-span-2 text-sm"><span className="text-slate-500">Description</span><textarea className="input mt-1" rows={3} value={edit.description} onChange={(e) => setEdit({ ...edit, description: e.target.value })} /></label>
            <label className="col-span-2 flex items-center gap-2 text-sm"><input type="checkbox" checked={edit.is_published} onChange={(e) => setEdit({ ...edit, is_published: e.target.checked })} /> Published</label>
            <div className="col-span-2 flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={() => setEdit(null)}>Cancel</button><button className="btn">Save</button></div>
          </form>
        </div>)}
    </AdminShell>
  );
}
