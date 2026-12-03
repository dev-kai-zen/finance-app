import {
  deleteSecureItem,
  getSecureItem,
  setSecureItem,
  SECURE_STORAGE_KEYS,
  SecureStorageError,
} from "../repositories/secure-storage.repository";
import {
  generateSalt,
  hashPassword,
  verifyPasswordHash,
} from "./security-crypto.service";
import {
  authenticateWithBiometrics,
  getBiometricCapabilities,
  setBiometricPromptGuard,
} from "./biometrics.service";
export { setBiometricPromptGuard as registerBiometricPromptGuard };
import type {
  PasswordVerificationResult,
  SecurityConfig,
} from "../types/security.types";

const CREDENTIAL_FORMAT_PREFIX = "v1:";
const STORAGE_ERROR_MESSAGE =
  "Could not access device secure storage. Please try again.";

function serializePasswordCredential(salt: string, hash: string): string {
  return `${CREDENTIAL_FORMAT_PREFIX}${salt}:${hash}`;
}

function parseBundledCredential(
  raw: string,
): { salt: string; hash: string } | null {
  if (!raw.startsWith(CREDENTIAL_FORMAT_PREFIX)) {
    return null;
  }
  const rest = raw.slice(CREDENTIAL_FORMAT_PREFIX.length);
  const separatorIndex = rest.indexOf(":");
  if (separatorIndex <= 0 || separatorIndex === rest.length - 1) {
    return null;
  }
  return {
    salt: rest.slice(0, separatorIndex),
    hash: rest.slice(separatorIndex + 1),
  };
}

async function readStoredPasswordCredential(): Promise<{
  salt: string;
  hash: string;
} | null> {
  const rawHash = await getSecureItem(SECURE_STORAGE_KEYS.PASSWORD_HASH);
  if (!rawHash) {
    return null;
  }

  if (rawHash.startsWith(CREDENTIAL_FORMAT_PREFIX)) {
    return parseBundledCredential(rawHash);
  }

  // Backward-compatible read for legacy split-key credentials
  const legacySalt = await getSecureItem(SECURE_STORAGE_KEYS.PASSWORD_SALT);
  if (!legacySalt) {
    return null;
  }

  return { salt: legacySalt, hash: rawHash };
}

function isStorageError(error: unknown): boolean {
  return error instanceof SecureStorageError;
}

type SecurityConfigListener = (patch?: Partial<SecurityConfig>) => void;
const securityConfigListeners = new Set<SecurityConfigListener>();

export function subscribeSecurityConfigChanged(listener: SecurityConfigListener): () => void {
  securityConfigListeners.add(listener);
  return () => {
    securityConfigListeners.delete(listener);
  };
}

function notifySecurityConfigChanged(patch?: Partial<SecurityConfig>): void {
  for (const listener of securityConfigListeners) {
    listener(patch);
  }
}

/**
 * Retrieves the current security configuration from secure storage.
 */
export async function getSecurityConfig(): Promise<SecurityConfig> {
  const [hash, biometricsRaw, timeoutRaw] = await Promise.all([
    getSecureItem(SECURE_STORAGE_KEYS.PASSWORD_HASH),
    getSecureItem(SECURE_STORAGE_KEYS.BIOMETRICS_ENABLED),
    getSecureItem(SECURE_STORAGE_KEYS.AUTO_LOCK_TIMEOUT_MS),
  ]);

  const isPasswordSet = Boolean(hash && hash.length > 0);
  // Biometrics cannot be enabled without a password
  const isBiometricsEnabled = isPasswordSet && biometricsRaw === "true";
  const autoLockTimeoutMs = timeoutRaw ? parseInt(timeoutRaw, 10) : 0;

  return {
    isPasswordSet,
    isBiometricsEnabled,
    autoLockTimeoutMs: Number.isNaN(autoLockTimeoutMs) ? 0 : autoLockTimeoutMs,
  };
}

/**
 * Verifies if candidate password matches the stored password.
 */
export async function verifyCurrentPassword(
  candidate: string,
): Promise<PasswordVerificationResult> {
  try {
    const stored = await readStoredPasswordCredential();
    if (!stored) {
      return { success: false, error: "No password has been set." };
    }

    const isValid = await verifyPasswordHash(
      candidate,
      stored.salt,
      stored.hash,
    );
    if (!isValid) {
      return { success: false, error: "Incorrect password." };
    }

    return { success: true };
  } catch (error) {
    if (isStorageError(error)) {
      return {
        success: false,
        errorCode: "storage_error",
        error: STORAGE_ERROR_MESSAGE,
      };
    }
    throw error;
  }
}

