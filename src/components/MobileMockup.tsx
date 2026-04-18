import { StepIcon } from "@/components/StepIcon";
import type { Product } from "@/lib/mock-data";
import { format } from "date-fns";
import { Radio } from "lucide-react";

export function MobileMockup({ product }: { product: Product }) {
  return (
    <div className="space-y-3 max-w-sm w-full">
      <div className="mx-auto rounded-[2.5rem] border-[10px] border-foreground/90 bg-foreground/90 shadow-2xl overflow-hidden w-[320px]">
        <div className="bg-background h-[640px] overflow-y-auto scrollbar-thin">
          <div className="relative">
            <img src={product.mainPhoto} alt="" className="w-full h-44 object-cover" />
            <div className="absolute top-2 right-2"><span className="nfc-chip"><Radio size={11} />NFC scan</span></div>
          </div>
          <div className="p-4">
            <h2 className="text-base font-bold leading-tight">{product.name}</h2>
            <p className="text-xs text-muted-foreground mt-0.5">{product.region}</p>
            <p className="text-xs mt-3 leading-relaxed">{product.shortDescription}</p>

            <h3 className="mt-5 mb-2 text-[11px] uppercase tracking-wider font-semibold text-muted-foreground">Parcours</h3>
            <ol className="relative border-l-2 border-border ml-3 space-y-3">
              {product.steps.map((s) => (
                <li key={s.id} className="pl-4 relative">
                  <div className="absolute -left-[14px] top-0"><StepIcon type={s.type} size={26} /></div>
                  <p className="text-[11px] uppercase tracking-wider font-semibold text-muted-foreground">{s.type}</p>
                  <p className="text-sm font-medium leading-tight">{s.title}</p>
                  <p className="text-[11px] text-muted-foreground">{s.date && format(new Date(s.date), "dd/MM/yyyy")} · {s.city}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
      <p className="text-xs text-center text-muted-foreground">Aperçu tel qu'affiché dans l'app Naturalink</p>
    </div>
  );
}
