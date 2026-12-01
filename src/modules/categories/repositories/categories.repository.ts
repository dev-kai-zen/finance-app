import { and, asc, eq, inArray, isNull, ne, notInArray, sql } from "drizzle-orm";
import { db as defaultDb, type DbContext } from "@/infrastructure/database/client";
import { categories, hexColors } from "@/infrastructure/database/schema";
import { isProtectedCategoryId } from "../constants/categories.constants";
import type { Category, CategoryInput, CategoryType } from "../types/category.types";

function mapCategory(
  category: typeof categories.$inferSelect,
  hexColor?: typeof hexColors.$inferSelect | null,
): Category {
  return {
    id: category.id,
    name: category.name,
    type: category.type as CategoryType,
    hexColorsId: category.hexColorsId,
    color:
      hexColor?.hex ??
      (category.hexColorsId?.startsWith("color_")
        ? category.hexColorsId.replace("color_", "")
        : category.hexColorsId),
    icon: category.icon,
    parentId: category.parentId,
    isSystem: Boolean(category.isSystem),
    sortOrder: category.sortOrder ?? 0,
    createdAt: category.createdAt,
    updatedAt: category.updatedAt,
  };
}

function selectCategoryWithHex(context: DbContext, id: string) {
  return context
    .select({
      category: categories,
      hexColor: hexColors,
    })
    .from(categories)
    .leftJoin(hexColors, eq(categories.hexColorsId, hexColors.id))
    .where(eq(categories.id, id))
    .get();
}

export async function listCategories(
  db: DbContext,
  options?: { flat?: boolean },
): Promise<Category[]> {
  const rows = await db
    .select({
      category: categories,
      hexColor: hexColors,
    })
    .from(categories)
    .leftJoin(hexColors, eq(categories.hexColorsId, hexColors.id))
    .orderBy(categories.type, asc(categories.sortOrder), categories.name);

  const allCategories: Category[] = rows.map(({ category, hexColor }) =>
    mapCategory(category, hexColor),
  );

  if (options?.flat) {
    return allCategories;
  }

  // Nest subcategories into parent categories
  const parentCategories: Category[] = [];
  const subcategoryMap = new Map<string, Category[]>();

  for (const cat of allCategories) {
    if (cat.parentId) {
      const list = subcategoryMap.get(cat.parentId) || [];
      list.push(cat);
      subcategoryMap.set(cat.parentId, list);
    } else {
      parentCategories.push(cat);
    }
  }

  for (const parent of parentCategories) {
    const subs = subcategoryMap.get(parent.id) || [];
    subs.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.name.localeCompare(b.name));
    parent.subcategories = subs;
  }

  parentCategories.sort(
    (a, b) => {
      const aIsOthers = isProtectedCategoryId(a.id);
      const bIsOthers = isProtectedCategoryId(b.id);
      if (aIsOthers && !bIsOthers) return 1;
      if (!aIsOthers && bIsOthers) return -1;
      return (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.name.localeCompare(b.name);
    },
  );

  return parentCategories;
}

export function listCategoriesSync(
  db: DbContext,
  options?: { flat?: boolean },
): Category[] {
  const rows = db
    .select({
      category: categories,
      hexColor: hexColors,
    })
    .from(categories)
    .leftJoin(hexColors, eq(categories.hexColorsId, hexColors.id))
    .orderBy(categories.type, asc(categories.sortOrder), categories.name)
    .all();

  const allCategories: Category[] = rows.map(({ category, hexColor }) =>
    mapCategory(category, hexColor),
  );

  if (options?.flat) {
    return allCategories;
  }

  const parentCategories: Category[] = [];
  const subcategoryMap = new Map<string, Category[]>();

  for (const cat of allCategories) {
    if (cat.parentId) {
      const list = subcategoryMap.get(cat.parentId) || [];
      list.push(cat);
      subcategoryMap.set(cat.parentId, list);
    } else {
      parentCategories.push(cat);
    }
  }

  for (const parent of parentCategories) {
    const subs = subcategoryMap.get(parent.id) || [];
    subs.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.name.localeCompare(b.name));
    parent.subcategories = subs;
  }

  parentCategories.sort(
    (a, b) => {
      const aIsOthers = isProtectedCategoryId(a.id);
      const bIsOthers = isProtectedCategoryId(b.id);
      if (aIsOthers && !bIsOthers) return 1;
      if (!aIsOthers && bIsOthers) return -1;
      return (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.name.localeCompare(b.name);
    },
  );

  return parentCategories;
}

