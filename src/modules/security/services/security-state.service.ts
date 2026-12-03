import {
  deleteSecureItem,
  getSecureItem,
  setSecureItem,
  SECURE_STORAGE_KEYS,
  SecureStorageError,
} from "../repositories/secure-storage.repository";
import {
  generateSalt,
  hashPasswordV2,
  PBKDF2_ITERATIONS,
  verifyPasswordHash,
  verifyPasswordHashV2,
} from "./security-crypto.service";
import {
  authenticateWithBiometrics,
  getBiometricCapabilities,
  setBiometricPromptGuard,
} from "./biometrics.service";
export { setBiometricPromptGuard as registerBiometricPromptGuard };
import type {
  BiometricPromptOptions,
  PasswordLockoutStatus,
  PasswordVerificationResult,
  SecurityConfig,
  SecurityMutationResult,
} from "../types/security.types";
import {
  MIN_PASSWORD_LENGTH,
  normalizeBiometricErrorCode,
  validateNewPassword,
} from "../utils/security-localization";

const CREDENTIAL_V1_PREFIX = "v1:";
const CREDENTIAL_V2_PREFIX = "v2:";
const STORAGE_ERROR_MESSAGE =
  "Could not access device secure storage. Please try again.";

const LOCKOUT_THRESHOLD = 5;
const LOCKOUT_DURATIONS_SEC = [30, 60, 120, 300] as const;
const MAX_LOCKOUT_MS =
  LOCKOUT_DURATIONS_SEC[LOCKOUT_DURATIONS_SEC.length - 1] * 1000;

interface StoredLockoutState {
  failedAttempts: number;
  lockedUntilMs: number;
}

type StoredPasswordCredential =
  | { version: "v2"; iterations: number; salt: string; hash: string }
  | { version: "v1" | "legacy"; salt: string; hash: string };

function serializePasswordCredentialV2(
  salt: string,
  hash: string,
  iterations: number = PBKDF2_ITERATIONS,
): string {
  return `${CREDENTIAL_V2_PREFIX}${iterations}:${salt}:${hash}`;
}

function parseBundledCredentialV2(
  raw: string,
): { iterations: number; salt: string; hash: string } | null {
  if (!raw.startsWith(CREDENTIAL_V2_PREFIX)) {
    return null;
  }
  const parts = raw.slice(CREDENTIAL_V2_PREFIX.length).split(":");
  if (parts.length !== 3) {
    return null;
  }
  const iterations = Number.parseInt(parts[0], 10);
  const [salt, hash] = [parts[1], parts[2]];
  if (
    !Number.isInteger(iterations) ||
    iterations < 1 ||
    iterations > 1_000_000 ||
    !salt ||
    !hash
  ) {
    return null;
  }
  return { iterations, salt, hash };
}

function parseBundledCredentialV1(
  raw: string,
): { salt: string; hash: string } | null {
  if (!raw.startsWith(CREDENTIAL_V1_PREFIX)) {
    return null;
  }
  const rest = raw.slice(CREDENTIAL_V1_PREFIX.length);
  const separatorIndex = rest.indexOf(":");
  if (separatorIndex <= 0 || separatorIndex === rest.length - 1) {
    return null;
  }
  return {
    salt: rest.slice(0, separatorIndex),
    hash: rest.slice(separatorIndex + 1),
  };
}

async function readStoredPasswordCredential(): Promise<StoredPasswordCredential | null> {
  const rawHash = await getSecureItem(SECURE_STORAGE_KEYS.PASSWORD_HASH);
  if (!rawHash) {
    return null;
  }

  if (rawHash.startsWith(CREDENTIAL_V2_PREFIX)) {
    const parsed = parseBundledCredentialV2(rawHash);
    return parsed ? { version: "v2", ...parsed } : null;
  }

  if (rawHash.startsWith(CREDENTIAL_V1_PREFIX)) {
    const parsed = parseBundledCredentialV1(rawHash);
    return parsed ? { version: "v1", ...parsed } : null;
  }

  // Backward-compatible read for legacy split-key credentials
  const legacySalt = await getSecureItem(SECURE_STORAGE_KEYS.PASSWORD_SALT);
  if (!legacySalt) {
    return null;
  }

  return { version: "legacy", salt: legacySalt, hash: rawHash };
}

