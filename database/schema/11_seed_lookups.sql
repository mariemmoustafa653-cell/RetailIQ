-- ============================================================
-- RetailIQ — 11_seed_lookups.sql
-- Seed Data for Lookup Tables, Default Roles & Permissions
-- ============================================================
-- This file is idempotent — safe to run multiple times.
-- Uses INSERT ... ON CONFLICT DO NOTHING.
-- ============================================================

-- ================================================================
-- STORE LOOKUPS
-- ================================================================

-- ── Store Types (Rossmann dataset values) ────────────────────
INSERT INTO store.store_types (code, label, description) VALUES
    ('a', 'Type A', 'Standard retail store with full product range'),
    ('b', 'Type B', 'Medium-format store with selected range'),
    ('c', 'Type C', 'Compact store with essential assortment'),
    ('d', 'Type D', 'Large-format store with extended services')
ON CONFLICT (code) DO NOTHING;

-- ── Assortment Levels (Rossmann dataset values) ──────────────
INSERT INTO store.assortments (code, label, description) VALUES
    ('a', 'Basic', 'Core product assortment covering everyday needs'),
    ('b', 'Extra', 'Extended assortment with additional categories'),
    ('c', 'Extended', 'Full assortment including specialty and seasonal items')
ON CONFLICT (code) DO NOTHING;

-- ── German Federal States ────────────────────────────────────
INSERT INTO store.states (code, name) VALUES
    ('BW', 'Baden-Württemberg'),
    ('BY', 'Bayern'),
    ('BE', 'Berlin'),
    ('BB', 'Brandenburg'),
    ('HB', 'Bremen'),
    ('HH', 'Hamburg'),
    ('HE', 'Hessen'),
    ('MV', 'Mecklenburg-Vorpommern'),
    ('NI', 'Niedersachsen'),
    ('NW', 'Nordrhein-Westfalen'),
    ('RP', 'Rheinland-Pfalz'),
    ('SL', 'Saarland'),
    ('SN', 'Sachsen'),
    ('ST', 'Sachsen-Anhalt'),
    ('SH', 'Schleswig-Holstein'),
    ('TH', 'Thüringen')
ON CONFLICT (code) DO NOTHING;


-- ================================================================
-- AUTH: ROLES
-- ================================================================

INSERT INTO auth.roles (name, description, is_system) VALUES
    ('super_admin',    'Full platform access — manages all users, settings, and data',             true),
    ('admin',          'Administrative access — manages users, stores, and reports',                true),
    ('store_manager',  'Store-level operations — views forecasts, manages decisions for assigned stores', true),
    ('analyst',        'Analytics & forecasting — runs models, creates what-if scenarios, exports data', true),
    ('viewer',         'Read-only access — views dashboards, reports, and forecasts',               true)
ON CONFLICT (name) DO NOTHING;


-- ================================================================
-- AUTH: PERMISSIONS
-- ================================================================
-- Format: resource.action
-- Resources align with frontend feature modules.

INSERT INTO auth.permissions (resource, action, description) VALUES
    -- Dashboard
    ('dashboard',       'read',     'View dashboard and KPI summaries'),

    -- Stores
    ('stores',          'read',     'View store details and metadata'),
    ('stores',          'write',    'Create and update store information'),
    ('stores',          'delete',   'Deactivate or remove stores'),

    -- Sales
    ('sales',           'read',     'View historical sales data'),
    ('sales',           'import',   'Import sales data from CSV or API'),
    ('sales',           'export',   'Export sales data'),

    -- Forecasts
    ('forecasts',       'read',     'View sales forecasts'),
    ('forecasts',       'write',    'Generate new forecasts'),
    ('forecasts',       'manage',   'Manage forecast models (train, deploy, archive)'),

    -- Recommendations
    ('recommendations', 'read',     'View AI recommendations'),
    ('recommendations', 'review',   'Accept or reject recommendations'),

    -- Decisions
    ('decisions',       'read',     'View decision center items'),
    ('decisions',       'write',    'Create and update decisions'),
    ('decisions',       'assign',   'Assign decisions to other users'),
    ('decisions',       'delete',   'Cancel or remove decisions'),

    -- What-If
    ('whatif',          'read',     'View what-if scenarios and results'),
    ('whatif',          'write',    'Create and run what-if scenarios'),
    ('whatif',          'delete',   'Delete what-if scenarios'),

    -- Reports
    ('reports',         'read',     'View generated reports'),
    ('reports',         'write',    'Create and generate reports'),
    ('reports',         'schedule', 'Create and manage report schedules'),
    ('reports',         'delete',   'Delete reports'),

    -- AI Assistant
    ('ai_assistant',    'read',     'Interact with the AI assistant'),

    -- Settings
    ('settings',        'read',     'View system settings'),
    ('settings',        'write',    'Modify system settings'),

    -- Users & RBAC
    ('users',           'read',     'View user accounts'),
    ('users',           'write',    'Create and update user accounts'),
    ('users',           'delete',   'Deactivate user accounts'),
    ('users',           'manage_roles', 'Assign and revoke roles'),

    -- Audit
    ('audit',           'read',     'View audit logs'),

    -- Notifications
    ('notifications',   'read',     'View notifications'),
    ('notifications',   'manage',   'Manage notification settings')
