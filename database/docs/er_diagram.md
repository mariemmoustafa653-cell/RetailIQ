# RetailIQ — Entity Relationship Diagram

> Complete ER diagram for the RetailIQ PostgreSQL database.  
> **28 tables** across **6 schemas** supporting the full AI-powered retail decision platform.

---

## Schema Color Legend

| Schema | Purpose | Tables |
|--------|---------|--------|
| 🔐 `auth` | Authentication & RBAC | 6 |
| 🏪 `store` | Store master data & lookups | 5 |
| 📊 `sales` | Historical sales & aggregates | 3 |
| 🤖 `ai` | Forecasts, recommendations, what-if | 6 |
| ⚙️ `ops` | Decisions, reports, notifications | 5 |
| 🛡️ `system` | Audit, preferences, settings | 4 |

---

## Full ER Diagram

```mermaid
erDiagram
    %% ━━ AUTH SCHEMA ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    auth_users {
        uuid id PK
        varchar email UK
        varchar password_hash
        varchar first_name
        varchar last_name
        varchar avatar_url
        boolean is_active
        boolean is_verified
        timestamptz email_verified_at
        timestamptz last_login_at
        timestamptz created_at
        timestamptz updated_at
    }

    auth_roles {
        uuid id PK
        varchar name UK
        varchar description
        boolean is_system
        timestamptz created_at
    }

    auth_permissions {
        uuid id PK
        varchar resource
        varchar action
        varchar description
        timestamptz created_at
    }

    auth_role_permissions {
        uuid role_id PK_FK
        uuid permission_id PK_FK
        timestamptz granted_at
    }

    auth_user_roles {
        uuid user_id PK_FK
        uuid role_id PK_FK
        uuid granted_by FK
        timestamptz granted_at
    }

    auth_refresh_tokens {
        uuid id PK
        uuid user_id FK
        varchar token_hash UK
        varchar device_info
        inet ip_address
        timestamptz expires_at
        boolean is_revoked
        timestamptz created_at
    }

    auth_users ||--o{ auth_user_roles : "assigned"
    auth_roles ||--o{ auth_user_roles : "granted to"
    auth_roles ||--o{ auth_role_permissions : "includes"
    auth_permissions ||--o{ auth_role_permissions : "via"
    auth_users ||--o{ auth_refresh_tokens : "sessions"

    %% ━━ STORE SCHEMA ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    store_store_types {
        char code PK
        varchar label
        text description
    }

    store_assortments {
        char code PK
        varchar label
        text description
    }

    store_states {
        varchar code PK
        varchar name
    }

    store_stores {
        integer id PK
        varchar store_code UK
        char store_type FK
        char assortment FK
        integer competition_distance
        smallint competition_open_since_month
        smallint competition_open_since_year
        boolean promo2_participating
        smallint promo2_since_week
        smallint promo2_since_year
        varchar promo2_interval
        varchar state_code FK
        varchar city
        numeric latitude
        numeric longitude
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }

    store_holidays {
        serial id PK
        date holiday_date
        char holiday_type
        varchar state_code FK
        varchar name
        boolean is_school_holiday
    }

    store_stores }o--|| store_store_types : "type"
    store_stores }o--|| store_assortments : "assortment"
    store_stores }o--o| store_states : "state"
    store_holidays }o--o| store_states : "state"

    %% ━━ SALES SCHEMA ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    sales_daily_sales {
        bigint id PK
        integer store_id FK
        date sale_date
        integer sales_amount
        integer customers
        boolean is_open
        boolean is_promo
        char state_holiday
        boolean is_school_holiday
        timestamptz loaded_at
    }

    sales_monthly_aggregates {
        serial id PK
        integer store_id FK
        smallint year
        smallint month
        bigint total_sales
        bigint total_customers
        integer open_days
        integer promo_days
        numeric avg_daily_sales
        numeric avg_daily_customers
        timestamptz computed_at
    }

    sales_yearly_aggregates {
        serial id PK
        integer store_id FK
        smallint year
        bigint total_sales
        bigint total_customers
        integer open_days
        numeric avg_daily_sales
        timestamptz computed_at
    }

    store_stores ||--o{ sales_daily_sales : "records"
    store_stores ||--o{ sales_monthly_aggregates : "monthly"
    store_stores ||--o{ sales_yearly_aggregates : "yearly"

    %% ━━ AI SCHEMA ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    ai_forecast_models {
        uuid id PK
        varchar name UK
        varchar model_type
        varchar version
        jsonb hyperparameters
        jsonb performance_metrics
        varchar status
        uuid trained_by FK
        timestamptz trained_at
        timestamptz deployed_at
        timestamptz created_at
    }

    ai_forecasts {
        bigint id PK
        uuid model_id FK
        integer store_id FK
        date forecast_date
        numeric predicted_sales
        numeric lower_bound
        numeric upper_bound
        numeric confidence
        timestamptz generated_at
    }

    ai_recommendations {
        uuid id PK
        integer store_id FK
        uuid generated_by_model FK
        varchar category
        varchar priority
        varchar title
        text description
        jsonb action_items
        jsonb supporting_data
        varchar status
        uuid reviewed_by FK
        timestamptz reviewed_at
        timestamptz expires_at
        timestamptz created_at
    }

    ai_whatif_scenarios {
        uuid id PK
        uuid created_by FK
        varchar name
        text description
        jsonb base_parameters
        jsonb modified_parameters
        varchar status
        timestamptz created_at
        timestamptz updated_at
    }

    ai_whatif_results {
        uuid id PK
        uuid scenario_id FK
        integer store_id FK
        date result_date
        numeric baseline_sales
        numeric projected_sales
        numeric delta_pct
        jsonb detailed_breakdown
        timestamptz computed_at
    }

    ai_model_runs {
        uuid id PK
        uuid model_id FK
        varchar run_type
        varchar status
        jsonb input_parameters
        jsonb output_summary
        integer records_processed
        integer duration_seconds
        text error_message
        uuid triggered_by FK
        timestamptz started_at
        timestamptz completed_at
    }

    ai_forecast_models ||--o{ ai_forecasts : "generates"
    ai_forecast_models ||--o{ ai_model_runs : "executes"
    ai_forecast_models ||--o{ ai_recommendations : "suggests"
    store_stores ||--o{ ai_forecasts : "predicted"
    store_stores ||--o{ ai_recommendations : "targeted"
    auth_users ||--o{ ai_whatif_scenarios : "creates"
    ai_whatif_scenarios ||--o{ ai_whatif_results : "produces"
    store_stores ||--o{ ai_whatif_results : "projected"

    %% ━━ OPS SCHEMA ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    ops_decisions {
        uuid id PK
        uuid created_by FK
        integer store_id FK
        uuid recommendation_id FK
        varchar category
        varchar title
        text description
        varchar priority
        varchar status
        jsonb impact_assessment
        date due_date
        uuid assigned_to FK
        timestamptz resolved_at
        text resolution_notes
        timestamptz created_at
        timestamptz updated_at
    }

    ops_reports {
        uuid id PK
        uuid created_by FK
        varchar report_type
        varchar title
        text description
        jsonb parameters
        jsonb filters
        varchar format
        varchar storage_path
        varchar status
        bigint file_size_bytes
        timestamptz generated_at
        timestamptz expires_at
        timestamptz created_at
    }

    ops_report_schedules {
        uuid id PK
        uuid report_id FK
        uuid created_by FK
        varchar cron_expression
        boolean is_active
        jsonb recipient_emails
        timestamptz last_run_at
        timestamptz next_run_at
        timestamptz created_at
    }

    ops_notifications {
        uuid id PK
        uuid user_id FK
        varchar channel
        varchar category
        varchar priority
        varchar title
        text message
        jsonb metadata
        boolean is_read
        timestamptz read_at
        timestamptz created_at
    }

    ops_notification_preferences {
        uuid id PK
        uuid user_id FK_UK
        jsonb email_settings
        jsonb in_app_settings
        boolean digest_enabled
        varchar digest_frequency
        timestamptz updated_at
    }

    auth_users ||--o{ ops_decisions : "creates"
    auth_users ||--o{ ops_reports : "generates"
    auth_users ||--o{ ops_notifications : "receives"
    ai_recommendations ||--o{ ops_decisions : "triggers"
    store_stores ||--o{ ops_decisions : "applies to"
    ops_reports ||--o{ ops_report_schedules : "scheduled"

    %% ━━ SYSTEM SCHEMA ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    system_audit_logs {
        bigint id PK
        uuid user_id FK
        varchar action
        varchar resource_type
        varchar resource_id
        jsonb old_values
        jsonb new_values
        inet ip_address
        varchar user_agent
        timestamptz created_at
    }

    system_user_preferences {
        uuid id PK
        uuid user_id FK_UK
        varchar theme
        varchar language
        varchar timezone
        varchar date_format
        integer dashboard_refresh_seconds
        jsonb default_filters
        jsonb pinned_stores
        timestamptz updated_at
    }

    system_settings {
        varchar key PK
        jsonb value
        varchar category
        varchar description
        boolean is_sensitive
        uuid updated_by FK
        timestamptz updated_at
    }

    system_data_imports {
        uuid id PK
        uuid uploaded_by FK
        varchar source_type
        varchar file_name
        varchar status
        integer total_rows
        integer processed_rows
        integer error_rows
        jsonb error_details
        timestamptz started_at
        timestamptz completed_at
    }

    auth_users ||--o{ system_audit_logs : "performed"
    auth_users ||--|| system_user_preferences : "configures"
    auth_users ||--o{ system_data_imports : "uploads"
```

