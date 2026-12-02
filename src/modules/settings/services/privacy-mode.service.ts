import { db, type DbContext } from "@/infrastructure/database/client";
import { subscribeToDatabaseReplacement } from "@/infrastructure/database/database-replacement";
import { PRIVACY_MODE_SETTING_KEY } from "../constants/settings.constants";
import { getSettingByKey } from "../repositories/settings.repository";
import { persistSettingsEntries } from "./persist-settings.service";

type PrivacyModeListener = (isPrivate: boolean) => void;
const listeners = new Set<PrivacyModeListener>();

let cachedPrivacyModeDb: unknown = null;
let cachedPrivacyMode: boolean | null = null;

export function invalidatePrivacyModeCache(): void {
  cachedPrivacyMode = null;
  cachedPrivacyModeDb = null;
}

subscribeToDatabaseReplacement(invalidatePrivacyModeCache);

export function subscribeToPrivacyModeSetting(
  listener: PrivacyModeListener,
): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function notifyListeners(isPrivate: boolean): void {
  listeners.forEach((listener) => {
    try {
      listener(isPrivate);
    } catch {
      // Ignore listener error
    }
  });
}

export function getPrivacyModeSetting(context?: DbContext): boolean {
  if (!context && cachedPrivacyMode !== null && cachedPrivacyModeDb === db) {
    return cachedPrivacyMode;
  }
  const value = getSettingByKey(PRIVACY_MODE_SETTING_KEY, context);
  const isPrivate = value === "true";
  if (!context) {
    cachedPrivacyModeDb = db;
    cachedPrivacyMode = isPrivate;
  }
  return isPrivate;
}

export function setPrivacyModeSetting(
  enabled: boolean,
  context?: DbContext,
  now = new Date(),
): void {
  if (!context) {
    cachedPrivacyModeDb = db;
    cachedPrivacyMode = enabled;
  } else {
    invalidatePrivacyModeCache();
  }
  persistSettingsEntries(
    { [PRIVACY_MODE_SETTING_KEY]: enabled ? "true" : "false" },
    context,
    now,
  );
  notifyListeners(enabled);
}

export function formatPrivacyAmount(amount: string, isPrivate: boolean): string {
  if (isPrivate) {
    return "••••••";
  }
  return amount;
}

