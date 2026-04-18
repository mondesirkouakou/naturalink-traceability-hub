import { Radio } from "lucide-react";

export function NfcChip({ label = "NFC" }: { label?: string }) {
  return (
    <span className="nfc-chip">
      <Radio size={12} />
      {label}
    </span>
  );
}
