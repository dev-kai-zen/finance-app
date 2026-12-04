import { getCurrentProStatus } from "@/modules/pro";

/** Thrown when Free users attempt to publish new note attachment bytes. */
export const NOTE_ATTACHMENTS_PRO_REQUIRED = "NOTE_ATTACHMENTS_PRO_REQUIRED";

export function assertCanPublishNewNoteAttachments(newAttachmentCount: number): void {
  if (newAttachmentCount <= 0) {
    return;
  }
  if (!getCurrentProStatus().isPro) {
    throw new Error(NOTE_ATTACHMENTS_PRO_REQUIRED);
  }
}