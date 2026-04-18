import type { ReactNode } from "react";
import { useAuth } from "@/lib/auth";
import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { AppLayout } from "@/components/layout/AppLayout";

export function ProtectedShell({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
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

  return <AppLayout>{children}</AppLayout>;
}
