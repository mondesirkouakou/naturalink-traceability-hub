import {
  Wheat, FlaskConical, Sun, Settings2, CheckCircle2,
  Package, Truck, Award, MoreHorizontal,
} from "lucide-react";
import type { StepType } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const map: Record<StepType, { icon: React.ComponentType<{ className?: string }>; color: string }> = {
  "Récolte":          { icon: Wheat,         color: "bg-secondary text-white" },
  "Fermentation":     { icon: FlaskConical,  color: "bg-accent text-accent-foreground" },
  "Séchage":          { icon: Sun,           color: "bg-accent text-accent-foreground" },
  "Transformation":   { icon: Settings2,     color: "bg-primary text-primary-foreground" },
  "Contrôle qualité": { icon: CheckCircle2,  color: "bg-secondary text-white" },
  "Conditionnement":  { icon: Package,       color: "bg-primary text-primary-foreground" },
  "Transport":        { icon: Truck,         color: "bg-chart-4 text-white" },
  "Certification":    { icon: Award,         color: "bg-accent text-accent-foreground" },
  "Autre":            { icon: MoreHorizontal,color: "bg-muted text-muted-foreground" },
};

export function StepIcon({ type, size = 40, className }: { type: StepType; size?: number; className?: string }) {
  const { icon: Icon, color } = map[type];
  return (
    <span
      className={cn("inline-grid place-items-center rounded-full shadow-sm shrink-0", color, className)}
      style={{ width: size, height: size }}
    >
      <Icon className="" />
    </span>
  );
}

export function getStepColor(type: StepType) { return map[type].color; }
