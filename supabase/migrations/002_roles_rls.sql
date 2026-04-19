-- ------------------------------------------------------------
-- NATURALINK — Migration 002 : Support des Collecteurs et Super Admins
-- ------------------------------------------------------------

-- Cette migration met à jour les politiques RLS (Row Level Security) 
-- pour permettre l'accès aux nouveaux rôles.

-- === 1. Fonction pour lire le rôle dans les JWT claims (meta) ===
CREATE OR REPLACE FUNCTION public.user_role()
RETURNS text
LANGUAGE sql SECURITY DEFINER SET search_path = public
AS $$
  SELECT COALESCE(
    nullif(current_setting('request.jwt.claim.app_metadata.role', true), ''),
    nullif(current_setting('request.jwt.claim.user_metadata.role', true), ''),
    'Producteur' -- Par défaut, si rien n'est spécifié, on suppose Producteur
  );
$$;

-- === 2. Mise à jour des politiques pour 'producers' ===

-- Supprimer l'ancienne politique de modification
DROP POLICY IF EXISTS producers_own_write ON producers;

-- Nouvelle politique d'écriture : Super Admin, Collecteur, OU le producteur lui-même
CREATE POLICY producers_write ON producers
  FOR ALL TO authenticated
  USING (
    public.user_role() IN ('Super Admin', 'Collecteur') OR 
    user_id = auth.uid()
  )
  WITH CHECK (
    public.user_role() IN ('Super Admin', 'Collecteur') OR 
    user_id = auth.uid()
  );


-- === 3. Mise à jour des politiques pour 'products' ===

-- Supprimer l'ancienne politique de lecture
DROP POLICY IF EXISTS products_owner_read ON products;

-- Lecture admin : Super Admin, Collecteur, OU le producteur du produit
CREATE POLICY products_admin_read ON products
  FOR SELECT TO authenticated
  USING (
    public.user_role() IN ('Super Admin', 'Collecteur') OR
    producer_id IN (SELECT id FROM producers WHERE user_id = auth.uid()) OR
    status = 'active' -- Garder l'accès public (déjà défini)
  );


-- Supprimer l'ancienne politique d'écriture
DROP POLICY IF EXISTS products_owner_write ON products;

-- Écriture : Super Admin, Collecteur, OU le producteur du produit
CREATE POLICY products_admin_write ON products
  FOR ALL TO authenticated
  USING (
     public.user_role() IN ('Super Admin', 'Collecteur') OR
     producer_id IN (SELECT id FROM producers WHERE user_id = auth.uid())
  )
  WITH CHECK (
     public.user_role() IN ('Super Admin', 'Collecteur') OR
     producer_id IN (SELECT id FROM producers WHERE user_id = auth.uid())
  );


-- === 4. Mise à jour des politiques pour 'traceability_steps' ===

DROP POLICY IF EXISTS steps_owner_read ON traceability_steps;
CREATE POLICY steps_admin_read ON traceability_steps
  FOR SELECT TO authenticated
  USING (
    public.user_role() IN ('Super Admin', 'Collecteur') OR
    product_id IN (
      SELECT p.id FROM products p
      JOIN producers pr ON p.producer_id = pr.id
      WHERE pr.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS steps_owner_write ON traceability_steps;
CREATE POLICY steps_admin_write ON traceability_steps
  FOR ALL TO authenticated
  USING (
    public.user_role() IN ('Super Admin', 'Collecteur') OR
    product_id IN (
      SELECT p.id FROM products p
      JOIN producers pr ON p.producer_id = pr.id
      WHERE pr.user_id = auth.uid()
    )
  )
  WITH CHECK (
    public.user_role() IN ('Super Admin', 'Collecteur') OR
    product_id IN (
      SELECT p.id FROM products p
      JOIN producers pr ON p.producer_id = pr.id
      WHERE pr.user_id = auth.uid()
    )
  );


-- === 5. Mise à jour des politiques pour 'scan_logs' ===

-- Seul le Super Admin (et le producteur) peuvent lire les logs de scan
DROP POLICY IF EXISTS scan_logs_owner_read ON scan_logs;
CREATE POLICY scan_logs_admin_read ON scan_logs
  FOR SELECT TO authenticated
  USING (
    public.user_role() = 'Super Admin' OR -- Remarque : Collecteur n'a pas accès aux stats
    product_id IN (
      SELECT p.id FROM products p
      JOIN producers pr ON p.producer_id = pr.id
      WHERE pr.user_id = auth.uid()
    )
  );
