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