---

## Relationship Summary

| From | To | Type | Cardinality |
|------|----|------|-------------|
| `auth.users` | `auth.user_roles` | FK | 1:N |
| `auth.roles` | `auth.user_roles` | FK | 1:N |
| `auth.roles` | `auth.role_permissions` | FK | 1:N |
| `auth.permissions` | `auth.role_permissions` | FK | 1:N |
| `auth.users` | `auth.refresh_tokens` | FK | 1:N |
| `store.stores` | `store.store_types` | FK | N:1 |
| `store.stores` | `store.assortments` | FK | N:1 |
| `store.stores` | `store.states` | FK | N:1 |
| `store.holidays` | `store.states` | FK | N:1 |
| `store.stores` | `sales.daily_sales` | FK | 1:N |
| `store.stores` | `sales.monthly_aggregates` | FK | 1:N |
| `store.stores` | `sales.yearly_aggregates` | FK | 1:N |
| `ai.forecast_models` | `ai.forecasts` | FK | 1:N |
| `store.stores` | `ai.forecasts` | FK | 1:N |
| `ai.forecast_models` | `ai.recommendations` | FK | 1:N |
| `store.stores` | `ai.recommendations` | FK | 1:N |
| `auth.users` | `ai.whatif_scenarios` | FK | 1:N |
| `ai.whatif_scenarios` | `ai.whatif_results` | FK | 1:N (CASCADE) |
| `store.stores` | `ai.whatif_results` | FK | 1:N |
| `ai.forecast_models` | `ai.model_runs` | FK | 1:N |
| `auth.users` | `ops.decisions` | FK | 1:N |
| `store.stores` | `ops.decisions` | FK | 1:N |
| `ai.recommendations` | `ops.decisions` | FK | 1:N |
| `auth.users` | `ops.reports` | FK | 1:N |
| `ops.reports` | `ops.report_schedules` | FK | 1:N (CASCADE) |
| `auth.users` | `ops.notifications` | FK | 1:N (CASCADE) |
| `auth.users` | `system.audit_logs` | FK | 1:N (SET NULL) |
| `auth.users` | `system.user_preferences` | FK | 1:1 (CASCADE) |
| `auth.users` | `system.data_imports` | FK | 1:N |
