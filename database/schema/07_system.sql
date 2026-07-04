-- ============================================================
-- RetailIQ — 07_system.sql
-- Audit Logs, User Preferences, Settings & Data Imports
-- ============================================================

-- ── Audit Logs (Partitioned by Month) ────────────────────────
-- Append-only compliance trail. Range-partitioned on created_at
-- by month for efficient retention management and archival.
-- ──────────────────────────────────────────────────────────────

CREATE TABLE system.audit_logs (
    id                  BIGINT          GENERATED ALWAYS AS IDENTITY,
    user_id             UUID,
    action              VARCHAR(50)     NOT NULL,
    resource_type       VARCHAR(100)    NOT NULL,
    resource_id         VARCHAR(255),
    old_values          JSONB,
    new_values          JSONB,
    ip_address          INET,
    user_agent          VARCHAR(512),
    created_at          TIMESTAMPTZ     NOT NULL DEFAULT now(),

    -- Composite PK includes partition key
    PRIMARY KEY (id, created_at),

    -- Action validation
    CONSTRAINT ck_audit_logs_action
        CHECK (action IN (
            'create', 'read', 'update', 'delete',
            'login', 'logout', 'login_failed',
            'export', 'import', 'approve', 'reject'
        )),

    -- Foreign keys (no CASCADE — audit survives user deletion)
    CONSTRAINT fk_audit_logs_user
        FOREIGN KEY (user_id)
        REFERENCES auth.users (id)
        ON DELETE SET NULL
) PARTITION BY RANGE (created_at);

COMMENT ON TABLE  system.audit_logs IS 'Immutable audit trail — partitioned by month for retention';
COMMENT ON COLUMN system.audit_logs.user_id IS 'NULL for system-initiated actions';
COMMENT ON COLUMN system.audit_logs.old_values IS 'Previous state snapshot (for update/delete actions)';
COMMENT ON COLUMN system.audit_logs.new_values IS 'New state snapshot (for create/update actions)';

-- ── Monthly Partitions (2025–2027) ───────────────────────────
-- Production should auto-create partitions via pg_partman or a cron job.
-- Seed partitions cover an 18-month range from project start.

CREATE TABLE system.audit_logs_y2025m01 PARTITION OF system.audit_logs
    FOR VALUES FROM ('2025-01-01') TO ('2025-02-01');
CREATE TABLE system.audit_logs_y2025m02 PARTITION OF system.audit_logs
    FOR VALUES FROM ('2025-02-01') TO ('2025-03-01');
CREATE TABLE system.audit_logs_y2025m03 PARTITION OF system.audit_logs
    FOR VALUES FROM ('2025-03-01') TO ('2025-04-01');
CREATE TABLE system.audit_logs_y2025m04 PARTITION OF system.audit_logs
    FOR VALUES FROM ('2025-04-01') TO ('2025-05-01');
CREATE TABLE system.audit_logs_y2025m05 PARTITION OF system.audit_logs
    FOR VALUES FROM ('2025-05-01') TO ('2025-06-01');
CREATE TABLE system.audit_logs_y2025m06 PARTITION OF system.audit_logs
    FOR VALUES FROM ('2025-06-01') TO ('2025-07-01');
CREATE TABLE system.audit_logs_y2025m07 PARTITION OF system.audit_logs
    FOR VALUES FROM ('2025-07-01') TO ('2025-08-01');
CREATE TABLE system.audit_logs_y2025m08 PARTITION OF system.audit_logs
    FOR VALUES FROM ('2025-08-01') TO ('2025-09-01');
CREATE TABLE system.audit_logs_y2025m09 PARTITION OF system.audit_logs
    FOR VALUES FROM ('2025-09-01') TO ('2025-10-01');
CREATE TABLE system.audit_logs_y2025m10 PARTITION OF system.audit_logs
    FOR VALUES FROM ('2025-10-01') TO ('2025-11-01');
CREATE TABLE system.audit_logs_y2025m11 PARTITION OF system.audit_logs
    FOR VALUES FROM ('2025-11-01') TO ('2025-12-01');
CREATE TABLE system.audit_logs_y2025m12 PARTITION OF system.audit_logs
    FOR VALUES FROM ('2025-12-01') TO ('2026-01-01');

CREATE TABLE system.audit_logs_y2026m01 PARTITION OF system.audit_logs
    FOR VALUES FROM ('2026-01-01') TO ('2026-02-01');
CREATE TABLE system.audit_logs_y2026m02 PARTITION OF system.audit_logs
    FOR VALUES FROM ('2026-02-01') TO ('2026-03-01');
CREATE TABLE system.audit_logs_y2026m03 PARTITION OF system.audit_logs
    FOR VALUES FROM ('2026-03-01') TO ('2026-04-01');
CREATE TABLE system.audit_logs_y2026m04 PARTITION OF system.audit_logs
    FOR VALUES FROM ('2026-04-01') TO ('2026-05-01');
CREATE TABLE system.audit_logs_y2026m05 PARTITION OF system.audit_logs
    FOR VALUES FROM ('2026-05-01') TO ('2026-06-01');
CREATE TABLE system.audit_logs_y2026m06 PARTITION OF system.audit_logs
    FOR VALUES FROM ('2026-06-01') TO ('2026-07-01');
CREATE TABLE system.audit_logs_y2026m07 PARTITION OF system.audit_logs
    FOR VALUES FROM ('2026-07-01') TO ('2026-08-01');
