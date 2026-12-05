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

export function DeveloperMessageGate({ children }: PropsWithChildren) {
  const { state } = useWorkspace();
  const { isPro } = useProStatus();
  const { isLocked, isReady } = useAppLock();
  const [visible, setVisible] = useState(false);
  const [isPaywallOpen, setIsPaywallOpen] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancelAfterPaintRef = useRef<(() => void) | null>(null);
  const paywallTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dismissedInSessionRef = useRef(false);
  const isVisibleRef = useRef(false);
  const isPaywallOpenRef = useRef(false);
  const isLockedRef = useRef(isLocked);
  isLockedRef.current = isLocked;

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
    if (!isReady || isLocked) return;
    if (state.status !== "completed") return;
    if (state.mode !== "personal") return;
    if (isPromptDismissed("developerMessageSeen")) {
      dismissedInSessionRef.current = true;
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
  }, [clearTimer, isReady, isLocked, state.status, state.mode]);

  useEffect(() => {
    checkEligibility();
    return clearTimer;
  }, [checkEligibility, clearTimer]);

  useEffect(() => {
    if (isLocked) {
      clearPaywallTimer();
    }
    return clearPaywallTimer;
  }, [clearPaywallTimer, isLocked]);

  useEffect(() => {
    const unsubActiveModals = subscribeActiveModalCount((count) => {
      if (count > 0) {
        clearTimer();
      } else {
        checkEligibility();
      }
    });
    return unsubActiveModals;
  }, [checkEligibility, clearTimer]);

  useEffect(() => {
    const unsubVersionHistory = subscribeToVersionHistory(() => {
      checkEligibility();
    });
    return unsubVersionHistory;
  }, [checkEligibility]);

  useEffect(() => {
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
  }, [checkEligibility, clearTimer]);

  const handleClose = useCallback(() => {
    dismissedInSessionRef.current = true;
    isVisibleRef.current = false;
    clearTimer();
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

  return (
    <>
      {children}
      <DeveloperMessageModal
        isPro={isPro}
        onClose={handleClose}
        onOpenPro={handleOpenPro}
        visible={visible && !isLocked}
      />
      <ProPaywallModal
        onClose={handleClosePaywall}
        visible={isPaywallOpen && !isLocked}
      />
    </>
  );
}
