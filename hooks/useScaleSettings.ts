/**
 * Scale Settings Hook
 *
 * Manages user scale settings with automatic Firebase persistence and debouncing.
 * Loads settings on mount and saves changes with debounce to prevent excessive writes.
 *
 * Author: Razi Berg
 */

// ======================= Imports =======================
import { useState, useEffect, useCallback, useRef } from "react";
import {
  ScaleSettings,
  getScaleSettings,
  updateScaleSettings,
} from "@/services/userSettingsService";

// ======================= Types =======================
interface UseScaleSettingsParams {
  userId: string | null;
  debounceMs?: number;
}

interface UseScaleSettingsReturn {
  textScale: number;
  chordScale: number;
  isLoading: boolean;
  error: string | null;
  setTextScale: (scale: number) => void;
  setChordScale: (scale: number) => void;
}

// ======================= Constants =======================
const DEFAULT_DEBOUNCE_MS = 1000;
const DEFAULT_TEXT_SCALE = 1.0;
const DEFAULT_CHORD_SCALE = 1.0;

// ======================= Hook =======================
export function useScaleSettings({
  userId,
  debounceMs = DEFAULT_DEBOUNCE_MS,
}: UseScaleSettingsParams): UseScaleSettingsReturn {
  const [textScale, setTextScaleState] = useState(DEFAULT_TEXT_SCALE);
  const [chordScale, setChordScaleState] = useState(DEFAULT_CHORD_SCALE);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Refs for debouncing
  const textScaleTimeoutRef = useRef<number | null>(null);
  const chordScaleTimeoutRef = useRef<number | null>(null);
  const pendingSettingsRef = useRef<ScaleSettings | null>(null);

  // Load settings on mount or when userId changes
  useEffect(() => {
    const loadSettings = async () => {
      if (!userId) {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);
        const settings = await getScaleSettings(userId);
        setTextScaleState(settings.textScale);
        setChordScaleState(settings.chordScale);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load settings"
        );
      } finally {
        setIsLoading(false);
      }
    };

    loadSettings();
  }, [userId]);

  // Debounced save function
  const saveSettings = useCallback(
    async (settings: ScaleSettings) => {
      if (!userId) return;

      try {
        await updateScaleSettings(userId, settings);
        setError(null);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to save settings"
        );
      }
    },
    [userId]
  );

  // Text scale setter with debouncing
  const setTextScale = useCallback(
    (scale: number) => {
      setTextScaleState(scale);

      if (!userId) return;

      // Clear existing timeout
      if (textScaleTimeoutRef.current) {
        clearTimeout(textScaleTimeoutRef.current);
      }

      // Update pending settings
      pendingSettingsRef.current = {
        textScale: scale,
        chordScale: chordScale,
      };

      // Set new timeout
      textScaleTimeoutRef.current = setTimeout(() => {
        if (pendingSettingsRef.current) {
          saveSettings(pendingSettingsRef.current);
        }
      }, debounceMs);
    },
    [userId, chordScale, debounceMs, saveSettings]
  );

  // Chord scale setter with debouncing
  const setChordScale = useCallback(
    (scale: number) => {
      setChordScaleState(scale);

      if (!userId) return;

      // Clear existing timeout
      if (chordScaleTimeoutRef.current) {
        clearTimeout(chordScaleTimeoutRef.current);
      }

      // Update pending settings
      pendingSettingsRef.current = {
        textScale: textScale,
        chordScale: scale,
      };

      // Set new timeout
      chordScaleTimeoutRef.current = setTimeout(() => {
        if (pendingSettingsRef.current) {
          saveSettings(pendingSettingsRef.current);
        }
      }, debounceMs);
    },
    [userId, textScale, debounceMs, saveSettings]
  );

  // Cleanup timeouts on unmount
  useEffect(() => {
    return () => {
      if (textScaleTimeoutRef.current) {
        clearTimeout(textScaleTimeoutRef.current);
      }
      if (chordScaleTimeoutRef.current) {
        clearTimeout(chordScaleTimeoutRef.current);
      }
    };
  }, []);

  return {
    textScale,
    chordScale,
    isLoading,
    error,
    setTextScale,
    setChordScale,
  };
}
