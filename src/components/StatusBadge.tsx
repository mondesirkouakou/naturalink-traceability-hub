import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { ProductStatus } from "@/lib/database.types";

const LABEL: Record<ProductStatus, string> = {
  active: "Actif",
  draft: "Brouillon",
  archived: "Archivé",
};

const STYLE: Record<ProductStatus, string> = {
  active: "bg-success text-success-foreground border-transparent",
  draft: "bg-transparent text-muted-foreground border-border",
  archived: "bg-destructive/15 text-destructive border-destructive/30",
};

const DOT: Record<ProductStatus, string> = {
  active: "bg-white/90",
  draft: "bg-muted-foreground",
  archived: "bg-destructive",
};

export function StatusBadge({ status, className }: { status: ProductStatus; className?: string }) {
  return (
    <Badge variant="outline" className={cn("font-medium", STYLE[status], className)}>
      <span className={cn("mr-1.5 h-1.5 w-1.5 rounded-full", DOT[status])} />
      {LABEL[status]}
    </Badge>
  );
}
