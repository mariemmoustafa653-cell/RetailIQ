-- ============================================================
-- RetailIQ — 04_sales.sql
-- Historical Sales Data (Partitioned)
-- ============================================================

-- ── Daily Sales (Partitioned by Year) ────────────────────────
-- The core transactional table. Range-partitioned on sale_date
-- by year for efficient date-range scans and partition pruning.
-- ──────────────────────────────────────────────────────────────

CREATE TABLE sales.daily_sales (
    id                  BIGINT          GENERATED ALWAYS AS IDENTITY,
    store_id            INTEGER         NOT NULL,
    sale_date           DATE            NOT NULL,
    sales_amount        INTEGER         NOT NULL,
    customers           INTEGER         NOT NULL,
    is_open             BOOLEAN         NOT NULL,
    is_promo            BOOLEAN         NOT NULL DEFAULT false,
    state_holiday       CHAR(1)         NOT NULL DEFAULT '0',
    is_school_holiday   BOOLEAN         NOT NULL DEFAULT false,
    loaded_at           TIMESTAMPTZ     NOT NULL DEFAULT now(),

    -- Composite PK includes partition key for partition-local uniqueness
    PRIMARY KEY (id, sale_date),

    -- Business uniqueness: one row per store per day
    CONSTRAINT uq_daily_sales_store_date
        UNIQUE (store_id, sale_date),

    -- Check constraints
    CONSTRAINT ck_daily_sales_amount
        CHECK (sales_amount >= 0),

    CONSTRAINT ck_daily_sales_customers
        CHECK (customers >= 0),

    CONSTRAINT ck_daily_sales_state_holiday
        CHECK (state_holiday IN ('0', 'a', 'b', 'c')),

    -- Foreign keys
    CONSTRAINT fk_daily_sales_store
        FOREIGN KEY (store_id)
        REFERENCES store.stores (id)
) PARTITION BY RANGE (sale_date);

COMMENT ON TABLE  sales.daily_sales IS 'Daily per-store sales records — partitioned by year';
COMMENT ON COLUMN sales.daily_sales.sales_amount IS 'Rossmann "Sales" — daily turnover';
COMMENT ON COLUMN sales.daily_sales.customers IS 'Rossmann "Customers" — foot traffic count';
COMMENT ON COLUMN sales.daily_sales.is_promo IS 'Rossmann "Promo" — whether a promo was active';
COMMENT ON COLUMN sales.daily_sales.state_holiday IS 'Rossmann "StateHoliday" — 0=none, a=public, b=Easter, c=Christmas';
COMMENT ON COLUMN sales.daily_sales.is_school_holiday IS 'Rossmann "SchoolHoliday"';
COMMENT ON COLUMN sales.daily_sales.loaded_at IS 'Timestamp when this row was ingested via ETL';

-- ── Year Partitions ──────────────────────────────────────────
-- Rossmann dataset spans 2013-01-01 to 2015-07-31.
-- We create partitions for the dataset range plus future years.

CREATE TABLE sales.daily_sales_y2013
    PARTITION OF sales.daily_sales
    FOR VALUES FROM ('2013-01-01') TO ('2014-01-01');

CREATE TABLE sales.daily_sales_y2014
    PARTITION OF sales.daily_sales
    FOR VALUES FROM ('2014-01-01') TO ('2015-01-01');

CREATE TABLE sales.daily_sales_y2015
    PARTITION OF sales.daily_sales
    FOR VALUES FROM ('2015-01-01') TO ('2016-01-01');

CREATE TABLE sales.daily_sales_y2016
    PARTITION OF sales.daily_sales
    FOR VALUES FROM ('2016-01-01') TO ('2017-01-01');

CREATE TABLE sales.daily_sales_y2017
    PARTITION OF sales.daily_sales
    FOR VALUES FROM ('2017-01-01') TO ('2018-01-01');

CREATE TABLE sales.daily_sales_y2018
    PARTITION OF sales.daily_sales
    FOR VALUES FROM ('2018-01-01') TO ('2019-01-01');

