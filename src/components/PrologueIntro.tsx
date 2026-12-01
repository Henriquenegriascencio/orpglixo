import React, { useState, useEffect } from 'react';
import { Hero } from '../types';
import { useDeviceMode } from '../context/DeviceModeContext';

interface PrologueIntroProps {
  party: Hero[];
  onComplete: () => void;
}

export const PrologueIntro: React.FC<PrologueIntroProps> = ({ onComplete }) => {
  const { isMobile } = useDeviceMode();
  const [loreStep, setLoreStep] = useState(0);

  const LORE_PARAGRAPHS = [
    'Em algum ano esquecido, o desenvolvedor decidiu criar um RPG. Sem criatividade, copiou a historia inteira de Final Fantasy.',
    'O mundo de Eldoria estava em perigo porque quatro pedras brilhantes chamadas Cristais pararam de funcionar por falta de manutencao.',
    'Em vez de mandar o exercito real ou chamar reforcos, o rei resolveu terceirizar a crise para quatro desconhecidos sem preparo.',
    'Para esticar as horas de gameplay, colocaram duas masmorras burocraticas antes de liberar o resto do continente.',
    'Apos despencarem das nuvens sem sofrer um unico arranhao por pura conveniencia de roteiro, os quatro herois acordam espalhados no matagal para aprender a andar pelo teclado.'
  ];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onComplete();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const handleNext = () => {
    if (loreStep < LORE_PARAGRAPHS.length - 1) {
      setLoreStep(prev => prev + 1);
    } else {
      onComplete();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/95 text-white font-mono select-none overflow-hidden p-3 md:p-6">
      <div className="w-full max-w-5xl md:max-w-6xl flex flex-col gap-3">
        {/* Main Action-Style Box */}
        <div 
          className="w-full rounded-lg border-[4px] border-slate-200 p-4 md:p-8 flex flex-col shadow-[inset_0_0_0_2px_#000,0_4px_12px_rgba(0,0,0,0.8)] min-h-[260px] sm:min-h-[380px] md:min-h-[440px] max-h-[90dvh] overflow-y-auto justify-between relative"
          style={{ background: 'linear-gradient(to bottom, #1e3a8a 0%, #000000 100%)' }}
        >
          {/* Top Title Bar */}
          <div className="flex items-center justify-between border-b-2 border-slate-400/60 pb-2 mb-3 sm:mb-4 shrink-0">
            <div className="text-white text-sm sm:text-lg md:text-2xl font-black uppercase tracking-widest flex items-center gap-2">
              <span className="text-cyan-300 font-bold">ELDORIA</span>
              <span className="text-slate-400">|</span>
              <span className="text-slate-200">PROLOGO ANCESTRAL</span>
            </div>
            <div className="text-cyan-300 font-bold text-xs sm:text-sm md:text-base tracking-wider shrink-0">
              {loreStep + 1} de {LORE_PARAGRAPHS.length}
            </div>
          </div>

          {/* Lore Phase: Big Clear Font */}
          <div className="my-auto py-3 sm:py-4 px-1 sm:px-2 text-center flex flex-col items-center justify-center">
            <p className="text-base sm:text-xl md:text-3xl lg:text-4xl text-white font-black leading-relaxed tracking-wide drop-shadow-[0_2px_4px_rgba(0,0,0,1)] uppercase">
              {LORE_PARAGRAPHS[loreStep]}
            </p>
          </div>

          {/* Bottom Action Footer */}
          <div className="flex items-center justify-between border-t-2 border-slate-400/60 pt-3 mt-3 sm:mt-4 shrink-0">
            <button
              id="skip_prologue_btn"
              onClick={onComplete}
              className="min-h-[44px] px-4 py-2 hover:bg-white/15 text-slate-400 hover:text-white font-black text-xs md:text-sm uppercase tracking-widest rounded border border-slate-600 cursor-pointer transition-colors"
            >
              {isMobile ? 'Pular' : 'Pular - ESC'}
            </button>

            <button
              id="next_prologue_btn"
              onClick={handleNext}
              className="min-h-[44px] px-5 sm:px-6 py-2.5 bg-white/10 hover:bg-white/20 text-white font-black text-sm md:text-lg uppercase tracking-wider rounded border-2 border-slate-200 shadow-[inset_0_0_0_1px_#000] cursor-pointer active:scale-95 transition-all flex items-center gap-2"
            >
              <span>{loreStep < LORE_PARAGRAPHS.length - 1 ? 'Continuar' : 'Entrar na Floresta'}</span>
              {!isMobile && <span className="text-xs text-cyan-300">ESPACO</span>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
