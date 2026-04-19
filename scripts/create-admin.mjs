/**
 * Script de création du compte Super Admin
 * Usage : node scripts/create-admin.mjs
 *
 * Nécessite la SERVICE_ROLE key (pas la anon key)
 * car seule l'API admin peut créer des utilisateurs sans confirmation email.
 */

import { createClient } from "@supabase/supabase-js";

// ─── Configuration ──────────────────────────────────────────────────────────
const SUPABASE_URL = "https://wvscuxhuhblvzoxicuqz.supabase.co";

// ⚠️  Collez ici la clé SERVICE_ROLE (Settings > API > service_role)
//     Cette clé n'est utilisée QUE dans ce script local, elle n'est jamais exposée côté client.
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "REMPLACER_PAR_SERVICE_ROLE_KEY";

const ADMIN_EMAIL    = "admin@naturalink.com";
const ADMIN_PASSWORD = "Admin123";
const ADMIN_META = {
  full_name: "Super Admin",
  role: "Super Admin",
};
// ────────────────────────────────────────────────────────────────────────────

if (SERVICE_ROLE_KEY === "REMPLACER_PAR_SERVICE_ROLE_KEY") {
  console.error("❌  Veuillez définir la variable SUPABASE_SERVICE_ROLE_KEY ou remplacer la valeur dans le script.");
  process.exit(1);
}

const supabaseAdmin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

async function createAdmin() {
  console.log(`\n🚀  Création du compte admin : ${ADMIN_EMAIL}\n`);

  const { data, error } = await supabaseAdmin.auth.admin.createUser({
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
    email_confirm: true,   // confirme l'email immédiatement
    user_metadata: ADMIN_META,
  });

  if (error) {
    if (error.message.includes("already registered")) {
      console.log("⚠️  Ce compte existe déjà. Mise à jour des métadonnées...");

      // Récupère l'utilisateur existant pour obtenir son ID
      const { data: list } = await supabaseAdmin.auth.admin.listUsers();
      const existing = list?.users?.find((u) => u.email === ADMIN_EMAIL);

      if (existing) {
        const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(existing.id, {
          password: ADMIN_PASSWORD,
          user_metadata: ADMIN_META,
          email_confirm: true,
        });
        if (updateError) {
          console.error("❌  Erreur lors de la mise à jour :", updateError.message);
        } else {
          console.log("✅  Compte mis à jour avec succès !");
          console.log(`    Email    : ${ADMIN_EMAIL}`);
          console.log(`    Mot de passe : ${ADMIN_PASSWORD}`);
          console.log(`    Rôle     : Super Admin`);
        }
      }
      return;
    }

    console.error("❌  Erreur lors de la création :", error.message);
    process.exit(1);
  }

  console.log("✅  Compte admin créé avec succès !");
  console.log(`    ID       : ${data.user.id}`);
  console.log(`    Email    : ${data.user.email}`);
  console.log(`    Rôle     : ${data.user.user_metadata.role}`);
  console.log(`    Confirmé : ${data.user.email_confirmed_at ? "oui" : "non"}`);
}

createAdmin();
