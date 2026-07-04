-- ============================================================
-- RetailIQ — 10_triggers.sql
-- Trigger Functions & Trigger Bindings
-- ============================================================

-- ================================================================
-- 1. AUTO-UPDATE `updated_at` TIMESTAMP
-- ================================================================
-- Reusable trigger function that sets `updated_at = now()` on
-- every UPDATE. Attached to all tables that have an updated_at column.

CREATE OR REPLACE FUNCTION public.fn_set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$;

COMMENT ON FUNCTION public.fn_set_updated_at()
    IS 'Sets updated_at = now() on every row UPDATE';

-- ── Attach to auth.users ─────────────────────────────────────
CREATE TRIGGER trg_users_updated_at
    BEFORE UPDATE ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.fn_set_updated_at();

-- ── Attach to store.stores ───────────────────────────────────
CREATE TRIGGER trg_stores_updated_at
    BEFORE UPDATE ON store.stores
    FOR EACH ROW
    EXECUTE FUNCTION public.fn_set_updated_at();

-- ── Attach to ai.whatif_scenarios ────────────────────────────
CREATE TRIGGER trg_whatif_scenarios_updated_at
    BEFORE UPDATE ON ai.whatif_scenarios
    FOR EACH ROW
    EXECUTE FUNCTION public.fn_set_updated_at();

-- ── Attach to ops.decisions ──────────────────────────────────
CREATE TRIGGER trg_decisions_updated_at
    BEFORE UPDATE ON ops.decisions
    FOR EACH ROW
    EXECUTE FUNCTION public.fn_set_updated_at();

-- ── Attach to system.user_preferences ────────────────────────
CREATE TRIGGER trg_user_prefs_updated_at
    BEFORE UPDATE ON system.user_preferences
    FOR EACH ROW
    EXECUTE FUNCTION public.fn_set_updated_at();

-- ── Attach to system.settings ────────────────────────────────
CREATE TRIGGER trg_settings_updated_at
    BEFORE UPDATE ON system.settings
    FOR EACH ROW
    EXECUTE FUNCTION public.fn_set_updated_at();

-- ── Attach to ops.notification_preferences ───────────────────
CREATE TRIGGER trg_notification_prefs_updated_at
    BEFORE UPDATE ON ops.notification_preferences
    FOR EACH ROW
    EXECUTE FUNCTION public.fn_set_updated_at();


-- ================================================================
-- 2. AUDIT LOG TRIGGER
-- ================================================================
-- Generic trigger function that writes INSERT, UPDATE, DELETE
-- events to system.audit_logs. Captures old/new row values as JSONB.
--
-- Usage: Attach to security-critical or change-tracked tables.
-- The trigger must be created as an AFTER trigger.
--
-- Configuration via trigger arguments:
--   arg[0] = resource_type (e.g. 'store', 'decision')

CREATE OR REPLACE FUNCTION public.fn_audit_log_changes()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_resource_type VARCHAR(100);
    v_resource_id   VARCHAR(255);
    v_action        VARCHAR(50);
    v_old           JSONB := NULL;
    v_new           JSONB := NULL;
    v_user_id       UUID  := NULL;
BEGIN
    -- Resource type from trigger argument
    v_resource_type := TG_ARGV[0];

    -- Determine action
    v_action := LOWER(TG_OP);

    -- Capture old/new values
    IF TG_OP = 'DELETE' THEN
        v_old := to_jsonb(OLD);
        -- Extract resource ID from OLD row
        v_resource_id := COALESCE(
            OLD.id::TEXT,
            (to_jsonb(OLD) ->> 'id')
        );
    ELSIF TG_OP = 'UPDATE' THEN
        v_old := to_jsonb(OLD);
        v_new := to_jsonb(NEW);
        v_resource_id := COALESCE(
            NEW.id::TEXT,
            (to_jsonb(NEW) ->> 'id')
        );
    ELSIF TG_OP = 'INSERT' THEN
        v_new := to_jsonb(NEW);
        v_resource_id := COALESCE(
            NEW.id::TEXT,
            (to_jsonb(NEW) ->> 'id')
        );
        v_action := 'create';
    END IF;

    -- Try to extract user context from session variables
    -- (set by the application layer via SET LOCAL)
    BEGIN
        v_user_id := current_setting('app.current_user_id', true)::UUID;
    EXCEPTION WHEN OTHERS THEN
        v_user_id := NULL;
    END;

    -- Insert audit record
    INSERT INTO system.audit_logs (
        user_id,
        action,
        resource_type,
        resource_id,
        old_values,
        new_values,
        ip_address,
        user_agent,
        created_at
    ) VALUES (
        v_user_id,
        v_action,
        v_resource_type,
        v_resource_id,
        v_old,
        v_new,
        NULLIF(current_setting('app.client_ip', true), '')::INET,
        NULLIF(current_setting('app.user_agent', true), ''),
        now()
    );

    -- Return appropriate value
    IF TG_OP = 'DELETE' THEN
        RETURN OLD;
    ELSE
        RETURN NEW;
    END IF;
END;
$$;

COMMENT ON FUNCTION public.fn_audit_log_changes()
    IS 'Generic audit logger — captures row changes to system.audit_logs';

-- ── Attach to store.stores ───────────────────────────────────
CREATE TRIGGER trg_stores_audit
    AFTER INSERT OR UPDATE OR DELETE ON store.stores
    FOR EACH ROW
    EXECUTE FUNCTION public.fn_audit_log_changes('store');

-- ── Attach to ops.decisions ──────────────────────────────────
CREATE TRIGGER trg_decisions_audit
    AFTER INSERT OR UPDATE OR DELETE ON ops.decisions
    FOR EACH ROW
    EXECUTE FUNCTION public.fn_audit_log_changes('decision');

-- ── Attach to ai.recommendations ─────────────────────────────
CREATE TRIGGER trg_recommendations_audit
    AFTER INSERT OR UPDATE OR DELETE ON ai.recommendations
    FOR EACH ROW
    EXECUTE FUNCTION public.fn_audit_log_changes('recommendation');

-- ── Attach to ai.forecast_models ─────────────────────────────
CREATE TRIGGER trg_forecast_models_audit
    AFTER INSERT OR UPDATE OR DELETE ON ai.forecast_models
    FOR EACH ROW
    EXECUTE FUNCTION public.fn_audit_log_changes('forecast_model');

-- ── Attach to auth.user_roles ────────────────────────────────
CREATE TRIGGER trg_user_roles_audit
    AFTER INSERT OR DELETE ON auth.user_roles
    FOR EACH ROW
    EXECUTE FUNCTION public.fn_audit_log_changes('user_role');


-- ================================================================
-- 3. NORMALIZE EMAIL ON INSERT/UPDATE
-- ================================================================
-- Ensures emails are always stored in lowercase to prevent
-- duplicate accounts with different casing.

CREATE OR REPLACE FUNCTION auth.fn_normalize_email()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.email = LOWER(TRIM(NEW.email));
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_users_normalize_email
    BEFORE INSERT OR UPDATE OF email ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION auth.fn_normalize_email();

COMMENT ON FUNCTION auth.fn_normalize_email()
    IS 'Normalizes user email to lowercase and trims whitespace';
