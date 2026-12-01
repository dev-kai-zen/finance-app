import { eq } from "drizzle-orm";
import { db, type DbContext } from "@/infrastructure/database/client";
import { settings } from "@/infrastructure/database/schema";
import { WIDGET_SNAPSHOT_SETTINGS_KEY } from "../constants/widget.constants";

export function readCachedWidgetSnapshotRaw(
  context: DbContext = db,
): string | null {
  const row = context
    .select({ value: settings.value })
    .from(settings)
    .where(eq(settings.key, WIDGET_SNAPSHOT_SETTINGS_KEY))
    .get();

  return typeof row?.value === "string" ? row.value : null;
}

export function saveCachedWidgetSnapshotRaw(
  serialized: string,
  context: DbContext = db,
  now = new Date(),
): void {
  context
    .insert(settings)
    .values({
      key: WIDGET_SNAPSHOT_SETTINGS_KEY,
      value: serialized,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: settings.key,
      set: {
        value: serialized,
        updatedAt: now,
      },
    })
    .run();
}
