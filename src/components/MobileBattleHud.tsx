import React, { useState, useEffect, useRef, useMemo } from 'react';
import { CombatUnit, Item, MapId } from '../types';
import { UnitAvatar } from './HeroPortrait';
import { soundFX } from '../utils/audio';
import { FF6ActionIcon, FF6MagicIcon, FF6StatusIcon } from './FF6Icons';
import { MagicCategory, canHeroUseMagic, canHeroUseTechniques, getHeroMaxSp } from '../utils/magicData';
import { getItemCurableDebuffs } from '../data/items';
import { formatHeroClassLabel } from '../utils/textFormat';
import { useLanguage } from '../utils/languageSettings';
import { translateText } from '../i18n/translator';
import { useDeviceMode } from '../context/DeviceModeContext';

export interface MobileCombatSkillItem {
  id: string;
  name: string;
  cost: number;
  spGain?: number;
  minLevel: number;
  kind: string;
  tag: string;
  desc: string;
}

export interface MobileCombatMagicItem {
  id: string;
  name: string;
  category: MagicCategory;
  cost: number;
  element?: 'fire' | 'ice' | 'lightning' | 'holy' | 'poison' | 'earth' | 'neutral';
  desc: string;
}

interface MobileCommandOption {
  id: 'MOVE' | 'ATTACK' | 'SKILLS' | 'MAGIC' | 'ITEM' | 'ESCAPE' | 'END_TURN';
  domId: string;
  label: string;
  icon: 'boot' | 'sword' | 'sparkle' | 'wand' | 'potion' | 'escape' | 'inn';
  disabled: boolean;
  mutedReason?: string;
}

interface MobileBattleHudProps {
  units: CombatUnit[];
  activeUnit: CombatUnit | undefined;
  nextUpcomingUnit: CombatUnit | undefined;
  isTurnTransitioning: boolean;
  isActionBusy: boolean;
  actionMenu: 'MAIN' | 'SKILLS' | 'MAGIC' | 'ITEM';
  setActionMenu: React.Dispatch<React.SetStateAction<'MAIN' | 'SKILLS' | 'MAGIC' | 'ITEM'>>;
  selectedAction: 'MOVE' | 'ATTACK' | 'MAGIC' | 'ITEM' | 'SKILL' | null;
  setSelectedAction: React.Dispatch<React.SetStateAction<'MOVE' | 'ATTACK' | 'MAGIC' | 'ITEM' | 'SKILL' | null>>;
  selectedSubItem: string | null;
  setSelectedSubItem: React.Dispatch<React.SetStateAction<string | null>>;
  selectedItemForTarget: Item | null;
  setSelectedItemForTarget: React.Dispatch<React.SetStateAction<Item | null>>;
  currentInventory: Item[];
  prologueEscapeScolded: boolean;
  mapId: MapId;
  classSkills: MobileCombatSkillItem[];
  allMagics: MobileCombatMagicItem[];
  isSpellLearnedByHero: (magic: MobileCombatMagicItem, magics?: string[]) => boolean;
  onUseItem: (item: Item, target?: CombatUnit) => void;
  onEscape: () => void;
  onEndTurn: () => void;
  onShowActionText: (text: string) => void;
}

const REEL_ROW_HEIGHT = 46;

const FF6_GRADIENT_STYLE: React.CSSProperties = {
  background: 'linear-gradient(to bottom, #4354c7 0%, #28348a 38%, #121856 76%, #04072b 100%)',
};

const FF6_ACTIVE_SLOT_STYLE: React.CSSProperties = {
  background: 'linear-gradient(to bottom, #f8fafc 0%, #bfdbfe 24%, #2563eb 100%)',
};

