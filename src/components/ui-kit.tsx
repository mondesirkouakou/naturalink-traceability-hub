import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function PageHeader({
  title, description, actions, className,
}: { title: string; description?: string; actions?: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-3 md:flex-row md:items-center md:justify-between mb-6", className)}>
      <div>
        <h1 className="text-2xl md:text-[28px] font-bold tracking-tight text-foreground">{title}</h1>
        {description && <p className="text-sm text-muted-foreground mt-1">{description}</p>}
      </div>
      {actions && <div className="flex items-center gap-2 flex-wrap">{actions}</div>}
    </div>
  );
}

export function EmptyState({
  icon, title, description, action,
}: { icon: ReactNode; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6 rounded-xl border border-dashed bg-muted/30">
      <div className="h-16 w-16 rounded-full bg-primary-soft text-primary grid place-items-center mb-4">
        {icon}
      </div>
      <h3 className="text-lg font-semibold">{title}</h3>
      {description && <p className="mt-1 text-sm text-muted-foreground max-w-sm">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function StatCard({
  label, value, icon, accent = "primary", trend,
}: {
  label: string; value: string | number; icon: ReactNode;
  accent?: "primary" | "secondary" | "accent" | "chart";
  trend?: { value: string; up?: boolean };
}) {
  const colorMap = {
    primary: "bg-primary-soft text-primary",
    secondary: "bg-secondary/15 text-secondary",
    accent: "bg-accent-soft text-accent-foreground",
    chart: "bg-chart-4/15 text-chart-4",
  };
  return (
    <div className="rounded-xl border bg-card p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs uppercase tracking-wider font-medium text-muted-foreground">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight">{value}</p>
          {trend && (
            <p className={cn("mt-1 text-xs font-medium", trend.up ? "text-secondary" : "text-destructive")}>
              {trend.up ? "↑" : "↓"} {trend.value}
            </p>
          )}
        </div>
        <div className={cn("h-11 w-11 rounded-lg grid place-items-center", colorMap[accent])}>
          {icon}
        </div>
      </div>
    </div>
  );
}

export function PrimaryButton({ children, ...props }: React.ComponentProps<typeof Button>) {
  return <Button {...props} className={cn("bg-primary hover:bg-primary/90 text-primary-foreground", props.className)}>{children}</Button>;
}
