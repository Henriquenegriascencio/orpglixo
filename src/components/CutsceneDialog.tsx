import React, { useCallback, useEffect, useState } from 'react';
import { Cutscene, CutsceneMessage } from '../types';
import { soundFX, bgm } from '../utils/audio';
import { useDeviceMode } from '../context/DeviceModeContext';
import { useTypewriterText } from '../utils/textSettings';
import { useLanguage } from '../utils/languageSettings';

interface CutsceneDialogProps {
  cutscene: Cutscene;
  onClose: () => void;
  activeStepMessage?: CutsceneMessage | null;
  onAdvanceStep?: () => void;
  onSkipChoreographed?: () => void;
  stepCounterLabel?: string;
  preferredPosition?: 'top' | 'bottom';
  onSkipDialogue?: () => void;
}

export const CutsceneDialog: React.FC<CutsceneDialogProps> = ({
  cutscene,
  onClose,
  activeStepMessage,
  onAdvanceStep,
  onSkipChoreographed,
  preferredPosition = 'bottom',
  onSkipDialogue,
}) => {
  const { isMobile, isMobileLandscape } = useDeviceMode();
  const [language] = useLanguage();
  const en = language === 'en';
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
    onSkipDialogue?.();
    if (isChoreographed && onSkipChoreographed) {
      onSkipChoreographed();
    } else {
      onClose();
    }
  }, [isChoreographed, onSkipChoreographed, onClose, onSkipDialogue]);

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
          {en ? 'SKIP SCENE' : 'PULAR CENA'}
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
          ? (isMobile ? 'pt-2 px-2.5 safe-pt safe-px' : 'pt-4 sm:pt-6 px-4 sm:px-8')
          : (isMobile ? 'pb-2 px-2.5 safe-pb safe-px' : 'pb-5 sm:pb-7 px-4 sm:px-8')
      }`}
    >
      {/* Simplified FF6 Dialogue Box: Speaker Name + Dialogue Text */}
      <div
        id="cutscene_dialogue_box"
        onClick={handleNext}
        className={`w-full rounded-[6px] border-[3px] border-[#c4cbdb] shadow-[inset_0_0_0_2px_#000000,0_10px_35px_rgba(0,0,0,0.95)] cursor-pointer relative font-mono flex flex-col ${
          isMobileLandscape
            ? 'max-w-3xl max-h-[42dvh] px-4 py-2.5'
            : isMobile
              ? 'max-w-full max-h-[42dvh] p-3.5'
              : 'max-w-6xl max-h-[38dvh] px-4 py-3.5 sm:px-5 sm:py-4'
        }`}
        style={{
          background: 'linear-gradient(to bottom, #1d2794 0%, #151b70 45%, #0d1250 80%, #060930 100%)',
        }}
      >
        {/* Header: Speaker Name + Skip button */}
        <div className={`flex items-center justify-between gap-2 shrink-0 ${isMobileLandscape ? 'pb-0.5 mb-0.5' : 'pb-1 mb-1'}`}>
          <span
            className={`font-bold uppercase tracking-wider text-white truncate ${
              isMobileLandscape
                ? 'text-[22px] leading-[19px]'
                : isMobile
                  ? 'text-[26px] leading-[22px]'
                  : 'text-[24px] leading-[20px] sm:text-[26px] sm:leading-[22px]'
            }`}
            style={{ textShadow: '2px 2px 0px #000000' }}
          >
            {currentMsg.speaker}
          </span>

          <button
            id="cutscene_skip_btn"
            type="button"
            onClick={handleSkip}
            className={`${
              isMobileLandscape
                ? 'min-h-[36px] px-3 py-1 text-[19px] leading-[16px]'
                : isMobile
                  ? 'min-h-[44px] px-4 py-1.5 text-[22px] leading-[18px]'
                  : 'min-h-[30px] px-3 py-1 text-xs sm:text-sm'
            } rounded border border-slate-400/60 bg-black/40 hover:bg-white/15 text-slate-200 hover:text-white font-mono tracking-wider transition-colors uppercase shrink-0 cursor-pointer`}
            style={{ textShadow: '1px 1px 0px #000' }}
          >
            {en ? 'Skip' : 'Pular'}
          </button>
        </div>

        {/* Dialogue Text Content */}
        <div
          className={`text-white tracking-wide font-mono overflow-y-auto custom-scrollbar pr-1 ${
            isMobileLandscape
              ? 'text-[22px] leading-[19px]'
              : isMobile
                ? 'text-[26px] leading-[22px]'
                : 'text-[26px] leading-[22px] sm:text-[30px] sm:leading-[25px] md:text-[32px] md:leading-[27px] pr-4'
          }`}
          style={{ textShadow: '2px 2px 0px #000000' }}
        >
          <span className="whitespace-pre-wrap">{displayedText}</span>
        </div>
      </div>
    </div>
  );
};
