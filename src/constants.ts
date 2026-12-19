import { Weapon, MapTile, Item, EnemyType, EntityStats, MapId, Enemy } from './types';
import { generateOverworldMap } from './utils/worldMapGenerator';
import { DUNGEON_MAPS, DUNGEON_ENCOUNTERS, DUNGEON_CHESTS, getDungeonBoss, getDungeonMiniBoss, isDungeonBossFloor, isDungeonMiniBossFloor, SECRET_RIFT_HEROES } from './data/dungeons';
import { TOWN_MAPS, TOWN_CHESTS } from './data/towns';
import { WEAPONS, ITEMS } from './data/items';
import { applyEquipmentToEnemy, rollEnemyEquipment, rollEnemyHeldItems } from './utils/enemyEquipment';

export * from './data/items';

export const INITIAL_PLAYER_STATS = {
  hp: 100,
  maxHp: 100,
  mp: 50,
  maxMp: 50,
  for: 15,
  int: 10,
  def: 10,
  mov: 3,
  vel: 12,
};

export const TILE_SIZE = 40;
export const VIEWPORT_W = 20;
export const VIEWPORT_H = 15;

export interface WorldLandmark {
  name: string;
  x: number;
  y: number;
  description: string;
}

export const WORLD_LANDMARKS: WorldLandmark[] = [
  { name: 'REINO DE CORNÉLIA', x: 36, y: 84, description: 'Castelo e Cidade Real de Cornélia' },
  { name: 'CAVERNA DO PRELÚDIO', x: 78, y: 88, description: 'Primeira Masmorra Guardião Não-Elemental' },
  { name: 'PONTE REAL DE CORNÉLIA', x: 86, y: 78, description: 'Passagem para o Continente Leste' },
  { name: 'PORTO DE PRAVOCA', x: 110, y: 76, description: 'Cidade costeira do leste' },
  { name: 'CAVERNA DOS RENEGADOS', x: 122, y: 60, description: 'Passagem subterrânea cheia de bandidos e renegados' },
  { name: 'SAÍDA DOS RENEGADOS', x: 78, y: 63, description: 'Saída oeste da caverna no planalto da cidadela' },
  { name: 'CIDADELA DOS DESAFIOS', x: 80, y: 52, description: 'Segunda Masmorra Guardião Não-Elemental' },
  { name: 'VALE DOS SÁBIOS', x: 80, y: 42, description: 'Passagem nas montanhas para Gaia e Terras do Norte' },
  { name: 'ALDEIA DE GAIA', x: 96, y: 24, description: 'Refúgio nas montanhas do norte' },
  { name: 'SANTUÁRIO DA TERRA', x: 22, y: 50, description: 'Templo Elemental do Cristal da Terra' },
  { name: 'MONTE GULG', x: 138, y: 98, description: 'Vulcão ardente do Cristal de Fogo' },
  { name: 'SANTUÁRIO SUBMERSO', x: 144, y: 46, description: 'Templo no oceano do Cristal de Água' },
  { name: 'TORRE DA MIRAGEM', x: 52, y: 22, description: 'Pináculo celestial do Cristal de Ar' },
  { name: 'CAIS DE CHAOS', x: 18, y: 14, description: 'Ancoradouro ancestral da Ilha do Templo do Caos' },
  { name: 'TEMPLO DO CAOS', x: 16, y: 14, description: 'Ilha proibida e Masmorra Final' },
  { name: 'CAIS DO VULCÃO', x: 146, y: 108, description: 'Ancoradouro da costa sul de Monte Gulg' },
];

export const MAPS: Record<string, MapTile[][]> = {
  OVERWORLD: generateOverworldMap(),

  // FLORESTA DENSA (Prologo cinematico onde os quatro herois se reunem)
  FOREST_PROLOGUE: [
    "WWWWWWWWWW<<WWWWWWWWWWWW",
    "WWWWWWWW......WWWWWWWWWW",
    "WWWWTT..........TTWWWWWW",
    "WWWWTT..........TTWWWWWW",
    "WWTTTT....GG....TTTTWWWW",
    "WWTT......GG......TTWWWW",
    "WW....GG..........TTWWWW",
    "WW....GG..........TTWWWW",
    "WWTT........GG......TTWW",
    "WWTTTT............TTWWWW",
    "WW~~~~~~~BBB~~~~~~~~~~WW",
    "WW~~~~~~~BBB~~~~~~~~~~WW",
    "WWTTTT............GG..WW",
    "WWTTTT............GG..WW",
    "WWTT........TTTT......WW",
    "WW....GG....TTTT......WW",
    "WW....GG....TT........WW",
    "WWTT........TT..X...TTWW",
    "WWTTTT..............TTWW",
    "WWTTTT......GG......TTWW",
    "WWTTTTTT............TTWW",
    "WWWWWWWWWWWWWWWWWWWWWWWW"
  ].map(row => row.split('') as MapTile[]),

  // 1. DUNGEON PRELUDIO (Area 1 - Caverna dos Novatos com Rio Subterraneo)
  DUNGEON_PRELUDIO_1: [
    "WWWWWWWWWWWWWWWWWWWWWWWW",
    "W......................W",
    "W.WWWW.WWWWWWWWWWWW.>..W",
    "W.W..X.W..........W....W",
    "W.W....W.WWWWWWWW.W.WW.W",
    "W.WWWWWW.W......W.W.WW.W",
    "W........W.WWWW.W.W....W",
    "WWWWWWWWWW.~~~B.W.WWWW.W",
    "W..........~~~B.W......W",
    "W.WWWWWWWWWWWWWWWWWWWW.W",
    "W.W..................W.W",
    "W.W.WWWWWWWWWWWWWWWW.W.W",
    "W.W.W..............W.X.W",
    "W.W.W.WWWWWWWWWWWW.WWWWW",
    "W...W.W................W",
    "W.WWW.WWWWWWWWWWWWWWWW.W",
    "W..........<<<<........W",
    "WWWWWWWWWWWWWWWWWWWWWWWW"
  ].map(row => row.split('') as MapTile[]),

  // DUNGEON PRELUDIO (Area 2 - Covil Ancestral da Gargula)
  DUNGEON_PRELUDIO_2: [
    "WWWWWWWWWWWWWWWWWWWWWWWW",
    "W......................W",
    "W.WWWWWWWWWWWWWWWWWW.<.W",
    "W.X....................W",
    "WWWWWW.WWWWWWWWWW.WWWWWW",
    "W......W........W......W",
    "W.WWWW.W.WWWWWW.W.WWWW.W",
    "W.W....W.W....W.W....W.W",
    "W.W.WWWW.W.@..W.WWWW.W.W",
    "W.W....W.W....W.W....W.W",
    "W.WWWW.W.WWWWWW.W.WWWW.W",
    "W......W........W......W",
    "WWWWWW.WWWWWWWWWW.WWWWWW",
    "W.X....................W",
    "W.WWWWWWWWWWWWWWWWWWWW.W",
    "W......................W",
    "WWWWWWWWWWWWWWWWWWWWWWWW",
    "WWWWWWWWWWWWWWWWWWWWWWWW"
  ].map(row => row.split('') as MapTile[]),

  // MASMORRA NAO-ELEMENTAL 2: CIDADELA DOS DESAFIOS (Area 1 - Labirinto de Provas)
  DUNGEON_DESAFIO_1: [
    "WWWWWWWWWWWWWWWWWWWWWWWW",
    "W......................W",
    "W.WWWWWW.WWWWWW.WWWW.>WW",
    "W.W..X.W.W....W.W....W.W",
    "W.W....W.W.WW.W.W.WW.W.W",
    "W.WWWWWW.W.WW.W.W.WW.W.W",
    "W........W....W........W",
    "WWWWWWWW.WWWWWW.WWWWWWWW",
    "W......W........W......W",
    "W.WWWW.WWWWWWWW.W.WWWW.W",
    "W.W....W........W....W.W",
    "W.W.WWWW.WWWWWW.WWWW.W.W",
    "W.W....W.W....W.W..X.W.W",
    "W.WWWW.W.W.WW.W.WWWWWW.W",
    "W......W...WW..........W",
    "WWWWWWWWWW.WW.WWWWWWWWWW",
    "W..........<<<<........W",
    "WWWWWWWWWWWWWWWWWWWWWWWW"
  ].map(row => row.split('') as MapTile[]),

  // CIDADELA DOS DESAFIOS (Area 2 - Coliseu dos Campeoes)
  DUNGEON_DESAFIO_2: [
    "WWWWWWWWWWWWWWWWWWWWWWWW",
    "W......................W",
    "W.WWWWWWWWWWWWWWWWWW.<WW",
    "W.W..X.W......W........W",
    "W.W....W.WWWW.W.WWWWWW.W",
    "W.WWWWWW.W..W.W.W....W.W",
    "W........W....W.W.WW.W.W",
    "WWWWWWWW.W....W.W.WW.W.W",
    "W........W.@..W........W",
    "WWWWWWWW.W....W.W.WW.W.W",
    "W........W....W.W.WW.W.W",
    "W.WWWWWW.W..W.W.W....W.W",
    "W.W....W.WWWW.W.WWWWWW.W",
    "W.W..X.W......W........W",
    "W.WWWWWWWWWWWWWWWWWWWW.W",
    "W......................W",
    "WWWWWWWWWWWWWWWWWWWWWWWW",
    "WWWWWWWWWWWWWWWWWWWWWWWW"
  ].map(row => row.split('') as MapTile[]),

  // 2. DUNGEON TERRA (Area 1 - Catacumbas Subterraneas de Lich)
  DUNGEON_TERRA_1: [
    "MMMMMMMMMMMMMMMMMMMMMMMM",
    "M......................M",
    "M.MMMMMM.MMMMMM.MMMM.>MM",
    "M.M..X.M.M....M.M....M.M",
    "M.M.MM.M.M.MM.M.M.MM.M.M",
    "M.M.MM...M.MM...M.MM...M",
    "M.M.MMMMMM.MMMMMM.MMMM.M",
    "M.M....................M",
    "M.MMMMMM.MMMMMMMMMMMM..M",
    "M......M.M............MM",
    "MMMM.M.M.M.MMMMMMMMMM.MM",
    "M....M.M.M..........M..M",
    "M.MMMM.M.MMMMMMMMMM.MM.M",
    "M.M..X.M..........M.MM.M",
    "M.MMMMMMMMMMMMMMM.M....M",
    "M...............M.MMMM.M",
    "M..........<<<<........M",
    "MMMMMMMMMMMMMMMMMMMMMMMM"
  ].map(row => row.split('') as MapTile[]),

  // DUNGEON TERRA (Area 2 - Sepulcro do Cristal da Terra)
  DUNGEON_TERRA_2: [
    "MMMMMMMMMMMMMMMMMMMMMMMM",
    "M......................M",
    "M.MMMMMMMMMMMMMMMMMM.<MM",
    "M.M..X.M......M........M",
    "M.M....M.MMMM.M.MMMMMM.M",
    "M.MMMMMM.M..M.M.M....M.M",
    "M........M....M.M.MM.M.M",
    "MMMMMMMM.M....M.M.MM.M.M",
    "M........M.@..M........M",
    "MMMMMMMM.M....M.M.MM.M.M",
    "M........M....M.M.MM.M.M",
    "M.MMMMMM.M..M.M.M....M.M",
    "M.M....M.MMMM.M.MMMMMM.M",
    "M.M..X.M......M........M",
    "M.MMMMMMMMMMMMMMMMMMMM.M",
    "M......................M",
    "MMMMMMMMMMMMMMMMMMMMMMMM",
    "MMMMMMMMMMMMMMMMMMMMMMMM"
  ].map(row => row.split('') as MapTile[]),

  // 3. DUNGEON FOGO (Area 1 - Rios de Magma e Pontes de Basalto de Gulg)
  DUNGEON_FOGO_1: [
    "MMMMMMMMMMMMMMMMMMMMMMMM",
    "M......................M",
    "M.MMMMMM.MM~~~~~MMMM.>MM",
    "M.M..X.M.M.~~~~~M....M.M",
    "M.M....M.M.BBBBB.M.MM..M",
    "M.MMMMMM.M.~~~~~.M.MM..M",
    "M........M.~~~~~.M.....M",
    "MMMMMMMM.MMMMMMM.MMMMMMM",
    "M~~~~~~~~~~~~~~~~~~~~~~M",
    "MBBBBBBBBBBBBBBBBBBBBBBM",
    "M~~~~~~~~~~~~~~~~~~~~~~M",
    "MMMMMMMM.MMMMMMM.MMMMMMM",
    "M......M.M.....M.M...X.M",
    "M.MMMM.M.M.MMM.M.MMMMM.M",
    "M.M....M...M...M.......M",
    "MMMMMMMMMM.M.MMMMMMMMMMM",
    "M..........<<<<........M",
    "MMMMMMMMMMMMMMMMMMMMMMMM"
  ].map(row => row.split('') as MapTile[]),

  // DUNGEON FOGO (Area 2 - Nucleo Magmatico de Marilith)
  DUNGEON_FOGO_2: [
    "MMMMMMMMMMMMMMMMMMMMMMMM",
    "M......................M",
    "M.MMMMMMMMMMMMMMMMMM.<MM",
    "M.M..X.M.~~~~~~~~~~M...M",
    "M.M....M.~~~~~~~~~~M.M.M",
    "M.MMMMMM.~~~~~~~~~~M.M.M",
    "M........~~~~~~~~~~M.M.M",
    "M~~~~~~~~~~~~~~~~~~~~M.M",
    "M..BBBBBB..@...BBBB..M.M",
    "M~~~~~~~~~~~~~~~~~~~~M.M",
    "M........~~~~~~~~~~M.M.M",
    "M.MMMMMM.~~~~~~~~~~M.M.M",
    "M.M....M.~~~~~~~~~~M.M.M",
    "M.M..X.M.~~~~~~~~~~M...M",
    "M.MMMMMMMMMMMMMMMMMMMM.M",
    "M......................M",
    "MMMMMMMMMMMMMMMMMMMMMMMM",
    "MMMMMMMMMMMMMMMMMMMMMMMM"
  ].map(row => row.split('') as MapTile[]),

  // 4. DUNGEON AGUA (Area 1 - Santuario Submerso Aquatico com Passarelas)
  DUNGEON_AGUA_1: [
    "WWWWWWWWWWWWWWWWWWWWWWWW",
    "W......................W",
    "W.WWWWWW.WW~~~~~WWWW.>WW",
    "W.W..X.W.W.~~~~~W....W.W",
    "W.W....W.W.BBBBB.W.WW..W",
    "W.WWWWWW.W.~~~~~.W.WW..W",
    "W........W.~~~~~.W.....W",
    "WWWWWWWW.WWWWWWW.WWWWWWW",
    "W~~~~~~~~~~~~~~~~~~~~~~W",
    "WBBBBBBBBBBBBBBBBBBBBBBW",
    "W~~~~~~~~~~~~~~~~~~~~~~W",
    "WWWWWWWW.WWWWWWW.WWWWWWW",
    "W......W.W.....W.W...X.W",
    "W.WWWW.W.W.WWW.W.WWWWW.W",
    "W.W....W...W...W.......W",
    "WWWWWWWWWW.W.WWWWWWWWWWW",
    "W..........<<<<........W",
    "WWWWWWWWWWWWWWWWWWWWWWWW"
  ].map(row => row.split('') as MapTile[]),

  // DUNGEON AGUA (Area 2 - Abismo Abissal do Kraken)
  DUNGEON_AGUA_2: [
    "WWWWWWWWWWWWWWWWWWWWWWWW",
    "W......................W",
    "W.WWWWWWWWWWWWWWWWWW.<WW",
    "W.W..X.W.~~~~~~~~~~W...W",
    "W.W....W.~~~~~~~~~~W.W.W",
    "W.WWWWWW.~~~~~~~~~~W.W.W",
    "W........~~~~~~~~~~W.W.W",
    "W~~~~~~~~~~~~~~~~~~~~W.W",
    "W..BBBBBB..@...BBBB..W.W",
    "W~~~~~~~~~~~~~~~~~~~~W.W",
    "W........~~~~~~~~~~W.W.W",
    "W.WWWWWW.~~~~~~~~~~W.W.W",
    "W.W....W.~~~~~~~~~~W.W.W",
    "W.W..X.W.~~~~~~~~~~W...W",
    "WWWWWWWWWWWWWWWWWWWWWW.W",
    "W......................W",
    "WWWWWWWWWWWWWWWWWWWWWWWW",
    "WWWWWWWWWWWWWWWWWWWWWWWW"
  ].map(row => row.split('') as MapTile[]),

  // 5. DUNGEON AR / TORRE DA MIRAGEM (Area 1 - Vestibulo Celeste)
  DUNGEON_AR_1: [
    "WWWWWWWWWWWWWWWWWWWWWWWW",
    "W......................W",
    "W.WWWWWW.WWWWWW.WWWW.>WW",
    "W.W..X.W.W....W.W....W.W",
    "W.W....W.W.WW.W.W.WW.W.W",
    "W.WWWWWW.W.WW.W.W.WW.W.W",
    "W........W....W........W",
    "WWWWWWWW.WWWWWW.WWWWWWWW",
    "W......W........W......W",
    "W.WWWW.WWWWWWWW.W.WWWW.W",
    "W.W....W........W....W.W",
    "W.W.WWWW.WWWWWW.WWWW.W.W",
    "W.W....W.W....W.W..X.W.W",
    "W.WWWW.W.W.WW.W.WWWWWW.W",
    "W......W...WW..........W",
    "WWWWWWWWWW.WW.WWWWWWWWWW",
    "W..........<<<<........W",
    "WWWWWWWWWWWWWWWWWWWWWWWW"
  ].map(row => row.split('') as MapTile[]),

  // DUNGEON AR (Area 2 - Labirinto dos Ventos e Pontes nas Nuvens)
  DUNGEON_AR_2: [
    "WWWWWWWWWWWWWWWWWWWWWWWW",
    "W~~~~~~~~~~~~~~~~~~~~~~W",
    "W~~WWWWWWWW~~WWWWWWWW~~W",
    "W~~W<.....W~~W.....>W~~W",
    "W~~W.WWWW.W~~W.WWWW.W~~W",
    "W~~W.W..W.W~~W.W..W.W~~W",
    "W~~W.W..W.BBBB.W..W.W~~W",
    "W~~W.WWWW.W~~W.WWWW.W~~W",
    "W~~W......W~~W......W~~W",
    "W~~WWWW.WWW~~WWW.WWWW~~W",
    "W~~~~~B~~~~~~~~B~~~~~~~W",
    "W~~WWWW.WWW~~WWW.WWWW~~W",
    "W~~W......W~~W....X.W~~W",
    "W~~W.WWWW.W~~W.WWWW.W~~W",
    "W~~W.X..W.BBBB.W....W~~W",
    "W~~WWWWWW.W~~W.WWWWWW~~W",
    "W~~~~~~~~~~~~~~~~~~~~~~W",
    "WWWWWWWWWWWWWWWWWWWWWWWW"
  ].map(row => row.split('') as MapTile[]),

  // DUNGEON AR (Area 3 - Pinaculo de Tiamat nas Nuvens)
  DUNGEON_AR_3: [
    "WWWWWWWWWWWWWWWWWWWWWWWW",
    "W~~~~~~~~~~~~~~~~~~~~~~W",
    "W~~WWWWWWWWWWWWWWWW.<~~W",
    "W~~W.X.W~~~~~~~~~~W...~W",
    "W~~W...W~~~~~~~~~~W.W.~W",
    "W~~WWWWW~~~~~~~~~~W.W.~W",
    "W~~~~~~~.~~~~~~~~~W.W.~W",
    "W~~~~~~~~~~~~~~~~~~~~.~W",
    "W~~BBBBBB..@...BBBB..~~W",
    "W~~~~~~~~~~~~~~~~~~~~.~W",
    "W~~~~~~~.~~~~~~~~~W.W.~W",
    "W~~WWWWW~~~~~~~~~~W.W.~W",
    "W~~W...W~~~~~~~~~~W.W.~W",
    "W~~W.X.W~~~~~~~~~~W...~W",
    "W~~WWWWWWWWWWWWWWWWWW~~W",
    "W~~~~~~~~~~~~~~~~~~~~~~W",
    "WWWWWWWWWWWWWWWWWWWWWWWW",
    "WWWWWWWWWWWWWWWWWWWWWWWW"
  ].map(row => row.split('') as MapTile[]),

  // 6. DUNGEON FINAL / TEMPLO DO CAOS (Area 1 - Catedral Corrompida)
  DUNGEON_FINAL_1: [
    "WWWWWWWWWWWWWWWWWWWWWWWW",
    "W......................W",
    "W.WWWWWW..WWWW..WWWWWW.W",
    "W.W..X.W..W..>..W.W..X.W",
    "W.W....W..W.....W.W....W",
    "W.WWWWWW..W...W.WWWWWW.W",
    "W.........W...W........W",
    "WWWWWWWW..W...W.WWWWWWWW",
    "W......W.........W.....W",
    "W......W.........W.....W",
    "WWWWWWWW..W...W.WWWWWWWW",
    "W.........W...W........W",
    "W.WWWWWW..W...W.WWWWWW.W",
    "W.W..X.W..W.....W.W..X.W",
    "W.W....W..W.....W.W....W",
    "W.WWWWWW..WWWW..WWWWWW.W",
    "W..........<<<<........W",
    "WWWWWWWWWWWWWWWWWWWWWWWW"
  ].map(row => row.split('') as MapTile[]),

  // DUNGEON FINAL (Area 2 - Catacumbas do Vazio Cosmico)
  DUNGEON_FINAL_2: [
    "WWWWWWWWWWWWWWWWWWWWWWWW",
    "W~~~~~~~~~~~~~~~~~~~~~~W",
    "W~~WWWWWWWWWWWWWWWWWW~~W",
    "W~~W........<.......W~~W",
    "W~~W.X.WWWW...WWWW..W~~W",
    "W~~W...W~~W...W~~W..W~~W",
    "W~~WWW.W~~W...W~~W.WW~~W",
    "W~~~~B.W~~W...W~~W.B~~~W",
    "W~~WWW.W~~W...W~~W.WW~~W",
    "W~~W...W~~W...W~~W..W~~W",
    "W~~W.X.WWWW...WWWW..W~~W",
    "W~~W................W~~W",
    "W~~WWWWWWWW...WWWWWWW~~W",
    "W~~~~~~~~~W...W~~~~~B~~W",
    "W~~WWWWWWWW...WWWWW.W~~W",
    "W~~W...............>W~~W",
    "W~~WWWWWWWWWWWWWWWWWW~~W",
    "WWWWWWWWWWWWWWWWWWWWWWWW"
  ].map(row => row.split('') as MapTile[]),

  // DUNGEON FINAL (Area 3 - Trono Primordial de Chaos no Abismo)
  DUNGEON_FINAL_3: [
    "WWWWWWWWWWWWWWWWWWWWWWWW",
    "W~~~~~~~~~~~~~~~~~~~~~~W",
    "W~~WWWWWWWWWWWWWWWW.<~~W",
    "W~~W.X.W~~~~~~~~~~W...~W",
    "W~~W...W~~~~~~~~~~W.W.~W",
    "W~~WWWWW~~~~~~~~~~W.W.~W",
    "W~~~~~~~.~~~~~~~~~W.W.~W",
    "W~~~~~~~~~~~~~~~~~~~~.~W",
    "W~~BBBBBB..@...BBBB..~~W",
    "W~~~~~~~~~~~~~~~~~~~~.~W",
    "W~~~~~~~.~~~~~~~~~W.W.~W",
    "W~~WWWWW~~~~~~~~~~W.W.~W",
    "W~~W...W~~~~~~~~~~W.W.~W",
    "W~~W.X.W~~~~~~~~~~W...~W",
    "W~~WWWWWWWWWWWWWWWWWW~~W",
    "W~~~~~~~~~~~~~~~~~~~~~~W",
    "WWWWWWWWWWWWWWWWWWWWWWWW",
    "WWWWWWWWWWWWWWWWWWWWWWWW"
  ].map(row => row.split('') as MapTile[]),
};

