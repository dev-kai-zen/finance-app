export function isBannerAdEligible(input: {
  isPro: boolean;
  isProStatusLoading: boolean;
  platformOs: string;
}): boolean {
  if (input.platformOs === "web") {
    return false;
  }
  if (input.isProStatusLoading) {
    return false;
  }
  if (input.isPro) {
    return false;
  }
  return true;
}