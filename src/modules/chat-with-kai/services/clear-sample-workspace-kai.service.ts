import { db, type DbContext } from "@/infrastructure/database/client";
import {
  accountKeywords,
  actionKeywords,
  categoryKeywords,
  merchantKeywords,
  merchants,
} from "@/infrastructure/database/schema";
import { replaceActionKeywordsWithDefaults } from "../repositories/action-keywords.repository";
import { invalidateChatKeywordsCache } from "../utils/chat-keywords-cache";
import { resetChatSession } from "../utils/chat-session-store";

/**
 * Discards practice Kai vocabulary when leaving the sample workspace (Option A:
 * practice records do not carry into personal setup).
 */
export function clearKaiKnowledgeForSampleWorkspace(
  context: DbContext = db,
): void {
  context.transaction((tx) => {
    tx.delete(merchantKeywords).run();
    tx.delete(merchants).run();
    tx.delete(categoryKeywords).run();
    tx.delete(accountKeywords).run();
    replaceActionKeywordsWithDefaults(tx);
  });
  invalidateChatKeywordsCache();
}

/** Clears the in-memory shared Chat transcript after sample workspace teardown. */
export function resetChatSessionAfterSampleWorkspaceExit(): void {
  resetChatSession();
}