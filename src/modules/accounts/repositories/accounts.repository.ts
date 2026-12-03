import { asc, count, eq, sql } from "drizzle-orm";
import { db, type DbContext } from "@/infrastructure/database/client";
import {
  accounts,
  accountTypes,
  creditCardDetails,
} from "@/infrastructure/database/schema";
import type { Account, AccountListItem, NewAccount } from "@/modules/accounts/types/account.types";

export function listAccounts(context: DbContext = db): AccountListItem[] {
  const rows = context.select({
    account: accounts,
    accountType: accountTypes,
    creditCardDetails,
  }).from(accounts)
    .leftJoin(accountTypes, eq(accounts.accountTypeId, accountTypes.id))
    .leftJoin(creditCardDetails, eq(accounts.id, creditCardDetails.accountId))
    .orderBy(asc(accounts.sortOrder), asc(accounts.name), asc(accounts.id)).all();

  return rows.map(({ account, accountType, creditCardDetails }) => ({
    ...account,
    accountType,
    creditCardDetails,
    currentBalanceMinorUnits: account.openingBalanceMinorUnits,
  }));
}
export function findAccountById(id: string, context: DbContext = db) {
  return context.select().from(accounts).where(eq(accounts.id, id)).get() ?? null;
}
export function findAccountsByAccountTypeId(accountTypeId: string, context: DbContext = db): Account[] {
  return context.select().from(accounts).where(eq(accounts.accountTypeId, accountTypeId))
    .orderBy(asc(accounts.sortOrder), asc(accounts.name), asc(accounts.id)).all();
}
export function insertAccount(value: NewAccount, context: DbContext = db) {
  context.insert(accounts).values(value).run();
}
export function updateAccountRecord(id: string, values: Partial<Omit<NewAccount, "id" | "createdAt">>, context: DbContext = db) {
  context.update(accounts).set(values).where(eq(accounts.id, id)).run();
}
export function deleteAccountRecord(id: string, context: DbContext = db): void {
  context.delete(accounts).where(eq(accounts.id, id)).run();
}
export function deleteAllAccountRecords(context: DbContext = db): void {
  context.delete(accounts).run();
}

export interface SearchAccountRow {
  id: string;
  name: string;
  currencyCode: string;
  accountTypeName: string | null;
}

/** Bounded read-only search projection for Global Search (skips balance & credit-card scans). */
export function findSearchAccountRows(
  term: string,
  limit: number = 8,
  context: DbContext = db,
): SearchAccountRow[] {
  return context
    .select({
      id: accounts.id,
      name: accounts.name,
      currencyCode: accounts.currencyCode,
      accountTypeName: accountTypes.name,
    })
    .from(accounts)
    .leftJoin(accountTypes, eq(accounts.accountTypeId, accountTypes.id))
    .where(
      sql`(
        lower(${accounts.name}) LIKE ${term} ESCAPE '\\'
        OR lower(coalesce(${accountTypes.name}, '')) LIKE ${term} ESCAPE '\\'
      )`,
    )
    .orderBy(asc(accounts.sortOrder), asc(accounts.name), asc(accounts.id))
    .limit(limit)
    .all();
}
export function reassignAccountsType(fromAccountTypeId: string, toAccountTypeId: string, updatedAt = new Date(), context: DbContext = db): void {
  context.update(accounts).set({ accountTypeId: toAccountTypeId, updatedAt })
    .where(eq(accounts.accountTypeId, fromAccountTypeId)).run();
}
/** SQLite supplies random IDs without an additional platform dependency. */
export function newAccountRecordId(context: DbContext = db): string {
  return context.get<{ id: string }>(sql`SELECT lower(hex(randomblob(16))) AS id`)!.id;
}

export function countWorkspaceAccounts(context: DbContext = db): number {
  const row = context.select({ total: count() }).from(accounts).get();
  return Number(row?.total ?? 0);
}

export function hasAnyAccountRecord(context: DbContext = db): boolean {
  const row = context
    .select({ id: accounts.id })
    .from(accounts)
    .limit(1)
    .get();
  return Boolean(row);
}

export function findFirstActiveAccountId(
  context: DbContext = db,
): string | null {
  const row = context
    .select({ id: accounts.id })
    .from(accounts)
    .where(eq(accounts.isArchived, false))
    .orderBy(asc(accounts.sortOrder), asc(accounts.name), asc(accounts.id))
    .limit(1)
    .get();
  return row?.id ?? null;
}

export function countAccountsByCurrencyCode(
  currencyCode: string,
  context: DbContext = db,
): number {
  const normalized = currencyCode.trim().toUpperCase();
  const row = context
    .select({ total: count() })
    .from(accounts)
    .where(eq(accounts.currencyCode, normalized))
    .get();
  return Number(row?.total ?? 0);
}

export function listAccountCurrencyCodes(context: DbContext = db): Set<string> {
  const rows = context
    .selectDistinct({ code: accounts.currencyCode })
    .from(accounts)
    .all();
  const codes = new Set<string>();
  for (const row of rows) {
    const normalized = row.code.trim().toUpperCase();
    if (normalized) codes.add(normalized);
  }
  return codes;
}
