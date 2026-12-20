-- Schema do Orkestrion. Aplicado por scripts/db.sh.
-- ids uuid fixos quando o seed depende de idempotência (workspaces, products).
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS workspaces (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  plan text NOT NULL DEFAULT 'free',
  credits_balance int NOT NULL DEFAULT 2,
  brand_kit jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz
);

CREATE TABLE IF NOT EXISTS memberships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES workspaces(id),
  user_id text NOT NULL,
  role text NOT NULL DEFAULT 'owner',
  accepted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS actors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  region text NOT NULL,
  age_band text NOT NULL,
  genero text NOT NULL,
  skin_tone text NOT NULL,
  angle text NOT NULL,
  base_image_url text,
  preview_clip_url text,
  is_premium bool NOT NULL DEFAULT false,
  is_active bool NOT NULL DEFAULT true,
  usage_count int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES workspaces(id),
  name text NOT NULL,
  url text,
  image_urls text[],
  extracted_benefits text[],
  extracted_objections text[],
  price_brl numeric,
  niche text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS scripts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES workspaces(id),
  product_id uuid REFERENCES products(id),
  actor_id uuid REFERENCES actors(id),
  framework text,
  hook_text text,
  body_text text,
  cta_text text,
  hook_score numeric,
  model_used text,
  tokens_in int,
  tokens_out int,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS videos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES workspaces(id),
  script_id uuid REFERENCES scripts(id),
  status text NOT NULL DEFAULT 'draft',
  progress smallint NOT NULL DEFAULT 0,
  duration_s int,
  aspect text,
  captions_style text,
  cost_brl numeric,
  error_code text,
  error_detail text,
  output_url text,
  thumb_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS credit_ledger (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES workspaces(id),
  delta int NOT NULL,
  reason text,
  ref_id uuid,
  balance_after int,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS exports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES workspaces(id),
  video_id uuid REFERENCES videos(id),
  platform text,
  ad_account_id text,
  campaign_ref text,
  status text,
  payload jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES workspaces(id),
  user_id text,
  name text,
  props jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS swipe_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  niche text,
  framework text,
  hook_text text,
  roas_reported numeric,
  platform text,
  thumb_url text,
  is_public bool NOT NULL DEFAULT true,
  submitted_by text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS failures (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  video_id uuid REFERENCES videos(id),
  stage text,
  code text,
  detail text,
  attempt int,
  resolved_by_retry bool,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_videos_workspace_created ON videos(workspace_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_scripts_workspace_score ON scripts(workspace_id, hook_score DESC);
CREATE INDEX IF NOT EXISTS idx_ledger_workspace_created ON credit_ledger(workspace_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_actors_active_region ON actors(is_active, region);
-- Webhooks idempotentes por event_id (name = "stripe:<id>" / "pix:<id>").
CREATE UNIQUE INDEX IF NOT EXISTS idx_events_ws_name ON events(workspace_id, name);

-- RLS: tabelas de domínio (escopadas por workspace).
-- FOR ALL cobre INSERT também; a policy de INSERT exige WITH CHECK.
ALTER TABLE workspaces   ENABLE ROW LEVEL SECURITY;
ALTER TABLE memberships  ENABLE ROW LEVEL SECURITY;
ALTER TABLE products     ENABLE ROW LEVEL SECURITY;
ALTER TABLE scripts      ENABLE ROW LEVEL SECURITY;
ALTER TABLE videos       ENABLE ROW LEVEL SECURITY;
ALTER TABLE credit_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE exports      ENABLE ROW LEVEL SECURITY;
ALTER TABLE events       ENABLE ROW LEVEL SECURITY;
ALTER TABLE failures     ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS p_workspaces    ON workspaces;    CREATE POLICY p_workspaces    ON workspaces    FOR ALL USING (id = current_setting('app.workspace', true)::uuid) WITH CHECK (id = current_setting('app.workspace', true)::uuid);
DROP POLICY IF EXISTS p_memberships   ON memberships;   CREATE POLICY p_memberships   ON memberships   FOR ALL USING (workspace_id = current_setting('app.workspace', true)::uuid) WITH CHECK (workspace_id = current_setting('app.workspace', true)::uuid);
DROP POLICY IF EXISTS p_products      ON products;      CREATE POLICY p_products      ON products      FOR ALL USING (workspace_id = current_setting('app.workspace', true)::uuid) WITH CHECK (workspace_id = current_setting('app.workspace', true)::uuid);
DROP POLICY IF EXISTS p_scripts       ON scripts;       CREATE POLICY p_scripts       ON scripts       FOR ALL USING (workspace_id = current_setting('app.workspace', true)::uuid) WITH CHECK (workspace_id = current_setting('app.workspace', true)::uuid);
DROP POLICY IF EXISTS p_videos        ON videos;        CREATE POLICY p_videos        ON videos        FOR ALL USING (workspace_id = current_setting('app.workspace', true)::uuid) WITH CHECK (workspace_id = current_setting('app.workspace', true)::uuid);
DROP POLICY IF EXISTS p_credit_ledger ON credit_ledger; CREATE POLICY p_credit_ledger ON credit_ledger FOR ALL USING (workspace_id = current_setting('app.workspace', true)::uuid) WITH CHECK (workspace_id = current_setting('app.workspace', true)::uuid);
DROP POLICY IF EXISTS p_exports       ON exports;       CREATE POLICY p_exports       ON exports       FOR ALL USING (workspace_id = current_setting('app.workspace', true)::uuid) WITH CHECK (workspace_id = current_setting('app.workspace', true)::uuid);
DROP POLICY IF EXISTS p_events        ON events;        CREATE POLICY p_events        ON events        FOR ALL USING (workspace_id = current_setting('app.workspace', true)::uuid) WITH CHECK (workspace_id = current_setting('app.workspace', true)::uuid);
DROP POLICY IF EXISTS p_failures      ON failures;      CREATE POLICY p_failures      ON failures      FOR ALL USING (video_id IN (SELECT id FROM videos WHERE workspace_id = current_setting('app.workspace', true)::uuid)) WITH CHECK (video_id IN (SELECT id FROM videos WHERE workspace_id = current_setting('app.workspace', true)::uuid));

-- actors e swipe_items são globais: select liberado para todos
ALTER TABLE actors      ENABLE ROW LEVEL SECURITY;
ALTER TABLE swipe_items ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS p_actors      ON actors;      CREATE POLICY p_actors      ON actors      FOR SELECT USING (true);
DROP POLICY IF EXISTS p_swipe_items ON swipe_items; CREATE POLICY p_swipe_items ON swipe_items FOR SELECT USING (true);