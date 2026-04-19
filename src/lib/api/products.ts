import { supabase } from "@/lib/supabase";
import type { ProductInsert, ProductUpdate, ProductStatus } from "@/lib/database.types";

export async function listProducts(filters?: { status?: ProductStatus; producerId?: string }) {
  let query = supabase
    .from("products")
    .select("*, producers(id, name, region, city, photo_url)")
    .order("created_at", { ascending: false });

  if (filters?.status) query = query.eq("status", filters.status);
  if (filters?.producerId) query = query.eq("producer_id", filters.producerId);

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function getProduct(id: string) {
  const { data, error } = await supabase
    .from("products")
    .select("*, producers(id, name, description, region, city, country, photo_url, contact_email, contact_phone)")
    .eq("id", id)
    .single();

  if (error) throw error;
  return data;
}

// Lookup public: by product id or by nfc_url ending with the id
export async function getProductPublic(nfcId: string) {
  const { data, error } = await supabase
    .from("products")
    .select("*, producers(id, name, description, region, city, country, photo_url, contact_email, contact_phone)")
    .or(`id.eq.${nfcId},nfc_url.like.%/${nfcId}`)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function createProduct(payload: ProductInsert) {
  const { data, error } = await supabase
    .from("products")
    .insert(payload)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateProduct(id: string, payload: ProductUpdate) {
  const { data, error } = await supabase
    .from("products")
    .update(payload)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteProduct(id: string) {
  const { error } = await supabase
    .from("products")
    .delete()
    .eq("id", id);

  if (error) throw error;
}

export async function publishProduct(id: string) {
  return updateProduct(id, { status: "active" });
}

export async function archiveProduct(id: string) {
  return updateProduct(id, { status: "archived" });
}

export async function uploadProductPhoto(productId: string, file: File) {
  const ext = file.name.split(".").pop();
  const path = `${productId}/main.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from("product-photos")
    .upload(path, file, { upsert: true });

  if (uploadError) throw uploadError;

  const { data } = supabase.storage
    .from("product-photos")
    .getPublicUrl(path);

  return data.publicUrl;
}

// Statistiques agrégées pour le dashboard
export async function getDashboardStats() {
  const [productsRes, producersRes, scansRes] = await Promise.all([
    supabase.from("products").select("id, status, scan_count, name, category"),
    supabase.from("producers").select("id"),
    supabase.from("scan_logs").select("scanned_at, product_id"),
  ]);

  if (productsRes.error) throw productsRes.error;
  if (producersRes.error) throw producersRes.error;
  if (scansRes.error) throw scansRes.error;

  const products = productsRes.data ?? [];
  const scans = scansRes.data ?? [];

  const activeProducts = products.filter((p) => p.status === "active").length;
  const totalScans = products.reduce((sum, p) => sum + (p.scan_count ?? 0), 0);

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  const scansThisMonth = scans.filter((s) => s.scanned_at >= startOfMonth).length;

  const topProducts = [...products]
    .sort((a, b) => (b.scan_count ?? 0) - (a.scan_count ?? 0))
    .slice(0, 5)
    .map((p) => ({ id: p.id, name: p.name, category: p.category, scans: p.scan_count ?? 0 }));

  return {
    activeProducts,
    totalProducers: producersRes.data?.length ?? 0,
    totalScans,
    scansThisMonth,
    topProducts,
  };
}
