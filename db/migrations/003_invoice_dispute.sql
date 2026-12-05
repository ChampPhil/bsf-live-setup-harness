ALTER TABLE invoices ADD COLUMN dispute_reason TEXT CHECK (dispute_reason IS NULL OR char_length(dispute_reason) BETWEEN 1 AND 200);
