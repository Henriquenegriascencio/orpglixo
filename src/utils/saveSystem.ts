import { Player, MapId, Hero } from '../types';

export interface SaveSlotData {
  slotId: number; // 1, 2, or 3
  savedAt: string;
  player: Player;
  mapId: MapId;
  overworldPos: { x: number; y: number };
  artifacts: { id: string; x: number; y: number; emoji: string; mapId: MapId }[];
  totalSteps: number;
  playTimeSeconds: number;
  winCondition?: boolean;
  clearedAt?: string;
}

const SAVE_KEY_PREFIX = 'eldoria_save_slot_';
const LEGACY_SAVE_KEY = 'eldoria_save';
const LIFYE_UNLOCK_KEY = 'eldoria_lifye_unlocked';

const isPlayerCleared = (player?: Player | null): boolean => {
  if (!player) return false;
  return Boolean(
    player.winCondition ||
    player.storyFlags?.['win_condition'] ||
    player.storyFlags?.['game_cleared'] ||
    player.storyFlags?.['boss_chaos_defeated'] ||
    player.storyFlags?.['chaos_defeated']
  );
};

const isPlayerLifyeUnlockEarned = (player?: Player | null): boolean => {
  if (!player) return false;
  return Boolean(
    player.storyFlags?.['lifye_joined_party'] ||
    player.storyFlags?.['lifye_secret_rift_7heroes_defeated'] ||
    player.storyFlags?.['secret_rift_7heroes_defeated'] ||
    player.storyFlags?.['secret_hero_defeated']
  );
};

export const unlockLifyeMode = (): void => {
  try {
    localStorage.setItem(LIFYE_UNLOCK_KEY, 'true');
  } catch (err) {
    console.error('Erro ao salvar desbloqueio de Lifye:', err);
  }
};

export const isLifyeModeUnlocked = (): boolean => {
  try {
    if (localStorage.getItem(LIFYE_UNLOCK_KEY) === 'true') {
      return true;
    }
    const slots = getAllSaveSlots();
    if (slots.some(slot => isPlayerLifyeUnlockEarned(slot?.player))) {
      localStorage.setItem(LIFYE_UNLOCK_KEY, 'true');
      return true;
    }
    return false;
  } catch {
    return false;
  }
};

// Friendly location names
export const getLocationName = (mapId: MapId): string => {
  if (mapId === 'FOREST_PROLOGUE') return 'Floresta Densa';
  if (mapId === 'OVERWORLD') return 'Continente de Eldoria';
  if (mapId.startsWith('TOWN_CORNELIA') || mapId.startsWith('INTERIOR_CORNELIA')) return 'Reino de Cornélia';
  if (mapId.startsWith('TOWN_PRAVOCA') || mapId.startsWith('INTERIOR_PRAVOCA')) return 'Porto de Pravoka';
  if (mapId.startsWith('TOWN_GAIA') || mapId.startsWith('INTERIOR_GAIA')) return 'Vila dos Elfos';
  if (mapId.startsWith('DUNGEON_PRELUDIO')) return 'Santuário do Prelúdio';
  if (mapId.startsWith('DUNGEON_PASSAGEM')) return 'Caverna dos Renegados';
  if (mapId.startsWith('DUNGEON_DESAFIO')) return 'Cidadela dos Desafios';
  if (mapId.startsWith('DUNGEON_TERRA')) return 'Caverna da Terra';
  if (mapId.startsWith('DUNGEON_FOGO')) return 'Vulcão de Fogo';
  if (mapId.startsWith('DUNGEON_AGUA')) return 'Templo Submerso da Água';
  if (mapId.startsWith('DUNGEON_AR')) return 'Fortaleza Flutuante do Ar';
  if (mapId.startsWith('DUNGEON_FINAL')) return 'Templo do Caos';
  if (mapId === 'SECRET_RIFT') return 'Fenda Dimensional';
  return 'Eldoria';
};

// Format play time HH:MM:SS or H:MM
export const formatSaveTime = (secs: number = 0): string => {
  const hours = Math.floor(secs / 3600);
  const minutes = Math.floor((secs % 3600) / 60);
  const seconds = Math.floor(secs % 60);
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
};

