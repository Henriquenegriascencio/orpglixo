import React, { useState, useEffect, useCallback } from 'react';
import { DeviceMode, useDeviceMode } from '../context/DeviceModeContext';
import { soundFX } from '../utils/audio';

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
  const { deviceMode, suggestedMode: ctxSuggestedMode, setDeviceMode } = useDeviceMode();
  const resolvedSuggested = suggestedMode ?? ctxSuggestedMode;
  const resolvedInitial = initialMode ?? deviceMode ?? resolvedSuggested;
  const [focused, setFocused] = useState<DeviceMode>(resolvedInitial);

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
      className="relative w-full h-full min-h-[100dvh] bg-[#04071a] text-white flex flex-col items-center justify-center p-4 sm:p-6 overflow-y-auto select-none font-mono"
      style={{
        backgroundImage:
          'radial-gradient(circle at 50% 25%, rgba(56, 189, 248, 0.14) 0%, rgba(15, 23, 68, 0.55) 45%, rgba(2, 4, 18, 0.98) 100%)',
      }}
    >
      <div
        className="w-full max-w-2xl rounded-xl border-[3px] border-[#cbd5e1] p-4 sm:p-6 shadow-[inset_0_0_0_2px_#050518,0_16px_40px_rgba(0,0,0,0.85)] flex flex-col gap-4 sm:gap-5"
        style={{
          background: 'linear-gradient(to bottom, #3545b0 0%, #1d2770 40%, #0e1447 78%, #040620 100%)',
        }}
      >
        <div className="flex flex-col items-center text-center gap-1 border-b border-blue-400/40 pb-3">
          <span className="text-xs sm:text-sm text-cyan-300 tracking-[0.2em] uppercase">
            CONFIGURACAO INICIAL DE TELA E CONTROLES
          </span>
          <h1 className="text-xl sm:text-3xl text-yellow-300 uppercase tracking-wider drop-shadow-[2px_2px_0_#000]">
            QUAL DISPOSITIVO VOCE ESTA USANDO
          </h1>
          <p className="text-xs sm:text-sm text-slate-200 max-w-lg leading-snug">
            Escolha como deseja jogar. Voce pode trocar este modo depois nas opcoes a qualquer momento.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          {/* Option 1: PC */}
          <button
            id="device_choice_pc"
            type="button"
            onMouseEnter={() => setFocused('pc')}
            onClick={() => handleSelect('pc')}
            className={`min-h-[132px] p-4 rounded-lg border-2 text-left flex flex-col justify-between gap-3 transition-all cursor-pointer active:scale-[0.98] ${
              focused === 'pc'
                ? 'bg-blue-700/60 border-yellow-300 ring-2 ring-yellow-400 shadow-[0_0_20px_rgba(250,204,21,0.4)]'
                : 'bg-black/45 border-slate-400/60 hover:bg-blue-900/40'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-11 h-11 rounded-md border border-cyan-300/70 bg-slate-950/80 flex items-center justify-center shrink-0">
                  <svg viewBox="0 0 24 24" className="w-7 h-7 text-cyan-300" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="2" y="3" width="20" height="14" rx="2" />
                    <path d="M8 21h8M12 17v4" />
                  </svg>
                </div>
                <div>
                  <div className="text-base sm:text-lg text-white uppercase tracking-wider drop-shadow-[1px_1px_0_#000]">
                    PC - TECLADO E MOUSE
                  </div>
                  <div className="text-xs text-cyan-300 uppercase">
                    {resolvedSuggested === 'pc' ? 'RECOMENDADO PARA SUA TELA' : 'MODO CLASSICO WIDESCREEN'}
                  </div>
                </div>
              </div>
              {focused === 'pc' && <span className="text-yellow-300 text-sm shrink-0">►</span>}
            </div>

            <div className="text-xs sm:text-sm text-slate-200 leading-snug">
              Janela widescreen classica com controles por WASD, setas, atalho M e interface completa de desktop.
            </div>
          </button>

          {/* Option 2: MOBILE */}
          <button
            id="device_choice_mobile"
            type="button"
            onMouseEnter={() => setFocused('mobile')}
            onClick={() => handleSelect('mobile')}
            className={`min-h-[132px] p-4 rounded-lg border-2 text-left flex flex-col justify-between gap-3 transition-all cursor-pointer active:scale-[0.98] ${
              focused === 'mobile'
                ? 'bg-blue-700/60 border-yellow-300 ring-2 ring-yellow-400 shadow-[0_0_20px_rgba(250,204,21,0.4)]'
                : 'bg-black/45 border-slate-400/60 hover:bg-blue-900/40'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-11 h-11 rounded-md border border-amber-300/70 bg-slate-950/80 flex items-center justify-center shrink-0">
                  <svg viewBox="0 0 24 24" className="w-7 h-7 text-amber-300" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="6" y="2" width="12" height="20" rx="2" />
                    <circle cx="12" cy="18" r="1" fill="currentColor" />
                  </svg>
                </div>
                <div>
                  <div className="text-base sm:text-lg text-white uppercase tracking-wider drop-shadow-[1px_1px_0_#000]">
                    CELULAR - TOUCH MOBILE
                  </div>
                  <div className="text-xs text-amber-300 uppercase">
                    {resolvedSuggested === 'mobile' ? 'RECOMENDADO PARA SEU CELULAR' : 'TELA CHEIA RESPONSIVA'}
                  </div>
                </div>
              </div>
              {focused === 'mobile' && <span className="text-yellow-300 text-sm shrink-0">►</span>}
            </div>

            <div className="text-xs sm:text-sm text-slate-200 leading-snug">
              Tela cheia sem bordas, D-Pad virtual, toque direto no mapa, menus em gavetas e botoes grandes.
            </div>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-blue-400/30">
          <span className="text-xs text-slate-300 text-center sm:text-left">
            Deteccao automatica sugeriu: {resolvedSuggested === 'mobile' ? 'CELULAR - TOUCH MOBILE' : 'PC - TECLADO E MOUSE'}
          </span>
          <button
            id="device_choice_confirm"
            type="button"
            onClick={() => handleSelect(focused)}
            className="w-full sm:w-auto min-h-[48px] px-6 py-2.5 rounded-lg bg-yellow-400 hover:bg-yellow-300 text-slate-950 border-2 border-white uppercase tracking-wider text-sm sm:text-base whitespace-nowrap shrink-0 cursor-pointer shadow-lg active:scale-95 transition-transform"
          >
            CONFIRMAR {focused === 'mobile' ? 'CELULAR' : 'PC'}
          </button>
        </div>
      </div>
    </div>
  );
};
