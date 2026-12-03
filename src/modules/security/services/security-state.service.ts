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
  BiometricPromptOptions,
  PasswordVerificationResult,
  SecurityConfig,
  SecurityMutationResult,
} from "../types/security.types";
import {
  MIN_PASSWORD_LENGTH,
  normalizeBiometricErrorCode,
  validateNewPassword,
} from "../utils/security-localization";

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
      return {
        success: false,
        errorCode: "no_password_set",
        error: "No password has been set.",
      };
    }

    const isValid = await verifyPasswordHash(
      candidate,
      stored.salt,
      stored.hash,
    );
    if (!isValid) {
      return {
        success: false,
        errorCode: "incorrect_password",
        error: "Incorrect password.",
      };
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
): Promise<SecurityMutationResult> {
  const validationError = validateNewPassword(newPassword);
  if (validationError === "password_empty") {
    return {
      success: false,
      errorCode: "password_empty",
      error: "Password cannot be empty.",
    };
  }
  if (validationError === "password_too_short") {
    return {
      success: false,
      errorCode: "password_too_short",
      error: `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`,
    };
  }

  try {
    const existingHash = await getSecureItem(SECURE_STORAGE_KEYS.PASSWORD_HASH);
    if (existingHash && !options?.skipCurrentPasswordVerification) {
      if (!currentPassword) {
        return {
          success: false,
          errorCode: "current_password_required",
          error: "Current password is required to change password.",
        };
      }
      const verification = await verifyCurrentPassword(currentPassword);
      if (!verification.success) {
        return {
          success: false,
          errorCode: verification.errorCode ?? "incorrect_password",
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
): Promise<SecurityMutationResult> {
  const verification = await verifyCurrentPassword(currentPassword);
  if (!verification.success) {
    return {
      success: false,
      errorCode: verification.errorCode ?? "incorrect_password",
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
  promptOptions?: BiometricPromptOptions,
): Promise<SecurityMutationResult> {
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
        errorCode: "password_required_for_biometrics",
        error: "You must set a password before enabling fingerprint authentication.",
      };
    }

    const capabilities = await getBiometricCapabilities();
    if (!capabilities.hasHardware) {
      return {
        success: false,
        errorCode: "biometrics_no_hardware",
        error: "This device does not support biometric authentication.",
      };
    }

    if (!capabilities.isEnrolled) {
      return {
        success: false,
        errorCode: "biometrics_not_enrolled",
        error:
          "No biometrics enrolled. Please set up a fingerprint in device settings.",
      };
    }

    // Prompt the user to confirm biometric enrollment right now
    const prompt = await authenticateWithBiometrics(
      promptOptions?.promptMessage ||
        "Verify fingerprint to enable biometric unlock",
      promptOptions?.fallbackLabel,
      promptOptions?.cancelLabel,
    );

    if (!prompt.success) {
      return {
        success: false,
        errorCode: normalizeBiometricErrorCode(prompt.errorCode, prompt.error),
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
  promptOptions?: BiometricPromptOptions,
): Promise<SecurityMutationResult> {
  const validationError = validateNewPassword(newPassword);
  if (validationError === "password_empty") {
    return {
      success: false,
      errorCode: "password_empty",
      error: "Password cannot be empty.",
    };
  }
  if (validationError === "password_too_short") {
    return {
      success: false,
      errorCode: "password_too_short",
      error: `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`,
    };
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
      errorCode: "biometrics_not_enabled",
      error: "Biometric unlock is not enabled.",
    };
  }

  const auth = await authenticateWithBiometrics(
    promptOptions?.promptMessage || "Verify fingerprint to reset password",
    promptOptions?.fallbackLabel,
    promptOptions?.cancelLabel,
  );

  if (!auth.success) {
    return {
      success: false,
      errorCode: normalizeBiometricErrorCode(auth.errorCode, auth.error),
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
  prompt?: string | BiometricPromptOptions,
): Promise<SecurityMutationResult> {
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
      errorCode: "biometrics_not_enabled",
      error: "Biometric unlock is not enabled.",
    };
  }

  const promptOptions: BiometricPromptOptions =
    typeof prompt === "string" ? { promptMessage: prompt } : (prompt ?? {});

  const auth = await authenticateWithBiometrics(
    promptOptions.promptMessage || "Verify fingerprint to remove password",
    promptOptions.fallbackLabel,
    promptOptions.cancelLabel,
  );

  if (!auth.success) {
    return {
      success: false,
      errorCode: normalizeBiometricErrorCode(auth.errorCode, auth.error),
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
