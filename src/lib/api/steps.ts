import { supabase } from "@/lib/supabase";
import type { TraceabilityStepInsert, TraceabilityStepUpdate } from "@/lib/database.types";

export async function listSteps(productId: string) {
  const { data, error } = await supabase
    .from("traceability_steps")
    .select("*")
    .eq("product_id", productId)
    .order("sort_order", { ascending: true });

  if (error) throw error;
  return data;
}

export async function createStep(payload: TraceabilityStepInsert) {
  const { data, error } = await supabase
    .from("traceability_steps")
    .insert(payload)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateStep(id: string, payload: TraceabilityStepUpdate) {
  const { data, error } = await supabase
    .from("traceability_steps")
    .update(payload)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteStep(id: string) {
  const { error } = await supabase
    .from("traceability_steps")
    .delete()
    .eq("id", id);

  if (error) throw error;
}

// Réordonne toutes les étapes d'un produit en une seule transaction
export async function reorderSteps(steps: Array<{ id: string; sort_order: number }>) {
  const updates = steps.map(({ id, sort_order }) =>
    supabase
      .from("traceability_steps")
      .update({ sort_order })
      .eq("id", id)
  );

  const results = await Promise.all(updates);
  const failed = results.find((r) => r.error);
  if (failed?.error) throw failed.error;
}

export async function uploadStepPhoto(productId: string, stepId: string, file: File, index: number) {
  const ext = file.name.split(".").pop();
  const path = `${productId}/${stepId}/${index}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from("step-photos")
    .upload(path, file, { upsert: true });

  if (uploadError) throw uploadError;

  const { data } = supabase.storage
    .from("step-photos")
    .getPublicUrl(path);

  return data.publicUrl;
}
