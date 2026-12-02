import { useCallback, useEffect, useState } from "react";
import {
  DEFAULT_SOUND_AND_HAPTICS_PREFERENCES,
  getSoundAndHapticsPreferences,
  setSoundAndHapticsPreferences,
  subscribeToSoundAndHapticsPreferences,
  testHapticFeedback,
  testSoundPlayback,
  type HapticCategory,
  type SoundAndHapticsPreferences,
  type SoundSubToggles,
} from "../services/sound-and-haptics.service";

export function useSoundAndHaptics() {
  const [preferences, setPreferencesState] = useState<SoundAndHapticsPreferences>(
    () => getSoundAndHapticsPreferences(),
  );
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    return subscribeToSoundAndHapticsPreferences((next) => {
      setPreferencesState(next);
      setError(null);
    });
  }, []);

  const persistPreferences = useCallback(
    (buildNext: () => SoundAndHapticsPreferences): void => {
      try {
        setSoundAndHapticsPreferences(buildNext());
        setError(null);
      } catch (cause) {
        try {
          setPreferencesState(getSoundAndHapticsPreferences());
        } catch {
          // Keep current local preferences if storage cannot be read
        }
        setError(cause instanceof Error ? cause : new Error(String(cause)));
      }
    },
    [],
  );

  const updatePreferences = useCallback(
    (updater: (prev: SoundAndHapticsPreferences) => SoundAndHapticsPreferences): void => {
      persistPreferences(() => updater(getSoundAndHapticsPreferences()));
    },
    [persistPreferences],
  );

  const setHapticsEnabled = useCallback(
    (enabled: boolean): void => {
      persistPreferences(() => ({
        ...getSoundAndHapticsPreferences(),
        hapticsEnabled: enabled,
      }));
    },
    [persistPreferences],
  );

  const setSubToggle = useCallback(
    (key: keyof SoundAndHapticsPreferences["subToggles"], value: boolean): void => {
      persistPreferences(() => {
        const current = getSoundAndHapticsPreferences();
        return {
          ...current,
          subToggles: {
            ...current.subToggles,
            [key]: value,
          },
        };
      });
    },
    [persistPreferences],
  );

  const setSoundEnabled = useCallback(
    (enabled: boolean): void => {
      persistPreferences(() => ({
        ...getSoundAndHapticsPreferences(),
        soundEnabled: enabled,
        soundOnSaveEnabled: enabled,
      }));
    },
    [persistPreferences],
  );

  const setSoundOnSaveEnabled = setSoundEnabled;

  const setSoundSubToggle = useCallback(
    (key: keyof SoundSubToggles, value: boolean): void => {
      persistPreferences(() => {
        const current = getSoundAndHapticsPreferences();
        return {
          ...current,
          soundSubToggles: {
            ...current.soundSubToggles,
            [key]: value,
          },
        };
      });
    },
    [persistPreferences],
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    preferences,
    error,
    clearError,
    setHapticsEnabled,
    setSubToggle,
    setHapticSubToggle: setSubToggle,
    setSoundEnabled,
    setSoundOnSaveEnabled,
    setSoundSubToggle,
    testHapticFeedback,
    testSoundPlayback,
    updatePreferences,
  };
}

