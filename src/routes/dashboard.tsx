import { createFileRoute, Link } from "@tanstack/react-router";
import { ProtectedShell } from "@/components/layout/ProtectedShell";
import { PageHeader, StatCard } from "@/components/ui-kit";
import { Button } from "@/components/ui/button";
import { Package, Sprout, Radio, TrendingUp, Plus, ArrowUpRight } from "lucide-react";
import {
  totalStats, scanTrend30d, topScannedProducts, recentScans, getProduct, getProducer,
} from "@/lib/mock-data";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid,
  BarChart, Bar,
} from "recharts";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Tableau de bord — Naturalink" }] }),
  component: () => <ProtectedShell><Dashboard /></ProtectedShell>,
});

function Dashboard() {
  return (
    <>
      <PageHeader
        title="Tableau de bord"
        description="Vue d'ensemble de l'activité de traçabilité Naturalink."
        actions={
          <>
            <Button asChild variant="outline" className="border-primary/30 text-primary hover:bg-primary-soft">
              <Link to="/producers/new"><Plus size={16} className="mr-1.5" />Nouveau Producteur</Link>
            </Button>
            <Button asChild className="bg-primary hover:bg-primary/90 text-primary-foreground">
              <Link to="/products/new"><Plus size={16} className="mr-1.5" />Nouveau Produit</Link>
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard label="Produits actifs" value={totalStats.activeProducts} icon={<Package size={20} />} accent="primary" />
        <StatCard label="Producteurs" value={totalStats.totalProducers} icon={<Sprout size={20} />} accent="secondary" />
        <StatCard label="Total Scans" value={totalStats.totalScans.toLocaleString("fr-FR")} icon={<Radio size={20} />} accent="accent" />
        <StatCard label="Scans ce mois" value={totalStats.scansThisMonth.toLocaleString("fr-FR")} icon={<TrendingUp size={20} />} accent="chart" trend={{ value: "+12,4 % vs mois précédent", up: true }} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <div className="lg:col-span-2 rounded-xl border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold">Évolution des scans</h3>
              <p className="text-xs text-muted-foreground">30 derniers jours</p>
            </div>
            <span className="nfc-chip">Live</span>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={scanTrend30d} margin={{ top: 10, right: 12, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }}
                  labelStyle={{ color: "var(--muted-foreground)" }}
                />
                <Line
                  type="monotone" dataKey="scans"
                  stroke="var(--primary)" strokeWidth={2.5}
                  dot={{ r: 3, fill: "var(--accent)", strokeWidth: 0 }}
                  activeDot={{ r: 5, fill: "var(--accent)" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border bg-card p-5 shadow-sm">
          <h3 className="font-semibold mb-1">Top 5 produits scannés</h3>
          <p className="text-xs text-muted-foreground mb-4">Tous les temps</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topScannedProducts} layout="vertical" margin={{ top: 0, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} />
                <YAxis dataKey="name" type="category" width={110} tick={{ fontSize: 11, fill: "var(--foreground)" }} tickLine={false} axisLine={false} />
                <Tooltip
                  cursor={{ fill: "color-mix(in oklab, var(--primary) 8%, transparent)" }}
                  contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }}
                />
                <Bar dataKey="scans" fill="var(--primary)" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="rounded-xl border bg-card shadow-sm">
        <div className="p-5 border-b flex items-center justify-between">
          <div>
            <h3 className="font-semibold">Derniers scans NFC</h3>
            <p className="text-xs text-muted-foreground">Activité en temps réel des consommateurs.</p>
          </div>
          <Button asChild variant="ghost" size="sm" className="text-primary">
            <Link to="/stats">Tout voir <ArrowUpRight size={14} className="ml-1" /></Link>
          </Button>
        </div>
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
            {recentScans.slice(0, 8).map((s) => {
              const p = getProduct(s.productId);
              const prod = p && getProducer(p.producerId);
              return (
                <TableRow key={s.id}>
                  <TableCell className="font-medium">{p?.name}</TableCell>
                  <TableCell className="text-muted-foreground">{prod?.name}</TableCell>
                  <TableCell className="text-muted-foreground">{format(new Date(s.date), "dd/MM/yyyy HH:mm", { locale: fr })}</TableCell>
                  <TableCell>{s.country}</TableCell>
                  <TableCell>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-muted">{s.device}</span>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
