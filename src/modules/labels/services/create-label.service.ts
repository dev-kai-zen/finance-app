import { db, type DbContext } from "@/infrastructure/database/client";
import {
  findLabelByName,
  getMaxSortOrder,
  insertLabel,
} from "../repositories/labels.repository";
import type { CreateLabelInput, Label } from "../types/label.types";
import {
  normalizeLabelColor,
  prepareLabelName,
} from "../utils/label-name";

export function createLabel(
  input: CreateLabelInput,
  context: DbContext = db,
): Label {
  const name = prepareLabelName(input.name);

  const existing = findLabelByName(name, context);
  if (existing) {
    throw new Error(`A label named "${name}" already exists.`);
  }

  const maxOrder = getMaxSortOrder(context);

  return insertLabel(
    {
      name,
      color: normalizeLabelColor(input.color),
      sortOrder: maxOrder + 1,
      isArchived: false,
    },
    context,
  );
}
