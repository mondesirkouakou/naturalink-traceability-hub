import { createFileRoute, Link } from "@tanstack/react-router";
import { nfcUrl } from "@/lib/utils";
import { ProtectedShell } from "@/components/layout/ProtectedShell";
import { PageHeader } from "@/components/ui-kit";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Copy, Eye, Trash2, Loader2 } from "lucide-react";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { StatusBadge } from "@/components/StatusBadge";
import { NfcChip } from "@/components/NfcChip";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { listProducts, deleteProduct } from "@/lib/api/products";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/nfc")({
  head: () => ({ meta: [{ title: "Liens NFC — Naturalink" }] }),
  component: () => <ProtectedShell><NfcIndex /></ProtectedShell>,
});

function NfcIndex() {
  const [q, setQ] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { user } = useAuth();
  const isSuperAdmin = user?.role === "Super Admin";
  const qc = useQueryClient();

  const { data: allProducts = [] } = useQuery({
    queryKey: ["products"],
    queryFn: () => listProducts(),
  });

  const deleteMut = useMutation({
    mutationFn: deleteProduct,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      toast.success("Lien NFC et produit supprimés");
      setDeleteId(null);
    },
    onError: (e: any) => toast.error(e.message),
  });

  const filtered = useMemo(() => allProducts.filter((p) =>
    p.name.toLowerCase().includes(q.toLowerCase()) || p.id.includes(q)
  ), [allProducts, q]);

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
              const url = nfcUrl(p.id);
              const producerName = (p as any).producers?.name ?? "—";
              return (
                <TableRow key={p.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {p.main_photo_url && <img src={p.main_photo_url} alt="" className="h-8 w-10 object-cover rounded" />}
                      <Link to="/products/$id" params={{ id: p.id }} className="font-medium hover:text-primary">{p.name}</Link>
                      <NfcChip />
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">{producerName}</TableCell>
                  <TableCell className="font-mono text-xs">{p.id.slice(0, 8)}…{p.id.slice(-4)}</TableCell>
                  <TableCell><StatusBadge status={p.status} /></TableCell>
                  <TableCell className="font-medium">{p.scan_count}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => { navigator.clipboard.writeText(url); toast.success("Lien copié"); }}><Copy size={15} /></Button>
                    <Button asChild variant="ghost" size="icon"><Link to="/products/$id/nfc" params={{ id: p.id }}><Eye size={15} /></Link></Button>
                    {isSuperAdmin && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                        onClick={() => setDeleteId(p.id)}
                      >
                        <Trash2 size={15} />
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer ce lien NFC ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. Le lien NFC et le produit associé seront définitivement supprimés.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => deleteId && deleteMut.mutate(deleteId)}
            >
              {deleteMut.isPending ? <Loader2 size={14} className="animate-spin mr-1" /> : null}
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
