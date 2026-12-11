import React, { useState, useEffect, useRef } from 'react';
import { Hero } from '../types';
import { soundFX } from '../utils/audio';
import { formatSaveTime } from '../utils/saveSystem';
import { SaveSlotPartyCanvas } from './SaveSlotPartyCanvas';
import { useDeviceMode } from '../context/DeviceModeContext';

interface CreditsScreenProps {
  party: Hero[];
  activeSlotId: number;
  playTimeSeconds: number;
  totalSteps: number;
  gold: number;
  onExplorePostGame: () => void;
  onReturnToTitle: () => void;
}

interface CreditEntry {
  role: string;
  credit: string;
  note?: string;
  highlight?: 'bop' | 'gemini' | 'gold';
}

const UNSERIOUS_CREDITS: CreditEntry[] = [
  {
    role: 'CRIACAO E IDEIAS GENIAIS',
    credit: 'BOP',
    note: 'Deu todas as ideias mas fez literalmente zero linhas de codigo',
    highlight: 'bop',
  },
  {
    role: 'MOTOR DO JOGO E ARQUITETURA',
    credit: 'Google Gemini Hydrogen',
    note: 'Carregou o projeto inteiro nas costas enquanto BOP assistia',
    highlight: 'gemini',
  },
  {
    role: 'SISTEMA DE COMBATE TATICO',
    credit: 'Google Gemini Hydrogen',
    note: 'Calculou dano, magia, turnos e animacoes sem pedir ferias',
    highlight: 'gemini',
  },
  {
    role: 'ROTEIRO E DIALOGOS NADA SERIOS',
    credit: 'Google Gemini Pro e Google Gemini Flash',
    note: 'Escreveram as piadas enquanto BOP dizia faz ficar mais engracado',
    highlight: 'gemini',
  },
  {
    role: 'PIXEL ART E TEXTURAS 16-BIT',
    credit: 'Google Gemini Hydrogen e Google Gemini Pro',
    note: 'Pintaram cada pixel na mao via codigo sem nem usar pincel',
    highlight: 'gemini',
  },
  {
    role: 'CORRECAO DE TEXTURAS EMBARALHADAS',
    credit: 'Google Gemini Hydrogen',
    note: 'Depois de BOP reclamar que tudo parecia bloqueado e feio',
    highlight: 'gemini',
  },
  {
    role: 'TRADUCAO SEM ACENTOS POR CAUSA DA FONTE',
    credit: 'Google Gemini Lite',
    note: 'Tirou cada til e cedilha um por um na velocidade da luz',
    highlight: 'gemini',
  },
  {
    role: 'CONTROLE DE QUALIDADE E BUG DE WEBSOCKET',
    credit: 'BOP - Print da Tela e Google Gemini Flash',
    note: 'BOP mandou o print do erro e foi tomar agua',
    highlight: 'bop',
  },
  {
    role: 'DESIGN DE MAPAS E MASMORRAS',
    credit: 'Google Gemini Pro e Google Gemini Hydrogen',
    note: 'Construiram seis dungeons inteiras incluindo uma ponte impossivel de barco',
    highlight: 'gemini',
  },
  {
    role: 'NERF EMERGENCIAL DA AGUA E DO VENTO',
    credit: 'Google Gemini Flash',
    note: 'Pedido urgente de BOP apos sofrer nos chefes',
    highlight: 'gemini',
  },
  {
    role: 'DISCURSO DO VILAO AOS 45 DO SEGUNDO TEMPO',
    credit: 'Google Gemini Pro',
    note: 'Nenhum chefe final explica o plano com bom senso aqui',
    highlight: 'gemini',
  },
  {
    role: 'OTIMIZACAO SILENCIOSA EM SEGUNDO PLANO',
    credit: 'Google Gemini Lite',
    note: 'Trabalhou duro nas sombras e quase nunca recebe aplausos',
    highlight: 'gemini',
  },
  {
    role: 'DIRECAO MUSICAL E AUDIO RETRO',
    credit: 'Google Gemini Flash e Google Gemini Lite',
    note: 'Trilha 16-bit SNES e fanfarra de vitoria',
    highlight: 'gemini',
  },
  {
    role: 'LIDERANCA E SUPERVISAO MORAL',
    credit: 'BOP',
    note: 'Contribuicao real em codigo: 0 por cento. Contribuicao em palpites: 100 por cento',
    highlight: 'bop',
  },
  {
    role: 'DESIGN DOS MENUS CLASSICOS',
    credit: 'Google Gemini Pro',
    note: 'Janelas azuis com luvinha branca inspiradas em 1994',
    highlight: 'gemini',
  },
  {
    role: 'ELIMINACAO DO SUB-CHEFE DO CAOS',
    credit: 'Google Gemini Flash',
    note: 'Apagado da historia porque Chaos nao precisava de baba',
    highlight: 'gemini',
  },
  {
    role: 'SUPORTE TECNICO E COMPILACAO INFINITA',
    credit: 'Google Gemini Hydrogen, Pro, Flash e Lite',
    note: 'A familia Gemini inteira trabalhando em turno dobrado',
    highlight: 'gemini',
  },
  {
    role: 'AGRADECIMENTO ESPECIAL A VOCE',
    credit: 'JOGADOR DE ELDORIA',
    note: 'Obrigado por chegar ate o fim dessa aventura maluca!',
    highlight: 'gold',
  },
  {
    role: 'STATUS FINAL DA CAMPANHA',
    credit: 'WIN CONDITION ATINGIDA - SAVE ZERADO',
    note: 'Voce pode explorar o mapa livremente sem mais chefes para derrotar!',
    highlight: 'gold',
  },
];

