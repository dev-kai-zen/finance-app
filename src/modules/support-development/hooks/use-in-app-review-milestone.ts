import { useCallback, useEffect, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";

import { hasReviewMilestoneActivityThreshold } from "@/modules/transactions";
import { useExperiencePreferences } from "@/modules/settings";
import { scheduleAfterPaint } from "@/utils/schedule-after-paint";

import { MIN_TRANSACTIONS_FOR_REVIEW_PROMPT } from "../constants/support-development.constants";
import { isInAppReviewMilestonePolicyEligible } from "../services/in-app-review-milestone-eligibility.service";
import { launchStoreReviewWithRecovery } from "../services/launch-store-review-with-recovery.service";

interface UseInAppReviewMilestoneOptions {
  enabled?: boolean;
}

export function useInAppReviewMilestone({
  enabled = true,
}: UseInAppReviewMilestoneOptions = {}) {
  const experience = useExperiencePreferences();
  const [visible, setVisible] = useState(false);
  const isRateNowInFlight = useRef(false);

  const readPolicyEligibility = useCallback(() => {
    return isInAppReviewMilestonePolicyEligible({ enabled });
  }, [enabled, experience]);

  const meetsActivityThreshold = useCallback(() => {
    try {
      return hasReviewMilestoneActivityThreshold(
        MIN_TRANSACTIONS_FOR_REVIEW_PROMPT,
      );
    } catch {
      return false;
    }
  }, []);

  const readEligibility = useCallback(() => {
    return readPolicyEligibility() && meetsActivityThreshold();
  }, [readPolicyEligibility, meetsActivityThreshold]);

  useFocusEffect(
    useCallback(() => {
      let timer: ReturnType<typeof setTimeout> | undefined;
      let cancelled = false;

      if (!readPolicyEligibility()) {
        setVisible(false);
        return () => {
          if (timer) {
            clearTimeout(timer);
          }
          setVisible(false);
        };
      }

      const cancelDeferred = scheduleAfterPaint(() => {
        if (cancelled) {
          return;
        }
        if (!readEligibility()) {
          setVisible(false);
          return;
        }

        timer = setTimeout(() => {
          if (cancelled) {
            return;
          }
          if (readEligibility()) {
            setVisible(true);
          }
        }, 800);
      });

      return () => {
        cancelled = true;
        cancelDeferred();
        if (timer) {
          clearTimeout(timer);
        }
        setVisible(false);
      };
    }, [readEligibility, readPolicyEligibility]),
  );

  useEffect(() => {
    if (visible && !readEligibility()) {
      setVisible(false);
    }
  }, [readEligibility, visible]);

  const handleRateNow = useCallback(async () => {
    if (isRateNowInFlight.current) {
      return;
    }
    isRateNowInFlight.current = true;
    setVisible(false);

    try {
      const result = await launchStoreReviewWithRecovery();
      if (result.success) {
        experience.dismissPrompt("inAppReview10MilestoneDismissed");
      }
    } finally {
      isRateNowInFlight.current = false;
    }
  }, [experience]);

  const handleMaybeLater = useCallback(() => {
    setVisible(false);
    experience.postponeInAppReviewMilestone();
  }, [experience]);

  const handleNeverAskAgain = useCallback(() => {
    setVisible(false);
    experience.dismissPrompt("inAppReview10MilestoneDismissed");
  }, [experience]);

  return {
    isReviewModalVisible: visible,
    handleRateNow,
    handleMaybeLater,
    handleNeverAskAgain,
  };
}