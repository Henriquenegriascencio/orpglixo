import React, { useState, useEffect, useMemo } from 'react';
import { Player, Hero, Item, HeroClass, EquipmentItem, EquipmentSlot, HeroEquipment, WeaponType } from '../types';
import { HeroPortrait } from './HeroPortrait';
import { soundFX, bgm } from '../utils/audio';
import type { MusicStyle } from '../utils/music';
import { STARTER_EQUIPMENT_CATALOG, getDefaultHeroEquipment, calculateHeroFF6Stats, applyEquipmentToHero } from '../utils/equipmentData';
import { SPELLS_CATALOG, getMagicDotBadge, getSpellByIdOrName, SpellDefinition, canHeroUseMagic, canHeroUseTechniques, getHeroMaxSp, filterFieldPersistentDebuffs, DEBUFF_DISPLAY_INFO, FieldDebuffType } from '../utils/magicData';
import { getEquipmentSlotLabel } from '../utils/enemyDrops';
import { normalizeItem, ITEMS } from '../data/items';
import { SaveSlotModal } from './SaveSlotModal';
import { FF6ActionIcon, FF6MagicIcon, FF6StatusIcon, StatusEffectType } from './FF6Icons';
import { useDeviceMode } from '../context/DeviceModeContext';
import { useInstantTextSetting } from '../utils/textSettings';
import { formatHeroClassLabel, normKey, stripAccents } from '../utils/textFormat';

type MenuCommand = 'Item' | 'Skills' | 'Equip' | 'Status' | 'Config' | 'Save' | 'Sair';

const formatMenuCommandLabel = (cmd: MenuCommand): string => {
  switch (cmd) {
    case 'Skills':
      return 'Magias';
    case 'Equip':
      return 'Equipar';
    case 'Save':
      return 'Salvar';
    default:
      return cmd;
  }
};

interface WorldMenuProps {
  player: Player;
  playTimeSeconds: number;
  totalSteps: number;
  onClose: () => void;
  onSave: (slotId?: number) => void;
  onReturnToTitle?: () => void;
  onUpdateParty: (updatedParty: Hero[], updatedItems: Item[], updatedEquipment?: EquipmentItem[]) => void;
  onEquipWeapon?: (heroId: string, weaponId: string) => void;
  randomEncountersEnabled?: boolean;
  onToggleRandomEncounters?: (enabled: boolean) => void;
}

