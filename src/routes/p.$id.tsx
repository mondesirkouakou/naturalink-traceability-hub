import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { getProductPublic } from "@/lib/api/products";
import { listSteps } from "@/lib/api/steps";
import { logScan } from "@/lib/api/scans";
import { StepIcon } from "@/components/StepIcon";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import {
  MapPin, Phone, Mail, ShieldCheck, Radio, Calendar, ChevronRight, X, Users,
} from "lucide-react";
import logo1 from "@/image/Logo_1.jpeg";
import logo2 from "@/image/logo_2.jpeg";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/p/$id")({
  head: () => ({ meta: [{ title: "Traçabilité — Naturalink" }] }),
  component: PublicProductPage,
  errorComponent: PublicErrorPage,
});

function PublicErrorPage() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="max-w-sm text-center space-y-4">
        <div className="h-16 w-16 mx-auto rounded-full bg-muted grid place-items-center">
          <ShieldCheck size={28} className="text-muted-foreground" />
        </div>
        <h1 className="text-xl font-bold">Produit introuvable</h1>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Ce lien NFC ne correspond à aucun produit enregistré sur Naturalink.
          Il est possible que le produit ait été retiré ou que le sticker soit endommagé.
        </p>
      </div>
    </div>
  );
}

function PublicProductPage() {
  const { id } = Route.useParams();
  const [producerOpen, setProducerOpen] = useState(false);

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
          <img src={logo1} alt="Naturalink" className="h-8 w-auto object-contain" />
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
              <h2 className="text-xl font-bold mb-3">Le producteur</h2>
              <button
                onClick={() => setProducerOpen(true)}
                className="w-full rounded-2xl border bg-card p-4 flex gap-4 items-center shadow-sm active:scale-[0.98] transition-transform text-left"
              >
                {producer.photo_url ? (
                  <img
                    src={producer.photo_url}
                    alt={producer.name}
                    className="h-14 w-14 rounded-full object-cover border shrink-0"
                  />
                ) : (
                  <div className="h-14 w-14 rounded-full bg-primary/10 border grid place-items-center shrink-0">
                    <Users size={24} className="text-primary" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-base leading-tight">{producer.name}</p>
                  {producer.cooperative && (
                    <p className="text-sm text-muted-foreground mt-0.5 truncate">
                      Coopérative {producer.cooperative}
                    </p>
                  )}
                  {(producer.region || producer.country) && (
                    <p className="flex items-center gap-1 text-sm mt-1 font-medium" style={{ color: "var(--primary)" }}>
                      <MapPin size={13} />
                      {[producer.city, producer.region].filter(Boolean).join(", ") || producer.country}
                    </p>
                  )}
                </div>
                <ChevronRight size={20} className="text-muted-foreground shrink-0" />
              </button>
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
              <img src={logo2} alt="" className="h-5 w-5 object-contain rounded" />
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

      {/* Producer bottom sheet */}
      {producer && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm transition-opacity duration-300"
            style={{ opacity: producerOpen ? 1 : 0, pointerEvents: producerOpen ? "auto" : "none" }}
            onClick={() => setProducerOpen(false)}
          />
          {/* Sheet */}
          <div
            className="fixed bottom-0 left-0 right-0 z-50 bg-background rounded-t-3xl shadow-2xl transition-transform duration-300 ease-out max-h-[85vh] overflow-y-auto"
            style={{ transform: producerOpen ? "translateY(0)" : "translateY(100%)" }}
          >
            {/* Handle */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 rounded-full bg-muted-foreground/30" />
            </div>
            {/* Close button */}
            <div className="flex justify-end px-4 pt-1">
              <button
                onClick={() => setProducerOpen(false)}
                className="h-8 w-8 rounded-full bg-muted grid place-items-center text-muted-foreground hover:bg-muted/80"
              >
                <X size={16} />
              </button>
            </div>

            <div className="px-5 pb-10 space-y-6">
              {/* Producer hero */}
              <div className="flex flex-col items-center text-center gap-3">
                {producer.photo_url ? (
                  <img
                    src={producer.photo_url}
                    alt={producer.name}
                    className="h-24 w-24 rounded-full object-cover border-4 border-background shadow-lg"
                  />
                ) : (
                  <div className="h-24 w-24 rounded-full bg-primary/10 border-4 border-background shadow-lg grid place-items-center">
                    <Users size={36} className="text-primary" />
                  </div>
                )}
                <div>
                  <h3 className="text-xl font-bold">{producer.name}</h3>
                  {producer.cooperative && (
                    <p className="text-sm text-muted-foreground mt-0.5">
                      Coopérative {producer.cooperative}
                    </p>
                  )}
                  {(producer.region || producer.city || producer.country) && (
                    <p className="flex items-center justify-center gap-1 text-sm mt-1 font-medium" style={{ color: "var(--primary)" }}>
                      <MapPin size={13} />
                      {[producer.city, producer.region, producer.country].filter(Boolean).join(", ")}
                    </p>
                  )}
                </div>
              </div>

              {/* Description */}
              {producer.description && (
                <div className="rounded-2xl bg-muted/40 p-4">
                  <p className="text-sm leading-relaxed text-foreground">{producer.description}</p>
                </div>
              )}

              {/* Contact */}
              {(producer.contact_email || producer.contact_phone) && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Contact</p>
                  {producer.contact_email && (
                    <a
                      href={`mailto:${producer.contact_email}`}
                      className="flex items-center gap-3 rounded-xl border bg-card p-3 text-sm font-medium hover:bg-muted/40 transition-colors"
                    >
                      <span className="h-9 w-9 rounded-full grid place-items-center shrink-0" style={{ background: "color-mix(in oklab, var(--primary) 12%, transparent)", color: "var(--primary)" }}>
                        <Mail size={16} />
                      </span>
                      <span className="truncate">{producer.contact_email}</span>
                    </a>
                  )}
                  {producer.contact_phone && (
                    <a
                      href={`tel:${producer.contact_phone}`}
                      className="flex items-center gap-3 rounded-xl border bg-card p-3 text-sm font-medium hover:bg-muted/40 transition-colors"
                    >
                      <span className="h-9 w-9 rounded-full grid place-items-center shrink-0" style={{ background: "color-mix(in oklab, var(--primary) 12%, transparent)", color: "var(--primary)" }}>
                        <Phone size={16} />
                      </span>
                      <span>{producer.contact_phone}</span>
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </>
      )}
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
