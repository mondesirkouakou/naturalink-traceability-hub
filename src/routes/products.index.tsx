import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ProtectedShell } from "@/components/layout/ProtectedShell";
import { PageHeader, EmptyState } from "@/components/ui-kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { StatusBadge } from "@/components/StatusBadge";
import { NfcChip } from "@/components/NfcChip";
import {
  Plus, Search, LayoutGrid, List, MoreHorizontal, Eye, Pencil, Archive, Radio, Package, Loader2, Trash2,
} from "lucide-react";
import { listProducts, deleteProduct } from "@/lib/api/products";
import { useAuth } from "@/lib/auth";
import { useMemo, useState } from "react";
import { format } from "date-fns";
import { toast } from "sonner";
import type { ProductCategory, ProductStatus } from "@/lib/database.types";

const CATEGORIES: ProductCategory[] = ["cacao", "café", "fruits", "légumes", "épices", "autre"];

export const Route = createFileRoute("/products/")({
  head: () => ({ meta: [{ title: "Produits — Naturalink" }] }),
  component: () => <ProtectedShell><ProductsPage /></ProtectedShell>,
});

function ProductsPage() {
  const [view, setView] = useState<"grid" | "table">("grid");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"all" | ProductStatus>("all");
  const [category, setCategory] = useState<"all" | ProductCategory>("all");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { user } = useAuth();
  const isSuperAdmin = user?.role === "Super Admin";
  const qc = useQueryClient();

  const { data: products = [], isLoading } = useQuery({
    queryKey: ["products"],
    queryFn: () => listProducts(),
  });

  const deleteMut = useMutation({
    mutationFn: deleteProduct,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
      toast.success("Produit supprimé");
      setDeleteId(null);
    },
    onError: (e: any) => toast.error(e.message),
  });

  const filtered = useMemo(() => products.filter((p) =>
    (status === "all" || p.status === status) &&
    (category === "all" || p.category === category) &&
    (p.name.toLowerCase().includes(q.toLowerCase()) ||
      ((p as { producers?: { name?: string } }).producers?.name ?? "").toLowerCase().includes(q.toLowerCase()))
  ), [products, q, status, category]);

  if (isLoading) {
    return (
      <ProtectedShell>
        <div className="flex items-center justify-center h-64 text-muted-foreground gap-2">
          <Loader2 size={18} className="animate-spin" /> Chargement des produits…
        </div>
      </ProtectedShell>
    );
  }

  return (
    <>
      <PageHeader
        title="Produits"
        description={`${products.length} produits référencés sur Naturalink.`}
        actions={
          <Button asChild className="bg-primary hover:bg-primary/90 text-primary-foreground">
            <Link to="/products/new"><Plus size={16} className="mr-1.5" />Nouveau Produit</Link>
          </Button>
        }
      />

      <div className="rounded-xl border bg-card shadow-sm">
        <div className="p-4 border-b flex flex-col lg:flex-row gap-3 lg:items-center">
          <div className="relative flex-1 max-w-md">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un produit ou un producteur…" className="pl-9" />
          </div>
          <div className="flex gap-2 flex-wrap">
            <Select value={status} onValueChange={(v) => setStatus(v as typeof status)}>
              <SelectTrigger className="w-40"><SelectValue placeholder="Statut" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous statuts</SelectItem>
                <SelectItem value="active">Actif</SelectItem>
                <SelectItem value="draft">Brouillon</SelectItem>
                <SelectItem value="archived">Archivé</SelectItem>
              </SelectContent>
            </Select>
            <Select value={category} onValueChange={(v) => setCategory(v as typeof category)}>
              <SelectTrigger className="w-40"><SelectValue placeholder="Catégorie" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes catégories</SelectItem>
                {CATEGORIES.map((c) => <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>)}
              </SelectContent>
            </Select>
            <div className="ml-auto flex border rounded-md overflow-hidden">
              <button onClick={() => setView("grid")}
                className={`px-2.5 py-2 ${view === "grid" ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}><LayoutGrid size={15} /></button>
              <button onClick={() => setView("table")}
                className={`px-2.5 py-2 ${view === "table" ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}><List size={15} /></button>
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState icon={<Package size={28} />} title="Aucun produit"
              description="Ajustez vos filtres ou créez un premier produit."
              action={<Button asChild className="bg-primary hover:bg-primary/90 text-primary-foreground"><Link to="/products/new"><Plus size={16} className="mr-1.5" />Nouveau Produit</Link></Button>}
            />
          </div>
        ) : view === "grid" ? (
          <div className="p-4 grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map((p) => {
              const producerName = (p as { producers?: { name?: string } }).producers?.name;
              return (
                <div key={p.id} className="group rounded-xl border bg-card overflow-hidden shadow-sm hover:shadow-md hover:border-primary/30 transition">
                  <Link to="/products/$id" params={{ id: p.id }} className="block aspect-video overflow-hidden bg-muted">
                    {p.main_photo_url ? (
                      <img src={p.main_photo_url} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition" />
                    ) : (
                      <div className="w-full h-full grid place-items-center text-muted-foreground"><Package size={32} /></div>
                    )}
                  </Link>
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <Link to="/products/$id" params={{ id: p.id }} className="font-semibold text-sm hover:text-primary line-clamp-1">{p.name}</Link>
                      <StatusBadge status={p.status} />
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{producerName}</p>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-xs text-muted-foreground inline-flex items-center gap-1">
                        <Radio size={11} className="text-accent" />{p.scan_count} scans
                      </span>
                      <div className="flex items-center gap-1">
                        <NfcChip />
                        {isSuperAdmin && (
                          <button
                            onClick={(e) => { e.preventDefault(); setDeleteId(p.id); }}
                            className="ml-1 h-6 w-6 rounded grid place-items-center text-destructive hover:bg-destructive/10 transition"
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">Photo</TableHead>
                <TableHead>Nom</TableHead>
                <TableHead>Producteur</TableHead>
                <TableHead>Catégorie</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Scans</TableHead>
                <TableHead>Modifié</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((p) => {
                const producerName = (p as { producers?: { name?: string } }).producers?.name;
                return (
                  <TableRow key={p.id}>
                    <TableCell>
                      <div className="h-10 w-12 rounded overflow-hidden bg-muted grid place-items-center">
                        {p.main_photo_url
                          ? <img src={p.main_photo_url} alt={p.name} className="w-full h-full object-cover" />
                          : <Package size={16} className="text-muted-foreground" />
                        }
                      </div>
                    </TableCell>
                    <TableCell>
                      <Link to="/products/$id" params={{ id: p.id }} className="font-medium hover:text-primary">{p.name}</Link>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{producerName}</TableCell>
                    <TableCell><span className="text-xs px-2 py-0.5 rounded-full bg-muted capitalize">{p.category}</span></TableCell>
                    <TableCell><StatusBadge status={p.status} /></TableCell>
                    <TableCell className="font-medium">{p.scan_count}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">{format(new Date(p.updated_at), "dd/MM/yyyy")}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreHorizontal size={16} /></Button></DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild><Link to="/products/$id" params={{ id: p.id }}><Eye size={14} className="mr-2" />Voir</Link></DropdownMenuItem>
                          <DropdownMenuItem asChild><Link to="/products/$id" params={{ id: p.id }}><Pencil size={14} className="mr-2" />Modifier</Link></DropdownMenuItem>
                          <DropdownMenuItem asChild><Link to="/products/$id/nfc" params={{ id: p.id }}><Radio size={14} className="mr-2" />Lien NFC</Link></DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive"><Archive size={14} className="mr-2" />Archiver</DropdownMenuItem>
                          {isSuperAdmin && (
                            <>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="text-destructive focus:text-destructive"
                                onClick={() => setDeleteId(p.id)}
                              >
                                <Trash2 size={14} className="mr-2" />Supprimer définitivement
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer ce produit ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. Le produit, ses étapes et son lien NFC seront définitivement supprimés.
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
