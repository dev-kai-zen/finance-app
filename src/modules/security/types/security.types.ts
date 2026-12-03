export type BiometricAuthType = "fingerprint" | "facial" | "iris";

export type BiometricLabelType =
  | "fingerprint"
  | "face_id"
  | "face_recognition"
  | "biometrics";

export interface BiometricPromptOptions {
  promptMessage?: string;
  fallbackLabel?: string;
  cancelLabel?: string;
}

export type SecurityErrorCode =
  | "storage_error"
  | "no_password_set"
  | "incorrect_password"
  | "password_empty"
  | "password_too_short"
  | "current_password_required"
  | "password_required_for_biometrics"
  | "biometrics_no_hardware"
  | "biometrics_not_enrolled"
  | "biometrics_not_enabled"
  | "biometric_cancelled"
  | "biometric_lockout"
  | "biometric_failed"
  | "reset_failed"
  | "too_many_attempts";

export interface BiometricCapabilities {
  hasHardware: boolean;
  isEnrolled: boolean;
  supportedTypes: BiometricAuthType[];
  biometricType?: BiometricLabelType;
  biometricLabel: string;
}

export interface SecurityConfig {
  isPasswordSet: boolean;
  isBiometricsEnabled: boolean;
  autoLockTimeoutMs: number;
}

export interface PasswordVerificationResult {
  success: boolean;
  errorCode?: SecurityErrorCode;
  retryAfterSeconds?: number;
  error?: string;
}

export interface SecurityMutationResult {
  success: boolean;
  errorCode?: SecurityErrorCode;
  retryAfterSeconds?: number;
  error?: string;
}

export interface PasswordLockoutStatus {
  failedAttempts: number;
  retryAfterSeconds: number;
}

export interface SetPasswordInput {
  newPassword: string;
  currentPassword?: string;
}

export interface BiometricAuthResult {
  success: boolean;
  errorCode?: string;
  error?: string;
}