export function findFirstCategoryByType(type: CategoryType, context: DbContext): Category | null {
  const row = context
    .select({ category: categories, hexColor: hexColors })
    .from(categories)
    .leftJoin(hexColors, eq(categories.hexColorsId, hexColors.id))
    .where(eq(categories.type, type))
    .limit(1)
    .get();
  return row ? mapCategory(row.category, row.hexColor) : null;
}

export function findCategoriesByIds(ids: string[], context: DbContext): Category[] {
  const result: Category[] = [];
  for (let offset = 0; offset < ids.length; offset += 500) {
    const rows = context
      .select({ category: categories, hexColor: hexColors })
      .from(categories)
      .leftJoin(hexColors, eq(categories.hexColorsId, hexColors.id))
      .where(inArray(categories.id, ids.slice(offset, offset + 500)))
      .all();
    for (const { category, hexColor } of rows) result.push(mapCategory(category, hexColor));
  }
  return result;
}

export function findChildCategories(parentId: string, context: DbContext): Category[] {
  return context
    .select({ category: categories, hexColor: hexColors })
    .from(categories)
    .leftJoin(hexColors, eq(categories.hexColorsId, hexColors.id))
    .where(eq(categories.parentId, parentId))
    .all()
    .map(({ category, hexColor }) => mapCategory(category, hexColor));
}

export function findCategoryById(
  id: string,
  context: DbContext,
): Category | null {
  const row = selectCategoryWithHex(context, id);
  return row ? mapCategory(row.category, row.hexColor) : null;
}

export async function getCategoryById(
  db: DbContext,
  id: string,
): Promise<Category | null> {
  const row = selectCategoryWithHex(db, id);
  return row ? mapCategory(row.category, row.hexColor) : null;
}

export async function getCategoryByNameAndType(
  db: DbContext,
  name: string,
  type: CategoryType,
  parentId: string | null = null,
  excludeId?: string,
): Promise<Category | null> {
  const trimmedLower = name.trim().toLowerCase();
  const rows = await db
    .select({
      category: categories,
      hexColor: hexColors,
    })
    .from(categories)
    .leftJoin(hexColors, eq(categories.hexColorsId, hexColors.id))
    .where(and(
      eq(categories.type, type),
      parentId === null ? isNull(categories.parentId) : eq(categories.parentId, parentId),
      excludeId ? ne(categories.id, excludeId) : undefined,
    ));

  const found = rows.find(
    (row) => row.category.name.trim().toLowerCase() === trimmedLower,
  );
  return found ? mapCategory(found.category, found.hexColor) : null;
}

export async function hasSubcategories(
  db: DbContext,
  parentId: string,
): Promise<boolean> {
  const child = await db
    .select({ id: categories.id })
    .from(categories)
    .where(eq(categories.parentId, parentId))
    .limit(1);

  return child.length > 0;
}

export async function insertCategory(
  db: DbContext,
  input: CategoryInput & { id: string; isSystem?: boolean },
): Promise<Category> {
  const now = new Date();
  const resolvedHexColorsId =
    input.hexColorsId ??
    (input.color
      ? input.color.startsWith("color_")
        ? input.color
        : `color_${input.color}`
      : "color_slate");

  const record: typeof categories.$inferInsert = {
    id: input.id,
    name: input.name.trim(),
    type: input.type,
    hexColorsId: resolvedHexColorsId,
    icon: input.icon ?? "tag",
    parentId: input.parentId ?? null,
    isSystem: input.isSystem ?? false,
    sortOrder: input.sortOrder ?? 0,
    createdAt: now,
    updatedAt: now,
  };

  await db.insert(categories).values(record);
  const created = selectCategoryWithHex(db, input.id);
  return created
    ? mapCategory(created.category, created.hexColor)
    : mapCategory(record as typeof categories.$inferSelect);
}

export async function updateCategory(
  db: DbContext,
  id: string,
  input: Partial<CategoryInput>,
): Promise<Category | null> {
  const existing = await getCategoryById(db, id);
  if (!existing) return null;

  const now = new Date();
  const updates: Partial<typeof categories.$inferInsert> = {
    updatedAt: now,
  };

  if (input.name !== undefined) {
    updates.name = input.name.trim();
  }
  if (input.type !== undefined) {
    updates.type = input.type;
  }
  if (input.hexColorsId !== undefined) {
    updates.hexColorsId = input.hexColorsId;
  } else if (input.color !== undefined) {
    updates.hexColorsId = input.color
      ? input.color.startsWith("color_")
        ? input.color
        : `color_${input.color}`
      : null;
  }
  if (input.icon !== undefined) {
    updates.icon = input.icon;
  }
  if (input.parentId !== undefined) {
    updates.parentId = input.parentId;
  }
  if (input.sortOrder !== undefined) {
    updates.sortOrder = input.sortOrder;
  }

  await db.update(categories).set(updates).where(eq(categories.id, id));
  return getCategoryById(db, id);
}

