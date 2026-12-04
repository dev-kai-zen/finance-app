import { db, type DbContext } from "@/infrastructure/database/client";
import {
  findLabelById,
  findLabelByName,
  updateLabelRecord,
} from "../repositories/labels.repository";
import type { Label, UpdateLabelInput } from "../types/label.types";
import {
  normalizeLabelColor,
  prepareLabelName,
} from "../utils/label-name";

export function updateLabel(
  id: string,
  input: UpdateLabelInput,
  context: DbContext = db,
): Label {
  const label = findLabelById(id, context);
  if (!label) {
    throw new Error("Label not found.");
  }

  const patch: UpdateLabelInput = { ...input };
  if (input.name !== undefined) {
    patch.name = prepareLabelName(input.name);
    const existing = findLabelByName(patch.name, context);
    if (existing && existing.id !== id) {
      throw new Error(`A label named "${patch.name}" already exists.`);
    }
  }
  if (input.color !== undefined) {
    patch.color = normalizeLabelColor(input.color);
  }

  updateLabelRecord(id, patch, context);

  const updated = findLabelById(id, context);
  if (!updated) {
    throw new Error("Failed to load updated label.");
  }
  return updated;
}