// Load a single slot (1, 2, or 3)
export const loadSlotData = (slotId: number): SaveSlotData | null => {
  try {
    const raw = localStorage.getItem(`${SAVE_KEY_PREFIX}${slotId}`);
    if (raw) {
      const parsed = JSON.parse(raw) as SaveSlotData;
      const cleared = Boolean(parsed.winCondition || isPlayerCleared(parsed.player));
      return {
        ...parsed,
        winCondition: cleared,
        clearedAt: parsed.clearedAt || parsed.player?.clearedAt,
      };
    }
    // Backward compatibility: If slot 1 is empty, check legacy key
    if (slotId === 1) {
      const legacyRaw = localStorage.getItem(LEGACY_SAVE_KEY);
      if (legacyRaw) {
        const legacyData = JSON.parse(legacyRaw);
        const cleared = Boolean(legacyData.winCondition || isPlayerCleared(legacyData.player));
        return {
          slotId: 1,
          savedAt: new Date().toLocaleDateString('pt-BR'),
          player: legacyData.player,
          mapId: legacyData.mapId || 'OVERWORLD',
          overworldPos: legacyData.overworldPos || { x: 36, y: 96 },
          artifacts: legacyData.artifacts || [],
          totalSteps: legacyData.totalSteps || 0,
          playTimeSeconds: legacyData.playTimeSeconds || 0,
          winCondition: cleared,
          clearedAt: legacyData.clearedAt || legacyData.player?.clearedAt,
        };
      }
    }
    return null;
  } catch (err) {
    console.error(`Erro ao carregar slot ${slotId}:`, err);
    return null;
  }
};

// Get all 3 slots
export const getAllSaveSlots = (): (SaveSlotData | null)[] => {
  return [loadSlotData(1), loadSlotData(2), loadSlotData(3)];
};

// Check if a specific save slot exists
export const hasSaveSlot = (slotId: number): boolean => {
  return loadSlotData(slotId) !== null;
};

// Check if any save slot exists
export const hasAnySave = (): boolean => {
  return !!(
    localStorage.getItem(`${SAVE_KEY_PREFIX}1`) ||
    localStorage.getItem(`${SAVE_KEY_PREFIX}2`) ||
    localStorage.getItem(`${SAVE_KEY_PREFIX}3`) ||
    localStorage.getItem(LEGACY_SAVE_KEY)
  );
};

// Save game to a specific slot
export const saveGameToSlot = (
  slotId: number,
  player: Player,
  mapId: MapId,
  overworldPos: { x: number; y: number },
  artifacts: { id: string; x: number; y: number; emoji: string; mapId: MapId }[],
  totalSteps: number,
  playTimeSeconds: number
): SaveSlotData => {
  const cleared = isPlayerCleared(player);
  const resolvedClearedAt = player.clearedAt || (cleared ? new Date().toLocaleDateString('pt-BR') : undefined);
  const playerToSave: Player = cleared
    ? {
        ...player,
        winCondition: true,
        clearedAt: resolvedClearedAt,
        storyFlags: {
          ...(player.storyFlags || {}),
          win_condition: true,
          game_cleared: true,
        },
      }
    : player;

  if (isPlayerLifyeUnlockEarned(playerToSave)) {
    unlockLifyeMode();
  }

  const data: SaveSlotData = {
    slotId,
    savedAt: new Date().toLocaleDateString('pt-BR') + ' ' + new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    player: playerToSave,
    mapId,
    overworldPos,
    artifacts,
    totalSteps,
    playTimeSeconds,
    winCondition: cleared,
    clearedAt: resolvedClearedAt,
  };

  localStorage.setItem(`${SAVE_KEY_PREFIX}${slotId}`, JSON.stringify(data));
  // Keep legacy key in sync with latest active save for backward compatibility
  localStorage.setItem(LEGACY_SAVE_KEY, JSON.stringify(data));

  return data;
};

// Delete a specific slot
export const deleteSaveSlot = (slotId: number): void => {
  localStorage.removeItem(`${SAVE_KEY_PREFIX}${slotId}`);
  if (slotId === 1) {
    localStorage.removeItem(LEGACY_SAVE_KEY);
  }
};

// Clear all saves completely (reset for clean new game state)
export const clearAllGameSaves = (): void => {
  try {
    localStorage.removeItem(`${SAVE_KEY_PREFIX}1`);
    localStorage.removeItem(`${SAVE_KEY_PREFIX}2`);
    localStorage.removeItem(`${SAVE_KEY_PREFIX}3`);
    localStorage.removeItem(LEGACY_SAVE_KEY);
    localStorage.removeItem(LIFYE_UNLOCK_KEY);
    localStorage.removeItem('eldoria_seen_first_combat_dialogue');
  } catch (err) {
    console.error('Erro ao resetar saves:', err);
  }
};

