import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import {
  Leaf, Radio, ShieldCheck, TrendingUp, ArrowRight, QrCode,
  Smartphone, BarChart3, CheckCircle2, Zap,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Naturalink — Traçabilité Agroalimentaire NFC" }] }),
  component: LandingPage,
});

// ─── Hooks ───────────────────────────────────────────────────────────────────

function useInView(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setInView(true); obs.disconnect(); } },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, inView };
}

function useCounter(target: number, inView: boolean, duration = 1800) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const start = Date.now();
    const id = setInterval(() => {
      const p = Math.min((Date.now() - start) / duration, 1);
      setCount(Math.round((1 - Math.pow(1 - p, 3)) * target));
      if (p === 1) clearInterval(id);
    }, 16);
    return () => clearInterval(id);
  }, [inView, target, duration]);
  return count;
}

// ─── Data ────────────────────────────────────────────────────────────────────

const features = [
  { icon: Radio,       title: "Stickers NFC Intelligents",          desc: "Apposez un sticker NFC sur chaque produit. Vos clients scannent et accèdent instantanément à l'historique complet de traçabilité." },
  { icon: Leaf,        title: "Du Champ à l'Assiette",               desc: "Enregistrez chaque étape — récolte, transformation, logistique — pour une transparence totale et une confiance renforcée." },
  { icon: ShieldCheck, title: "Certification & Conformité",          desc: "Générez des rapports de conformité et partagez vos certifications bio, AOP ou labels qualité directement via le scan." },
  { icon: TrendingUp,  title: "Statistiques en Temps Réel",          desc: "Suivez les scans, identifiez vos produits les plus consultés et optimisez votre communication consommateur." },
];

const steps = [
  { icon: QrCode,      num: "01", title: "Créez votre produit",     desc: "Enregistrez votre producteur, vos produits et les étapes de production en quelques minutes." },
  { icon: Smartphone,  num: "02", title: "Apposez le sticker NFC",  desc: "Collez le sticker NFC généré sur votre emballage ou étiquette produit." },
  { icon: BarChart3,   num: "03", title: "Suivez vos scans",        desc: "Consultez les statistiques en temps réel et améliorez l'expérience de vos consommateurs." },
];

const stats = [
  { value: 500,  suffix: "+", label: "Producteurs actifs" },
  { value: 12000, suffix: "+", label: "Scans NFC / mois" },
  { value: 98,   suffix: "%", label: "Satisfaction client" },
  { value: 3,    suffix: "s", label: "Temps de scan moyen" },
];

// ─── Sub-components ───────────────────────────────────────────────────────────

function StatCard({ value, suffix, label }: { value: number; suffix: string; label: string }) {
  const { ref, inView } = useInView(0.3);
  const count = useCounter(value, inView);
  return (
    <div ref={ref} className="flex flex-col items-center gap-1">
      <span
        className="text-4xl md:text-5xl font-black tabular-nums"
        style={{ color: "var(--accent)" }}
      >
        {count}{suffix}
      </span>
      <span className="text-sm text-muted-foreground font-medium">{label}</span>
    </div>
  );
}

function FeatureCard({ icon: Icon, title, desc, index }: { icon: React.ElementType; title: string; desc: string; index: number }) {
  const { ref, inView } = useInView(0.1);
  return (
    <div
      ref={ref}
      className="group bg-card border rounded-2xl p-6 flex flex-col gap-4 shadow-sm relative overflow-hidden"
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? "translateY(0)" : "translateY(40px)",
        transition: `opacity 0.6s ease ${index * 0.12}s, transform 0.6s ease ${index * 0.12}s`,
      }}
    >
      {/* card glow on hover */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 pointer-events-none rounded-2xl"
        style={{
          background: "radial-gradient(circle at 50% 0%, color-mix(in oklab, var(--accent) 8%, transparent), transparent 70%)",
          transition: "opacity 0.4s ease",
        }}
      />
      <span
        className="w-12 h-12 rounded-xl grid place-items-center shrink-0"
        style={{ background: "color-mix(in oklab, var(--accent) 15%, transparent)", color: "var(--accent)" }}
      >
        <Icon size={22} />
      </span>
      <h3 className="font-bold text-base leading-snug">{title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
    </div>
  );
}

