import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import type { NotificationPayloadData } from "../types/notification.types";

export const ALLOWED_NOTIFICATION_ROUTES = new Set<string>([
  "/transactions",
  "/credit-cards",
  "/calendar",
  "/reports",
  "/budgets",
  "/goals",
  "/subscriptions",
]);

const MAX_CONSUMED_RESPONSE_KEYS = 200;
const consumedResponseKeys = new Set<string>();

function isNativeNotificationPlatform(): boolean {
  return Platform.OS === "ios" || Platform.OS === "android";
}

function normalizeCandidateRoute(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (trimmed.length > 1 && trimmed.endsWith("/")) {
    return trimmed.slice(0, -1);
  }
  return trimmed;
}

export function getNotificationResponseKey(
  response: Notifications.NotificationResponse,
): string {
  const identifier = response.notification?.request?.identifier ?? "unknown";
  const date = response.notification?.date ?? 0;
  const actionId = response.actionIdentifier ?? "default";
  return `${identifier}:${String(date)}:${actionId}`;
}

export function resolveNotificationRoute(
  response: Notifications.NotificationResponse,
): string | null {
  const defaultActionId = Notifications.DEFAULT_ACTION_IDENTIFIER;
  if (
    response.actionIdentifier &&
    defaultActionId &&
    response.actionIdentifier !== defaultActionId
  ) {
    return null;
  }

  const data = response.notification?.request?.content?.data as
    | Partial<NotificationPayloadData>
    | undefined;

  if (!data || typeof data !== "object") {
    return null;
  }

  if (typeof data.url === "string" && data.url.trim().length > 0) {
    const normalized = normalizeCandidateRoute(data.url);
    return ALLOWED_NOTIFICATION_ROUTES.has(normalized) ? normalized : null;
  }

  switch (data.type) {
    case "new-transaction":
      return "/transactions";
    case "credit-cards":
      return "/credit-cards";
    case "scheduled-transactions":
      return "/calendar";
    case "reports":
      return "/reports";
    case "budgets":
      return "/budgets";
    case "goals":
      return "/goals";
    case "subscriptions":
      return "/subscriptions";
    case "test":
    default:
      return null;
  }
}

function recordConsumedResponseKey(key: string): void {
  if (consumedResponseKeys.size >= MAX_CONSUMED_RESPONSE_KEYS) {
    const oldest = consumedResponseKeys.values().next().value;
    if (oldest !== undefined) {
      consumedResponseKeys.delete(oldest);
    }
  }
  consumedResponseKeys.add(key);
}

function clearNativeLastNotificationResponse(): void {
  try {
    if (typeof Notifications.clearLastNotificationResponse === "function") {
      Notifications.clearLastNotificationResponse();
      return;
    }
    if (typeof Notifications.clearLastNotificationResponseAsync === "function") {
      void Notifications.clearLastNotificationResponseAsync().catch(() => {});
    }
  } catch {
    // Ignore native clear failures; in-memory key deduplication still prevents replay
  }
}

function handleNotificationResponse(
  response: Notifications.NotificationResponse | null | undefined,
  onNavigate: (route: string) => void,
): boolean {
  if (!response) {
    return false;
  }

  try {
    const key = getNotificationResponseKey(response);
    if (consumedResponseKeys.has(key)) {
      return false;
    }

    const route = resolveNotificationRoute(response);
    recordConsumedResponseKey(key);
    clearNativeLastNotificationResponse();

    if (!route) {
      return false;
    }

    onNavigate(route);
    return true;
  } catch (error) {
    console.warn("[Notifications] Error handling notification response:", error);
    return false;
  }
}

export async function consumeInitialNotificationResponse(
  onNavigate: (route: string) => void,
  options?: { isCancelled?: () => boolean },
): Promise<boolean> {
  if (!isNativeNotificationPlatform()) {
    return false;
  }

  try {
    let response: Notifications.NotificationResponse | null = null;
    if (typeof Notifications.getLastNotificationResponse === "function") {
      response = Notifications.getLastNotificationResponse();
    } else if (
      typeof Notifications.getLastNotificationResponseAsync === "function"
    ) {
      response = await Notifications.getLastNotificationResponseAsync();
    }

    if (options?.isCancelled?.()) {
      return false;
    }

    return handleNotificationResponse(response, onNavigate);
  } catch (error) {
    console.warn(
      "[Notifications] Failed to consume initial notification response:",
      error,
    );
    return false;
  }
}

export function subscribeToNotificationResponses(
  onNavigate: (route: string) => void,
): () => void {
  if (!isNativeNotificationPlatform()) {
    return () => {};
  }

  const subscription = Notifications.addNotificationResponseReceivedListener(
    (response) => {
      handleNotificationResponse(response, onNavigate);
    },
  );

  return () => {
    subscription.remove();
  };
}
