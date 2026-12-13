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
