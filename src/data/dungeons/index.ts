import { MapTile, Enemy } from '../../types';
import { DungeonArea, DungeonFloorConfig, StairTransition, ChestLoot } from './types';
import { dungeonPreludio } from './preludio';
import { dungeonPassagem } from './passagem';
import { dungeonDesafio } from './desafio';
import { dungeonTerra } from './terra';
import { dungeonFogo } from './fogo';
import { dungeonAgua } from './agua';
import { dungeonAr } from './ar';
import { dungeonFinal } from './final';
import { dungeonSecretRift } from './secretRift';

export * from './types';
export { dungeonPreludio, dungeonPassagem, dungeonDesafio, dungeonTerra, dungeonFogo, dungeonAgua, dungeonAr, dungeonFinal, dungeonSecretRift };
export { PASSAGEM_CAVE_GUARDS } from './passagem';
export { CHAOS_PHASE2_POSSESSED_KING } from './final';
export { SECRET_RIFT_BOSS, SECRET_RIFT_HEROES } from './secretRift';

export const ALL_DUNGEONS: Record<string, DungeonArea> = {
  DUNGEON_PRELUDIO: dungeonPreludio,
  DUNGEON_PASSAGEM: dungeonPassagem,
  DUNGEON_DESAFIO: dungeonDesafio,
  DUNGEON_TERRA: dungeonTerra,
  DUNGEON_FOGO: dungeonFogo,
  DUNGEON_AGUA: dungeonAgua,
  DUNGEON_AR: dungeonAr,
  DUNGEON_FINAL: dungeonFinal,
  SECRET_RIFT: dungeonSecretRift
};

// Flatten all floor maps into a unified Record
export const DUNGEON_MAPS: Record<string, MapTile[][]> = {};
export const DUNGEON_FLOORS: Record<string, DungeonFloorConfig> = {};
export const DUNGEON_CHESTS: Record<string, ChestLoot> = {};
export const DUNGEON_ENCOUNTERS: Record<string, {
  name: string;
  expMult: number;
  goldMult: number;
  minEnemies: number;
  maxEnemies: number;
  allowedTypes: string[];
}> = {};

// Populate maps, floors, chests, and encounters
Object.values(ALL_DUNGEONS).forEach(dungeon => {
  dungeon.floors.forEach(floor => {
    DUNGEON_MAPS[floor.id] = floor.map;
    DUNGEON_FLOORS[floor.id] = floor;

    DUNGEON_ENCOUNTERS[floor.id] = {
      name: floor.name,
      expMult: floor.encounters.expMult,
      goldMult: floor.encounters.goldMult,
      minEnemies: floor.encounters.minEnemies,
      maxEnemies: floor.encounters.maxEnemies,
      allowedTypes: floor.encounters.allowedTypes
    };

    if (floor.chests) {
      Object.entries(floor.chests).forEach(([key, chest]) => {
        DUNGEON_CHESTS[key] = chest;
      });
    }
  });
});

// Aliases for convenience
DUNGEON_MAPS.DUNGEON_TERRA = DUNGEON_MAPS.DUNGEON_TERRA_1;
DUNGEON_MAPS.DUNGEON_FOGO = DUNGEON_MAPS.DUNGEON_FOGO_1;
DUNGEON_MAPS.DUNGEON_AGUA = DUNGEON_MAPS.DUNGEON_AGUA_1;
DUNGEON_MAPS.DUNGEON_AR = DUNGEON_MAPS.DUNGEON_AR_1;

DUNGEON_FLOORS.DUNGEON_TERRA = DUNGEON_FLOORS.DUNGEON_TERRA_1;
DUNGEON_FLOORS.DUNGEON_FOGO = DUNGEON_FLOORS.DUNGEON_FOGO_1;
DUNGEON_FLOORS.DUNGEON_AGUA = DUNGEON_FLOORS.DUNGEON_AGUA_1;
DUNGEON_FLOORS.DUNGEON_AR = DUNGEON_FLOORS.DUNGEON_AR_1;

DUNGEON_ENCOUNTERS.DUNGEON_TERRA = DUNGEON_ENCOUNTERS.DUNGEON_TERRA_1;
DUNGEON_ENCOUNTERS.DUNGEON_FOGO = DUNGEON_ENCOUNTERS.DUNGEON_FOGO_1;
DUNGEON_ENCOUNTERS.DUNGEON_AGUA = DUNGEON_ENCOUNTERS.DUNGEON_AGUA_1;
DUNGEON_ENCOUNTERS.DUNGEON_AR = DUNGEON_ENCOUNTERS.DUNGEON_AR_1;

