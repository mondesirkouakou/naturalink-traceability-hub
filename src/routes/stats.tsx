import { createFileRoute } from "@tanstack/react-router";
import { ProtectedShell } from "@/components/layout/ProtectedShell";
import { PageHeader, StatCard } from "@/components/ui-kit";
import { scanTrend30d, topScannedProducts, recentScans, getProduct, getProducer, totalStats } from "@/lib/mock-data";
import { Radio, Globe, Smartphone, TrendingUp } from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid,
  BarChart, Bar, PieChart, Pie, Cell, Legend,
} from "recharts";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { format } from "date-fns";

export const Route = createFileRoute("/stats")({
  head: () => ({ meta: [{ title: "Statistiques — Naturalink" }] }),
  component: () => <ProtectedShell requiredRole="Super Admin"><StatsPage /></ProtectedShell>,
});

function StatsPage() {
  const byCountry = recentScans.reduce<Record<string, number>>((acc, s) => { acc[s.country] = (acc[s.country] ?? 0) + 1; return acc; }, {});
  const countryData = Object.entries(byCountry).map(([name, value]) => ({ name, value }));
  const deviceData = [
    { name: "iOS", value: recentScans.filter((s) => s.device === "iOS").length },
    { name: "Android", value: recentScans.filter((s) => s.device === "Android").length },
  ];
  const COLORS = ["var(--primary)", "var(--secondary)", "var(--accent)", "var(--chart-4)", "var(--chart-5)", "var(--muted-foreground)"];

  return (
    <>
      <PageHeader title="Statistiques" description="Analyse approfondie de l'activité NFC." />

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total scans" value={totalStats.totalScans.toLocaleString("fr-FR")} icon={<Radio size={20} />} accent="accent" />
        <StatCard label="Pays uniques" value={Object.keys(byCountry).length} icon={<Globe size={20} />} accent="primary" />
        <StatCard label="iOS" value={deviceData[0].value} icon={<Smartphone size={20} />} accent="secondary" />
        <StatCard label="Croissance" value="+18,2 %" icon={<TrendingUp size={20} />} accent="chart" trend={{ value: "vs 30j précédents", up: true }} />
      </div>

      <div className="grid lg:grid-cols-3 gap-4 mb-6">
        <div className="lg:col-span-2 rounded-xl border bg-card p-5 shadow-sm">
          <h3 className="font-semibold mb-4">Scans cumulés (30 jours)</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={scanTrend30d}>
                <defs>
                  <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                <Area type="monotone" dataKey="scans" stroke="var(--primary)" strokeWidth={2.5} fill="url(#g1)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <h3 className="font-semibold mb-4">Répartition par appareil</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={deviceData} cx="50%" cy="50%" innerRadius={50} outerRadius={90} dataKey="value" paddingAngle={3}>
                  {deviceData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4 mb-6">
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <h3 className="font-semibold mb-4">Top produits scannés</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topScannedProducts} layout="vertical" margin={{ left: 0, right: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} />
                <YAxis dataKey="name" type="category" width={120} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="scans" fill="var(--secondary)" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <h3 className="font-semibold mb-4">Scans par pays</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={countryData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="value" fill="var(--accent)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="rounded-xl border bg-card shadow-sm">
        <div className="p-5 border-b"><h3 className="font-semibold">Tous les scans récents</h3></div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Produit</TableHead>
              <TableHead>Producteur</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Pays</TableHead>
              <TableHead>Appareil</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {recentScans.map((s) => {
              const p = getProduct(s.productId);
              return (
                <TableRow key={s.id}>
                  <TableCell className="font-medium">{p?.name}</TableCell>
                  <TableCell className="text-muted-foreground">{p && getProducer(p.producerId)?.name}</TableCell>
                  <TableCell className="text-muted-foreground">{format(new Date(s.date), "dd/MM/yyyy HH:mm")}</TableCell>
                  <TableCell>{s.country}</TableCell>
                  <TableCell><span className="text-xs px-2 py-0.5 rounded-full bg-muted">{s.device}</span></TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
