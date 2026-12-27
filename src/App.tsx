import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GameState, GamePhase, Player, Enemy, CombatUnit, EnemyType, MapId, Hero, Cutscene, Weapon, EquipmentItem, HeroEquipment, MoveStepResult, CombatTerrainContext } from './types';
import { GameStateProvider } from './context/GameStateContext';
import { MAPS, WEAPONS, ITEMS, ENEMY_TEMPLATES, BOSS, GET_DUNGEON_BOSS, getDungeonMiniBoss, generateCombatEnemies, CHESTS_DATA, CUTSCENES_DATA, normalizeItem, canAccessSecretRift } from './constants';
import { findStairTransition, isDungeonBossFloor, isDungeonMiniBossFloor, getDungeonEntranceSpawn, getDungeonSafeFloorSpawn, getDungeonExtraBosses, PASSAGEM_CAVE_GUARDS, CHAOS_PHASE2_POSSESSED_KING, SECRET_RIFT_BOSS, SECRET_RIFT_HEROES } from './data/dungeons';
import { isPeacefulFestivalBlocking } from './data/peacefulWorld';
import { Exploration } from './components/Exploration';
import { Combat } from './components/Combat';
import { Shop } from './components/Shop';
import { CharacterCreation } from './components/CharacterCreation';
import { WorldMenu } from './components/WorldMenu';
import { TitleSettingsModal } from './components/TitleSettingsModal';
import { TitleScreen } from './components/TitleScreen';
import { DevTestRoom, DevPartyPreset } from './components/DevTestRoom';
import { CutsceneDialog } from './components/CutsceneDialog';
import { TreasureModal } from './components/TreasureModal';
import { PrologueIntro } from './components/PrologueIntro';
import { CreditsScreen } from './components/CreditsScreen';
import { TownDialogModal } from './components/TownDialogModal';
import { PreludeGuardModal } from './components/PreludeGuardModal';
import { ToolsmithModal } from './components/ToolsmithModal';
import { InnModal } from './components/InnModal';
import { BoatModal, BoatPortId, Destination } from './components/BoatModal';
import { ClerkMenuModal, ClerkEstablishmentType } from './components/ClerkMenuModal';
import { LoadingScreen } from './components/LoadingScreen';
import { DeviceSelectModal } from './components/DeviceSelectModal';
import { MapTransitionOverlay, MAP_TITLES } from './components/MapTransitionOverlay';
import { DeviceModeProvider, useDeviceMode } from './context/DeviceModeContext';
import { TOWNS_CONFIG, TownNPC, getTownBuildingAt, getTownBuildingByDoorstep, getTownBuildingByInterior, getTownEntranceSpawn, getInteriorEntranceSpawn, getTownSafeSpawn } from './data/townData';
import { soundFX, bgm } from './utils/audio';
import { initGamepadAndTvInput } from './utils/gamepadTvInput';
import { hasAnySave, hasSaveSlot, loadSlotData, saveGameToSlot, deleteSaveSlot, clearAllGameSaves, isLifyeModeUnlocked, unlockLifyeMode } from './utils/saveSystem';
import { applyEquipmentToHero, getDefaultHeroEquipment, STARTER_EQUIPMENT_CATALOG, getMpGainPerLevel, getPromotionMpBonus, CLASS_STARTER_BASE_STATS, getClassLevelGrowth, getClassPromotionBonus, getWeaponShopPrice } from './utils/equipmentData';
import { adaptCutsceneDialogue, getCompanionRecruitMessage } from './utils/dialogueAdapter';
import { canHeroUseTechniques, getHeroMaxSp, filterFieldPersistentDebuffs, SPELLS_CATALOG } from './utils/magicData';
import { formatHeroClassLabel, normKey } from './utils/textFormat';
import { isEnglish } from './utils/languageSettings';
import { localizeCutscene } from './i18n/translator';
import { AchievementToast } from './components/AchievementToast';
import { AchievementsModal } from './components/AchievementsModal';
import {
  AchievementDefinition,
  AchievementId,
  recordChaosFormDefeated,
  recordEquipmentPurchased,
  recordSpellPurchased,
  recordWeaponPurchased,
  subscribeAchievements,
  unlockAchievement,
  unlockAchievementsBatch,
} from './utils/achievements';

const isLifyeModePlayer = (p?: Player | null): boolean => {
  if (!p) return false;
  return Boolean(
    p.lifyeMode ||
    p.storyFlags?.['lifye_mode'] ||
    (p.party?.length === 1 && (p.party?.[0]?.heroClass === 'Lifye' || p.party?.[0]?.heroClass === 'Lifye Despertada'))
  );
};

export const promotePartyClasses = (party: Hero[]): Hero[] => {
  return party.map(h => {
    const currentClass = h.heroClass;
    const isLifyeHero = currentClass === 'Lifye' || currentClass === 'Lifye Despertada';
    let newClass = currentClass;
    if (currentClass === 'Lifye') {
      newClass = 'Lifye Despertada';
    } else if (!isLifyeHero) {
      if (currentClass === 'Guerreiro') newClass = 'Cavaleiro';
      else if (currentClass === 'Ladrao') newClass = 'Ninja';
      else if (currentClass === 'Monge') newClass = 'Mestre';
      else if (currentClass === 'Mago Branco') newClass = 'Mago Branco Superior';
      else if (currentClass === 'Mago Negro') newClass = 'Mago Negro Superior';
      else if (currentClass === 'Mago Vermelho') newClass = 'Mago Vermelho Superior';
      else if (currentClass === 'Cavalheiro') newClass = 'Cavaleiro';
      else if (currentClass === 'Arqueiro') newClass = 'Ninja';
      else if (currentClass === 'Lutador') newClass = 'Mestre';
      else if (currentClass === 'Mago') newClass = 'Mago Negro Superior';
      else if (currentClass === 'Alquimista') newClass = 'Mago Vermelho Superior';
    }

    const promoBonus = getClassPromotionBonus(newClass);
    const newMov = isLifyeHero ? 6 : ((newClass === 'Ninja' || newClass === 'Mestre') ? 4 : 3);

    const existingBase = h.baseStats || h.stats;
    const updatedBaseStats = {
      ...existingBase,
      maxHp: (existingBase.maxHp || h.stats.maxHp || 100) + promoBonus.hp,
      maxMp: isLifyeHero ? 0 : ((existingBase.maxMp || h.stats.maxMp || 30) + promoBonus.mp),
      hp: (existingBase.maxHp || h.stats.maxHp || 100) + promoBonus.hp,
      mp: isLifyeHero ? 0 : ((existingBase.maxMp || h.stats.maxMp || 30) + promoBonus.mp),
      for: (existingBase.for || h.stats.for || 16) + promoBonus.vigor,
      vigor: (existingBase.vigor || h.stats.vigor || 16) + promoBonus.vigor,
      int: isLifyeHero ? 0 : ((existingBase.int || h.stats.int || 12) + promoBonus.magPwr),
      magPwr: isLifyeHero ? 0 : ((existingBase.magPwr || h.stats.magPwr || 12) + promoBonus.magPwr),
      def: (existingBase.def || h.stats.def || 14) + promoBonus.def,
      magDef: (existingBase.magDef || h.stats.magDef || 12) + promoBonus.magDef,
      vel: (existingBase.vel || h.stats.vel || 10) + promoBonus.vel,
      batPwr: (existingBase.batPwr || h.stats.batPwr || 20) + promoBonus.batPwr,
      mBlock: (existingBase.mBlock || h.stats.mBlock || 8) + promoBonus.mBlock,
      evasion: isLifyeHero ? Math.max(existingBase.evasion || 15, 22) : existingBase.evasion,
      mov: newMov
    };

    let updatedMagics = isLifyeHero ? [] : (h.magics ? [...h.magics] : []);
    let updatedSkills = isLifyeHero ? [] : (h.skills ? [...h.skills] : []);
    if (!isLifyeHero && (newClass === 'Cavaleiro' || newClass === 'Cavalheiro') && !updatedMagics.includes('cura')) {
      updatedMagics.push('cura');
      if (!updatedSkills.includes('cura')) updatedSkills.push('cura');
    } else if (!isLifyeHero && (newClass === 'Ninja' || newClass === 'Arqueiro') && !updatedMagics.includes('fogo')) {
      updatedMagics.push('fogo');
      if (!updatedSkills.includes('fogo')) updatedSkills.push('fogo');
    }

    let updatedWeapon = h.weapon;
    let updatedEquipment = h.equipment;
    if (currentClass === 'Lifye') {
      updatedWeapon = {
        id: 'w_duas_submetralhadoras',
        name: 'Duas Submetralhadoras',
        type: 'ranged',
        range: 4,
        damage: 24,
      };
      const awakenedDefaults = getDefaultHeroEquipment({ ...h, heroClass: 'Lifye Despertada', equipment: undefined });
      const prevEq = h.equipment;
      updatedEquipment = {
        rHand: !prevEq?.rHand || prevEq.rHand.id.startsWith('starter_') ? awakenedDefaults.rHand : prevEq.rHand,
        lHand: !prevEq?.lHand || prevEq.lHand.id.startsWith('starter_') ? awakenedDefaults.lHand : prevEq.lHand,
        head: !prevEq?.head || prevEq.head.id.startsWith('starter_') ? awakenedDefaults.head : prevEq.head,
        body: !prevEq?.body || prevEq.body.id.startsWith('starter_') ? awakenedDefaults.body : prevEq.body,
      };
    }

    const promotedHero: Hero = {
      ...h,
      heroClass: newClass,
      baseStats: updatedBaseStats,
      magics: updatedMagics,
      skills: updatedSkills,
      weapon: updatedWeapon,
      equipment: updatedEquipment,
      stats: {
        ...h.stats,
        hp: updatedBaseStats.maxHp,
        maxHp: updatedBaseStats.maxHp,
        mp: updatedBaseStats.maxMp,
        maxMp: updatedBaseStats.maxMp,
        for: updatedBaseStats.for,
        vigor: updatedBaseStats.vigor,
        int: updatedBaseStats.int,
        magPwr: updatedBaseStats.magPwr,
        def: updatedBaseStats.def,
        magDef: updatedBaseStats.magDef,
        vel: updatedBaseStats.vel,
        batPwr: updatedBaseStats.batPwr,
        mBlock: updatedBaseStats.mBlock,
        evasion: updatedBaseStats.evasion,
        mov: updatedBaseStats.mov
      }
    };

    return applyEquipmentToHero(promotedHero);
  });
};

