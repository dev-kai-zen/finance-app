import { useCallback, useRef, useState } from "react";
import { Platform } from "react-native";
import * as ImagePicker from "expo-image-picker";

import { appLockLifecycle } from "@/modules/security";
import type { NoteAttachment, NoteAttachmentDraft } from "../types/note.types";

export function useNoteAttachments(
  initialAttachments: NoteAttachment[] = [],
  editorSessionId = 0,
) {
  const [existingAttachments, setExistingAttachments] =
    useState<NoteAttachment[]>(initialAttachments);
  const [drafts, setDrafts] = useState<NoteAttachmentDraft[]>([]);
  const [removedAttachmentIds, setRemovedAttachmentIds] = useState<string[]>(
    [],
  );
  const [picking, setPicking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pickInFlightRef = useRef(false);
  const pickGenerationRef = useRef(0);
  const editorSessionRef = useRef(editorSessionId);
  editorSessionRef.current = editorSessionId;

  const appendDraftsIfSessionActive = useCallback(
    (generation: number, newDrafts: NoteAttachmentDraft[]) => {
      if (
        generation !== pickGenerationRef.current ||
        newDrafts.length === 0
      ) {
        return;
      }
      setDrafts((prev) => [...prev, ...newDrafts]);
    },
    [],
  );

  const cancelInFlightPick = useCallback(() => {
    pickGenerationRef.current += 1;
    pickInFlightRef.current = false;
    setPicking(false);
  }, []);

  const recoverPendingPickerResults = useCallback(async () => {
    if (Platform.OS !== "android" || pickInFlightRef.current) {
      return;
    }
    const sessionAtStart = editorSessionRef.current;
    try {
      const pending = await ImagePicker.getPendingResultAsync();
      if (
        !pending ||
        !("canceled" in pending) ||
        pending.canceled ||
        !("assets" in pending) ||
        !pending.assets ||
        pending.assets.length === 0 ||
        sessionAtStart !== editorSessionRef.current
      ) {
        return;
      }
      appendDraftsIfSessionActive(
        pickGenerationRef.current,
        pending.assets.map(toImageDraft),
      );
    } catch {
      // No pending picker result for this editor session.
    }
  }, [appendDraftsIfSessionActive]);

  const pickFromCamera = async () => {
    if (pickInFlightRef.current) {
      return;
    }
    pickInFlightRef.current = true;
    const generation = pickGenerationRef.current;
    try {
      setPicking(true);
      setError(null);
      await appLockLifecycle.withLockSuspended(async () => {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
          setError(
            "Camera permission is required to take an attachment photo.",
          );
          return;
        }

        const result = await ImagePicker.launchCameraAsync({
          mediaTypes: ["images"],
          allowsEditing: false,
          quality: 0.85,
        });

        if (!result.canceled && result.assets && result.assets.length > 0) {
          appendDraftsIfSessionActive(
            generation,
            result.assets.map(toImageDraft),
          );
        }
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to open camera.");
    } finally {
      pickInFlightRef.current = false;
      if (generation === pickGenerationRef.current) {
        setPicking(false);
      }
    }
  };

  const pickFromLibrary = async () => {
    if (pickInFlightRef.current) {
      return;
    }
    pickInFlightRef.current = true;
    const generation = pickGenerationRef.current;
    try {
      setPicking(true);
      setError(null);
      await appLockLifecycle.withLockSuspended(async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],
          allowsEditing: false,
          allowsMultipleSelection: true,
          orderedSelection: true,
          quality: 0.85,
        });

        if (!result.canceled && result.assets && result.assets.length > 0) {
          appendDraftsIfSessionActive(
            generation,
            result.assets.map(toImageDraft),
          );
        }
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to open photo library.",
      );
    } finally {
      pickInFlightRef.current = false;
      if (generation === pickGenerationRef.current) {
        setPicking(false);
      }
    }
  };

  const removeDraft = (index: number) => {
    setDrafts((prev) => prev.filter((_, i) => i !== index));
  };

  const markExistingAttachmentForRemoval = (attachmentId: string) => {
    setExistingAttachments((prev) => prev.filter((a) => a.id !== attachmentId));
    setRemovedAttachmentIds((prev) => [...prev, attachmentId]);
  };

  const reset = useCallback((attachments: NoteAttachment[] = []) => {
    cancelInFlightPick();
    setExistingAttachments(attachments);
    setDrafts([]);
    setRemovedAttachmentIds([]);
    setError(null);
  }, [cancelInFlightPick]);

  return {
    existingAttachments,
    drafts,
    removedAttachmentIds,
    picking,
    error,
    pickFromCamera,
    pickFromLibrary,
    removeDraft,
    markExistingAttachmentForRemoval,
    reset,
    cancelInFlightPick,
    recoverPendingPickerResults,
    clearError: () => setError(null),
  };
}

function toImageDraft(
  asset: ImagePicker.ImagePickerAsset,
): NoteAttachmentDraft {
  return {
    uri: asset.uri,
    name: asset.fileName ?? `photo-${Date.now()}.jpg`,
    mimeType: asset.mimeType ?? "image/jpeg",
    sizeBytes: asset.fileSize,
  };
}
