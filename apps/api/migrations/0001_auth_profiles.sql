CREATE TABLE "user" ("id" text not null primary key, "name" text not null, "email" text not null unique, "emailVerified" integer not null, "image" text, "createdAt" date not null, "updatedAt" date not null);
CREATE TABLE "session" ("id" text not null primary key, "expiresAt" date not null, "token" text not null unique, "createdAt" date not null, "updatedAt" date not null, "ipAddress" text, "userAgent" text, "userId" text not null references "user" ("id") on delete cascade);
CREATE TABLE "account" ("id" text not null primary key, "accountId" text not null, "providerId" text not null, "userId" text not null references "user" ("id") on delete cascade, "accessToken" text, "refreshToken" text, "idToken" text, "accessTokenExpiresAt" date, "refreshTokenExpiresAt" date, "scope" text, "password" text, "createdAt" date not null, "updatedAt" date not null);
CREATE TABLE "verification" ("id" text not null primary key, "identifier" text not null, "value" text not null, "expiresAt" date not null, "createdAt" date not null, "updatedAt" date not null);
CREATE TABLE "rateLimit" ("id" text not null primary key, "key" text not null unique, "count" integer not null, "lastRequest" bigint not null);
CREATE INDEX "session_userId_idx" on "session" ("userId");
CREATE INDEX "account_userId_idx" on "account" ("userId");
CREATE INDEX "verification_identifier_idx" on "verification" ("identifier");
CREATE TABLE IF NOT EXISTS player_profiles (
 id TEXT PRIMARY KEY, user_id TEXT NOT NULL UNIQUE REFERENCES user(id), public_code TEXT NOT NULL UNIQUE,
 first_name TEXT NOT NULL, last_name TEXT NOT NULL, search_name TEXT NOT NULL COLLATE NOCASE,
 search_last TEXT NOT NULL COLLATE NOCASE, country_iso TEXT NOT NULL, subdivision_iso TEXT,
 locality_text TEXT NOT NULL DEFAULT '', locality_key TEXT NOT NULL DEFAULT '', started_year INTEGER,
 status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','disabled')), created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS player_private (
 player_id TEXT PRIMARY KEY REFERENCES player_profiles(id), birth_date TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_player_name ON player_profiles(status,search_name,id);
CREATE INDEX IF NOT EXISTS idx_player_last ON player_profiles(status,search_last,id);
