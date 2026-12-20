"use client";
import AdminShell from "@/components/AdminShell";
import { useCities, useEnquiries, useProperties } from "@/lib/store";

export default function Dashboard() {
  const cities = useCities(); const props = useProperties(); const enq = useEnquiries();
  const cards = [["Properties", props.length], ["Available", props.filter((p) => p.availability_status === "available").length], ["Enquiries", enq.length], ["New enquiries", enq.filter((e) => e.status === "new").length]];
  const max = Math.max(1, ...cities.map((c) => props.filter((p) => p.city_id === c.id).length));
  return (
    <AdminShell title="Dashboard">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{cards.map(([k, v]) => <div key={k} className="card p-5"><div className="text-sm text-slate-500">{k}</div><div className="mt-1 text-3xl font-bold text-brand-700">{v}</div></div>)}</div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="card p-5"><h2 className="mb-4 font-semibold">Properties by city</h2>
          {cities.map((c) => { const n = props.filter((p) => p.city_id === c.id).length; return (
            <div key={c.id} className="mb-3"><div className="flex justify-between text-sm"><span>{c.name}</span><span>{n}</span></div><div className="h-2 rounded bg-slate-100"><div className="h-2 rounded bg-brand-500" style={{ width: `${(n / max) * 100}%` }} /></div></div>); })}
        </div>
        <div className="card p-5"><h2 className="mb-4 font-semibold">Enquiries by city</h2>
          {cities.map((c) => <div key={c.id} className="flex justify-between border-b py-2 text-sm last:border-0"><span>{c.name}</span><span className="font-medium">{enq.filter((e) => e.interested_city_id === c.id).length}</span></div>)}
        </div>
      </div>
    </AdminShell>
  );
}
