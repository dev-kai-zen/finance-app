import { getDatabaseReplacementGeneration } from "@/infrastructure/database/database-replacement";

export interface NoteWriteOrigin {
  replacementGeneration: number;
  notesDataGeneration: number;
}

let notesDataGeneration = 0;

export function captureNoteWriteOrigin(): NoteWriteOrigin {
  return {
    replacementGeneration: getDatabaseReplacementGeneration(),
    notesDataGeneration,
  };
}

/** Invalidates in-flight note saves after workspace wipes that reuse the same SQLite file. */
export function invalidateNoteWorkspaceWrites(): void {
  notesDataGeneration += 1;
}

export function assertNoteWriteOriginStillValid(origin: NoteWriteOrigin): void {
  if (getDatabaseReplacementGeneration() !== origin.replacementGeneration) {
    throw new Error("This note could not be saved because the workspace was replaced.");
  }
  if (notesDataGeneration !== origin.notesDataGeneration) {
    throw new Error("This note could not be saved because the workspace changed.");
  }
}