function StepCard({ icon: Icon, num, title, desc, index }: { icon: React.ElementType; num: string; title: string; desc: string; index: number }) {
  const { ref, inView } = useInView(0.1);
  return (
    <div
      ref={ref}
      className="flex flex-col items-center text-center gap-4 relative"
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? "translateY(0) scale(1)" : "translateY(30px) scale(0.95)",
        transition: `opacity 0.7s ease ${index * 0.15}s, transform 0.7s ease ${index * 0.15}s`,
      }}
    >
      <div className="relative">
        <div
          className="w-16 h-16 rounded-2xl grid place-items-center shadow-lg"
          style={{ background: "var(--accent)", color: "white" }}
        >
          <Icon size={28} />
        </div>
        <span
          className="absolute -top-2 -right-2 w-6 h-6 rounded-full text-[10px] font-black grid place-items-center border-2 border-background"
          style={{ background: "var(--primary)", color: "var(--primary-foreground)" }}
        >
          {num}
        </span>
      </div>
      <div>
        <h3 className="font-bold text-base mb-1">{title}</h3>
        <p className="text-sm text-muted-foreground max-w-[200px]">{desc}</p>
      </div>
    </div>
  );
}

// ─── NFC Scan Animation ────────────────────────────────────────────────────

function NFCScanVisual() {
  return (
    <div className="relative w-40 h-40 mx-auto my-6 flex items-center justify-center">
      {/* Pulsing rings */}
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="absolute rounded-full border-2"
          style={{
            width: `${60 + i * 28}px`,
            height: `${60 + i * 28}px`,
            borderColor: "color-mix(in oklab, var(--accent) 60%, transparent)",
            animation: `nfc-pulse 2s ease-out ${i * 0.4}s infinite`,
          }}
        />
      ))}
      {/* Center icon */}
      <div
        className="w-14 h-14 rounded-2xl grid place-items-center shadow-xl z-10"
        style={{ background: "var(--accent)", color: "white" }}
      >
        <QrCode size={28} />
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

