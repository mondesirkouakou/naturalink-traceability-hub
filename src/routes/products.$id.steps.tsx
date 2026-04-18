import { createFileRoute, useParams, Link } from "@tanstack/react-router";
import { ProtectedShell } from "@/components/layout/ProtectedShell";
import { PageHeader } from "@/components/ui-kit";
import { getProduct, STEP_TYPES, type StepType, type TraceabilityStep } from "@/lib/mock-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { StepIcon } from "@/components/StepIcon";
import { Plus, Pencil, Trash2, GripVertical, MapPin } from "lucide-react";
import { useState } from "react";
import { v4 as uuid } from "uuid";
import { format } from "date-fns";
import { toast } from "sonner";
import {
  DndContext, closestCenter, PointerSensor, useSensor, useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove, SortableContext, verticalListSortingStrategy, useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

export const Route = createFileRoute("/products/$id/steps")({
  head: () => ({ meta: [{ title: "Étapes — Naturalink" }] }),
  component: () => <ProtectedShell><StepsPage /></ProtectedShell>,
});

function StepsPage() {
  const { id } = useParams({ from: "/products/$id/steps" });
  const product = getProduct(id);
  const [steps, setSteps] = useState<TraceabilityStep[]>(product?.steps ?? []);
  const [editing, setEditing] = useState<TraceabilityStep | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));

  if (!product) return <div className="text-center py-20 text-muted-foreground">Produit introuvable.</div>;

  const onDragEnd = (e: DragEndEvent) => {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const oldIdx = steps.findIndex((s) => s.id === active.id);
    const newIdx = steps.findIndex((s) => s.id === over.id);
    setSteps(arrayMove(steps, oldIdx, newIdx));
  };

  const onSave = (s: TraceabilityStep) => {
    setSteps((prev) => prev.some((x) => x.id === s.id) ? prev.map((x) => x.id === s.id ? s : x) : [...prev, s]);
    setEditing(null);
    toast.success("Étape enregistrée");
  };

  return (
    <>
      <PageHeader
        title="Étapes de traçabilité"
        description={<><Link to="/products/$id" params={{ id: product.id }} className="hover:underline">{product.name}</Link></> as any}
        actions={
          <Button onClick={() => setEditing({ id: uuid(), type: "Récolte", title: "", description: "", date: "", locationName: "", city: "", photos: [] })} className="bg-primary hover:bg-primary/90 text-primary-foreground">
            <Plus size={16} className="mr-1.5" />Ajouter une étape
          </Button>
        }
      />

      <div className="rounded-xl border bg-card p-6 shadow-sm">
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={steps.map((s) => s.id)} strategy={verticalListSortingStrategy}>
            <ol className="relative border-l-2 border-border ml-5 space-y-4">
              {steps.map((s) => <SortableItem key={s.id} step={s} onEdit={() => setEditing(s)} onDelete={() => setSteps(steps.filter((x) => x.id !== s.id))} />)}
            </ol>
          </SortableContext>
        </DndContext>
        {steps.length === 0 && <p className="text-sm text-muted-foreground text-center py-8">Aucune étape — ajoutez la première.</p>}
      </div>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{editing && steps.some((s) => s.id === editing.id) ? "Modifier l'étape" : "Nouvelle étape"}</DialogTitle></DialogHeader>
          {editing && <StepForm step={editing} onChange={setEditing} />}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>Annuler</Button>
            <Button onClick={() => editing && onSave(editing)} className="bg-primary hover:bg-primary/90 text-primary-foreground">Enregistrer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function SortableItem({ step, onEdit, onDelete }: { step: TraceabilityStep; onEdit: () => void; onDelete: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: step.id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 };
  return (
    <li ref={setNodeRef} style={style} className="pl-6 relative">
      <div className="absolute -left-[22px] top-2"><StepIcon type={step.type} size={40} /></div>
      <div className="rounded-lg border bg-background p-4 flex items-start gap-3">
        <button {...attributes} {...listeners} className="text-muted-foreground hover:text-foreground cursor-grab mt-1"><GripVertical size={16} /></button>
        <div className="flex-1">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <p className="text-[11px] uppercase tracking-wider font-semibold text-muted-foreground">{step.type}</p>
              <h4 className="font-semibold">{step.title || "Sans titre"}</h4>
            </div>
            <span className="text-xs text-muted-foreground">{step.date && format(new Date(step.date), "dd/MM/yyyy")}</span>
          </div>
          {step.description && <p className="text-sm text-muted-foreground mt-1">{step.description}</p>}
          {(step.locationName || step.city) && <p className="text-xs text-muted-foreground mt-2 inline-flex items-center gap-1"><MapPin size={11} />{step.locationName}{step.city ? `, ${step.city}` : ""}</p>}
          {step.photos.length > 0 && (
            <div className="mt-3 flex gap-2 flex-wrap">
              {step.photos.map((ph, i) => <img key={i} src={ph} alt="" className="h-14 w-14 object-cover rounded border" />)}
            </div>
          )}
        </div>
        <div className="flex flex-col gap-1">
          <Button variant="ghost" size="icon" onClick={onEdit}><Pencil size={14} /></Button>
          <Button variant="ghost" size="icon" onClick={onDelete} className="text-destructive hover:text-destructive"><Trash2 size={14} /></Button>
        </div>
      </div>
    </li>
  );
}

function StepForm({ step, onChange }: { step: TraceabilityStep; onChange: (s: TraceabilityStep) => void }) {
  return (
    <div className="space-y-3">
      <Field label="Type">
        <Select value={step.type} onValueChange={(v) => onChange({ ...step, type: v as StepType })}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>{STEP_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
        </Select>
      </Field>
      <Field label="Titre"><Input value={step.title} onChange={(e) => onChange({ ...step, title: e.target.value })} /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Date"><Input type="date" value={step.date} onChange={(e) => onChange({ ...step, date: e.target.value })} /></Field>
        <Field label="Ville"><Input value={step.city} onChange={(e) => onChange({ ...step, city: e.target.value })} /></Field>
      </div>
      <Field label="Lieu"><Input value={step.locationName} onChange={(e) => onChange({ ...step, locationName: e.target.value })} /></Field>
      <Field label="Description"><Textarea rows={3} value={step.description} onChange={(e) => onChange({ ...step, description: e.target.value })} /></Field>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (<div className="space-y-1.5"><Label className="text-sm">{label}</Label>{children}</div>);
}
