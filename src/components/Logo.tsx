import { Leaf } from "lucide-react";

export function Logo({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const map = { sm: { icon: 18, text: "text-base" }, md: { icon: 22, text: "text-lg" }, lg: { icon: 32, text: "text-2xl" } };
  const s = map[size];
  return (
    <div className="flex items-center gap-2">
      <span className="grid place-items-center rounded-lg bg-accent text-accent-foreground p-1.5 shadow-sm">
        <Leaf size={s.icon} strokeWidth={2.4} />
      </span>
      <span className={`font-bold tracking-tight ${s.text}`}>
        NATURA<span className="text-accent">LINK</span>
      </span>
    </div>
  );
}
