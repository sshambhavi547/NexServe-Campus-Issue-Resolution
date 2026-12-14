-- NexServe initial schema
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE departments (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name         VARCHAR(120) NOT NULL UNIQUE,
    code         VARCHAR(40)  NOT NULL UNIQUE,
    description  VARCHAR(500),
    head_id      UUID,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE users (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name           VARCHAR(120) NOT NULL,
    email          VARCHAR(160) NOT NULL UNIQUE,
    password_hash  VARCHAR(200) NOT NULL,
    role           VARCHAR(20)  NOT NULL,
    department_id  UUID REFERENCES departments (id) ON DELETE SET NULL,
    avatar_url     VARCHAR(400),
    active         BOOLEAN NOT NULL DEFAULT TRUE,
    created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT users_role_check
        CHECK (role IN ('STUDENT', 'STAFF', 'DEPARTMENT', 'ADMIN', 'HEAD'))
);

ALTER TABLE departments
    ADD CONSTRAINT fk_departments_head
    FOREIGN KEY (head_id) REFERENCES users (id) ON DELETE SET NULL;

CREATE INDEX idx_users_department ON users (department_id);
CREATE INDEX idx_users_role ON users (role);

CREATE TABLE tickets (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reference       VARCHAR(20) NOT NULL UNIQUE,
    title           VARCHAR(200) NOT NULL,
    description     TEXT NOT NULL,
    category        VARCHAR(80) NOT NULL,
    priority        VARCHAR(20) NOT NULL,
    priority_weight SMALLINT NOT NULL DEFAULT 2,
    status          VARCHAR(20) NOT NULL,
    department_id   UUID REFERENCES departments (id) ON DELETE SET NULL,
    created_by      UUID NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
    assigned_to     UUID REFERENCES users (id) ON DELETE SET NULL,
    building        VARCHAR(120),
    floor           VARCHAR(40),
    room            VARCHAR(40),
    sla_deadline    TIMESTAMPTZ,
    sla_breached    BOOLEAN NOT NULL DEFAULT FALSE,
    escalated_at    TIMESTAMPTZ,
    resolved_at     TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT tickets_priority_check
        CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
    CONSTRAINT tickets_status_check
        CHECK (status IN ('PENDING', 'ACKNOWLEDGED', 'IN_PROGRESS', 'ON_HOLD',
                          'ESCALATED', 'RESOLVED', 'CANCELLED'))
);

CREATE INDEX idx_tickets_status ON tickets (status);
CREATE INDEX idx_tickets_priority ON tickets (priority_weight DESC, created_at DESC);
CREATE INDEX idx_tickets_department ON tickets (department_id);
CREATE INDEX idx_tickets_created_by ON tickets (created_by);
CREATE INDEX idx_tickets_assigned_to ON tickets (assigned_to);
CREATE INDEX idx_tickets_created_at ON tickets (created_at DESC);
CREATE INDEX idx_tickets_sla_deadline ON tickets (sla_deadline);

CREATE TABLE ticket_comments (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_id   UUID NOT NULL REFERENCES tickets (id) ON DELETE CASCADE,
    user_id     UUID NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
    message     TEXT NOT NULL,
    internal    BOOLEAN NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_comments_ticket ON ticket_comments (ticket_id, created_at);

CREATE TABLE ticket_history (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_id   UUID NOT NULL REFERENCES tickets (id) ON DELETE CASCADE,
    old_status  VARCHAR(20),
    new_status  VARCHAR(20) NOT NULL,
    note        VARCHAR(400),
    changed_by  UUID REFERENCES users (id) ON DELETE SET NULL,
    changed_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_history_ticket ON ticket_history (ticket_id, changed_at);

CREATE TABLE notifications (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    ticket_id   UUID REFERENCES tickets (id) ON DELETE CASCADE,
    type        VARCHAR(40) NOT NULL,
    message     VARCHAR(400) NOT NULL,
    is_read     BOOLEAN NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_notifications_user ON notifications (user_id, created_at DESC);

CREATE TABLE refresh_tokens (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    token_hash  VARCHAR(200) NOT NULL UNIQUE,
    expires_at  TIMESTAMPTZ NOT NULL,
    revoked     BOOLEAN NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_refresh_user ON refresh_tokens (user_id);

CREATE TABLE category_routes (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category       VARCHAR(80) NOT NULL UNIQUE,
    department_id  UUID NOT NULL REFERENCES departments (id) ON DELETE CASCADE,
    default_priority VARCHAR(20) NOT NULL DEFAULT 'MEDIUM'
);
