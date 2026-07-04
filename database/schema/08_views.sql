-- ============================================================
-- RetailIQ — 08_views.sql
-- Standard Views & Materialized Views
-- ============================================================

-- ================================================================
-- STANDARD VIEWS
-- ================================================================

-- ── Store Details (denormalized) ─────────────────────────────
-- Single-query access to full store profile with human-readable
-- labels for store type, assortment, and state.

CREATE OR REPLACE VIEW store.v_store_details AS
SELECT
    s.id,
    s.store_code,
    s.store_type,
    st.label          AS store_type_label,
    s.assortment,
    a.label           AS assortment_label,
    s.competition_distance,
    s.competition_open_since_month,
    s.competition_open_since_year,
    s.promo2_participating,
    s.promo2_since_week,
    s.promo2_since_year,
    s.promo2_interval,
    s.state_code,
    ss.name           AS state_name,
    s.city,
    s.latitude,
    s.longitude,
    s.is_active,
    s.created_at,
    s.updated_at
FROM store.stores s
LEFT JOIN store.store_types st ON s.store_type = st.code
LEFT JOIN store.assortments a  ON s.assortment = a.code
LEFT JOIN store.states ss      ON s.state_code = ss.code;

COMMENT ON VIEW store.v_store_details IS 'Denormalized store view with human-readable lookup labels';

-- ── Active Forecasts ─────────────────────────────────────────
-- Only forecasts from the currently deployed (active) model,
-- joined with store details for dashboard consumption.

CREATE OR REPLACE VIEW ai.v_active_forecasts AS
SELECT
    f.id,
    f.model_id,
    fm.name           AS model_name,
    fm.model_type,
    f.store_id,
    s.store_code,
    f.forecast_date,
    f.predicted_sales,
    f.lower_bound,
    f.upper_bound,
    f.confidence,
    f.generated_at
FROM ai.forecasts f
JOIN ai.forecast_models fm ON f.model_id = fm.id
JOIN store.stores s        ON f.store_id = s.id
WHERE fm.status = 'active';

COMMENT ON VIEW ai.v_active_forecasts IS 'Forecasts from the currently active model only';

-- ── Pending Decisions ────────────────────────────────────────
-- Open or in-progress decisions with assignee and store info
-- for the Decision Center dashboard.

CREATE OR REPLACE VIEW ops.v_pending_decisions AS
SELECT
    d.id,
    d.title,
    d.category,
    d.priority,
    d.status,
    d.due_date,
    d.created_at,
    d.updated_at,
    -- Creator
    d.created_by,
    uc.first_name || ' ' || uc.last_name AS created_by_name,
    -- Assignee
    d.assigned_to,
    ua.first_name || ' ' || ua.last_name AS assigned_to_name,
    -- Store
    d.store_id,
    s.store_code,
    -- Originating recommendation
    d.recommendation_id,
    d.impact_assessment
FROM ops.decisions d
LEFT JOIN auth.users uc    ON d.created_by = uc.id
LEFT JOIN auth.users ua    ON d.assigned_to = ua.id
LEFT JOIN store.stores s   ON d.store_id = s.id
WHERE d.status IN ('open', 'in_progress');

COMMENT ON VIEW ops.v_pending_decisions IS 'Active decisions requiring attention in the Decision Center';

-- ── Unread Notifications ─────────────────────────────────────
-- Prioritized feed of unread notifications per user.

CREATE OR REPLACE VIEW ops.v_unread_notifications AS
SELECT
    n.id,
    n.user_id,
    n.channel,
    n.category,
    n.priority,
    n.title,
    n.message,
    n.metadata,
    n.created_at,
    -- Priority sort order for application layer
    CASE n.priority
        WHEN 'urgent' THEN 1
        WHEN 'high'   THEN 2
        WHEN 'normal' THEN 3
        WHEN 'low'    THEN 4
    END AS priority_order
FROM ops.notifications n
WHERE n.is_read = false
ORDER BY priority_order ASC, n.created_at DESC;

COMMENT ON VIEW ops.v_unread_notifications IS 'Unread notifications sorted by priority then recency';


-- ================================================================
-- MATERIALIZED VIEWS
-- ================================================================

-- ── Daily Sales with Features (ML Feature Store) ─────────────
-- Pre-joins daily sales with store metadata and calendar features.
-- This is the primary feature table consumed by ML training and
-- inference pipelines.
--
-- REFRESH: After each data import or on a nightly schedule.

