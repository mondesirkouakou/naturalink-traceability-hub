import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ProtectedShell } from "@/components/layout/ProtectedShell";
import { PageHeader } from "@/components/ui-kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader,
  DialogTitle, DialogTrigger, DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Users, Plus, Trash2, KeyRound, Loader2, ShieldCheck, Mail,
  CheckCircle2, Clock, Eye, EyeOff,
} from "lucide-react";
import { toast } from "sonner";
import { useState, useRef } from "react";
import { useAuth } from "@/lib/auth";
import { useNavigate } from "@tanstack/react-router";
import {
  listCollecteurs, createCollecteur, deleteCollecteur, resetCollecteurPassword,
  type CollecteurUser,
} from "@/lib/api/users";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

export const Route = createFileRoute("/users")({
  head: () => ({ meta: [{ title: "Utilisateurs — Naturalink" }] }),
  component: () => <ProtectedShell requiredRole="Super Admin"><UsersPage /></ProtectedShell>,
});

// ─── Page principale ─────────────────────────────────────────────────────────
function UsersPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();

  // Redirect non-admins
  if (user?.role !== "Super Admin") {
    navigate({ to: "/dashboard" });
    return null;
  }

  const { data: collecteurs = [], isLoading } = useQuery({
    queryKey: ["collecteurs"],
    queryFn: listCollecteurs,
  });

  const deleteMut = useMutation({
    mutationFn: deleteCollecteur,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["collecteurs"] });
      toast.success("Collecteur supprimé");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <>
      <PageHeader
        title="Gestion des utilisateurs"
        description="Créez et gérez les comptes Collecteurs qui alimentent la plateforme."
        actions={<CreateCollecteurDialog onCreated={() => qc.invalidateQueries({ queryKey: ["collecteurs"] })} />}
      />

      {/* Stats banner */}
      <div className="flex gap-4 mb-6">
        <div className="flex items-center gap-3 rounded-xl border bg-card px-5 py-4 shadow-sm">
          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
            <ShieldCheck size={20} />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Super Admin</p>
            <p className="font-semibold text-sm">1 compte</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border bg-card px-5 py-4 shadow-sm">
          <div className="h-10 w-10 rounded-full bg-secondary/10 flex items-center justify-center text-secondary">
            <Users size={20} />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Collecteurs</p>
            <p className="font-semibold text-sm">{isLoading ? "…" : `${collecteurs.length} compte${collecteurs.length !== 1 ? "s" : ""}`}</p>
          </div>
        </div>
      </div>

      {/* Tableau */}
      <div className="rounded-xl border bg-card shadow-sm">
        <div className="px-5 py-4 border-b flex items-center gap-2">
          <Users size={16} className="text-muted-foreground" />
          <span className="font-semibold text-sm">Collecteurs enregistrés</span>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center h-40 text-muted-foreground gap-2">
            <Loader2 size={18} className="animate-spin" /> Chargement…
          </div>
        ) : collecteurs.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-16 text-muted-foreground">
            <Users size={40} className="opacity-30" />
            <p className="text-sm">Aucun Collecteur pour l'instant.</p>
            <CreateCollecteurDialog
              trigger={<Button variant="outline" size="sm"><Plus size={14} className="mr-1.5" />Créer le premier</Button>}
              onCreated={() => qc.invalidateQueries({ queryKey: ["collecteurs"] })}
            />
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Utilisateur</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Créé le</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {collecteurs.map((c) => (
                <CollecteurRow
                  key={c.id}
                  collecteur={c}
                  onDelete={() => deleteMut.mutate(c.id)}
                  deleting={deleteMut.isPending && deleteMut.variables === c.id}
                />
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </>
  );
}

// ─── Ligne du tableau ─────────────────────────────────────────────────────────
function CollecteurRow({
  collecteur, onDelete, deleting,
}: {
  collecteur: CollecteurUser;
  onDelete: () => void;
  deleting: boolean;
}) {
  const qc = useQueryClient();
  const initials = collecteur.full_name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <TableRow>
      <TableCell>
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-secondary/15 text-secondary text-xs font-semibold">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="text-sm font-medium">{collecteur.full_name}</p>
            <Badge variant="outline" className="text-[10px] py-0 px-1.5 h-4 border-secondary/40 text-secondary">
              Collecteur
            </Badge>
          </div>
        </div>
      </TableCell>

      <TableCell>
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Mail size={13} />
          {collecteur.email}
        </div>
      </TableCell>

      <TableCell>
        {collecteur.email_confirmed_at ? (
          <span className="inline-flex items-center gap-1 text-xs text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full font-medium">
            <CheckCircle2 size={11} /> Confirmé
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-xs text-amber-600 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded-full font-medium">
            <Clock size={11} /> En attente
          </span>
        )}
      </TableCell>

      <TableCell className="text-sm text-muted-foreground">
        {format(new Date(collecteur.created_at), "dd MMM yyyy", { locale: fr })}
      </TableCell>

      <TableCell className="text-right">
        <div className="flex items-center justify-end gap-2">
          <ResetPasswordDialog
            collecteur={collecteur}
            onReset={() => qc.invalidateQueries({ queryKey: ["collecteurs"] })}
          />
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-destructive hover:bg-destructive/10"
                disabled={deleting}
              >
                {deleting ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Supprimer ce Collecteur ?</AlertDialogTitle>
                <AlertDialogDescription>
                  Le compte de <strong>{collecteur.full_name}</strong> ({collecteur.email}) sera
                  définitivement supprimé. Cette action est irréversible.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Annuler</AlertDialogCancel>
                <AlertDialogAction
                  onClick={onDelete}
                  className="bg-destructive hover:bg-destructive/90"
                >
                  Supprimer
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </TableCell>
    </TableRow>
  );
}

// ─── Dialog : Créer un Collecteur ─────────────────────────────────────────────
function CreateCollecteurDialog({
  onCreated,
  trigger,
}: {
  onCreated: () => void;
  trigger?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const mut = useMutation({
    mutationFn: createCollecteur,
    onSuccess: () => {
      toast.success("Collecteur créé avec succès !");
      setOpen(false);
      onCreated();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    mut.mutate({
      email: fd.get("email") as string,
      password: fd.get("password") as string,
      full_name: fd.get("full_name") as string,
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">
            <Plus size={16} className="mr-1.5" />
            Nouveau Collecteur
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users size={18} className="text-primary" />
            Créer un Collecteur
          </DialogTitle>
          <DialogDescription>
            Le Collecteur pourra gérer Producteurs, Produits et Liens NFC.
          </DialogDescription>
        </DialogHeader>

        <form ref={formRef} onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label htmlFor="full_name">Nom complet</Label>
            <Input
              id="full_name"
              name="full_name"
              placeholder="Jean Kouassi"
              required
              autoComplete="off"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="email">Adresse e-mail</Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="collecteur@naturalink.com"
              required
              autoComplete="off"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">Mot de passe</Label>
            <div className="relative">
              <Input
                id="password"
                name="password"
                type={showPwd ? "text" : "password"}
                placeholder="Minimum 8 caractères"
                minLength={8}
                required
                autoComplete="new-password"
              />
              <button
                type="button"
                onClick={() => setShowPwd((p) => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          <div className="rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground space-y-1">
            <p className="font-medium text-foreground">Accès du Collecteur :</p>
            <p>✅ Gérer les Producteurs</p>
            <p>✅ Gérer les Produits & étapes de traçabilité</p>
            <p>✅ Gérer les Liens NFC</p>
            <p>🚫 Pas d'accès aux Statistiques globales ni aux Utilisateurs</p>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Annuler
            </Button>
            <Button type="submit" disabled={mut.isPending} className="bg-primary hover:bg-primary/90">
              {mut.isPending && <Loader2 size={14} className="mr-1.5 animate-spin" />}
              Créer le compte
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Dialog : Réinitialiser le mot de passe ────────────────────────────────
function ResetPasswordDialog({
  collecteur,
  onReset,
}: {
  collecteur: CollecteurUser;
  onReset: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [showPwd, setShowPwd] = useState(false);

  const mut = useMutation({
    mutationFn: (newPassword: string) =>
      resetCollecteurPassword({ userId: collecteur.id, newPassword }),
    onSuccess: () => {
      toast.success("Mot de passe mis à jour");
      setOpen(false);
      onReset();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    mut.mutate(fd.get("newPassword") as string);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
          <KeyRound size={14} />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <KeyRound size={16} className="text-primary" />
            Réinitialiser le mot de passe
          </DialogTitle>
          <DialogDescription>
            Nouveau mot de passe pour <strong>{collecteur.full_name}</strong>
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label htmlFor="newPassword">Nouveau mot de passe</Label>
            <div className="relative">
              <Input
                id="newPassword"
                name="newPassword"
                type={showPwd ? "text" : "password"}
                placeholder="Minimum 8 caractères"
                minLength={8}
                required
              />
              <button
                type="button"
                onClick={() => setShowPwd((p) => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Annuler</Button>
            <Button type="submit" disabled={mut.isPending}>
              {mut.isPending && <Loader2 size={14} className="mr-1.5 animate-spin" />}
              Mettre à jour
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
