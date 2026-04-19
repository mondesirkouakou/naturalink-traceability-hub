// @ts-nocheck
import { serve } from "https://deno.land/std@0.192.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      {
        global: { headers: { Authorization: req.headers.get("Authorization")! } },
      }
    );

    // Vérifier si l'utilisateur appelant est connecté
    const { data: { user } } = await supabaseClient.auth.getUser();

    if (!user) {
      throw new Error("Non authentifié");
    }

    // Vérifier si l'utilisateur est Super Admin
    const role = user.user_metadata?.role;
    if (role !== "Super Admin") {
      throw new Error("Accès refusé. Réservé aux Super Admins.");
    }

    const body = await req.json();
    const { action, ...params } = body;

    // Initialiser le client Admin (avec service_role) pour gérer les autres utilisateurs
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    let result;

    if (action === "list") {
      const { data, error } = await supabaseAdmin.auth.admin.listUsers();
      if (error) throw error;
      
      const collecteurs = data.users
        .filter((u) => u.user_metadata?.role === "Collecteur")
        .map((u) => ({
          id: u.id,
          email: u.email,
          full_name: u.user_metadata?.full_name,
          role: u.user_metadata?.role,
          created_at: u.created_at,
          email_confirmed_at: u.email_confirmed_at,
        }));
      result = { users: collecteurs };

    } else if (action === "create") {
      const { data, error } = await supabaseAdmin.auth.admin.createUser({
        email: params.email,
        password: params.password,
        email_confirm: true,
        user_metadata: {
          full_name: params.full_name,
          role: "Collecteur",
        },
      });
      if (error) throw error;
      
      result = {
        user: {
          id: data.user.id,
          email: data.user.email,
          full_name: data.user.user_metadata?.full_name,
          role: "Collecteur",
          created_at: data.user.created_at,
          email_confirmed_at: data.user.email_confirmed_at,
        },
      };

    } else if (action === "delete") {
      const { error } = await supabaseAdmin.auth.admin.deleteUser(params.userId);
      if (error) throw error;
      result = { success: true };

    } else if (action === "update_password") {
      const { error } = await supabaseAdmin.auth.admin.updateUserById(params.userId, {
        password: params.newPassword,
      });
      if (error) throw error;
      result = { success: true };

    } else {
      throw new Error("Action non reconnue");
    }

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 400,
    });
  }
});
