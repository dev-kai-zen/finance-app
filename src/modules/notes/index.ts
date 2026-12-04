import { deferComponent, deferFunction } from "@/utils/deferred-module";

export const NotesScreen = deferComponent(
  () => require("./screens/notes-screen").NotesScreen,
  "NotesScreen",
) as typeof import("./screens/notes-screen").NotesScreen;

export const useNotes = deferFunction(
  () => require("./hooks/use-notes").useNotes,
) as typeof import("./hooks/use-notes").useNotes;

export const hasNotes = deferFunction(
  () => require("./repositories/notes.repository").hasNotes,
) as typeof import("./repositories/notes.repository").hasNotes;

export const createNote = deferFunction(
  () => require("./services/create-note.service").createNote,
) as typeof import("./services/create-note.service").createNote;

export const updateNote = deferFunction(
  () => require("./services/update-note.service").updateNote,
) as typeof import("./services/update-note.service").updateNote;

export const deleteNote = deferFunction(
  () => require("./services/delete-note.service").deleteNote,
) as typeof import("./services/delete-note.service").deleteNote;

export const clearNoteWorkspace = deferFunction(
  () => require("./services/delete-note.service").clearNoteWorkspace,
) as typeof import("./services/delete-note.service").clearNoteWorkspace;

export const deleteNoteAttachmentLocalFiles = deferFunction(
  () =>
    require("./services/delete-note.service").deleteNoteAttachmentLocalFiles,
) as typeof import("./services/delete-note.service").deleteNoteAttachmentLocalFiles;

export {
  getNotesAttachmentsDirectory,
  getNoteAttachmentLocalUri,
  resolveNoteAttachmentLocalUri,
  prepareNoteAttachments,
  discardPreparedNoteAttachments,
  isNoteAttachmentAvailableLocally,
  deleteNoteAttachmentLocalFile,
  clearNoteAttachmentStorage,
} from "./services/note-attachment-storage.service";
export {
  invalidateNoteWorkspaceWrites,
} from "./services/note-workspace-write-guard.service";
export {
  NOTES_ATTACHMENTS_FOLDER_NAME,
  NOTES_ROOT_FOLDER_NAME,
  DEFAULT_NOTE_SORT_OPTION,
  DEFAULT_NOTE_VIEW_MODE,
  NOTE_COLOR_PRESETS,
} from "./constants/notes.constants";
export type {
  Note,
  NoteAttachment,
  NoteAttachmentDraft,
  NoteViewMode,
  NoteSortOption,
  CreateNoteInput,
  UpdateNoteInput,
} from "./types/note.types";

export { getNoteBackupAttachments, rebindNoteBackupAttachments, getNoteBackupAttachmentUri } from "./services/backup-attachments.service";
export { searchNotes, type NoteSearchResult } from "./services/search-notes.service";
