-- ============================================================
-- RetailIQ — 03_store.sql
-- Store Master Data & Rossmann Metadata
-- ============================================================

-- ── Lookup: Store Types ──────────────────────────────────────

CREATE TABLE store.store_types (
    code            CHAR(1)         PRIMARY KEY,
    label           VARCHAR(50)     NOT NULL,
    description     TEXT
);

COMMENT ON TABLE  store.store_types IS 'Rossmann store type classification (a, b, c, d)';

-- ── Lookup: Assortment Levels ────────────────────────────────

CREATE TABLE store.assortments (
    code            CHAR(1)         PRIMARY KEY,
    label           VARCHAR(50)     NOT NULL,
    description     TEXT
);

COMMENT ON TABLE  store.assortments IS 'Rossmann assortment levels (a = basic, b = extra, c = extended)';

-- ── Lookup: German States ────────────────────────────────────

CREATE TABLE store.states (
    code            VARCHAR(10)     PRIMARY KEY,
    name            VARCHAR(100)    NOT NULL
);

COMMENT ON TABLE  store.states IS 'German federal states for regional holiday & geographic mapping';

-- ── Stores ───────────────────────────────────────────────────

CREATE TABLE store.stores (
    id                          INTEGER         PRIMARY KEY,
    store_code                  VARCHAR(20)     NOT NULL,
    store_type                  CHAR(1)         NOT NULL,
    assortment                  CHAR(1)         NOT NULL,
    competition_distance        INTEGER,
    competition_open_since_month SMALLINT,
    competition_open_since_year  SMALLINT,
    promo2_participating        BOOLEAN         NOT NULL DEFAULT false,
    promo2_since_week           SMALLINT,
    promo2_since_year           SMALLINT,
    promo2_interval             VARCHAR(40),
    state_code                  VARCHAR(10),
    city                        VARCHAR(100),
    latitude                    NUMERIC(10,7),
    longitude                   NUMERIC(10,7),
    is_active                   BOOLEAN         NOT NULL DEFAULT true,
    created_at                  TIMESTAMPTZ     NOT NULL DEFAULT now(),
    updated_at                  TIMESTAMPTZ     NOT NULL DEFAULT now(),

    -- Unique constraints
    CONSTRAINT uq_stores_store_code UNIQUE (store_code),

    -- Check constraints
    CONSTRAINT ck_stores_comp_month
        CHECK (competition_open_since_month IS NULL OR
               competition_open_since_month BETWEEN 1 AND 12),

    CONSTRAINT ck_stores_comp_year
        CHECK (competition_open_since_year IS NULL OR
               competition_open_since_year BETWEEN 1900 AND 2100),

    CONSTRAINT ck_stores_promo2_week
        CHECK (promo2_since_week IS NULL OR
               promo2_since_week BETWEEN 1 AND 53),

    CONSTRAINT ck_stores_competition_distance
        CHECK (competition_distance IS NULL OR competition_distance >= 0),

    -- Foreign keys
    CONSTRAINT fk_stores_store_type
        FOREIGN KEY (store_type)
        REFERENCES store.store_types (code),

    CONSTRAINT fk_stores_assortment
        FOREIGN KEY (assortment)
        REFERENCES store.assortments (code),

    CONSTRAINT fk_stores_state
        FOREIGN KEY (state_code)
        REFERENCES store.states (code)
);

COMMENT ON TABLE  store.stores IS 'Retail store master data — maps 1:1 with Rossmann Store IDs';
COMMENT ON COLUMN store.stores.id IS 'Matches the Rossmann dataset "Store" column directly';
COMMENT ON COLUMN store.stores.store_code IS 'Business-facing code (e.g. STORE-0001)';
COMMENT ON COLUMN store.stores.competition_distance IS 'Distance in meters to the nearest competitor';
COMMENT ON COLUMN store.stores.promo2_participating IS 'Whether the store participates in ongoing Promo2';
COMMENT ON COLUMN store.stores.promo2_interval IS 'Comma-separated months (e.g. Jan,Apr,Jul,Oct)';

-- ── Holidays ─────────────────────────────────────────────────

CREATE TABLE store.holidays (
    id                  SERIAL          PRIMARY KEY,
    holiday_date        DATE            NOT NULL,
    holiday_type        CHAR(1)         NOT NULL,
    state_code          VARCHAR(10),
    name                VARCHAR(100),
    is_school_holiday   BOOLEAN         NOT NULL DEFAULT false,

    -- Check constraints
    CONSTRAINT ck_holidays_type
        CHECK (holiday_type IN ('a', 'b', 'c')),

    -- Unique constraint: one holiday type per date per state
    CONSTRAINT uq_holidays_date_type_state
        UNIQUE (holiday_date, holiday_type, state_code),

    -- Foreign keys
    CONSTRAINT fk_holidays_state
        FOREIGN KEY (state_code)
        REFERENCES store.states (code)
);

COMMENT ON TABLE  store.holidays IS 'Public and school holidays by date and state';
COMMENT ON COLUMN store.holidays.holiday_type IS 'Rossmann encoding: a = public, b = Easter, c = Christmas';
COMMENT ON COLUMN store.holidays.state_code IS 'NULL means nationwide holiday';
COMMENT ON COLUMN store.holidays.is_school_holiday IS 'Whether schools are closed on this date in this state';
