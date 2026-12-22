import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { soundFX, bgm } from '../utils/audio';
import { SaveSlotModal } from './SaveSlotModal';
import { getAllSaveSlots } from '../utils/saveSystem';
import { useDeviceMode } from '../context/DeviceModeContext';
import { getAchievementSummary } from '../utils/achievements';
import { useLanguage } from '../utils/languageSettings';

interface TitleScreenProps {
  hasSave: boolean;
  onNewGame: (slotId?: number) => void;
  onLoadGame: (slotId?: number) => void;
  onOpenOptions: () => void;
  onOpenAchievements?: () => void;
  onOpenDevRoom?: () => void;
  isModalOpen?: boolean;
}

const DEV_TEST_ARROW_SEQUENCE = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
] as const;

const ARROW_KEYS = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);

export const TitleScreen: React.FC<TitleScreenProps> = ({
  hasSave,
  onNewGame,
  onLoadGame,
  onOpenOptions,
  onOpenAchievements,
  onOpenDevRoom,
  isModalOpen = false,
}) => {
  const { isMobile, isMobileLandscape } = useDeviceMode();
  const [language] = useLanguage();
  const en = language === 'en';
  // Default selected index: 1 (New Game) or 0 (Load Game if save exists)
  const [selectedIndex, setSelectedIndex] = useState<number>(hasSave ? 0 : 1);
  const [noSaveAlert, setNoSaveAlert] = useState<boolean>(false);
  const [slotModalMode, setSlotModalMode] = useState<'LOAD' | 'NEW_GAME' | null>(null);
  const arrowBufferRef = useRef<string[]>([]);
  const hasClearedSave = hasSave && getAllSaveSlots().some(s => Boolean(s?.winCondition || s?.player?.winCondition || s?.player?.storyFlags?.['game_cleared']));

  const achSummary = getAchievementSummary();

  useEffect(() => {
    if (!isModalOpen) {
      bgm.stop();
    }
  }, [isModalOpen]);

  const menuItems = [
    { id: 'load', label: en ? 'Load Game' : 'Carregar Jogo', action: 'load' },
    { id: 'new', label: en ? 'New Game' : 'Novo Jogo', action: 'new' },
    { id: 'achievements', label: en ? 'Trophies' : 'Conquistas', action: 'achievements' },
    { id: 'options', label: en ? 'Settings' : 'Configurações', action: 'options' },
  ];

  const handleSelect = (index: number) => {
    const item = menuItems[index];
    if (!item) return;
    if (item.action === 'load') {
      if (hasSave) {
        soundFX.playSelect();
        setSlotModalMode('LOAD');
      } else {
        soundFX.playCancel();
        setNoSaveAlert(true);
        setTimeout(() => setNoSaveAlert(false), 2500);
      }
    } else if (item.action === 'new') {
      soundFX.playSelect();
      setSlotModalMode('NEW_GAME');
    } else if (item.action === 'achievements') {
      soundFX.playSelect();
      onOpenAchievements?.();
    } else if (item.action === 'options') {
      soundFX.playSelect();
      onOpenOptions();
    }
  };

  // Keyboard navigation + PC Arrow-Key Secret Dev Code listener
  useEffect(() => {
    if (slotModalMode !== null || isModalOpen) {
      arrowBufferRef.current = [];
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (ARROW_KEYS.has(e.key)) {
        const nextBuf = [...arrowBufferRef.current, e.key].slice(-DEV_TEST_ARROW_SEQUENCE.length);
        arrowBufferRef.current = nextBuf;
        const matchedDevCode =
          nextBuf.length === DEV_TEST_ARROW_SEQUENCE.length &&
          DEV_TEST_ARROW_SEQUENCE.every((key, idx) => nextBuf[idx] === key);
        if (matchedDevCode) {
          e.preventDefault();
          arrowBufferRef.current = [];
          soundFX.playLevelUp();
          onOpenDevRoom?.();
          return;
        }
      } else if (!['Shift', 'Control', 'Alt', 'Meta', 'Tab'].includes(e.key)) {
        arrowBufferRef.current = [];
      }

      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        soundFX.playCursor();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : menuItems.length - 1));
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        soundFX.playCursor();
        setSelectedIndex((prev) => (prev < menuItems.length - 1 ? prev + 1 : 0));
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleSelect(selectedIndex);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIndex, slotModalMode, isModalOpen, hasSave, onOpenDevRoom]);

  return (
    <div 
      id="ff6_title_screen"
      className="absolute inset-0 z-50 flex flex-col items-center justify-between select-none overflow-y-auto custom-scrollbar"
      style={{
        backgroundColor: '#e6e7eb',
        backgroundImage: 'radial-gradient(circle at 50% 45%, #ffffff 0%, #ececef 65%, #dddee2 100%)',
      }}
    >
      {/* Top Bar Spacer */}
      <div className={`w-full px-6 ${isMobileLandscape ? 'h-2 shrink-0' : 'pt-2 sm:pt-3 h-4 sm:h-8 shrink-0'} pointer-events-none z-10`} />

      {/* Center Section: Iconic FF6 Logo & Silhouette (Side-by-side 2 columns on mobile landscape!) */}
      <div
        className={`flex-1 w-full max-w-5xl flex ${
          isMobileLandscape
            ? 'flex-row items-center justify-center gap-6 px-6 safe-px py-1'
            : 'flex-col items-center justify-center px-3 sm:px-4 py-2'
        } relative`}
      >
        
        {/* Yoshitaka Amano Artwork Silhouette (Magitek Armor & Rider) */}
        <div className={`relative flex items-center justify-center pointer-events-none ${isMobileLandscape ? 'flex-1 max-w-[48%]' : 'mb-1'}`}>
          <svg
            className={`${
              isMobileLandscape
                ? 'w-full max-w-[340px] max-h-[62dvh]'
                : isMobile
                  ? 'w-[250px] sm:w-[340px] max-h-[24dvh]'
                  : 'w-[380px] sm:w-[460px] md:w-[580px] lg:w-[660px] max-h-[260px] md:max-h-[300px]'
            } h-auto overflow-visible drop-shadow-[0_4px_16px_rgba(147,51,234,0.35)]`}
            viewBox="0 0 600 320"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="amanoGrad" x1="200" y1="20" x2="400" y2="300" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#c084fc" stopOpacity="0.95" />
                <stop offset="35%" stopColor="#9333ea" stopOpacity="0.92" />
                <stop offset="70%" stopColor="#6b21a8" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#3b0764" stopOpacity="0.98" />
              </linearGradient>

              <filter id="inkGlow" x="-10%" y="-10%" width="120%" height="120%">
                <feGaussianBlur stdDeviation="1.5" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* Stylized Amano Magitek Silhouette & Mechanical tendrils */}
            <g id="amano_magitek_silhouette" filter="url(#inkGlow)">
              {/* Rider / Terra figure atop the machine with flowing hair */}
              <path
                d="M 280 45 C 275 35 285 20 295 24 C 305 28 312 38 310 50 C 315 42 325 36 335 38 C 345 40 355 48 358 60 C 348 62 338 65 330 72 C 324 78 322 88 320 98 C 312 90 302 85 292 82 C 285 70 282 58 280 45 Z"
                fill="url(#amanoGrad)"
              />
              {/* Flowing hair strands */}
              <path
                d="M 310 40 Q 340 25 375 35 Q 395 42 410 60 Q 380 50 350 52 Q 330 50 310 40 Z"
                fill="url(#amanoGrad)"
              />
              <path
                d="M 320 50 Q 360 40 400 55 Q 425 68 440 90 Q 405 75 370 72 Z"
                fill="url(#amanoGrad)"
              />
              {/* Magitek Head / Cockpit & Crest */}
              <path
                d="M 270 95 C 280 75 305 70 330 75 C 340 85 348 100 355 115 C 362 130 360 148 348 160 C 330 172 300 170 280 158 C 265 145 258 120 270 95 Z"
                fill="url(#amanoGrad)"
              />
              {/* Armored Horns & Upper Tendrils */}
              <path
                d="M 315 70 Q 330 45 350 30 Q 370 15 395 10 Q 375 25 360 45 Q 345 65 330 80 Z"
                fill="url(#amanoGrad)"
              />
              <path
                d="M 285 75 Q 260 50 235 38 Q 210 28 185 25 Q 215 38 238 58 Q 260 78 275 92 Z"
                fill="url(#amanoGrad)"
              />
              {/* Left Wing / Exhaust Fin */}
              <path
                d="M 260 110 C 230 90 195 85 160 90 C 135 94 110 108 90 125 C 120 120 150 122 180 130 C 210 138 238 152 258 172 C 260 150 260 130 260 110 Z"
                fill="url(#amanoGrad)"
              />
              {/* Right Wing / Main Fin Structure */}
              <path
                d="M 345 105 C 380 85 425 78 465 82 C 495 85 525 98 550 118 C 518 112 485 115 452 124 C 420 134 390 150 365 170 C 360 145 355 125 345 105 Z"
                fill="url(#amanoGrad)"
              />
              {/* Mechanical Chest / Core Sphere */}
              <path
                d="M 265 150 C 255 175 250 205 255 235 C 270 248 300 255 330 255 C 360 255 388 245 400 230 C 405 200 400 170 385 145 C 360 162 330 170 298 168 C 282 165 272 158 265 150 Z"
                fill="url(#amanoGrad)"
              />
              {/* Center Beam / Engine Core */}
              <circle cx="325" cy="205" r="28" fill="#4c1d95" />
              <circle cx="325" cy="205" r="18" fill="#9333ea" opacity="0.8" />
              <circle cx="325" cy="205" r="9" fill="#f3e8ff" />
              {/* Front Claws / Mechanical Forelegs */}
              <path
                d="M 255 220 Q 230 240 210 270 Q 195 292 180 315 Q 200 300 220 282 Q 240 265 260 248 Z"
                fill="url(#amanoGrad)"
              />
              <path
                d="M 230 260 Q 205 285 185 305 Q 210 295 235 280 Z"
                fill="url(#amanoGrad)"
              />
              <path
                d="M 385 220 Q 415 242 440 272 Q 460 295 480 318 Q 455 302 432 284 Q 410 265 390 246 Z"
                fill="url(#amanoGrad)"
              />
              <path
                d="M 405 258 Q 430 282 455 302 Q 430 292 405 278 Z"
                fill="url(#amanoGrad)"
              />
              {/* Decorative dynamic ink splashes (Final dungeon purple dimensional aura) */}
              <circle cx="160" cy="70" r="4.5" fill="#9333ea" opacity="0.6" />
              <circle cx="145" cy="85" r="3" fill="#7e22ce" opacity="0.5" />
              <circle cx="475" cy="65" r="5" fill="#9333ea" opacity="0.6" />
              <circle cx="505" cy="80" r="3.5" fill="#581c87" opacity="0.5" />
              <circle cx="210" cy="45" r="3" fill="#c084fc" opacity="0.4" />
              <circle cx="420" cy="40" r="3" fill="#c084fc" opacity="0.4" />
            </g>
          </svg>

          {/* Bold Serif Title Logo */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none px-4">
            {/* Top horizontal divider line */}
            <div className="w-full max-w-[320px] sm:max-w-[450px] md:max-w-[580px] lg:max-w-[760px] h-[2px] md:h-[2.5px] bg-black mb-1 opacity-95" />

            {/* Title Text */}
            <div className="flex items-baseline justify-center tracking-tighter px-2">
              <h1 
                className="text-2xl sm:text-3xl md:text-4xl lg:text-[3.25rem] font-serif font-black text-black tracking-[0.05em] sm:tracking-[0.08em] uppercase select-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.25)] whitespace-nowrap"
                style={{
                  fontFamily: 'ui-serif, Georgia, Cambria, "Times New Roman", Times, serif',
                  transform: 'scaleY(1.12)',
                }}
              >
                {en ? 'untitled rpg' : 'rpg sem título'}
              </h1>
              <span className="text-[9px] sm:text-[10px] md:text-xs font-serif font-bold text-black ml-1 -translate-y-3 sm:-translate-y-4 md:-translate-y-5">
              </span>
            </div>

            {/* Bottom horizontal divider line */}
            <div className="w-full max-w-[320px] sm:max-w-[450px] md:max-w-[580px] lg:max-w-[760px] h-[2px] md:h-[2.5px] bg-black mt-1 opacity-95" />
          </div>
        </div>

        {/* Menu Options (Carregar Jogo, Novo Jogo, Conquistas, Configuracoes) */}
        <div 
          id="ff6_title_menu" 
          className={`${
            isMobileLandscape
              ? 'flex-1 max-w-[400px] gap-1.5 pl-2'
              : isMobile
                ? 'mt-3 gap-2 w-full max-w-[400px] px-2'
                : 'mt-5 md:mt-6 gap-1 min-w-[240px] md:min-w-[280px]'
          } flex flex-col items-start`}
        >
          {menuItems.map((item, idx) => {
            const isSelected = selectedIndex === idx;

            return (
              <button
                key={`title_item_${item.id}_${idx}`}
                id={`title_menu_${item.id}`}
                onClick={() => handleSelect(idx)}
                onMouseEnter={() => {
                  if (selectedIndex !== idx) {
                    soundFX.playCursor();
                    setSelectedIndex(idx);
                  }
                }}
                className={`relative flex items-center ${
                  isMobileLandscape
                    ? 'gap-2.5 py-2 px-2 w-full min-h-[50px]'
                    : isMobile
                      ? 'gap-3 py-2.5 px-2 w-full min-h-[54px]'
                      : 'gap-3 py-1.5 px-2 min-h-[44px]'
                } text-left cursor-pointer transition-colors group outline-none ${
                  isSelected ? (isMobile ? 'scale-[1.02]' : 'scale-105') : 'opacity-85 hover:opacity-100'
                }`}
              >
                {/* Combat Pointer '►' (Equal to combat menu action pointer) */}
                <div className={`${isMobileLandscape ? 'w-7 h-7' : isMobile ? 'w-8 h-8' : 'w-8 md:w-10 h-6 md:h-8'} flex items-center justify-center shrink-0`}>
                  {isSelected ? (
                    <motion.span
                      animate={{ x: [0, 4, 0] }}
                      transition={{ repeat: Infinity, duration: 0.6, ease: 'easeInOut' }}
                      className={`${isMobile ? 'text-2xl' : 'text-2xl sm:text-3xl md:text-4xl'} text-yellow-400 font-mono font-black select-none`}
                      style={{
                        textShadow: '-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000, 0 2px 4px rgba(0,0,0,0.8)'
                      }}
                    >
                      ►
                    </motion.span>
                  ) : (
                    <span className="w-4" />
                  )}
                </div>

                {/* Menu Item Text */}
                <span
                  className={`font-serif font-bold tracking-wider transition-all select-none shrink-0 whitespace-nowrap ${
                    isSelected
                      ? 'text-yellow-300 drop-shadow-[0_2px_2px_rgba(0,0,0,0.9)]'
                      : 'text-slate-800 drop-shadow-[0_1px_1px_rgba(255,255,255,0.7)]'
                  }`}
                  style={{
                    fontFamily: "'Final Fantasy VI SNESb', monospace",
                    fontSize: isMobileLandscape ? '38px' : isMobile ? '42px' : '50px',
                    lineHeight: isMobileLandscape ? '24px' : isMobile ? '26px' : '19px',
                    textShadow: isSelected
                      ? '-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000, 0 2px 4px rgba(0,0,0,0.75)'
                      : 'none',
                  }}
                >
                  {item.label}
                </span>

                {/* Save status indicator for Load Game */}
                {item.action === 'load' && hasSave && (
                  <span className={`${isMobileLandscape ? 'text-[19px] leading-[16px] ml-auto' : isMobile ? 'text-[21px] leading-[18px] ml-auto' : 'text-[10px] md:text-xs'} font-mono font-black tracking-wider shrink-0 whitespace-nowrap ${hasClearedSave ? 'text-amber-700' : 'text-green-700'}`}>
                    {hasClearedSave ? (en ? 'SAVE - CLEARED' : 'SAVE - ZERADO') : 'SAVE'}
                  </span>
                )}

                {/* Global achievements progress indicator */}
                {item.action === 'achievements' && (
                  <span className={`${isMobileLandscape ? 'text-[20px] leading-[17px] ml-auto' : isMobile ? 'text-[22px] leading-[19px] ml-auto' : 'text-base md:text-xl'} font-mono font-black tracking-wider shrink-0 whitespace-nowrap ${achSummary.isPlatinum ? 'text-cyan-700' : 'text-amber-700'}`}>
                    {achSummary.isPlatinum ? (en ? 'PLATINUM' : 'PLATINA') : `${achSummary.unlockedCount} ${en ? 'OF' : 'DE'} ${achSummary.total}`}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* No Save Alert Message */}
        {noSaveAlert && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`mt-3 px-4 py-2 bg-black/80 text-yellow-300 ${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs md:text-sm'} font-mono font-bold rounded border border-yellow-400 shadow-lg text-center`}
          >
           {en ? 'No save file found! Start a New Game.' : 'Nenhum arquivo de save encontrado! Inicie um Novo Jogo.'}
          </motion.div>
        )}
      </div>

      {/* Bottom Copyright and Credit Texts (Accurate to the reference image) */}
      <div className={`w-full ${isMobileLandscape ? 'pb-1.5 pt-0.5' : 'pb-3 sm:pb-5 pt-1.5 safe-pb'} px-3 safe-px flex flex-col items-center justify-center text-center z-10 space-y-0.5 shrink-0`}>
        <div
          className={`text-black font-serif ${isMobile ? 'text-[18px] leading-[16px]' : 'text-xs md:text-sm'} tracking-widest font-semibold uppercase`}
          style={{ fontFamily: "'Final Fantasy VI SNESb', monospace" }}
        >
          By Bop
        </div>
        <div 
          className={`text-slate-700 font-serif ${isMobile ? 'text-[14px] leading-[13px]' : 'text-[10px] sm:text-xs md:text-[14px]'} tracking-wider uppercase font-medium`}
          style={{
            fontFamily: "'Final Fantasy VI SNESb', monospace",
            ...(isMobile ? {} : { fontSize: '14px' }),
          }}
        >
        IMAGE ILLUSTRATION FROM YOSHITAKA AMANO, ALL RIGHTS AND ASSETS TO SQUARE ENIX
        </div>
      </div>

      {/* 3-Slot Save / Load Screen */}
      <AnimatePresence>
        {slotModalMode !== null && (
          <SaveSlotModal
            mode={slotModalMode}
            onSelectSlot={(slotId) => {
              const currentMode = slotModalMode;
              setSlotModalMode(null);
              if (currentMode === 'LOAD') {
                onLoadGame(slotId);
              } else {
                onNewGame(slotId);
              }
            }}
            onClose={() => setSlotModalMode(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
