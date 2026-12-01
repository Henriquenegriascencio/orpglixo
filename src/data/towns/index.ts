import { MapTile, MapId } from '../../types';
import { ChestLoot } from '../dungeons/types';
import { TownArea, TownBuildingConfig, TownData } from './types';
import { townCornelia } from './cornelia';
import { townPravoca } from './pravoca';
import { townGaia } from './gaia';

export * from './types';
export { townCornelia, townPravoca, townGaia };

export const ALL_TOWNS: Record<string, TownArea> = {
  TOWN_CORNELIA: townCornelia,
  TOWN_PRAVOCA: townPravoca,
  TOWN_GAIA: townGaia
};

// Flatten exterior and interior maps
export const TOWN_MAPS: Record<string, MapTile[][]> = {};
export const TOWNS_CONFIG: Record<string, TownData> = {};
export const TOWN_BUILDINGS: TownBuildingConfig[] = [];
export const TOWN_CHESTS: Record<string, ChestLoot> = {};

Object.values(ALL_TOWNS).forEach(town => {
  // Exterior map
  TOWN_MAPS[town.id] = town.exteriorMap;

  // Town config for exterior
  TOWNS_CONFIG[town.id] = {
    id: town.id,
    name: town.name,
    subtitle: town.subtitle,
    welcomeMessage: town.welcomeMessage,
    innCost: town.innCost,
    npcs: town.npcs,
    shopItems: town.shopItems,
    toolsmithWeapons: town.toolsmithWeapons,
    toolsmithEquipment: town.toolsmithEquipment || []
  };

  // Buildings
  town.buildings.forEach(b => TOWN_BUILDINGS.push(b));

  // Exterior chests
  if (town.chests) {
    Object.entries(town.chests).forEach(([k, v]) => {
      TOWN_CHESTS[k] = v;
    });
  }

  // Interiors
  Object.entries(town.interiors).forEach(([interiorId, interiorData]) => {
    TOWN_MAPS[interiorId] = interiorData.map;

    TOWNS_CONFIG[interiorId] = {
      id: interiorId,
      name: interiorData.name,
      subtitle: interiorData.subtitle,
      welcomeMessage: interiorData.welcomeMessage,
      innCost: 0,
      npcs: interiorData.npcs,
      shopItems: interiorData.shopItems || [],
      toolsmithWeapons: interiorData.toolsmithWeapons || [],
      toolsmithEquipment: interiorData.toolsmithEquipment || town.toolsmithEquipment || []
    };

    if (interiorData.chests) {
      Object.entries(interiorData.chests).forEach(([k, v]) => {
        TOWN_CHESTS[k] = v;
      });
    }
  });
});

export const getTownBuildingAt = (mapId: MapId, x: number, y: number): TownBuildingConfig | undefined => {
  return TOWN_BUILDINGS.find(
    b => b.townId === mapId && x >= b.minX && x <= b.maxX && y >= b.minY && y <= b.maxY
  );
};

export const getTownBuildingByDoorstep = (mapId: MapId, x: number, y: number): TownBuildingConfig | undefined => {
  return TOWN_BUILDINGS.find(
    b => b.townId === mapId && b.doorstepX === x && b.doorstepY === y
  );
};

export const getTownBuildingByInterior = (interiorMap: MapId): TownBuildingConfig | undefined => {
  return TOWN_BUILDINGS.find(b => b.interiorMap === interiorMap);
};

export const isTownMap = (mapId: string): boolean => {
  return mapId.startsWith('TOWN_');
};

export const isInteriorMap = (mapId: string): boolean => {
  return mapId.startsWith('INTERIOR_');
};

const findAdjacentWalkableSpawn = (map: MapTile[][] | undefined, isWalkable: (tile: MapTile) => boolean, fallback: { x: number; y: number }): { x: number; y: number } => {
  if (!map || map.length === 0) return fallback;
  const h = map.length;
  const w = map[0].length;
  const dirs = [
    { dx: 0, dy: -1 },
    { dx: 0, dy: 1 },
    { dx: -1, dy: 0 },
    { dx: 1, dy: 0 },
  ];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (map[y][x] === '<') {
        for (const d of dirs) {
          const nx = x + d.dx;
          const ny = y + d.dy;
          if (ny >= 0 && ny < h && nx >= 0 && nx < w && isWalkable(map[ny][nx])) {
            return { x: nx, y: ny };
          }
        }
      }
    }
  }
  for (let y = h - 2; y >= 1; y--) {
    for (let x = 1; x < w - 1; x++) {
      if (isWalkable(map[y][x])) return { x, y };
    }
  }
  return fallback;
};

export const getTownEntranceSpawn = (townId: MapId | string): { x: number; y: number } => {
  const town = ALL_TOWNS[townId];
  if (town?.entranceSpawn) return town.entranceSpawn;
  return findAdjacentWalkableSpawn(
    TOWN_MAPS[townId],
    (t) => t === '.' || t === 'G' || t === 'B' || t === 'N',
    { x: 16, y: 18 }
  );
};

export const getInteriorEntranceSpawn = (interiorId: MapId | string): { x: number; y: number } => {
  for (const town of Object.values(ALL_TOWNS)) {
    const interior = town.interiors[interiorId];
    if (interior?.entranceSpawn) return interior.entranceSpawn;
  }
  return findAdjacentWalkableSpawn(
    TOWN_MAPS[interiorId],
    (t) => t === '.' || t === 'N',
    { x: 10, y: 13 }
  );
};

export const getTownSafeSpawn = (mapId: MapId | string): { x: number; y: number } => {
  if (isInteriorMap(mapId)) return getInteriorEntranceSpawn(mapId);
  return getTownEntranceSpawn(mapId);
};

