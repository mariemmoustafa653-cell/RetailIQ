-- ============================================================
-- RetailIQ — 06_ops.sql
-- Decision Center, Reports & Notifications
-- ============================================================

-- ── Decisions ────────────────────────────────────────────────

CREATE TABLE ops.decisions (
    id                  UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    created_by          UUID            NOT NULL,
    store_id            INTEGER,
    recommendation_id   UUID,
    category            VARCHAR(50)     NOT NULL,
    title               VARCHAR(255)    NOT NULL,
    description         TEXT,
    priority            VARCHAR(20)     NOT NULL DEFAULT 'medium',
    status              VARCHAR(20)     NOT NULL DEFAULT 'open',
    impact_assessment   JSONB,
    due_date            DATE,
    assigned_to         UUID,
    resolved_at         TIMESTAMPTZ,
    resolution_notes    TEXT,
    created_at          TIMESTAMPTZ     NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ     NOT NULL DEFAULT now(),

    -- Status validation
    CONSTRAINT ck_decisions_status
        CHECK (status IN ('open', 'in_progress', 'resolved', 'deferred', 'cancelled')),

    -- Priority validation
    CONSTRAINT ck_decisions_priority
        CHECK (priority IN ('critical', 'high', 'medium', 'low')),

    -- Foreign keys
    CONSTRAINT fk_decisions_creator
        FOREIGN KEY (created_by)
        REFERENCES auth.users (id),

    CONSTRAINT fk_decisions_store
        FOREIGN KEY (store_id)
        REFERENCES store.stores (id),

    CONSTRAINT fk_decisions_recommendation
        FOREIGN KEY (recommendation_id)
        REFERENCES ai.recommendations (id)
        ON DELETE SET NULL,

    CONSTRAINT fk_decisions_assignee
        FOREIGN KEY (assigned_to)
        REFERENCES auth.users (id)
        ON DELETE SET NULL
);

COMMENT ON TABLE  ops.decisions IS 'Decision center items — actions taken on AI recommendations or manually created';
COMMENT ON COLUMN ops.decisions.store_id IS 'NULL means platform-level decision';
COMMENT ON COLUMN ops.decisions.recommendation_id IS 'Links back to the AI recommendation that triggered this decision';
COMMENT ON COLUMN ops.decisions.impact_assessment IS 'Estimated revenue impact, risk level, scope as JSON';

-- ── Reports ──────────────────────────────────────────────────

CREATE TABLE ops.reports (
    id                  UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    created_by          UUID            NOT NULL,
    report_type         VARCHAR(50)     NOT NULL,
    title               VARCHAR(255)    NOT NULL,
    description         TEXT,
    parameters          JSONB,
    filters             JSONB,
    format              VARCHAR(10)     NOT NULL DEFAULT 'pdf',
    storage_path        VARCHAR(512),
    status              VARCHAR(20)     NOT NULL DEFAULT 'pending',
    file_size_bytes     BIGINT,
    generated_at        TIMESTAMPTZ,
    expires_at          TIMESTAMPTZ,
    created_at          TIMESTAMPTZ     NOT NULL DEFAULT now(),

    -- Report type validation
    CONSTRAINT ck_reports_type
        CHECK (report_type IN (
            'sales_summary', 'forecast_accuracy', 'store_performance',
            'promo_analysis', 'decision_summary', 'custom'
        )),

    -- Format validation
    CONSTRAINT ck_reports_format
        CHECK (format IN ('pdf', 'csv', 'xlsx', 'json')),

    -- Status validation
    CONSTRAINT ck_reports_status
        CHECK (status IN ('pending', 'generating', 'completed', 'failed')),

    -- Foreign keys
    CONSTRAINT fk_reports_creator
        FOREIGN KEY (created_by)
        REFERENCES auth.users (id)
);

COMMENT ON TABLE  ops.reports IS 'Generated report metadata and file references';
COMMENT ON COLUMN ops.reports.parameters IS 'Report configuration: date ranges, store selections, etc.';
COMMENT ON COLUMN ops.reports.filters IS 'Snapshot of applied filters at generation time';
COMMENT ON COLUMN ops.reports.storage_path IS 'Path to the generated file (S3 key or local path)';
COMMENT ON COLUMN ops.reports.expires_at IS 'Auto-cleanup: delete generated file after this timestamp';

