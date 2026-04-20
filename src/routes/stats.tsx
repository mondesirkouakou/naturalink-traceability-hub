import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ProtectedShell } from "@/components/layout/ProtectedShell";
import { PageHeader, StatCard } from "@/components/ui-kit";
import { getScanTrend, getRecentScans } from "@/lib/api/scans";
import { getDashboardStats } from "@/lib/api/products";
import { Radio, Globe, Smartphone, TrendingUp, Loader2 } from "lucide-react";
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

const COLORS = ["var(--primary)", "var(--secondary)", "var(--accent)", "var(--chart-4)", "var(--chart-5)"];

function StatsPage() {
  const { data: stats, isLoading: loadingStats } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: getDashboardStats,
  });

  const { data: trend = [], isLoading: loadingTrend } = useQuery({
    queryKey: ["scan-trend-30d"],
    queryFn: () => getScanTrend(undefined, 30),
  });

  const { data: recentScans = [], isLoading: loadingScans } = useQuery({
    queryKey: ["recent-scans"],
    queryFn: () => getRecentScans(50),
  });

  const isLoading = loadingStats || loadingTrend || loadingScans;

  // Répartition par appareil
  const deviceMap = recentScans.reduce<Record<string, number>>((acc, s) => {
    const d = (s as any).device_type ?? "unknown";
    acc[d] = (acc[d] ?? 0) + 1;
    return acc;
  }, {});
  const deviceData = Object.entries(deviceMap).map(([name, value]) => ({ name, value }));

  // Répartition par pays
  const countryMap = recentScans.reduce<Record<string, number>>((acc, s) => {
    const c = (s as any).country_code ?? "—";
    acc[c] = (acc[c] ?? 0) + 1;
    return acc;
  }, {});
  const countryData = Object.entries(countryMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([name, value]) => ({ name, value }));

  const uniqueCountries = Object.keys(countryMap).filter((c) => c !== "—").length;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 size={28} className="animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <>
      <PageHeader title="Statistiques" description="Analyse approfondie de l'activité NFC." />

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard
          label="Total scans"
          value={(stats?.totalScans ?? 0).toLocaleString("fr-FR")}
          icon={<Radio size={20} />}
          accent="accent"
        />
        <StatCard
          label="Pays uniques"
          value={uniqueCountries || "—"}
          icon={<Globe size={20} />}
          accent="primary"
        />
        <StatCard
          label="Ce mois-ci"
          value={(stats?.scansThisMonth ?? 0).toLocaleString("fr-FR")}
          icon={<Smartphone size={20} />}
          accent="secondary"
        />
        <StatCard
          label="Produits actifs"
          value={stats?.activeProducts ?? 0}
          icon={<TrendingUp size={20} />}
          accent="chart"
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-4 mb-6">
        <div className="lg:col-span-2 rounded-xl border bg-card p-5 shadow-sm">
          <h3 className="font-semibold mb-4">Scans (30 derniers jours)</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend}>
                <defs>
                  <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                <Area type="monotone" dataKey="scans" stroke="var(--primary)" strokeWidth={2.5} fill="url(#g1)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <h3 className="font-semibold mb-4">Répartition par appareil</h3>
          <div className="h-72">
            {deviceData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={deviceData} cx="50%" cy="50%" innerRadius={50} outerRadius={90} dataKey="value" paddingAngle={3}>
                    {deviceData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-muted-foreground">Aucun scan enregistré</div>
            )}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4 mb-6">
        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <h3 className="font-semibold mb-4">Top produits scannés</h3>
          <div className="h-72">
            {(stats?.topProducts ?? []).length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats?.topProducts} layout="vertical" margin={{ left: 0, right: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} allowDecimals={false} />
                  <YAxis dataKey="name" type="category" width={120} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                  <Bar dataKey="scans" fill="var(--secondary)" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-muted-foreground">Aucun scan enregistré</div>
            )}
          </div>
        </div>

        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <h3 className="font-semibold mb-4">Scans par pays</h3>
          <div className="h-72">
            {countryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={countryData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                  <Bar dataKey="value" fill="var(--accent)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-muted-foreground">Données pays non disponibles</div>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-xl border bg-card shadow-sm">
        <div className="p-5 border-b"><h3 className="font-semibold">Scans récents</h3></div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Produit</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Pays</TableHead>
              <TableHead>Appareil</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {recentScans.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                  Aucun scan enregistré pour l'instant
                </TableCell>
              </TableRow>
            ) : recentScans.map((s: any) => (
              <TableRow key={s.id}>
                <TableCell className="font-medium">{s.products?.name ?? "—"}</TableCell>
                <TableCell className="text-muted-foreground">
                  {s.scanned_at ? format(new Date(s.scanned_at), "dd/MM/yyyy HH:mm") : "—"}
                </TableCell>
                <TableCell>{s.country_code ?? "—"}</TableCell>
                <TableCell>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-muted">{s.device_type ?? "—"}</span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
