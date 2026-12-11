import { MapTile } from '../../types';
import { DungeonArea } from './types';

// DUNGEON PASSAGEM: Caverna dos Renegados
// Caverna longa de 2 andares conectando o Litoral de Pravoca (122, 60) ao Planalto da Cidadela dos Desafios (78, 63)
// Repleta de Bandidos e Cavaleiros Renegados

const floor1MapRaw: string[] = [
  "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM",
  "MM.......................................MMMMMMMMMMMMMMMMMMM",
  "MM.>..W.....MMMMMMMM....W....X...........MMMMM....W.....X.MM",
  "MM..........MMMM............W............MMMMM............MM",
  "MMMM..MMMM..MMMM..W...~~~~B~~~~....W..............MMMM....MM",
  "MMMM..MMMM........W...~~~~B~~~~..........MMMM.....MMMM....MM",
  "MM~~~~B~~~~~..MMMM....~~~~B~~~~..MMMM....MMMM..W..........MM",
  "MM~~~~B~~~~~..MMMM...............MMMM..........W..MMMM....MM",
  "MM..........W......W..MMMM..W.........~~~~B~~~~...MMMM....MM",
  "MM..X..MMMM........W..MMMM.......W....~~~~B~~~~...........MM",
  "MMMM...MMMM...~~~~B~~~~.....MMMM......~~~~B~~~~..MMMM...X.MM",
  "MMMM..........~~~~B~~~~.....MMMM.................MMMM.....MM",
  "MM....MMMM....~~~~B~~~~..W...........MMMM...W..........MMMMM",
  "MM....MMMM...............W....X......MMMM...W....MMMM..MMMMM",
  "MM..W......W....MMMM....~~~~B~~~~................MMMM.....MM",
  "MM..............MMMM....~~~~B~~~~....MMMM...W.............MM",
  "MM..X....MMMM...........~~~~B~~~~....MMMM...........W.....MM",
  "MM.......MMMM....W...........W..................W......<..MM",
  "MMMMM............W......MMMMMMMMM.........................MM",
  "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM"
];

const floor2MapRaw: string[] = [
  "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM",
  "MMMM..X.......................................MMMMM.......MM",
  "MM.>.....W....MMMMMM....W.....~~~~B~~~~.......MMMMM...X...MM",
  "MM............MMMMMM..........~~~~B~~~~..W................MM",
  "MMMM..MMMM..................W.~~~~B~~~~..W...MMMMM..MMMM..MM",
  "MMMM..MMMM....W....MMMM.......MMMM...........MMMMM..MMMM..MM",
  "MM.......~~~~B~~~~.MMMM..X....MMMM....W...................MM",
  "MM..W....~~~~B~~~~....................W..~~~~B~~~~..MMMM..MM",
  "MM.......~~~~B~~~~.....MMMM...MMMM.......~~~~B~~~~..MMMM..MM",
  "MM..MMMM.........MMMM..MMMM...MMMM..W....~~~~B~~~~........MM",
  "MM..MMMM...X.....MMMM...............W..............W...X..MM",
  "MM...............W.....~~~~B~~~~....MMMM....MMMM..........MM",
  "MMMM..MMMM..W..........~~~~B~~~~....MMMM....MMMM...W......MM",
  "MMMM..MMMM.......MMMM..~~~~B~~~~.......................MMMMM",
  "MM..........W....MMMM..........W......MMMM...~~~~B~~~~.MMMMM",
  "MM..X..W....W.........MMMM.....W......MMMM...~~~~B~~~~....MM",
  "MM...............X....MMMM...................~~~~B~~~~....MM",
  "MMMM....MMMM...................W......................<...MM",
  "MMMM....MMMM....W.....MMMMM..........W....MMMM............MM",
  "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM"
];

export interface CaveGuardDef {
  id: string;
  floorId: 'DUNGEON_PASSAGEM_1' | 'DUNGEON_PASSAGEM_2';
  name: string;
  x: number;
  y: number;
  type: 'bandido' | 'cavaleiro_renegado';
}

export const PASSAGEM_CAVE_GUARDS: CaveGuardDef[] = [];

