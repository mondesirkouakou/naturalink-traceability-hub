import type { ReactNode } from "react";
import { useAuth } from "@/lib/auth";
import type { Role } from "@/lib/auth";
import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { AppLayout } from "@/components/layout/AppLayout";
import { ShieldAlert } from "lucide-react";

interface ProtectedShellProps {
  children: ReactNode;
  /** Si défini, seul l'utilisateur avec ce rôle exact peut accéder à la page. */
  requiredRole?: Role;
}

export function ProtectedShell({ children, requiredRole }: ProtectedShellProps) {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // give AuthProvider a tick to hydrate from localStorage
    const t = setTimeout(() => setReady(true), 0);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (ready && !isAuthenticated) {
      navigate({ to: "/login" });
    }
  }, [ready, isAuthenticated, navigate]);

  if (!ready) {
    return <div className="min-h-screen grid place-items-center text-muted-foreground text-sm">Chargement…</div>;
  }
  if (!isAuthenticated) return null;

  // Vérification du rôle requis
  if (requiredRole && user?.role !== requiredRole) {
    return (
      <AppLayout>
        <div className="flex flex-col items-center justify-center gap-4 py-24 text-center">
          <div className="h-16 w-16 rounded-full bg-destructive/10 flex items-center justify-center text-destructive">
            <ShieldAlert size={32} />
          </div>
          <h2 className="text-xl font-semibold">Accès restreint</h2>
          <p className="text-muted-foreground text-sm max-w-sm">
            Cette section est réservée aux <strong>{requiredRole}s</strong>.<br />
            Votre rôle actuel (<em>{user?.role}</em>) ne vous permet pas d'y accéder.
          </p>
        </div>
      </AppLayout>
    );
  }

  return <AppLayout>{children}</AppLayout>;
}
