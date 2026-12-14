-- LOCAL ONLY. Atomic SQLite state, not a remote D1 migration.
CREATE TABLE IF NOT EXISTS sports_void_requests(id TEXT PRIMARY KEY,match_id TEXT NOT NULL REFERENCES sports_matches(id),requester TEXT NOT NULL REFERENCES player_profiles(id),created_at INTEGER NOT NULL,status TEXT NOT NULL CHECK(status IN ('pending','rejected','approved')));
CREATE UNIQUE INDEX IF NOT EXISTS sports_one_void ON sports_void_requests(match_id) WHERE status IN ('pending','approved');
CREATE TABLE IF NOT EXISTS sports_void_votes(request_id TEXT NOT NULL REFERENCES sports_void_requests(id),player_id TEXT NOT NULL REFERENCES player_profiles(id),decision TEXT NOT NULL CHECK(decision IN ('accept','reject')),at INTEGER NOT NULL,PRIMARY KEY(request_id,player_id));
CREATE TABLE IF NOT EXISTS sports_voided(match_id TEXT PRIMARY KEY REFERENCES sports_matches(id),request_id TEXT NOT NULL UNIQUE REFERENCES sports_void_requests(id),at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS sports_notices(recipient TEXT NOT NULL REFERENCES player_profiles(id),event_key TEXT NOT NULL,match_id TEXT NOT NULL REFERENCES sports_matches(id),kind TEXT NOT NULL,created_at INTEGER NOT NULL,read_at INTEGER,PRIMARY KEY(recipient,event_key));
CREATE INDEX IF NOT EXISTS sports_notices_unread ON sports_notices(recipient,read_at,created_at);
CREATE TRIGGER IF NOT EXISTS sports_notice_submit AFTER INSERT ON sports_decisions WHEN NEW.decision='accept' AND NEW.player_id=(SELECT author_id FROM sports_matches WHERE id=NEW.match_id) BEGIN
 INSERT OR IGNORE INTO sports_notices(recipient,event_key,match_id,kind,created_at) SELECT player_id,'submit:'||NEW.match_id,NEW.match_id,'submitted',NEW.at FROM sports_participants WHERE match_id=NEW.match_id AND player_id<>NEW.player_id;
END;
CREATE TRIGGER IF NOT EXISTS sports_notice_accept AFTER INSERT ON sports_accepted BEGIN
 INSERT OR IGNORE INTO sports_notices(recipient,event_key,match_id,kind,created_at) SELECT player_id,'accept:'||NEW.match_id,NEW.match_id,'accepted',NEW.at FROM sports_participants WHERE match_id=NEW.match_id;
END;
CREATE TRIGGER IF NOT EXISTS sports_notice_reject AFTER INSERT ON sports_decisions WHEN NEW.decision='reject' BEGIN
 INSERT OR IGNORE INTO sports_notices(recipient,event_key,match_id,kind,created_at) SELECT player_id,'reject:'||NEW.match_id,NEW.match_id,'rejected',NEW.at FROM sports_participants WHERE match_id=NEW.match_id;
END;
CREATE TABLE IF NOT EXISTS recap_engine_state(slot INTEGER PRIMARY KEY CHECK(slot=1),version TEXT NOT NULL,last_seq INTEGER NOT NULL,asof INTEGER NOT NULL,state TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS recap_engine_checkpoints(seq INTEGER PRIMARY KEY,version TEXT NOT NULL,state TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS recap_rating_projection(player_id TEXT NOT NULL REFERENCES player_profiles(id),mode TEXT NOT NULL,n INTEGER NOT NULL,mu REAL NOT NULL,confidence REAL,wins INTEGER NOT NULL,last_played INTEGER NOT NULL,asof INTEGER NOT NULL,PRIMARY KEY(player_id,mode));
CREATE TABLE IF NOT EXISTS recap_rating_history(player_id TEXT NOT NULL REFERENCES player_profiles(id),mode TEXT NOT NULL,seq INTEGER NOT NULL REFERENCES sports_accepted(seq),mu_before REAL NOT NULL,mu_after REAL NOT NULL,n INTEGER NOT NULL,PRIMARY KEY(player_id,mode,seq));
CREATE TABLE IF NOT EXISTS recap_engine_receipts(seq INTEGER PRIMARY KEY REFERENCES sports_jobs(seq),applied_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS recap_engine_replay(slot INTEGER PRIMARY KEY CHECK(slot=1),from_seq INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS recap_red_projection(player_id TEXT PRIMARY KEY REFERENCES player_profiles(id),score REAL NOT NULL,asof INTEGER NOT NULL,last_seq INTEGER NOT NULL,void_count INTEGER NOT NULL,version TEXT NOT NULL);
