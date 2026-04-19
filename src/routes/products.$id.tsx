import { createFileRoute, Outlet } from "@tanstack/react-router";
import { ProtectedShell } from "@/components/layout/ProtectedShell";

export const Route = createFileRoute("/products/$id")({
  component: () => <ProtectedShell><Outlet /></ProtectedShell>,
});
