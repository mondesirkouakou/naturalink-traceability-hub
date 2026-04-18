import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth";
import { useEffect } from "react";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    navigate({ to: isAuthenticated ? "/dashboard" : "/login" });
  }, [isAuthenticated, navigate]);
  return <div className="min-h-screen grid place-items-center text-muted-foreground text-sm">Redirection…</div>;
}
