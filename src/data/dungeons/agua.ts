import { MapTile } from '../../types';
import { WEAPONS } from '../items';
import { DungeonArea } from './types';

// SANTUARIO SUBMERSO (Agua): Cavernas Oceanicas e Tuneis Submersos de 6 Andares
// Arquitetura assimetrica com tuneis de pedra submersos cercados por agua profunda animada, pilares abissais, atalhos e camaras ocultas

const floor1MapRaw: string[] = [
  "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM",
  "MMMMM...W.X.W...~~~~~~....W....MMM",
  "MMM.............BBBBBB.........MMM",
  "MM..W...........~~~~~~...MM..>.MMM",
  "MM.....~~B~~~......W.....MM.....MM",
  "MMM..X.~~B~~~..W.........MM..X..MM",
  "MMMMM..~~B~~~..................MMM",
  "MM.....~~B~~~..MM..~~B~~~..W....MM",
  "MM..W..........MM..~~B~~~.......MM",
  "MM.............MM..~~B~~~.......MM",
  "MM..~~~~~~B~~~.W...........~~B~.MM",
  "MM..~~~~~~B~~~.............~~B~.MM",
  "MM..~~~~~~B~~~..W...W......~~B~.MM",
  "MM..X.............W...MM........MM",
  "MMM.......MMMM........MM........MM",
  "MMMM..W...MMMM............~~~~..MM",
  "MM..............~~B~~~....~~B~..MM",
  "MM...~~~~B~~~...~~B~~~....~~B~..MM",
  "MM...~~~~B~~~...~~B~~~..W.......MM",
  "MM..<.........W.........MMMM....MM",
  "MMMMMM....MMMMM......MMMMMMMMMMMMM",
  "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM"
];

const floor2MapRaw: string[] = [
  "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM",
  "MMMM......W.......MMMMMMMMMMMMMMMM",
  "MM.<.............~~~~~~.....W...MM",
  "MM....W...MM.....BBBBBB..X......MM",
  "MMM.......MM.....~~~~~~.........MM",
  "MMMM...........W................MM",
  "MM....~~B~~~.....MMMM..~~B~~~...MM",
  "MM..~~~~B~~~~....MMMM..~~B~~~...MM",
  "MM..~~~~B~~~~....W.....~~B~~~...MM",
  "MM..~~~~B~~~~...................MM",
  "MM.............~~~~~~..MM.......MM",
  "MM..W..........BBBBBB..MM..~~B~.MM",
  "MM.X...~~B~~~..~~~~~~......~~B~.MM",
  "MMM....~~B~~~..............~~B~.MM",
  "MMMM...~~B~~~..~~B~~~..W........MM",
  "MM.............~~B~~~.....MMMM..MM",
  "MM..W..~~~~~~..~~B~~~.....MMMM..MM",
  "MM.....~~~~~~..........W........MM",
  "MM.....BBBBBB.............MM....MM",
  "MM.....~~~~~~..W..........MM.>..MM",
  "MMMMM.......MMMMM.....MMMMMMM..MMM",
  "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM"
];

const floor3MapRaw: string[] = [
  "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM",
  "MMMMM....X..W...~~~~~~....W....MMM",
  "MMM.............BBBBBB.......>.MMM",
  "MM..W.~~B~~~....~~~~~~...MM.....MM",
  "MM....~~B~~~..W..........MM..X..MM",
  "MMM...~~B~~~....................MM",
  "MMMM..........MM..~~B~~~..W.....MM",
  "MM........W...MM..~~B~~~.....MMMMM",
  "MM..~~~~~~........~~B~~~........MM",
  "MM..BBBBBB....W...........~~B~..MM",
  "MM..~~~~~~.MM.............~~B~..MM",
  "MM.....W...MM.............~~B~..MM",
  "MM.............~~B~~~...........MM",
  "MM..~~B~~~..W..~~B~~~...W.......MM",
  "MM..~~B~~~.....~~B~~~......MM...MM",
  "MM..~~B~~~.............X...MM...MM",
  "MM............~~~~~~.W..........MM",
  "MM..X...~~~~...BBBB.............MM",
  "MM......BBBB..~~~~~~............MM",
  "MM.<....~~~~MMMM................MM",
  "MMMMMMM....MMMMMM.....MMMMMMMMMMMM",
  "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM"
];