async function readRawLockoutState(): Promise<StoredLockoutState> {
  try {
    const raw = await getSecureItem(SECURE_STORAGE_KEYS.LOCKOUT_STATE);
    if (!raw) {
      return { failedAttempts: 0, lockedUntilMs: 0 };
    }
    const parsed = JSON.parse(raw) as Partial<StoredLockoutState>;
    const failedAttempts =
      typeof parsed.failedAttempts === "number" &&
      Number.isFinite(parsed.failedAttempts) &&
      parsed.failedAttempts > 0
        ? Math.floor(parsed.failedAttempts)
        : 0;
    const lockedUntilMs =
      typeof parsed.lockedUntilMs === "number" &&
      Number.isFinite(parsed.lockedUntilMs) &&
      parsed.lockedUntilMs > 0
        ? parsed.lockedUntilMs
        : 0;
    return { failedAttempts, lockedUntilMs };
  } catch {
    return { failedAttempts: 0, lockedUntilMs: 0 };
  }
}

function computeRemainingLockoutSeconds(
  lockedUntilMs: number,
  nowMs: number,
): number {
  const remainingMs = lockedUntilMs - nowMs;
  if (remainingMs <= 0) return 0;
  // Clamp against backward clock jumps so a user is never trapped beyond MAX_LOCKOUT_MS
  const clampedMs = Math.min(remainingMs, MAX_LOCKOUT_MS);
  return Math.ceil(clampedMs / 1000);
}

/**
 * Returns the persisted failed-attempt count and remaining cooldown seconds.
 */
export async function getPasswordLockoutStatus(): Promise<PasswordLockoutStatus> {
  const state = await readRawLockoutState();
  const retryAfterSeconds = computeRemainingLockoutSeconds(
    state.lockedUntilMs,
    Date.now(),
  );
  return {
    failedAttempts: state.failedAttempts,
    retryAfterSeconds,
  };
}

/**
 * Clears any persisted failed-attempt throttling state (called on valid unlock or credential reset).
 */
export async function clearPasswordLockout(): Promise<void> {
  try {
    await deleteSecureItem(SECURE_STORAGE_KEYS.LOCKOUT_STATE);
  } catch {
    // Best-effort cleanup; never block a valid unlock or credential update
  }
}