ON CONFLICT (resource, action) DO NOTHING;


-- ================================================================
-- AUTH: ROLE ↔ PERMISSION MAPPINGS
-- ================================================================
-- super_admin gets everything; other roles get subsets.

-- Helper: grant all permissions to super_admin
INSERT INTO auth.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM auth.roles r
CROSS JOIN auth.permissions p
WHERE r.name = 'super_admin'
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- admin: everything except model management and settings write
INSERT INTO auth.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM auth.roles r
CROSS JOIN auth.permissions p
WHERE r.name = 'admin'
  AND NOT (p.resource = 'forecasts' AND p.action = 'manage')
  AND NOT (p.resource = 'settings'  AND p.action = 'write')
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- store_manager: dashboard, stores, sales read, forecasts read,
-- recommendations, decisions, reports read, notifications
INSERT INTO auth.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM auth.roles r
CROSS JOIN auth.permissions p
WHERE r.name = 'store_manager'
  AND (
       (p.resource = 'dashboard'       AND p.action = 'read')
    OR (p.resource = 'stores'          AND p.action = 'read')
    OR (p.resource = 'sales'           AND p.action IN ('read', 'export'))
    OR (p.resource = 'forecasts'       AND p.action = 'read')
    OR (p.resource = 'recommendations' AND p.action IN ('read', 'review'))
    OR (p.resource = 'decisions'       AND p.action IN ('read', 'write'))
    OR (p.resource = 'reports'         AND p.action = 'read')
    OR (p.resource = 'ai_assistant'    AND p.action = 'read')
    OR (p.resource = 'notifications'   AND p.action = 'read')
  )
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- analyst: dashboard, stores read, sales (all), forecasts (all),
-- whatif (all), reports (read + write), ai_assistant, notifications
INSERT INTO auth.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM auth.roles r
CROSS JOIN auth.permissions p
WHERE r.name = 'analyst'
  AND (
       (p.resource = 'dashboard'       AND p.action = 'read')
    OR (p.resource = 'stores'          AND p.action = 'read')
    OR (p.resource = 'sales'           AND p.action IN ('read', 'import', 'export'))
    OR (p.resource = 'forecasts'       AND p.action IN ('read', 'write', 'manage'))
    OR (p.resource = 'recommendations' AND p.action = 'read')
    OR (p.resource = 'whatif'          AND p.action IN ('read', 'write', 'delete'))
    OR (p.resource = 'reports'         AND p.action IN ('read', 'write'))
    OR (p.resource = 'ai_assistant'    AND p.action = 'read')
    OR (p.resource = 'notifications'   AND p.action = 'read')
  )
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- viewer: read-only across dashboard, stores, sales, forecasts, reports
INSERT INTO auth.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM auth.roles r
CROSS JOIN auth.permissions p
WHERE r.name = 'viewer'
  AND (
       (p.resource = 'dashboard'     AND p.action = 'read')
    OR (p.resource = 'stores'        AND p.action = 'read')
    OR (p.resource = 'sales'         AND p.action = 'read')
    OR (p.resource = 'forecasts'     AND p.action = 'read')
    OR (p.resource = 'reports'       AND p.action = 'read')
    OR (p.resource = 'notifications' AND p.action = 'read')
  )
ON CONFLICT (role_id, permission_id) DO NOTHING;


-- ================================================================
-- SYSTEM: DEFAULT SETTINGS
-- ================================================================

INSERT INTO system.settings (key, value, category, description, is_sensitive) VALUES
    ('general.app_name',                '"RetailIQ"',                           'general',      'Platform display name',                    false),
    ('general.maintenance_mode',        'false',                                'general',      'Enable maintenance mode (disables login)', false),
    ('forecast.default_horizon_days',   '14',                                   'forecast',     'Default forecast horizon in days',         false),
    ('forecast.confidence_level',       '0.95',                                 'forecast',     'Default confidence interval level',        false),
    ('forecast.auto_retrain_enabled',   'true',                                 'forecast',     'Automatically retrain models on new data', false),
    ('notification.max_per_page',       '20',                                   'notification', 'Notifications per page in the inbox',      false),
    ('notification.retention_days',     '90',                                   'notification', 'Days to keep read notifications',          false),
    ('security.max_login_attempts',     '5',                                    'security',     'Lock account after N failed logins',       false),
    ('security.lockout_duration_min',   '15',                                   'security',     'Account lockout duration in minutes',      false),
    ('security.password_min_length',    '8',                                    'security',     'Minimum password length',                  false),
    ('display.default_theme',           '"dark"',                               'display',      'Default theme for new users',              false),
    ('display.default_language',        '"en"',                                 'display',      'Default language for new users',            false),
    ('display.default_timezone',        '"Europe/Berlin"',                      'display',      'Default timezone for new users',            false),
    ('integration.redis_cache_ttl_sec', '300',                                  'integration',  'Default Redis cache TTL in seconds',       false)
ON CONFLICT (key) DO NOTHING;