// Merge all modular dungeon and town maps into MAPS
Object.assign(MAPS, DUNGEON_MAPS, TOWN_MAPS);

// Aliases for backward compatibility
MAPS.DUNGEON_FOGO = MAPS.DUNGEON_FOGO_1;
MAPS.DUNGEON_AGUA = MAPS.DUNGEON_AGUA_1;
MAPS.DUNGEON_AR = MAPS.DUNGEON_AR_1;
MAPS.DUNGEON_TERRA = MAPS.DUNGEON_TERRA_1;

export type DropTableEntry = {
  itemId: string;
  name: string;
  chance: number; // 0.0 to 1.0
};

export type EnemyTemplate = {
  name: string;
  emoji: string;
  stats: EntityStats;
  weapon: Weapon;
  gold: number;
  baseGold: number;
  baseExp: number;
  drops: DropTableEntry[];
};

export const ENEMY_TEMPLATES: Record<EnemyType, EnemyTemplate> = {
  slime: {
    name: 'Slime Verde',
    emoji: '',
    stats: { hp: 95, maxHp: 95, mp: 0, maxMp: 0, sp: 0, maxSp: 100, batPwr: 14, def: 8, magDef: 8, mBlock: 5, vel: 6, vigor: 12, magPwr: 4, mov: 2, for: 12, int: 4 },
    weapon: WEAPONS.espada_madeira,
    gold: 10,
    baseGold: 10,
    baseExp: 35,
    drops: [
      { itemId: 'pocao', name: 'Poção', chance: 0.45 },
      { itemId: 'antidoto', name: 'Antidoto', chance: 0.20 },
    ]
  },
  goblin: {
    name: 'Goblin Salteador',
    emoji: '',
    stats: { hp: 110, maxHp: 110, mp: 10, maxMp: 10, sp: 0, maxSp: 100, batPwr: 16, def: 9, magDef: 8, mBlock: 8, vel: 8, vigor: 14, magPwr: 8, mov: 3, for: 14, int: 8 },
    weapon: WEAPONS.arco,
    gold: 18,
    baseGold: 18,
    baseExp: 55,
    drops: [
      { itemId: 'pocao', name: 'Poção', chance: 0.35 },
      { itemId: 'hi_pocao', name: 'Hi-Poção', chance: 0.20 },
      { itemId: 'eter', name: 'Éter', chance: 0.15 },
    ]
  },
  lobo: {
    name: 'Lobo Feroz',
    emoji: '',
    stats: { hp: 105, maxHp: 105, mp: 0, maxMp: 0, sp: 0, maxSp: 100, batPwr: 17, def: 8, magDef: 7, mBlock: 10, vel: 11, vigor: 15, magPwr: 3, mov: 3, for: 15, int: 3 },
    weapon: WEAPONS.espada_madeira,
    gold: 16,
    baseGold: 16,
    baseExp: 48,
    drops: [
      { itemId: 'pocao', name: 'Poção', chance: 0.40 },
      { itemId: 'hi_pocao', name: 'Hi-Poção', chance: 0.15 },
      { itemId: 'serra', name: 'Serra', chance: 0.20 },
    ]
  },
  orc: {
    name: 'Orc Guerreiro',
    emoji: '',
    stats: { hp: 245, maxHp: 245, mp: 0, maxMp: 0, sp: 0, maxSp: 100, batPwr: 26, def: 14, magDef: 12, mBlock: 8, vel: 8, vigor: 22, magPwr: 6, mov: 2, for: 22, int: 6 },
    weapon: WEAPONS.espada,
    gold: 42,
    baseGold: 42,
    baseExp: 100,
    drops: [
      { itemId: 'hi_pocao', name: 'Hi-Poção', chance: 0.35 },
      { itemId: 'eter', name: 'Éter', chance: 0.25 },
      { itemId: 'elixir', name: 'Elixir', chance: 0.08 },
    ]
  },
  bandido: {
    name: 'Bandido das Cavernas',
    emoji: '',
    stats: { hp: 205, maxHp: 205, mp: 10, maxMp: 10, sp: 0, maxSp: 100, batPwr: 21, def: 12, magDef: 11, mBlock: 10, vel: 12, vigor: 18, magPwr: 8, mov: 3, for: 18, int: 8 },
    weapon: WEAPONS.espada_ferro,
    gold: 46,
    baseGold: 46,
    baseExp: 105,
    drops: [
      { itemId: 'hi_pocao', name: 'Hi-Poção', chance: 0.35 },
      { itemId: 'antidoto', name: 'Antidoto', chance: 0.35 },
      { itemId: 'eter', name: 'Éter', chance: 0.15 },
    ]
  },
  esqueleto: {
    name: 'Esqueleto Antigo',
    emoji: '',
    stats: { hp: 195, maxHp: 195, mp: 0, maxMp: 0, sp: 0, maxSp: 100, batPwr: 20, def: 11, magDef: 11, mBlock: 10, vel: 10, vigor: 17, magPwr: 6, mov: 2, for: 17, int: 6 },
    weapon: WEAPONS.espada_ferro,
    gold: 34,
    baseGold: 34,
    baseExp: 80,
    drops: [
      { itemId: 'pocao', name: 'Poção', chance: 0.40 },
      { itemId: 'hi_pocao', name: 'Hi-Poção', chance: 0.25 },
    ]
  },
  fantasma: {
    name: 'Espectro Sombrio',
    emoji: '',
    stats: { hp: 175, maxHp: 175, mp: 40, maxMp: 40, sp: 0, maxSp: 100, batPwr: 16, def: 9, magDef: 16, mBlock: 14, vel: 11, vigor: 12, magPwr: 23, mov: 3, for: 12, int: 23 },
    weapon: WEAPONS.cajado_aprendiz,
    gold: 40,
    baseGold: 40,
    baseExp: 95,
    drops: [
      { itemId: 'eter', name: 'Éter', chance: 0.45 },
      { itemId: 'colirio', name: 'Colirio', chance: 0.25 },
      { itemId: 'elixir', name: 'Elixir', chance: 0.12 },
    ]
  },
  cavaleiro_renegado: {
    name: 'Cavaleiro Renegado',
    emoji: '',
    stats: { hp: 235, maxHp: 235, mp: 15, maxMp: 15, sp: 0, maxSp: 100, batPwr: 24, def: 14, magDef: 13, mBlock: 12, vel: 9, vigor: 21, magPwr: 10, mov: 2, for: 21, int: 10 },
    weapon: WEAPONS.espada_aco,
    gold: 58,
    baseGold: 58,
    baseExp: 130,
    drops: [
      { itemId: 'hi_pocao', name: 'Hi-Poção', chance: 0.40 },
      { itemId: 'eter', name: 'Éter', chance: 0.20 },
    ]
  },
  golem_pedra: {
    name: 'Golem Rochoso',
    emoji: '',
    stats: { hp: 295, maxHp: 295, mp: 0, maxMp: 0, sp: 0, maxSp: 100, batPwr: 28, def: 18, magDef: 11, mBlock: 6, vel: 6, vigor: 26, magPwr: 6, mov: 2, for: 26, int: 6 },
    weapon: WEAPONS.espada_ferro,
    gold: 55,
    baseGold: 55,
    baseExp: 145,
    drops: [
      { itemId: 'hi_pocao', name: 'Hi-Poção', chance: 0.35 },
      { itemId: 'super_pocao', name: 'Super Poção', chance: 0.15 },
    ]
  },
  escorpiao: {
    name: 'Escorpião Venenoso',
    emoji: '',
    stats: { hp: 220, maxHp: 220, mp: 10, maxMp: 10, sp: 0, maxSp: 100, batPwr: 24, def: 13, magDef: 12, mBlock: 10, vel: 12, vigor: 20, magPwr: 8, mov: 3, for: 20, int: 8 },
    weapon: WEAPONS.espada,
    gold: 38,
    baseGold: 38,
    baseExp: 90,
    drops: [
      { itemId: 'antidoto', name: 'Antidoto', chance: 0.50 },
      { itemId: 'hi_pocao', name: 'Hi-Poção', chance: 0.25 },
    ]
  },
  dragao_lava: {
    name: 'Filhote de Dragão Ígneo',
    emoji: '',
    stats: { hp: 290, maxHp: 290, mp: 50, maxMp: 50, sp: 0, maxSp: 100, batPwr: 31, def: 15, magDef: 16, mBlock: 12, vel: 11, vigor: 24, magPwr: 24, mov: 3, for: 24, int: 24 },
    weapon: WEAPONS.espada_flamejante,
    gold: 72,
    baseGold: 72,
    baseExp: 180,
    drops: [
      { itemId: 'elixir', name: 'Elixir', chance: 0.20 },
      { itemId: 'hi_pocao', name: 'Hi-Poção', chance: 0.35 },
    ]
  },
  elemental_fogo: {
    name: 'Fogo Fátuo Incandescente',
    emoji: '',
    stats: { hp: 240, maxHp: 240, mp: 70, maxMp: 70, sp: 0, maxSp: 100, batPwr: 22, def: 12, magDef: 18, mBlock: 14, vel: 12, vigor: 14, magPwr: 28, mov: 3, for: 14, int: 28 },
    weapon: WEAPONS.cajado,
    gold: 65,
    baseGold: 65,
    baseExp: 165,
    drops: [
      { itemId: 'eter', name: 'Éter', chance: 0.45 },
      { itemId: 'elixir', name: 'Elixir', chance: 0.18 },
    ]
  },
  salamandra: {
    name: 'Salamandra das Cinzas',
    emoji: '',
    stats: { hp: 255, maxHp: 255, mp: 30, maxMp: 30, sp: 0, maxSp: 100, batPwr: 28, def: 13, magDef: 15, mBlock: 12, vel: 13, vigor: 22, magPwr: 20, mov: 3, for: 22, int: 20 },
    weapon: WEAPONS.espada_ferro,
    gold: 60,
    baseGold: 60,
    baseExp: 155,
    drops: [
      { itemId: 'hi_pocao', name: 'Hi-Poção', chance: 0.35 },
      { itemId: 'agua_engarrafada', name: 'Agua Engarrafada', chance: 0.30 },
      { itemId: 'eter', name: 'Éter', chance: 0.25 },
    ]
  },
  serpente_mar: {
    name: 'Serpente Marinha',
    emoji: '',
    stats: { hp: 275, maxHp: 275, mp: 40, maxMp: 40, sp: 0, maxSp: 100, batPwr: 29, def: 14, magDef: 17, mBlock: 12, vel: 12, vigor: 22, magPwr: 22, mov: 3, for: 22, int: 22 },
    weapon: WEAPONS.tridente_sagrado,
    gold: 75,
    baseGold: 75,
    baseExp: 190,
    drops: [
      { itemId: 'hi_pocao', name: 'Hi-Poção', chance: 0.40 },
      { itemId: 'fosforo', name: 'Fosforo', chance: 0.25 },
      { itemId: 'eter', name: 'Éter', chance: 0.30 },
    ]
  },
  pirata_fantasma: {
    name: 'Pirata Espectral',
    emoji: '',
    stats: { hp: 265, maxHp: 265, mp: 20, maxMp: 20, sp: 0, maxSp: 100, batPwr: 29, def: 14, magDef: 16, mBlock: 12, vel: 11, vigor: 23, magPwr: 16, mov: 2, for: 23, int: 16 },
    weapon: WEAPONS.espada_aco,
    gold: 82,
    baseGold: 82,
    baseExp: 185,
    drops: [
      { itemId: 'hi_pocao', name: 'Hi-Poção', chance: 0.35 },
      { itemId: 'super_pocao', name: 'Super Poção', chance: 0.15 },
    ]
  },
  medusa: {
    name: 'Medusa Coralina',
    emoji: '',
    stats: { hp: 245, maxHp: 245, mp: 60, maxMp: 60, sp: 0, maxSp: 100, batPwr: 24, def: 13, magDef: 18, mBlock: 14, vel: 12, vigor: 17, magPwr: 26, mov: 3, for: 17, int: 26 },
    weapon: WEAPONS.arco_elfico,
    gold: 78,
    baseGold: 78,
    baseExp: 195,
    drops: [
      { itemId: 'eter', name: 'Éter', chance: 0.40 },
      { itemId: 'elixir', name: 'Elixir', chance: 0.20 },
    ]
  },
  harpa: {
    name: 'Harpia dos Ventos',
    emoji: '',
    stats: { hp: 270, maxHp: 270, mp: 40, maxMp: 40, sp: 0, maxSp: 100, batPwr: 30, def: 13, magDef: 16, mBlock: 14, vel: 14, vigor: 21, magPwr: 20, mov: 3, for: 21, int: 20 },
    weapon: WEAPONS.arco_elfico,
    gold: 88,
    baseGold: 88,
    baseExp: 215,
    drops: [
      { itemId: 'hi_pocao', name: 'Hi-Poção', chance: 0.35 },
      { itemId: 'eter', name: 'Éter', chance: 0.30 },
    ]
  },
  mago_arcano: {
    name: 'Cultista dos Ventos',
    emoji: '',
    stats: { hp: 245, maxHp: 245, mp: 90, maxMp: 90, sp: 0, maxSp: 100, batPwr: 22, def: 12, magDef: 18, mBlock: 15, vel: 12, vigor: 15, magPwr: 28, mov: 2, for: 15, int: 28 },
    weapon: WEAPONS.cajado_anciao,
    gold: 92,
    baseGold: 92,
    baseExp: 225,
    drops: [
      { itemId: 'eter', name: 'Éter', chance: 0.50 },
      { itemId: 'colutorio', name: 'Colutorio', chance: 0.25 },
      { itemId: 'elixir', name: 'Elixir', chance: 0.25 },
    ]
  },
  elemental: {
    name: 'Elemental Tempestuoso',
    emoji: '',
    stats: { hp: 275, maxHp: 275, mp: 80, maxMp: 80, sp: 0, maxSp: 100, batPwr: 24, def: 13, magDef: 18, mBlock: 14, vel: 13, vigor: 17, magPwr: 28, mov: 3, for: 17, int: 28 },
    weapon: WEAPONS.cajado_arcano,
    gold: 90,
    baseGold: 90,
    baseExp: 220,
    drops: [
      { itemId: 'eter', name: 'Éter', chance: 0.40 },
      { itemId: 'elixir', name: 'Elixir', chance: 0.20 },
    ]
  },
  quimera: {
    name: 'Quimera do Abismo',
    emoji: '',
    stats: { hp: 380, maxHp: 380, mp: 60, maxMp: 60, sp: 0, maxSp: 100, batPwr: 33, def: 16, magDef: 17, mBlock: 14, vel: 12, vigor: 24, magPwr: 24, mov: 3, for: 24, int: 24 },
    weapon: WEAPONS.espada_aco,
    gold: 150,
    baseGold: 150,
    baseExp: 340,
    drops: [
      { itemId: 'elixir', name: 'Elixir', chance: 0.35 },
      { itemId: 'super_pocao', name: 'Super Poção', chance: 0.30 },
    ]
  },
  demonio_vazio: {
    name: 'Demônio do Caos',
    emoji: '',
    stats: { hp: 400, maxHp: 400, mp: 90, maxMp: 90, sp: 0, maxSp: 100, batPwr: 34, def: 17, magDef: 19, mBlock: 15, vel: 13, vigor: 25, magPwr: 28, mov: 3, for: 25, int: 28 },
    weapon: WEAPONS.espada_flamejante,
    gold: 170,
    baseGold: 170,
    baseExp: 380,
    drops: [
      { itemId: 'elixir', name: 'Elixir', chance: 0.40 },
      { itemId: 'super_pocao', name: 'Super Poção', chance: 0.35 },
    ]
  },
  cavaleiro_apocalipse: {
    name: 'Guarda do Apocalipse',
    emoji: '',
    stats: { hp: 430, maxHp: 430, mp: 40, maxMp: 40, sp: 0, maxSp: 100, batPwr: 36, def: 19, magDef: 18, mBlock: 14, vel: 11, vigor: 27, magPwr: 20, mov: 2, for: 27, int: 20 },
    weapon: WEAPONS.espada_flamejante,
    gold: 190,
    baseGold: 190,
    baseExp: 410,
    drops: [
      { itemId: 'super_pocao', name: 'Super Poção', chance: 0.40 },
      { itemId: 'elixir', name: 'Elixir', chance: 0.35 },
    ]
  },
  boss: {
    name: 'Dragão Ancião',
    emoji: '',
    stats: { hp: 3200, maxHp: 3200, mp: 160, maxMp: 160, sp: 0, maxSp: 100, batPwr: 52, def: 24, magDef: 24, mBlock: 16, vel: 15, vigor: 34, magPwr: 38, mov: 3, for: 34, int: 38 },
    weapon: WEAPONS.cajado_anciao,
    gold: 850,
    baseGold: 850,
    baseExp: 750,
    drops: [
      { itemId: 'elixir', name: 'Elixir', chance: 1.0 },
      { itemId: 'hi_pocao', name: 'Hi-Poção', chance: 1.0 },
      { itemId: 'eter', name: 'Éter', chance: 0.8 },
    ]
  },
  boss_preludio: {
    name: 'Gárgula do Prelúdio',
    emoji: '',
    stats: { hp: 1750, maxHp: 1750, mp: 80, maxMp: 80, sp: 0, maxSp: 100, batPwr: 34, def: 18, magDef: 16, mBlock: 12, vel: 13, vigor: 24, magPwr: 22, mov: 3, for: 24, int: 22 },
    weapon: WEAPONS.espada_aco,
    gold: 400,
    baseGold: 400,
    baseExp: 450,
    drops: [
      { itemId: 'hi_pocao', name: 'Hi-Poção', chance: 1.0 },
      { itemId: 'eter', name: 'Éter', chance: 0.8 },
    ]
  },
  boss_desafio: {
    name: 'Cavaleiro Sombrio Ancestral',
    emoji: '',
    stats: { hp: 3600, maxHp: 3600, mp: 120, maxMp: 120, sp: 0, maxSp: 100, batPwr: 56, def: 26, magDef: 24, mBlock: 16, vel: 16, vigor: 34, magPwr: 36, mov: 3, for: 34, int: 36 },
    weapon: WEAPONS.espada_aco,
    gold: 700,
    baseGold: 700,
    baseExp: 780,
    drops: [
      { itemId: 'super_pocao', name: 'Super Poção', chance: 1.0 },
      { itemId: 'elixir', name: 'Elixir', chance: 0.6 },
    ]
  },
  boss_terra: {
    name: 'Lich da Terra',
    emoji: '',
    stats: { hp: 4800, maxHp: 4800, mp: 180, maxMp: 180, sp: 0, maxSp: 100, batPwr: 58, def: 26, magDef: 32, mBlock: 16, vel: 16, vigor: 34, magPwr: 64, mov: 3, for: 34, int: 64 },
    weapon: WEAPONS.cajado_anciao,
    gold: 1100,
    baseGold: 1100,
    baseExp: 1250,
    drops: [
      { itemId: 'elixir', name: 'Elixir', chance: 1.0 },
      { itemId: 'eter', name: 'Éter', chance: 1.0 },
    ]
  },
  boss_fogo: {
    name: 'Marilith de Fogo',
    emoji: '',
    stats: { hp: 6400, maxHp: 6400, mp: 220, maxMp: 220, sp: 0, maxSp: 100, batPwr: 80, def: 32, magDef: 30, mBlock: 16, vel: 18, vigor: 50, magPwr: 66, mov: 3, for: 50, int: 66 },
    weapon: WEAPONS.espada_flamejante,
    gold: 1600,
    baseGold: 1600,
    baseExp: 1800,
    drops: [
      { itemId: 'elixir', name: 'Elixir', chance: 1.0 },
      { itemId: 'super_pocao', name: 'Super Poção', chance: 1.0 },
    ]
  },
  boss_agua: {
    name: 'Kraken das Profundezas',
    emoji: '',
    stats: { hp: 7800, maxHp: 7800, mp: 260, maxMp: 260, sp: 0, maxSp: 100, batPwr: 84, def: 32, magDef: 34, mBlock: 18, vel: 19, vigor: 48, magPwr: 78, mov: 3, for: 48, int: 78 },
    weapon: WEAPONS.tridente_sagrado,
    gold: 2200,
    baseGold: 2200,
    baseExp: 2500,
    drops: [
      { itemId: 'elixir', name: 'Elixir', chance: 1.0 },
      { itemId: 'super_pocao', name: 'Super Poção', chance: 1.0 },
    ]
  },
  boss_ar: {
    name: 'Tiamat - O Dragão das Tempestades',
    emoji: '',
    stats: { hp: 9200, maxHp: 9200, mp: 300, maxMp: 300, sp: 0, maxSp: 100, batPwr: 94, def: 34, magDef: 36, mBlock: 18, vel: 22, vigor: 54, magPwr: 88, mov: 3, for: 54, int: 88 },
    weapon: WEAPONS.espada_flamejante,
    gold: 3000,
    baseGold: 3000,
    baseExp: 3400,
    drops: [
      { itemId: 'elixir', name: 'Elixir', chance: 1.0 },
      { itemId: 'nectar_estrelas', name: 'Néctar das Estrelas', chance: 0.6 },
    ]
  },
  boss_final: {
    name: 'Chaos - O Deus da Destruição',
    emoji: '',
    stats: { hp: 11200, maxHp: 11200, mp: 550, maxMp: 550, sp: 0, maxSp: 100, batPwr: 106, def: 40, magDef: 44, mBlock: 20, vel: 23, vigor: 68, magPwr: 94, mov: 3, for: 68, int: 94 },
    weapon: WEAPONS.masamune,
    gold: 7500,
    baseGold: 7500,
    baseExp: 8500,
    drops: [
      { itemId: 'elixir', name: 'Elixir', chance: 1.0 },
      { itemId: 'nectar_estrelas', name: 'Néctar das Estrelas', chance: 1.0 },
      { itemId: 'restauracao_maxima', name: 'Restauração Máxima', chance: 0.5 },
      { itemId: 'fenix_maximizada', name: 'Pluma de Fênix Maximizada', chance: 0.5 },
    ]
  },
  boss_chaos: {
    name: 'Chaos Supremo - Rei Possuído',
    emoji: '',
    stats: { hp: 13500, maxHp: 13500, mp: 999, maxMp: 999, sp: 0, maxSp: 100, batPwr: 118, def: 44, magDef: 48, mBlock: 22, vel: 25, vigor: 72, magPwr: 106, mov: 4, for: 72, int: 106 },
    weapon: WEAPONS.masamune,
    gold: 7500,
    baseGold: 7500,
    baseExp: 8500,
    drops: [
      { itemId: 'elixir', name: 'Elixir', chance: 1.0 },
      { itemId: 'nectar_estrelas', name: 'Néctar das Estrelas', chance: 1.0 },
      { itemId: 'restauracao_maxima', name: 'Restauração Máxima', chance: 0.5 },
      { itemId: 'fenix_maximizada', name: 'Pluma de Fênix Maximizada', chance: 0.5 },
    ]
  },
  boss_secret_rift: {
    name: 'Mulher Misteriosa',
    emoji: '',
    stats: {
      hp: 1000,
      maxHp: 1000,
      mp: 999,
      maxMp: 999,
      sp: 0,
      maxSp: 100,
      batPwr: 420,
      def: 60,
      magDef: 99,
      mBlock: 100,
      evasion: 99.999,
      vel: 34,
      vigor: 220,
      magPwr: 250,
      mov: 4,
      for: 220,
      int: 250,
    },
    weapon: {
      id: 'w_secret_rift',
      name: 'Submetralhadora Tática',
      type: 'ranged',
      range: 3,
      damage: 95,
    },
    gold: 0,
    baseGold: 0,
    baseExp: 0,
    drops: []
  },
  mini_boss_preludio: {
    name: 'Sentinela do Prelúdio',
    emoji: '',
    stats: { hp: 1150, maxHp: 1150, mp: 50, maxMp: 50, sp: 0, maxSp: 100, batPwr: 28, def: 15, magDef: 14, mBlock: 10, vel: 11, vigor: 20, magPwr: 16, mov: 3, for: 20, int: 16 },
    weapon: WEAPONS.espada_ferro,
    gold: 240,
    baseGold: 240,
    baseExp: 260,
    drops: [
      { itemId: 'hi_pocao', name: 'Hi-Poção', chance: 1.0 },
    ]
  },
  mini_boss_desafio: {
    name: 'Campeão do Coliseu',
    emoji: '',
    stats: { hp: 2400, maxHp: 2400, mp: 80, maxMp: 80, sp: 0, maxSp: 100, batPwr: 48, def: 22, magDef: 20, mBlock: 14, vel: 14, vigor: 30, magPwr: 28, mov: 3, for: 30, int: 28 },
    weapon: WEAPONS.espada_aco,
    gold: 450,
    baseGold: 450,
    baseExp: 500,
    drops: [
      { itemId: 'super_pocao', name: 'Super Poção', chance: 1.0 },
    ]
  },
  mini_boss_terra: {
    name: 'Golem Ancestral',
    emoji: '',
    stats: { hp: 3400, maxHp: 3400, mp: 100, maxMp: 100, sp: 0, maxSp: 100, batPwr: 60, def: 30, magDef: 24, mBlock: 12, vel: 13, vigor: 38, magPwr: 32, mov: 3, for: 38, int: 32 },
    weapon: WEAPONS.espada_aco,
    gold: 750,
    baseGold: 750,
    baseExp: 850,
    drops: [
      { itemId: 'elixir', name: 'Elixir', chance: 1.0 },
    ]
  },
  mini_boss_fogo: {
    name: 'Lorde do Magma',
    emoji: '',
    stats: { hp: 4500, maxHp: 4500, mp: 140, maxMp: 140, sp: 0, maxSp: 100, batPwr: 70, def: 30, magDef: 26, mBlock: 14, vel: 16, vigor: 44, magPwr: 50, mov: 3, for: 44, int: 50 },
    weapon: WEAPONS.espada_flamejante,
    gold: 1100,
    baseGold: 1100,
    baseExp: 1250,
    drops: [
      { itemId: 'elixir', name: 'Elixir', chance: 1.0 },
    ]
  },
  mini_boss_agua: {
    name: 'Sirene do Abismo',
    emoji: '',
    stats: { hp: 5600, maxHp: 5600, mp: 180, maxMp: 180, sp: 0, maxSp: 100, batPwr: 68, def: 26, magDef: 34, mBlock: 16, vel: 17, vigor: 40, magPwr: 72, mov: 3, for: 40, int: 72 },
    weapon: WEAPONS.cajado_anciao,
    gold: 1500,
    baseGold: 1500,
    baseExp: 1700,
    drops: [
      { itemId: 'elixir', name: 'Elixir', chance: 1.0 },
    ]
  },
  mini_boss_ar: {
    name: 'Vento Tempestuoso',
    emoji: '',
    stats: { hp: 6800, maxHp: 6800, mp: 220, maxMp: 220, sp: 0, maxSp: 100, batPwr: 82, def: 30, magDef: 32, mBlock: 16, vel: 20, vigor: 46, magPwr: 80, mov: 3, for: 46, int: 80 },
    weapon: WEAPONS.cajado_anciao,
    gold: 2000,
    baseGold: 2000,
    baseExp: 2300,
    drops: [
      { itemId: 'elixir', name: 'Elixir', chance: 1.0 },
    ]
  },
  mini_boss_final: {
    name: 'Arauto do Apocalipse',
    emoji: '',
    stats: { hp: 8200, maxHp: 8200, mp: 280, maxMp: 280, sp: 0, maxSp: 100, batPwr: 92, def: 34, magDef: 36, mBlock: 18, vel: 21, vigor: 56, magPwr: 82, mov: 3, for: 56, int: 82 },
    weapon: WEAPONS.masamune,
    gold: 3500,
    baseGold: 3500,
    baseExp: 4000,
    drops: [
      { itemId: 'elixir', name: 'Elixir', chance: 1.0 },
    ]
  },
  mimico_bau: {
    name: 'Mímico do Baú',
    emoji: '',
    stats: { hp: 450, maxHp: 450, mp: 50, maxMp: 50, sp: 0, maxSp: 100, batPwr: 38, def: 24, magDef: 20, mBlock: 16, vel: 14, vigor: 28, magPwr: 18, mov: 3, for: 28, int: 18 },
    weapon: WEAPONS.espada_aco,
    gold: 650,
    baseGold: 650,
    baseExp: 320,
    drops: [
      { itemId: 'super_pocao', name: 'Super Poção', chance: 1.0 },
      { itemId: 'elixir', name: 'Elixir', chance: 0.5 },
    ]
  },
  cactuar_fugitivo: {
    name: 'Cacto Veloz',
    emoji: '',
    stats: { hp: 25, maxHp: 25, mp: 100, maxMp: 100, sp: 0, maxSp: 100, batPwr: 45, def: 99, magDef: 99, mBlock: 80, vel: 99, vigor: 10, magPwr: 50, mov: 4, for: 10, int: 50 },
    weapon: WEAPONS.arco,
    gold: 1500,
    baseGold: 1500,
    baseExp: 2000,
    drops: [
      { itemId: 'elixir', name: 'Elixir', chance: 1.0 },
    ]
  },
  tonberry_cozinha: {
    name: 'Chef da Faca Pequena',
    emoji: '',
    stats: { hp: 800, maxHp: 800, mp: 60, maxMp: 60, sp: 0, maxSp: 100, batPwr: 85, def: 34, magDef: 34, mBlock: 24, vel: 3, vigor: 55, magPwr: 24, mov: 1, for: 55, int: 24 },
    weapon: WEAPONS.espada_aco,
    gold: 1300,
    baseGold: 1300,
    baseExp: 1900,
    drops: [
      { itemId: 'elixir', name: 'Elixir', chance: 1.0 },
      { itemId: 'super_pocao', name: 'Super Poção', chance: 1.0 },
    ]
  }
};

