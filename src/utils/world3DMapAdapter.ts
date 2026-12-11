import { MapTile } from '../types';
import { generateOverworldMap, OVERWORLD_WIDTH, OVERWORLD_HEIGHT } from './worldMapGenerator';

export { OVERWORLD_WIDTH, OVERWORLD_HEIGHT };

export const WORLD_SCALE = 2.6;
export const HALF_WIDTH = (OVERWORLD_WIDTH * WORLD_SCALE) / 2;
export const HALF_HEIGHT = (OVERWORLD_HEIGHT * WORLD_SCALE) / 2;

// Cached overworld map grid
let cachedMap: MapTile[][] | null = null;

export function getCachedOverworldMap(): MapTile[][] {
  if (!cachedMap) {
    cachedMap = generateOverworldMap();
  }
  return cachedMap;
}

// Convert 2D grid coordinates to 3D world space
export function tileToWorld3D(tileX: number, tileY: number): { x: number; z: number; worldX: number; worldZ: number } {
  const x = (tileX - OVERWORLD_WIDTH / 2) * WORLD_SCALE;
  const z = (tileY - OVERWORLD_HEIGHT / 2) * WORLD_SCALE;
  return { x, z, worldX: x, worldZ: z };
}

// Convert 3D world space to 2D grid coordinates
export function world3DToTile(worldX: number, worldZ: number): { tileX: number; tileY: number } {
  const tileX = Math.round(worldX / WORLD_SCALE + OVERWORLD_WIDTH / 2);
  const tileY = Math.round(worldZ / WORLD_SCALE + OVERWORLD_HEIGHT / 2);
  return {
    tileX: Math.max(0, Math.min(OVERWORLD_WIDTH - 1, tileX)),
    tileY: Math.max(0, Math.min(OVERWORLD_HEIGHT - 1, tileY)),
  };
}

// Base heights for different 2D map tiles
export function getTileBaseHeight(tile: MapTile): number {
  switch (tile) {
    case '~':
      return -1.4; // Ocean
    case 'D':
      return 0.35; // Sand / Desert / Beach
    case '.':
      return 0.45; // Plains / Roads
    case 'T':
      return 0.65; // Forest
    case 'S':
      return 0.25; // Swamps / Volcanic ash
    case 'B':
      return 0.55; // Stone bridges / Causeways
    case 'M':
      return 6.5; // Mountain peaks
    case 'C':
      return 0.5; // Towns / Castles
    case 'G':
      return 1.2; // Mountain gate
    case '0':
    case '1':
    case '2':
    case '3':
    case '4':
    case '5':
    case '6':
    case '7':
      return 0.8; // Dungeon entrance sanctuaries
    case 'X':
      return 0.5; // Chest clearings
    default:
      return 0.4;
  }
}

// Biome colors for different 2D map tiles
export function getTileBiomeColor(tile: MapTile): number {
  switch (tile) {
    case '~':
      return 0x0284c7; // Deep ocean blue
    case 'D':
      return 0xeab308; // Warm golden sand
    case '.':
      return 0x22c55e; // Lush green plains
    case 'T':
      return 0x15803d; // Emerald pine forest
    case 'S':
      return 0x57534e; // Dark volcanic swamp
    case 'B':
      return 0x94a3b8; // Cobblestone bridge
    case 'M':
      return 0x64748b; // Mountain rock gray
    case 'C':
      return 0xf1f5f9; // Town stone
    default:
      return 0x22c55e;
  }
}

// Contextual elevation for special terrain like the Monte Gulg volcano spiral ascent
export function getTileHeightWithContext(tile: MapTile, tx: number, ty: number): number {
  if (tx >= 127 && ty >= 85) {
    // Volcanic Monte Gulg island
    if (tile === 'M') return 7.2;
    if (tile === '2') return 5.2;
    if (tile === 'X') return 1.8;
    if (tile === 'S') {
      // Calculate height along the ascending spiral!
      if (tx <= 130 && ty <= 96) return 0.8;
      if (tx <= 130 && ty > 96) return 0.8 + ((ty - 96) / 8) * 0.7; // 0.8 -> 1.5
      if (ty >= 103 && tx <= 146) return 1.5 + ((tx - 130) / 16) * 0.9; // 1.5 -> 2.4
      if (tx >= 145 && ty <= 102 && ty >= 90) return 2.4 + ((102 - ty) / 12) * 1.1; // 2.4 -> 3.5
      if (ty <= 91 && tx >= 133 && tx <= 145) return 3.5 + ((145 - tx) / 12) * 0.7; // 3.5 -> 4.2
      if (tx <= 134 && ty >= 91 && ty <= 100) return 4.2 + ((ty - 91) / 9) * 0.4; // 4.2 -> 4.6
      if (ty >= 98 && tx >= 135) return 4.6 + ((tx - 135) / 3) * 0.5; // 4.6 -> 5.1
      return 1.4;
    }
  }
  return getTileBaseHeight(tile);
}

