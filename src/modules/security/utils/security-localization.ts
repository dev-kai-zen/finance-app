import type { TranslationKey } from "@/infrastructure/localization";
import type {
  BiometricCapabilities,
  SecurityErrorCode,
} from "../types/security.types";

export const MIN_PASSWORD_LENGTH = 4;

/**
 * Validates a newly chosen password consistently across service and UI layers.
 * Rejects empty/whitespace-only values and values shorter than MIN_PASSWORD_LENGTH,
 * while preserving intentional spaces inside valid passwords.
 */
export function validateNewPassword(
  password: string,
): "password_empty" | "password_too_short" | null {
  if (!password || password.trim().length === 0) {
    return "password_empty";
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return "password_too_short";
  }
  return null;
}

/**
 * Classifies a raw Expo LocalAuthentication error code into a canonical
 * security biometric error code.
 */
export function normalizeBiometricErrorCode(
  errorCode?: string,
  rawError?: string,
): "biometric_cancelled" | "biometric_lockout" | "biometric_failed" {
  const code = (errorCode || rawError || "").toLowerCase();
  if (
    code === "biometric_cancelled" ||
    code === "user_cancel" ||
    code === "user_fallback" ||
    code === "system_cancel" ||
    code === "app_cancel" ||
    code === "cancel" ||
    code.includes("cancel") ||
    code.includes("fallback")
  ) {
    return "biometric_cancelled";
  }
  if (
    code === "biometric_lockout" ||
    code === "lockout" ||
    code.includes("lockout")
  ) {
    return "biometric_lockout";
  }
  return "biometric_failed";
}

/**
 * Maps any Expo LocalAuthentication error code (or canonical biometric code)
 * to its localized security translation key.
 */
export function resolveBiometricErrorKey(
  errorCode?: string,
  rawError?: string,
): TranslationKey {
  const normalized = normalizeBiometricErrorCode(errorCode, rawError);
  if (normalized === "biometric_cancelled") {
    return "security.biometricCancelledFallback";
  }
  if (normalized === "biometric_lockout") {
    return "security.biometricLockoutFallback";
  }
  return "security.biometricFailedFallback";
}

/**
 * Maps a structured SecurityErrorCode (or raw Expo biometric code) to its
 * localized translation key, falling back to `fallbackKey`.
 */
export function resolveSecurityErrorKey(
  errorCode?: SecurityErrorCode | string,
  fallbackKey: TranslationKey = "security.passwordSaveFailed",
): TranslationKey {
  switch (errorCode) {
    case "storage_error":
      return "security.secureStorageError";
    case "no_password_set":
      return "security.noPasswordSet";
    case "incorrect_password":
      return "security.incorrectPassword";
    case "password_empty":
      return "security.enterPassword";
    case "password_too_short":
      return "security.passwordMinLength";
    case "current_password_required":
      return "security.enterCurrentPassword";
    case "password_required_for_biometrics":
      return "security.biometricRequiresPassword";
    case "biometrics_no_hardware":
      return "security.biometricNoHardware";
    case "biometrics_not_enrolled":
      return "security.biometricNotEnrolled";
    case "biometrics_not_enabled":
      return "security.biometricsNotEnabled";
    case "biometric_cancelled":
      return "security.biometricCancelledFallback";
    case "biometric_lockout":
      return "security.biometricLockoutFallback";
    case "biometric_failed":
      return "security.biometricFailedFallback";
    case "reset_failed":
      return "security.emergencyResetFailed";
    case "too_many_attempts":
      return "security.tooManyAttemptsGeneric";
    default:
      if (errorCode) {
        return resolveBiometricErrorKey(errorCode);
      }
      return fallbackKey;
  }
}

/**
 * Maps detected biometric capabilities to the localized label translation key.
 */
export function resolveBiometricLabelKey(
  capabilities?: Pick<BiometricCapabilities, "biometricType" | "biometricLabel"> | null,
): TranslationKey {
  const type = capabilities?.biometricType;
  if (type === "face_id") return "security.biometricLabelFaceId";
  if (type === "face_recognition") {
    return "security.biometricLabelFaceRecognition";
  }
  if (type === "biometrics") return "security.defaultBiometricLabel";
  if (type === "fingerprint") return "security.biometricLabelFingerprint";

  const rawLabel = (capabilities?.biometricLabel || "").toLowerCase();
  if (rawLabel === "face id") return "security.biometricLabelFaceId";
  if (rawLabel === "face recognition") {
    return "security.biometricLabelFaceRecognition";
  }
  if (rawLabel === "biometrics") return "security.defaultBiometricLabel";
  if (rawLabel === "fingerprint") return "security.biometricLabelFingerprint";
  return "security.defaultBiometricLabel";
}