export const AREA_MODIFIERS: Record<string, {
  name: string;
  expMult: number;
  goldMult: number;
  minEnemies: number;
  maxEnemies: number;
  allowedTypes: EnemyType[];
}> = {
  FOREST_PROLOGUE: {
    name: 'Floresta Densa - Prólogo',
    expMult: 0.9,
    goldMult: 1.0,
    minEnemies: 2,
    maxEnemies: 3,
    allowedTypes: ['slime', 'goblin', 'lobo']
  },
  OVERWORLD: {
    name: 'Planícies de Cornélia',
    expMult: 1.0,
    goldMult: 1.0,
    minEnemies: 2,
    maxEnemies: 4,
    allowedTypes: ['slime', 'goblin', 'lobo', 'esqueleto']
  },
  TOWN_CORNELIA: {
    name: 'Cidade de Cornélia',
    expMult: 1.0,
    goldMult: 1.0,
    minEnemies: 0,
    maxEnemies: 0,
    allowedTypes: []
  },
  TOWN_PRAVOCA: {
    name: 'Cidade de Pravoca',
    expMult: 1.0,
    goldMult: 1.0,
    minEnemies: 0,
    maxEnemies: 0,
    allowedTypes: []
  },
  TOWN_GAIA: {
    name: 'Cidade de Gaia',
    expMult: 1.0,
    goldMult: 1.0,
    minEnemies: 0,
    maxEnemies: 0,
    allowedTypes: []
  },
  DUNGEON_PRELUDIO_1: {
    name: 'Caverna do Prelúdio - Área 1',
    expMult: 1.15,
    goldMult: 1.1,
    minEnemies: 2,
    maxEnemies: 4,
    allowedTypes: ['slime', 'goblin', 'lobo']
  },
  DUNGEON_PRELUDIO_2: {
    name: 'Caverna do Prelúdio - Área 2 Câmara do Sentinela',
    expMult: 1.25,
    goldMult: 1.2,
    minEnemies: 0,
    maxEnemies: 0,
    allowedTypes: []
  },
  DUNGEON_PRELUDIO_3: {
    name: 'Caverna do Prelúdio - Área 3 Covil da Gárgula',
    expMult: 1.35,
    goldMult: 1.25,
    minEnemies: 0,
    maxEnemies: 0,
    allowedTypes: []
  },
  DUNGEON_PASSAGEM_1: {
    name: 'Caverna dos Renegados - Túnel Leste',
    expMult: 1.28,
    goldMult: 1.24,
    minEnemies: 3,
    maxEnemies: 5,
    allowedTypes: ['bandido', 'cavaleiro_renegado']
  },
  DUNGEON_PASSAGEM_2: {
    name: 'Caverna dos Renegados - Covil Profundo',
    expMult: 1.32,
    goldMult: 1.28,
    minEnemies: 3,
    maxEnemies: 5,
    allowedTypes: ['bandido', 'cavaleiro_renegado']
  },
  DUNGEON_DESAFIO_1: {
    name: 'Coliseu dos Desafios - Arena Central',
    expMult: 1.25,
    goldMult: 1.2,
    minEnemies: 0,
    maxEnemies: 0,
    allowedTypes: []
  },
  DUNGEON_DESAFIO_2: {
    name: 'Prisão Secreta - Ala das Celas',
    expMult: 1.35,
    goldMult: 1.25,
    minEnemies: 2,
    maxEnemies: 4,
    allowedTypes: ['esqueleto', 'fantasma', 'cavaleiro_renegado']
  },
  DUNGEON_DESAFIO_3: {
    name: 'Prisão Profunda - Câmara do Carcereiro',
    expMult: 1.45,
    goldMult: 1.35,
    minEnemies: 0,
    maxEnemies: 0,
    allowedTypes: []
  },
  DUNGEON_TERRA_1: {
    name: 'Santuário da Terra - Área 1',
    expMult: 1.35,
    goldMult: 1.3,
    minEnemies: 2,
    maxEnemies: 5,
    allowedTypes: ['orc', 'golem_pedra', 'escorpiao']
  },
  DUNGEON_TERRA_2: {
    name: 'Santuário da Terra - Área 2 Câmara do Golem',
    expMult: 1.45,
    goldMult: 1.35,
    minEnemies: 0,
    maxEnemies: 0,
    allowedTypes: []
  },
  DUNGEON_TERRA_3: {
    name: 'Santuário da Terra - Área 3 Altar de Lich',
    expMult: 1.5,
    goldMult: 1.35,
    minEnemies: 0,
    maxEnemies: 0,
    allowedTypes: []
  },
  DUNGEON_FOGO_1: {
    name: 'Monte Gulg - Área 1',
    expMult: 1.5,
    goldMult: 1.4,
    minEnemies: 3,
    maxEnemies: 5,
    allowedTypes: ['salamandra', 'dragao_lava', 'elemental_fogo']
  },
  DUNGEON_FOGO_2: {
    name: 'Monte Gulg - Área 2',
    expMult: 1.6,
    goldMult: 1.45,
    minEnemies: 3,
    maxEnemies: 5,
    allowedTypes: ['dragao_lava', 'elemental_fogo', 'salamandra']
  },
  DUNGEON_FOGO_3: {
    name: 'Monte Gulg - Área 3 Caldeira do Magma',
    expMult: 1.65,
    goldMult: 1.45,
    minEnemies: 0,
    maxEnemies: 0,
    allowedTypes: []
  },
  DUNGEON_FOGO_4: {
    name: 'Monte Gulg - Área 4 Câmara de Marilith',
    expMult: 1.7,
    goldMult: 1.5,
    minEnemies: 0,
    maxEnemies: 0,
    allowedTypes: []
  },
  DUNGEON_AGUA_1: {
    name: 'Santuário Submerso - Área 1',
    expMult: 1.65,
    goldMult: 1.5,
    minEnemies: 3,
    maxEnemies: 5,
    allowedTypes: ['serpente_mar', 'medusa', 'pirata_fantasma']
  },
  DUNGEON_AGUA_2: {
    name: 'Santuário Submerso - Área 2',
    expMult: 1.75,
    goldMult: 1.55,
    minEnemies: 3,
    maxEnemies: 5,
    allowedTypes: ['medusa', 'pirata_fantasma', 'serpente_mar']
  },
  DUNGEON_AGUA_3: {
    name: 'Santuário Submerso - Área 3',
    expMult: 1.75,
    goldMult: 1.55,
    minEnemies: 3,
    maxEnemies: 5,
    allowedTypes: ['medusa', 'pirata_fantasma', 'serpente_mar']
  },
  DUNGEON_AGUA_4: {
    name: 'Santuário Submerso - Área 4',
    expMult: 1.8,
    goldMult: 1.6,
    minEnemies: 3,
    maxEnemies: 5,
    allowedTypes: ['serpente_mar', 'medusa', 'pirata_fantasma']
  },
  DUNGEON_AGUA_5: {
    name: 'Santuário Submerso - Área 5 Profundezas da Sirene',
    expMult: 1.85,
    goldMult: 1.6,
    minEnemies: 0,
    maxEnemies: 0,
    allowedTypes: []
  },
  DUNGEON_AGUA_6: {
    name: 'Santuário Submerso - Área 6 Trono de Kraken',
    expMult: 2.0,
    goldMult: 1.7,
    minEnemies: 0,
    maxEnemies: 0,
    allowedTypes: []
  },
  DUNGEON_AR_1: {
    name: 'Torre da Miragem - Área 1',
    expMult: 1.8,
    goldMult: 1.6,
    minEnemies: 3,
    maxEnemies: 5,
    allowedTypes: ['harpa', 'mago_arcano', 'elemental']
  },
  DUNGEON_AR_2: {
    name: 'Torre da Miragem - Área 2',
    expMult: 1.9,
    goldMult: 1.65,
    minEnemies: 3,
    maxEnemies: 5,
    allowedTypes: ['mago_arcano', 'harpa', 'elemental']
  },
  DUNGEON_AR_3: {
    name: 'Torre da Miragem - Área 3',
    expMult: 2.0,
    goldMult: 1.7,
    minEnemies: 3,
    maxEnemies: 5,
    allowedTypes: ['mago_arcano', 'harpa', 'elemental']
  },
  DUNGEON_AR_4: {
    name: 'Torre da Miragem - Área 4',
    expMult: 2.0,
    goldMult: 1.7,
    minEnemies: 3,
    maxEnemies: 5,
    allowedTypes: ['mago_arcano', 'harpa', 'elemental']
  },
  DUNGEON_AR_5: {
    name: 'Torre da Miragem - Área 5 Tempestas',
    expMult: 2.05,
    goldMult: 1.75,
    minEnemies: 0,
    maxEnemies: 0,
    allowedTypes: []
  },
  DUNGEON_AR_6: {
    name: 'Torre da Miragem - Área 6 Pináculo de Tiamat',
    expMult: 2.1,
    goldMult: 1.8,
    minEnemies: 0,
    maxEnemies: 0,
    allowedTypes: []
  },
  DUNGEON_FINAL_1: {
    name: 'Templo do Caos - Área 1 Vestíbulo das Memórias',
    expMult: 2.2,
    goldMult: 1.8,
    minEnemies: 4,
    maxEnemies: 5,
    allowedTypes: ['quimera', 'cavaleiro_apocalipse', 'demonio_vazio']
  },
  DUNGEON_FINAL_2: {
    name: 'Templo do Caos - Área 2 Câmara de Terra e Fogo',
    expMult: 2.5,
    goldMult: 2.0,
    minEnemies: 0,
    maxEnemies: 0,
    allowedTypes: []
  },
  DUNGEON_FINAL_3: {
    name: 'Templo do Caos - Área 3 Abismo de Água e Ar',
    expMult: 2.7,
    goldMult: 2.2,
    minEnemies: 0,
    maxEnemies: 0,
    allowedTypes: []
  },
  DUNGEON_FINAL_4: {
    name: 'Templo do Caos - Área 4 Ponte dos Seis Ecos',
    expMult: 2.8,
    goldMult: 2.3,
    minEnemies: 0,
    maxEnemies: 0,
    allowedTypes: []
  },
  DUNGEON_FINAL_5: {
    name: 'Templo do Caos - Área 5 Trono Primordial de Chaos',
    expMult: 3.0,
    goldMult: 2.5,
    minEnemies: 0,
    maxEnemies: 0,
    allowedTypes: []
  },
  SECRET_RIFT: {
    name: 'Fenda Dimensional',
    expMult: 0,
    goldMult: 0,
    minEnemies: 0,
    maxEnemies: 0,
    allowedTypes: []
  },
  // Backward compatibility
  DUNGEON_FOGO: { name: 'Monte Gulg', expMult: 1.5, goldMult: 1.4, minEnemies: 3, maxEnemies: 5, allowedTypes: ['salamandra', 'dragao_lava', 'elemental_fogo'] },
  DUNGEON_AGUA: { name: 'Santuário Submerso', expMult: 1.65, goldMult: 1.5, minEnemies: 3, maxEnemies: 5, allowedTypes: ['serpente_mar', 'medusa', 'pirata_fantasma'] },
  DUNGEON_AR: { name: 'Torre da Miragem', expMult: 1.8, goldMult: 1.6, minEnemies: 3, maxEnemies: 5, allowedTypes: ['harpa', 'mago_arcano', 'elemental'] },
  DUNGEON_TERRA: { name: 'Santuário da Terra', expMult: 1.35, goldMult: 1.3, minEnemies: 3, maxEnemies: 5, allowedTypes: ['orc', 'golem_pedra', 'escorpiao'] }
};

export const GET_DUNGEON_BOSS = (mapId: MapId): Enemy => {
  return getDungeonBoss(mapId);
};

export { getDungeonMiniBoss, isDungeonBossFloor, isDungeonMiniBossFloor };

export const BOSS: Enemy = {
  ...GET_DUNGEON_BOSS('DUNGEON_FINAL_5'),
  x: 15,
  y: 6
};

