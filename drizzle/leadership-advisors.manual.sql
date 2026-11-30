-- This repo applies schema changes with `drizzle-kit push`, not `drizzle-kit migrate`.
-- Record these additions for applying to production by hand.
ALTER TABLE "leadership" ADD COLUMN IF NOT EXISTS "is_advisor" boolean DEFAULT false NOT NULL;
ALTER TABLE "leadership" ADD COLUMN IF NOT EXISTS "profile_url" text DEFAULT '' NOT NULL;
