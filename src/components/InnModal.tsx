import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Hero } from '../types';
import { soundFX } from '../utils/audio';
import { FF6ActionIcon, FF6StatusIcon } from './FF6Icons';
import { canHeroUseMagic } from '../utils/magicData';
import { useDeviceMode } from '../context/DeviceModeContext';
import { formatHeroClassLabel } from '../utils/textFormat';
import { InnSleepAnimation } from './InnSleepAnimation';
import { useLanguage } from '../utils/languageSettings';

interface InnModalProps {
  townName: string;
  party: Hero[];
  gold?: number;
  cost?: number;
  onRest: () => void;
  onClose: () => void;
}

// Iconic FF6 Blue Box Component
const FF6Box: React.FC<{
  children: React.ReactNode;
  className?: string;
  id?: string;
  onClick?: () => void;
}> = ({ children, className = '', id, onClick }) => (
  <div
    id={id}
    onClick={onClick}
    className={`relative rounded-xl border-[3px] border-[#cbd5e1] p-3 md:p-4 flex shadow-[inset_0_0_0_2px_#050518,0_6px_12px_rgba(0,0,0,0.7)] font-mono uppercase font-black ${className}`}
    style={{
      background: 'linear-gradient(to bottom, #4354c7 0%, #28348a 35%, #121856 70%, #030424 100%)',
    }}
  >
    {children}
  </div>
);

// Classic FF6 Pointer Cursor (Authentic SNES Glove)
const FF6Cursor: React.FC<{ active?: boolean; className?: string }> = ({ active = true, className = '' }) => {
  if (!active) return null;
  return (
    <span className={`inline-flex items-center mr-1 text-white animate-[pulse_1.2s_infinite] select-none ${className}`}>
      <svg width="24" height="19" viewBox="0 0 26 20" fill="none" className="drop-shadow-[2px_2px_0_#000000]">
        <path
          d="M2 9 C2 7.5 3.5 6.5 5 6.5 L12 6.5 L12 3 C12 1.5 14 1 15 2 C16 3 16 4.5 16 6 L16 8 L22 8 C24.5 8 25.5 9.5 24.5 11.5 C23.5 13 22 13 20 13 L 22 14.5 C23.5 15.5 23 17 21.5 17.5 L 17 17.5 L 19 19 C19.8 19.8 19 21 17.5 21 L 11 21 C6 21 2 17 2 11 Z"
          fill="#f8fafc"
          stroke="#050510"
          strokeWidth="1.5"
        />
        <path d="M2 9 L2 14 C3 17 6 20 10 21" stroke="#64748b" strokeWidth="1.2" fill="none" />
        <path d="M15 10.5 L22 10.5" stroke="#94a3b8" strokeWidth="1" />
        <path d="M14 15 L20 15" stroke="#94a3b8" strokeWidth="1" />
      </svg>
    </span>
  );
};

