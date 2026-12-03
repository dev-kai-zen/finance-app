export const security = {
  menuTitle: "Password & Fingerprint",
  appLockedTitle: "Kaizen Finance",
  enterPasswordToUnlock: "Enter your password to unlock the app",
  enterPasswordOrBiometrics:
    "Use %{biometric} or enter your password to unlock",
  unlockWithBiometric: "Unlock with %{biometric}",
  tapToScan: "Tap to scan %{biometric}",
  passwordPlaceholder: "Enter password",
  hidePassword: "Hide password",
  showPassword: "Show password",
  unlockButton: "Unlock",
  enterPassword: "Enter your password.",
  incorrectPassword: "Incorrect password. Please try again.",
  passwordSection: "PASSWORD",
  appPassword: "App Password",
  passwordIsConfigured: "Configured · Protects app access",
  passwordNotConfigured: "Not set · App is currently unlocked",
  badgeActive: "SET",
  badgeOff: "OFF",
  setPasswordButton: "Set Password",
  changePasswordButton: "Change",
  removePasswordButton: "Remove",
  biometricSection: "BIOMETRIC UNLOCK",
  biometricTitle: "%{biometric} Unlock",
  defaultBiometricLabel: "Biometrics",
  setupPasswordToActivate: "Set up Password to activate",
  biometricRequiresPassword:
    "Biometric unlock requires an app password to be set first.",
  biometricNoHardware: "Biometric sensor is not available on this device",
  biometricNotEnrolled:
    "No fingerprints enrolled. Register in device settings",
  biometricDescription: "Unlock faster using your %{biometric}",
  biometricCancelledFallback:
    "Biometric scan cancelled. Please enter your password to unlock.",
  biometricLockoutFallback:
    "Too many biometric attempts. Please enter your password to unlock.",
  biometricFailedFallback:
    "Biometric verification failed. Please try again or enter your password.",
  securityNote:
    "Your credentials are encrypted on this device. When enabled, the app locks automatically when you minimize or leave the app.",
  setPasswordTitle: "Set App Password",
  changePasswordTitle: "Change App Password",
  removePasswordTitle: "Remove App Password",
  savePasswordButton: "Save Password",
  updatePasswordButton: "Update Password",
  removePasswordWarning:
    "Removing your password will also disable fingerprint unlock. The app will no longer be locked on startup.",
  currentPasswordLabel: "Current Password",
  currentPasswordPlaceholder: "Enter current password",
  newPasswordLabel: "New Password",
  newPasswordPlaceholder: "Enter new password (min. 4 characters)",
  confirmPasswordLabel: "Confirm Password",
  confirmPasswordPlaceholder: "Re-enter new password",
  enterCurrentPassword: "Enter your current password.",
  passwordMinLength: "Password must be at least 4 characters.",
  passwordsDoNotMatch: "Passwords do not match.",
  forgotPassword: "Forgot password?",
  forgotPasswordTitle: "Forgot Password?",
  forgotPasswordSubtitle:
    "Choose how you want to recover access to Kaizen Finance.",
  biometricResetTitle: "Reset with %{biometric}",
  biometricResetDesc:
    "Scan your %{biometric} to set a new password without entering your current one.",
  verifyBiometricToReset: "Verify %{biometric} to Reset",
  verifyBiometricToRemove: "Verify %{biometric} to Remove Password",
  biometricVerifiedBadge: "%{biometric} verified",
  verifyWithBiometricToChange:
    "Forgot current password? Verify with %{biometric}",
  verifyWithBiometricToRemove: "Forgot password? Remove with %{biometric}",
  emergencyResetSectionTitle: "EMERGENCY RECOVERY",
  emergencyResetTitle: "Emergency Reset App Data",
  emergencyResetDesc:
    "Kaizen Finance is 100% offline-first. Credentials are stored securely on this device without cloud recovery or email reset.",
  emergencyResetWarning:
    "This permanently deletes all accounts, transactions, budgets, notes, and local settings, and removes the password lock.",
  emergencyResetButton: "Reset App Data",
  emergencyResetConfirmTitle: "Emergency Reset All Data?",
  emergencyResetConfirmDesc:
    "This will permanently delete all your financial data and remove the app lock. This action cannot be undone.",
  emergencyResetInstruction: "Type RESET to confirm reset",
  emergencyResetAction: "Erase All Data & Unlock",
  resetSuccessfulUnlocking: "Password updated successfully. Unlocking...",
  setNewPasswordTitle: "Set New Password",
  setNewPasswordDesc: "Enter and confirm your new app password.",
  saveAndUnlockButton: "Save & Unlock",
  secureStorageError:
    "Could not access device secure storage. Please try again.",
  storageErrorTitle: "Secure Storage Unavailable",
  storageErrorDescription:
    "Kaizen Finance could not verify your lock settings from device secure storage. Tap Retry to check again.",
} as const;
