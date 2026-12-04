import { randomUUID } from "expo-crypto";
import { Directory, File, Paths } from "expo-file-system";
import { hashFileIncrementally } from "@/infrastructure/files/hash-file";

import {
  NOTES_ATTACHMENTS_FOLDER_NAME,
  NOTES_ROOT_FOLDER_NAME,
} from "../constants/notes.constants";
import type {
  NoteAttachment,
  NoteAttachmentDraft,
} from "../types/note.types";
import type { NewNoteAttachmentRecord } from "../repositories/note-attachments.repository";

const DISK_SPACE_RESERVE_BYTES = 5 * 1024 * 1024; // 5 MB reserve

export interface PreparedNoteAttachment {
  record: Omit<NewNoteAttachmentRecord, "noteId">;
  localUri: string;
}

export function getNotesAttachmentsDirectory(): Directory {
  return new Directory(
    Paths.document,
    NOTES_ROOT_FOLDER_NAME,
    NOTES_ATTACHMENTS_FOLDER_NAME,
  );
}

export async function prepareNoteAttachments(
  drafts: readonly NoteAttachmentDraft[],
): Promise<PreparedNoteAttachment[]> {
  if (drafts.length === 0) return [];
  const directory = getNotesAttachmentsDirectory();
  directory.create({ idempotent: true, intermediates: true });
  const prepared: PreparedNoteAttachment[] = [];
  const stagedDestinations: string[] = [];

  try {
    for (const draft of drafts) {
      const source = new File(draft.uri);
      if (!source.exists) {
        throw new Error(`The selected image is no longer available: ${draft.name}`);
      }
      const sizeBytes = source.size;
      if (
        sizeBytes > Math.max(0, Paths.availableDiskSpace - DISK_SPACE_RESERVE_BYTES)
      ) {
        throw new Error(
          `There is not enough device storage to attach ${draft.name}.`,
        );
      }

      const id = randomUUID();
      const storageKey = `${id}${resolveExtension(draft.name, draft.mimeType)}`;
      const destination = new File(directory, storageKey);
      await source.copy(destination, { overwrite: false });
      stagedDestinations.push(destination.uri);
      const createdAt = new Date();
      prepared.push({
        localUri: destination.uri,
        record: {
          id,
          originalName: normalizeFileName(draft.name),
          storageKey,
          mimeType: draft.mimeType || "image/jpeg",
          sizeBytes,
          sha256: await calculateNoteAttachmentSha256(destination),
          createdAt,
          updatedAt: createdAt,
        },
      });
    }
    return prepared;
  } catch (error) {
    await discardStagedNoteAttachmentFiles(stagedDestinations);
    throw error;
  }
}

export async function discardPreparedNoteAttachments(
  prepared: readonly PreparedNoteAttachment[],
): Promise<void> {
  await discardStagedNoteAttachmentFiles(
    prepared.map((attachment) => attachment.localUri),
  );
}

async function discardStagedNoteAttachmentFiles(
  localUris: readonly string[],
): Promise<void> {
  for (const localUri of localUris) {
    try {
      deleteAttachmentFileByUri(localUri);
    } catch {
      // Continue cleaning up remaining staged files
    }
  }
}

/** Read-only path join for list/detail hydration (no directory writes). */
export function resolveNoteAttachmentLocalUri(storageKey: string): string {
  return new File(getNotesAttachmentsDirectory(), storageKey).uri;
}

export function getNoteAttachmentLocalUri(storageKey: string): string {
  const directory = getNotesAttachmentsDirectory();
  directory.create({ idempotent: true, intermediates: true });
  return resolveNoteAttachmentLocalUri(storageKey);
}

export function isNoteAttachmentAvailableLocally(
  attachment: Pick<NoteAttachment, "storageKey">,
): boolean {
  return new File(getNotesAttachmentsDirectory(), attachment.storageKey).exists;
}

export function deleteNoteAttachmentLocalFile(storageKey: string): void {
  deleteAttachmentFileByUri(getNoteAttachmentLocalUri(storageKey));
}

export function clearNoteAttachmentStorage(): void {
  if (process.env.EXPO_OS === "web") return;
  const directory = getNotesAttachmentsDirectory();
  if (directory.exists) directory.delete();
}

function deleteAttachmentFileByUri(uri: string): void {
  const file = new File(uri);
  if (file.exists) file.delete();
}

export async function calculateNoteAttachmentSha256(file: File): Promise<string> {
  return hashFileIncrementally(file);
}

function normalizeFileName(value: string): string {
  const normalized = value.replace(/[\\/\u0000-\u001f]/g, "_").trim();
  return (normalized || "photo").slice(0, 220);
}

function resolveExtension(name: string, mimeType: string): string {
  const match = name.match(/\.[a-z0-9]{1,10}$/i);
  if (match) return match[0].toLowerCase();
  const known: Record<string, string> = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/heic": ".heic",
    "image/webp": ".webp",
    "image/gif": ".gif",
  };
  return known[mimeType] ?? ".jpg";
}