export const InnModal: React.FC<InnModalProps> = ({
  townName,
  party,
  gold = 0,
  cost = 30,
  onRest,
  onClose
}) => {
  const { isMobile } = useDeviceMode();
  const [language] = useLanguage();
  const en = language === 'en';
  const [rested, setRested] = useState(false);
  const [activeCommand, setActiveCommand] = useState<'REST' | 'EXIT'>('REST');
  const [hoveredCommand, setHoveredCommand] = useState<'REST' | 'EXIT'>('REST');
  const [isSleeping, setIsSleeping] = useState(false);
  const sleepTimerRef = useRef<number | null>(null);

  const finishSleeping = useCallback(() => {
    if (sleepTimerRef.current !== null) {
      window.clearTimeout(sleepTimerRef.current);
      sleepTimerRef.current = null;
    }
    setIsSleeping(false);
  }, []);

  useEffect(() => {
    return () => {
      if (sleepTimerRef.current !== null) {
        window.clearTimeout(sleepTimerRef.current);
      }
    };
  }, []);

  // Global ESC key listener to exit inn smoothly
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        soundFX.playCancel();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleRest = () => {
    if (isSleeping) return;
    if (sleepTimerRef.current !== null) {
      window.clearTimeout(sleepTimerRef.current);
    }
    setIsSleeping(true);
    soundFX.playHeal();
    onRest();
    setRested(true);

    sleepTimerRef.current = window.setTimeout(() => {
      sleepTimerRef.current = null;
      setIsSleeping(false);
    }, 4600);
  };

  return (
    <div className={`fixed inset-0 z-50 flex ${isMobile ? 'items-end justify-center p-0' : 'items-center justify-center p-2 md:p-4'} bg-black/85 backdrop-blur-sm select-none font-mono`}>
      <div className={`w-full max-w-5xl flex flex-col ${isMobile ? 'gap-1.5 h-[95dvh] max-h-[95dvh] p-1.5' : 'gap-2.5'}`}>
        
        {/* ROW 1: Type / Category Left + Dialogue Message Right */}
        <div className={`flex ${isMobile ? 'gap-1.5' : 'gap-2.5'} w-full shrink-0`}>
          {/* Top Left: Category Badge */}
          <FF6Box id="inn_category_box" className={`${isMobile ? 'w-auto min-w-[100px] min-h-[52px] px-2.5 py-1.5' : 'w-40 md:w-56 h-14 md:h-16'} items-center justify-center gap-1.5 shrink-0`}>
            <FF6ActionIcon type="inn" size={isMobile ? 16 : 20} />
            <span className={`text-[#00f0ff] ${isMobile ? 'text-[22px] leading-[18px]' : 'text-lg md:text-2xl'} font-black tracking-wider drop-shadow-[1px_1px_0_#000]`}>
              {en ? 'Inn' : 'Pousada'}
            </span>
          </FF6Box>

          {/* Top Right: Innkeeper Dialogue */}
          <FF6Box id="inn_dialogue_box" className={`flex-1 ${isMobile ? 'min-h-[52px] px-2.5 py-1.5' : 'h-14 md:h-16 px-3 md:px-4'} items-center gap-2.5 min-w-0`}>
            <span className={`text-white ${isMobile ? 'text-[20px] leading-[18px] line-clamp-2' : 'text-sm md:text-lg truncate'} font-bold tracking-wide drop-shadow-[1px_1px_0_#000]`}>
              {rested 
                ? (en ? 'Party fully rested! HP, MP, and energy restored!' : 'Equipe totalmente revigorada! HP, MP e energias restaurados!')
                : (en ? `Welcome to the ${townName} Inn! Care to stay the night?` : `Bem-vindos a Estalagem de ${townName}! Desejam passar a noite?`)}
            </span>
          </FF6Box>
        </div>

        {/* ROW 2: Command Actions Left + Gold Display Right */}
        <div className={`flex ${isMobile ? 'gap-1.5' : 'gap-2.5'} w-full shrink-0`}>
          {/* Middle Left: Command Menu */}
          <FF6Box id="inn_commands_box" className={`flex-1 ${isMobile ? 'min-h-[52px] px-3 py-1' : 'h-14 md:h-16 px-4 md:px-6'} items-center min-w-0`}>
            <div className={`flex items-center w-full ${isMobile ? 'gap-3 text-[22px] leading-[18px]' : 'gap-8 md:gap-16 text-sm md:text-lg'} font-black`}>
              
              {/* REST Command */}
              <button
                id="inn_cmd_rest"
                onClick={() => { setActiveCommand('REST'); handleRest(); }}
                onMouseEnter={() => setHoveredCommand('REST')}
                className="flex items-center gap-1.5 cursor-pointer text-white hover:text-cyan-200 transition-colors min-h-[44px]"
              >
                {!isMobile && <FF6Cursor active={activeCommand === 'REST' || hoveredCommand === 'REST'} />}
                <FF6ActionIcon type="inn" size={16} />
                <span className={activeCommand === 'REST' ? 'text-white' : 'text-slate-300'}>{en ? 'SLEEP' : 'DORMIR'}</span>
              </button>

              {/* EXIT Command */}
              <button
                id="inn_cmd_exit"
                onClick={() => { soundFX.playCancel(); onClose(); }}
                onMouseEnter={() => setHoveredCommand('EXIT')}
                className="flex items-center gap-1.5 cursor-pointer text-white hover:text-cyan-200 transition-colors ml-auto min-h-[44px]"
              >
                {!isMobile && <FF6Cursor active={hoveredCommand === 'EXIT'} />}
                <FF6ActionIcon type="escape" size={16} />
                <span className="text-slate-300">{en ? 'EXIT' : 'SAIR'}</span>
              </button>
            </div>
          </FF6Box>

          {/* Middle Right: Gold Display */}
          <FF6Box id="inn_gold_box" className={`${isMobile ? 'w-auto min-w-[98px] max-w-[42vw] min-h-[52px] px-2.5 py-1' : 'w-40 md:w-56 h-14 md:h-16 px-4 md:px-5'} items-center justify-end shrink-0`}>
            <div className="flex items-center gap-1.5">
              <FF6ActionIcon type="gold" size={isMobile ? 16 : 20} />
              <span className={`text-white ${isMobile ? 'text-[22px] leading-[18px]' : 'text-base md:text-2xl'} font-mono font-black drop-shadow-[1px_1px_0_#000]`}>
                {gold > 0 ? gold : (en ? 'STAY' : 'ESTADIA')}
              </span>
              <span className={`text-[#00f0ff] ${isMobile ? 'text-[20px] leading-[16px]' : 'text-sm md:text-lg'} font-black drop-shadow-[1px_1px_0_#000]`}>
                {gold > 0 ? 'GP' : ''}
              </span>
            </div>
          </FF6Box>
        </div>

        {/* ROW 3: Large Main Workspace Area */}
        <FF6Box id="inn_main_viewport" className={`w-full ${isMobile ? 'flex-1 min-h-0 rounded-t-xl p-2.5' : 'h-[400px] md:h-[460px] p-4 md:p-6'} flex-col overflow-hidden relative`}>
          
          {/* Sleeping Fade Overlay Animation */}
          {isSleeping && (
            <InnSleepAnimation
              party={party}
              townName={townName}
              onFinish={finishSleeping}
            />
          )}

          {/* Party Status List (Direct FF6 Layout) */}
          <div className="flex-1 min-h-0 flex flex-col justify-between overflow-y-auto custom-scrollbar pr-1">
            <div className={`${isMobile ? 'text-[20px] leading-[16px]' : 'text-xs md:text-sm'} text-cyan-300 pb-2 mb-2 border-b border-white/20 flex justify-between tracking-wider font-bold shrink-0`}>
              <span>{en ? 'TRAVELER STATUS' : 'ESTADO DOS VIAJANTES'}</span>
              <span>{en ? 'CONDITION' : 'CONDICAO'}</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3 my-1">
              {party.map((hero, idx) => {
                const isFull = (hero.stats.hp === hero.stats.maxHp) && (hero.stats.mp === hero.stats.maxMp);
                const hasDebuffs = hero.debuffs && hero.debuffs.length > 0;

                return (
                  <div
                    key={`inn_party_row_${hero.id}_${idx}`}
                    className="flex flex-col gap-1.5 py-2 border-b border-white/10"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className={`text-yellow-300 ${isMobile ? 'text-[24px] leading-[20px]' : 'text-base md:text-xl'} font-black truncate`}>{hero.name}</span>
                        <span className={`${isMobile ? 'text-[20px] leading-[16px]' : 'text-xs md:text-sm'} text-cyan-300 font-bold shrink-0`}>{en ? 'LV' : 'NV'} {hero.level}</span>
                      </div>
                      <span className={`${isMobile ? 'text-[20px] leading-[16px]' : 'text-xs md:text-sm'} text-slate-300 font-bold shrink-0`}>{formatHeroClassLabel(hero.heroClass)}</span>
                    </div>

                    {/* HP Row */}
                    <div className={`flex items-center justify-between ${isMobile ? 'text-[22px] leading-[18px]' : 'text-sm md:text-base'} font-mono font-bold`}>
                      <span className="text-emerald-400">HP</span>
                      <span className="text-white">{rested ? hero.stats.maxHp : hero.stats.hp} / {hero.stats.maxHp}</span>
                    </div>

                    {/* MP Row */}
                    {canHeroUseMagic(hero) && (
                      <div className={`flex items-center justify-between ${isMobile ? 'text-[22px] leading-[18px]' : 'text-sm md:text-base'} font-mono font-bold`}>
                        <span className="text-cyan-400">MP</span>
                        <span className="text-white">{rested ? hero.stats.maxMp : hero.stats.mp} / {hero.stats.maxMp}</span>
                      </div>
                    )}

                    {/* Status Row */}
                    <div className={`flex justify-between items-center ${isMobile ? 'text-[20px] leading-[16px]' : 'text-xs md:text-sm'} pt-0.5`}>
                      <span className="text-slate-400 font-bold">STATUS:</span>
                      {rested ? (
                        <span className="text-green-400 font-bold">{en ? 'REFRESHED' : 'RENOVADO'}</span>
                      ) : hasDebuffs ? (
                        <span className="text-red-400 font-bold">{en ? 'AFFECTED' : 'AFETADO'}</span>
                      ) : isFull ? (
                        <span className="text-cyan-300 font-bold">{en ? 'FULL' : 'TOTAL'}</span>
                      ) : (
                        <span className="text-amber-300 font-bold">{en ? 'INJURED' : 'FERIDO'}</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Pinned Bottom Actions Banner */}
          <div className="shrink-0 pt-2.5 mt-1 border-t border-white/20 flex flex-wrap items-center justify-between gap-2.5">
            <div className={`${isMobile ? 'text-[20px] leading-[18px]' : 'text-sm md:text-base'} text-slate-200 font-bold`}>
              <span>{en ? 'Staying the night restores everyone to full HP and MP.' : 'Passar a noite recupera todos os pontos de HP e MP da equipe.'}</span>
            </div>

            <button
              onClick={handleRest}
              disabled={isSleeping}
              className={`min-h-[48px] w-full sm:w-auto py-2.5 px-6 rounded-lg font-black ${isMobile ? 'text-[24px] leading-[18px]' : 'text-sm md:text-base'} uppercase tracking-wider bg-yellow-500 hover:bg-yellow-400 text-black border border-yellow-200 transition-all active:scale-95 shadow-[inset_0_0_0_1px_#000] cursor-pointer`}
            >
              {rested ? (en ? 'SLEEP AGAIN' : 'DORMIR NOVAMENTE') : (en ? 'STAY THE NIGHT' : 'DORMIR NO APOSENTO')}
            </button>
          </div>

        </FF6Box>

      </div>
    </div>
  );
};