// Smooth elevation with bilinear interpolation between neighboring tiles
export function getSmoothElevation(worldX: number, worldZ: number): number {
  const map = getCachedOverworldMap();

  const rawX = worldX / WORLD_SCALE + OVERWORLD_WIDTH / 2;
  const rawY = worldZ / WORLD_SCALE + OVERWORLD_HEIGHT / 2;

  const x0 = Math.max(0, Math.min(OVERWORLD_WIDTH - 1, Math.floor(rawX)));
  const x1 = Math.max(0, Math.min(OVERWORLD_WIDTH - 1, x0 + 1));
  const y0 = Math.max(0, Math.min(OVERWORLD_HEIGHT - 1, Math.floor(rawY)));
  const y1 = Math.max(0, Math.min(OVERWORLD_HEIGHT - 1, y0 + 1));

  const fx = rawX - Math.floor(rawX);
  const fy = rawY - Math.floor(rawY);

  const t00 = map[y0][x0];
  const t10 = map[y0][x1];
  const t01 = map[y1][x0];
  const t11 = map[y1][x1];

  const h00 = getTileHeightWithContext(t00, x0, y0);
  const h10 = getTileHeightWithContext(t10, x1, y0);
  const h01 = getTileHeightWithContext(t01, x0, y1);
  const h11 = getTileHeightWithContext(t11, x1, y1);

  // If on bridge over water, keep elevation steady above water
  if (t00 === 'B' || t10 === 'B' || t01 === 'B' || t11 === 'B') {
    return 0.55;
  }

  // Smooth bilinear interpolation
  const top = h00 * (1 - fx) + h10 * fx;
  const bottom = h01 * (1 - fx) + h11 * fx;
  const base = top * (1 - fy) + bottom * fy;

  // Add subtle natural low-poly micro-elevation for organic terrain feel
  const microNoise = Math.sin(worldX * 0.45) * Math.cos(worldZ * 0.45) * 0.15;
  return base + microNoise;
}

export interface Landmark3D {
  id: string;
  name: string;
  type: 'town' | 'dungeon' | 'chest' | 'bridge';
  tileX: number;
  tileY: number;
  worldX: number;
  worldZ: number;
  mapId: string;
  description: string;
}

