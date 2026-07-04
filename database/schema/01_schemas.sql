-- ============================================================
-- RetailIQ — 01_schemas.sql
-- Logical schema namespaces
-- ============================================================
-- Each schema isolates a bounded context for security,
-- organization, and query clarity.
-- ============================================================

CREATE SCHEMA IF NOT EXISTS auth;
COMMENT ON SCHEMA auth IS 'Authentication, authorization, RBAC, and session management';

CREATE SCHEMA IF NOT EXISTS store;
COMMENT ON SCHEMA store IS 'Store master data, Rossmann metadata, and geographic lookups';

CREATE SCHEMA IF NOT EXISTS sales;
COMMENT ON SCHEMA sales IS 'Historical transactional sales data and pre-computed aggregates';

CREATE SCHEMA IF NOT EXISTS ai;
COMMENT ON SCHEMA ai IS 'Forecast models, predictions, AI recommendations, and what-if analysis';

CREATE SCHEMA IF NOT EXISTS ops;
COMMENT ON SCHEMA ops IS 'Decision center, reports, report schedules, and notifications';

CREATE SCHEMA IF NOT EXISTS system;
COMMENT ON SCHEMA system IS 'Audit logs, user preferences, platform settings, and data imports';