function AppContent() {
  const { deviceMode, suggestedMode, setDeviceMode } = useDeviceMode();
  const [gameState, setGameState] = useState<GameState>('LOADING');
  const stepsSinceEncounter = useRef(0);
  const forestExitFadedRef = useRef(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isTitleSettingsOpen, setIsTitleSettingsOpen] = useState(false);
  const [isAchievementsModalOpen, setIsAchievementsModalOpen] = useState(false);
  const [achievementToastQueue, setAchievementToastQueue] = useState<AchievementDefinition[]>([]);
  const [isDevRoomOpen, setIsDevRoomOpen] = useState(false);
  const [devPartyPreset, setDevPartyPreset] = useState<DevPartyPreset>('lv25');
  const [isDevTestSession, setIsDevTestSession] = useState(false);
  const isDevTestSessionRef = useRef(false);
  const devPreviewModeRef = useRef<'NONE' | 'CUTSCENE' | 'COMBAT' | 'PROLOGUE' | 'CREDITS' | 'CHAR_CREATION' | 'GAME_OVER' | 'MAP'>('NONE');
  const [devLifyeUnlockedState, setDevLifyeUnlockedState] = useState<boolean>(() => isLifyeModeUnlocked());
  const [randomEncountersEnabled, setRandomEncountersEnabled] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('eldoria_random_encounters') !== 'false';
    }
    return true;
  });
  const randomEncountersRef = useRef<boolean>(randomEncountersEnabled);
  const handleToggleRandomEncounters = (enabled: boolean) => {
    setRandomEncountersEnabled(enabled);
    randomEncountersRef.current = enabled;
    if (typeof window !== 'undefined') {
      localStorage.setItem('eldoria_random_encounters', String(enabled));
    }
    if (!enabled) {
      stepsSinceEncounter.current = 0;
    }
  };
  const [activeSlotId, setActiveSlotId] = useState<number>(1);
  const [hasSave, setHasSave] = useState(() => {
    if (typeof window !== 'undefined') {
      const currentVersion = 'v3_enhanced_level_and_class_skills';
      const storedVersion = localStorage.getItem('eldoria_progression_version');
      if (storedVersion !== currentVersion) {
        deleteSaveSlot(1);
        deleteSaveSlot(2);
        deleteSaveSlot(3);
        localStorage.removeItem('eldoria_save');
        localStorage.setItem('eldoria_progression_version', currentVersion);
        return false;
      }
    }
    return hasAnySave();
  });
  const [totalSteps, setTotalSteps] = useState(0);
  const [playTimeSeconds, setPlayTimeSeconds] = useState(0);
  
  // Cutscene and Treasure Modal states
  const [activeCutscene, setActiveCutscene] = useState<Cutscene | null>(null);
  const [cutsceneStepIndex, setCutsceneStepIndex] = useState<number>(0);
  const [dialogPositionHint, setDialogPositionHint] = useState<'top' | 'bottom'>('bottom');
  const [treasureModal, setTreasureModal] = useState<{ title: string; message: string } | null>(null);
  const [fieldToast, setFieldToast] = useState<{ title: string; text: string } | null>(null);
  const fieldToastTimerRef = useRef<number | null>(null);

  const showFieldToast = (title: string, text: string) => {
    if (fieldToastTimerRef.current !== null) {
      window.clearTimeout(fieldToastTimerRef.current);
    }
    setFieldToast({ title, text });
    fieldToastTimerRef.current = window.setTimeout(() => {
      setFieldToast(null);
      fieldToastTimerRef.current = null;
    }, 3400);
  };

  useEffect(() => {
    return subscribeAchievements((newlyUnlocked) => {
      if (newlyUnlocked.length > 0) {
        setAchievementToastQueue(prev => [...prev, ...newlyUnlocked]);
      }
    });
  }, []);

  useEffect(() => {
    return initGamepadAndTvInput({
      onFirstInput: () => {
        soundFX.unlockAudio();
        bgm.unlockAudio();
      },
    });
  }, []);

  const handleConsumeAchievementToast = useCallback(() => {
    setAchievementToastQueue(prev => prev.slice(1));
  }, []);

  const maybeUnlockAchievement = (id: AchievementId) => {
    if (isDevTestSessionRef.current) return;
    unlockAchievement(id);
  };

  const maybeUnlockAchievementsBatch = (ids: AchievementId[]) => {
    if (isDevTestSessionRef.current) return;
    unlockAchievementsBatch(ids);
  };

  const markDialogueSkipped = () => {
    if (isDevTestSessionRef.current) return;
    setPlayer(prev => {
      if (prev.storyFlags?.['skipped_dialogue_or_cutscene']) return prev;
      const next: Player = {
        ...prev,
        storyFlags: {
          ...(prev.storyFlags || {}),
          skipped_dialogue_or_cutscene: true,
        },
      };
      playerRef.current = next;
      return next;
    });
  };

  const openPreludeGuardWarning = (targetPlayer?: Player) => {
    const p = targetPlayer || playerRef.current;
    if (!p?.storyFlags?.['cornelia_arrival'] && !p?.storyFlags?.['cornelia_castle_audience']) {
      maybeUnlockAchievement('guard_before_cornelia');
    }
    setPreludeGuardStep('WARN');
  };

  // Map Transition State
  const [transitionInfo, setTransitionInfo] = useState<{ isVisible: boolean; label?: string; subtitle?: string }>({ isVisible: false });
  const isTransitioningRef = useRef(false);
  const lastBridgeWarnRef = useRef<number>(0);

  // Town interaction states
  const [activeTownNpc, setActiveTownNpc] = useState<TownNPC | null>(null);
  const [preludeGuardStep, setPreludeGuardStep] = useState<'NONE' | 'WARN' | 'ESCORT'>('NONE');
  const [isToolsmithOpen, setIsToolsmithOpen] = useState(false);
  const [isInnOpen, setIsInnOpen] = useState(false);
  const [currentTownId, setCurrentTownId] = useState<string>('TOWN_CORNELIA');

  // Clerk Action Modal State
  const [clerkModal, setClerkModal] = useState<{
    isOpen: boolean;
    establishmentType: ClerkEstablishmentType;
    townName: string;
    establishmentName: string;
    clerk: TownNPC;
    shopItems?: any[];
    toolsmithWeapons?: Weapon[];
    toolsmithEquipment?: EquipmentItem[];
    innCost?: number;
  } | null>(null);

  // Sea Travel Boat State
  const [boatModal, setBoatModal] = useState<{ isOpen: boolean; currentPort: BoatPortId; captainName: string } | null>(null);

  const [scale, setScale] = useState(1);
  useEffect(() => {
    const handleResize = () => {
      const scaleX = window.innerWidth / 1280;
      const scaleY = window.innerHeight / 720;
      setScale(Math.min(scaleX, scaleY));
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Timer tick for playtime
  useEffect(() => {
    const timer = setInterval(() => {
      setPlayTimeSeconds(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const saveGame = (customPlayer?: Player, customMapId?: MapId, targetSlotId?: number) => {
    const slot = targetSlotId || activeSlotId || 1;
    setActiveSlotId(slot);
    const p = customPlayer || player;
    const m = customMapId || mapId;
    saveGameToSlot(slot, p, m, overworldPos, artifacts, totalSteps, playTimeSeconds);
    setHasSave(true);
    soundFX.playSave();
    setSaveMessage(`Jogo Salvo no Slot ${slot}!`);
    setTimeout(() => setSaveMessage(''), 3000);
  };

  const handleDeleteSave = (slotId?: number) => {
    if (slotId) {
      deleteSaveSlot(slotId);
    } else {
      deleteSaveSlot(1);
      deleteSaveSlot(2);
      deleteSaveSlot(3);
      localStorage.removeItem('eldoria_save');
    }
    setHasSave(hasAnySave());
  };

  const getBaseClassForUnpromoted = (heroClass: string): string => {
    if (heroClass === 'Cavaleiro' || heroClass === 'Cavalheiro') return 'Guerreiro';
    if (heroClass === 'Ninja' || heroClass === 'Arqueiro' || heroClass === 'Inventor') return 'Ladrao';
    if (heroClass === 'Mestre' || heroClass === 'Lutador') return 'Monge';
    if (heroClass === 'Mago Branco Superior') return 'Mago Branco';
    if (heroClass === 'Mago Negro Superior' || heroClass === 'Mago') return 'Mago Negro';
    if (heroClass === 'Mago Vermelho Superior' || heroClass === 'Alquimista') return 'Mago Vermelho';
    if (heroClass === 'Lifye Despertada') return 'Lifye';
    return heroClass;
  };

  const migrateHeroToLatestVersion = (h: Hero, index: number = 0): Hero => {
    const name = h.name && h.name.trim() ? h.name.trim() : `Herói ${index + 1}`;
    const isLifye = h.heroClass === 'Lifye' || h.heroClass === 'Lifye Despertada';
    let magics = h.magics;
    if (isLifye) {
      magics = [];
    } else if (h.level === 1 || !magics) {
      if (h.heroClass === 'Mago Branco' || h.heroClass === 'Mago Branco Superior') {
        magics = ['cura', 'antidoto_magico'];
      } else if (h.heroClass === 'Mago Negro' || h.heroClass === 'Mago Negro Superior') {
        magics = ['fogo', 'gelo', 'trovoada'];
      } else if (h.heroClass === 'Mago Vermelho' || h.heroClass === 'Mago Vermelho Superior') {
        magics = ['fogo', 'cura'];
      } else {
        magics = [];
      }
    } else {
      magics = magics.map(m => (normKey(m) === 'trovao' ? 'trovoada' : m));
    }
    const migratedSkills = isLifye
      ? []
      : (h.skills ? h.skills.map(s => (normKey(s) === 'trovao' ? 'trovoada' : s)) : h.skills);

    const isPromoted = [
      'Cavaleiro', 'Ninja', 'Mestre', 
      'Mago Branco Superior', 'Mago Negro Superior', 'Mago Vermelho Superior',
      'Lifye Despertada'
    ].includes(h.heroClass);

    const starterKey = getBaseClassForUnpromoted(h.heroClass);
    const baseTemplate = CLASS_STARTER_BASE_STATS[starterKey] || CLASS_STARTER_BASE_STATS['Guerreiro'];
    const heroLevel = Math.max(1, h.level || 1);
    const levelsGained = heroLevel - 1;
    const growth = getClassLevelGrowth(h.heroClass);
    const promoBonus = isPromoted ? getClassPromotionBonus(h.heroClass) : { hp: 0, mp: 0, batPwr: 0, vigor: 0, magPwr: 0, def: 0, magDef: 0, vel: 0, mBlock: 0 };

    const targetMaxHp = baseTemplate.maxHp + levelsGained * growth.hp + promoBonus.hp;
    const targetMaxMp = isLifye ? 0 : (baseTemplate.maxMp + levelsGained * growth.mp + promoBonus.mp);

    const newBaseStats = {
      ...(h.baseStats || h.stats || {}),
      hp: targetMaxHp,
      maxHp: targetMaxHp,
      mp: targetMaxMp,
      maxMp: targetMaxMp,
      for: baseTemplate.for + levelsGained * growth.vigor + promoBonus.vigor,
      vigor: baseTemplate.vigor + levelsGained * growth.vigor + promoBonus.vigor,
      int: isLifye ? 0 : (baseTemplate.int + levelsGained * growth.magPwr + promoBonus.magPwr),
      magPwr: isLifye ? 0 : (baseTemplate.magPwr + levelsGained * growth.magPwr + promoBonus.magPwr),
      def: baseTemplate.def + levelsGained * growth.def + promoBonus.def,
      magDef: baseTemplate.magDef + levelsGained * growth.magDef + promoBonus.magDef,
      vel: baseTemplate.vel + levelsGained * growth.vel + promoBonus.vel,
      batPwr: baseTemplate.batPwr + levelsGained * growth.batPwr + promoBonus.batPwr,
      mBlock: baseTemplate.mBlock + levelsGained * growth.mBlock + promoBonus.mBlock,
      sp: 0,
      maxSp: getHeroMaxSp({ heroClass: h.heroClass, level: heroLevel }),
      evasion: isLifye ? (h.baseStats?.evasion ?? (h.heroClass === 'Lifye Despertada' ? 22 : 15)) : (h.baseStats?.evasion ?? baseTemplate.evasion),
      mov: h.heroClass === 'Lifye Despertada'
        ? Math.max(6, h.baseStats?.mov ?? 6)
        : h.heroClass === 'Lifye'
        ? Math.max(4, h.baseStats?.mov ?? 4)
        : (h.heroClass === 'Ladrao' || h.heroClass === 'Ninja' || h.heroClass === 'Monge' || h.heroClass === 'Mestre' ? 4 : 3)
    };

    const heroWithBase: Hero = {
      ...h,
      name,
      magics,
      skills: migratedSkills,
      level: heroLevel,
      baseStats: newBaseStats
    };

    const heroWithEquipment = applyEquipmentToHero(heroWithBase);

    // Preserva rigorosamente os valores exatos de HP, MP e SP salvos
    const preservedHp = h.stats && typeof h.stats.hp === 'number'
      ? Math.max(1, Math.min(heroWithEquipment.stats.maxHp, h.stats.hp))
      : heroWithEquipment.stats.maxHp;
    const preservedMp = h.stats && typeof h.stats.mp === 'number'
      ? Math.max(0, Math.min(heroWithEquipment.stats.maxMp, h.stats.mp))
      : heroWithEquipment.stats.maxMp;
    const maxSpCap = getHeroMaxSp(heroWithEquipment);
    const preservedSp = typeof h.stats?.sp === 'number'
      ? Math.max(0, Math.min(maxSpCap, h.stats.sp))
      : 0;

    return {
      ...heroWithEquipment,
      stats: {
        ...heroWithEquipment.stats,
        hp: preservedHp,
        mp: preservedMp,
        sp: preservedSp,
        maxSp: maxSpCap
      }
    };
  };

  const ensurePartyNames = (party: Hero[]): Hero[] => {
    return party.map((h, i) => migrateHeroToLatestVersion(h, i));
  };

  const loadGame = (slotId: number = 1) => {
    try {
      const parsed = loadSlotData(slotId);
      if (parsed) {
        setActiveSlotId(slotId);
        const validMapId: MapId = MAPS[parsed.mapId] ? parsed.mapId : 'OVERWORLD';
        const currentMap = MAPS[validMapId];
        let posX = Math.round(Number(parsed.player?.x ?? 36));
        let posY = Math.round(Number(parsed.player?.y ?? 96));
        if (!Number.isFinite(posX)) posX = 36;
        if (!Number.isFinite(posY)) posY = 96;

        // Se a posicao salva estiver fora dos limites ou presa em obstaculo, reposiciona com seguranca
        if (!currentMap || posY < 0 || posY >= currentMap.length || posX < 0 || posX >= currentMap[0].length) {
          if (validMapId.startsWith('TOWN_') || validMapId.startsWith('INTERIOR_')) {
            const safeTownSpawn = getTownSafeSpawn(validMapId);
            posX = safeTownSpawn.x;
            posY = safeTownSpawn.y;
          } else if (validMapId.startsWith('DUNGEON_')) {
            const safeFloorSpawn = getDungeonSafeFloorSpawn(validMapId);
            posX = safeFloorSpawn.x;
            posY = safeFloorSpawn.y;
          } else {
            posX = 36;
            posY = 96;
          }
        } else if (validMapId === 'FOREST_PROLOGUE' && (currentMap[posY]?.[posX] === 'T' || currentMap[posY]?.[posX] === 'W' || currentMap[posY]?.[posX] === '~')) {
          posX = 10;
          posY = 12;
        } else if (validMapId === 'OVERWORLD' && (currentMap[posY]?.[posX] === '~' || currentMap[posY]?.[posX] === 'M')) {
          const safeOw = getSafeOverworldReturn({ x: posX, y: posY });
          posX = safeOw.x;
          posY = safeOw.y;
        } else if (validMapId.startsWith('DUNGEON_')) {
          const safeFloorSpawn = getDungeonSafeFloorSpawn(validMapId);
          const tile = currentMap[posY]?.[posX];
          if (tile === 'W' || tile === 'M' || tile === '~' || tile === 'L' || tile === 'I' || tile === 'H' || tile === 'N' || tile === 'G' || !tile || posY >= currentMap.length || posX >= (currentMap[posY]?.length || currentMap[0]?.length || 0)) {
            posX = safeFloorSpawn.x;
            posY = safeFloorSpawn.y;
          }
        } else if (validMapId.startsWith('TOWN_')) {
          const tile = currentMap[posY]?.[posX];
          if (!tile || tile === 'M' || tile === 'W' || tile === '~' || tile === 'H' || tile === 'P' || tile === 'E' || tile === 'I' || tile === 'L') {
            const safeTownSpawn = getTownSafeSpawn(validMapId);
            posX = safeTownSpawn.x;
            posY = safeTownSpawn.y;
          }
        } else if (validMapId.startsWith('INTERIOR_')) {
          const tile = currentMap[posY]?.[posX];
          if (!tile || tile === 'W' || tile === 'T' || tile === 'I' || tile === 'B' || tile === 'H' || tile === 'E') {
            const safeTownSpawn = getTownSafeSpawn(validMapId);
            posX = safeTownSpawn.x;
            posY = safeTownSpawn.y;
          }
        }

        const loadedParty = ensurePartyNames(parsed.player?.party || []);
        const loadedItems = parsed.player?.inventory?.items || [];
        const loadedEquipment = parsed.player?.inventory?.equipment || [];
        const rawFlags = { ...(parsed.player?.storyFlags || {}) };
        if (rawFlags['cidadela_desafios_defeated'] || (parsed.player?.artifacts && parsed.player.artifacts.length > 0)) {
          rawFlags['cornelia_arrival'] = true;
          rawFlags['cornelia_castle_audience'] = true;
          rawFlags['cornelia_king_victory'] = true;
          rawFlags['cornelia_king_rewarded'] = true;
          rawFlags['cornelia_bridge_unlocked'] = true;
          rawFlags['map_unlocked'] = true;
        }

        const isCleared = Boolean(
          parsed.winCondition ||
          parsed.player?.winCondition ||
          rawFlags['win_condition'] ||
          rawFlags['game_cleared'] ||
          rawFlags['boss_chaos_defeated'] ||
          rawFlags['chaos_defeated']
        );
        if (isCleared) {
          rawFlags['win_condition'] = true;
          rawFlags['game_cleared'] = true;
          rawFlags['boss_chaos_defeated'] = true;
          rawFlags['chaos_defeated'] = true;
          rawFlags['boss_final_defeated'] = true;
          rawFlags['gaia_destroyed'] = false;
        }

        const loadedPlayer: Player = {
          ...parsed.player,
          x: posX,
          y: posY,
          party: loadedParty,
          inventory: {
            items: loadedItems,
            equipment: loadedEquipment
          },
          gold: parsed.player?.gold ?? 50,
          storyFlags: rawFlags,
          artifacts: parsed.player?.artifacts || [],
          openedChests: parsed.player?.openedChests || [],
          winCondition: isCleared,
          clearedAt: parsed.clearedAt || parsed.player?.clearedAt
        };
        playerRef.current = loadedPlayer;
        mapIdRef.current = validMapId;
        overworldPosRef.current = parsed.overworldPos || { x: 36, y: 96 };
        setPlayer(loadedPlayer);
        setMapId(validMapId);
        setOverworldPos(parsed.overworldPos || { x: 36, y: 96 });
        
        const groundArtifacts = (parsed.artifacts || [])
          .filter((a: any) => !loadedPlayer.artifacts.includes(a.id))
          .map((a: any) =>
            a.id === 'Terra' && a.mapId === 'DUNGEON_TERRA_3'
              ? { ...a, x: 8, y: 7 }
              : a.id === 'Fogo' && a.mapId === 'DUNGEON_FOGO_4'
              ? { ...a, x: 14, y: 7 }
              : a.id === 'Agua' && a.mapId === 'DUNGEON_AGUA_6'
              ? { ...a, x: 16, y: 9 }
              : a.id === 'Ar' && a.mapId === 'DUNGEON_AR_6'
              ? { ...a, x: 13, y: 8 }
              : a
          );

        if (isCleared) {
          setPostGameChoiceModalData({
            slotId,
            parsed,
            loadedPlayer,
            validMapId,
            groundArtifacts,
            totalSteps: parsed.totalSteps || 0,
            playTimeSeconds: parsed.playTimeSeconds || 0
          });
          return;
        }

        playerRef.current = loadedPlayer;
        mapIdRef.current = validMapId;
        overworldPosRef.current = parsed.overworldPos || { x: 36, y: 96 };
        setPlayer(loadedPlayer);
        setMapId(validMapId);
        setOverworldPos(parsed.overworldPos || { x: 36, y: 96 });
        setArtifacts(groundArtifacts);

        if (parsed.totalSteps !== undefined) setTotalSteps(parsed.totalSteps);
        if (parsed.playTimeSeconds !== undefined) setPlayTimeSeconds(parsed.playTimeSeconds);
        forestExitFadedRef.current = false;
        stepsSinceEncounter.current = 0;
        spawnForMap(validMapId, loadedPlayer);
        setGameState('EXPLORATION');
      }
    } catch (e) {
      console.warn('Erro ao carregar save, restaurando padroes:', e);
      handleDeleteSave(slotId);
    }
  };

  const [mapId, setMapId] = useState<MapId>('OVERWORLD');
  const [overworldPos, setOverworldPos] = useState({ x: 36, y: 96 }); // Spawn in Cornelia area on 160x120 map
  
  const [player, setPlayer] = useState<Player>({
    x: 36, y: 96,
    party: [],
    artifacts: [],
    inventory: { items: [], equipment: [...STARTER_EQUIPMENT_CATALOG] },
    gold: 50
  });

  const [enemies, setEnemies] = useState<Enemy[]>([]);
  const [artifacts, setArtifacts] = useState<{id: string, x: number, y: number, emoji: string, mapId: MapId}[]>([]);
  const [combatEnemies, setCombatEnemies] = useState<Enemy[]>([]);
  const [postGameChoiceModalData, setPostGameChoiceModalData] = useState<any>(null);

  const playerRef = useRef<Player>(player);
  playerRef.current = player;
  const mapIdRef = useRef<MapId>(mapId);
  mapIdRef.current = mapId;
  const overworldPosRef = useRef(overworldPos);
  overworldPosRef.current = overworldPos;
  const enemiesRef = useRef(enemies);
  enemiesRef.current = enemies;
  const artifactsRef = useRef(artifacts);
  artifactsRef.current = artifacts;
  const gameStateRef = useRef<GameState>(gameState);
  gameStateRef.current = gameState;
  const isExploreLockedRef = useRef<boolean>(false);
  isExploreLockedRef.current = Boolean(
    isMenuOpen ||
    activeTownNpc ||
    preludeGuardStep !== 'NONE' ||
    isToolsmithOpen ||
    isInnOpen ||
    treasureModal ||
    activeCutscene ||
    boatModal ||
    clerkModal
  );

  // Derived Global Game State Phase (GameContext tracking)
  const currentPhase: GamePhase = useMemo(() => {
    if (gameState === 'LOADING' || gameState === 'DEVICE_SELECT') return 'LOADING';
    if (gameState === 'START_MENU') return 'TITLE_SCREEN';
    if (gameState === 'CHARACTER_CREATION') return 'CHARACTER_CREATION';
    if (gameState === 'STORY_CRAWL' || gameState === 'FOREST_PROLOGUE') return 'PROLOGUE';
    if (gameState === 'COMBAT' || gameState === 'ENCOUNTER_TRANSITION') return 'COMBAT';
    if (gameState === 'GAME_OVER') return 'GAME_OVER';
    if (gameState === 'VICTORY') return 'VICTORY';
    if (isMenuOpen) return 'MENU';
    if (clerkModal || isToolsmithOpen || isInnOpen || boatModal || gameState === 'SHOP') return 'SHOP';
    if (activeCutscene || activeTownNpc || preludeGuardStep !== 'NONE' || treasureModal) return 'DIALOGUE';
    return 'EXPLORATION';
  }, [gameState, isMenuOpen, clerkModal, isToolsmithOpen, isInnOpen, boatModal, activeCutscene, activeTownNpc, preludeGuardStep, treasureModal]);

  const currentSubPhase = useMemo(() => {
    if (activeCutscene) return 'CUTSCENE';
    if (preludeGuardStep !== 'NONE') return 'PRELUDE_GUARD';
    if (activeTownNpc) return 'TOWN_NPC';
    if (treasureModal) return 'TREASURE_MODAL';
    if (clerkModal) return `CLERK_${clerkModal.establishmentType}`;
    if (isToolsmithOpen) return 'TOOLSMITH';
    if (isInnOpen) return 'INN';
    if (boatModal) return 'BOAT_TRAVEL';
    if (isMenuOpen) return 'WORLD_MENU';
    if (isTitleSettingsOpen) return 'TITLE_SETTINGS';
    return mapId;
  }, [activeCutscene, preludeGuardStep, activeTownNpc, treasureModal, clerkModal, isToolsmithOpen, isInnOpen, boatModal, isMenuOpen, isTitleSettingsOpen, mapId]);

  const canMove = useMemo(() => {
    return currentPhase === 'EXPLORATION' && !transitionInfo.isVisible && !isTransitioningRef.current;
  }, [currentPhase, transitionInfo.isVisible]);

  // Background Music (BGM) playback based on GameState
  useEffect(() => {
    switch (gameState) {
      case 'LOADING':
      case 'START_MENU':
      case 'CHARACTER_CREATION':
        bgm.stop();
        break;
      case 'FOREST_PROLOGUE':
        if (
          Boolean(playerRef.current?.storyFlags?.['forest_companion_3']) &&
          !Boolean(playerRef.current?.storyFlags?.['forest_ambush_triggered']) &&
          !forestExitFadedRef.current
        ) {
          bgm.playLockesTheme();
        } else {
          bgm.stop();
        }
        break;
      case 'STORY_CRAWL':
        bgm.playPrologue();
        break;
      case 'EXPLORATION':
      case 'SHOP':
        if (mapId === 'FOREST_PROLOGUE') {
          if (
            Boolean(playerRef.current?.storyFlags?.['forest_companion_3']) &&
            !Boolean(playerRef.current?.storyFlags?.['forest_ambush_triggered']) &&
            !forestExitFadedRef.current
          ) {
            bgm.playLockesTheme();
          } else {
            bgm.stop();
          }
        } else if (mapId.startsWith('TOWN_') || mapId.startsWith('INTERIOR_')) {
          bgm.playTown();
        } else if (mapId.startsWith('DUNGEON_AGUA')) {
          bgm.playDungeonWater();
        } else if (mapId.startsWith('DUNGEON_FINAL')) {
          bgm.playDungeonChaos();
        } else if (mapId.startsWith('DUNGEON_FOGO')) {
          bgm.playDungeonFire();
        } else if (mapId.startsWith('DUNGEON_TERRA')) {
          bgm.playDungeonEarth();
        } else if (mapId.startsWith('DUNGEON_AR')) {
          bgm.playDungeonWind();
        } else if (mapId.startsWith('DUNGEON_PRELUDIO') || mapId.startsWith('DUNGEON_DESAFIO') || mapId.startsWith('DUNGEON_PASSAGEM')) {
          bgm.playDungeonPrelude();
        } else {
          bgm.playOverworld();
        }
        break;
      case 'ENCOUNTER_TRANSITION':
      case 'COMBAT': {
        const isLifyeBattle =
          combatEnemies.some(e => e.id === 'boss_secret_rift' || e.type === 'boss_secret_rift' || e.id?.startsWith('secret_hero_')) ||
          isLifyeModePlayer(playerRef.current);

        if (isLifyeBattle) {
          bgm.playSearchingForFriends();
          break;
        }

        const isBossCombat = combatEnemies.some(e => 
          e.isBoss === true || 
          e.isMiniBoss === true ||
          e.id === 'boss' || 
          e.id?.startsWith('boss_') || 
          e.id?.startsWith('mini_boss_')
        );

        if (isBossCombat) {
          const isFinalBoss = combatEnemies.some(e =>
            e.id === 'boss_final' ||
            e.id === 'boss_chaos' ||
            e.type === 'boss_final' ||
            (e.id === 'boss' && mapId.startsWith('DUNGEON_FINAL'))
          );
          const isDesafioBoss = combatEnemies.some(e => 
            e.id === 'boss_desafio' || 
            e.id === 'mini_boss_desafio'
          );

          if (isFinalBoss) {
            bgm.playFinalBoss();
          } else if (isDesafioBoss) {
            bgm.playBossMetamorphosis();
          } else {
            bgm.playBoss();
          }
        } else {
          bgm.playBattle();
        }
        break;
      }
      case 'VICTORY':
        bgm.playBalanceIsRestored();
        break;
      case 'GAME_OVER':
        bgm.stop();
        break;
    }
  }, [gameState, combatEnemies, mapId, player.party?.length]);

  // Duck music volume when dialogue is active
  useEffect(() => {
    if (activeCutscene) {
      bgm.setDucked(true);
    } else {
      bgm.setDucked(false);
    }
  }, [activeCutscene]);

  // Helper to map speaker names to player's actual chosen party names
  const getPartySpeakerName = (speakerKey: string) => {
    const p = player.reserveParty && player.reserveParty.length >= 4 ? player.reserveParty : player.party;
    if (!p || p.length === 0) return speakerKey;

    const lower = speakerKey.toLowerCase();
    if (lower.includes('caelen')) {
      return p[0]?.name || speakerKey;
    }
    if (lower.includes('lyra')) {
      return p[1]?.name || speakerKey;
    }
    if (lower.includes('rowan')) {
      return p[2]?.name || speakerKey;
    }
    if (lower.includes('elira')) {
      return p[3]?.name || speakerKey;
    }
    return speakerKey;
  };

  const adaptCutsceneText = (text: string): string => {
    const p = player.reserveParty && player.reserveParty.length >= 4 ? player.reserveParty : player.party;
    if (!p || p.length === 0) return text;

    let res = text;
    if (p[0]?.name) {
      res = res.replace(/Caelen Guardi[aã]o/gi, p[0].name).replace(/Caelen/gi, p[0].name);
    }
    if (p[1]?.name) {
      res = res.replace(/Lyra Arcanista/gi, p[1].name).replace(/Lyra/gi, p[1].name);
    }
    if (p[2]?.name) {
      res = res.replace(/Rowan Arqueiro/gi, p[2].name).replace(/Rowan/gi, p[2].name);
    }
    if (p[3]?.name) {
      res = res.replace(/Elira Alquimista/gi, p[3].name).replace(/Elira/gi, p[3].name);
    }
    return res;
  };

  // Trigger in-game cutscenes with story flags and dynamic class dialogue adaptation
  const triggerCutscene = (cutsceneId: string, force: boolean = false) => {
    const curPlayer = playerRef.current;
    if (!force && curPlayer.storyFlags?.[cutsceneId]) return;

    // Modo bonus Lifye solo: zero dialogos e zero cutscenes na progressao padrao, exceto o climax da linha do tempo
    const isLifyeSpecialTimelineCutscene = cutsceneId === 'lifye_chaos_empty' || cutsceneId === 'lifye_secret_rift_7heroes' || cutsceneId === 'lifye_secret_rift_victory';
    if (isLifyeModePlayer(curPlayer) && !isLifyeSpecialTimelineCutscene) {
      const silentFlags: Record<string, boolean> = { [cutsceneId]: true };
      if (cutsceneId === 'cornelia_king_victory') {
        silentFlags['cornelia_arrival'] = true;
        silentFlags['cornelia_castle_audience'] = true;
        silentFlags['cornelia_king_rewarded'] = true;
        silentFlags['cornelia_bridge_unlocked'] = true;
        silentFlags['map_unlocked'] = true;
      } else if (cutsceneId === 'pravoca_arrival') {
        silentFlags['desafio_sage_joined'] = true;
      } else if (cutsceneId === 'desafio_secret_gate') {
        silentFlags['desafio_gate_opened'] = true;
      } else if (cutsceneId === 'desafio_boss_victory_sage') {
        silentFlags['desafio_sage_left'] = true;
      } else if (cutsceneId === 'chaos_phase1_escape') {
        silentFlags['gaia_destroyed'] = true;
      } else if (cutsceneId === 'gaia_sage_reunion' || cutsceneId === 'chaos_island_arrival') {
        silentFlags['gaia_sage_reunion'] = true;
        silentFlags['chaos_voyage_shore'] = true;
        silentFlags['chaos_voyage_sea'] = true;
        silentFlags['gaia_sage_chaos_voyage_done'] = true;
      } else if (cutsceneId === 'secret_rift_encounter') {
        silentFlags['secret_rift_encounter_seen'] = true;
      } else if (cutsceneId === 'secret_rift_victory') {
        silentFlags['secret_rift_boss_defeated'] = true;
        silentFlags['boss_secret_rift_defeated'] = true;
      } else if (cutsceneId === 'cornelia_lifye_recruit') {
        silentFlags['lifye_cornelia_met'] = true;
        silentFlags['lifye_joined_party'] = true;
      }

      const nextPartySilent = cutsceneId === 'chaos_phase1_escape'
        ? curPlayer.party.map(hero => ({
            ...hero,
            stats: {
              ...hero.stats,
              hp: hero.stats.maxHp,
              mp: hero.stats.maxMp,
              sp: Math.min(getHeroMaxSp(hero), Math.max(hero.stats.sp || 0, 15)),
              maxSp: getHeroMaxSp(hero)
            },
            debuffs: []
          }))
        : curPlayer.party;

      const updatedSilentPlayer: Player = {
        ...curPlayer,
        party: nextPartySilent,
        storyFlags: { ...(curPlayer.storyFlags || {}), ...silentFlags }
      };
      playerRef.current = updatedSilentPlayer;
      setPlayer(updatedSilentPlayer);
      setActiveCutscene(null);

      if (cutsceneId === 'forest_victory') {
        changeMap('OVERWORLD', 36, 96, 'stairs');
      } else if (cutsceneId === 'gaia_sage_reunion' || cutsceneId === 'chaos_island_arrival') {
        runFadeTransition(() => {
          const nextP: Player = { ...playerRef.current, x: 18, y: 14 };
          playerRef.current = nextP;
          mapIdRef.current = 'OVERWORLD';
          overworldPosRef.current = { x: 18, y: 14 };
          setOverworldPos({ x: 18, y: 14 });
          setMapId('OVERWORLD');
          setPlayer(nextP);
          spawnForMap('OVERWORLD', nextP);
        }, 'ILHA DE CHAOS', 'Templo do Caos');
      } else if (cutsceneId === 'chaos_villain_monologue') {
        soundFX.playBattleStart();
        const finalBoss = GET_DUNGEON_BOSS('DUNGEON_FINAL_5');
        const phase1Encounter = generateCombatEnemies('DUNGEON_FINAL_5', nextPartySilent, true, finalBoss);
        setCombatEnemies(phase1Encounter);
        setGameState('ENCOUNTER_TRANSITION');
        setTimeout(() => {
          setGameState('COMBAT');
        }, 850);
      } else if (cutsceneId === 'chaos_phase1_escape') {
        soundFX.playBattleStart();
        const phase2Encounter = generateCombatEnemies('DUNGEON_FINAL_5', nextPartySilent, true, CHAOS_PHASE2_POSSESSED_KING);
        setCombatEnemies(phase2Encounter);
        setGameState('ENCOUNTER_TRANSITION');
        setTimeout(() => {
          setGameState('COMBAT');
        }, 850);
      } else if (cutsceneId === 'secret_rift_encounter') {
        soundFX.playBattleStart();
        const riftBoss = enemiesRef.current.find(e => e.id === 'boss_secret_rift') || SECRET_RIFT_BOSS;
        const secretEncounter = generateCombatEnemies('SECRET_RIFT', nextPartySilent, true, riftBoss);
        setCombatEnemies(secretEncounter);
        setGameState('ENCOUNTER_TRANSITION');
        setTimeout(() => {
          setGameState('COMBAT');
        }, 850);
      } else if (cutsceneId === 'cornelia_ending_celebration') {
        const slot = activeSlotId || 1;
        const resolvedClearedAt = updatedSilentPlayer.clearedAt || new Date().toLocaleDateString('pt-BR');
        const healedParty = updatedSilentPlayer.party.map(hero => ({
          ...hero,
          stats: {
            ...hero.stats,
            hp: hero.stats.maxHp,
            mp: hero.stats.maxMp,
            sp: 0,
          },
          debuffs: [],
        }));
        const clearedFlags: Record<string, boolean> = {
          ...(updatedSilentPlayer.storyFlags || {}),
          cornelia_ending_celebration: true,
          cornelia_arrival: true,
          boss_chaos_defeated: true,
          chaos_defeated: true,
          boss_final_defeated: true,
          gaia_destroyed: false,
          game_cleared: true,
          win_condition: true,
          empty_world: true,
          peaceful_world: true,
          chaos_demolished: true,
        };
        const clearedPlayer: Player = {
          ...updatedSilentPlayer,
          x: 16,
          y: 24,
          party: healedParty,
          storyFlags: clearedFlags,
          winCondition: true,
          clearedAt: resolvedClearedAt,
        };
        playerRef.current = clearedPlayer;
        mapIdRef.current = 'TOWN_CORNELIA';
        overworldPosRef.current = { x: 36, y: 96 };
        setPlayer(clearedPlayer);
        setMapId('TOWN_CORNELIA');
        setOverworldPos({ x: 36, y: 96 });
        setArtifacts([]);
        spawnForMap('TOWN_CORNELIA', clearedPlayer);
        setActiveSlotId(slot);
        saveGameToSlot(
          slot,
          clearedPlayer,
          'TOWN_CORNELIA',
          { x: 36, y: 96 },
          [],
          totalSteps,
          playTimeSeconds
        );
        setHasSave(true);
        soundFX.playSave();
        runFadeTransition(() => {
          setGameState('VICTORY');
        }, 'CRÉDITOS FINAIS', 'Eldoria Salva - Win Condition');
      }
      return;
    }

    const rawCutsceneDef = CUTSCENES_DATA[cutsceneId];
    if (rawCutsceneDef) {
      const cutsceneDef = localizeCutscene(rawCutsceneDef);
      const partyToUse = curPlayer.reserveParty && curPlayer.reserveParty.length >= 4 ? curPlayer.reserveParty : curPlayer.party;
      const adaptedMessages = cutsceneDef.messages.map(m => adaptCutsceneDialogue(m.speaker, m.text, partyToUse));
      const adaptedSteps = cutsceneDef.steps?.map(step => {
        if (step.type === 'DIALOGUE') {
          const adapted = adaptCutsceneDialogue(step.speaker, step.text, partyToUse);
          return { ...step, speaker: adapted.speaker, text: adapted.text };
        }
        return step;
      });

      setCutsceneStepIndex(0);
      setActiveCutscene({
        ...cutsceneDef,
        messages: adaptedMessages,
        steps: adaptedSteps,
        onComplete: () => {
          if (isDevTestSessionRef.current && devPreviewModeRef.current === 'CUTSCENE') {
            setActiveCutscene(null);
            returnToDevTestRoom();
            return;
          }
          const latestPlayer = playerRef.current;
          let updatedParty = latestPlayer.party;
          const reserve = latestPlayer.reserveParty || latestPlayer.party;
          let updatedReserveParty = reserve;

          if (cutsceneId === 'forest_companion_1' && reserve[1]) {
            if (!updatedParty.some(h => h.id === reserve[1].id)) {
              updatedParty = [...updatedParty, reserve[1]];
            }
          } else if (cutsceneId === 'forest_companion_2' && reserve[2]) {
            if (!updatedParty.some(h => h.id === reserve[2].id)) {
              updatedParty = [...updatedParty, reserve[2]];
            }
          } else if (cutsceneId === 'forest_companion_3' && reserve[3]) {
            if (!updatedParty.some(h => h.id === reserve[3].id)) {
              updatedParty = [...updatedParty, reserve[3]];
            }
          } else if (cutsceneId === 'cornelia_lifye_recruit' && !isLifyeModePlayer(latestPlayer)) {
            const hasLifye = (arr: Hero[]) => arr.some(h => h.id === 'hero_lifye_recruited' || h.heroClass === 'Lifye' || h.heroClass === 'Lifye Despertada');
            if (!hasLifye(updatedParty)) {
              const avgLevel = Math.max(
                1,
                Math.round(updatedParty.reduce((sum, h) => sum + (h.level || 1), 0) / Math.max(1, updatedParty.length))
              );
              const scale = Math.max(1, avgLevel / 25);
              const hp = Math.round(280 * scale);
              const batPwr = Math.round(44 * scale);
              const def = Math.round(26 * scale);
              const magDef = Math.round(22 * scale);
              const vel = Math.round(22 * Math.max(1, avgLevel / 28));
              const vigor = Math.round(32 * scale);
              const isAwakened = avgLevel >= 25;
              const lifyeBase: Hero = {
                id: 'hero_lifye_recruited',
                name: 'Lifye',
                heroClass: isAwakened ? 'Lifye Despertada' : 'Lifye',
                level: avgLevel,
                exp: 0,
                emoji: '',
                weapon: isAwakened
                  ? { id: 'w_duas_submetralhadoras', name: 'Duas Submetralhadoras', type: 'ranged', range: 4, damage: 24 }
                  : { id: 'w_rifle_lifye', name: 'Rifle Tático', type: 'ranged', range: 5, damage: 18 },
                magics: [],
                skills: [],
                stats: {
                  hp,
                  maxHp: hp,
                  mp: 0,
                  maxMp: 0,
                  sp: 25,
                  maxSp: 100,
                  batPwr,
                  def,
                  magDef,
                  mBlock: 20,
                  vel,
                  vigor,
                  magPwr: 0,
                  mov: 6,
                  evasion: 22,
                },
              };
              const recruitedLifye = migrateHeroToLatestVersion(lifyeBase, 0);
              updatedParty = [...updatedParty, recruitedLifye];
              if (!hasLifye(updatedReserveParty)) {
                updatedReserveParty = [...updatedReserveParty, recruitedLifye];
              }
            }
          }

          const extraStoryFlags: Record<string, boolean> = { [cutsceneId]: true };
          if (cutsceneId === 'cornelia_king_victory') {
            extraStoryFlags['cornelia_arrival'] = true;
            extraStoryFlags['cornelia_castle_audience'] = true;
            extraStoryFlags['cornelia_king_rewarded'] = true;
            extraStoryFlags['cornelia_bridge_unlocked'] = true;
            extraStoryFlags['map_unlocked'] = true;
          } else if (cutsceneId === 'pravoca_arrival') {
            extraStoryFlags['desafio_sage_joined'] = true;
          } else if (cutsceneId === 'desafio_secret_gate') {
            extraStoryFlags['desafio_gate_opened'] = true;
          } else if (cutsceneId === 'desafio_boss_victory_sage') {
            extraStoryFlags['desafio_sage_left'] = true;
          } else if (cutsceneId === 'chaos_phase1_escape') {
            extraStoryFlags['gaia_destroyed'] = true;
          } else if (cutsceneId === 'chaos_island_arrival') {
            extraStoryFlags['gaia_sage_reunion'] = true;
            extraStoryFlags['chaos_voyage_shore'] = true;
            extraStoryFlags['chaos_voyage_sea'] = true;
            extraStoryFlags['gaia_sage_chaos_voyage_done'] = true;
          } else if (cutsceneId === 'secret_rift_encounter') {
            extraStoryFlags['secret_rift_encounter_seen'] = true;
          } else if (cutsceneId === 'secret_rift_victory') {
            extraStoryFlags['secret_rift_boss_defeated'] = true;
            extraStoryFlags['boss_secret_rift_defeated'] = true;
          } else if (cutsceneId === 'cornelia_lifye_recruit') {
            extraStoryFlags['lifye_cornelia_met'] = true;
            extraStoryFlags['lifye_joined_party'] = true;
          } else if (cutsceneId === 'lifye_secret_rift_7heroes') {
            extraStoryFlags['lifye_secret_rift_7heroes_seen'] = true;
          }

          setPlayer(curr => {
            const nextParty = cutsceneId === 'chaos_phase1_escape'
              ? curr.party.map(hero => ({
                  ...hero,
                  stats: {
                    ...hero.stats,
                    hp: hero.stats.maxHp,
                    mp: hero.stats.maxMp,
                    sp: Math.min(getHeroMaxSp(hero), Math.max(hero.stats.sp || 0, 15)),
                    maxSp: getHeroMaxSp(hero)
                  },
                  debuffs: []
                }))
              : (updatedParty === latestPlayer.party ? curr.party : updatedParty);
            const nextReserveParty = updatedReserveParty === reserve ? curr.reserveParty : updatedReserveParty;
            const nextPlayerState: Player = {
              ...curr,
              ...(cutsceneId === 'chaos_island_arrival' ? { x: 18, y: 14 } : {}),
              party: nextParty,
              ...(nextReserveParty ? { reserveParty: nextReserveParty } : {}),
              storyFlags: { ...(curr.storyFlags || {}), ...extraStoryFlags }
            };
            playerRef.current = nextPlayerState;
            return nextPlayerState;
          });
          setActiveCutscene(null);

          if (cutsceneId === 'forest_companion_1') {
            soundFX.playLevelUp();
            const recruited = reserve[1];
            const msgInfo = recruited ? getCompanionRecruitMessage(recruited, 1) : { title: 'COMPANHEIRO RECRUTADO', message: 'Herói entrou na fila indiana!' };
            setTreasureModal(msgInfo);
          } else if (cutsceneId === 'forest_companion_2') {
            soundFX.playLevelUp();
            const recruited = reserve[2];
            const msgInfo = recruited ? getCompanionRecruitMessage(recruited, 2) : { title: 'COMPANHEIRO RECRUTADO', message: 'Herói juntou-se à comitiva!' };
            setTreasureModal(msgInfo);
          } else if (cutsceneId === 'forest_companion_3') {
            soundFX.playLevelUp();
            forestExitFadedRef.current = false;
            bgm.playLockesTheme();
            const recruited = reserve[3];
            const msgInfo = recruited ? getCompanionRecruitMessage(recruited, 3) : { title: 'QUARTETO COMPLETO', message: 'O quarteto está reunido!' };
            setTreasureModal(msgInfo);
          } else if (cutsceneId === 'forest_ambush') {
            soundFX.playBattleStart();
            const encounterGroup = generateCombatEnemies('FOREST_PROLOGUE', updatedParty, false);
            setCombatEnemies(encounterGroup);
            setGameState('ENCOUNTER_TRANSITION');
            setTimeout(() => {
              setGameState('COMBAT');
            }, 850);
          } else if (cutsceneId === 'forest_victory') {
            soundFX.playStairs();
            changeMap('OVERWORLD', 36, 96, 'stairs');
            setPlayer(curr => ({
              ...curr,
              storyFlags: {
                ...(curr.storyFlags || {}),
                forest_prologue_completed: true,
                forest_victory: true
              }
            }));
          } else if (cutsceneId === 'cornelia_king_victory') {
            soundFX.playLevelUp();
            setTreasureModal({
              title: 'PONTE REAL E MAPA OBTIDOS!',
              message: 'O Rei ordenou abaixar a Ponte Real após a Caverna do Prelúdio e entregou o Mapa Oficial de Eldoria! O minimapa translúcido ficará visível no canto da tela para se localizar rumo a Pravoca!'
            });
          } else if (cutsceneId === 'pravoca_arrival') {
            soundFX.playSelect();
            showFieldToast('VELHO SÁBIO JUNTOU-SE', 'Ele acompanha o grupo até a Dungeon do Desafio para avisar sobre armadilhas.');
          } else if (cutsceneId === 'desafio_boss_victory_sage') {
            soundFX.playSave();
            setPlayer(curr => {
              if (curr.storyFlags?.['class_promoted']) return curr;
              const nextParty = promotePartyClasses(curr.party);
              const nextFlags = { ...(curr.storyFlags || {}), class_promoted: true };
              const nextP = { ...curr, party: nextParty, storyFlags: nextFlags };
              playerRef.current = nextP;
              return nextP;
            });
            if (bgm.getTrack() !== 'lockes_theme') {
              bgm.playLockesTheme();
            }
            setTreasureModal({
              title: 'EVOLUÇÃO DE CLASSES CONQUISTADA!',
              message: 'Você conquistou o Amuleto dos Sábios na Cidadela dos Desafios! A energia dos antigos despertou em seus heróis: Guerreiro vira Cavaleiro, Ladrão vira Ninja, Monge vira Mestre, Mago Branco vira Mago Branco Superior, Mago Negro vira Mago Negro Superior e Mago Vermelho vira Mago Vermelho Superior! Cavaleiro e Ninja agora podem aprender e conjurar magias com MP!'
            });
            maybeUnlockAchievement('coliseum_evolution_stone');
            showFieldToast('4 DUNGEONS ELEMENTAIS ABERTAS', 'O Velho Sábio partiu! Os templos de Terra, Fogo, Água e Ar aguardam os heróis.');
          } else if (cutsceneId === 'gaia_sage_reunion') {
            soundFX.playDoor();
            runFadeTransition(() => {
              const nextP: Player = { ...playerRef.current, x: 34, y: 14 };
              playerRef.current = nextP;
              mapIdRef.current = 'OVERWORLD';
              overworldPosRef.current = { x: 34, y: 14 };
              setOverworldPos({ x: 34, y: 14 });
              setMapId('OVERWORLD');
              setPlayer(curr => ({ ...curr, x: 34, y: 14 }));
              spawnForMap('OVERWORLD', nextP);
              triggerCutscene('chaos_voyage_shore', true);
            }, 'COSTA NOROESTE', 'Perto da Maré');
          } else if (cutsceneId === 'chaos_voyage_shore') {
            soundFX.playDoor();
            runFadeTransition(() => {
              const nextP: Player = { ...playerRef.current, x: 29, y: 14 };
              playerRef.current = nextP;
              mapIdRef.current = 'OVERWORLD';
              overworldPosRef.current = { x: 29, y: 14 };
              setOverworldPos({ x: 29, y: 14 });
              setMapId('OVERWORLD');
              setPlayer(curr => ({ ...curr, x: 29, y: 14 }));
              spawnForMap('OVERWORLD', nextP);
              triggerCutscene('chaos_voyage_sea', true);
            }, 'MAR DE ELDORIA', 'Rumo à Ilha de Chaos');
          } else if (cutsceneId === 'chaos_voyage_sea') {
            soundFX.playMagic();
            runFadeTransition(() => {
              const nextP: Player = { ...playerRef.current, x: 19, y: 14 };
              playerRef.current = nextP;
              mapIdRef.current = 'OVERWORLD';
              overworldPosRef.current = { x: 19, y: 14 };
              setOverworldPos({ x: 19, y: 14 });
              setMapId('OVERWORLD');
              setPlayer(curr => ({ ...curr, x: 19, y: 14 }));
              spawnForMap('OVERWORLD', nextP);
              triggerCutscene('chaos_island_arrival', true);
            }, 'ILHA DE CHAOS', 'Exterior do Templo do Caos');
          } else if (cutsceneId === 'chaos_island_arrival') {
            soundFX.playSelect();
            overworldPosRef.current = { x: 18, y: 14 };
            setOverworldPos({ x: 18, y: 14 });
            showFieldToast('EXTERIOR DO TEMPLO DO CAOS', 'O Templo do Caos está logo a oeste! Bom jogo.');
          } else if (cutsceneId === 'chaos_villain_monologue') {
            soundFX.playBattleStart();
            const finalBoss = GET_DUNGEON_BOSS('DUNGEON_FINAL_5');
            const phase1Encounter = generateCombatEnemies('DUNGEON_FINAL_5', updatedParty, true, finalBoss);
            setCombatEnemies(phase1Encounter);
            setGameState('ENCOUNTER_TRANSITION');
            setTimeout(() => {
              setGameState('COMBAT');
            }, 850);
          } else if (cutsceneId === 'chaos_phase1_escape') {
            soundFX.playBattleStart();
            const phase2Encounter = generateCombatEnemies('DUNGEON_FINAL_5', updatedParty, true, CHAOS_PHASE2_POSSESSED_KING);
            setCombatEnemies(phase2Encounter);
            setGameState('ENCOUNTER_TRANSITION');
            setTimeout(() => {
              setGameState('COMBAT');
            }, 850);
          } else if (cutsceneId === 'cornelia_ending_celebration') {
            const slot = activeSlotId || 1;
            const resolvedClearedAt = latestPlayer.clearedAt || new Date().toLocaleDateString('pt-BR');
            const healedParty = latestPlayer.party.map(hero => ({
              ...hero,
              stats: {
                ...hero.stats,
                hp: hero.stats.maxHp,
                mp: hero.stats.maxMp,
                sp: 0,
              },
              debuffs: [],
            }));
            const clearedFlags: Record<string, boolean> = {
              ...(latestPlayer.storyFlags || {}),
              cornelia_ending_celebration: true,
              cornelia_arrival: true,
              boss_chaos_defeated: true,
              chaos_defeated: true,
              boss_final_defeated: true,
              gaia_destroyed: false,
              game_cleared: true,
              win_condition: true,
              empty_world: true,
              peaceful_world: true,
              chaos_demolished: true,
            };
            const clearedPlayer: Player = {
              ...latestPlayer,
              x: 16,
              y: 24,
              party: healedParty,
              storyFlags: clearedFlags,
              winCondition: true,
              clearedAt: resolvedClearedAt,
            };
            playerRef.current = clearedPlayer;
            mapIdRef.current = 'TOWN_CORNELIA';
            overworldPosRef.current = { x: 36, y: 96 };
            setPlayer(clearedPlayer);
            setMapId('TOWN_CORNELIA');
            setOverworldPos({ x: 36, y: 96 });
            setArtifacts([]);
            spawnForMap('TOWN_CORNELIA', clearedPlayer);

            setActiveSlotId(slot);
            saveGameToSlot(
              slot,
              clearedPlayer,
              'TOWN_CORNELIA',
              { x: 36, y: 96 },
              [],
              totalSteps,
              playTimeSeconds
            );
            setHasSave(true);
            soundFX.playSave();
            setSaveMessage(`Save Automático no Slot ${slot} - Campanha Zerada!`);
            setTimeout(() => setSaveMessage(''), 3500);

            const endIds: AchievementId[] = ['finish_game'];
            if (playTimeSeconds < 7200) {
              endIds.push('speedrun_under_2h');
            }
            if (!latestPlayer.storyFlags?.['skipped_dialogue_or_cutscene']) {
              endIds.push('no_skip_story');
            }
            maybeUnlockAchievementsBatch(endIds);

            runFadeTransition(() => {
              setGameState('VICTORY');
            }, 'CRÉDITOS FINAIS', 'Eldoria Salva - Win Condition');
          } else if (cutsceneId === 'secret_rift_encounter') {
            soundFX.playBattleStart();
            const riftBoss = enemiesRef.current.find(e => e.id === 'boss_secret_rift') || SECRET_RIFT_BOSS;
            const secretEncounter = generateCombatEnemies('SECRET_RIFT', updatedParty, true, riftBoss);
            setCombatEnemies(secretEncounter);
            setGameState('ENCOUNTER_TRANSITION');
            setTimeout(() => {
              setGameState('COMBAT');
            }, 850);
          } else if (cutsceneId === 'secret_rift_victory') {
            soundFX.playCancel();
            showFieldToast('TODO ESSE ESFORÇO PRA NADA', 'A saída ao sul leva de volta a Cornélia. Dizem que alguém estranho apareceu comendo pão perto da feira.');
          } else if (cutsceneId === 'cornelia_lifye_recruit') {
            unlockLifyeMode();
            setDevLifyeUnlockedState(true);
            maybeUnlockAchievement('unlock_lifye');
            soundFX.playSave();
            if (!isDevTestSessionRef.current) {
              const slot = activeSlotId || 1;
              const recruitedState: Player = {
                ...latestPlayer,
                party: updatedParty,
                ...(updatedReserveParty ? { reserveParty: updatedReserveParty } : {}),
                storyFlags: { ...(latestPlayer.storyFlags || {}), ...extraStoryFlags },
              };
              playerRef.current = recruitedState;
              saveGameToSlot(
                slot,
                recruitedState,
                'TOWN_CORNELIA',
                overworldPosRef.current || { x: 36, y: 96 },
                artifactsRef.current || [],
                totalSteps,
                playTimeSeconds
              );
              setHasSave(true);
              setSaveMessage(`Save Automático no Slot ${slot} - Lifye entrou na equipe!`);
              setTimeout(() => setSaveMessage(''), 3500);
            }
            showFieldToast('LIFYE ENTROU NA EQUIPE', 'Nova campanha solo de Lifye desbloqueada no menu inicial!');
          } else if (cutsceneId === 'lifye_chaos_empty') {
            soundFX.playSelect();
            runFadeTransition(() => {
              const nextP: Player = {
                ...playerRef.current,
                x: 16,
                y: 20,
                storyFlags: {
                  ...(playerRef.current.storyFlags || {}),
                  lifye_chaos_empty_seen: true,
                }
              };
              playerRef.current = nextP;
              mapIdRef.current = 'TOWN_GAIA';
              setMapId('TOWN_GAIA');
              setPlayer(nextP);
              spawnForMap('TOWN_GAIA', nextP);
              showFieldToast('CIDADE DE GAIA', 'O Templo do Caos estava vazio. Algo estranho deve estar na Fenda Secreta perto de Cornélia.');
            }, 'CIDADE DE GAIA', 'Retornando Confusa');
          } else if (cutsceneId === 'lifye_secret_rift_7heroes') {
            soundFX.playBattleStart();
            const riftBoss = enemiesRef.current.find(e => e.id?.startsWith('secret_hero_')) || SECRET_RIFT_HEROES[0];
            const heroesEncounter = generateCombatEnemies('SECRET_RIFT', updatedParty, true, riftBoss);
            setCombatEnemies(heroesEncounter);
            setGameState('ENCOUNTER_TRANSITION');
            setTimeout(() => {
              setGameState('COMBAT');
            }, 850);
          } else if (cutsceneId === 'lifye_secret_rift_victory') {
            const slot = activeSlotId || 1;
            const resolvedClearedAt = latestPlayer.clearedAt || new Date().toLocaleDateString('pt-BR');
            const healedParty = latestPlayer.party.map(hero => ({
              ...hero,
              stats: {
                ...hero.stats,
                hp: hero.stats.maxHp,
                mp: hero.stats.maxMp,
                sp: 0,
              },
              debuffs: [],
            }));
            const clearedFlags: Record<string, boolean> = {
              ...(latestPlayer.storyFlags || {}),
              secret_hero_defeated: true,
              secret_rift_7heroes_defeated: true,
              boss_secret_rift_defeated: true,
              SECRET_RIFT_defeated: true,
              game_cleared: true,
              win_condition: true,
            };
            const clearedPlayer: Player = {
              ...latestPlayer,
              party: healedParty,
              storyFlags: clearedFlags,
              winCondition: true,
              clearedAt: resolvedClearedAt,
            };
            playerRef.current = clearedPlayer;
            setPlayer(clearedPlayer);
            setActiveSlotId(slot);
            saveGameToSlot(
              slot,
              clearedPlayer,
              latestPlayer.currentMapId || 'SECRET_RIFT',
              overworldPosRef.current || { x: 7, y: 88 },
              [],
              totalSteps,
              playTimeSeconds
            );
            setHasSave(true);
            soundFX.playSave();
            setSaveMessage(`Save Automático no Slot ${slot} - Modo Lifye Zerado!`);
            setTimeout(() => setSaveMessage(''), 3500);
            const lifyeEndIds: AchievementId[] = ['lifye_defeat_heroes', 'finish_game'];
            if (playTimeSeconds < 7200) {
              lifyeEndIds.push('speedrun_under_2h');
            }
            if (!latestPlayer.storyFlags?.['skipped_dialogue_or_cutscene']) {
              lifyeEndIds.push('no_skip_story');
            }
            maybeUnlockAchievementsBatch(lifyeEndIds);
            runFadeTransition(() => {
              setGameState('VICTORY');
            }, 'CRÉDITOS FINAIS', 'Lifye Modo Solo - Linha Temporal Salva');
          }
        }
      });
    }
  };

  const handleCutsceneEvent = (eventName: 'evolve_party' | 'play_lockes_theme') => {
    if (eventName === 'evolve_party') {
      maybeUnlockAchievement('coliseum_evolution_stone');
      if (!playerRef.current.storyFlags?.['class_promoted']) {
        setPlayer(curr => {
          const nextParty = promotePartyClasses(curr.party);
          const nextFlags = { ...(curr.storyFlags || {}), class_promoted: true };
          const nextP = { ...curr, party: nextParty, storyFlags: nextFlags };
          playerRef.current = nextP;
          return nextP;
        });
      }
    } else if (eventName === 'play_lockes_theme') {
      bgm.playLockesTheme();
    }
  };

  const handleCutsceneStepAdvance = (explicitNextIdx?: number) => {
    if (!activeCutscene?.steps) return;
    const nextIdx = typeof explicitNextIdx === 'number' ? explicitNextIdx : cutsceneStepIndex + 1;
    if (nextIdx >= activeCutscene.steps.length) {
      if (activeCutscene.onComplete) {
        activeCutscene.onComplete();
      } else {
        setActiveCutscene(null);
      }
      return;
    }
    setCutsceneStepIndex(nextIdx);
  };

  const handleCutsceneActorPosition = (x: number, y: number) => {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    const safeX = Math.round(x);
    const safeY = Math.round(y);
    setPlayer(curr => {
      if (curr.x === safeX && curr.y === safeY) return curr;
      const next = { ...curr, x: safeX, y: safeY };
      playerRef.current = next;
      return next;
    });
  };

  const handleSkipChoreographed = () => {
    if (!activeCutscene) return;
    if (activeCutscene.steps) {
      const playerMoveSteps = activeCutscene.steps.filter(
        (s): s is Extract<typeof s, { type: 'MOVE_ACTOR' }> => s.type === 'MOVE_ACTOR' && s.actorId === 'player'
      );
      if (playerMoveSteps.length > 0) {
        const lastPlayerStep = playerMoveSteps[playerMoveSteps.length - 1] as any;
        const lastPt = Array.isArray(lastPlayerStep.path) && lastPlayerStep.path.length > 0
          ? lastPlayerStep.path[lastPlayerStep.path.length - 1]
          : null;
        const finalX = lastPt?.x ?? lastPlayerStep.toX;
        const finalY = lastPt?.y ?? lastPlayerStep.toY;
        if (Number.isFinite(finalX) && Number.isFinite(finalY)) {
          const safeFinalX = Math.round(finalX);
          const safeFinalY = Math.round(finalY);
          setPlayer(curr => {
            const next = { ...curr, x: safeFinalX, y: safeFinalY };
            playerRef.current = next;
            return next;
          });
        }
      }
    }
    if (activeCutscene.onComplete) {
      activeCutscene.onComplete();
    } else {
      setActiveCutscene(null);
    }
  };

  const handleBlockedBridge = () => {
    const now = performance.now();
    if (now - lastBridgeWarnRef.current < 900) return;
    lastBridgeWarnRef.current = now;
    if (isExploreLockedRef.current || isTransitioningRef.current) return;
    soundFX.playCancel();
    if (isLifyeModePlayer(playerRef.current)) return;
    if (playerRef.current.storyFlags?.['boss_preludio_defeated']) {
      setTreasureModal({
        title: 'PONTE REAL LEVANTADA',
        message: 'Você derrotou a Gárgula do Prelúdio, mas o Rei de Cornélia ainda não ordenou abaixar a Ponte Real! Volte ao Castelo de Cornélia e fale com o Rei para liberar a ponte e ganhar seu mapa!'
      });
    } else {
      setTreasureModal({
        title: 'PONTE REAL LEVANTADA',
        message: 'A Ponte Real após a Caverna do Prelúdio está erguida por ordem do Rei de Cornélia! Visite o Castelo de Cornélia ao oeste ou derrote a Gárgula do Prelúdio antes de tentar atravessar!'
      });
    }
  };

  const handleBlockedStep = (targetX: number, targetY: number) => {
    const now = performance.now();
    if (now - lastBridgeWarnRef.current < 900) return;
    if (isExploreLockedRef.current || isTransitioningRef.current) return;

    const curMapId = mapIdRef.current;
    const currentMap = MAPS[curMapId];
    if (!currentMap || targetY < 0 || targetY >= currentMap.length || targetX < 0 || targetX >= (currentMap[targetY]?.length || 0)) {
      return;
    }

    const tile = currentMap[targetY][targetX];
    const curPlayer = playerRef.current;

    if (
      curMapId === 'OVERWORLD' &&
      tile === 'B' &&
      targetX >= 84 &&
      targetX <= 88 &&
      (targetY === 77 || targetY === 78) &&
      !curPlayer.storyFlags?.['cornelia_bridge_unlocked']
    ) {
      handleBlockedBridge();
      return;
    }

    if (curMapId === 'FOREST_PROLOGUE') {
      if (targetY <= 2 && curPlayer.party.length < 4) {
        lastBridgeWarnRef.current = now;
        soundFX.playCursor();
        setTreasureModal({
          title: 'FUGA PREMATURA',
          message: 'Você não pode fugir sozinho! Onde já se viu protagonista de RPG abandonar o resto do grupo jogado na grama? Volte e junte os quatro heróis primeiro!'
        });
        return;
      }
      if (tile === '<' && !curPlayer.storyFlags?.forest_victory) {
        lastBridgeWarnRef.current = now;
        soundFX.playCursor();
        setTreasureModal({
          title: 'BLOQUEIO NARRATIVO',
          message: 'Uma força invisível chamada roteiro impede sua fuga! Derrote as feras que guardam a saída antes de ir para o mapa múndi.'
        });
        return;
      }
    }

    if (curMapId === 'OVERWORLD') {
      if (isLifyeModePlayer(curPlayer)) {
        lastBridgeWarnRef.current = now;
        soundFX.playCancel();
        return;
      }
      if (
        (tile === '0' || (targetX === 77 && targetY === 88)) &&
        !curPlayer.storyFlags?.['cornelia_castle_audience'] &&
        !curPlayer.storyFlags?.['boss_preludio_defeated']
      ) {
        lastBridgeWarnRef.current = now;
        soundFX.playCancel();
        openPreludeGuardWarning(curPlayer);
        return;
      }
      if (tile === '6' && !curPlayer.storyFlags?.['pravoca_arrival'] && !curPlayer.storyFlags?.['desafio_sage_joined'] && !curPlayer.storyFlags?.['cidadela_desafios_defeated']) {
        lastBridgeWarnRef.current = now;
        soundFX.playCancel();
        setTreasureModal({
          title: 'COLISEU FECHADO',
          message: 'Os portões da Dungeon do Desafio estão fechados no momento! Visite primeiro a Cidade de Pravoca ao leste e ouça o Velho Sábio amigo do Rei.'
        });
        return;
      }
      if (tile === '1' && !curPlayer.storyFlags?.['boss_preludio_defeated']) {
        lastBridgeWarnRef.current = now;
        soundFX.playCancel();
        setTreasureModal({
          title: 'ENTRADA BLOQUEADA',
          message: 'A Caverna da Terra está selada! Este jogo é linear, então complete a Caverna do Prelúdio primeiro.'
        });
        return;
      }
      if (tile === '1' && !curPlayer.storyFlags?.['cidadela_desafios_defeated']) {
        lastBridgeWarnRef.current = now;
        soundFX.playCancel();
        setTreasureModal({
          title: 'ENTRADA BLOQUEADA',
          message: 'O Santuário da Terra exige o Amuleto dos Sábios! Vá sofrer na Cidadela dos Desafios primeiro.'
        });
        return;
      }
      if (tile === '2' && !curPlayer.artifacts.includes('Terra')) {
        lastBridgeWarnRef.current = now;
        soundFX.playCancel();
        setTreasureModal({
          title: 'ENTRADA BLOQUEADA',
          message: 'Calor insuportável! O roteiro exige que você conquiste o Cristal da Terra antes de vir queimar os pés no magma.'
        });
        return;
      }
      if (tile === '3' && !curPlayer.artifacts.includes('Fogo')) {
        lastBridgeWarnRef.current = now;
        soundFX.playCancel();
        setTreasureModal({
          title: 'ENTRADA BLOQUEADA',
          message: 'Ondas violentas barram a passagem! O programador exige o Cristal de Fogo antes de liberar a fase da água.'
        });
        return;
      }
      if (tile === '4' && !curPlayer.artifacts.includes('Agua')) {
        lastBridgeWarnRef.current = now;
        soundFX.playCancel();
        setTreasureModal({
          title: 'ENTRADA BLOQUEADA',
          message: 'Ventos cortantes! Pegue o Cristal da Água antes de tentar escalar a torre flutuante.'
        });
        return;
      }
      if ((tile === '5' || tile === 'F') && curPlayer.artifacts.length < 4) {
        lastBridgeWarnRef.current = now;
        soundFX.playCancel();
        setTreasureModal({
          title: 'PORTAL SELADO',
          message: `O Portal de Chaos exige os 4 Cristais Elementais! Você reuniu apenas ${curPlayer.artifacts.length} de 4. Nada de pular fases!`
        });
      }
    }
  };

  const handleCastleNpcInteract = (npc: TownNPC) => {
    if (isLifyeModePlayer(playerRef.current)) {
      if (npc.id === 'cornelia_king' && playerRef.current.storyFlags?.['boss_preludio_defeated'] && !playerRef.current.storyFlags?.['cornelia_king_rewarded']) {
        triggerCutscene('cornelia_king_victory');
      }
      return;
    }
    if (npc.id === 'cornelia_king') {
      if (player.storyFlags?.['boss_preludio_defeated'] && !player.storyFlags?.['cornelia_king_rewarded']) {
        triggerCutscene('cornelia_king_victory');
        return;
      }
      if (!player.storyFlags?.['cornelia_castle_audience']) {
        triggerCutscene('cornelia_castle_audience');
        return;
      }
      if (player.storyFlags?.['cornelia_bridge_unlocked']) {
        setActiveTownNpc({
          ...npc,
          dialogue: [
            'A Ponte Real de Cornélia após a Caverna do Prelúdio está aberta e o Mapa Oficial de Eldoria já é de vocês!',
            'Sigam para o leste rumo ao porto de Pravoca, bravos salvadores! Que discurso inspirador o meu, não acham?'
          ]
        });
        return;
      }
    }
    setActiveTownNpc(npc);
  };

  useEffect(() => {
    if (gameState === 'EXPLORATION' && !transitionInfo.isVisible && !activeCutscene && !treasureModal && !player.storyFlags?.['game_cleared'] && !isDevTestSessionRef.current) {
      if (isLifyeModePlayer(player)) {
        if (mapId === 'TOWN_PRAVOCA' && !player.storyFlags?.['pravoca_arrival']) {
          triggerCutscene('pravoca_arrival');
        } else if (mapId === 'DUNGEON_DESAFIO_3' && player.storyFlags?.['boss_desafio_defeated'] && !player.storyFlags?.['desafio_boss_victory_sage']) {
          triggerCutscene('desafio_boss_victory_sage');
        } else if (mapId === 'INTERIOR_CORNELIA_CASTLE' && player.storyFlags?.['boss_preludio_defeated'] && !player.storyFlags?.['cornelia_king_rewarded']) {
          triggerCutscene('cornelia_king_victory');
        } else if (
          mapId === 'TOWN_GAIA' &&
          player.artifacts.length >= 4 &&
          !player.storyFlags?.['gaia_sage_reunion'] &&
          !player.storyFlags?.['gaia_sage_chaos_voyage_done'] &&
          !player.storyFlags?.['gaia_destroyed'] &&
          !player.storyFlags?.['boss_final_defeated'] &&
          !player.storyFlags?.['chaos_defeated']
        ) {
          triggerCutscene('gaia_sage_reunion');
        } else if (mapId === 'DUNGEON_FINAL_5' && !player.storyFlags?.['lifye_chaos_empty_seen']) {
          triggerCutscene('lifye_chaos_empty');
        }
        return;
      }
      if (mapId === 'FOREST_PROLOGUE' && !player.storyFlags?.['forest_intro']) {
        triggerCutscene('forest_intro');
      } else if (mapId === 'OVERWORLD' && !player.storyFlags?.['intro_world']) {
        triggerCutscene('intro_world');
      } else if (mapId === 'TOWN_CORNELIA' && !player.storyFlags?.['cornelia_arrival']) {
        triggerCutscene('cornelia_arrival');
      } else if (mapId === 'TOWN_PRAVOCA' && !player.storyFlags?.['pravoca_arrival']) {
        triggerCutscene('pravoca_arrival');
      } else if (mapId === 'DUNGEON_DESAFIO_1' && !player.storyFlags?.['enter_desafio']) {
        triggerCutscene('enter_desafio');
      } else if (mapId === 'DUNGEON_DESAFIO_2' && !player.storyFlags?.['desafio_prison_arrival']) {
        triggerCutscene('desafio_prison_arrival');
      } else if (
        mapId === 'DUNGEON_DESAFIO_3' &&
        player.storyFlags?.['boss_desafio_defeated'] &&
        player.storyFlags?.['desafio_sage_joined'] &&
        !player.storyFlags?.['desafio_boss_victory_sage']
      ) {
        triggerCutscene('desafio_boss_victory_sage');
      } else if (mapId === 'INTERIOR_CORNELIA_CASTLE' && player.storyFlags?.['boss_preludio_defeated'] && !player.storyFlags?.['cornelia_king_rewarded']) {
        triggerCutscene('cornelia_king_victory');
      } else if (mapId === 'INTERIOR_CORNELIA_CASTLE' && !player.storyFlags?.['cornelia_castle_audience'] && !player.storyFlags?.['boss_preludio_defeated']) {
        triggerCutscene('cornelia_castle_audience');
      } else if (
        mapId === 'TOWN_GAIA' &&
        player.artifacts.length >= 4 &&
        !player.storyFlags?.['gaia_sage_reunion'] &&
        !player.storyFlags?.['gaia_sage_chaos_voyage_done'] &&
        !player.storyFlags?.['gaia_destroyed'] &&
        !player.storyFlags?.['boss_final_defeated'] &&
        !player.storyFlags?.['chaos_defeated']
      ) {
        if (player.x !== 16 || player.y !== 18) {
          const snapped = { ...player, x: 16, y: 18 };
          playerRef.current = snapped;
          setPlayer(curr => ({ ...curr, x: 16, y: 18 }));
        }
        triggerCutscene('gaia_sage_reunion');
      }
    }
  }, [gameState, mapId, player.storyFlags, player.artifacts.length, transitionInfo.isVisible, activeCutscene, treasureModal]);

  // Spawn logic based on map
  const spawnForMap = (mId: MapId, playerOverride?: Player) => {
    const p = playerOverride || player;
    let newEnemies: Enemy[] = [];

    // Mapa Vazio Pos-Jogo: Eldoria em paz sem chefes nem monstros comuns fora da Fenda Secreta
    const isEmptyPeacefulWorld = Boolean(p.storyFlags?.['empty_world'] || p.storyFlags?.['peaceful_world']);
    if (isEmptyPeacefulWorld && mId !== 'SECRET_RIFT') {
      setEnemies([]);
      return;
    }

    // Modo Lifye: Masmorra do Caos totalmente deserta e sem monstros ou chefes
    if (isLifyeModePlayer(p) && mId.startsWith('DUNGEON_FINAL')) {
      setEnemies([]);
      return;
    }

    // Modo Lifye na Fenda Secreta: os 7 herois originais aguardam na arena
    if (isLifyeModePlayer(p) && mId === 'SECRET_RIFT') {
      const is7HeroesDefeated = !!(p.storyFlags?.['secret_rift_7heroes_defeated'] || p.storyFlags?.['secret_hero_defeated']);
      if (!is7HeroesDefeated) {
        setEnemies([...SECRET_RIFT_HEROES]);
      } else {
        setEnemies([]);
      }
      return;
    }

    // Check for mini-boss on this floor
    const mini = getDungeonMiniBoss(mId);
    if (mini) {
      const isMiniDefeated = !!(
        p.storyFlags?.[`${mini.id}_defeated`] ||
        p.storyFlags?.[`${mId}_mini_boss_defeated`] ||
        p.storyFlags?.[`${mId}_defeated`] ||
        (mini.id === 'mini_boss_preludio' && p.storyFlags?.['mini_boss_preludio_defeated']) ||
        (mini.id === 'mini_boss_desafio' && p.storyFlags?.['mini_boss_desafio_defeated']) ||
        (mini.id === 'mini_boss_terra' && p.storyFlags?.['mini_boss_terra_defeated']) ||
        (mini.id === 'mini_boss_fogo' && p.storyFlags?.['mini_boss_fogo_defeated']) ||
        (mini.id === 'mini_boss_agua' && p.storyFlags?.['mini_boss_agua_defeated']) ||
        (mini.id === 'mini_boss_ar' && p.storyFlags?.['mini_boss_ar_defeated'])
      );
      if (!isMiniDefeated) {
        newEnemies.push(mini);
      }
    }

    // Check for boss on this floor
    if (isDungeonBossFloor(mId)) {
      if (mId === 'DUNGEON_FINAL_5') {
        if (!p.storyFlags?.['boss_final_defeated']) {
          const phase1Boss = GET_DUNGEON_BOSS(mId);
          if (phase1Boss) newEnemies.push(phase1Boss);
        } else if (!p.storyFlags?.['boss_chaos_defeated'] && !p.storyFlags?.['chaos_defeated']) {
          newEnemies.push(CHAOS_PHASE2_POSSESSED_KING);
        }
      } else {
        const boss = GET_DUNGEON_BOSS(mId);
        if (boss) {
          let isBossDefeated = !!(
            p.storyFlags?.[`${boss.id}_defeated`] ||
            p.storyFlags?.[`${mId}_boss_defeated`] ||
            (mId !== 'DUNGEON_FINAL_2' && mId !== 'DUNGEON_FINAL_3' && p.storyFlags?.[`${mId}_defeated`])
          );
          if (mId === 'DUNGEON_PRELUDIO_3' && (p.storyFlags?.['boss_preludio_defeated'] || p.storyFlags?.['boss_preludio'])) {
            isBossDefeated = true;
          } else if (mId === 'DUNGEON_DESAFIO_3' && (p.storyFlags?.['cidadela_desafios_defeated'] || p.storyFlags?.['boss_desafio_defeated'])) {
            isBossDefeated = true;
          } else if (mId === 'DUNGEON_TERRA_3' && (p.artifacts?.includes('Terra') || p.storyFlags?.['boss_terra_defeated'])) {
            isBossDefeated = true;
          } else if (mId === 'DUNGEON_FOGO_4' && (p.artifacts?.includes('Fogo') || p.storyFlags?.['boss_fogo_defeated'])) {
            isBossDefeated = true;
          } else if (mId === 'DUNGEON_AGUA_6' && (p.artifacts?.includes('Agua') || p.storyFlags?.['boss_agua_defeated'])) {
            isBossDefeated = true;
          } else if (mId === 'DUNGEON_AR_6' && (p.artifacts?.includes('Ar') || p.storyFlags?.['boss_ar_defeated'])) {
            isBossDefeated = true;
          } else if (mId === 'SECRET_RIFT' && (p.storyFlags?.['secret_rift_boss_defeated'] || p.storyFlags?.['boss_secret_rift_defeated'])) {
            isBossDefeated = true;
          }

          if (!isBossDefeated) {
            newEnemies.push(boss);
          }
        }
      }

      const extraBosses = getDungeonExtraBosses(mId);
      extraBosses.forEach(eb => {
        if (!p.storyFlags?.[`${eb.id}_defeated`]) {
          newEnemies.push(eb);
        }
      });
    } else if (mId.startsWith('TOWN_') || mId.startsWith('INTERIOR_') || mId.startsWith('DUNGEON_PASSAGEM')) {
      newEnemies = [];
    }

    setEnemies(newEnemies);
  };

  const handleStart = (slotId?: number) => {
    if (slotId) setActiveSlotId(slotId);
    setGameState('CHARACTER_CREATION');
  };

  const handleCreationComplete = (party: Hero[], options?: { lifyeMode?: boolean }) => {
    const fullParty = ensurePartyNames(party);
    const isLifyeSolo = Boolean(options?.lifyeMode || (fullParty.length === 1 && (fullParty[0]?.heroClass === 'Lifye' || fullParty[0]?.heroClass === 'Lifye Despertada')));

    if (isLifyeSolo) {
      const lifyePlayer: Player = {
        x: 36, y: 96,
        party: fullParty,
        reserveParty: fullParty,
        artifacts: [],
        inventory: { items: [], equipment: [] },
        gold: 50,
        lifyeMode: true,
        storyFlags: {
          lifye_mode: true,
          forest_intro: true,
          forest_companion_1: true,
          forest_companion_2: true,
          forest_companion_3: true,
          forest_ambush: true,
          forest_ambush_triggered: true,
          forest_victory: true,
          forest_prologue_completed: true,
          intro_world: true,
          cornelia_arrival: true,
          cornelia_castle_audience: true,
        }
      };
      playerRef.current = lifyePlayer;
      mapIdRef.current = 'OVERWORLD';
      overworldPosRef.current = { x: 36, y: 96 };
      setPlayer(lifyePlayer);
      setTotalSteps(0);
      setPlayTimeSeconds(0);
      setOverworldPos({ x: 36, y: 96 });
      setMapId('OVERWORLD');
      setArtifacts([
        { id: 'Terra', mapId: 'DUNGEON_TERRA_3', x: 8, y: 7, emoji: '' },
        { id: 'Fogo', mapId: 'DUNGEON_FOGO_4', x: 14, y: 7, emoji: '' },
        { id: 'Agua', mapId: 'DUNGEON_AGUA_6', x: 16, y: 9, emoji: '' },
        { id: 'Ar', mapId: 'DUNGEON_AR_6', x: 13, y: 8, emoji: '' }
      ]);
      spawnForMap('OVERWORLD', lifyePlayer);
      runFadeTransition(() => setGameState('EXPLORATION'), 'ELDORIA', 'MODO SOLO - LIFYE');
      return;
    }

    const leader = fullParty[0];
    const starterPlayer: Player = {
      x: 12, y: 19,
      party: [leader], // Only leader starts awake in the forest!
      reserveParty: fullParty, // All 4 heroes preserved so they can be reunited in the forest
      artifacts: [],
      inventory: { items: [], equipment: [...STARTER_EQUIPMENT_CATALOG] },
      gold: 50,
      storyFlags: {}
    };
    forestExitFadedRef.current = false;
    playerRef.current = starterPlayer;
    mapIdRef.current = 'FOREST_PROLOGUE';
    overworldPosRef.current = { x: 36, y: 96 };
    setPlayer(starterPlayer);
    setTotalSteps(0);
    setPlayTimeSeconds(0);
    setOverworldPos({ x: 36, y: 96 });
    setMapId('FOREST_PROLOGUE');
    
    // Set Artifacts locations on boss floors
    setArtifacts([
      { id: 'Terra', mapId: 'DUNGEON_TERRA_3', x: 8, y: 7, emoji: '' },
      { id: 'Fogo', mapId: 'DUNGEON_FOGO_4', x: 14, y: 7, emoji: '' },
      { id: 'Agua', mapId: 'DUNGEON_AGUA_6', x: 16, y: 9, emoji: '' },
      { id: 'Ar', mapId: 'DUNGEON_AR_6', x: 13, y: 8, emoji: '' }
    ]);
    
    spawnForMap('FOREST_PROLOGUE', starterPlayer);
    setGameState('STORY_CRAWL');
  };

  const escortToKingOfCornelia = () => {
    setPreludeGuardStep('NONE');
    setCurrentTownId('TOWN_CORNELIA');
    const corneliaReturn = { x: 36, y: 85 };
    overworldPosRef.current = corneliaReturn;
    setOverworldPos(corneliaReturn);
    setPlayer(curr => {
      const nextFlags = { ...(curr.storyFlags || {}), cornelia_arrival: true };
      const next = { ...curr, storyFlags: nextFlags };
      playerRef.current = next;
      return next;
    });
    changeMap('INTERIOR_CORNELIA_CASTLE', 11, 14, 'door', corneliaReturn);
  };

  const changeMap = (
    newMapId: MapId,
    startX: number,
    startY: number,
    soundType: 'door' | 'stairs' | 'teleport' = 'door',
    overworldOverride?: { x: number; y: number }
  ) => {
    if (isTransitioningRef.current) return;
    isTransitioningRef.current = true;

    if (soundType === 'stairs') {
      soundFX.playStairs();
    } else if (soundType === 'door') {
      soundFX.playDoor();
    } else {
      soundFX.playSelect();
    }

    const titleInfo = MAP_TITLES[newMapId] || { label: newMapId };
    setTransitionInfo({
      isVisible: true,
      label: titleInfo.label,
      subtitle: titleInfo.subtitle
    });

    setTimeout(() => {
      stepsSinceEncounter.current = 0;
      if (overworldOverride) {
        overworldPosRef.current = overworldOverride;
        setOverworldPos(overworldOverride);
      } else if (mapIdRef.current === 'OVERWORLD') {
        const curOw = { x: playerRef.current.x, y: playerRef.current.y };
        overworldPosRef.current = curOw;
        setOverworldPos(curOw);
      }

      const targetMap = MAPS[newMapId];
      let validX = startX;
      let validY = startY;
      if (targetMap && targetMap.length > 0) {
        validY = Math.max(0, Math.min(targetMap.length - 1, startY));
        const rowLen = targetMap[validY]?.length || targetMap[0]?.length || 1;
        validX = Math.max(0, Math.min(rowLen - 1, startX));
      }

      const nextStoryFlags =
        newMapId === 'DUNGEON_FINAL_5' && isLifyeModePlayer(playerRef.current)
          ? { ...(playerRef.current.storyFlags || {}), lifye_chaos_room_entered: true }
          : playerRef.current.storyFlags;
      const nextPlayer: Player = { ...playerRef.current, x: validX, y: validY, storyFlags: nextStoryFlags };
      playerRef.current = nextPlayer;
      mapIdRef.current = newMapId;

      setMapId(newMapId);
      setPlayer(curr => ({ ...curr, x: validX, y: validY, storyFlags: nextStoryFlags }));
      spawnForMap(newMapId, nextPlayer);

      setTimeout(() => {
        setTransitionInfo({ isVisible: false });
        isTransitioningRef.current = false;
      }, 350);
    }, 280);
  };

  const runFadeTransition = (callback: () => void, label?: string, subtitle?: string) => {
    if (isTransitioningRef.current) return;
    isTransitioningRef.current = true;
    setTransitionInfo({ isVisible: true, label, subtitle });
    setTimeout(() => {
      callback();
      setTimeout(() => {
        setTransitionInfo({ isVisible: false });
        isTransitioningRef.current = false;
      }, 350);
    }, 280);
  };

  const getSafeOverworldReturn = (pos: { x: number; y: number }): { x: number; y: number } => {
    const owMap = MAPS.OVERWORLD;
    if (!owMap || owMap.length === 0) return pos;
    const isWalkableOw = (x: number, y: number) => {
      const t = owMap[y]?.[x];
      return Boolean(t && ['.', 'D', 'B', 'S', 'T', 'G', '7'].includes(t));
    };
    const candidates = [
      { x: pos.x, y: pos.y },
      { x: pos.x, y: Math.min(owMap.length - 1, pos.y + 1) },
      { x: pos.x, y: Math.max(0, pos.y - 1) },
      { x: Math.min(owMap[0].length - 1, pos.x + 1), y: pos.y },
      { x: Math.max(0, pos.x - 1), y: pos.y }
    ];
    for (const c of candidates) {
      if (isWalkableOw(c.x, c.y)) {
        return c;
      }
    }
    for (let r = 2; r <= 12; r++) {
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (Math.abs(dx) !== r && Math.abs(dy) !== r) continue;
          const cx = Math.max(0, Math.min(owMap[0].length - 1, pos.x + dx));
          const cy = Math.max(0, Math.min(owMap.length - 1, pos.y + dy));
          if (isWalkableOw(cx, cy)) {
            return { x: cx, y: cy };
          }
        }
      }
    }
    return { x: 36, y: 85 };
  };

  const handleForestCompanionInteract = (companionIndex: 1 | 2 | 3) => {
    const curPlayer = playerRef.current;
    const reserve = curPlayer.reserveParty && curPlayer.reserveParty.length >= 4 ? curPlayer.reserveParty : curPlayer.party;
    const leader = curPlayer.party[0] || reserve[0];
    const comp1 = reserve[1];
    const comp2 = reserve[2];
    const comp3 = reserve[3];

    const isComp1Recruited = Boolean(
      curPlayer.storyFlags?.['forest_companion_1'] ||
      (comp1 ? curPlayer.party.some(h => h.id === comp1.id) : curPlayer.party.length >= 2)
    );
    const isComp2Recruited = Boolean(
      curPlayer.storyFlags?.['forest_companion_2'] ||
      (comp2 ? curPlayer.party.some(h => h.id === comp2.id) : curPlayer.party.length >= 3)
    );
    const isComp3Recruited = Boolean(
      curPlayer.storyFlags?.['forest_companion_3'] ||
      (comp3 ? curPlayer.party.some(h => h.id === comp3.id) : curPlayer.party.length >= 4)
    );

    const leaderLabel = `${leader?.name || 'Herói 1'} - ${formatHeroClassLabel(leader?.heroClass || 'Guerreiro')}`;
    const comp1Name = comp1?.name || 'Herói 2';
    const comp2Name = comp2?.name || 'Herói 3';
    const comp3Name = comp3?.name || 'Herói 4';

    if (companionIndex === 1) {
      if (isComp1Recruited) return;
      soundFX.playSelect();
      triggerCutscene('forest_companion_1');
      return;
    }

    if (companionIndex === 2) {
      if (isComp2Recruited) return;
      if (!isComp1Recruited) {
        soundFX.playCancel();
        const en = isEnglish();
        setCutsceneStepIndex(0);
        setActiveCutscene({
          id: 'forest_order_blocked_2',
          title: en ? 'SCRIPT LOCKED' : 'ROTEIRO BLOQUEADO',
          messages: [
            {
              speaker: `${comp2Name} - ${formatHeroClassLabel(comp2?.heroClass || 'Ladrao')}`,
              text: en
                ? `Whoa, slow down! The script refuses to let you skip ahead and talk to me before recruiting ${comp1Name}. Nobody is writing a million branching dialogues just because you wandered out of order!`
                : `Ei, calma aí! O roteiro não deixa você pular a ordem e falar comigo antes de recrutar ${comp1Name}. Não vamos escrever um milhão de diálogos diferentes só porque você resolveu andar fora de ordem no matagal!`
            },
            {
              speaker: leaderLabel,
              text: en
                ? `Fair enough. Let me grab ${comp1Name} in the southwest clearing first.`
                : `Faz sentido. Vou buscar ${comp1Name} na clareira ao sudoeste primeiro.`
            }
          ],
          onComplete: () => setActiveCutscene(null)
        });
        return;
      }
      soundFX.playSelect();
      triggerCutscene('forest_companion_2');
      return;
    }

    if (isComp3Recruited) return;
    if (!isComp1Recruited || !isComp2Recruited) {
      soundFX.playCancel();
      const en = isEnglish();
      const missingText = en
        ? (!isComp1Recruited && !isComp2Recruited
            ? `Hold it! The script will not let you start with the third companion and leave ${comp1Name} and ${comp2Name} rotting in the bushes. Nobody is coding a million alternate scenes!`
            : `Whoa there! You grabbed ${comp1Name}, yet the script forbids skipping ${comp2Name}! Do things out of order and the dialogue breaks completely.`)
        : (!isComp1Recruited && !isComp2Recruited
            ? `Opa! O roteiro não deixa você começar pelo terceiro companheiro e deixar ${comp1Name} e ${comp2Name} plantados no mato. Ninguém aqui quer programar um milhão de diálogos distintos pra ordem estranha!`
            : `Alto lá! Você já pegou ${comp1Name}, mas o roteiro não deixa pular ${comp2Name}! Sem seguir a ordem correta, os diálogos da cena quebram todos.`);
      const replyText = en
        ? (!isComp1Recruited && !isComp2Recruited
            ? `Alright, script police. ${comp1Name} first, then ${comp2Name}, then I will come back here.`
            : `Got it. Going to pick up ${comp2Name} on the east side before finishing the quartet.`)
        : (!isComp1Recruited && !isComp2Recruited
            ? `Certo, fiscal de roteiro. Primeiro ${comp1Name}, depois ${comp2Name}, e só aí eu volto aqui.`
            : `Entendido. Vou buscar ${comp2Name} no lado leste primeiro antes de fechar o quarteto.`);
      setCutsceneStepIndex(0);
      setActiveCutscene({
        id: 'forest_order_blocked_3',
        title: en ? 'SCRIPT LOCKED' : 'ROTEIRO BLOQUEADO',
        messages: [
          {
            speaker: `${comp3Name} - ${formatHeroClassLabel(comp3?.heroClass || 'Mago Branco')}`,
            text: missingText
          },
          {
            speaker: leaderLabel,
            text: replyText
          }
        ],
        onComplete: () => setActiveCutscene(null)
      });
      return;
    }

    soundFX.playSelect();
    forestExitFadedRef.current = false;
    bgm.playLockesTheme();
    triggerCutscene('forest_companion_3');
  };

  const handleInteract = (facingDir: 0 | 1 | 2 | 3 = 0) => {
    if (gameStateRef.current !== 'EXPLORATION' || isExploreLockedRef.current || isTransitioningRef.current) return;

    const curMapId = mapIdRef.current;
    const currentMap = MAPS[curMapId];
    if (!currentMap) return;

    const curPlayer = playerRef.current;
    // Strict facing direction: 0 = Down, 1 = Up, 2 = Left, 3 = Right
    const dx = facingDir === 3 ? 1 : facingDir === 2 ? -1 : 0;
    const dy = facingDir === 0 ? 1 : facingDir === 1 ? -1 : 0;

    const targetX = curPlayer.x + dx;
    const targetY = curPlayer.y + dy;

    if (targetY < 0 || targetY >= currentMap.length || targetX < 0 || targetX >= currentMap[0].length) {
      return;
    }

    if (curMapId === 'FOREST_PROLOGUE') {
      const reserve = curPlayer.reserveParty && curPlayer.reserveParty.length >= 4 ? curPlayer.reserveParty : curPlayer.party;
      const hasComp1 = Boolean(curPlayer.storyFlags?.['forest_companion_1'] || (reserve[1] && curPlayer.party.some(h => h.id === reserve[1].id)));
      const hasComp2 = Boolean(curPlayer.storyFlags?.['forest_companion_2'] || (reserve[2] && curPlayer.party.some(h => h.id === reserve[2].id)));
      const hasComp3 = Boolean(curPlayer.storyFlags?.['forest_companion_3'] || (reserve[3] && curPlayer.party.some(h => h.id === reserve[3].id)));

      if (targetX === 4 && targetY === 16 && !hasComp1) {
        handleForestCompanionInteract(1);
        return;
      }
      if (targetX === 19 && targetY === 12 && !hasComp2) {
        handleForestCompanionInteract(2);
        return;
      }
      if (targetX === 5 && targetY === 6 && !hasComp3) {
        handleForestCompanionInteract(3);
        return;
      }
    }

    const tile = currentMap[targetY][targetX];

    // 1. Check Living Bosses / Enemies on Map (Must be directly facing the enemy)
    if (!mapId.startsWith('TOWN_') && !mapId.startsWith('INTERIOR_')) {
      const hitEnemy = enemies.find(e => e.x === targetX && e.y === targetY);
      if (hitEnemy) {
        if (hitEnemy.id === 'boss_secret_rift' && !curPlayer.storyFlags?.['secret_rift_encounter_seen']) {
          triggerCutscene('secret_rift_encounter', true);
          return;
        }
        if (hitEnemy.id?.startsWith('secret_hero_') && !curPlayer.storyFlags?.['lifye_secret_rift_7heroes_seen']) {
          triggerCutscene('lifye_secret_rift_7heroes', true);
          return;
        }
        if (hitEnemy.id === 'boss_final' && !curPlayer.storyFlags?.['chaos_villain_monologue']) {
          triggerCutscene('chaos_villain_monologue', true);
          return;
        }
        soundFX.playBattleStart();
        const isRegularFieldEnemy =
          !hitEnemy.isBoss &&
          !hitEnemy.isMiniBoss &&
          hitEnemy.type !== 'boss' &&
          !hitEnemy.type?.startsWith('boss_') &&
          !hitEnemy.type?.startsWith('mini_boss_') &&
          !hitEnemy.id?.startsWith('boss') &&
          !hitEnemy.id?.startsWith('mini_boss_') &&
          !hitEnemy.id?.startsWith('secret_hero_') &&
          !hitEnemy.id?.startsWith('rematch_');
        let encounterGroup: Enemy[];
        if (isRegularFieldEnemy) {
          const squad = generateCombatEnemies(curMapId, player.party, false);
          const leadGuard: Enemy = {
            ...hitEnemy,
            enemyType: hitEnemy.type,
            isBoss: false,
            isMiniBoss: false,
          };
          encounterGroup = squad && squad.length > 0 ? [leadGuard, ...squad.slice(1)] : [leadGuard];
        } else {
          encounterGroup = generateCombatEnemies(curMapId, player.party, true, hitEnemy);
        }
        setCombatEnemies(encounterGroup);
        setGameState('ENCOUNTER_TRANSITION');
        setTimeout(() => {
          setGameState('COMBAT');
        }, 850);
        return;
      }
    }

    // 2. Check Town & Interior NPCs & Facilities (Must be directly facing)
    if (mapId.startsWith('TOWN_') || mapId.startsWith('INTERIOR_')) {
      const cfg = TOWNS_CONFIG[mapId] || TOWNS_CONFIG[currentTownId];

      // NPC interaction directly facing NPC
      if (cfg) {
        const matched = cfg.npcs.find(n => n.x === targetX && n.y === targetY)
          || (mapId.startsWith('TOWN_') && cfg.npcs.find(n => Math.abs(n.x - targetX) <= 1 && Math.abs(n.y - targetY) <= 1 && tile === 'N'));
        if (matched) {
          soundFX.playSelect();
          if (mapId === 'INTERIOR_CORNELIA_CASTLE') {
            handleCastleNpcInteract(matched);
            return;
          }
          if (mapId.startsWith('INTERIOR_')) {
            const estType: ClerkEstablishmentType = mapId.includes('_SHOP')
              ? 'SHOP'
              : mapId.includes('_TOOLSMITH')
              ? 'TOOLSMITH'
              : mapId.includes('_INN')
              ? 'INN'
              : 'HOUSE';
            if (isLifyeModePlayer(curPlayer) && estType === 'HOUSE') {
              return;
            }

            setClerkModal({
              isOpen: true,
              establishmentType: estType,
              townName: TOWNS_CONFIG[currentTownId]?.name || 'Eldoria',
              establishmentName: cfg?.name || 'Balcão Comercial',
              clerk: matched,
              shopItems: cfg?.shopItems || TOWNS_CONFIG[currentTownId]?.shopItems || [],
              toolsmithWeapons: cfg?.toolsmithWeapons || TOWNS_CONFIG[currentTownId]?.toolsmithWeapons || [],
              toolsmithEquipment: cfg?.toolsmithEquipment || TOWNS_CONFIG[currentTownId]?.toolsmithEquipment || [],
              innCost: cfg?.innCost ?? 0
            });
            return;
          }
          if (isLifyeModePlayer(curPlayer)) {
            if (matched.id === 'pravoca_captain') {
              setBoatModal({
                isOpen: true,
                currentPort: 'PORTO_PRAVOCA',
                captainName: 'Capitão Drake'
              });
            }
            return;
          }
          setActiveTownNpc(matched);
          return;
        }
      }

      // Town Building entrances (when facing specific front door entrance on TOWN_ map)
      if (mapId.startsWith('TOWN_')) {
        const targetBuilding = getTownBuildingAt(mapId, targetX, targetY);
        if (targetBuilding && player.x === targetBuilding.doorstepX && player.y === targetBuilding.doorstepY && targetX === targetBuilding.doorstepX && targetY === targetBuilding.maxY) {
          const interiorSpawn = getInteriorEntranceSpawn(targetBuilding.interiorMap);
          changeMap(targetBuilding.interiorMap, interiorSpawn.x, interiorSpawn.y, 'door');
          return;
        }
        if (tile === '<') {
          const safePos = getSafeOverworldReturn(overworldPos);
          changeMap('OVERWORLD', safePos.x, safePos.y, 'door');
          return;
        }
      }

      // Interior Counter / Desk / Beds / Bookshelves / Hearth / Exit
      if (mapId.startsWith('INTERIOR_')) {
        const shopkeeper = cfg?.npcs[0];
        const isFacingClerkDesk = mapId !== 'INTERIOR_CORNELIA_CASTLE' && shopkeeper && (
          (targetX === shopkeeper.x && targetY === shopkeeper.y) ||
          (tile === 'T' && Math.abs(targetX - shopkeeper.x) <= 3 && Math.abs(targetY - shopkeeper.y) <= 2)
        );

        if (isFacingClerkDesk && shopkeeper) {
          soundFX.playSelect();
          const estType: ClerkEstablishmentType = mapId.includes('_SHOP')
            ? 'SHOP'
            : mapId.includes('_TOOLSMITH')
            ? 'TOOLSMITH'
            : mapId.includes('_INN')
            ? 'INN'
            : 'HOUSE';

          setClerkModal({
            isOpen: true,
            establishmentType: estType,
            townName: TOWNS_CONFIG[currentTownId]?.name || 'Eldoria',
            establishmentName: cfg?.name || 'Balcão Comercial',
            clerk: shopkeeper,
            shopItems: cfg?.shopItems || TOWNS_CONFIG[currentTownId]?.shopItems || [],
            toolsmithWeapons: cfg?.toolsmithWeapons || TOWNS_CONFIG[currentTownId]?.toolsmithWeapons || [],
            toolsmithEquipment: cfg?.toolsmithEquipment || TOWNS_CONFIG[currentTownId]?.toolsmithEquipment || [],
            innCost: cfg?.innCost ?? 0
          });
          return;
        }

        // Interior Exit (when facing exit doorway)
        if (tile === '<') {
          const bldg = getTownBuildingByInterior(mapId);
          if (bldg) {
            changeMap(bldg.townId as MapId, bldg.doorstepX, bldg.doorstepY, 'door');
            return;
          }
          const parentTown: MapId = mapId.includes('CORNELIA') ? 'TOWN_CORNELIA' : mapId.includes('PRAVOCA') ? 'TOWN_PRAVOCA' : 'TOWN_GAIA';
          const townSpawn = getTownEntranceSpawn(parentTown);
          changeMap(parentTown, townSpawn.x, townSpawn.y, 'door');
          return;
        }

        if (tile === 'T') {
          soundFX.playSelect();
          if (mapId.includes('_SHOP')) {
            setTreasureModal({
              title: 'MESA DE PROVISÕES',
              message: 'Caixas com ervas e suprimentos organizados. Para comprar, vender ou conversar fale com o balconista no centro do balcão.'
            });
            return;
          }
          if (mapId.includes('_TOOLSMITH')) {
            setTreasureModal({
              title: 'BANCADA DE TRABALHO',
              message: 'Ferramentas de lapidação e moldes de lâminas. Para forjar armas fale diretamente com o ferreiro no balcão.'
            });
            return;
          }
          if (mapId.includes('_INN')) {
            setTreasureModal({
              title: 'MESA DA TAVERNA',
              message: 'Uma mesa de madeira nobre com canecas e toalhas limpas. Fale com a recepcionista no balcão para descansar a trupe.'
            });
            return;
          }
          if (mapId.includes('_HOUSE')) {
            setTreasureModal({
              title: 'MESA DE ESTUDOS',
              message: 'Mapas antigos e anotações de viagem espalhados sobre a mesa.'
            });
            return;
          }
          if (mapId.includes('_CASTLE')) {
            setTreasureModal({
              title: 'REGISTROS DO REINO',
              message: 'Decretos reais genéricos sobre pontes travadas, gárgulas inconvenientes e mapas guardados a sete chaves.'
            });
            return;
          }
        }
        if (tile === 'E') {
          soundFX.playSelect();
          setTreasureModal({
            title: 'BIGORNA DA OFICINA',
            message: 'Uma bigorna maciça de ferro temperado. Fale com o ferreiro no balcão para encomendar armamentos.'
          });
          return;
        }
        if (tile === 'I') {
          soundFX.playSelect();
          setTreasureModal({
            title: 'ACOMODAÇÕES DA ESTALAGEM',
            message: 'Camas com lençóis de linho confortáveis. Fale com o atendente no balcão de recepção para recuperar as forças da trupe.'
          });
          return;
        }
        if (tile === 'B') {
          soundFX.playSelect();
          let bookLore = 'Manual de Exploração: Dicas para enfrentar os quatro guardiões elementais de Eldoria.';
          if (mapId.includes('PRAVOCA')) {
            bookLore = 'Tratado de Metalurgia: Segredos da forja vulcânica e manipulação de minérios raros.';
          } else if (mapId.includes('GAIA')) {
            bookLore = 'Tratado dos Sábios: O equilíbrio entre as forças arcanas e os cristais ancestrais.';
          }
          setTreasureModal({
            title: 'ESTANTE DE LIVROS',
            message: bookLore
          });
          return;
        }
        if (tile === 'H') {
          soundFX.playSelect();
          setTreasureModal({
            title: 'LAREIRA AQUECIDA',
            message: 'Brasas vermelhas crepitam suavemente, mantendo o ambiente acolhedor e seguro.'
          });
          return;
        }
      }
    }

    // 3. Dungeon Healing Crystals ('N'), Colosseum Gate, Secret Prison & Templo do Caos Gates ('G', 'I')
    if (mapId.startsWith('DUNGEON_') && tile === 'N') {
      soundFX.playMenuHeal();
      setPlayer(prev => ({
        ...prev,
        party: prev.party.map(hero => ({
          ...hero,
          stats: {
            ...hero.stats,
            hp: hero.stats.maxHp,
            mp: hero.stats.maxMp,
            sp: Math.min(getHeroMaxSp(hero), hero.stats.sp || 0),
            maxSp: getHeroMaxSp(hero)
          },
          debuffs: []
        }))
      }));
      setTreasureModal({
        title: 'CRISTAL DE CURA ANCESTRAL',
        message: 'Uma luz sagrada envolveu o grupo! HP, MP e condições negativas de todos os heróis foram completamente restaurados.'
      });
      return;
    }

    if (mapId === 'DUNGEON_DESAFIO_1' && tile === 'G' && !player.storyFlags?.['desafio_gate_opened']) {
      if (!player.storyFlags?.['mini_boss_desafio_defeated']) {
        soundFX.playCancel();
        setTreasureModal({
          title: 'PORTÃO DO COLISEU TRANCADO',
          message: 'O grande portão norte do Coliseu está selado por magia dos campeões. Derrote o Campeão do Coliseu no centro da arena primeiro!'
        });
        return;
      }
      triggerCutscene('desafio_secret_gate');
      return;
    }
    if ((mapId === 'DUNGEON_DESAFIO_2' || mapId === 'DUNGEON_DESAFIO_3' || mapId === 'DUNGEON_FINAL_1' || (mapId === 'DUNGEON_FINAL_4' && targetY >= 8)) && tile === 'G') {
      const gateFlag = `prison_gate_${mapId}_${targetX}_${targetY}`;
      if (!player.storyFlags?.[gateFlag]) {
        soundFX.playDoor();
        setPlayer(prev => ({
          ...prev,
          storyFlags: { ...(prev.storyFlags || {}), [gateFlag]: true }
        }));
        showFieldToast('PORTÃO DA CELA ABERTO', 'As grades de ferro enferrujadas abriram com um rangido.');
        return;
      }
    }
    if (mapId === 'DUNGEON_FINAL_2' && tile === 'G' && !player.storyFlags?.['final2_gate_opened'] && !isLifyeModePlayer(curPlayer)) {
      if (!player.storyFlags?.['rematch_boss_terra_defeated'] || !player.storyFlags?.['rematch_boss_fogo_defeated']) {
        soundFX.playCancel();
        setTreasureModal({
          title: 'PORTÃO ELEMENTAL SELADO',
          message: 'O selo de Terra e Fogo mantém esta passagem fechada! Derrote Lich e Marilith nas câmaras ao norte primeiro.'
        });
        return;
      }
      soundFX.playDoor();
      setPlayer(prev => ({
        ...prev,
        storyFlags: { ...(prev.storyFlags || {}), final2_gate_opened: true }
      }));
      showFieldToast('SELO DE TERRA E FOGO QUEBRADO', 'O portão para a escadaria inferior foi destrancado.');
      return;
    }
    if (mapId === 'DUNGEON_FINAL_3' && tile === 'G' && !player.storyFlags?.['final3_gate_opened'] && !isLifyeModePlayer(curPlayer)) {
      if (!player.storyFlags?.['rematch_boss_agua_defeated'] || !player.storyFlags?.['rematch_boss_ar_defeated']) {
        soundFX.playCancel();
        setTreasureModal({
          title: 'PORTÃO ELEMENTAL SELADO',
          message: 'O selo de Água e Ar bloqueia a descida! Derrote Kraken e Tiamat nesta área primeiro.'
        });
        return;
      }
      soundFX.playDoor();
      setPlayer(prev => ({
        ...prev,
        storyFlags: { ...(prev.storyFlags || {}), final3_gate_opened: true }
      }));
      showFieldToast('SELO DE ÁGUA E AR QUEBRADO', 'O portão para a Ponte dos Seis Ecos foi aberto.');
      return;
    }
    if ((mapId.startsWith('DUNGEON_DESAFIO') || mapId === 'DUNGEON_FINAL_1') && tile === 'I') {
      soundFX.playCursor();
      showFieldToast('GRADES DE FERRO', 'Celas antigas escondidas sob o Coliseu. Procure o portão com cadeado para entrar.');
      return;
    }

    // 3b. Dungeon Stairs Interaction (Facing stairs)
    if (tile === '>' || (tile === '<' && !mapId.startsWith('INTERIOR_') && !mapId.startsWith('TOWN_'))) {
      const stairTrans = findStairTransition(mapId, tile as ('>' | '<'), targetX, targetY);
      if (stairTrans) {
        if (stairTrans.targetMapId === 'OVERWORLD') {
          const safePos = curMapId.startsWith('DUNGEON_PASSAGEM')
            ? getSafeOverworldReturn({ x: stairTrans.targetX, y: stairTrans.targetY })
            : getSafeOverworldReturn(overworldPos);
          if (curMapId.startsWith('DUNGEON_PASSAGEM')) {
            overworldPosRef.current = safePos;
            setOverworldPos(safePos);
          }
          changeMap('OVERWORLD', safePos.x, safePos.y, stairTrans.sound || 'door');
        } else {
          changeMap(stairTrans.targetMapId as MapId, stairTrans.targetX, stairTrans.targetY, stairTrans.sound || 'stairs');
        }
        return;
      }
      if (tile === '<') {
        const safePos = getSafeOverworldReturn(overworldPos);
        changeMap('OVERWORLD', safePos.x, safePos.y, 'door');
        return;
      }
    }

    // 4. Check Treasure Chests (Facing chest OR standing on chest)
    let chestX = -1;
    let chestY = -1;
    if (tile === 'X') {
      chestX = targetX;
      chestY = targetY;
    } else if (currentMap[player.y]?.[player.x] === 'X') {
      chestX = player.x;
      chestY = player.y;
    }

    if (chestX >= 0 && chestY >= 0) {
      const chestKey = `${mapId}_${chestX}_${chestY}`;
      const opened = player.openedChests || [];
      if (opened.includes(chestKey)) {
        soundFX.playCursor();
        setTreasureModal({
          title: 'BAÚ VAZIO',
          message: 'O baú está completamente vazio! Alguém chegou antes ou o desenvolvedor esqueceu de colocar loot.'
        });
        return;
      }

      const data = CHESTS_DATA[chestKey] || { type: 'gold', gold: 150, name: '150 Moedas de Ouro' };
      soundFX.playLevelUp();

      setPlayer(prev => {
        let newGold = prev.gold;
        let newItems = [...prev.inventory.items];
        let newParty = [...prev.party];
        let newEquipList = [...(prev.inventory?.equipment || [])];

        if (data.type === 'gold' && data.gold) {
          newGold += data.gold;
        } else if (data.type === 'item' && data.itemId) {
          const itemDef = ITEMS[data.itemId] || { id: data.itemId, name: data.name, heal: 60, price: 50, count: 1, desc: '' };
          const hasExisting = newItems.some(i => i.id === itemDef.id);
          if (hasExisting) {
            newItems = newItems.map(i => i.id === itemDef.id ? { ...i, count: (i.count || 0) + 1 } : i);
          } else {
            newItems = [...newItems, { ...itemDef, count: 1 }];
          }
        } else if (data.type === 'weapon' && data.weaponId) {
          const wepDef = WEAPONS[data.weaponId];
          if (wepDef && newParty.length > 0) {
            newParty[0] = { ...newParty[0], weapon: wepDef };
          }
          if (wepDef) {
            const isMageWeapon = wepDef.type === 'cajado' || wepDef.type === 'magic' || (wepDef.magPwr || 0) > 0;
            newEquipList = [
              ...newEquipList,
              {
                id: `weapon_${wepDef.id}_${Date.now()}`,
                name: wepDef.name,
                slot: 'rHand',
                batPwr: wepDef.damage,
                vigor: isMageWeapon ? undefined : Math.max(1, Math.round(wepDef.damage * 0.12)),
                magPwr: wepDef.magPwr ?? (isMageWeapon ? Math.max(8, Math.round(wepDef.damage * 0.7)) : undefined),
                magDef: wepDef.magDef,
                mBlock: wepDef.mBlock,
                icon: 'weapon',
                desc: wepDef.desc || `Arma encontrada em baú com poder de ataque ${wepDef.damage}`
              }
            ];
          }
        }

        return {
          ...prev,
          gold: newGold,
          inventory: {
            ...prev.inventory,
            items: newItems,
            equipment: newEquipList
          },
          party: newParty,
          openedChests: [...opened, chestKey]
        };
      });

      setTreasureModal({
        title: 'BAÚ DE TESOURO',
        message: `Recebeu * ${data.name} *!`
      });
      return;
    }

    // 5. Overworld Ship Landings & Sea Piers (prevents stranding on closed Chaos Island)
    if (mapId === 'OVERWORLD') {
      if (player.x >= 18 && player.x <= 19 && player.y >= 13 && player.y <= 15 && facingDir === 3) {
        soundFX.playSelect();
        setBoatModal({
          isOpen: true,
          currentPort: 'CAIS_CHAOS',
          captainName: 'Navio Ancestral'
        });
        return;
      }
      if (player.x >= 31 && player.x <= 34 && player.y >= 13 && player.y <= 16 && tile === '~') {
        soundFX.playSelect();
        setBoatModal({
          isOpen: true,
          currentPort: 'CAIS_CONTINENTE',
          captainName: 'Navio Ancestral'
        });
        return;
      }
      if (player.x >= 143 && player.x <= 148 && player.y >= 106 && player.y <= 111 && tile === '~') {
        soundFX.playSelect();
        setBoatModal({
          isOpen: true,
          currentPort: 'CAIS_VULCAO',
          captainName: 'Navio Ancestral'
        });
        return;
      }
      if (
        tile === '0' &&
        !isLifyeModePlayer(curPlayer) &&
        !curPlayer.storyFlags?.['cornelia_castle_audience'] &&
        !curPlayer.storyFlags?.['boss_preludio_defeated']
      ) {
        soundFX.playCancel();
        openPreludeGuardWarning(curPlayer);
        return;
      }
      if (tile === '7') {
        const owPos = { x: player.x, y: player.y };
        overworldPosRef.current = owPos;
        setOverworldPos(owPos);
        if (targetX > 100) {
          changeMap('DUNGEON_PASSAGEM_1', 54, 17, 'stairs');
        } else {
          changeMap('DUNGEON_PASSAGEM_2', 4, 2, 'stairs');
        }
        return;
      }
      const hasWinCondition = canAccessSecretRift(curPlayer);
      if (hasWinCondition && targetX === 7 && targetY === 88) {
        const owPos = { x: 7, y: 89 };
        overworldPosRef.current = owPos;
        setOverworldPos(owPos);
        const spawn = getDungeonEntranceSpawn('SECRET_RIFT');
        changeMap('SECRET_RIFT', spawn.x, spawn.y, 'teleport');
        return;
      }
    }
  };

  const handleMove = (dx: number, dy: number, expectedFromX?: number, expectedFromY?: number): MoveStepResult => {
    const prev = playerRef.current;
    const curMapId = mapIdRef.current;

    if (gameStateRef.current !== 'EXPLORATION' || isExploreLockedRef.current || isTransitioningRef.current) {
      return { status: 'blocked', x: prev.x, y: prev.y };
    }

    const currentMap = MAPS[curMapId];
    if (!currentMap || currentMap.length === 0) {
      return { status: 'blocked', x: prev.x, y: prev.y };
    }

    // Auto-recover if player was stuck out of bounds from a legacy save or previous bad coordinates
    const curTile = currentMap[prev.y]?.[prev.x];
    if (
      prev.y >= currentMap.length ||
      prev.x >= (currentMap[prev.y]?.length || currentMap[0]?.length || 0) ||
      prev.y < 0 ||
      prev.x < 0 ||
      (curMapId === 'SECRET_RIFT' && (curTile === '~' || curTile === 'W'))
    ) {
      const safeSpawn = curMapId.startsWith('DUNGEON_') ? getDungeonSafeFloorSpawn(curMapId) : getDungeonEntranceSpawn(curMapId);
      const recovered = { ...prev, x: safeSpawn.x, y: safeSpawn.y };
      playerRef.current = recovered;
      setPlayer(curr => ({ ...curr, x: safeSpawn.x, y: safeSpawn.y }));
      return { status: 'moved', x: safeSpawn.x, y: safeSpawn.y };
    }

    // Guard against stale origin desync
    if (
      expectedFromX !== undefined &&
      expectedFromY !== undefined &&
      (prev.x !== expectedFromX || prev.y !== expectedFromY)
    ) {
      return { status: 'blocked', x: prev.x, y: prev.y };
    }

    const newX = prev.x + dx;
    const newY = prev.y + dy;

    if (newY < 0 || newY >= currentMap.length || newX < 0 || newX >= (currentMap[newY]?.length || currentMap[0]?.length || 0)) {
      return { status: 'blocked', x: prev.x, y: prev.y };
    }

    const tile = currentMap[newY][newX];

    // Interior exit doorway (<)
    if (curMapId.startsWith('INTERIOR_') && tile === '<') {
      const b = getTownBuildingByInterior(curMapId);
      if (b) {
        changeMap(b.townId as MapId, b.doorstepX, b.doorstepY, 'door');
        return { status: 'transitioned', x: prev.x, y: prev.y };
      }
      const parentTown: MapId = curMapId.includes('CORNELIA') ? 'TOWN_CORNELIA' : curMapId.includes('PRAVOCA') ? 'TOWN_PRAVOCA' : 'TOWN_GAIA';
      const townSpawn = getTownEntranceSpawn(parentTown);
      changeMap(parentTown, townSpawn.x, townSpawn.y, 'door');
      return { status: 'transitioned', x: prev.x, y: prev.y };
    }

    // Town building doorways (only entered when moving UP from the front street into door threshold)
    if (curMapId.startsWith('TOWN_')) {
      const targetBuilding = getTownBuildingAt(curMapId, newX, newY);
      if (targetBuilding && prev.y === targetBuilding.doorstepY && newX === targetBuilding.doorstepX && newY === targetBuilding.maxY) {
        const interiorSpawn = getInteriorEntranceSpawn(targetBuilding.interiorMap);
        changeMap(targetBuilding.interiorMap, interiorSpawn.x, interiorSpawn.y, 'door');
        return { status: 'transitioned', x: prev.x, y: prev.y };
      }
    }

    // Solid tiles that block walking (chests 'X' are NOT walls and are traversable)
    if (curMapId.startsWith('INTERIOR_')) {
      if (tile === 'W' || tile === 'T' || tile === 'I' || tile === 'B' || tile === 'H' || tile === 'E') {
        return { status: 'blocked', x: prev.x, y: prev.y };
      }
    } else {
      if (curMapId === 'DUNGEON_DESAFIO_1' && tile === 'G' && !prev.storyFlags?.['desafio_gate_opened']) {
        return { status: 'blocked', x: prev.x, y: prev.y };
      }
      if ((curMapId === 'DUNGEON_DESAFIO_2' || curMapId === 'DUNGEON_DESAFIO_3' || curMapId === 'DUNGEON_FINAL_1') && tile === 'G' && !prev.storyFlags?.[`prison_gate_${curMapId}_${newX}_${newY}`] && !(isLifyeModePlayer(prev) && curMapId === 'DUNGEON_FINAL_1')) {
        return { status: 'blocked', x: prev.x, y: prev.y };
      }
      if (curMapId === 'DUNGEON_FINAL_2' && tile === 'G' && !prev.storyFlags?.['final2_gate_opened'] && !isLifyeModePlayer(prev)) {
        return { status: 'blocked', x: prev.x, y: prev.y };
      }
      if (curMapId === 'DUNGEON_FINAL_3' && tile === 'G' && !prev.storyFlags?.['final3_gate_opened'] && !isLifyeModePlayer(prev)) {
        return { status: 'blocked', x: prev.x, y: prev.y };
      }
      if (curMapId === 'DUNGEON_FINAL_4' && tile === 'G' && !isLifyeModePlayer(prev)) {
        if (newY >= 8 && !prev.storyFlags?.[`prison_gate_${curMapId}_${newX}_${newY}`]) {
          return { status: 'blocked', x: prev.x, y: prev.y };
        }
      }
      if (curMapId.startsWith('TOWN_') && isPeacefulFestivalBlocking(curMapId, newX, newY, prev.storyFlags)) {
        return { status: 'blocked', x: prev.x, y: prev.y };
      }
      if (
        tile === 'M' ||
        tile === '~' ||
        tile === 'W' ||
        tile === 'P' ||
        tile === 'E' ||
        tile === 'I' ||
        tile === 'H' ||
        tile === 'L' ||
        (curMapId.startsWith('DUNGEON_') && tile === 'N') ||
        (curMapId === 'FOREST_PROLOGUE' && tile === 'T')
      ) {
        return { status: 'blocked', x: prev.x, y: prev.y };
      }
    }

    if (curMapId === 'FOREST_PROLOGUE') {
      if (newY <= 2) {
        if (prev.party.length < 4) {
          handleBlockedStep(newX, newY);
          return { status: 'blocked', x: prev.x, y: prev.y };
        }
        if (!prev.storyFlags?.forest_ambush_triggered) {
          if (!forestExitFadedRef.current) {
            forestExitFadedRef.current = true;
            bgm.fadeOutAndStop(900);
          }
          const updatedFlags = { ...(prev.storyFlags || {}), forest_ambush_triggered: true };
          const nextPlayer = { ...prev, x: newX, y: newY, storyFlags: updatedFlags };
          playerRef.current = nextPlayer;
          setPlayer(curr => ({
            ...curr,
            x: newX,
            y: newY,
            storyFlags: { ...(curr.storyFlags || {}), forest_ambush_triggered: true }
          }));
          setTotalSteps(s => s + 1);
          triggerCutscene('forest_ambush');
          return { status: 'cutscene', x: newX, y: newY };
        }
      }
      if (tile === '<') {
        if (!prev.storyFlags?.forest_victory) {
          handleBlockedStep(newX, newY);
          return { status: 'blocked', x: prev.x, y: prev.y };
        }
        setTotalSteps(s => s + 1);
        changeMap('OVERWORLD', 36, 96, 'stairs');
        return { status: 'transitioned', x: prev.x, y: prev.y };
      }
    }

    // Check if enemy occupies the tile - acts as solid obstacle (battle only triggered via direct interaction)
    const enemyOnTile = enemiesRef.current.find(e => e.x === newX && e.y === newY);
    if (enemyOnTile) {
      soundFX.playCancel();
      return { status: 'blocked', x: prev.x, y: prev.y };
    }

    // Gate Ponte Real de Cornelia (x:84..88, y:77..78) until King lowers it after Gargula do Preludio defeat
    if (
      curMapId === 'OVERWORLD' &&
      tile === 'B' &&
      newX >= 84 &&
      newX <= 88 &&
      (newY === 77 || newY === 78) &&
      !prev.storyFlags?.['cornelia_bridge_unlocked']
    ) {
      handleBlockedBridge();
      return { status: 'blocked', x: prev.x, y: prev.y };
    }

    // Check locked Overworld Dungeon entrances BEFORE moving or counting step
    if (curMapId === 'OVERWORLD') {
      if (
        (!isLifyeModePlayer(prev) && !prev.storyFlags?.['cornelia_castle_audience'] && !prev.storyFlags?.['boss_preludio_defeated'] && (tile === '0' || (newX === 77 && newY === 88))) ||
        (tile === '6' && !prev.storyFlags?.['pravoca_arrival'] && !prev.storyFlags?.['desafio_sage_joined'] && !prev.storyFlags?.['cidadela_desafios_defeated']) ||
        (tile === '1' && (!prev.storyFlags?.['boss_preludio_defeated'] || !prev.storyFlags?.['cidadela_desafios_defeated'])) ||
        (tile === '2' && !prev.artifacts.includes('Terra')) ||
        (tile === '3' && !prev.artifacts.includes('Fogo')) ||
        (tile === '4' && !prev.artifacts.includes('Agua')) ||
        ((tile === '5' || tile === 'F') && prev.artifacts.length < 4)
      ) {
        handleBlockedStep(newX, newY);
        return { status: 'blocked', x: prev.x, y: prev.y };
      }
    }

    // Track successful step
    setTotalSteps(s => s + 1);

    // Portals, Dungeons and Cities (Manual Save only, no auto-save)
    if (tile === 'C') {
      const owPos = { x: prev.x, y: prev.y };
      overworldPosRef.current = owPos;
      setOverworldPos(owPos);
      const distCornelia = Math.abs(newX - 36) + Math.abs(newY - 84);
      const distPravoca = Math.abs(newX - 110) + Math.abs(newY - 76);
      const distGaia = Math.abs(newX - 96) + Math.abs(newY - 24);
      let targetTown: MapId = 'TOWN_CORNELIA';
      if (distCornelia <= distPravoca && distCornelia <= distGaia) {
        targetTown = 'TOWN_CORNELIA';
      } else if (distPravoca <= distGaia) {
        targetTown = 'TOWN_PRAVOCA';
      } else {
        targetTown = 'TOWN_GAIA';
      }
      setCurrentTownId(targetTown);
      const townSpawn = getTownEntranceSpawn(targetTown);
      changeMap(targetTown, townSpawn.x, townSpawn.y, 'door');
      return { status: 'transitioned', x: prev.x, y: prev.y };
    }

    // Town exit gate
    if (curMapId.startsWith('TOWN_') && tile === '<') {
      const safePos = getSafeOverworldReturn(overworldPosRef.current);
      changeMap('OVERWORLD', safePos.x, safePos.y, 'door');
      return { status: 'transitioned', x: prev.x, y: prev.y };
    }

    // Overworld Dungeon Entrances
    if (tile === '0') {
      const owPos = { x: prev.x, y: prev.y };
      overworldPosRef.current = owPos;
      setOverworldPos(owPos);
      const spawn = getDungeonEntranceSpawn('DUNGEON_PRELUDIO_1');
      changeMap('DUNGEON_PRELUDIO_1', spawn.x, spawn.y, 'stairs');
      triggerCutscene('enter_preludio');
      return { status: 'transitioned', x: prev.x, y: prev.y };
    } else if (tile === '6') {
      const owPos = { x: prev.x, y: prev.y };
      overworldPosRef.current = owPos;
      setOverworldPos(owPos);
      const spawn = getDungeonEntranceSpawn('DUNGEON_DESAFIO_1');
      changeMap('DUNGEON_DESAFIO_1', spawn.x, spawn.y, 'stairs');
      return { status: 'transitioned', x: prev.x, y: prev.y };
    } else if (tile === '7') {
      const owPos = { x: prev.x, y: prev.y };
      overworldPosRef.current = owPos;
      setOverworldPos(owPos);
      if (newX > 100) {
        changeMap('DUNGEON_PASSAGEM_1', 54, 17, 'stairs');
      } else {
        changeMap('DUNGEON_PASSAGEM_2', 4, 2, 'stairs');
      }
      return { status: 'transitioned', x: prev.x, y: prev.y };
    } else if (tile === '1') {
      const owPos = { x: prev.x, y: prev.y };
      overworldPosRef.current = owPos;
      setOverworldPos(owPos);
      const spawn = getDungeonEntranceSpawn('DUNGEON_TERRA_1');
      changeMap('DUNGEON_TERRA_1', spawn.x, spawn.y, 'stairs');
      triggerCutscene('enter_terra');
      return { status: 'transitioned', x: prev.x, y: prev.y };
    } else if (tile === '2') {
      const owPos = { x: prev.x, y: prev.y };
      overworldPosRef.current = owPos;
      setOverworldPos(owPos);
      const spawn = getDungeonEntranceSpawn('DUNGEON_FOGO_1');
      changeMap('DUNGEON_FOGO_1', spawn.x, spawn.y, 'stairs');
      triggerCutscene('enter_fogo');
      return { status: 'transitioned', x: prev.x, y: prev.y };
    } else if (tile === '3') {
      const owPos = { x: prev.x, y: prev.y };
      overworldPosRef.current = owPos;
      setOverworldPos(owPos);
      const spawn = getDungeonEntranceSpawn('DUNGEON_AGUA_1');
      changeMap('DUNGEON_AGUA_1', spawn.x, spawn.y, 'stairs');
      triggerCutscene('enter_agua');
      return { status: 'transitioned', x: prev.x, y: prev.y };
    } else if (tile === '4') {
      const owPos = { x: prev.x, y: prev.y };
      overworldPosRef.current = owPos;
      setOverworldPos(owPos);
      const spawn = getDungeonEntranceSpawn('DUNGEON_AR_1');
      changeMap('DUNGEON_AR_1', spawn.x, spawn.y, 'stairs');
      triggerCutscene('enter_ar');
      return { status: 'transitioned', x: prev.x, y: prev.y };
    } else if (tile === '5' || tile === 'F') {
      if (prev.storyFlags?.['chaos_demolished']) {
        soundFX.playCancel();
        setTreasureModal({
          title: 'TEMPLO DO CAOS DEMOLIDO',
          message: 'A dungeon do Caos desabou por causa de um apoio mal feito na estrutura! Área interditada pela Defesa Civil de Eldoria.'
        });
        return { status: 'blocked', x: prev.x, y: prev.y };
      }
      const owPos = { x: prev.x, y: prev.y };
      overworldPosRef.current = owPos;
      setOverworldPos(owPos);
      const spawn = getDungeonEntranceSpawn('DUNGEON_FINAL_1');
      changeMap('DUNGEON_FINAL_1', spawn.x, spawn.y, 'door');
      triggerCutscene('enter_final');
      return { status: 'transitioned', x: prev.x, y: prev.y };
    } else if (
      curMapId === 'OVERWORLD' &&
      newX === 7 &&
      newY === 88 &&
      canAccessSecretRift(prev)
    ) {
      const owPos = { x: 7, y: 89 };
      overworldPosRef.current = owPos;
      setOverworldPos(owPos);
      const spawn = getDungeonEntranceSpawn('SECRET_RIFT');
      changeMap('SECRET_RIFT', spawn.x, spawn.y, 'teleport');
      return { status: 'transitioned', x: prev.x, y: prev.y };
    } else if (tile === '>' || tile === '<') {
      const stairTrans = findStairTransition(curMapId, tile, newX, newY);
      if (stairTrans) {
        if (stairTrans.targetMapId === 'OVERWORLD') {
          const safePos = curMapId.startsWith('DUNGEON_PASSAGEM')
            ? getSafeOverworldReturn({ x: stairTrans.targetX, y: stairTrans.targetY })
            : getSafeOverworldReturn(overworldPosRef.current);
          if (curMapId.startsWith('DUNGEON_PASSAGEM')) {
            overworldPosRef.current = safePos;
            setOverworldPos(safePos);
          }
          changeMap('OVERWORLD', safePos.x, safePos.y, stairTrans.sound || 'door');
        } else {
          changeMap(stairTrans.targetMapId as MapId, stairTrans.targetX, stairTrans.targetY, stairTrans.sound || 'stairs');
        }
        return { status: 'transitioned', x: prev.x, y: prev.y };
      }
      if (tile === '<' && !curMapId.startsWith('INTERIOR_') && !curMapId.startsWith('TOWN_')) {
        const safePos = getSafeOverworldReturn(overworldPosRef.current);
        changeMap('OVERWORLD', safePos.x, safePos.y, 'door');
        return { status: 'transitioned', x: prev.x, y: prev.y };
      }
    }

    // Random Encounter Logic (Strictly disabled on Boss and Mini-Boss Floors)
    const isBossFloor = isDungeonBossFloor(curMapId) || isDungeonMiniBossFloor(curMapId);
    const hasFloorBossOrMini = enemiesRef.current.some(e =>
      e.isBoss === true ||
      e.isMiniBoss === true ||
      e.type === 'boss' ||
      e.type?.startsWith('boss_') ||
      e.type?.startsWith('mini_boss_') ||
      e.id === 'boss' ||
      e.id?.startsWith('boss_') ||
      e.id?.startsWith('mini_boss_')
    );

    const isLifyeChaosDungeon = isLifyeModePlayer(prev) && curMapId.startsWith('DUNGEON_FINAL');
    const isEmptyPeacefulWorld = Boolean(prev.storyFlags?.['empty_world'] || prev.storyFlags?.['peaceful_world']);
    if (isBossFloor || hasFloorBossOrMini || !randomEncountersRef.current || isLifyeChaosDungeon || isEmptyPeacefulWorld) {
      stepsSinceEncounter.current = 0;
    } else {
      stepsSinceEncounter.current += 1;
      const isWildArea = curMapId === 'OVERWORLD' || curMapId.startsWith('DUNGEON_');
      const isWildTile = isWildArea && ['.', 'T', 'D', 'S', 'B'].includes(tile);
      const isPassagemCave = curMapId.startsWith('DUNGEON_PASSAGEM');
      const encounterRateMultiplier = tile === 'S' ? 0.75 : tile === 'T' ? 0.6 : tile === 'D' ? 0.5 : tile === 'B' ? 0.2 : (isPassagemCave ? 0.85 : 0.45);
      const safeSteps = isPassagemCave ? 10 : 48;
      const stepFactor = isPassagemCave ? 0.0085 : 0.0035;
      const baseChance = Math.max(0, (stepsSinceEncounter.current - safeSteps) * stepFactor);

      if (isWildTile && Math.random() < baseChance * encounterRateMultiplier) {
        const encounterGroup = generateCombatEnemies(curMapId, prev.party, false);
        if (encounterGroup && encounterGroup.length > 0) {
          stepsSinceEncounter.current = 0;
          soundFX.playBattleStart();
          const movedPlayer = { ...prev, x: newX, y: newY };
          playerRef.current = movedPlayer;
          setPlayer(curr => ({ ...curr, x: newX, y: newY }));
          setCombatEnemies(encounterGroup);
          gameStateRef.current = 'ENCOUNTER_TRANSITION';
          setGameState('ENCOUNTER_TRANSITION');
          setTimeout(() => {
            gameStateRef.current = 'COMBAT';
            setGameState('COMBAT');
          }, 850);
          return { status: 'encounter', x: newX, y: newY };
        }
      }
    }

    // Secret Prison Floor Traps ('S') in Dungeon do Desafio & Templo do Caos Vestibulo
    let nextStoryFlags = prev.storyFlags;
    let nextParty = prev.party;
    if ((curMapId.startsWith('DUNGEON_DESAFIO') || curMapId === 'DUNGEON_FINAL_1') && tile === 'S' && !isLifyeModePlayer(prev)) {
      const trapFlag = `trap_disarmed_${curMapId}_${newX}_${newY}`;
      if (!prev.storyFlags?.[trapFlag]) {
        nextStoryFlags = { ...(prev.storyFlags || {}), [trapFlag]: true };
        if (prev.storyFlags?.['desafio_sage_joined'] && !prev.storyFlags?.['desafio_sage_left']) {
          soundFX.playSelect();
          showFieldToast('VELHO SÁBIO DESARMOU ARMADILHA', 'Cuidado com o piso! Desativei os espinhos ocultos a tempo.');
        } else {
          soundFX.playAttack();
          nextParty = prev.party.map(h => ({
            ...h,
            stats: { ...h.stats, hp: Math.max(1, h.stats.hp - 12) }
          }));
          showFieldToast('ARMADILHA DE ESPINHOS', 'A equipe sofreu 12 de dano ao pisar na placa oculta.');
        }
      }
    }

    // Auto-pickup artifacts
    let nextArtifacts = prev.artifacts;
    const foundArtifact = artifactsRef.current.find(a => a.mapId === curMapId && a.x === newX && a.y === newY);
    if (foundArtifact) {
      soundFX.playLevelUp();
      nextArtifacts = [...prev.artifacts, foundArtifact.id];
      const remainingArtifacts = artifactsRef.current.filter(a => a.id !== foundArtifact.id);
      artifactsRef.current = remainingArtifacts;
      setArtifacts(remainingArtifacts);
    }

    // Proximity trigger for Secret Rift Suspended Platform Boss Encounter
    if (
      curMapId === 'SECRET_RIFT' &&
      newY <= 9 &&
      !isLifyeModePlayer(prev) &&
      !prev.storyFlags?.['secret_rift_encounter_seen'] &&
      !prev.storyFlags?.['secret_rift_boss_defeated'] &&
      !prev.storyFlags?.['boss_secret_rift_defeated']
    ) {
      const movedPlayer: Player = {
        ...prev,
        x: newX,
        y: newY,
        party: nextParty,
        storyFlags: { ...(nextStoryFlags || {}), secret_rift_encounter_seen: true },
        artifacts: nextArtifacts
      };
      playerRef.current = movedPlayer;
      setPlayer(curr => ({
        ...curr,
        x: newX,
        y: newY,
        party: nextParty,
        storyFlags: { ...(curr.storyFlags || {}), secret_rift_encounter_seen: true },
        artifacts: nextArtifacts
      }));
      triggerCutscene('secret_rift_encounter', true);
      return { status: 'cutscene', x: newX, y: newY };
    }

    if (
      curMapId === 'SECRET_RIFT' &&
      newY <= 9 &&
      isLifyeModePlayer(prev) &&
      !prev.storyFlags?.['lifye_secret_rift_7heroes_seen'] &&
      !prev.storyFlags?.['secret_rift_7heroes_defeated']
    ) {
      const movedPlayer: Player = {
        ...prev,
        x: newX,
        y: newY,
        party: nextParty,
        storyFlags: { ...(nextStoryFlags || {}), lifye_secret_rift_7heroes_seen: true },
        artifacts: nextArtifacts
      };
      playerRef.current = movedPlayer;
      setPlayer(curr => ({
        ...curr,
        x: newX,
        y: newY,
        party: nextParty,
        storyFlags: { ...(curr.storyFlags || {}), lifye_secret_rift_7heroes_seen: true },
        artifacts: nextArtifacts
      }));
      triggerCutscene('lifye_secret_rift_7heroes', true);
      return { status: 'cutscene', x: newX, y: newY };
    }

    const nextPlayer: Player = {
      ...prev,
      x: newX,
      y: newY,
      party: nextParty,
      storyFlags: nextStoryFlags,
      artifacts: nextArtifacts
    };
    playerRef.current = nextPlayer;
    setPlayer(curr => ({
      ...curr,
      x: newX,
      y: newY,
      party: nextParty,
      storyFlags: nextStoryFlags,
      artifacts: nextArtifacts
    }));

    return { status: 'moved', x: newX, y: newY };
  };

  const handleCombatVictory = (exp?: number, goldReward?: number, drops?: string[], finalParty?: CombatUnit[], finalInv?: any[], droppedEquipment?: EquipmentItem[], meta?: { roundsTaken: number; wonOnFirstTurnOnly?: boolean }) => {
     stepsSinceEncounter.current = 0;
     if (isDevTestSessionRef.current && devPreviewModeRef.current === 'COMBAT') {
       returnToDevTestRoom();
       return;
     }
     const defeatedBoss = combatEnemies.find(e => (
        e.isBoss === true ||
        e.isMiniBoss === true ||
        e.type === 'boss' ||
        e.type?.startsWith('boss_') ||
        e.id === 'boss' ||
        e.id.startsWith('boss_') ||
        e.id.startsWith('mini_boss_') ||
        e.id.startsWith('secret_hero_')
     ) && !e.id.includes('guard') && !e.id.includes('minion'));
     const isSecret7HeroesFight = combatEnemies.some(e => e.id?.startsWith('secret_hero_')) || (defeatedBoss?.id?.startsWith('secret_hero_') ?? false);
     const isSecretBossFight = defeatedBoss?.id === 'boss_secret_rift' || combatEnemies.some(e => e.id === 'boss_secret_rift' || e.type === 'boss_secret_rift') || isSecret7HeroesFight;
     const reward = isSecretBossFight ? 0 : (goldReward !== undefined ? goldReward : combatEnemies.reduce((sum, e) => sum + (e.goldReward ?? 0), 0));
     const expGain = isSecretBossFight ? 0 : (exp !== undefined ? exp : combatEnemies.reduce((sum, e) => sum + (e.expReward ?? 50), 0));

     if (meta?.wonOnFirstTurnOnly) {
       maybeUnlockAchievement('one_turn_victory');
     }
     if (mapId === 'FOREST_PROLOGUE') {
       maybeUnlockAchievement('first_mandatory_win');
     }

     setEnemies(prev => prev.filter(e => {
       if (combatEnemies.some(ce => ce.id === e.id)) return false;
       if (defeatedBoss && e.id === defeatedBoss.id) return false;
       return true;
     }));
     const isSilentLifye = isLifyeModePlayer(playerRef.current);
     if (defeatedBoss) {
        if (defeatedBoss.id === 'boss_preludio') {
           maybeUnlockAchievement('defeat_gargoyle');
        } else if (defeatedBoss.id === 'boss_desafio') {
           maybeUnlockAchievement('coliseum_evolution_stone');
        } else if (defeatedBoss.id === 'boss_terra') {
           maybeUnlockAchievement('defeat_lich');
           setArtifacts(curr => curr.filter(a => a.id !== 'Terra'));
        } else if (defeatedBoss.id === 'boss_fogo') {
           maybeUnlockAchievement('defeat_marilith');
           setArtifacts(curr => curr.filter(a => a.id !== 'Fogo'));
        } else if (defeatedBoss.id === 'boss_agua') {
           maybeUnlockAchievement('defeat_kraken');
           setArtifacts(curr => curr.filter(a => a.id !== 'Agua'));
        } else if (defeatedBoss.id === 'boss_ar') {
           maybeUnlockAchievement('defeat_tiamat');
           setArtifacts(curr => curr.filter(a => a.id !== 'Ar'));
        } else if (defeatedBoss.id === 'boss_final') {
           if (!isDevTestSessionRef.current) recordChaosFormDefeated('phase1');
        } else if (defeatedBoss.id === 'boss_chaos' || defeatedBoss.id === 'boss') {
           if (!isDevTestSessionRef.current) recordChaosFormDefeated('phase2');
        } else if (defeatedBoss.id === 'boss_secret_rift') {
           maybeUnlockAchievement('defeat_mysterious_woman');
        } else if (defeatedBoss.id?.startsWith('secret_hero_') || isSecret7HeroesFight) {
           maybeUnlockAchievement('lifye_defeat_heroes');
        }

        if (!isSilentLifye) {
          if (defeatedBoss.id === 'mini_boss_preludio') {
             soundFX.playSave();
             setTreasureModal({
                title: 'SENTINELA DERROTADO!',
                message: 'Você destruiu o Sentinela de Pedra! A passagem para o nível mais profundo da Caverna do Prelúdio está livre!'
             });
          } else if (defeatedBoss.id === 'mini_boss_desafio') {
             soundFX.playSave();
             setTreasureModal({
                title: 'CAMPEÃO DO COLISEU DERROTADO!',
                message: 'Você venceu o Campeão do Coliseu! Verifique e abra o grande portão norte da arena para descobrir o que o Coliseu esconde!'
             });
          } else if (defeatedBoss.id === 'boss_preludio') {
             setTreasureModal({
                title: 'GÁRGULA DO PRELÚDIO DERROTADA!',
                message: 'Você derrotou a Gárgula do Prelúdio! Retorne agora ao Castelo de Cornélia e fale com o Rei para que ele abaixe a Ponte Real e entregue o Mapa de Eldoria!'
             });
          } else if (defeatedBoss.id === 'boss_desafio' && isLifyeModePlayer(playerRef.current)) {
             soundFX.playSave();
             setTreasureModal({
                title: 'EVOLUÇÃO DE CLASSES CONQUISTADA!',
                message: 'Você conquistou o Amuleto dos Sábios na Cidadela dos Desafios! A energia dos antigos despertou em seus heróis: Guerreiro vira Cavaleiro, Ladrão vira Ninja, Monge vira Mestre, Mago Branco vira Mago Branco Superior, Mago Negro vira Mago Negro Superior e Mago Vermelho vira Mago Vermelho Superior! Cavaleiro e Ninja agora podem aprender e conjurar magias com MP!'
             });
          } else if (defeatedBoss.id === 'boss_terra') {
             setTreasureModal({
                title: 'CRISTAL DA TERRA RESTAURADO!',
                message: 'Você derrotou o Lich da Terra e purificou o Cristal da Terra! A energia telúrica volta a nutrir o continente!'
             });
          } else if (defeatedBoss.id === 'boss_fogo') {
             setTreasureModal({
                title: 'CRISTAL DE FOGO RESTAURADO!',
                message: 'Você derrotou Marilith e purificou o Cristal de Fogo! As chamas caóticas do Vulcão de Gulg foram acalmadas!'
             });
          } else if (defeatedBoss.id === 'boss_agua') {
             setTreasureModal({
                title: 'CRISTAL DA ÁGUA RESTAURADO!',
                message: 'Você derrotou Kraken e purificou o Cristal da Água! Os oceanos e mares de Gaia voltam a fluir limpos!'
             });
          } else if (defeatedBoss.id === 'mini_boss_terra') {
             soundFX.playSave();
             setTreasureModal({
                title: 'GOLEM ANCESTRAL DERROTADO',
                message: 'Você destruiu o Golem Ancestral! A passagem para as profundezas do Santuário da Terra está livre!'
             });
          } else if (defeatedBoss.id === 'mini_boss_fogo') {
             soundFX.playSave();
             setTreasureModal({
                title: 'LORDE DO MAGMA DERROTADO',
                message: 'Você venceu o Lorde do Magma! O caminho para a câmara magmática de Marilith está liberado!'
             });
          } else if (defeatedBoss.id === 'mini_boss_agua') {
             soundFX.playSave();
             setTreasureModal({
                title: 'SIRENE DO ABISMO DERROTADA',
                message: 'Você silenciou a Sirene do Abismo! As correntes para o covil de Kraken cessaram!'
             });
          } else if (defeatedBoss.id === 'mini_boss_ar') {
             soundFX.playSave();
             setTreasureModal({
                title: 'VENTO TEMPESTUOSO DERROTADO',
                message: 'Você dissipou o Vento Tempestuoso! O pináculo celeste de Tiamat está ao seu alcance!'
             });
          } else if (defeatedBoss.id === 'rematch_boss_terra') {
             soundFX.playSave();
             showFieldToast('LICH SUPREMO DERROTADO', 'O Eco da Terra foi dissipado dentro do Templo do Caos!');
          } else if (defeatedBoss.id === 'rematch_boss_fogo') {
             soundFX.playSave();
             showFieldToast('MARILITH SUPREMA DERROTADA', 'O Eco do Fogo foi extinto dentro do Templo do Caos!');
          } else if (defeatedBoss.id === 'rematch_boss_agua') {
             soundFX.playSave();
             showFieldToast('KRAKEN SUPREMO DERROTADO', 'O Eco da Água foi silenciado nas profundezas do Caos!');
          } else if (defeatedBoss.id === 'rematch_boss_ar') {
             soundFX.playSave();
             showFieldToast('TIAMAT SUPREMA DERROTADA', 'O Eco do Ar foi derrotado! Abra o selo para continuar.');
          } else if (defeatedBoss.id === 'boss_ar') {
             setTreasureModal({
                title: 'CRISTAL DO AR RESTAURADO!',
                message: 'Você derrotou Tiamat e purificou o Cristal do Ar! Com os quatro cristais elementais reunidos, vá para a Cidade de Gaia para se reencontrar com o Velho Sábio e descobrir como chegar à Ilha de Chaos!'
             });
          }
        }
     }

     let anyLeveledUp = false;
     setPlayer(prev => {
        let currentStoryFlags = { ...(prev.storyFlags || {}) };
        let currentArtifacts = [...prev.artifacts];

        combatEnemies.forEach(ce => {
           if (ce.id?.startsWith('passagem1_guard_') || ce.id?.startsWith('passagem2_guard_')) {
              currentStoryFlags[`cave_guard_${ce.id}_defeated`] = true;
           }
        });

        if (defeatedBoss) {
           currentStoryFlags[`${defeatedBoss.id}_defeated`] = true;
           if (mapId !== 'DUNGEON_FINAL_2' && mapId !== 'DUNGEON_FINAL_3') {
              currentStoryFlags[`${mapId}_defeated`] = true;
           }
           if (defeatedBoss.id === 'mini_boss_preludio') {
              currentStoryFlags['mini_boss_preludio_defeated'] = true;
              currentStoryFlags['DUNGEON_PRELUDIO_2_mini_boss_defeated'] = true;
           } else if (defeatedBoss.id === 'mini_boss_desafio') {
              currentStoryFlags['mini_boss_desafio_defeated'] = true;
              currentStoryFlags['DUNGEON_DESAFIO_1_mini_boss_defeated'] = true;
              currentStoryFlags['DUNGEON_DESAFIO_2_mini_boss_defeated'] = true;
           } else if (defeatedBoss.id === 'mini_boss_terra') {
              currentStoryFlags['mini_boss_terra_defeated'] = true;
              currentStoryFlags['DUNGEON_TERRA_2_mini_boss_defeated'] = true;
           } else if (defeatedBoss.id === 'mini_boss_fogo') {
              currentStoryFlags['mini_boss_fogo_defeated'] = true;
              currentStoryFlags['DUNGEON_FOGO_3_mini_boss_defeated'] = true;
           } else if (defeatedBoss.id === 'mini_boss_agua') {
              currentStoryFlags['mini_boss_agua_defeated'] = true;
              currentStoryFlags['DUNGEON_AGUA_5_mini_boss_defeated'] = true;
           } else if (defeatedBoss.id === 'mini_boss_ar') {
              currentStoryFlags['mini_boss_ar_defeated'] = true;
              currentStoryFlags['DUNGEON_AR_5_mini_boss_defeated'] = true;
           } else if (defeatedBoss.id === 'rematch_boss_terra') {
              currentStoryFlags['rematch_boss_terra_defeated'] = true;
           } else if (defeatedBoss.id === 'rematch_boss_fogo') {
              currentStoryFlags['rematch_boss_fogo_defeated'] = true;
           } else if (defeatedBoss.id === 'rematch_boss_agua') {
              currentStoryFlags['rematch_boss_agua_defeated'] = true;
           } else if (defeatedBoss.id === 'rematch_boss_ar') {
              currentStoryFlags['rematch_boss_ar_defeated'] = true;
           } else if (defeatedBoss.id === 'boss_preludio') {
              currentStoryFlags['boss_preludio_defeated'] = true;
              currentStoryFlags['boss_preludio'] = true;
              currentStoryFlags['DUNGEON_PRELUDIO_3_boss_defeated'] = true;
              if (isLifyeModePlayer(prev)) {
                currentStoryFlags['cornelia_king_rewarded'] = true;
                currentStoryFlags['cornelia_bridge_unlocked'] = true;
                currentStoryFlags['map_unlocked'] = true;
                currentStoryFlags['pravoca_arrival'] = true;
                currentStoryFlags['desafio_sage_joined'] = true;
              }
           } else if (defeatedBoss.id === 'boss_desafio') {
              currentStoryFlags['cidadela_desafios_defeated'] = true;
              currentStoryFlags['boss_desafio_defeated'] = true;
              currentStoryFlags['DUNGEON_DESAFIO_3_boss_defeated'] = true;
              if (isLifyeModePlayer(prev)) {
                currentStoryFlags['class_promoted'] = true;
                currentStoryFlags['desafio_boss_victory_sage'] = true;
                currentStoryFlags['desafio_sage_left'] = true;
              }
           } else if (defeatedBoss.id === 'boss_terra') {
              currentStoryFlags['boss_terra_defeated'] = true;
              currentStoryFlags['DUNGEON_TERRA_3_boss_defeated'] = true;
              if (!currentArtifacts.includes('Terra')) currentArtifacts.push('Terra');
           } else if (defeatedBoss.id === 'boss_fogo') {
              currentStoryFlags['boss_fogo_defeated'] = true;
              currentStoryFlags['DUNGEON_FOGO_4_boss_defeated'] = true;
              if (!currentArtifacts.includes('Fogo')) currentArtifacts.push('Fogo');
           } else if (defeatedBoss.id === 'boss_agua') {
              currentStoryFlags['boss_agua_defeated'] = true;
              currentStoryFlags['DUNGEON_AGUA_6_boss_defeated'] = true;
              if (!currentArtifacts.includes('Agua')) currentArtifacts.push('Agua');
           } else if (defeatedBoss.id === 'boss_ar') {
              currentStoryFlags['boss_ar_defeated'] = true;
              currentStoryFlags['DUNGEON_AR_6_boss_defeated'] = true;
              if (!currentArtifacts.includes('Ar')) currentArtifacts.push('Ar');
           } else if (defeatedBoss.id === 'boss_final') {
              currentStoryFlags['boss_final_defeated'] = true;
              currentStoryFlags['gaia_destroyed'] = true;
              currentStoryFlags['DUNGEON_FINAL_5_boss_defeated'] = true;
           } else if (defeatedBoss.id === 'boss_chaos' || defeatedBoss.id === 'boss') {
              currentStoryFlags['boss_chaos_defeated'] = true;
              currentStoryFlags['chaos_defeated'] = true;
              currentStoryFlags['gaia_destroyed'] = false;
              currentStoryFlags['boss_final_defeated'] = true;
              currentStoryFlags['DUNGEON_FINAL_5_boss_defeated'] = true;
           } else if (defeatedBoss.id === 'boss_secret_rift') {
              currentStoryFlags['secret_rift_boss_defeated'] = true;
              currentStoryFlags['boss_secret_rift_defeated'] = true;
              currentStoryFlags['SECRET_RIFT_defeated'] = true;
           } else if (defeatedBoss.id?.startsWith('secret_hero_') || isSecret7HeroesFight) {
              currentStoryFlags['secret_hero_defeated'] = true;
              currentStoryFlags['secret_rift_7heroes_defeated'] = true;
              currentStoryFlags['boss_secret_rift_defeated'] = true;
              currentStoryFlags['SECRET_RIFT_defeated'] = true;
              currentStoryFlags['win_condition'] = true;
              currentStoryFlags['game_cleared'] = true;
           }
        }

        let workingParty = prev.party;
        if (defeatedBoss && defeatedBoss.id === 'boss_desafio' && isLifyeModePlayer(prev)) {
           workingParty = promotePartyClasses(workingParty);
        }

        const updatedParty = workingParty.map((hero, i) => {
           let newExp = hero.exp + expGain;
           let newLevel = hero.level;
           let newBaseStats = hero.baseStats ? { ...hero.baseStats } : { ...hero.stats };
           const isLifyeHero = hero.heroClass === 'Lifye' || hero.heroClass === 'Lifye Despertada';
           
           // Match combat unit specifically by hero ID or name to prevent debuff switching
           const combatUnit = finalParty ? (finalParty.find(u => u.id === hero.id) || finalParty.find(u => u.name === hero.name) || finalParty[i]) : null;
           let currentHp = combatUnit ? combatUnit.stats.hp : hero.stats.hp;
           let currentMp = combatUnit ? combatUnit.stats.mp : hero.stats.mp;
           let currentSp = combatUnit ? (combatUnit.stats.sp !== undefined ? combatUnit.stats.sp : (hero.stats.sp || 0)) : (hero.stats.sp || 0);
           let currentDebuffs = combatUnit ? combatUnit.debuffs : hero.debuffs;
           let cleanDebuffs = filterFieldPersistentDebuffs(currentDebuffs);

           // Level up logic (every 100 exp)
           let leveledUpCount = 0;
           while (newExp >= newLevel * 100) {
              newExp -= newLevel * 100;
              newLevel++;
              leveledUpCount++;
              anyLeveledUp = true;
              // Stat growth on base stats por classe (curva 50/50)
              const growth = getClassLevelGrowth(hero.heroClass);
              newBaseStats.maxHp = (newBaseStats.maxHp || 100) + growth.hp;
              newBaseStats.maxMp = isLifyeHero ? 0 : ((newBaseStats.maxMp || 30) + growth.mp);
              newBaseStats.for = (newBaseStats.for || 16) + growth.vigor;
              newBaseStats.vigor = (newBaseStats.vigor || 16) + growth.vigor;
              newBaseStats.int = isLifyeHero ? 0 : ((newBaseStats.int || 12) + growth.magPwr);
              newBaseStats.magPwr = isLifyeHero ? 0 : ((newBaseStats.magPwr || 12) + growth.magPwr);
              newBaseStats.def = (newBaseStats.def || 14) + growth.def;
              newBaseStats.magDef = (newBaseStats.magDef || 12) + growth.magDef;
              newBaseStats.vel = (newBaseStats.vel || 10) + growth.vel;
              newBaseStats.batPwr = (newBaseStats.batPwr || 20) + growth.batPwr;
              newBaseStats.mBlock = (newBaseStats.mBlock || 8) + growth.mBlock;
           }

           const heroWithUpdatedLevel: Hero = {
              ...hero,
              exp: newExp,
              level: newLevel,
              baseStats: newBaseStats,
              debuffs: cleanDebuffs
           };

           const recalculatedHero = applyEquipmentToHero(heroWithUpdatedLevel);
           // Ao subir de nivel: curar e restaurar 100 por cento do HP e MP imediatamente!
           const finalHp = leveledUpCount > 0 
              ? recalculatedHero.stats.maxHp 
              : (currentHp <= 0 ? 1 : Math.min(recalculatedHero.stats.maxHp, currentHp));
           const finalMp = leveledUpCount > 0 
              ? recalculatedHero.stats.maxMp 
              : Math.min(recalculatedHero.stats.maxMp, currentMp);
           const maxSpCap = getHeroMaxSp(recalculatedHero);
           const finalSp = Math.max(0, Math.min(maxSpCap, currentSp));

           return {
              ...recalculatedHero,
              stats: {
                 ...recalculatedHero.stats,
                 hp: finalHp,
                 mp: finalMp,
                 sp: finalSp,
                 maxSp: maxSpCap
              }
           };
        });

        if (anyLeveledUp) {
           soundFX.playLevelUp();
        }

        const existingEquip = prev.inventory?.equipment || [];
        const newEquipList = !isSecretBossFight && droppedEquipment && droppedEquipment.length > 0
          ? [...existingEquip, ...droppedEquipment]
          : existingEquip;

        const invToUse = {
           items: finalInv ? finalInv : (prev.inventory?.items || []),
           equipment: newEquipList
        };

        const updatedPlayer: Player = {
           ...prev,
           gold: prev.gold + reward,
           party: updatedParty,
           inventory: invToUse,
           storyFlags: currentStoryFlags,
           artifacts: currentArtifacts
        };

        playerRef.current = updatedPlayer;
        return updatedPlayer;
     });
     setGameState('EXPLORATION');
     if (mapId === 'FOREST_PROLOGUE') {
       setTimeout(() => {
         triggerCutscene('forest_victory');
       }, 300);
     } else if (defeatedBoss?.id === 'boss_final') {
       setTimeout(() => {
         triggerCutscene('chaos_phase1_escape');
       }, 320);
     } else if (defeatedBoss?.id === 'boss_chaos' || defeatedBoss?.id === 'boss') {
       setTimeout(() => {
         runFadeTransition(() => {
           const nextP: Player = {
             ...playerRef.current,
             x: 16,
             y: 20,
             storyFlags: {
               ...(playerRef.current.storyFlags || {}),
               boss_chaos_defeated: true,
               chaos_defeated: true,
               boss_final_defeated: true,
               gaia_destroyed: false
             }
           };
           playerRef.current = nextP;
           mapIdRef.current = 'TOWN_CORNELIA';
           overworldPosRef.current = { x: 36, y: 96 };
           setOverworldPos({ x: 36, y: 96 });
           setMapId('TOWN_CORNELIA');
           setPlayer(nextP);
           spawnForMap('TOWN_CORNELIA', nextP);
           triggerCutscene('cornelia_ending_celebration', true);
         }, 'CIDADE DE CORNÉLIA', 'O Retorno dos Heróis');
       }, 320);
     } else if (defeatedBoss?.id === 'boss_secret_rift') {
       setTimeout(() => {
         triggerCutscene('secret_rift_victory', true);
       }, 320);
     } else if (isSecret7HeroesFight) {
       setTimeout(() => {
         triggerCutscene('lifye_secret_rift_victory', true);
       }, 320);
     } else if (defeatedBoss?.id === 'boss_desafio' && isLifyeModePlayer(playerRef.current)) {
       setTimeout(() => {
         showFieldToast('CLASSE DESPERTADA', 'Lifye Despertada - Duas Submetralhadoras, Raios e Sobrevelocidade liberados!');
       }, 320);
     }
  };

  const handleCombatEscape = (finalParty?: CombatUnit[], finalInv?: any[]) => {
     stepsSinceEncounter.current = 0;
     if (isDevTestSessionRef.current && devPreviewModeRef.current === 'COMBAT') {
       returnToDevTestRoom();
       return;
     }
     setPlayer(prev => {
        const partyToUse = finalParty && finalParty.length > 0
          ? prev.party.map((hero, i) => {
              const combatUnit = finalParty.find(u => u.id === hero.id) || finalParty.find(u => u.name === hero.name) || finalParty[i];
              if (combatUnit) {
                const cleanDebuffs = filterFieldPersistentDebuffs(combatUnit.debuffs);
                const recalculated = applyEquipmentToHero({ ...hero, debuffs: cleanDebuffs });
                const maxSpCap = getHeroMaxSp(recalculated);
                const currentSp = combatUnit.stats.sp !== undefined ? combatUnit.stats.sp : (hero.stats.sp || 0);
                return {
                  ...recalculated,
                  stats: {
                    ...recalculated.stats,
                    hp: combatUnit.stats.hp <= 0 ? 1 : Math.min(recalculated.stats.maxHp, combatUnit.stats.hp),
                    mp: Math.min(recalculated.stats.maxMp, combatUnit.stats.mp),
                    sp: Math.max(0, Math.min(maxSpCap, currentSp)),
                    maxSp: maxSpCap
                  },
                  debuffs: cleanDebuffs
                };
              }
              return hero;
            })
          : prev.party.map(hero => ({
              ...hero,
              stats: {
                ...hero.stats,
                hp: hero.stats.hp <= 0 ? 1 : hero.stats.hp,
                sp: Math.max(0, Math.min(getHeroMaxSp(hero), hero.stats.sp || 0)),
                maxSp: getHeroMaxSp(hero)
              }
            }));

        const invToUse = {
          ...prev.inventory,
          items: finalInv ? finalInv : (prev.inventory?.items || []),
          equipment: prev.inventory?.equipment || []
        };

        return {
          ...prev,
          party: partyToUse,
          inventory: invToUse
        };
     });
     setGameState('EXPLORATION');
  };

  const handleCombatDefeat = (finalParty?: CombatUnit[], finalInv?: any[]) => {
     stepsSinceEncounter.current = 0;
     if (isDevTestSessionRef.current && devPreviewModeRef.current === 'COMBAT') {
       returnToDevTestRoom();
       return;
     }
     if (finalParty) {
        setPlayer(prev => ({
           ...prev,
           party: prev.party.map((hero, i) => {
              const u = finalParty.find(p => p.id === hero.id) || finalParty.find(p => p.name === hero.name) || finalParty[i];
              return u ? { 
                ...hero, 
                stats: { 
                  ...hero.stats, 
                  hp: u.stats.hp, 
                  mp: u.stats.mp, 
                  sp: Math.max(0, Math.min(getHeroMaxSp(hero), u.stats.sp !== undefined ? u.stats.sp : (hero.stats.sp || 0))),
                  maxSp: getHeroMaxSp(hero)
                }, 
                debuffs: filterFieldPersistentDebuffs(u.debuffs)
              } : hero;
           }),
           inventory: {
             ...prev.inventory,
             items: finalInv ? finalInv : (prev.inventory?.items || []),
             equipment: prev.inventory?.equipment || []
           }
        }));
     }
     setGameState('GAME_OVER');
  };

  const handleGameOverContinue = () => {
    soundFX.playSelect();
    const hasSlot = hasSaveSlot(activeSlotId) || hasAnySave();
    if (hasSlot) {
      const slotToLoad = hasSaveSlot(activeSlotId) ? activeSlotId : 1;
      loadGame(slotToLoad);
    } else {
      // Caso nao haja arquivo de save previo no slot, revive o grupo com vida restaurada no ponto seguro inicial
      setPlayer(prev => ({
        ...prev,
        x: 36,
        y: 96,
        party: prev.party.map(hero => ({
          ...hero,
          stats: {
            ...hero.stats,
            hp: hero.stats.maxHp,
            mp: hero.stats.maxMp,
            sp: 0
          },
          debuffs: []
        }))
      }));
      setMapId('OVERWORLD');
      setOverworldPos({ x: 36, y: 96 });
      spawnForMap('OVERWORLD');
      setGameState('EXPLORATION');
    }
  };

  const handleReturnToTitle = () => {
    soundFX.playSelect();
    forestExitFadedRef.current = false;
    setIsMenuOpen(false);
    setIsAchievementsModalOpen(false);
    setActiveCutscene(null);
    setActiveTownNpc(null);
    setTreasureModal(null);
    setClerkModal(null);
    setIsToolsmithOpen(false);
    setIsInnOpen(false);
    setBoatModal(null);
    setHasSave(hasAnySave());
    setGameState('START_MENU');
  };

  const handleGameOverToTitle = () => {
    soundFX.playCursor();
    forestExitFadedRef.current = false;
    if (isDevTestSessionRef.current) {
      returnToDevTestRoom();
      return;
    }
    setGameState('START_MENU');
  };

  const buildDevTestPlayer = (preset: DevPartyPreset): Player => {
    const allWhiteSpells = Object.values(SPELLS_CATALOG)
      .filter((s) => s.category === 'Cura' || s.id === 'escudo' || s.id === 'pressa' || s.id === 'furia')
      .map((s) => s.id);
    const allBlackSpells = Object.values(SPELLS_CATALOG)
      .filter((s) => s.category === 'Ataque' || s.id === 'sono' || s.id === 'veneno' || s.id === 'bio' || s.id === 'silencio' || s.id === 'cegueira' || s.id === 'lentidao')
      .map((s) => s.id);

    const testItems = [
      { ...ITEMS.pocao, count: 20 },
      { ...ITEMS.hi_pocao, count: 15 },
      { ...ITEMS.super_pocao, count: 10 },
      { ...ITEMS.eter, count: 15 },
      { ...ITEMS.elixir, count: 10 },
      { ...ITEMS.antidoto, count: 10 },
      { ...ITEMS.colirio, count: 10 },
      { ...ITEMS.fosforo, count: 10 },
      { ...ITEMS.colutorio, count: 10 },
      { ...ITEMS.serra, count: 10 },
      { ...ITEMS.agua_engarrafada, count: 10 },
      { ...ITEMS.fenix, count: 10 },
      { ...ITEMS.restauracao_maxima, count: 5 },
    ];

    if (preset === 'lifye') {
      const lifyeBase: Hero = {
        id: 'dev_lifye',
        name: 'Lifye',
        heroClass: 'Lifye Despertada',
        level: 30,
        exp: 0,
        emoji: '',
        weapon: { id: 'w_duas_submetralhadoras', name: 'Duas Submetralhadoras', type: 'ranged', range: 4, damage: 24 },
        magics: [],
        skills: [],
        stats: { hp: 300, maxHp: 300, mp: 0, maxMp: 0, sp: 25, maxSp: 100, batPwr: 50, def: 30, magDef: 25, mBlock: 20, vel: 24, vigor: 35, magPwr: 0, mov: 6, evasion: 22 },
      };
      const migratedLifye = migrateHeroToLatestVersion(lifyeBase, 0);
      return {
        x: 36,
        y: 96,
        party: [migratedLifye],
        reserveParty: [migratedLifye],
        artifacts: ['Terra', 'Fogo', 'Agua', 'Ar'],
        inventory: { items: testItems, equipment: [...STARTER_EQUIPMENT_CATALOG] },
        gold: 99999,
        lifyeMode: true,
        storyFlags: { lifye_mode: true, class_promoted: true, map_unlocked: true, cornelia_bridge_unlocked: true },
      };
    }

    const levelNum = preset === 'lv1' ? 1 : preset === 'lv50' ? 50 : 25;
    const isPromoted = preset !== 'lv1';
    const rawHeroes: Hero[] = [
      {
        id: 'dev_h1',
        name: 'Caelen',
        heroClass: isPromoted ? 'Cavaleiro' : 'Guerreiro',
        level: levelNum,
        exp: 0,
        emoji: '',
        weapon: preset === 'lv50' ? WEAPONS.masamune : preset === 'lv25' ? WEAPONS.espada_flamejante : WEAPONS.espada,
        magics: isPromoted ? ['cura', 'escudo', 'fogo', 'gelo', 'trovao'] : [],
        skills: isPromoted ? ['cura', 'escudo', 'fogo', 'gelo', 'trovao'] : [],
        stats: { hp: 100, maxHp: 100, mp: 30, maxMp: 30, sp: 0, maxSp: 100, batPwr: 20, def: 15, magDef: 10, mBlock: 8, vel: 10, vigor: 16, magPwr: 10, mov: 3 },
      },
      {
        id: 'dev_h2',
        name: 'Rowan',
        heroClass: isPromoted ? 'Ninja' : 'Ladrao',
        level: levelNum,
        exp: 0,
        emoji: '',
        weapon: preset === 'lv50' ? WEAPONS.excalibur : preset === 'lv25' ? WEAPONS.espada_aco : WEAPONS.espada_madeira,
        magics: isPromoted ? ['fogo', 'fogo_2'] : [],
        skills: isPromoted ? ['fogo', 'fogo_2'] : [],
        stats: { hp: 90, maxHp: 90, mp: 20, maxMp: 20, sp: 0, maxSp: 100, batPwr: 18, def: 12, magDef: 10, mBlock: 10, vel: 16, vigor: 14, magPwr: 10, mov: 4 },
      },
      {
        id: 'dev_h3',
        name: 'Elira',
        heroClass: isPromoted ? 'Mago Branco Superior' : 'Mago Branco',
        level: levelNum,
        exp: 0,
        emoji: '',
        weapon: preset === 'lv50' ? WEAPONS.arco_celestial : preset === 'lv25' ? WEAPONS.cajado_arcano : WEAPONS.cajado,
        magics: isPromoted ? allWhiteSpells : ['cura', 'antidoto_magico'],
        skills: isPromoted ? allWhiteSpells : ['cura', 'antidoto_magico'],
        stats: { hp: 85, maxHp: 85, mp: 50, maxMp: 50, sp: 0, maxSp: 100, batPwr: 12, def: 10, magDef: 18, mBlock: 15, vel: 12, vigor: 10, magPwr: 20, mov: 3 },
      },
      {
        id: 'dev_h4',
        name: 'Lyra',
        heroClass: isPromoted ? 'Mago Negro Superior' : 'Mago Negro',
        level: levelNum,
        exp: 0,
        emoji: '',
        weapon: preset === 'lv50' ? WEAPONS.arco_celestial : preset === 'lv25' ? WEAPONS.cajado_arcano : WEAPONS.arco,
        magics: isPromoted ? allBlackSpells : ['fogo', 'gelo', 'trovao'],
        skills: isPromoted ? allBlackSpells : ['fogo', 'gelo', 'trovao'],
        stats: { hp: 80, maxHp: 80, mp: 55, maxMp: 55, sp: 0, maxSp: 100, batPwr: 11, def: 9, magDef: 16, mBlock: 14, vel: 12, vigor: 9, magPwr: 22, mov: 3 },
      },
    ];
    const migratedParty = rawHeroes.map((h, i) => migrateHeroToLatestVersion(h, i));
    return {
      x: 36,
      y: 96,
      party: migratedParty,
      reserveParty: migratedParty,
      artifacts: preset === 'lv1' ? [] : ['Terra', 'Fogo', 'Agua', 'Ar'],
      inventory: { items: testItems, equipment: [...STARTER_EQUIPMENT_CATALOG] },
      gold: 99999,
      storyFlags: {
        map_unlocked: true,
        cornelia_bridge_unlocked: true,
        ...(isPromoted ? { class_promoted: true, desafio_gate_opened: true } : {}),
      },
    };
  };

  const startDevSession = (mode: 'CUTSCENE' | 'COMBAT' | 'PROLOGUE' | 'CREDITS' | 'CHAR_CREATION' | 'GAME_OVER' | 'MAP') => {
    isDevTestSessionRef.current = true;
    devPreviewModeRef.current = mode;
    setIsDevTestSession(true);
    setIsDevRoomOpen(false);
  };

  const returnToDevTestRoom = () => {
    bgm.stop();
    isDevTestSessionRef.current = false;
    devPreviewModeRef.current = 'NONE';
    setIsDevTestSession(false);
    setActiveCutscene(null);
    setTreasureModal(null);
    setActiveTownNpc(null);
    setClerkModal(null);
    setIsToolsmithOpen(false);
    setIsInnOpen(false);
    setBoatModal(null);
    setIsMenuOpen(false);
    setPostGameChoiceModalData(null);
    setCombatEnemies([]);
    setGameState('START_MENU');
    setIsDevRoomOpen(true);
  };

  useEffect(() => {
    if (!isDevTestSession) return;
    const handleDevEscape = (e: KeyboardEvent) => {
      if (e.key === 'F9') {
        e.preventDefault();
        soundFX.playCancel();
        returnToDevTestRoom();
      }
    };
    window.addEventListener('keydown', handleDevEscape);
    return () => window.removeEventListener('keydown', handleDevEscape);
  }, [isDevTestSession]);

  const getSafeDevSpawn = (targetMapId: MapId): { x: number; y: number } => {
    if (targetMapId === 'OVERWORLD') return { x: 36, y: 96 };
    if (targetMapId === 'FOREST_PROLOGUE') return { x: 12, y: 19 };
    if (targetMapId === 'SECRET_RIFT') return { x: 12, y: 62 };
    if (targetMapId.startsWith('TOWN_') || targetMapId.startsWith('INTERIOR_')) {
      return getTownSafeSpawn(targetMapId);
    }
    return getDungeonSafeFloorSpawn(targetMapId);
  };

  const handleDevWarpToMap = (targetMapId: MapId) => {
    const testPlayer = buildDevTestPlayer(devPartyPreset);
    const spawn = getSafeDevSpawn(targetMapId);
    const warpedPlayer: Player = { ...testPlayer, x: spawn.x, y: spawn.y };
    playerRef.current = warpedPlayer;
    mapIdRef.current = targetMapId;
    overworldPosRef.current = { x: 36, y: 96 };
    setPlayer(warpedPlayer);
    setMapId(targetMapId);
    setOverworldPos({ x: 36, y: 96 });
    setArtifacts([]);
    spawnForMap(targetMapId, warpedPlayer);
    startDevSession('MAP');
    setGameState('EXPLORATION');
  };

  const handleDevTestCutscene = (cutsceneId: string) => {
    const isLifyeCs = cutsceneId.startsWith('lifye_');
    const testPlayer = buildDevTestPlayer(isLifyeCs ? 'lifye' : devPartyPreset === 'lifye' ? 'lv25' : devPartyPreset);
    let targetMap: MapId = 'TOWN_CORNELIA';
    if (cutsceneId.startsWith('forest_')) targetMap = 'FOREST_PROLOGUE';
    else if (cutsceneId === 'intro_world' || cutsceneId.startsWith('chaos_voyage_') || cutsceneId === 'chaos_island_arrival') targetMap = 'OVERWORLD';
    else if (cutsceneId === 'cornelia_castle_audience' || cutsceneId === 'cornelia_king_victory') targetMap = 'INTERIOR_CORNELIA_CASTLE';
    else if (cutsceneId === 'cornelia_arrival' || cutsceneId === 'cornelia_ending_celebration' || cutsceneId === 'cornelia_lifye_recruit') targetMap = 'TOWN_CORNELIA';
    else if (cutsceneId === 'pravoca_arrival') targetMap = 'TOWN_PRAVOCA';
    else if (cutsceneId === 'gaia_sage_reunion') targetMap = 'TOWN_GAIA';
    else if (cutsceneId === 'enter_preludio') targetMap = 'DUNGEON_PRELUDIO_1';
    else if (cutsceneId === 'enter_desafio') targetMap = 'DUNGEON_DESAFIO_1';
    else if (cutsceneId === 'desafio_prison_arrival') targetMap = 'DUNGEON_DESAFIO_2';
    else if (cutsceneId === 'desafio_secret_gate' || cutsceneId === 'desafio_boss_victory_sage') targetMap = 'DUNGEON_DESAFIO_3';
    else if (cutsceneId === 'enter_terra') targetMap = 'DUNGEON_TERRA_1';
    else if (cutsceneId === 'enter_fogo') targetMap = 'DUNGEON_FOGO_1';
    else if (cutsceneId === 'enter_agua') targetMap = 'DUNGEON_AGUA_1';
    else if (cutsceneId === 'enter_ar') targetMap = 'DUNGEON_AR_1';
    else if (cutsceneId === 'enter_final') targetMap = 'DUNGEON_FINAL_1';
    else if (cutsceneId === 'chaos_villain_monologue' || cutsceneId === 'chaos_phase1_escape' || cutsceneId === 'lifye_chaos_empty') targetMap = 'DUNGEON_FINAL_5';
    else if (cutsceneId.startsWith('secret_rift_') || cutsceneId.startsWith('lifye_secret_rift_')) targetMap = 'SECRET_RIFT';

    let spawn = getSafeDevSpawn(targetMap);
    if (cutsceneId === 'gaia_sage_reunion') {
      spawn = { x: 16, y: 18 };
    } else if (cutsceneId === 'secret_rift_encounter' || cutsceneId === 'lifye_secret_rift_7heroes') {
      spawn = { x: 12, y: 9 };
    } else if (cutsceneId === 'secret_rift_victory' || cutsceneId === 'lifye_secret_rift_victory') {
      spawn = { x: 12, y: 7 };
    }
    const previewPlayer: Player = { ...testPlayer, x: spawn.x, y: spawn.y };
    playerRef.current = previewPlayer;
    mapIdRef.current = targetMap;
    setPlayer(previewPlayer);
    setMapId(targetMap);
    spawnForMap(targetMap, previewPlayer);
    startDevSession('CUTSCENE');
    setGameState('EXPLORATION');
    setTimeout(() => {
      triggerCutscene(cutsceneId, true);
    }, 80);
  };

  const handleDevLaunchBossCombat = (bossKey: string) => {
    const testPlayer = buildDevTestPlayer(devPartyPreset);
    let arenaMap: MapId = 'DUNGEON_PRELUDIO_3';
    let bossEnemy: Enemy | undefined;

    if (bossKey === 'boss_preludio') {
      arenaMap = 'DUNGEON_PRELUDIO_3';
      bossEnemy = GET_DUNGEON_BOSS('DUNGEON_PRELUDIO_3');
    } else if (bossKey === 'boss_desafio') {
      arenaMap = 'DUNGEON_DESAFIO_3';
      bossEnemy = GET_DUNGEON_BOSS('DUNGEON_DESAFIO_3');
    } else if (bossKey === 'boss_terra') {
      arenaMap = 'DUNGEON_TERRA_3';
      bossEnemy = GET_DUNGEON_BOSS('DUNGEON_TERRA_3');
    } else if (bossKey === 'boss_fogo') {
      arenaMap = 'DUNGEON_FOGO_4';
      bossEnemy = GET_DUNGEON_BOSS('DUNGEON_FOGO_4');
    } else if (bossKey === 'boss_agua') {
      arenaMap = 'DUNGEON_AGUA_6';
      bossEnemy = GET_DUNGEON_BOSS('DUNGEON_AGUA_6');
    } else if (bossKey === 'boss_ar') {
      arenaMap = 'DUNGEON_AR_6';
      bossEnemy = GET_DUNGEON_BOSS('DUNGEON_AR_6');
    } else if (bossKey === 'boss_final') {
      arenaMap = 'DUNGEON_FINAL_5';
      bossEnemy = GET_DUNGEON_BOSS('DUNGEON_FINAL_5');
    } else if (bossKey === 'boss_chaos') {
      arenaMap = 'DUNGEON_FINAL_5';
      bossEnemy = CHAOS_PHASE2_POSSESSED_KING;
    } else if (bossKey === 'boss_secret_rift') {
      arenaMap = 'SECRET_RIFT';
      bossEnemy = SECRET_RIFT_BOSS;
    } else if (bossKey === 'secret_7_heroes') {
      arenaMap = 'SECRET_RIFT';
      const heroesEncounter = SECRET_RIFT_HEROES.map((h) => ({ ...h }));
      playerRef.current = testPlayer;
      mapIdRef.current = arenaMap;
      setPlayer(testPlayer);
      setMapId(arenaMap);
      setCombatEnemies(heroesEncounter);
      startDevSession('COMBAT');
      setGameState('COMBAT');
      return;
    } else if (bossKey === 'mini_boss_preludio') {
      arenaMap = 'DUNGEON_PRELUDIO_2';
      bossEnemy = getDungeonMiniBoss('DUNGEON_PRELUDIO_2') || undefined;
    } else if (bossKey === 'mini_boss_desafio') {
      arenaMap = 'DUNGEON_DESAFIO_2';
      bossEnemy = getDungeonMiniBoss('DUNGEON_DESAFIO_2') || undefined;
    } else if (bossKey === 'mini_boss_terra') {
      arenaMap = 'DUNGEON_TERRA_2';
      bossEnemy = getDungeonMiniBoss('DUNGEON_TERRA_2') || undefined;
    } else if (bossKey === 'mini_boss_fogo') {
      arenaMap = 'DUNGEON_FOGO_2';
      bossEnemy = getDungeonMiniBoss('DUNGEON_FOGO_2') || undefined;
    } else if (bossKey === 'mini_boss_agua') {
      arenaMap = 'DUNGEON_AGUA_3';
      bossEnemy = getDungeonMiniBoss('DUNGEON_AGUA_3') || undefined;
    } else if (bossKey === 'mini_boss_ar') {
      arenaMap = 'DUNGEON_AR_3';
      bossEnemy = getDungeonMiniBoss('DUNGEON_AR_3') || undefined;
    }

    const encounter = generateCombatEnemies(arenaMap, testPlayer.party, true, bossEnemy);
    playerRef.current = testPlayer;
    mapIdRef.current = arenaMap;
    setPlayer(testPlayer);
    setMapId(arenaMap);
    setCombatEnemies(encounter);
    startDevSession('COMBAT');
    setGameState('COMBAT');
  };

  const handleDevLaunchRandomCombat = (arenaMap: MapId) => {
    const testPlayer = buildDevTestPlayer(devPartyPreset);
    const encounter = generateCombatEnemies(arenaMap, testPlayer.party, false);
    playerRef.current = testPlayer;
    mapIdRef.current = arenaMap;
    setPlayer(testPlayer);
    setMapId(arenaMap);
    setCombatEnemies(encounter);
    startDevSession('COMBAT');
    setGameState('COMBAT');
  };

  const handleEquipWeapon = (wType: string) => {
     let targetId = wType === 'espada' ? 'w1' : wType === 'arco' ? 'w2' : 'w3';
     if (WEAPONS[targetId]) {
        setPlayer(prev => ({ ...prev, weapon: WEAPONS[targetId] }));
     }
  };

  const handleBuyItem = (itemId: string) => {
    const itemInfo = ITEMS[Object.keys(ITEMS).find(k => ITEMS[k].id === itemId) || ''];
    if (itemInfo && player.gold >= itemInfo.price) {
      if (itemInfo.cityOrigin) {
        maybeUnlockAchievement('exclusive_city_item');
      }
      setPlayer(prev => {
        if (prev.gold < itemInfo.price) return prev;
        const hasExisting = prev.inventory.items.some(i => i.id === itemId);
        const inv = hasExisting
          ? prev.inventory.items.map(i => i.id === itemId ? { ...i, count: (i.count || 0) + 1 } : i)
          : [...prev.inventory.items, { ...itemInfo, count: 1 }];
        return {
          ...prev,
          gold: prev.gold - itemInfo.price,
          inventory: {
            ...prev.inventory,
            items: inv,
            equipment: prev.inventory?.equipment || []
          }
        };
      });
    }
  };

  const handleBuyWeapon = (weaponId: string, price: number) => {
    const w = Object.values(WEAPONS).find(w => w.id === weaponId);
    if (w && player.gold >= price) {
      if (!isDevTestSessionRef.current) {
        recordWeaponPurchased(w.id);
      }
      const isMageWeapon = w.type === 'cajado' || w.type === 'magic' || (w.magPwr || 0) > 0;
      setPlayer(prev => {
        const currentEquip = prev.inventory?.equipment || [];
        return {
          ...prev,
          gold: prev.gold - price,
          weapon: w,
          inventory: {
            ...prev.inventory,
            equipment: [
              ...currentEquip,
              {
                id: `weapon_${w.id}_${Date.now()}`,
                name: w.name,
                slot: 'rHand',
                batPwr: w.damage,
                vigor: isMageWeapon ? undefined : Math.max(1, Math.round(w.damage * 0.12)),
                magPwr: w.magPwr ?? (isMageWeapon ? Math.max(8, Math.round(w.damage * 0.7)) : undefined),
                magDef: w.magDef,
                mBlock: w.mBlock,
                icon: 'weapon',
                desc: w.desc || `Arma comprada com poder de ataque ${w.damage}`
              }
            ]
          }
        };
      });
    }
  };

  const handleTeachSpell = (spellId: string, heroId: string, price: number) => {
    if (player.gold < price) return;
    const targetHero = player.party.find(h => h.id === heroId);
    const existingSkills = targetHero ? (targetHero.skills && targetHero.skills.length > 0 ? targetHero.skills : (targetHero.magics || [])) : [];
    const willTeach = Boolean(targetHero && !existingSkills.some(s => normKey(s) === normKey(spellId)));
    setPlayer(prev => {
      const updatedParty = prev.party.map(hero => {
        if (hero.id === heroId) {
          const currentSkills = hero.skills && hero.skills.length > 0 ? hero.skills : (hero.magics || []);
          const currentMagics = hero.magics || [];
          if (!currentSkills.some(s => normKey(s) === normKey(spellId))) {
            const nextSkills = [...currentSkills, spellId];
            const nextMagics = currentMagics.some(m => normKey(m) === normKey(spellId)) 
              ? currentMagics 
              : [...currentMagics, spellId];
            return { ...hero, skills: nextSkills, magics: nextMagics };
          }
        }
        return hero;
      });
      return {
        ...prev,
        gold: prev.gold - price,
        party: updatedParty
      };
    });
    if (willTeach && !isDevTestSessionRef.current) {
      recordSpellPurchased(spellId);
    }
  };

  const handleTeachSpellInClerk = (spellId: string, heroId: string, price: number): boolean => {
    if (player.gold < price) return false;
    const hero = player.party.find(h => h.id === heroId);
    if (!hero) return false;
    const currentSkills = hero.skills && hero.skills.length > 0 ? hero.skills : (hero.magics || []);
    if (currentSkills.some(s => normKey(s) === normKey(spellId))) return false;

    setPlayer(prev => {
      const updatedParty = prev.party.map(h => {
        if (h.id === heroId) {
          const skills = h.skills && h.skills.length > 0 ? h.skills : (h.magics || []);
          const magics = h.magics || [];
          const nextSkills = skills.some(s => normKey(s) === normKey(spellId)) ? skills : [...skills, spellId];
          const nextMagics = magics.some(m => normKey(m) === normKey(spellId)) ? magics : [...magics, spellId];
          return { ...h, skills: nextSkills, magics: nextMagics };
        }
        return h;
      });
      return {
        ...prev,
        gold: prev.gold - price,
        party: updatedParty
      };
    });
    if (!isDevTestSessionRef.current) {
      recordSpellPurchased(spellId);
    }
    return true;
  };

  const handleBuyItemInClerk = (itemId: string) => {
    const itemInfo = ITEMS[Object.keys(ITEMS).find(k => ITEMS[k].id === itemId) || ''];
    if (itemInfo && player.gold >= itemInfo.price) {
      if (itemInfo.cityOrigin) {
        maybeUnlockAchievement('exclusive_city_item');
      }
      setPlayer(prev => {
        if (prev.gold < itemInfo.price) return prev;
        const hasExisting = prev.inventory.items.some(i => i.id === itemId);
        const inv = hasExisting
          ? prev.inventory.items.map(i => i.id === itemId ? { ...i, count: (i.count || 0) + 1 } : i)
          : [...prev.inventory.items, { ...itemInfo, count: 1 }];
        return {
          ...prev,
          gold: prev.gold - itemInfo.price,
          inventory: {
            ...prev.inventory,
            items: inv,
            equipment: prev.inventory?.equipment || []
          }
        };
      });
      soundFX.playSave();
    }
  };

  const handleSellItemInClerk = (itemId: string, sellPrice: number) => {
    setPlayer(prev => {
      const inv = [...prev.inventory.items];
      const existingIdx = inv.findIndex(i => i.id === itemId);
      if (existingIdx === -1) return prev;

      if (inv[existingIdx].count > 1) {
        inv[existingIdx] = { ...inv[existingIdx], count: inv[existingIdx].count - 1 };
      } else {
        inv.splice(existingIdx, 1);
      }
      return {
        ...prev,
        gold: prev.gold + sellPrice,
        inventory: {
          ...prev.inventory,
          items: inv,
          equipment: prev.inventory?.equipment || []
        }
      };
    });
    soundFX.playSave();
  };

  const handleBuyWeaponInToolsmith = (weapon: Weapon, targetHeroIndex: number, equipImmediately: boolean = true): boolean => {
    const price = getWeaponShopPrice(weapon);
    if (player.gold < price) return false;

    setPlayer(prev => {
      const isMageWeapon = weapon.type === 'cajado' || weapon.type === 'magic' || (weapon.magPwr || 0) > 0;
      const newEquipItem: EquipmentItem = {
        id: `weapon_${weapon.id}_${Date.now()}`,
        name: weapon.name,
        slot: 'rHand',
        batPwr: weapon.damage,
        vigor: isMageWeapon ? undefined : Math.max(1, Math.round(weapon.damage * 0.12)),
        magPwr: weapon.magPwr ?? (isMageWeapon ? Math.max(8, Math.round(weapon.damage * 0.7)) : undefined),
        magDef: weapon.magDef,
        mBlock: weapon.mBlock,
        icon: 'weapon',
        desc: weapon.desc || `Arma forjada com poder de ataque ${weapon.damage}`
      };

      const updatedParty = [...prev.party];
      let currentEquipmentList = [...(prev.inventory.equipment || [])];

      if (equipImmediately && updatedParty[targetHeroIndex]) {
        const targetHero = updatedParty[targetHeroIndex];
        const defaultEq = getDefaultHeroEquipment(targetHero);
        const heroEquipment = targetHero.equipment || defaultEq;
        const prevEquip = heroEquipment.rHand;

        // If hero already had an item equipped in right hand, move it to inventory backpack
        if (prevEquip) {
          currentEquipmentList.push(prevEquip);
        } else if (targetHero.weapon && targetHero.weapon.id !== 'w_desarmado') {
          currentEquipmentList.push({
            id: `weapon_${targetHero.weapon.id}_${Date.now()}`,
            name: targetHero.weapon.name,
            slot: 'rHand',
            batPwr: targetHero.weapon.damage,
            icon: 'weapon',
            desc: `Arma anterior de ${targetHero.name}`
          });
        }

        const newEquipment: HeroEquipment = {
          ...heroEquipment,
          rHand: newEquipItem
        };

        const reEquippedHero = applyEquipmentToHero({
          ...targetHero,
          weapon
        }, newEquipment);

        updatedParty[targetHeroIndex] = reEquippedHero;
      } else {
        // Just add to inventory backpack!
        currentEquipmentList.push(newEquipItem);
      }

      return {
        ...prev,
        gold: prev.gold - price,
        party: updatedParty,
        inventory: {
          ...prev.inventory,
          equipment: currentEquipmentList
        }
      };
    });

    if (!isDevTestSessionRef.current) {
      recordWeaponPurchased(weapon.id);
    }
    soundFX.playEquip();
    return true;
  };

  const handleBuyWeaponInClerk = (weapon: Weapon, targetHeroIndex: number, equipImmediately: boolean = true): boolean => {
    return handleBuyWeaponInToolsmith(weapon, targetHeroIndex, equipImmediately);
  };

  const handleBuyEquipmentInToolsmith = (equip: EquipmentItem, targetHeroIndex: number, equipImmediately: boolean = true): boolean => {
    const price = equip.price || Math.max(80, Math.round(((equip.batPwr || 0) + (equip.defense || 0) + (equip.magDef || 0) * 1.5 + (equip.vigor || 0) * 8) * 12));
    if (player.gold < price) return false;

    setPlayer(prev => {
      const newEquipItem: EquipmentItem = {
        ...equip,
        id: `${equip.id}_${Date.now()}`
      };

      const updatedParty = [...prev.party];
      let currentEquipmentList = [...(prev.inventory.equipment || [])];

      if (equipImmediately && updatedParty[targetHeroIndex]) {
        const targetHero = updatedParty[targetHeroIndex];
        const defaultEq = getDefaultHeroEquipment(targetHero);
        const heroEquipment = targetHero.equipment || defaultEq;
        const slot = equip.slot;
        const prevEquip = heroEquipment[slot];

        // If hero already had an item equipped in this slot, move it to inventory backpack
        if (prevEquip) {
          currentEquipmentList.push(prevEquip);
        }

        const newEquipment: HeroEquipment = {
          ...heroEquipment,
          [slot]: newEquipItem
        };

        const reEquippedHero = applyEquipmentToHero(targetHero, newEquipment);
        updatedParty[targetHeroIndex] = reEquippedHero;
      } else {
        // Add to inventory backpack
        currentEquipmentList.push(newEquipItem);
      }

      return {
        ...prev,
        gold: prev.gold - price,
        party: updatedParty,
        inventory: {
          ...prev.inventory,
          equipment: currentEquipmentList
        }
      };
    });

    if (!isDevTestSessionRef.current) {
      recordEquipmentPurchased(equip.id);
    }
    soundFX.playEquip();
    return true;
  };

  const handleBuyEquipmentInClerk = (equip: EquipmentItem, targetHeroIndex: number, equipImmediately: boolean = true): boolean => {
    return handleBuyEquipmentInToolsmith(equip, targetHeroIndex, equipImmediately);
  };

  const handleSellEquipmentInClerk = (equipId: string, sellPrice: number) => {
    setPlayer(prev => {
      const currentEquip = [...(prev.inventory.equipment || [])];
      const idx = currentEquip.findIndex(e => e.id === equipId);
      if (idx === -1) return prev;
      currentEquip.splice(idx, 1);
      return {
        ...prev,
        gold: prev.gold + sellPrice,
        inventory: {
          ...prev.inventory,
          equipment: currentEquip
        }
      };
    });
    soundFX.playSave();
  };

  const handleRestInClerk = () => {
    setPlayer(prev => ({
      ...prev,
      party: prev.party.map(hero => ({
        ...hero,
        hp: hero.maxHp,
        mp: hero.maxMp,
        stats: {
          ...hero.stats,
          hp: hero.stats.maxHp,
          mp: hero.stats.maxMp
        },
        debuffs: []
      }))
    }));
  };

  const handleRestAtInn = () => {
    setPlayer(prev => ({
      ...prev,
      party: prev.party.map(hero => ({
        ...hero,
        stats: {
          ...hero.stats,
          hp: hero.stats.maxHp,
          mp: hero.stats.maxMp
        },
        debuffs: []
      }))
    }));
  };

  const handleSetPhase = (phase: GamePhase, _subPhase?: string) => {
    switch (phase) {
      case 'TITLE_SCREEN':
        setGameState('START_MENU');
        setIsMenuOpen(false);
        setActiveCutscene(null);
        setActiveTownNpc(null);
        setTreasureModal(null);
        setClerkModal(null);
        setIsToolsmithOpen(false);
        setIsInnOpen(false);
        setBoatModal(null);
        break;
      case 'CHARACTER_CREATION':
        setGameState('CHARACTER_CREATION');
        break;
      case 'PROLOGUE':
        setGameState('FOREST_PROLOGUE');
        break;
      case 'EXPLORATION':
        setGameState('EXPLORATION');
        setIsMenuOpen(false);
        setActiveCutscene(null);
        setActiveTownNpc(null);
        setTreasureModal(null);
        setClerkModal(null);
        setIsToolsmithOpen(false);
        setIsInnOpen(false);
        setBoatModal(null);
        break;
      case 'MENU':
        setIsMenuOpen(true);
        break;
      case 'COMBAT':
        setGameState('COMBAT');
        break;
      case 'GAME_OVER':
        setGameState('GAME_OVER');
        break;
      case 'VICTORY':
        setGameState('VICTORY');
        break;
      default:
        break;
    }
  };

  return (
    <GameStateProvider phase={currentPhase} subPhase={currentSubPhase} canMove={canMove} onSetPhase={handleSetPhase}>
      <div className="absolute inset-0 bg-black flex items-center justify-center overflow-hidden font-sans text-slate-200">
        <div
          className={
            deviceMode === 'mobile'
              ? 'relative w-[100dvw] h-[100dvh] bg-slate-950 overflow-hidden touch-none-select'
              : 'relative bg-slate-950 overflow-hidden'
          }
          style={
            deviceMode === 'mobile'
              ? undefined
              : { width: 1280, height: 720, transform: `scale(${scale})`, transformOrigin: 'center' }
          }
        >
      <AnimatePresence mode="wait">
      
      {gameState === 'LOADING' && (
        <motion.div key="loading" initial={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }} className="absolute inset-0">
          <LoadingScreen onComplete={() => setGameState('DEVICE_SELECT')} />
        </motion.div>
      )}

      {gameState === 'DEVICE_SELECT' && (
        <motion.div key="device_select" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }} className="absolute inset-0">
          <DeviceSelectModal
            suggestedMode={suggestedMode}
            initialMode={deviceMode}
            onConfirm={(mode) => {
              setDeviceMode(mode);
              setGameState('START_MENU');
            }}
          />
        </motion.div>
      )}

      {gameState === 'START_MENU' && (
        <motion.div key="start" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }} className="absolute inset-0">
          <TitleScreen
            hasSave={hasSave}
            onNewGame={handleStart}
            onLoadGame={loadGame}
            onOpenOptions={() => setIsTitleSettingsOpen(true)}
            onOpenAchievements={() => setIsAchievementsModalOpen(true)}
            onOpenDevRoom={() => setIsDevRoomOpen(true)}
            isModalOpen={isTitleSettingsOpen || isDevRoomOpen || isAchievementsModalOpen}
          />

          {/* Title Settings Modal */}
          <TitleSettingsModal
            isOpen={isTitleSettingsOpen}
            onClose={() => setIsTitleSettingsOpen(false)}
            hasSave={hasSave}
            onDeleteSave={handleDeleteSave}
            randomEncountersEnabled={randomEncountersEnabled}
            onToggleRandomEncounters={handleToggleRandomEncounters}
          />

          {/* Secret Developer Test Room */}
          <DevTestRoom
            isOpen={isDevRoomOpen}
            onClose={() => setIsDevRoomOpen(false)}
            partyPreset={devPartyPreset}
            onChangePartyPreset={setDevPartyPreset}
            onTestCutscene={handleDevTestCutscene}
            onTestPrologue={() => {
              const testPlayer = buildDevTestPlayer(devPartyPreset === 'lifye' ? 'lv25' : devPartyPreset);
              playerRef.current = testPlayer;
              setPlayer(testPlayer);
              startDevSession('PROLOGUE');
              setGameState('STORY_CRAWL');
            }}
            onTestCredits={() => {
              const testPlayer = buildDevTestPlayer(devPartyPreset);
              playerRef.current = testPlayer;
              setPlayer(testPlayer);
              startDevSession('CREDITS');
              setGameState('VICTORY');
            }}
            onTestCharCreation={() => {
              startDevSession('CHAR_CREATION');
              setGameState('CHARACTER_CREATION');
            }}
            onTestGameOver={() => {
              const testPlayer = buildDevTestPlayer(devPartyPreset);
              playerRef.current = testPlayer;
              setPlayer(testPlayer);
              startDevSession('GAME_OVER');
              setGameState('GAME_OVER');
            }}
            onWarpToMap={handleDevWarpToMap}
            onLaunchBossCombat={handleDevLaunchBossCombat}
            onLaunchRandomCombat={handleDevLaunchRandomCombat}
            onTestTreasureModal={() => {
              setTreasureModal({
                title: 'TESTE DE BAÚ - ITEM RARO',
                message: 'Modal de tesouro disparado com sucesso pela Sala de Testes Dev!',
              });
            }}
            onTestToast={() => {
              showFieldToast('TESTE DE NOTIFICAÇÃO', 'Toast de área disparado pela Sala de Testes Dev!');
            }}
            randomEncountersEnabled={randomEncountersEnabled}
            onToggleRandomEncounters={handleToggleRandomEncounters}
            lifyeUnlocked={devLifyeUnlockedState}
            onToggleLifyeUnlocked={(unlocked) => {
              if (unlocked) {
                unlockLifyeMode();
              } else {
                try {
                  localStorage.removeItem('eldoria_lifye_unlocked');
                } catch {
                  // ignore storage errors
                }
              }
              setDevLifyeUnlockedState(unlocked ? true : isLifyeModeUnlocked());
            }}
            onSavesCleared={() => {
              setHasSave(hasAnySave());
              setDevLifyeUnlockedState(isLifyeModeUnlocked());
            }}
            suspendEscape={Boolean(treasureModal)}
          />
          {fieldToast && isDevRoomOpen && !treasureModal && (
            <div className="pointer-events-none fixed top-5 left-1/2 -translate-x-1/2 z-[140] w-[92vw] max-w-md border-2 border-amber-300/90 bg-gradient-to-b from-[#0f174d] to-[#040822] px-4 py-2.5 shadow-[0_4px_18px_rgba(0,0,0,0.9)]">
              <div className="font-mono font-black uppercase tracking-wider text-amber-300 text-[11px]">{fieldToast.title}</div>
              <div className="font-mono text-slate-100 mt-0.5 text-xs leading-snug">{fieldToast.text}</div>
            </div>
          )}
        </motion.div>
      )}
      {gameState === 'CHARACTER_CREATION' && (
        <motion.div key="char" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1 }} className="absolute inset-0">
         <CharacterCreation onComplete={handleCreationComplete} lifyeUnlocked={isLifyeModeUnlocked()} />
        </motion.div>
      )}

      {gameState === 'STORY_CRAWL' && (
        <motion.div key="story" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1 }} className="absolute inset-0 flex items-center justify-center bg-slate-950">
          <PrologueIntro
            party={player.reserveParty || player.party}
            onSkip={() => markDialogueSkipped()}
            onComplete={() => {
              if (isDevTestSessionRef.current) {
                returnToDevTestRoom();
                return;
              }
              runFadeTransition(() => setGameState('EXPLORATION'), 'FLORESTA DO PRELÚDIO', 'CAPÍTULO I');
            }}
          />
        </motion.div>
      )}

      {(gameState === 'EXPLORATION' || gameState === 'ENCOUNTER_TRANSITION') && (
        <motion.div 
          key="expl" 
          initial={false}
          animate={
            gameState === 'ENCOUNTER_TRANSITION' 
              ? { 
                  scale: [1, 1.35, 1, 1.45, 1, 1.2],
                  filter: ['brightness(1)', 'brightness(1.5)', 'brightness(1)', 'brightness(1.7)', 'brightness(1)', 'brightness(2.5)'] 
                }
              : { scale: 1, filter: 'brightness(1)' }
          } 
          transition={
            gameState === 'ENCOUNTER_TRANSITION'
              ? { duration: 0.85, ease: "easeInOut", times: [0, 0.22, 0.44, 0.66, 0.88, 1] }
              : { duration: 0.2 }
          }
          className="absolute inset-0 flex items-center justify-center overflow-hidden origin-center"
        >
         {saveMessage && !activeCutscene && (
           <div className={`absolute top-12 left-1/2 -translate-x-1/2 bg-yellow-400 text-black font-black uppercase px-5 py-2.5 rounded-lg border-2 border-white shadow-[0_0_20px_rgba(234,179,8,0.8)] z-50 tracking-wider ${deviceMode === 'mobile' ? 'text-[22px] leading-[18px] text-center max-w-[92vw]' : 'text-xs sm:text-sm'}`}>
             {saveMessage}
           </div>
         )}
         {fieldToast && !activeCutscene && !treasureModal && (
           <div className="pointer-events-none absolute top-14 left-1/2 -translate-x-1/2 z-50 w-[92vw] max-w-md border-2 border-amber-300/90 bg-gradient-to-b from-[#0f174d] to-[#040822] px-4 py-2.5 shadow-[0_4px_18px_rgba(0,0,0,0.8)]">
             <div className={`font-mono font-black uppercase tracking-wider text-amber-300 ${deviceMode === 'mobile' ? 'text-[22px] leading-[18px]' : 'text-[11px]'}`}>{fieldToast.title}</div>
             <div className={`font-mono text-slate-100 mt-0.5 ${deviceMode === 'mobile' ? 'text-[22px] leading-[20px]' : 'text-xs leading-snug'}`}>{fieldToast.text}</div>
           </div>
         )}
         <Exploration 
           mapId={mapId}
           player={player} 
           enemies={enemies} 
           artifacts={artifacts.filter(a => a.mapId === mapId)} 
           onMove={handleMove} 
           onInteract={handleInteract}
           onInteractNpc={(npc) => {
             if (npc.id === 'cornelia_lifye_bread') {
               soundFX.playSelect();
               triggerCutscene('cornelia_lifye_recruit');
               return;
             }
             if (npc.id === 'preludio_entrance_guard') {
               soundFX.playCancel();
               openPreludeGuardWarning();
               return;
             }
             if (npc.id === 'forest_companion_1') {
               handleForestCompanionInteract(1);
               return;
             }
             if (npc.id === 'forest_companion_2') {
               handleForestCompanionInteract(2);
               return;
             }
             if (npc.id === 'forest_companion_3') {
               handleForestCompanionInteract(3);
               return;
             }
             soundFX.playSelect();
             const isLifyeSilent = isLifyeModePlayer(playerRef.current);
             if (mapId === 'INTERIOR_CORNELIA_CASTLE') {
               handleCastleNpcInteract(npc);
               return;
             }
             if (mapId.startsWith('INTERIOR_')) {
               const PRIMARY_CLERK_IDS = new Set([
                 'cornelia_house_marta',
                 'cornelia_shop_merchant',
                 'cornelia_toolsmith_vorn',
                 'cornelia_inn_cedric',
                 'pravoca_house_barnaby',
                 'pravoca_shop_silas',
                 'pravoca_toolsmith_thorne',
                 'pravoca_inn_wendy',
                 'gaia_house_nicholas',
                 'gaia_shop_orion',
                 'gaia_toolsmith_hephaestus',
                 'gaia_inn_alistair',
               ]);
               if (!PRIMARY_CLERK_IDS.has(npc.id)) {
                 if (isLifyeSilent) return;
                 setActiveTownNpc(npc);
                 return;
               }
               const cfg = TOWNS_CONFIG[mapId] || TOWNS_CONFIG[currentTownId];
               const estType: ClerkEstablishmentType = mapId.includes('_SHOP')
                 ? 'SHOP'
                 : mapId.includes('_TOOLSMITH')
                 ? 'TOOLSMITH'
                 : mapId.includes('_INN')
                 ? 'INN'
                 : 'HOUSE';
               if (isLifyeSilent && estType === 'HOUSE') {
                 return;
               }

               setClerkModal({
                 isOpen: true,
                 establishmentType: estType,
                 townName: TOWNS_CONFIG[currentTownId]?.name || 'Eldoria',
                 establishmentName: cfg?.name || 'Balcão Comercial',
                 clerk: npc,
                 shopItems: cfg?.shopItems || TOWNS_CONFIG[currentTownId]?.shopItems || [],
                 toolsmithWeapons: cfg?.toolsmithWeapons || TOWNS_CONFIG[currentTownId]?.toolsmithWeapons || [],
                 innCost: cfg?.innCost ?? 0
               });
               return;
             }
             if (isLifyeSilent) {
               if (npc.id === 'pravoca_captain') {
                 setBoatModal({
                   isOpen: true,
                   currentPort: 'PORTO_PRAVOCA',
                   captainName: 'Capitão Drake'
                 });
               }
               return;
             }
             setActiveTownNpc(npc);
           }}
           onEquipWeapon={handleEquipWeapon}
           onBlockedBridge={handleBlockedBridge}
           onBlockedStep={handleBlockedStep}
           isMenuOpen={isMenuOpen || isAchievementsModalOpen || !!activeTownNpc || preludeGuardStep !== 'NONE' || isToolsmithOpen || isInnOpen || !!treasureModal || !!boatModal || !!clerkModal}
           onToggleMenu={() => setIsMenuOpen(prev => !prev)}
           isCutsceneActive={!!activeCutscene || isAchievementsModalOpen || !!activeTownNpc || preludeGuardStep !== 'NONE' || !!treasureModal || isToolsmithOpen || isInnOpen || !!boatModal || !!clerkModal || transitionInfo.isVisible || gameState === 'ENCOUNTER_TRANSITION'}
           activeCutscene={activeCutscene}
           cutsceneStepIndex={cutsceneStepIndex}
           onCutsceneStepAdvance={handleCutsceneStepAdvance}
           onCutsceneActorPosition={handleCutsceneActorPosition}
           onCutsceneEvent={handleCutsceneEvent}
           activeTownNpcPosition={activeTownNpc ? { x: activeTownNpc.x, y: activeTownNpc.y } : null}
           onDialogPositionHint={setDialogPositionHint}
         />
         {isMenuOpen && (
           <WorldMenu 
             player={player}
             playTimeSeconds={playTimeSeconds}
             totalSteps={totalSteps}
             onClose={() => setIsMenuOpen(false)}
             onSave={(slotId) => saveGame(undefined, undefined, slotId)}
             onReturnToTitle={handleReturnToTitle}
             onOpenAchievements={() => setIsAchievementsModalOpen(true)}
             suspendEscape={isAchievementsModalOpen}
             randomEncountersEnabled={randomEncountersEnabled}
             onToggleRandomEncounters={handleToggleRandomEncounters}
             onUpdateParty={(updatedParty, updatedItems, updatedEquipment) => {
               setPlayer(prev => ({
                 ...prev,
                 party: updatedParty,
                 inventory: {
                   items: updatedItems,
                   equipment: updatedEquipment !== undefined ? updatedEquipment : prev.inventory.equipment
                 }
               }));
             }}
           />
         )}

         {/* Fast battle encounter white flash pulses matching the double zoom */}
         {gameState === 'ENCOUNTER_TRANSITION' && (
           <motion.div
             initial={{ opacity: 0 }}
             animate={{ opacity: [0, 0.6, 0, 0.8, 0, 1] }}
             transition={{ duration: 0.85, times: [0, 0.22, 0.44, 0.66, 0.88, 1] }}
             className="absolute inset-0 bg-white pointer-events-none z-50"
           />
         )}
        </motion.div>
      )}

      {gameState === 'SHOP' && (
         <Shop 
           player={player}
           onBuyItem={handleBuyItem}
           onBuyWeapon={handleBuyWeapon}
           onTeachSpell={handleTeachSpell}
           onSellItem={handleSellItemInClerk}
           onSellEquipment={handleSellEquipmentInClerk}
           onExit={() => setGameState('EXPLORATION')}
         />
      )}

      {gameState === 'COMBAT' && (() => {
        const curMap = MAPS[mapId];
        const px = player.x;
        const py = player.y;
        const tileType = curMap?.[py]?.[px] ?? '.';
        let nearTrees = 0;
        let nearMountains = 0;
        let nearRocks = 0;
        let nearSand = 0;
        let nearWater = 0;
        if (curMap) {
          for (let dy = -2; dy <= 2; dy++) {
            for (let dx = -2; dx <= 2; dx++) {
              if (dx === 0 && dy === 0) continue;
              const t = curMap[py + dy]?.[px + dx];
              if (!t) continue;
              if (t === 'T' || t === 'W') nearTrees++;
              else if (t === 'M') nearMountains++;
              else if (t === 'S') nearRocks++;
              else if (t === 'D') nearSand++;
              else if (t === '~') nearWater++;
            }
          }
        }
        const combatTerrainContext: CombatTerrainContext = {
          tileType,
          nearTrees,
          nearMountains,
          nearRocks,
          nearSand,
          nearWater,
          mapX: px,
          mapY: py,
        };
        return (
          <motion.div key="combat" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }} className="absolute inset-0 flex items-center justify-center">
           <Combat 
              mapId={mapId}
              terrainContext={combatTerrainContext}
              playerUnits={player.party.map(hero => ({ 
                ...hero, 
                level: hero.level || 1,
                magics: hero.magics || [],
                stats: { 
                  ...hero.stats, 
                  hp: hero.stats.hp <= 0 ? 1 : hero.stats.hp,
                  sp: Math.max(0, Math.min(getHeroMaxSp(hero), typeof hero.stats?.sp === 'number' ? hero.stats.sp : 0)),
                  maxSp: getHeroMaxSp(hero)
                },
                debuffs: filterFieldPersistentDebuffs(hero.debuffs),
                isPlayer: true, 
                x: 0, 
                y: 0, 
                hasMoved: false, 
                hasActed: false 
              }))}
              enemyUnits={combatEnemies.map(e => ({ 
                ...e, 
                enemyType: e.enemyType || e.type, 
                type: e.type,
                isBoss: e.isBoss ?? (e.type === 'boss' || e.type?.startsWith('boss') || e.id?.startsWith('boss_') || e.id === 'boss'),
                isMiniBoss: e.isMiniBoss ?? (e.id?.startsWith('mini_boss_') || e.type?.startsWith('mini_boss_')),
                isPlayer: false, 
                hasMoved: false, 
                hasActed: false 
              }))}
              inventory={player.inventory.items}
              onUpdateInventory={(updatedInv) => {
                setPlayer(p => ({
                  ...p,
                  inventory: {
                    ...p.inventory,
                    items: updatedInv,
                    equipment: p.inventory?.equipment || []
                  }
                }));
              }}
              onVictory={handleCombatVictory}
              onDefeat={handleCombatDefeat}
              onEscape={handleCombatEscape}
              onAttemptEscapeFirstBattle={() => maybeUnlockAchievement('first_fight_escape')}
              onEnemyKilledByBomb={() => maybeUnlockAchievement('bomb_kill')}
              onSkipDialogue={() => markDialogueSkipped()}
           />
          </motion.div>
        );
      })()}

      {gameState === 'GAME_OVER' && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          className={`text-center space-y-5 max-w-lg mx-auto bg-slate-950/90 border-4 border-red-900/60 rounded-2xl shadow-2xl backdrop-blur-md ${deviceMode === 'mobile' ? 'p-5 w-[94vw]' : 'p-8 space-y-6'}`}
        >
          <div className="space-y-2">
            <h1 className={`font-black text-red-600 tracking-wider drop-shadow-lg ${deviceMode === 'mobile' ? 'text-[46px] leading-[36px]' : 'text-6xl'}`}>GAME OVER</h1>
            <p className={`text-red-200/80 font-medium ${deviceMode === 'mobile' ? 'text-[24px] leading-[22px]' : 'text-lg'}`}>
              A jornada dos Guerreiros da Luz vacilou diante das sombras...
            </p>
          </div>

          <div className={`p-4 bg-red-950/30 border border-red-800/40 rounded-xl text-slate-300 ${deviceMode === 'mobile' ? 'text-[22px] leading-[20px]' : 'text-sm'}`}>
            {hasSaveSlot(activeSlotId) || hasAnySave() ? (
              <p>Retorne ao ponto em que o jogo foi salvo pela última vez.</p>
            ) : (
              <p>Reinicie sua jornada recuperando as forças na vila.</p>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center pt-2">
            <button 
              onClick={handleGameOverContinue}
              className={`px-6 py-3.5 bg-red-700 hover:bg-red-600 active:bg-red-800 text-white font-bold rounded-xl shadow-lg border border-red-400/40 transition-all flex items-center justify-center gap-2 cursor-pointer ${deviceMode === 'mobile' ? 'min-h-[48px] text-[24px] leading-[20px]' : 'text-lg'}`}
            >
              <span>{hasSaveSlot(activeSlotId) || hasAnySave() ? 'CONTINUAR DO ÚLTIMO SAVE' : 'RETORNAR A CORNÉLIA'}</span>
            </button>
            <button 
              onClick={handleGameOverToTitle}
              className={`px-6 py-3.5 bg-slate-800 hover:bg-slate-700 active:bg-slate-900 text-slate-200 font-bold rounded-xl border border-slate-600/50 transition-all flex items-center justify-center gap-2 cursor-pointer ${deviceMode === 'mobile' ? 'min-h-[48px] text-[24px] leading-[20px]' : 'text-lg'}`}
            >
              <span>MENU PRINCIPAL</span>
            </button>
          </div>
        </motion.div>
      )}

      {gameState === 'VICTORY' && (
        <motion.div key="victory_credits" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }} className="absolute inset-0">
          <CreditsScreen
            party={player.party}
            activeSlotId={activeSlotId || 1}
            playTimeSeconds={playTimeSeconds}
            totalSteps={totalSteps}
            gold={player.gold}
            onSaveAndExploreEmpty={() => {
              const slot = activeSlotId || 1;
              const cur = playerRef.current;
              const isLifye = isLifyeModePlayer(cur);
              const targetMap: MapId = isLifye ? (mapIdRef.current || 'OVERWORLD') : 'TOWN_CORNELIA';
              const targetOw = isLifye ? (overworldPosRef.current || { x: 36, y: 96 }) : { x: 36, y: 96 };
              const healedParty = cur.party.map(hero => ({
                ...hero,
                stats: { ...hero.stats, hp: hero.stats.maxHp, mp: hero.stats.maxMp, sp: 0 },
                debuffs: [],
              }));
              const peacefulPlayer: Player = {
                ...cur,
                x: isLifye ? cur.x : 16,
                y: isLifye ? cur.y : 24,
                party: healedParty,
                winCondition: true,
                clearedAt: cur.clearedAt || new Date().toLocaleDateString('pt-BR'),
                storyFlags: {
                  ...(cur.storyFlags || {}),
                  cornelia_ending_celebration: true,
                  cornelia_arrival: true,
                  boss_chaos_defeated: true,
                  chaos_defeated: true,
                  boss_final_defeated: true,
                  gaia_destroyed: false,
                  game_cleared: true,
                  win_condition: true,
                  empty_world: true,
                  peaceful_world: true,
                  chaos_demolished: true,
                },
              };
              if (!isDevTestSessionRef.current) {
                setActiveSlotId(slot);
                saveGameToSlot(slot, peacefulPlayer, targetMap, targetOw, [], totalSteps, playTimeSeconds);
                setHasSave(true);
                setSaveMessage(`Jogo Salvo no Slot ${slot} - Mapa Vazio Liberado!`);
                setTimeout(() => setSaveMessage(''), 3200);
              }
              playerRef.current = peacefulPlayer;
              mapIdRef.current = targetMap;
              overworldPosRef.current = targetOw;
              setPlayer(peacefulPlayer);
              setMapId(targetMap);
              setOverworldPos(targetOw);
              setArtifacts([]);
              runFadeTransition(() => {
                spawnForMap(targetMap, peacefulPlayer);
                setGameState('EXPLORATION');
              }, 'ELDORIA EM PAZ', 'Exploração Livre - Mapa Vazio');
            }}
            onNewGamePlus={() => {
              const slot = activeSlotId || 1;
              const cur = playerRef.current;
              const isLifye = isLifyeModePlayer(cur);
              const ngPlusParty = cur.party.map(hero => ({
                ...hero,
                stats: { ...hero.stats, hp: hero.stats.maxHp, mp: hero.stats.maxMp, sp: 0 },
                debuffs: [],
              }));
              const resetGroundArtifacts: { id: string; x: number; y: number; emoji: string; mapId: MapId }[] = [
                { id: 'Terra', mapId: 'DUNGEON_TERRA_3', x: 8, y: 7, emoji: '' },
                { id: 'Fogo', mapId: 'DUNGEON_FOGO_4', x: 14, y: 7, emoji: '' },
                { id: 'Agua', mapId: 'DUNGEON_AGUA_6', x: 16, y: 9, emoji: '' },
                { id: 'Ar', mapId: 'DUNGEON_AR_6', x: 13, y: 8, emoji: '' },
              ];
              forestExitFadedRef.current = false;
              stepsSinceEncounter.current = 0;
              setActiveSlotId(slot);
              setArtifacts(resetGroundArtifacts);
              setTotalSteps(0);
              setPlayTimeSeconds(0);

              if (isLifye) {
                const ngPlusLifye: Player = {
                  x: 36,
                  y: 96,
                  party: ngPlusParty,
                  reserveParty: ngPlusParty,
                  artifacts: [],
                  openedChests: [],
                  inventory: cur.inventory || { items: [], equipment: [] },
                  gold: cur.gold || 50,
                  lifyeMode: true,
                  winCondition: false,
                  storyFlags: {
                    new_game_plus: true,
                    lifye_mode: true,
                    forest_intro: true,
                    forest_companion_1: true,
                    forest_companion_2: true,
                    forest_companion_3: true,
                    forest_ambush: true,
                    forest_ambush_triggered: true,
                    forest_victory: true,
                    forest_prologue_completed: true,
                    intro_world: true,
                    cornelia_arrival: true,
                    cornelia_castle_audience: true,
                  },
                };
                playerRef.current = ngPlusLifye;
                mapIdRef.current = 'OVERWORLD';
                overworldPosRef.current = { x: 36, y: 96 };
                setPlayer(ngPlusLifye);
                setMapId('OVERWORLD');
                setOverworldPos({ x: 36, y: 96 });
                spawnForMap('OVERWORLD', ngPlusLifye);
                runFadeTransition(() => setGameState('EXPLORATION'), 'NEW GAME +', 'Eldoria - Modo Solo Lifye');
              } else {
                const ngPlusPlayer: Player = {
                  x: 12,
                  y: 19,
                  party: [ngPlusParty[0]],
                  reserveParty: ngPlusParty,
                  artifacts: [],
                  openedChests: [],
                  inventory: cur.inventory || { items: [], equipment: [] },
                  gold: cur.gold || 50,
                  winCondition: false,
                  storyFlags: { new_game_plus: true },
                };
                playerRef.current = ngPlusPlayer;
                mapIdRef.current = 'FOREST_PROLOGUE';
                overworldPosRef.current = { x: 36, y: 96 };
                setPlayer(ngPlusPlayer);
                setMapId('FOREST_PROLOGUE');
                setOverworldPos({ x: 36, y: 96 });
                spawnForMap('FOREST_PROLOGUE', ngPlusPlayer);
                setGameState('STORY_CRAWL');
              }
            }}
            onSaveAndExitToTitle={() => {
              const slot = activeSlotId || 1;
              const cur = playerRef.current;
              const isLifye = isLifyeModePlayer(cur);
              const targetMap: MapId = isLifye ? (mapIdRef.current || 'OVERWORLD') : 'TOWN_CORNELIA';
              const targetOw = isLifye ? (overworldPosRef.current || { x: 36, y: 96 }) : { x: 36, y: 96 };
              const healedParty = cur.party.map(hero => ({
                ...hero,
                stats: { ...hero.stats, hp: hero.stats.maxHp, mp: hero.stats.maxMp, sp: 0 },
                debuffs: [],
              }));
              const savedClearedPlayer: Player = {
                ...cur,
                x: isLifye ? cur.x : 16,
                y: isLifye ? cur.y : 24,
                party: healedParty,
                winCondition: true,
                clearedAt: cur.clearedAt || new Date().toLocaleDateString('pt-BR'),
                storyFlags: {
                  ...(cur.storyFlags || {}),
                  cornelia_ending_celebration: true,
                  cornelia_arrival: true,
                  boss_chaos_defeated: true,
                  chaos_defeated: true,
                  boss_final_defeated: true,
                  gaia_destroyed: false,
                  game_cleared: true,
                  win_condition: true,
                  empty_world: true,
                  peaceful_world: true,
                  chaos_demolished: true,
                },
              };
              if (isDevTestSessionRef.current) {
                returnToDevTestRoom();
                return;
              }
              setActiveSlotId(slot);
              playerRef.current = savedClearedPlayer;
              setPlayer(savedClearedPlayer);
              saveGameToSlot(slot, savedClearedPlayer, targetMap, targetOw, [], totalSteps, playTimeSeconds);
              setHasSave(true);
              handleReturnToTitle();
            }}
          />
        </motion.div>
      )}
      
      </AnimatePresence>

      {/* In-Game Cutscene Dialog Overlay */}
      {activeCutscene && (() => {
        const currentStep = activeCutscene.steps?.[cutsceneStepIndex];
        const activeStepMessage = currentStep && currentStep.type === 'DIALOGUE'
          ? { speaker: currentStep.speaker, text: currentStep.text }
          : undefined;
        return (
          <CutsceneDialog 
            cutscene={activeCutscene}
            activeStepMessage={activeStepMessage}
            onAdvanceStep={activeCutscene.steps ? handleCutsceneStepAdvance : undefined}
            onSkipChoreographed={activeCutscene.steps ? handleSkipChoreographed : undefined}
            preferredPosition={dialogPositionHint}
            onSkipDialogue={() => markDialogueSkipped()}
            onClose={() => {
              if (activeCutscene.onComplete) {
                activeCutscene.onComplete();
              } else {
                setActiveCutscene(null);
              }
            }} 
          />
        );
      })()}

      {/* Treasure Chest Loot Modal Overlay */}
      {treasureModal && (
        <TreasureModal 
          title={treasureModal.title}
          message={treasureModal.message}
          onClose={() => setTreasureModal(null)}
        />
      )}

      {/* Town NPC Dialog Modal */}
      {activeTownNpc && (
        <TownDialogModal
          npc={activeTownNpc}
          preferredPosition={dialogPositionHint}
          onOpenBoat={
            activeTownNpc.id === 'pravoca_captain'
              ? () => {
                  setActiveTownNpc(null);
                  setBoatModal({
                    isOpen: true,
                    currentPort: 'PORTO_PRAVOCA',
                    captainName: 'Capitão Drake'
                  });
                }
              : undefined
          }
          onClose={() => setActiveTownNpc(null)}
        />
      )}

      {/* Prelude Dungeon Guard Warning & Escort Modal */}
      {preludeGuardStep !== 'NONE' && (
        <PreludeGuardModal
          step={preludeGuardStep}
          onInsist={() => setPreludeGuardStep('ESCORT')}
          onConfirmEscort={escortToKingOfCornelia}
          onClose={() => setPreludeGuardStep('NONE')}
        />
      )}

      {/* Sea Travel Boat Modal */}
      {boatModal && (
        <BoatModal
          currentPort={boatModal.currentPort}
          captainName={boatModal.captainName}
          chaosUnlocked={Boolean(player.storyFlags?.['gaia_sage_chaos_voyage_done']) || (isLifyeModePlayer(player) && player.artifacts.length >= 4)}
          onSelectDestination={(dest: Destination) => {
            setBoatModal(null);
            changeMap(dest.mapId as MapId, dest.x, dest.y, 'door');
          }}
          onClose={() => setBoatModal(null)}
        />
      )}

      {/* Toolsmith Weapon Shop Modal */}
      {isToolsmithOpen && (
        <ToolsmithModal
          party={player.party}
          gold={player.gold}
          availableWeapons={TOWNS_CONFIG[currentTownId]?.toolsmithWeapons || []}
          onBuyWeapon={handleBuyWeaponInToolsmith}
          onClose={() => setIsToolsmithOpen(false)}
        />
      )}

      {/* Inn Resting Modal */}
      {isInnOpen && (
        <InnModal
          townName={TOWNS_CONFIG[currentTownId]?.name || 'Estalagem'}
          party={player.party}
          gold={player.gold}
          onRest={handleRestAtInn}
          onClose={() => setIsInnOpen(false)}
        />
      )}

      {/* Unified Clerk Action Modal (Comprar, Vender, Conversar, Sair) */}
      {clerkModal && clerkModal.isOpen && (
        <ClerkMenuModal
          player={player}
          establishmentType={clerkModal.establishmentType}
          townName={clerkModal.townName}
          establishmentName={clerkModal.establishmentName}
          clerk={clerkModal.clerk}
          shopItems={clerkModal.shopItems || []}
          toolsmithWeapons={clerkModal.toolsmithWeapons || []}
          toolsmithEquipment={clerkModal.toolsmithEquipment || []}
          innCost={clerkModal.innCost ?? 0}
          onBuyItem={handleBuyItemInClerk}
          onSellItem={handleSellItemInClerk}
          onSellEquipment={handleSellEquipmentInClerk}
          onBuyWeapon={handleBuyWeaponInClerk}
          onBuyEquipment={handleBuyEquipmentInClerk}
          onTeachSpell={handleTeachSpellInClerk}
          onRest={handleRestInClerk}
          onClose={() => setClerkModal(null)}
        />
      )}
      {/* Post-Game Choice Modal for Cleared Saves */}
      {postGameChoiceModalData && (
        <div className="absolute inset-0 bg-black/85 flex items-center justify-center z-50 p-4">
          <div className={`bg-[#121856] border-4 border-yellow-400 rounded-xl max-w-lg w-full text-center shadow-2xl ${deviceMode === 'mobile' ? 'p-5 space-y-4' : 'p-6 sm:p-8 space-y-6'}`}>
            <div className={`text-yellow-300 font-serif tracking-wider uppercase font-bold drop-shadow-[2px_2px_0_#000] ${deviceMode === 'mobile' ? 'text-[28px] leading-[24px]' : 'text-xl sm:text-2xl'}`}>
              JOGO CONCLUÍDO COM SUCESSO
            </div>
            <div className={`text-white font-serif tracking-wide ${deviceMode === 'mobile' ? 'text-[22px] leading-[20px]' : 'text-xs sm:text-sm leading-relaxed'}`}>
              Este arquivo de save concluiu a jornada de Eldoria. Escolha como deseja continuar sua aventura:
            </div>
            <div className="flex flex-col gap-3 justify-center pt-2">
              <button
                onClick={() => {
                  soundFX.playSelect();
                  const data = postGameChoiceModalData;
                  setPostGameChoiceModalData(null);
                  
                  const ngPlusParty = data.loadedPlayer.party.map((h: any) => ({
                    ...h,
                    stats: { ...h.stats, hp: h.stats.maxHp, mp: h.stats.maxMp, sp: 0 },
                    debuffs: []
                  }));
                  const ngPlusPlayer: Player = {
                    x: 12,
                    y: 19,
                    party: [ngPlusParty[0]],
                    reserveParty: ngPlusParty,
                    artifacts: [],
                    openedChests: [],
                    inventory: data.loadedPlayer.inventory || { items: [], equipment: [] },
                    gold: data.loadedPlayer.gold || 50,
                    winCondition: false,
                    storyFlags: { new_game_plus: true }
                  };
                  
                  forestExitFadedRef.current = false;
                  setActiveSlotId(data.slotId);
                  playerRef.current = ngPlusPlayer;
                  mapIdRef.current = 'FOREST_PROLOGUE';
                  overworldPosRef.current = { x: 36, y: 96 };
                  setPlayer(ngPlusPlayer);
                  setMapId('FOREST_PROLOGUE');
                  setOverworldPos({ x: 36, y: 96 });
                  setArtifacts([
                    { id: 'Terra', mapId: 'DUNGEON_TERRA_3', x: 8, y: 7, emoji: '' },
                    { id: 'Fogo', mapId: 'DUNGEON_FOGO_4', x: 14, y: 7, emoji: '' },
                    { id: 'Agua', mapId: 'DUNGEON_AGUA_6', x: 16, y: 9, emoji: '' },
                    { id: 'Ar', mapId: 'DUNGEON_AR_6', x: 13, y: 8, emoji: '' }
                  ]);
                  setTotalSteps(0);
                  setPlayTimeSeconds(0);
                  stepsSinceEncounter.current = 0;
                  spawnForMap('FOREST_PROLOGUE', ngPlusPlayer);
                  setGameState('STORY_CRAWL');
                }}
                className={`bg-purple-600 hover:bg-purple-500 text-white font-serif py-3 px-5 rounded border-2 border-yellow-300 tracking-wider uppercase shadow-lg transition-all cursor-pointer font-bold ${deviceMode === 'mobile' ? 'min-h-[48px] text-[22px] leading-[20px]' : 'text-xs sm:text-sm'}`}
              >
                NOVO JOGO MAIS - REINICIAR COM ITENS E GRUPO
              </button>
              <button
                onClick={() => {
                  soundFX.playSelect();
                  const data = postGameChoiceModalData;
                  setPostGameChoiceModalData(null);
                  
                  const resetFlags = { ...(data.loadedPlayer.storyFlags || {}) };
                  delete resetFlags['empty_world'];
                  delete resetFlags['peaceful_world'];
                  delete resetFlags['chaos_demolished'];
                  for (const key of Object.keys(resetFlags)) {
                    if (key.includes('boss') || key.includes('mini_boss') || key.includes('chaos') || key.includes('secret_rift') || key.includes('secret_hero')) {
                      delete resetFlags[key];
                    }
                  }
                  const respawnPlayer: Player = {
                    ...data.loadedPlayer,
                    storyFlags: resetFlags
                  };
                  
                  setActiveSlotId(data.slotId);
                  playerRef.current = respawnPlayer;
                  mapIdRef.current = data.validMapId;
                  overworldPosRef.current = data.parsed.overworldPos || { x: 36, y: 96 };
                  setPlayer(respawnPlayer);
                  setMapId(data.validMapId);
                  setOverworldPos(data.parsed.overworldPos || { x: 36, y: 96 });
                  setArtifacts(data.groundArtifacts);
                  if (data.totalSteps !== undefined) setTotalSteps(data.totalSteps);
                  if (data.playTimeSeconds !== undefined) setPlayTimeSeconds(data.playTimeSeconds);
                  stepsSinceEncounter.current = 0;
                  spawnForMap(data.validMapId, respawnPlayer);
                  setGameState('EXPLORATION');
                }}
                className={`bg-blue-600 hover:bg-blue-500 text-white font-serif py-3 px-5 rounded border-2 border-yellow-300 tracking-wider uppercase shadow-lg transition-all cursor-pointer ${deviceMode === 'mobile' ? 'min-h-[48px] text-[22px] leading-[20px]' : 'text-xs sm:text-sm'}`}
              >
                RESPAWN DE CHEFES NO MUNDO ATUAL
              </button>
              <button
                onClick={() => {
                  soundFX.playSelect();
                  const data = postGameChoiceModalData;
                  setPostGameChoiceModalData(null);
                  
                  const emptyLoadedPlayer: Player = {
                    ...data.loadedPlayer,
                    storyFlags: {
                      ...(data.loadedPlayer.storyFlags || {}),
                      empty_world: true,
                      peaceful_world: true,
                      chaos_demolished: true,
                    },
                  };
                  setActiveSlotId(data.slotId);
                  playerRef.current = emptyLoadedPlayer;
                  mapIdRef.current = data.validMapId;
                  overworldPosRef.current = data.parsed.overworldPos || { x: 36, y: 96 };
                  setPlayer(emptyLoadedPlayer);
                  setMapId(data.validMapId);
                  setOverworldPos(data.parsed.overworldPos || { x: 36, y: 96 });
                  setArtifacts(data.groundArtifacts);
                  if (data.totalSteps !== undefined) setTotalSteps(data.totalSteps);
                  if (data.playTimeSeconds !== undefined) setPlayTimeSeconds(data.playTimeSeconds);
                  stepsSinceEncounter.current = 0;
                  spawnForMap(data.validMapId, emptyLoadedPlayer);
                  setGameState('EXPLORATION');
                }}
                className={`bg-slate-700 hover:bg-slate-600 text-white font-serif py-3 px-5 rounded border-2 border-slate-400 tracking-wider uppercase shadow-lg transition-all cursor-pointer ${deviceMode === 'mobile' ? 'min-h-[48px] text-[22px] leading-[20px]' : 'text-xs sm:text-sm'}`}
              >
                EXPLORAR MAPA VAZIO
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Dev Session Quick Return Button */}
      {isDevTestSession && gameState !== 'START_MENU' && (
        <button
          id="dev_session_return_btn"
          type="button"
          onClick={() => {
            soundFX.playCancel();
            returnToDevTestRoom();
          }}
          className="fixed top-3 right-3 z-[130] min-h-[38px] px-3.5 py-1.5 rounded border-2 border-yellow-300 text-yellow-300 hover:text-white font-mono font-black text-xs uppercase tracking-wider shadow-[inset_0_0_0_1px_#000,0_4px_12px_rgba(0,0,0,0.85)] cursor-pointer transition-colors"
          style={{ background: 'linear-gradient(to bottom, #1e3a8a 0%, #000000 100%)' }}
        >
          SALA DEV - F9
        </button>
      )}

      {/* Smooth Black Fade Transition Overlay for Doors, Stairs, Gates, and Scenes */}
      <MapTransitionOverlay
        isVisible={transitionInfo.isVisible}
        label={transitionInfo.label}
        subtitle={transitionInfo.subtitle}
      />

      {/* Global Achievements Gallery & Platinum Diploma Modal */}
      <AchievementsModal
        isOpen={isAchievementsModalOpen}
        onClose={() => setIsAchievementsModalOpen(false)}
        partyNames={gameState !== 'START_MENU' && player.party.length > 0 ? player.party.map(h => h.name) : undefined}
      />

      {/* FF6 Achievement Unlocked Toast Banner */}
      <AchievementToast
        queue={achievementToastQueue}
        onConsumeCurrent={handleConsumeAchievementToast}
      />
        </div>
      </div>
    </GameStateProvider>
  );
}

export default function App() {
  return (
    <DeviceModeProvider>
      <AppContent />
    </DeviceModeProvider>
  );
}
