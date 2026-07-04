-- ============================================================
-- RetailIQ — 09_indexes.sql
-- Secondary Indexes, Partial Indexes & GIN Indexes
-- ============================================================
-- Primary key and UNIQUE constraint indexes are auto-created
-- and NOT listed here. This file contains only manually-defined
-- performance indexes.
-- ============================================================

-- ================================================================
-- AUTH SCHEMA
-- ================================================================

-- Users: filter by account status
CREATE INDEX idx_users_active_verified
    ON auth.users (is_active, is_verified);

-- Refresh tokens: validate non-revoked tokens for a user
CREATE INDEX idx_refresh_tokens_user_revoked
    ON auth.refresh_tokens (user_id, is_revoked);

-- Refresh tokens: cleanup expired, non-revoked tokens
CREATE INDEX idx_refresh_tokens_expires
    ON auth.refresh_tokens (expires_at)
    WHERE is_revoked = false;

-- ================================================================
-- STORE SCHEMA
-- ================================================================

-- Stores: filter by type
CREATE INDEX idx_stores_type
    ON store.stores (store_type);

-- Stores: regional queries
CREATE INDEX idx_stores_state
    ON store.stores (state_code);

-- Stores: active stores only
CREATE INDEX idx_stores_active
    ON store.stores (id)
    WHERE is_active = true;

-- Holidays: date + state lookups
CREATE INDEX idx_holidays_date_state
    ON store.holidays (holiday_date, state_code);

-- ================================================================
-- SALES SCHEMA
-- ================================================================

-- Daily sales: cross-store date queries (partition-local)
CREATE INDEX idx_daily_sales_date
    ON sales.daily_sales (sale_date);

-- Daily sales: analytics on open days only
CREATE INDEX idx_daily_sales_store_date_open
    ON sales.daily_sales (store_id, sale_date)
    WHERE is_open = true;

-- Monthly aggregates: cross-store monthly rollups
CREATE INDEX idx_monthly_agg_period
    ON sales.monthly_aggregates (year, month);

-- Yearly aggregates: cross-store yearly rollups
CREATE INDEX idx_yearly_agg_year
    ON sales.yearly_aggregates (year);

-- ================================================================
-- AI SCHEMA
-- ================================================================

-- Forecast models: enforce single active model per type
CREATE UNIQUE INDEX uq_forecast_models_active_type
    ON ai.forecast_models (model_type)
    WHERE status = 'active';

-- Forecasts: store forecast lookups
CREATE INDEX idx_forecasts_store_date
    ON ai.forecasts (store_id, forecast_date);

-- Forecasts: model evaluation queries
CREATE INDEX idx_forecasts_model_generated
    ON ai.forecasts (model_id, generated_at);

-- Forecasts: date-range scans
CREATE INDEX idx_forecasts_date
    ON ai.forecasts (forecast_date);

-- Recommendations: active recommendations per store
CREATE INDEX idx_recommendations_store_status
    ON ai.recommendations (store_id, status);

-- Recommendations: priority-based filtering
CREATE INDEX idx_recommendations_category_priority
    ON ai.recommendations (category, priority);

-- Recommendations: recent-first listing
CREATE INDEX idx_recommendations_created
    ON ai.recommendations (created_at DESC);

-- What-if results: scenario result lookups
CREATE INDEX idx_whatif_results_scenario_store
    ON ai.whatif_results (scenario_id, store_id);

-- Model runs: run monitoring by model
CREATE INDEX idx_model_runs_model_status
    ON ai.model_runs (model_id, status);

-- Model runs: chronological listing
CREATE INDEX idx_model_runs_started
    ON ai.model_runs (started_at DESC);

-- ================================================================
-- OPS SCHEMA
-- ================================================================

-- Decisions: store-level filtering
CREATE INDEX idx_decisions_store_status
    ON ops.decisions (store_id, status);

-- Decisions: user's assigned task list
CREATE INDEX idx_decisions_assignee_status
    ON ops.decisions (assigned_to, status);

