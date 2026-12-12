import React, { useState, useEffect, useRef } from 'react';
import { Hero } from '../types';
import { soundFX } from '../utils/audio';
import { formatSaveTime } from '../utils/saveSystem';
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
}

const UNSERIOUS_CREDITS: CreditEntry[] = [
  {
    role: 'CRIACAO E IDEIAS GENIAIS',
    credit: 'BOP',
    note: 'Deu todas as ideias mas fez literalmente zero linhas de codigo',
  },
  {
    role: 'MOTOR DO JOGO E ARQUITETURA',
    credit: 'Google Gemini Hydrogen',
    note: 'Carregou o projeto inteiro nas costas enquanto BOP assistia',
  },
  {
    role: 'SISTEMA DE COMBATE TATICO',
    credit: 'Google Gemini Hydrogen',
    note: 'Calculou dano, magia, turnos e animacoes sem pedir ferias',
  },
  {
    role: 'ROTEIRO E DIALOGOS NADA SERIOS',
    credit: 'Google Gemini Pro e Google Gemini Flash',
    note: 'Escreveram as piadas enquanto BOP dizia faz ficar mais engracado',
  },
  {
    role: 'PIXEL ART E TEXTURAS 16-BIT',
    credit: 'Google Gemini Hydrogen e Google Gemini Pro',
    note: 'Pintaram cada pixel na mao via codigo sem nem usar pincel',
  },
  {
    role: 'CORRECAO DE TEXTURAS EMBARALHADAS',
    credit: 'Google Gemini Hydrogen',
    note: 'Depois de BOP reclamar que tudo parecia bloqueado e feio',
  },
  {
    role: 'TRADUCAO SEM ACENTOS POR CAUSA DA FONTE',
    credit: 'Google Gemini Lite',
    note: 'Tirou cada til e cedilha um por um na velocidade da luz',
  },
  {
    role: 'CONTROLE DE QUALIDADE E BUG DE WEBSOCKET',
    credit: 'BOP - Print da Tela e Google Gemini Flash',
    note: 'BOP mandou o print do erro e foi tomar agua',
  },
  {
    role: 'DESIGN DE MAPAS E MASMORRAS',
    credit: 'Google Gemini Pro e Google Gemini Hydrogen',
    note: 'Construiram seis dungeons inteiras incluindo uma ponte impossivel de barco',
  },
  {
    role: 'NERF EMERGENCIAL DA AGUA E DO VENTO',
    credit: 'Google Gemini Flash',
    note: 'Pedido urgente de BOP apos sofrer nos chefes',
  },
  {
    role: 'DISCURSO DO VILAO AOS 45 DO SEGUNDO TEMPO',
    credit: 'Google Gemini Pro',
    note: 'Nenhum chefe final explica o plano com bom senso aqui',
  },
  {
    role: 'OTIMIZACAO SILENCIOSA EM SEGUNDO PLANO',
    credit: 'Google Gemini Lite',
    note: 'Trabalhou duro nas sombras e quase nunca recebe aplausos',
  },
  {
    role: 'DIRECAO MUSICAL E AUDIO RETRO',
    credit: 'Google Gemini Flash e Google Gemini Lite',
    note: 'Trilha 16-bit SNES e fanfarra de vitoria',
  },
  {
    role: 'LIDERANCA E SUPERVISAO MORAL',
    credit: 'BOP',
    note: 'Contribuicao real em codigo: 0 por cento. Contribuicao em palpites: 100 por cento',
  },
  {
    role: 'DESIGN DOS MENUS CLASSICOS',
    credit: 'Google Gemini Pro',
    note: 'Janelas azuis com luvinha branca inspiradas em 1994',
  },
  {
    role: 'ELIMINACAO DO SUB-CHEFE DO CAOS',
    credit: 'Google Gemini Flash',
    note: 'Apagado da historia porque Chaos nao precisava de baba',
  },
  {
    role: 'SUPORTE TECNICO E COMPILACAO INFINITA',
    credit: 'Google Gemini Hydrogen, Pro, Flash e Lite',
    note: 'A familia Gemini inteira trabalhando em turno dobrado',
  },
  {
    role: 'AGRADECIMENTO ESPECIAL A VOCE',
    credit: 'JOGADOR DE ELDORIA',
    note: 'Obrigado por chegar ate o fim dessa aventura maluca!',
  },
  {
    role: 'STATUS FINAL DA CAMPANHA',
    credit: 'WIN CONDITION ATINGIDA - SAVE ZERADO',
    note: 'Voce pode explorar o mapa livremente sem mais chefes para derrotar!',
  },
];

