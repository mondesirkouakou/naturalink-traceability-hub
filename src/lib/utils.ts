import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Base URL des pages publiques NFC — configurable via VITE_NFC_BASE_URL,
// sinon déduit automatiquement de l'origine courante (pratique sur Vercel).
export function nfcUrl(nfcId: string): string {
  const base =
    import.meta.env.VITE_NFC_BASE_URL?.replace(/\/$/, "") ??
    `${window.location.origin}/p`;
  return `${base}/${nfcId}`;
}