/**
 * Sets a new password. If a password is already configured, requires the correct currentPassword.
 */
export async function setPassword(
  newPassword: string,
  currentPassword?: string,
  options?: { skipCurrentPasswordVerification?: boolean },
): Promise<{ success: boolean; errorCode?: "storage_error"; error?: string }> {
  if (!newPassword || newPassword.trim().length === 0) {
    return { success: false, error: "Password cannot be empty." };
  }

  try {
    const existingHash = await getSecureItem(SECURE_STORAGE_KEYS.PASSWORD_HASH);
    if (existingHash && !options?.skipCurrentPasswordVerification) {
      if (!currentPassword) {
        return {
          success: false,
          error: "Current password is required to change password.",
        };
      }
      const verification = await verifyCurrentPassword(currentPassword);
      if (!verification.success) {
        return {
          success: false,
          errorCode: verification.errorCode,
          error: verification.error ?? "Incorrect current password.",
        };
      }
    }

    const salt = await generateSalt();
    const hash = await hashPassword(newPassword, salt);
    const bundledCredential = serializePasswordCredential(salt, hash);

    // Atomic single-key commit prevents torn hash/salt lockouts on partial write errors
    await setSecureItem(SECURE_STORAGE_KEYS.PASSWORD_HASH, bundledCredential);

    // Best-effort cleanup of obsolete legacy salt key once the v1 bundled record is committed
    try {
      await deleteSecureItem(SECURE_STORAGE_KEYS.PASSWORD_SALT);
    } catch {
      // Harmless: v1 bundled credential is self-contained
    }

    notifySecurityConfigChanged({ isPasswordSet: true });

    return { success: true };
  } catch (error) {
    if (isStorageError(error)) {
      return {
        success: false,
        errorCode: "storage_error",
        error: STORAGE_ERROR_MESSAGE,
      };
    }
    throw error;
  }
}

/**
 * Removes the configured password and disables biometrics.
 */
export async function removePassword(
  currentPassword: string,
): Promise<{ success: boolean; errorCode?: "storage_error"; error?: string }> {
  const verification = await verifyCurrentPassword(currentPassword);
  if (!verification.success) {
    return {
      success: false,
      errorCode: verification.errorCode,
      error: verification.error ?? "Incorrect password.",
    };
  }

  try {
    // Delete PASSWORD_HASH first so a failure leaves the previous credential intact and unlockable
    await deleteSecureItem(SECURE_STORAGE_KEYS.PASSWORD_HASH);
  } catch (error) {
    if (isStorageError(error)) {
      return {
        success: false,
        errorCode: "storage_error",
        error: STORAGE_ERROR_MESSAGE,
      };
    }
    throw error;
  }

  await Promise.allSettled([
    deleteSecureItem(SECURE_STORAGE_KEYS.PASSWORD_SALT),
    deleteSecureItem(SECURE_STORAGE_KEYS.BIOMETRICS_ENABLED),
  ]);
  notifySecurityConfigChanged({
    isPasswordSet: false,
    isBiometricsEnabled: false,
  });

  return { success: true };
}

/**
 * Enables or disables biometric authentication.
 * Enabling requires a password to be set and hardware verification.
 */
export async function setBiometricsEnabled(
  enabled: boolean,
): Promise<{ success: boolean; errorCode?: "storage_error"; error?: string }> {
  try {
    if (!enabled) {
      await setSecureItem(SECURE_STORAGE_KEYS.BIOMETRICS_ENABLED, "false");
      notifySecurityConfigChanged({ isBiometricsEnabled: false });
      return { success: true };
    }

    // Enabling biometrics requires a password first
    const config = await getSecurityConfig();
    if (!config.isPasswordSet) {
      return {
        success: false,
        error: "You must set a password before enabling fingerprint authentication.",
      };
    }

    const capabilities = await getBiometricCapabilities();
    if (!capabilities.hasHardware) {
      return {
        success: false,
        error: "This device does not support biometric authentication.",
      };
    }

    if (!capabilities.isEnrolled) {
      return {
        success: false,
        error:
          "No biometrics enrolled. Please set up a fingerprint in device settings.",
      };
    }

    // Prompt the user to confirm biometric enrollment right now
    const prompt = await authenticateWithBiometrics(
      "Verify fingerprint to enable biometric unlock",
    );

    if (!prompt.success) {
      return {
        success: false,
        error: prompt.error ?? "Biometric verification failed.",
      };
    }

    await setSecureItem(SECURE_STORAGE_KEYS.BIOMETRICS_ENABLED, "true");
    notifySecurityConfigChanged({
      isPasswordSet: true,
      isBiometricsEnabled: true,
    });
    return { success: true };
  } catch (error) {
    if (isStorageError(error)) {
      return {
        success: false,
        errorCode: "storage_error",
        error: STORAGE_ERROR_MESSAGE,
      };
    }
    throw error;
  }
}