export const CreditsScreen: React.FC<CreditsScreenProps> = ({
  party: _party,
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
      className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-black text-white font-mono select-none overflow-hidden"
    >
      {/* Center Scrolling Movie Credits */}
      <div className="relative flex-1 min-h-0 w-full flex justify-center overflow-hidden bg-black">
        <div className="pointer-events-none absolute top-0 left-0 right-0 h-14 bg-gradient-to-b from-black to-transparent z-10" />
        <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-14 bg-gradient-to-t from-black to-transparent z-10" />

        <div
          ref={scrollRef}
          className="w-full h-full overflow-y-auto px-5 sm:px-8 custom-scrollbar bg-black"
        >
          <div className="max-w-2xl mx-auto pt-[32vh] pb-[24vh] flex flex-col items-center text-center gap-10">
            <div className="space-y-3 pb-10 w-full">
              <div className={`${isMobile ? 'text-[20px] leading-[18px]' : 'text-xs sm:text-sm'} text-white font-bold tracking-[0.25em] uppercase`}>
                FIM DA CAMPANHA - ELDORIA SALVA
              </div>
              <h1 className={`${isMobile ? 'text-[36px] leading-[30px]' : 'text-2xl sm:text-4xl'} font-black text-white uppercase tracking-[0.18em]`}>
                RPG SEM TITULO
              </h1>
              <div className={`${isMobile ? 'text-[20px] leading-[20px]' : 'text-xs sm:text-sm'} text-white max-w-lg mx-auto`}>
                Producao feita quase inteira pela familia Google Gemini com supervisao duvidosa de BOP
              </div>
              <div className={`${isMobile ? 'text-[18px] leading-[18px]' : 'text-[11px] sm:text-xs'} text-white tracking-wider uppercase pt-2`}>
                SAVE SLOT {activeSlotId} ZERADO - TEMPO {formatSaveTime(playTimeSeconds)} - PASSOS {totalSteps} - GP {gold}
              </div>
            </div>

            {UNSERIOUS_CREDITS.map((entry, idx) => (
              <div
                key={`credit_row_${idx}`}
                className="w-full flex flex-col items-center gap-1.5 py-2"
              >
                <div className={`${isMobile ? 'text-[18px] leading-[16px]' : 'text-[11px] sm:text-xs'} font-bold tracking-[0.22em] text-white uppercase`}>
                  {entry.role}
                </div>
                <div className={`${isMobile ? 'text-[28px] leading-[24px]' : 'text-lg sm:text-2xl'} font-black uppercase tracking-wider text-white`}>
                  {entry.credit}
                </div>
                {entry.note && (
                  <div className={`${isMobile ? 'text-[22px] leading-[20px]' : 'text-xs sm:text-sm leading-relaxed'} text-white max-w-lg`}>
                    {entry.note}
                  </div>
                )}
              </div>
            ))}

            <div className="pt-10 pb-8 space-y-3">
              <div className={`text-white font-black ${isMobile ? 'text-[32px] leading-[28px]' : 'text-xl sm:text-3xl'} tracking-[0.2em] uppercase`}>
                {finishedScroll ? 'FIM - WIN CONDITION DESBLOQUEADA' : 'THE END'}
              </div>
              <div className={`${isMobile ? 'text-[22px] leading-[20px]' : 'text-xs sm:text-sm'} text-white max-w-lg mx-auto`}>
                O mundo de Eldoria agora esta em paz para voce passear sem chefes e sem obrigacoes.
              </div>
            </div>

            {/* Post-credits mysterious teaser */}
            <div className="pt-32 pb-8 flex flex-col items-center gap-2">
              <div className={`${isMobile ? 'text-[34px] leading-[30px]' : 'text-2xl sm:text-3xl'} font-black tracking-[0.35em] text-white`}>
                ???
              </div>
              <div className={`${isMobile ? 'text-[22px] leading-[20px]' : 'text-xs sm:text-sm'} font-bold tracking-[0.18em] text-white`}>
                criado por bop
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Controls Bar */}
      <div className="relative z-20 w-full bg-black border-t border-white/15 px-3 sm:px-6 py-3 shrink-0">
        <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <button
              id="credits_toggle_pause_btn"
              onClick={() => {
                soundFX.playCursor();
                setIsPaused(p => !p);
              }}
              className={`${isMobile ? 'min-h-[46px] px-4 py-2 text-[22px] leading-[18px]' : 'min-h-[42px] px-4 py-2 text-xs sm:text-sm'} bg-black hover:bg-white hover:text-black text-white font-black rounded border border-white/40 uppercase tracking-wider cursor-pointer transition-colors`}
            >
              {isPaused ? 'CONTINUAR ROLAGEM' : 'PAUSAR'}
            </button>

            <button
              id="credits_speed_btn"
              onClick={() => {
                soundFX.playCursor();
                setSpeedMult(prev => (prev === 1 ? 2 : 1));
              }}
              className={`${isMobile ? 'min-h-[46px] px-4 py-2 text-[22px] leading-[18px]' : 'min-h-[42px] px-4 py-2 text-xs sm:text-sm'} bg-black hover:bg-white hover:text-black text-white font-black rounded border border-white/40 uppercase tracking-wider cursor-pointer transition-colors`}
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
              className={`${isMobile ? 'min-h-[46px] px-4 py-2 text-[22px] leading-[18px]' : 'min-h-[42px] px-4 sm:px-5 py-2 text-xs sm:text-sm'} bg-black hover:bg-white hover:text-black text-white font-black rounded border border-white/40 uppercase tracking-wider cursor-pointer transition-colors`}
            >
              {isMobile ? 'MENU' : 'MENU PRINCIPAL'}
            </button>

            <button
              id="credits_explore_btn"
              onClick={() => {
                soundFX.playSelect();
                onExplorePostGame();
              }}
              className={`${isMobile ? 'min-h-[46px] px-5 py-2 text-[22px] leading-[18px]' : 'min-h-[42px] px-5 sm:px-6 py-2 text-xs sm:text-sm md:text-base'} bg-white hover:bg-neutral-200 text-black font-black rounded border border-white uppercase tracking-wider cursor-pointer transition-all active:scale-95`}
            >
              EXPLORAR MAPA LIVRE
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
