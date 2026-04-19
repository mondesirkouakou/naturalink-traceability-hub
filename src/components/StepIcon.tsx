import {
  Wheat, FlaskConical, Sun, Settings2, CheckCircle2,
  Package, Truck, Award, MoreHorizontal,
} from "lucide-react";
import type { StepType } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const map: Record<StepType, { icon: React.ComponentType<{ className?: string }>; color: string }> = {
  "récolte":          { icon: Wheat,         color: "bg-secondary text-white" },
  "fermentation":     { icon: FlaskConical,  color: "bg-accent text-accent-foreground" },
  "séchage":          { icon: Sun,           color: "bg-accent text-accent-foreground" },
  "transformation":   { icon: Settings2,     color: "bg-primary text-primary-foreground" },
  "contrôle qualité": { icon: CheckCircle2,  color: "bg-secondary text-white" },
  "conditionnement":  { icon: Package,       color: "bg-primary text-primary-foreground" },
  "transport":        { icon: Truck,         color: "bg-chart-4 text-white" },
  "certification":    { icon: Award,         color: "bg-accent text-accent-foreground" },
  "autre":            { icon: MoreHorizontal,color: "bg-muted text-muted-foreground" },
};

export function StepIcon({ type, size = 40, className }: { type: string; size?: number; className?: string }) {
  const { icon: Icon, color } = map[type as StepType] || map["autre"];
  return (
    <span
      className={cn("inline-grid place-items-center rounded-full shadow-sm shrink-0", color, className)}
      style={{ width: size, height: size }}
    >
      <Icon className="" />
    </span>
  );
}

export function getStepColor(type: string) { return (map[type as StepType] || map["autre"]).color; }