async function recordFailedPasswordAttempt(
  previousAttempts: number,
): Promise<PasswordLockoutStatus> {
  const failedAttempts = previousAttempts + 1;
  let lockedUntilMs = 0;
  let retryAfterSeconds = 0;

  if (failedAttempts >= LOCKOUT_THRESHOLD) {
    const stepIndex = Math.min(
      failedAttempts - LOCKOUT_THRESHOLD,
      LOCKOUT_DURATIONS_SEC.length - 1,
    );
    retryAfterSeconds = LOCKOUT_DURATIONS_SEC[stepIndex];
    lockedUntilMs = Date.now() + retryAfterSeconds * 1000;
  }

  try {
    await setSecureItem(
      SECURE_STORAGE_KEYS.LOCKOUT_STATE,
      JSON.stringify({ failedAttempts, lockedUntilMs }),
    );
  } catch {
    // Best-effort persistence
  }

  return { failedAttempts, retryAfterSeconds };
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
 * Enforces persisted progressive cooldown after consecutive failed attempts
 * and transparently upgrades legacy v1/split-key hashes to v2 PBKDF2-SHA256 on success.
 */
export async function verifyCurrentPassword(
  candidate: string,
  options?: { skipLegacyUpgrade?: boolean },
): Promise<PasswordVerificationResult> {
  try {
    const lockout = await getPasswordLockoutStatus();
    if (lockout.retryAfterSeconds > 0) {
      return {
        success: false,
        errorCode: "too_many_attempts",
        retryAfterSeconds: lockout.retryAfterSeconds,
        error: `Too many incorrect attempts. Try again in ${lockout.retryAfterSeconds}s.`,
      };
    }

    const stored = await readStoredPasswordCredential();
    if (!stored) {
      return {
        success: false,
        errorCode: "no_password_set",
        error: "No password has been set.",
      };
    }

    const isValid =
      stored.version === "v2"
        ? await verifyPasswordHashV2(
            candidate,
            stored.salt,
            stored.hash,
            stored.iterations,
          )
        : await verifyPasswordHash(candidate, stored.salt, stored.hash);

    if (!isValid) {
      const updated = await recordFailedPasswordAttempt(lockout.failedAttempts);
      if (updated.retryAfterSeconds > 0) {
        return {
          success: false,
          errorCode: "too_many_attempts",
          retryAfterSeconds: updated.retryAfterSeconds,
          error: `Too many incorrect attempts. Try again in ${updated.retryAfterSeconds}s.`,
        };
      }
      return {
        success: false,
        errorCode: "incorrect_password",
        error: "Incorrect password.",
      };
    }

    if (lockout.failedAttempts > 0) {
      await clearPasswordLockout();
    }

    // Best-effort transparent upgrade of legacy SHA-256 credentials to v2 PBKDF2-HMAC-SHA256
    if (stored.version !== "v2" && !options?.skipLegacyUpgrade) {
      try {
        const nextSalt = await generateSalt();
        const nextHash = await hashPasswordV2(candidate, nextSalt);
        await setSecureItem(
          SECURE_STORAGE_KEYS.PASSWORD_HASH,
          serializePasswordCredentialV2(nextSalt, nextHash),
        );
        if (stored.version === "legacy") {
          await deleteSecureItem(SECURE_STORAGE_KEYS.PASSWORD_SALT);
        }
      } catch {
        // Never fail a valid unlock if opportunistic migration write fails
      }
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
      const verification = await verifyCurrentPassword(currentPassword, {
        skipLegacyUpgrade: true,
      });
      if (!verification.success) {
        return {
          success: false,
          errorCode: verification.errorCode ?? "incorrect_password",
          retryAfterSeconds: verification.retryAfterSeconds,
          error: verification.error ?? "Incorrect current password.",
        };
      }
    }

    const salt = await generateSalt();
    const hash = await hashPasswordV2(newPassword, salt);
    const bundledCredential = serializePasswordCredentialV2(salt, hash);

    // Atomic single-key commit prevents torn hash/salt lockouts on partial write errors
    await setSecureItem(SECURE_STORAGE_KEYS.PASSWORD_HASH, bundledCredential);

    // Best-effort cleanup of obsolete legacy salt and lockout state once v2 record is committed
    await Promise.allSettled([
      deleteSecureItem(SECURE_STORAGE_KEYS.PASSWORD_SALT),
      deleteSecureItem(SECURE_STORAGE_KEYS.LOCKOUT_STATE),
    ]);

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
  const verification = await verifyCurrentPassword(currentPassword, {
    skipLegacyUpgrade: true,
  });
  if (!verification.success) {
    return {
      success: false,
      errorCode: verification.errorCode ?? "incorrect_password",
      retryAfterSeconds: verification.retryAfterSeconds,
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
    deleteSecureItem(SECURE_STORAGE_KEYS.LOCKOUT_STATE),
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
    deleteSecureItem(SECURE_STORAGE_KEYS.LOCKOUT_STATE),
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
    deleteSecureItem(SECURE_STORAGE_KEYS.LOCKOUT_STATE),
  ]);
  notifySecurityConfigChanged({
    isPasswordSet: false,
    isBiometricsEnabled: false,
    autoLockTimeoutMs: 0,
  });
}