// Major Eldoria Landmarks mapped accurately to 3D world space
export const WORLD_LANDMARKS: Landmark3D[] = [
  // Cidades do Mundo
  {
    id: 'town_cornelia',
    name: 'CIDADE DE CORNELIA',
    type: 'town',
    tileX: 36,
    tileY: 96,
    ...tileToWorld3D(36, 96),
    mapId: 'TOWN_CORNELIA',
    description: 'Capital do reino sul cercada por planicies e bosques',
  },
  {
    id: 'town_pravoca',
    name: 'PORTO DE PRAVOCA',
    type: 'town',
    tileX: 110,
    tileY: 76,
    ...tileToWorld3D(110, 76),
    mapId: 'TOWN_PRAVOCA',
    description: 'Cidade portuaria no litoral leste com docas e marinheiros',
  },
  {
    id: 'town_gaia',
    name: 'ALDEIA DE GAIA',
    type: 'town',
    tileX: 96,
    tileY: 24,
    ...tileToWorld3D(96, 24),
    mapId: 'TOWN_GAIA',
    description: 'Refugio alpino no continente norte cercado por pinheiros',
  },

  // Masmorras e Templos dos Cristais
  {
    id: 'dungeon_preludio',
    name: 'CAVERNA DO PRELUDIO',
    type: 'dungeon',
    tileX: 78,
    tileY: 88,
    ...tileToWorld3D(78, 88),
    mapId: 'DUNGEON_PRELUDIO_1',
    description: 'Garganta rochosa nos vales do preludio guardada por gargulas',
  },
  {
    id: 'dungeon_terra',
    name: 'SANTUARIO DA TERRA',
    type: 'dungeon',
    tileX: 22,
    tileY: 50,
    ...tileToWorld3D(22, 50),
    mapId: 'DUNGEON_TERRA_1',
    description: 'Antiga camara sepulcral do Cristal da Terra no deserto',
  },
  {
    id: 'dungeon_fogo',
    name: 'VULCAO DE GULG',
    type: 'dungeon',
    tileX: 138,
    tileY: 98,
    ...tileToWorld3D(138, 98),
    mapId: 'DUNGEON_FOGO_1',
    description: 'Caldeira incandescente do Cristal de Fogo em chamas',
  },
  {
    id: 'dungeon_agua',
    name: 'SANTUARIO SUBMERSO',
    type: 'dungeon',
    tileX: 144,
    tileY: 46,
    ...tileToWorld3D(144, 46),
    mapId: 'DUNGEON_AGUA_1',
    description: 'Estrutura sagrada cercada por recifes e corais marinhos',
  },
  {
    id: 'dungeon_ar',
    name: 'TORRE DA MIRAGEM',
    type: 'dungeon',
    tileX: 52,
    tileY: 22,
    ...tileToWorld3D(52, 22),
    mapId: 'DUNGEON_AR_1',
    description: 'Pinaculo imponente erguido em meio as dunas do norte',
  },
  {
    id: 'dungeon_passagem_leste',
    name: 'CAVERNA DOS RENEGADOS',
    type: 'dungeon',
    tileX: 122,
    tileY: 60,
    ...tileToWorld3D(122, 60),
    mapId: 'DUNGEON_PASSAGEM_1',
    description: 'Passagem subterranea bloqueada por bandidos e cavaleiros renegados',
  },
  {
    id: 'dungeon_passagem_oeste',
    name: 'SAIDA DOS RENEGADOS',
    type: 'dungeon',
    tileX: 78,
    tileY: 63,
    ...tileToWorld3D(78, 63),
    mapId: 'DUNGEON_PASSAGEM_2',
    description: 'Saida oeste da caverna no planalto da cidadela',
  },
  {
    id: 'dungeon_desafio',
    name: 'CIDADELA DOS DESAFIOS',
    type: 'dungeon',
    tileX: 80,
    tileY: 52,
    ...tileToWorld3D(80, 52),
    mapId: 'DUNGEON_DESAFIO_1',
    description: 'Fortaleza nos picos centrais onde guerreiros evoluem',
  },
  {
    id: 'dungeon_final',
    name: 'TEMPLO DO CAOS',
    type: 'dungeon',
    tileX: 16,
    tileY: 14,
    ...tileToWorld3D(16, 14),
    mapId: 'DUNGEON_FINAL_1',
    description: 'Origem da distorcao temporal e trono final da escuridao',
  },

  // Baus de Tesouro do Mapa-Mundi
  {
    id: 'chest_cape',
    name: 'BAU DO CABO OCIDENTAL',
    type: 'chest',
    tileX: 18,
    tileY: 92,
    ...tileToWorld3D(18, 92),
    mapId: 'OVERWORLD_18_92',
    description: 'Bau esquecido na ponta ocidental da costa de Cornelia',
  },
  {
    id: 'chest_hills',
    name: 'BAU DAS COLINAS',
    type: 'chest',
    tileX: 84,
    tileY: 96,
    ...tileToWorld3D(84, 96),
    mapId: 'OVERWORLD_84_96',
    description: 'Bau escondido entre as colinas rochosas do Preludio',
  },
  {
    id: 'chest_pirate',
    name: 'TESOURO DOS PIRATAS',
    type: 'chest',
    tileX: 122,
    tileY: 84,
    ...tileToWorld3D(122, 84),
    mapId: 'OVERWORLD_122_84',
    description: 'Bau de moedas enterrado na praia ao sul de Pravoca',
  },
];

export function isTileWalkableIn3D(tile: MapTile | undefined, elev: number): boolean {
  if (!tile) return false;
  // Mountains ('M') are strictly impassable in 3D
  if (tile === 'M') return false;
  // Deep ocean ('~') is impassable
  if (tile === '~') return false;
  // Steep mountain summits
  if (elev > 4.2) return false;
  return true;
}
