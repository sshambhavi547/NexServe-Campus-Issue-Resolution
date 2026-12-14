ALTER TABLE tickets
ALTER COLUMN priority_weight
TYPE INTEGER
USING priority_weight::INTEGER;