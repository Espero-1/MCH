/*
# Create builds table for Build Studio (single-tenant, no auth)

1. New Tables
- `builds`
  - `id` (uuid, primary key, default gen_random_uuid)
  - `name` (text, not null) — user-visible build name
  - `blocks` (jsonb, not null) — voxel data: object mapping "x,y,z" coordinate keys to Minecraft block ids
  - `created_at` (timestamptz, default now)
  - `updated_at` (timestamptz, default now)

2. Modified Tables
- none

3. Security
- Enable RLS on `builds`.
- Grant SELECT, INSERT, UPDATE, DELETE to `anon` + `authenticated` so the anon-key frontend can reach the table.
- Four separate policies (select/insert/update/delete) scoped `TO anon, authenticated` with `USING/WITH CHECK (true)`.
  This is a single-tenant, no-sign-in app: all saved builds are intentionally shared on this deployment.

4. Important notes
- Blocks are stored as a JSON object keyed by coordinate string ("x,y,z") → block id (e.g. "minecraft:stone_bricks").
- No user_id column: the MCH app has no authentication yet. When accounts are added later,
  add `user_id uuid NOT NULL DEFAULT auth.uid()` and switch policies to owner-scoped.
*/

CREATE TABLE IF NOT EXISTS builds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  blocks jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE builds ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON builds TO anon, authenticated;

DROP POLICY IF EXISTS "Anyone can read builds" ON builds;
CREATE POLICY "Anyone can read builds"
ON builds FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Anyone can create builds" ON builds;
CREATE POLICY "Anyone can create builds"
ON builds FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can update builds" ON builds;
CREATE POLICY "Anyone can update builds"
ON builds FOR UPDATE
TO anon, authenticated
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can delete builds" ON builds;
CREATE POLICY "Anyone can delete builds"
ON builds FOR DELETE
TO anon, authenticated
USING (true);