export async function deleteCategory(
  db: DbContext,
  id: string,
): Promise<boolean> {
  const existing = await getCategoryById(db, id);
  if (!existing || isProtectedCategoryId(existing.id)) {
    return false;
  }

  await db.delete(categories).where(eq(categories.id, id));
  return true;
}

export function hasAnyCategories(context: DbContext): boolean {
  return Boolean(context.select({ id: categories.id }).from(categories).limit(1).get());
}

export function deleteNonSystemCategoryRecords(db: DbContext): void {
  db.update(categories)
    .set({ parentId: null, updatedAt: new Date() })
    .where(eq(categories.isSystem, false))
    .run();
  db.delete(categories).where(eq(categories.isSystem, false)).run();
}

export function insertCategoryPreset(
  db: DbContext,
  cat: CategoryInput & { id: string; isSystem: boolean },
  sortOrder: number,
  now = new Date(),
): void {
  db
    .insert(categories)
    .values({
      id: cat.id,
      name: cat.name,
      type: cat.type,
      hexColorsId: cat.hexColorsId ?? (cat.color ? `color_${cat.color}` : "color_slate"),
      icon: cat.icon ?? "tag",
      parentId: cat.parentId ?? null,
      isSystem: cat.isSystem,
      sortOrder,
      createdAt: now,
      updatedAt: now,
    })
    .onConflictDoNothing()
    .run();
}

export function detachCustomChildrenFromPresetGroups(
  db: DbContext,
  parentIds: string[],
  presetIds: string[],
): void {
  if (parentIds.length === 0 || presetIds.length === 0) return;

  db
    .update(categories)
    .set({ parentId: null, updatedAt: new Date() })
    .where(
      and(
        inArray(categories.parentId, parentIds),
        notInArray(categories.id, presetIds),
      ),
    )
    .run();
}

export function deleteCategoryPresetData(
  db: DbContext,
  id: string,
): void {
  db.delete(categories).where(eq(categories.id, id)).run();
}

export async function reorderCategoriesInDb(
  db: DbContext,
  orderedIds: string[],
): Promise<void> {
  await db.transaction(async (tx) => {
    const now = new Date();
    for (let i = 0; i < orderedIds.length; i++) {
      const id = orderedIds[i];
      await tx
        .update(categories)
        .set({ sortOrder: i, updatedAt: now })
        .where(eq(categories.id, id));
    }
  });
}

export async function getNextCategorySortOrder(
  db: DbContext,
  type: CategoryType,
  parentId?: string | null,
): Promise<number> {
  if (parentId) {
    const rows = await db
      .select({ sortOrder: categories.sortOrder })
      .from(categories)
      .where(eq(categories.parentId, parentId));

    if (rows.length === 0) return 0;
    const max = Math.max(...rows.map((r) => r.sortOrder ?? 0), -1);
    return max + 1;
  }

  const rows = await db
    .select({
      id: categories.id,
      sortOrder: categories.sortOrder,
    })
    .from(categories)
    .where(and(eq(categories.type, type), isNull(categories.parentId)));

  const othersCategory = rows.find((r) => isProtectedCategoryId(r.id));
  const nonOtherRows = rows.filter((r) => !isProtectedCategoryId(r.id));

  const maxNonOther =
    nonOtherRows.length > 0
      ? Math.max(...nonOtherRows.map((r) => r.sortOrder ?? 0), -1)
      : -1;

  const newGroupSortOrder = maxNonOther + 1;

  if (othersCategory) {
    const othersNewSortOrder = newGroupSortOrder + 1;
    await db
      .update(categories)
      .set({ sortOrder: othersNewSortOrder, updatedAt: new Date() })
      .where(eq(categories.id, othersCategory.id));
  }

  return newGroupSortOrder;
}

export interface SearchCategoryRow {
  id: string;
  name: string;
  type: CategoryType;
}

/** Bounded read-only search projection for Global Search. */
export function findSearchCategoryRows(
  term: string,
  limit: number = 8,
  context: DbContext = defaultDb,
): SearchCategoryRow[] {
  const rows = context
    .select({
      id: categories.id,
      name: categories.name,
      type: categories.type,
    })
    .from(categories)
    .where(sql`lower(${categories.name}) LIKE ${term} ESCAPE '\\'`)
    .orderBy(asc(categories.sortOrder), asc(categories.name), asc(categories.id))
    .limit(limit)
    .all();

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    type: row.type as CategoryType,
  }));
}
