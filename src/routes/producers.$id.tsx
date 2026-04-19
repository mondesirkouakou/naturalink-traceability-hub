import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { ProtectedShell } from "@/components/layout/ProtectedShell";
import { PageHeader } from "@/components/ui-kit";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getProducer, updateProducer } from "@/lib/api/producers";
import { MapPin, Mail, Phone, Calendar, Package, Save } from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid,
} from "recharts";

export const Route = createFileRoute("/producers/$id")({
  head: () => ({ meta: [{ title: "Producteur — Naturalink" }] }),
  component: () => <ProtectedShell><ProducerDetail /></ProtectedShell>,
});

function ProducerDetail() {
  const { id } = useParams({ from: "/producers/$id" });
  const queryClient = useQueryClient();
  
  const { data, isLoading } = useQuery({
    queryKey: ["producer", id],
    queryFn: () => getProducer(id),
  });

  const updateMutation = useMutation({
    mutationFn: (payload: any) => updateProducer(id, payload),
    onSuccess: () => {
      toast.success("Informations mises à jour avec succès !");
      queryClient.invalidateQueries({ queryKey: ["producer", id] });
      queryClient.invalidateQueries({ queryKey: ["producers"] });
    },
    onError: (err: any) => {
      toast.error(err.message || "Erreur lors de la mise à jour");
    }
  });

  const handleUpdate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payload = {
      name: fd.get("name") as string,
      cooperative: fd.get("cooperative") as string || null,
      contact_email: fd.get("contact_email") as string || null,
      contact_phone: fd.get("contact_phone") as string || null,
      country: fd.get("country") as string,
      region: fd.get("region") as string,
      city: fd.get("city") as string || null,
      description: fd.get("description") as string || null,
    };
    updateMutation.mutate(payload);
  };

  const p = data as any;

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-40 text-muted-foreground gap-2">
        <Loader2 size={18} className="animate-spin" /> Chargement…
      </div>
    );
  }

  if (!p) {
    return (
      <div className="text-center py-20">
        <p className="text-muted-foreground">Producteur introuvable.</p>
        <Button asChild variant="link"><Link to="/producers">Retour</Link></Button>
      </div>
    );
  }
  
  const items = p.products || [];

  return (
    <>
      <PageHeader
        title={p.name}
        description={`${p.region} · ${p.country}`}
      />

      <div className="rounded-xl border bg-card p-6 shadow-sm flex flex-col md:flex-row gap-6 mb-6">
        <Avatar className="h-24 w-24">
          <AvatarImage src={p.photo_url || undefined} />
          <AvatarFallback className="text-2xl">{p.name[0]?.toUpperCase()}</AvatarFallback>
        </Avatar>
        <div className="flex-1 space-y-3">
          <div>
            <h2 className="text-xl font-bold">{p.name}</h2>
            <div className="flex flex-wrap gap-2 mt-1.5">
              <Badge variant="outline" className="border-primary/30 text-primary"><MapPin size={11} className="mr-1" />{p.city}, {p.country}</Badge>
              <Badge variant="outline" className="border-secondary/40 text-secondary">{items.length} produits</Badge>
              <Badge variant="outline"><Calendar size={11} className="mr-1" />Depuis {new Date(p.created_at).getFullYear()}</Badge>
            </div>
          </div>
          <p className="text-sm text-muted-foreground max-w-2xl">{p.description}</p>
          <div className="flex flex-wrap gap-4 text-sm pt-1">
            <span className="inline-flex items-center gap-1.5 text-muted-foreground font-medium"><Phone size={14} className="text-primary" />{p.contact_phone || "Non renseigné"}</span>
          </div>
        </div>
      </div>

      <Tabs defaultValue="info" className="space-y-4">
        <TabsList>
          <TabsTrigger value="info">Informations</TabsTrigger>
          <TabsTrigger value="products">Ses produits ({items.length})</TabsTrigger>
          <TabsTrigger value="stats">Statistiques</TabsTrigger>
        </TabsList>

        <TabsContent value="info">
          <form onSubmit={handleUpdate} className="rounded-xl border bg-card p-5 shadow-sm space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Nom"><Input name="name" defaultValue={p.name} required /></Field>
              <Field label="Coopérative"><Input name="cooperative" defaultValue={p.cooperative || ""} /></Field>
              <Field label="Téléphone mobile (Contact principal)"><Input name="contact_phone" defaultValue={p.contact_phone || ""} placeholder="Ex. +225 07..." /></Field>
              <Field label="Pays"><Input name="country" defaultValue={p.country} required /></Field>
              <Field label="Région"><Input name="region" defaultValue={p.region} required /></Field>
              <Field label="Ville"><Input name="city" defaultValue={p.city || ""} /></Field>
              <div className="sm:col-span-2">
                <Label className="text-sm">Description</Label>
                <Textarea name="description" defaultValue={p.description || ""} rows={3} />
              </div>
            </div>
            <div className="flex justify-end pt-2">
               <Button type="submit" disabled={updateMutation.isPending} className="bg-primary hover:bg-primary/90 text-primary-foreground text-sm">
                 {updateMutation.isPending ? <Loader2 size={16} className="mr-1.5 animate-spin"/> : <Save size={16} className="mr-1.5" />}
                 Enregistrer les modifications
               </Button>
            </div>
          </form>
        </TabsContent>

        <TabsContent value="products">
          {items.length === 0 ? (
            <div className="rounded-xl border bg-card p-10 text-center text-muted-foreground">Aucun produit pour ce producteur.</div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {items.map((it: any) => (
                <Link to="/products/$id" params={{ id: it.id }} key={it.id}
                  className="rounded-xl border bg-card overflow-hidden shadow-sm hover:shadow-md hover:border-primary/30 transition group">
                  <div className="aspect-video overflow-hidden">
                    <img src={it.main_photo_url || ""} alt={it.name} className="w-full h-full object-cover group-hover:scale-105 transition" />
                  </div>
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-semibold text-sm">{it.name}</h4>
                      <StatusBadge status={it.status as any} />
                    </div>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{it.short_description || ""}</p>
                    <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                      <span>{it.scan_count || 0} scans</span>
                      <span className="inline-flex items-center gap-1"><Package size={11} />{it.category}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="stats">
          <div className="rounded-xl border bg-card p-5 shadow-sm">
            <h3 className="font-semibold mb-4">Évolution des scans des produits</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={[]}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                  <Line type="monotone" dataKey="scans" stroke="var(--secondary)" strokeWidth={2.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm">{label}</Label>
      {children}
    </div>
  );
}
