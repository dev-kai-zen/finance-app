import type { TranslationKey } from "@/infrastructure/localization";
import type { BackupNotice } from "@/modules/local-backup/types/backup.types";

type Translate = (
  key: TranslationKey,
  options?: Record<string, string | number | boolean | null | undefined>,
) => string;

export function formatBackupDateTime(
  value: Date,
  locale: string,
  t: Translate,
): string {
  if (value.getTime() === 0) return t("localBackup.unknownDate");
  try {
    return value.toLocaleString(locale, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return value.toLocaleString("en", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }
}

export function localizeBackupError(message: string, t: Translate): string {
  const normalized = message.trim();
  if (!normalized) return t("localBackup.errors.generic");

  if (
    /incorrect|wrong password|wrong passphrase|decrypt|authentication tag|passphrase is required/i.test(
      normalized,
    )
  ) {
    return t("localBackup.errors.incorrectPassphrase");
  }
  if (/not enough device storage to restore/i.test(normalized)) {
    return t("localBackup.errors.restoreStorageFull");
  }
  if (/not enough device storage|insufficient storage/i.test(normalized)) {
    return t("localBackup.errors.storageFull");
  }
  if (/no longer available/i.test(normalized)) {
    return t("localBackup.errors.fileUnavailable");
  }
  if (/available in the ios and android apps/i.test(normalized)) {
    return t("localBackup.errors.webUnavailable");
  }
  if (/too many attachment/i.test(normalized)) {
    return t("localBackup.errors.tooManyAttachments");
  }
  if (/32 mib/i.test(normalized)) {
    return t("localBackup.errors.tooLarge");
  }
  if (/attachment.*(missing|changed|read completely)/i.test(normalized)) {
    return t("localBackup.errors.attachmentMissingOrChanged");
  }
  if (/original database could not be restored/i.test(normalized)) {
    return t("localBackup.errors.rollbackFailed");
  }
  if (
    /not a valid|header is (incomplete|invalid)|manifest is invalid|checksum|corrupt|incomplete/i.test(
      normalized,
    )
  ) {
    return t("localBackup.errors.invalidBackup");
  }
  if (/older automatic copies could not be cleaned up/i.test(normalized)) {
    return t("localBackup.notices.automaticPruneWarning");
  }
  if (
    normalized === "The local backup operation failed." ||
    normalized === "The automatic local backup failed."
  ) {
    return t("localBackup.errors.generic");
  }
  return normalized;
}

export function localizeBackupNotice(
  notice: BackupNotice | null,
  t: Translate,
  locale: string,
): string {
  if (!notice) return "";
  const details = notice.details;
  if (!details) {
    return localizeBackupError(notice.message, t);
  }

  switch (details.kind) {
    case "saved": {
      const protection = details.protected
        ? t("localBackup.protectionWord.protected")
        : t("localBackup.protectionWord.unprotected");
      const key: TranslationKey = details.refreshFailed
        ? details.recordsOnly
          ? "localBackup.notices.savedRecordsOnlyRefreshFailed"
          : "localBackup.notices.savedRefreshFailed"
        : details.recordsOnly
          ? "localBackup.notices.savedRecordsOnly"
          : "localBackup.notices.saved";
      return t(key, { protection, size: details.sizeLabel });
    }
    case "deleted-refresh-failed":
      return t("localBackup.notices.deletedRefreshFailed");
    case "schedule-initial-failed":
      return t("localBackup.notices.scheduleInitialBackupFailed", {
        reason: localizeBackupError(details.errorMessage, t),
      });
    case "restored": {
      const formattedDate = formatBackupDateTime(details.restoredAt, locale, t);
      const parts: string[] = [
        details.hasCleanupWarnings || details.syncPaused
          ? t("localBackup.notices.restoredActive", { date: formattedDate })
          : t("localBackup.notices.restoredSuccess", { date: formattedDate }),
        details.safetyRecordsOnly
          ? t("localBackup.notices.safetyRecordsOnlyNote")
          : t("localBackup.notices.safetySavedNote"),
      ];
      if (details.legacyAttachments) {
        parts.push(t("localBackup.notices.legacyAttachmentNote"));
      }
      if (details.syncPaused) {
        parts.push(t("localBackup.notices.postRestoreSyncPaused"));
      } else if (details.hasCleanupWarnings) {
        parts.push(t("localBackup.notices.postRestoreCleanupWarning"));
      }
      return parts.join(" ");
    }
    case "error":
      return localizeBackupError(details.errorMessage, t);
  }
}
