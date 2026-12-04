import { isPromptDismissed, getInAppReviewLastPromptedTimestamp } from "@/modules/settings";
import { isPersonalWorkspace } from "@/modules/onboarding";
import { hasReviewMilestoneActivityThreshold } from "@/modules/transactions";

import {
  MIN_TRANSACTIONS_FOR_REVIEW_PROMPT,
  REVIEW_PROMPT_COOLDOWN_MS,
} from "../constants/support-development.constants";

export interface InAppReviewMilestoneEligibilityInput {
  enabled: boolean;
  nowMs?: number;
}

export function isInAppReviewCooldownActive(
  lastPromptedMs: number | null,
  nowMs: number,
  cooldownMs: number = REVIEW_PROMPT_COOLDOWN_MS,
): boolean {
  return (
    lastPromptedMs != null && nowMs - lastPromptedMs < cooldownMs
  );
}

export function isInAppReviewMilestonePolicyEligible({
  enabled,
  nowMs = Date.now(),
}: InAppReviewMilestoneEligibilityInput): boolean {
  if (!enabled) {
    return false;
  }
  if (isPromptDismissed("inAppReview10MilestoneDismissed")) {
    return false;
  }
  if (
    isInAppReviewCooldownActive(
      getInAppReviewLastPromptedTimestamp(),
      nowMs,
    )
  ) {
    return false;
  }
  if (!isPersonalWorkspace()) {
    return false;
  }

  return true;
}

export function isInAppReviewMilestoneEligible(
  input: InAppReviewMilestoneEligibilityInput,
): boolean {
  if (!isInAppReviewMilestonePolicyEligible(input)) {
    return false;
  }

  try {
    return hasReviewMilestoneActivityThreshold(
      MIN_TRANSACTIONS_FOR_REVIEW_PROMPT,
    );
  } catch {
    return false;
  }
}