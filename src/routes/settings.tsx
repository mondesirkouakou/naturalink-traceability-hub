import { createFileRoute } from "@tanstack/react-router";
import { ProtectedShell } from "@/components/layout/ProtectedShell";
import { PageHeader } from "@/components/ui-kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/lib/auth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: [{ title: "Paramètres — Naturalink" }] }),
  component: () => <ProtectedShell><SettingsPage /></ProtectedShell>,
});

function SettingsPage() {
  const { user } = useAuth();
  return (
    <>
      <PageHeader title="Paramètres" description="Profil, notifications et préférences." />

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="rounded-xl border bg-card p-6 shadow-sm text-center">
          <Avatar className="h-20 w-20 mx-auto">
            <AvatarImage src={user?.avatar} />
            <AvatarFallback>{user?.name?.[0]}</AvatarFallback>
          </Avatar>
          <h3 className="mt-3 font-semibold">{user?.name}</h3>
          <p className="text-xs text-muted-foreground">{user?.email}</p>
          <Badge variant="outline" className="mt-2 border-secondary/40 text-secondary">{user?.role}</Badge>
          <Button variant="outline" className="mt-4 w-full">Changer la photo</Button>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-xl border bg-card p-6 shadow-sm space-y-4">
            <h3 className="font-semibold">Informations du compte</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Nom complet"><Input defaultValue={user?.name} /></Field>
              <Field label="Email"><Input defaultValue={user?.email} /></Field>
              <Field label="Téléphone"><Input placeholder="+225 …" /></Field>
              <Field label="Langue"><Input defaultValue="Français" /></Field>
            </div>
            <Button onClick={() => toast.success("Modifications enregistrées")} className="bg-primary hover:bg-primary/90 text-primary-foreground">Enregistrer</Button>
          </div>

          <div className="rounded-xl border bg-card p-6 shadow-sm space-y-4">
            <h3 className="font-semibold">Notifications</h3>
            {[
              { label: "Email — nouveau scan d'un produit", desc: "Recevoir un email à chaque scan NFC" },
              { label: "Email — nouveau producteur ajouté", desc: "Notifications hebdomadaires" },
              { label: "Notifications push", desc: "Sur navigateur" },
            ].map((n, i) => (
              <div key={i} className="flex items-center justify-between gap-4 py-2">
                <div>
                  <p className="text-sm font-medium">{n.label}</p>
                  <p className="text-xs text-muted-foreground">{n.desc}</p>
                </div>
                <Switch defaultChecked={i < 1} />
              </div>
            ))}
          </div>

          <div className="rounded-xl border bg-card p-6 shadow-sm space-y-4">
            <h3 className="font-semibold">Sécurité</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Mot de passe actuel"><Input type="password" /></Field>
              <Field label="Nouveau mot de passe"><Input type="password" /></Field>
            </div>
            <Button variant="outline">Mettre à jour le mot de passe</Button>
          </div>
        </div>
      </div>
    </>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (<div className="space-y-1.5"><Label className="text-sm">{label}</Label>{children}</div>);
}
