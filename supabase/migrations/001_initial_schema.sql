-- ============================================================
-- NATURALINK — Migration 001 : Schéma initial
-- À exécuter dans l'éditeur SQL de votre projet Supabase
-- ============================================================

-- ------------------------------------------------------------
-- 1. TABLE : producers
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS producers (
  id            UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID          REFERENCES auth.users(id) ON DELETE SET NULL,
  name          VARCHAR(255)  NOT NULL,
  description   TEXT,
  region        VARCHAR(100)  NOT NULL,
  country       VARCHAR(100)  NOT NULL,
  city          VARCHAR(100),
  latitude      DECIMAL(10,8),
  longitude     DECIMAL(11,8),
  photo_url     TEXT,
  contact_email VARCHAR(255),
  contact_phone VARCHAR(50),
  created_at    TIMESTAMPTZ   NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------
-- 2. TABLE : products
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS products (
  id                UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  producer_id       UUID          NOT NULL REFERENCES producers(id) ON DELETE CASCADE,
  name              VARCHAR(255)  NOT NULL,
  category          VARCHAR(100)  NOT NULL,
  short_description VARCHAR(500),
  long_description  TEXT,
  main_photo_url    TEXT,
  region            VARCHAR(100)  NOT NULL,
  country           VARCHAR(100)  NOT NULL DEFAULT 'Côte d''Ivoire',
  status            VARCHAR(20)   NOT NULL DEFAULT 'draft'
                    CHECK (status IN ('draft', 'active', 'archived')),
  nfc_url           TEXT GENERATED ALWAYS AS (
                      'https://naturalink.app/p/' || id::text
                    ) STORED,
  scan_count        INTEGER       NOT NULL DEFAULT 0,
  created_at        TIMESTAMPTZ   NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ   NOT NULL DEFAULT now()
);

-- Mise à jour automatique de updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ------------------------------------------------------------
-- 3. TABLE : traceability_steps
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS traceability_steps (
  id            UUID          PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id    UUID          NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  step_type     VARCHAR(100)  NOT NULL,
  title         VARCHAR(255)  NOT NULL,
  description   TEXT          NOT NULL,
  step_date     DATE          NOT NULL,
  location_name VARCHAR(255),
  location_city VARCHAR(100),
  photos        TEXT[]        NOT NULL DEFAULT '{}',
  sort_order    INTEGER       NOT NULL DEFAULT 0,
  created_at    TIMESTAMPTZ   NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------
-- 4. TABLE : scan_logs
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS scan_logs (
  id           UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id   UUID         NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  scanned_at   TIMESTAMPTZ  NOT NULL DEFAULT now(),
  device_type  VARCHAR(50)  CHECK (device_type IN ('android', 'ios', 'unknown')),
  country_code VARCHAR(10),
  app_version  VARCHAR(20)
);

-- Trigger : incrémente products.scan_count à chaque scan
CREATE OR REPLACE FUNCTION increment_scan_count()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE products
  SET scan_count = scan_count + 1
  WHERE id = NEW.product_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_scan_log_insert
  AFTER INSERT ON scan_logs
  FOR EACH ROW EXECUTE FUNCTION increment_scan_count();

-- ------------------------------------------------------------
-- 5. INDEX de performance
-- ------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_products_producer_id  ON products(producer_id);
CREATE INDEX IF NOT EXISTS idx_products_status        ON products(status);
CREATE INDEX IF NOT EXISTS idx_steps_product_id       ON traceability_steps(product_id);
CREATE INDEX IF NOT EXISTS idx_steps_sort_order       ON traceability_steps(product_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_scan_logs_product_id   ON scan_logs(product_id);
CREATE INDEX IF NOT EXISTS idx_scan_logs_scanned_at   ON scan_logs(scanned_at DESC);

-- ------------------------------------------------------------
-- 6. ROW LEVEL SECURITY (RLS)
-- ------------------------------------------------------------

-- ---- producers ----
ALTER TABLE producers ENABLE ROW LEVEL SECURITY;

-- Lecture : admin et utilisateurs authentifiés voient tous les producteurs
CREATE POLICY producers_read ON producers
  FOR SELECT TO authenticated
  USING (true);

-- Écriture : un producteur ne gère que son propre profil
CREATE POLICY producers_own_write ON producers
  FOR ALL TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- ---- products ----
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Lecture publique des produits actifs (app Flutter / consommateurs)
CREATE POLICY products_public_read ON products
  FOR SELECT TO anon, authenticated
  USING (status = 'active');

-- Admin : lecture de tous ses produits (brouillon + archivés inclus)
CREATE POLICY products_owner_read ON products
  FOR SELECT TO authenticated
  USING (
    producer_id IN (
      SELECT id FROM producers WHERE user_id = auth.uid()
    )
  );

-- Écriture : producteur propriétaire uniquement
CREATE POLICY products_owner_write ON products
  FOR ALL TO authenticated
  USING (
    producer_id IN (
      SELECT id FROM producers WHERE user_id = auth.uid()
    )
  )
  WITH CHECK (
    producer_id IN (
      SELECT id FROM producers WHERE user_id = auth.uid()
    )
  );

-- ---- traceability_steps ----
ALTER TABLE traceability_steps ENABLE ROW LEVEL SECURITY;

-- Lecture publique des étapes des produits actifs
CREATE POLICY steps_public_read ON traceability_steps
  FOR SELECT TO anon, authenticated
  USING (
    product_id IN (
      SELECT id FROM products WHERE status = 'active'
    )
  );

-- Lecture admin de toutes ses étapes
CREATE POLICY steps_owner_read ON traceability_steps
  FOR SELECT TO authenticated
  USING (
    product_id IN (
      SELECT p.id FROM products p
      JOIN producers pr ON p.producer_id = pr.id
      WHERE pr.user_id = auth.uid()
    )
  );

-- Écriture propriétaire uniquement
CREATE POLICY steps_owner_write ON traceability_steps
  FOR ALL TO authenticated
  USING (
    product_id IN (
      SELECT p.id FROM products p
      JOIN producers pr ON p.producer_id = pr.id
      WHERE pr.user_id = auth.uid()
    )
  );

-- ---- scan_logs ----
ALTER TABLE scan_logs ENABLE ROW LEVEL SECURITY;

-- INSERT public : l'app Flutter enregistre les scans sans authentification
CREATE POLICY scan_logs_public_insert ON scan_logs
  FOR INSERT TO anon, authenticated
  WITH CHECK (true);

-- Lecture restreinte : seul le propriétaire voit ses statistiques
CREATE POLICY scan_logs_owner_read ON scan_logs
  FOR SELECT TO authenticated
  USING (
    product_id IN (
      SELECT p.id FROM products p
      JOIN producers pr ON p.producer_id = pr.id
      WHERE pr.user_id = auth.uid()
    )
  );

-- ------------------------------------------------------------
-- 7. BUCKETS STORAGE (à créer dans l'interface Supabase)
-- ------------------------------------------------------------
-- Créer manuellement dans Storage > New Bucket :
--   • product-photos   (public)  → /{productId}/main.jpg
--   • step-photos      (public)  → /{productId}/{stepId}/{n}.jpg
--   • producer-photos  (public)  → /{producerId}/profile.jpg
