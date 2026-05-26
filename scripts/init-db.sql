-- Create UserRole Enum
CREATE TYPE "UserRole" AS ENUM (
    'SuperAdmin',
    'Admin',
    'Teacher',
    'Student',
    'JudgeWorker'
);

-- Create Users Table
CREATE TABLE IF NOT EXISTS "Users" (
    "Id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "Username" VARCHAR(50) NOT NULL UNIQUE,
    "Email" VARCHAR(100) NOT NULL UNIQUE,
    "PasswordHash" VARCHAR(255) NOT NULL,
    "DisplayName" VARCHAR(100) NULL,
    "Role" VARCHAR(50) NOT NULL DEFAULT 'Student',
    "AvatarUrl" VARCHAR(255) NULL,
    "IsActive" BOOLEAN NOT NULL DEFAULT TRUE,
    "CreatedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "UpdatedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create RefreshTokens Table
CREATE TABLE IF NOT EXISTS "RefreshTokens" (
    "Id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "UserId" UUID NOT NULL,
    "Token" VARCHAR(255) NOT NULL UNIQUE,
    "ExpiresAt" TIMESTAMPTZ NOT NULL,
    "CreatedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "Revoked" TIMESTAMPTZ NULL,
    CONSTRAINT "FK_RefreshTokens_Users_UserId" FOREIGN KEY ("UserId") 
        REFERENCES "Users" ("Id") ON DELETE CASCADE
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS "IX_RefreshTokens_UserId" ON "RefreshTokens"("UserId");
CREATE INDEX IF NOT EXISTS "IX_Users_Username" ON "Users"("Username");
CREATE INDEX IF NOT EXISTS "IX_Users_Email" ON "Users"("Email");

-- Seed SuperAdmin if not already present
-- Note: PasswordHash below represents "Admin@123456" generated via BCrypt
INSERT INTO "Users" ("Username", "Email", "PasswordHash", "DisplayName", "Role", "IsActive")
VALUES (
    'superadmin', 
    'superadmin@minicms.local', 
    '$2a$12$R.vQ5c0JvFEtNq/N7.bIue2Bic2zGgYgY8Xn92h0.bY2iY0.cYeNq', -- Admin@123456
    'Super Administrator', 
    'SuperAdmin', 
    TRUE
)
ON CONFLICT ("Username") DO NOTHING;
