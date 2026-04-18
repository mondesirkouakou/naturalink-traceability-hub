import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ProtectedShell } from "@/components/layout/ProtectedShell";
import { PageHeader } from "@/components/ui-kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { useDropzone } from "react-dropzone";
import { useState } from "react";
import { Upload, ImagePlus, Save, X } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/producers/new")({
  head: () => ({ meta: [{ title: "Nouveau Producteur — Naturalink" }] }),
  component: () => <ProtectedShell><NewProducer /></ProtectedShell>,
});

function NewProducer() {
  const navigate = useNavigate();
  const [photo, setPhoto] = useState<string | null>(null);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { "image/*": [] }, maxFiles: 1,
    onDrop: (files) => {
      if (files[0]) setPhoto(URL.createObjectURL(files[0]));
    },
  });

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Producteur créé avec succès");
    navigate({ to: "/producers" });
  };

  return (
    <>
      <PageHeader
        title="Nouveau producteur"
        description="Ajoutez un nouveau partenaire à votre réseau."
      />

      <form onSubmit={onSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <div className="rounded-xl border bg-card p-5 shadow-sm">
            <Label className="mb-2 block">Photo</Label>
            {photo ? (
              <div className="relative rounded-lg overflow-hidden border aspect-square">
                <img src={photo} alt="aperçu" className="object-cover w-full h-full" />
                <button type="button" onClick={() => setPhoto(null)}
                  className="absolute top-2 right-2 h-7 w-7 rounded-full bg-black/60 text-white grid place-items-center hover:bg-black/80">
                  <X size={14} />
                </button>
              </div>
            ) : (
              <div
                {...getRootProps()}
                className={`aspect-square rounded-lg border-2 border-dashed grid place-items-center text-center cursor-pointer transition
                  ${isDragActive ? "border-primary bg-primary-soft" : "border-border hover:border-primary/50 hover:bg-muted/40"}`}
              >
                <input {...getInputProps()} />
                <div>
                  <ImagePlus size={32} className="mx-auto text-muted-foreground" />
                  <p className="mt-3 text-sm font-medium">Glisser-déposer une photo</p>
                  <p className="text-xs text-muted-foreground">PNG, JPG · max 5 Mo</p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <Section title="Informations générales">
            <Field label="Nom complet / Raison sociale" required>
              <Input required placeholder="Coopérative …" />
            </Field>
            <Field label="Description">
              <Textarea rows={4} placeholder="Une brève présentation du producteur…" />
            </Field>
          </Section>

          <Section title="Localisation">
            <div className="grid sm:grid-cols-3 gap-4">
              <Field label="Pays">
                <Select>
                  <SelectTrigger><SelectValue placeholder="Choisir…" /></SelectTrigger>
                  <SelectContent>
                    {["Côte d'Ivoire", "Ghana", "Sénégal", "Burkina Faso", "Mali", "Cameroun"].map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Région"><Input placeholder="Ex. Sud-Comoé" /></Field>
              <Field label="Ville"><Input placeholder="Ex. Aboisso" /></Field>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Latitude (optionnel)"><Input type="number" step="any" placeholder="5.4708" /></Field>
              <Field label="Longitude (optionnel)"><Input type="number" step="any" placeholder="-3.2069" /></Field>
            </div>
          </Section>

          <Section title="Contact">
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Email"><Input type="email" placeholder="contact@…" /></Field>
              <Field label="Téléphone"><Input placeholder="+225 …" /></Field>
            </div>
          </Section>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => navigate({ to: "/producers" })}>Annuler</Button>
            <Button type="submit" className="bg-primary hover:bg-primary/90 text-primary-foreground">
              <Save size={16} className="mr-1.5" />Enregistrer
            </Button>
          </div>
        </div>
      </form>
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border bg-card p-5 shadow-sm space-y-4">
      <h3 className="font-semibold text-sm flex items-center gap-2">
        <Upload size={14} className="text-primary" />{title}
      </h3>
      {children}
    </div>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm">{label}{required && <span className="text-destructive ml-0.5">*</span>}</Label>
      {children}
    </div>
  );
}
