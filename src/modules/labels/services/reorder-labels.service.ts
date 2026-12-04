import { db, type DbContext } from "@/infrastructure/database/client";
import { updateLabelRecord } from "../repositories/labels.repository";

export function reorderLabels(
  orderedIds: string[],
  context: DbContext = db,
): void {
  const reorder = (tx: DbContext) => {
    orderedIds.forEach((id, index) => {
      updateLabelRecord(id, { sortOrder: index + 1 }, tx);
    });
  };
  if (context === db) {
    db.transaction((tx) => reorder(tx));
  } else {
    reorder(context);
  }
}