// Retrieve the exact entrance spawn point (walkable tile adjacent to exit stairs)
export const getDungeonEntranceSpawn = (dungeonIdOrMapId: string): { x: number; y: number } => {
  for (const dungeon of Object.values(ALL_DUNGEONS)) {
    if (dungeon.id === dungeonIdOrMapId || dungeon.entranceFloorId === dungeonIdOrMapId || dungeon.floors.some(f => f.id === dungeonIdOrMapId)) {
      return dungeon.entranceSpawn;
    }
  }
  if (dungeonIdOrMapId.includes('PRELUDIO')) return { x: 5, y: 18 };
  if (dungeonIdOrMapId.includes('DESAFIO')) return { x: 4, y: 19 };
  if (dungeonIdOrMapId.includes('TERRA')) return { x: 4, y: 19 };
  if (dungeonIdOrMapId.includes('FOGO')) return { x: 5, y: 19 };
  if (dungeonIdOrMapId.includes('AGUA')) return { x: 5, y: 19 };
  if (dungeonIdOrMapId.includes('AR')) return { x: 13, y: 20 };
  if (dungeonIdOrMapId.includes('FINAL')) return { x: 12, y: 17 };
  if (dungeonIdOrMapId === 'SECRET_RIFT' || dungeonIdOrMapId.includes('RIFT')) return { x: 10, y: 12 };
  return { x: 5, y: 19 };
};

// Retrieve a guaranteed walkable spawn tile for a specific dungeon floor (useful when recovering legacy saves)
export const getDungeonSafeFloorSpawn = (mapId: string): { x: number; y: number } => {
  const floor = DUNGEON_FLOORS[mapId];
  if (floor && floor.map && floor.map.length > 0) {
    const upStair = floor.stairs?.find(s => s.tile === '<');
    if (upStair) {
      const dirs = [
        { dx: 1, dy: 0 },
        { dx: -1, dy: 0 },
        { dx: 0, dy: 1 },
        { dx: 0, dy: -1 }
      ];
      for (const { dx, dy } of dirs) {
        const nx = upStair.fromX + dx;
        const ny = upStair.fromY + dy;
        const t = floor.map[ny]?.[nx];
        if (t === '.' || t === 'B' || t === 'D') {
          return { x: nx, y: ny };
        }
      }
    }
    for (let y = 1; y < floor.map.length - 1; y++) {
      for (let x = 1; x < floor.map[y].length - 1; x++) {
        const t = floor.map[y][x];
        if (t === '.' || t === 'B' || t === 'D') {
          return { x, y };
        }
      }
    }
  }
  return getDungeonEntranceSpawn(mapId);
};

// Find stair transition dynamically
export const findStairTransition = (
  mapId: string,
  tile: '>' | '<',
  currentX?: number,
  currentY?: number
): StairTransition | undefined => {
  const floor = DUNGEON_FLOORS[mapId];
  if (!floor || !floor.stairs) return undefined;

  // Check exact coordinate match first if provided
  if (currentX !== undefined && currentY !== undefined) {
    const exact = floor.stairs.find(s => s.tile === tile && s.fromX === currentX && s.fromY === currentY);
    if (exact) return exact;
  }

  // Fallback to first stair matching direction
  return floor.stairs.find(s => s.tile === tile);
};

// Check if floor is a boss floor
export const isDungeonBossFloor = (mapId: string): boolean => {
  const floor = DUNGEON_FLOORS[mapId];
  return !!(floor?.isBossFloor || floor?.boss);
};

// Check if floor is a mini boss floor
export const isDungeonMiniBossFloor = (mapId: string): boolean => {
  const floor = DUNGEON_FLOORS[mapId];
  return !!(floor?.isMiniBossFloor || floor?.miniBoss);
};

// Retrieve mini boss for a floor
export const getDungeonMiniBoss = (mapId: string): Enemy | undefined => {
  const floor = DUNGEON_FLOORS[mapId];
  return floor?.miniBoss;
};

// Retrieve extra bosses for multi-boss floors
export const getDungeonExtraBosses = (mapId: string): Enemy[] => {
  const floor = DUNGEON_FLOORS[mapId];
  return floor?.extraBosses || [];
};

// Retrieve boss for a floor
export const getDungeonBoss = (mapId: string): Enemy => {
  const floor = DUNGEON_FLOORS[mapId];
  if (floor?.boss) {
    return floor.boss;
  }
  // Check if mapId belongs to one of the dungeons and return its boss floor
  for (const dungeon of Object.values(ALL_DUNGEONS)) {
    const hasFloor = dungeon.floors.some(f => f.id === mapId);
    if (hasFloor) {
      const bossFloor = [...dungeon.floors].reverse().find(f => f.boss);
      if (bossFloor?.boss) return bossFloor.boss;
    }
  }
  // Check prefix match
  if (mapId.startsWith('DUNGEON_PRELUDIO')) return dungeonPreludio.floors[2].boss!;
  if (mapId.startsWith('DUNGEON_DESAFIO')) return dungeonDesafio.floors[2].boss!;
  if (mapId.startsWith('DUNGEON_TERRA')) return dungeonTerra.floors[2].boss!;
  if (mapId.startsWith('DUNGEON_FOGO')) return dungeonFogo.floors[3].boss!;
  if (mapId.startsWith('DUNGEON_AGUA')) return dungeonAgua.floors[5].boss!;
  if (mapId.startsWith('DUNGEON_AR')) return dungeonAr.floors[5].boss!;
  if (mapId.startsWith('DUNGEON_FINAL')) return dungeonFinal.floors[dungeonFinal.floors.length - 1].boss!;
  if (mapId === 'SECRET_RIFT') return dungeonSecretRift.floors[0].boss!;

  // Fallback to Chaos if none defined
  return dungeonFinal.floors[dungeonFinal.floors.length - 1].boss!;
};