const floor4MapRaw: string[] = [
  "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM",
  "MMMM......W....~~~~~~.....W....MMM",
  "MM.<...........BBBBBB...........MM",
  "MM...W..MMMM...~~~~~~...........MM",
  "MMM.....MMMM..X........~~B~~~.X.MM",
  "MMMM...........W.......~~B~~~...MM",
  "MM....~~B~~~..~~~~~~...~~B~~~...MM",
  "MM..W.~~B~~~..BBBBBB............MM",
  "MM....~~B~~~..~~~~~~........W...MM",
  "MM....................MM........MM",
  "MM..~~~~~~....W.......MM........MM",
  "MM..BBBBBB..~~~~B~~~......~~B~..MM",
  "MM..~~~~~~..~~~~B~~~..W...~~B~..MM",
  "MM......W...~~~~B~~~......~~B~..MM",
  "MM..MM..........................MM",
  "MM..MM..........~~~~~~..........MM",
  "MM......~~B~~~..BBBBBB..W..MMMM.MM",
  "MM..~~~~~~B~~~..~~~~~~.....MMMM.MM",
  "MM..~~~~~~B~~~......W...........MM",
  "MM..............MM..........>...MM",
  "MMMMM.....MMMM..MMMMMM....MMMMMMMM",
  "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM"
];

const floor5MapRaw: string[] = [
  "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM",
  "MMMMM....W......~~~~~~...X..W..MMM",
  "MMM...X.........BBBBBB..........MM",
  "MM.......~~B~...~~~~~~...MM.....MM",
  "MM...W...~~B~......W.....MM..W..MM",
  "MMM..............................M",
  "MMMM.....~~B~~~..W...~~B~~~.....MM",
  "MM...MM..~~B~~~......~~B~~~..MM.MM",
  "MM...MM..........W...........MM.MM",
  "MM..~~~~~~...W........W...~~~~~.MM",
  "MM..BBBBBB.......@@.......BBBBB.<M",
  "MM..~~~~~~.......@@.......~~~~~.MM",
  "MM...MM..........W...........MM.MM",
  "MM...MM..~~B~~~..W...~~B~~~..MM.MM",
  "MMM......~~B~~~......~~B~~~.....MM",
  "MMMM..W......................W..MM",
  "MM.......~~B~......W.....~~B~...MM",
  "MM...X...~~B~..~~~~~~....~~B~.X.MM",
  "MM.............BBBBBB...........MM",
  "MM.>..W........~~~~~~.......W...MM",
  "MMMMMMM....MMMMMMMMMMMMMMMM..MMMMM",
  "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM"
];

const floor6MapRaw: string[] = [
  "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM",
  "MMMMMMM...................MMMMMMMM",
  "MMMM~~~~~~..X.~~BB~~.X...~~~~~MMMM",
  "MMM~~~~..W....~~BB~~.....W...~~~MM",
  "MM~~~.........~~BB~~..........~~MM",
  "MM~~~..~~~~~~........~~~~~~...~~MM",
  "MM~~~..~~...W........W...~~...~~MM",
  "MM.....~~................~~.....MM",
  "MM~BB~~~~....W......W....~~~~BB~MM",
  "MM~BB~~~~.......@@.......~~~~BB~MM",
  "MM~BB~~~~.......@@.......~~~~BB~MM",
  "MM~BB~~~~....W......W....~~~~BB~MM",
  "MM.....~~................~~.....MM",
  "MM~~~..~~...W........W...~~...~~MM",
  "MM~~~..~~~~~~........~~~~~~...~~MM",
  "MM~~~......~~~~~BB~~~~~.......~~MM",
  "MM~~~..W...~~~~~BB~~~~~...W...~~MM",
  "MMM~~~~...X~~~~~BB~~~~~X...~~~~MMM",
  "MMMM~~~~~~..............~~~~~~MMMM",
  "MMMMMMM~~~~......<.....~~~~MMMMMMM",
  "MMMMMMMMMMM............MMMMMMMMMMM",
  "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM"
];

