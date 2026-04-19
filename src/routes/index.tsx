import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth";
import { useEffect } from "react";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { Leaf, Radio, ShieldCheck, TrendingUp, ArrowRight, QrCode } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Naturalink — Traçabilité Agroalimentaire NFC" }] }),
  component: LandingPage,
});

const features = [
  {
    icon: Radio,
    title: "Stickers NFC Intelligents",
    desc: "Apposez un sticker NFC sur chaque produit et permettez à vos clients de scanner pour accéder à l'historique complet de traçabilité.",
  },
  {
    icon: Leaf,
    title: "Traçabilité du Champ à l'Assiette",
    desc: "Enregistrez chaque étape de la chaîne — récolte, transformation, logistique — pour une transparence totale.",
  },
  {
    icon: ShieldCheck,
    title: "Certification & Conformité",
    desc: "Générez des rapports de conformité et partagez vos certifications bio, AOP ou labels qualité directement via le scan.",
  },
  {
    icon: TrendingUp,
    title: "Statistiques en Temps Réel",
    desc: "Suivez les scans, identifiez vos produits les plus consultés et optimisez votre communication avec les consommateurs.",
  },
];

function LandingPage() {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate({ to: user?.role === "Super Admin" ? "/dashboard" : "/producers" });
    }
  }, [isAuthenticated, user?.role, navigate]);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur border-b">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <Logo size="md" />
          <Link to="/login">
            <Button size="sm" variant="default">
              Se connecter
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section
        className="flex-1 flex flex-col items-center justify-center text-center px-4 py-24"
        style={{
          backgroundImage:
            "radial-gradient(circle at 15% 20%, color-mix(in oklab, var(--primary) 10%, transparent) 0%, transparent 55%), radial-gradient(circle at 85% 75%, color-mix(in oklab, var(--accent) 14%, transparent) 0%, transparent 55%)",
        }}
      >
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-accent bg-accent/10 border border-accent/20 rounded-full px-3 py-1 mb-6">
          <QrCode size={12} /> Traçabilité NFC Agroalimentaire
        </span>

        <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight max-w-3xl leading-tight">
          La traçabilité agricole,{" "}
          <span className="text-accent">simple comme un scan</span>
        </h1>

        <p className="mt-6 text-base md:text-lg text-muted-foreground max-w-xl">
          Naturalink connecte producteurs et consommateurs via des stickers NFC.
          Gérez vos produits, vos étapes de production et offrez une transparence
          totale d'un simple effleurement de smartphone.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/login">
            <Button size="lg" className="gap-2 text-base px-8 h-12">
              Accéder à la plateforme <ArrowRight size={18} />
            </Button>
          </Link>
          <a href="#features">
            <Button size="lg" variant="outline" className="text-base px-8 h-12">
              Découvrir les fonctionnalités
            </Button>
          </a>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-4 bg-muted/30">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-bold text-center mb-3">
            Tout ce dont vous avez besoin
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-xl mx-auto">
            Une plateforme complète pour gérer la traçabilité de vos produits
            agroalimentaires de bout en bout.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="bg-card border rounded-2xl p-6 flex flex-col gap-3 shadow-sm hover:shadow-md transition-shadow"
              >
                <span className="w-10 h-10 rounded-xl bg-accent/15 text-accent grid place-items-center">
                  <Icon size={20} />
                </span>
                <h3 className="font-semibold text-sm leading-snug">{title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA bottom */}
      <section className="py-16 px-4 text-center">
        <h2 className="text-2xl md:text-3xl font-bold mb-4">
          Prêt à tracer vos produits ?
        </h2>
        <p className="text-muted-foreground mb-8 max-w-md mx-auto">
          Rejoignez les producteurs qui font confiance à Naturalink pour valoriser leur travail.
        </p>
        <Link to="/login">
          <Button size="lg" className="gap-2 px-10 h-12 text-base">
            Commencer maintenant <ArrowRight size={18} />
          </Button>
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t py-6 text-center text-xs text-muted-foreground">
        Naturalink © 2026 — Traçabilité Agroalimentaire par Sticker NFC
      </footer>
    </div>
  );
}
