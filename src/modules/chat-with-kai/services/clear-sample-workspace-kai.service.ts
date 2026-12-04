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

function clearKaiKnowledgeInContext(client: DbContext): void {
  client.delete(merchantKeywords).run();
  client.delete(merchants).run();
  client.delete(categoryKeywords).run();
  client.delete(accountKeywords).run();
  replaceActionKeywordsWithDefaults(client);
}

/**
 * Discards practice Kai vocabulary when leaving the sample workspace (Option A:
 * practice records do not carry into personal setup).
 */
export function clearKaiKnowledgeForSampleWorkspace(
  context: DbContext = db,
): void {
  if (context === db) {
    db.transaction((tx) => {
      clearKaiKnowledgeInContext(tx);
    });
  } else {
    clearKaiKnowledgeInContext(context);
  }
  invalidateChatKeywordsCache();
}

/** Clears the in-memory shared Chat transcript after sample workspace teardown. */
export function resetChatSessionAfterSampleWorkspaceExit(): void {
  resetChatSession();
}