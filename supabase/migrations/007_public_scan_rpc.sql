-- ============================================================
-- NATURALINK — Migration 007 : RPC public pour enregistrer les scans
-- Permet aux visiteurs anonymes (page NFC publique) de logger
-- un scan et d'incrémenter scan_count sans contourner le RLS.
-- ============================================================

-- Fonction SECURITY DEFINER : s'exécute avec les droits du créateur
-- (bypasse RLS), appelable par le rôle anon.
CREATE OR REPLACE FUNCTION public.log_product_scan(product_id_arg UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- 1. Insérer dans scan_logs
  INSERT INTO scan_logs (product_id, device_type)
  VALUES (product_id_arg, 'unknown');

  -- 2. Incrémenter scan_count sur le produit
  UPDATE products
  SET scan_count = COALESCE(scan_count, 0) + 1
  WHERE id = product_id_arg;
END;
$$;

-- Autoriser le rôle anon à exécuter cette fonction
GRANT EXECUTE ON FUNCTION public.log_product_scan(UUID) TO anon;
GRANT EXECUTE ON FUNCTION public.log_product_scan(UUID) TO authenticated;