export const CreditsScreen: React.FC<CreditsScreenProps> = ({
  party,
  activeSlotId,
  playTimeSeconds,
  totalSteps,
  gold,
  onExplorePostGame,
  onReturnToTitle,
}) => {
  const { isMobile } = useDeviceMode();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [speedMult, setSpeedMult] = useState<1 | 2>(1);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [finishedScroll, setFinishedScroll] = useState<boolean>(false);

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    let rafId = 0;
    let lastTime = performance.now();

    const stepScroll = (now: number) => {
      const dt = Math.min(64, now - lastTime);
      lastTime = now;

      if (!isPaused && container) {
        const maxScroll = Math.max(0, container.scrollHeight - container.clientHeight);
        if (container.scrollTop < maxScroll) {
          container.scrollTop += (dt / 1000) * 34 * speedMult;
          if (container.scrollTop >= maxScroll - 2) {
            setFinishedScroll(true);
          }
        } else {
          setFinishedScroll(true);
        }
      }
      rafId = requestAnimationFrame(stepScroll);
    };

    rafId = requestAnimationFrame(stepScroll);
    return () => cancelAnimationFrame(rafId);
  }, [isPaused, speedMult]);

  return (
    <div
      id="ending_credits_screen"
      className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-[#05030e] text-white font-mono select-none overflow-hidden p-3 sm:p-5"
      style={{
        backgroundImage:
          'radial-gradient(circle at 50% 20%, #1d1442 0%, #09061a 55%, #030208 100%)',
      }}
    >
      {/* Subtle 16-bit starfield pixels */}
      <div className="pointer-events-none absolute inset-0 opacity-45">
        {[
          { left: '8%', top: '12%' },
          { left: '19%', top: '28%' },
          { left: '34%', top: '9%' },
          { left: '52%', top: '16%' },
          { left: '68%', top: '10%' },
          { left: '84%', top: '22%' },
          { left: '91%', top: '42%' },
          { left: '14%', top: '66%' },
          { left: '77%', top: '72%' },
          { left: '26%', top: '84%' },
          { left: '61%', top: '86%' },
        ].map((star, idx) => (
          <div
            key={`credit_star_${idx}`}
            className="absolute w-1 h-1 bg-amber-200 animate-pulse"
            style={{ left: star.left, top: star.top }}
          />
        ))}
      </div>

      {/* Top Classic FF6 Banner: Cleared Save Status */}
      <div
        className="relative z-10 w-full max-w-4xl rounded-lg border-[3px] border-[#cbd5e1] px-4 py-3 shadow-[inset_0_0_0_2px_#050518,0_8px_20px_rgba(0,0,0,0.85)] shrink-0"
        style={{
          background: 'linear-gradient(to bottom, #4354c7 0%, #28348a 35%, #121856 70%, #030424 100%)',
        }}
      >
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex flex-col items-center sm:items-start text-center sm:text-left">
            <div className={`text-yellow-300 font-black tracking-widest uppercase drop-shadow-[2px_2px_0_#000] ${isMobile ? 'text-[26px] leading-[22px]' : 'text-base sm:text-xl md:text-2xl'}`}>
              FIM DA CAMPANHA - ELDORIA SALVA
            </div>
            <div className={`${isMobile ? 'text-[18px] leading-[16px]' : 'text-[11px] sm:text-xs'} text-cyan-200 font-bold tracking-wider uppercase mt-0.5`}>
              SAVE AUTOMATICAMENTE MARCADO COMO ZERADO NO SLOT {activeSlotId} - TEMPO {formatSaveTime(playTimeSeconds)} - PASSOS {totalSteps} - GP {gold}
            </div>
          </div>

          <div className="shrink-0">
            <SaveSlotPartyCanvas party={party} />
          </div>
        </div>
      </div>

      {/* Center Scrolling Credits Window */}
      <div
        ref={scrollRef}
        className="relative z-10 w-full max-w-3xl flex-1 min-h-0 my-3 rounded-lg border-2 border-indigo-400/50 bg-black/55 px-4 sm:px-8 py-6 overflow-y-auto custom-scrollbar shadow-[inset_0_0_24px_rgba(0,0,0,0.9)]"
      >
        <div className="pt-16 pb-20 flex flex-col items-center text-center gap-8">
          <div className="space-y-2 border-b border-indigo-400/40 pb-6 w-full max-w-xl">
            <div className={`${isMobile ? 'text-[20px] leading-[18px]' : 'text-xs sm:text-sm'} text-cyan-300 font-bold tracking-[0.25em] uppercase`}>
              CREDITOS FINAIS OFICIAIS E NADA SERIOS
            </div>
            <h1 className={`${isMobile ? 'text-[34px] leading-[28px]' : 'text-2xl sm:text-4xl'} font-black text-yellow-300 uppercase tracking-widest drop-shadow-[2px_2px_0_#000]`}>
              RPG SEM TITULO
            </h1>
            <div className={`${isMobile ? 'text-[20px] leading-[20px]' : 'text-xs sm:text-sm'} text-slate-300`}>
              Producao feita quase inteira pela familia Google Gemini com supervisao duvidosa de BOP
            </div>
          </div>

          {UNSERIOUS_CREDITS.map((entry, idx) => (
            <div
              key={`credit_row_${idx}`}
              className="w-full max-w-xl flex flex-col items-center gap-1 py-2 border-b border-slate-800/70"
            >
              <div className={`${isMobile ? 'text-[18px] leading-[16px]' : 'text-[11px] sm:text-xs'} font-bold tracking-widest text-cyan-300 uppercase`}>
                {entry.role}
              </div>
              <div
                className={`${isMobile ? 'text-[28px] leading-[24px]' : 'text-lg sm:text-2xl'} font-black uppercase tracking-wider drop-shadow-[2px_2px_0_#000] ${
                  entry.highlight === 'bop'
                    ? 'text-rose-400'
                    : entry.highlight === 'gold'
                    ? 'text-yellow-300'
                    : 'text-white'
                }`}
              >
                {entry.credit}
              </div>
              {entry.note && (
                <div className={`${isMobile ? 'text-[22px] leading-[20px]' : 'text-xs sm:text-sm leading-relaxed'} text-slate-300 max-w-lg`}>
                  {entry.note}
                </div>
              )}
            </div>
          ))}

          <div className="pt-8 pb-10 space-y-2">
            <div className={`text-yellow-300 font-black ${isMobile ? 'text-[30px] leading-[26px]' : 'text-xl sm:text-3xl'} tracking-widest uppercase drop-shadow-[2px_2px_0_#000]`}>
              {finishedScroll ? 'FIM - WIN CONDITION DESBLOQUEADA' : 'THE END'}
            </div>
            <div className={`${isMobile ? 'text-[22px] leading-[20px]' : 'text-xs sm:text-sm'} text-slate-300`}>
              O mundo de Eldoria agora esta em paz para voce passear sem chefes e sem obrigacoes.
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Controls Bar */}
      <div className="relative z-10 w-full max-w-4xl flex flex-wrap items-center justify-between gap-2.5 shrink-0">
        <div className="flex items-center gap-2">
          <button
            id="credits_toggle_pause_btn"
            onClick={() => {
              soundFX.playCursor();
              setIsPaused(p => !p);
            }}
            className={`${isMobile ? 'min-h-[46px] px-4 py-2 text-[22px] leading-[18px]' : 'min-h-[44px] px-4 py-2 text-xs sm:text-sm'} bg-slate-800 hover:bg-slate-700 text-slate-100 font-black rounded border-2 border-slate-400 uppercase tracking-wider cursor-pointer transition-colors`}
          >
            {isPaused ? 'CONTINUAR ROLAGEM' : 'PAUSAR'}
          </button>

          <button
            id="credits_speed_btn"
            onClick={() => {
              soundFX.playCursor();
              setSpeedMult(prev => (prev === 1 ? 2 : 1));
            }}
            className={`${isMobile ? 'min-h-[46px] px-4 py-2 text-[22px] leading-[18px]' : 'min-h-[44px] px-4 py-2 text-xs sm:text-sm'} bg-slate-800 hover:bg-slate-700 text-cyan-300 font-black rounded border-2 border-cyan-500/70 uppercase tracking-wider cursor-pointer transition-colors`}
          >
            {speedMult === 2 ? 'VELOCIDADE 2X' : 'ACELERAR 2X'}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 ml-auto">
          <button
            id="credits_title_btn"
            onClick={() => {
              soundFX.playCancel();
              onReturnToTitle();
            }}
            className={`${isMobile ? 'min-h-[46px] px-4 py-2 text-[22px] leading-[18px]' : 'min-h-[44px] px-4 sm:px-5 py-2 text-xs sm:text-sm'} bg-slate-800 hover:bg-slate-700 text-slate-200 font-black rounded border-2 border-slate-300 uppercase tracking-wider cursor-pointer transition-colors`}
          >
            {isMobile ? 'MENU' : 'MENU PRINCIPAL'}
          </button>

          <button
            id="credits_explore_btn"
            onClick={() => {
              soundFX.playSelect();
              onExplorePostGame();
            }}
            className={`${isMobile ? 'min-h-[46px] px-5 py-2 text-[22px] leading-[18px]' : 'min-h-[44px] px-5 sm:px-6 py-2 text-xs sm:text-sm md:text-base'} bg-gradient-to-b from-amber-500 to-amber-700 hover:from-amber-400 hover:to-amber-600 text-slate-950 font-black rounded border-2 border-yellow-200 shadow-[0_0_16px_rgba(251,191,36,0.55)] uppercase tracking-wider cursor-pointer transition-all active:scale-95`}
          >
            EXPLORAR MAPA LIVRE
          </button>
        </div>
      </div>
    </div>
  );
};
