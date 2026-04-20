-- ============================================================
-- NATURALINK — Migration 008 : Lecture publique des producteurs
-- Permet aux visiteurs anonymes (page NFC) de voir les infos
-- du producteur pour les produits actifs.
-- ============================================================

-- Autoriser les anonymes à lire les producteurs liés à un produit actif
CREATE POLICY producers_public_read ON producers
  FOR SELECT TO anon
  USING (
    id IN (
      SELECT producer_id FROM products WHERE status = 'active'
    )
  );
