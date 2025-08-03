/**
 * Hook for managing scale settings with Firebase persistence
 * Author: Razi Berg
 */

// ======================= Imports =======================
import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { ScaleSettings } from "@/services/userSettingsService";
import {
  getScaleSettings,
  updateScaleSettings,
} from "@/services/userSettingsService";

// ======================= Types =======================
export interface UseScaleSettingsReturn {
  textScale: number;
  chordScale: number;
  loading: boolean;
  error: string | null;
  setTextScale: (scale: number) => void;
  setChordScale: (scale: number) => void;
}

// ======================= Hook =======================
export const useScaleSettings = (): UseScaleSettingsReturn => {
  // ======================= State =======================
  const { user } = useAuth();
  const [textScale, setTextScaleState] = useState(1.0);
  const [chordScale, setChordScaleState] = useState(1.0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // ======================= Refs =======================
  const saveTimeoutRef = useRef<number | null>(null);

  // ======================= Effects =======================
  useEffect(() => {
    const loadSettings = async () => {
      if (!user?.id) {
        setLoading(false);
        return;
      }

      try {
        const settings = await getScaleSettings(user.id);
        setTextScaleState(settings.textScale);
        setChordScaleState(settings.chordScale);
        setError(null);
      } catch (err) {
        setError("Failed to load scale settings");
      } finally {
        setLoading(false);
      }
    };

    loadSettings();
  }, [user?.id]);

  // ======================= Handlers =======================
  const saveSettings = async (newTextScale: number, newChordScale: number) => {
    if (!user?.id) return;

    try {
      const settings: ScaleSettings = {
        textScale: newTextScale,
        chordScale: newChordScale,
      };
      await updateScaleSettings(user.id, settings);
      setError(null);
    } catch (err) {
      setError("Failed to save scale settings");
    }
  };

  const debouncedSave = (newTextScale: number, newChordScale: number) => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(() => {
      saveSettings(newTextScale, newChordScale);
    }, 1000) as unknown as number;
  };

  const setTextScale = (scale: number) => {
    setTextScaleState(scale);
    debouncedSave(scale, chordScale);
  };

  const setChordScale = (scale: number) => {
    setChordScaleState(scale);
    debouncedSave(textScale, scale);
  };

  // ======================= Cleanup =======================
  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  // ======================= Return =======================
  return {
    textScale,
    chordScale,
    loading,
    error,
    setTextScale,
    setChordScale,
  };
};
