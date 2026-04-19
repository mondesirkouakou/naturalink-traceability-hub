-- Convertit nfc_url de GENERATED ALWAYS AS en colonne TEXT normale.
-- La valeur sera désormais calculée et insérée par l'application,
-- ce qui permet de pointer vers n'importe quel domaine de déploiement.

ALTER TABLE products
  DROP COLUMN nfc_url;

ALTER TABLE products
  ADD COLUMN nfc_url TEXT;
