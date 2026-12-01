import { and, asc, eq, ne, sql } from "drizzle-orm";
import { db, type DbContext } from "@/infrastructure/database/client";
import { accounts, pockets } from "@/infrastructure/database/schema";
import type { NewPocket, Pocket } from "@/modules/accounts/types/account.types";

export function listPockets(context: DbContext = db): Pocket[] {
  return context.select().from(pockets)
    .orderBy(asc(pockets.accountId), asc(pockets.sortOrder), asc(pockets.name)).all();
}

export function listPocketsForAccount(accountId: string, context: DbContext = db): Pocket[] {
  return context.select().from(pockets).where(eq(pockets.accountId, accountId))
    .orderBy(asc(pockets.sortOrder), asc(pockets.name), asc(pockets.id)).all();
}

export function findPocketById(id: string, context: DbContext = db): Pocket | null {
  return context.select().from(pockets).where(eq(pockets.id, id)).get() ?? null;
}

export function findPocketByName(
  accountId: string,
  name: string,
  excludingId?: string,
  context: DbContext = db,
): Pocket | null {
  const conditions = [
    eq(pockets.accountId, accountId),
    sql`lower(${pockets.name}) = ${name.trim().toLowerCase()}`,
  ];
  if (excludingId) conditions.push(ne(pockets.id, excludingId));
  return context.select().from(pockets).where(and(...conditions)).get() ?? null;
}

export function insertPocket(value: NewPocket, context: DbContext = db): void {
  context.insert(pockets).values(value).run();
}

export function updatePocketRecord(
  id: string,
  values: Partial<Omit<NewPocket, "id" | "accountId" | "createdAt">>,
  context: DbContext = db,
): void {
  context.update(pockets).set(values).where(eq(pockets.id, id)).run();
}

export function newPocketRecordId(context: DbContext = db): string {
  return context.get<{ id: string }>(sql`SELECT lower(hex(randomblob(16))) AS id`)!.id;
}

export function deletePocketsForAccount(
  accountId: string,
  context: DbContext = db,
): void {
  context.delete(pockets).where(eq(pockets.accountId, accountId)).run();
}

export function deletePocketRecord(id: string, context: DbContext = db): void {
  context.delete(pockets).where(eq(pockets.id, id)).run();
}

export interface SearchPocketRow {
  id: string;
  accountId: string;
  name: string;
  accountName: string | null;
}

/** Bounded read-only search projection for Global Search (skips pocket balance scans). */
export function findSearchPocketRows(
  term: string,
  limit: number = 8,
  context: DbContext = db,
): SearchPocketRow[] {
  return context
    .select({
      id: pockets.id,
      accountId: pockets.accountId,
      name: pockets.name,
      accountName: accounts.name,
    })
    .from(pockets)
    .leftJoin(accounts, eq(pockets.accountId, accounts.id))
    .where(sql`lower(${pockets.name}) LIKE ${term} ESCAPE '\\'`)
    .orderBy(asc(pockets.accountId), asc(pockets.sortOrder), asc(pockets.name), asc(pockets.id))
    .limit(limit)
    .all();
}
