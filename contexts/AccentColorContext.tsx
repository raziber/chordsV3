/**
 * AccentColorContext - Provides global accent color with persistence
 * Author: Razi Berg
 */

// ======================= Imports =======================
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { DatabaseService, DEFAULT_ACCENT_COLOR } from '@/services/databaseService';

// ======================= Types =======================
interface AccentColorContextValue {
  accentColor: string;
  setAccentColor: (color: string) => void;
}

// ======================= Context =======================
const AccentColorContext = createContext<AccentColorContextValue>({
  accentColor: DEFAULT_ACCENT_COLOR,
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  setAccentColor: () => {},
});

// ======================= Provider =======================
export const AccentColorProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user } = useAuth();
  const [accentColor, setAccentColorState] = useState(DEFAULT_ACCENT_COLOR);
  const saveTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const loadAccentColor = async () => {
      if (!user?.id) return;
      try {
        const color = await DatabaseService.getAccentColor(user.id);
        setAccentColorState(color);
      } catch {
        setAccentColorState(DEFAULT_ACCENT_COLOR);
      }
    };
    loadAccentColor();
  }, [user?.id]);

  const saveAccentColor = async (color: string) => {
    if (!user?.id) return;
    try {
      await DatabaseService.updateAccentColor(user.id, color);
    } catch {
      // Ignore save errors
    }
  };

  const debouncedSave = (color: string) => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    saveTimeoutRef.current = setTimeout(() => {
      saveAccentColor(color);
    }, 500) as unknown as number;
  };

  const setAccentColor = (color: string) => {
    setAccentColorState(color);
    debouncedSave(color);
  };

  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  return (
    <AccentColorContext.Provider value={{ accentColor, setAccentColor }}>
      {children}
    </AccentColorContext.Provider>
  );
};

// ======================= Hook =======================
export const useAccentColor = () => useContext(AccentColorContext);
