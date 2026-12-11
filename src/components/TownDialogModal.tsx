import React, { useState, useEffect } from 'react';
import { TownNPC } from '../data/townData';
import { soundFX } from '../utils/audio';
import { NPCPortrait } from './HeroPortrait';
import { useDeviceMode } from '../context/DeviceModeContext';

interface TownDialogModalProps {
  npc: TownNPC;
  onOpenBoat?: () => void;
  onClose: () => void;
  preferredPosition?: 'top' | 'bottom';
}

export const TownDialogModal: React.FC<TownDialogModalProps> = ({ npc, onOpenBoat, onClose, preferredPosition = 'bottom' }) => {
  const { isMobile } = useDeviceMode();
  const [lineIndex, setLineIndex] = useState(0);

  const handleNext = () => {
    soundFX.playSelect();
    if (lineIndex < npc.dialogue.length - 1) {
      setLineIndex(prev => prev + 1);
    } else {
      onClose();
    }
  };

  const handleSkip = (e: React.MouseEvent) => {
    e.stopPropagation();
    soundFX.playCancel();
    onClose();
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        handleSkip(e as unknown as React.MouseEvent);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lineIndex, npc.dialogue.length]);

  const isTop = preferredPosition === 'top';

  return (
    <div 
      className={`fixed inset-0 z-50 flex ${isTop ? 'items-start' : 'items-end'} justify-center ${
        isTop
          ? (isMobile ? 'pt-2 px-2 safe-pt' : 'pt-4 md:pt-6 px-4')
          : (isMobile ? 'pb-2 px-2 safe-pb' : 'pb-6 md:pb-8 px-4')
      } bg-transparent select-none`}
      onClick={handleNext}
    >
      <div 
        id="town_dialog_box"
        className={`w-full max-w-5xl bg-gradient-to-b from-[#1d2794] via-[#151b70] to-[#060930] border-4 border-[#d8d8d8] ${isMobile ? 'rounded-xl p-3.5 max-h-[44dvh] overflow-y-auto' : 'rounded-2xl p-5 md:p-6'} shadow-[0_12px_40px_rgba(0,0,0,0.9),inset_0_0_0_2px_#000028] text-white cursor-pointer relative font-mono`}
      >
        {/* Header with NPC Portrait, Name and Title */}
        <div className="flex items-center justify-between pb-2.5 border-b border-blue-400/40 mb-2.5 gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <NPCPortrait
              spriteType={npc.spriteType}
              name={npc.name}
              className={`${isMobile ? 'w-12 h-12' : 'w-14 h-14 md:w-16 md:h-16'} shrink-0`}
            />
            <div className="min-w-0">
              <div className={`text-yellow-300 font-black ${isMobile ? 'text-[26px] leading-[22px]' : 'text-sm sm:text-base md:text-lg'} tracking-wider font-mono uppercase drop-shadow-[0_1px_2px_#000] truncate`}>
                {npc.name}
              </div>
              <div className={`text-blue-200 ${isMobile ? 'text-[20px] leading-[16px]' : 'text-xs'} font-mono font-bold tracking-wide truncate`}>
                {npc.role}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className={`text-blue-300 ${isMobile ? 'text-[20px] leading-[16px]' : 'text-xs'} font-mono font-bold`}>
              {lineIndex + 1} de {npc.dialogue.length}
            </span>
            <button
              onClick={handleSkip}
              className={`${isMobile ? 'min-h-[44px] px-3.5 py-1 text-[22px] leading-[18px]' : 'min-h-[40px] px-3 py-1 text-xs'} bg-black/40 hover:bg-black/60 rounded text-slate-200 hover:text-white border border-slate-500 transition-all uppercase`}
            >
              Fechar
            </button>
          </div>
        </div>

        {/* Dialogue text box */}
        <div className="min-h-[56px] md:min-h-[75px] flex items-center py-1.5">
          <p className={`text-white font-mono font-bold tracking-wide drop-shadow-[1px_1px_0_#000] ${isMobile ? 'text-[26px] leading-[22px]' : 'text-sm sm:text-base md:text-lg leading-relaxed'}`}>
            {npc.dialogue[lineIndex]}
          </p>
        </div>

        {/* Advance Controls Footer */}
        <div className={`flex items-center justify-between pt-2.5 border-t border-blue-900/80 font-mono text-blue-200 gap-2 ${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs'}`}>
          <div className="flex items-center gap-3">
            {!isMobile && <span className="hidden sm:inline">ESPACO ou Clique para avancar</span>}
            {npc.id === 'pravoca_captain' && onOpenBoat && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenBoat();
                }}
                className={`min-h-[44px] px-3.5 py-1.5 bg-yellow-500 hover:bg-yellow-400 text-slate-950 font-black rounded-lg shadow-lg border border-yellow-200 flex items-center gap-1.5 transition-all uppercase tracking-wide ${isMobile ? 'text-[22px] leading-[18px]' : ''}`}
              >
                <span className={`px-1 py-0.5 rounded bg-slate-950/20 ${isMobile ? 'text-[18px] leading-[14px]' : 'text-[10px]'}`}>NAU</span>
                <span>Zarpar no Navio</span>
              </button>
            )}
          </div>
          <div className="ml-auto text-yellow-300 font-black flex items-center gap-1.5 animate-pulse">
            {lineIndex < npc.dialogue.length - 1 ? (isMobile ? 'Toque para avancar >' : 'Avancar >') : 'Concluir'}
          </div>
        </div>
      </div>
    </div>
  );
};
