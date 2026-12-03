CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. USERS
CREATE TABLE users (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email               VARCHAR(255) NOT NULL UNIQUE,
    password_hash       VARCHAR(255) NOT NULL,
    full_name           VARCHAR(120) NOT NULL,
    preferred_currency  VARCHAR(3) NOT NULL DEFAULT 'USD',
    timezone            VARCHAR(64) NOT NULL DEFAULT 'UTC',
    telegram_chat_id    BIGINT UNIQUE,
    is_demo             BOOLEAN NOT NULL DEFAULT FALSE,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. REFRESH TOKENS (for rotation & revocation)
CREATE TABLE refresh_tokens (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash  VARCHAR(64) NOT NULL UNIQUE,
    expires_at  TIMESTAMPTZ NOT NULL,
    revoked     BOOLEAN NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. CATEGORIES
CREATE TABLE categories (
    id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id               UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name                  VARCHAR(80) NOT NULL,
    color_hex             VARCHAR(7) NOT NULL DEFAULT '#10B981',
    icon                  VARCHAR(40) NOT NULL DEFAULT 'layers',
    monthly_budget_limit  NUMERIC(12, 2),
    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, name)
);

-- 4. SUBSCRIPTIONS
CREATE TABLE subscriptions (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category_id         UUID REFERENCES categories(id) ON DELETE SET NULL,
    name                VARCHAR(120) NOT NULL,
    provider_url        VARCHAR(255),
    amount              NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
    currency            VARCHAR(3) NOT NULL,
    billing_cycle       VARCHAR(16) NOT NULL CHECK (billing_cycle IN ('WEEKLY', 'MONTHLY', 'QUARTERLY', 'YEARLY')),
    next_billing_date   DATE NOT NULL,
    status              VARCHAR(16) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'PAUSED', 'CANCELLED')),
    remind_days_before  INT NOT NULL DEFAULT 2 CHECK (remind_days_before BETWEEN 0 AND 30),
    notes               TEXT,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. NOTIFICATIONS LOG (idempotent alert history)
CREATE TABLE notifications_log (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id          UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    subscription_id  UUID NOT NULL REFERENCES subscriptions(id) ON DELETE CASCADE,
    channel          VARCHAR(20) NOT NULL DEFAULT 'TELEGRAM',
    billing_date     DATE NOT NULL,
    status           VARCHAR(16) NOT NULL CHECK (status IN ('SENT', 'FAILED')),
    message          TEXT NOT NULL,
    error_detail     TEXT,
    sent_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_notification_cycle UNIQUE (subscription_id, billing_date, channel)
);

-- INDEXES
CREATE INDEX idx_users_demo_created ON users (is_demo, created_at) WHERE is_demo = TRUE;
CREATE INDEX idx_refresh_tokens_user ON refresh_tokens (user_id);
CREATE INDEX idx_subscriptions_user_status_date ON subscriptions (user_id, status, next_billing_date);
CREATE INDEX idx_subscriptions_scheduler ON subscriptions (status, next_billing_date) WHERE status = 'ACTIVE';
CREATE INDEX idx_notifications_user_sent ON notifications_log (user_id, sent_at DESC);