// Baús de tesouro espalhados por dungeons e cidades
export const CHESTS_DATA: Record<string, { type: 'item' | 'weapon' | 'gold'; itemId?: string; weaponId?: string; gold?: number; name: string }> = {
  ...DUNGEON_CHESTS,
  ...TOWN_CHESTS,
  // Prólogo da Floresta Densa
  'FOREST_PROLOGUE_16_17': { type: 'item', itemId: 'pocao', name: 'Poção da Floresta Antiga' },

  // Prelúdio Floor 1 & 2
  'DUNGEON_PRELUDIO_1_4_3': { type: 'item', itemId: 'pocao', name: 'Poção de Cura da Ala Oeste' },
  'DUNGEON_PRELUDIO_1_17_12': { type: 'gold', gold: 120, name: '120 Moedas da Ala Leste' },
  'DUNGEON_PRELUDIO_1_20_12': { type: 'gold', gold: 120, name: '120 Moedas da Ala Leste' },
  'DUNGEON_PRELUDIO_2_2_3': { type: 'item', itemId: 'fenix', name: 'Pena de Fênix do Santuário' },
  'DUNGEON_PRELUDIO_2_3_3': { type: 'item', itemId: 'fenix', name: 'Pena de Fênix do Santuário' },
  'DUNGEON_PRELUDIO_2_2_13': { type: 'weapon', weaponId: 'espada_ferro', name: 'Espada de Ferro Reforçada' },
  'DUNGEON_PRELUDIO_2_3_13': { type: 'weapon', weaponId: 'espada_ferro', name: 'Espada de Ferro Reforçada' },

  // Desafio Floor 1 & 2
  'DUNGEON_DESAFIO_1_4_3': { type: 'item', itemId: 'hi_pocao', name: 'Hi-Poção da Prova de Coragem' },
  'DUNGEON_DESAFIO_1_17_12': { type: 'gold', gold: 300, name: '300 Moedas dos Campeões' },
  'DUNGEON_DESAFIO_1_19_12': { type: 'gold', gold: 300, name: '300 Moedas dos Campeões' },
  'DUNGEON_DESAFIO_2_3_3': { type: 'item', itemId: 'eter', name: 'Éter Puro da Arena' },
  'DUNGEON_DESAFIO_2_4_3': { type: 'item', itemId: 'eter', name: 'Éter Puro da Arena' },
  'DUNGEON_DESAFIO_2_3_13': { type: 'weapon', weaponId: 'espada_aco', name: 'Lâmina dos Campeões' },
  'DUNGEON_DESAFIO_2_4_13': { type: 'weapon', weaponId: 'espada_aco', name: 'Lâmina dos Campeões' },

  // Terra Floor 1 & 2
  'DUNGEON_TERRA_1_4_3': { type: 'item', itemId: 'hi_pocao', name: 'Hi-Poção Mineral de Lich' },
  'DUNGEON_TERRA_1_3_13': { type: 'gold', gold: 280, name: '280 Moedas Petrificadas' },
  'DUNGEON_TERRA_1_17_12': { type: 'gold', gold: 280, name: '280 Moedas Petrificadas' },
  'DUNGEON_TERRA_2_3_3': { type: 'item', itemId: 'eter', name: 'Éter Mágico da Terra' },
  'DUNGEON_TERRA_2_4_3': { type: 'item', itemId: 'eter', name: 'Éter Mágico da Terra' },
  'DUNGEON_TERRA_2_3_13': { type: 'weapon', weaponId: 'espada_aco', name: 'Espada de Aço Titanesco' },
  'DUNGEON_TERRA_2_4_13': { type: 'weapon', weaponId: 'espada_aco', name: 'Espada de Aço Titanesco' },

  // Fogo Floor 1 & 2
  'DUNGEON_FOGO_1_4_3': { type: 'item', itemId: 'hi_pocao', name: 'Hi-Poção Térmica de Gulg' },
  'DUNGEON_FOGO_1_17_12': { type: 'gold', gold: 380, name: '380 Moedas da Caldeira' },
  'DUNGEON_FOGO_1_20_12': { type: 'gold', gold: 380, name: '380 Moedas da Caldeira' },
  'DUNGEON_FOGO_2_3_3': { type: 'item', itemId: 'fenix', name: 'Pena de Fênix Flamejante' },
  'DUNGEON_FOGO_2_4_3': { type: 'item', itemId: 'fenix', name: 'Pena de Fênix Flamejante' },
  'DUNGEON_FOGO_2_3_13': { type: 'weapon', weaponId: 'espada_flamejante', name: 'Lâmina Flamejante de Marilith' },
  'DUNGEON_FOGO_2_4_13': { type: 'weapon', weaponId: 'espada_flamejante', name: 'Lâmina Flamejante de Marilith' },

  // Água Floor 1 & 2
  'DUNGEON_AGUA_1_4_3': { type: 'item', itemId: 'elixir', name: 'Elixir das Correntes do Mar' },
  'DUNGEON_AGUA_1_17_12': { type: 'gold', gold: 450, name: '450 Moedas Submersas' },
  'DUNGEON_AGUA_1_20_12': { type: 'gold', gold: 450, name: '450 Moedas Submersas' },
  'DUNGEON_AGUA_2_3_3': { type: 'item', itemId: 'eter', name: 'Super Éter dos Oceanos' },
  'DUNGEON_AGUA_2_4_3': { type: 'item', itemId: 'eter', name: 'Super Éter dos Oceanos' },
  'DUNGEON_AGUA_2_3_13': { type: 'weapon', weaponId: 'cajado_arcano', name: 'Cajado Arcano das Marés' },
  'DUNGEON_AGUA_2_4_13': { type: 'weapon', weaponId: 'cajado_arcano', name: 'Cajado Arcano das Marés' },

  // Baús modulares de AR e FINAL agora são carregados diretamente de DUNGEON_CHESTS

  // Baús do Mapa Múndi - Exploração Não-Linear
  'OVERWORLD_18_92': { type: 'weapon', weaponId: 'espada_ferro', name: 'Espada do Cabo Ocidental' },
  'OVERWORLD_84_96': { type: 'item', itemId: 'hi_pocao', name: 'Hi-Poção das Colinas' },
  'OVERWORLD_122_84': { type: 'gold', gold: 200, name: '200 Moedas de Ouro dos Piratas' },
  'OVERWORLD_148_104': { type: 'item', itemId: 'elixir', name: 'Elixir da Fenda Vulcânica' },
  'OVERWORLD_116_20': { type: 'item', itemId: 'fenix', name: 'Pena de Fênix das Neves' },
  'OVERWORLD_32_44': { type: 'gold', gold: 350, name: '350 Moedas do Oásis Perdido' }
};