-- Decisions: timeline view
CREATE INDEX idx_decisions_created
    ON ops.decisions (created_at DESC);

-- Decisions: due date tracking
CREATE INDEX idx_decisions_due_date
    ON ops.decisions (due_date)
    WHERE status IN ('open', 'in_progress');

-- Notifications: unread notification feed
CREATE INDEX idx_notifications_user_unread
    ON ops.notifications (user_id, created_at DESC)
    WHERE is_read = false;

-- Notifications: chronological full listing
CREATE INDEX idx_notifications_user_created
    ON ops.notifications (user_id, created_at DESC);

-- Reports: user's report history
CREATE INDEX idx_reports_creator_created
    ON ops.reports (created_by, created_at DESC);

-- Reports: status-based processing queue
CREATE INDEX idx_reports_status
    ON ops.reports (status)
    WHERE status IN ('pending', 'generating');

-- Report schedules: active schedule runner
CREATE INDEX idx_report_schedules_next_run
    ON ops.report_schedules (next_run_at)
    WHERE is_active = true;

-- ================================================================
-- SYSTEM SCHEMA
-- ================================================================

-- Audit logs: user activity timeline
CREATE INDEX idx_audit_logs_user_created
    ON system.audit_logs (user_id, created_at DESC);

-- Audit logs: entity history lookup
CREATE INDEX idx_audit_logs_resource
    ON system.audit_logs (resource_type, resource_id);

-- Audit logs: action-type analysis
CREATE INDEX idx_audit_logs_action_created
    ON system.audit_logs (action, created_at DESC);

-- Settings: grouped retrieval by category
CREATE INDEX idx_settings_category
    ON system.settings (category);

-- Data imports: status-based processing queue
CREATE INDEX idx_data_imports_status
    ON system.data_imports (status)
    WHERE status IN ('pending', 'processing');

-- Data imports: user's import history
CREATE INDEX idx_data_imports_uploader
    ON system.data_imports (uploaded_by, started_at DESC);

-- ================================================================
-- GIN INDEXES (JSONB)
-- ================================================================

-- Forecast models: query by metric thresholds
CREATE INDEX gin_forecast_models_metrics
    ON ai.forecast_models USING GIN (performance_metrics);

-- Recommendations: search within action items
CREATE INDEX gin_recommendations_actions
    ON ai.recommendations USING GIN (action_items);

-- What-if scenarios: parameter-based filtering
CREATE INDEX gin_whatif_scenarios_modified
    ON ai.whatif_scenarios USING GIN (modified_parameters);

-- Decisions: impact-based queries
CREATE INDEX gin_decisions_impact
    ON ops.decisions USING GIN (impact_assessment);

-- Notifications: metadata deep-link resolution
CREATE INDEX gin_notifications_metadata
    ON ops.notifications USING GIN (metadata);

-- Audit logs: search within changed values
CREATE INDEX gin_audit_logs_new_values
    ON system.audit_logs USING GIN (new_values);

-- ================================================================
-- MATERIALIZED VIEW INDEXES
-- ================================================================

-- ML Feature Store: primary lookup pattern
CREATE UNIQUE INDEX idx_mv_daily_features_store_date
    ON sales.mv_daily_sales_with_features (store_id, sale_date);

CREATE INDEX idx_mv_daily_features_date
    ON sales.mv_daily_sales_with_features (sale_date);

CREATE INDEX idx_mv_daily_features_type
    ON sales.mv_daily_sales_with_features (store_type);

-- Store Performance Summary: primary lookup
CREATE UNIQUE INDEX idx_mv_store_perf_store
    ON sales.mv_store_performance_summary (store_id);

CREATE INDEX idx_mv_store_perf_type
    ON sales.mv_store_performance_summary (store_type);

-- Forecast Accuracy: model-level lookup
CREATE UNIQUE INDEX idx_mv_forecast_acc_model_store
    ON ai.mv_forecast_accuracy (model_id, store_id);

CREATE INDEX idx_mv_forecast_acc_model
    ON ai.mv_forecast_accuracy (model_id);
