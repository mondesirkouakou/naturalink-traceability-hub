-- ------------------------------------------------------------
-- NATURALINK — Migration 003 : Configuration du Storage (Buckets)
-- ------------------------------------------------------------

-- 1. Création des buckets publics pour les fichiers de l'application
INSERT INTO storage.buckets (id, name, public) VALUES 
  ('producer-photos', 'producer-photos', true),
  ('product-photos', 'product-photos', true),
  ('step-photos', 'step-photos', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- 2. Politiques RLS pour le Storage

-- Lecture publique pour tous les buckets (images affichées sur l'App)
CREATE POLICY "Public Access" 
ON storage.objects FOR SELECT 
USING (bucket_id IN ('producer-photos', 'product-photos', 'step-photos'));

-- Ajout d'images uniquement pour les utilisateurs authentifiés
CREATE POLICY "Authenticated Upload" 
ON storage.objects FOR INSERT TO authenticated 
WITH CHECK (bucket_id IN ('producer-photos', 'product-photos', 'step-photos'));

-- Modification d'images existantes par les utilisateurs authentifiés
CREATE POLICY "Owner Update" 
ON storage.objects FOR UPDATE TO authenticated 
USING (bucket_id IN ('producer-photos', 'product-photos', 'step-photos'));

-- Suppression d'images existantes par les utilisateurs authentifiés
CREATE POLICY "Owner Delete" 
ON storage.objects FOR DELETE TO authenticated 
USING (bucket_id IN ('producer-photos', 'product-photos', 'step-photos'));
