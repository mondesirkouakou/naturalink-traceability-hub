import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { ProtectedShell } from "@/components/layout/ProtectedShell";
import { PageHeader } from "@/components/ui-kit";
import { MobileMockup } from "@/components/MobileMockup";
import { getProduct } from "@/lib/mock-data";

export const Route = createFileRoute("/products/$id/preview")({
  head: () => ({ meta: [{ title: "Prévisualisation mobile — Naturalink" }] }),
  component: () => <ProtectedShell><PreviewPage /></ProtectedShell>,
});

function PreviewPage() {
  const { id } = useParams({ from: "/products/$id/preview" });
  const p = getProduct(id);
  if (!p) return <div className="text-center py-20 text-muted-foreground">Produit introuvable.</div>;
  return (
    <>
      <PageHeader
        title="Prévisualisation mobile"
        description={<><Link to="/products/$id" params={{ id: p.id }} className="hover:underline">{p.name}</Link> — aperçu Flutter</> as any}
      />
      <div className="rounded-xl border bg-card p-8 shadow-sm flex justify-center"
        style={{ backgroundImage: "radial-gradient(circle at 50% 0%, color-mix(in oklab, var(--primary) 8%, transparent), transparent 60%)" }}>
        <MobileMockup product={p} />
      </div>
    </>
  );
}
