ALTER TABLE invoices
  ADD COLUMN disputed_at TIMESTAMPTZ,
  ADD COLUMN dispute_reason TEXT,
  ADD CONSTRAINT invoices_dispute_reason_length CHECK (dispute_reason IS NULL OR char_length(dispute_reason) BETWEEN 1 AND 200),
  ADD CONSTRAINT invoices_dispute_both_or_neither CHECK ((disputed_at IS NULL) = (dispute_reason IS NULL));
