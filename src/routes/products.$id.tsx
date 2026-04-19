import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { nfcUrl as buildNfcUrl } from "@/lib/utils";
import { ProtectedShell } from "@/components/layout/ProtectedShell";
import { PageHeader } from "@/components/ui-kit";
import { getProduct, getProducer } from "@/lib/mock-data";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusBadge } from "@/components/StatusBadge";
import { StepIcon } from "@/components/StepIcon";
import { NfcChip } from "@/components/NfcChip";
import { MobileMockup } from "@/components/MobileMockup";
import { Pencil, Copy, Archive, Radio, MapPin, Calendar } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { format } from "date-fns";
import { toast } from "sonner";

export const Route = createFileRoute("/products/$id")({
  head: () => ({ meta: [{ title: "Produit — Naturalink" }] }),
  component: () => <ProtectedShell><ProductDetail /></ProtectedShell>,
});

function ProductDetail() {
  const { id } = useParams({ from: "/products/$id" });
  const p = getProduct(id);
  if (!p) return <div className="text-center py-20 text-muted-foreground">Produit introuvable. <Link to="/products" className="text-primary underline">Retour</Link></div>;
  const prod = getProducer(p.producerId);
  const nfcUrl = buildNfcUrl(p.nfcId);

  return (
    <>
      <PageHeader
        title={p.name}
        description={`${prod?.name} · ${p.region}`}
        actions={
          <>
            <Button variant="outline"><Pencil size={15} className="mr-1.5" />Modifier</Button>
            <Button variant="outline"><Copy size={15} className="mr-1.5" />Dupliquer</Button>
            <Button variant="outline" className="text-destructive hover:text-destructive"><Archive size={15} className="mr-1.5" />Archiver</Button>
            <Button asChild className="bg-primary hover:bg-primary/90 text-primary-foreground">
              <Link to="/products/$id/nfc" params={{ id: p.id }}><Radio size={15} className="mr-1.5" />Voir Lien NFC</Link>
            </Button>
          </>
        }
      />

      <div className="rounded-xl border bg-card overflow-hidden shadow-sm mb-6">
        <div className="grid md:grid-cols-2 gap-0">
          <img src={p.mainPhoto} alt={p.name} className="w-full h-72 md:h-full object-cover" />
          <div className="p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <StatusBadge status={p.status} />
                <NfcChip />
                <span className="text-xs px-2 py-0.5 rounded-full bg-muted">{p.category}</span>
              </div>
              <h2 className="mt-3 text-2xl font-bold">{p.name}</h2>
              <p className="text-sm text-muted-foreground mt-1">{p.shortDescription}</p>
            </div>
            <div className="grid grid-cols-3 gap-4 mt-6 text-sm">
              <Stat label="Scans" value={p.scans.toLocaleString("fr-FR")} icon={<Radio size={14} className="text-accent" />} />
              <Stat label="Région" value={p.region} icon={<MapPin size={14} className="text-secondary" />} />
              <Stat label="Modifié" value={format(new Date(p.updatedAt), "dd/MM/yyyy")} icon={<Calendar size={14} className="text-muted-foreground" />} />
            </div>
          </div>
        </div>
      </div>

      <Tabs defaultValue="info" className="space-y-4">
        <TabsList>
          <TabsTrigger value="info">Informations</TabsTrigger>
          <TabsTrigger value="timeline">Étapes ({p.steps.length})</TabsTrigger>
          <TabsTrigger value="nfc">Lien NFC</TabsTrigger>
          <TabsTrigger value="preview">Prévisualisation mobile</TabsTrigger>
        </TabsList>

        <TabsContent value="info">
          <div className="rounded-xl border bg-card p-6 shadow-sm space-y-4">
            <Section label="Description longue">{p.longDescription}</Section>
            <Section label="Producteur">{prod?.name} — {prod?.country}</Section>
            <Section label="Catégorie">{p.category}</Section>
            <Section label="Photos secondaires">
              <div className="flex gap-2 flex-wrap">
                {p.photos.length === 0 && <span className="text-muted-foreground text-sm">Aucune.</span>}
                {p.photos.map((ph, i) => <img key={i} src={ph} alt="" className="h-20 w-20 object-cover rounded-md border" />)}
              </div>
            </Section>
          </div>
        </TabsContent>

        <TabsContent value="timeline">
          <div className="rounded-xl border bg-card p-6 shadow-sm">
            <Timeline steps={p.steps} />
          </div>
          <div className="mt-3 text-right">
            <Button asChild variant="outline"><Link to="/products/$id/steps" params={{ id: p.id }}>Gérer les étapes →</Link></Button>
          </div>
        </TabsContent>

        <TabsContent value="nfc">
          <div className="rounded-xl border bg-card p-6 shadow-sm flex flex-col md:flex-row gap-8 items-center">
            <div className="p-4 bg-white rounded-xl border"><QRCodeSVG value={nfcUrl} size={180} level="H" fgColor="#1B5E20" /></div>
            <div className="flex-1 space-y-3">
              <p className="text-sm text-muted-foreground">URL NFC encodée dans le sticker :</p>
              <div className="font-mono text-sm text-accent-foreground bg-accent-soft border border-accent/30 px-3 py-2 rounded-lg break-all">{nfcUrl}</div>
              <Button onClick={() => { navigator.clipboard.writeText(nfcUrl); toast.success("Lien copié"); }}><Copy size={15} className="mr-1.5" />Copier le lien</Button>
              <Button asChild variant="outline" className="ml-2"><Link to="/products/$id/nfc" params={{ id: p.id }}>Page complète NFC →</Link></Button>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="preview">
          <div className="rounded-xl border bg-card p-6 shadow-sm flex justify-center">
            <MobileMockup product={p} />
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

export function Timeline({ steps }: { steps: { id: string; type: any; title: string; date: string; description: string; locationName: string; city: string; photos: string[] }[] }) {
  if (steps.length === 0) return <p className="text-sm text-muted-foreground">Aucune étape pour le moment.</p>;
  return (
    <ol className="relative border-l-2 border-border ml-5 space-y-6">
      {steps.map((s) => (
        <li key={s.id} className="pl-6 relative">
          <div className="absolute -left-[22px] top-0"><StepIcon type={s.type} size={40} /></div>
          <div className="rounded-lg border bg-background p-4">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div>
                <span className="text-[11px] uppercase tracking-wider font-semibold text-muted-foreground">{s.type}</span>
                <h4 className="font-semibold">{s.title}</h4>
              </div>
              <span className="text-xs text-muted-foreground">{s.date && format(new Date(s.date), "dd/MM/yyyy")}</span>
            </div>
            <p className="text-sm text-muted-foreground mt-1">{s.description}</p>
            {(s.locationName || s.city) && (
              <p className="text-xs text-muted-foreground mt-2 inline-flex items-center gap-1"><MapPin size={11} />{s.locationName}{s.city ? `, ${s.city}` : ""}</p>
            )}
            {s.photos.length > 0 && (
              <div className="mt-3 flex gap-2 flex-wrap">
                {s.photos.map((ph, i) => <img key={i} src={ph} alt="" className="h-16 w-16 object-cover rounded-md border" />)}
              </div>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
