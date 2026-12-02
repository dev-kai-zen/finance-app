import type { DbContext } from "@/infrastructure/database/client";
import {
  MAX_USER_NICKNAME_LENGTH,
  USER_NICKNAME_SETTING_KEY,
} from "../constants/settings.constants";
import {
  getSettingByKey,
} from "../repositories/settings.repository";
import { persistSettingsEntries } from "./persist-settings.service";

type UserProfileListener = () => void;
const listeners = new Set<UserProfileListener>();

export function subscribeToUserNickname(
  listener: UserProfileListener,
): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function notifyListeners(): void {
  listeners.forEach((listener) => {
    try {
      listener();
    } catch {
      // Ignore listener error
    }
  });
}

export function getUserNickname(context?: DbContext): string | null {
  const value = getSettingByKey(USER_NICKNAME_SETTING_KEY, context);
  if (!value || !value.trim()) {
    return null;
  }
  return value.trim();
}

export function setUserNickname(
  nickname: string | null,
  context?: DbContext,
  now = new Date(),
): void {
  const normalized = nickname?.trim().slice(0, MAX_USER_NICKNAME_LENGTH).trim();
  persistSettingsEntries(
    {
      [USER_NICKNAME_SETTING_KEY]:
        normalized && normalized.length > 0 ? normalized : null,
    },
    context,
    now,
  );
  notifyListeners();
}
