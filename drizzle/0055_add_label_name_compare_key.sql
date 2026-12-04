ALTER TABLE `labels` ADD `name_compare_key` text DEFAULT '' NOT NULL;--> statement-breakpoint
CREATE INDEX `labels_name_compare_key_index` ON `labels` (`name_compare_key`);