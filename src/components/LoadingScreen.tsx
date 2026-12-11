import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { loadGameAssets } from '../utils/assetLoader';
import { bgm } from '../utils/music';
import { soundFX } from '../utils/audio';

interface LoadingScreenProps {
  onComplete: () => void;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ onComplete }) => {
  const [phase, setPhase] = useState<'loading' | 'disclaimer'>('loading');
  const [currentStep, setCurrentStep] = useState(0);
  const [totalSteps, setTotalSteps] = useState(7);
  const [currentLabel, setCurrentLabel] = useState('Carregando recursos...');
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
              CARREGANDO...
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
                {percent} de 100
              </span>
            </div>
          </motion.div>
        ) : (
          /* ======================================================== */
          /* STAGE 2: Disclaimer Warning Screen                      */
          /* ======================================================== */
          <motion.div
            key="disclaimer-stage"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="w-[980px] max-w-[94%] max-h-[90dvh] overflow-y-auto bg-black border-2 sm:border-4 border-slate-600 rounded-lg p-5 sm:p-10 flex flex-col items-center text-center shadow-[0_0_40px_rgba(0,0,0,0.95)] cursor-pointer"
          >
            {/* Warning Header */}
            <div className="text-[36px] leading-[28px] sm:text-4xl md:text-5xl text-amber-400 font-black tracking-widest mb-4 sm:mb-8 uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
              ATENCAO!
            </div>

            {/* Warning Body Lines with responsive readable typography */}
            <div className="space-y-4 sm:space-y-5 text-[24px] leading-[22px] sm:text-xl md:text-2xl text-slate-100 font-semibold sm:leading-relaxed text-left sm:text-center mb-6 sm:mb-8 px-1 sm:px-4">
              <p>
                Este jogo e apenas uma fangame gratuita sem nenhuma intencao de obter lucro, contudo e proibido a circulacao deste jogo
              </p>
              <p>
                Franquia Final Fantasy e propriedade da Square Enix por isso vai comprar os jogos delas pra apoiarem, ou nao. Musicas e efeitos sonoros sao de propriedade dela. Nao me processe
              </p>
              <p className="text-slate-300 text-[24px] leading-[22px] sm:text-xl md:text-2xl sm:leading-relaxed border-t border-slate-700/80 pt-4">
                Esta fangame possui altas doses de lixuosidade, o jogo e feio, a historia e estrume e cliche.
              </p>
              <p className="text-amber-200/90 text-[24px] leading-[22px] sm:text-xl md:text-2xl sm:leading-relaxed">
                Se voce apresentar sintomas durante a jogatina procure um medico imediatamente
              </p>
            </div>

            {/* Call to Action Button */}
            <motion.button
              type="button"
              onClick={handleProceed}
              animate={{ 
                opacity: [0.85, 1, 0.85],
                scale: [1, 1.02, 1]
              }}
              transition={{ 
                duration: 1.5, 
                repeat: Infinity, 
                ease: 'easeInOut' 
              }}
              className="w-full sm:w-auto min-h-[48px] px-6 sm:px-10 py-3 sm:py-4 bg-slate-900 hover:bg-slate-800 border-2 border-amber-400 rounded-md text-amber-300 hover:text-amber-200 font-extrabold tracking-widest text-[22px] leading-[20px] sm:text-base md:text-lg uppercase cursor-pointer shadow-[0_0_20px_rgba(251,191,36,0.3)] shrink-0"
            >
              TOQUE OU PRESSIONE QUALQUER TECLA PARA CONTINUAR
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

