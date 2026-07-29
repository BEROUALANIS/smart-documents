/*
# Smart Documents — Core Schema

## 1. Overview
Creates the `documents` table for the Smart Documents app, a multi-user SaaS where each
authenticated user stores and tracks their own administrative documents (passports,
ID cards, insurance, contracts, etc.) with expiry tracking, categorization, tags, and
file attachments stored in Supabase Storage.

## 2. New Tables
- `documents`
  - `id` (uuid, primary key)
  - `user_id` (uuid, not null, defaults to authenticated user, references auth.users, cascade delete)
  - `name` (text, not null) — document name
  - `category` (text, not null) — one of the predefined categories
  - `issue_date` (date, nullable) — date the document was issued
  - `expiry_date` (date, nullable) — date the document expires
  - `country` (text, nullable) — issuing country
  - `document_number` (text, nullable) — official document number
  - `description` (text, nullable) — free-form notes
  - `tags` (text[], default '{}') — array of tags for search/filter
  - `priority` (text, not null default 'medium') — low | medium | high
  - `file_path` (text, nullable) — storage object path for uploaded file
  - `file_name` (text, nullable) — original uploaded file name
  - `file_type` (text, nullable) — mime type of uploaded file
  - `created_at` (timestamptz, default now)
  - `updated_at` (timestamptz, default now)

## 3. Indexes
- `idx_documents_user_id` on user_id (RLS filter)
- `idx_documents_expiry_date` on expiry_date (expiry queries)
- `idx_documents_category` on category (filtering)
- `idx_documents_created_at` on created_at desc (recent docs)

## 4. Security
- RLS enabled on `documents`.
- Four owner-scoped CRUD policies (select/insert/update/delete) restricted to `authenticated`
  using `auth.uid() = user_id`.
- `user_id` defaults to `auth.uid()` so inserts that omit it still satisfy WITH CHECK.

## 5. Storage
- Storage bucket `documents` created as private (auth-only access).
- Storage policies allow each authenticated user to manage only objects under their own
  user-id prefix.

## 6. Notes
- Email confirmation stays OFF (per project defaults).
- No destructive operations; idempotent statements used throughout.
*/

CREATE TABLE IF NOT EXISTS documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  category text NOT NULL,
  issue_date date,
  expiry_date date,
  country text,
  document_number text,
  description text,
  tags text[] NOT NULL DEFAULT '{}',
  priority text NOT NULL DEFAULT 'medium' CHECK (priority IN ('low','medium','high')),
  file_path text,
  file_name text,
  file_type text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_documents_user_id ON documents(user_id);
CREATE INDEX IF NOT EXISTS idx_documents_expiry_date ON documents(expiry_date);
CREATE INDEX IF NOT EXISTS idx_documents_category ON documents(category);
CREATE INDEX IF NOT EXISTS idx_documents_created_at ON documents(created_at DESC);

ALTER TABLE documents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_documents" ON documents;
CREATE POLICY "select_own_documents" ON documents FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_documents" ON documents;
CREATE POLICY "insert_own_documents" ON documents FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_documents" ON documents;
CREATE POLICY "update_own_documents" ON documents FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_documents" ON documents;
CREATE POLICY "delete_own_documents" ON documents FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Auto-update updated_at on row change
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS documents_set_updated_at ON documents;
CREATE TRIGGER documents_set_updated_at
  BEFORE UPDATE ON documents
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Storage bucket for document files (private)
INSERT INTO storage.buckets (id, name, public)
VALUES ('documents', 'documents', false)
ON CONFLICT (id) DO NOTHING;

-- Storage policies: each user manages only their own folder (user_id/...)
DROP POLICY IF EXISTS "users_upload_own_documents" ON storage.objects;
CREATE POLICY "users_upload_own_documents" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'documents' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "users_read_own_documents" ON storage.objects;
CREATE POLICY "users_read_own_documents" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'documents' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "users_update_own_documents" ON storage.objects;
CREATE POLICY "users_update_own_documents" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'documents' AND (storage.foldername(name))[1] = auth.uid()::text)
  WITH CHECK (bucket_id = 'documents' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "users_delete_own_documents" ON storage.objects;
CREATE POLICY "users_delete_own_documents" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'documents' AND (storage.foldername(name))[1] = auth.uid()::text);
