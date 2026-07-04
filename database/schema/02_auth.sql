-- ============================================================
-- RetailIQ — 02_auth.sql
-- Authentication & Role-Based Access Control (RBAC)
-- ============================================================

-- ── Users ────────────────────────────────────────────────────

CREATE TABLE auth.users (
    id              UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    email           VARCHAR(255)    NOT NULL,
    password_hash   VARCHAR(255)    NOT NULL,
    first_name      VARCHAR(100)    NOT NULL,
    last_name       VARCHAR(100)    NOT NULL,
    avatar_url      VARCHAR(512),
    is_active       BOOLEAN         NOT NULL DEFAULT true,
    is_verified     BOOLEAN         NOT NULL DEFAULT false,
    email_verified_at TIMESTAMPTZ,
    last_login_at   TIMESTAMPTZ,
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ     NOT NULL DEFAULT now(),

    CONSTRAINT uq_users_email UNIQUE (email)
);

COMMENT ON TABLE  auth.users IS 'Platform user accounts';
COMMENT ON COLUMN auth.users.email IS 'Normalized to lowercase on insert';
COMMENT ON COLUMN auth.users.password_hash IS 'bcrypt or argon2id hash — never store plaintext';
COMMENT ON COLUMN auth.users.is_active IS 'Soft-disable flag; false prevents login';
COMMENT ON COLUMN auth.users.is_verified IS 'Set true after email verification flow';

-- ── Roles ────────────────────────────────────────────────────

CREATE TABLE auth.roles (
    id              UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    name            VARCHAR(50)     NOT NULL,
    description     VARCHAR(255),
    is_system       BOOLEAN         NOT NULL DEFAULT false,
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT now(),

    CONSTRAINT uq_roles_name UNIQUE (name)
);

COMMENT ON TABLE  auth.roles IS 'RBAC roles (e.g. admin, analyst, viewer)';
COMMENT ON COLUMN auth.roles.is_system IS 'System roles cannot be deleted via the API';

-- ── Permissions ──────────────────────────────────────────────

CREATE TABLE auth.permissions (
    id              UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    resource        VARCHAR(100)    NOT NULL,
    action          VARCHAR(50)     NOT NULL,
    description     VARCHAR(255),
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT now(),

    CONSTRAINT uq_permissions_resource_action UNIQUE (resource, action)
);

COMMENT ON TABLE  auth.permissions IS 'Granular permission definitions (resource + action pairs)';
COMMENT ON COLUMN auth.permissions.resource IS 'Target entity, e.g. stores, forecasts, decisions, reports';
COMMENT ON COLUMN auth.permissions.action IS 'Allowed operation, e.g. read, write, delete, export';

-- ── Role ↔ Permission (many-to-many) ────────────────────────

CREATE TABLE auth.role_permissions (
    role_id         UUID            NOT NULL,
    permission_id   UUID            NOT NULL,
    granted_at      TIMESTAMPTZ     NOT NULL DEFAULT now(),

    PRIMARY KEY (role_id, permission_id),

    CONSTRAINT fk_roleperm_role
        FOREIGN KEY (role_id)
        REFERENCES auth.roles (id)
        ON DELETE CASCADE,

    CONSTRAINT fk_roleperm_permission
        FOREIGN KEY (permission_id)
        REFERENCES auth.permissions (id)
        ON DELETE CASCADE
);

COMMENT ON TABLE auth.role_permissions IS 'Maps permissions to roles';

-- ── User ↔ Role (many-to-many) ──────────────────────────────

CREATE TABLE auth.user_roles (
    user_id         UUID            NOT NULL,
    role_id         UUID            NOT NULL,
    granted_by      UUID,
    granted_at      TIMESTAMPTZ     NOT NULL DEFAULT now(),

    PRIMARY KEY (user_id, role_id),

    CONSTRAINT fk_userrole_user
        FOREIGN KEY (user_id)
        REFERENCES auth.users (id)
        ON DELETE CASCADE,

    CONSTRAINT fk_userrole_role
        FOREIGN KEY (role_id)
        REFERENCES auth.roles (id)
        ON DELETE CASCADE,

    CONSTRAINT fk_userrole_granter
        FOREIGN KEY (granted_by)
        REFERENCES auth.users (id)
        ON DELETE SET NULL
);

COMMENT ON TABLE auth.user_roles IS 'Maps roles to users; tracks who granted each assignment';

-- ── Refresh Tokens ───────────────────────────────────────────

CREATE TABLE auth.refresh_tokens (
    id              UUID            PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID            NOT NULL,
    token_hash      VARCHAR(512)    NOT NULL,
    device_info     VARCHAR(255),
    ip_address      INET,
    expires_at      TIMESTAMPTZ     NOT NULL,
    is_revoked      BOOLEAN         NOT NULL DEFAULT false,
    created_at      TIMESTAMPTZ     NOT NULL DEFAULT now(),

    CONSTRAINT uq_refresh_tokens_hash UNIQUE (token_hash),

    CONSTRAINT fk_refreshtoken_user
        FOREIGN KEY (user_id)
        REFERENCES auth.users (id)
        ON DELETE CASCADE
);

COMMENT ON TABLE  auth.refresh_tokens IS 'JWT refresh tokens for session management';
COMMENT ON COLUMN auth.refresh_tokens.token_hash IS 'SHA-256 hash of the raw token — raw token is never stored';
COMMENT ON COLUMN auth.refresh_tokens.is_revoked IS 'Set true on logout or token rotation';
