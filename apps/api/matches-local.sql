-- Local ledger only; not a D1 migration. The engine never reads unaccepted matches.
CREATE TABLE IF NOT EXISTS sports_matches (
 id TEXT PRIMARY KEY, author_id TEXT NOT NULL REFERENCES player_profiles(id),
 mode TEXT NOT NULL CHECK(mode IN ('singles','doubles')),
 format TEXT NOT NULL CHECK(format IN ('traditional11','traditional15','rally15','rally21')),
 best_of INTEGER NOT NULL CHECK(best_of IN (1,3)), played_at INTEGER NOT NULL,
 created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL CHECK(expires_at=created_at+1728000000),
 fingerprint TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','rejected','expired','accepted')),
 CHECK(played_at<=created_at AND played_at>=created_at-2592000000)
);
CREATE UNIQUE INDEX IF NOT EXISTS sports_live_fingerprint ON sports_matches(fingerprint) WHERE status IN ('pending','accepted');
CREATE TABLE IF NOT EXISTS sports_participants (
 match_id TEXT NOT NULL REFERENCES sports_matches(id), player_id TEXT NOT NULL REFERENCES player_profiles(id),
 side INTEGER NOT NULL CHECK(side IN (0,1)), position INTEGER NOT NULL CHECK(position IN (0,1)),
 PRIMARY KEY(match_id,player_id), UNIQUE(match_id,side,position)
);
CREATE INDEX IF NOT EXISTS sports_player_history ON sports_participants(player_id,match_id);
CREATE TABLE IF NOT EXISTS sports_games (
 match_id TEXT NOT NULL REFERENCES sports_matches(id), game_no INTEGER NOT NULL CHECK(game_no BETWEEN 1 AND 3),
 a INTEGER NOT NULL CHECK(a>=0), b INTEGER NOT NULL CHECK(b>=0), PRIMARY KEY(match_id,game_no)
);
CREATE TABLE IF NOT EXISTS sports_decisions (
 match_id TEXT NOT NULL, player_id TEXT NOT NULL, decision TEXT NOT NULL CHECK(decision IN ('accept','reject')), at INTEGER NOT NULL,
 PRIMARY KEY(match_id,player_id), FOREIGN KEY(match_id,player_id) REFERENCES sports_participants(match_id,player_id)
);
CREATE TABLE IF NOT EXISTS sports_accepted (
 seq INTEGER PRIMARY KEY AUTOINCREMENT, match_id TEXT NOT NULL UNIQUE REFERENCES sports_matches(id), at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS sports_jobs (
 seq INTEGER PRIMARY KEY REFERENCES sports_accepted(seq), state TEXT NOT NULL DEFAULT 'queued' CHECK(state='queued')
);
CREATE TABLE IF NOT EXISTS sports_submissions (
 actor TEXT NOT NULL REFERENCES player_profiles(id), key TEXT NOT NULL, hash TEXT NOT NULL, match_id TEXT NOT NULL REFERENCES sports_matches(id), PRIMARY KEY(actor,key)
);
CREATE TRIGGER IF NOT EXISTS sports_vote_guard BEFORE INSERT ON sports_decisions BEGIN
 SELECT CASE WHEN NOT EXISTS(SELECT 1 FROM sports_matches WHERE id=NEW.match_id AND status='pending' AND NEW.at>=created_at AND NEW.at<expires_at) THEN RAISE(ABORT,'not pending or expired') END;
END;
CREATE TRIGGER IF NOT EXISTS sports_reject AFTER INSERT ON sports_decisions WHEN NEW.decision='reject' BEGIN
 UPDATE sports_matches SET status='rejected' WHERE id=NEW.match_id;
END;
CREATE TRIGGER IF NOT EXISTS sports_last_vote AFTER INSERT ON sports_decisions WHEN NEW.decision='accept' AND
 (SELECT count(*) FROM sports_decisions WHERE match_id=NEW.match_id AND decision='accept')=(SELECT count(*) FROM sports_participants WHERE match_id=NEW.match_id) BEGIN
 UPDATE sports_matches SET status='accepted' WHERE id=NEW.match_id;
 INSERT INTO sports_accepted(match_id,at) VALUES(NEW.match_id,NEW.at);
 INSERT INTO sports_jobs(seq) SELECT seq FROM sports_accepted WHERE match_id=NEW.match_id;
END;