function LandingPage() {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const { ref: heroRef, inView: heroIn } = useInView(0.05);
  const { ref: statsRef, inView: statsIn } = useInView(0.2);

  useEffect(() => {
    if (isAuthenticated) {
      navigate({ to: user?.role === "Super Admin" ? "/dashboard" : "/producers" });
    }
  }, [isAuthenticated, user?.role, navigate]);

  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden">
      <style>{`
        @keyframes nfc-pulse {
          0%   { opacity: 0.9; transform: scale(0.9); }
          100% { opacity: 0;   transform: scale(1.5); }
        }
        @keyframes blob-move-1 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33%       { transform: translate(30px, -40px) scale(1.1); }
          66%       { transform: translate(-20px, 20px) scale(0.95); }
        }
        @keyframes blob-move-2 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33%       { transform: translate(-35px, 30px) scale(1.05); }
          66%       { transform: translate(25px, -25px) scale(1.1); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50%       { transform: translateY(-12px); }
        }
        @keyframes shimmer {
          0%   { background-position: -200% center; }
          100% { background-position:  200% center; }
        }
        @keyframes slide-down {
          from { opacity: 0; transform: translateY(-20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes fade-up {
          from { opacity: 0; transform: translateY(30px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
        .shimmer-text {
          background: linear-gradient(90deg, var(--accent) 0%, color-mix(in oklab, var(--accent) 60%, white) 50%, var(--accent) 100%);
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: shimmer 3s linear infinite;
        }
        .glow-btn {
          position: relative;
          overflow: hidden;
        }
        .glow-btn::before {
          content: '';
          position: absolute;
          inset: -2px;
          border-radius: inherit;
          background: linear-gradient(135deg, var(--accent), color-mix(in oklab, var(--accent) 50%, var(--primary)));
          opacity: 0;
          transition: opacity 0.3s ease;
          z-index: -1;
          filter: blur(8px);
        }
        .glow-btn:hover::before { opacity: 1; }
        .particle {
          position: absolute;
          border-radius: 50%;
          pointer-events: none;
          animation: float var(--dur, 4s) ease-in-out var(--delay, 0s) infinite;
        }
        .nav-anim { animation: slide-down 0.5s ease both; }
        .hero-badge { animation: fade-up 0.6s ease 0.1s both; }
        .hero-title { animation: fade-up 0.7s ease 0.25s both; }
        .hero-sub   { animation: fade-up 0.7s ease 0.4s both; }
        .hero-btns  { animation: fade-up 0.7s ease 0.55s both; }
        .hero-visual { animation: fade-up 0.8s ease 0.7s both; }
        .spin-ring { animation: spin-slow 8s linear infinite; }
        .spin-ring-rev { animation: spin-slow 12s linear infinite reverse; }
      `}</style>

      {/* ── Navbar ─────────────────────────────────────── */}
      <header className="nav-anim sticky top-0 z-50 bg-background/80 backdrop-blur border-b">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <Logo size="md" />
          <div className="flex items-center gap-3">
            <a href="#features" className="hidden sm:block text-sm text-muted-foreground hover:text-foreground transition-colors">
              Fonctionnalités
            </a>
            <a href="#how" className="hidden sm:block text-sm text-muted-foreground hover:text-foreground transition-colors">
              Comment ça marche
            </a>
            <Link to="/login">
              <Button size="sm" className="glow-btn">Se connecter</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* ── Hero ───────────────────────────────────────── */}
      <section
        ref={heroRef}
        className="relative flex-1 flex flex-col items-center justify-center text-center px-4 py-28 overflow-hidden"
      >
        {/* Animated background blobs */}
        <div
          className="absolute w-[600px] h-[600px] rounded-full -top-40 -left-40 pointer-events-none"
          style={{
            background: "radial-gradient(circle, color-mix(in oklab, var(--accent) 18%, transparent), transparent 70%)",
            animation: "blob-move-1 10s ease-in-out infinite",
            filter: "blur(60px)",
          }}
        />
        <div
          className="absolute w-[500px] h-[500px] rounded-full -bottom-20 -right-20 pointer-events-none"
          style={{
            background: "radial-gradient(circle, color-mix(in oklab, var(--primary) 20%, transparent), transparent 70%)",
            animation: "blob-move-2 13s ease-in-out infinite",
            filter: "blur(60px)",
          }}
        />
        <div
          className="absolute w-[300px] h-[300px] rounded-full top-1/3 left-1/2 -translate-x-1/2 pointer-events-none"
          style={{
            background: "radial-gradient(circle, color-mix(in oklab, var(--accent) 10%, transparent), transparent 70%)",
            animation: "blob-move-1 16s ease-in-out 2s infinite",
            filter: "blur(40px)",
          }}
        />

        {/* Floating particles */}
        {[
          { size: 6, top: "15%", left: "8%",  dur: "5s",  delay: "0s",   opacity: 0.5 },
          { size: 4, top: "70%", left: "5%",  dur: "7s",  delay: "1s",   opacity: 0.4 },
          { size: 8, top: "25%", left: "92%", dur: "6s",  delay: "0.5s", opacity: 0.4 },
          { size: 5, top: "80%", left: "88%", dur: "4.5s",delay: "1.5s", opacity: 0.5 },
          { size: 3, top: "50%", left: "95%", dur: "8s",  delay: "2s",   opacity: 0.3 },
          { size: 6, top: "40%", left: "3%",  dur: "6.5s",delay: "0.8s", opacity: 0.35 },
        ].map((p, i) => (
          <div
            key={i}
            className="particle"
            style={{
              width: p.size,
              height: p.size,
              top: p.top,
              left: p.left,
              "--dur": p.dur,
              "--delay": p.delay,
              background: "var(--accent)",
              opacity: p.opacity,
            } as React.CSSProperties}
          />
        ))}

        {/* Grid overlay */}
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.03]"
          style={{
            backgroundImage: "linear-gradient(var(--foreground) 1px, transparent 1px), linear-gradient(90deg, var(--foreground) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />

        {/* Content */}
        <span className="hero-badge inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest rounded-full px-4 py-1.5 mb-8 border"
          style={{
            color: "var(--accent)",
            background: "color-mix(in oklab, var(--accent) 10%, transparent)",
            borderColor: "color-mix(in oklab, var(--accent) 25%, transparent)",
          }}>
          <Zap size={12} className="fill-current" /> Traçabilité NFC Agroalimentaire
        </span>

        <h1 className="hero-title text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight max-w-4xl leading-[1.1]">
          La traçabilité agricole,{" "}
          <span className="shimmer-text">simple comme un scan</span>
        </h1>

        <p className="hero-sub mt-6 text-base md:text-xl text-muted-foreground max-w-xl leading-relaxed">
          Naturalink connecte producteurs et consommateurs via des stickers NFC.
          Gérez vos produits, vos étapes de production et offrez une transparence
          totale d'un simple effleurement de smartphone.
        </p>

        <div className="hero-btns mt-10 flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/login">
            <Button size="lg" className="glow-btn gap-2 text-base px-8 h-12 shadow-lg">
              Accéder à la plateforme <ArrowRight size={18} />
            </Button>
          </Link>
          <a href="#features">
            <Button size="lg" variant="outline" className="text-base px-8 h-12 backdrop-blur hover:bg-accent/10 hover:border-accent/50 transition-all">
              Découvrir les fonctionnalités
            </Button>
          </a>
        </div>

        {/* NFC Visual */}
        <div className="hero-visual mt-12 relative">
          {/* Rotating rings */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="spin-ring absolute w-48 h-48 rounded-full border border-dashed opacity-20"
              style={{ borderColor: "var(--accent)" }} />
            <div className="spin-ring-rev absolute w-64 h-64 rounded-full border border-dashed opacity-10"
              style={{ borderColor: "var(--accent)" }} />
          </div>
          <NFCScanVisual />
          <p className="text-xs text-muted-foreground mt-2">Scan NFC en 3 secondes</p>
        </div>
      </section>

      {/* ── Stats ──────────────────────────────────────── */}
      <section ref={statsRef} className="py-16 px-4 border-y"
        style={{ background: "color-mix(in oklab, var(--accent) 4%, var(--background))" }}>
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          {statsIn && stats.map((s) => (
            <StatCard key={s.label} value={s.value} suffix={s.suffix} label={s.label} />
          ))}
        </div>
      </section>

      {/* ── Features ───────────────────────────────────── */}
      <section id="features" className="py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <span className="text-xs font-bold uppercase tracking-widest mb-3 block" style={{ color: "var(--accent)" }}>
              Fonctionnalités
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold mb-4">Tout ce dont vous avez besoin</h2>
            <p className="text-muted-foreground max-w-lg mx-auto text-base">
              Une plateforme complète pour gérer la traçabilité de vos produits agroalimentaires de bout en bout.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map(({ icon, title, desc }, i) => (
              <FeatureCard key={title} icon={icon} title={title} desc={desc} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ───────────────────────────────── */}
      <section id="how" className="py-24 px-4"
        style={{ background: "color-mix(in oklab, var(--muted) 40%, var(--background))" }}>
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <span className="text-xs font-bold uppercase tracking-widest mb-3 block" style={{ color: "var(--accent)" }}>
              Comment ça marche
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold mb-4">En 3 étapes simples</h2>
            <p className="text-muted-foreground max-w-md mx-auto">
              Démarrez en quelques minutes et offrez une traçabilité transparente à vos clients.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-6 relative">
            {/* Connector lines (desktop only) */}
            <div className="hidden md:block absolute top-8 left-[calc(16.66%+32px)] right-[calc(16.66%+32px)] h-px"
              style={{ background: "linear-gradient(90deg, var(--accent), var(--primary))", opacity: 0.3 }} />
            {steps.map(({ icon, num, title, desc }, i) => (
              <StepCard key={num} icon={icon} num={num} title={title} desc={desc} index={i} />
            ))}
          </div>

          <div className="mt-12 flex justify-center">
            <div className="flex items-center gap-3 px-6 py-3 rounded-xl border text-sm text-muted-foreground"
              style={{ background: "color-mix(in oklab, var(--accent) 5%, var(--card))", borderColor: "color-mix(in oklab, var(--accent) 20%, transparent)" }}>
              <CheckCircle2 size={16} style={{ color: "var(--accent)" }} />
              Aucune installation technique requise — 100% en ligne
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ────────────────────────────────────────── */}
      <section className="py-24 px-4 relative overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: "radial-gradient(ellipse at 50% 50%, color-mix(in oklab, var(--accent) 12%, transparent) 0%, transparent 70%)",
          }}
        />
        <div className="relative max-w-2xl mx-auto text-center">
          <span className="text-xs font-bold uppercase tracking-widest mb-4 block" style={{ color: "var(--accent)" }}>
            Rejoignez-nous
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold mb-4">
            Prêt à tracer vos produits ?
          </h2>
          <p className="text-muted-foreground mb-10 text-base max-w-md mx-auto">
            Rejoignez les producteurs qui font confiance à Naturalink pour valoriser leur travail et renforcer la confiance de leurs clients.
          </p>
          <Link to="/login">
            <Button size="lg" className="glow-btn gap-2 px-12 h-14 text-lg shadow-2xl">
              Commencer maintenant <ArrowRight size={20} />
            </Button>
          </Link>
        </div>
      </section>

      {/* ── Footer ─────────────────────────────────────── */}
      <footer className="border-t py-8 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <Logo size="md" />
          <p className="text-xs text-muted-foreground text-center">
            Naturalink © 2026 — Traçabilité Agroalimentaire par Sticker NFC
          </p>
          <div className="flex gap-4 text-xs text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Fonctionnalités</a>
            <a href="#how"      className="hover:text-foreground transition-colors">Comment ça marche</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
