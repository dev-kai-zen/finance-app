import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

export const SECURE_STORAGE_KEYS = {
  PASSWORD_HASH: "kaizen_security_password_hash",
  PASSWORD_SALT: "kaizen_security_password_salt",
  BIOMETRICS_ENABLED: "kaizen_security_biometrics_enabled",
  AUTO_LOCK_TIMEOUT_MS: "kaizen_security_auto_lock_timeout_ms",
  LOCKOUT_STATE: "kaizen_security_lockout_state",
} as const;

export type SecureStorageOperation = "read" | "write" | "delete";

export class SecureStorageError extends Error {
  public readonly operation: SecureStorageOperation;
  public readonly key: string;
  public readonly cause: unknown;

  constructor(
    operation: SecureStorageOperation,
    key: string,
    cause: unknown,
  ) {
    const detail = cause instanceof Error ? cause.message : String(cause);
    super(`Secure storage ${operation} failed for "${key}": ${detail}`);
    this.name = "SecureStorageError";
    this.operation = operation;
    this.key = key;
    this.cause = cause;
  }
}

// In-memory fallback strictly for environments where SecureStore is unavailable (e.g., web or headless tests)
const memoryStore = new Map<string, string>();

async function isSecureStoreAvailable(): Promise<boolean> {
  if (Platform.OS === "web") return false;
  try {
    return await SecureStore.isAvailableAsync();
  } catch (error) {
    console.warn("[SecureStorage] Error checking availability:", error);
    throw new SecureStorageError("read", "availability", error);
  }
}

export async function getSecureItem(key: string): Promise<string | null> {
  const available = await isSecureStoreAvailable();
  if (!available) {
    return memoryStore.get(key) ?? null;
  }

  try {
    return await SecureStore.getItemAsync(key);
  } catch (error) {
    console.warn(`[SecureStorage] Error reading key "${key}":`, error);
    throw new SecureStorageError("read", key, error);
  }
}

export async function setSecureItem(key: string, value: string): Promise<void> {
  const available = await isSecureStoreAvailable();
  if (!available) {
    memoryStore.set(key, value);
    return;
  }

  try {
    await SecureStore.setItemAsync(key, value, {
      keychainAccessible:
        SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY ??
        SecureStore.AFTER_FIRST_UNLOCK,
    });
  } catch (error) {
    console.warn(`[SecureStorage] Error writing key "${key}":`, error);
    throw new SecureStorageError("write", key, error);
  }
}

export async function deleteSecureItem(key: string): Promise<void> {
  const available = await isSecureStoreAvailable();
  if (!available) {
    memoryStore.delete(key);
    return;
  }

  try {
    await SecureStore.deleteItemAsync(key);
  } catch (error) {
    console.warn(`[SecureStorage] Error deleting key "${key}":`, error);
    throw new SecureStorageError("delete", key, error);
  }
}
