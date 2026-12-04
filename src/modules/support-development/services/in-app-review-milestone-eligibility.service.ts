import { isPersonalWorkspace } from "@/modules/onboarding";
import { getTransactionCount } from "@/modules/transactions";

import { MIN_TRANSACTIONS_FOR_REVIEW_PROMPT } from "../constants/support-development.constants";

export interface InAppReviewMilestoneEligibilityInput {
  enabled: boolean;
  isPostponedInSession: boolean;
  isPromptDismissed: boolean;
}

export function isInAppReviewMilestoneEligible({
  enabled,
  isPostponedInSession,
  isPromptDismissed,
}: InAppReviewMilestoneEligibilityInput): boolean {
  if (!enabled) {
    return false;
  }
  if (isPostponedInSession) {
    return false;
  }
  if (isPromptDismissed) {
    return false;
  }
  if (!isPersonalWorkspace()) {
    return false;
  }

  try {
    return getTransactionCount() >= MIN_TRANSACTIONS_FOR_REVIEW_PROMPT;
  } catch {
    return false;
  }
}