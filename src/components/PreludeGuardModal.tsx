import React, { useEffect } from 'react';
import { soundFX } from '../utils/audio';
import { useDeviceMode } from '../context/DeviceModeContext';
import { useTypewriterText } from '../utils/textSettings';
import { useLanguage } from '../utils/languageSettings';

interface PreludeGuardModalProps {
  step: 'WARN' | 'ESCORT';
  onInsist: () => void;
  onConfirmEscort: () => void;
  onClose: () => void;
}

export const PreludeGuardModal: React.FC<PreludeGuardModalProps> = ({
  step,
  onInsist,
  onConfirmEscort,
  onClose,
}) => {
  const { isMobile } = useDeviceMode();
  const [language] = useLanguage();
  const en = language === 'en';

  const messageText = en
    ? (step === 'WARN'
        ? 'Whoa there, travelers! Prelude Cave right ahead is crawling with monsters way too nasty for rookies! Turn around and talk to the King of Cornelia in the castle west of here first.'
        : 'What?! You are seriously going to keep insisting?! You know what? Since you are in such a rush to find trouble, I am escorting you straight to the King of Cornelia myself!')
    : (step === 'WARN'
        ? 'Ei, alto lá, viajantes! A Caverna do Prelúdio logo adiante está infestada de monstros perigosos demais para novatos! Voltem e falem primeiro com o Rei de Cornélia, no castelo ao oeste.'
        : 'O quê?! Vocês vão ficar insistindo mesmo assim?! Querem saber? Já que têm tanta pressa para arrumar encrenca, eu mesmo vou escoltar vocês agora direto até o Rei de Cornélia!');

  const { displayedText, isTyping, revealAll } = useTypewriterText(messageText);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        soundFX.playCancel();
        onClose();
        return;
      }
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        if (isTyping) {
          revealAll();
          return;
        }
        if (step === 'WARN') {
          soundFX.playSelect();
          onInsist();
        } else {
          soundFX.playSelect();
          onConfirmEscort();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isTyping, revealAll, step, onInsist, onConfirmEscort, onClose]);

  return (
    <div
      className={`fixed inset-0 z-50 flex items-end justify-center ${
        isMobile ? 'pb-2 px-2 safe-pb' : 'pb-6 md:pb-8 px-4'
      } bg-black/35 select-none`}
      onClick={() => {
        if (isTyping) revealAll();
      }}
    >
      <div
        id="prelude_guard_dialog_box"
        onClick={(e) => {
          e.stopPropagation();
          if (isTyping) revealAll();
        }}
        className={`w-full max-w-5xl bg-gradient-to-b from-[#1d2794] via-[#151b70] to-[#060930] border-4 border-[#d8d8d8] ${
          isMobile ? 'rounded-xl p-3.5 max-h-[54dvh] overflow-y-auto' : 'rounded-2xl p-5 md:p-6'
        } shadow-[0_12px_40px_rgba(0,0,0,0.9),inset_0_0_0_2px_#000028] text-white relative font-mono`}
      >
        <div className="flex items-center justify-between pb-1 mb-1.5 gap-2">
          <div className="flex items-center min-w-0">
            <div className="min-w-0">
              <div
                className={`text-white font-black ${
                  isMobile ? 'text-[26px] leading-[22px]' : 'text-sm sm:text-base md:text-lg'
                } tracking-wider uppercase drop-shadow-[0_1px_2px_#000] truncate`}
              >
                {en ? 'Prelude Guard' : 'Guarda do Prelúdio'}
              </div>
              <div
                className={`text-slate-300 font-bold ${
                  isMobile ? 'text-[18px] leading-[15px]' : 'text-xs'
                } uppercase tracking-wide`}
              >
                {en ? 'Royal Sentry' : 'Sentinela Real'}
              </div>
            </div>
          </div>

          <button
            id="prelude_guard_close_btn"
            onClick={() => {
              soundFX.playCancel();
              onClose();
            }}
            className={`${
              isMobile ? 'min-h-[44px] px-3.5 py-1 text-[22px] leading-[18px]' : 'min-h-[40px] px-3 py-1 text-xs'
            } bg-black/40 hover:bg-black/60 rounded text-slate-200 hover:text-white border border-slate-500 transition-all uppercase shrink-0 cursor-pointer`}
          >
            {en ? 'Close' : 'Fechar'}
          </button>
        </div>

        <div className="py-1 mb-3">
          <p
            className={`text-white font-mono font-bold tracking-wide drop-shadow-[1px_1px_0_#000] ${
              isMobile
                ? 'text-[24px] leading-[21px]'
                : 'text-[20px] leading-[20px] sm:text-[22px] sm:leading-[21px] md:text-[24px] md:leading-[23px]'
            }`}
          >
            {displayedText}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2.5 border-t border-blue-900/80">
          {step === 'WARN' ? (
            <>
              <button
                id="prelude_guard_back_btn"
                onClick={() => {
                  soundFX.playCancel();
                  onClose();
                }}
                className={`min-h-[44px] px-4 py-2 bg-slate-800/90 hover:bg-slate-700 text-slate-100 font-black rounded-lg border border-slate-400/70 transition-all uppercase tracking-wide cursor-pointer ${
                  isMobile ? 'text-[22px] leading-[18px]' : 'text-xs sm:text-sm'
                }`}
              >
                {en ? 'Back Off' : 'Recuar'}
              </button>
              <button
                id="prelude_guard_insist_btn"
                onClick={() => {
                  soundFX.playSelect();
                  onInsist();
                }}
                className={`min-h-[44px] px-4 py-2 bg-yellow-500 hover:bg-yellow-400 text-slate-950 font-black rounded-lg shadow-lg border border-yellow-200 transition-all uppercase tracking-wide cursor-pointer ${
                  isMobile ? 'text-[22px] leading-[18px]' : 'text-xs sm:text-sm'
                }`}
              >
                {en ? 'Insist on Entering' : 'Insistir na Entrada'}
              </button>
            </>
          ) : (
            <button
              id="prelude_guard_escort_btn"
              onClick={() => {
                soundFX.playSelect();
                onConfirmEscort();
              }}
              className={`min-h-[44px] px-5 py-2 bg-yellow-500 hover:bg-yellow-400 text-slate-950 font-black rounded-lg shadow-lg border border-yellow-200 transition-all uppercase tracking-wide cursor-pointer ${
                isMobile ? 'text-[22px] leading-[18px]' : 'text-xs sm:text-sm'
              }`}
            >
              {en ? 'Go With Guard to the King' : 'Ir com o Guarda até o Rei'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
