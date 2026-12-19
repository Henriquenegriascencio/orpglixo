import React, { useEffect, useMemo, useState } from 'react';
import {
  ACHIEVEMENTS_CATALOG,
  AchievementProgressState,
  getAchievementProgress,
  getAchievementSummary,
} from '../utils/achievements';
import { AchievementPixelIcon } from './AchievementToast';
import { useDeviceMode } from '../context/DeviceModeContext';
import { soundFX } from '../utils/audio';
import { getAllSaveSlots } from '../utils/saveSystem';

interface AchievementsModalProps {
  isOpen: boolean;
  onClose: () => void;
  partyNames?: string[];
}

export const AchievementsModal: React.FC<AchievementsModalProps> = ({
  isOpen,
  onClose,
  partyNames,
}) => {
  const { isMobile } = useDeviceMode();
  const [showDiploma, setShowDiploma] = useState(false);
  const [progress, setProgress] = useState<AchievementProgressState>(() => getAchievementProgress());

  useEffect(() => {
    if (!isOpen) {
      setShowDiploma(false);
      return;
    }
    setProgress(getAchievementProgress());
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        soundFX.playCancel();
        if (showDiploma) {
          setShowDiploma(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, showDiploma, onClose]);

  const summary = useMemo(() => getAchievementSummary(progress), [progress]);

  const resolvedHeroNames = useMemo(() => {
    if (partyNames && partyNames.length > 0) return partyNames;
    try {
      const slots = getAllSaveSlots();
      for (const slot of slots) {
        if (slot?.player?.party && slot.player.party.length > 0) {
          return slot.player.party.map(h => h.name).filter(Boolean);
        }
      }
    } catch {
      // ignore read errors
    }
    return ['Caelen', 'Lyra', 'Rowan', 'Elira'];
  }, [partyNames, isOpen]);

  if (!isOpen) return null;

  const platinumDate =
    progress.unlocked['platinum_complete']?.unlockedAt ||
    progress.platinumClaimedAt ||
    new Date().toLocaleDateString('pt-BR');

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-6 select-none font-mono">
      {showDiploma && summary.isPlatinum ? (
        <div className="relative w-full max-w-3xl mt-3 sm:mt-4">
          <div
            className="absolute -top-5 right-3 sm:right-6 z-10 rounded-lg border-[3px] border-[#cbd5e1] px-5 sm:px-7 py-1.5 shadow-[inset_0_0_0_2px_#050518,0_4px_12px_rgba(0,0,0,0.85)]"
            style={{
              background: 'linear-gradient(to bottom, #4b5bd4 0%, #27328a 55%, #121856 100%)',
            }}
          >
            <span
              className={`text-yellow-300 font-black uppercase tracking-widest drop-shadow-[2px_2px_0_#000] ${
                isMobile ? 'text-[26px] leading-[20px]' : 'text-2xl sm:text-3xl leading-none'
              }`}
            >
              Diploma
            </span>
          </div>

          <div
            id="ff6_platinum_diploma"
            className={`relative rounded-lg border-[3px] border-yellow-300 shadow-[inset_0_0_0_2px_#050518,0_10px_30px_rgba(0,0,0,0.92)] flex flex-col items-center text-center overflow-y-auto custom-scrollbar ${
              isMobile ? 'px-4 pt-6 pb-4 gap-3 max-h-[84dvh]' : 'px-8 pt-7 pb-6 gap-4 max-h-[86vh]'
            }`}
            style={{
              background: 'linear-gradient(to bottom, #4354c7 0%, #28348a 35%, #121856 70%, #030424 100%)',
            }}
          >
            <div className="flex items-center gap-3">
              <AchievementPixelIcon kind="platinum" unlocked size={isMobile ? 36 : 44} />
              <div className={`text-yellow-300 font-black uppercase tracking-wider drop-shadow-[2px_2px_0_#000] ${
                isMobile ? 'text-[24px] leading-[22px]' : 'text-2xl sm:text-3xl leading-none'
              }`}>
                Diploma de Platina - Eldoria
              </div>
            </div>

            <div className="w-full h-[1px] bg-white/25" />

            <p className={`text-slate-100 max-w-2xl ${
              isMobile ? 'text-[22px] leading-[24px]' : 'text-xl sm:text-2xl leading-relaxed'
            }`}>
              Certificamos que o grupo formado por {resolvedHeroNames.join(', ')} completou todas as {summary.total} conquistas do reino em {platinumDate}.
            </p>

            <button
              id="btn_close_diploma"
              type="button"
              onClick={() => {
                soundFX.playCancel();
                setShowDiploma(false);
              }}
              className={`min-h-[44px] px-6 py-2 text-yellow-300 hover:text-white font-black uppercase cursor-pointer drop-shadow-[2px_2px_0_#000] ${
                isMobile ? 'text-[23px] leading-[20px]' : 'text-xl sm:text-2xl'
              }`}
            >
              Voltar às Conquistas
            </button>
          </div>
        </div>
      ) : (
        <div className="relative w-full max-w-3xl mt-3 sm:mt-4">
          {/* Floating top-right FF6 title tab matching Config */}
          <div
            className="absolute -top-5 right-3 sm:right-6 z-10 rounded-lg border-[3px] border-[#cbd5e1] px-5 sm:px-7 py-1.5 shadow-[inset_0_0_0_2px_#050518,0_4px_12px_rgba(0,0,0,0.85)]"
            style={{
              background: 'linear-gradient(to bottom, #4b5bd4 0%, #27328a 55%, #121856 100%)',
            }}
          >
            <span
              className={`text-[#00f0ff] font-black uppercase tracking-widest drop-shadow-[2px_2px_0_#000] ${
                isMobile ? 'text-[26px] leading-[20px]' : 'text-2xl sm:text-3xl leading-none'
              }`}
            >
              Conquistas
            </span>
          </div>

          {/* Single clean FF6 Blue Gradient Panel */}
          <div
            id="ff6_achievements_modal"
            className={`relative rounded-lg border-[3px] border-[#cbd5e1] shadow-[inset_0_0_0_2px_#050518,0_10px_30px_rgba(0,0,0,0.9)] flex flex-col overflow-hidden ${
              isMobile ? 'h-[82dvh] px-3 pt-5 pb-3 gap-2' : 'h-[82vh] max-h-[650px] px-6 sm:px-8 pt-6 pb-4 gap-2.5'
            }`}
            style={{
              background: 'linear-gradient(to bottom, #4354c7 0%, #28348a 35%, #121856 70%, #030424 100%)',
            }}
          >
            {/* Minimal Top Bar: Back + Global Progress (+ Diploma only when unlocked) */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-white/25 shrink-0">
              <button
                id="btn_close_achievements"
                type="button"
                onClick={() => {
                  soundFX.playCancel();
                  onClose();
                }}
                className={`text-yellow-300 hover:text-white font-black uppercase tracking-wider drop-shadow-[2px_2px_0_#000] cursor-pointer min-h-[38px] px-1 ${
                  isMobile ? 'text-[22px] leading-[18px]' : 'text-lg sm:text-xl leading-none'
                }`}
              >
                {isMobile ? 'Voltar' : 'Voltar - ESC'}
              </button>

              <div className="flex items-center gap-4 tabular-nums">
                <span className={`text-[#00f0ff] font-black uppercase tracking-wider drop-shadow-[2px_2px_0_#000] ${
                  isMobile ? 'text-[22px] leading-[18px]' : 'text-xl sm:text-2xl leading-none'
                }`}>
                  {summary.unlockedCount} de {summary.total} Obtidas
                </span>

                {summary.isPlatinum && (
                  <button
                    id="btn_view_platinum_diploma"
                    type="button"
                    onClick={() => {
                      soundFX.playSelect();
                      setShowDiploma(true);
                    }}
                    className={`min-h-[38px] px-3 py-1 rounded border-2 border-yellow-300 bg-blue-900/70 hover:bg-blue-700 text-yellow-300 font-black uppercase cursor-pointer ${
                      isMobile ? 'text-[20px] leading-[18px]' : 'text-base sm:text-lg leading-none'
                    }`}
                  >
                    Diploma
                  </button>
                )}
              </div>
            </div>

            {/* Clean Single-Column Scrollable List */}
            <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar pr-1">
              <div className="divide-y divide-white/15">
                {ACHIEVEMENTS_CATALOG.map(ach => {
                  const unlockInfo = progress.unlocked[ach.id];
                  const isUnlocked = Boolean(unlockInfo);
                  const isMaskedHidden = Boolean(ach.hidden && !isUnlocked);

                  const displayTitle = isMaskedHidden ? 'Conquista Oculta' : ach.title;
                  let displayDesc = isMaskedHidden
                    ? 'Segredo oculto em Eldória.'
                    : ach.description;

                  if (!isUnlocked) {
                    if (ach.id === 'all_spells_bought') {
                      displayDesc = `${ach.description} - ${summary.spellsBought} de ${summary.spellsTotal}`;
                    } else if (ach.id === 'all_arsenal_bought') {
                      displayDesc = `${ach.description} - ${summary.arsenalBought} de ${summary.arsenalTotal}`;
                    } else if (ach.id === 'defeat_all_chaos_forms') {
                      const formsDone = (progress.chaosForm1Defeated ? 1 : 0) + (progress.chaosForm2Defeated ? 1 : 0);
                      displayDesc = `${ach.description} - ${formsDone} de 2`;
                    }
                  }

                  return (
                    <div
                      key={ach.id}
                      id={`ach_card_${ach.id}`}
                      className={`py-2.5 px-1 flex items-center gap-3.5 ${
                        isUnlocked ? 'opacity-100' : 'opacity-70'
                      }`}
                    >
                      <div className="shrink-0">
                        <AchievementPixelIcon
                          kind={ach.icon}
                          unlocked={isUnlocked}
                          size={isMobile ? 30 : 34}
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-3">
                          <span
                            className={`font-black uppercase tracking-wide drop-shadow-[2px_2px_0_#000] truncate ${
                              isUnlocked
                                ? ach.isPlatinum
                                  ? 'text-cyan-200'
                                  : 'text-yellow-300'
                                : 'text-slate-300'
                            } ${isMobile ? 'text-[23px] leading-[21px]' : 'text-xl sm:text-2xl leading-tight'}`}
                          >
                            {displayTitle}
                          </span>

                          <span
                            className={`font-black uppercase shrink-0 drop-shadow-[1px_1px_0_#000] ${
                              isUnlocked ? 'text-green-300' : 'text-slate-400'
                            } ${isMobile ? 'text-[19px] leading-[18px]' : 'text-base sm:text-lg leading-none'}`}
                          >
                            {isUnlocked ? 'Obtida' : 'Bloqueada'}
                          </span>
                        </div>

                        <div
                          className={`normal-case font-bold ${
                            isUnlocked ? 'text-slate-100' : 'text-slate-300'
                          } ${isMobile ? 'text-[20px] leading-[21px]' : 'text-base sm:text-lg leading-snug'}`}
                        >
                          {displayDesc}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