export const dungeonAgua: DungeonArea = {
  id: 'DUNGEON_AGUA',
  name: 'Santuário Submerso',
  subtitle: 'Cavernas Oceânicas e Túneis Abissais',
  theme: 'agua',
  entranceFloorId: 'DUNGEON_AGUA_1',
  entranceSpawn: { x: 5, y: 19 },
  floors: [
    {
      id: 'DUNGEON_AGUA_1',
      floorNumber: 1,
      name: 'Santuário Submerso - Andar B1',
      subtitle: 'Subsolo 1 - Túneis Iniciais sob o Oceano',
      map: floor1MapRaw.map(row => row.split('') as MapTile[]),
      stairs: [
        {
          tile: '>',
          fromX: 29,
          fromY: 3,
          targetMapId: 'DUNGEON_AGUA_2',
          targetX: 4,
          targetY: 2,
          sound: 'stairs'
        },
        {
          tile: '<',
          fromX: 4,
          fromY: 19,
          targetMapId: 'OVERWORLD',
          targetX: 68,
          targetY: 130,
          sound: 'door'
        }
      ],
      chests: {
        'DUNGEON_AGUA_1_10_1': { type: 'item', itemId: 'hi_pocao', name: 'Hi-Poção das Marés' },
        'DUNGEON_AGUA_1_5_5': { type: 'gold', gold: 500, name: '500 Moedas Submersas' },
        'DUNGEON_AGUA_1_29_5': { type: 'item', itemId: 'eter', name: 'Éter Abissal' },
        'DUNGEON_AGUA_1_4_13': { type: 'gold', gold: 500, name: '500 Moedas Submersas' }
      },
      encounters: {
        expMult: 1.5,
        goldMult: 1.35,
        minEnemies: 3,
        maxEnemies: 5,
        allowedTypes: ['serpente_mar', 'medusa', 'pirata_fantasma']
      }
    },
    {
      id: 'DUNGEON_AGUA_2',
      floorNumber: 2,
      name: 'Santuário Submerso - Andar B2',
      subtitle: 'Subsolo 2 - Rede de Túneis e Galerias Submarinas',
      map: floor2MapRaw.map(row => row.split('') as MapTile[]),
      stairs: [
        {
          tile: '<',
          fromX: 3,
          fromY: 2,
          targetMapId: 'DUNGEON_AGUA_1',
          targetX: 28,
          targetY: 3,
          sound: 'stairs'
        },
        {
          tile: '>',
          fromX: 29,
          fromY: 19,
          targetMapId: 'DUNGEON_AGUA_3',
          targetX: 4,
          targetY: 19,
          sound: 'stairs'
        }
      ],
      chests: {
        'DUNGEON_AGUA_2_25_3': { type: 'item', itemId: 'eter', name: 'Éter Cristalino' },
        'DUNGEON_AGUA_2_3_12': { type: 'gold', gold: 600, name: '600 Moedas do Aqueduto' }
      },
      encounters: {
        expMult: 1.6,
        goldMult: 1.4,
        minEnemies: 3,
        maxEnemies: 5,
        allowedTypes: ['medusa', 'pirata_fantasma', 'serpente_mar']
      }
    },
    {
      id: 'DUNGEON_AGUA_3',
      floorNumber: 3,
      name: 'Santuário Submerso - Andar B3',
      subtitle: 'Subsolo 3 - Câmara dos Corais e Túneis Profundos',
      map: floor3MapRaw.map(row => row.split('') as MapTile[]),
      stairs: [
        {
          tile: '<',
          fromX: 3,
          fromY: 19,
          targetMapId: 'DUNGEON_AGUA_2',
          targetX: 28,
          targetY: 19,
          sound: 'stairs'
        },
        {
          tile: '>',
          fromX: 29,
          fromY: 2,
          targetMapId: 'DUNGEON_AGUA_4',
          targetX: 4,
          targetY: 2,
          sound: 'stairs'
        }
      ],
      chests: {
        'DUNGEON_AGUA_3_9_1': { type: 'item', itemId: 'hi_pocao', name: 'Hi-Poção' },
        'DUNGEON_AGUA_3_29_4': { type: 'weapon', weaponId: 'cajado_anciao', name: 'Cajado de Corais Ancestrais' },
        'DUNGEON_AGUA_3_23_15': { type: 'gold', gold: 650, name: '650 Moedas de Coral' },
        'DUNGEON_AGUA_3_4_17': { type: 'item', itemId: 'fenix', name: 'Pena de Fênix Marinha' }
      },
      encounters: {
        expMult: 1.7,
        goldMult: 1.45,
        minEnemies: 3,
        maxEnemies: 5,
        allowedTypes: ['pirata_fantasma', 'serpente_mar', 'medusa']
      }
    },
    {
      id: 'DUNGEON_AGUA_4',
      floorNumber: 4,
      name: 'Santuário Submerso - Andar B4',
      subtitle: 'Subsolo 4 - Reservatórios Abissais e Atalhos',
      map: floor4MapRaw.map(row => row.split('') as MapTile[]),
      stairs: [
        {
          tile: '<',
          fromX: 3,
          fromY: 2,
          targetMapId: 'DUNGEON_AGUA_3',
          targetX: 28,
          targetY: 2,
          sound: 'stairs'
        },
        {
          tile: '>',
          fromX: 28,
          fromY: 19,
          targetMapId: 'DUNGEON_AGUA_5',
          targetX: 31,
          targetY: 10,
          sound: 'stairs'
        }
      ],
      chests: {
        'DUNGEON_AGUA_4_14_4': { type: 'item', itemId: 'elixir', name: 'Elixir Oceânico' },
        'DUNGEON_AGUA_4_30_4': { type: 'gold', gold: 750, name: '750 Moedas do Abismo' }
      },
      encounters: {
        expMult: 1.75,
        goldMult: 1.5,
        minEnemies: 3,
        maxEnemies: 5,
        allowedTypes: ['serpente_mar', 'medusa', 'pirata_fantasma']
      }
    },
    {
      id: 'DUNGEON_AGUA_5',
      floorNumber: 5,
      name: 'Santuário Submerso - Andar B5',
      subtitle: 'Subsolo 5 - Fosso Abissal e Câmara da Sirene',
      map: floor5MapRaw.map(row => row.split('') as MapTile[]),
      stairs: [
        {
          tile: '<',
          fromX: 32,
          fromY: 10,
          targetMapId: 'DUNGEON_AGUA_4',
          targetX: 27,
          targetY: 19,
          sound: 'stairs'
        },
        {
          tile: '>',
          fromX: 3,
          fromY: 19,
          targetMapId: 'DUNGEON_AGUA_6',
          targetX: 16,
          targetY: 18,
          sound: 'stairs'
        }
      ],
      chests: {
        'DUNGEON_AGUA_5_25_1': { type: 'item', itemId: 'eter', name: 'Éter Abissal Puro' },
        'DUNGEON_AGUA_5_6_2': { type: 'weapon', weaponId: 'espada_flamejante', name: 'Lâmina das Profundezas' },
        'DUNGEON_AGUA_5_5_17': { type: 'gold', gold: 800, name: '800 Moedas das Sereias' },
        'DUNGEON_AGUA_5_30_17': { type: 'item', itemId: 'elixir', name: 'Elixir dos Oceanos' }
      },
      encounters: {
        expMult: 1.8,
        goldMult: 1.55,
        minEnemies: 0,
        maxEnemies: 0,
        allowedTypes: []
      },
      isMiniBossFloor: true,
      miniBoss: {
        id: 'mini_boss_agua',
        name: 'Sirene do Abismo',
        x: 17,
        y: 10,
        type: 'mini_boss_agua',
        isMiniBoss: true,
        stats: { hp: 5600, maxHp: 5600, mp: 180, maxMp: 180, sp: 0, maxSp: 100, batPwr: 68, def: 26, magDef: 34, mBlock: 16, vel: 17, vigor: 40, magPwr: 72, mov: 3, for: 40, int: 72 },
        weapon: WEAPONS.cajado_anciao,
        emoji: '',
        goldReward: 1500,
        expReward: 1700
      }
    },
    {
      id: 'DUNGEON_AGUA_6',
      floorNumber: 6,
      name: 'Santuário Submerso - Andar B6',
      subtitle: 'Subsolo 6 - Fissura Abissal e Trono de Kraken',
      map: floor6MapRaw.map(row => row.split('') as MapTile[]),
      stairs: [
        {
          tile: '<',
          fromX: 17,
          fromY: 19,
          targetMapId: 'DUNGEON_AGUA_5',
          targetX: 4,
          targetY: 19,
          sound: 'stairs'
        }
      ],
      chests: {
        'DUNGEON_AGUA_6_12_2': { type: 'item', itemId: 'fenix', name: 'Pena de Fênix Abissal' },
        'DUNGEON_AGUA_6_21_2': { type: 'weapon', weaponId: 'cajado_anciao', name: 'Tridente Ancestral de Kraken' },
        'DUNGEON_AGUA_6_10_17': { type: 'gold', gold: 1000, name: '1000 Moedas de Kraken' },
        'DUNGEON_AGUA_6_23_17': { type: 'item', itemId: 'elixir', name: 'Elixir da Fossa Oceânica' }
      },
      encounters: {
        expMult: 2.0,
        goldMult: 1.7,
        minEnemies: 0,
        maxEnemies: 0,
        allowedTypes: []
      },
      isBossFloor: true,
      boss: {
        id: 'boss_agua',
        name: 'Kraken das Profundezas',
        x: 16,
        y: 9,
        type: 'boss_agua',
        isBoss: true,
        stats: { hp: 7800, maxHp: 7800, mp: 260, maxMp: 260, sp: 0, maxSp: 100, batPwr: 84, def: 32, magDef: 34, mBlock: 18, vel: 19, vigor: 48, magPwr: 78, mov: 3, for: 48, int: 78 },
        weapon: WEAPONS.cajado_anciao,
        emoji: '',
        goldReward: 2200,
        expReward: 2500
      }
    }
  ]
};