CREATE TABLE sales.daily_sales_y2019
    PARTITION OF sales.daily_sales
    FOR VALUES FROM ('2019-01-01') TO ('2020-01-01');

CREATE TABLE sales.daily_sales_y2020
    PARTITION OF sales.daily_sales
    FOR VALUES FROM ('2020-01-01') TO ('2021-01-01');

CREATE TABLE sales.daily_sales_y2021
    PARTITION OF sales.daily_sales
    FOR VALUES FROM ('2021-01-01') TO ('2022-01-01');

CREATE TABLE sales.daily_sales_y2022
    PARTITION OF sales.daily_sales
    FOR VALUES FROM ('2022-01-01') TO ('2023-01-01');

CREATE TABLE sales.daily_sales_y2023
    PARTITION OF sales.daily_sales
    FOR VALUES FROM ('2023-01-01') TO ('2024-01-01');

CREATE TABLE sales.daily_sales_y2024
    PARTITION OF sales.daily_sales
    FOR VALUES FROM ('2024-01-01') TO ('2025-01-01');

CREATE TABLE sales.daily_sales_y2025
    PARTITION OF sales.daily_sales
    FOR VALUES FROM ('2025-01-01') TO ('2026-01-01');

CREATE TABLE sales.daily_sales_y2026
    PARTITION OF sales.daily_sales
    FOR VALUES FROM ('2026-01-01') TO ('2027-01-01');

-- ── Monthly Aggregates ───────────────────────────────────────
-- Pre-computed rollups for dashboard & reporting performance.
-- Refreshed by a scheduled job or on data import completion.
-- ──────────────────────────────────────────────────────────────

CREATE TABLE sales.monthly_aggregates (
    id                      SERIAL          PRIMARY KEY,
    store_id                INTEGER         NOT NULL,
    year                    SMALLINT        NOT NULL,
    month                   SMALLINT        NOT NULL,
    total_sales             BIGINT          NOT NULL,
    total_customers         BIGINT          NOT NULL,
    open_days               INTEGER         NOT NULL,
    promo_days              INTEGER         NOT NULL,
    avg_daily_sales         NUMERIC(12,2)   NOT NULL,
    avg_daily_customers     NUMERIC(12,2)   NOT NULL,
    computed_at             TIMESTAMPTZ     NOT NULL DEFAULT now(),

    -- Uniqueness: one aggregate per store per month
    CONSTRAINT uq_monthly_agg_store_period
        UNIQUE (store_id, year, month),

    -- Check constraints
    CONSTRAINT ck_monthly_agg_month
        CHECK (month BETWEEN 1 AND 12),

    CONSTRAINT ck_monthly_agg_year
        CHECK (year BETWEEN 1900 AND 2100),

    -- Foreign keys
    CONSTRAINT fk_monthly_agg_store
        FOREIGN KEY (store_id)
        REFERENCES store.stores (id)
);

COMMENT ON TABLE sales.monthly_aggregates IS 'Pre-computed monthly sales rollups per store';

-- ── Yearly Aggregates ────────────────────────────────────────

CREATE TABLE sales.yearly_aggregates (
    id                  SERIAL          PRIMARY KEY,
    store_id            INTEGER         NOT NULL,
    year                SMALLINT        NOT NULL,
    total_sales         BIGINT          NOT NULL,
    total_customers     BIGINT          NOT NULL,
    open_days           INTEGER         NOT NULL,
    avg_daily_sales     NUMERIC(12,2)   NOT NULL,
    computed_at         TIMESTAMPTZ     NOT NULL DEFAULT now(),

    -- Uniqueness: one aggregate per store per year
    CONSTRAINT uq_yearly_agg_store_year
        UNIQUE (store_id, year),

    -- Check constraints
    CONSTRAINT ck_yearly_agg_year
        CHECK (year BETWEEN 1900 AND 2100),

    -- Foreign keys
    CONSTRAINT fk_yearly_agg_store
        FOREIGN KEY (store_id)
        REFERENCES store.stores (id)
);

COMMENT ON TABLE sales.yearly_aggregates IS 'Pre-computed yearly sales rollups per store';
