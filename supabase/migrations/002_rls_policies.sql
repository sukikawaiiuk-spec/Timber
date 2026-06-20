-- ============================================================
-- 002_rls_policies.sql — Row Level Security
-- Every table is locked down. All policies check auth.uid() directly.
-- ============================================================

-- Enable RLS on every table
ALTER TABLE profiles              ENABLE ROW LEVEL SECURITY;
ALTER TABLE journals              ENABLE ROW LEVEL SECURITY;
ALTER TABLE journal_entries       ENABLE ROW LEVEL SECURITY;
ALTER TABLE templates             ENABLE ROW LEVEL SECURITY;
ALTER TABLE sticker_packs         ENABLE ROW LEVEL SECURITY;
ALTER TABLE stickers              ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_stickers         ENABLE ROW LEVEL SECURITY;
ALTER TABLE journal_collaborators ENABLE ROW LEVEL SECURITY;


-- ════════════════════════════════════════════════
-- PROFILES
-- Users read and write only their own row.
-- INSERT is handled by the handle_new_user() trigger (SECURITY DEFINER),
-- so no INSERT policy is needed here.
-- ════════════════════════════════════════════════
CREATE POLICY "profiles: owner can select"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "profiles: owner can update"
  ON profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);


-- ════════════════════════════════════════════════
-- JOURNALS
-- Owner can CRUD their own journals.
-- ════════════════════════════════════════════════
CREATE POLICY "journals: owner can select"
  ON journals FOR SELECT
  USING (auth.uid() = owner_id);

CREATE POLICY "journals: owner can insert"
  ON journals FOR INSERT
  WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "journals: owner can update"
  ON journals FOR UPDATE
  USING (auth.uid() = owner_id)
  WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "journals: owner can delete"
  ON journals FOR DELETE
  USING (auth.uid() = owner_id);

-- ── Future collaborator read access (uncomment when sharing is built) ──
-- CREATE POLICY "journals: collaborator can select"
--   ON journals FOR SELECT
--   USING (
--     EXISTS (
--       SELECT 1 FROM journal_collaborators jc
--       WHERE jc.journal_id = journals.id
--         AND jc.user_id    = auth.uid()
--         AND jc.accepted_at IS NOT NULL
--     )
--   );


-- ════════════════════════════════════════════════
-- JOURNAL ENTRIES
-- user_id is denormalized from journals.owner_id and equals auth.uid()
-- for all legitimate rows. The INSERT policy also verifies journal ownership
-- to prevent a user from inserting entries into another user's journal.
-- ════════════════════════════════════════════════
CREATE POLICY "journal_entries: owner can select"
  ON journal_entries FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "journal_entries: owner can insert"
  ON journal_entries FOR INSERT
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM journals j
      WHERE j.id       = journal_id
        AND j.owner_id = auth.uid()
    )
  );

CREATE POLICY "journal_entries: owner can update"
  ON journal_entries FOR UPDATE
  USING  (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "journal_entries: owner can delete"
  ON journal_entries FOR DELETE
  USING (auth.uid() = user_id);

-- ── Future collaborator access (uncomment when sharing is built) ──
-- CREATE POLICY "journal_entries: collaborator can select"
--   ON journal_entries FOR SELECT
--   USING (
--     EXISTS (
--       SELECT 1 FROM journal_collaborators jc
--       WHERE jc.journal_id = journal_entries.journal_id
--         AND jc.user_id    = auth.uid()
--         AND jc.accepted_at IS NOT NULL
--     )
--   );
-- CREATE POLICY "journal_entries: collaborator editor can update"
--   ON journal_entries FOR UPDATE
--   USING (
--     EXISTS (
--       SELECT 1 FROM journal_collaborators jc
--       WHERE jc.journal_id = journal_entries.journal_id
--         AND jc.user_id    = auth.uid()
--         AND jc.role       = 'editor'
--         AND jc.accepted_at IS NOT NULL
--     )
--   );


-- ════════════════════════════════════════════════
-- TEMPLATES
-- System templates (is_system = true) are readable by every authenticated user.
-- User-created templates are owned by the creator.
-- Only service-role / migrations can insert system templates.
-- ════════════════════════════════════════════════
CREATE POLICY "templates: system readable by authenticated"
  ON templates FOR SELECT
  USING (is_system = true AND auth.uid() IS NOT NULL);

CREATE POLICY "templates: owner can select own"
  ON templates FOR SELECT
  USING (is_system = false AND auth.uid() = created_by);

CREATE POLICY "templates: owner can insert own"
  ON templates FOR INSERT
  WITH CHECK (is_system = false AND auth.uid() = created_by);

CREATE POLICY "templates: owner can update own"
  ON templates FOR UPDATE
  USING  (is_system = false AND auth.uid() = created_by)
  WITH CHECK (is_system = false AND auth.uid() = created_by);

CREATE POLICY "templates: owner can delete own"
  ON templates FOR DELETE
  USING (is_system = false AND auth.uid() = created_by);


-- ════════════════════════════════════════════════
-- STICKER PACKS
-- Public read for all authenticated users. Writes are admin-only (service role).
-- ════════════════════════════════════════════════
CREATE POLICY "sticker_packs: readable by authenticated"
  ON sticker_packs FOR SELECT
  USING (auth.uid() IS NOT NULL);


-- ════════════════════════════════════════════════
-- STICKERS
-- Public read for all authenticated users. Writes are admin-only (service role).
-- ════════════════════════════════════════════════
CREATE POLICY "stickers: readable by authenticated"
  ON stickers FOR SELECT
  USING (auth.uid() IS NOT NULL);


-- ════════════════════════════════════════════════
-- USER STICKERS
-- Strictly scoped to auth.uid() = user_id for all operations.
-- ════════════════════════════════════════════════
CREATE POLICY "user_stickers: owner can select"
  ON user_stickers FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "user_stickers: owner can insert"
  ON user_stickers FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "user_stickers: owner can update"
  ON user_stickers FOR UPDATE
  USING  (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "user_stickers: owner can delete"
  ON user_stickers FOR DELETE
  USING (auth.uid() = user_id);


-- ════════════════════════════════════════════════
-- JOURNAL COLLABORATORS
-- Both the journal owner and the invited user can see the row.
-- Only the journal owner can add or remove collaborators.
-- An invited user can remove themselves (leave a journal).
-- ════════════════════════════════════════════════
CREATE POLICY "collaborators: involved parties can select"
  ON journal_collaborators FOR SELECT
  USING (
    auth.uid() = user_id
    OR EXISTS (
      SELECT 1 FROM journals j
      WHERE j.id = journal_id AND j.owner_id = auth.uid()
    )
  );

CREATE POLICY "collaborators: journal owner can insert"
  ON journal_collaborators FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM journals j
      WHERE j.id = journal_id AND j.owner_id = auth.uid()
    )
  );

CREATE POLICY "collaborators: owner or self can delete"
  ON journal_collaborators FOR DELETE
  USING (
    auth.uid() = user_id
    OR EXISTS (
      SELECT 1 FROM journals j
      WHERE j.id = journal_id AND j.owner_id = auth.uid()
    )
  );
