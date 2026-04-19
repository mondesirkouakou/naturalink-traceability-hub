import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Connexion — Naturalink" }] }),
  component: LoginPage,
});

function LoginPage() {
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate({ to: user?.role === "Super Admin" ? "/dashboard" : "/producers" });
    }
  }, [isAuthenticated, user?.role, navigate]);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Veuillez renseigner email et mot de passe");
      return;
    }
    setLoading(true);
    try {
      await login(email, password);
      toast.success("Connexion réussie");
      // La redirection se fera automatiquement via le useEffect au changement d'état de `isAuthenticated`
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Identifiants incorrects";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4 py-10"
      style={{
        backgroundImage:
          "radial-gradient(circle at 15% 20%, color-mix(in oklab, var(--primary) 12%, transparent) 0%, transparent 50%), radial-gradient(circle at 85% 80%, color-mix(in oklab, var(--accent) 14%, transparent) 0%, transparent 50%)",
      }}
    >
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <Logo size="lg" />
          <p className="mt-3 text-sm text-muted-foreground text-center">
            Traçabilité Agroalimentaire par Sticker NFC
          </p>
        </div>

        <div className="bg-card border rounded-2xl shadow-lg p-7 md:p-8">
          <h1 className="text-xl font-bold tracking-tight">Accéder à votre espace</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Connectez-vous pour gérer vos produits et liens NFC.
          </p>

          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email" type="email" autoComplete="email"
                value={email} onChange={(e) => setEmail(e.target.value)}
                placeholder="vous@exemple.com"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Mot de passe</Label>
                <button type="button" className="text-xs text-primary hover:underline">
                  Mot de passe oublié ?
                </button>
              </div>
              <div className="relative">
                <Input
                  id="password" type={show ? "text" : "password"} autoComplete="current-password"
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-muted-foreground hover:text-foreground"
                  aria-label="Afficher le mot de passe"
                >
                  {show ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <Button
              type="submit" disabled={loading}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground h-11 text-sm font-semibold"
            >
              {loading ? <Loader2 className="animate-spin" size={16} /> : "Connexion"}
            </Button>
          </form>
        </div>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          Naturalink © 2026 — Traçabilité Agroalimentaire
        </p>
      </div>
    </div>
  );
}
