import { createFileRoute, Link } from "@tanstack/react-router";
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
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Plus, Search, Sprout, Eye, Pencil, MapPin, Loader2, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { format } from "date-fns";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { listProducers, deleteProducer } from "@/lib/api/producers";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";
import type { Producer } from "@/lib/database.types";

export const Route = createFileRoute("/producers/")({
  head: () => ({ meta: [{ title: "Producteurs — Naturalink" }] }),
  component: () => <ProtectedShell><ProducersPage /></ProtectedShell>,
});

function ProducersPage() {
  const { data: rawProducers, isLoading } = useQuery({
    queryKey: ["producers"],
    queryFn: listProducers,
  });

  const dbProducers = (rawProducers || []) as any[];

  const [q, setQ] = useState("");
  const [country, setCountry] = useState<string>("all");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { user } = useAuth();
  const isSuperAdmin = user?.role === "Super Admin";
  const qc = useQueryClient();

  const deleteMut = useMutation({
    mutationFn: deleteProducer,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["producers"] });
      toast.success("Producteur supprimé");
      setDeleteId(null);
    },
    onError: (e: any) => toast.error(e.message),
  });

  const countries = useMemo(() => ["all", ...Array.from(new Set(dbProducers.map((p) => p.country)))], [dbProducers]);
  const filtered = useMemo(() =>
    dbProducers.filter((p) =>
      (country === "all" || p.country === country) &&
      (
        (p.name || "").toLowerCase().includes(q.toLowerCase()) || 
        (p.region || "").toLowerCase().includes(q.toLowerCase()) ||
        (p.cooperative || "").toLowerCase().includes(q.toLowerCase())
      )
    ), [q, country, dbProducers]);

  return (
    <>
      <PageHeader
        title="Producteurs"
        description={`${dbProducers.length} producteurs partenaires Naturalink.`}
        actions={
          <Button asChild className="bg-primary hover:bg-primary/90 text-primary-foreground">
            <Link to="/producers/new"><Plus size={16} className="mr-1.5" />Nouveau Producteur</Link>
          </Button>
        }
      />

      <div className="rounded-xl border bg-card shadow-sm">
        <div className="p-4 border-b flex flex-col md:flex-row gap-3 md:items-center">
          <div className="relative flex-1 max-w-md">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un producteur ou une région…" className="pl-9" />
          </div>
          <Select value={country} onValueChange={setCountry}>
            <SelectTrigger className="w-full md:w-56"><SelectValue placeholder="Pays" /></SelectTrigger>
            <SelectContent>
              {countries.map((c) => <SelectItem key={c} value={c}>{c === "all" ? "Tous les pays" : c}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center h-40 text-muted-foreground gap-2">
            <Loader2 size={18} className="animate-spin" /> Chargement…
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState icon={<Sprout size={28} />} title="Aucun producteur trouvé" description="Essayez un autre filtre ou créez un nouveau producteur." />
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">Photo</TableHead>
                <TableHead>Nom</TableHead>
                <TableHead>Région</TableHead>
                <TableHead>Pays</TableHead>
                <TableHead>Produits</TableHead>
                <TableHead>Inscription</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((p) => (
                <TableRow key={p.id} className="group">
                  <TableCell>
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={p.photo_url || undefined} />
                      <AvatarFallback>{p.name[0]?.toUpperCase()}</AvatarFallback>
                    </Avatar>
                  </TableCell>
                  <TableCell>
                    <Link to="/producers/$id" params={{ id: p.id }} className="font-medium hover:text-primary">
                      {p.name}
                    </Link>
                    {p.cooperative && (
                      <p className="text-xs font-semibold text-secondary">{p.cooperative}</p>
                    )}
                    <p className="text-xs text-muted-foreground line-clamp-1 max-w-xs">{p.description}</p>
                  </TableCell>
                  <TableCell>
                    <span className="inline-flex items-center gap-1 text-sm">
                      <MapPin size={12} className="text-accent" />{p.region}
                    </span>
                  </TableCell>
                  <TableCell><Badge variant="outline" className="border-primary/30 text-primary">{p.country}</Badge></TableCell>
                  <TableCell>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-secondary/15 text-secondary">
                      {p.products?.length || 0}
                    </span>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">{format(new Date(p.created_at), "dd/MM/yyyy")}</TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex gap-1 opacity-70 group-hover:opacity-100 transition">
                      <Button asChild variant="ghost" size="icon"><Link to="/producers/$id" params={{ id: p.id }}><Eye size={15} /></Link></Button>
                      <Button asChild variant="ghost" size="icon"><Link to="/producers/$id" params={{ id: p.id }}><Pencil size={15} /></Link></Button>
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
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer ce producteur ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. Le producteur et tous ses produits associés seront définitivement supprimés.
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
