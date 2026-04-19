/**
 * API Utilisateurs — Gestion des Collecteurs
 * Les appels admin (création, suppression) passent par une Edge Function ou
 * par le backend Supabase Admin API via un proxy sécurisé.
 *
 * ⚠️  La service_role key ne doit JAMAIS être exposée côté client.
 *     On utilise ici une Edge Function Supabase "manage-users" qui tourne
 *     côté serveur avec les droits admin.
 */

import { supabase } from "@/lib/supabase";

export type CollecteurUser = {
  id: string;
  email: string;
  full_name: string;
  role: "Collecteur";
  created_at: string;
  email_confirmed_at: string | null;
};

/** Liste tous les utilisateurs avec le rôle Collecteur */
export async function listCollecteurs(): Promise<CollecteurUser[]> {
  const { data, error } = await supabase.functions.invoke<{ users: CollecteurUser[] }>(
    "manage-users",
    { body: { action: "list" } }
  );
  if (error) throw error;
  return data?.users ?? [];
}

/** Crée un nouveau Collecteur */
export async function createCollecteur(params: {
  email: string;
  password: string;
  full_name: string;
}): Promise<CollecteurUser> {
  const { data, error } = await supabase.functions.invoke<{ user: CollecteurUser }>(
    "manage-users",
    {
      body: {
        action: "create",
        email: params.email,
        password: params.password,
        full_name: params.full_name,
        role: "Collecteur",
      },
    }
  );
  if (error) throw error;
  if (!data?.user) throw new Error("Utilisateur non retourné par l'API");
  return data.user;
}

/** Supprime un Collecteur par son ID */
export async function deleteCollecteur(userId: string): Promise<void> {
  const { error } = await supabase.functions.invoke("manage-users", {
    body: { action: "delete", userId },
  });
  if (error) throw error;
}

/** Réinitialise le mot de passe d'un Collecteur */
export async function resetCollecteurPassword(params: {
  userId: string;
  newPassword: string;
}): Promise<void> {
  const { error } = await supabase.functions.invoke("manage-users", {
    body: {
      action: "update_password",
      userId: params.userId,
      newPassword: params.newPassword,
    },
  });
  if (error) throw error;
}