// Iconic FF6 Blue Gradient Window Component
const FF6Window: React.FC<{
  children: React.ReactNode;
  className?: string;
  id?: string;
  onClick?: () => void;
}> = ({ children, className = '', id, onClick }) => (
  <div
    id={id}
    onClick={onClick}
    className={`relative rounded-lg border-[3px] border-[#cbd5e1] p-3 md:p-4 flex flex-col shadow-[inset_0_0_0_2px_#050518,0_4px_8px_rgba(0,0,0,0.6)] font-mono uppercase font-black ${className}`}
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
      <svg width="26" height="20" viewBox="0 0 26 20" fill="none" className="drop-shadow-[2px_2px_0_#000000]">
        {/* SNES White Glove Pointer */}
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

export const WorldMenu: React.FC<WorldMenuProps> = ({
  player,
  playTimeSeconds,
  totalSteps,
  onClose,
  onSave,
  onReturnToTitle,
  onUpdateParty,
  randomEncountersEnabled,
  onToggleRandomEncounters,
}) => {
  const { deviceMode, setDeviceMode, isMobile } = useDeviceMode();
  const [activeCommand, setActiveCommand] = useState<MenuCommand>('Item');
  const [subView, setSubView] = useState<MenuCommand | null>(null);
  const [selectedHeroIndex, setSelectedHeroIndex] = useState<number>(0);
  const [selectedItemIndex, setSelectedItemIndex] = useState<number>(0);
  const [useTargetPrompt, setUseTargetPrompt] = useState<boolean>(false);
  const [itemTab, setItemTab] = useState<'USE' | 'EQUIPMENT' | 'ARRANGE' | 'RARE'>('USE');
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [isSaveSlotModalOpen, setIsSaveSlotModalOpen] = useState<boolean>(false);
  const [isConfirmTitleModalOpen, setIsConfirmTitleModalOpen] = useState<boolean>(false);
  const [bgmActive, setBgmActive] = useState<boolean>(bgm.enabled);
  const [musicStyle, setMusicStyle] = useState<MusicStyle>(() => bgm.getStyle());
  const [sfxActive, setSfxActive] = useState<boolean>(soundFX.enabled);
  const [bgmVolume, setBgmVolume] = useState<number>(() => bgm.getVolume());
  const [sfxVolume, setSfxVolume] = useState<number>(() => soundFX.getVolume());
  const [localRandomEncounters, setLocalRandomEncounters] = useState<boolean>(() => {
    if (typeof randomEncountersEnabled === 'boolean') return randomEncountersEnabled;
    if (typeof window !== 'undefined') return localStorage.getItem('eldoria_random_encounters') !== 'false';
    return true;
  });
  const [instantText, setInstantText] = useInstantTextSetting();

  useEffect(() => {
    if (typeof randomEncountersEnabled === 'boolean') {
      setLocalRandomEncounters(randomEncountersEnabled);
    }
  }, [randomEncountersEnabled]);

  useEffect(() => {
    if ((player.party?.length || 0) > 0 && selectedHeroIndex >= (player.party?.length || 1)) {
      setSelectedHeroIndex(0);
      setSelectedTargetHeroIndex(0);
    }
  }, [player.party?.length, selectedHeroIndex]);

  const handleSetRandomEncounters = (enabled: boolean) => {
    setLocalRandomEncounters(enabled);
    if (typeof window !== 'undefined') {
      localStorage.setItem('eldoria_random_encounters', String(enabled));
    }
    onToggleRandomEncounters?.(enabled);
    if (soundFX.enabled) soundFX.playSelect();
  };

  const handleSetInstantText = (enabled: boolean) => {
    setInstantText(enabled);
    if (soundFX.enabled) soundFX.playSelect();
  };

  const handleBgmVolumeChange = (newVol: number) => {
    const clamped = Math.max(0, Math.min(1, newVol));
    bgm.setVolume(clamped);
    setBgmVolume(clamped);
    if (!bgmActive && clamped > 0) {
      bgm.enabled = true;
      setBgmActive(true);
    }
  };

  const handleSetMusicStyle = (style: MusicStyle) => {
    if (soundFX.enabled) soundFX.playSelect();
    bgm.setStyle(style);
    setMusicStyle(style);
  };

  const handleSfxVolumeChange = (newVol: number) => {
    const clamped = Math.max(0, Math.min(1, newVol));
    soundFX.setVolume(clamped);
    setSfxVolume(clamped);
    if (!sfxActive && clamped > 0) {
      soundFX.enabled = true;
      setSfxActive(true);
    }
    soundFX.playCursor();
  };

  // Equip Menu State
  const [equipCommand, setEquipCommand] = useState<'EQUIP' | 'OPTIMUM' | 'RMOVE' | 'EMPTY'>('EQUIP');
  const [equipFocus, setEquipFocus] = useState<'COMMANDS' | 'SLOTS' | 'ITEMS'>('COMMANDS');
  const [selectedSlot, setSelectedSlot] = useState<EquipmentSlot>('rHand');
  const [selectedEquipItemIdx, setSelectedEquipItemIdx] = useState<number>(0);
  const [inventoryEquipment, setInventoryEquipment] = useState<EquipmentItem[]>(() => {
    return player?.inventory?.equipment || [];
  });

  useEffect(() => {
    setInventoryEquipment(player?.inventory?.equipment || []);
  }, [player?.inventory?.equipment]);

  // Skills / Magic Menu State (FF6 2-Screen Layout & Equip System)
  const [selectedSpellIndex, setSelectedSpellIndex] = useState<number>(0);
  const [isMagicTargetMode, setIsMagicTargetMode] = useState<boolean>(false);
  const [selectedTargetHeroIndex, setSelectedTargetHeroIndex] = useState<number>(0);
  const [skillCommand, setSkillCommand] = useState<'EQUIP' | 'RMOVE' | 'EMPTY' | 'USE'>('EQUIP');
  const [skillFocus, setSkillFocus] = useState<'COMMANDS' | 'SLOTS' | 'INVENTORY'>('INVENTORY');
  const [selectedEquippedSpellIdx, setSelectedEquippedSpellIdx] = useState<number>(0);

  // Renaming state for customized hero naming in menu
  const [isRenaming, setIsRenaming] = useState<boolean>(false);
  const [renamingName, setRenamingName] = useState<string>('');

  const cleanAscii = (str: string): string => {
    return str
      .normalize('NFC')
      .replace(/[^a-zA-Z0-9 áéíóúâêôãõçàÁÉÍÓÚÂÊÔÃÕÇÀ]/g, '')
      .toUpperCase();
  };

  // Only use player created party
  const party: Hero[] = player.party || [];

  const partyCanUseMagic = party.some(h => canHeroUseMagic(h));
  const commands: MenuCommand[] = partyCanUseMagic
    ? ['Item', 'Skills', 'Equip', 'Status', 'Config', 'Save', 'Sair']
    : ['Item', 'Equip', 'Status', 'Config', 'Save', 'Sair'];

  // Rare / Quest Items
  const rareItems = [
    { id: 'art_fire', name: 'Cristal de Fogo', count: player.artifacts?.some(a => a.id?.includes('fire') || a.id?.includes('fogo')) ? 1 : 0, desc: 'Brilho ancestral do Cristal Elemental de Fogo' },
    { id: 'art_water', name: 'Cristal de Água', count: player.artifacts?.some(a => a.id?.includes('water') || a.id?.includes('agua')) ? 1 : 0, desc: 'Lágrima sagrada do Cristal Elemental de Água' },
    { id: 'art_air', name: 'Cristal de Ar', count: player.artifacts?.some(a => a.id?.includes('air') || a.id?.includes('ar')) ? 1 : 0, desc: 'Sussurro divino do Cristal Elemental de Ar' },
    { id: 'art_earth', name: 'Cristal de Terra', count: player.artifacts?.some(a => a.id?.includes('earth') || a.id?.includes('terra')) ? 1 : 0, desc: 'Coração firme do Cristal Elemental de Terra' },
    { id: 'art_selo', name: 'Selo de Cobre', count: 1, desc: 'Selo guardião conquistado na Masmorra do Prelúdio' },
    { id: 'art_amuleto', name: 'Amuleto dos Sábios', count: 1, desc: 'Relíquia ancestral da Cidadela dos Desafios' },
  ];

  // Format play time HH:MM starting from 00:00
  const formatTime = (secs: number) => {
    const hours = Math.floor(secs / 3600);
    const minutes = Math.floor((secs % 3600) / 60);
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
  };

  // Equip helpers
  const currentHero = party[selectedHeroIndex] || party[0];
  const currentHeroEquipment: HeroEquipment = currentHero ? getDefaultHeroEquipment(currentHero) : {
    rHand: null, lHand: null, head: null, body: null
  };

  // Resolved hero skills inventory (all learned / bought spells in hero.skills)
  const currentHeroSkills: SpellDefinition[] = useMemo(() => {
    if (!currentHero) return [];
    const rawList = (currentHero.skills && currentHero.skills.length > 0)
      ? currentHero.skills
      : (currentHero.magics || []);
    if (rawList.length === 0) return [];

    return rawList.map((raw) => {
      const found = getSpellByIdOrName(raw);
      if (found) return found;
      const normalizedRaw = stripAccents(raw.toLowerCase());
      return {
        id: raw.toLowerCase(),
        name: raw,
        category: (normalizedRaw.includes('cura') ? 'Cura' : normalizedRaw.includes('veneno') ? 'Efeito' : 'Ataque') as any,
        cost: 10,
        price: 100,
        desc: 'Feitiço ancestral do grimório',
        targetType: (normalizedRaw.includes('cura') ? 'ally' : 'enemy') as any,
        canCastInField: normalizedRaw.includes('cura')
      };
    });
  }, [currentHero]);

  // Resolved hero equipped spells (currently active in hero.magics for combat)
  const currentHeroEquippedSpells: SpellDefinition[] = useMemo(() => {
    if (!currentHero) return [];
    const rawList = currentHero.magics || [];
    if (rawList.length === 0) return [];

    return rawList.map((raw) => {
      const found = getSpellByIdOrName(raw);
      if (found) return found;
      const normalizedRaw = stripAccents(raw.toLowerCase());
      return {
        id: raw.toLowerCase(),
        name: raw,
        category: (normalizedRaw.includes('cura') ? 'Cura' : normalizedRaw.includes('veneno') ? 'Efeito' : 'Ataque') as any,
        cost: 10,
        price: 100,
        desc: 'Feitiço ancestral do grimório',
        targetType: (normalizedRaw.includes('cura') ? 'ally' : 'enemy') as any,
        canCastInField: normalizedRaw.includes('cura')
      };
    });
  }, [currentHero]);

  // Alias for backward compatibility
  const currentHeroSpells = currentHeroSkills;

  const handleEquipItem = (itemToEquip: EquipmentItem | null) => {
    if (!currentHero) return;
    const currentEquipped = currentHeroEquipment[selectedSlot] || null;

    const newEquipment: HeroEquipment = {
      ...currentHeroEquipment,
      [selectedSlot]: itemToEquip
    };

    let updatedInv = [...inventoryEquipment];
    if (itemToEquip) {
      const idx = updatedInv.findIndex(it => it.id === itemToEquip.id);
      if (idx !== -1) {
        updatedInv.splice(idx, 1);
      }
    }
    if (currentEquipped) {
      updatedInv.push(currentEquipped);
    }
    setInventoryEquipment(updatedInv);

    const updatedParty = party.map((h, i) => {
      if (i === selectedHeroIndex) {
        return applyEquipmentToHero(h, newEquipment);
      }
      return h;
    });

    onUpdateParty(updatedParty, player.inventory.items, updatedInv);
    soundFX.playSelect();
    setFeedbackMessage(itemToEquip ? `${itemToEquip.name} equipado em ${currentHero.name}!` : `Item desequipado em ${currentHero.name}!`);
    setTimeout(() => setFeedbackMessage(null), 2500);
    setEquipFocus('SLOTS');
  };

  const handleRemoveSlot = (slot: EquipmentSlot) => {
    if (!currentHero) return;
    const currentEquipped = currentHeroEquipment[slot];
    if (!currentEquipped) {
      soundFX.playCancel();
      setFeedbackMessage('Nenhum equipamento neste slot!');
      setTimeout(() => setFeedbackMessage(null), 2000);
      return;
    }

    const newEquipment: HeroEquipment = {
      ...currentHeroEquipment,
      [slot]: null
    };

    const updatedInv = [...inventoryEquipment, currentEquipped];
    setInventoryEquipment(updatedInv);

    const updatedParty = party.map((h, i) => {
      if (i === selectedHeroIndex) {
        return applyEquipmentToHero(h, newEquipment);
      }
      return h;
    });

    onUpdateParty(updatedParty, player.inventory.items, updatedInv);
    soundFX.playCancel();
    setFeedbackMessage(`${currentEquipped.name} removido!`);
    setTimeout(() => setFeedbackMessage(null), 2500);
  };

  const handleOptimum = () => {
    if (!currentHero) return;
    let invPool = [...inventoryEquipment];
    let newEquipment: HeroEquipment = { ...currentHeroEquipment };
    const slots: EquipmentSlot[] = ['rHand', 'lHand', 'head', 'body'];

    slots.forEach(slot => {
      const candidates = invPool.filter(it => it.slot === slot);
      if (candidates.length > 0) {
        candidates.sort((a, b) => {
          const scoreA = (a.batPwr || 0) * 1.5 + (a.defense || 0) * 1.5 + (a.vigor || 0) + (a.magPwr || 0) + (a.speed || 0);
          const scoreB = (b.batPwr || 0) * 1.5 + (b.defense || 0) * 1.5 + (b.vigor || 0) + (b.magPwr || 0) + (b.speed || 0);
          return scoreB - scoreA;
        });
        const bestCandidate = candidates[0];
        const currentItem = newEquipment[slot];
        const currentScore = currentItem ? (currentItem.batPwr || 0) * 1.5 + (currentItem.defense || 0) * 1.5 + (currentItem.vigor || 0) + (currentItem.magPwr || 0) : -1;
        const bestScore = (bestCandidate.batPwr || 0) * 1.5 + (bestCandidate.defense || 0) * 1.5 + (bestCandidate.vigor || 0) + (bestCandidate.magPwr || 0);

        if (bestScore > currentScore) {
          if (currentItem) invPool.push(currentItem);
          const cIdx = invPool.findIndex(it => it.id === bestCandidate.id);
          if (cIdx !== -1) invPool.splice(cIdx, 1);
          newEquipment[slot] = bestCandidate;
        }
      }
    });

    setInventoryEquipment(invPool);
    const updatedParty = party.map((h, i) => {
      if (i === selectedHeroIndex) {
        return applyEquipmentToHero(h, newEquipment);
      }
      return h;
    });

    onUpdateParty(updatedParty, player.inventory.items, invPool);
    soundFX.playSelect();
    setFeedbackMessage(`Melhor equipamento equipado em ${currentHero.name}!`);
    setTimeout(() => setFeedbackMessage(null), 2500);
  };

  const handleEmpty = () => {
    if (!currentHero) return;
    const itemsToRemove = [
      currentHeroEquipment.rHand,
      currentHeroEquipment.lHand,
      currentHeroEquipment.head,
      currentHeroEquipment.body,
    ].filter(Boolean) as EquipmentItem[];

    if (itemsToRemove.length === 0) {
      soundFX.playCancel();
      setFeedbackMessage('Herói já está sem equipamentos!');
      setTimeout(() => setFeedbackMessage(null), 2000);
      return;
    }

    const updatedInv = [...inventoryEquipment, ...itemsToRemove];
    setInventoryEquipment(updatedInv);

    const emptyEquipment: HeroEquipment = {
      rHand: null,
      lHand: null,
      head: null,
      body: null,
    };

    const updatedParty = party.map((h, i) => {
      if (i === selectedHeroIndex) {
        return applyEquipmentToHero(h, emptyEquipment);
      }
      return h;
    });

    onUpdateParty(updatedParty, player.inventory.items, updatedInv);
    soundFX.playCancel();
    setFeedbackMessage(`Equipamentos removidos de ${currentHero.name}!`);
    setTimeout(() => setFeedbackMessage(null), 2500);
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isSaveSlotModalOpen) return;
      if (isConfirmTitleModalOpen) {
        if (e.key === 'Escape' || e.key === 'n' || e.key === 'N') {
          e.preventDefault();
          soundFX.playCancel();
          setIsConfirmTitleModalOpen(false);
          return;
        }
        if (e.key === 'Enter' || e.key === ' ' || e.key === 's' || e.key === 'S' || e.key === 'y' || e.key === 'Y') {
          e.preventDefault();
          soundFX.playSelect();
          setIsConfirmTitleModalOpen(false);
          onReturnToTitle?.();
          return;
        }
        return;
      }
      if (e.key === 'Escape' || e.key === 'm' || e.key === 'M') {
        if (subView) {
          if (subView === 'Item' && useTargetPrompt) {
            soundFX.playCancel();
            setUseTargetPrompt(false);
            return;
          }
          if (subView === 'Skills') {
            if (isMagicTargetMode) {
              soundFX.playCancel();
              setIsMagicTargetMode(false);
              return;
            }
            soundFX.playCancel();
            setSubView(null);
            return;
          }
          if (subView === 'Equip') {
            if (equipFocus === 'ITEMS') {
              soundFX.playCancel();
              setEquipFocus('SLOTS');
              return;
            }
            if (equipFocus === 'SLOTS') {
              soundFX.playCancel();
              setEquipFocus('COMMANDS');
              return;
            }
            soundFX.playCancel();
            setSubView(null);
            return;
          }
          soundFX.playCancel();
          setSubView(null);
          setUseTargetPrompt(false);
        } else {
          soundFX.playCancel();
          onClose();
        }
        return;
      }

      if (!subView) {
        if (e.key === 'm' || e.key === 'M') {
          e.preventDefault();
          soundFX.playCancel();
          onClose();
          return;
        }

        // Main command menu navigation
        if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
          soundFX.playCursor();
          setActiveCommand((prev) => {
            const idx = commands.indexOf(prev);
            const nextIdx = (idx - 1 + commands.length) % commands.length;
            return commands[nextIdx];
          });
        } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
          soundFX.playCursor();
          setActiveCommand((prev) => {
            const idx = commands.indexOf(prev);
            const nextIdx = (idx + 1) % commands.length;
            return commands[nextIdx];
          });
        } else if (e.key === 'Enter' || e.key === ' ') {
          handleExecuteCommand(activeCommand);
        }
      } else if (subView === 'Item') {
        if (!useTargetPrompt) {
          // Screen 1: Item list navigation
          const currentList = itemTab === 'RARE' 
            ? rareItems 
            : itemTab === 'EQUIPMENT'
            ? inventoryEquipment
            : player.inventory.items;
          const count = currentList.length;
          if (count > 0) {
            if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
              soundFX.playCursor();
              setSelectedItemIndex((prev) => (prev - 1 + count) % count);
            } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
              soundFX.playCursor();
              setSelectedItemIndex((prev) => (prev + 1) % count);
            } else if (e.key === 'Enter' || e.key === ' ') {
              if (itemTab === 'USE' && player.inventory.items.length > 0) {
                soundFX.playSelect();
                setUseTargetPrompt(true);
              } else if (itemTab === 'EQUIPMENT' && inventoryEquipment.length > 0) {
                soundFX.playSelect();
                setUseTargetPrompt(true);
              }
            }
          }
        } else {
          // Screen 2: Target selection for item or equipment
          if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
            soundFX.playCursor();
            setSelectedHeroIndex((prev) => (prev - 1 + party.length) % party.length);
          } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
            soundFX.playCursor();
            setSelectedHeroIndex((prev) => (prev + 1) % party.length);
          } else if (e.key === 'Enter' || e.key === ' ') {
            if (itemTab === 'EQUIPMENT') {
              handleApplyEquipInItemMenu(selectedItemIndex, selectedHeroIndex);
            } else {
              handleApplyItem(selectedItemIndex, selectedHeroIndex);
            }
          }
        }
      } else if (subView === 'Skills') {
        if (!isMagicTargetMode) {
          // Hero quick cycle
          if (e.key === 'q' || e.key === 'Q' || e.key === '[') {
            soundFX.playCursor();
            setSelectedHeroIndex((prev) => (prev - 1 + party.length) % party.length);
            setSelectedSpellIndex(0);
            return;
          }
          if (e.key === 'e' || e.key === 'E' || e.key === ']') {
            soundFX.playCursor();
            setSelectedHeroIndex((prev) => (prev + 1) % party.length);
            setSelectedSpellIndex(0);
            return;
          }

          const spellCount = currentHeroSpells.length;
          if (spellCount > 0) {
            if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
              soundFX.playCursor();
              setSelectedSpellIndex((prev) => (prev - 1 + spellCount) % spellCount);
            } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
              soundFX.playCursor();
              setSelectedSpellIndex((prev) => (prev + 1) % spellCount);
            } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
              soundFX.playCursor();
              setSelectedSpellIndex((prev) => Math.max(0, prev - 1));
            } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
              soundFX.playCursor();
              setSelectedSpellIndex((prev) => Math.min(spellCount - 1, prev + 1));
            } else if (e.key === 'Enter' || e.key === ' ') {
              const spell = currentHeroSkills[selectedSpellIndex];
              if (spell) {
                if (skillCommand === 'USE') {
                  if (spell.canCastInField) {
                    soundFX.playSelect();
                    setIsMagicTargetMode(true);
                    setSelectedTargetHeroIndex(selectedHeroIndex);
                  } else {
                    soundFX.playCancel();
                    setFeedbackMessage('Esta magia só pode ser utilizada em combate!');
                    setTimeout(() => setFeedbackMessage(null), 2000);
                  }
                } else {
                  handleToggleEquipSpell(spell.id);
                }
              }
            }
          }
        } else {
          // Screen 2: Target Selection
          if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
            soundFX.playCursor();
            setSelectedTargetHeroIndex((prev) => (prev - 1 + party.length) % party.length);
          } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
            soundFX.playCursor();
            setSelectedTargetHeroIndex((prev) => (prev + 1) % party.length);
          } else if (e.key === 'Enter' || e.key === ' ') {
            const activeSpell = currentHeroSpells[selectedSpellIndex];
            if (activeSpell) {
              handleCastOrEquipSpell(activeSpell, selectedHeroIndex, selectedTargetHeroIndex);
            }
          }
        }
      } else if (subView === 'Equip') {
        // Hero quick cycle
        if (e.key === 'q' || e.key === 'Q' || e.key === '[') {
          soundFX.playCursor();
          setSelectedHeroIndex((prev) => (prev - 1 + party.length) % party.length);
          return;
        }
        if (e.key === 'e' || e.key === 'E' || e.key === ']') {
          soundFX.playCursor();
          setSelectedHeroIndex((prev) => (prev + 1) % party.length);
          return;
        }

        if (equipFocus === 'COMMANDS') {
          const equipCmds: ('EQUIP' | 'OPTIMUM' | 'RMOVE' | 'EMPTY')[] = ['EQUIP', 'OPTIMUM', 'RMOVE', 'EMPTY'];
          const currentCmdIdx = equipCmds.indexOf(equipCommand);
          if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
            soundFX.playCursor();
            const nextIdx = (currentCmdIdx - 1 + equipCmds.length) % equipCmds.length;
            setEquipCommand(equipCmds[nextIdx]);
          } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
            soundFX.playCursor();
            const nextIdx = (currentCmdIdx + 1) % equipCmds.length;
            setEquipCommand(equipCmds[nextIdx]);
          } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
            soundFX.playCursor();
            setEquipFocus('SLOTS');
          } else if (e.key === 'Enter' || e.key === ' ') {
            if (equipCommand === 'EQUIP') {
              soundFX.playSelect();
              setEquipFocus('SLOTS');
            } else if (equipCommand === 'OPTIMUM') {
              handleOptimum();
            } else if (equipCommand === 'RMOVE') {
              soundFX.playSelect();
              setEquipFocus('SLOTS');
            } else if (equipCommand === 'EMPTY') {
              handleEmpty();
            }
          }
        } else if (equipFocus === 'SLOTS') {
          const slots: EquipmentSlot[] = ['rHand', 'lHand', 'head', 'body'];
          const slotIdx = slots.indexOf(selectedSlot);
          if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
            soundFX.playCursor();
            if (slotIdx === 0) {
              setEquipFocus('COMMANDS');
            } else {
              setSelectedSlot(slots[slotIdx - 1]);
            }
          } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
            soundFX.playCursor();
            if (slotIdx < slots.length - 1) {
              setSelectedSlot(slots[slotIdx + 1]);
            }
          } else if (e.key === 'Enter' || e.key === ' ') {
            if (equipCommand === 'RMOVE') {
              handleRemoveSlot(selectedSlot);
            } else {
              soundFX.playSelect();
              setEquipFocus('ITEMS');
              setSelectedEquipItemIdx(0);
            }
          }
        } else if (equipFocus === 'ITEMS') {
          const availableCount = 1 + inventoryEquipment.filter((item) => item.slot === selectedSlot).length;
          if (availableCount > 0) {
            if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
              soundFX.playCursor();
              setSelectedEquipItemIdx((prev) => (prev - 1 + availableCount) % availableCount);
            } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
              soundFX.playCursor();
              setSelectedEquipItemIdx((prev) => (prev + 1) % availableCount);
            } else if (e.key === 'Enter' || e.key === ' ') {
              const currentAvailable: (EquipmentItem | null)[] = [
                null,
                ...inventoryEquipment.filter((item) => item.slot === selectedSlot),
              ];
              const chosen = currentAvailable[selectedEquipItemIdx] ?? null;
              handleEquipItem(chosen);
            }
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    activeCommand, subView, useTargetPrompt, selectedItemIndex, selectedHeroIndex,
    party.length, itemTab, player.inventory.items, onClose, equipCommand, equipFocus,
    selectedSlot, selectedEquipItemIdx, inventoryEquipment, currentHeroEquipment,
    isMagicTargetMode, selectedSpellIndex, selectedTargetHeroIndex, currentHeroSpells,
    isConfirmTitleModalOpen, onReturnToTitle
  ]);

  const handleExecuteCommand = (cmd: MenuCommand) => {
    if (cmd === 'Save') {
      soundFX.playSelect();
      setIsSaveSlotModalOpen(true);
      return;
    }
    if (cmd === 'Sair') {
      soundFX.playSelect();
      setIsConfirmTitleModalOpen(true);
      return;
    }
    soundFX.playSelect();
    setSubView(cmd);
    setSelectedItemIndex(0);
    setUseTargetPrompt(false);
    if (cmd === 'Skills') {
      setSelectedSpellIndex(0);
      setIsMagicTargetMode(false);
      setSelectedTargetHeroIndex(selectedHeroIndex);
    } else if (cmd === 'Equip') {
      setEquipCommand('EQUIP');
      setEquipFocus('COMMANDS');
      setSelectedSlot('rHand');
      setSelectedEquipItemIdx(0);
    }
  };

  const handleSelectTab = (tab: 'USE' | 'EQUIPMENT' | 'ARRANGE' | 'RARE') => {
    soundFX.playSelect();
    if (tab === 'ARRANGE') {
      const sortedItems = [...player.inventory.items].sort((a, b) => a.name.localeCompare(b.name));
      const sortedEquips = [...inventoryEquipment].sort((a, b) => {
        const slotOrder: Record<string, number> = { rHand: 1, lHand: 2, head: 3, body: 4 };
        const orderA = slotOrder[a.slot] || 5;
        const orderB = slotOrder[b.slot] || 5;
        if (orderA !== orderB) return orderA - orderB;
        return a.name.localeCompare(b.name);
      });
      setInventoryEquipment(sortedEquips);
      onUpdateParty(party, sortedItems, sortedEquips);
      setFeedbackMessage('Inventário e equipamentos organizados!');
      setTimeout(() => setFeedbackMessage(null), 2000);
      return;
    }
    setItemTab(tab);
    setSelectedItemIndex(0);
  };

  const handleApplyEquipInItemMenu = (equipIdx: number, heroIdx: number) => {
    const itemToEquip = inventoryEquipment[equipIdx];
    const targetHero = party[heroIdx];
    if (!itemToEquip || !targetHero) return;

    const slot = itemToEquip.slot || 'rHand';
    const targetEquip = targetHero.equipment || getDefaultHeroEquipment(targetHero);
    const currentEquipped = targetEquip[slot] || null;

    const newEquipment: HeroEquipment = {
      ...targetEquip,
      [slot]: itemToEquip
    };

    let updatedInv = [...inventoryEquipment];
    const idx = updatedInv.findIndex(it => it.id === itemToEquip.id);
    if (idx !== -1) {
      updatedInv.splice(idx, 1);
    }
    if (currentEquipped) {
      updatedInv.push(currentEquipped);
    }
    setInventoryEquipment(updatedInv);

    const updatedParty = party.map((h, i) => {
      if (i === heroIdx) {
        return applyEquipmentToHero(h, newEquipment);
      }
      return h;
    });

    onUpdateParty(updatedParty, player.inventory.items, updatedInv);
    soundFX.playEquip();
    setFeedbackMessage(`${itemToEquip.name} equipado em ${targetHero.name}!`);
    setTimeout(() => setFeedbackMessage(null), 2500);
    setUseTargetPrompt(false);
    setSelectedItemIndex(0);
  };

  // Item Usage logic
  const handleApplyItem = (itemIdx: number, heroIdx: number) => {
    const items = [...player.inventory.items];
    const rawItem = items[itemIdx];
    if (!rawItem || rawItem.count <= 0) return;
    const item = normalizeItem(rawItem);

    const target = party[heroIdx];
    if (!target) return;

    // Check conditions
    if (item.damageAll && item.damageAll > 0) {
      soundFX.playCancel();
      setFeedbackMessage('Item utilizável apenas em combate!');
      setTimeout(() => setFeedbackMessage(null), 2500);
      return;
    }

    if (item.revive) {
      if (target.stats.hp > 0) {
        soundFX.playCancel();
        setFeedbackMessage(`${target.name} já está consciente!`);
        setTimeout(() => setFeedbackMessage(null), 2500);
        return;
      }
    } else {
      if (target.stats.hp <= 0) {
        soundFX.playCancel();
        setFeedbackMessage(`${target.name} está derrotado! Use Pluma de Fênix.`);
        setTimeout(() => setFeedbackMessage(null), 2500);
        return;
      }

      const hasHpHeal = (item.heal || 0) > 0 || (item.healPercent || 0) > 0;
      const hasMpHeal = (item.mpHeal || 0) > 0 || (item.mpHealPercent || 0) > 0;
      const hasSpHeal = (item.spHeal || 0) > 0;
      const normItemName = stripAccents(item.name.toLowerCase());
      const isCureItem =
        Boolean(item.cureAllDebuffs) ||
        item.id === 'i5' ||
        item.id === 'i_panaceia' ||
        normItemName.includes('antidoto') ||
        normItemName.includes('panaceia');
      const heroDebuffs = filterFieldPersistentDebuffs(target.debuffs);

      const usesMagic = canHeroUseMagic(target);
      const maxSpCap = getHeroMaxSp(target);
      const usesTechniques = maxSpCap > 0;
      const hpFull = target.stats.hp >= target.stats.maxHp;
      const mpFull = target.stats.mp >= target.stats.maxMp;
      const spFull = (target.stats.sp || 0) >= maxSpCap;

      const canHealHp = hasHpHeal && !hpFull;
      const canHealMp = hasMpHeal && usesMagic && !mpFull;
      const canHealSp = hasSpHeal && usesTechniques && !spFull;
      const canCureStatus = isCureItem && heroDebuffs.length > 0;

      if (!canHealHp && !canHealMp && !canHealSp && !canCureStatus) {
        soundFX.playCancel();
        if (isCureItem && heroDebuffs.length === 0 && hpFull) {
          setFeedbackMessage(`${target.name} não possui debuffs e já está com HP cheio!`);
        } else if (hasMpHeal && !hasHpHeal) {
          if (!usesMagic) {
            setFeedbackMessage(`${target.name} não utiliza magia!`);
          } else if (mpFull) {
            setFeedbackMessage(`MP de ${target.name} já está cheio - ${target.stats.mp} de ${target.stats.maxMp}!`);
          } else {
            setFeedbackMessage(`${target.name} não precisa deste item agora!`);
          }
        } else if (hasHpHeal && !hasMpHeal) {
          if (hpFull) {
            setFeedbackMessage(`HP de ${target.name} já está cheio - ${target.stats.hp} de ${target.stats.maxHp}!`);
          } else {
            setFeedbackMessage(`${target.name} não precisa deste item agora!`);
          }
        } else if (hasHpHeal && hasMpHeal) {
          if (hpFull && (!usesMagic || mpFull)) {
            setFeedbackMessage(`HP e MP de ${target.name} já estão completos!`);
          } else {
            setFeedbackMessage(`${target.name} não precisa deste item agora!`);
          }
        } else if (hasSpHeal) {
          if (!usesTechniques) {
            setFeedbackMessage(`${target.name} ainda não desbloqueou técnicas!`);
          } else if (spFull) {
            setFeedbackMessage(`SP de ${target.name} já está cheio!`);
          } else {
            setFeedbackMessage(`${target.name} não precisa deste item agora!`);
          }
        } else {
          setFeedbackMessage(`${target.name} não precisa deste item agora!`);
        }
        setTimeout(() => setFeedbackMessage(null), 2500);
        return;
      }
    }

    soundFX.playMenuHeal();
    let newHp = target.stats.hp;
    let newMp = target.stats.mp;
    const maxSpCap = getHeroMaxSp(target);
    let newSp = Math.max(0, Math.min(maxSpCap, target.stats.sp || 0));
    const usesMagic = canHeroUseMagic(target);
    const usesTechniques = maxSpCap > 0;
    let effectSummary = '';

    const resolvedHpHeal = item.healPercent
      ? Math.max(1, Math.round(target.stats.maxHp * (item.healPercent / 100)))
      : (item.heal || 0);
    const resolvedMpHeal = item.mpHealPercent
      ? Math.max(0, Math.round(target.stats.maxMp * (item.mpHealPercent / 100)))
      : (item.mpHeal || 0);
    const normItemName2 = stripAccents(item.name.toLowerCase());
    const isCureItem =
      Boolean(item.cureAllDebuffs) ||
      item.id === 'i5' ||
      item.id === 'i_panaceia' ||
      normItemName2.includes('antidoto') ||
      normItemName2.includes('panaceia');
    const heroDebuffsBefore = filterFieldPersistentDebuffs(target.debuffs);

    if (item.revive) {
      newHp = Math.min(target.stats.maxHp, resolvedHpHeal || 100);
      if (resolvedMpHeal > 0 && usesMagic) {
        newMp = Math.min(target.stats.maxMp, resolvedMpHeal);
      }
      effectSummary = `Reviveu com ${newHp} HP`;
    } else {
      if (resolvedHpHeal > 0 && target.stats.hp < target.stats.maxHp) {
        newHp = Math.min(target.stats.maxHp, target.stats.hp + resolvedHpHeal);
        effectSummary += `+${newHp - target.stats.hp} HP`;
      }
      if (resolvedMpHeal > 0 && usesMagic && target.stats.mp < target.stats.maxMp) {
        newMp = Math.min(target.stats.maxMp, target.stats.mp + resolvedMpHeal);
        effectSummary += `${effectSummary ? ' e ' : ''}+${newMp - target.stats.mp} MP`;
      }
      if (item.spHeal && usesTechniques && (target.stats.sp || 0) < maxSpCap) {
        const prevSp = Math.min(maxSpCap, target.stats.sp || 0);
        newSp = Math.min(maxSpCap, prevSp + item.spHeal);
        effectSummary += `${effectSummary ? ' e ' : ''}+${newSp - prevSp} SP`;
      }
      if (isCureItem && heroDebuffsBefore.length > 0) {
        const curedNames = heroDebuffsBefore
          .map(d => DEBUFF_DISPLAY_INFO[d.type as FieldDebuffType]?.label || d.type)
          .join(', ');
        effectSummary = effectSummary
          ? `${effectSummary} e curou ${curedNames}`
          : `Curou ${curedNames}`;
      } else if (isCureItem && !effectSummary) {
        effectSummary = 'Purificado';
      }
    }

    const updatedParty = party.map((h, i) =>
      i === heroIdx ? { 
        ...h, 
        stats: { ...h.stats, hp: newHp, mp: newMp, sp: newSp, maxSp: maxSpCap },
        debuffs: (isCureItem || item.revive) ? [] : filterFieldPersistentDebuffs(h.debuffs)
      } : h
    );

    const remainingCount = rawItem.count - 1;
    const updatedItems = items
      .map((it, i) => (i === itemIdx ? { ...it, count: remainingCount } : it))
      .filter((it) => it.count > 0);

    onUpdateParty(updatedParty, updatedItems);
    setFeedbackMessage(`${effectSummary} em ${target.name}!`);
    setTimeout(() => setFeedbackMessage(null), 2500);

    // If item is finished, return to item menu
    if (remainingCount <= 0) {
      setUseTargetPrompt(false);
      setSelectedItemIndex(0);
    }
  };

  // Cast restorative spell in menu
  const handleCastRestorativeSpell = (spell: SpellDefinition, heroIdx: number, targetIdx: number) => {
    const caster = party[heroIdx];
    const target = party[targetIdx];
    if (!caster || !target) return;

    if (caster.stats.mp < spell.cost) {
      soundFX.playCancel();
      setFeedbackMessage(`${caster.name} não tem MP suficiente! - Requer ${spell.cost} MP`);
      setTimeout(() => setFeedbackMessage(null), 2000);
      return;
    }

    if (spell.id === 'vida' && target.stats.hp > 0) {
      soundFX.playCancel();
      setFeedbackMessage(`${target.name} não está caído!`);
      setTimeout(() => setFeedbackMessage(null), 2000);
      return;
    }

    if (spell.id === 'antidoto_magico' && filterFieldPersistentDebuffs(target.debuffs).length === 0 && target.stats.hp >= target.stats.maxHp) {
      soundFX.playCancel();
      setFeedbackMessage(`${target.name} não precisa de purificação agora!`);
      setTimeout(() => setFeedbackMessage(null), 2000);
      return;
    }

    const casterMagPwr = caster.stats.magPwr || caster.stats.int || 15;
    let healAmount = Math.max(25, Math.round(casterMagPwr * 1.25 + (spell.power || 25)));
    soundFX.playMenuHeal();
    const newMp = caster.stats.mp - spell.cost;

    let newTargetHp = target.stats.hp;
    let debuffs = filterFieldPersistentDebuffs(target.debuffs);

    if (spell.id === 'vida') {
      newTargetHp = Math.min(target.stats.maxHp, 50 + casterMagPwr);
      debuffs = [];
    } else if (spell.id === 'antidoto_magico') {
      debuffs = [];
      healAmount = 20;
      newTargetHp = Math.min(target.stats.maxHp, target.stats.hp + healAmount);
    } else if (spell.targetType === 'all_allies') {
      // Curaga / Milagre curam todo o grupo
      const isMilagre = spell.id === 'milagre';
      const updatedParty = party.map((h, i) => {
        const hHp = isMilagre ? h.stats.maxHp : Math.min(h.stats.maxHp, h.stats.hp + healAmount);
        const hDebuffs = isMilagre ? [] : filterFieldPersistentDebuffs(h.debuffs);
        if (i === heroIdx) {
          return { ...h, debuffs: hDebuffs, stats: { ...h.stats, mp: newMp, hp: hHp } };
        }
        return { ...h, debuffs: hDebuffs, stats: { ...h.stats, hp: hHp } };
      });
      onUpdateParty(updatedParty, player.inventory.items);
      setFeedbackMessage(
        isMilagre
          ? `${caster.name} conjurou ${spell.name} restaurando HP máximo e purificando todo o grupo!`
          : `${caster.name} conjurou ${spell.name} curando todo o grupo com +${healAmount} HP!`
      );
      setTimeout(() => setFeedbackMessage(null), 2500);
      return;
    } else {
      newTargetHp = Math.min(target.stats.maxHp, target.stats.hp + healAmount);
    }

    const updatedParty = party.map((h, i) => {
      if (i === heroIdx && i === targetIdx) {
        return { ...h, debuffs, stats: { ...h.stats, mp: newMp, hp: newTargetHp } };
      }
      if (i === heroIdx) {
        return { ...h, stats: { ...h.stats, mp: newMp } };
      }
      if (i === targetIdx) {
        return { ...h, debuffs, stats: { ...h.stats, hp: newTargetHp } };
      }
      return h;
    });

    onUpdateParty(updatedParty, player.inventory.items);
    setFeedbackMessage(`${caster.name} conjurou ${spell.name} em ${target.name}!`);
    setTimeout(() => setFeedbackMessage(null), 2500);
  };

  const handleToggleEquipSpell = (spellId: string) => {
    if (!currentHero) return;
    const currentMagics = currentHero.magics || [];
    const isEquipped = currentMagics.some(m => normKey(m) === normKey(spellId));

    let updatedMagics: string[];
    if (isEquipped) {
      updatedMagics = currentMagics.filter(m => normKey(m) !== normKey(spellId));
      soundFX.playCancel();
      setFeedbackMessage('Magia removida dos slots ativos!');
    } else {
      updatedMagics = [...currentMagics, spellId];
      soundFX.playSelect();
      setFeedbackMessage('Magia equipada nos slots ativos!');
    }

    const currentSkills = (currentHero.skills && currentHero.skills.length > 0)
      ? currentHero.skills
      : (currentHero.magics || []);
    const updatedSkills = currentSkills.some(s => normKey(s) === normKey(spellId))
      ? currentSkills
      : [...currentSkills, spellId];

    const updatedParty = party.map((h, i) => {
      if (i === selectedHeroIndex) {
        return { ...h, skills: updatedSkills, magics: updatedMagics };
      }
      return h;
    });

    onUpdateParty(updatedParty, player.inventory.items, inventoryEquipment);
    setTimeout(() => setFeedbackMessage(null), 2000);
  };

  const handleUnequipEquippedSpell = (spellId: string) => {
    if (!currentHero) return;
    const currentMagics = currentHero.magics || [];
    const updatedMagics = currentMagics.filter(m => normKey(m) !== normKey(spellId));

    const updatedParty = party.map((h, i) => {
      if (i === selectedHeroIndex) {
        return { ...h, magics: updatedMagics };
      }
      return h;
    });

    soundFX.playCancel();
    onUpdateParty(updatedParty, player.inventory.items, inventoryEquipment);
    setFeedbackMessage('Magia desequipada com sucesso!');
    setTimeout(() => setFeedbackMessage(null), 2000);
  };

  const handleEmptyAllSpells = () => {
    if (!currentHero) return;
    const updatedParty = party.map((h, i) => {
      if (i === selectedHeroIndex) {
        return { ...h, magics: [] };
      }
      return h;
    });

    soundFX.playSelect();
    onUpdateParty(updatedParty, player.inventory.items, inventoryEquipment);
    setFeedbackMessage(`Todas as magias desequipadas de ${currentHero.name}!`);
    setTimeout(() => setFeedbackMessage(null), 2000);
  };

  // Cast or equip spell from skills menu
  const handleCastOrEquipSpell = (spell: SpellDefinition, heroIdx: number, targetIdx: number) => {
    const caster = party[heroIdx];
    const target = party[targetIdx];
    if (!caster || !target) return;

    if (spell.canCastInField) {
      handleCastRestorativeSpell(spell, heroIdx, targetIdx);
    } else {
      soundFX.playSelect();
      setFeedbackMessage(`Magia ${spell.name} selecionada para combate!`);
      setTimeout(() => setFeedbackMessage(null), 2500);
    }
  };

  // ================= DEDICATED FF6 SKILLS SUB-VIEW (SCREEN 1 & SCREEN 2) =================
  const renderSkillsMenu = () => {
    const activeSpell = currentHeroSkills[selectedSpellIndex] || currentHeroSkills[0];
    const skillCommands: { id: 'EQUIP' | 'RMOVE' | 'EMPTY' | 'USE'; label: string }[] = [
      { id: 'EQUIP', label: 'EQUIPAR' },
      { id: 'RMOVE', label: 'REMOVER' },
      { id: 'EMPTY', label: 'LIMPAR' },
      { id: 'USE', label: 'USAR' },
    ];

    if (!isMagicTargetMode) {
      return (
        <div
          id="ff6_skills_screen_1"
          className="absolute inset-0 z-40 flex flex-col gap-2 p-1.5 md:p-3 font-mono uppercase font-black select-none bg-slate-950/90 backdrop-blur-xs rounded-lg animate-fadeIn"
        >
          {/* ================= 1. TOP WINDOW: COMMANDS (EQUIPAR, REMOVER, LIMPAR, USAR) ================= */}
          <FF6Window className={`p-2 md:p-3 flex-row items-center justify-between shrink-0 ${isMobile ? 'h-auto gap-2' : 'h-14 md:h-16'}`}>
            <div className="flex items-center flex-nowrap gap-1.5 md:gap-6 flex-1 overflow-x-auto custom-scrollbar">
              {skillCommands.map((cmd) => {
                const isActive = skillCommand === cmd.id;
                const hasCursor = skillFocus === 'COMMANDS' && isActive;
                return (
                  <button
                    key={cmd.id}
                    id={`ff6_skill_cmd_${cmd.id.toLowerCase()}`}
                    onMouseEnter={() => {
                      if (skillFocus === 'COMMANDS') {
                        soundFX.playCursor();
                        setSkillCommand(cmd.id);
                      }
                    }}
                    onClick={() => {
                      setSkillCommand(cmd.id);
                      if (cmd.id === 'EQUIP') {
                        soundFX.playSelect();
                        setSkillFocus('INVENTORY');
                      } else if (cmd.id === 'RMOVE') {
                        soundFX.playSelect();
                        setSkillFocus('SLOTS');
                      } else if (cmd.id === 'EMPTY') {
                        handleEmptyAllSpells();
                      } else if (cmd.id === 'USE') {
                        soundFX.playSelect();
                        setSkillFocus('INVENTORY');
                      }
                    }}
                    className={`flex items-center gap-1 cursor-pointer min-h-[44px] py-1.5 px-3 md:px-1 rounded transition-transform active:scale-95 shrink-0 whitespace-nowrap ${
                      isMobile && isActive ? 'bg-white/15 border border-cyan-400/50' : ''
                    }`}
                  >
                    {!isMobile && (
                      <div className="w-6 shrink-0 flex items-center justify-center">
                        {hasCursor && <FF6Cursor active={true} />}
                      </div>
                    )}
                    <span
                      style={isMobile ? undefined : { fontSize: '38px', lineHeight: '24px' }}
                      className={`${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs sm:text-sm md:text-lg'} font-black drop-shadow-[2px_2px_0_#000000] tracking-wider ${
                        isActive ? 'text-white' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {cmd.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              id="ff6_skills_back_btn"
              onClick={() => {
                if (skillFocus === 'SLOTS') {
                  soundFX.playCancel();
                  setSkillFocus('COMMANDS');
                } else {
                  soundFX.playCancel();
                  setSubView(null);
                }
              }}
              className={`min-h-[44px] px-3 py-1 bg-black/40 hover:bg-white/20 text-yellow-400 hover:text-white rounded border border-slate-500 uppercase tracking-wider font-bold cursor-pointer transition-colors shrink-0 ${
                isMobile ? 'text-[22px] leading-[18px]' : 'text-[11px] md:text-sm'
              }`}
            >
              {isMobile ? 'VOLTAR' : 'VOLTAR - ESC'}
            </button>
          </FF6Window>

          {/* ================= 2. MIDDLE WINDOW: EQUIPPED SPELLS SLOTS & HERO INFO ================= */}
          <FF6Window className={`p-2.5 md:p-4 ${isMobile ? 'flex-col-reverse gap-2 h-auto max-h-[30dvh]' : 'flex-row items-center justify-between h-44 md:h-48'} shrink-0 overflow-hidden`}>
            {/* Left: Active Equipped Magics List */}
            <div className="flex-1 min-h-0 flex flex-col justify-between pr-0 md:pr-3 overflow-hidden">
              <div className="flex items-center justify-between pb-1 border-b border-blue-900/60 mb-1 gap-2">
                <span
                  style={isMobile ? undefined : { fontSize: '30px', lineHeight: '18px' }}
                  className={`${isMobile ? 'text-[22px] leading-[18px]' : 'text-[11px] sm:text-xs md:text-base'} text-[#00ffff] font-black tracking-wider truncate`}
                >
                  {isMobile ? 'MAGIAS EQUIPADAS' : 'MAGIAS EQUIPADAS - SLOTS ATIVOS DE COMBATE:'}
                </span>
                <span className={`text-yellow-400 font-mono font-bold shrink-0 ${isMobile ? 'text-[18px] leading-[14px]' : 'text-[11px] md:text-xs'}`}>
                  {currentHeroEquippedSpells.length}{isMobile ? '' : ' EQUIPADAS'}
                </span>
              </div>

              <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col gap-1 pr-1">
                {(currentHero?.heroClass === 'Lifye' || currentHero?.heroClass === 'Lifye Despertada') ? (
                  <div className="py-2 md:py-3 text-center text-cyan-300">
                    <span style={isMobile ? undefined : { fontSize: '28px', lineHeight: '20px' }} className={isMobile ? 'text-[20px] leading-[18px]' : 'text-xs sm:text-sm md:text-base'}>
                      Lifye não usa magia - apenas ferramentas em combate
                    </span>
                  </div>
                ) : currentHeroEquippedSpells.length === 0 ? (
                  <div className="py-2 md:py-3 text-center text-slate-400">
                    <span style={isMobile ? undefined : { fontSize: '32px', lineHeight: '20px' }} className={isMobile ? 'text-[20px] leading-[18px]' : 'text-xs sm:text-sm md:text-base'}>
                      Nenhuma magia equipada no momento
                    </span>
                  </div>
                ) : (
                  currentHeroEquippedSpells.map((eqSpell, eqIdx) => {
                    const isSelected = skillFocus === 'SLOTS' && selectedEquippedSpellIdx === eqIdx;
                    return (
                      <div
                        key={`eq_spell_${eqSpell.id}_${eqIdx}`}
                        id={`ff6_equipped_spell_${eqIdx}`}
                        onMouseEnter={() => {
                          if (skillFocus === 'SLOTS') {
                            soundFX.playCursor();
                            setSelectedEquippedSpellIdx(eqIdx);
                          }
                        }}
                        onClick={() => {
                          setSelectedEquippedSpellIdx(eqIdx);
                          if (skillCommand === 'RMOVE') {
                            handleUnequipEquippedSpell(eqSpell.id);
                          } else if (skillCommand === 'USE' && eqSpell.canCastInField) {
                            soundFX.playSelect();
                            const fullIdx = currentHeroSkills.findIndex(s => normKey(s.id) === normKey(eqSpell.id));
                            if (fullIdx !== -1) setSelectedSpellIndex(fullIdx);
                            setIsMagicTargetMode(true);
                            setSelectedTargetHeroIndex(selectedHeroIndex);
                          } else {
                            handleUnequipEquippedSpell(eqSpell.id);
                          }
                        }}
                        className={`flex items-center justify-between py-1.5 md:py-1 px-1.5 rounded cursor-pointer transition-colors ${isMobile ? 'min-h-[44px]' : 'min-h-[36px]'} ${
                          isSelected ? 'bg-white/15 ring-1 ring-yellow-400' : 'hover:bg-white/5'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 truncate">
                          <div className="w-5 shrink-0 flex items-center justify-center">
                            {isSelected && <FF6Cursor active={true} />}
                          </div>
                          <FF6MagicIcon category={eqSpell.category} element={eqSpell.element} size={isMobile ? 16 : 18} />
                          <span
                            style={isMobile ? undefined : { fontSize: '34px', lineHeight: '20px' }}
                            className={`${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs sm:text-sm md:text-base'} text-white font-black drop-shadow-[2px_2px_0_#000000] tracking-wide truncate`}
                          >
                            {eqSpell.name}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 md:gap-3 shrink-0 ml-2">
                          <span
                            style={isMobile ? undefined : { fontSize: '30px', lineHeight: '18px' }}
                            className={`${isMobile ? 'text-[20px] leading-[16px]' : 'text-[11px] sm:text-xs md:text-base'} text-cyan-300 font-mono font-bold`}
                          >
                            {eqSpell.cost} MP
                          </span>
                          {!isMobile && (
                            <span className="text-[10px] px-1 py-0.5 rounded bg-blue-900/60 border border-blue-400 text-blue-200 font-bold">
                              {eqSpell.category}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Right Column (Desktop) / Compact Header (Mobile): Hero Portrait, Switcher & Name */}
            <div className={isMobile
              ? 'w-full flex items-center justify-between gap-2 pb-1.5 border-b border-blue-900/60 shrink-0'
              : 'w-36 md:w-48 flex flex-col items-center justify-center border-l-2 border-blue-900/60 pl-2 shrink-0'
            }>
              {isMobile ? (
                <>
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-12 h-12 border-[2px] border-slate-200 rounded overflow-hidden shadow-[inset_0_0_0_1px_#000] bg-black/40 shrink-0">
                      <HeroPortrait
                        heroClass={currentHero?.heroClass || ''}
                        emoji={currentHero?.emoji}
                        name={currentHero?.name}
                        className="w-full h-full"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[24px] leading-[18px] font-black text-white truncate">{currentHero?.name}</div>
                      {canHeroUseMagic(currentHero) && (
                        <div className="text-[18px] leading-[14px] text-cyan-300 font-mono font-bold mt-1">
                          MP {currentHero?.stats.mp || 0}/{currentHero?.stats.maxMp || 0}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      id="ff6_skills_prev_hero"
                      onClick={() => {
                        soundFX.playCursor();
                        setSelectedHeroIndex((prev) => (prev - 1 + party.length) % party.length);
                        setSelectedSpellIndex(0);
                      }}
                      className="min-w-[44px] min-h-[42px] px-2 bg-black/40 hover:bg-white/20 text-yellow-400 rounded cursor-pointer font-bold text-[22px] leading-[18px] transition-colors border border-white/15"
                      title="Herói Anterior"
                    >
                      ◄
                    </button>
                    <span className="text-yellow-400 font-bold text-[20px] leading-[16px]">{selectedHeroIndex + 1}/{party.length}</span>
                    <button
                      id="ff6_skills_next_hero"
                      onClick={() => {
                        soundFX.playCursor();
                        setSelectedHeroIndex((prev) => (prev + 1) % party.length);
                        setSelectedSpellIndex(0);
                      }}
                      className="min-w-[44px] min-h-[42px] px-2 bg-black/40 hover:bg-white/20 text-yellow-400 rounded cursor-pointer font-bold text-[22px] leading-[18px] transition-colors border border-white/15"
                      title="Próximo Herói"
                    >
                      ►
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-2 mb-1">
                    <button
                      id="ff6_skills_prev_hero"
                      onClick={() => {
                        soundFX.playCursor();
                        setSelectedHeroIndex((prev) => (prev - 1 + party.length) % party.length);
                        setSelectedSpellIndex(0);
                      }}
                      className="px-2 py-0.5 bg-black/40 hover:bg-white/20 text-yellow-400 rounded cursor-pointer font-bold text-xs transition-colors"
                      title="Herói Anterior"
                    >
                      ◄
                    </button>
                    <span className="text-yellow-400 font-bold text-xs">Herói {selectedHeroIndex + 1} de {party.length}</span>
                    <button
                      id="ff6_skills_next_hero"
                      onClick={() => {
                        soundFX.playCursor();
                        setSelectedHeroIndex((prev) => (prev + 1) % party.length);
                        setSelectedSpellIndex(0);
                      }}
                      className="px-2 py-0.5 bg-black/40 hover:bg-white/20 text-yellow-400 rounded cursor-pointer font-bold text-xs transition-colors"
                      title="Próximo Herói"
                    >
                      ►
                    </button>
                  </div>

                  <div className="w-16 h-16 md:w-20 md:h-20 border-[2px] border-slate-200 rounded overflow-hidden shadow-[inset_0_0_0_1px_#000] bg-black/40">
                    <HeroPortrait
                      heroClass={currentHero?.heroClass || ''}
                      emoji={currentHero?.emoji}
                      name={currentHero?.name}
                      className="w-full h-full"
                    />
                  </div>

                  <span
                    style={{ fontSize: '36px', lineHeight: '22px' }}
                    className="text-white font-black drop-shadow-[2px_2px_0_#000000] uppercase tracking-widest mt-1 text-center truncate max-w-full"
                  >
                    {currentHero?.name}
                  </span>

                  {canHeroUseMagic(currentHero) && (
                    <div className="flex items-center gap-3 text-xs mt-0.5 font-mono">
                      <span className="text-cyan-300 font-bold">MP: {currentHero?.stats.mp || 0} / {currentHero?.stats.maxMp || 0}</span>
                    </div>
                  )}
                </>
              )}
            </div>
          </FF6Window>

          {/* ================= 3. BOTTOM WINDOW: INVENTORY OF SKILLS & DETAILS ================= */}
          <div className={isMobile ? 'flex-1 min-h-0 flex flex-col gap-2 overflow-y-auto custom-scrollbar' : 'flex-1 grid grid-cols-12 gap-2.5 overflow-hidden'}>
            {/* Left: Hero's Skills Inventory */}
            <FF6Window className={`${isMobile ? 'max-h-[26dvh] shrink-0' : 'col-span-7'} p-2.5 md:p-3 overflow-y-auto custom-scrollbar flex-col justify-start`}>
              <div className="flex items-center justify-between pb-1.5 border-b border-slate-600 mb-2 gap-2">
                <span
                  style={isMobile ? undefined : { fontSize: '32px', lineHeight: '20px' }}
                  className={`${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs sm:text-sm md:text-lg'} text-yellow-400 font-black tracking-wider truncate`}
                >
                  {isMobile ? `MAGIAS - ${currentHero?.name}` : `INVENTÁRIO DE MAGIAS - ${currentHero?.name}:`}
                </span>
                <span className={`text-slate-400 shrink-0 ${isMobile ? 'text-[18px] leading-[14px]' : 'text-[11px] md:text-xs'}`}>{currentHeroSkills.length}</span>
              </div>

              <div className="flex flex-col gap-1.5">
                {(currentHero?.heroClass === 'Lifye' || currentHero?.heroClass === 'Lifye Despertada') ? (
                  <div className="py-4 md:py-6 px-3 text-center text-slate-200 space-y-2">
                    <div className={`text-cyan-300 font-black ${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs sm:text-sm md:text-base'}`}>
                      {currentHero?.heroClass === 'Lifye Despertada' ? 'FERRAMENTAS DESPERTADAS DA LIFYE' : 'FERRAMENTAS DE COMBATE DA LIFYE'}
                    </div>
                    <div className={`${isMobile ? 'text-[20px] leading-[18px]' : 'text-[11px] sm:text-xs md:text-sm leading-relaxed'} text-slate-300 font-bold`}>
                      {currentHero?.heroClass === 'Lifye Despertada'
                        ? 'Lifye Despertada não aprende magias. Em batalha use Ferramentas para disparar Duas Submetralhadoras, Descarga Elétrica, Sobrevelocidade e Tempestade de Raios!'
                        : 'Lifye não aprende magias. Em batalha use Ferramentas para disparar seu Rifle Tático e comandar Drones de Apoio!'}
                    </div>
                  </div>
                ) : currentHeroSkills.length === 0 ? (
                  <div className="py-6 md:py-8 text-center text-slate-300">
                    <span style={isMobile ? undefined : { fontSize: '32px', lineHeight: '20px' }} className={isMobile ? 'text-[20px] leading-[18px]' : 'text-xs sm:text-sm md:text-base'}>
                      Nenhuma magia adquirida no inventário de magias
                    </span>
                  </div>
                ) : (
                  currentHeroSkills.map((sp, idx) => {
                    const isSelected = selectedSpellIndex === idx;
                    const isEquipped = (currentHero?.magics || []).some(
                      m => normKey(m) === normKey(sp.id) || normKey(m) === normKey(sp.name)
                    );

                    return (
                      <div
                        key={`skill_inv_${sp.id || 'sp'}_${idx}`}
                        id={`ff6_skill_inv_row_${idx}`}
                        onMouseEnter={() => {
                          if (selectedSpellIndex !== idx) {
                            soundFX.playCursor();
                            setSelectedSpellIndex(idx);
                          }
                        }}
                        onClick={() => {
                          if (isMobile && selectedSpellIndex !== idx) {
                            soundFX.playCursor();
                            setSelectedSpellIndex(idx);
                            return;
                          }
                          if (skillCommand === 'USE') {
                            if (sp.canCastInField) {
                              soundFX.playSelect();
                              setSelectedSpellIndex(idx);
                              setIsMagicTargetMode(true);
                              setSelectedTargetHeroIndex(selectedHeroIndex);
                            } else {
                              soundFX.playCancel();
                              setFeedbackMessage('Esta magia só pode ser utilizada em combate!');
                              setTimeout(() => setFeedbackMessage(null), 2000);
                            }
                          } else {
                            handleToggleEquipSpell(sp.id);
                          }
                        }}
                        className={`flex items-center justify-between py-1.5 md:py-1 px-1.5 rounded cursor-pointer transition-colors ${isMobile ? 'min-h-[46px]' : 'min-h-[40px]'} ${
                          isSelected ? 'bg-white/15 ring-1 ring-yellow-400' : 'hover:bg-white/5'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 truncate">
                          <div className="w-5 shrink-0 flex items-center justify-center">
                            {isSelected && <FF6Cursor active={true} />}
                          </div>
                          <FF6MagicIcon category={sp.category} element={sp.element} size={isMobile ? 16 : 18} />
                          <span
                            style={isMobile ? undefined : { fontSize: '34px', lineHeight: '20px' }}
                            className={`${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs sm:text-sm md:text-lg'} text-white font-black drop-shadow-[2px_2px_0_#000000] tracking-wide truncate`}
                          >
                            {sp.name}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 md:gap-2 shrink-0 ml-2">
                          <span
                            style={isMobile ? undefined : { fontSize: '30px', lineHeight: '18px' }}
                            className={`${isMobile ? 'text-[20px] leading-[16px]' : 'text-[11px] sm:text-xs md:text-base'} text-cyan-300 font-mono font-bold`}
                          >
                            {sp.cost} MP
                          </span>

                          {isMobile ? (
                            isEquipped ? (
                              <span className="text-[18px] leading-[14px] text-yellow-300 font-black">EQ</span>
                            ) : null
                          ) : isEquipped ? (
                            <span className="text-[10px] md:text-[11px] px-1.5 py-0.5 rounded bg-yellow-950/80 border border-yellow-400 text-yellow-300 font-black">
                              EQUIPADA
                            </span>
                          ) : (
                            <span className="text-[10px] md:text-[11px] px-1.5 py-0.5 rounded bg-slate-900/80 border border-slate-600 text-slate-300 font-bold">
                              DISPONÍVEL
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </FF6Window>

            {/* Right: Inspection & Action Controls */}
            <FF6Window className={`${isMobile ? 'shrink-0' : 'col-span-5 overflow-y-auto custom-scrollbar'} p-2.5 md:p-3 flex-col justify-between`}>
              <div>
                <div className="pb-1 border-b border-slate-600 mb-1.5 md:mb-2 text-center">
                  <span
                    style={isMobile ? undefined : { fontSize: '32px', lineHeight: '20px' }}
                    className={`${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs sm:text-sm md:text-lg'} text-yellow-400 font-black tracking-wider`}
                  >
                    DETALHES DA MAGIA
                  </span>
                </div>

                {activeSpell ? (
                  <div className="flex flex-col gap-1.5 md:gap-2">
                    <div className="flex items-center gap-2 border-b border-blue-900/40 pb-1">
                      <FF6MagicIcon category={activeSpell.category} element={activeSpell.element} size={isMobile ? 18 : 22} />
                      <span
                        style={isMobile ? undefined : { fontSize: '36px', lineHeight: '22px' }}
                        className={`${isMobile ? 'text-[24px] leading-[20px]' : 'text-sm sm:text-base md:text-xl'} text-white font-black drop-shadow-[2px_2px_0_#000000] truncate`}
                      >
                        {activeSpell.name}
                      </span>
                    </div>

                    <div
                      style={isMobile ? undefined : { fontSize: '30px', lineHeight: '18px' }}
                      className={`${isMobile ? 'text-[20px] leading-[18px]' : 'text-xs sm:text-sm md:text-base leading-snug'} text-slate-200 font-bold`}
                    >
                      {activeSpell.desc}
                    </div>

                    <div className={`flex items-center justify-between border-t border-blue-900/40 pt-1 mt-0.5 ${isMobile ? 'text-[18px] leading-[16px]' : 'text-[11px] md:text-xs'}`}>
                      <span className="text-[#00ffff] font-bold">CUSTO MP:</span>
                      <span className="text-white font-mono font-black">{activeSpell.cost} MP</span>
                    </div>

                    {!isMobile && (
                      <div className="flex items-center justify-between border-t border-blue-900/40 pt-1 text-[11px] md:text-xs">
                        <span className="text-[#00ffff] font-bold">CATEGORIA:</span>
                        <span className="text-white font-bold">{activeSpell.category}</span>
                      </div>
                    )}

                    <div className={`flex items-center justify-between border-t border-blue-900/40 pt-1 ${isMobile ? 'text-[18px] leading-[16px]' : 'text-[11px] md:text-xs'}`}>
                      <span className="text-[#00ffff] font-bold">USO EM CAMPO:</span>
                      <span className={activeSpell.canCastInField ? 'text-green-400 font-bold' : 'text-slate-400'}>
                        {activeSpell.canCastInField ? 'PERMITIDO' : 'APENAS COMBATE'}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className={`text-center py-4 md:py-6 text-slate-400 ${isMobile ? 'text-[20px] leading-[18px]' : 'text-xs'}`}>
                    {currentHero?.heroClass === 'Lifye Despertada'
                      ? 'Lifye Despertada não usa magia - ataque com Submetralhadoras, Raios e Sobrevelocidade'
                      : currentHero?.heroClass === 'Lifye'
                      ? 'Lifye não usa magia - ataque com Rifle Tático e Drones em combate'
                      : 'Selecione uma magia para inspecionar'}
                  </div>
                )}
              </div>

              {activeSpell && (
                <div className="flex flex-col gap-1.5 mt-2.5">
                  {(() => {
                    const isEquipped = (currentHero?.magics || []).some(
                      m => normKey(m) === normKey(activeSpell.id) || normKey(m) === normKey(activeSpell.name)
                    );

                    return (
                      <>
                        <button
                          id="ff6_skill_toggle_equip_btn"
                          onClick={() => handleToggleEquipSpell(activeSpell.id)}
                          style={isMobile ? undefined : { fontSize: '32px', lineHeight: '20px' }}
                          className={`w-full min-h-[46px] py-2 font-black rounded border uppercase tracking-wider cursor-pointer shadow-md transition-colors ${
                            isMobile ? 'text-[22px] leading-[18px]' : 'text-xs sm:text-sm md:text-base'
                          } ${
                            isEquipped
                              ? 'bg-red-700 hover:bg-red-600 text-white border-red-300'
                              : 'bg-yellow-500 hover:bg-yellow-400 text-slate-950 border-white'
                          }`}
                        >
                          {isEquipped ? 'DESEQUIPAR MAGIA' : 'EQUIPAR MAGIA'}
                        </button>

                        {activeSpell.canCastInField && (
                          <button
                            id="ff6_skill_cast_field_btn"
                            onClick={() => {
                              soundFX.playSelect();
                              setIsMagicTargetMode(true);
                              setSelectedTargetHeroIndex(selectedHeroIndex);
                            }}
                            style={isMobile ? undefined : { fontSize: '30px', lineHeight: '18px' }}
                            className={`w-full min-h-[46px] py-2 bg-cyan-600 hover:bg-cyan-500 text-white font-black rounded border border-cyan-200 uppercase tracking-wider cursor-pointer shadow-sm transition-colors ${
                              isMobile ? 'text-[22px] leading-[18px]' : 'text-xs sm:text-sm md:text-base'
                            }`}
                          >
                            USAR NO GRUPO
                          </button>
                        )}
                      </>
                    );
                  })()}
                </div>
              )}
            </FF6Window>
          </div>
        </div>
      );
    }

    // SCREEN 2: Magic Target Selection
    return (
      <div 
        id="ff6_skills_screen_2" 
        className={`absolute inset-0 z-40 flex ${isMobile ? 'flex-col gap-2' : 'items-stretch gap-2.5'} p-1.5 md:p-3 font-mono uppercase font-black select-none bg-slate-950/90 backdrop-blur-xs rounded-lg animate-fadeIn`}
      >
        {/* Left Column (Desktop) / Compact Header (Mobile) */}
        {isMobile ? (
          <FF6Window className="p-2.5 shrink-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <FF6MagicIcon category={activeSpell?.category} element={activeSpell?.element} size={18} />
                <div className="min-w-0">
                  <div className="text-[24px] leading-[20px] text-white font-black truncate">{activeSpell?.name || 'Magia'}</div>
                  <div className="text-[18px] leading-[14px] text-cyan-300 font-bold mt-1">
                    {activeSpell?.cost ?? 0} MP
                  </div>
                </div>
              </div>
              <button
                id="ff6_skills_target_cancel"
                onClick={() => {
                  soundFX.playCancel();
                  setIsMagicTargetMode(false);
                }}
                className="min-h-[44px] px-3.5 py-1.5 bg-slate-900/80 hover:bg-slate-800 text-yellow-400 rounded-lg border-2 border-slate-500 uppercase tracking-wider font-black text-[22px] leading-[18px] cursor-pointer shrink-0"
              >
                VOLTAR
              </button>
            </div>
          </FF6Window>
        ) : (
          <div className="w-48 md:w-60 flex flex-col gap-2.5 shrink-0">
            {/* Box 1 (Top Left): Selected Spell Name with Icon */}
            <FF6Window className="h-16 md:h-20 flex-row items-center px-4 gap-2">
              <FF6MagicIcon category={activeSpell?.category} element={activeSpell?.element} size={22} />
              <span 
                style={{ fontSize: '36px', lineHeight: '22px' }} 
                className="text-white font-black drop-shadow-[2px_2px_0_#000000] tracking-wide truncate"
              >
                {activeSpell?.name || 'Magia'}
              </span>
            </FF6Window>

            {/* Box 2 (Middle Left): MP Needed */}
            <FF6Window className="h-28 md:h-32 justify-center px-4 py-2">
              <span 
                style={{ fontSize: '36px', lineHeight: '24px' }} 
                className="text-white font-black drop-shadow-[2px_2px_0_#000000]"
              >
                {activeSpell?.cost ?? 0} MP
              </span>
              <span 
                style={{ fontSize: '32px', lineHeight: '20px' }} 
                className="text-cyan-300 font-black drop-shadow-[2px_2px_0_#000000] mt-1"
              >
                CUSTO DE CONJURAÇÃO
              </span>
            </FF6Window>

            {/* Return Button */}
            <button
              id="ff6_skills_target_cancel"
              onClick={() => {
                soundFX.playCancel();
                setIsMagicTargetMode(false);
              }}
              className="mt-auto px-3 py-2 bg-slate-900/80 hover:bg-slate-800 text-yellow-400 rounded-lg border-2 border-slate-500 hover:border-yellow-400 uppercase tracking-wider font-black text-xs md:text-sm cursor-pointer transition-colors text-center shadow-md"
            >
              VOLTAR - ESC
            </button>
          </div>
        )}

        {/* Right Window: Target Party Selection Window */}
        <FF6Window className="flex-1 min-h-0 p-2.5 md:p-6 overflow-y-auto custom-scrollbar justify-start gap-2.5 md:gap-4">
          {party.map((hero, idx) => {
            const isSelected = selectedTargetHeroIndex === idx;
            return (
              <div
                key={`magic_target_${hero.id || 'h'}_${idx}`}
                id={`ff6_magic_target_${idx}`}
                onMouseEnter={() => {
                  if (selectedTargetHeroIndex !== idx) {
                    soundFX.playCursor();
                    setSelectedTargetHeroIndex(idx);
                  }
                }}
                onClick={() => {
                  if (activeSpell) {
                    handleCastOrEquipSpell(activeSpell, selectedHeroIndex, idx);
                  }
                }}
                className={`flex items-center gap-2.5 md:gap-5 p-2 md:p-3 rounded-lg cursor-pointer transition-all min-h-[56px] ${
                  isSelected 
                    ? 'bg-white/10 ring-2 ring-yellow-400 shadow-[0_0_12px_rgba(250,204,21,0.5)]' 
                    : 'hover:bg-white/5'
                }`}
              >
                {/* Glove Cursor pointing directly to character */}
                <div className="w-6 md:w-8 shrink-0 flex items-center justify-center">
                  {isSelected && <FF6Cursor active={true} />}
                </div>

                {/* Hero Portrait */}
                <div className={`${isMobile ? 'w-12 h-12' : 'w-16 h-16 md:w-20 md:h-20'} shrink-0 border-[2px] border-slate-200 rounded overflow-hidden shadow-[inset_0_0_0_1px_#000] bg-black/40`}>
                  <HeroPortrait
                    heroClass={hero.heroClass}
                    emoji={hero.emoji}
                    name={hero.name}
                    className="w-full h-full"
                  />
                </div>

                {/* Hero Stats */}
                <div className="flex flex-col justify-center flex-1 min-w-0 font-mono">
                  {/* Hero Name */}
                  <div 
                    style={isMobile ? undefined : { fontSize: '38px', lineHeight: '24px' }} 
                    className={`${isMobile ? 'text-[24px] leading-[18px]' : 'text-sm sm:text-base md:text-xl'} text-white font-black drop-shadow-[2px_2px_0_#000000] tracking-widest uppercase flex items-center gap-2 md:gap-3 flex-wrap`}
                  >
                    <span className="truncate">{hero.name}</span>
                    {!isMobile && (
                      <span className="text-[10px] md:text-xs px-1.5 md:px-2 py-0.5 rounded bg-blue-950/90 border border-slate-500 text-cyan-300 font-bold tracking-tight">
                        {idx === 0 ? 'SI MESMO' : 'ALIADO'}
                      </span>
                    )}
                    {hero.stats.hp <= 0 && (
                      <span className={`${isMobile ? 'text-[18px] leading-[14px]' : 'text-[10px] md:text-xs'} px-1.5 md:px-2 py-0.5 rounded bg-red-950/90 border border-red-500 text-red-300 font-black tracking-wider`}>
                        DERROTADO
                      </span>
                    )}
                    {filterFieldPersistentDebuffs(hero.debuffs).map(d => {
                      const info = DEBUFF_DISPLAY_INFO[d.type as FieldDebuffType];
                      if (!info) return null;
                      return (
                        <span
                          key={`mag_debuff_${hero.id}_${d.type}`}
                          className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border font-black tracking-tight ${
                            isMobile ? 'text-[16px] leading-[14px]' : 'text-[10px] md:text-xs'
                          } ${info.badgeClass}`}
                        >
                          <FF6StatusIcon type={d.type as StatusEffectType} size={isMobile ? 14 : 12} />
                          <span>{isMobile ? info.shortLabel : info.label}</span>
                        </span>
                      );
                    })}
                  </div>

                  {/* LV */}
                  <div 
                    style={isMobile ? undefined : { fontSize: '34px', lineHeight: '20px' }} 
                    className={`flex items-center gap-2 md:gap-3 mt-1 ${isMobile ? 'text-[20px] leading-[16px]' : 'text-xs sm:text-sm md:text-base'}`}
                  >
                    <span className="text-[#00ffff] font-bold drop-shadow-[1px_1px_0_#000000]">LV</span>
                    <span className="text-white font-bold drop-shadow-[1px_1px_0_#000000] min-w-[20px] md:min-w-[28px]">{hero.level}</span>
                  </div>

                  {/* HP */}
                  <div 
                    style={isMobile ? undefined : { fontSize: '34px', lineHeight: '20px' }} 
                    className={`flex items-center gap-2 md:gap-3 ${isMobile ? 'text-[20px] leading-[16px]' : 'text-xs sm:text-sm md:text-base'}`}
                  >
                    <span className="text-[#00ffff] font-bold drop-shadow-[1px_1px_0_#000000]">HP</span>
                    <span className="text-white font-bold drop-shadow-[1px_1px_0_#000000]">
                      {String(hero.stats.hp).padStart(isMobile ? 1 : 3, ' ')} / {String(hero.stats.maxHp).padStart(isMobile ? 1 : 3, ' ')}
                    </span>
                  </div>

                  {/* MP */}
                  {canHeroUseMagic(hero) && (
                    <div 
                      style={isMobile ? undefined : { fontSize: '34px', lineHeight: '20px' }} 
                      className={`flex items-center gap-2 md:gap-3 ${isMobile ? 'text-[20px] leading-[16px]' : 'text-xs sm:text-sm md:text-base'}`}
                    >
                      <span className="text-[#00ffff] font-bold drop-shadow-[1px_1px_0_#000000]">MP</span>
                      <span className="text-white font-bold drop-shadow-[1px_1px_0_#000000]">
                        {String(hero.stats.mp).padStart(isMobile ? 1 : 3, ' ')} / {String(hero.stats.maxMp).padStart(isMobile ? 1 : 3, ' ')}
                      </span>
                    </div>
                  )}

                  {/* SP */}
                  {!isMobile && canHeroUseTechniques(hero) && (
                    <div 
                      style={{ fontSize: '34px', lineHeight: '20px' }} 
                      className="flex items-center gap-2 md:gap-3 text-xs sm:text-sm md:text-base"
                    >
                      <span className="text-yellow-400 font-bold drop-shadow-[1px_1px_0_#000000]">SP</span>
                      <span className="text-white font-bold drop-shadow-[1px_1px_0_#000000]">
                        {String(Math.min(getHeroMaxSp(hero), hero.stats.sp || 0)).padStart(3, ' ')} / {String(getHeroMaxSp(hero)).padStart(3, ' ')}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </FF6Window>
      </div>
    );
  };

  const renderItemMenu = () => {
    const isEquipTab = itemTab === 'EQUIPMENT';
    const isRareTab = itemTab === 'RARE';
    const displayList = isRareTab 
      ? rareItems 
      : isEquipTab 
      ? inventoryEquipment 
      : player.inventory.items;

    const currentItem = displayList[selectedItemIndex];

    let currentItemDesc = 'Nenhum item disponível';
    let currentItemCountDisplay: string | number = 0;

    if (currentItem) {
      if (isEquipTab) {
        const eq = currentItem as EquipmentItem;
        const slotLabel = getEquipmentSlotLabel(eq.slot);
        const statStr = eq.batPwr 
          ? `ATK ${eq.batPwr}` 
          : eq.defense 
          ? `DEF ${eq.defense}` 
          : eq.magDef 
          ? `M.DEF ${eq.magDef}` 
          : '';
        currentItemDesc = `${eq.name} - ${slotLabel}: ${eq.desc || 'Equipamento de combate'}`;
        currentItemCountDisplay = statStr || slotLabel;
      } else if (isRareTab) {
        currentItemDesc = currentItem.desc || 'Relíquia rara';
        currentItemCountDisplay = currentItem.count;
      } else {
        const it = normalizeItem(currentItem as Item);
        currentItemDesc = it.desc || (it.healPercent ? `Recupera ${it.healPercent}% HP` : it.heal ? `Recupera ${it.heal} HP` : 'Item útil');
        currentItemCountDisplay = it.count;
      }
    }

    const activeItem = isEquipTab 
      ? inventoryEquipment[selectedItemIndex] 
      : player.inventory.items[selectedItemIndex];

    if (!useTargetPrompt) {
      // SCREEN 1: Item Menu
      return (
        <div 
          id="ff6_item_screen_1"
          className="absolute inset-0 z-40 flex flex-col gap-2 p-1.5 md:p-3 font-mono uppercase font-black select-none bg-slate-950/90 backdrop-blur-xs rounded-lg"
        >
          {/* Row 1: Top Bar */}
          <div className={`flex items-stretch gap-2 ${isMobile ? 'h-auto' : 'h-14 md:h-16'} shrink-0`}>
            {/* Box 1: Item */}
            {!isMobile && (
              <FF6Window className="w-28 md:w-36 items-center justify-center py-1 px-2">
                <span 
                  style={{ fontSize: '38px', lineHeight: '22px' }} 
                  className="text-[#00ffff] font-black drop-shadow-[2px_2px_0_#000000] tracking-wider"
                >
                  Item
                </span>
              </FF6Window>
            )}

            {/* Box 2: Actions USE EQUIP ARRANGE RARE */}
            <FF6Window className="flex-1 flex-row items-center justify-between py-1.5 px-2.5 md:px-6 gap-2 min-w-0">
              <div className="flex items-center flex-nowrap gap-2 md:gap-8 overflow-x-auto custom-scrollbar flex-1 min-w-0">
                {(isMobile ? (['USE', 'EQUIPMENT', 'RARE'] as const) : (['USE', 'EQUIPMENT', 'ARRANGE', 'RARE'] as const)).map((tab) => {
                  const isTabActive = itemTab === tab;
                  const label = tab === 'USE' 
                    ? 'USAR' 
                    : tab === 'EQUIPMENT' 
                    ? 'EQUIP' 
                    : tab === 'ARRANGE' 
                    ? 'ORGANIZAR' 
                    : 'RAROS';

                  return (
                    <button
                      key={tab}
                      id={`ff6_item_tab_${tab.toLowerCase()}`}
                      onClick={() => handleSelectTab(tab)}
                      className={`flex items-center cursor-pointer transition-colors min-h-[44px] px-3 md:px-0 rounded shrink-0 whitespace-nowrap ${
                        isMobile && isTabActive
                          ? 'bg-cyan-500/25 border border-cyan-300 text-white'
                          : isTabActive
                          ? 'text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {!isMobile && isTabActive && <FF6Cursor active={true} className="mr-1" />}
                      <span 
                        style={isMobile ? undefined : { fontSize: '34px', lineHeight: '22px' }} 
                        className={`${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs sm:text-sm md:text-lg'} drop-shadow-[2px_2px_0_#000000] tracking-wider font-black`}
                      >
                        {label}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                id="ff6_item_back_btn"
                onClick={() => {
                  soundFX.playCancel();
                  setSubView(null);
                }}
                className={`min-h-[44px] text-yellow-400 hover:text-white font-black uppercase px-3 py-1 rounded bg-black/40 border border-slate-500 hover:border-yellow-400 transition-colors cursor-pointer shrink-0 ${
                  isMobile ? 'text-[22px] leading-[18px]' : 'text-[11px] md:text-sm'
                }`}
              >
                {isMobile ? 'VOLTAR' : 'VOLTAR - ESC'}
              </button>
            </FF6Window>
          </div>

          {/* Row 2: Description Box (Desktop only to keep mobile clean) */}
          {!isMobile && (
            <FF6Window className="min-h-12 md:min-h-16 shrink-0 flex-row items-center justify-between py-1.5 px-3 md:px-6 gap-2">
              <span 
                style={{ fontSize: '26px', lineHeight: '20px' }} 
                className="text-xs sm:text-sm md:text-base text-white drop-shadow-[2px_2px_0_#000000] tracking-wide max-w-[80%] pr-2 leading-snug"
              >
                {currentItemDesc}
              </span>
              <span 
                style={{ fontSize: '32px', lineHeight: '20px' }} 
                className="text-xs sm:text-sm md:text-lg text-cyan-300 drop-shadow-[2px_2px_0_#000000] font-mono pr-1 shrink-0 font-black self-center"
              >
                {currentItemCountDisplay}
              </span>
            </FF6Window>
          )}

          {/* Row 3: Items / Equipment List Window */}
          <FF6Window className="flex-1 min-h-0 p-2.5 md:p-5 flex-row items-stretch justify-between overflow-hidden">
            <div className="flex-1 overflow-y-auto custom-scrollbar pr-1 md:pr-3 flex flex-col gap-1.5">
              {displayList.length === 0 ? (
                <div className="py-8 text-center text-slate-300">
                  <span style={isMobile ? undefined : { fontSize: '34px', lineHeight: '22px' }} className={isMobile ? 'text-[22px] leading-[18px]' : 'text-sm md:text-lg'}>
                    {isEquipTab ? 'Nenhum equipamento na mochila' : 'Nenhum item no inventário'}
                  </span>
                </div>
              ) : (
                displayList.map((it: any, idx: number) => {
                  const isSelected = selectedItemIndex === idx;
                  const isEquip = isEquipTab;
                  const iconType = isEquip 
                    ? (it.slot === 'rHand' ? 'weapon' : it.slot === 'lHand' ? 'potion' : it.slot === 'head' ? 'magic' : 'attack')
                    : 'potion';

                  return (
                    <div
                      key={`inv_entry_${it.id || 'it'}_${idx}`}
                      id={`ff6_item_row_${idx}`}
                      onMouseEnter={() => {
                        if (selectedItemIndex !== idx) {
                          soundFX.playCursor();
                          setSelectedItemIndex(idx);
                        }
                      }}
                      onClick={() => {
                        if (itemTab === 'USE' || itemTab === 'EQUIPMENT') {
                          soundFX.playSelect();
                          setSelectedItemIndex(idx);
                          setUseTargetPrompt(true);
                        } else {
                          soundFX.playCursor();
                          setSelectedItemIndex(idx);
                        }
                      }}
                      className={`flex items-center justify-between cursor-pointer py-2 md:py-1.5 px-2 rounded transition-colors ${isMobile ? 'min-h-[48px]' : 'min-h-[42px]'} ${
                        isSelected ? 'bg-white/15 ring-1 ring-cyan-400/50' : 'hover:bg-white/10'
                      }`}
                    >
                      <div className="flex items-center min-w-0">
                        <div className="w-6 md:w-8 shrink-0 flex items-center justify-center">
                          {isSelected && <FF6Cursor active={true} />}
                        </div>
                        <FF6ActionIcon type={iconType} size={isMobile ? 16 : 18} className="mr-2 shrink-0" />
                        <span 
                          style={isMobile ? undefined : { fontSize: '34px', lineHeight: '22px' }} 
                          className={`${isMobile ? 'text-[24px] leading-[18px]' : 'text-xs sm:text-sm md:text-lg'} font-black drop-shadow-[2px_2px_0_#000000] truncate ${isEquip ? 'text-yellow-300' : 'text-white'}`}
                        >
                          {it.name}
                        </span>
                        {!isMobile && isEquip && (
                          <span className="ml-2 md:ml-3 text-[10px] md:text-[11px] px-1.5 py-0.5 rounded bg-blue-950/90 border border-slate-500 text-cyan-300 font-bold tracking-tight shrink-0">
                            {getEquipmentSlotLabel(it.slot)}
                          </span>
                        )}
                      </div>
                      <span 
                        style={isMobile ? undefined : { fontSize: '32px', lineHeight: '20px' }} 
                        className={`${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs sm:text-sm md:text-lg'} text-white font-black drop-shadow-[2px_2px_0_#000000] font-mono tracking-wider shrink-0 ml-2`}
                      >
                        {isEquip 
                          ? (it.batPwr ? `ATK ${it.batPwr}` : it.defense ? `DEF ${it.defense}` : it.magDef ? `M.DEF ${it.magDef}` : '') 
                          : `x${it.count}`}
                      </span>
                    </div>
                  );
                })
              )}
            </div>

            {/* Scroll Arrow Indicators */}
            <div className="w-5 md:w-6 shrink-0 flex flex-col items-center justify-center text-white select-none animate-pulse">
              <span style={{ fontSize: '16px', lineHeight: '14px' }}>▲</span>
              <span style={{ fontSize: '16px', lineHeight: '14px' }}>▼</span>
            </div>
          </FF6Window>
        </div>
      );
    }

    // SCREEN 2: Target Selection (Use Item or Equip Equipment)
    const isEquipTarget = itemTab === 'EQUIPMENT';
    const activeItemRaw = isEquipTarget ? null : player.inventory.items[selectedItemIndex];
    const activeItemNormalized = activeItemRaw ? normalizeItem(activeItemRaw) : null;

    const chosenName = isEquipTarget 
      ? (inventoryEquipment[selectedItemIndex]?.name || 'Equipamento')
      : (activeItemNormalized?.name || 'Item');

    const chosenDesc = isEquipTarget
      ? 'EQUIPAR EM HERÓI'
      : 'ALVO: SELECIONE O HERÓI';

    const itemHeal = activeItemNormalized?.heal || 0;
    const itemHealPercent = activeItemNormalized?.healPercent || 0;
    const itemMpHeal = activeItemNormalized?.mpHeal || 0;
    const itemMpHealPercent = activeItemNormalized?.mpHealPercent || 0;
    const itemSpHeal = activeItemNormalized?.spHeal || 0;
    const isRevive = activeItemNormalized?.revive || false;
    const normActiveName = activeItemNormalized ? stripAccents(activeItemNormalized.name.toLowerCase()) : '';
    const isCureStatusItem = Boolean(
      activeItemNormalized && (
        activeItemNormalized.cureAllDebuffs ||
        activeItemNormalized.id === 'i5' ||
        activeItemNormalized.id === 'i_panaceia' ||
        normActiveName.includes('antidoto') ||
        normActiveName.includes('panaceia')
      )
    );

    return (
      <div 
        id="ff6_item_screen_2"
        className={`absolute inset-0 z-40 flex ${isMobile ? 'flex-col gap-2' : 'items-stretch gap-2.5'} p-1.5 md:p-3 font-mono uppercase font-black select-none bg-slate-950/90 backdrop-blur-xs rounded-lg`}
      >
        {/* Left Column (Desktop) / Compact Header (Mobile) */}
        {isMobile ? (
          <FF6Window className="p-2.5 shrink-0">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[24px] leading-[20px] text-yellow-400 font-black truncate">{chosenName}</div>
                <div className="text-[20px] leading-[16px] text-cyan-300 font-bold flex items-center gap-2 flex-wrap mt-1">
                  <span>{isEquipTarget ? getEquipmentSlotLabel(inventoryEquipment[selectedItemIndex]?.slot || 'rHand') : `Qtd ${activeItemNormalized?.count ?? 0}`}</span>
                  {!isEquipTarget && isCureStatusItem && (
                    <span className="text-emerald-300">Cura Debuffs</span>
                  )}
                </div>
              </div>
              <button
                id="ff6_item_target_cancel"
                onClick={() => {
                  soundFX.playCancel();
                  setUseTargetPrompt(false);
                }}
                className="min-h-[44px] px-3.5 py-1.5 bg-slate-900/80 hover:bg-slate-800 text-yellow-400 rounded-lg border-2 border-slate-500 uppercase tracking-wider font-black text-[22px] leading-[18px] cursor-pointer shrink-0"
              >
                VOLTAR
              </button>
            </div>
          </FF6Window>
        ) : (
          <div className="w-44 md:w-56 flex flex-col gap-2.5 shrink-0">
            {/* Box 1: Item Name */}
            <FF6Window className="h-16 md:h-20 justify-center px-4">
              <span 
                style={{ fontSize: '32px', lineHeight: '20px' }} 
                className="text-yellow-400 font-black drop-shadow-[2px_2px_0_#000000] tracking-wide truncate"
              >
                {chosenName}
              </span>
            </FF6Window>

            {/* Box 2: Owned / Action Info */}
            <FF6Window className="h-36 md:h-40 justify-between px-4 py-2">
              <div className="flex items-center justify-between">
                <span 
                  style={{ fontSize: '30px', lineHeight: '18px' }} 
                  className="text-white font-black drop-shadow-[2px_2px_0_#000000]"
                >
                  {isEquipTarget ? 'Slot:' : 'Qtd:'}
                </span>
                <span 
                  style={{ fontSize: '32px', lineHeight: '20px' }} 
                  className="text-cyan-300 font-black drop-shadow-[2px_2px_0_#000000] font-mono"
                >
                  {isEquipTarget 
                    ? getEquipmentSlotLabel(inventoryEquipment[selectedItemIndex]?.slot || 'rHand') 
                    : (activeItemNormalized?.count ?? 0)}
                </span>
              </div>
              <div className="text-[11px] text-cyan-300 font-black tracking-wider uppercase pt-1 border-t border-slate-700/60 leading-tight">
                {chosenDesc}
              </div>
              {!isEquipTarget && activeItemNormalized && (
                <div className="text-[11px] text-yellow-300 font-bold tracking-tight flex flex-col gap-0.5">
                  {itemHealPercent > 0 && !isRevive && <span>Efeito: +{itemHealPercent}% HP</span>}
                  {itemHealPercent <= 0 && itemHeal > 0 && !isRevive && <span>Efeito: +{itemHeal} HP</span>}
                  {itemMpHealPercent > 0 && <span>Efeito: +{itemMpHealPercent}% MP</span>}
                  {itemMpHealPercent <= 0 && itemMpHeal > 0 && <span>Efeito: +{itemMpHeal} MP</span>}
                  {itemSpHeal > 0 && <span>Efeito: +{itemSpHeal} SP</span>}
                  {isCureStatusItem && (
                    <span className="text-emerald-300">Efeito: Cura todos os debuffs</span>
                  )}
                  {isRevive && (
                    <span className="text-emerald-300">
                      {itemHealPercent > 0 ? `Efeito: Revive com ${itemHealPercent}% HP` : 'Efeito: Reviver Aliado'}
                    </span>
                  )}
                </div>
              )}
            </FF6Window>

            {/* Back Button */}
            <button
              id="ff6_item_target_cancel"
              onClick={() => {
                soundFX.playCancel();
                setUseTargetPrompt(false);
              }}
              className="mt-auto px-3 py-2 bg-slate-900/80 hover:bg-slate-800 text-yellow-400 rounded-lg border-2 border-slate-500 hover:border-yellow-400 uppercase tracking-wider font-black text-xs md:text-sm cursor-pointer transition-colors text-center shadow-md"
            >
              VOLTAR - ESC
            </button>
          </div>
        )}

        {/* Right Main Window: Party members list */}
        <FF6Window className="flex-1 min-h-0 p-2.5 md:p-6 overflow-y-auto custom-scrollbar justify-start gap-2.5 md:gap-4">
          {party.map((hero, idx) => {
            const isSelected = selectedHeroIndex === idx;
            const isSelf = idx === 0;
            const isDefeated = hero.stats.hp <= 0;
            const usesMagic = canHeroUseMagic(hero);

            // Projecao de HP antes e depois
            const currHp = hero.stats.hp;
            const maxHp = hero.stats.maxHp;
            const effectiveHpHeal = itemHealPercent > 0
              ? Math.max(1, Math.round(maxHp * (itemHealPercent / 100)))
              : itemHeal;
            let nextHp = currHp;
            let hpGain = 0;
            let hpStatusText = '';

            if (isRevive) {
              if (isDefeated) {
                nextHp = Math.min(maxHp, effectiveHpHeal || 100);
                hpGain = nextHp;
              } else {
                hpStatusText = 'JÁ CONSCIENTE';
              }
            } else if (effectiveHpHeal > 0) {
              if (isDefeated) {
                hpStatusText = 'DERROTADO';
              } else if (currHp >= maxHp) {
                hpStatusText = 'HP CHEIO';
              } else {
                nextHp = Math.min(maxHp, currHp + effectiveHpHeal);
                hpGain = nextHp - currHp;
              }
            }

            // Projecao de MP antes e depois
            const currMp = hero.stats.mp ?? 0;
            const maxMp = hero.stats.maxMp ?? 0;
            const effectiveMpHeal = itemMpHealPercent > 0
              ? Math.max(0, Math.round(maxMp * (itemMpHealPercent / 100)))
              : itemMpHeal;
            let nextMp = currMp;
            let mpGain = 0;
            let mpStatusText = '';

            if (effectiveMpHeal > 0 || itemMpHealPercent > 0) {
              if (!usesMagic) {
                mpStatusText = 'CLASSE NÃO USA MAGIA';
              } else if (isDefeated) {
                mpStatusText = 'DERROTADO';
              } else if (currMp >= maxMp) {
                mpStatusText = 'MP CHEIO';
              } else {
                nextMp = Math.min(maxMp, currMp + effectiveMpHeal);
                mpGain = nextMp - currMp;
              }
            }

            // Projecao de SP antes e depois
            const maxSp = getHeroMaxSp(hero);
            const usesTechniques = maxSp > 0;
            const currSp = Math.max(0, Math.min(maxSp, hero.stats.sp || 0));
            let nextSp = currSp;
            let spGain = 0;
            let spStatusText = '';

            if (itemSpHeal > 0 && usesTechniques) {
              if (isDefeated) {
                spStatusText = 'DERROTADO';
              } else if (currSp >= maxSp) {
                spStatusText = 'SP CHEIO';
              } else {
                nextSp = Math.min(maxSp, currSp + itemSpHeal);
                spGain = nextSp - currSp;
              }
            }

            const heroDebuffs = filterFieldPersistentDebuffs(hero.debuffs);

            return (
              <div
                key={`hero_target_${hero.id || 'h'}_${idx}`}
                id={`ff6_hero_target_${idx}`}
                onMouseEnter={() => {
                  if (selectedHeroIndex !== idx) {
                    soundFX.playCursor();
                    setSelectedHeroIndex(idx);
                  }
                }}
                onClick={() => {
                  if (isEquipTarget) {
                    handleApplyEquipInItemMenu(selectedItemIndex, idx);
                  } else {
                    handleApplyItem(selectedItemIndex, idx);
                  }
                }}
                className={`flex items-center gap-2.5 md:gap-5 p-2 md:p-3 rounded-lg cursor-pointer transition-all min-h-[56px] ${
                  isSelected 
                    ? 'bg-white/10 ring-2 ring-yellow-400 shadow-[0_0_12px_rgba(250,204,21,0.5)]' 
                    : 'hover:bg-white/5'
                }`}
              >
                {/* Glove Cursor pointing directly to the character */}
                <div className="w-6 md:w-8 shrink-0 flex items-center justify-center">
                  {isSelected && <FF6Cursor active={true} />}
                </div>

                {/* Hero Portrait */}
                <div className={`${isMobile ? 'w-12 h-12' : 'w-16 h-16 md:w-20 md:h-20'} shrink-0 border-[2px] border-slate-200 rounded overflow-hidden shadow-[inset_0_0_0_1px_#000] bg-black/40`}>
                  <HeroPortrait
                    heroClass={hero.heroClass}
                    emoji={hero.emoji}
                    name={hero.name}
                    className="w-full h-full"
                  />
                </div>

                {/* Hero Stats */}
                <div className="flex flex-col justify-center flex-1 min-w-0 font-mono">
                  {/* Hero Name and Role Badge */}
                  <div 
                    style={isMobile ? undefined : { fontSize: '38px', lineHeight: '24px' }} 
                    className={`${isMobile ? 'text-[24px] leading-[18px]' : 'text-sm sm:text-base md:text-xl'} text-white font-black drop-shadow-[2px_2px_0_#000000] tracking-widest uppercase flex items-center gap-2 md:gap-3 flex-wrap`}
                  >
                    <span className="truncate">{hero.name}</span>
                    {!isMobile && (
                      <span className="text-[10px] md:text-xs px-1.5 md:px-2 py-0.5 rounded bg-blue-950/90 border border-slate-500 text-cyan-300 font-bold tracking-tight">
                        {isSelf ? 'SI MESMO' : 'ALIADO'}
                      </span>
                    )}
                    {isDefeated && (
                      <span className={`${isMobile ? 'text-[18px] leading-[14px]' : 'text-[10px] md:text-xs'} px-1.5 md:px-2 py-0.5 rounded bg-red-950/90 border border-red-500 text-red-300 font-black tracking-wider`}>
                        DERROTADO
                      </span>
                    )}
                    {heroDebuffs.map(d => {
                      const info = DEBUFF_DISPLAY_INFO[d.type as FieldDebuffType];
                      if (!info) return null;
                      return (
                        <span
                          key={`item_debuff_${hero.id}_${d.type}`}
                          className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border font-black tracking-tight ${
                            isMobile ? 'text-[16px] leading-[14px]' : 'text-[10px] md:text-xs'
                          } ${info.badgeClass}`}
                        >
                          <FF6StatusIcon type={d.type as StatusEffectType} size={isMobile ? 14 : 12} />
                          <span>{isMobile ? info.shortLabel : info.label}</span>
                        </span>
                      );
                    })}
                    {!isEquipTarget && isCureStatusItem && heroDebuffs.length > 0 && !isDefeated && (
                      <span className={`${isMobile ? 'text-[16px] leading-[14px]' : 'text-[10px] md:text-xs'} px-2 py-0.5 rounded bg-emerald-950/90 border border-emerald-400 text-emerald-300 font-black animate-pulse`}>
                        &gt; CURA DEBUFFS
                      </span>
                    )}
                  </div>

                  {/* LV */}
                  <div 
                    style={isMobile ? undefined : { fontSize: '34px', lineHeight: '20px' }} 
                    className={`flex items-center gap-2 md:gap-3 mt-1 ${isMobile ? 'text-[20px] leading-[16px]' : 'text-xs sm:text-sm md:text-base'}`}
                  >
                    <span className="text-[#00ffff] font-bold drop-shadow-[1px_1px_0_#000000]">LV</span>
                    <span className="text-white font-bold drop-shadow-[1px_1px_0_#000000] min-w-[20px] md:min-w-[28px]">{hero.level}</span>
                  </div>

                  {/* HP com projecao antes e depois */}
                  <div 
                    style={isMobile ? undefined : { fontSize: '32px', lineHeight: '22px' }} 
                    className={`flex items-center gap-2 md:gap-3 flex-wrap mt-0.5 ${isMobile ? 'text-[20px] leading-[16px]' : 'text-xs sm:text-sm md:text-base'}`}
                  >
                    <span className="text-[#00ffff] font-bold drop-shadow-[1px_1px_0_#000000]">HP</span>
                    <span className={`font-bold drop-shadow-[1px_1px_0_#000000] ${isDefeated ? 'text-red-400' : 'text-white'}`}>
                      {String(currHp).padStart(isMobile ? 1 : 3, ' ')} / {String(maxHp).padStart(isMobile ? 1 : 3, ' ')}
                    </span>

                    {!isEquipTarget && !isRevive && effectiveHpHeal > 0 && (
                      <>
                        {hpGain > 0 ? (
                          <span className="text-emerald-400 font-black drop-shadow-[1px_1px_0_#000000] flex items-center gap-1.5 animate-pulse">
                            <span>&gt;</span>
                            <span>{nextHp} / {maxHp}</span>
                            <span className={`${isMobile ? 'text-[18px] leading-[14px]' : 'text-[10px] md:text-xs'} px-1.5 py-0.5 rounded bg-emerald-950/80 border border-emerald-500 text-emerald-300 font-bold`}>
                              +{hpGain} HP
                            </span>
                          </span>
                        ) : hpStatusText ? (
                          <span className={`${isMobile ? 'text-[18px] leading-[14px]' : 'text-[10px] md:text-xs'} px-2 py-0.5 rounded bg-slate-800 border border-slate-600 text-slate-300 font-bold`}>
                            {hpStatusText}
                          </span>
                        ) : null}
                      </>
                    )}

                    {!isEquipTarget && isRevive && (
                      isDefeated ? (
                        <span className="text-emerald-400 font-black drop-shadow-[1px_1px_0_#000000] flex items-center gap-1.5 animate-pulse">
                          <span>&gt;</span>
                          <span>{nextHp} / {maxHp}</span>
                          <span className={`${isMobile ? 'text-[18px] leading-[14px]' : 'text-[10px] md:text-xs'} px-1.5 py-0.5 rounded bg-emerald-950/80 border border-emerald-500 text-emerald-300 font-bold`}>
                            REVIVER COM {nextHp} HP
                          </span>
                        </span>
                      ) : (
                        <span className={`${isMobile ? 'text-[18px] leading-[14px]' : 'text-[10px] md:text-xs'} px-2 py-0.5 rounded bg-slate-800 border border-slate-600 text-slate-300 font-bold`}>
                          JÁ CONSCIENTE
                        </span>
                      )
                    )}
                  </div>

                  {/* MP e SP com projecao antes e depois */}
                  <div 
                    style={isMobile ? undefined : { fontSize: '32px', lineHeight: '22px' }} 
                    className={`flex items-center gap-3 md:gap-6 flex-wrap mt-0.5 ${isMobile ? 'text-[20px] leading-[16px]' : 'text-xs sm:text-sm md:text-base'}`}
                  >
                    {/* MP */}
                    {usesMagic ? (
                      <div className="flex items-center gap-2 md:gap-3 flex-wrap">
                        <span className="text-[#00ffff] font-bold drop-shadow-[1px_1px_0_#000000]">MP</span>
                        <span className="text-white font-bold drop-shadow-[1px_1px_0_#000000]">
                          {String(currMp).padStart(isMobile ? 1 : 3, ' ')} / {String(maxMp).padStart(isMobile ? 1 : 3, ' ')}
                        </span>

                        {!isEquipTarget && (effectiveMpHeal > 0 || itemMpHealPercent > 0) && (
                          <>
                            {mpGain > 0 ? (
                              <span className="text-cyan-300 font-black drop-shadow-[1px_1px_0_#000000] flex items-center gap-1.5 animate-pulse">
                                <span>&gt;</span>
                                <span>{nextMp} / {maxMp}</span>
                                <span className={`${isMobile ? 'text-[18px] leading-[14px]' : 'text-[10px] md:text-xs'} px-1.5 py-0.5 rounded bg-cyan-950/80 border border-cyan-500 text-cyan-200 font-bold`}>
                                  +{mpGain} MP
                                </span>
                              </span>
                            ) : mpStatusText ? (
                              <span className={`${isMobile ? 'text-[18px] leading-[14px]' : 'text-[10px] md:text-xs'} px-2 py-0.5 rounded bg-slate-800 border border-slate-600 text-slate-300 font-bold`}>
                                {mpStatusText}
                              </span>
                            ) : null}
                          </>
                        )}
                      </div>
                    ) : (
                      !isEquipTarget && (effectiveMpHeal > 0 || itemMpHealPercent > 0) ? (
                        <div className="flex items-center gap-2">
                          <span className="text-slate-500 font-bold">MP</span>
                          <span className={`${isMobile ? 'text-[18px] leading-[14px]' : 'text-[10px] md:text-xs'} px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-400 font-bold`}>
                            CLASSE NÃO USA MAGIA
                          </span>
                        </div>
                      ) : null
                    )}

                    {/* SP */}
                    {!isMobile && usesTechniques && (
                      <div className="flex items-center gap-2 md:gap-3 flex-wrap">
                        <span className="text-yellow-400 font-bold drop-shadow-[1px_1px_0_#000000]">SP</span>
                        <span className="text-white font-bold drop-shadow-[1px_1px_0_#000000]">
                          {String(currSp).padStart(3, ' ')} / {String(maxSp).padStart(3, ' ')}
                        </span>

                        {!isEquipTarget && itemSpHeal > 0 && (
                          <>
                            {spGain > 0 ? (
                              <span className="text-yellow-300 font-black drop-shadow-[1px_1px_0_#000000] flex items-center gap-1.5 animate-pulse">
                                <span>&gt;</span>
                                <span>{nextSp} / {maxSp}</span>
                                <span className="text-[10px] md:text-xs px-1.5 py-0.5 rounded bg-yellow-950/80 border border-yellow-500 text-yellow-200 font-bold">
                                  +{spGain} SP
                                </span>
                              </span>
                            ) : spStatusText ? (
                              <span className="text-[10px] md:text-xs px-2 py-0.5 rounded bg-slate-800 border border-slate-600 text-slate-300 font-bold">
                                {spStatusText}
                              </span>
                            ) : null}
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </FF6Window>
      </div>
    );
  };

  const renderEquipMenu = () => {
    const currentHeroEquipment: HeroEquipment = currentHero ? getDefaultHeroEquipment(currentHero) : {
      rHand: null, lHand: null, head: null, body: null
    };
    const currentStats = currentHero ? calculateHeroFF6Stats(currentHero, currentHeroEquipment) : {
      vigor: 30, speed: 30, stamina: 30, magPwr: 30, batPwr: 20, defense: 20, evade: 10, magDef: 15, mBlock: 5
    };

    const availableItemsForSlot: (EquipmentItem | null)[] = [
      null,
      ...inventoryEquipment.filter((item) => item.slot === selectedSlot),
    ];

    const hoveredCandidateItem = availableItemsForSlot[selectedEquipItemIdx] ?? null;
    const prospectiveEquipment: HeroEquipment = {
      ...currentHeroEquipment,
      [selectedSlot]: hoveredCandidateItem,
    };
    const prospectiveStats = currentHero ? calculateHeroFF6Stats(currentHero, prospectiveEquipment) : currentStats;

    const equipCommands: { id: 'EQUIP' | 'OPTIMUM' | 'RMOVE' | 'EMPTY'; label: string }[] = [
      { id: 'EQUIP', label: 'EQUIPAR' },
      { id: 'OPTIMUM', label: 'ÓTIMO' },
      { id: 'RMOVE', label: 'REMOVER' },
      { id: 'EMPTY', label: 'LIMPAR' },
    ];

    const statRows = [
      { label: 'Poder de Batalha', cur: currentStats.batPwr, nxt: prospectiveStats.batPwr, isPercent: false },
      { label: 'Defesa', cur: currentStats.defense, nxt: prospectiveStats.defense, isPercent: false },
      { label: 'Defesa Mágica', cur: currentStats.magDef, nxt: prospectiveStats.magDef, isPercent: false },
      { label: 'Bloqueio Mágico', cur: currentStats.mBlock, nxt: prospectiveStats.mBlock, isPercent: true },
      { label: 'Velocidade', cur: currentStats.speed, nxt: prospectiveStats.speed, isPercent: false },
      { label: 'Vigor', cur: currentStats.vigor, nxt: prospectiveStats.vigor, isPercent: false },
      { label: 'Poder de Magia', cur: currentStats.magPwr, nxt: prospectiveStats.magPwr, isPercent: false },
    ];

    return (
      <div 
        id="ff6_equip_menu_container"
        className="absolute inset-0 z-40 flex flex-col gap-2 md:gap-2.5 p-1 animate-fadeIn select-none bg-slate-950/90 rounded-lg"
      >
        {/* ================= 1. TOP WINDOW: COMMANDS (EQUIPAR, OTIMO, REMOVER, LIMPAR) ================= */}
        <FF6Window className={`p-2 md:p-3 flex-row items-center justify-between shrink-0 ${isMobile ? 'h-auto gap-2' : 'h-14 md:h-16'}`}>
          {/* Commands Row */}
          <div className="flex items-center flex-nowrap gap-1.5 md:gap-6 flex-1 overflow-x-auto custom-scrollbar">
            {equipCommands.map((cmd) => {
              const isActive = equipCommand === cmd.id;
              const hasCursor = equipFocus === 'COMMANDS' && isActive;
              return (
                <button
                  key={cmd.id}
                  id={`ff6_equip_cmd_${cmd.id.toLowerCase()}`}
                  onMouseEnter={() => {
                    if (equipFocus === 'COMMANDS') {
                      soundFX.playCursor();
                      setEquipCommand(cmd.id);
                    }
                  }}
                  onClick={() => {
                    setEquipCommand(cmd.id);
                    if (cmd.id === 'EQUIP') {
                      soundFX.playSelect();
                      setEquipFocus('SLOTS');
                    } else if (cmd.id === 'OPTIMUM') {
                      handleOptimum();
                    } else if (cmd.id === 'RMOVE') {
                      soundFX.playSelect();
                      setEquipFocus('SLOTS');
                    } else if (cmd.id === 'EMPTY') {
                      handleEmpty();
                    }
                  }}
                  className={`flex items-center gap-1 cursor-pointer min-h-[44px] py-1.5 px-3 md:px-1 rounded transition-transform active:scale-95 shrink-0 whitespace-nowrap ${
                    isMobile && isActive ? 'bg-white/15 border border-cyan-400/50' : ''
                  }`}
                >
                  {!isMobile && (
                    <div className="w-6 shrink-0 flex items-center justify-center">
                      {hasCursor && <FF6Cursor active={true} />}
                    </div>
                  )}
                  <span
                    style={isMobile ? undefined : { fontSize: '38px', lineHeight: '24px' }}
                    className={`${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs sm:text-sm md:text-lg'} font-black drop-shadow-[2px_2px_0_#000000] tracking-wider ${
                      isActive ? 'text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {cmd.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Top Right: Back button */}
          <button
            id="ff6_equip_back_button"
            onClick={() => {
              if (equipFocus === 'ITEMS') {
                soundFX.playCancel();
                setEquipFocus('SLOTS');
              } else if (equipFocus === 'SLOTS') {
                soundFX.playCancel();
                setEquipFocus('COMMANDS');
              } else {
                soundFX.playCancel();
                setSubView(null);
              }
            }}
            className={`min-h-[44px] px-3 py-1 bg-black/40 hover:bg-white/20 text-yellow-400 hover:text-white rounded border border-slate-500 uppercase tracking-wider font-bold cursor-pointer transition-colors shadow-inner shrink-0 ${
              isMobile ? 'text-[22px] leading-[18px]' : 'text-[11px] md:text-sm'
            }`}
          >
            {isMobile ? 'VOLTAR' : 'VOLTAR - ESC'}
          </button>
        </FF6Window>

        {/* ================= 2. MIDDLE WINDOW: EQUIPMENT SLOTS & HERO INFO ================= */}
        <FF6Window className={`p-2.5 md:p-4 ${isMobile ? 'flex-col-reverse gap-2 h-auto' : 'flex-row items-center justify-between h-44 md:h-48'} shrink-0`}>
          {/* Left Column: 4 Equipment Slots */}
          <div className="flex-1 flex flex-col justify-between h-full pr-0 md:pr-2 gap-1">
            {([
              { slot: 'rHand' as EquipmentSlot, label: 'Arma', icon: 'weapon', item: currentHeroEquipment.rHand },
              { slot: 'lHand' as EquipmentSlot, label: 'Escudo', icon: 'shield', item: currentHeroEquipment.lHand },
              { slot: 'head' as EquipmentSlot, label: 'Elmo', icon: 'head', item: currentHeroEquipment.head },
              { slot: 'body' as EquipmentSlot, label: 'Armadura', icon: 'body', item: currentHeroEquipment.body },
            ]).map((slotRow) => {
              const isSelected = equipFocus === 'SLOTS' && selectedSlot === slotRow.slot;
              const isSlotActiveInItems = equipFocus === 'ITEMS' && selectedSlot === slotRow.slot;

              return (
                <div
                  key={slotRow.slot}
                  id={`ff6_slot_${slotRow.slot}`}
                  onMouseEnter={() => {
                    if (equipFocus === 'SLOTS') {
                      soundFX.playCursor();
                      setSelectedSlot(slotRow.slot);
                    }
                  }}
                  onClick={() => {
                    setSelectedSlot(slotRow.slot);
                    if (equipCommand === 'RMOVE') {
                      handleRemoveSlot(slotRow.slot);
                    } else {
                      soundFX.playSelect();
                      setEquipFocus('ITEMS');
                      setSelectedEquipItemIdx(0);
                    }
                  }}
                  className={`flex items-center cursor-pointer ${isMobile ? 'min-h-[44px] py-1.5' : 'py-0.5'} px-1.5 rounded transition-colors ${
                    isSelected ? 'bg-white/15 ring-1 ring-yellow-400' : isSlotActiveInItems ? 'bg-white/10' : 'hover:bg-white/5'
                  }`}
                >
                  {/* Glove Cursor */}
                  <div className="w-5 md:w-6 shrink-0 flex items-center justify-center">
                    {isSelected && <FF6Cursor active={true} />}
                  </div>

                  {/* Slot Label */}
                  <span
                    style={isMobile ? undefined : { fontSize: '38px', lineHeight: '24px' }}
                    className={`${isMobile ? 'text-[22px] leading-[18px] w-28' : 'text-xs sm:text-sm md:text-lg w-24 sm:w-36 md:w-40'} text-[#00ffff] font-black drop-shadow-[2px_2px_0_#000000] tracking-wide shrink-0`}
                  >
                    {slotRow.label}
                  </span>

                  {/* Slot Icon */}
                  <div className="w-5 h-5 md:w-6 md:h-6 flex items-center justify-center shrink-0 mr-1.5 md:mr-2">
                    {slotRow.icon === 'weapon' && (
                      <svg width="18" height="18" viewBox="0 0 16 16" fill="none" className="drop-shadow-[1px_1px_0_#000]">
                        <path d="M13 3 L7 9 L6 8 L5 9 L7 11 L8 10 L9 11 L15 5 Z" fill="#e2e8f0" stroke="#0f172a" strokeWidth="0.8" />
                        <path d="M3 13 L5 11 L4 10 L2 12 Z" fill="#94a3b8" stroke="#0f172a" strokeWidth="0.8" />
                        <path d="M1 15 L3 13" stroke="#f59e0b" strokeWidth="1.5" strokeLinecap="round" />
                      </svg>
                    )}
                    {slotRow.icon === 'shield' && (
                      <svg width="18" height="18" viewBox="0 0 16 16" fill="none" className="drop-shadow-[1px_1px_0_#000]">
                        <path d="M8 1 L14 4 L14 8 C14 12 8 15 8 15 C8 15 2 12 2 8 L2 4 Z" fill="#3b82f6" stroke="#0f172a" strokeWidth="0.8" />
                        <path d="M8 3 L8 13" stroke="#f8fafc" strokeWidth="1.2" />
                        <path d="M4 7 L12 7" stroke="#f8fafc" strokeWidth="1.2" />
                      </svg>
                    )}
                    {slotRow.icon === 'head' && (
                      <svg width="18" height="18" viewBox="0 0 16 16" fill="none" className="drop-shadow-[1px_1px_0_#000]">
                        <path d="M3 11 C3 7 5 4 8 4 C11 4 13 7 13 11 Z" fill="#10b981" stroke="#0f172a" strokeWidth="0.8" />
                        <path d="M1 12 L15 12 L13 14 L3 14 Z" fill="#047857" stroke="#0f172a" strokeWidth="0.8" />
                        <circle cx="8" cy="7" r="1.5" fill="#fef08a" />
                      </svg>
                    )}
                    {slotRow.icon === 'body' && (
                      <svg width="18" height="18" viewBox="0 0 16 16" fill="none" className="drop-shadow-[1px_1px_0_#000]">
                        <path d="M5 2 L8 5 L11 2 L14 5 L12 14 L4 14 L2 5 Z" fill="#64748b" stroke="#0f172a" strokeWidth="0.8" />
                        <path d="M6 5 L10 5 L9 13 L7 13 Z" fill="#cbd5e1" />
                      </svg>
                    )}
                  </div>

                  {/* Equipped Item Name */}
                  <span
                    style={isMobile ? undefined : { fontSize: '38px', lineHeight: '24px' }}
                    className={`${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs sm:text-sm md:text-lg'} font-black drop-shadow-[2px_2px_0_#000000] tracking-wide truncate ${
                      slotRow.item ? 'text-white' : 'text-slate-400'
                    }`}
                  >
                    {slotRow.item ? slotRow.item.name : '-'}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Right Column (Desktop) / Compact Top Header (Mobile): Hero Portrait & Switcher */}
          <div className={isMobile
            ? 'w-full flex items-center justify-between gap-2 pb-2 border-b border-blue-900/60 shrink-0'
            : 'w-36 md:w-48 flex flex-col items-center justify-center border-l-2 border-blue-900/60 pl-2 shrink-0'
          }>
            {isMobile ? (
              <>
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-12 h-12 border-[2px] border-slate-200 rounded overflow-hidden shadow-[inset_0_0_0_1px_#000] bg-black/40 shrink-0">
                    <HeroPortrait
                      heroClass={currentHero?.heroClass || 'GUERREIRO'}
                      emoji={currentHero?.emoji || ''}
                      name={currentHero?.name || 'Herói'}
                      className="w-full h-full"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[24px] leading-[18px] font-black text-white truncate">{currentHero?.name}</div>
                    <div className="text-[18px] leading-[14px] text-yellow-300 font-bold truncate mt-1">{currentHero ? formatHeroClassLabel(currentHero.heroClass) : ''}</div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    id="ff6_equip_prev_hero"
                    onClick={() => {
                      soundFX.playCursor();
                      setSelectedHeroIndex((prev) => (prev - 1 + party.length) % party.length);
                    }}
                    className="min-w-[44px] min-h-[42px] px-2 bg-black/40 hover:bg-white/20 text-yellow-400 rounded cursor-pointer font-bold text-[22px] leading-[18px] transition-colors border border-white/15"
                    title="Herói Anterior"
                  >
                    ◄
                  </button>
                  <span className="text-yellow-400 font-bold text-[20px] leading-[16px]">{selectedHeroIndex + 1}/{party.length}</span>
                  <button
                    id="ff6_equip_next_hero"
                    onClick={() => {
                      soundFX.playCursor();
                      setSelectedHeroIndex((prev) => (prev + 1) % party.length);
                    }}
                    className="min-w-[44px] min-h-[42px] px-2 bg-black/40 hover:bg-white/20 text-yellow-400 rounded cursor-pointer font-bold text-[22px] leading-[18px] transition-colors border border-white/15"
                    title="Próximo Herói"
                  >
                    ►
                  </button>
                </div>
              </>
            ) : (
              <>
                {/* Hero switcher arrows */}
                <div className="flex items-center gap-2 mb-1">
                  <button
                    id="ff6_equip_prev_hero"
                    onClick={() => {
                      soundFX.playCursor();
                      setSelectedHeroIndex((prev) => (prev - 1 + party.length) % party.length);
                    }}
                    className="px-2 py-0.5 bg-black/40 hover:bg-white/20 text-yellow-400 rounded cursor-pointer font-bold text-xs transition-colors"
                    title="Herói Anterior"
                  >
                    ◄
                  </button>
                  <span className="text-yellow-400 font-bold text-xs">Herói {selectedHeroIndex + 1} de {party.length}</span>
                  <button
                    id="ff6_equip_next_hero"
                    onClick={() => {
                      soundFX.playCursor();
                      setSelectedHeroIndex((prev) => (prev + 1) % party.length);
                    }}
                    className="px-2 py-0.5 bg-black/40 hover:bg-white/20 text-yellow-400 rounded cursor-pointer font-bold text-xs transition-colors"
                    title="Próximo Herói"
                  >
                    ►
                  </button>
                </div>

                {/* Bust Portrait */}
                <div className="w-16 h-16 md:w-20 md:h-20 border-[2px] border-slate-200 rounded overflow-hidden shadow-[inset_0_0_0_1px_#000] bg-black/40">
                  <HeroPortrait
                    heroClass={currentHero?.heroClass || 'GUERREIRO'}
                    emoji={currentHero?.emoji || ''}
                    name={currentHero?.name || 'Herói'}
                    className="w-full h-full"
                  />
                </div>

                {/* Hero Name */}
                <span
                  style={{ fontSize: '38px', lineHeight: '24px' }}
                  className="text-white font-black drop-shadow-[2px_2px_0_#000000] uppercase tracking-widest mt-1.5 text-center truncate max-w-full"
                >
                  {currentHero?.name}
                </span>
              </>
            )}
          </div>
        </FF6Window>

        {/* ================= 3. BOTTOM WINDOW: STATS / ITEM PICKER ================= */}
        {equipFocus !== 'ITEMS' ? (
          /* View 3A: Classic FF6 Stats Panel */
          <FF6Window className="flex-1 min-h-0 p-2.5 md:p-5 flex-col justify-start md:justify-center overflow-y-auto custom-scrollbar">
            <div className={`w-full max-w-3xl mx-auto grid ${isMobile ? 'grid-cols-1 gap-y-2 py-1' : 'grid-cols-2 gap-x-8 md:gap-x-16 gap-y-3 md:gap-y-4 py-2 px-2 md:px-4'}`}>
              {statRows.map((statRow) => (
                <div key={statRow.label} className="flex items-center justify-between border-b border-blue-900/40 pb-1.5">
                  {/* Cyan Stat Label */}
                  <span
                    style={isMobile ? undefined : { fontSize: '46px', lineHeight: '28px' }}
                    className={`${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs sm:text-base md:text-xl'} text-[#00ffff] font-black drop-shadow-[2px_2px_0_#000000] tracking-wider`}
                  >
                    {statRow.label}
                  </span>

                  {/* White Value with Cyan Plus or % */}
                  <div className="flex items-center font-mono">
                    <span
                      style={isMobile ? undefined : { fontSize: '46px', lineHeight: '28px' }}
                      className={`${isMobile ? 'text-[22px] leading-[18px]' : 'text-sm sm:text-base md:text-xl'} text-white font-black drop-shadow-[2px_2px_0_#000000] min-w-[32px] md:min-w-[42px] text-right`}
                    >
                      {statRow.isPercent ? `${statRow.cur}%` : statRow.cur}
                    </span>
                    {!statRow.isPercent && (
                      <span
                        style={isMobile ? undefined : { fontSize: '46px', lineHeight: '28px' }}
                        className={`${isMobile ? 'text-[22px] leading-[18px]' : 'text-sm sm:text-base md:text-xl'} text-[#00ffff] font-black drop-shadow-[2px_2px_0_#000000] ml-1.5`}
                      >
                        +
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </FF6Window>
        ) : (
          /* View 3B: Item Selection & Stat Comparison Preview */
          <div className={isMobile ? 'flex-1 min-h-0 flex flex-col gap-2 overflow-y-auto custom-scrollbar' : 'flex-1 grid grid-cols-12 gap-2.5 overflow-hidden'}>
            {/* Left: List of items available for selectedSlot */}
            <FF6Window className={`${isMobile ? 'max-h-[26dvh] shrink-0' : 'col-span-7'} p-2.5 md:p-3 overflow-y-auto custom-scrollbar flex-col justify-start`}>
              <div className="flex items-center justify-between pb-1.5 border-b border-slate-600 mb-2 gap-2">
                <span
                  style={isMobile ? undefined : { fontSize: '34px', lineHeight: '22px' }}
                  className={`${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs sm:text-sm md:text-lg'} text-yellow-400 font-black tracking-wider truncate`}
                >
                  EQUIPAMENTO - {selectedSlot === 'rHand' ? 'ARMA' : selectedSlot === 'lHand' ? 'ESCUDO' : selectedSlot === 'head' ? 'ELMO' : 'ARMADURA'}:
                </span>
                <span className={`text-slate-400 shrink-0 ${isMobile ? 'text-[18px] leading-[14px]' : 'text-[11px] md:text-xs'}`}>{availableItemsForSlot.length}</span>
              </div>

              <div className="flex flex-col gap-1.5">
                {availableItemsForSlot.map((item, idx) => {
                  const isItemHovered = selectedEquipItemIdx === idx;
                  return (
                    <div
                      key={item ? `avail_${item.id}_${idx}` : `empty_slot_${idx}`}
                      id={`ff6_available_item_${idx}`}
                      onMouseEnter={() => {
                        soundFX.playCursor();
                        setSelectedEquipItemIdx(idx);
                      }}
                      onClick={() => {
                        if (isMobile && selectedEquipItemIdx !== idx) {
                          soundFX.playCursor();
                          setSelectedEquipItemIdx(idx);
                        } else {
                          handleEquipItem(item);
                        }
                      }}
                      className={`flex items-center justify-between py-1.5 md:py-1 px-1.5 rounded cursor-pointer transition-colors ${isMobile ? 'min-h-[46px]' : 'min-h-[40px]'} ${
                        isItemHovered ? 'bg-white/15 ring-1 ring-yellow-400' : 'hover:bg-white/5'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 truncate">
                        <div className="w-5 shrink-0 flex items-center justify-center">
                          {isItemHovered && <FF6Cursor active={true} />}
                        </div>
                        {item && (
                          <FF6ActionIcon
                            type={
                              item.slot === 'rHand' ? 'sword' :
                              item.slot === 'lHand' ? 'shield' :
                              item.slot === 'head' ? 'helmet' : 'armor'
                            }
                            size={16}
                            className="mr-1 shrink-0"
                          />
                        )}
                        <span
                          style={isMobile ? undefined : { fontSize: '36px', lineHeight: '22px' }}
                          className={`${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs sm:text-sm md:text-lg'} font-black drop-shadow-[2px_2px_0_#000000] tracking-wide truncate ${
                            item ? 'text-white' : 'text-slate-400 italic'
                          }`}
                        >
                          {item ? item.name : '- Vazio / Desequipar'}
                        </span>
                      </div>

                      {item && (
                        <div
                          style={isMobile ? undefined : { fontSize: '30px', lineHeight: '18px' }}
                          className={`${isMobile ? 'text-[20px] leading-[16px]' : 'text-[11px] md:text-sm'} text-cyan-300 shrink-0 font-bold ml-2 drop-shadow-[1px_1px_0_#000]`}
                        >
                          {item.batPwr ? `PODER +${item.batPwr}` : item.defense ? `DEF +${item.defense}` : item.magDef ? `M.DEF +${item.magDef}` : ''}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </FF6Window>

            {/* Right: Real-time Stat Comparison */}
            <FF6Window className={`${isMobile ? 'shrink-0' : 'col-span-5 overflow-y-auto custom-scrollbar'} p-2.5 md:p-3 flex-col justify-between`}>
              <div className="pb-1 border-b border-slate-600 mb-1.5 text-center">
                <span
                  style={isMobile ? undefined : { fontSize: '34px', lineHeight: '22px' }}
                  className={`${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs sm:text-sm md:text-lg'} text-yellow-400 font-black tracking-wider`}
                >
                  PRÉVIA DE ATRIBUTOS
                </span>
              </div>

              <div className="flex flex-col gap-1.5 md:gap-2 my-auto">
                {statRows.map((statRow) => {
                  const diff = statRow.nxt - statRow.cur;
                  return (
                    <div key={statRow.label} className="flex items-center justify-between py-0.5 border-b border-blue-950/40">
                      <span
                        style={isMobile ? undefined : { fontSize: '34px', lineHeight: '22px' }}
                        className={`${isMobile ? 'text-[20px] leading-[16px]' : 'text-[11px] sm:text-sm md:text-base'} text-[#00ffff] font-black drop-shadow-[1px_1px_0_#000]`}
                      >
                        {statRow.label}
                      </span>
                      <div className={`flex items-center gap-1.5 md:gap-2 font-mono ${isMobile ? 'text-[20px] leading-[16px]' : 'text-[11px] sm:text-sm md:text-base'}`}>
                        <span
                          style={isMobile ? undefined : { fontSize: '34px', lineHeight: '22px' }}
                          className="text-white font-bold drop-shadow-[1px_1px_0_#000]"
                        >
                          {statRow.isPercent ? `${statRow.cur}%` : statRow.cur}
                        </span>
                        <span className="text-yellow-400">►</span>
                        <span
                          style={isMobile ? undefined : { fontSize: '34px', lineHeight: '22px' }}
                          className={`font-black drop-shadow-[1px_1px_0_#000] ${
                            diff > 0 ? 'text-green-400' : diff < 0 ? 'text-red-400' : 'text-white'
                          }`}
                        >
                          {statRow.isPercent ? `${statRow.nxt}%` : statRow.nxt} {diff > 0 ? `+${diff}` : diff < 0 ? `${diff}` : ''}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                id="ff6_equip_confirm_button"
                onClick={() => handleEquipItem(hoveredCandidateItem)}
                style={isMobile ? undefined : { fontSize: '34px', lineHeight: '22px' }}
                className={`mt-2.5 w-full min-h-[48px] py-2 bg-yellow-500 hover:bg-yellow-400 text-slate-950 font-black rounded border border-white uppercase tracking-wider cursor-pointer shadow-md transition-colors ${
                  isMobile ? 'text-[24px] leading-[18px]' : 'text-xs sm:text-sm md:text-base'
                }`}
              >
                EQUIPAR ITEM
              </button>
            </FF6Window>
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      id="ff6_world_menu"
      className="absolute inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-1.5 sm:p-3 md:p-5 select-none font-mono"
    >
      <div className={`relative w-full max-w-[1220px] ${isMobile ? 'h-[94dvh] max-h-[94dvh]' : 'h-[670px]'} flex flex-col justify-between gap-2`}>
        
        {/* Banner Notification for Save / Heal Feedback */}
        {feedbackMessage && (
          <div className={`absolute -top-3 md:-top-4 left-1/2 -translate-x-1/2 z-50 bg-yellow-400 border-2 border-white text-slate-950 font-black px-4 md:px-6 py-1.5 md:py-2 rounded-full shadow-[0_0_20px_rgba(250,204,21,0.9)] animate-bounce tracking-wider whitespace-nowrap ${
            isMobile ? 'text-[20px] leading-[18px]' : 'text-xs sm:text-sm md:text-base'
          }`}>
            {feedbackMessage}
          </div>
        )}

        {/* Mobile Top Command Strip */}
        {isMobile && (
          <FF6Window id="ff6_commands_window_mobile" className="p-2 shrink-0">
            <div className="flex items-center flex-nowrap gap-1.5 overflow-x-auto custom-scrollbar pb-0.5">
              {commands.map((cmd) => {
                const isSelected = activeCommand === cmd;
                const getCmdIconType = () => {
                  switch (cmd) {
                    case 'Item': return 'potion';
                    case 'Skills': return 'wand';
                    case 'Equip': return 'sword';
                    case 'Status': return 'shield';
                    case 'Config': return 'forge';
                    case 'Save': return 'inn';
                    case 'Sair': return 'escape';
                    default: return 'sword';
                  }
                };

                return (
                  <button
                    key={`mob_cmd_${cmd}`}
                    id={`ff6_cmd_${cmd.toLowerCase()}`}
                    onClick={() => handleExecuteCommand(cmd)}
                    className={`flex items-center gap-1.5 min-h-[46px] px-3.5 py-1.5 rounded border shrink-0 whitespace-nowrap text-[24px] leading-[18px] font-black tracking-wider uppercase transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-cyan-500 text-slate-950 border-cyan-200 shadow-sm'
                        : 'bg-black/40 text-slate-200 border-white/15 hover:bg-white/10'
                    }`}
                  >
                    <FF6ActionIcon type={getCmdIconType()} size={16} />
                    <span>{formatMenuCommandLabel(cmd)}</span>
                  </button>
                );
              })}
            </div>
          </FF6Window>
        )}

        {/* Main Grid: Left Party List (68%) + Right Windows (32%) */}
        <div className={isMobile ? 'flex-1 min-h-0 flex flex-col gap-2' : 'grid grid-cols-12 gap-3 h-full'}>

          {/* ================= LEFT PARTY PANEL ================= */}
          <FF6Window id="ff6_party_panel" className={isMobile ? 'flex-1 min-h-0 overflow-y-auto custom-scrollbar justify-start' : 'col-span-8 h-full justify-around'}>
            <div className={`flex flex-col ${isMobile ? 'gap-2.5 py-0.5' : 'h-full justify-between py-1'}`}>
              {party.map((hero, idx) => {
                const isTargetSelected = useTargetPrompt && selectedHeroIndex === idx;
                const hpRatio = hero.stats.hp / hero.stats.maxHp;
                const hpColor =
                  hpRatio > 0.5
                    ? 'text-white'
                    : hpRatio > 0.25
                    ? 'text-yellow-300'
                    : 'text-red-400';

                return (
                  <div
                    key={`party_hero_${hero.id || 'h'}_${idx}`}
                    id={`ff6_hero_row_${idx}`}
                    onClick={() => {
                      soundFX.playCursor();
                      setSelectedHeroIndex(idx);
                      if (subView === 'Item' && useTargetPrompt) {
                        handleApplyItem(selectedItemIndex, idx);
                      }
                    }}
                    className={`flex items-center gap-2.5 sm:gap-4 px-2 sm:px-3 py-2 rounded-lg transition-colors cursor-pointer ${
                      isTargetSelected
                        ? 'bg-blue-600/40 ring-2 ring-yellow-400 shadow-[0_0_12px_rgba(250,204,21,0.5)]'
                        : selectedHeroIndex === idx && subView
                        ? 'bg-white/10'
                        : 'hover:bg-white/5'
                    }`}
                  >
                    {/* Optional Finger Cursor when targeting a hero */}
                    {useTargetPrompt && (
                      <div className="w-5 shrink-0">
                        {isTargetSelected && <FF6Cursor />}
                      </div>
                    )}

                    {/* Character Portrait (Authentic FF6 bust) */}
                    <HeroPortrait
                      heroClass={hero.heroClass}
                      emoji={hero.emoji}
                      name={hero.name}
                      className={isMobile ? 'w-14 h-14 shrink-0' : 'w-16 h-16 md:w-20 md:h-20'}
                    />

                    {/* Character Stats in pure FF6 SNES alignment */}
                    <div className="flex flex-col justify-center flex-1 min-w-0 font-mono leading-tight tracking-wider">
                      {/* Row 1: Name and active debuffs */}
                      <div 
                        style={isMobile ? undefined : (idx === 0 ? { fontSize: '36px', lineHeight: '22px' } : { fontSize: '36px', lineHeight: '21px' })}
                        className={`${isMobile ? 'text-[26px] leading-[20px]' : 'text-sm sm:text-lg md:text-2xl'} font-black text-white drop-shadow-[2px_2px_0_#000000] tracking-widest uppercase flex items-center gap-2 flex-wrap`}
                      >
                        <span className="truncate">{hero.name}</span>
                        {filterFieldPersistentDebuffs(hero.debuffs).map(d => {
                          const info = DEBUFF_DISPLAY_INFO[d.type as FieldDebuffType];
                          if (!info) return null;
                          return (
                            <span
                              key={`main_debuff_${hero.id}_${d.type}`}
                              className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border font-black tracking-tight ${
                                isMobile ? 'text-[16px] leading-[14px]' : 'text-[10px] sm:text-xs'
                              } ${info.badgeClass}`}
                            >
                              <FF6StatusIcon type={d.type as StatusEffectType} size={isMobile ? 14 : 13} />
                              <span>{isMobile ? info.shortLabel : info.label}</span>
                            </span>
                          );
                        })}
                      </div>

                      {/* Row 2: LV & SP (Desktop) or Simplified LV / HP / MP (Mobile) */}
                      {isMobile ? (
                        <div className="flex items-center gap-3 flex-wrap mt-1 text-[22px] leading-[18px]">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[#38bdf8] font-bold drop-shadow-[1px_1px_0_#000]">LV</span>
                            <span className="text-white font-bold drop-shadow-[1px_1px_0_#000]">{hero.level}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[#38bdf8] font-bold drop-shadow-[1px_1px_0_#000]">HP</span>
                            <span className={`font-bold drop-shadow-[1px_1px_0_#000] ${hpColor}`}>
                              {hero.stats.hp}/{hero.stats.maxHp}
                            </span>
                          </div>
                          {canHeroUseMagic(hero) && (
                            <div className="flex items-center gap-1.5">
                              <span className="text-[#38bdf8] font-bold drop-shadow-[1px_1px_0_#000]">MP</span>
                              <span className="text-white font-bold drop-shadow-[1px_1px_0_#000]">
                                {hero.stats.mp}/{hero.stats.maxMp}
                              </span>
                            </div>
                          )}
                        </div>
                      ) : (
                        <>
                          {/* Row 2: LV & SP */}
                          <div 
                            style={{ fontSize: '40px', lineHeight: '20px' }}
                            className="flex items-center gap-3 sm:gap-5 text-xs sm:text-base md:text-lg mt-0.5 flex-wrap"
                          >
                            <div className="flex items-center gap-1.5 sm:gap-2">
                              <span className="text-[#38bdf8] font-bold drop-shadow-[1px_1px_0_#000]">LV</span>
                              <span className="text-white font-bold drop-shadow-[1px_1px_0_#000] min-w-[20px]">
                                {hero.level}
                              </span>
                            </div>
                            {canHeroUseTechniques(hero) && (
                              <div className="flex items-center gap-1.5 sm:gap-2">
                                <span className="text-yellow-400 font-bold drop-shadow-[1px_1px_0_#000]">SP</span>
                                <span className="text-white font-bold drop-shadow-[1px_1px_0_#000]">
                                  {String(Math.min(getHeroMaxSp(hero), hero.stats.sp || 0)).padStart(3, ' ')}/
                                  <span className="text-white ml-0.5 sm:ml-1">{String(getHeroMaxSp(hero)).padStart(3, ' ')}</span>
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Row 3 & 4: HP & MP */}
                          <div>
                            <div 
                              style={{ fontSize: '40px', lineHeight: '20px' }}
                              className="flex items-center gap-1.5 sm:gap-3 text-xs sm:text-base md:text-lg"
                            >
                              <span className="text-[#38bdf8] font-bold drop-shadow-[1px_1px_0_#000]">HP</span>
                              <span className={`font-bold drop-shadow-[1px_1px_0_#000] ${hpColor}`}>
                                {String(hero.stats.hp).padStart(3, ' ')}/
                                <span className="text-white ml-0.5 sm:ml-1">{String(hero.stats.maxHp).padStart(3, ' ')}</span>
                              </span>
                            </div>

                            {canHeroUseMagic(hero) && (
                              <div 
                                style={{ fontSize: '40px', lineHeight: '20px' }}
                                className="flex items-center gap-1.5 sm:gap-3 text-xs sm:text-base md:text-lg"
                              >
                                <span className="text-[#38bdf8] font-bold drop-shadow-[1px_1px_0_#000]">MP</span>
                                <span className="text-white font-bold drop-shadow-[1px_1px_0_#000]">
                                  {String(hero.stats.mp).padStart(3, ' ')}/
                                  <span className="text-white ml-0.5 sm:ml-1">{String(hero.stats.maxMp).padStart(3, ' ')}</span>
                                </span>
                              </div>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </FF6Window>

          {/* ================= RIGHT COLUMN (Desktop) OR FOOTER STATS (Mobile) ================= */}
          {isMobile ? (
            <FF6Window id="ff6_mobile_stats_footer" className="p-2 shrink-0">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-yellow-400 font-black flex items-center gap-1.5 text-[22px] leading-[18px]">
                  <FF6ActionIcon type="gold" size={16} />
                  <span>{player.gold} Ouro</span>
                </span>
                <div className="flex items-center gap-2">
                  <button
                    id="ff6_return_title_button_mobile"
                    onClick={() => {
                      soundFX.playSelect();
                      setIsConfirmTitleModalOpen(true);
                    }}
                    className="min-h-[44px] px-3 py-1.5 bg-red-950/80 hover:bg-red-900 text-red-200 rounded border border-red-500 uppercase tracking-wider font-black transition-colors cursor-pointer flex items-center gap-1.5 text-[22px] leading-[18px]"
                  >
                    <FF6ActionIcon type="escape" size={16} />
                    <span>TELA INICIAL</span>
                  </button>
                  <button
                    id="ff6_close_button"
                    onClick={() => {
                      soundFX.playCancel();
                      onClose();
                    }}
                    className="min-h-[44px] px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-yellow-400 rounded border border-slate-400 uppercase tracking-wider font-black transition-colors cursor-pointer text-[22px] leading-[18px]"
                  >
                    FECHAR
                  </button>
                </div>
              </div>
            </FF6Window>
          ) : (
            <div className="col-span-4 flex flex-col gap-3 h-full justify-between">

              {/* Sub-Window 1: Commands Menu */}
              <FF6Window id="ff6_commands_window" className="flex-1 justify-between py-3">
                <div className="flex flex-col justify-around h-full">
                  {commands.map((cmd) => {
                    const isSelected = activeCommand === cmd;
                    const getCmdIconType = () => {
                      switch (cmd) {
                        case 'Item': return 'potion';
                        case 'Skills': return 'wand';
                        case 'Equip': return 'sword';
                        case 'Status': return 'shield';
                        case 'Config': return 'forge';
                        case 'Save': return 'inn';
                        case 'Sair': return 'escape';
                        default: return 'sword';
                      }
                    };

                    return (
                      <button
                        key={cmd}
                        id={`ff6_cmd_${cmd.toLowerCase()}`}
                        onMouseEnter={() => {
                          if (activeCommand !== cmd) {
                            soundFX.playCursor();
                            setActiveCommand(cmd);
                          }
                        }}
                        onClick={() => handleExecuteCommand(cmd)}
                        className={`flex items-center text-left text-lg md:text-2xl font-bold tracking-widest uppercase transition-colors px-2 py-0.5 rounded ${
                          isSelected
                            ? 'text-white drop-shadow-[2px_2px_0_#000]'
                            : 'text-slate-300 hover:text-white drop-shadow-[1px_1px_0_#000]'
                        }`}
                      >
                        <div className="w-6 shrink-0 flex items-center justify-center">
                          <FF6Cursor active={isSelected} />
                        </div>
                        <FF6ActionIcon type={getCmdIconType()} size={18} className="mr-1.5" />
                        <span 
                          style={{ fontSize: '40px', lineHeight: '4px' }}
                          className="ml-1"
                        >
                          {formatMenuCommandLabel(cmd)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </FF6Window>

              {/* Sub-Window 2: Time */}
              <FF6Window id="ff6_time_window" className="py-2.5 px-4 min-h-20 justify-center">
                <div className="flex items-center justify-between">
                  <span 
                    style={{ fontSize: '40px', lineHeight: '28px' }}
                    className="text-[#38bdf8] font-bold text-lg md:text-xl drop-shadow-[1px_1px_0_#000]"
                  >
                    Tempo
                  </span>
                  <span 
                    style={{ fontSize: '40px' }}
                    className="text-white font-black text-xl md:text-2xl drop-shadow-[2px_2px_0_#000] tracking-widest"
                  >
                    {formatTime(playTimeSeconds)}
                  </span>
                </div>
                {(player.winCondition || player.storyFlags?.['win_condition'] || player.storyFlags?.['game_cleared']) && (
                  <div className="text-yellow-300 text-[11px] md:text-xs font-black tracking-wider mt-1 drop-shadow-[1px_1px_0_#000]">
                    WIN CONDITION - JOGO ZERADO
                  </div>
                )}
              </FF6Window>

              {/* Sub-Window 3: Steps & GP */}
              <FF6Window id="ff6_steps_gp_window" className="py-3 px-4 h-28 justify-around">
                <div className="flex items-center justify-between">
                  <span 
                    style={{ fontSize: '40px', lineHeight: '4px' }}
                    className="text-[#38bdf8] font-bold text-lg md:text-xl drop-shadow-[1px_1px_0_#000]"
                  >
                    Passos
                  </span>
                  <span 
                    style={{ fontSize: '40px', lineHeight: '4px' }}
                    className="text-white font-black text-lg md:text-xl drop-shadow-[1px_1px_0_#000]"
                  >
                    {totalSteps}
                  </span>
                </div>
                <div className="flex items-center justify-between mt-1">
                  <div className="flex items-center gap-1.5">
                    <FF6ActionIcon type="gold" size={18} />
                    <span 
                      style={{ fontSize: '40px', lineHeight: '4px' }}
                      className="text-[#38bdf8] font-bold text-lg md:text-xl drop-shadow-[1px_1px_0_#000]"
                    >
                      Ouro
                    </span>
                  </div>
                  <span 
                    style={{ fontSize: '40px', lineHeight: '4px' }}
                    className="text-white font-black text-xl md:text-2xl drop-shadow-[2px_2px_0_#000]"
                  >
                    {player.gold}
                  </span>
                </div>
              </FF6Window>

            </div>
          )}
        </div>

        {/* Bottom Help / Exit Bar (Desktop) */}
        {!isMobile && (
          <div className="flex items-center justify-between px-2 pt-2 text-xs md:text-sm text-slate-300 font-bold">
            <div className="flex items-center gap-4">
            </div>
            <div className="flex items-center gap-2">
              <button
                id="ff6_return_title_button_desktop"
                onClick={() => {
                  soundFX.playSelect();
                  setIsConfirmTitleModalOpen(true);
                }}
                className="px-3 py-1 bg-red-950/80 hover:bg-red-900 text-red-200 rounded border border-red-500 uppercase tracking-wider font-black transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <FF6ActionIcon type="escape" size={14} />
                <span>TELA INICIAL</span>
              </button>
              <button
                id="ff6_close_button"
                onClick={() => {
                  soundFX.playCancel();
                  onClose();
                }}
                className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-yellow-400 rounded border border-slate-500 uppercase tracking-wider font-black transition-colors cursor-pointer"
              >
                FECHAR
              </button>
            </div>
          </div>
        )}

        {/* ================= DEDICATED FF6 ITEM SUB-VIEW (SCREEN 1 & SCREEN 2) ================= */}
        {subView === 'Item' && renderItemMenu()}

        {/* ================= DEDICATED FF6 SKILLS SUB-VIEW (SCREEN 1 & SCREEN 2) ================= */}
        {subView === 'Skills' && renderSkillsMenu()}

        {/* ================= DEDICATED FF6 EQUIP SUB-VIEW ================= */}
        {subView === 'Equip' && renderEquipMenu()}

        {/* ================= OTHER MODAL SUB-VIEWS (STATUS & CONFIG) ================= */}
        {subView && subView !== 'Item' && subView !== 'Skills' && subView !== 'Equip' && (
          <div 
            id="ff6_subview_modal"
            className="absolute inset-0 rounded-lg border-[3px] border-[#cbd5e1] p-2.5 sm:p-3 md:p-5 z-40 flex flex-col shadow-[inset_0_0_0_2px_#050518,0_4px_8px_rgba(0,0,0,0.6)] font-mono uppercase font-black overflow-hidden"
            style={{ background: 'linear-gradient(to bottom, #4354c7 0%, #28348a 35%, #121856 70%, #030424 100%)' }}
          >
            {/* Header with Back Button styled like Combat action menu */}
            <div className="flex items-center justify-between border-b-2 border-slate-600 pb-2 mb-2 md:mb-3 shrink-0 gap-2">
              <button
                id="ff6_subview_back"
                onClick={() => {
                  soundFX.playCancel();
                  setSubView(null);
                  setUseTargetPrompt(false);
                }}
                className={`text-yellow-400 hover:text-white text-left font-mono font-black flex items-center gap-2 cursor-pointer transition-colors px-1 shrink-0 ${
                  isMobile ? 'min-h-[44px] text-[24px] leading-[18px]' : 'min-h-[40px] text-base sm:text-xl md:text-3xl'
                }`}
              >
                <span>VOLTAR</span>
              </button>

              <div className={`text-white font-black uppercase tracking-widest drop-shadow-[0_2px_2px_rgba(0,0,0,1)] truncate text-right ${
                isMobile ? 'text-[22px] leading-[18px]' : 'text-sm sm:text-xl md:text-3xl'
              }`}>
                {subView === 'Status' && 'STATUS DA EQUIPE'}
                {subView === 'Config' && 'CONFIGURAÇÕES'}
              </div>
            </div>

            {/* ================= STATUS SUB-VIEW ================= */}
            {subView === 'Status' && (
              <div className="flex-1 flex flex-col gap-2.5 md:gap-3 overflow-y-auto custom-scrollbar pr-1">
                {/* Hero selector row styled like Combat unit queue ribbon */}
                <div className="flex items-center flex-nowrap gap-2 pb-2 border-b-2 border-slate-600 overflow-x-auto shrink-0 custom-scrollbar">
                  {!isMobile && (
                    <span className="text-yellow-400 text-xs sm:text-sm md:text-base whitespace-nowrap shrink-0">► HERÓI:</span>
                  )}
                  {party.map((h, i) => (
                    <button
                      key={`rename_hero_${h.id || 'h'}_${i}`}
                      onClick={() => {
                        soundFX.playCursor();
                        setSelectedHeroIndex(i);
                      }}
                      className={`rounded font-mono font-black uppercase transition-all flex items-center gap-1.5 border-[2px] shadow-[inset_0_0_0_1px_#000] cursor-pointer shrink-0 whitespace-nowrap ${
                        isMobile ? 'px-3 py-1.5 min-h-[44px] text-[22px] leading-[18px]' : 'px-2.5 md:px-3 py-1.5 min-h-[40px] text-xs sm:text-base md:text-xl'
                      } ${
                        selectedHeroIndex === i
                          ? 'bg-blue-600 text-white border-yellow-300 ring-2 ring-yellow-400 shadow-[0_0_12px_rgba(250,204,21,0.9)]'
                          : 'bg-black/60 text-slate-300 border-blue-900 hover:bg-white/20'
                      }`}
                    >
                      <span className={isMobile ? 'text-[20px]' : 'text-sm sm:text-xl'}>{h.emoji}</span>
                      <span>{h.name}</span>
                    </button>
                  ))}
                </div>

                {currentHero && (
                  <div 
                    className={`rounded-lg border-[3px] md:border-[4px] border-slate-200 shadow-[inset_0_0_0_2px_#000,0_4px_6px_rgba(0,0,0,0.5)] flex flex-col md:flex-row flex-1 items-center overflow-y-auto custom-scrollbar ${
                      isMobile ? 'p-3 gap-3' : 'p-3 sm:p-4 md:p-6 gap-4 md:gap-6'
                    }`}
                    style={{ background: 'linear-gradient(to bottom, #1e3a8a 0%, #000000 100%)' }}
                  >
                    <div className="border-[3px] border-slate-200 rounded-lg p-1.5 bg-black/60 shadow-[inset_0_0_0_1px_#000] shrink-0">
                      <HeroPortrait
                        heroClass={party[selectedHeroIndex].heroClass}
                        emoji={party[selectedHeroIndex].emoji}
                        name={party[selectedHeroIndex].name}
                        className={isMobile ? 'w-20 h-20' : 'w-24 h-24 sm:w-32 sm:h-32 md:w-40 md:h-40'}
                      />
                    </div>
                    <div className={`flex-1 w-full grid grid-cols-1 sm:grid-cols-2 ${isMobile ? 'gap-3' : 'gap-4'}`}>
                      <div>
                        {isRenaming ? (
                          <div className="flex flex-col gap-1.5 mb-2">
                            <label className={`text-cyan-300 font-bold uppercase ${isMobile ? 'text-[18px] leading-[16px]' : 'text-xs'}`}>
                              Novo Nome - Máx 12:
                            </label>
                            <div className="flex items-center gap-2 flex-wrap">
                              <input
                                type="text"
                                value={renamingName}
                                onChange={e => setRenamingName(cleanAscii(e.target.value).slice(0, 12))}
                                maxLength={12}
                                autoFocus
                                className={`bg-black/80 border-2 border-yellow-400 rounded px-2 py-1 text-white font-mono font-black tracking-widest uppercase outline-none ${
                                  isMobile ? 'min-h-[44px] text-[22px] w-full' : 'min-h-[40px] text-base sm:text-lg md:text-xl'
                                }`}
                              />
                              <button
                                onClick={() => {
                                  const clean = cleanAscii(renamingName).trim();
                                  if (!clean) return;
                                  const updated = party.map((h, i) => i === selectedHeroIndex ? { ...h, name: clean } : h);
                                  onUpdateParty(updated, player.inventory?.items || []);
                                  setIsRenaming(false);
                                  soundFX.playSelect();
                                  setFeedbackMessage(`Herói renomeado para ${clean}!`);
                                  setTimeout(() => setFeedbackMessage(null), 2500);
                                }}
                                className={`px-3 py-1.5 bg-yellow-500 hover:bg-yellow-400 text-black font-black rounded cursor-pointer uppercase shadow ${
                                  isMobile ? 'min-h-[44px] text-[20px]' : 'min-h-[40px] text-xs sm:text-sm'
                                }`}
                              >
                                Salvar
                              </button>
                              <button
                                onClick={() => setIsRenaming(false)}
                                className={`px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-white font-bold rounded cursor-pointer uppercase ${
                                  isMobile ? 'min-h-[44px] text-[20px]' : 'min-h-[40px] text-xs sm:text-sm'
                                }`}
                              >
                                Cancelar
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2.5 sm:gap-3 flex-wrap">
                            <div className={`font-black text-white tracking-wider uppercase ${
                              isMobile ? 'text-[28px] leading-[22px]' : 'text-2xl sm:text-3xl md:text-5xl'
                            }`}>
                              {party[selectedHeroIndex].name}
                            </div>
                            <button
                              onClick={() => {
                                soundFX.playSelect();
                                setIsRenaming(true);
                                setRenamingName(party[selectedHeroIndex].name);
                              }}
                              className={`px-2.5 py-1.5 bg-blue-900/90 hover:bg-blue-700 text-yellow-300 border border-slate-400 rounded font-bold uppercase cursor-pointer transition-colors shadow ${
                                isMobile ? 'min-h-[42px] text-[18px]' : 'min-h-[36px] text-xs'
                              }`}
                              title="Renomear Herói"
                            >
                              Renomear
                            </button>
                          </div>
                        )}
                        <div className={`text-yellow-400 font-black mt-1 flex items-center gap-2 flex-wrap ${
                          isMobile ? 'text-[22px] leading-[18px]' : 'text-base sm:text-xl md:text-2xl'
                        }`}>
                          <span>{formatHeroClassLabel(party[selectedHeroIndex].heroClass)}</span>
                          {!isMobile && (
                            <span className="text-[11px] sm:text-xs md:text-sm text-cyan-300 border border-cyan-400/50 px-2 py-0.5 rounded bg-blue-900/60 uppercase">Nossa Equipe</span>
                          )}
                        </div>
                        <div className={`text-cyan-400 font-mono mt-1.5 md:mt-2 font-bold ${
                          isMobile ? 'text-[22px] leading-[18px]' : 'text-base sm:text-xl md:text-2xl'
                        }`}>NÍVEL: {party[selectedHeroIndex].level}</div>
                        <div className={`text-slate-300 font-mono mt-0.5 md:mt-1 ${
                          isMobile ? 'text-[18px] leading-[16px]' : 'text-xs sm:text-base md:text-lg'
                        }`}>
                          EXP: {party[selectedHeroIndex].exp} / {party[selectedHeroIndex].level * 100}
                        </div>
                        {/* SP Gauge from Combat */}
                        {canHeroUseTechniques(party[selectedHeroIndex]) && (
                          <div className="flex items-center gap-2 mt-2 md:mt-3">
                            <span className={`text-yellow-400 font-black ${isMobile ? 'text-[20px]' : 'text-sm sm:text-lg md:text-xl'}`}>SP</span>
                            <div className="flex-1 h-3.5 bg-slate-900 border border-slate-400 rounded overflow-hidden">
                              <div 
                                className="h-full bg-gradient-to-r from-amber-600 to-yellow-400 transition-all" 
                                style={{ width: `${(Math.min(getHeroMaxSp(party[selectedHeroIndex]), party[selectedHeroIndex].stats.sp || 0) / Math.max(1, getHeroMaxSp(party[selectedHeroIndex]))) * 100}%` }} 
                              />
                            </div>
                            <span className={`text-slate-300 font-mono ${isMobile ? 'text-[18px]' : 'text-xs'}`}>
                              {Math.min(getHeroMaxSp(party[selectedHeroIndex]), party[selectedHeroIndex].stats.sp || 0)}/{getHeroMaxSp(party[selectedHeroIndex])}
                            </span>
                          </div>
                        )}
                      </div>
                      <div className={`font-mono font-black border-t sm:border-t-0 pt-2 sm:pt-0 border-blue-900/60 ${
                        isMobile ? 'space-y-1.5 text-[20px] leading-[18px]' : 'space-y-1 md:space-y-1.5 text-xs sm:text-base md:text-2xl'
                      }`}>
                        <div className="text-white">HP: <span className="text-green-400">{party[selectedHeroIndex].stats.hp}/{party[selectedHeroIndex].stats.maxHp}</span></div>
                        {canHeroUseMagic(party[selectedHeroIndex]) && (
                          <div className="text-white">MP: <span className="text-cyan-400">{party[selectedHeroIndex].stats.mp}/{party[selectedHeroIndex].stats.maxMp}</span></div>
                        )}
                        <div className="text-white">PODER DE BATALHA: <span className="text-yellow-400">{party[selectedHeroIndex].stats.batPwr}</span></div>
                        <div className="text-white">DEFESA: <span className="text-green-400">{party[selectedHeroIndex].stats.def}</span></div>
                        <div className="text-white">DEFESA MÁGICA: <span className="text-emerald-300">{party[selectedHeroIndex].stats.magDef}</span></div>
                        <div className="text-white">BLOQUEIO MÁGICO: <span className="text-cyan-300">{party[selectedHeroIndex].stats.mBlock}%</span></div>
                        <div className="text-white">VELOCIDADE: <span className="text-purple-400">{party[selectedHeroIndex].stats.vel}</span></div>
                        <div className="text-white">VIGOR: <span className="text-orange-400">{party[selectedHeroIndex].stats.vigor}</span></div>
                        <div className="text-white">PODER DE MAGIA: <span className="text-sky-400">{party[selectedHeroIndex].stats.magPwr}</span></div>
                        <div className="pt-1.5 border-t border-blue-900/60">
                          <div className="text-cyan-300 mb-1">ESTADOS:</div>
                          {filterFieldPersistentDebuffs(party[selectedHeroIndex].debuffs).length === 0 ? (
                            <span className="inline-block px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-500/60 text-emerald-300 text-xs sm:text-sm">
                              SAUDÁVEL
                            </span>
                          ) : (
                            <div className="flex flex-col gap-1">
                              {filterFieldPersistentDebuffs(party[selectedHeroIndex].debuffs).map(d => {
                                const info = DEBUFF_DISPLAY_INFO[d.type as FieldDebuffType];
                                if (!info) return null;
                                return (
                                  <div
                                    key={`status_debuff_${d.type}`}
                                    className={`inline-flex items-center gap-2 px-2 py-1 rounded border text-xs sm:text-sm ${info.badgeClass}`}
                                  >
                                    <FF6StatusIcon type={d.type as StatusEffectType} size={14} />
                                    <span className="font-black">{info.label}</span>
                                    <span className="text-slate-200 font-normal text-[11px] sm:text-xs">- {info.desc}</span>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ================= 6. CONFIG SUB-VIEW ================= */}
            {subView === 'Config' && (
              <div className="flex-1 flex flex-col gap-3 md:gap-4 overflow-y-auto custom-scrollbar max-w-3xl mx-auto w-full py-1 pr-1">
                {/* Device Mode Card */}
                <div 
                  className="rounded-lg border-[3px] border-slate-200 p-3 md:p-4 shadow-[inset_0_0_0_2px_#000,0_4px_6px_rgba(0,0,0,0.5)] flex flex-col gap-2.5"
                  style={{ background: 'linear-gradient(to bottom, #1e3a8a 0%, #000000 100%)' }}
                >
                  <div className="flex justify-between items-center gap-2 flex-wrap">
                    <div>
                      <div className={`text-white font-black ${isMobile ? 'text-[22px] leading-[18px]' : 'text-base sm:text-xl md:text-2xl'}`}>MODO DE TELA E CONTROLES</div>
                      {!isMobile && (
                        <div className="text-[11px] md:text-sm text-slate-300 font-normal">
                          Alterne entre layout de computador e controles de toque para celular
                        </div>
                      )}
                    </div>
                    <span className={`text-cyan-300 font-bold ${isMobile ? 'text-[18px]' : 'text-xs sm:text-sm md:text-base'}`}>
                      {deviceMode === 'mobile' ? 'CELULAR ATIVO' : 'PC ATIVO'}
                    </span>
                  </div>

                  <div className={`grid grid-cols-1 sm:grid-cols-2 gap-2 ${isMobile ? 'text-[20px]' : 'text-xs md:text-sm'}`}>
                    <button
                      id="world_cfg_device_pc"
                      onClick={() => {
                        soundFX.playSelect();
                        setDeviceMode('pc');
                      }}
                      className={`min-h-[44px] px-4 py-2 rounded font-black uppercase border shadow-[inset_0_0_0_1px_#000] cursor-pointer active:scale-95 transition-all flex items-center justify-center gap-2 ${
                        deviceMode === 'pc'
                          ? 'bg-yellow-500 text-slate-950 border-yellow-200 shadow-[0_0_10px_rgba(234,179,8,0.6)]'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-600'
                      }`}
                    >
                      <span>{deviceMode === 'pc' ? '►' : ''}</span>
                      <span>PC - TECLADO E MOUSE</span>
                    </button>
                    <button
                      id="world_cfg_device_mobile"
                      onClick={() => {
                        soundFX.playSelect();
                        setDeviceMode('mobile');
                      }}
                      className={`min-h-[44px] px-4 py-2 rounded font-black uppercase border shadow-[inset_0_0_0_1px_#000] cursor-pointer active:scale-95 transition-all flex items-center justify-center gap-2 ${
                        deviceMode === 'mobile'
                          ? 'bg-cyan-500 text-slate-950 border-cyan-200 shadow-[0_0_10px_rgba(6,182,212,0.6)]'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-600'
                      }`}
                    >
                      <span>{deviceMode === 'mobile' ? '►' : ''}</span>
                      <span>CELULAR - TOUCH E D-PAD</span>
                    </button>
                  </div>
                </div>

                {/* BGM Config Card */}
                <div 
                  className="rounded-lg border-[3px] border-slate-200 p-3 md:p-4 shadow-[inset_0_0_0_2px_#000,0_4px_6px_rgba(0,0,0,0.5)] flex flex-col gap-3"
                  style={{ background: 'linear-gradient(to bottom, #1e3a8a 0%, #000000 100%)' }}
                >
                  <div className="flex justify-between items-center gap-2">
                    <div>
                      <div className={`text-white font-black ${isMobile ? 'text-[22px] leading-[18px]' : 'text-base sm:text-xl md:text-2xl'}`}>MÚSICA DE FUNDO - BGM</div>
                      {!isMobile && (
                        <div className="text-[11px] md:text-sm text-slate-300 font-normal">Trilhas de Prólogo, Overworld, Batalha e Vitória</div>
                      )}
                    </div>
                    <span className={`text-cyan-300 font-bold shrink-0 ${isMobile ? 'text-[18px]' : 'text-xs sm:text-sm md:text-base'}`}>
                      {bgmActive ? `VOLUME: ${Math.round(bgmVolume * 100)}` : 'MUDO'}
                    </span>
                  </div>

                  {/* BGM Slider */}
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleBgmVolumeChange(bgmVolume - 0.1)}
                      className={`px-3 py-1 bg-slate-800 hover:bg-slate-700 text-yellow-300 rounded border border-slate-600 font-bold cursor-pointer ${
                        isMobile ? 'min-w-[44px] min-h-[44px] text-[22px]' : 'min-w-[40px] min-h-[40px] text-base'
                      }`}
                    >
                      -
                    </button>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={bgmActive ? bgmVolume : 0}
                      onChange={(e) => handleBgmVolumeChange(parseFloat(e.target.value))}
                      className="w-full accent-yellow-400 cursor-pointer h-2 bg-slate-700 rounded-lg"
                    />
                    <button
                      onClick={() => handleBgmVolumeChange(bgmVolume + 0.1)}
                      className={`px-3 py-1 bg-slate-800 hover:bg-slate-700 text-yellow-300 rounded border border-slate-600 font-bold cursor-pointer ${
                        isMobile ? 'min-w-[44px] min-h-[44px] text-[22px]' : 'min-w-[40px] min-h-[40px] text-base'
                      }`}
                    >
                      +
                    </button>
                  </div>

                  {/* Presets and Toggle */}
                  <div className={`flex flex-wrap items-center gap-2 ${isMobile ? 'text-[20px]' : 'text-xs md:text-sm'}`}>
                    <button
                      onClick={() => {
                        const next = bgm.toggle();
                        setBgmActive(next);
                        if (soundFX.enabled) soundFX.playSelect();
                      }}
                      className={`min-h-[44px] px-4 py-1.5 rounded font-black uppercase border shadow-[inset_0_0_0_1px_#000] cursor-pointer active:scale-95 transition-all ${
                        bgmActive 
                          ? 'bg-green-600 text-white border-green-300 shadow-[0_0_10px_rgba(34,197,94,0.8)]' 
                          : 'bg-red-800 text-slate-300 border-red-500'
                      }`}
                    >
                      {bgmActive ? 'LIGADO' : 'MUDO'}
                    </button>
                    {[0.25, 0.50, 0.75, 1.0].map((preset) => (
                      <button
                        key={`world_bgm_preset_${preset}`}
                        onClick={() => handleBgmVolumeChange(preset)}
                        className={`min-h-[44px] px-3 py-1 rounded border cursor-pointer ${
                          bgmActive && Math.abs(bgmVolume - preset) < 0.04
                            ? 'bg-yellow-500 text-slate-950 font-black border-yellow-300'
                            : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-600'
                        }`}
                      >
                        {Math.round(preset * 100)}
                      </button>
                    ))}
                  </div>

                  {/* Music Style Selector: Original vs 16-bit SNES */}
                  <div className="pt-3 border-t border-slate-700/80">
                    <div className="flex justify-between items-center mb-2">
                      <span className={`text-yellow-300 font-black ${isMobile ? 'text-[20px]' : 'text-xs sm:text-sm md:text-base'}`}>ESTILO DA TRILHA SONORA</span>
                      <span className={`text-cyan-300 font-bold ${isMobile ? 'text-[18px]' : 'text-xs md:text-sm'}`}>
                        {musicStyle === '16bit' ? '16-BIT SNES' : 'ORIGINAL'}
                      </span>
                    </div>
                    <div className={`grid grid-cols-1 sm:grid-cols-2 gap-2 ${isMobile ? 'text-[20px]' : 'text-xs md:text-sm'}`}>
                      <button
                        id="world_cfg_music_original"
                        onClick={() => handleSetMusicStyle('original')}
                        className={`min-h-[44px] px-4 py-2 rounded font-black uppercase border shadow-[inset_0_0_0_1px_#000] cursor-pointer active:scale-95 transition-all flex items-center gap-2 ${
                          musicStyle === 'original'
                            ? 'bg-yellow-500 text-slate-950 border-yellow-200 shadow-[0_0_10px_rgba(234,179,8,0.6)]'
                            : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-600'
                        }`}
                      >
                        <span>{musicStyle === 'original' ? '►' : ''}</span>
                        <span>ORIGINAL - PIXEL REMASTER</span>
                      </button>
                      <button
                        id="world_cfg_music_16bit"
                        onClick={() => handleSetMusicStyle('16bit')}
                        className={`min-h-[44px] px-4 py-2 rounded font-black uppercase border shadow-[inset_0_0_0_1px_#000] cursor-pointer active:scale-95 transition-all flex items-center gap-2 ${
                          musicStyle === '16bit'
                            ? 'bg-yellow-500 text-slate-950 border-yellow-200 shadow-[0_0_10px_rgba(234,179,8,0.6)]'
                            : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-600'
                        }`}
                      >
                        <span>{musicStyle === '16bit' ? '►' : ''}</span>
                        <span>CLÁSSICO 16-BIT SNES</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* SFX Config Card */}
                <div 
                  className="rounded-lg border-[3px] border-slate-200 p-3 md:p-4 shadow-[inset_0_0_0_2px_#000,0_4px_6px_rgba(0,0,0,0.5)] flex flex-col gap-3"
                  style={{ background: 'linear-gradient(to bottom, #1e3a8a 0%, #000000 100%)' }}
                >
                  <div className="flex justify-between items-center gap-2">
                    <div>
                      <div className={`text-white font-black ${isMobile ? 'text-[22px] leading-[18px]' : 'text-base sm:text-xl md:text-2xl'}`}>EFEITOS SONOROS 16-BIT</div>
                      {!isMobile && (
                        <div className="text-[11px] md:text-sm text-slate-300 font-normal">Sons de menu, espadas, socos, magias e batalha</div>
                      )}
                    </div>
                    <span className={`text-cyan-300 font-bold shrink-0 ${isMobile ? 'text-[18px]' : 'text-xs sm:text-sm md:text-base'}`}>
                      {sfxActive ? `VOLUME: ${Math.round(sfxVolume * 100)}` : 'MUDO'}
                    </span>
                  </div>

                  {/* SFX Slider */}
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleSfxVolumeChange(sfxVolume - 0.1)}
                      className={`px-3 py-1 bg-slate-800 hover:bg-slate-700 text-yellow-300 rounded border border-slate-600 font-bold cursor-pointer ${
                        isMobile ? 'min-w-[44px] min-h-[44px] text-[22px]' : 'min-w-[40px] min-h-[40px] text-base'
                      }`}
                    >
                      -
                    </button>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={sfxActive ? sfxVolume : 0}
                      onChange={(e) => handleSfxVolumeChange(parseFloat(e.target.value))}
                      className="w-full accent-yellow-400 cursor-pointer h-2 bg-slate-700 rounded-lg"
                    />
                    <button
                      onClick={() => handleSfxVolumeChange(sfxVolume + 0.1)}
                      className={`px-3 py-1 bg-slate-800 hover:bg-slate-700 text-yellow-300 rounded border border-slate-600 font-bold cursor-pointer ${
                        isMobile ? 'min-w-[44px] min-h-[44px] text-[22px]' : 'min-w-[40px] min-h-[40px] text-base'
                      }`}
                    >
                      +
                    </button>
                  </div>

                  {/* Presets and Toggle */}
                  <div className={`flex flex-wrap items-center gap-2 ${isMobile ? 'text-[20px]' : 'text-xs md:text-sm'}`}>
                    <button
                      onClick={() => {
                        soundFX.enabled = !soundFX.enabled;
                        setSfxActive(soundFX.enabled);
                        if (soundFX.enabled) soundFX.playSelect();
                      }}
                      className={`min-h-[44px] px-4 py-1.5 rounded font-black uppercase border shadow-[inset_0_0_0_1px_#000] cursor-pointer active:scale-95 transition-all ${
                        sfxActive 
                          ? 'bg-green-600 text-white border-green-300 shadow-[0_0_10px_rgba(34,197,94,0.8)]' 
                          : 'bg-red-800 text-slate-300 border-red-500'
                      }`}
                    >
                      {sfxActive ? 'LIGADO' : 'MUDO'}
                    </button>
                    {[0.25, 0.50, 0.75, 1.0].map((preset) => (
                      <button
                        key={`world_sfx_preset_${preset}`}
                        onClick={() => handleSfxVolumeChange(preset)}
                        className={`min-h-[44px] px-3 py-1 rounded border cursor-pointer ${
                          sfxActive && Math.abs(sfxVolume - preset) < 0.04
                            ? 'bg-yellow-500 text-slate-950 font-black border-yellow-300'
                            : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-600'
                        }`}
                      >
                        {Math.round(preset * 100)}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Random Encounters Config Card */}
                <div
                  className="rounded-lg border-[3px] border-slate-200 p-3 md:p-4 shadow-[inset_0_0_0_2px_#000,0_4px_6px_rgba(0,0,0,0.5)] flex flex-col gap-3"
                  style={{ background: 'linear-gradient(to bottom, #1e3a8a 0%, #000000 100%)' }}
                >
                  <div className="flex justify-between items-center gap-3">
                    <div>
                      <div className={`text-white font-black ${isMobile ? 'text-[22px] leading-[18px]' : 'text-base sm:text-xl md:text-2xl'}`}>ENCONTROS ALEATÓRIOS</div>
                      <div className={`text-slate-300 font-normal ${isMobile ? 'text-[18px] leading-[16px] mt-1' : 'text-[11px] md:text-sm'}`}>
                        Desativa batalhas aleatórias no mapa múndi e masmorras. Sub-chefes e chefes continuam ativos.
                      </div>
                    </div>
                    <span className={`font-bold shrink-0 ${isMobile ? 'text-[18px]' : 'text-xs sm:text-sm md:text-base'} ${localRandomEncounters ? 'text-cyan-300' : 'text-amber-300'}`}>
                      {localRandomEncounters ? 'ATIVO' : 'SÓ CHEFES'}
                    </span>
                  </div>

                  <div className={`flex flex-wrap items-center gap-2 ${isMobile ? 'text-[20px]' : 'text-xs md:text-sm'}`}>
                    <button
                      id="world_cfg_encounters_on"
                      onClick={() => handleSetRandomEncounters(true)}
                      className={`min-h-[44px] px-4 py-1.5 rounded font-black uppercase border shadow-[inset_0_0_0_1px_#000] cursor-pointer active:scale-95 transition-all ${
                        localRandomEncounters
                          ? 'bg-green-600 text-white border-green-300 shadow-[0_0_10px_rgba(34,197,94,0.8)]'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-600'
                      }`}
                    >
                      LIGADO - TODOS OS INIMIGOS
                    </button>
                    <button
                      id="world_cfg_encounters_off"
                      onClick={() => handleSetRandomEncounters(false)}
                      className={`min-h-[44px] px-4 py-1.5 rounded font-black uppercase border shadow-[inset_0_0_0_1px_#000] cursor-pointer active:scale-95 transition-all ${
                        !localRandomEncounters
                          ? 'bg-amber-600 text-white border-amber-300 shadow-[0_0_10px_rgba(245,158,11,0.8)]'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-600'
                      }`}
                    >
                      DESLIGADO - SÓ SUB-CHEFES E CHEFES
                    </button>
                  </div>
                </div>

                {/* Instant Text Config Card */}
                <div
                  className="rounded-lg border-[3px] border-slate-200 p-3 md:p-4 shadow-[inset_0_0_0_2px_#000,0_4px_6px_rgba(0,0,0,0.5)] flex flex-col gap-3"
                  style={{ background: 'linear-gradient(to bottom, #1e3a8a 0%, #000000 100%)' }}
                >
                  <div className="flex justify-between items-center gap-3">
                    <div>
                      <div className={`text-white font-black ${isMobile ? 'text-[22px] leading-[18px]' : 'text-base sm:text-xl md:text-2xl'}`}>TEXTOS INSTANTÂNEOS</div>
                      <div className={`text-slate-300 font-normal ${isMobile ? 'text-[18px] leading-[16px] mt-1' : 'text-[11px] md:text-sm'}`}>
                        Define se os diálogos aparecem aos poucos ou de uma vez.
                      </div>
                    </div>
                    <span className={`font-bold shrink-0 ${isMobile ? 'text-[18px]' : 'text-xs sm:text-sm md:text-base'} ${instantText ? 'text-cyan-300' : 'text-amber-300'}`}>
                      {instantText ? 'LIGADO' : 'GRADUAL'}
                    </span>
                  </div>

                  <div className={`flex flex-wrap items-center gap-2 ${isMobile ? 'text-[20px]' : 'text-xs md:text-sm'}`}>
                    <button
                      id="world_cfg_instant_text_off"
                      onClick={() => handleSetInstantText(false)}
                      className={`min-h-[44px] px-4 py-1.5 rounded font-black uppercase border shadow-[inset_0_0_0_1px_#000] cursor-pointer active:scale-95 transition-all ${
                        !instantText
                          ? 'bg-amber-600 text-white border-amber-300 shadow-[0_0_10px_rgba(245,158,11,0.8)]'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-600'
                      }`}
                    >
                      DESLIGADO - TEXTO GRADUAL
                    </button>
                    <button
                      id="world_cfg_instant_text_on"
                      onClick={() => handleSetInstantText(true)}
                      className={`min-h-[44px] px-4 py-1.5 rounded font-black uppercase border shadow-[inset_0_0_0_1px_#000] cursor-pointer active:scale-95 transition-all ${
                        instantText
                          ? 'bg-green-600 text-white border-green-300 shadow-[0_0_10px_rgba(34,197,94,0.8)]'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-600'
                      }`}
                    >
                      LIGADO - INSTANTÂNEO
                    </button>
                  </div>
                </div>

                {/* Hotkeys / Controls Info */}
                <div 
                  className="rounded-lg border-[3px] border-slate-200 p-3 md:p-4 shadow-[inset_0_0_0_2px_#000,0_4px_6px_rgba(0,0,0,0.5)] flex justify-between items-center gap-3"
                  style={{ background: 'linear-gradient(to bottom, #1e3a8a 0%, #000000 100%)' }}
                >
                  <div>
                    <div className={`text-white font-black ${isMobile ? 'text-[22px] leading-[18px]' : 'text-base sm:text-xl md:text-2xl'}`}>
                      {isMobile ? 'CONTROLES DE TOQUE' : 'TECLAS DE ATALHO'}
                    </div>
                    <div className={`text-slate-300 font-normal ${isMobile ? 'text-[18px] leading-[16px] mt-1' : 'text-[11px] md:text-sm'}`}>
                      {isMobile
                        ? 'Use o D-Pad na tela ou toque no mapa para andar e interagir. Botão MENU abre esta janela.'
                        : 'WASD ou Setas para mover. M para abrir este menu.'}
                    </div>
                  </div>
                  <span className={`text-yellow-400 font-mono font-black shrink-0 ${isMobile ? 'text-[22px]' : 'text-lg sm:text-2xl'}`}>
                    {isMobile ? 'TOUCH' : 'M'}
                  </span>
                </div>

                {/* Return to Title Screen Card */}
                <div 
                  className="rounded-lg border-[3px] border-slate-200 p-3 md:p-4 shadow-[inset_0_0_0_2px_#000,0_4px_6px_rgba(0,0,0,0.5)] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3"
                  style={{ background: 'linear-gradient(to bottom, #1e3a8a 0%, #000000 100%)' }}
                >
                  <div>
                    <div className={`text-white font-black ${isMobile ? 'text-[22px] leading-[18px]' : 'text-base sm:text-xl md:text-2xl'}`}>
                      VOLTAR PARA A TELA INICIAL
                    </div>
                    <div className={`text-slate-300 font-normal ${isMobile ? 'text-[18px] leading-[16px] mt-1' : 'text-[11px] md:text-sm'}`}>
                      Retorna para o menu principal do jogo. Lembre-se de salvar antes de sair.
                    </div>
                  </div>
                  <button
                    id="world_cfg_return_title"
                    onClick={() => {
                      soundFX.playSelect();
                      setIsConfirmTitleModalOpen(true);
                    }}
                    className={`min-h-[46px] px-4 py-2 bg-red-800 hover:bg-red-700 active:bg-red-900 text-white rounded border border-red-400 font-black uppercase tracking-wider shadow cursor-pointer transition-colors flex items-center gap-2 shrink-0 ${
                      isMobile ? 'w-full justify-center text-[22px]' : ''
                    }`}
                  >
                    <FF6ActionIcon type="escape" size={16} />
                    <span>SAIR DO JOGO</span>
                  </button>
                </div>
              </div>
            )}

          </div>
        )}

      {/* 3-Slot Save Screen Modal */}
      {isSaveSlotModalOpen && (
        <SaveSlotModal
          mode="SAVE"
          onSelectSlot={(slotId) => {
            setIsSaveSlotModalOpen(false);
            onSave(slotId);
            soundFX.playSave();
            setFeedbackMessage(`Jogo salvo no Slot ${slotId}!`);
            setTimeout(() => setFeedbackMessage(null), 2500);
          }}
          onClose={() => setIsSaveSlotModalOpen(false)}
        />
      )}

      {/* Confirmation Modal to Return to Title */}
      {isConfirmTitleModalOpen && (
        <div
          id="ff6_confirm_exit_modal"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm select-none"
        >
          <div
            className="w-full max-w-md rounded-lg border-[3px] border-[#cbd5e1] p-4 md:p-6 shadow-[inset_0_0_0_2px_#050518,0_10px_25px_rgba(0,0,0,0.9)] flex flex-col gap-4 text-center font-mono"
            style={{
              background: 'linear-gradient(to bottom, #4354c7 0%, #28348a 35%, #121856 70%, #030424 100%)',
            }}
          >
            <div className={`flex items-center justify-center gap-2 text-yellow-300 font-black tracking-wider uppercase ${
              isMobile ? 'text-[24px] leading-[20px]' : 'text-lg sm:text-xl'
            }`}>
              <FF6ActionIcon type="escape" size={22} />
              <span>VOLTAR PARA A TELA INICIAL?</span>
            </div>

            <div className={`text-slate-200 leading-relaxed border-y border-white/20 py-3 font-bold ${
              isMobile ? 'text-[20px] leading-[18px]' : 'text-xs sm:text-sm'
            }`}>
              Atenção: qualquer progresso não salvo no menu de save será perdido ao retornar para a tela de início.
            </div>

            <div className="flex items-center justify-center gap-3">
              <button
                id="ff6_confirm_exit_yes"
                onClick={() => {
                  soundFX.playSelect();
                  setIsConfirmTitleModalOpen(false);
                  onReturnToTitle?.();
                }}
                className={`flex-1 px-4 py-2 bg-red-700 hover:bg-red-600 active:bg-red-800 text-white font-black rounded border-2 border-red-300 uppercase shadow-lg transition-all cursor-pointer ${
                  isMobile ? 'min-h-[48px] text-[22px] leading-[18px]' : 'min-h-[44px] text-xs sm:text-sm'
                }`}
              >
                SIM - SAIR DO JOGO
              </button>
              <button
                id="ff6_confirm_exit_no"
                onClick={() => {
                  soundFX.playCancel();
                  setIsConfirmTitleModalOpen(false);
                }}
                className={`flex-1 px-4 py-2 bg-slate-800 hover:bg-slate-700 active:bg-slate-900 text-yellow-400 font-black rounded border-2 border-slate-500 uppercase shadow-lg transition-all cursor-pointer ${
                  isMobile ? 'min-h-[48px] text-[22px] leading-[18px]' : 'min-h-[44px] text-xs sm:text-sm'
                }`}
              >
                NÃO - CONTINUAR
              </button>
            </div>
          </div>
        </div>
      )}

      </div>
    </div>
  );
};
