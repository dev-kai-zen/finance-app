CREATE INDEX IF NOT EXISTS `import_batches_created_at_index` ON `import_batches` (`created_at` DESC, `id` DESC);
