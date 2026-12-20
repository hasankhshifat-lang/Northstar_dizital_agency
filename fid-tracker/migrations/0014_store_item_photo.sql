-- Owner 2026-12-20: a picture for each store item (shown in the inventory list and the inventory export).
-- photo_key = R2 key of the full picture (store/<id>/<stamp>.jpg; the small one is the same key with -t before .jpg); photo_at = when it was set (cache buster).
ALTER TABLE store_items ADD COLUMN photo_key TEXT;
ALTER TABLE store_items ADD COLUMN photo_at TEXT;
