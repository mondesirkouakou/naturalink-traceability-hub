import { supabase } from "@/lib/supabase";
import type { ProducerInsert, ProducerUpdate } from "@/lib/database.types";

export async function listProducers() {
  const { data, error } = await supabase
    .from("producers")
    .select("*, products(id)")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}

export async function getProducer(id: string) {
  const { data, error } = await supabase
    .from("producers")
    .select("*, products(id, name, category, status, scan_count, main_photo_url)")
    .eq("id", id)
    .single();

  if (error) throw error;
  return data;
}

export async function createProducer(payload: ProducerInsert) {
  const { data, error } = await supabase
    .from("producers")
    .insert(payload)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateProducer(id: string, payload: ProducerUpdate) {
  const { data, error } = await supabase
    .from("producers")
    .update(payload)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteProducer(id: string) {
  const { error } = await supabase
    .from("producers")
    .delete()
    .eq("id", id);

  if (error) throw error;
}

export async function uploadProducerPhoto(producerId: string, file: File) {
  const ext = file.name.split(".").pop();
  const path = `${producerId}/profile.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from("producer-photos")
    .upload(path, file, { upsert: true });

  if (uploadError) throw uploadError;

  const { data } = supabase.storage
    .from("producer-photos")
    .getPublicUrl(path);

  return data.publicUrl;
}