export const MobileBattleHud: React.FC<MobileBattleHudProps> = ({
  units,
  activeUnit,
  nextUpcomingUnit,
  isTurnTransitioning,
  isActionBusy,
  actionMenu,
  setActionMenu,
  selectedAction,
  setSelectedAction,
  selectedSubItem,
  setSelectedSubItem,
  selectedItemForTarget,
  setSelectedItemForTarget,
  currentInventory,
  prologueEscapeScolded,
  mapId,
  classSkills,
  allMagics,
  isSpellLearnedByHero,
  onUseItem,
  onEscape,
  onEndTurn,
  onShowActionText,
}) => {
  const { isMobileLandscape } = useDeviceMode();
  const [language] = useLanguage();
  const en = language === 'en';
  const [isMinimized, setIsMinimized] = useState(false);
  const [focusedCmdIndex, setFocusedCmdIndex] = useState(0);
  const [reelThumbRatio, setReelThumbRatio] = useState(0);

  const reelScrollRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef<{
    isDown: boolean;
    startY: number;
    startScrollTop: number;
    didDrag: boolean;
    pointerId: number | null;
  }>({
    isDown: false,
    startY: 0,
    startScrollTop: 0,
    didDrag: false,
    pointerId: null,
  });
  const lastSoundIndexRef = useRef<number>(-1);

  const subDragRef = useRef<{
    isDown: boolean;
    startY: number;
    startScrollTop: number;
    didDrag: boolean;
    pointerId: number | null;
  }>({
    isDown: false,
    startY: 0,
    startScrollTop: 0,
    didDrag: false,
    pointerId: null,
  });
  const subScrollRef = useRef<HTMLDivElement>(null);

  const playerUnits = useMemo(() => units.filter(u => u.isPlayer), [units]);

  const learnedMagics = useMemo(() => {
    if (!activeUnit) return [];
    return allMagics.filter(m => isSpellLearnedByHero(m, activeUnit.magics));
  }, [allMagics, activeUnit, isSpellLearnedByHero]);

  const commands = useMemo<MobileCommandOption[]>(() => {
    if (!activeUnit?.isPlayer) return [];
    const list: MobileCommandOption[] = [];

    list.push({
      id: 'MOVE',
      domId: 'ff6_cmd_move',
      label: en ? 'Move' : 'Mover',
      icon: 'boot',
      disabled: activeUnit.hasMoved || isActionBusy,
    });

    list.push({
      id: 'ATTACK',
      domId: 'ff6_cmd_attack',
      label: en ? 'Attack' : 'Atacar',
      icon: 'sword',
      disabled: activeUnit.hasActed || isActionBusy,
    });

    const isLifyeUnit = activeUnit.heroClass === 'Lifye' || activeUnit.heroClass === 'Lifye Despertada';

    if (canHeroUseTechniques(activeUnit)) {
      const isPhysical =
        activeUnit.heroClass === 'Guerreiro' ||
        activeUnit.heroClass === 'Cavaleiro' ||
        activeUnit.heroClass === 'Ladrao' ||
        activeUnit.heroClass === 'Ninja' ||
        activeUnit.heroClass === 'Monge' ||
        activeUnit.heroClass === 'Mestre' ||
        activeUnit.heroClass === 'Cavalheiro' ||
        activeUnit.heroClass === 'Lutador';
      list.push({
        id: 'SKILLS',
        domId: 'ff6_cmd_skills',
        label: en
          ? (isLifyeUnit ? 'Tools' : isPhysical ? 'Skill' : 'Special')
          : (isLifyeUnit ? 'Ferram.' : isPhysical ? 'Tecnica' : 'Especial'),
        icon: 'sparkle',
        disabled: activeUnit.hasActed || isActionBusy,
      });
    }

    if (canHeroUseMagic(activeUnit)) {
      const isSilenced = Boolean(activeUnit.debuffs?.some(d => d.type === 'silence'));
      const hasSpells = learnedMagics.length > 0;
      list.push({
        id: 'MAGIC',
        domId: 'ff6_cmd_magic',
        label: en ? (isSilenced ? 'Magic Sil' : 'Magic') : (isSilenced ? 'Magia Sil' : 'Magia'),
        icon: 'wand',
        disabled: activeUnit.hasActed || isActionBusy || !hasSpells || isSilenced,
        mutedReason: isSilenced
          ? (en ? 'Silence blocks spellcasting!' : 'Silencio impede conjurar magias!')
          : !hasSpells
          ? (en ? 'No spells learned' : 'Nenhuma magia aprendida')
          : undefined,
      });
    }

    list.push({
      id: 'ITEM',
      domId: 'btn-item-combat',
      label: 'Item',
      icon: 'potion',
      disabled: activeUnit.hasActed || isActionBusy,
    });

    const isPrologueEscapeLocked = mapId === 'FOREST_PROLOGUE' && prologueEscapeScolded;
    list.push({
      id: 'ESCAPE',
      domId: 'btn-escape-combat',
      label: en ? 'Run' : 'Fugir',
      icon: 'escape',
      disabled: isTurnTransitioning || isActionBusy || isPrologueEscapeLocked,
      mutedReason: isPrologueEscapeLocked
        ? (en ? 'No running from the first battle!' : 'Sem fuga na primeira batalha!')
        : undefined,
    });

    list.push({
      id: 'END_TURN',
      domId: 'btn-end-turn-combat',
      label: en ? 'End Turn' : 'Fim Turno',
      icon: 'inn',
      disabled: isTurnTransitioning || isActionBusy,
    });

    return list;
  }, [activeUnit, isActionBusy, learnedMagics.length, mapId, prologueEscapeScolded, isTurnTransitioning, en]);

  // Auto-expand when active player turn changes and auto-focus first usable option
  useEffect(() => {
    setIsMinimized(false);
    const firstAvailable = commands.findIndex(c => !c.disabled);
    const targetIdx = firstAvailable >= 0 ? firstAvailable : 0;
    setFocusedCmdIndex(targetIdx);
    lastSoundIndexRef.current = targetIdx;
    if (reelScrollRef.current) {
      reelScrollRef.current.scrollTop = targetIdx * REEL_ROW_HEIGHT;
      setReelThumbRatio(0);
    }
  }, [activeUnit?.id]);

  // Keep focused index in bounds if commands shrink
  useEffect(() => {
    if (focusedCmdIndex >= commands.length && commands.length > 0) {
      setFocusedCmdIndex(0);
    }
  }, [commands.length, focusedCmdIndex]);

  const executeCommand = (cmd: MobileCommandOption) => {
    if (cmd.id === 'MAGIC' && cmd.mutedReason) {
      soundFX.playCancel();
      onShowActionText(cmd.mutedReason);
      return;
    }
    if (cmd.disabled) {
      soundFX.playCancel();
      return;
    }

    soundFX.playSelect();
    if (cmd.id === 'MOVE') {
      setSelectedItemForTarget(null);
      setSelectedSubItem(null);
      setSelectedAction('MOVE');
      setActionMenu('MAIN');
    } else if (cmd.id === 'ATTACK') {
      setSelectedItemForTarget(null);
      setSelectedSubItem(null);
      setSelectedAction('ATTACK');
      setActionMenu('MAIN');
    } else if (cmd.id === 'SKILLS') {
      setSelectedItemForTarget(null);
      setSelectedSubItem(null);
      setActionMenu('SKILLS');
      setSelectedAction(null);
    } else if (cmd.id === 'MAGIC') {
      setSelectedItemForTarget(null);
      setSelectedSubItem(null);
      setActionMenu('MAGIC');
      setSelectedAction(null);
    } else if (cmd.id === 'ITEM') {
      setSelectedItemForTarget(null);
      setSelectedSubItem(null);
      setActionMenu('ITEM');
      setSelectedAction(null);
    } else if (cmd.id === 'ESCAPE') {
      onEscape();
    } else if (cmd.id === 'END_TURN') {
      onEndTurn();
    }
  };

  const handleReelScroll = () => {
    const el = reelScrollRef.current;
    if (!el || commands.length === 0) return;
    const maxScroll = Math.max(1, el.scrollHeight - el.clientHeight);
    setReelThumbRatio(Math.min(1, Math.max(0, el.scrollTop / maxScroll)));

    const idx = Math.max(0, Math.min(commands.length - 1, Math.round(el.scrollTop / REEL_ROW_HEIGHT)));
    if (idx !== focusedCmdIndex) {
      setFocusedCmdIndex(idx);
      if (lastSoundIndexRef.current !== idx) {
        lastSoundIndexRef.current = idx;
        soundFX.playCursor();
      }
    }
  };

  const handleReelPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = reelScrollRef.current;
    if (!el) return;
    dragStateRef.current = {
      isDown: true,
      startY: e.clientY,
      startScrollTop: el.scrollTop,
      didDrag: false,
      pointerId: e.pointerId,
    };
  };

  const handleReelPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragStateRef.current;
    const el = reelScrollRef.current;
    if (!st.isDown || !el) return;
    const dy = e.clientY - st.startY;
    if (Math.abs(dy) > 6 && !st.didDrag) {
      st.didDrag = true;
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture errors on synthetic touch
      }
    }
    if (st.didDrag) {
      el.scrollTop = st.startScrollTop - dy;
    }
  };

  const handleReelPointerUp = () => {
    const st = dragStateRef.current;
    const el = reelScrollRef.current;
    if (!st.isDown) return;
    if (st.didDrag && el && commands.length > 0) {
      const snappedIdx = Math.max(0, Math.min(commands.length - 1, Math.round(el.scrollTop / REEL_ROW_HEIGHT)));
      el.scrollTo({ top: snappedIdx * REEL_ROW_HEIGHT, behavior: 'smooth' });
      setFocusedCmdIndex(snappedIdx);
    }
    if (el && st.pointerId !== null) {
      try {
        if (el.hasPointerCapture(st.pointerId)) {
          el.releasePointerCapture(st.pointerId);
        }
      } catch {
        // Ignore capture errors
      }
    }
    st.isDown = false;
    setTimeout(() => {
      st.didDrag = false;
    }, 60);
  };

  // Drag scroll helper for submenus (SKILLS / MAGIC / ITEM) so mouse & touch both scroll smoothly
  const handleSubPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = subScrollRef.current;
    if (!el) return;
    subDragRef.current = {
      isDown: true,
      startY: e.clientY,
      startScrollTop: el.scrollTop,
      didDrag: false,
      pointerId: e.pointerId,
    };
  };

  const handleSubPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = subDragRef.current;
    const el = subScrollRef.current;
    if (!st.isDown || !el) return;
    const dy = e.clientY - st.startY;
    if (Math.abs(dy) > 6 && !st.didDrag) {
      st.didDrag = true;
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
    }
    if (st.didDrag) {
      el.scrollTop = st.startScrollTop - dy;
    }
  };

  const handleSubPointerUp = () => {
    const st = subDragRef.current;
    const el = subScrollRef.current;
    if (!st.isDown) return;
    if (el && st.pointerId !== null) {
      try {
        if (el.hasPointerCapture(st.pointerId)) {
          el.releasePointerCapture(st.pointerId);
        }
      } catch {
        // Ignore
      }
    }
    st.isDown = false;
    setTimeout(() => {
      st.didDrag = false;
    }, 60);
  };

  const isPlayerTurn = Boolean(activeUnit?.isPlayer && !isTurnTransitioning);
  const isTargetingOnBoard = isPlayerTurn && selectedAction !== null;
  const isSubmenuDrawerOpen = isPlayerTurn && actionMenu !== 'MAIN' && selectedAction === null;

  const targetingLabel = useMemo(() => {
    if (selectedAction === 'MOVE') return en ? 'MOVE - TAP A TILE' : 'MOVER - TOQUE NO PISO';
    if (selectedAction === 'ATTACK') return en ? 'ATTACK - TAP TARGET' : 'ATACAR - TOQUE NO ALVO';
    if (selectedAction === 'SKILL') {
      const sk = classSkills.find(s => s.id === selectedSubItem);
      const name = sk ? translateText(sk.name, language) : (en ? 'SKILL' : 'TECNICA');
      return en ? `${name} - TAP TARGET` : `${name} - TOQUE NO ALVO`;
    }
    if (selectedAction === 'MAGIC') {
      const mg = allMagics.find(m => m.name === selectedSubItem);
      const name = mg ? translateText(mg.name, language) : (en ? 'MAGIC' : 'MAGIA');
      return en ? `${name} - TAP TARGET` : `${name} - TOQUE NO ALVO`;
    }
    return en ? 'PICK A TARGET' : 'ESCOLHA O ALVO';
  }, [selectedAction, selectedSubItem, classSkills, allMagics, en, language]);

  const activeCmd = commands[focusedCmdIndex] || commands[0];
  const partyCount = playerUnits.length;

  return (
    <div
      id="mobile_battle_hud"
      className="absolute inset-x-0 bottom-0 z-30 pointer-events-none px-1.5 safe-px pb-1.5 safe-pb flex flex-col items-center gap-1.5 font-mono uppercase font-black select-none"
    >
      {/* Top Status Strip during Enemy Turn / Transition */}
      {(isTurnTransitioning || !activeUnit?.isPlayer) && (
        <div
          className="pointer-events-auto rounded-lg border-2 border-[#cbd5e1] px-3 py-1.5 shadow-[inset_0_0_0_1px_#050518,0_6px_14px_rgba(0,0,0,0.85)] flex flex-col items-center max-w-[92vw]"
          style={FF6_GRADIENT_STYLE}
        >
          {isTurnTransitioning ? (
            <>
              <div className="flex items-center gap-2 text-[19px] leading-[16px] text-cyan-200">
                <span className="animate-pulse">{en ? 'PREPARING' : 'PREPARANDO'}</span>
                <span className="text-white truncate max-w-[52vw]">
                  {nextUpcomingUnit
                    ? (translateText(nextUpcomingUnit.name, language) || formatHeroClassLabel(nextUpcomingUnit.heroClass) || (nextUpcomingUnit.isPlayer ? (en ? 'Hero' : 'Heroi') : (en ? 'Enemy' : 'Inimigo')))
                    : (en ? 'Next' : 'Proximo')}
                </span>
              </div>
              <div className="w-36 h-1.5 bg-black/80 border border-slate-300 rounded-sm mt-1 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-cyan-400 via-white to-blue-500 animate-pulse w-full" />
              </div>
            </>
          ) : (
            <span className="text-red-300 animate-pulse text-[20px] leading-[17px] tracking-wider">
              {en ? 'ENEMY TURN' : 'TURNO INIMIGO'}
            </span>
          )}
        </div>
      )}

      {/* Compact Targeting Strip when user already picked MOVE / ATTACK / SKILL / MAGIC */}
      {isTargetingOnBoard && (
        <div
          className="pointer-events-auto w-full max-w-[440px] rounded-lg border-2 border-cyan-300 px-2.5 py-1.5 shadow-[inset_0_0_0_1px_#050518,0_6px_16px_rgba(0,0,0,0.9)] flex items-center justify-between gap-2 transition-all duration-200"
          style={FF6_GRADIENT_STYLE}
        >
          <span className="text-yellow-300 text-[19px] leading-[17px] truncate flex-1">
            {targetingLabel}
          </span>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                soundFX.playCancel();
                setSelectedAction(null);
                setIsMinimized(false);
              }}
              className="min-h-[40px] px-2.5 rounded border border-cyan-300/70 bg-black/50 text-cyan-200 text-[18px] leading-[15px] active:scale-95"
            >
              Menu
            </button>
            <button
              type="button"
              onClick={() => {
                soundFX.playCancel();
                setSelectedAction(null);
                setSelectedSubItem(null);
                setSelectedItemForTarget(null);
                setActionMenu('MAIN');
                setIsMinimized(false);
              }}
              className="min-h-[40px] px-2.5 rounded border border-red-400/70 bg-red-950/70 text-red-200 text-[18px] leading-[15px] active:scale-95"
            >
              {en ? 'Cancel' : 'Cancelar'}
            </button>
          </div>
        </div>
      )}

      {/* Expanded Submenu Drawer (SKILLS / MAGIC / ITEM) */}
      {isSubmenuDrawerOpen && activeUnit ? (
        <div
          className={`pointer-events-auto rounded-xl border-[3px] border-[#cbd5e1] flex flex-col shadow-[inset_0_0_0_2px_#050518,0_10px_24px_rgba(0,0,0,0.9)] transition-all duration-200 ${
            isMobileLandscape
              ? 'w-[94vw] max-w-[700px] h-[142px] p-2'
              : 'w-[96vw] max-w-[440px] h-[214px] p-2.5'
          }`}
          style={FF6_GRADIENT_STYLE}
        >
          {/* Drawer Header */}
          <div className="flex items-center justify-between border-b border-white/25 pb-1.5 mb-1.5 shrink-0 gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded border border-slate-300 overflow-hidden shrink-0 bg-black/40">
                <UnitAvatar unit={activeUnit} className="w-full h-full" hideBadge={true} />
              </div>
              <span className="text-white text-[21px] leading-[18px] truncate">
                {actionMenu === 'SKILLS'
                  ? ((activeUnit.heroClass === 'Lifye' || activeUnit.heroClass === 'Lifye Despertada') ? (en ? 'TOOLS' : 'FERRAMENTAS') : (en ? 'SKILLS' : 'TECNICAS'))
                  : actionMenu === 'MAGIC'
                    ? (en ? 'MAGIC' : 'MAGIAS')
                    : selectedItemForTarget
                      ? `${en ? 'TARGET' : 'ALVO'} ${translateText(selectedItemForTarget.name, language)}`
                      : (en ? 'ITEMS' : 'ITENS')}
              </span>
              {actionMenu === 'SKILLS' && (
                <span className="text-amber-300 text-[19px] leading-[16px] shrink-0">
                  SP {Math.min(getHeroMaxSp(activeUnit), activeUnit.stats.sp || 0)}/{getHeroMaxSp(activeUnit)}
                </span>
              )}
              {actionMenu === 'MAGIC' && (
                <span className="text-cyan-300 text-[19px] leading-[16px] shrink-0">
                  MP {activeUnit.stats.mp}/{activeUnit.stats.maxMp}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                soundFX.playCancel();
                if (actionMenu === 'ITEM' && selectedItemForTarget) {
                  setSelectedItemForTarget(null);
                } else {
                  setActionMenu('MAIN');
                  setSelectedAction(null);
                  setSelectedSubItem(null);
                  setSelectedItemForTarget(null);
                }
              }}
              className="min-h-[40px] px-3 rounded border border-cyan-300/70 bg-black/50 text-cyan-200 text-[19px] leading-[16px] shrink-0 active:scale-95"
            >
              {en ? 'Back' : 'Voltar'}
            </button>
          </div>

          {/* Drawer Draggable Scroll List */}
          <div
            ref={subScrollRef}
            onPointerDown={handleSubPointerDown}
            onPointerMove={handleSubPointerMove}
            onPointerUp={handleSubPointerUp}
            onPointerCancel={handleSubPointerUp}
            className={`flex-1 min-h-0 overflow-y-auto custom-scrollbar pr-1 touch-pan-y ${
              isMobileLandscape ? 'grid grid-cols-2 gap-1.5 content-start' : 'flex flex-col gap-1.5'
            }`}
          >
            {actionMenu === 'SKILLS' && classSkills.map((skill, idx) => {
              const unitLevel = activeUnit.level || 1;
              const reqLevel = skill.minLevel ?? 3;
              const isLevelUnlocked = unitLevel >= reqLevel;
              const isAffordable = (activeUnit.stats.sp || 0) >= skill.cost;
              const isSelected = selectedAction === 'SKILL' && selectedSubItem === skill.id;
              const canUse = isLevelUnlocked && isAffordable && !isActionBusy;

              return (
                <button
                  key={`mob_dyn_skill_${skill.id}_${idx}`}
                  type="button"
                  onClick={() => {
                    if (subDragRef.current.didDrag) return;
                    if (!isLevelUnlocked || !isAffordable) {
                      soundFX.playCancel();
                      return;
                    }
                    if (isActionBusy) return;
                    soundFX.playSelect();
                    setSelectedItemForTarget(null);
                    setSelectedSubItem(skill.id);
                    setSelectedAction('SKILL');
                  }}
                  disabled={!canUse}
                  className={`min-h-[46px] flex items-center justify-between px-3 py-1.5 rounded-lg border text-left transition-all shrink-0 ${
                    isSelected
                      ? 'text-slate-950 border-white shadow-[0_0_10px_rgba(255,255,255,0.65)]'
                      : !isLevelUnlocked
                        ? 'text-slate-500 bg-black/35 border-slate-700/60 opacity-60'
                        : isAffordable
                          ? 'text-white bg-[#0a1340]/85 border-blue-400/40 active:bg-white/20'
                          : 'text-slate-400 bg-black/35 border-slate-700/60 opacity-60'
                  }`}
                  style={isSelected ? FF6_ACTIVE_SLOT_STYLE : undefined}
                >
                  <span className="truncate text-[21px] leading-[18px]">{translateText(skill.name, language)}</span>
                  <span className={`shrink-0 ml-2 text-[20px] leading-[17px] ${isSelected ? 'text-slate-900' : !isLevelUnlocked ? 'text-amber-400' : (skill.cost === 0 && skill.spGain) ? 'text-emerald-300' : isAffordable ? 'text-cyan-300' : 'text-red-400'}`}>
                    {!isLevelUnlocked ? `${en ? 'LV' : 'NV'} ${reqLevel}` : (skill.cost === 0 && skill.spGain) ? `+${skill.spGain} SP` : `${skill.cost} SP`}
                  </span>
                </button>
              );
            })}

            {actionMenu === 'MAGIC' && (
              learnedMagics.length === 0 ? (
                <div className="py-8 text-center text-slate-300 text-[20px] leading-[18px]">
                  {en ? 'No spells learned' : 'Nenhuma magia aprendida'}
                </div>
              ) : (
                learnedMagics.map((magic, idx) => {
                  const isAffordable = activeUnit.stats.mp >= magic.cost;
                  const isSelected = selectedAction === 'MAGIC' && selectedSubItem === magic.name;
                  return (
                    <button
                      key={`mob_dyn_magic_${magic.name}_${idx}`}
                      type="button"
                      onClick={() => {
                        if (subDragRef.current.didDrag) return;
                        if (!isAffordable || isActionBusy) {
                          soundFX.playCancel();
                          return;
                        }
                        soundFX.playSelect();
                        setSelectedItemForTarget(null);
                        setSelectedSubItem(magic.name);
                        setSelectedAction('MAGIC');
                      }}
                      disabled={!isAffordable || isActionBusy}
                      className={`min-h-[46px] flex items-center justify-between px-3 py-1.5 rounded-lg border text-left transition-all shrink-0 ${
                        isSelected
                          ? 'text-slate-950 border-white shadow-[0_0_10px_rgba(255,255,255,0.65)]'
                          : isAffordable
                            ? 'text-white bg-[#0a1340]/85 border-blue-400/40 active:bg-white/20'
                            : 'text-slate-500 bg-black/35 border-slate-700/60 opacity-60'
                      }`}
                      style={isSelected ? FF6_ACTIVE_SLOT_STYLE : undefined}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <FF6MagicIcon category={magic.category} element={magic.element} size={16} />
                        <span className="truncate text-[21px] leading-[18px]">{translateText(magic.name, language)}</span>
                      </div>
                      <span className={`shrink-0 ml-2 text-[20px] leading-[17px] ${isSelected ? 'text-slate-900' : isAffordable ? 'text-cyan-300' : 'text-red-400'}`}>
                        {magic.cost} MP
                      </span>
                    </button>
                  );
                })
              )
            )}

            {actionMenu === 'ITEM' && selectedItemForTarget && playerUnits.map(hero => {
              const isSelf = hero.id === activeUnit.id;
              const isDefeated = hero.stats.hp <= 0;
              const isRevive = Boolean(selectedItemForTarget.revive);
              const isValid = isRevive ? isDefeated : !isDefeated;
              const curableTargetTypes = getItemCurableDebuffs(selectedItemForTarget);
              const heroNegDebuffs = (hero.debuffs || []).filter(d =>
                ['poison', 'blind', 'freeze', 'silence', 'slow', 'burn', 'break_def'].includes(d.type)
              );
              return (
                <button
                  key={`mob_dyn_target_${hero.id}`}
                  type="button"
                  onClick={() => {
                    if (subDragRef.current.didDrag) return;
                    onUseItem(selectedItemForTarget, hero);
                  }}
                  disabled={!isValid || isActionBusy}
                  className={`min-h-[46px] flex items-center justify-between px-3 py-1.5 rounded-lg border text-left shrink-0 gap-2 ${
                    isValid
                      ? 'bg-[#0a1340]/90 border-blue-300/60 active:border-yellow-300 text-white'
                      : 'bg-black/45 border-slate-800 opacity-50 text-slate-500'
                  }`}
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className={`truncate text-[21px] leading-[18px] ${isSelf ? 'text-yellow-300' : 'text-white'}`}>
                      {hero.name}
                    </span>
                    {!isDefeated && heroNegDebuffs.slice(0, 3).map((d, dIdx) => {
                      const canCureThis = (curableTargetTypes as readonly string[]).includes(d.type);
                      return (
                        <span
                          key={`mob_tgt_deb_${hero.id}_${d.type}_${dIdx}`}
                          className={`inline-flex items-center p-0.5 rounded border shrink-0 ${
                            canCureThis
                              ? 'bg-emerald-950 border-emerald-400 animate-pulse'
                              : 'bg-slate-950 border-slate-600'
                          }`}
                        >
                          <FF6StatusIcon type={d.type as any} size={13} />
                        </span>
                      );
                    })}
                  </div>
                  <span className={`shrink-0 ml-1 text-[20px] leading-[17px] ${isDefeated ? 'text-red-400' : 'text-emerald-300'}`}>
                    {isDefeated ? 'KO' : `HP ${hero.stats.hp}/${hero.stats.maxHp}`}
                  </span>
                </button>
              );
            })}

            {actionMenu === 'ITEM' && !selectedItemForTarget && (
              currentInventory.length === 0 ? (
                <div className="py-8 text-center text-slate-300 text-[20px] leading-[18px]">
                  {en ? 'Bag is empty' : 'Nenhum item na mochila'}
                </div>
              ) : (
                currentInventory.map((item, idx) => {
                  const count = item.count || 0;
                  const hasItem = count > 0;
                  return (
                    <button
                      key={`mob_dyn_item_${item.id}_${idx}`}
                      type="button"
                      onClick={() => {
                        if (subDragRef.current.didDrag) return;
                        onUseItem(item);
                      }}
                      disabled={!hasItem || isActionBusy || activeUnit.hasActed}
                      className={`min-h-[46px] flex items-center justify-between px-3 py-1.5 rounded-lg border text-left shrink-0 ${
                        hasItem && !activeUnit.hasActed
                          ? 'text-white bg-[#0a1340]/85 border-blue-400/40 active:bg-white/20'
                          : 'text-slate-500 bg-black/35 border-slate-700/60 opacity-60'
                      }`}
                    >
                      <span className="truncate text-[21px] leading-[18px]">{translateText(item.name, language)}</span>
                      <span className={`shrink-0 ml-2 text-[20px] leading-[17px] ${hasItem ? 'text-cyan-300' : 'text-slate-600'}`}>
                        x{count}
                      </span>
                    </button>
                  );
                })
              )
            )}
          </div>
        </div>
      ) : (
        /* Dynamic Bottom Party Hero Dock (Active card expands smoothly, inactive cards stay compact) */
        <div className={`w-full flex items-end justify-center gap-1.5 pt-3 ${isMobileLandscape ? 'max-w-[820px]' : 'max-w-[640px]'}`}>
          {playerUnits.map((hero) => {
            const isHeroActive = isPlayerTurn && activeUnit?.id === hero.id;
            const isExpanded = isHeroActive && !isTargetingOnBoard && !isMinimized;
            const isDefeated = hero.stats.hp <= 0;
            const hpPct = hero.stats.maxHp > 0 ? hero.stats.hp / hero.stats.maxHp : 0;
            const hpColor = isDefeated ? 'text-red-400' : hpPct <= 0.25 ? 'text-red-300' : hpPct <= 0.5 ? 'text-yellow-300' : 'text-white';
            const heroCanCast = canHeroUseMagic(hero);
            const heroHasSp = canHeroUseTechniques(hero);

            // Dynamic card dimensions & appearance
            const cardWidthClass = isMobileLandscape
              ? isExpanded
                ? 'w-[288px] max-w-[46vw] shrink-0'
                : isHeroActive
                  ? 'flex-[1.2] min-w-[138px] max-w-[200px]'
                  : 'flex-1 min-w-[96px] max-w-[168px]'
              : isExpanded
                ? partyCount >= 4
                  ? 'w-[49vw] min-w-[168px] max-w-[232px] shrink-0'
                  : partyCount === 1
                    ? 'w-[74vw] min-w-[210px] max-w-[268px] shrink-0'
                    : 'w-[54vw] min-w-[184px] max-w-[244px] shrink-0'
                : isHeroActive
                  ? 'flex-[1.35] min-w-[126px] max-w-[190px]'
                  : 'flex-1 min-w-0 max-w-[138px]';

            const cardHeightClass = isMobileLandscape
              ? isExpanded
                ? 'h-[132px]'
                : isHeroActive
                  ? 'h-[60px]'
                  : 'h-[50px]'
              : isExpanded
                ? 'h-[172px]'
                : isHeroActive
                  ? 'h-[74px]'
                  : 'h-[58px]';

            return (
              <div
                key={`mob_hero_card_${hero.id}`}
                onClick={() => {
                  if (isHeroActive && isMinimized && !isTargetingOnBoard) {
                    soundFX.playCursor();
                    setIsMinimized(false);
                  }
                }}
                className={`pointer-events-auto relative rounded-lg border-[2.5px] transition-all duration-200 ease-out flex flex-col shadow-[inset_0_0_0_1.5px_#050518,0_6px_16px_rgba(0,0,0,0.9)] ${cardWidthClass} ${cardHeightClass} ${
                  isHeroActive
                    ? 'border-white ring-1 ring-cyan-300/70 z-20 p-1.5 pt-1'
                    : isDefeated
                      ? 'border-red-900/70 opacity-75 p-1.5'
                      : 'border-[#cbd5e1]/85 opacity-95 p-1.5'
                }`}
                style={FF6_GRADIENT_STYLE}
              >
                {/* Protruding Mini Hero Sprite at top-left (FF6 Pixel Remaster signature look) */}
                <div
                  className={`absolute left-1.5 pointer-events-none rounded border overflow-hidden shadow-[0_2px_6px_rgba(0,0,0,0.85)] bg-slate-950 ${
                    isExpanded
                      ? '-top-4 w-10 h-10 border-cyan-300'
                      : partyCount >= 4 && !isHeroActive
                        ? '-top-3 w-7 h-7 border-slate-300'
                        : '-top-3.5 w-8 h-8 border-slate-300'
                  }`}
                >
                  <UnitAvatar unit={hero} className="w-full h-full" hideBadge={true} />
                </div>

                {/* Top Header Strip inside Card */}
                {isExpanded ? (
                  <div className="flex items-start justify-between gap-1 pl-10 pb-1 border-b border-white/20 shrink-0 min-h-[38px]">
                    <div className="flex flex-col min-w-0">
                      <div className="flex items-center gap-1.5 text-[18px] leading-[15px] tabular-nums">
                        <span className="text-cyan-300 shrink-0">HP</span>
                        <span className={hpColor}>{hero.stats.hp}/{hero.stats.maxHp}</span>
                      </div>
                      <div className="flex items-center gap-2 text-[17px] leading-[14px] tabular-nums mt-0.5">
                        {heroCanCast && (
                          <span className="text-cyan-200">MP {hero.stats.mp}</span>
                        )}
                        {heroHasSp && (
                          <span className="text-amber-300">SP {Math.min(getHeroMaxSp(hero), hero.stats.sp || 0)}</span>
                        )}
                      </div>
                    </div>

                    {/* Collapse / Minimize Trigger */}
                    <button
                      type="button"
                      id="mob_battle_minimize_btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        soundFX.playCursor();
                        setIsMinimized(true);
                      }}
                      className="min-w-[34px] min-h-[34px] -mt-0.5 -mr-0.5 px-1.5 rounded border border-white/30 bg-black/40 text-cyan-200 flex items-center justify-center active:scale-90"
                      title="Diminuir menu"
                    >
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path d="M3 6L8 11L13 6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                  </div>
                ) : isHeroActive ? (
                  /* Minimized Active Hero Card Header + Expand Button */
                  <div className="flex flex-col justify-between h-full">
                    <div className="flex items-center justify-between gap-1 pl-8">
                      <span className="text-cyan-200 text-[18px] leading-[15px] truncate">
                        {hero.name}
                      </span>
                      <span className={`text-[18px] leading-[15px] tabular-nums shrink-0 ${hpColor}`}>
                        {hero.stats.hp}/{hero.stats.maxHp}
                      </span>
                    </div>
                    {!isTargetingOnBoard && (
                      <button
                        type="button"
                        id="mob_battle_expand_btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          soundFX.playSelect();
                          setIsMinimized(false);
                        }}
                        className="w-full min-h-[32px] rounded border border-cyan-300/75 bg-cyan-500/20 text-white text-[17px] leading-[15px] flex items-center justify-center gap-1 active:scale-95"
                      >
                        <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                          <path d="M3 10L8 5L13 10" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <span>{en ? 'Expand' : 'Ampliar'}</span>
                      </button>
                    )}
                  </div>
                ) : (
                  /* Inactive Party Member Compact Card */
                  <div className="flex flex-col justify-between h-full">
                    <div className={`text-right truncate text-slate-200 ${partyCount >= 4 ? 'pl-6 text-[16px] leading-[14px]' : 'pl-7 text-[18px] leading-[15px]'}`}>
                      {hero.name}
                    </div>
                    <div className="flex items-center justify-between gap-1 tabular-nums">
                      <span className={`text-cyan-300 ${partyCount >= 4 ? 'text-[15px] leading-[13px]' : 'text-[17px] leading-[14px]'}`}>
                        HP
                      </span>
                      <span className={`${hpColor} ${partyCount >= 4 ? 'text-[16px] leading-[14px]' : 'text-[18px] leading-[15px]'}`}>
                        {isDefeated ? 'KO' : (partyCount >= 4 ? hero.stats.hp : `${hero.stats.hp}/${hero.stats.maxHp}`)}
                      </span>
                    </div>
                    {!isDefeated && partyCount <= 3 && heroCanCast && (
                      <div className="flex items-center justify-between gap-1 tabular-nums text-[15px] leading-[12px]">
                        <span className="text-cyan-300">MP</span>
                        <span className="text-cyan-100">{hero.stats.mp}/{hero.stats.maxMp}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Draggable Vertical Reel (Portrait) OR Crisp 2-Column Command Grid (Landscape) */}
                {isExpanded && (
                  isMobileLandscape ? (
                    <div className="flex-1 min-h-0 grid grid-cols-2 gap-1 pt-1 overflow-y-auto no-scrollbar content-start">
                      {commands.map((cmd, idx) => {
                        const isFocused = idx === focusedCmdIndex;
                        return (
                          <button
                            key={`mob_land_${cmd.id}`}
                            id={cmd.domId}
                            type="button"
                            onClick={() => {
                              setFocusedCmdIndex(idx);
                              executeCommand(cmd);
                            }}
                            className={`h-[34px] min-h-[34px] rounded px-1.5 flex items-center gap-1 transition-all cursor-pointer active:scale-95 ${
                              isFocused && !cmd.disabled
                                ? 'border border-white text-slate-950 shadow-[0_0_8px_rgba(255,255,255,0.5)]'
                                : cmd.disabled
                                  ? 'border border-blue-900/40 bg-black/35 text-slate-500 opacity-55'
                                  : 'border border-blue-400/40 bg-[#0b1546]/90 text-white active:bg-white/20'
                            }`}
                            style={isFocused && !cmd.disabled ? FF6_ACTIVE_SLOT_STYLE : undefined}
                          >
                            <FF6ActionIcon type={cmd.icon} size={13} />
                            <span className="truncate text-[17px] leading-[15px] flex-1 text-left">
                              {cmd.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="flex-1 min-h-0 flex items-stretch gap-1 pt-1 relative">
                      <div
                        ref={reelScrollRef}
                        onScroll={handleReelScroll}
                        onPointerDown={handleReelPointerDown}
                        onPointerMove={handleReelPointerMove}
                        onPointerUp={handleReelPointerUp}
                        onPointerCancel={handleReelPointerUp}
                        className="flex-1 min-h-0 overflow-y-auto snap-y snap-mandatory touch-pan-y no-scrollbar flex flex-col gap-0.5 pb-[62px] pr-0.5"
                      >
                        {commands.map((cmd, idx) => {
                          const isFocused = idx === focusedCmdIndex;
                          return (
                            <button
                              key={`mob_reel_${cmd.id}`}
                              id={cmd.domId}
                              type="button"
                              onClick={() => {
                                if (dragStateRef.current.didDrag) return;
                                setFocusedCmdIndex(idx);
                                if (reelScrollRef.current) {
                                  reelScrollRef.current.scrollTo({ top: idx * REEL_ROW_HEIGHT, behavior: 'smooth' });
                                }
                                executeCommand(cmd);
                              }}
                              className={`h-[44px] min-h-[44px] shrink-0 snap-start rounded-md px-1.5 flex items-center gap-1.5 transition-all cursor-pointer ${
                                isFocused
                                  ? cmd.disabled
                                    ? 'border-2 border-slate-400 bg-slate-800/80 text-slate-400'
                                    : 'border-2 border-white text-slate-950 shadow-[0_0_10px_rgba(255,255,255,0.65)]'
                                  : cmd.disabled
                                    ? 'border border-blue-900/40 bg-black/35 text-slate-500 opacity-55'
                                    : 'border border-blue-400/35 bg-[#0b1546]/90 text-white active:bg-white/20'
                              }`}
                              style={isFocused && !cmd.disabled ? FF6_ACTIVE_SLOT_STYLE : undefined}
                            >
                              <FF6ActionIcon type={cmd.icon} size={14} />
                              <span className="truncate text-[20px] leading-[17px] flex-1 text-left">
                                {cmd.label}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Visual Scrollbar Thumb matching FF6 Pixel Remaster reel */}
                      <div className="w-1.5 my-0.5 rounded-full bg-black/55 border border-blue-300/30 relative shrink-0 overflow-hidden">
                        <div
                          className="absolute inset-x-0 rounded-full bg-gradient-to-b from-cyan-300 to-blue-400 transition-transform duration-75"
                          style={{
                            height: '38%',
                            top: `${reelThumbRatio * 62}%`,
                          }}
                        />
                      </div>
                    </div>
                  )
                )}

                {/* Quick tap hint for active dragged command when minimized or helpful micro-action */}
                {isExpanded && activeCmd && !activeCmd.disabled && (
                  <div className="sr-only">
                    {activeCmd.label}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