// Sistema de Cutscenes com diálogos sarcásticos, quebra de quarta parede e coreografia de câmera/atores
export const CUTSCENES_DATA: Record<string, import('./types').Cutscene> = {
  'forest_intro': {
    id: 'forest_intro',
    title: 'DESPERTAR NA FLORESTA',
    messages: [
      { speaker: 'Caelen Guardião', text: 'Ai, minha espinha... Despencamos de cinco mil metros de altitude e meu único ferimento foi acordar deitado na grama pixelada. Física de videogame é mesmo uma maravilha.' },
      { speaker: 'Caelen Guardião', text: 'E claro, como manda a cartilha do RPG preguiçoso, fomos jogados separados no mapa pra eu ter que fazer papel de entregador e buscar todo mundo a pé.' },
      { speaker: 'Caelen Guardião', text: 'Vou revirar esse mato. Com certeza meus companheiros estão plantados feito estátuas a poucos passos de distância esperando eu chegar perto pra ativarem o script de fala.' }
    ],
    steps: [
      { type: 'CAMERA_SHAKE', intensity: 4, durationMs: 320 },
      { type: 'WAIT', durationMs: 260 },
      { type: 'EMOTE', actorId: 'player', emote: '?', durationMs: 650 },
      { type: 'FACE_ACTOR', actorId: 'player', dir: 2 },
      { type: 'WAIT', durationMs: 180 },
      { type: 'FACE_ACTOR', actorId: 'player', dir: 3 },
      { type: 'WAIT', durationMs: 180 },
      { type: 'FACE_ACTOR', actorId: 'player', dir: 1 },
      { type: 'DIALOGUE', speaker: 'Caelen Guardião', text: 'Ai, minha espinha... Despencamos de cinco mil metros de altitude e meu único ferimento foi acordar deitado na grama pixelada. Física de videogame é mesmo uma maravilha.' },
      { type: 'CAMERA_PAN', targetX: 11, targetY: 14, durationMs: 850 },
      { type: 'WAIT', durationMs: 220 },
      { type: 'DIALOGUE', speaker: 'Caelen Guardião', text: 'E claro, como manda a cartilha do RPG preguiçoso, fomos jogados separados no mapa pra eu ter que fazer papel de entregador e buscar todo mundo a pé.' },
      { type: 'CAMERA_RESET', durationMs: 650 },
      { type: 'EMOTE', actorId: 'player', emote: '...', durationMs: 550 },
      { type: 'DIALOGUE', speaker: 'Caelen Guardião', text: 'Vou revirar esse mato. Com certeza meus companheiros estão plantados feito estátuas a poucos passos de distância esperando eu chegar perto pra ativarem o script de fala.' }
    ]
  },
  'forest_companion_1': {
    id: 'forest_companion_1',
    title: 'REENCONTRO NA CLAREIRA',
    messages: [
      { speaker: 'Lyra Arcanista', text: 'Caelen! Finalmente você pisou no ladrilho correto da grade! Eu estava aqui parada há meia hora encarando essa árvore esperando seu script me encontrar.' },
      { speaker: 'Caelen Guardião', text: 'Lyra! Você caiu de cara no chão e nem desmanchou o chapéu pontudo de maga.' },
      { speaker: 'Lyra Arcanista', text: 'Poder arcano dos anos noventa, meu caro! O Rowan está plantado do outro lado da ponte de madeira e a Elira foi fingir que colhe mato no noroeste.' },
      { speaker: 'Caelen Guardião', text: 'Excelente. Entra na fila indiana atrás de mim e anda colada no meu calcanhar como todo bom seguidor obediente.' }
    ]
  },
  'forest_companion_2': {
    id: 'forest_companion_2',
    title: 'O COMPANHEIRO E O RIACHO',
    messages: [
      { speaker: 'Rowan Arqueiro', text: 'Ora, ora... Vejam só quem resolveu cruzar a ponte! Eu já estava quase virando NPC fixo vendendo flechas defeituosas pra pagar o almoço.' },
      { speaker: 'Caelen Guardião', text: 'Rowan, a água desse riacho mal bate no tornozelo. Você podia simplesmente ter dado dois passos pro lado.' },
      { speaker: 'Rowan Arqueiro', text: 'E violar a lei sagrada dos heróis que não sabem pular nem nadar em poço d água de um bloco? Jamais! Meu contrato de trabalho só permite andar em cruz!' },
      { speaker: 'Lyra Arcanista', text: 'Chega de drama sindical de arqueiro. A Elira está lá no canto noroeste catando grama medicinal imaginária. Anda logo!' }
    ]
  },
  'forest_companion_3': {
    id: 'forest_companion_3',
    title: 'OS QUATRO REUNIDOS',
    messages: [
      { speaker: 'Elira Alquimista', text: 'Aleluia! Eu estava começando a achar que vocês tinham esquecido que precisam de um curandeiro pra não morrerem de vergonha na primeira luta.' },
      { speaker: 'Rowan Arqueiro', text: 'Eu falei que ela estaria colhendo mato do cenário e jurando que é ingrediente alquímico de alta linhagem!' },
      { speaker: 'Elira Alquimista', text: 'Fique quieto, atirador de gravetos! Essa grama pixelada cura ferimentos fatais se misturada com água mineral, segundo a cartilha deste jogo!' },
      { speaker: 'Caelen Guardião', text: 'Pronto, quarteto reunido. Agora somos uma centopeia humana de quatro heróis andando em fila indiana. Vamos pra clareira ao norte antes que inventem mais diálogo obrigatório!' }
    ]
  },
  'forest_ambush': {
    id: 'forest_ambush',
    title: 'EMBOSCADA NA SAÍDA',
    messages: [
      { speaker: 'Caelen Guardião', text: 'Esperem... Ouviram isso? Rosnados ensaiados no arbusto... Era óbvio que a saída do mapa não ia ser de graça.' },
      { speaker: 'Rowan Arqueiro', text: 'Oh céus, uma emboscada surpresa de monstros nível um no exato ladrilho que leva embora! Quem poderia prever tanta originalidade de roteiro?' },
      { speaker: 'Lyra Arcanista', text: 'Lobos sarnentos e duendes com porretes querendo mastigar nossas botas. É o rito de iniciação obrigatório de todo protagonista de dezesseis bits!' },
      { speaker: 'Elira Alquimista', text: 'Preparem a formação de batalha em turnos! Hora de esperar educadamente a vez de cada um atacar feito cavaleiros civilizados!' }
    ]
  },
  'forest_victory': {
    id: 'forest_victory',
    title: 'VITÓRIA E CAMINHO ABERTO',
    messages: [
      { speaker: 'Caelen Guardião', text: 'Vencemos! As feras fugiram humilhadas após receberem pauladas de nível um!' },
      { speaker: 'Rowan Arqueiro', text: 'Minha barra de vida nem tremeu. Grande desafio comovente de início de campanha.' },
      { speaker: 'Lyra Arcanista', text: 'Olhem para frente! As copas das árvores estão dando lugar ao horizonte infinito do mapa múndi!' },
      { speaker: 'Elira Alquimista', text: 'Preparem os ouvidos! Ao pisar lá fora, o tema épico em sintetizador MIDI vai começar a tocar no volume máximo!' },
      { speaker: 'Caelen Guardião', text: 'Adeus floresta de tutorial! Continente de Eldória, prepare-se para quatro aventureiros sem nenhum preparo psicológico!' }
    ]
  },
  'intro_world': {
    id: 'intro_world',
    title: 'A JORNADA COMEÇA',
    messages: [
      { speaker: 'Caelen Guardião', text: 'Pronto, fomos jogados no mapa múndi. Que trilha sonora dramática é essa? Parece um teclado infantil tocando música em MIDI!' },
      { speaker: 'Lyra Arcanista', text: 'É o tema genérico de aventura. Aposto dez moedas que se dermos três passos vamos cair numa batalha aleatória sem aviso.' },
      { speaker: 'Rowan Arqueiro', text: 'Olhem a escala desse mapa! A montanha tem o mesmo tamanho da minha cabeça. E cadê o minimapa pra gente se localizar? Ninguém entregou!' },
      { speaker: 'Elira Alquimista', text: 'Pelo visto estamos completamente perdidos. Melhor irmos até a Cidade de Cornélia logo ao norte para pedir ajuda e alguma direção.' },
      { speaker: 'Caelen Guardião', text: 'Ótima ideia. Todo RPG que se preze começa batendo na porta da primeira cidade para ouvir ordens de algum nobre entediado!' }
    ]
  },
  'cornelia_arrival': {
    id: 'cornelia_arrival',
    title: 'PORTÃO DE CORNÉLIA',
    messages: [
      { speaker: 'Guarda Real', text: 'Parem! Sejam muito bem-vindos à gloriosa Cidade de Cornélia, bravos forasteiros! O Rei aguarda ansiosamente por heróis no Castelo ao norte!' },
      { speaker: 'Caelen Guardião', text: '* Pensamento de Caelen: Incrível. Acabamos de pisar na cidade e os guardas já sabem que somos heróis antes mesmo de falarmos nosso nome. *' },
      { speaker: 'Lyra Arcanista', text: 'Com licença, senhor guarda genérico de armadura brilhante. Você por acaso fica parado nesse exato ladrilho vinte e quatro horas por dia?' },
      { speaker: 'Guarda Real', text: 'Meu dever sagrado é saudar viajantes e apontar o dedo para o Castelo de Cornélia, logo acima da praça da fonte! Sua Majestade precisa de vocês!' },
      { speaker: 'Rowan Arqueiro', text: '* Pensamento de Rowan: Quatro estranhos armados entram pela porta e já recebem convite VIP pro trono. Segurança nacional nota dez! *' },
      { speaker: 'Elira Alquimista', text: 'Vamos subir até o castelo ao norte então. Quem sabe o rei pelo menos nos dá um mapa pra gente parar de andar no escuro!' }
    ],
    steps: [
      { type: 'FORMATION', pattern: 'cross', centerX: 16, centerY: 24, dir: 1, durationMs: 360 },
      { type: 'MOVE_ACTOR', actorId: 'cornelia_gate_guard_1', path: [{ x: 14, y: 24 }], stepMs: 180, dir: 3 },
      { type: 'MOVE_ACTOR', actorId: 'cornelia_gate_guard_2', path: [{ x: 18, y: 24 }], stepMs: 180, dir: 2 },
      { type: 'MOVE_ACTOR', actorId: 'cornelia_gate_guard_3', path: [{ x: 16, y: 22 }], stepMs: 180, dir: 0 },
      { type: 'MOVE_ACTOR', actorId: 'cornelia_gate_guard_4', path: [{ x: 16, y: 26 }], stepMs: 180, dir: 1 },
      { type: 'SFX', sfx: 'alert' },
      { type: 'EMOTE', actorId: 'cornelia_gate_guard_1', emote: '!', durationMs: 550 },
      { type: 'EMOTE', actorId: 'cornelia_gate_guard_2', emote: '!', durationMs: 550 },
      { type: 'DIALOGUE', speaker: 'Guarda Real', text: 'Parem! Sejam muito bem-vindos à gloriosa Cidade de Cornélia, bravos forasteiros! O Rei aguarda ansiosamente por heróis no Castelo ao norte!' },
      { type: 'EMOTE', actorId: 'player', emote: '...', durationMs: 550 },
      { type: 'DIALOGUE', speaker: 'Caelen Guardião', text: '* Pensamento de Caelen: Incrível. Acabamos de pisar na cidade, os guardas nos cercaram em cruz e já sabem que somos heróis antes mesmo de falarmos nosso nome. *' },
      { type: 'DIALOGUE', speaker: 'Lyra Arcanista', text: 'Com licença, senhor guarda genérico de armadura brilhante. Você por acaso fica parado nesse exato ladrilho vinte e quatro horas por dia?' },
      { type: 'CAMERA_PAN', targetX: 16, targetY: 8, durationMs: 1100 },
      { type: 'WAIT', durationMs: 280 },
      { type: 'DIALOGUE', speaker: 'Guarda Real', text: 'Meu dever sagrado é saudar viajantes e apontar o dedo para o Castelo de Cornélia, logo acima da praça da fonte! Sua Majestade precisa de vocês!' },
      { type: 'CAMERA_RESET', durationMs: 850 },
      { type: 'DIALOGUE', speaker: 'Rowan Arqueiro', text: '* Pensamento de Rowan: Quatro estranhos armados entram pela porta, são cercados por quatro sentinelas e já recebem convite VIP pro trono. Segurança nacional nota dez! *' },
      { type: 'DIALOGUE', speaker: 'Elira Alquimista', text: 'Vamos subir até o castelo ao norte então. Quem sabe o rei pelo menos nos dá um mapa pra gente parar de andar no escuro!' }
    ]
  },
  'cornelia_castle_audience': {
    id: 'cornelia_castle_audience',
    title: 'AUDIÊNCIA COM O REI',
    messages: [
      { speaker: 'Rei de Cornélia', text: 'Aproximem-se, nobres viajantes! Eu sou o Rei de Cornélia, monarca sábio e completamente comum deste reino pacífico!' },
      { speaker: 'Caelen Guardião', text: 'Majestade, nós despencamos do céu numa floresta estranha, quase viramos almoço de lobos, não temos um mapa e queremos cruzar o continente para resolver nossa situação.' },
      { speaker: 'Lyra Arcanista', text: '* Pensamento de Lyra: Olha a cara desse rei. Coroa padrão, barba padrão, discurso padrão. Ele saiu direto de um gerador automático de monarcas! *' },
      { speaker: 'Rei de Cornélia', text: 'Ah, que terrível tragédia, bravos aventureiros! Eu adoraria ajudar vocês e entregar recursos do reino imediatamente, MAS...' },
      { speaker: 'Rowan Arqueiro', text: 'Lá vem o famoso MAS de todo NPC com coroa. Aposto uma bota furada que tem um monstro travando alguma coisa!' },
      { speaker: 'Rei de Cornélia', text: 'Exato! A temível Gárgula do Prelúdio está causando grande transtorno além do rio ao leste! Por segurança, não posso abaixar a Ponte Real depois da Caverna do Prelúdio!' },
      { speaker: 'Elira Alquimista', text: '* Pensamento de Elira: Deixa eu ver se entendi: o reino tem dezenas de guardas em volta do trono, mas precisa de quatro perdidos sem mapa pra resolver o problema? *' },
      { speaker: 'Rei de Cornélia', text: 'A ponte do rio até a caverna está aberta para vocês! Cruzem para o leste, entrem na Caverna do Prelúdio, derrotem a Gárgula e retornem aqui para receber minha eterna gratidão!' },
      { speaker: 'Caelen Guardião', text: '* Pensamento de Caelen: Trabalho terceirizado não remunerado. Pelo menos já sabemos que o chefe fica na Caverna do Prelúdio ao sudeste daqui. *' }
    ],
    steps: [
      {
        type: 'MOVE_ACTOR',
        actorId: 'player',
        path: [
          { x: 11, y: 14 },
          { x: 11, y: 13 },
          { x: 11, y: 12 },
          { x: 11, y: 11 },
          { x: 11, y: 10 },
          { x: 11, y: 9 },
          { x: 11, y: 8 },
        ],
        stepMs: 170,
        dir: 1,
      },
      { type: 'CAMERA_PAN', targetX: 11, targetY: 4, durationMs: 850 },
      { type: 'EMOTE', actorId: 'cornelia_king', emote: '!', durationMs: 550 },
      { type: 'DIALOGUE', speaker: 'Rei de Cornélia', text: 'Aproximem-se, nobres viajantes! Eu sou o Rei de Cornélia, monarca sábio e completamente comum deste reino pacífico!' },
      { type: 'DIALOGUE', speaker: 'Caelen Guardião', text: 'Majestade, nós despencamos do céu numa floresta estranha, quase viramos almoço de lobos, não temos um mapa e queremos cruzar o continente para resolver nossa situação.' },
      { type: 'EMOTE', actorId: 'player', emote: '...', durationMs: 500 },
      { type: 'DIALOGUE', speaker: 'Lyra Arcanista', text: '* Pensamento de Lyra: Olha a cara desse rei. Coroa padrão, barba padrão, discurso padrão. Ele saiu direto de um gerador automático de monarcas! *' },
      { type: 'DIALOGUE', speaker: 'Rei de Cornélia', text: 'Ah, que terrível tragédia, bravos aventureiros! Eu adoraria ajudar vocês e entregar recursos do reino imediatamente, MAS...' },
      { type: 'DIALOGUE', speaker: 'Rowan Arqueiro', text: 'Lá vem o famoso MAS de todo NPC com coroa. Aposto uma bota furada que tem um monstro travando alguma coisa!' },
      { type: 'EMOTE', actorId: 'cornelia_king', emote: 'sweat', durationMs: 600 },
      { type: 'DIALOGUE', speaker: 'Rei de Cornélia', text: 'Exato! A temível Gárgula do Prelúdio está causando grande transtorno além do rio ao leste! Por segurança, não posso abaixar a Ponte Real depois da Caverna do Prelúdio!' },
      { type: 'DIALOGUE', speaker: 'Elira Alquimista', text: '* Pensamento de Elira: Deixa eu ver se entendi: o reino tem dezenas de guardas em volta do trono, mas precisa de quatro perdidos sem mapa pra resolver o problema? *' },
      { type: 'DIALOGUE', speaker: 'Rei de Cornélia', text: 'A ponte do rio até a caverna está aberta para vocês! Cruzem para o leste, entrem na Caverna do Prelúdio, derrotem a Gárgula e retornem aqui para receber minha eterna gratidão!' },
      { type: 'CAMERA_RESET', durationMs: 750 },
      { type: 'DIALOGUE', speaker: 'Caelen Guardião', text: '* Pensamento de Caelen: Trabalho terceirizado não remunerado. Pelo menos já sabemos que o chefe fica na Caverna do Prelúdio ao sudeste daqui. *' }
    ]
  },
  'cornelia_king_victory': {
    id: 'cornelia_king_victory',
    title: 'A PONTE E O MAPA',
    messages: [
      { speaker: 'Rei de Cornélia', text: 'Louvados sejam os quatro heróis! Mensageiros acabam de confirmar que a temível Gárgula do Prelúdio foi finalmente derrotada por vocês!' },
      { speaker: 'Caelen Guardião', text: 'Foi bem tranquilo até. Agora que limpamos a sujeira da caverna, podemos finalmente passar dessa bendita ponte ou tem mais burocracia?' },
      { speaker: 'Rei de Cornélia', text: 'Como recompensa por vossa coragem lendária, ordeno neste instante que abaixem a Ponte Real de Cornélia após a caverna, abrindo o caminho rumo ao leste!' },
      { speaker: 'Rowan Arqueiro', text: '* Pensamento de Rowan: A gente enfrenta sentinelas e gárgulas de pedra só para apertarem uma alavanca de ponte que já devia estar abaixada... *' },
      { speaker: 'Rei de Cornélia', text: 'E ainda há mais! Tomem este pergaminho raríssimo da coroa: o Mapa Oficial de Eldória! Agora vocês poderão se localizar pelo continente inteiro!' },
      { speaker: 'Lyra Arcanista', text: '* Pensamento de Lyra: Espere... Nós arriscamos a pele numa masmorra úmida e o grande prêmio de Estado é um pedaço de papel com rabiscos de montanha? *' },
      { speaker: 'Elira Alquimista', text: 'Todo esse drama real, guarda no portão, discurso genérico e luta contra gárgula... Tudo isso por um mapa e uma ponte liberada! Incrível!' },
      { speaker: 'Rei de Cornélia', text: 'Vão em paz, salvadores de Eldória! Que a luz dos cristais guie seus passos rumo à cidade portuária de Pravoca!' }
    ],
    steps: [
      {
        type: 'MOVE_ACTOR',
        actorId: 'player',
        path: [
          { x: 11, y: 13 },
          { x: 11, y: 12 },
          { x: 11, y: 11 },
          { x: 11, y: 10 },
          { x: 11, y: 9 },
          { x: 11, y: 8 },
        ],
        stepMs: 165,
        dir: 1,
      },
      { type: 'CAMERA_PAN', targetX: 11, targetY: 4, durationMs: 800 },
      { type: 'SFX', sfx: 'fanfare' },
      { type: 'EMOTE', actorId: 'cornelia_king', emote: '!', durationMs: 700 },
      { type: 'DIALOGUE', speaker: 'Rei de Cornélia', text: 'Louvados sejam os quatro heróis! Mensageiros acabam de confirmar que a temível Gárgula do Prelúdio foi finalmente derrotada por vocês!' },
      { type: 'DIALOGUE', speaker: 'Caelen Guardião', text: 'Foi bem tranquilo até. Agora que limpamos a sujeira da caverna, podemos finalmente passar dessa bendita ponte ou tem mais burocracia?' },
      { type: 'SFX', sfx: 'confirm' },
      { type: 'DIALOGUE', speaker: 'Rei de Cornélia', text: 'Como recompensa por vossa coragem lendária, ordeno neste instante que abaixem a Ponte Real de Cornélia após a caverna, abrindo o caminho rumo ao leste!' },
      { type: 'EMOTE', actorId: 'player', emote: 'sweat', durationMs: 600 },
      { type: 'DIALOGUE', speaker: 'Rowan Arqueiro', text: '* Pensamento de Rowan: A gente enfrenta sentinelas e gárgulas de pedra só para apertarem uma alavanca de ponte que já devia estar abaixada... *' },
      { type: 'SFX', sfx: 'fanfare' },
      { type: 'DIALOGUE', speaker: 'Rei de Cornélia', text: 'E ainda há mais! Tomem este pergaminho raríssimo da coroa: o Mapa Oficial de Eldória! Agora vocês poderão se localizar pelo continente inteiro!' },
      { type: 'EMOTE', actorId: 'player', emote: '?', durationMs: 600 },
      { type: 'DIALOGUE', speaker: 'Lyra Arcanista', text: '* Pensamento de Lyra: Espere... Nós arriscamos a pele numa masmorra úmida e o grande prêmio de Estado é um pedaço de papel com rabiscos de montanha? *' },
      { type: 'DIALOGUE', speaker: 'Elira Alquimista', text: 'Todo esse drama real, guarda no portão, discurso genérico e luta contra gárgula... Tudo isso por um mapa e uma ponte liberada! Incrível!' },
      { type: 'CAMERA_RESET', durationMs: 750 },
      { type: 'DIALOGUE', speaker: 'Rei de Cornélia', text: 'Vão em paz, salvadores de Eldória! Que a luz dos cristais guie seus passos rumo à cidade portuária de Pravoca!' }
    ]
  },
  'enter_preludio': {
    id: 'enter_preludio',
    title: 'CAVERNA DO PRELÚDIO',
    messages: [
      { speaker: 'Caelen Guardião', text: 'Entramos na Caverna do Prelúdio. Escura, cheia de morcegos e com uma música de suspense bem previsível.' },
      { speaker: 'Rowan Arqueiro', text: 'Aposto que a famosa Gárgula do Prelúdio lá no fundo é só um bicho cinza com cara de bravo pra justificar a ponte fechada.' },
      { speaker: 'Lyra Arcanista', text: '* Pensamento de Lyra: Derrotar monstro pra ganhar licença de travessia do rei. Roteiro escrito em cinco minutos no guardanapo! *' },
      { speaker: 'Elira Alquimista', text: 'Pelo menos tem baús com a letra X pintada. Porque todo bom tesouro secreto precisa de uma placa gigante dizendo "pegue aqui".' }
    ]
  },
  'pravoca_arrival': {
    id: 'pravoca_arrival',
    title: 'O VELHO SÁBIO DE PRAVOCA',
    messages: [
      { speaker: 'Velho Sábio', text: 'Sim! Pelo porte das armas e pela coragem no olhar, vocês são os tais heróis que derrotaram a Gárgula de Cornélia que eu ouvi falar! O Rei me avisou por corvo mensageiro.' },
      { speaker: 'Caelen Guardião', text: 'Mais um velho conhecido da coroa aparecendo do nada e rodeando a gente no meio da rua... Deixe-me adivinhar: outro favor sem pagamento?' },
      { speaker: 'Velho Sábio', text: 'De modo algum! Se vocês marcharem até a Dungeon do Desafio a oeste daqui, receberão um poder incompreensível capaz de despertar suas verdadeiras classes!' },
      { speaker: 'Lyra Arcanista', text: '* Pensamento de Lyra: Poder incompreensível dado de graça numa masmorra? Isso cheira a pegadinha com taxa oculta. *' },
      { speaker: 'Rowan Arqueiro', text: 'Espera aí... Ninguém oferece poder incompreensível sem cobrar nada. O que tem lá dentro exatamente?' },
      { speaker: 'Elira Alquimista', text: 'Se for mais um castelo cheio de fantasmas entediados, pelo menos esperamos que tenha algum tesouro útil!' },
      { speaker: 'Velho Sábio', text: 'Escutem bem: aquele lugar parece um Coliseu comum de batalhas, mas é cheio de perigos misteriosos e armadilhas escondidas! Vou acompanhar vocês temporariamente apenas para ajudar a não caírem nas armadilhas!' },
      { speaker: 'Caelen Guardião', text: 'Ótimo... Agora nossa formação de quatro heróis ganhou um quinto integrante misterioso que jura que só quer ajudar.' }
    ],
    steps: [
      { type: 'FORMATION', pattern: 'cross', centerX: 14, centerY: 17, dir: 1, durationMs: 360 },
      { type: 'SFX', sfx: 'alert' },
      { type: 'EMOTE', actorId: 'pravoca_royal_sage', emote: '!', durationMs: 600 },
      { type: 'MOVE_ACTOR', actorId: 'pravoca_royal_sage', path: [{ x: 15, y: 13 }, { x: 15, y: 14 }, { x: 14, y: 14 }, { x: 14, y: 15 }], stepMs: 175, dir: 0 },
      { type: 'WAIT', durationMs: 220 },
      { type: 'MOVE_ACTOR', actorId: 'pravoca_royal_sage', path: [{ x: 13, y: 15 }, { x: 12, y: 15 }, { x: 12, y: 16 }, { x: 12, y: 17 }], stepMs: 175, dir: 3 },
      { type: 'FACE_ACTOR', actorId: 'pravoca_royal_sage', dir: 3 },
      { type: 'WAIT', durationMs: 280 },
      { type: 'MOVE_ACTOR', actorId: 'pravoca_royal_sage', path: [{ x: 12, y: 18 }, { x: 12, y: 19 }, { x: 13, y: 19 }, { x: 14, y: 19 }], stepMs: 175, dir: 1 },
      { type: 'FACE_ACTOR', actorId: 'pravoca_royal_sage', dir: 1 },
      { type: 'WAIT', durationMs: 280 },
      { type: 'MOVE_ACTOR', actorId: 'pravoca_royal_sage', path: [{ x: 15, y: 19 }, { x: 16, y: 19 }, { x: 16, y: 18 }, { x: 16, y: 17 }], stepMs: 175, dir: 2 },
      { type: 'FACE_ACTOR', actorId: 'pravoca_royal_sage', dir: 2 },
      { type: 'WAIT', durationMs: 280 },
      { type: 'MOVE_ACTOR', actorId: 'pravoca_royal_sage', path: [{ x: 17, y: 17 }, { x: 17, y: 16 }, { x: 17, y: 15 }, { x: 16, y: 15 }, { x: 15, y: 15 }, { x: 14, y: 15 }], stepMs: 175, dir: 0 },
      { type: 'FACE_ACTOR', actorId: 'pravoca_royal_sage', dir: 0 },
      { type: 'DIALOGUE', speaker: 'Velho Sábio', text: 'Sim! Pelo porte das armas e pela coragem no olhar, vocês são os tais heróis que derrotaram a Gárgula de Cornélia que eu ouvi falar! O Rei me avisou por corvo mensageiro.' },
      { type: 'EMOTE', actorId: 'player', emote: '...', durationMs: 550 },
      { type: 'DIALOGUE', speaker: 'Caelen Guardião', text: 'Mais um velho conhecido da coroa aparecendo do nada e rodeando a gente no meio da rua... Deixe-me adivinhar: outro favor sem pagamento?' },
      { type: 'DIALOGUE', speaker: 'Velho Sábio', text: 'De modo algum! Se vocês marcharem até a Dungeon do Desafio a oeste daqui, receberão um poder incompreensível capaz de despertar suas verdadeiras classes!' },
      { type: 'EMOTE', actorId: 'player', emote: '?', durationMs: 600 },
      { type: 'DIALOGUE', speaker: 'Lyra Arcanista', text: '* Pensamento de Lyra: Poder incompreensível dado de graça numa masmorra? Isso cheira a pegadinha com taxa oculta. *' },
      { type: 'DIALOGUE', speaker: 'Rowan Arqueiro', text: 'Espera aí... Ninguém oferece poder incompreensível sem cobrar nada. O que tem lá dentro exatamente?' },
      { type: 'DIALOGUE', speaker: 'Elira Alquimista', text: 'Se for mais um castelo cheio de fantasmas entediados, pelo menos esperamos que tenha algum tesouro útil!' },
      { type: 'EMOTE', actorId: 'pravoca_royal_sage', emote: '!', durationMs: 600 },
      { type: 'DIALOGUE', speaker: 'Velho Sábio', text: 'Escutem bem: aquele lugar parece um Coliseu comum de batalhas, mas é cheio de perigos misteriosos e armadilhas escondidas! Vou acompanhar vocês temporariamente apenas para ajudar a não caírem nas armadilhas!' },
      { type: 'EMOTE', actorId: 'player', emote: 'sweat', durationMs: 600 },
      { type: 'SFX', sfx: 'confirm' },
      { type: 'DIALOGUE', speaker: 'Caelen Guardião', text: 'Ótimo... Agora nossa formação de quatro heróis ganhou um quinto integrante misterioso que jura que só quer ajudar.' }
    ]
  },
  'enter_desafio': {
    id: 'enter_desafio',
    title: 'COLISEU DOS DESAFIOS',
    messages: [
      { speaker: 'Caelen Guardião', text: 'Então este é o famoso lugar do poder incompreensível... Mas olhem em volta: parece apenas um Coliseu comum de batalhas!' },
      { speaker: 'Rowan Arqueiro', text: 'Areia no chão, arquibancada vazia e um portão trancado lá no fundo norte. Cadê os perigos misteriosos que o velho prometeu?' },
      { speaker: 'Velho Sábio', text: 'Não se deixem enganar pelas aparências de arena! Enfrentem o Campeão do Coliseu no centro e investiguem aquele portão ao norte.' },
      { speaker: 'Lyra Arcanista', text: '* Pensamento de Lyra: Ele insiste tanto em entrar aqui atrás daquele portão que estou quase esperando uma emboscada... *' }
    ],
    steps: [
      { type: 'CAMERA_PAN', targetX: 15, targetY: 11, durationMs: 850 },
      { type: 'WAIT', durationMs: 220 },
      { type: 'DIALOGUE', speaker: 'Caelen Guardião', text: 'Então este é o famoso lugar do poder incompreensível... Mas olhem em volta: parece apenas um Coliseu comum de batalhas!' },
      { type: 'CAMERA_PAN', targetX: 15, targetY: 4, durationMs: 750 },
      { type: 'DIALOGUE', speaker: 'Rowan Arqueiro', text: 'Areia no chão, arquibancada vazia e um portão trancado lá no fundo norte. Cadê os perigos misteriosos que o velho prometeu?' },
      { type: 'CAMERA_RESET', durationMs: 700 },
      { type: 'DIALOGUE', speaker: 'Velho Sábio', text: 'Não se deixem enganar pelas aparências de arena! Enfrentem o Campeão do Coliseu no centro e investiguem aquele portão ao norte.' },
      { type: 'EMOTE', actorId: 'player', emote: '?', durationMs: 550 },
      { type: 'DIALOGUE', speaker: 'Lyra Arcanista', text: '* Pensamento de Lyra: Ele insiste tanto em entrar aqui atrás daquele portão que estou quase esperando uma emboscada... *' }
    ]
  },
  'desafio_secret_gate': {
    id: 'desafio_secret_gate',
    title: 'PORTÃO SECRETO DO COLISEU',
    messages: [
      { speaker: 'Caelen Guardião', text: 'A tranca cedeu! Olhem atrás do portão... Uma escadaria escondida descendo para baixo da arena!' },
      { speaker: 'Elira Alquimista', text: 'Por que diabos um Coliseu de torneios teria uma passagem subterrânea secreta trancada atrás da arquibancada?' },
      { speaker: 'Velho Sábio', text: 'Fiquem atentos onde pisam lá embaixo! Estou logo atrás de vocês para desarmar qualquer armadilha oculta.' }
    ],
    steps: [
      { type: 'SFX', sfx: 'door' },
      { type: 'CAMERA_SHAKE', intensity: 4, durationMs: 360 },
      { type: 'CAMERA_PAN', targetX: 15, targetY: 1, durationMs: 750 },
      { type: 'EMOTE', actorId: 'player', emote: '!', durationMs: 600 },
      { type: 'DIALOGUE', speaker: 'Caelen Guardião', text: 'A tranca cedeu! Olhem atrás do portão... Uma escadaria escondida descendo para baixo da arena!' },
      { type: 'DIALOGUE', speaker: 'Elira Alquimista', text: 'Por que diabos um Coliseu de torneios teria uma passagem subterrânea secreta trancada atrás da arquibancada?' },
      { type: 'CAMERA_RESET', durationMs: 650 },
      { type: 'DIALOGUE', speaker: 'Velho Sábio', text: 'Fiquem atentos onde pisam lá embaixo! Estou logo atrás de vocês para desarmar qualquer armadilha oculta.' }
    ]
  },
  'desafio_prison_arrival': {
    id: 'desafio_prison_arrival',
    title: 'PRISÃO SECRETA DO COLISEU',
    messages: [
      { speaker: 'Rowan Arqueiro', text: 'Esperem um segundo... Isso não é mais uma arena! É uma masmorra inteira cheia de prisões e grades de ferro!' },
      { speaker: 'Lyra Arcanista', text: 'Celas trancadas, correntes nas paredes e placas de espinhos no chão... Um Coliseu de fachada escondendo uma prisão subterrânea!' },
      { speaker: 'Velho Sábio', text: 'Não disse que havia perigos misteriosos aqui dentro? Deixem as armadilhas comigo e abram as celas se quiserem resgatar os tesouros antigos!' },
      { speaker: 'Elira Alquimista', text: '* Pensamento de Elira: O pior é que ele realmente parece estar nos ajudando... O que será que esse velho quer de verdade? *' }
    ],
    steps: [
      { type: 'CAMERA_PAN', targetX: 10, targetY: 6, durationMs: 750 },
      { type: 'WAIT', durationMs: 180 },
      { type: 'CAMERA_PAN', targetX: 21, targetY: 8, durationMs: 850 },
      { type: 'EMOTE', actorId: 'player', emote: '!', durationMs: 600 },
      { type: 'DIALOGUE', speaker: 'Rowan Arqueiro', text: 'Esperem um segundo... Isso não é mais uma arena! É uma masmorra inteira cheia de prisões e grades de ferro!' },
      { type: 'CAMERA_RESET', durationMs: 750 },
      { type: 'DIALOGUE', speaker: 'Lyra Arcanista', text: 'Celas trancadas, correntes nas paredes e placas de espinhos no chão... Um Coliseu de fachada escondendo uma prisão subterrânea!' },
      { type: 'DIALOGUE', speaker: 'Velho Sábio', text: 'Não disse que havia perigos misteriosos aqui dentro? Deixem as armadilhas comigo e abram as celas se quiserem resgatar os tesouros antigos!' },
      { type: 'EMOTE', actorId: 'player', emote: '?', durationMs: 550 },
      { type: 'DIALOGUE', speaker: 'Elira Alquimista', text: '* Pensamento de Elira: O pior é que ele realmente parece estar nos ajudando... O que será que esse velho quer de verdade? *' }
    ]
  },
  'desafio_boss_victory_sage': {
    id: 'desafio_boss_victory_sage',
    title: 'A PEDRA DA EVOLUÇÃO',
    messages: [
      { speaker: 'Caelen Guardião', text: 'Essa luz toda vinda da pedra que caiu do chefe... Nossas classes acabaram de evoluir diante dos nossos olhos!' },
      { speaker: 'Lyra Arcanista', text: 'A energia do Carcereiro libertou a Pedra da Evolução! Agora dominamos um poder muito além do comum!' },
      { speaker: 'Velho Sábio', text: 'Maravilhoso! Eu estava observando escondido ali atrás e vi o momento exato em que a pedra despertou suas classes! Estou muito satisfeito por ter guiado vocês até aqui!' },
      { speaker: 'Caelen Guardião', text: 'Certo, hora da verdade, velho. Já enfrentamos o chefe da prisão e evoluímos nossas classes. O que você quer em troca disso tudo?' },
      { speaker: 'Rowan Arqueiro', text: 'Pode falar logo! Metade do nosso ouro, algum artefato proibido ou outra tarefa absurda? Estamos prontos para o golpe.' },
      { speaker: 'Velho Sábio', text: 'Em troca? Ora, absolutamente nada! Como amigo do Rei de Cornélia, eu apenas precisava garantir que os defensores de Eldória ficassem fortes antes do despertar dos quatro elementos!' },
      { speaker: 'Lyra Arcanista', text: '* Pensamento de Lyra: Como assim ele não quer trair a gente nem cobrar nada? Que tipo de personagem secundário é esse?! *' },
      { speaker: 'Velho Sábio', text: 'Agora os 4 templos elementais de Terra, Fogo, Água e Ar estão prontos para serem desbravados! Boa sorte, jovens heróis!' },
      { speaker: 'Elira Alquimista', text: 'Ele simplesmente... saiu do esconderijo, não pediu nada e jogou quatro masmorras elementais nas nossas costas...' },
      { speaker: 'Caelen Guardião', text: 'Continuo completamente confuso com esse sujeito... Mas pelo menos saímos daqui com classes novas e sem ele na cola!' }
    ],
    steps: [
      { type: 'FORMATION', pattern: 'circle', centerX: 15, centerY: 7.2, radius: 2.1, dir: 1, durationMs: 360 },
      { type: 'CAMERA_PAN', targetX: 15, targetY: 7, durationMs: 550 },
      { type: 'SFX', sfx: 'explosion' },
      { type: 'CAMERA_SHAKE', intensity: 9, durationMs: 650 },
      { type: 'VFX_EFFECT', kind: 'boss_explode', x: 15, y: 7, durationMs: 750 },
      { type: 'WAIT', durationMs: 320 },
      { type: 'VFX_EFFECT', kind: 'hide_boss_actor' },
      { type: 'SFX', sfx: 'magic' },
      { type: 'VFX_EFFECT', kind: 'evolution_stone_drop', x: 15, y: 7, durationMs: 2500 },
      { type: 'WAIT', durationMs: 2350 },
      { type: 'EMOTE', actorId: 'player', emote: '!', durationMs: 420 },
      { type: 'SFX', sfx: 'holy' },
      { type: 'VFX_EFFECT', kind: 'evolution_flash', durationMs: 1200 },
      { type: 'CUTSCENE_EVENT', event: 'evolve_party' },
      { type: 'CUTSCENE_EVENT', event: 'play_lockes_theme' },
      { type: 'WAIT', durationMs: 900 },
      { type: 'SFX', sfx: 'levelup' },
      { type: 'DIALOGUE', speaker: 'Caelen Guardião', text: 'Essa luz toda vinda da pedra que caiu do chefe... Nossas classes acabaram de evoluir diante dos nossos olhos!' },
      { type: 'DIALOGUE', speaker: 'Lyra Arcanista', text: 'A energia do Carcereiro libertou a Pedra da Evolução! Agora dominamos um poder muito além do comum!' },
      { type: 'CAMERA_RESET', durationMs: 500 },
      { type: 'MOVE_ACTOR', actorId: 'desafio_sage_npc', path: [{ x: 11, y: 12 }, { x: 13, y: 12 }, { x: 15, y: 12 }, { x: 15, y: 11 }, { x: 15, y: 10 }], stepMs: 185, dir: 1 },
      { type: 'FACE_ACTOR', actorId: 'player', dir: 0 },
      { type: 'EMOTE', actorId: 'desafio_sage_npc', emote: 'heart', durationMs: 650 },
      { type: 'DIALOGUE', speaker: 'Velho Sábio', text: 'Maravilhoso! Eu estava observando escondido ali atrás e vi o momento exato em que a pedra despertou suas classes! Estou muito satisfeito por ter guiado vocês até aqui!' },
      { type: 'EMOTE', actorId: 'player', emote: '...', durationMs: 550 },
      { type: 'DIALOGUE', speaker: 'Caelen Guardião', text: 'Certo, hora da verdade, velho. Já enfrentamos o chefe da prisão e evoluímos nossas classes. O que você quer em troca disso tudo?' },
      { type: 'DIALOGUE', speaker: 'Rowan Arqueiro', text: 'Pode falar logo! Metade do nosso ouro, algum artefato proibido ou outra tarefa absurda? Estamos prontos para o golpe.' },
      { type: 'EMOTE', actorId: 'desafio_sage_npc', emote: '!', durationMs: 600 },
      { type: 'DIALOGUE', speaker: 'Velho Sábio', text: 'Em troca? Ora, absolutamente nada! Como amigo do Rei de Cornélia, eu apenas precisava garantir que os defensores de Eldória ficassem fortes antes do despertar dos quatro elementos!' },
      { type: 'EMOTE', actorId: 'player', emote: '?', durationMs: 600 },
      { type: 'DIALOGUE', speaker: 'Lyra Arcanista', text: '* Pensamento de Lyra: Como assim ele não quer trair a gente nem cobrar nada? Que tipo de personagem secundário é esse?! *' },
      { type: 'SFX', sfx: 'confirm' },
      { type: 'DIALOGUE', speaker: 'Velho Sábio', text: 'Agora os 4 templos elementais de Terra, Fogo, Água e Ar estão prontos para serem desbravados! Boa sorte, jovens heróis!' },
      { type: 'MOVE_ACTOR', actorId: 'desafio_sage_npc', path: [{ x: 15, y: 11 }, { x: 15, y: 12 }, { x: 15, y: 13 }, { x: 15, y: 14 }], stepMs: 170, dir: 0 },
      { type: 'EMOTE', actorId: 'player', emote: 'sweat', durationMs: 600 },
      { type: 'DIALOGUE', speaker: 'Elira Alquimista', text: 'Ele simplesmente... saiu do esconderijo, não pediu nada e jogou quatro masmorras elementais nas nossas costas...' },
      { type: 'DIALOGUE', speaker: 'Caelen Guardião', text: 'Continuo completamente confuso com esse sujeito... Mas pelo menos saímos daqui com classes novas e sem ele na cola!' }
    ]
  },
  'enter_terra': {
    id: 'enter_terra',
    title: 'TEMPLO DA TERRA',
    messages: [
      { speaker: 'Caelen Guardião', text: 'Templo da Terra. Poeira caindo na nossa cabeça e paredes rachadas. Zero manutenção predial neste lugar.' },
      { speaker: 'Lyra Arcanista', text: 'O chefe aqui é o Lich. Um esqueleto de manto com crise existencial guardando uma pedra brilhante de barro.' },
      { speaker: 'Rowan Arqueiro', text: 'Depois da Terra vem Fogo, Água e Ar. Aposto que o autor da história achou que estava sendo muito original com os quatro elementos!' },
      { speaker: 'Caelen Guardião', text: 'Pois é. Bate primeiro e pergunta depois. Quanto mais rápido a gente vencer, mais cedo a gente sai desse script.' }
    ]
  },
  'enter_fogo': {
    id: 'enter_fogo',
    title: 'TEMPLO DO FOGO',
    messages: [
      { speaker: 'Elira Alquimista', text: 'Monte Gulg! Está um calor insuportável aqui! Por que sempre colocam fase de lava nesses jogos baratos?' },
      { speaker: 'Lyra Arcanista', text: 'Porque o programador queria testar a cor vermelha e colocar dano por segundo no chão!' },
      { speaker: 'Rowan Arqueiro', text: 'A chefe se chama Marilith. Uma mulher cobra com seis braços segurando seis espadas. Como alguém coordena seis braços sem se cortar?' },
      { speaker: 'Caelen Guardião', text: 'Não pensem muito na anatomia dos monstros. Mantenham a distância e tomem cuidado pra não cair na sopa de magma!' }
    ]
  },
  'enter_agua': {
    id: 'enter_agua',
    title: 'TEMPLO DA ÁGUA',
    messages: [
      { speaker: 'Rowan Arqueiro', text: 'Ah não, a temida fase da água... O pesadelo dos jogadores de videogame desde mil novecentos e oitenta e cinco!' },
      { speaker: 'Lyra Arcanista', text: 'Fica calmo Rowan, o Kraken lá embaixo é só um polvo gigante que morre com meia dúzia de faíscas elétricas.' },
      { speaker: 'Elira Alquimista', text: 'Se a gente derrotar ele, será que dá pra fazer um churrasco de frutos do mar? Estou enjoada de comer rabanete de cura!' },
      { speaker: 'Caelen Guardião', text: 'Foco na luta. Vamos despachar essa lula gigante logo antes que alguém lembre de implementar medidor de oxigênio.' }
    ]
  },
  'enter_ar': {
    id: 'enter_ar',
    title: 'TEMPLO DO AR',
    messages: [
      { speaker: 'Caelen Guardião', text: 'Torre da Miragem! Vento batendo na cara e nenhuma grade de proteção nas bordas. Se cair daqui nem pena de fênix resolve.' },
      { speaker: 'Rowan Arqueiro', text: 'A Tiamat fica no topo esperando a gente feito uma estátua no pedestal. Por que os chefes nunca atacam primeiro?' },
      { speaker: 'Lyra Arcanista', text: 'Porque ela precisa soltar um discurso pretensioso dizendo que simples mortais jamais compreenderiam o poder dela.' },
      { speaker: 'Elira Alquimista', text: 'E aí a gente aperta o botão de ataque três vezes e ela vira fumaça pixelada. Clássico!' }
    ]
  },
  'enter_final': {
    id: 'enter_final',
    title: 'CIDADELA FINAL DE CHAOS',
    messages: [
      { speaker: 'Caelen Guardião', text: 'Covil de Chaos! O grande vilão final com chifres pontudos e asas desnecessárias que não servem pra voar.' },
      { speaker: 'Lyra Arcanista', text: 'Ele com certeza vai dizer que tudo fazia parte do plano dele e que vai resetar o tempo. Haja paciência pra vilão melodramático!' },
      { speaker: 'Rowan Arqueiro', text: 'Se a gente perder agora, quem estiver jogando vai ter que assistir essa cutscene inteira de novo porque esqueceram de colocar botão de pular!' },
      { speaker: 'Elira Alquimista', text: 'Tomem todas as poções que sobraram na mochila e vamos zerar essa bomba de jogo de uma vez por todas!' }
    ]
  },
  'chaos_villain_monologue': {
    id: 'chaos_villain_monologue',
    title: 'O GRANDE DISCURSO DE CHAOS',
    messages: [
      { speaker: 'Chaos - O Deus da Destruição', text: 'Finalmente chegaram ao Trono Primordial! Antes de esmagar vocês, vou revelar cada detalhe do meu plano mestre que levou dois mil anos para ser arquitetado!' },
      { speaker: 'Chaos - O Deus da Destruição', text: 'Primeiro corrompi os quatro cristais elementais e os espalhei em quatro masmorras temáticas com baús de armas raras e cristais de cura bem antes das salas dos chefes!' },
      { speaker: 'Chaos - O Deus da Destruição', text: 'Depois deixei um velho sábio estacionar um barco perto da maré para atravessar montanhas intransponíveis só para vocês trazerem os quatro cristais carregados direto até meu trono!' },
      { speaker: 'Chaos - O Deus da Destruição', text: 'E agora, aos 45 minutos do segundo tempo, quando eu devia simplesmente atacar em silêncio... vou fundir as linhas temporais, cobrar imposto sobre poções e pintar Eldória inteira de roxo!' },
      { speaker: 'Rowan Arqueiro', text: 'Espera... você deixou armas lendárias no caminho e cristais de cura antes de cada chefe, tudo para a gente chegar aqui nível máximo e te derrotar?' },
      { speaker: 'Lyra Arcanista', text: 'Quem explica o plano inteiro aos 45 minutos do segundo tempo depois que o jogador acabou de salvar o jogo na escada? Esse plano não faz o menor sentido!' },
      { speaker: 'Elira Alquimista', text: 'A parte de cobrar imposto sobre poções até preocupa um pouco, mas sinceramente... zero pontos em criatividade para o grande vilão final.' },
      { speaker: 'Caelen Guardião', text: 'Resumindo: dois mil anos de preparo para contar tudo antes da luta e tomar uma surra mesmo assim. Nada impressionante, Chaos. Vamos acabar com isso.' },
      { speaker: 'Chaos - O Deus da Destruição', text: 'SILÊNCIO! Não ousem zombar da minha obra-prima maligna! Chega de discurso, preparem-se para enfrentar o próprio Chaos!' }
    ],
    steps: [
      { type: 'CAMERA_PAN', targetX: 15, targetY: 6, durationMs: 650 },
      { type: 'SFX', sfx: 'alert' },
      { type: 'CAMERA_SHAKE', intensity: 6, durationMs: 420 },
      { type: 'DIALOGUE', speaker: 'Chaos - O Deus da Destruição', text: 'Finalmente chegaram ao Trono Primordial! Antes de esmagar vocês, vou revelar cada detalhe do meu plano mestre que levou dois mil anos para ser arquitetado!' },
      { type: 'DIALOGUE', speaker: 'Chaos - O Deus da Destruição', text: 'Primeiro corrompi os quatro cristais elementais e os espalhei em quatro masmorras temáticas com baús de armas raras e cristais de cura bem antes das salas dos chefes!' },
      { type: 'DIALOGUE', speaker: 'Chaos - O Deus da Destruição', text: 'Depois deixei um velho sábio estacionar um barco perto da maré para atravessar montanhas intransponíveis só para vocês trazerem os quatro cristais carregados direto até meu trono!' },
      { type: 'DIALOGUE', speaker: 'Chaos - O Deus da Destruição', text: 'E agora, aos 45 minutos do segundo tempo, quando eu devia simplesmente atacar em silêncio... vou fundir as linhas temporais, cobrar imposto sobre poções e pintar Eldória inteira de roxo!' },
      { type: 'CAMERA_RESET', durationMs: 500 },
      { type: 'EMOTE', actorId: 'player', emote: '...', durationMs: 650 },
      { type: 'DIALOGUE', speaker: 'Rowan Arqueiro', text: 'Espera... você deixou armas lendárias no caminho e cristais de cura antes de cada chefe, tudo para a gente chegar aqui nível máximo e te derrotar?' },
      { type: 'EMOTE', actorId: 'player', emote: '?', durationMs: 600 },
      { type: 'DIALOGUE', speaker: 'Lyra Arcanista', text: 'Quem explica o plano inteiro aos 45 minutos do segundo tempo depois que o jogador acabou de salvar o jogo na escada? Esse plano não faz o menor sentido!' },
      { type: 'EMOTE', actorId: 'player', emote: 'sweat', durationMs: 600 },
      { type: 'DIALOGUE', speaker: 'Elira Alquimista', text: 'A parte de cobrar imposto sobre poções até preocupa um pouco, mas sinceramente... zero pontos em criatividade para o grande vilão final.' },
      { type: 'DIALOGUE', speaker: 'Caelen Guardião', text: 'Resumindo: dois mil anos de preparo para contar tudo antes da luta e tomar uma surra mesmo assim. Nada impressionante, Chaos. Vamos acabar com isso.' },
      { type: 'CAMERA_PAN', targetX: 15, targetY: 6, durationMs: 450 },
      { type: 'SFX', sfx: 'alert' },
      { type: 'CAMERA_SHAKE', intensity: 8, durationMs: 550 },
      { type: 'DIALOGUE', speaker: 'Chaos - O Deus da Destruição', text: 'SILÊNCIO! Não ousem zombar da minha obra-prima maligna! Chega de discurso, preparem-se para enfrentar o próprio Chaos!' },
      { type: 'CAMERA_RESET', durationMs: 450 }
    ]
  },
  'chaos_phase1_escape': {
    id: 'chaos_phase1_escape',
    title: 'A FUGA DE CHAOS E A RUÍNA DE GAIA',
    messages: [
      { speaker: 'Chaos - O Deus da Destruição', text: 'GAAAH! Meu corpo está explodindo em chamas e estilhaços?! Mesmo me despedaçando diante de vocês, minha essência não vai desaparecer!' },
      { speaker: 'Chaos - O Deus da Destruição', text: 'Aproveitem essas explosões enquanto minha casca desaba! Vou recuar pela fenda agora e encontrar um novo corpo perfeito antes que percebam!' },
      { speaker: 'Rowan Arqueiro', text: 'Ele... continuou falando no meio das explosões até sumir inteiro?! Espera aí, a música de vitória não tocou e os créditos não subiram! Ganhamos ou não ganhamos?' },
      { speaker: 'Lyra Arcanista', text: 'A sensação de vitória passou rápido demais... Esse silêncio no santuário parece estranho. Ele fugiu vivo!' },
      { speaker: 'Velho Sábio', text: 'HERÓIS! SOCORRO! DEU MUITO RUIM LÁ EM GAIA!!' },
      { speaker: 'Caelen Guardião', text: 'Velho Sábio?! O que você está fazendo subindo a escada da última masmorra do jogo?! E o que aconteceu em Gaia?!' },
      { speaker: 'Velho Sábio', text: 'Gaia inteira foi completamente destruída pelas chamas do Caos! Casas em ruínas, céu coberto de cinzas... Não sobrou pedra sobre pedra enquanto vocês lutavam aqui!' },
      { speaker: 'Elira Alquimista', text: 'O que?! Gaia foi destruída?! Mas espera... se Chaos fugiu ferido para onde ele foi parar?!' },
      { speaker: 'Rei de Cornélia', text: 'Jovens heróis! Eu subi essas escadas às pressas pela ponte dimensional ao ouvir o templo desabar! Vocês estão bem?!' },
      { speaker: 'Rowan Arqueiro', text: 'Majestade?! Que entrada mais conveniente vindo da escada! Espera... tem uma sombra roxa sinistra atrás do senhor!' },
      { speaker: 'Chaos Supremo - Rei Possuído', text: 'HAHAHA! O receptáculo perfeito veio andando até mim! Enquanto lamentavam a destruição de Gaia, tomei o corpo do Rei de Cornélia! Agora enfrentem a forma absoluta do Caos!' },
      { speaker: 'Caelen Guardião', text: 'Ele possuiu o próprio Rei! Preparem todas as armas e magias, esta é a batalha final de verdade!' }
    ],
    steps: [
      { type: 'FORMATION', pattern: 'line_h', centerX: 15, centerY: 8.8, dir: 1, durationMs: 360 },
      { type: 'CAMERA_PAN', targetX: 15, targetY: 6.5, durationMs: 450 },
      { type: 'VFX_EFFECT', kind: 'boss_explode_loop_start', x: 15, y: 6 },
      { type: 'SFX', sfx: 'explosion' },
      { type: 'CAMERA_SHAKE', intensity: 7, durationMs: 450 },
      { type: 'DIALOGUE', speaker: 'Chaos - O Deus da Destruição', text: 'GAAAH! Meu corpo está explodindo em chamas e estilhaços?! Mesmo me despedaçando diante de vocês, minha essência não vai desaparecer!' },
      { type: 'SFX', sfx: 'explosion' },
      { type: 'CAMERA_SHAKE', intensity: 6, durationMs: 420 },
      { type: 'DIALOGUE', speaker: 'Chaos - O Deus da Destruição', text: 'Aproveitem essas explosões enquanto minha casca desaba! Vou recuar pela fenda agora e encontrar um novo corpo perfeito antes que percebam!' },
      { type: 'SFX', sfx: 'explosion' },
      { type: 'CAMERA_SHAKE', intensity: 9, durationMs: 550 },
      { type: 'VFX_EFFECT', kind: 'boss_explode', x: 15, y: 6, durationMs: 700 },
      { type: 'VFX_EFFECT', kind: 'boss_explode_loop_stop' },
      { type: 'VFX_EFFECT', kind: 'hide_boss_actor' },
      { type: 'WAIT', durationMs: 480 },
      { type: 'CAMERA_RESET', durationMs: 500 },
      { type: 'EMOTE', actorId: 'player', emote: '?', durationMs: 650 },
      { type: 'DIALOGUE', speaker: 'Rowan Arqueiro', text: 'Ele... continuou falando no meio das explosões até sumir inteiro?! Espera aí, a música de vitória não tocou e os créditos não subiram! Ganhamos ou não ganhamos?' },
      { type: 'DIALOGUE', speaker: 'Lyra Arcanista', text: 'A sensação de vitória passou rápido demais... Esse silêncio no santuário parece estranho. Ele fugiu vivo!' },
      { type: 'CAMERA_PAN', targetX: 15, targetY: 14, durationMs: 550 },
      { type: 'SFX', sfx: 'step' },
      { type: 'MOVE_ACTOR', actorId: 'final_sage_npc', path: [{ x: 15, y: 17 }, { x: 15, y: 16 }, { x: 15, y: 15 }, { x: 15, y: 14 }, { x: 15, y: 13 }, { x: 14, y: 12 }, { x: 14, y: 11 }, { x: 15, y: 10 }], stepMs: 125, dir: 1 },
      { type: 'CAMERA_RESET', durationMs: 480 },
      { type: 'EMOTE', actorId: 'final_sage_npc', emote: '!', durationMs: 550 },
      { type: 'FACE_ACTOR', actorId: 'player', dir: 0 },
      { type: 'DIALOGUE', speaker: 'Velho Sábio', text: 'HERÓIS! SOCORRO! DEU MUITO RUIM LÁ EM GAIA!!' },
      { type: 'EMOTE', actorId: 'player', emote: '!', durationMs: 550 },
      { type: 'DIALOGUE', speaker: 'Caelen Guardião', text: 'Velho Sábio?! O que você está fazendo subindo a escada da última masmorra do jogo?! E o que aconteceu em Gaia?!' },
      { type: 'CAMERA_SHAKE', intensity: 5, durationMs: 360 },
      { type: 'DIALOGUE', speaker: 'Velho Sábio', text: 'Gaia inteira foi completamente destruída pelas chamas do Caos! Casas em ruínas, céu coberto de cinzas... Não sobrou pedra sobre pedra enquanto vocês lutavam aqui!' },
      { type: 'DIALOGUE', speaker: 'Elira Alquimista', text: 'O que?! Gaia foi destruída?! Mas espera... se Chaos fugiu ferido para onde ele foi parar?!' },
      { type: 'CAMERA_PAN', targetX: 16, targetY: 14, durationMs: 500 },
      { type: 'VFX_EFFECT', kind: 'king_purple_shadow_on' },
      { type: 'MOVE_ACTOR', actorId: 'final_king_npc', path: [{ x: 16, y: 17 }, { x: 16, y: 16 }, { x: 16, y: 15 }, { x: 16, y: 14 }, { x: 16, y: 13 }, { x: 16, y: 12 }, { x: 17, y: 11 }, { x: 17, y: 10 }, { x: 17, y: 9 }, { x: 17, y: 8 }, { x: 16, y: 7 }, { x: 15, y: 7 }], stepMs: 135, dir: 1 },
      { type: 'CAMERA_PAN', targetX: 15, targetY: 8, durationMs: 450 },
      { type: 'DIALOGUE', speaker: 'Rei de Cornélia', text: 'Jovens heróis! Eu subi essas escadas às pressas pela ponte dimensional ao ouvir o templo desabar! Vocês estão bem?!' },
      { type: 'EMOTE', actorId: 'player', emote: 'sweat', durationMs: 550 },
      { type: 'DIALOGUE', speaker: 'Rowan Arqueiro', text: 'Majestade?! Que entrada mais conveniente vindo da escada! Espera... tem uma sombra roxa sinistra atrás do senhor!' },
      { type: 'CAMERA_SHAKE', intensity: 9, durationMs: 650 },
      { type: 'SFX', sfx: 'alert' },
      { type: 'EMOTE', actorId: 'final_king_npc', emote: '!', durationMs: 700 },
      { type: 'CAMERA_PAN', targetX: 15, targetY: 7, durationMs: 650 },
      { type: 'DIALOGUE', speaker: 'Chaos Supremo - Rei Possuído', text: 'HAHAHA! O receptáculo perfeito veio andando até mim! Enquanto lamentavam a destruição de Gaia, tomei o corpo do Rei de Cornélia! Agora enfrentem a forma absoluta do Caos!' },
      { type: 'CAMERA_RESET', durationMs: 550 },
      { type: 'DIALOGUE', speaker: 'Caelen Guardião', text: 'Ele possuiu o próprio Rei! Preparem todas as armas e magias, esta é a batalha final de verdade!' }
    ]
  },
  'gaia_sage_reunion': {
    id: 'gaia_sage_reunion',
    title: 'REENCONTRO EM GAIA',
    messages: [
      { speaker: 'Velho Sábio', text: 'Meus jovens heróis! Que alegria reencontrar vocês aqui em Gaia! Senti de longe o brilho dos quatro cristais elementais restaurados!' },
      { speaker: 'Caelen Guardião', text: 'Velho Sábio?! Você sumiu na Dungeon do Desafio jurando que nunca mais ia aparecer... e agora surge do nada no meio de Gaia?' },
      { speaker: 'Velho Sábio', text: 'Não há tempo para desconfianças! Agora que vocês reuniram os quatro cristais, falta apenas derrotar Chaos em sua ilha no noroeste.' },
      { speaker: 'Lyra Arcanista', text: '* Pensamento de Lyra: O único problema é que a Ilha de Chaos é cercada por mar aberto e um paredão de montanhas sem nenhuma entrada. Vamos nadar até lá? *' },
      { speaker: 'Velho Sábio', text: 'Hahaha! Não se preocupem! Eu tenho um barco ancorado bem perto da maré na costa noroeste que pode ajudar vocês a chegarem até a Ilha de Chaos!' },
      { speaker: 'Rowan Arqueiro', text: 'Um velho sábio aposentado de repente tem um barco particular esperando perto da maré? Esse roteiro nem disfarça mais as conveniências!' },
      { speaker: 'Elira Alquimista', text: 'Não vamos reclamar de carona grátis depois de atravessar quatro masmorras a pé! Vamos logo até a maré ver esse barco!' }
    ],
    steps: [
      { type: 'FACE_ACTOR', actorId: 'player', dir: 1 },
      { type: 'MOVE_ACTOR', actorId: 'gaia_sage_npc', path: [{ x: 19, y: 16 }, { x: 18, y: 16 }, { x: 17, y: 16 }, { x: 16, y: 16 }, { x: 16, y: 17 }], stepMs: 170, dir: 0 },
      { type: 'SFX', sfx: 'alert' },
      { type: 'EMOTE', actorId: 'gaia_sage_npc', emote: '!', durationMs: 650 },
      { type: 'DIALOGUE', speaker: 'Velho Sábio', text: 'Meus jovens heróis! Que alegria reencontrar vocês aqui em Gaia! Senti de longe o brilho dos quatro cristais elementais restaurados!' },
      { type: 'EMOTE', actorId: 'player', emote: 'sweat', durationMs: 600 },
      { type: 'DIALOGUE', speaker: 'Caelen Guardião', text: 'Velho Sábio?! Você sumiu na Dungeon do Desafio jurando que nunca mais ia aparecer... e agora surge do nada no meio de Gaia?' },
      { type: 'DIALOGUE', speaker: 'Velho Sábio', text: 'Não há tempo para desconfianças! Agora que vocês reuniram os quatro cristais, falta apenas derrotar Chaos em sua ilha no noroeste.' },
      { type: 'DIALOGUE', speaker: 'Lyra Arcanista', text: '* Pensamento de Lyra: O único problema é que a Ilha de Chaos é cercada por mar aberto e um paredão de montanhas sem nenhuma entrada. Vamos nadar até lá? *' },
      { type: 'EMOTE', actorId: 'gaia_sage_npc', emote: 'heart', durationMs: 650 },
      { type: 'SFX', sfx: 'confirm' },
      { type: 'DIALOGUE', speaker: 'Velho Sábio', text: 'Hahaha! Não se preocupem! Eu tenho um barco ancorado bem perto da maré na costa noroeste que pode ajudar vocês a chegarem até a Ilha de Chaos!' },
      { type: 'EMOTE', actorId: 'player', emote: '?', durationMs: 600 },
      { type: 'DIALOGUE', speaker: 'Rowan Arqueiro', text: 'Um velho sábio aposentado de repente tem um barco particular esperando perto da maré? Esse roteiro nem disfarça mais as conveniências!' },
      { type: 'DIALOGUE', speaker: 'Elira Alquimista', text: 'Não vamos reclamar de carona grátis depois de atravessar quatro masmorras a pé! Vamos logo até a maré ver esse barco!' }
    ]
  },
  'chaos_voyage_shore': {
    id: 'chaos_voyage_shore',
    title: 'O BARCO PERTO DA MARÉ',
    messages: [
      { speaker: 'Caelen Guardião', text: 'Então chegamos à beira da maré... E aquele ali balançando nas ondas é o famoso barco que vai nos levar até a Ilha de Chaos?' },
      { speaker: 'Velho Sábio', text: 'Sim! Pode parecer um barco simples de madeira, mas ele navega firme por estas águas até a ilha do santuário final.' },
      { speaker: 'Rowan Arqueiro', text: 'Olhando daqui perto da maré... a Ilha de Chaos lá no horizonte parece cercada por paredes gigantescas de montanhas por todos os lados. Onde exatamente a gente atraca?' },
      { speaker: 'Velho Sábio', text: 'Deixem os detalhes técnicos da navegação comigo! Subam todos a bordo antes que a maré mude!' },
      { speaker: 'Lyra Arcanista', text: '* Pensamento de Lyra: Ele nem respondeu como vai atravessar as montanhas... Tomara que esse barco saiba escalar pedra. *' }
    ],
    steps: [
      { type: 'WAIT', durationMs: 420 },
      { type: 'CAMERA_PAN', targetX: 31.5, targetY: 14, durationMs: 700 },
      { type: 'MOVE_ACTOR', actorId: 'player', path: [{ x: 33, y: 14 }, { x: 32, y: 14 }], stepMs: 200, dir: 2 },
      { type: 'FACE_ACTOR', actorId: 'chaos_shore_sage', dir: 0 },
      { type: 'EMOTE', actorId: 'player', emote: '...', durationMs: 600 },
      { type: 'DIALOGUE', speaker: 'Caelen Guardião', text: 'Então chegamos à beira da maré... E aquele ali balançando nas ondas é o famoso barco que vai nos levar até a Ilha de Chaos?' },
      { type: 'DIALOGUE', speaker: 'Velho Sábio', text: 'Sim! Pode parecer um barco simples de madeira, mas ele navega firme por estas águas até a ilha do santuário final.' },
      { type: 'EMOTE', actorId: 'player', emote: '?', durationMs: 600 },
      { type: 'DIALOGUE', speaker: 'Rowan Arqueiro', text: 'Olhando daqui perto da maré... a Ilha de Chaos lá no horizonte parece cercada por paredes gigantescas de montanhas por todos os lados. Onde exatamente a gente atraca?' },
      { type: 'DIALOGUE', speaker: 'Velho Sábio', text: 'Deixem os detalhes técnicos da navegação comigo! Subam todos a bordo antes que a maré mude!' },
      { type: 'SFX', sfx: 'confirm' },
      { type: 'DIALOGUE', speaker: 'Lyra Arcanista', text: '* Pensamento de Lyra: Ele nem respondeu como vai atravessar as montanhas... Tomara que esse barco saiba escalar pedra. *' }
    ]
  },
  'chaos_voyage_sea': {
    id: 'chaos_voyage_sea',
    title: 'NAVEGANDO RUMO A CHAOS',
    messages: [
      { speaker: 'Elira Alquimista', text: 'Até que a brisa do mar é agradável! O barco desliza rápido pelas ondas e nem deu enjoo... por enquanto.' },
      { speaker: 'Rowan Arqueiro', text: 'EI! FREIA ESSE BARCO! Não tem porto, não tem praia, não tem caverna... só tem uma parede sólida de montanhas bem na nossa frente!' },
      { speaker: 'Lyra Arcanista', text: 'Velho Sábio! Vamos bater de frente na rocha! É fisicamente impossível passar por essa muralha de montanhas!' },
      { speaker: 'Velho Sábio', text: 'Segurem-se firme na madeira e fechem os olhos por um instante! Deixem a magia antiga dos mares agir!' }
    ],
    steps: [
      { type: 'WAIT', durationMs: 420 },
      { type: 'FACE_ACTOR', actorId: 'player', dir: 2 },
      { type: 'MOVE_ACTOR', actorId: 'player', path: [{ x: 28, y: 14 }, { x: 27, y: 14 }, { x: 26, y: 14 }], stepMs: 260, dir: 2 },
      { type: 'DIALOGUE', speaker: 'Elira Alquimista', text: 'Até que a brisa do mar é agradável! O barco desliza rápido pelas ondas e nem deu enjoo... por enquanto.' },
      { type: 'MOVE_ACTOR', actorId: 'player', path: [{ x: 25, y: 14 }, { x: 24, y: 14 }, { x: 23, y: 14 }], stepMs: 250, dir: 2 },
      { type: 'CAMERA_PAN', targetX: 20.5, targetY: 14, durationMs: 750 },
      { type: 'SFX', sfx: 'alert' },
      { type: 'EMOTE', actorId: 'player', emote: '!', durationMs: 650 },
      { type: 'DIALOGUE', speaker: 'Rowan Arqueiro', text: 'EI! FREIA ESSE BARCO! Não tem porto, não tem praia, não tem caverna... só tem uma parede sólida de montanhas bem na nossa frente!' },
      { type: 'DIALOGUE', speaker: 'Lyra Arcanista', text: 'Velho Sábio! Vamos bater de frente na rocha! É fisicamente impossível passar por essa muralha de montanhas!' },
      { type: 'CAMERA_RESET', durationMs: 550 },
      { type: 'SFX', sfx: 'magic' },
      { type: 'CAMERA_SHAKE', intensity: 5, durationMs: 400 },
      { type: 'DIALOGUE', speaker: 'Velho Sábio', text: 'Segurem-se firme na madeira e fechem os olhos por um instante! Deixem a magia antiga dos mares agir!' }
    ]
  },
  'chaos_island_arrival': {
    id: 'chaos_island_arrival',
    title: 'EXTERIOR DO TEMPLO DO CAOS',
    messages: [
      { speaker: 'Caelen Guardião', text: 'Espera um segundo... Como viemos parar do lado de dentro da ilha?! Olhem atrás da gente!' },
      { speaker: 'Rowan Arqueiro', text: 'A gente literalmente acabou de atravessar paredes de montanhas sólidas que era totalmente impossível de passar de barco! Não tem rio, não tem túnel, não tem buraco nenhum!' },
      { speaker: 'Lyra Arcanista', text: '* Pensamento de Lyra: A física deste jogo desistiu de tentar explicar. Teleporte por corte de cena é oficialmente a magia mais forte de Eldória. *' },
      { speaker: 'Elira Alquimista', text: 'E pra completar o mistério, o Velho Sábio desapareceu de novo sem dar uma única explicação... Ao menos estamos bem na frente da entrada do Templo do Caos!' },
      { speaker: 'Caelen Guardião', text: 'Não vamos questionar o milagre do roteiro. Equipe pronta! O Templo do Caos nos espera logo à frente!' }
    ],
    steps: [
      { type: 'WAIT', durationMs: 420 },
      { type: 'MOVE_ACTOR', actorId: 'player', path: [{ x: 18, y: 14 }], stepMs: 220, dir: 2 },
      { type: 'EMOTE', actorId: 'player', emote: '?', durationMs: 650 },
      { type: 'FACE_ACTOR', actorId: 'player', dir: 3 },
      { type: 'CAMERA_PAN', targetX: 20.5, targetY: 14, durationMs: 800 },
      { type: 'WAIT', durationMs: 250 },
      { type: 'DIALOGUE', speaker: 'Caelen Guardião', text: 'Espera um segundo... Como viemos parar do lado de dentro da ilha?! Olhem atrás da gente!' },
      { type: 'CAMERA_RESET', durationMs: 650 },
      { type: 'EMOTE', actorId: 'player', emote: 'sweat', durationMs: 650 },
      { type: 'DIALOGUE', speaker: 'Rowan Arqueiro', text: 'A gente literalmente acabou de atravessar paredes de montanhas sólidas que era totalmente impossível de passar de barco! Não tem rio, não tem túnel, não tem buraco nenhum!' },
      { type: 'DIALOGUE', speaker: 'Lyra Arcanista', text: '* Pensamento de Lyra: A física deste jogo desistiu de tentar explicar. Teleporte por corte de cena é oficialmente a magia mais forte de Eldória. *' },
      { type: 'FACE_ACTOR', actorId: 'player', dir: 2 },
      { type: 'EMOTE', actorId: 'player', emote: '...', durationMs: 600 },
      { type: 'DIALOGUE', speaker: 'Elira Alquimista', text: 'E pra completar o mistério, o Velho Sábio desapareceu de novo sem dar uma única explicação... Ao menos estamos bem na frente da entrada do Templo do Caos!' },
      { type: 'DIALOGUE', speaker: 'Caelen Guardião', text: 'Não vamos questionar o milagre do roteiro. Equipe pronta! O Templo do Caos nos espera logo à frente!' }
    ]
  },
  'cornelia_ending_celebration': {
    id: 'cornelia_ending_celebration',
    title: 'O RETORNO A CORNÉLIA',
    messages: [
      { speaker: 'Rei de Cornélia', text: 'VIVA OS GUERREIROS DA LUZ! Chaos Supremo foi derrotado e os quatro cristais brilham em paz novamente!' },
      { speaker: 'Lord Aldus', text: 'Todo o povo de Cornélia, Pravoca e até da reconstruída Gaia agradece a coragem de vocês!' },
      { speaker: 'Velho Sábio', text: 'Derrotar o grande vilão bem depois do discurso dele aos 45 minutos do segundo tempo foi histórico! Obrigado por salvarem Eldória!' },
      { speaker: 'Mestra Elena', text: 'Os bardos já estão escrevendo crônicas eternas sobre a jornada de vocês por todas as masmorras!' },
      { speaker: 'Clara Menina', text: 'Obrigado por salvarem o mundo! Quando eu crescer quero bater em chefes finais igual vocês!' },
      { speaker: 'Caelen Guardião', text: 'Nós apenas fizemos o que precisava ser feito. Eldória agora está em boas mãos.' },
      { speaker: 'Lyra Arcanista', text: 'O equilíbrio retornou e não há mais nenhum cristal quebrado ou vilão dramático sobrando por aqui.' },
      { speaker: 'Rowan Arqueiro', text: 'Sem mais pontes bloqueadas, sem mais masmorras obrigatórias... Acho que nossa história por aqui terminou.' },
      { speaker: 'Elira Alquimista', text: 'Adeus a todos de Cornélia! Continuem cuidando bem do continente!' },
      { speaker: 'Rei de Cornélia', text: 'Uai... Esperem um pouco! Eles... simplesmente sumiram no ar?!' },
      { speaker: 'Velho Sábio', text: 'Eles foram embora e desapareceram misteriosamente sem deixar rastro!' },
      { speaker: 'Clara Menina', text: 'Para onde os heróis foram?! Ninguém nem conseguiu entregar o prêmio em moedas de ouro!' },
      { speaker: 'Sir Ronald', text: 'Deve ser o encerramento misterioso obrigatório de todo RPG clássico. Que eles encontrem paz onde quer que estejam!' }
    ],
    steps: [
      { type: 'WAIT', durationMs: 380 },
      { type: 'MOVE_ACTOR', actorId: 'player', path: [{ x: 16, y: 19 }, { x: 16, y: 18 }, { x: 16, y: 17 }, { x: 16, y: 16 }, { x: 16, y: 15 }, { x: 16, y: 14 }], stepMs: 185, dir: 1 },
      { type: 'SFX', sfx: 'fanfare' },
      { type: 'EMOTE', actorId: 'ending_king', emote: 'heart', durationMs: 650 },
      { type: 'EMOTE', actorId: 'ending_girl', emote: 'heart', durationMs: 650 },
      { type: 'DIALOGUE', speaker: 'Rei de Cornélia', text: 'VIVA OS GUERREIROS DA LUZ! Chaos Supremo foi derrotado e os quatro cristais brilham em paz novamente!' },
      { type: 'DIALOGUE', speaker: 'Lord Aldus', text: 'Todo o povo de Cornélia, Pravoca e até da reconstruída Gaia agradece a coragem de vocês!' },
      { type: 'EMOTE', actorId: 'ending_sage', emote: '!', durationMs: 600 },
      { type: 'DIALOGUE', speaker: 'Velho Sábio', text: 'Derrotar o grande vilão bem depois do discurso dele aos 45 minutos do segundo tempo foi histórico! Obrigado por salvarem Eldória!' },
      { type: 'DIALOGUE', speaker: 'Mestra Elena', text: 'Os bardos já estão escrevendo crônicas eternas sobre a jornada de vocês por todas as masmorras!' },
      { type: 'DIALOGUE', speaker: 'Clara Menina', text: 'Obrigado por salvarem o mundo! Quando eu crescer quero bater em chefes finais igual vocês!' },
      { type: 'DIALOGUE', speaker: 'Caelen Guardião', text: 'Nós apenas fizemos o que precisava ser feito. Eldória agora está em boas mãos.' },
      { type: 'DIALOGUE', speaker: 'Lyra Arcanista', text: 'O equilíbrio retornou e não há mais nenhum cristal quebrado ou vilão dramático sobrando por aqui.' },
      { type: 'DIALOGUE', speaker: 'Rowan Arqueiro', text: 'Sem mais pontes bloqueadas, sem mais masmorras obrigatórias... Acho que nossa história por aqui terminou.' },
      { type: 'DIALOGUE', speaker: 'Elira Alquimista', text: 'Adeus a todos de Cornélia! Continuem cuidando bem do continente!' },
      { type: 'FACE_ACTOR', actorId: 'player', dir: 0 },
      { type: 'MOVE_ACTOR', actorId: 'player', path: [{ x: 16, y: 15 }, { x: 16, y: 16 }, { x: 16, y: 17 }, { x: 16, y: 18 }, { x: 16, y: 20 }, { x: 16, y: 22 }, { x: 16, y: 24 }, { x: 16, y: 26 }], stepMs: 175, dir: 0 },
      { type: 'SFX', sfx: 'magic' },
      { type: 'WAIT', durationMs: 1350 },
      { type: 'CAMERA_PAN', targetX: 16, targetY: 14, durationMs: 750 },
      { type: 'EMOTE', actorId: 'ending_king', emote: '?', durationMs: 650 },
      { type: 'EMOTE', actorId: 'ending_sage', emote: '?', durationMs: 650 },
      { type: 'DIALOGUE', speaker: 'Rei de Cornélia', text: 'Uai... Esperem um pouco! Eles... simplesmente sumiram no ar?!' },
      { type: 'DIALOGUE', speaker: 'Velho Sábio', text: 'Eles foram embora e desapareceram misteriosamente sem deixar rastro!' },
      { type: 'EMOTE', actorId: 'ending_girl', emote: '!', durationMs: 600 },
      { type: 'DIALOGUE', speaker: 'Clara Menina', text: 'Para onde os heróis foram?! Ninguém nem conseguiu entregar o prêmio em moedas de ouro!' },
      { type: 'DIALOGUE', speaker: 'Sir Ronald', text: 'Deve ser o encerramento misterioso obrigatório de todo RPG clássico. Que eles encontrem paz onde quer que estejam!' }
    ]
  },
  'secret_rift_encounter': {
    id: 'secret_rift_encounter',
    title: 'A FENDA DA ANOMALIA DIMENSIONAL',
    messages: [
      { speaker: 'Mulher Misteriosa', text: 'Vocês caminharam através de corredores que nenhuma memória de Eldória deveria registrar.' },
      { speaker: 'Caelen Guardião', text: 'Espera... atravessamos um labirinto torto de matéria bizarra que não faz sentido nenhum só pra ouvir discurso poético no fim da ponte?!' },
      { speaker: 'Mulher Misteriosa', text: 'Este lugar é o que restou de uma possibilidade esquecida. Um mundo que nunca existirá e uma história que jamais teve início.' },
      { speaker: 'Mulher Misteriosa', text: 'Enquanto vocês lutavam contra o Chaos e seus quatro cristais, eu observava além da borda da realidade.' },
      { speaker: 'Lyra Arcanista', text: 'Observava? Ótimo, quer dizer que você assistiu a gente passar perrengue o jogo inteiro sem nem pagar um café ou uma poção!' },
      { speaker: 'Mulher Misteriosa', text: 'Sei que vocês superaram o destino que foi imposto sobre este continente. Mas além do destino... resta apenas a anomalia.' },
      { speaker: 'Rowan Arqueiro', text: 'Sem querer cortar o clima filosófico de outro mundo, mas estamos num RPG medieval e ela está literalmente segurando uma submetralhadora tática.' },
      { speaker: 'Mulher Misteriosa', text: 'Não busco vingança nem tronos de ouro. Apenas desejo testar se a determinação de vocês pode romper aquilo que nem a criação conseguiu conceber.' },
      { speaker: 'Elira Alquimista', text: 'Nenhum livro de magia ou alquimia explica arma automática no meio de uma masmorra secreta... mas já viemos até aqui, em guarda!' },
      { speaker: 'Mulher Misteriosa', text: 'Venham, guerreiros da luz. Mostrem-me do que a existência de vocês é capaz.' }
    ],
    steps: [
      { type: 'CAMERA_PAN', targetX: 12, targetY: 5, durationMs: 700 },
      { type: 'MOVE_ACTOR', actorId: 'player', path: [{ x: 12, y: 8 }, { x: 12, y: 7 }], stepMs: 220, dir: 1 },
      { type: 'WAIT', durationMs: 250 },
      { type: 'EMOTE', actorId: 'boss_secret_rift', emote: '...', durationMs: 500 },
      { type: 'WAIT', durationMs: 200 },
      { type: 'FACE_ACTOR', actorId: 'boss_secret_rift', dir: 2 },
      { type: 'WAIT', durationMs: 180 },
      { type: 'FACE_ACTOR', actorId: 'boss_secret_rift', dir: 0 },
      { type: 'SFX', sfx: 'alert' },
      { type: 'EMOTE', actorId: 'player', emote: '!', durationMs: 550 },
      { type: 'DIALOGUE', speaker: 'Mulher Misteriosa', text: 'Vocês caminharam através de corredores que nenhuma memória de Eldória deveria registrar.' },
      { type: 'DIALOGUE', speaker: 'Caelen Guardião', text: 'Espera... atravessamos um labirinto torto de matéria bizarra que não faz sentido nenhum só pra ouvir discurso poético no fim da ponte?!' },
      { type: 'DIALOGUE', speaker: 'Mulher Misteriosa', text: 'Este lugar é o que restou de uma possibilidade esquecida. Um mundo que nunca existirá e uma história que jamais teve início.' },
      { type: 'DIALOGUE', speaker: 'Mulher Misteriosa', text: 'Enquanto vocês lutavam contra o Chaos e seus quatro cristais, eu observava além da borda da realidade.' },
      { type: 'DIALOGUE', speaker: 'Lyra Arcanista', text: 'Observava? Ótimo, quer dizer que você assistiu a gente passar perrengue o jogo inteiro sem nem pagar um café ou uma poção!' },
      { type: 'DIALOGUE', speaker: 'Mulher Misteriosa', text: 'Sei que vocês superaram o destino que foi imposto sobre este continente. Mas além do destino... resta apenas a anomalia.' },
      { type: 'DIALOGUE', speaker: 'Rowan Arqueiro', text: 'Sem querer cortar o clima filosófico de outro mundo, mas estamos num RPG medieval e ela está literalmente segurando uma submetralhadora tática.' },
      { type: 'DIALOGUE', speaker: 'Mulher Misteriosa', text: 'Não busco vingança nem tronos de ouro. Apenas desejo testar se a determinação de vocês pode romper aquilo que nem a criação conseguiu conceber.' },
      { type: 'DIALOGUE', speaker: 'Elira Alquimista', text: 'Nenhum livro de magia ou alquimia explica arma automática no meio de uma masmorra secreta... mas já viemos até aqui, em guarda!' },
      { type: 'DIALOGUE', speaker: 'Mulher Misteriosa', text: 'Venham, guerreiros da luz. Mostrem-me do que a existência de vocês é capaz.' }
    ]
  },
  'secret_rift_victory': {
    id: 'secret_rift_victory',
    title: 'O ECO DO QUE NUNCA EXISTIRÁ',
    messages: [
      { speaker: 'Mulher Misteriosa', text: 'Impressionante... Vocês conseguiram superar até mesmo a anomalia que desafia a própria realidade.' },
      { speaker: 'Caelen Guardião', text: 'Sua força é inacreditável... Quem era você, no fim de tudo?' },
      { speaker: 'Mulher Misteriosa', text: 'Apenas um eco do que nunca existirá. Mas hoje, vocês provaram que a luz deste mundo pode alcançar qualquer horizonte.' },
      { speaker: 'Rowan Arqueiro', text: 'Ela está desaparecendo em partículas de luz e poeira dimensional...' },
      { speaker: 'Lyra Arcanista', text: 'A fenda está se estabilizando. O nosso mundo está verdadeiramente a salvo agora.' },
      { speaker: 'Elira Alquimista', text: 'Vamos voltar para Cornélia. O continente de Eldória finalmente alcançou a paz completa.' },
      { speaker: 'Mulher Misteriosa', text: 'Sigam em frente, heróis de Eldória. Que as lendas de vocês ecoem por toda a eternidade.' }
    ],
    steps: [
      { type: 'WAIT', durationMs: 300 },
      { type: 'DIALOGUE', speaker: 'Mulher Misteriosa', text: 'Impressionante... Vocês conseguiram superar até mesmo a anomalia que desafia a própria realidade.' },
      { type: 'DIALOGUE', speaker: 'Caelen Guardião', text: 'Sua força é inacreditável... Quem era você, no fim de tudo?' },
      { type: 'DIALOGUE', speaker: 'Mulher Misteriosa', text: 'Apenas um eco do que nunca existirá. Mas hoje, vocês provaram que a luz deste mundo pode alcançar qualquer horizonte.' },
      { type: 'SFX', sfx: 'magic' },
      { type: 'VFX_EFFECT', kind: 'cosmic_dust_dissolve', x: 12, y: 4, durationMs: 2600 },
      { type: 'WAIT', durationMs: 650 },
      { type: 'EMOTE', actorId: 'player', emote: '!', durationMs: 650 },
      { type: 'DIALOGUE', speaker: 'Rowan Arqueiro', text: 'Ela está desaparecendo em partículas de luz e poeira dimensional...' },
      { type: 'DIALOGUE', speaker: 'Lyra Arcanista', text: 'A fenda está se estabilizando. O nosso mundo está verdadeiramente a salvo agora.' },
      { type: 'DIALOGUE', speaker: 'Elira Alquimista', text: 'Vamos voltar para Cornélia. O continente de Eldória finalmente alcançou a paz completa.' },
      { type: 'DIALOGUE', speaker: 'Mulher Misteriosa', text: 'Sigam em frente, heróis de Eldória. Que as lendas de vocês ecoem por toda a eternidade.' },
      { type: 'VFX_EFFECT', kind: 'hide_boss_actor' }
    ]
  },
  'cornelia_lifye_recruit': {
    id: 'cornelia_lifye_recruit',
    title: 'PÃO DE MEL E ANOMALIAS',
    messages: [
      { speaker: 'Rowan Arqueiro', text: 'Ei... gente... aquela ali do lado da barraca não é a mulher apocalíptica da Fenda Secreta?!' },
      { speaker: 'Caelen Guardião', text: 'Em guarda! Ela está... mastigando um pão de mel gigantesco?!' },
      { speaker: 'Mulher Misteriosa', text: 'Nhoc nhoc... Oi pessoal. Querem um pedaço? Esse padeiro de Cornélia é bom demais!' },
      { speaker: 'Lyra Arcanista', text: 'Peraí... você não acabou de desaparecer em poeira cósmica falando frases dramáticas sobre o destino?' },
      { speaker: 'Mulher Misteriosa', text: 'Pois é, eu segui demais o manual de chefe secreto. Doeu até a garganta de falar tão sério.' },
      { speaker: 'Elira Alquimista', text: 'Espera... ela literalmente tem o mesmo humor duvidoso da nossa equipe!' },
      { speaker: 'Mulher Misteriosa', text: 'Falando sério por um segundo: eu precisava saber se vocês aguentariam o tranco sem ajuda. E vocês passaram no teste com sobra.' },
      { speaker: 'Caelen Guardião', text: 'Uau... ela realmente sabe a hora de ficar séria.' },
      { speaker: 'Lifye', text: 'Enfim, acabou o momento profundo. Sou a Lifye! Já que o mundo tá cheio de festa e eu estou sem nada melhor pra fazer, vou entrar no grupo!' },
      { speaker: 'Rowan Arqueiro', text: 'Espera, você simplesmente se convidou pra equipe com a boca cheia de pão?' },
      { speaker: 'Lifye', text: 'Claro! Além disso, alguém precisa vigiar se esse pão não vai acabar. Partiu aventura!' },
      { speaker: 'Narrador', text: 'Lifye entrou na equipe! Nova campanha solo de Lifye desbloqueada no menu inicial!' }
    ],
    steps: [
      { type: 'WAIT', durationMs: 250 },
      { type: 'EMOTE', actorId: 'player', emote: '!', durationMs: 650 },
      { type: 'DIALOGUE', speaker: 'Rowan Arqueiro', text: 'Ei... gente... aquela ali do lado da barraca não é a mulher apocalíptica da Fenda Secreta?!' },
      { type: 'DIALOGUE', speaker: 'Caelen Guardião', text: 'Em guarda! Ela está... mastigando um pão de mel gigantesco?!' },
      { type: 'SFX', sfx: 'alert' },
      { type: 'DIALOGUE', speaker: 'Mulher Misteriosa', text: 'Nhoc nhoc... Oi pessoal. Querem um pedaço? Esse padeiro de Cornélia é bom demais!' },
      { type: 'EMOTE', actorId: 'player', emote: '?', durationMs: 650 },
      { type: 'DIALOGUE', speaker: 'Lyra Arcanista', text: 'Peraí... você não acabou de desaparecer em poeira cósmica falando frases dramáticas sobre o destino?' },
      { type: 'DIALOGUE', speaker: 'Mulher Misteriosa', text: 'Pois é, eu segui demais o manual de chefe secreto. Doeu até a garganta de falar tão sério.' },
      { type: 'DIALOGUE', speaker: 'Elira Alquimista', text: 'Espera... ela literalmente tem o mesmo humor duvidoso da nossa equipe!' },
      { type: 'SFX', sfx: 'confirm' },
      { type: 'DIALOGUE', speaker: 'Mulher Misteriosa', text: 'Falando sério por um segundo: eu precisava saber se vocês aguentariam o tranco sem ajuda. E vocês passaram no teste com sobra.' },
      { type: 'DIALOGUE', speaker: 'Caelen Guardião', text: 'Uau... ela realmente sabe a hora de ficar séria.' },
      { type: 'SFX', sfx: 'levelup' },
      { type: 'DIALOGUE', speaker: 'Lifye', text: 'Enfim, acabou o momento profundo. Sou a Lifye! Já que o mundo tá cheio de festa e eu estou sem nada melhor pra fazer, vou entrar no grupo!' },
      { type: 'DIALOGUE', speaker: 'Rowan Arqueiro', text: 'Espera, você simplesmente se convidou pra equipe com a boca cheia de pão?' },
      { type: 'DIALOGUE', speaker: 'Lifye', text: 'Claro! Além disso, alguém precisa vigiar se esse pão não vai acabar. Partiu aventura!' },
      { type: 'SFX', sfx: 'fanfare' },
      { type: 'DIALOGUE', speaker: 'Narrador', text: 'Lifye entrou na equipe! Nova campanha solo de Lifye desbloqueada no menu inicial!' }
    ]
  },
  'lifye_chaos_empty': {
    id: 'lifye_chaos_empty',
    title: 'TEMPLO DO CAOS VAZIO',
    messages: [
      { speaker: 'Lifye', text: '... Ué? Cadê o chefe final? O altar e o trono de Chaos estão completamente vazios!' },
      { speaker: 'Lifye', text: 'Não tem monstros, não tem arauto e não tem nenhum deus da destruição aqui!' },
      { speaker: 'Lifye', text: 'Essa masmorra inteira está deserta... Melhor voltar para a Cidade de Gaia e investigar o que está acontecendo.' }
    ],
    steps: [
      { type: 'CAMERA_PAN', targetX: 15, targetY: 6, durationMs: 700 },
      { type: 'WAIT', durationMs: 300 },
      { type: 'EMOTE', actorId: 'player', emote: '?', durationMs: 650 },
      { type: 'DIALOGUE', speaker: 'Lifye', text: '... Ué? Cadê o chefe final? O altar e o trono de Chaos estão completamente vazios!' },
      { type: 'DIALOGUE', speaker: 'Lifye', text: 'Não tem monstros, não tem arauto e não tem nenhum deus da destruição aqui!' },
      { type: 'DIALOGUE', speaker: 'Lifye', text: 'Essa masmorra inteira está deserta... Melhor voltar para a Cidade de Gaia e investigar o que está acontecendo.' }
    ]
  },
  'lifye_secret_rift_7heroes': {
    id: 'lifye_secret_rift_7heroes',
    title: 'PAPÉIS INVERTIDOS NA FENDA',
    messages: [
      { speaker: 'Caelen - Cavaleiro Sagrado', text: 'Parada aí mesmo! Nenhum vilão passará por esta fenda!' },
      { speaker: 'Lifye', text: '... Peraí. Essa linha do tempo tá errada!' },
      { speaker: 'Lifye', text: 'O que os sete heróis lendários estão fazendo amontoados no meio de uma fenda secreta sem sentido?!' },
      { speaker: 'Rowan - Ninja das Sombras', text: 'A gente que pergunta! Você era pra ser o chefe secreto apelão desse lugar!' },
      { speaker: 'Lyra - Maga Negra Superior', text: 'Como foi que VOCÊ virou a protagonista andando com submetralhadoras por Eldória enquanto nós sete fomos jogados aqui como chefes?!' },
      { speaker: 'Elira - Maga Branca Superior', text: 'O roteiro desse jogo já não fazia sentido antes... mas agora perdeu qualquer noção de ordem temporal!' },
      { speaker: 'Doran - Guerreiro de Ferro', text: 'Papéis invertidos ou não, nosso dever é proteger esta fenda! Sete heróis contra uma!' },
      { speaker: 'Lifye', text: 'Sete contra um? Perfeito. Mais alvos para as minhas submetralhadoras e meus raios!' },
      { speaker: 'Caelen - Cavaleiro Sagrado', text: 'Heróis de Eldória, em posição de combate!' }
    ],
    steps: [
      { type: 'CAMERA_PAN', targetX: 12, targetY: 5, durationMs: 650 },
      { type: 'WAIT', durationMs: 250 },
      { type: 'DIALOGUE', speaker: 'Caelen - Cavaleiro Sagrado', text: 'Parada aí mesmo! Nenhum vilão passará por esta fenda!' },
      { type: 'EMOTE', actorId: 'player', emote: '?', durationMs: 600 },
      { type: 'DIALOGUE', speaker: 'Lifye', text: '... Peraí. Essa linha do tempo tá errada!' },
      { type: 'DIALOGUE', speaker: 'Lifye', text: 'O que os sete heróis lendários estão fazendo amontoados no meio de uma fenda secreta sem sentido?!' },
      { type: 'DIALOGUE', speaker: 'Rowan - Ninja das Sombras', text: 'A gente que pergunta! Você era pra ser o chefe secreto apelão desse lugar!' },
      { type: 'DIALOGUE', speaker: 'Lyra - Maga Negra Superior', text: 'Como foi que VOCÊ virou a protagonista andando com submetralhadoras por Eldória enquanto nós sete fomos jogados aqui como chefes?!' },
      { type: 'DIALOGUE', speaker: 'Elira - Maga Branca Superior', text: 'O roteiro desse jogo já não fazia sentido antes... mas agora perdeu qualquer noção de ordem temporal!' },
      { type: 'DIALOGUE', speaker: 'Doran - Guerreiro de Ferro', text: 'Papéis invertidos ou não, nosso dever é proteger esta fenda! Sete heróis contra uma!' },
      { type: 'DIALOGUE', speaker: 'Lifye', text: 'Sete contra um? Perfeito. Mais alvos para as minhas submetralhadoras e meus raios!' },
      { type: 'DIALOGUE', speaker: 'Caelen - Cavaleiro Sagrado', text: 'Heróis de Eldória, em posição de combate!' }
    ]
  },
  'lifye_secret_rift_victory': {
    id: 'lifye_secret_rift_victory',
    title: 'VITÓRIA CONTRA OS SETE HERÓIS',
    messages: [
      { speaker: 'Caelen - Cavaleiro Sagrado', text: 'Inacreditável... Ela derrotou todos os sete heróis de Eldória de uma vez só!' },
      { speaker: 'Rowan - Ninja das Sombras', text: 'Eu avisei que duas submetralhadoras num RPG medieval era apelação demais!' },
      { speaker: 'Lyra - Maga Negra Superior', text: 'E assim termina a linha do tempo mais maluca da história deste jogo.' },
      { speaker: 'Elira - Maga Branca Superior', text: 'Pelo menos ninguém precisou enfrentar o Chaos dessa vez...' },
      { speaker: 'Lifye', text: 'Bom trabalho, pessoal. Agora posso guardar minhas armas e encerrar o jogo.' },
      { speaker: 'Narrador', text: 'Parabéns! Campanha zerada com sucesso no Modo Lifye!' }
    ],
    steps: [
      { type: 'WAIT', durationMs: 300 },
      { type: 'DIALOGUE', speaker: 'Caelen - Cavaleiro Sagrado', text: 'Inacreditável... Ela derrotou todos os sete heróis de Eldória de uma vez só!' },
      { type: 'DIALOGUE', speaker: 'Rowan - Ninja das Sombras', text: 'Eu avisei que duas submetralhadoras num RPG medieval era apelação demais!' },
      { type: 'DIALOGUE', speaker: 'Lyra - Maga Negra Superior', text: 'E assim termina a linha do tempo mais maluca da história deste jogo.' },
      { type: 'DIALOGUE', speaker: 'Elira - Maga Branca Superior', text: 'Pelo menos ninguém precisou enfrentar o Chaos dessa vez...' },
      { type: 'DIALOGUE', speaker: 'Lifye', text: 'Bom trabalho, pessoal. Agora posso guardar minhas armas e encerrar o jogo.' },
      { type: 'SFX', sfx: 'fanfare' },
      { type: 'EMOTE', actorId: 'player', emote: '!', durationMs: 700 },
      { type: 'DIALOGUE', speaker: 'Narrador', text: 'Parabéns! Campanha zerada com sucesso no Modo Lifye!' }
    ]
  }
};

