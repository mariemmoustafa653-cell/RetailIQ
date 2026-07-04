-- ============================================================
-- RetailIQ — 00_extensions.sql
-- Required PostgreSQL extensions
-- ============================================================
-- Run as superuser or a role with CREATE EXTENSION privilege.
-- ============================================================

-- UUID generation (gen_random_uuid is built-in PG13+, but
-- uuid-ossp gives us uuid_generate_v4 as a portable alias)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Cryptographic functions (used for token hashing)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Trigram similarity (future: fuzzy search on store names, etc.)
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
