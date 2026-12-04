import { db, type DbContext } from "@/infrastructure/database/client";
import { seedDefaultActionKeywordsIfEmpty } from "../repositories/action-keywords.repository";
import { seedDefaultChatKnowledgeIfEmpty } from "../repositories/chat-knowledge.repository";
import { seedDefaultMerchantsIfEmpty } from "../repositories/merchants.repository";

/**
 * One-shot cold-start seed for all Kai Knowledge tables. Ordinary map/list reads
 * must not call this; Chat and the Knowledge modal own initialization.
 */
export async function ensureDefaultChatKnowledgeSeeded(
  client: DbContext = db,
): Promise<void> {
  await Promise.all([
    seedDefaultChatKnowledgeIfEmpty(client),
    seedDefaultActionKeywordsIfEmpty(client),
    seedDefaultMerchantsIfEmpty(client),
  ]);
}