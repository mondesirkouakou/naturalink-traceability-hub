import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { nfcUrl } from "@/lib/utils";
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
import { v4 as uuid } from "uuid";
import { CATEGORIES, STEP_TYPES, type StepType } from "@/lib/mock-data";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { listProducers } from "@/lib/api/producers";
import { createProduct, uploadProductPhoto, updateProduct } from "@/lib/api/products";
import { createStep } from "@/lib/api/steps";
import { useAuth } from "@/lib/auth";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import {
  Check, ChevronRight, ChevronLeft, ImagePlus, X, Plus, Trash2,
  GripVertical, Copy, Download, CheckCircle2, ChevronsUpDown, Loader2,
} from "lucide-react";
import { StepIcon } from "@/components/StepIcon";
import { StatusBadge } from "@/components/StatusBadge";
import { QRCodeSVG } from "qrcode.react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  DndContext, closestCenter, PointerSensor, useSensor, useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove, SortableContext, verticalListSortingStrategy, useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

export const Route = createFileRoute("/products/new")({
  head: () => ({ meta: [{ title: "Nouveau produit — Naturalink" }] }),
  component: () => <ProtectedShell><NewProductWizard /></ProtectedShell>,
});

type WizardStep = { id: string; type: string; title: string; description: string; date: string; locationName: string; city: string; photos: string[] };

const STEPS = ["Informations", "Photos", "Étapes", "Validation", "Lien NFC"] as const;

function NewProductWizard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const qc = useQueryClient();
  const [step, setStep] = useState(0);

  const [name, setName] = useState("");
  const [category, setCategory] = useState<string>("");
  const [producerId, setProducerId] = useState("");
  const [region, setRegion] = useState("");
  const [shortDesc, setShortDesc] = useState("");
  const [longDesc, setLongDesc] = useState("");
  const [mainPhoto, setMainPhoto] = useState<string | null>(null);
  const [mainPhotoFile, setMainPhotoFile] = useState<File | null>(null);
  const [photos, setPhotos] = useState<string[]>([]);
  const [steps, setSteps] = useState<WizardStep[]>([]);
  const [status, setStatus] = useState<"Brouillon" | "Actif">("Actif");
  const [nfcId] = useState(uuid());

  const next = () => setStep((s) => Math.min(s + 1, STEPS.length - 1));
  const prev = () => setStep((s) => Math.max(s - 1, 0));

  const { data: dbProducers = [] } = useQuery({
    queryKey: ["producers"],
    queryFn: listProducers,
  });

  const publishMut = useMutation({
    mutationFn: async () => {
      const producer = dbProducers.find((p: any) => p.id === producerId);
      const dbStatus = status === "Actif" ? "active" : "draft";

      const product = await createProduct({
        id: nfcId,
        producer_id: producerId,
        name,
        category: category as any,
        short_description: shortDesc || null,
        long_description: longDesc || null,
        region: region || producer?.region || "",
        country: producer?.country || "",
        status: dbStatus,
        nfc_url: nfcUrl(nfcId),
        main_photo_url: null,
      });

      if (mainPhotoFile) {
        const photoUrl = await uploadProductPhoto(product.id, mainPhotoFile);
        if (photoUrl) {
          await updateProduct(product.id, { main_photo_url: photoUrl });
        }
      }

      await Promise.all(
        steps.map((s, i) =>
          createStep({
            product_id: product.id,
            step_type: s.type as any,
            title: s.title || s.type,
            description: s.description || "",
            step_date: s.date || new Date().toISOString().slice(0, 10),
            location_name: s.locationName || null,
            location_city: s.city || null,
            photos: [],
            sort_order: i,
          })
        )
      );

      return product;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["products"] });
    },
    onError: (e: any) => toast.error(e.message),
  });

  return (
    <>
      <PageHeader
        title="Nouveau produit"
        description="Créez un produit traçable en 5 étapes."
        actions={<Button variant="outline" onClick={() => navigate({ to: "/products" })}>Annuler</Button>}
      />

      <Stepper current={step} />

      <div className="mt-6">
        {step === 0 && <Step1 {...{ name, setName, category, setCategory, producerId, setProducerId, region, setRegion, shortDesc, setShortDesc, longDesc, setLongDesc, dbProducers }} />}
        {step === 1 && <Step2 {...{ mainPhoto, setMainPhoto, setMainPhotoFile, photos, setPhotos }} />}
        {step === 2 && <Step3 {...{ steps, setSteps }} />}
        {step === 3 && <Step4 {...{ name, category, producerId, steps, photos, mainPhoto, status, setStatus, dbProducers }} />}
        {step === 4 && <Step5 nfcId={nfcId} name={name} />}
      </div>

      <div className="mt-8 flex items-center justify-between">
        <Button variant="outline" onClick={prev} disabled={step === 0}>
          <ChevronLeft size={16} className="mr-1" />Précédent
        </Button>
        {step < STEPS.length - 1 ? (
          <Button
            disabled={step === 3 && publishMut.isPending}
            onClick={async () => {
              if (step === 3) {
                await publishMut.mutateAsync();
              }
              next();
            }}
            className="bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            {step === 3 && publishMut.isPending
              ? <><Loader2 size={16} className="mr-1 animate-spin" />Publication…</>
              : <>{step === 3 ? "Publier le produit" : "Suivant"}<ChevronRight size={16} className="ml-1" /></>
            }
          </Button>
        ) : (
          <Button asChild className="bg-primary hover:bg-primary/90 text-primary-foreground">
            <Link to="/products">Terminer</Link>
          </Button>
        )}
      </div>
    </>
  );
}

