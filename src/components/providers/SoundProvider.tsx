"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { soundEngine, type SoundEffectType } from "@/lib/audio/sound";

interface SoundContextValue {
  enabled: boolean;
  volume: number;
  toggleSound: () => void;
  setVolume: (v: number) => void;
  playSound: (effect: SoundEffectType) => void;
}

const SoundContext = createContext<SoundContextValue>({
  enabled: true,
  volume: 0.6,
  toggleSound: () => {},
  setVolume: () => {},
  playSound: () => {},
});

const STORAGE_KEY = "bb_sound_prefs_v1";

export function SoundProvider({ children }: { children: React.ReactNode }) {
  const [enabled, setEnabled] = useState(true);
  const [volume, setVolumeState] = useState(0.6);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { enabled?: boolean; volume?: number };
        if (typeof parsed.enabled === "boolean") setEnabled(parsed.enabled);
        if (typeof parsed.volume === "number") setVolumeState(parsed.volume);
      }
    } catch {
      // Ignore storage failures
    }
  }, []);

  const persist = (nextEnabled: boolean, nextVol: number) => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ enabled: nextEnabled, volume: nextVol })
      );
    } catch {
      // Ignore
    }
  };

  const toggleSound = useCallback(() => {
    setEnabled((prev) => {
      const next = !prev;
      persist(next, volume);
      if (next) soundEngine.play("click", true, volume);
      return next;
    });
  }, [volume]);

  const setVolume = useCallback(
    (v: number) => {
      const clamped = Math.min(1, Math.max(0, v));
      setVolumeState(clamped);
      persist(enabled, clamped);
    },
    [enabled]
  );

  const playSound = useCallback(
    (effect: SoundEffectType) => {
      soundEngine.play(effect, enabled, volume);
    },
    [enabled, volume]
  );

  return (
    <SoundContext.Provider value={{ enabled, volume, toggleSound, setVolume, playSound }}>
      {children}
    </SoundContext.Provider>
  );
}

export function useSound() {
  return useContext(SoundContext);
}
