import { MapTile, Item, Weapon, TownNPC, MapId, EquipmentItem } from '../../types';
import { ChestLoot } from '../dungeons/types';

export type { TownNPC };

export type TownBuildingType = 'CASTLE' | 'HOUSE' | 'SHOP' | 'INN' | 'TOOLSMITH';

export type TownBuildingConfig = {
  townId: string;
  type: TownBuildingType;
  name: string;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  doorstepX: number;
  doorstepY: number;
  interiorMap: MapId;
};

export type TownData = {
  id: string;
  name: string;
  subtitle: string;
  welcomeMessage: string;
  innCost: number;
  npcs: TownNPC[];
  shopItems: Item[];
  toolsmithWeapons: Weapon[];
  toolsmithEquipment?: EquipmentItem[];
};

export type TownArea = {
  id: string;
  name: string;
  subtitle: string;
  welcomeMessage: string;
  innCost: number;
  entranceSpawn?: { x: number; y: number };
  exteriorMap: MapTile[][];
  buildings: TownBuildingConfig[];
  interiors: Record<string, {
    name: string;
    subtitle: string;
    welcomeMessage: string;
    entranceSpawn?: { x: number; y: number };
    map: MapTile[][];
    npcs: TownNPC[];
    shopItems?: Item[];
    toolsmithWeapons?: Weapon[];
    toolsmithEquipment?: EquipmentItem[];
    chests?: Record<string, ChestLoot>;
  }>;
  npcs: TownNPC[];
  shopItems: Item[];
  toolsmithWeapons: Weapon[];
  toolsmithEquipment?: EquipmentItem[];
  chests: Record<string, ChestLoot>;
};
