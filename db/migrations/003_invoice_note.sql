ALTER TABLE invoices ADD COLUMN internal_note TEXT NOT NULL DEFAULT '' CHECK (char_length(internal_note) <= 500);
