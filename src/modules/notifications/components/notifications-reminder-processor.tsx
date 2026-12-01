import { useEffect } from "react";
import { AppState, Platform } from "react-native";
import { useRouter } from "expo-router";
import { addDatabaseChangeListener } from "expo-sqlite";
import { subscribeToLanguagePreference } from "@/infrastructure/localization";
import { subscribeToProStatus } from "@/modules/pro";
import { scheduleAfterInteractions } from "@/utils/schedule-after-interactions";
import {
  getReminderDomainsForTable,
  invalidateReminderDomains,
  syncAllReminders,
} from "../services/sync-all-reminders.service";
import {
  consumeInitialNotificationResponse,
  subscribeToNotificationResponses,
} from "../services/notification-navigation.service";

export function NotificationsReminderProcessor() {
  const router = useRouter();

  useEffect(() => {
    let isUnmounted = false;
    const cancelInitial = scheduleAfterInteractions(() => syncAllReminders());
    let resumeTimer: ReturnType<typeof setTimeout> | null = null;
    let cancelResumeSchedule: (() => void) | null = null;

    const handleNavigate = (route: string) => {
      if (isUnmounted) return;
      try {
        router.push(route as any);
      } catch (error) {
        console.warn("[Notifications] Failed to navigate on notification tap:", error);
      }
    };

    const appStateSub = AppState.addEventListener("change", (nextState) => {
      if (nextState === "active") {
        if (resumeTimer) clearTimeout(resumeTimer);
        resumeTimer = setTimeout(() => {
          cancelResumeSchedule = scheduleAfterInteractions(() => syncAllReminders());
        }, 1500);
      } else {
        if (resumeTimer) {
          clearTimeout(resumeTimer);
          resumeTimer = null;
        }
        if (cancelResumeSchedule) {
          cancelResumeSchedule();
          cancelResumeSchedule = null;
        }
      }
    });

    // Listen for local SQLite obligation changes and coalesce into domain-scoped rebuilds.
    // Never runs SQLite reads inside the synchronous SQLite update hook.
    const dbChangeSub =
      Platform.OS === "ios" || Platform.OS === "android"
        ? addDatabaseChangeListener((event) => {
            const domains = getReminderDomainsForTable(event.tableName);
            if (!domains) {
              return;
            }
            invalidateReminderDomains(domains);
          })
        : null;

    // Re-sync channels and scheduled reminders whenever the user changes app language
    const unsubscribeLanguage = subscribeToLanguagePreference(() => {
      void syncAllReminders();
    });

    // Re-sync reminders immediately when Pro entitlement changes (cancel Pro alarms on downgrade)
    const unsubscribePro = subscribeToProStatus(() => {
      void syncAllReminders();
    });

    // 3. Handle warm notification response taps and consume any pending cold-start tap once
    // routing, database, onboarding, and app-lock gates have mounted this processor.
    const unsubscribeResponses = subscribeToNotificationResponses(handleNavigate);
    const cancelInitialResponse = scheduleAfterInteractions(() => {
      void consumeInitialNotificationResponse(handleNavigate, {
        isCancelled: () => isUnmounted,
      });
    });

    return () => {
      isUnmounted = true;
      cancelInitial();
      cancelInitialResponse();
      if (resumeTimer) clearTimeout(resumeTimer);
      if (cancelResumeSchedule) cancelResumeSchedule();
      appStateSub.remove();
      dbChangeSub?.remove();
      unsubscribeLanguage();
      unsubscribePro();
      unsubscribeResponses();
    };
  }, [router]);

  return null;
}
