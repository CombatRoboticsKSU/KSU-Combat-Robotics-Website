-- This repo applies schema changes with `drizzle-kit push`, not `drizzle-kit migrate`.
-- Record these additions for applying to production by hand.
ALTER TABLE "bots" ADD COLUMN IF NOT EXISTS "nhrl_page" text;
