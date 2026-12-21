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
import { useLanguage } from '../utils/languageSettings';
import { localizeAchievement } from '../i18n/translator';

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
  const [language] = useLanguage();
  const en = language === 'en';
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
    <div className="fixed inset-0 z-[90] flex justify-center bg-black/80 backdrop-blur-sm px-2.5 pt-6 pb-3 sm:p-6 overflow-y-auto custom-scrollbar select-none font-mono">
      {showDiploma && summary.isPlatinum ? (
        <div className="relative w-full max-w-3xl my-auto">
          <div
            className={`absolute right-3 sm:right-6 z-10 rounded-lg border-[3px] border-[#cbd5e1] shadow-[inset_0_0_0_2px_#050518,0_4px_12px_rgba(0,0,0,0.85)] ${
              isMobile ? '-top-4 px-4 py-1' : '-top-5 px-5 sm:px-7 py-1.5'
            }`}
            style={{
              background: 'linear-gradient(to bottom, #4b5bd4 0%, #27328a 55%, #121856 100%)',
            }}
          >
            <span
              className={`text-yellow-300 font-black uppercase tracking-widest drop-shadow-[2px_2px_0_#000] ${
                isMobile ? 'text-[23px] leading-[18px]' : 'text-2xl sm:text-3xl leading-none'
              }`}
            >
              Diploma
            </span>
          </div>

          <div
            id="ff6_platinum_diploma"
            className={`relative rounded-lg border-[3px] border-yellow-300 shadow-[inset_0_0_0_2px_#050518,0_10px_30px_rgba(0,0,0,0.92)] flex flex-col items-center text-center overflow-y-auto custom-scrollbar ${
              isMobile ? 'px-3.5 pt-5 pb-4 gap-3 max-h-[84dvh]' : 'px-8 pt-7 pb-6 gap-4 max-h-[86vh]'
            }`}
            style={{
              background: 'linear-gradient(to bottom, #4354c7 0%, #28348a 35%, #121856 70%, #030424 100%)',
            }}
          >
            <div className="flex items-center justify-center gap-2.5 flex-wrap">
              <AchievementPixelIcon kind="platinum" unlocked size={isMobile ? 34 : 44} />
              <div className={`text-yellow-300 font-black uppercase tracking-wider drop-shadow-[2px_2px_0_#000] ${
                isMobile ? 'text-[23px] leading-[22px]' : 'text-2xl sm:text-3xl leading-none'
              }`}>
                {en ? 'Platinum Diploma - Eldoria' : 'Diploma de Platina - Eldoria'}
              </div>
            </div>

            <div className="w-full h-[1px] bg-white/25" />

            <p className={`text-slate-100 max-w-2xl ${
              isMobile ? 'text-[21px] leading-[23px]' : 'text-xl sm:text-2xl leading-relaxed'
            }`}>
              {en
                ? `We hereby certify that the party of ${resolvedHeroNames.join(', ')} unlocked all ${summary.total} trophies in the realm on ${platinumDate}.`
                : `Certificamos que o grupo formado por ${resolvedHeroNames.join(', ')} completou todas as ${summary.total} conquistas do reino em ${platinumDate}.`}
            </p>

            <button
              id="btn_close_diploma"
              type="button"
              onClick={() => {
                soundFX.playCancel();
                setShowDiploma(false);
              }}
              className={`min-h-[48px] px-6 py-2 text-yellow-300 hover:text-white font-black uppercase cursor-pointer drop-shadow-[2px_2px_0_#000] ${
                isMobile ? 'text-[22px] leading-[18px]' : 'text-xl sm:text-2xl'
              }`}
            >
              {en ? 'Back to Trophies' : 'Voltar as Conquistas'}
            </button>
          </div>
        </div>
      ) : (
        <div className="relative w-full max-w-3xl my-auto">
          {/* Floating top-right FF6 title tab matching Config */}
          <div
            className={`absolute right-3 sm:right-6 z-10 rounded-lg border-[3px] border-[#cbd5e1] shadow-[inset_0_0_0_2px_#050518,0_4px_12px_rgba(0,0,0,0.85)] ${
              isMobile ? '-top-4 px-4 py-1' : '-top-5 px-5 sm:px-7 py-1.5'
            }`}
            style={{
              background: 'linear-gradient(to bottom, #4b5bd4 0%, #27328a 55%, #121856 100%)',
            }}
          >
            <span
              className={`text-[#00f0ff] font-black uppercase tracking-widest drop-shadow-[2px_2px_0_#000] ${
                isMobile ? 'text-[23px] leading-[18px]' : 'text-2xl sm:text-3xl leading-none'
              }`}
            >
              {en ? 'Trophies' : 'Conquistas'}
            </span>
          </div>

          {/* Single clean FF6 Blue Gradient Panel */}
          <div
            id="ff6_achievements_modal"
            className={`relative rounded-lg border-[3px] border-[#cbd5e1] shadow-[inset_0_0_0_2px_#050518,0_10px_30px_rgba(0,0,0,0.9)] flex flex-col overflow-hidden ${
              isMobile ? 'h-[86dvh] max-h-[calc(100dvh-2.75rem)] px-3 pt-4 pb-2.5 gap-2' : 'h-[82vh] max-h-[650px] px-6 sm:px-8 pt-6 pb-4 gap-2.5'
            }`}
            style={{
              background: 'linear-gradient(to bottom, #4354c7 0%, #28348a 35%, #121856 70%, #030424 100%)',
            }}
          >
            {/* Minimal Top Bar: Back + Global Progress (+ Diploma only when unlocked) */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-white/25 shrink-0">
              <button
                id="btn_close_achievements"
                type="button"
                onClick={() => {
                  soundFX.playCancel();
                  onClose();
                }}
                className={`text-yellow-300 hover:text-white font-black uppercase tracking-wider drop-shadow-[2px_2px_0_#000] cursor-pointer min-h-[44px] px-1 flex items-center ${
                  isMobile ? 'text-[22px] leading-[18px]' : 'text-lg sm:text-xl leading-none'
                }`}
              >
                {en ? (isMobile ? 'Back' : 'Back - ESC') : (isMobile ? 'Voltar' : 'Voltar - ESC')}
              </button>

              <div className="flex items-center gap-2.5 sm:gap-4 tabular-nums">
                <span className={`text-[#00f0ff] font-black uppercase tracking-wider drop-shadow-[2px_2px_0_#000] ${
                  isMobile ? 'text-[21px] leading-[18px]' : 'text-xl sm:text-2xl leading-none'
                }`}>
                  {en
                    ? `${summary.unlockedCount} of ${summary.total} Unlocked`
                    : `${summary.unlockedCount} de ${summary.total} Obtidas`}
                </span>

                {summary.isPlatinum && (
                  <button
                    id="btn_view_platinum_diploma"
                    type="button"
                    onClick={() => {
                      soundFX.playSelect();
                      setShowDiploma(true);
                    }}
                    className={`min-h-[44px] px-3 py-1 rounded border-2 border-yellow-300 bg-blue-900/70 hover:bg-blue-700 text-yellow-300 font-black uppercase cursor-pointer ${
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
                {ACHIEVEMENTS_CATALOG.map(rawAch => {
                  const ach = localizeAchievement(rawAch, language);
                  const unlockInfo = progress.unlocked[ach.id];
                  const isUnlocked = Boolean(unlockInfo);
                  const isMaskedHidden = Boolean(ach.hidden && !isUnlocked);

                  const displayTitle = isMaskedHidden
                    ? (en ? 'Hidden Trophy' : 'Conquista Oculta')
                    : ach.title;
                  let displayDesc = isMaskedHidden
                    ? (en ? 'A secret hidden somewhere in Eldoria.' : 'Segredo oculto em Eldoria.')
                    : ach.description;

                  if (!isUnlocked) {
                    const ofWord = en ? 'of' : 'de';
                    if (ach.id === 'all_spells_bought') {
                      displayDesc = `${ach.description} - ${summary.spellsBought} ${ofWord} ${summary.spellsTotal}`;
                    } else if (ach.id === 'all_arsenal_bought') {
                      displayDesc = `${ach.description} - ${summary.arsenalBought} ${ofWord} ${summary.arsenalTotal}`;
                    } else if (ach.id === 'defeat_all_chaos_forms') {
                      const formsDone = (progress.chaosForm1Defeated ? 1 : 0) + (progress.chaosForm2Defeated ? 1 : 0);
                      displayDesc = `${ach.description} - ${formsDone} ${ofWord} 2`;
                    }
                  }

                  return (
                    <div
                      key={ach.id}
                      id={`ach_card_${ach.id}`}
                      className={`py-2.5 px-1 flex items-start sm:items-center gap-3 ${
                        isUnlocked ? 'opacity-100' : 'opacity-70'
                      }`}
                    >
                      <div className="shrink-0 pt-0.5 sm:pt-0">
                        <AchievementPixelIcon
                          kind={ach.icon}
                          unlocked={isUnlocked}
                          size={isMobile ? 28 : 34}
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2.5">
                          <span
                            className={`font-black uppercase tracking-wide drop-shadow-[2px_2px_0_#000] break-words ${
                              isUnlocked
                                ? ach.isPlatinum
                                  ? 'text-cyan-200'
                                  : 'text-yellow-300'
                                : 'text-slate-300'
                            } ${isMobile ? 'text-[21px] leading-[21px]' : 'text-xl sm:text-2xl leading-tight'}`}
                          >
                            {displayTitle}
                          </span>

                          <span
                            className={`font-black uppercase shrink-0 drop-shadow-[1px_1px_0_#000] pt-0.5 ${
                              isUnlocked ? 'text-green-300' : 'text-slate-400'
                            } ${isMobile ? 'text-[18px] leading-[17px]' : 'text-base sm:text-lg leading-none'}`}
                          >
                            {isUnlocked ? (en ? 'Unlocked' : 'Obtida') : (en ? 'Locked' : 'Bloqueada')}
                          </span>
                        </div>

                        <div
                          className={`normal-case font-bold mt-0.5 ${
                            isUnlocked ? 'text-slate-100' : 'text-slate-300'
                          } ${isMobile ? 'text-[19px] leading-[20px]' : 'text-base sm:text-lg leading-snug'}`}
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
