import { v4 as uuid } from "uuid";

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

export type StepType =
  | "Récolte"
  | "Fermentation"
  | "Séchage"
  | "Transformation"
  | "Contrôle qualité"
  | "Conditionnement"
  | "Transport"
  | "Certification"
  | "Autre";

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

export type ProductStatus = "Brouillon" | "Actif" | "Archivé";
export type ProductCategory = "Cacao" | "Café" | "Fruits" | "Légumes" | "Épices" | "Autre";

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

export const producers: Producer[] = [
  {
    id: "p1", name: "Coopérative Kanga", photo: img("kanga", 200, 200),
    description: "Coopérative familiale spécialisée dans le cacao bio depuis 1998.",
    country: "Côte d'Ivoire", region: "Sud-Comoé", city: "Aboisso",
    lat: 5.47, lng: -3.2, email: "contact@kanga.ci", phone: "+225 07 12 34 56",
    createdAt: "2024-01-15",
  },
  {
    id: "p2", name: "Ferme Yao Frères", photo: img("yao", 200, 200),
    description: "Producteurs de café de spécialité hautes altitudes.",
    country: "Côte d'Ivoire", region: "Tonkpi", city: "Man",
    email: "yao@cafe.ci", phone: "+225 05 88 22 11",
    createdAt: "2024-03-02",
  },
  {
    id: "p3", name: "Plantations Mensah", photo: img("mensah", 200, 200),
    description: "Fruits tropicaux : mangues, ananas, papayes — export Europe.",
    country: "Ghana", region: "Eastern", city: "Koforidua",
    email: "info@mensah.gh", phone: "+233 24 555 1212",
    createdAt: "2023-11-20",
  },
  {
    id: "p4", name: "Épices du Sahel", photo: img("sahel", 200, 200),
    description: "Épices fraîchement récoltées et séchées au soleil.",
    country: "Burkina Faso", region: "Centre", city: "Ouagadougou",
    email: "contact@sahel.bf", phone: "+226 70 11 22 33",
    createdAt: "2024-05-12",
  },
  {
    id: "p5", name: "Maraîchers de la Vallée", photo: img("vallee", 200, 200),
    description: "Légumes frais bio sans pesticides.",
    country: "Sénégal", region: "Thiès", city: "Mbour",
    email: "vallee@maraichers.sn", phone: "+221 77 444 0099",
    createdAt: "2024-07-08",
  },
];

