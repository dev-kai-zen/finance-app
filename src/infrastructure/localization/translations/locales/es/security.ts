import type { TranslationCatalog, TranslationCatalogShape } from "../../types";

export const security = {
  menuTitle: "Contraseña y huella digital",
  appLockedTitle: "Kaizen Finance",
  enterPasswordToUnlock:
    "Ingresa tu contraseña para desbloquear la aplicación",
  enterPasswordOrBiometrics:
    "Usa %{biometric} o ingresa tu contraseña para desbloquear",
  unlockWithBiometric: "Desbloquear con %{biometric}",
  tapToScan: "Toca para escanear %{biometric}",
  passwordPlaceholder: "Ingresa contraseña",
  hidePassword: "Ocultar contraseña",
  showPassword: "Ver contraseña",
  unlockButton: "Desbloquear",
  enterPassword: "Por favor ingresa tu contraseña.",
  incorrectPassword: "Contraseña incorrecta. Inténtalo de nuevo.",
  passwordSection: "CONTRASEÑA",
  appPassword: "Contraseña de la aplicación",
  passwordIsConfigured: "Configurada · Protege el acceso a la app",
  passwordNotConfigured: "No configurada · La app está desbloqueada",
  badgeActive: "ACTIVO",
  badgeOff: "DESACTIVADO",
  setPasswordButton: "Crear contraseña",
  changePasswordButton: "Cambiar",
  removePasswordButton: "Eliminar",
  biometricSection: "DESBLOQUEO BIOMÉTRICO",
  biometricTitle: "Desbloqueo con %{biometric}",
  defaultBiometricLabel: "Biometría",
  setupPasswordToActivate: "Configura contraseña para activar",
  biometricRequiresPassword:
    "El desbloqueo biométrico requiere crear una contraseña primero.",
  biometricNoHardware:
    "El sensor biométrico no está disponible en este dispositivo",
  biometricNotEnrolled:
    "No hay huellas registradas. Regístralas en los ajustes del dispositivo",
  biometricDescription: "Desbloquea más rápido usando tu %{biometric}",
  biometricCancelledFallback:
    "Escaneo biométrico cancelado. Por favor ingresa tu contraseña para desbloquear.",
  biometricLockoutFallback:
    "Demasiados intentos biométricos. Por favor ingresa tu contraseña para desbloquear.",
  biometricFailedFallback:
    "La verificación biométrica falló. Inténtalo de nuevo o ingresa tu contraseña.",
  securityNote:
    "Tus credenciales están cifradas en este dispositivo. Cuando está activado, la aplicación se bloquea automáticamente al minimizarla.",
  setPasswordTitle: "Crear contraseña de la app",
  changePasswordTitle: "Cambiar contraseña de la app",
  removePasswordTitle: "Eliminar contraseña de la app",
  savePasswordButton: "Guardar contraseña",
  updatePasswordButton: "Actualizar contraseña",
  removePasswordWarning:
    "Eliminar tu contraseña también desactivará el desbloqueo por huella digital. La app ya no se bloqueará al abrirla.",
  currentPasswordLabel: "Contraseña actual",
  currentPasswordPlaceholder: "Ingresa contraseña actual",
  newPasswordLabel: "Nueva contraseña",
  newPasswordPlaceholder: "Ingresa nueva contraseña (mín. 4 caracteres)",
  confirmPasswordLabel: "Confirmar contraseña",
  confirmPasswordPlaceholder: "Vuelve a ingresar la nueva contraseña",
  enterCurrentPassword: "Por favor ingresa tu contraseña actual.",
  passwordMinLength: "La contraseña debe tener al menos 4 caracteres.",
  passwordsDoNotMatch: "Las contraseñas no coinciden.",
  forgotPassword: "¿Olvidaste tu contraseña?",
  forgotPasswordTitle: "¿Olvidaste tu contraseña?",
  forgotPasswordSubtitle:
    "Elige cómo deseas recuperar el acceso a Kaizen Finance.",
  biometricResetTitle: "Restablecer con %{biometric}",
  biometricResetDesc:
    "Escanea tu %{biometric} para crear una nueva contraseña sin ingresar la actual.",
  verifyBiometricToReset: "Verificar %{biometric} para restablecer",
  verifyBiometricToRemove:
    "Verificar %{biometric} para eliminar la contraseña",
  biometricVerifiedBadge: "%{biometric} verificada",
  verifyWithBiometricToChange:
    "¿Olvidaste la actual? Verifica con %{biometric}",
  verifyWithBiometricToRemove:
    "¿Olvidaste tu contraseña? Eliminar con %{biometric}",
  emergencyResetSectionTitle: "RECUPERACIÓN DE EMERGENCIA",
  emergencyResetTitle: "Restablecimiento de emergencia",
  emergencyResetDesc:
    "Kaizen Finance funciona 100% sin conexión. Las credenciales se guardan en este dispositivo sin recuperación por correo o nube.",
  emergencyResetWarning:
    "Esto eliminará permanentemente todas las cuentas, transacciones, presupuestos, notas y ajustes locales, y quitará el bloqueo.",
  emergencyResetButton: "Restablecer datos de la app...",
  emergencyResetConfirmTitle: "¿Restablecer todos los datos?",
  emergencyResetConfirmDesc:
    "Esto eliminará permanentemente todos tus datos financieros y quitará el bloqueo. Esta acción no se puede deshacer.",
  emergencyResetInstruction:
    "Escribe RESET para confirmar el restablecimiento",
  emergencyResetAction: "Borrar todo y desbloquear",
  resetSuccessfulUnlocking: "Contraseña actualizada. Desbloqueando...",
  setNewPasswordTitle: "Nueva contraseña",
  setNewPasswordDesc: "Ingresa y confirma tu nueva contraseña.",
  saveAndUnlockButton: "Guardar y desbloquear",
  secureStorageError:
    "No se pudo acceder al almacenamiento seguro del dispositivo. Inténtalo de nuevo.",
  storageErrorTitle: "Almacenamiento seguro no disponible",
  storageErrorDescription:
    "Kaizen Finance no pudo verificar tu configuración de bloqueo en el almacenamiento seguro del dispositivo. Toca Reintentar para comprobarlo de nuevo.",
  biometricLabelFingerprint: "Huella digital",
  biometricLabelFaceId: "Face ID",
  biometricLabelFaceRecognition: "Reconocimiento facial",
  unlockPromptTitle: "Desbloquear Kaizen Finance",
  usePasswordFallback: "Usar contraseña",
  verifyBiometricToEnable: "Verificar %{biometric} para activar el desbloqueo",
  noPasswordSet: "No se ha configurado ninguna contraseña.",
  passwordSaveFailed: "No se pudo guardar la contraseña. Inténtalo de nuevo.",
  passwordRemoveFailed:
    "No se pudo eliminar la contraseña. Inténtalo de nuevo.",
  biometricsUpdateFailed:
    "No se pudo actualizar la configuración biométrica. Inténtalo de nuevo.",
  biometricsNotEnabled: "El desbloqueo biométrico no está activado.",
  emergencyResetFailed:
    "Error al realizar el restablecimiento de emergencia. Inténtalo de nuevo.",
  tooManyAttempts:
    "Demasiados intentos incorrectos. Inténtalo de nuevo en %{seconds}s.",
  tooManyAttemptsGeneric:
    "Demasiados intentos incorrectos. Espera un momento e inténtalo de nuevo.",
  securityHelpLabel: "Acerca de Contraseña y huella digital",
} satisfies TranslationCatalogShape<TranslationCatalog["security"]>;
