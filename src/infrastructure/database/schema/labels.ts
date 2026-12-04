import { sql } from "drizzle-orm";
import { index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const labels = sqliteTable(
  "labels",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    nameCompareKey: text("name_compare_key").notNull().default(""),
    color: text("color"),
    sortOrder: integer("sort_order").notNull().default(0),
    isArchived: integer("is_archived", { mode: "boolean" })
      .notNull()
      .default(false),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  },
  (table) => [
    uniqueIndex("labels_name_unique").on(sql`lower(${table.name})`),
    index("labels_name_compare_key_index").on(table.nameCompareKey),
    index("labels_archived_sort_index").on(table.isArchived, table.sortOrder),
  ],
);

export type LabelTable = typeof labels;
