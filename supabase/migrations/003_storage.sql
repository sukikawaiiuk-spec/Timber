-- ============================================================
-- 003_storage.sql — Supabase Storage buckets and policies
-- ============================================================

-- Built-in sticker assets: public read, admin-only write
INSERT INTO storage.buckets (id, name, public)
VALUES ('stickers', 'stickers', true)
ON CONFLICT (id) DO NOTHING;

-- User uploads: private, scoped to user_id path prefix
INSERT INTO storage.buckets (id, name, public)
VALUES ('user-uploads', 'user-uploads', false)
ON CONFLICT (id) DO NOTHING;

-- ────────────────────────────────────────────────
-- stickers bucket: public read, no client-side write
-- (admin seeds via service role key / migration)
-- ────────────────────────────────────────────────
CREATE POLICY "stickers bucket: public read"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'stickers');

-- ────────────────────────────────────────────────
-- user-uploads bucket: users can only access their own folder
-- Path convention: user-uploads/{auth.uid()}/...
-- ────────────────────────────────────────────────
CREATE POLICY "user-uploads: owner can select"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'user-uploads'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "user-uploads: owner can insert"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'user-uploads'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "user-uploads: owner can update"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'user-uploads'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "user-uploads: owner can delete"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'user-uploads'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
