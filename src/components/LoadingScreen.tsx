import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { loadAllGameAssets, AssetStageState } from '../utils/assetLoader';
import { bgm } from '../utils/music';
import { soundFX } from '../utils/audio';
import { useLanguage } from '../utils/languageSettings';
import { useDeviceMode } from '../context/DeviceModeContext';

interface LoadingScreenProps {
  onComplete: () => void;
}

const INITIAL_STAGES: AssetStageState[] = [
  { id: 'fonts', labelPt: 'Fontes', labelEn: 'Fonts', status: 'pending' },
  { id: 'code', labelPt: 'Codigos', labelEn: 'Code', status: 'pending' },
  { id: 'sfx', labelPt: 'Sons', labelEn: 'Sounds', status: 'pending' },
  { id: 'bgm', labelPt: 'Musicas', labelEn: 'Music', status: 'pending' },
  { id: 'textures_world', labelPt: 'Mapas', labelEn: 'Maps', status: 'pending' },
  { id: 'textures_combat', labelPt: 'Combate', labelEn: 'Combat', status: 'pending' },
  { id: 'sprites', labelPt: 'Sprites', labelEn: 'Sprites', status: 'pending' },
  { id: 'effects', labelPt: 'Efeitos', labelEn: 'Effects', status: 'pending' },
];

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ onComplete }) => {
  const [language] = useLanguage();
  const { isMobileLandscape } = useDeviceMode();
  const en = language === 'en';
  const [phase, setPhase] = useState<'loading' | 'disclaimer'>('loading');
  const [percent, setPercent] = useState(0);
  const [currentLabel, setCurrentLabel] = useState(en ? 'Preparing resources...' : 'Preparando recursos...');
  const [currentDetail, setCurrentDetail] = useState('');
  const [stages, setStages] = useState<AssetStageState[]>(INITIAL_STAGES);
  const hasStartedRef = useRef(false);

  useEffect(() => {
    if (hasStartedRef.current) return;
    hasStartedRef.current = true;

    loadAllGameAssets((progress) => {
      setPercent(progress.percent);
      setCurrentLabel(progress.label);
      setCurrentDetail(progress.detail);
      setStages(progress.stages);
    }, language).then(() => {
      setPercent(100);
      setTimeout(() => {
        setPhase('disclaimer');
      }, 450);
    });
  }, [language]);

  const handleProceed = () => {
    if (phase !== 'disclaimer') return;
    soundFX.unlockAudio();
    bgm.unlockAudio();
    soundFX.playSelect();
    onComplete();
  };

  useEffect(() => {
    const handleKeyDown = () => {
      if (phase === 'disclaimer') {
        handleProceed();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [phase]);

  return (
    <div 
      id="loading_screen_container"
      onClick={phase === 'disclaimer' ? handleProceed : undefined}
      className="absolute inset-0 bg-black flex flex-col items-center justify-center select-none overflow-hidden text-white safe-px safe-pt safe-pb"
    >
      <AnimatePresence mode="wait">
        {phase === 'loading' ? (
          /* ======================================================== */
          /* STAGE 1: Complete Preload Progress Screen                */
          /* ======================================================== */
          <motion.div
            key="loading-stage"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className={`w-full ${isMobileLandscape ? 'max-w-[540px]' : 'max-w-[540px]'} flex flex-col items-center text-center px-5`}
          >
            {/* Title */}
            <div className={`${isMobileLandscape ? 'text-[26px] leading-[22px] mb-4' : 'text-[28px] leading-[22px] sm:text-3xl mb-6'} font-bold tracking-widest text-slate-200 font-mono uppercase`}>
              {en ? 'LOADING...' : 'CARREGANDO...'}
            </div>

            {/* Progress Bar */}
            <div className="w-full h-4 bg-slate-950 border border-slate-600 rounded-sm p-0.5 mb-2.5 shadow-[0_0_15px_rgba(0,0,0,0.85)] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 via-sky-200 to-white transition-all duration-150 ease-out"
                style={{ width: `${percent}%` }}
              />
            </div>

            {/* Active label + progress counter */}
            <div className="w-full flex items-center justify-between gap-3 text-[19px] leading-[16px] sm:text-base text-slate-300 font-mono tracking-wider mb-5">
              <span className="truncate text-left flex-1">
                {currentLabel}
              </span>
              <span className="font-bold text-white shrink-0 tabular-nums">
                {en ? `${percent} of 100` : `${percent} de 100`}
              </span>
            </div>

            {/* Subtle unboxed stage checklist */}
            <div className={`w-full grid ${isMobileLandscape ? 'grid-cols-4 gap-y-1.5 gap-x-2' : 'grid-cols-4 gap-y-2 gap-x-2'} pt-3 border-t border-white/15 font-mono text-[15px] leading-[14px] sm:text-[17px] sm:leading-[15px] uppercase tracking-wider`}>
              {stages.map((st) => {
                const label = en ? st.labelEn : st.labelPt;
                const colorClass =
                  st.status === 'done'
                    ? 'text-cyan-300'
                    : st.status === 'active'
                      ? 'text-yellow-300'
                      : 'text-slate-600';
                return (
                  <div
                    key={st.id}
                    className={`transition-colors duration-200 truncate text-center ${colorClass}`}
                  >
                    {st.status === 'done' ? '+ ' : st.status === 'active' ? '> ' : '- '}
                    {label}
                  </div>
                );
              })}
            </div>

            {/* Subtle item detail count */}
            <div className="mt-3 text-[16px] leading-[14px] sm:text-[17px] text-slate-500 font-mono tracking-wider tabular-nums min-h-[16px]">
              {currentDetail}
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
            className={`w-full h-full bg-black flex flex-col items-center justify-center ${
              isMobileLandscape ? 'px-6 py-4' : 'px-6 sm:px-12 py-8'
            } cursor-pointer overflow-y-auto`}
          >
            <div className="w-full max-w-[780px] flex flex-col items-center text-center">
              {/* Classic Minimal Warning Header */}
              <div className={`w-full flex flex-col items-center ${isMobileLandscape ? 'pb-2 mb-3' : 'pb-4 mb-6 sm:mb-8'} border-b border-white/25`}>
                <span className={`${isMobileLandscape ? 'text-[17px] leading-[15px] mb-1' : 'text-[20px] leading-[18px] sm:text-sm mb-2'} text-slate-400 tracking-[0.28em] uppercase font-mono`}>
                  {en ? 'READ BEFORE PLAYING' : 'LEIA ANTES DE JOGAR'}
                </span>
                <h1 className={`${isMobileLandscape ? 'text-[28px] leading-[24px]' : 'text-[34px] leading-[28px] sm:text-4xl'} text-white font-black tracking-[0.16em] uppercase font-mono`}>
                  {en ? 'IMPORTANT WARNING' : 'AVISO IMPORTANTE'}
                </h1>
              </div>

              {/* Sober Warning Body */}
              <div className={`${isMobileLandscape ? 'space-y-2.5 text-[20px] leading-[18px]' : 'space-y-4 sm:space-y-5 text-[23px] leading-[22px] sm:text-[26px] sm:leading-[26px]'} text-slate-200 font-mono text-left sm:text-center max-w-[720px]`}>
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
                className={`${isMobileLandscape ? 'mt-5' : 'mt-10 sm:mt-12'} min-h-[44px] px-4 py-2 bg-transparent border-0 text-slate-300 hover:text-white text-[22px] leading-[20px] sm:text-xl tracking-[0.14em] uppercase font-mono cursor-pointer`}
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
