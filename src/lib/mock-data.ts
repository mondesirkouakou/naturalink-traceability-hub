import { v4 as uuid } from "uuid";
import type { ProductStatus, ProductCategory, StepType } from "@/lib/database.types";

export type Producer = {
  id: string;
  name: string;
  photo: string;
  description: string;
  country: string;
  region: string;
  city: string;
  lat?: number;
  lng?: number;
  email: string;
  phone: string;
  createdAt: string;
};

// StepType re-exporté depuis database.types
export type { StepType } from "@/lib/database.types";

export type TraceabilityStep = {
  id: string;
  type: StepType;
  title: string;
  description: string;
  date: string;
  locationName: string;
  city: string;
  photos: string[];
};

// Types alignés sur Supabase — re-exportés depuis database.types
export type { ProductStatus, ProductCategory } from "@/lib/database.types";

export type Product = {
  id: string;
  nfcId: string;
  name: string;
  category: ProductCategory;
  producerId: string;
  region: string;
  shortDescription: string;
  longDescription: string;
  mainPhoto: string;
  photos: string[];
  steps: TraceabilityStep[];
  status: ProductStatus;
  scans: number;
  createdAt: string;
  updatedAt: string;
};

export type Scan = {
  id: string;
  productId: string;
  date: string;
  country: string;
  device: "iOS" | "Android";
};

const img = (seed: string, w = 800, h = 600) =>
  `https://picsum.photos/seed/${encodeURIComponent(seed)}/${w}/${h}`;

export const producers: Producer[] = [];

export const products: Product[] = [];

const countries = ["France", "Allemagne", "Belgique", "Suisse", "Italie", "Espagne", "Canada", "USA"];
function rand<T>(arr: T[]) { return arr[Math.floor(Math.random() * arr.length)]; }

export const recentScans: Scan[] = [];

export const scanTrend30d: { date: string; scans: number }[] = [];

export const topScannedProducts: any[] = [];

export function getProducer(id: string) { return producers.find((p) => p.id === id); }
export function getProduct(id: string) { return products.find((p) => p.id === id); }
export function getProductsByProducer(id: string) { return products.filter((p) => p.producerId === id); }

export const STEP_TYPES: StepType[] = [
  "récolte", "fermentation", "séchage", "transformation",
  "contrôle qualité", "conditionnement", "transport", "certification", "autre",
];

export const CATEGORIES: ProductCategory[] = ["cacao", "café", "fruits", "légumes", "épices", "autre"];

export const totalStats = {
  activeProducts: products.filter((p) => p.status === "active").length,
  totalProducers: producers.length,
  totalScans: products.reduce((s, p) => s + p.scans, 0),
  scansThisMonth: Math.floor(products.reduce((s, p) => s + p.scans, 0) * 0.34),
};