CREATE MATERIALIZED VIEW sales.mv_daily_sales_with_features AS
SELECT
    ds.id               AS sale_id,
    ds.store_id,
    s.store_code,
    s.store_type,
    s.assortment,
    s.competition_distance,
    s.promo2_participating,
    ds.sale_date,
    EXTRACT(YEAR FROM ds.sale_date)::SMALLINT    AS sale_year,
    EXTRACT(MONTH FROM ds.sale_date)::SMALLINT   AS sale_month,
    EXTRACT(DAY FROM ds.sale_date)::SMALLINT     AS sale_day,
    EXTRACT(DOW FROM ds.sale_date)::SMALLINT     AS day_of_week,    -- 0=Sun..6=Sat
    EXTRACT(WEEK FROM ds.sale_date)::SMALLINT    AS week_of_year,
    ds.sales_amount,
    ds.customers,
    ds.is_open,
    ds.is_promo,
    ds.state_holiday,
    ds.is_school_holiday,
    -- Derived boolean flags
    (ds.state_holiday != '0')                    AS is_state_holiday,
    (EXTRACT(DOW FROM ds.sale_date) IN (0, 6))   AS is_weekend
FROM sales.daily_sales ds
JOIN store.stores s ON ds.store_id = s.id
WITH NO DATA;   -- Populate with REFRESH MATERIALIZED VIEW

COMMENT ON MATERIALIZED VIEW sales.mv_daily_sales_with_features
    IS 'ML feature store: daily sales joined with store metadata and calendar features';

-- ── Store Performance Summary ────────────────────────────────
-- Per-store KPI summary for the analytics dashboard.
-- Includes total sales, customer counts, promo effectiveness.
--
-- REFRESH: Daily or on-demand after data loads.

CREATE MATERIALIZED VIEW sales.mv_store_performance_summary AS
SELECT
    s.id                AS store_id,
    s.store_code,
    s.store_type,
    s.assortment,
    s.state_code,
    COUNT(*)                                                    AS total_records,
    SUM(ds.sales_amount)                                        AS total_sales,
    SUM(ds.customers)                                           AS total_customers,
    COUNT(*) FILTER (WHERE ds.is_open = true)                   AS open_days,
    COUNT(*) FILTER (WHERE ds.is_promo = true AND ds.is_open = true) AS promo_days,
    -- Averages (open days only)
    ROUND(AVG(ds.sales_amount) FILTER (WHERE ds.is_open = true), 2)     AS avg_daily_sales,
    ROUND(AVG(ds.customers)    FILTER (WHERE ds.is_open = true), 2)     AS avg_daily_customers,
    -- Promo vs non-promo comparison
    ROUND(AVG(ds.sales_amount) FILTER (WHERE ds.is_promo = true  AND ds.is_open = true), 2) AS avg_promo_sales,
    ROUND(AVG(ds.sales_amount) FILTER (WHERE ds.is_promo = false AND ds.is_open = true), 2) AS avg_non_promo_sales,
    -- Date range
    MIN(ds.sale_date)           AS first_sale_date,
    MAX(ds.sale_date)           AS last_sale_date,
    now()                       AS computed_at
FROM store.stores s
LEFT JOIN sales.daily_sales ds ON s.id = ds.store_id
GROUP BY s.id, s.store_code, s.store_type, s.assortment, s.state_code
WITH NO DATA;

COMMENT ON MATERIALIZED VIEW sales.mv_store_performance_summary
    IS 'Per-store KPI rollup: sales, customers, promo effectiveness';

-- ── Forecast Accuracy ────────────────────────────────────────
-- Compares actual sales against predictions for each model.
-- Used by the forecast accuracy report and model monitoring.
--
-- REFRESH: After each model evaluation run.

CREATE MATERIALIZED VIEW ai.mv_forecast_accuracy AS
SELECT
    fm.id               AS model_id,
    fm.name             AS model_name,
    fm.model_type,
    f.store_id,
    s.store_code,
    COUNT(*)            AS comparison_count,
    -- Mean Absolute Error
    ROUND(AVG(ABS(f.predicted_sales - ds.sales_amount)), 2)                  AS mae,
    -- Root Mean Squared Error
    ROUND(SQRT(AVG(POWER(f.predicted_sales - ds.sales_amount, 2))), 2)       AS rmse,
    -- Mean Absolute Percentage Error (exclude zero-sale days)
    ROUND(
        AVG(
            CASE WHEN ds.sales_amount > 0
                 THEN ABS(f.predicted_sales - ds.sales_amount) / ds.sales_amount
                 ELSE NULL
            END
        ) * 100, 2
    )                                                                         AS mape_pct,
    now()               AS computed_at
FROM ai.forecasts f
JOIN ai.forecast_models fm  ON f.model_id = fm.id
JOIN sales.daily_sales ds   ON f.store_id = ds.store_id AND f.forecast_date = ds.sale_date
JOIN store.stores s         ON f.store_id = s.id
WHERE ds.is_open = true  -- Only compare on days the store was open
GROUP BY fm.id, fm.name, fm.model_type, f.store_id, s.store_code
WITH NO DATA;

COMMENT ON MATERIALIZED VIEW ai.mv_forecast_accuracy
    IS 'Model accuracy metrics (MAE, RMSE, MAPE) per model per store';
