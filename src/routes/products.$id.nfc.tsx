import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { nfcUrl } from "@/lib/utils";
import { ProtectedShell } from "@/components/layout/ProtectedShell";
import { PageHeader } from "@/components/ui-kit";
import { getProduct, getProducer } from "@/lib/mock-data";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/StatusBadge";
import { QRCodeSVG } from "qrcode.react";
import { Copy, Download, RefreshCw, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { v4 as uuid } from "uuid";
import { format } from "date-fns";

export const Route = createFileRoute("/products/$id/nfc")({
  head: () => ({ meta: [{ title: "Lien NFC — Naturalink" }] }),
  component: () => <ProtectedShell><NfcPage /></ProtectedShell>,
});

function NfcPage() {
  const { id } = useParams({ from: "/products/$id/nfc" });
  const p = getProduct(id);
  const prod = p && getProducer(p.producerId);
  const [currentId, setCurrentId] = useState(p?.nfcId ?? "");
  const [history, setHistory] = useState<{ id: string; date: string; status: "Actif" | "Désactivé" }[]>([
    { id: p?.nfcId ?? "", date: p?.createdAt ?? "", status: "Actif" },
  ]);

  if (!p) return <div className="text-center py-20 text-muted-foreground">Produit introuvable.</div>;
  const url = nfcUrl(currentId);

  const copy = () => { navigator.clipboard.writeText(url); toast.success("Lien copié"); };
  const download = () => {
    const svg = document.querySelector("#qr-big svg");
    if (!svg) return;
    const blob = new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
    a.download = `naturalink-${currentId}.svg`; a.click();
    toast.success("QR Code téléchargé");
  };
  const regenerate = () => {
    const newId = uuid();
    setHistory((h) => [{ id: currentId, date: new Date().toISOString(), status: "Désactivé" }, ...h.map((x) => ({ ...x, status: "Désactivé" as const }))]);
    setHistory((h) => [{ id: newId, date: new Date().toISOString(), status: "Actif" }, ...h]);
    setCurrentId(newId);
    toast.success("Nouveau lien NFC généré");
  };

  return (
    <>
      <PageHeader
        title="Lien NFC"
        description={<><Link to="/products/$id" params={{ id: p.id }} className="hover:underline">{p.name}</Link></> as any}
      />

      <div className="rounded-xl border bg-card p-6 shadow-sm mb-6">
        <div className="flex flex-col md:flex-row gap-6 items-start">
          <img src={p.mainPhoto} alt="" className="w-32 h-32 object-cover rounded-lg border" />
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg font-bold">{p.name}</h2>
              <StatusBadge status={p.status} />
            </div>
            <p className="text-sm text-muted-foreground">{prod?.name} · {p.region}</p>
            <p className="text-sm mt-2 text-muted-foreground">{p.shortDescription}</p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border bg-card p-6 md:p-8 shadow-sm flex flex-col md:flex-row items-center gap-8">
        <div id="qr-big" className="p-5 bg-white rounded-xl border shadow-sm">
          <QRCodeSVG value={url} size={240} level="H" fgColor="#1B5E20" />
        </div>
        <div className="flex-1 space-y-4 w-full">
          <div>
            <p className="text-xs uppercase tracking-wider text-muted-foreground">URL NFC</p>
            <div className="mt-2 font-mono text-base text-accent-foreground bg-accent-soft border border-accent/30 px-4 py-3 rounded-lg break-all">{url}</div>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Button onClick={copy} variant="outline"><Copy size={15} className="mr-1.5" />Copier le lien</Button>
            <Button onClick={download} className="bg-primary hover:bg-primary/90 text-primary-foreground"><Download size={15} className="mr-1.5" />Télécharger QR Code (SVG)</Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" className="text-destructive hover:text-destructive"><RefreshCw size={15} className="mr-1.5" />Régénérer le lien</Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle className="flex items-center gap-2"><AlertTriangle size={18} className="text-destructive" />Régénérer le lien NFC ?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Cette action désactivera l'ancien lien. Les stickers déjà encodés cesseront de fonctionner.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Annuler</AlertDialogCancel>
                  <AlertDialogAction onClick={regenerate} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Confirmer</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-xl border bg-card shadow-sm">
        <div className="p-5 border-b"><h3 className="font-semibold">Historique des liens</h3></div>
        <Table>
          <TableHeader>
            <TableRow><TableHead>UUID</TableHead><TableHead>Date</TableHead><TableHead>Statut</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            {history.map((h, i) => (
              <TableRow key={i}>
                <TableCell className="font-mono text-xs">{h.id}</TableCell>
                <TableCell className="text-sm text-muted-foreground">{h.date && format(new Date(h.date), "dd/MM/yyyy HH:mm")}</TableCell>
                <TableCell>
                  {h.status === "Actif"
                    ? <Badge className="bg-success text-success-foreground">Actif</Badge>
                    : <Badge variant="outline" className="text-muted-foreground">Désactivé</Badge>}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
