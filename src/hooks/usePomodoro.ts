import { useState, useEffect, useCallback, useRef } from 'react';

export type PomodoroPresetMinutes = 25 | 15 | 5;

export function formatPomodoroTime(totalSeconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const m = String(Math.floor(safeSeconds / 60)).padStart(2, '0');
  const s = String(safeSeconds % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export interface UsePomodoroReturn {
  presetMinutes: PomodoroPresetMinutes;
  remainingSec: number;
  isRunning: boolean;
  formattedTime: string;
  selectPreset: (minutes: PomodoroPresetMinutes) => void;
  toggle: () => void;
  reset: () => void;
}

export function usePomodoro(onComplete?: () => void): UsePomodoroReturn {
  const [presetMinutes, setPresetMinutes] = useState<PomodoroPresetMinutes>(25);
  const [remainingSec, setRemainingSec] = useState<number>(25 * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setRemainingSec((prev) => {
        if (prev > 1) {
          return prev - 1;
        }
        setIsRunning(false);
        if (onCompleteRef.current) {
          onCompleteRef.current();
        }
        return 0;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning]);

  const selectPreset = useCallback((minutes: PomodoroPresetMinutes) => {
    setIsRunning(false);
    setPresetMinutes(minutes);
    setRemainingSec(minutes * 60);
  }, []);

  const toggle = useCallback(() => {
    setIsRunning((prev) => !prev);
  }, []);

  const reset = useCallback(() => {
    setIsRunning(false);
    setRemainingSec(presetMinutes * 60);
  }, [presetMinutes]);

  return {
    presetMinutes,
    remainingSec,
    isRunning,
    formattedTime: formatPomodoroTime(remainingSec),
    selectPreset,
    toggle,
    reset,
  };
}
