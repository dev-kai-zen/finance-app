import * as LocalAuthentication from "expo-local-authentication";
import { Platform } from "react-native";
import type {
  BiometricAuthResult,
  BiometricAuthType,
  BiometricCapabilities,
  BiometricLabelType,
} from "../types/security.types";

/**
 * Checks hardware capabilities and user enrollment for biometric authentication.
 */
export async function getBiometricCapabilities(): Promise<BiometricCapabilities> {
  if (Platform.OS === "web") {
    return {
      hasHardware: false,
      isEnrolled: false,
      supportedTypes: [],
      biometricType: "fingerprint",
      biometricLabel: "Fingerprint",
    };
  }

  try {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = hasHardware
      ? await LocalAuthentication.isEnrolledAsync()
      : false;
    const types = hasHardware
      ? await LocalAuthentication.supportedAuthenticationTypesAsync()
      : [];

    const supportedTypes: BiometricAuthType[] = [];
    let hasFingerprint = false;
    let hasFacial = false;

    for (const t of types) {
      if (t === LocalAuthentication.AuthenticationType.FINGERPRINT) {
        supportedTypes.push("fingerprint");
        hasFingerprint = true;
      } else if (
        t === LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION
      ) {
        supportedTypes.push("facial");
        hasFacial = true;
      } else if (t === LocalAuthentication.AuthenticationType.IRIS) {
        supportedTypes.push("iris");
      }
    }

    let biometricType: BiometricLabelType = "fingerprint";
    let biometricLabel = "Fingerprint";
    if (Platform.OS === "ios" && hasFacial) {
      biometricType = "face_id";
      biometricLabel = "Face ID";
    } else if (hasFingerprint && hasFacial) {
      biometricType = "biometrics";
      biometricLabel = "Biometrics";
    } else if (hasFingerprint) {
      biometricType = "fingerprint";
      biometricLabel = "Fingerprint";
    } else if (hasFacial) {
      biometricType = "face_recognition";
      biometricLabel = "Face Recognition";
    }

    return {
      hasHardware,
      isEnrolled,
      supportedTypes,
      biometricType,
      biometricLabel,
    };
  } catch (error) {
    console.warn("[Biometrics] Error querying capabilities:", error);
    return {
      hasHardware: false,
      isEnrolled: false,
      supportedTypes: [],
      biometricType: "fingerprint",
      biometricLabel: "Fingerprint",
    };
  }
}

export type BiometricPromptGuard = <T>(
  action: () => Promise<T>,
) => Promise<T>;

let biometricPromptGuard: BiometricPromptGuard | null = null;

/**
 * Registers an optional lifecycle wrapper around native biometric prompts
 * (used by AppLockLifecycleService to suspend Android auto-lock while unlocked).
 */
export function setBiometricPromptGuard(
  guard: BiometricPromptGuard | null,
): void {
  biometricPromptGuard = guard;
}

/**
 * Prompts the user with native biometric authentication.
 * Uses disableDeviceFallback: true so failure delegates to in-app password instead of OS passcode.
 */
export async function authenticateWithBiometrics(
  promptMessage = "Unlock Kaizen Finance",
  fallbackLabel = "Use Password",
  cancelLabel = "Cancel",
): Promise<BiometricAuthResult> {
  if (Platform.OS === "web") {
    return {
      success: false,
      errorCode: "not_available",
      error: "Biometrics not supported on web",
    };
  }

  const runAuth = () =>
    LocalAuthentication.authenticateAsync({
      promptMessage,
      fallbackLabel,
      cancelLabel,
      disableDeviceFallback: true,
    });

  try {
    const result = biometricPromptGuard
      ? await biometricPromptGuard(runAuth)
      : await runAuth();

    if (result.success) {
      return { success: true };
    }

    return {
      success: false,
      errorCode: result.error,
      error: result.error || "Authentication cancelled",
    };
  } catch (error) {
    return {
      success: false,
      errorCode: "unknown",
      error: error instanceof Error ? error.message : "Authentication failed",
    };
  }
}
