import type { DbContext } from "@/infrastructure/database/client";
import { db } from "@/infrastructure/database/client";
import { findTransactionListItemById } from "../repositories/transactions.repository";
import type { TransactionListItem } from "../types/transaction.types";

export interface GetTransactionByIdOptions {
  includeBalances?: boolean;
}

export function getTransactionById(
  id: string,
  options: GetTransactionByIdOptions = {},
  context: DbContext = db,
): TransactionListItem | null {
  return findTransactionListItemById(id, context, options);
}
