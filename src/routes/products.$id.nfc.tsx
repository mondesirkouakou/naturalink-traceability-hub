import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getProduct, updateProduct } from "@/lib/api/products";
import { nfcUrl } from "@/lib/utils";
import { PageHeader } from "@/components/ui-kit";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/StatusBadge";
import { QRCodeSVG } from "qrcode.react";
import {
  Copy, Download, RefreshCw, AlertTriangle, Loader2,
  Nfc, X,
} from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useState, useRef } from "react";
import { v4 as uuid } from "uuid";
import { format } from "date-fns";

export const Route = createFileRoute("/products/$id/nfc")({
  head: () => ({ meta: [{ title: "Lien NFC — Naturalink" }] }),
  component: NfcPage,
});

function NfcPage() {
  const { id } = useParams({ from: "/products/$id/nfc" });
  const qc = useQueryClient();

  const { data: product, isLoading, isError } = useQuery({
    queryKey: ["product", id],
    queryFn: () => getProduct(id),
  });

  const [history, setHistory] = useState<{ url: string; date: string; status: "Actif" | "Désactivé" }[]>([]);
  const [nfcWriting, setNfcWriting] = useState(false);
  const nfcAbort = useRef<AbortController | null>(null);

  const regenerateMut = useMutation({
    mutationFn: async () => {
      const newUrl = nfcUrl(uuid());
      await updateProduct(id, { nfc_url: newUrl });
      return newUrl;
    },
    onSuccess: (newUrl) => {
      const oldUrl = product?.nfc_url ?? "";
      setHistory((h) => [
        { url: newUrl, date: new Date().toISOString(), status: "Actif" },
        { url: oldUrl, date: new Date().toISOString(), status: "Désactivé" },
        ...h.map((x) => ({ ...x, status: "Désactivé" as const })),
      ]);
      qc.invalidateQueries({ queryKey: ["product", id] });
      toast.success("Nouveau lien NFC généré");
    },
    onError: () => toast.error("Erreur lors de la régénération"),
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
  const currentUrl = product.nfc_url ?? nfcUrl(id);

  const writeNfc = async () => {
    if (nfcWriting) {
      nfcAbort.current?.abort();
      return;
    }
    if (!("NDEFReader" in window)) {
      toast.error("NFC non supporté — utilisez Chrome sur Android");
      return;
    }
    const ctrl = new AbortController();
    nfcAbort.current = ctrl;
    setNfcWriting(true);
    try {
      const ndef = new (window as any).NDEFReader();
      await ndef.write(
        { records: [{ recordType: "url", data: currentUrl }] },
        { signal: ctrl.signal },
      );
      toast.success("Sticker NFC programmé avec succès !");
    } catch (err: any) {
      if (err.name === "AbortError") toast.info("Programmation annulée");
      else if (err.name === "NotAllowedError") toast.error("Permission NFC refusée");
      else toast.error("Erreur NFC : " + (err.message ?? "inconnue"));
    } finally {
      setNfcWriting(false);
    }
  };

  const copy = () => { navigator.clipboard.writeText(currentUrl); toast.success("Lien copié"); };
  const download = () => {
    const svg = document.querySelector("#qr-big svg");
    if (!svg) return;
    const blob = new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `naturalink-${id}.svg`;
    a.click();
    toast.success("QR Code téléchargé");
  };

  const allHistory = history.length > 0
    ? history
    : [{ url: currentUrl, date: product.created_at, status: "Actif" as const }];

  return (
    <>
      <PageHeader
        title="Lien NFC"
        description={
          <Link to="/products/$id" params={{ id }} className="hover:underline">
            {product.name}
          </Link> as any
        }
      />

      <div className="rounded-xl border bg-card p-6 shadow-sm mb-6">
        <div className="flex flex-col md:flex-row gap-6 items-start">
          {product.main_photo_url && (
            <img src={product.main_photo_url} alt="" className="w-32 h-32 object-cover rounded-lg border" />
          )}
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg font-bold">{product.name}</h2>
              <StatusBadge status={product.status} />
            </div>
            <p className="text-sm text-muted-foreground">{producer?.name} · {product.region}</p>
            {product.short_description && (
              <p className="text-sm mt-2 text-muted-foreground">{product.short_description}</p>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-xl border bg-card p-6 md:p-8 shadow-sm flex flex-col md:flex-row items-center gap-8">
        <div id="qr-big" className="p-5 bg-white rounded-xl border shadow-sm">
          <QRCodeSVG value={currentUrl} size={240} level="H" fgColor="#1B5E20" />
        </div>

        <div className="flex-1 space-y-4 w-full">
          <div>
            <p className="text-xs uppercase tracking-wider text-muted-foreground">URL NFC</p>
            <div className="mt-2 font-mono text-base border px-4 py-3 rounded-lg break-all bg-muted">
              {currentUrl}
            </div>
          </div>

          <div className="flex gap-2 flex-wrap">
            <Button onClick={copy} variant="outline">
              <Copy size={15} className="mr-1.5" />Copier le lien
            </Button>

            <Button onClick={download} className="bg-primary hover:bg-primary/90 text-primary-foreground">
              <Download size={15} className="mr-1.5" />Télécharger QR Code
            </Button>

            <Button
              onClick={writeNfc}
              variant={nfcWriting ? "destructive" : "outline"}
              className={!nfcWriting ? "border-primary text-primary hover:bg-primary/10" : ""}
            >
              {nfcWriting ? (
                <><Loader2 size={15} className="mr-1.5 animate-spin" />Approchez le sticker… <X size={14} className="ml-2" /></>
              ) : (
                <><Nfc size={15} className="mr-1.5" />Programmer NFC</>
              )}
            </Button>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" className="text-destructive hover:text-destructive">
                  <RefreshCw size={15} className="mr-1.5" />Régénérer le lien
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle className="flex items-center gap-2">
                    <AlertTriangle size={18} className="text-destructive" />Régénérer le lien NFC ?
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    Cette action désactivera l'ancien lien. Les stickers déjà encodés cesseront de fonctionner.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Annuler</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => regenerateMut.mutate()}
                    disabled={regenerateMut.isPending}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    Confirmer
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>

          {nfcWriting && (
            <div className="flex items-center gap-3 rounded-lg border border-primary/30 bg-primary/5 px-4 py-3 text-sm text-primary">
              <Nfc size={18} className="shrink-0 animate-pulse" />
              <span>Approchez votre téléphone d'un sticker NFC vierge. Appuyez sur le bouton rouge pour annuler.</span>
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 rounded-xl border bg-card shadow-sm">
        <div className="p-5 border-b"><h3 className="font-semibold">Historique des liens</h3></div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>URL</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Statut</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {allHistory.map((h, i) => (
              <TableRow key={i}>
                <TableCell className="font-mono text-xs break-all max-w-xs">{h.url}</TableCell>
                <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                  {h.date && format(new Date(h.date), "dd/MM/yyyy HH:mm")}
                </TableCell>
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
