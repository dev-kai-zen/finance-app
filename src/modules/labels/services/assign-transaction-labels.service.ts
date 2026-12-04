import { db, type DbContext } from "@/infrastructure/database/client";
import { setTransactionLabels } from "../repositories/transaction-labels.repository";

export function assignTransactionLabels(
  transactionId: string,
  labelIds: string[],
  context: DbContext = db,
): void {
  const assign = (tx: DbContext) => {
    setTransactionLabels(transactionId, labelIds, tx);
  };
  if (context === db) {
    db.transaction((tx) => assign(tx));
  } else {
    assign(context);
  }
}
