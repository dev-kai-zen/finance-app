/**
 * Masks currency-like numeric fragments in free-form chat copy when Privacy Mode is on.
 */
export function maskChatPrivacyText(text: string, isPrivate: boolean): string {
  if (!isPrivate) {
    return text;
  }
  return text
    .replace(
      /(?:(?:₱|\$|€|£|¥)|PHP|USD|EUR|GBP|JPY)\s*[\d,.]+(?:\.\d+)?/gi,
      "••••••",
    )
    .replace(/\b\d[\d,.]*(?:\.\d+)?\b/g, "••••••");
}