export const products: Product[] = [
  {
    id: "prod1", nfcId: "a3f9c2b1-1234-4abc-8def-001122334455",
    name: "Cacao Pure Origine Aboisso",
    category: "Cacao", producerId: "p1", region: "Sud-Comoé",
    shortDescription: "Fèves de cacao bio fermentées 6 jours, séchées au soleil.",
    longDescription: "Cacao d'exception cultivé sur les terres volcaniques d'Aboisso. Fermentation traditionnelle puis séchage lent garantissant des arômes complexes de fruits rouges et notes boisées.",
    mainPhoto: img("cacao-main", 1200, 800),
    photos: [img("cacao-1"), img("cacao-2"), img("cacao-3")],
    status: "Actif", scans: 1243,
    createdAt: "2024-09-01", updatedAt: "2025-02-14",
    steps: [
      { id: uuid(), type: "Récolte", title: "Récolte manuelle", description: "Cabosses sélectionnées à maturité optimale.", date: "2024-09-12", locationName: "Plantation Kanga", city: "Aboisso", photos: [img("rec1"), img("rec2")] },
      { id: uuid(), type: "Fermentation", title: "Fermentation 6 jours", description: "Caisses en bois traditionnelles, retournements quotidiens.", date: "2024-09-15", locationName: "Atelier Kanga", city: "Aboisso", photos: [img("ferm1")] },
      { id: uuid(), type: "Séchage", title: "Séchage solaire", description: "10 jours sur claies bambou.", date: "2024-09-22", locationName: "Aire de séchage", city: "Aboisso", photos: [img("sech1")] },
      { id: uuid(), type: "Contrôle qualité", title: "Tri et calibrage", description: "Inspection visuelle, tri des fèves défectueuses.", date: "2024-10-02", locationName: "Centre de tri", city: "Abidjan", photos: [img("qc1")] },
      { id: uuid(), type: "Conditionnement", title: "Mise en sacs jute", description: "Sacs de 60kg étiquetés et numérotés.", date: "2024-10-05", locationName: "Entrepôt port", city: "Abidjan", photos: [img("cond1")] },
    ],
  },
  {
    id: "prod2", nfcId: "b4e8d1a2-2345-4bcd-9eff-112233445566",
    name: "Café Arabica Tonkpi", category: "Café", producerId: "p2", region: "Tonkpi",
    shortDescription: "Arabica d'altitude lavé, notes florales et chocolatées.",
    longDescription: "Cultivé entre 1100 et 1400m, ce café arabica bénéficie d'un climat unique.",
    mainPhoto: img("cafe-main", 1200, 800),
    photos: [img("cafe-1"), img("cafe-2")],
    status: "Actif", scans: 876,
    createdAt: "2024-10-15", updatedAt: "2025-01-20",
    steps: [
      { id: uuid(), type: "Récolte", title: "Cueillette sélective", description: "Cerises mûres uniquement.", date: "2024-11-01", locationName: "Plantations Yao", city: "Man", photos: [img("cafe-rec")] },
      { id: uuid(), type: "Fermentation", title: "Fermentation lavée", description: "36h en bacs eau claire.", date: "2024-11-03", locationName: "Station de lavage", city: "Man", photos: [img("cafe-ferm")] },
      { id: uuid(), type: "Séchage", title: "Lits africains", description: "21 jours retournés 4x/jour.", date: "2024-11-05", locationName: "Aire séchage Yao", city: "Man", photos: [img("cafe-sech")] },
    ],
  },
  {
    id: "prod3", nfcId: "c5f7e2b3-3456-4cde-aff0-223344556677",
    name: "Mangues Kent Premium", category: "Fruits", producerId: "p3", region: "Eastern",
    shortDescription: "Mangues Kent juteuses, calibre export.",
    longDescription: "Variété Kent reconnue pour sa chair tendre et peu fibreuse.",
    mainPhoto: img("mangue-main", 1200, 800),
    photos: [img("mangue-1")],
    status: "Brouillon", scans: 0,
    createdAt: "2025-03-01", updatedAt: "2025-03-10",
    steps: [
      { id: uuid(), type: "Récolte", title: "Cueillette manuelle", description: "À maturité, calibrage immédiat.", date: "2025-03-05", locationName: "Plantation Mensah", city: "Koforidua", photos: [img("mangue-rec")] },
    ],
  },
  {
    id: "prod4", nfcId: "d6a8f3c4-4567-4def-b001-334455667788",
    name: "Piment Sahel Séché", category: "Épices", producerId: "p4", region: "Centre",
    shortDescription: "Piment rouge séché, parfum intense.",
    longDescription: "Récolte saisonnière, séchage traditionnel au soleil.",
    mainPhoto: img("piment-main", 1200, 800),
    photos: [img("piment-1"), img("piment-2")],
    status: "Actif", scans: 412,
    createdAt: "2024-12-01", updatedAt: "2025-02-01",
    steps: [
      { id: uuid(), type: "Récolte", title: "Récolte saisonnière", description: "Piments mûrs sélectionnés.", date: "2024-12-10", locationName: "Champs Sahel", city: "Ouagadougou", photos: [img("piment-rec")] },
      { id: uuid(), type: "Séchage", title: "Séchage solaire 14j", description: "Sur nattes traditionnelles.", date: "2024-12-12", locationName: "Aire séchage", city: "Ouagadougou", photos: [img("piment-sech")] },
      { id: uuid(), type: "Conditionnement", title: "Sachets sous vide", description: "200g, étiquetage origine.", date: "2024-12-30", locationName: "Atelier conditionnement", city: "Ouagadougou", photos: [] },
    ],
  },
  {
    id: "prod5", nfcId: "e7b9a4d5-5678-4ef0-c112-445566778899",
    name: "Tomates Cerise Bio", category: "Légumes", producerId: "p5", region: "Thiès",
    shortDescription: "Tomates cerise sucrées cultivées sans pesticides.",
    longDescription: "Variété ancienne, irrigation goutte-à-goutte solaire.",
    mainPhoto: img("tomate-main", 1200, 800),
    photos: [img("tomate-1")],
    status: "Archivé", scans: 234,
    createdAt: "2024-06-01", updatedAt: "2025-01-15",
    steps: [
      { id: uuid(), type: "Récolte", title: "Récolte quotidienne", description: "Cueillette tôt le matin.", date: "2024-07-15", locationName: "Serre Mbour", city: "Mbour", photos: [] },
      { id: uuid(), type: "Contrôle qualité", title: "Tri qualité", description: "Calibrage et lavage.", date: "2024-07-15", locationName: "Atelier Vallée", city: "Mbour", photos: [] },
    ],
  },
  {
    id: "prod6", nfcId: "f8c0b5e6-6789-4f01-d223-556677889900",
    name: "Ananas Pain de Sucre", category: "Fruits", producerId: "p3", region: "Eastern",
    shortDescription: "Ananas extra-sucré, juteux à souhait.",
    longDescription: "Récolte à maturité optimale pour un goût incomparable.",
    mainPhoto: img("ananas-main", 1200, 800),
    photos: [img("ananas-1")],
    status: "Actif", scans: 567,
    createdAt: "2024-11-12", updatedAt: "2025-02-20",
    steps: [
      { id: uuid(), type: "Récolte", title: "Récolte à maturité", description: "Indice Brix > 14.", date: "2024-11-20", locationName: "Plantation Mensah", city: "Koforidua", photos: [] },
      { id: uuid(), type: "Transport", title: "Chaîne du froid", description: "Camions réfrigérés vers port.", date: "2024-11-21", locationName: "Port Tema", city: "Tema", photos: [] },
      { id: uuid(), type: "Certification", title: "GlobalGAP", description: "Certification renouvelée 2024.", date: "2024-11-25", locationName: "Bureau certif.", city: "Accra", photos: [] },
    ],
  },
];

