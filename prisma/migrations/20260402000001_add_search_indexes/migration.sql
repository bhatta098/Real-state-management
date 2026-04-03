-- ============================================================
-- Migration: add_search_indexes
-- Adds composite indexes that reflect real query patterns and
-- a GIN trigram index for fast case-insensitive keyword search.
-- ============================================================

-- Enable pg_trgm so GIN indexes can accelerate ILIKE patterns
-- used by Prisma's mode:"insensitive" on text fields (title,
-- description, suburb, addressLine).
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- ── FK index ─────────────────────────────────────────────────────────────
-- PostgreSQL does NOT auto-create indexes for foreign-key columns.
-- Every listing query JOINs Property → Agent; this prevents a seq-scan.
CREATE INDEX IF NOT EXISTS "Property_agentId_idx"
  ON "Property"("agentId");

-- ── Composite indexes: listingStatus as leading column ───────────────────
-- All API queries include WHERE listingStatus = 'active'.  By placing it
-- first, Postgres can skip non-active rows before evaluating the second
-- predicate, avoiding a full table scan.

CREATE INDEX IF NOT EXISTS "Property_listingStatus_price_idx"
  ON "Property"("listingStatus", "price");

CREATE INDEX IF NOT EXISTS "Property_listingStatus_suburb_idx"
  ON "Property"("listingStatus", "suburb");

CREATE INDEX IF NOT EXISTS "Property_listingStatus_propertyType_idx"
  ON "Property"("listingStatus", "propertyType");

CREATE INDEX IF NOT EXISTS "Property_listingStatus_bedrooms_idx"
  ON "Property"("listingStatus", "bedrooms");

CREATE INDEX IF NOT EXISTS "Property_listingStatus_bathrooms_idx"
  ON "Property"("listingStatus", "bathrooms");

-- Covers the default ORDER BY createdAt DESC with status filter
CREATE INDEX IF NOT EXISTS "Property_listingStatus_createdAt_idx"
  ON "Property"("listingStatus", "createdAt" DESC);

-- ── Three-column composite: status + suburb + price ───────────────────────
-- Replaces the old (suburb, price) index.  Supports the most common
-- combined query: active listings in a suburb within a price range.
-- The planner can satisfy both WHERE clauses and sort/range in one scan.
DROP INDEX IF EXISTS "Property_suburb_price_idx";
CREATE INDEX IF NOT EXISTS "Property_listingStatus_suburb_price_idx"
  ON "Property"("listingStatus", "suburb", "price");

-- ── GIN trigram indexes for keyword ILIKE search ─────────────────────────
-- Prisma translates { contains: keyword, mode:"insensitive" } to
--   ILIKE '%keyword%'
-- and { equals: suburb, mode:"insensitive" } to
--   ILIKE 'suburb'
-- Standard btree indexes do not accelerate ILIKE with a leading wildcard.
-- GIN trigram indexes decompose each string into trigrams and allow the
-- planner to use an index scan for any ILIKE/SIMILAR TO pattern.

CREATE INDEX IF NOT EXISTS "Property_title_trgm_idx"
  ON "Property" USING GIN ("title" gin_trgm_ops);

CREATE INDEX IF NOT EXISTS "Property_description_trgm_idx"
  ON "Property" USING GIN ("description" gin_trgm_ops);

CREATE INDEX IF NOT EXISTS "Property_suburb_trgm_idx"
  ON "Property" USING GIN ("suburb" gin_trgm_ops);

CREATE INDEX IF NOT EXISTS "Property_addressLine_trgm_idx"
  ON "Property" USING GIN ("addressLine" gin_trgm_ops);