export const getAreaIndexFromMapId = (mapId: MapId): number => {
  if (mapId.includes('FINAL')) return 6;
  if (mapId.includes('AR')) return 5;
  if (mapId.includes('AGUA')) return 4;
  if (mapId.includes('FOGO')) return 3;
  if (mapId.includes('TERRA')) return 2;
  if (mapId.includes('DESAFIO') || mapId.includes('PASSAGEM')) return 1;
  return 0;
};

export const generateCombatEnemies = (
  mapId: MapId,
  _playerParty: { stats: { vel: number } }[],
  isBoss: boolean = false,
  customBoss?: Enemy
): Enemy[] => {
  const areaIdx = getAreaIndexFromMapId(mapId);

  if (isBoss) {
    const rawBoss = customBoss || GET_DUNGEON_BOSS(mapId);
    if (rawBoss?.id?.startsWith('secret_hero_') || (mapId === 'SECRET_RIFT' && customBoss?.id?.startsWith('secret_hero_'))) {
      return SECRET_RIFT_HEROES.map(h => ({
        ...h,
        stats: { ...h.stats },
        weapon: { ...h.weapon },
        heldItems: rollEnemyHeldItems(
          [
            { itemId: 'hi_pocao', name: 'Hi-Poção', chance: 1.0 },
            { itemId: 'eter', name: 'Éter', chance: 0.85 },
            { itemId: 'elixir', name: 'Elixir', chance: 0.50 },
          ],
          false,
          'secret_hero'
        ),
      }));
    }
    if (rawBoss?.id === 'boss_secret_rift' || rawBoss?.type === 'boss_secret_rift') {
      return [
        {
          ...rawBoss,
          isBoss: true,
          isMiniBoss: false,
          enemyType: 'boss_secret_rift',
          type: 'boss_secret_rift',
          stats: { ...rawBoss.stats },
          heldItems: [],
          goldReward: 0,
          expReward: 0,
          equipmentDrops: [],
        },
      ];
    }
    const isMini = rawBoss.id.startsWith('mini_boss_') || (rawBoss as any).isMiniBoss || false;
    const bossEquip = rollEnemyEquipment(rawBoss.type, rawBoss.stats, areaIdx, true);
    const tplDrops = ENEMY_TEMPLATES[rawBoss.type]?.drops || ENEMY_TEMPLATES.boss.drops;
    const bossWeapon = rawBoss.weapon || bossEquip.weapon;
    const bossEquipment = rawBoss.equipment || bossEquip.equipment;
    const bossShield = rawBoss.shield || bossEquip.shield;
    const bossArmor = rawBoss.armor || bossEquip.armor;
    const bossHelmet = rawBoss.helmet || bossEquip.helmet;
    const hasCustomGear = Boolean(rawBoss.equipment || rawBoss.shield || rawBoss.armor || rawBoss.helmet);
    const bossStats = hasCustomGear
      ? applyEquipmentToEnemy(
          rawBoss.stats,
          {
            weapon: bossWeapon,
            weaponItem: bossEquipment?.rHand || null,
            shield: bossShield || bossEquipment?.lHand || null,
            armor: bossArmor || bossEquipment?.body || null,
            helmet: bossHelmet || bossEquipment?.head || null,
          },
          { isCappedEndgameBoss: areaIdx >= 2, preserveExactVitals: true, isBoss: true }
        )
      : bossEquip.modifiedStats;

    const bossToSpawn: Enemy = {
      ...rawBoss,
      isBoss: true,
      isMiniBoss: isMini,
      enemyType: rawBoss.type,
      type: rawBoss.type,
      stats: {
        ...bossStats,
        hp: Math.max(rawBoss.stats.hp, bossStats.hp),
        maxHp: Math.max(rawBoss.stats.maxHp, bossStats.maxHp),
      },
      weapon: bossWeapon,
      equipment: bossEquipment,
      shield: bossShield,
      armor: bossArmor,
      helmet: bossHelmet,
      heldItems: rawBoss.heldItems
        ? rawBoss.heldItems.map(hi => ({ ...hi }))
        : rollEnemyHeldItems(tplDrops, true, rawBoss.type),
      equipmentDrops: [...(rawBoss.equipmentDrops || []), ...bossEquip.equipmentDrops],
    };

    // Bosses and Mini Bosses are distinct, imposing solo encounters with no minions or generic copies
    return [bossToSpawn];
  }

  const area = AREA_MODIFIERS[mapId] || AREA_MODIFIERS.OVERWORLD;
  if (isDungeonBossFloor(mapId) || isDungeonMiniBossFloor(mapId) || area.maxEnemies <= 0 || area.allowedTypes.length === 0) {
    return [];
  }
  const count = Math.floor(Math.random() * (area.maxEnemies - area.minEnemies + 1)) + area.minEnemies;
  if (count <= 0) {
    return [];
  }
  const result: Enemy[] = [];

  const roleTitles = ['Alfa', 'Bruto', 'Ágil', 'Veterano', 'Feroz'];

  for (let i = 0; i < count; i++) {
    // Random encounters can never spawn boss or mini boss entities
    const filteredAllowed = area.allowedTypes.filter(t => !t.startsWith('boss') && !t.startsWith('mini_boss') && t !== 'boss');
    const safeAllowed = filteredAllowed.length > 0 ? filteredAllowed : (['orc', 'elemental'] as EnemyType[]);
    const type = safeAllowed[Math.floor(Math.random() * safeAllowed.length)];
    const template = ENEMY_TEMPLATES[type] || ENEMY_TEMPLATES.orc;

    const areaMult = area.expMult;
    // Velocidade escala naturalmente com a regiao e atributos do inimigo, nunca com o nivel do jogador
    const areaVelScale = Math.min(1.65, Math.max(0.85, areaMult * 0.90));
    const individualVar = 0.88 + Math.random() * 0.30;
    const isSpecialVariant = Math.random() < 0.35;

    let finalVel: number;
    let finalBatPwr: number;
    let finalVigor: number;
    let finalHp: number;
    let finalDef: number;
    let finalMagDef: number;
    let finalMBlock: number;
    let finalMagPwr: number;
    let nameSuffix: string;

    if (isSpecialVariant) {
      const specialType = Math.random();
      if (specialType < 0.5) {
        finalVel = Math.max(5, Math.round((template.stats.vel || 6) * areaVelScale * 1.15));
        finalBatPwr = Math.round(template.stats.batPwr * areaMult * 1.12);
        finalVigor = Math.round(template.stats.vigor * areaMult * 1.12);
        finalHp = Math.round(template.stats.hp * areaMult * 1.08);
        finalDef = Math.round(template.stats.def * areaMult * 1.05);
        finalMagDef = Math.round(template.stats.magDef * areaMult * 1.05);
        finalMBlock = Math.min(28, Math.round(template.stats.mBlock * 1.15));
        finalMagPwr = Math.round(template.stats.magPwr * areaMult * 1.12);
        nameSuffix = 'Ágil';
      } else {
        finalVel = Math.max(4, Math.round((template.stats.vel || 6) * areaVelScale * 0.95));
        finalBatPwr = Math.round(template.stats.batPwr * areaMult * 1.18);
        finalVigor = Math.round(template.stats.vigor * areaMult * 1.18);
        finalHp = Math.round(template.stats.hp * areaMult * 1.25);
        finalDef = Math.round(template.stats.def * areaMult * 1.15);
        finalMagDef = Math.round(template.stats.magDef * areaMult * 1.15);
        finalMBlock = Math.min(30, Math.round(template.stats.mBlock * 1.20));
        finalMagPwr = Math.round(template.stats.magPwr * areaMult * 1.18);
        nameSuffix = 'Veterano';
      }
    } else {
      finalVel = Math.max(4, Math.round((template.stats.vel || 6) * areaVelScale * individualVar));
      finalBatPwr = Math.max(10, Math.round(template.stats.batPwr * areaMult * individualVar));
      finalVigor = Math.max(1, Math.round(template.stats.vigor * areaMult * individualVar));
      finalHp = Math.max(15, Math.round(template.stats.hp * areaMult * individualVar));
      finalDef = Math.max(1, Math.round(template.stats.def * areaMult * individualVar));
      finalMagDef = Math.max(1, Math.round(template.stats.magDef * areaMult * individualVar));
      finalMBlock = Math.min(35, Math.max(3, Math.round(template.stats.mBlock * individualVar)));
      finalMagPwr = Math.max(1, Math.round(template.stats.magPwr * areaMult * individualVar));
      nameSuffix = roleTitles[i % roleTitles.length];
    }

    const baseStats: EntityStats = {
      hp: finalHp,
      maxHp: finalHp,
      mp: template.stats.mp,
      maxMp: template.stats.maxMp,
      sp: 0,
      maxSp: 100,
      batPwr: finalBatPwr,
      def: finalDef,
      magDef: finalMagDef,
      mBlock: finalMBlock,
      vel: finalVel,
      vigor: finalVigor,
      magPwr: finalMagPwr,
      mov: template.stats.mov,
      for: finalVigor,
      int: finalMagPwr
    };

    const equipRoll = rollEnemyEquipment(type, baseStats, areaIdx, false);
    const heldItems = rollEnemyHeldItems(template.drops, false, type);
    const enemyName = equipRoll.bonusTitle ? `${template.name} ${equipRoll.bonusTitle} ${String.fromCharCode(65 + i)}` : `${template.name} ${nameSuffix} ${String.fromCharCode(65 + i)}`;

    result.push({
      id: `enemy_${Date.now()}_${i}`,
      name: enemyName,
      x: 0,
      y: 0,
      type,
      enemyType: type,
      isBoss: false,
      isMiniBoss: false,
      stats: equipRoll.modifiedStats,
      weapon: equipRoll.weapon || template.weapon,
      emoji: '',
      equipment: equipRoll.equipment,
      shield: equipRoll.shield,
      armor: equipRoll.armor,
      helmet: equipRoll.helmet,
      heldItems,
      equipmentDrops: equipRoll.equipmentDrops,
      goldReward: Math.round(template.gold * area.goldMult * individualVar),
      expReward: Math.round(template.baseExp * area.expMult * individualVar)
    });
  }

  return result;
};

export const isLifyeModePlayer = (p?: { lifyeMode?: boolean; storyFlags?: Record<string, boolean>; party?: { heroClass: string }[] } | null): boolean => {
  if (!p) return false;
  return Boolean(
    p.lifyeMode ||
    p.storyFlags?.['lifye_mode'] ||
    (p.party?.length === 1 && (p.party?.[0]?.heroClass === 'Lifye' || p.party?.[0]?.heroClass === 'Lifye Despertada'))
  );
};

export const canAccessSecretRift = (p?: {
  winCondition?: boolean;
  lifyeMode?: boolean;
  storyFlags?: Record<string, boolean>;
  party?: { heroClass: string }[];
} | null): boolean => {
  if (!p) return false;
  if (isLifyeModePlayer(p)) {
    return Boolean(
      p.storyFlags?.['lifye_chaos_empty_seen'] ||
      p.storyFlags?.['lifye_chaos_room_entered'] ||
      p.winCondition ||
      p.storyFlags?.['win_condition'] ||
      p.storyFlags?.['game_cleared']
    );
  }
  return Boolean(
    p.winCondition ||
    p.storyFlags?.['win_condition'] ||
    p.storyFlags?.['game_cleared']
  );
};
