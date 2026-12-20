"use client";
import AdminShell from "@/components/AdminShell";
import PieChart from "@/components/PieChart";
import { useCities, useEnquiries, useProperties } from "@/lib/store";

export default function Dashboard() {
  const cities = useCities(); const props = useProperties(); const enq = useEnquiries();
  const cards = [["Properties", props.length], ["Available", props.filter((p) => p.availability_status === "available").length], ["Enquiries", enq.length], ["New enquiries", enq.filter((e) => e.status === "new").length]];
  return (
    <AdminShell title="Dashboard">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{cards.map(([k, v]) => <div key={k} className="card p-5"><div className="text-sm text-slate-500">{k}</div><div className="mt-1 text-3xl font-bold text-brand-700">{v}</div></div>)}</div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="card p-5"><h2 className="mb-4 font-semibold">Properties by city</h2>
          <PieChart data={cities.map((c) => ({ label: c.name, value: props.filter((p) => p.city_id === c.id).length }))} /></div>
        <div className="card p-5"><h2 className="mb-4 font-semibold">Enquiries by city</h2>
          <PieChart data={cities.map((c) => ({ label: c.name, value: enq.filter((e) => e.interested_city_id === c.id).length }))} /></div>
        <div className="card p-5"><h2 className="mb-4 font-semibold">Enquiry status</h2>
          <PieChart data={(["new", "contacted", "closed"] as const).map((s) => ({ label: s[0].toUpperCase() + s.slice(1), value: enq.filter((e) => e.status === s).length }))} /></div>
        <div className="card p-5"><h2 className="mb-4 font-semibold">Property availability</h2>
          <PieChart data={(["available", "sold", "rented"] as const).map((s) => ({ label: s[0].toUpperCase() + s.slice(1), value: props.filter((p) => p.availability_status === s).length }))} /></div>
      </div>
    </AdminShell>
  );
}
