import React, { useState, useRef, useEffect } from 'react';
import { PomodoroPresetMinutes, usePomodoro } from '../hooks/usePomodoro';
import {
  AMBIENT_SOUND_LABELS,
  AmbientAudioSynthesizer,
  AmbientSoundMode,
} from '../utils/audio';
import { MacWindow } from './ui/MacWindow';

export interface MacAudioWidgetProps {
  onShowToast: (message: string) => void;
}

const SOUND_BUTTONS: { mode: AmbientSoundMode; label: string }[] = [
  { mode: 'off', label: 'Off' },
  { mode: 'breeze', label: 'Brisa' },
  { mode: 'rain', label: 'Lluvia' },
  { mode: 'birds', label: 'Pájaros' },
];

const POMODORO_PRESETS: PomodoroPresetMinutes[] = [25, 15, 5];

export const MacAudioWidget: React.FC<MacAudioWidgetProps> = ({ onShowToast }) => {
  const [soundMode, setSoundMode] = useState<AmbientSoundMode>('off');
  const [volume, setVolume] = useState<number>(35);
  const synthRef = useRef<AmbientAudioSynthesizer | null>(null);

  const pomodoro = usePomodoro(() => {
    onShowToast('¡Sesión de lectura completada!');
  });

  useEffect(() => {
    synthRef.current = new AmbientAudioSynthesizer();
    return () => {
      if (synthRef.current) {
        synthRef.current.dispose();
        synthRef.current = null;
      }
    };
  }, []);

  const handleSelectSound = (mode: AmbientSoundMode) => {
    setSoundMode(mode);
    if (!synthRef.current) {
      synthRef.current = new AmbientAudioSynthesizer();
    }
    const ok = synthRef.current.setSoundMode(mode, volume);
    if (!ok) {
      onShowToast('Audio no disponible en este navegador');
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextVol = Number(e.target.value);
    setVolume(nextVol);
    if (synthRef.current) {
      synthRef.current.setVolume(nextVol);
    }
  };

  return (
    <MacWindow as="aside" size="sm" title="Mac_Audio.app">
      <div className="p-4 flex flex-col gap-4 text-xs font-mono-mac">
        {/* Ambient Soundscape */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold uppercase tracking-wider">
              Ambiente de lectura
            </span>
            <span id="audio-status-label" className="text-[11px] opacity-75">
              {AMBIENT_SOUND_LABELS[soundMode] || 'Silencio'}
            </span>
          </div>
          <div id="ambient-buttons" className="grid grid-cols-4 gap-1.5">
            {SOUND_BUTTONS.map((btn) => {
              const isActive = soundMode === btn.mode;
              return (
                <button
                  key={btn.mode}
                  type="button"
                  data-sound={btn.mode}
                  onClick={() => handleSelectSound(btn.mode)}
                  className={`mac-btn py-1.5 text-[11px] text-center ${
                    isActive ? 'mac-chip-active' : ''
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2 pt-1">
            <span className="text-[10px] uppercase opacity-75">Vol</span>
            <input
              id="audio-volume"
              type="range"
              min={0}
              max={100}
              value={volume}
              onChange={handleVolumeChange}
              className="flex-1 accent-current cursor-pointer"
              aria-label="Volumen ambiental"
            />
          </div>
        </div>

        {/* Reading Pomodoro Timer */}
        <div className="border-t-2 pt-3 space-y-2.5 border-[var(--mac-border)]">
          <div className="flex items-center justify-between">
            <span className="font-bold uppercase tracking-wider">
              Pomodoro Lectura
            </span>
            <div className="flex items-center gap-1">
              {POMODORO_PRESETS.map((mins) => {
                const isActive = pomodoro.presetMinutes === mins;
                return (
                  <button
                    key={mins}
                    type="button"
                    data-pomo-min={mins}
                    onClick={() => pomodoro.selectPreset(mins)}
                    className={`pomo-preset mac-btn px-1.5 py-0.5 text-[10px] ${
                      isActive ? 'mac-chip-active' : ''
                    }`}
                  >
                    {mins}m
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex items-center justify-between gap-2 px-3 py-2 border-2 rounded-md border-[var(--mac-border)] bg-[var(--mac-surface-alt)]">
            <span id="pomo-display" className="font-pixel text-lg tracking-wider">
              {pomodoro.formattedTime}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                id="btn-pomo-toggle"
                type="button"
                onClick={pomodoro.toggle}
                className="mac-btn-primary px-2.5 py-1 text-[11px] font-semibold"
              >
                {pomodoro.isRunning ? 'Pausar' : 'Iniciar'}
              </button>
              <button
                id="btn-pomo-reset"
                type="button"
                onClick={pomodoro.reset}
                aria-label="Reiniciar temporizador Pomodoro"
                className="mac-btn px-2 py-1 text-[11px]"
              >
                ↺
              </button>
            </div>
          </div>
        </div>
      </div>
    </MacWindow>
  );
};