CREATE TABLE system.audit_logs_y2026m08 PARTITION OF system.audit_logs
    FOR VALUES FROM ('2026-08-01') TO ('2026-09-01');
CREATE TABLE system.audit_logs_y2026m09 PARTITION OF system.audit_logs
    FOR VALUES FROM ('2026-09-01') TO ('2026-10-01');
CREATE TABLE system.audit_logs_y2026m10 PARTITION OF system.audit_logs
    FOR VALUES FROM ('2026-10-01') TO ('2026-11-01');
CREATE TABLE system.audit_logs_y2026m11 PARTITION OF system.audit_logs
    FOR VALUES FROM ('2026-11-01') TO ('2026-12-01');
CREATE TABLE system.audit_logs_y2026m12 PARTITION OF system.audit_logs
    FOR VALUES FROM ('2026-12-01') TO ('2027-01-01');

-- ── User Preferences ─────────────────────────────────────────

CREATE TABLE system.user_preferences (
    id                          UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id                     UUID            NOT NULL,
    theme                       VARCHAR(20)     NOT NULL DEFAULT 'dark',
    language                    VARCHAR(10)     NOT NULL DEFAULT 'en',
    timezone                    VARCHAR(50)     NOT NULL DEFAULT 'UTC',
    date_format                 VARCHAR(20)     NOT NULL DEFAULT 'YYYY-MM-DD',
    dashboard_refresh_seconds   INTEGER         NOT NULL DEFAULT 300,
    default_filters             JSONB           DEFAULT '{}',
    pinned_stores               JSONB           DEFAULT '[]',
    updated_at                  TIMESTAMPTZ     NOT NULL DEFAULT now(),

    -- One preferences row per user
    CONSTRAINT uq_user_prefs_user UNIQUE (user_id),

    -- Theme validation
    CONSTRAINT ck_user_prefs_theme
        CHECK (theme IN ('dark', 'light', 'system')),

    -- Refresh rate minimum 30 seconds
    CONSTRAINT ck_user_prefs_refresh
        CHECK (dashboard_refresh_seconds >= 30),

    -- Foreign keys
    CONSTRAINT fk_user_prefs_user
        FOREIGN KEY (user_id)
        REFERENCES auth.users (id)
        ON DELETE CASCADE
);

COMMENT ON TABLE  system.user_preferences IS 'Per-user UI/UX preferences';
COMMENT ON COLUMN system.user_preferences.timezone IS 'IANA timezone identifier (e.g. Europe/Berlin)';
COMMENT ON COLUMN system.user_preferences.default_filters IS 'Saved dashboard filter state as JSON object';
COMMENT ON COLUMN system.user_preferences.pinned_stores IS 'JSON array of store IDs for quick access';

-- ── System Settings ──────────────────────────────────────────

CREATE TABLE system.settings (
    key                 VARCHAR(100)    PRIMARY KEY,
    value               JSONB           NOT NULL,
    category            VARCHAR(50)     NOT NULL,
    description         VARCHAR(255),
    is_sensitive        BOOLEAN         NOT NULL DEFAULT false,
    updated_by          UUID,
    updated_at          TIMESTAMPTZ     NOT NULL DEFAULT now(),

    -- Category validation
    CONSTRAINT ck_settings_category
        CHECK (category IN ('general', 'forecast', 'notification', 'security', 'integration', 'display')),

    -- Foreign keys
    CONSTRAINT fk_settings_updater
        FOREIGN KEY (updated_by)
        REFERENCES auth.users (id)
        ON DELETE SET NULL
);

COMMENT ON TABLE  system.settings IS 'Global platform configuration key-value store';
COMMENT ON COLUMN system.settings.key IS 'Dot-separated key (e.g. forecast.default_horizon_days)';
COMMENT ON COLUMN system.settings.is_sensitive IS 'If true, value is masked in API responses';

-- ── Data Imports ─────────────────────────────────────────────

CREATE TABLE system.data_imports (
    id                  UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    uploaded_by         UUID            NOT NULL,
    source_type         VARCHAR(50)     NOT NULL,
    file_name           VARCHAR(255)    NOT NULL,
    status              VARCHAR(20)     NOT NULL DEFAULT 'pending',
    total_rows          INTEGER,
    processed_rows      INTEGER         DEFAULT 0,
    error_rows          INTEGER         DEFAULT 0,
    error_details       JSONB,
    started_at          TIMESTAMPTZ,
    completed_at        TIMESTAMPTZ,

    -- Source type validation
    CONSTRAINT ck_data_imports_source
        CHECK (source_type IN ('rossmann_train', 'rossmann_store', 'manual_csv', 'api_sync')),

    -- Status validation
    CONSTRAINT ck_data_imports_status
        CHECK (status IN ('pending', 'processing', 'completed', 'failed')),

    -- Processed rows should not exceed total
    CONSTRAINT ck_data_imports_rows
        CHECK (total_rows IS NULL OR processed_rows <= total_rows),

    -- Foreign keys
    CONSTRAINT fk_data_imports_uploader
        FOREIGN KEY (uploaded_by)
        REFERENCES auth.users (id)
);

COMMENT ON TABLE  system.data_imports IS 'Tracks CSV/API data import jobs and their progress';
COMMENT ON COLUMN system.data_imports.source_type IS 'Identifies the import pipeline to use';
COMMENT ON COLUMN system.data_imports.error_details IS 'Line-level error log as JSON array';
