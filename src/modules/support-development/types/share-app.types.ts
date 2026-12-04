export type ShareAppOutcome = "shared" | "cancelled" | "unavailable" | "failed";

export interface ShareAppResult {
  outcome: ShareAppOutcome;
  listingUrl: string;
}