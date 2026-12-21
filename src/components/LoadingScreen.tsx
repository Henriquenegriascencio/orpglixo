import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { loadGameAssets } from '../utils/assetLoader';
import { bgm } from '../utils/music';
import { soundFX } from '../utils/audio';
import { useLanguage } from '../utils/languageSettings';

interface LoadingScreenProps {
  onComplete: () => void;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ onComplete }) => {
  const [language] = useLanguage();
  const en = language === 'en';
  const [phase, setPhase] = useState<'loading' | 'disclaimer'>('loading');
  const [currentStep, setCurrentStep] = useState(0);
  const [totalSteps, setTotalSteps] = useState(7);
  const [currentLabel, setCurrentLabel] = useState(en ? 'Loading assets...' : 'Carregando recursos...');
  const [isAssetsLoaded, setIsAssetsLoaded] = useState(false);
  const hasStartedRef = useRef(false);

  useEffect(() => {
    if (hasStartedRef.current) return;
    hasStartedRef.current = true;

    loadGameAssets((current, total, label) => {
      setCurrentStep(current);
      setTotalSteps(total);
      setCurrentLabel(label);
    }).then(() => {
      setIsAssetsLoaded(true);
      // Small pause to let the 100% bar be visible, then transition to disclaimer
      setTimeout(() => {
        setPhase('disclaimer');
      }, 500);
    });
  }, []);

  const handleProceed = () => {
    if (phase !== 'disclaimer') return;
    soundFX.unlockAudio();
    bgm.unlockAudio();
    soundFX.playSelect();
    onComplete();
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (phase === 'disclaimer') {
        handleProceed();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [phase]);

  const percent = totalSteps > 0 ? Math.min(100, Math.round((currentStep / totalSteps) * 100)) : 0;

  return (
    <div 
      id="loading_screen_container"
      onClick={phase === 'disclaimer' ? handleProceed : undefined}
      className="absolute inset-0 bg-black flex flex-col items-center justify-center select-none overflow-hidden text-white"
    >
      <AnimatePresence mode="wait">
        {phase === 'loading' ? (
          /* ======================================================== */
          /* STAGE 1: Minimalist Black Screen with Loading Bar       */
          /* ======================================================== */
          <motion.div
            key="loading-stage"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="w-[480px] max-w-[88%] flex flex-col items-center text-center px-4"
          >
            {/* Minimalist Title */}
            <div className="text-[28px] leading-[22px] sm:text-3xl font-bold tracking-widest text-slate-300 mb-6 sm:mb-8 font-mono">
              {en ? 'LOADING...' : 'CARREGANDO...'}
            </div>

            {/* Progress Bar */}
            <div className="w-full h-4 bg-slate-950 border border-slate-700 rounded-sm p-0.5 mb-3 shadow-[0_0_15px_rgba(0,0,0,0.8)]">
              <motion.div 
                className="h-full bg-slate-200 transition-all duration-200 ease-out"
                style={{ width: `${percent}%` }}
              />
            </div>

            {/* Label and percentage */}
            <div className="w-full flex items-center justify-between text-[20px] leading-[16px] sm:text-base text-slate-400 font-mono tracking-wider">
              <span className="truncate max-w-[260px] sm:max-w-[320px] text-left">
                {currentLabel}
              </span>
              <span className="font-bold text-slate-300 ml-2 shrink-0">
                {en ? `${percent} of 100` : `${percent} de 100`}
              </span>
            </div>
          </motion.div>
        ) : (
          /* ======================================================== */
          /* STAGE 2: Classic Photosensitivity-Style Chorume Warning  */
          /* ======================================================== */
          <motion.div
            key="disclaimer-stage"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
            className="w-full h-full bg-black flex flex-col items-center justify-center px-6 sm:px-12 py-8 cursor-pointer"
          >
            <div className="w-full max-w-[780px] flex flex-col items-center text-center">
              {/* Classic Minimal Warning Header */}
              <div className="w-full flex flex-col items-center pb-4 mb-6 sm:mb-8 border-b border-white/25">
                <span className="text-[20px] leading-[18px] sm:text-sm text-slate-400 tracking-[0.28em] uppercase mb-2 font-mono">
                  {en ? 'READ BEFORE PLAYING' : 'LEIA ANTES DE JOGAR'}
                </span>
                <h1 className="text-[34px] leading-[28px] sm:text-4xl text-white font-black tracking-[0.16em] uppercase font-mono">
                  {en ? 'IMPORTANT WARNING' : 'AVISO IMPORTANTE'}
                </h1>
              </div>

              {/* Sober Warning Body */}
              <div className="space-y-4 sm:space-y-5 text-[23px] leading-[22px] sm:text-[26px] sm:leading-[26px] text-slate-200 font-mono text-left sm:text-center max-w-[720px]">
                {en ? (
                  <>
                    <p>
                      A small percentage of players may experience second-hand embarrassment, mental shutdown, or instant regret upon exposure to this game raw garbage, including crusty visuals, cliche plot, and questionable life choices.
                    </p>
                    <p>
                      If you feel nausea, dizziness, eye strain, or a sudden urge to slam this tab shut while playing, stop immediately and consult a doctor.
                    </p>
                    <p className="text-slate-400 pt-2">
                      Free non-profit fangame of strictly forbidden circulation. Final Fantasy, music, and sound effects belong to Square Enix. Go buy the originals to support them, or do not. Please do not sue me.
                    </p>
                  </>
                ) : (
                  <>
                    <p>
                      Uma parcela dos jogadores pode apresentar vergonha alheia, colapso mental ou arrependimento imediato ao entrar em contato com o chorume deste jogo, incluindo gráficos feios, história clichê e decisões duvidosas.
                    </p>
                    <p>
                      Caso você sinta enjoos, tontura, dor nos olhos ou vontade súbita de fechar a tela durante a jogatina, interrompa imediatamente e procure um médico.
                    </p>
                    <p className="text-slate-400 pt-2">
                      Fangame gratuita sem fins lucrativos e de circulação proibida. Final Fantasy, músicas e efeitos sonoros são propriedade da Square Enix. Compre os jogos originais para apoiar, ou não. Não me processe.
                    </p>
                  </>
                )}
              </div>

              {/* Subtle Bottom Prompt */}
              <motion.button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleProceed();
                }}
                animate={{ opacity: [0.45, 1, 0.45] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                className="mt-10 sm:mt-12 min-h-[44px] px-4 py-2 bg-transparent border-0 text-slate-300 hover:text-white text-[22px] leading-[20px] sm:text-xl tracking-[0.14em] uppercase font-mono cursor-pointer"
              >
                {en ? 'Press any key or tap to continue' : 'Pressione qualquer tecla ou toque para continuar'}
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

