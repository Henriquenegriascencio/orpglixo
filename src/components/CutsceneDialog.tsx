import React, { useCallback, useEffect, useState } from 'react';
import { Cutscene, CutsceneMessage } from '../types';
import { soundFX, bgm } from '../utils/audio';
import { useDeviceMode } from '../context/DeviceModeContext';
import { useTypewriterText } from '../utils/textSettings';

interface CutsceneDialogProps {
  cutscene: Cutscene;
  onClose: () => void;
  activeStepMessage?: CutsceneMessage | null;
  onAdvanceStep?: () => void;
  onSkipChoreographed?: () => void;
  stepCounterLabel?: string;
  preferredPosition?: 'top' | 'bottom';
}

export const CutsceneDialog: React.FC<CutsceneDialogProps> = ({
  cutscene,
  onClose,
  activeStepMessage,
  onAdvanceStep,
  onSkipChoreographed,
  preferredPosition = 'bottom',
}) => {
  const { isMobile } = useDeviceMode();
  const [currentIndex, setCurrentIndex] = useState(0);

  const isChoreographed = Boolean(cutscene.steps && cutscene.steps.length > 0);
  const currentMsg = isChoreographed ? activeStepMessage || null : cutscene.messages[currentIndex];
  const fullText = currentMsg?.text || '';
  const { displayedText, isTyping, revealAll } = useTypewriterText(fullText);

  useEffect(() => {
    setCurrentIndex(0);
  }, [cutscene.id]);

  // Duck music volume while cutscene is open
  useEffect(() => {
    bgm.setDucked(true);
    return () => {
      bgm.setDucked(false);
    };
  }, []);

  const handleNext = useCallback(() => {
    if (!currentMsg) return;
    if (isTyping) {
      revealAll();
      return;
    }

    if (isChoreographed) {
      soundFX.playSelect();
      onAdvanceStep?.();
      return;
    }

    if (currentIndex < cutscene.messages.length - 1) {
      soundFX.playSelect();
      setCurrentIndex(prev => prev + 1);
    } else {
      soundFX.playSelect();
      onClose();
    }
  }, [currentMsg, isTyping, revealAll, isChoreographed, onAdvanceStep, currentIndex, cutscene.messages.length, onClose]);

  const handleSkip = useCallback((e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    soundFX.playCancel();
    if (isChoreographed && onSkipChoreographed) {
      onSkipChoreographed();
    } else {
      onClose();
    }
  }, [isChoreographed, onSkipChoreographed, onClose]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        if (!currentMsg) return;
        e.preventDefault();
        handleNext();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        handleSkip();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentMsg, handleNext, handleSkip]);

  // During non-dialogue choreography steps (pans, actor walks, emotes), keep canvas unobstructed with a subtle top Skip button
  if (isChoreographed && !currentMsg) {
    return (
      <div className="fixed inset-x-0 top-0 z-[100] flex justify-end p-3 sm:p-4 pointer-events-none select-none safe-pt">
        <button
          id="cutscene_skip_choreo_btn"
          type="button"
          onClick={handleSkip}
          className="pointer-events-auto min-h-[44px] px-4 py-2 rounded-md border-2 border-[#c4cbdb] bg-[#0d1250]/90 hover:bg-[#1d2794] text-slate-100 text-xs sm:text-sm font-mono uppercase tracking-widest shadow-[0_4px_14px_rgba(0,0,0,0.85)] cursor-pointer active:scale-95 transition-transform"
        >
          PULAR CENA
        </button>
      </div>
    );
  }

  if (!currentMsg) return null;

  const isTop = preferredPosition === 'top';

  return (
    <div
      className={`fixed inset-0 z-[100] flex ${isTop ? 'items-start' : 'items-end'} justify-center pointer-events-auto select-none bg-transparent ${
        isTop
          ? (isMobile ? 'pt-2.5 px-2.5 safe-pt' : 'pt-4 sm:pt-6 px-4 sm:px-8')
          : (isMobile ? 'pb-2.5 px-2.5 safe-pb' : 'pb-5 sm:pb-7 px-4 sm:px-8')
      }`}
    >
      {/* Simplified FF6 Dialogue Box: Speaker Name + Dialogue Text */}
      <div
        id="cutscene_dialogue_box"
        onClick={handleNext}
        className={`w-full rounded-[6px] border-[3px] border-[#c4cbdb] shadow-[inset_0_0_0_2px_#000000,0_10px_35px_rgba(0,0,0,0.95)] cursor-pointer relative font-mono flex flex-col justify-between ${
          isMobile
            ? 'max-w-full min-h-[120px] max-h-[42dvh] p-3.5'
            : 'max-w-6xl min-h-[125px] sm:min-h-[140px] p-4 sm:p-5'
        }`}
        style={{
          background: 'linear-gradient(to bottom, #1d2794 0%, #151b70 45%, #0d1250 80%, #060930 100%)',
        }}
      >
        {/* Header: Speaker Name + Skip button */}
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-blue-400/25 mb-2">
          <span
            className={`font-bold uppercase tracking-wider text-yellow-300 truncate ${
              isMobile ? 'text-[26px] leading-[22px]' : 'text-xl sm:text-2xl'
            }`}
            style={{ textShadow: '2px 2px 0px #000000' }}
          >
            {currentMsg.speaker}
          </span>

          <button
            id="cutscene_skip_btn"
            type="button"
            onClick={handleSkip}
            className={`${isMobile ? 'min-h-[44px] px-4 py-1.5 text-[22px] leading-[18px]' : 'min-h-[32px] px-3 py-1 text-xs sm:text-sm'} rounded border border-slate-400/60 bg-black/40 hover:bg-white/15 text-slate-200 hover:text-white font-mono tracking-wider transition-colors uppercase shrink-0 cursor-pointer`}
            style={{ textShadow: '1px 1px 0px #000' }}
          >
            Pular
          </button>
        </div>

        {/* Dialogue Text Content */}
        <div
          className={`text-white tracking-wide font-mono overflow-y-auto custom-scrollbar pr-1 ${
            isMobile
              ? 'text-[26px] leading-[22px]'
              : 'text-2xl sm:text-[30px] md:text-[34px] leading-tight pr-6'
          }`}
          style={{ textShadow: '2px 2px 0px #000000' }}
        >
          <span className="whitespace-pre-wrap">{displayedText}</span>
        </div>

        {/* Bottom Right: Classic FF6 Advance Prompt */}
        <div className="flex justify-end items-center mt-2 pt-1 min-h-[20px]">
          {!isTyping && (
            <span
              className={`text-cyan-200 ${isMobile ? 'text-[20px] leading-[16px]' : 'text-xs sm:text-sm'} uppercase tracking-wider animate-pulse select-none`}
              style={{ textShadow: '1px 1px 0px #000000' }}
            >
              {isMobile ? 'TOQUE PARA AVANCAR ▼' : 'AVANCAR ▼'}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
