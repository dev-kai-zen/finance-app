import { addCategoryKeyword } from "../repositories/chat-knowledge.repository";
import { upsertMerchant } from "../repositories/merchants.repository";

/** Persists merchant default category and a category keyword after a ledger save. */
export async function teachMerchantCategoryLearning(
  merchantName: string,
  categoryId: string,
): Promise<void> {
  await upsertMerchant(merchantName, categoryId);
  await addCategoryKeyword(categoryId, merchantName);
}