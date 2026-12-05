ALTER TABLE invoices
  ADD COLUMN disputed_reason TEXT CHECK (disputed_reason IS NULL OR char_length(disputed_reason) BETWEEN 1 AND 200),
  ADD COLUMN disputed_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  ADD COLUMN disputed_at TIMESTAMPTZ;