const countries = ["France", "Allemagne", "Belgique", "Suisse", "Italie", "Espagne", "Canada", "USA"];
function rand<T>(arr: T[]) { return arr[Math.floor(Math.random() * arr.length)]; }

export const recentScans: Scan[] = Array.from({ length: 25 }).map((_, i) => {
  const p = products[Math.floor(Math.random() * products.length)];
  const d = new Date();
  d.setHours(d.getHours() - i * 3 - Math.random() * 5);
  return {
    id: `scan-${i}`,
    productId: p.id,
    date: d.toISOString(),
    country: rand(countries),
    device: Math.random() > 0.4 ? "iOS" : "Android",
  };
});

export const scanTrend30d: { date: string; scans: number }[] = Array.from({ length: 30 }).map((_, i) => {
  const d = new Date();
  d.setDate(d.getDate() - (29 - i));
  return {
    date: `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`,
    scans: Math.floor(40 + Math.random() * 120 + Math.sin(i / 4) * 30),
  };
});

export const topScannedProducts = [...products]
  .sort((a, b) => b.scans - a.scans)
  .slice(0, 5)
  .map((p) => ({ name: p.name.length > 22 ? p.name.slice(0, 20) + "…" : p.name, scans: p.scans }));

export function getProducer(id: string) { return producers.find((p) => p.id === id); }
export function getProduct(id: string) { return products.find((p) => p.id === id); }
export function getProductsByProducer(id: string) { return products.filter((p) => p.producerId === id); }

export const STEP_TYPES: StepType[] = [
  "Récolte", "Fermentation", "Séchage", "Transformation",
  "Contrôle qualité", "Conditionnement", "Transport", "Certification", "Autre",
];

export const CATEGORIES: ProductCategory[] = ["Cacao", "Café", "Fruits", "Légumes", "Épices", "Autre"];

export const totalStats = {
  activeProducts: products.filter((p) => p.status === "Actif").length,
  totalProducers: producers.length,
  totalScans: products.reduce((s, p) => s + p.scans, 0),
  scansThisMonth: Math.floor(products.reduce((s, p) => s + p.scans, 0) * 0.34),
};
