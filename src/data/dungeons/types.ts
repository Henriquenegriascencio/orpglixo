import { MapTile, Enemy, EnemyType } from '../../types';

export type ChestLoot = {
  type: 'item' | 'weapon' | 'gold';
  itemId?: string;
  weaponId?: string;
  gold?: number;
  name: string;
};

export type StairTransition = {
  tile: '>' | '<';
  fromX?: number;
  fromY?: number;
  targetMapId: string;
  targetX: number;
  targetY: number;
  sound?: 'stairs' | 'door' | 'teleport';
};

export type DungeonFloorConfig = {
  id: string; // Ex: DUNGEON_PRELUDIO_1
  floorNumber: number;
  name: string;
  subtitle: string;
  map: MapTile[][];
  stairs: StairTransition[];
  chests: Record<string, ChestLoot>; // key: 'mapId_x_y'
  encounters: {
    expMult: number;
    goldMult: number;
    minEnemies: number;
    maxEnemies: number;
    allowedTypes: EnemyType[];
  };
  isBossFloor?: boolean;
  boss?: Enemy;
  extraBosses?: Enemy[];
  isMiniBossFloor?: boolean;
  miniBoss?: Enemy;
};

export type DungeonArea = {
  id: string; // Ex: DUNGEON_PRELUDIO
  name: string;
  subtitle: string;
  theme: string;
  entranceFloorId: string;
  entranceSpawn: { x: number; y: number };
  floors: DungeonFloorConfig[];
};
