import React, { useState, useEffect, useCallback } from 'react';
import { DeviceMode, useDeviceMode } from '../context/DeviceModeContext';
import { soundFX } from '../utils/audio';
import { useLanguage } from '../utils/languageSettings';

interface DeviceSelectModalProps {
  suggestedMode?: DeviceMode;
  initialMode?: DeviceMode;
  onConfirm?: (mode: DeviceMode) => void;
  onComplete?: () => void;
}

export const DeviceSelectModal: React.FC<DeviceSelectModalProps> = ({
  suggestedMode,
  initialMode,
  onConfirm,
  onComplete,
}) => {
  const { deviceMode, suggestedMode: ctxSuggestedMode, setDeviceMode, isLandscape } = useDeviceMode();
  const [language, setLanguage] = useLanguage();
  const en = language === 'en';
  const resolvedSuggested = suggestedMode ?? ctxSuggestedMode;
  const resolvedInitial = initialMode ?? deviceMode ?? resolvedSuggested;
  const [focused, setFocused] = useState<DeviceMode>(resolvedInitial);
  const compactLandscape = isLandscape && typeof window !== 'undefined' && window.innerHeight <= 520;

  const handleSelect = useCallback(
    (mode: DeviceMode) => {
      setFocused(mode);
      soundFX.playSelect();
      setDeviceMode(mode);
      if (typeof onConfirm === 'function') {
        onConfirm(mode);
      }
      if (typeof onComplete === 'function') {
        onComplete();
      }
    },
    [setDeviceMode, onConfirm, onComplete]
  );

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        soundFX.playCursor();
        setFocused('pc');
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        soundFX.playCursor();
        setFocused('mobile');
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleSelect(focused);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [focused, handleSelect]);

  return (
    <div
      id="device_select_screen"
      className="absolute inset-0 bg-black text-white flex items-center justify-center p-4 safe-px safe-pt safe-pb select-none font-mono overflow-y-auto"
    >
      <div
        className={`w-full rounded-lg border-[3px] border-[#cbd5e1] shadow-[inset_0_0_0_2px_#050518,0_12px_28px_rgba(0,0,0,0.85)] flex flex-col ${
          compactLandscape ? 'max-w-xl p-3.5 gap-3' : 'max-w-md p-5 sm:p-6 gap-5'
        }`}
        style={{
          background: 'linear-gradient(to bottom, #3545b0 0%, #1d2770 45%, #0a0f38 100%)',
        }}
      >
        <h1 className={`text-center text-yellow-300 uppercase tracking-wider drop-shadow-[2px_2px_0_#000] border-b border-blue-300/30 ${
          compactLandscape ? 'text-[24px] leading-[20px] pb-2' : 'text-[28px] leading-[24px] sm:text-2xl pb-3'
        }`}>
          {en ? 'SELECT DEVICE' : 'SELECIONE O DISPOSITIVO'}
        </h1>

        <div className={`grid gap-3 ${compactLandscape ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-2'}`}>
          <button
            id="device_choice_pc"
            type="button"
            onMouseEnter={() => setFocused('pc')}
            onClick={() => handleSelect('pc')}
            className={`${compactLandscape ? 'min-h-[72px] py-2.5 flex-row' : 'min-h-[88px] sm:min-h-[108px] py-4 flex sm:flex-col'} px-4 rounded-lg border-2 flex items-center justify-center gap-3 transition-all cursor-pointer active:scale-[0.98] ${
              focused === 'pc'
                ? 'bg-blue-700/70 border-yellow-300 shadow-[0_0_12px_rgba(250,204,21,0.35)]'
                : 'bg-black/45 border-slate-400/60 hover:bg-blue-900/40'
            }`}
          >
            <svg viewBox="0 0 24 24" className="w-8 h-8 text-cyan-300 shrink-0" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="3" width="20" height="14" rx="2" />
              <path d="M8 21h8M12 17v4" />
            </svg>
            <span className="text-[28px] leading-[22px] sm:text-xl text-white uppercase tracking-wider drop-shadow-[1px_1px_0_#000]">
              {focused === 'pc' ? '► ' : ''}PC
            </span>
          </button>

          <button
            id="device_choice_mobile"
            type="button"
            onMouseEnter={() => setFocused('mobile')}
            onClick={() => handleSelect('mobile')}
            className={`${compactLandscape ? 'min-h-[72px] py-2.5 flex-row' : 'min-h-[88px] sm:min-h-[108px] py-4 flex sm:flex-col'} px-4 rounded-lg border-2 flex items-center justify-center gap-3 transition-all cursor-pointer active:scale-[0.98] ${
              focused === 'mobile'
                ? 'bg-blue-700/70 border-yellow-300 shadow-[0_0_12px_rgba(250,204,21,0.35)]'
                : 'bg-black/45 border-slate-400/60 hover:bg-blue-900/40'
            }`}
          >
            <svg viewBox="0 0 24 24" className="w-8 h-8 text-amber-300 shrink-0" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="6" y="2" width="12" height="20" rx="2" />
              <circle cx="12" cy="18" r="1" fill="currentColor" />
            </svg>
            <span className="text-[28px] leading-[22px] sm:text-xl text-white uppercase tracking-wider drop-shadow-[1px_1px_0_#000]">
              {focused === 'mobile' ? '► ' : ''}{en ? 'MOBILE' : 'CELULAR'}
            </span>
          </button>
        </div>

        <div className="flex items-center justify-center gap-3 pt-2 border-t border-blue-300/25">
          <button
            id="device_lang_pt"
            type="button"
            onClick={() => {
              soundFX.playCursor();
              setLanguage('pt');
            }}
            className={`min-h-[40px] px-4 py-1 rounded border text-[20px] leading-[18px] sm:text-base uppercase tracking-wider cursor-pointer transition-colors ${
              language === 'pt'
                ? 'bg-blue-700/80 border-yellow-300 text-yellow-300'
                : 'bg-black/40 border-slate-500/60 text-slate-300 hover:text-white'
            }`}
          >
            Portugues
          </button>
          <button
            id="device_lang_en"
            type="button"
            onClick={() => {
              soundFX.playCursor();
              setLanguage('en');
            }}
            className={`min-h-[40px] px-4 py-1 rounded border text-[20px] leading-[18px] sm:text-base uppercase tracking-wider cursor-pointer transition-colors ${
              language === 'en'
                ? 'bg-blue-700/80 border-yellow-300 text-yellow-300'
                : 'bg-black/40 border-slate-500/60 text-slate-300 hover:text-white'
            }`}
          >
            English
          </button>
        </div>
      </div>
    </div>
  );
};