export const dungeonPassagem: DungeonArea = {
  id: 'DUNGEON_PASSAGEM',
  name: 'Caverna dos Renegados',
  subtitle: 'Passagem Subterranea para a Cidadela',
  theme: 'passagem',
  entranceFloorId: 'DUNGEON_PASSAGEM_1',
  entranceSpawn: { x: 54, y: 17 },
  floors: [
    {
      id: 'DUNGEON_PASSAGEM_1',
      floorNumber: 1,
      name: 'Caverna dos Renegados - Tunel Leste',
      subtitle: 'Trecho 1 - Passagem Subterranea',
      map: floor1MapRaw.map(row => row.split('') as MapTile[]),
      stairs: [
        {
          tile: '<',
          fromX: 55,
          fromY: 17,
          targetMapId: 'OVERWORLD',
          targetX: 122,
          targetY: 61,
          sound: 'door'
        },
        {
          tile: '>',
          fromX: 3,
          fromY: 2,
          targetMapId: 'DUNGEON_PASSAGEM_2',
          targetX: 53,
          targetY: 17,
          sound: 'stairs'
        }
      ],
      chests: {
        'DUNGEON_PASSAGEM_1_29_2': { type: 'item', itemId: 'hi_pocao', name: 'Hi-Pocao dos Bandidos' },
        'DUNGEON_PASSAGEM_1_56_2': { type: 'gold', gold: 240, name: '240 Moedas Escondidas' },
        'DUNGEON_PASSAGEM_1_4_9': { type: 'item', itemId: 'antidoto', name: 'Erva Antidoto do Tunel' },
        'DUNGEON_PASSAGEM_1_56_10': { type: 'item', itemId: 'eter', name: 'Eter dos Contrabandistas' },
        'DUNGEON_PASSAGEM_1_30_13': { type: 'gold', gold: 280, name: '280 Moedas do Esconderijo' },
        'DUNGEON_PASSAGEM_1_4_16': { type: 'weapon', weaponId: 'espada_ferro', name: 'Espada de Ferro Pilhada' }
      },
      encounters: {
        expMult: 1.28,
        goldMult: 1.24,
        minEnemies: 3,
        maxEnemies: 5,
        allowedTypes: ['bandido', 'cavaleiro_renegado']
      }
    },
    {
      id: 'DUNGEON_PASSAGEM_2',
      floorNumber: 2,
      name: 'Caverna dos Renegados - Covil Profundo',
      subtitle: 'Trecho 2 - Galeria da Passagem',
      map: floor2MapRaw.map(row => row.split('') as MapTile[]),
      stairs: [
        {
          tile: '<',
          fromX: 54,
          fromY: 17,
          targetMapId: 'DUNGEON_PASSAGEM_1',
          targetX: 4,
          targetY: 2,
          sound: 'stairs'
        },
        {
          tile: '>',
          fromX: 3,
          fromY: 2,
          targetMapId: 'OVERWORLD',
          targetX: 78,
          targetY: 62,
          sound: 'door'
        }
      ],
      chests: {
        'DUNGEON_PASSAGEM_2_6_1': { type: 'item', itemId: 'hi_pocao', name: 'Hi-Pocao da Vigia Oeste' },
        'DUNGEON_PASSAGEM_2_54_2': { type: 'gold', gold: 320, name: '320 Moedas dos Renegados' },
        'DUNGEON_PASSAGEM_2_25_6': { type: 'item', itemId: 'elixir', name: 'Elixir Roubado' },
        'DUNGEON_PASSAGEM_2_11_10': { type: 'item', itemId: 'eter', name: 'Eter da Passagem' },
        'DUNGEON_PASSAGEM_2_55_10': { type: 'item', itemId: 'fenix', name: 'Pluma de Fenix Oculta' },
        'DUNGEON_PASSAGEM_2_4_15': { type: 'gold', gold: 350, name: '350 Moedas do Cofre Renegado' },
        'DUNGEON_PASSAGEM_2_17_16': { type: 'weapon', weaponId: 'espada_aco', name: 'Lamina dos Renegados' }
      },
      encounters: {
        expMult: 1.32,
        goldMult: 1.28,
        minEnemies: 3,
        maxEnemies: 5,
        allowedTypes: ['bandido', 'cavaleiro_renegado']
      }
    }
  ]
};
