import type { PropsWithChildren } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { DeviceEventEmitter } from "react-native";

import {
  getActiveModalCount,
  subscribeActiveModalCount,
} from "@/hooks/use-active-modal-tracker";
import { useWorkspace } from "@/modules/onboarding";
import { useAppLock } from "@/modules/security";
import { isPromptDismissed, setPromptDismissed } from "@/modules/settings";
import { useProStatus, ProPaywallModal } from "@/modules/pro";
import { hasReviewMilestoneActivityThreshold } from "@/modules/transactions";
import { isVersionHistoryPending, subscribeToVersionHistory } from "@/modules/version-history";
import { scheduleAfterPaint } from "@/utils/schedule-after-paint";
import {
  DEVELOPER_MESSAGE_PAYWALL_HANDOFF_DELAY_MS,
  MIN_TRANSACTIONS_FOR_DEVELOPER_MESSAGE,
} from "../constants/developer-message.constants";
import { DeveloperMessageModal } from "./developer-message-modal";

interface DeveloperMessageGateModalProps {
  onClose: () => void;
  onOpenPro: () => void;
}

function DeveloperMessageGateModal({
  onClose,
  onOpenPro,
}: DeveloperMessageGateModalProps) {
  const { isPro } = useProStatus();

  return (
    <DeveloperMessageModal
      isPro={isPro}
      onClose={onClose}
      onOpenPro={onOpenPro}
      visible
    />
  );
}

export function DeveloperMessageGate({ children }: PropsWithChildren) {
  const { state } = useWorkspace();
  const { isLocked, isReady } = useAppLock();
  const [isDismissed, setIsDismissed] = useState(() => {
    try {
      return isPromptDismissed("developerMessageSeen");
    } catch {
      return false;
    }
  });
  const [visible, setVisible] = useState(false);
  const [isPaywallOpen, setIsPaywallOpen] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancelAfterPaintRef = useRef<(() => void) | null>(null);
  const paywallTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dismissedInSessionRef = useRef(isDismissed);
  const isVisibleRef = useRef(false);
  const isPaywallOpenRef = useRef(false);
  const isLockedRef = useRef(isLocked);
  isLockedRef.current = isLocked;

  const shouldMonitorEligibility =
    !isDismissed &&
    isReady &&
    !isLocked &&
    state.status === "completed" &&
    state.mode === "personal";

  const clearTimer = useCallback(() => {
    if (cancelAfterPaintRef.current) {
      cancelAfterPaintRef.current();
      cancelAfterPaintRef.current = null;
    }
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const clearPaywallTimer = useCallback(() => {
    if (paywallTimerRef.current) {
      clearTimeout(paywallTimerRef.current);
      paywallTimerRef.current = null;
    }
  }, []);

  const checkEligibility = useCallback(() => {
    clearTimer();
    if (
      dismissedInSessionRef.current ||
      isVisibleRef.current ||
      isPaywallOpenRef.current
    ) {
      return;
    }
    if (!shouldMonitorEligibility) return;
    if (isPromptDismissed("developerMessageSeen")) {
      dismissedInSessionRef.current = true;
      setIsDismissed(true);
      return;
    }
    if (getActiveModalCount() > 0) return;
    if (isVersionHistoryPending()) return;

    cancelAfterPaintRef.current = scheduleAfterPaint(() => {
      cancelAfterPaintRef.current = null;
      if (
        dismissedInSessionRef.current ||
        isVisibleRef.current ||
        isPaywallOpenRef.current ||
        isLockedRef.current ||
        getActiveModalCount() > 0 ||
        isPromptDismissed("developerMessageSeen") ||
        isVersionHistoryPending()
      ) {
        return;
      }

      try {
        if (
          hasReviewMilestoneActivityThreshold(
            MIN_TRANSACTIONS_FOR_DEVELOPER_MESSAGE,
          )
        ) {
          // Delay to allow any active modal/screen to settle
          timerRef.current = setTimeout(() => {
            timerRef.current = null;
            if (
              dismissedInSessionRef.current ||
              isVisibleRef.current ||
              isPaywallOpenRef.current ||
              isLockedRef.current ||
              getActiveModalCount() > 0
            ) {
              return;
            }
            isVisibleRef.current = true;
            setVisible(true);
          }, 750);
        }
      } catch {
        // Ignore during initial SQLite migration or load
      }
    });
  }, [clearTimer, shouldMonitorEligibility]);

  useEffect(() => {
    if (!shouldMonitorEligibility) {
      clearTimer();
      return;
    }
    checkEligibility();
    return clearTimer;
  }, [checkEligibility, clearTimer, shouldMonitorEligibility]);

  useEffect(() => {
    if (isLocked) {
      clearPaywallTimer();
    }
    return clearPaywallTimer;
  }, [clearPaywallTimer, isLocked]);

  useEffect(() => {
    if (!shouldMonitorEligibility) return;
    const unsubActiveModals = subscribeActiveModalCount((count) => {
      if (count > 0) {
        clearTimer();
      } else {
        checkEligibility();
      }
    });
    return unsubActiveModals;
  }, [checkEligibility, clearTimer, shouldMonitorEligibility]);

  useEffect(() => {
    if (!shouldMonitorEligibility) return;
    const unsubVersionHistory = subscribeToVersionHistory(() => {
      checkEligibility();
    });
    return unsubVersionHistory;
  }, [checkEligibility, shouldMonitorEligibility]);

  useEffect(() => {
    if (!shouldMonitorEligibility) return;
    const sub = DeviceEventEmitter.addListener(
      "FINANCE_APP_TRANSACTION_MUTATED",
      () => {
        checkEligibility();
      },
    );
    return () => {
      sub.remove();
      clearTimer();
    };
  }, [checkEligibility, clearTimer, shouldMonitorEligibility]);

  const handleClose = useCallback(() => {
    dismissedInSessionRef.current = true;
    isVisibleRef.current = false;
    clearTimer();
    setIsDismissed(true);
    setVisible(false);
    try {
      setPromptDismissed("developerMessageSeen", true);
    } catch {
      // Keep dismissed in-session even if SQLite persistence fails
    }
  }, [clearTimer]);

  const handleOpenPro = useCallback(() => {
    clearPaywallTimer();
    paywallTimerRef.current = setTimeout(() => {
      paywallTimerRef.current = null;
      if (!isLockedRef.current) {
        isPaywallOpenRef.current = true;
        setIsPaywallOpen(true);
      }
    }, DEVELOPER_MESSAGE_PAYWALL_HANDOFF_DELAY_MS);
  }, [clearPaywallTimer]);

  const handleClosePaywall = useCallback(() => {
    clearPaywallTimer();
    isPaywallOpenRef.current = false;
    setIsPaywallOpen(false);
  }, [clearPaywallTimer]);

  const isModalVisible = visible && !isLocked;

  return (
    <>
      {children}
      {isModalVisible ? (
        <DeveloperMessageGateModal
          onClose={handleClose}
          onOpenPro={handleOpenPro}
        />
      ) : null}
      <ProPaywallModal
        onClose={handleClosePaywall}
        visible={isPaywallOpen && !isLocked}
      />
    </>
  );
}