-- ── Report Schedules ─────────────────────────────────────────

CREATE TABLE ops.report_schedules (
    id                  UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    report_id           UUID            NOT NULL,
    created_by          UUID            NOT NULL,
    cron_expression     VARCHAR(50)     NOT NULL,
    is_active           BOOLEAN         NOT NULL DEFAULT true,
    recipient_emails    JSONB,
    last_run_at         TIMESTAMPTZ,
    next_run_at         TIMESTAMPTZ,
    created_at          TIMESTAMPTZ     NOT NULL DEFAULT now(),

    -- Foreign keys
    CONSTRAINT fk_report_schedules_report
        FOREIGN KEY (report_id)
        REFERENCES ops.reports (id)
        ON DELETE CASCADE,

    CONSTRAINT fk_report_schedules_creator
        FOREIGN KEY (created_by)
        REFERENCES auth.users (id)
);

COMMENT ON TABLE  ops.report_schedules IS 'Recurring report generation schedules';
COMMENT ON COLUMN ops.report_schedules.cron_expression IS 'Standard 5-field cron (minute hour day-of-month month day-of-week)';
COMMENT ON COLUMN ops.report_schedules.recipient_emails IS 'JSON array of email addresses to receive the report';

-- ── Notifications ────────────────────────────────────────────

CREATE TABLE ops.notifications (
    id              UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID            NOT NULL,
    channel         VARCHAR(20)     NOT NULL DEFAULT 'in_app',
    category        VARCHAR(50)     NOT NULL,
    priority        VARCHAR(20)     NOT NULL DEFAULT 'normal',
    title           VARCHAR(255)    NOT NULL,
    message         TEXT            NOT NULL,
    metadata        JSONB,
    is_read         BOOLEAN         NOT NULL DEFAULT false,
    read_at         TIMESTAMPTZ,
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT now(),

    -- Channel validation
    CONSTRAINT ck_notifications_channel
        CHECK (channel IN ('in_app', 'email', 'push')),

    -- Category validation
    CONSTRAINT ck_notifications_category
        CHECK (category IN ('forecast', 'recommendation', 'decision', 'system', 'report', 'alert')),

    -- Priority validation
    CONSTRAINT ck_notifications_priority
        CHECK (priority IN ('urgent', 'high', 'normal', 'low')),

    -- Foreign keys
    CONSTRAINT fk_notifications_user
        FOREIGN KEY (user_id)
        REFERENCES auth.users (id)
        ON DELETE CASCADE
);

COMMENT ON TABLE  ops.notifications IS 'User notification inbox (in-app, email, push)';
COMMENT ON COLUMN ops.notifications.metadata IS 'Deep-link target, related entity IDs, action buttons';
COMMENT ON COLUMN ops.notifications.is_read IS 'Toggled when user views the notification';

-- ── Notification Preferences ─────────────────────────────────

CREATE TABLE ops.notification_preferences (
    id                  UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             UUID            NOT NULL,
    email_settings      JSONB           NOT NULL DEFAULT '{}',
    in_app_settings     JSONB           NOT NULL DEFAULT '{}',
    digest_enabled      BOOLEAN         NOT NULL DEFAULT false,
    digest_frequency    VARCHAR(20)     DEFAULT 'daily',
    updated_at          TIMESTAMPTZ     NOT NULL DEFAULT now(),

    -- One preferences row per user
    CONSTRAINT uq_notification_prefs_user UNIQUE (user_id),

    -- Digest frequency validation
    CONSTRAINT ck_notification_prefs_digest_freq
        CHECK (digest_frequency IS NULL OR digest_frequency IN ('daily', 'weekly')),

    -- Foreign keys
    CONSTRAINT fk_notification_prefs_user
        FOREIGN KEY (user_id)
        REFERENCES auth.users (id)
        ON DELETE CASCADE
);

COMMENT ON TABLE  ops.notification_preferences IS 'Per-user notification delivery preferences';
COMMENT ON COLUMN ops.notification_preferences.email_settings IS 'Per-category email toggle map, e.g. {"forecast": true, "system": false}';
COMMENT ON COLUMN ops.notification_preferences.in_app_settings IS 'Per-category in-app toggle map';
