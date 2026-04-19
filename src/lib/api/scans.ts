import { supabase } from "@/lib/supabase";
import type { DeviceType } from "@/lib/database.types";

export async function logScan(
  productId: string,
  options?: { deviceType?: DeviceType; countryCode?: string; appVersion?: string }
) {
  const { error } = await supabase.from("scan_logs").insert({
    product_id: productId,
    device_type: options?.deviceType ?? "unknown",
    country_code: options?.countryCode ?? null,
    app_version: options?.appVersion ?? null,
  });

  // Non bloquant : on log l'erreur mais on ne la propage pas
  if (error) console.error("[scan_logs] Échec enregistrement scan :", error.message);
}

export async function getScanTrend(productId?: string, days = 30) {
  const since = new Date();
  since.setDate(since.getDate() - days);

  let query = supabase
    .from("scan_logs")
    .select("scanned_at, product_id")
    .gte("scanned_at", since.toISOString())
    .order("scanned_at", { ascending: true });

  if (productId) query = query.eq("product_id", productId);

  const { data, error } = await query;
  if (error) throw error;

  // Groupe par jour
  const byDay: Record<string, number> = {};
  for (const scan of data ?? []) {
    const day = scan.scanned_at.slice(0, 10);
    byDay[day] = (byDay[day] ?? 0) + 1;
  }

  // Remplis les jours sans scans avec 0
  const result: Array<{ date: string; scans: number }> = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    result.push({ date: key, scans: byDay[key] ?? 0 });
  }

  return result;
}

export async function getRecentScans(limit = 20) {
  const { data, error } = await supabase
    .from("scan_logs")
    .select("*, products(name, category)")
    .order("scanned_at", { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data;
}
