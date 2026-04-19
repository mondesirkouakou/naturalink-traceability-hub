import { createFileRoute, Link } from "@tanstack/react-router";
import { nfcUrl } from "@/lib/utils";
import { ProtectedShell } from "@/components/layout/ProtectedShell";
import { PageHeader } from "@/components/ui-kit";
import { products, getProducer } from "@/lib/mock-data";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Copy, Eye } from "lucide-react";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { StatusBadge } from "@/components/StatusBadge";
import { NfcChip } from "@/components/NfcChip";
import { useMemo, useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/nfc")({
  head: () => ({ meta: [{ title: "Liens NFC — Naturalink" }] }),
  component: () => <ProtectedShell><NfcIndex /></ProtectedShell>,
});

function NfcIndex() {
  const [q, setQ] = useState("");
  const filtered = useMemo(() => products.filter((p) =>
    p.name.toLowerCase().includes(q.toLowerCase()) || p.nfcId.includes(q)
  ), [q]);

  return (
    <>
      <PageHeader title="Liens NFC" description="Gérez les liens NFC de tous vos produits." />

      <div className="rounded-xl border bg-card shadow-sm">
        <div className="p-4 border-b">
          <div className="relative max-w-md">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher par produit ou UUID…" className="pl-9" />
          </div>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Produit</TableHead>
              <TableHead>Producteur</TableHead>
              <TableHead>UUID NFC</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead>Scans</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((p) => {
              const url = nfcUrl(p.nfcId);
              return (
                <TableRow key={p.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <img src={p.mainPhoto} alt="" className="h-8 w-10 object-cover rounded" />
                      <Link to="/products/$id" params={{ id: p.id }} className="font-medium hover:text-primary">{p.name}</Link>
                      <NfcChip />
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">{getProducer(p.producerId)?.name}</TableCell>
                  <TableCell className="font-mono text-xs">{p.nfcId.slice(0, 8)}…{p.nfcId.slice(-4)}</TableCell>
                  <TableCell><StatusBadge status={p.status} /></TableCell>
                  <TableCell className="font-medium">{p.scans}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => { navigator.clipboard.writeText(url); toast.success("Lien copié"); }}><Copy size={15} /></Button>
                    <Button asChild variant="ghost" size="icon"><Link to="/products/$id/nfc" params={{ id: p.id }}><Eye size={15} /></Link></Button>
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
