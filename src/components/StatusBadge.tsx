import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { ProductStatus } from "@/lib/mock-data";

export function StatusBadge({ status, className }: { status: ProductStatus; className?: string }) {
  const styles: Record<ProductStatus, string> = {
    Actif: "bg-success text-success-foreground border-transparent",
    Brouillon: "bg-transparent text-muted-foreground border-border",
    Archivé: "bg-destructive/15 text-destructive border-destructive/30",
  };
  return (
    <Badge variant="outline" className={cn("font-medium", styles[status], className)}>
      <span className={cn("mr-1.5 h-1.5 w-1.5 rounded-full",
        status === "Actif" && "bg-white/90",
        status === "Brouillon" && "bg-muted-foreground",
        status === "Archivé" && "bg-destructive",
      )} />
      {status}
    </Badge>
  );
}