/**
 * Resets the password using biometric authentication instead of current password.
 */
export async function resetPasswordWithBiometrics(
  newPassword: string,
): Promise<{ success: boolean; errorCode?: "storage_error"; error?: string }> {
  if (!newPassword || newPassword.trim().length === 0) {
    return { success: false, error: "Password cannot be empty." };
  }

  let config: SecurityConfig;
  try {
    config = await getSecurityConfig();
  } catch (error) {
    if (isStorageError(error)) {
      return {
        success: false,
        errorCode: "storage_error",
        error: STORAGE_ERROR_MESSAGE,
      };
    }
    throw error;
  }

  if (!config.isBiometricsEnabled) {
    return {
      success: false,
      error: "Biometric unlock is not enabled.",
    };
  }

  const auth = await authenticateWithBiometrics(
    "Verify fingerprint to reset password",
  );

  if (!auth.success) {
    return {
      success: false,
      error: auth.error ?? "Biometric authentication failed.",
    };
  }

  return setPassword(newPassword, undefined, {
    skipCurrentPasswordVerification: true,
  });
}

/**
 * Removes the configured password using biometric authentication instead of current password.
 */
export async function removePasswordWithBiometrics(
  promptMessage?: string,
): Promise<{
  success: boolean;
  errorCode?: "storage_error" | string;
  error?: string;
}> {
  let config: SecurityConfig;
  try {
    config = await getSecurityConfig();
  } catch (error) {
    if (isStorageError(error)) {
      return {
        success: false,
        errorCode: "storage_error",
        error: STORAGE_ERROR_MESSAGE,
      };
    }
    throw error;
  }

  if (!config.isBiometricsEnabled) {
    return {
      success: false,
      error: "Biometric unlock is not enabled.",
    };
  }

  const auth = await authenticateWithBiometrics(
    promptMessage || "Verify fingerprint to remove password",
  );

  if (!auth.success) {
    return {
      success: false,
      errorCode: auth.errorCode ?? "biometric_failed",
      error: auth.error ?? "Biometric authentication failed.",
    };
  }

  try {
    // Delete PASSWORD_HASH first so a failure leaves the previous credential intact and unlockable
    await deleteSecureItem(SECURE_STORAGE_KEYS.PASSWORD_HASH);
  } catch (error) {
    if (isStorageError(error)) {
      return {
        success: false,
        errorCode: "storage_error",
        error: STORAGE_ERROR_MESSAGE,
      };
    }
    throw error;
  }

  await Promise.allSettled([
    deleteSecureItem(SECURE_STORAGE_KEYS.PASSWORD_SALT),
    deleteSecureItem(SECURE_STORAGE_KEYS.BIOMETRICS_ENABLED),
  ]);
  notifySecurityConfigChanged({
    isPasswordSet: false,
    isBiometricsEnabled: false,
  });

  return { success: true };
}

/**
 * Clears all security credentials (password hash, salt, biometrics preference, auto-lock timeout)
 * from secure storage. Used during emergency reset.
 */
export async function clearAllSecurityCredentials(): Promise<void> {
  // Delete PASSWORD_HASH first so a native failure never leaves a hash without its legacy salt
  await deleteSecureItem(SECURE_STORAGE_KEYS.PASSWORD_HASH);
  await Promise.all([
    deleteSecureItem(SECURE_STORAGE_KEYS.PASSWORD_SALT),
    deleteSecureItem(SECURE_STORAGE_KEYS.BIOMETRICS_ENABLED),
    deleteSecureItem(SECURE_STORAGE_KEYS.AUTO_LOCK_TIMEOUT_MS),
  ]);
  notifySecurityConfigChanged({
    isPasswordSet: false,
    isBiometricsEnabled: false,
    autoLockTimeoutMs: 0,
  });
}
