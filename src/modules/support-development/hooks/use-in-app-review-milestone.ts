import { useCallback, useEffect, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";

import { useExperiencePreferences } from "@/modules/settings";

import { isInAppReviewMilestoneEligible } from "../services/in-app-review-milestone-eligibility.service";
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

  const readEligibility = useCallback(() => {
    return isInAppReviewMilestoneEligible({ enabled });
  }, [enabled, experience]);

  useFocusEffect(
    useCallback(() => {
      let timer: ReturnType<typeof setTimeout> | undefined;

      if (!readEligibility()) {
        setVisible(false);
        return () => {
          if (timer) {
            clearTimeout(timer);
          }
          setVisible(false);
        };
      }

      timer = setTimeout(() => {
        if (readEligibility()) {
          setVisible(true);
        }
      }, 800);

      return () => {
        if (timer) {
          clearTimeout(timer);
        }
        setVisible(false);
      };
    }, [readEligibility]),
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