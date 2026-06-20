-- ============================================================
-- 001_schema.sql — Core tables
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ────────────────────────────────────────────────
-- PROFILES
-- One row per authenticated user. Extends auth.users.
-- stripe_customer_id + subscription_tier are hooks for billing —
-- billing logic is not built yet but the schema is ready.
-- ────────────────────────────────────────────────
CREATE TABLE profiles (
  id                uuid        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name      text,
  avatar_url        text,
  stripe_customer_id text,
  subscription_tier text        NOT NULL DEFAULT 'free'
                                CHECK (subscription_tier IN ('free', 'pro', 'unlimited')),
  entry_count       int         NOT NULL DEFAULT 0,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);

-- ────────────────────────────────────────────────
-- JOURNALS
-- Ownership wrapper. owner_id is the sole owner today.
-- Future sharing: add rows to journal_collaborators without touching this table.
-- ────────────────────────────────────────────────
CREATE TABLE journals (
  id          uuid        PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id    uuid        NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title       text        NOT NULL DEFAULT 'My Journal',
  cover_color text        NOT NULL DEFAULT '#f9a8d4',
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

-- ────────────────────────────────────────────────
-- TEMPLATES
-- Defined before journal_entries so the FK can reference it.
-- System templates (is_system=true) are seeded; user templates are created_by a profile.
-- ────────────────────────────────────────────────
CREATE TABLE templates (
  id            uuid        PRIMARY KEY DEFAULT uuid_generate_v4(),
  name          text        NOT NULL,
  description   text,
  layout_json   jsonb       NOT NULL,   -- { zones: TemplateZone[], backgroundColor?, backgroundPattern? }
  thumbnail_url text,
  is_system     boolean     NOT NULL DEFAULT false,
  created_by    uuid        REFERENCES profiles(id) ON DELETE SET NULL,
  sort_order    int         NOT NULL DEFAULT 0,
  created_at    timestamptz NOT NULL DEFAULT now()
);

-- ────────────────────────────────────────────────
-- JOURNAL ENTRIES
-- One scrapbook page per entry.
-- user_id is denormalized from journals.owner_id for direct RLS checks
-- without a join — this is intentional for query performance.
-- elements_json holds the full canvas state as a JSONB array of CanvasElement.
-- ────────────────────────────────────────────────
CREATE TABLE journal_entries (
  id            uuid        PRIMARY KEY DEFAULT uuid_generate_v4(),
  journal_id    uuid        NOT NULL REFERENCES journals(id) ON DELETE CASCADE,
  user_id       uuid        NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  date          date        NOT NULL DEFAULT CURRENT_DATE,
  title         text,
  template_id   uuid        REFERENCES templates(id) ON DELETE SET NULL,
  elements_json jsonb       NOT NULL DEFAULT '[]'::jsonb,
  mood          text        CHECK (mood IN (
                              'happy','sad','excited','calm','anxious',
                              'grateful','tired','inspired','angry','nostalgic'
                            )),
  tags          text[]      NOT NULL DEFAULT '{}',
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

-- Index for the most common query: user's entries by date
CREATE INDEX journal_entries_user_date ON journal_entries (user_id, date DESC);
CREATE INDEX journal_entries_journal_id ON journal_entries (journal_id);

-- ────────────────────────────────────────────────
-- STICKER PACKS
-- Groups for the built-in sticker library.
-- ────────────────────────────────────────────────
CREATE TABLE sticker_packs (
  id          uuid        PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        text        NOT NULL,
  description text,
  thumbnail_url text,
  sort_order  int         NOT NULL DEFAULT 0,
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- ────────────────────────────────────────────────
-- STICKERS
-- Built-in library entries. Readable by all authenticated users.
-- ────────────────────────────────────────────────
CREATE TABLE stickers (
  id           uuid        PRIMARY KEY DEFAULT uuid_generate_v4(),
  pack_id      uuid        NOT NULL REFERENCES sticker_packs(id) ON DELETE CASCADE,
  name         text        NOT NULL,
  storage_path text,                    -- null for external/CDN stickers
  url          text        NOT NULL,
  tags         text[]      NOT NULL DEFAULT '{}',
  sort_order   int         NOT NULL DEFAULT 0,
  created_at   timestamptz NOT NULL DEFAULT now()
);

-- ────────────────────────────────────────────────
-- USER STICKERS
-- User-uploaded custom stickers. Stored in Supabase Storage
-- under user-uploads/{user_id}/stickers/.
-- ON DELETE CASCADE: deleting a profile wipes their uploaded stickers.
-- ────────────────────────────────────────────────
CREATE TABLE user_stickers (
  id           uuid        PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id      uuid        NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name         text        NOT NULL DEFAULT 'My Sticker',
  storage_path text        NOT NULL,
  url          text        NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX user_stickers_user_id ON user_stickers (user_id);

-- ────────────────────────────────────────────────
-- JOURNAL COLLABORATORS (schema ready, not yet exposed in UI)
-- Enables future sharing without touching journals or journal_entries.
-- Activate by uncommenting the collaborator RLS policies in 002_rls_policies.sql.
-- ────────────────────────────────────────────────
CREATE TABLE journal_collaborators (
  journal_id   uuid        NOT NULL REFERENCES journals(id) ON DELETE CASCADE,
  user_id      uuid        NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  role         text        NOT NULL DEFAULT 'viewer'
                           CHECK (role IN ('viewer', 'editor')),
  invited_at   timestamptz NOT NULL DEFAULT now(),
  accepted_at  timestamptz,
  PRIMARY KEY (journal_id, user_id)
);

-- ────────────────────────────────────────────────
-- AUTO-UPDATE updated_at
-- ────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER journals_updated_at
  BEFORE UPDATE ON journals
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER journal_entries_updated_at
  BEFORE UPDATE ON journal_entries
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ────────────────────────────────────────────────
-- AUTO-CREATE PROFILE + DEFAULT JOURNAL ON SIGNUP
-- Runs as SECURITY DEFINER so it can insert into profiles
-- despite the user not yet having an RLS-valid session.
-- ────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  new_journal_id uuid;
BEGIN
  INSERT INTO profiles (id, display_name, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    NEW.raw_user_meta_data->>'avatar_url'
  );

  INSERT INTO journals (owner_id, title)
  VALUES (NEW.id, 'My Journal')
  RETURNING id INTO new_journal_id;

  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
