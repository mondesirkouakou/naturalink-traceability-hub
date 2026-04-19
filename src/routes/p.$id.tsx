import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { getProductPublic } from "@/lib/api/products";
import { listSteps } from "@/lib/api/steps";
import { logScan } from "@/lib/api/scans";
import { StepIcon } from "@/components/StepIcon";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import {
  MapPin, Phone, Mail, Leaf, ShieldCheck, Radio, Calendar, ChevronRight,
} from "lucide-react";
import { useEffect } from "react";

export const Route = createFileRoute("/p/$id")({
  head: () => ({ meta: [{ title: "Traçabilité — Naturalink" }] }),
  component: PublicProductPage,
});

function PublicProductPage() {
  const { id } = Route.useParams();

  const { data: product, isLoading, isError } = useQuery({
    queryKey: ["public-product", id],
    queryFn: () => getProductPublic(id),
    retry: 1,
  });

  const { data: steps = [] } = useQuery({
    queryKey: ["public-steps", product?.id],
    queryFn: () => listSteps(product!.id),
    enabled: !!product?.id,
  });

  // Log scan silently on mount
  useEffect(() => {
    if (product?.id) logScan(product.id);
  }, [product?.id]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <div className="h-10 w-10 rounded-full border-4 border-primary border-t-transparent animate-spin" />
          <p className="text-sm">Chargement…</p>
        </div>
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="max-w-sm text-center space-y-4">
          <div className="h-16 w-16 mx-auto rounded-full bg-destructive/10 grid place-items-center">
            <ShieldCheck size={28} className="text-destructive" />
          </div>
          <h1 className="text-xl font-bold">Produit introuvable</h1>
          <p className="text-sm text-muted-foreground">
            Ce lien NFC ne correspond à aucun produit enregistré sur Naturalink.
            Il est possible que le produit ait été retiré ou que le sticker soit endommagé.
          </p>
          <a
            href="https://naturalink.app"
            className="inline-block text-sm text-primary underline underline-offset-2"
          >
            En savoir plus sur Naturalink
          </a>
        </div>
      </div>
    );
  }

  const producer = product.producers as any;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background/90 backdrop-blur border-b border-border">
        <div className="max-w-lg mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-full bg-primary grid place-items-center">
              <Leaf size={14} className="text-primary-foreground" />
            </div>
            <span className="font-bold text-sm tracking-tight">NATURALINK</span>
          </div>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Radio size={12} className="text-primary" />
            Scan NFC vérifié
          </span>
        </div>
      </header>

      <main className="max-w-lg mx-auto pb-16">
        {/* Hero image */}
        {product.main_photo_url && (
          <div className="relative w-full aspect-[4/3] overflow-hidden">
            <img
              src={product.main_photo_url}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-5">
              <span className="text-xs font-semibold uppercase tracking-wider text-white/80">
                {product.category}
              </span>
              <h1 className="text-2xl font-bold text-white leading-tight mt-0.5">
                {product.name}
              </h1>
              {product.region && (
                <p className="flex items-center gap-1 mt-1 text-sm text-white/80">
                  <MapPin size={12} />
                  {product.region}{product.country ? `, ${product.country}` : ""}
                </p>
              )}
            </div>
          </div>
        )}

        <div className="px-4 space-y-6 mt-5">
          {/* Short description */}
          {product.short_description && (
            <p className="text-sm leading-relaxed text-foreground">
              {product.short_description}
            </p>
          )}

          {/* Verified badge */}
          <div className="flex items-center gap-3 rounded-xl bg-secondary/10 border border-secondary/20 px-4 py-3">
            <ShieldCheck size={22} className="text-secondary shrink-0" />
            <div>
              <p className="text-sm font-semibold text-secondary">Traçabilité certifiée</p>
              <p className="text-xs text-muted-foreground">
                Toutes les étapes de ce produit ont été validées par Naturalink.
              </p>
            </div>
          </div>

          {/* Producer card */}
          {producer && (
            <section>
              <SectionTitle>Producteur</SectionTitle>
              <div className="rounded-xl border bg-card p-4 flex gap-4 items-start shadow-sm">
                {producer.photo_url ? (
                  <img
                    src={producer.photo_url}
                    alt={producer.name}
                    className="h-14 w-14 rounded-full object-cover border shrink-0"
                  />
                ) : (
                  <div className="h-14 w-14 rounded-full bg-primary/10 grid place-items-center shrink-0">
                    <Leaf size={20} className="text-primary" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold">{producer.name}</p>
                  {(producer.region || producer.country) && (
                    <p className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                      <MapPin size={11} />
                      {[producer.city, producer.region, producer.country].filter(Boolean).join(", ")}
                    </p>
                  )}
                  {producer.description && (
                    <p className="text-xs text-muted-foreground mt-2 leading-relaxed line-clamp-3">
                      {producer.description}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-3 mt-2">
                    {producer.contact_email && (
                      <a href={`mailto:${producer.contact_email}`} className="flex items-center gap-1 text-xs text-primary">
                        <Mail size={11} />{producer.contact_email}
                      </a>
                    )}
                    {producer.contact_phone && (
                      <a href={`tel:${producer.contact_phone}`} className="flex items-center gap-1 text-xs text-primary">
                        <Phone size={11} />{producer.contact_phone}
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Traceability timeline */}
          {steps.length > 0 && (
            <section>
              <SectionTitle>Parcours du produit</SectionTitle>
              <ol className="relative border-l-2 border-border ml-5 space-y-5">
                {steps.map((s, i) => (
                  <li key={s.id} className="pl-5 relative">
                    <div className="absolute -left-[19px] top-0">
                      <StepIcon type={s.step_type} size={36} />
                    </div>
                    <div className="rounded-lg border bg-card p-4 shadow-sm">
                      <div className="flex items-start justify-between gap-2 flex-wrap">
                        <div>
                          <span className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">
                            Étape {i + 1} · {s.step_type}
                          </span>
                          <h4 className="font-semibold text-sm leading-tight">{s.title}</h4>
                        </div>
                        {s.step_date && (
                          <span className="flex items-center gap-1 text-xs text-muted-foreground shrink-0">
                            <Calendar size={10} />
                            {format(new Date(s.step_date), "dd MMM yyyy", { locale: fr })}
                          </span>
                        )}
                      </div>
                      {s.description && (
                        <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
                          {s.description}
                        </p>
                      )}
                      {(s.location_name || s.location_city) && (
                        <p className="flex items-center gap-1 text-xs text-muted-foreground mt-2">
                          <MapPin size={10} />
                          {[s.location_name, s.location_city].filter(Boolean).join(", ")}
                        </p>
                      )}
                      {s.photos?.length > 0 && (
                        <div className="mt-3 flex gap-2 flex-wrap">
                          {s.photos.map((ph, pi) => (
                            <img key={pi} src={ph} alt="" className="h-16 w-16 object-cover rounded-md border" />
                          ))}
                        </div>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {/* Long description */}
          {product.long_description && (
            <section>
              <SectionTitle>À propos du produit</SectionTitle>
              <div className="rounded-xl border bg-card p-4 shadow-sm text-sm leading-relaxed text-foreground">
                {product.long_description}
              </div>
            </section>
          )}

          {/* Footer */}
          <footer className="pt-4 pb-2 border-t border-border text-center space-y-2">
            <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
              <Leaf size={12} className="text-primary" />
              <span>Traçabilité assurée par <strong className="text-foreground">Naturalink</strong></span>
            </div>
            <p className="text-xs text-muted-foreground">
              Scannez le sticker NFC pour vérifier l'authenticité à tout moment.
            </p>
            <a
              href="https://naturalink.app"
              className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
            >
              naturalink.app <ChevronRight size={11} />
            </a>
          </footer>
        </div>
      </main>
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-xs uppercase tracking-wider font-semibold text-muted-foreground mb-3">
      {children}
    </h2>
  );
}