function Stepper({ current }: { current: number }) {
  return (
    <div className="rounded-xl border bg-card p-4 shadow-sm overflow-x-auto">
      <ol className="flex items-center min-w-max gap-2">
        {STEPS.map((label, i) => {
          const done = i < current;
          const active = i === current;
          return (
            <li key={label} className="flex items-center gap-2">
              <div className={cn(
                "h-8 w-8 rounded-full grid place-items-center text-xs font-semibold border-2",
                done && "bg-secondary text-white border-secondary",
                active && "bg-primary text-primary-foreground border-primary",
                !done && !active && "bg-muted text-muted-foreground border-border",
              )}>
                {done ? <Check size={14} /> : i + 1}
              </div>
              <span className={cn("text-sm font-medium", active ? "text-foreground" : "text-muted-foreground")}>{label}</span>
              {i < STEPS.length - 1 && <ChevronRight size={14} className="mx-1 text-muted-foreground" />}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/* ---------------- Step 1 ---------------- */
function Step1(props: any) {
  const [openProducer, setOpenProducer] = useState(false);
  const selectedProducerName = props.dbProducers.find((p: any) => p.id === props.producerId)?.name;
  return (
    <div className="rounded-xl border bg-card p-6 shadow-sm space-y-5">
      <h3 className="font-semibold">Informations générales</h3>
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Nom du produit" required>
          <Input value={props.name} onChange={(e) => props.setName(e.target.value)} placeholder="Ex. Cacao pure origine…" />
        </Field>
        <Field label="Catégorie" required>
          <Select value={props.category} onValueChange={props.setCategory}>
            <SelectTrigger><SelectValue placeholder="Choisir…" /></SelectTrigger>
            <SelectContent>{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
          </Select>
        </Field>
        <Field label="Producteur associé" required>
          <Popover open={openProducer} onOpenChange={setOpenProducer}>
            <PopoverTrigger asChild>
              <Button variant="outline" role="combobox" aria-expanded={openProducer} className="w-full justify-between font-normal text-left px-3 shadow-none border-input">
                <span className={cn("truncate", !props.producerId && "text-muted-foreground")}>
                  {selectedProducerName || "Rechercher un producteur…"}
                </span>
                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
              <Command>
                <CommandInput placeholder="Nom du producteur…" />
                <CommandList>
                  <CommandEmpty>Aucun producteur trouvé.</CommandEmpty>
                  <CommandGroup>
                    {props.dbProducers.map((p: any) => (
                      <CommandItem
                        key={p.id}
                        value={p.name}
                        onSelect={() => {
                          props.setProducerId(p.id);
                          setOpenProducer(false);
                        }}
                      >
                        <Check className={cn("mr-2 h-4 w-4", props.producerId === p.id ? "opacity-100" : "opacity-0")} />
                        {p.name} — <span className="text-muted-foreground text-xs ml-1">{p.country}</span>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        </Field>
        <Field label="Région de production">
          <Input value={props.region} onChange={(e) => props.setRegion(e.target.value)} placeholder="Ex. Sud-Comoé" />
        </Field>
      </div>
      <Field label={`Description courte (${props.shortDesc.length}/500)`}>
        <Textarea maxLength={500} rows={3} value={props.shortDesc} onChange={(e) => props.setShortDesc(e.target.value)} />
      </Field>
      <Field label="Description longue">
        <Textarea rows={6} value={props.longDesc} onChange={(e) => props.setLongDesc(e.target.value)} />
      </Field>
    </div>
  );
}

/* ---------------- Step 2 ---------------- */
function Step2({ mainPhoto, setMainPhoto, setMainPhotoFile, photos, setPhotos }: any) {
  const main = useDropzone({
    accept: { "image/*": [] }, maxFiles: 1,
    onDrop: (f) => { if (f[0]) { setMainPhoto(URL.createObjectURL(f[0])); setMainPhotoFile(f[0]); } },
  });
  const sec = useDropzone({
    accept: { "image/*": [] }, maxFiles: 4,
    onDrop: (files) => setPhotos((prev: string[]) => [...prev, ...files.map((f) => URL.createObjectURL(f))].slice(0, 4)),
  });
  return (
    <div className="space-y-6">
      <div className="rounded-xl border bg-card p-6 shadow-sm">
        <h3 className="font-semibold mb-4">Photo principale</h3>
        {mainPhoto ? (
          <div className="relative rounded-lg overflow-hidden border max-w-md aspect-video">
            <img src={mainPhoto} alt="" className="w-full h-full object-cover" />
            <button onClick={() => setMainPhoto(null)} className="absolute top-2 right-2 h-7 w-7 rounded-full bg-black/60 text-white grid place-items-center"><X size={14} /></button>
          </div>
        ) : (
          <div {...main.getRootProps()}
            className={cn("max-w-md aspect-video rounded-lg border-2 border-dashed grid place-items-center text-center cursor-pointer transition",
              main.isDragActive ? "border-primary bg-primary-soft" : "border-border hover:border-primary/50 hover:bg-muted/40")}>
            <input {...main.getInputProps()} />
            <div>
              <ImagePlus size={32} className="mx-auto text-muted-foreground" />
              <p className="mt-2 text-sm font-medium">Glisser-déposer ou cliquer</p>
              <p className="text-xs text-muted-foreground">Format paysage recommandé</p>
            </div>
          </div>
        )}
      </div>
      <div className="rounded-xl border bg-card p-6 shadow-sm">
        <h3 className="font-semibold mb-1">Photos secondaires (optionnel)</h3>
        <p className="text-xs text-muted-foreground mb-4">Jusqu'à 4 photos.</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {photos.map((p: string, i: number) => (
            <div key={i} className="relative aspect-square rounded-lg overflow-hidden border">
              <img src={p} alt="" className="w-full h-full object-cover" />
              <button onClick={() => setPhotos(photos.filter((_: any, j: number) => j !== i))}
                className="absolute top-1 right-1 h-6 w-6 rounded-full bg-black/60 text-white grid place-items-center"><X size={12} /></button>
            </div>
          ))}
          {photos.length < 4 && (
            <div {...sec.getRootProps()}
              className={cn("aspect-square rounded-lg border-2 border-dashed grid place-items-center cursor-pointer transition",
                sec.isDragActive ? "border-primary bg-primary-soft" : "border-border hover:border-primary/50 hover:bg-muted/40")}>
              <input {...sec.getInputProps()} />
              <div className="text-center text-muted-foreground"><Plus size={20} className="mx-auto" /><p className="text-xs mt-1">Ajouter</p></div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------------- Step 3 ---------------- */
function SortableStepCard({ step, onChange, onDelete }: { step: WizardStep; onChange: (s: WizardStep) => void; onDelete: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: step.id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 };
  return (
    <div ref={setNodeRef} style={style} className="rounded-xl border bg-card p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <button {...attributes} {...listeners} className="mt-2 text-muted-foreground hover:text-foreground cursor-grab"><GripVertical size={18} /></button>
        <StepIcon type={step.type} size={36} />
        <div className="flex-1 grid sm:grid-cols-2 gap-3">
          <Field label="Type">
            <Input 
              list="step-types" 
              placeholder="Ex. Récolte..."
              value={step.type} 
              onChange={(e) => onChange({ ...step, type: e.target.value as any })} 
            />
          </Field>
          <Field label="Titre"><Input value={step.title} onChange={(e) => onChange({ ...step, title: e.target.value })} /></Field>
          <Field label="Date"><Input type="date" value={step.date} onChange={(e) => onChange({ ...step, date: e.target.value })} /></Field>
          <Field label="Lieu"><Input placeholder="Ex. Plantation, ville" value={`${step.locationName}${step.city ? ", " + step.city : ""}`} onChange={(e) => { const [n, c] = e.target.value.split(","); onChange({ ...step, locationName: (n ?? "").trim(), city: (c ?? "").trim() }); }} /></Field>
          <div className="sm:col-span-2">
            <Label className="text-sm">Description</Label>
            <Textarea rows={2} value={step.description} onChange={(e) => onChange({ ...step, description: e.target.value })} />
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={onDelete} className="text-destructive hover:text-destructive"><Trash2 size={16} /></Button>
      </div>
    </div>
  );
}

function Step3({ steps, setSteps }: { steps: WizardStep[]; setSteps: (s: WizardStep[]) => void }) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));
  const onDragEnd = (e: DragEndEvent) => {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const oldIdx = steps.findIndex((s) => s.id === active.id);
    const newIdx = steps.findIndex((s) => s.id === over.id);
    setSteps(arrayMove(steps, oldIdx, newIdx));
  };
  const add = () => setSteps([...steps, { id: uuid(), type: "récolte", title: "", description: "", date: "", locationName: "", city: "", photos: [] }]);

  return (
    <div className="space-y-4">
      <div className="rounded-xl border bg-card p-5 shadow-sm flex items-center justify-between">
        <div>
          <h3 className="font-semibold">Étapes de traçabilité</h3>
          <p className="text-xs text-muted-foreground">Glissez pour réorganiser. {steps.length} étape{steps.length > 1 ? "s" : ""}.</p>
        </div>
        <Button onClick={add} className="bg-primary hover:bg-primary/90 text-primary-foreground"><Plus size={16} className="mr-1.5" />Ajouter une étape</Button>
      </div>
      {steps.length === 0 && (
        <div className="rounded-xl border border-dashed bg-muted/30 p-10 text-center text-sm text-muted-foreground">
          Aucune étape — cliquez sur « Ajouter une étape » pour commencer.
        </div>
      )}
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={steps.map((s) => s.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-3">
            {steps.map((s) => (
              <SortableStepCard key={s.id} step={s}
                onChange={(updated) => setSteps(steps.map((x) => x.id === s.id ? updated : x))}
                onDelete={() => setSteps(steps.filter((x) => x.id !== s.id))} />
            ))}
          </div>
        </SortableContext>
      </DndContext>
      <datalist id="step-types">
        {STEP_TYPES.map((t) => <option key={t} value={t} />)}
      </datalist>
    </div>
  );
}

/* ---------------- Step 4 ---------------- */
function Step4({ name, category, producerId, steps, photos, mainPhoto, status, setStatus, dbProducers }: any) {
  const prod = dbProducers.find((p: any) => p.id === producerId);
  return (
    <div className="grid lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 rounded-xl border bg-card p-5 shadow-sm">
        <h3 className="font-semibold mb-4">Aperçu</h3>
        {mainPhoto && <div className="aspect-video rounded-lg overflow-hidden mb-4"><img src={mainPhoto} alt="" className="w-full h-full object-cover" /></div>}
        <h2 className="text-xl font-bold">{name || "Nom du produit"}</h2>
        <p className="text-sm text-muted-foreground">{prod?.name ?? "Producteur non défini"} · {category || "Catégorie"}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <StatusBadge status={status} />
          <span className="text-xs px-2 py-0.5 rounded-full bg-muted">{steps.length} étapes</span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-muted">{photos.length} photos</span>
        </div>
      </div>
      <div className="rounded-xl border bg-card p-5 shadow-sm space-y-4">
        <h3 className="font-semibold">Statut de publication</h3>
        <div className="space-y-2">
          {(["Brouillon", "Actif"] as const).map((s) => (
            <button key={s} type="button" onClick={() => setStatus(s)}
              className={cn("w-full text-left p-3 rounded-lg border transition", status === s ? "border-primary bg-primary-soft" : "hover:bg-muted/40")}>
              <div className="flex items-center justify-between">
                <span className="font-medium text-sm">{s}</span>
                {status === s && <Check size={16} className="text-primary" />}
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                {s === "Brouillon" ? "Sauvegardé sans publier le lien NFC." : "Visible immédiatement après scan."}
              </p>
            </button>
          ))}
        </div>
        <div className="rounded-lg bg-muted/40 p-3 text-xs space-y-1">
          <div className="flex justify-between"><span className="text-muted-foreground">Nom :</span><span className="font-medium">{name || "—"}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Producteur :</span><span className="font-medium">{prod?.name ?? "—"}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Étapes :</span><span className="font-medium">{steps.length}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Photos :</span><span className="font-medium">{photos.length}</span></div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Step 5 ---------------- */
function Step5({ nfcId, name }: { nfcId: string; name: string }) {
  const url = nfcUrl(nfcId);
  const copy = () => { navigator.clipboard.writeText(url); toast.success("Lien copié dans le presse-papier"); };
  const download = () => {
    const svg = document.querySelector("#nfc-qr svg");
    if (!svg) return;
    const blob = new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
    a.download = `naturalink-${nfcId}.svg`; a.click();
    toast.success("QR Code téléchargé");
  };
  return (
    <div className="rounded-xl border bg-card p-6 md:p-10 shadow-sm">
      <div className="text-center max-w-2xl mx-auto">
        <div className="h-16 w-16 mx-auto rounded-full bg-secondary/15 text-secondary grid place-items-center"><CheckCircle2 size={32} /></div>
        <h2 className="mt-4 text-2xl font-bold">Produit publié avec succès !</h2>
        <p className="mt-1 text-sm text-muted-foreground">{name || "Votre produit"} est désormais traçable via NFC.</p>

        <div className="mt-8 inline-flex flex-col items-center gap-4">
          <div id="nfc-qr" className="p-5 bg-white rounded-xl border shadow-sm">
            <QRCodeSVG value={url} size={220} level="H" fgColor="#1B5E20" />
          </div>
          <div className="font-mono text-sm text-accent-foreground bg-accent-soft border border-accent/30 px-3 py-2 rounded-lg break-all max-w-md">
            {url}
          </div>
          <div className="flex gap-2 flex-wrap justify-center">
            <Button onClick={copy} variant="outline"><Copy size={15} className="mr-1.5" />Copier le lien</Button>
            <Button onClick={download} className="bg-primary hover:bg-primary/90 text-primary-foreground"><Download size={15} className="mr-1.5" />Télécharger le QR Code</Button>
          </div>
        </div>

        <div className="mt-8 text-left rounded-lg bg-muted/40 p-4 text-sm">
          <p className="font-semibold mb-2">Prochaines étapes</p>
          <ol className="list-decimal pl-5 space-y-1 text-muted-foreground">
            <li>Encodez ce lien dans un sticker NFC via votre app Flutter Naturalink.</li>
            <li>Apposez le sticker sur l'emballage du produit.</li>
            <li>Les consommateurs pourront scanner pour découvrir l'origine et le parcours du produit.</li>
          </ol>
        </div>
      </div>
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
