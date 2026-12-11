-- KhaiKhai Dhaka votes (D1 database khaikhai-votes). No phone numbers, no raw IP addresses.
-- device = random id the browser keeps; ipday = hash of (IP + Dhaka day), only for the daily cap; token = hash of the 30-min edit key.
CREATE TABLE IF NOT EXISTS votes (
  id TEXT PRIMARY KEY,
  item TEXT NOT NULL,
  name TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  text TEXT NOT NULL,
  tags TEXT NOT NULL DEFAULT '[]',
  at INTEGER NOT NULL,
  edited INTEGER,
  day TEXT NOT NULL,
  device TEXT NOT NULL,
  ipday TEXT NOT NULL,
  token TEXT NOT NULL,
  hidden INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS votes_device_day ON votes (device, day);
CREATE INDEX IF NOT EXISTS votes_ipday ON votes (ipday);
CREATE INDEX IF NOT EXISTS votes_device_item ON votes (device, item, at);
CREATE INDEX IF NOT EXISTS votes_visible ON votes (hidden, at);
CREATE TABLE IF NOT EXISTS helpful (
  vote TEXT NOT NULL,
  device TEXT NOT NULL,
  PRIMARY KEY (vote, device)
);

-- Visit counters (no cookies, no IP, no names): daily totals per event and key, and which random visitor ids were active.
-- ev: view (k = page), src (k = where the visit came from), compare, vote, fp (k = item clicked to foodpanda), share.
CREATE TABLE IF NOT EXISTS ev (day TEXT NOT NULL, event TEXT NOT NULL, k TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, event, k));
-- act: kind = visit | compare | vote, one row per visitor per day (for daily/weekly active counts and the north-star metric).
CREATE TABLE IF NOT EXISTS act (day TEXT NOT NULL, vid TEXT NOT NULL, kind TEXT NOT NULL, PRIMARY KEY (day, vid, kind));
