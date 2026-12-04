import type { DbContext } from "@/infrastructure/database/client";
import { listLabels } from "../repositories/labels.repository";
import { normalizeLabelNameKey, prepareLabelName } from "../utils/label-name";
import { createLabel } from "./create-label.service";

export function resolveImportLabels(names: string[], context: DbContext): string[] {
  const existing = listLabels({ includeArchived: true }, context);
  const resolved = new Map(
    existing.map((label) => [normalizeLabelNameKey(label.name), label.id]),
  );
  return [...new Set(names.map((name) => {
    const key = normalizeLabelNameKey(name);
    const id =
      resolved.get(key) ??
      createLabel({ name: prepareLabelName(name) }, context).id;
    resolved.set(key, id);
    return id;
  }))];
}
