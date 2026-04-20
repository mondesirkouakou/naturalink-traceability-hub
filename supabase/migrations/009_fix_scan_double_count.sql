-- ============================================================
-- NATURALINK — Migration 009 : Correction double incrément scan_count
-- Le trigger on_scan_log_insert incrémente déjà scan_count à chaque
-- INSERT dans scan_logs. La fonction RPC faisait aussi un UPDATE manuel
-- → doublement du compteur à chaque scan. On supprime l'UPDATE.
-- ============================================================

CREATE OR REPLACE FUNCTION public.log_product_scan(product_id_arg UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Insérer dans scan_logs (le trigger on_scan_log_insert gère scan_count)
  INSERT INTO scan_logs (product_id, device_type)
  VALUES (product_id_arg, 'unknown');
END;
$$;
