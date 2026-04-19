import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getProduct, publishProduct, archiveProduct } from "@/lib/api/products";
import { listSteps } from "@/lib/api/steps";
import { PageHeader } from "@/components/ui-kit";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusBadge } from "@/components/StatusBadge";
import { StepIcon } from "@/components/StepIcon";
import { NfcChip } from "@/components/NfcChip";
import { Pencil, Copy, Archive, Radio, MapPin, Calendar, CheckCircle, Loader2 } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { format } from "date-fns";
import { toast } from "sonner";

export const Route = createFileRoute("/products/$id/")({
  head: () => ({ meta: [{ title: "Produit — Naturalink" }] }),
  component: ProductDetail,
});

function ProductDetail() {
  const { id } = useParams({ from: "/products/$id/" });
  const qc = useQueryClient();

  const { data: product, isLoading, isError } = useQuery({
    queryKey: ["product", id],
    queryFn: () => getProduct(id),
  });

  const { data: steps = [] } = useQuery({
    queryKey: ["steps", id],
    queryFn: () => listSteps(id),
    enabled: !!id,
  });

  const publishMut = useMutation({
    mutationFn: () => publishProduct(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["product", id] }); toast.success("Produit publié"); },
  });

  const archiveMut = useMutation({
    mutationFn: () => archiveProduct(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["product", id] }); toast.success("Produit archivé"); },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 size={28} className="animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="text-center py-20 text-muted-foreground">
        Produit introuvable. <Link to="/products" className="text-primary underline">Retour</Link>
      </div>
    );
  }

  const producer = product.producers as any;
  const nfcLink = product.nfc_url ?? "";

  return (
    <>
      <PageHeader
        title={product.name}
        description={`${producer?.name ?? "—"} · ${product.region}`}
        actions={
          <>
            <Button asChild variant="outline">
              <Link to="/products/$id/nfc" params={{ id }}><Radio size={15} className="mr-1.5" />Lien NFC</Link>
            </Button>
            {product.status !== "active" && (
              <Button onClick={() => publishMut.mutate()} disabled={publishMut.isPending}
                className="bg-primary hover:bg-primary/90 text-primary-foreground">
                <CheckCircle size={15} className="mr-1.5" />Publier
              </Button>
            )}
            {product.status === "active" && (
              <Button variant="outline" onClick={() => archiveMut.mutate()} disabled={archiveMut.isPending}
                className="text-destructive hover:text-destructive">
                <Archive size={15} className="mr-1.5" />Archiver
              </Button>
            )}
          </>
        }
      />

      <div className="rounded-xl border bg-card overflow-hidden shadow-sm mb-6">
        <div className="grid md:grid-cols-2 gap-0">
          {product.main_photo_url ? (
            <img src={product.main_photo_url} alt={product.name} className="w-full h-72 md:h-full object-cover" />
          ) : (
            <div className="w-full h-72 md:h-full bg-muted flex items-center justify-center text-muted-foreground text-sm">
              Aucune photo
            </div>
          )}
          <div className="p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <StatusBadge status={product.status} />
                <NfcChip />
                <span className="text-xs px-2 py-0.5 rounded-full bg-muted">{product.category}</span>
              </div>
              <h2 className="mt-3 text-2xl font-bold">{product.name}</h2>
              <p className="text-sm text-muted-foreground mt-1">{product.short_description}</p>
            </div>
            <div className="grid grid-cols-3 gap-4 mt-6 text-sm">
              <Stat label="Scans" value={(product.scan_count ?? 0).toLocaleString("fr-FR")} icon={<Radio size={14} className="text-accent" />} />
              <Stat label="Région" value={product.region} icon={<MapPin size={14} className="text-secondary" />} />
              <Stat label="Modifié" value={format(new Date(product.updated_at), "dd/MM/yyyy")} icon={<Calendar size={14} className="text-muted-foreground" />} />
            </div>
          </div>
        </div>
      </div>

      <Tabs defaultValue="info" className="space-y-4">
        <TabsList>
          <TabsTrigger value="info">Informations</TabsTrigger>
          <TabsTrigger value="timeline">Étapes ({steps.length})</TabsTrigger>
          <TabsTrigger value="nfc">Lien NFC</TabsTrigger>
        </TabsList>

        <TabsContent value="info">
          <div className="rounded-xl border bg-card p-6 shadow-sm space-y-4">
            <Section label="Description longue">{product.long_description ?? <span className="text-muted-foreground">—</span>}</Section>
            <Section label="Producteur">{producer?.name} — {producer?.country}</Section>
            <Section label="Catégorie">{product.category}</Section>
            <Section label="Pays">{product.country}</Section>
          </div>
        </TabsContent>

        <TabsContent value="timeline">
          <div className="rounded-xl border bg-card p-6 shadow-sm">
            {steps.length === 0 ? (
              <p className="text-sm text-muted-foreground">Aucune étape pour le moment.</p>
            ) : (
              <ol className="relative border-l-2 border-border ml-5 space-y-6">
                {steps.map((s) => (
                  <li key={s.id} className="pl-6 relative">
                    <div className="absolute -left-[22px] top-0">
                      <StepIcon type={s.step_type} size={40} />
                    </div>
                    <div className="rounded-lg border bg-background p-4">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div>
                          <span className="text-[11px] uppercase tracking-wider font-semibold text-muted-foreground">{s.step_type}</span>
                          <h4 className="font-semibold">{s.title}</h4>
                        </div>
                        {s.step_date && (
                          <span className="text-xs text-muted-foreground">
                            {format(new Date(s.step_date), "dd/MM/yyyy")}
                          </span>
                        )}
                      </div>
                      {s.description && <p className="text-sm text-muted-foreground mt-1">{s.description}</p>}
                      {(s.location_name || s.location_city) && (
                        <p className="text-xs text-muted-foreground mt-2 inline-flex items-center gap-1">
                          <MapPin size={11} />{s.location_name}{s.location_city ? `, ${s.location_city}` : ""}
                        </p>
                      )}
                      {s.photos?.length > 0 && (
                        <div className="mt-3 flex gap-2 flex-wrap">
                          {s.photos.map((ph, i) => <img key={i} src={ph} alt="" className="h-16 w-16 object-cover rounded-md border" />)}
                        </div>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </div>
          <div className="mt-3 text-right">
            <Button asChild variant="outline">
              <Link to="/products/$id/steps" params={{ id }}>Gérer les étapes →</Link>
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="nfc">
          <div className="rounded-xl border bg-card p-6 shadow-sm flex flex-col md:flex-row gap-8 items-center">
            {nfcLink ? (
              <>
                <div className="p-4 bg-white rounded-xl border">
                  <QRCodeSVG value={nfcLink} size={180} level="H" fgColor="#1B5E20" />
                </div>
                <div className="flex-1 space-y-3">
                  <p className="text-sm text-muted-foreground">URL NFC encodée dans le sticker :</p>
                  <div className="font-mono text-sm bg-muted border px-3 py-2 rounded-lg break-all">{nfcLink}</div>
                  <Button onClick={() => { navigator.clipboard.writeText(nfcLink); toast.success("Lien copié"); }}>
                    <Copy size={15} className="mr-1.5" />Copier le lien
                  </Button>
                  <Button asChild variant="outline" className="ml-2">
                    <Link to="/products/$id/nfc" params={{ id }}>Page complète NFC →</Link>
                  </Button>
                </div>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">Aucun lien NFC généré pour ce produit.</p>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </>
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <h4 className="text-xs uppercase tracking-wider font-medium text-muted-foreground">{label}</h4>
      <div className="mt-1 text-sm">{children}</div>
    </div>
  );
}

function Stat({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="rounded-lg bg-muted/40 p-3">
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">{icon}{label}</div>
      <p className="mt-1 font-semibold">{value}</p>
    </div>
  );
}
