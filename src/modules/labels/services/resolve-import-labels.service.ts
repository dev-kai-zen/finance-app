import type { DbContext } from "@/infrastructure/database/client";
import { listLabels } from "../repositories/labels.repository";
import { normalizeLabelNameKey, prepareLabelName } from "../utils/label-name";
import { createLabel } from "./create-label.service";

export type ImportLabelCatalog = Map<string, string>;

export function createImportLabelCatalog(context: DbContext): ImportLabelCatalog {
  const existing = listLabels(
    { includeArchived: true, includeUsageCount: false },
    context,
  );
  return new Map(
    existing.map((label) => [normalizeLabelNameKey(label.name), label.id]),
  );
}

export function resolveImportLabels(
  names: string[],
  context: DbContext,
  catalog?: ImportLabelCatalog,
): string[] {
  if (names.length === 0) {
    return [];
  }

  const resolved = catalog ?? createImportLabelCatalog(context);
  return [
    ...new Set(
      names.map((name) => {
        const key = normalizeLabelNameKey(name);
        const id =
          resolved.get(key) ??
          createLabel({ name: prepareLabelName(name) }, context).id;
        resolved.set(key, id);
        return id;
      }),
    ),
  ];
}