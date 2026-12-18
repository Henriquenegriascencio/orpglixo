import { MapTile } from '../../types';
import { WEAPONS } from '../items';
import { DungeonArea } from './types';

// MONTE GULG (Fogo): Vulcao Ardente e Caldeira Subterranea
// 4 andares distintos com crateras organicas, tuneis de obsidiana, ilhas no magma e pontes de basalto

const floor1MapRaw: string[] = [
  "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM",
  "MMMMM.....W......MMMMMMMMMMMMMMMMM",
  "MMM..W.....W........M......MMMMMMM",
  "MM.X.W.....W..MMMM..M...W.....>.MM",
  "MM....W.......MMMM......W..W....MM",
  "MMM..MMMM..M......MMMM..W.......MM",
  "MM~~.MMMM..MM.....MMMM.....MM..MMM",
  "M~~~.~~~~..M~~~B~~~~~~..M..MM..MMM",
  "M~~~.~~~~..~~~~B~~~~~~~.M.......MM",
  "M~~..~~~~..~~~~B~~~~~~~.MM...W..MM",
  "M~~.X.~~~..~~~...~~~~~~.MM......MM",
  "M~~...BBB..~~~.X.~~~~~~....MM...MM",
  "M~~.W.~~~..~~~...~~~~~~.MM.MM...MM",
  "MMM...~~~..~~~B~~~~~~~~.MM.....MMM",
  "MMMM.......~~~.~~~~~~~~....W..X.MM",
  "MMMMM..W......~~~~~~~~..MM.....MMM",
  "MMMM..........MMMMM.....MM..W..MMM",
  "MMM....W..M...MMMMM..W.........MMM",
  "MM........M.........MMM..W.....MMM",
  "MM..<.....MM...W....MMMM.......MMM",
  "MMMMMM....MMMMM......MMMMM...MMMMM",
  "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM"
];

const floor2MapRaw: string[] = [
  "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM",
  "MMMM........MMMMMMMMMMMMMMMMMMMM",
  "MM.<....W.......~~~~~~~~....MMMM",
  "MM...........~~.~~~~~~~~..X...MM",
  "MMM..MM......~~.~~~~~~~~..W...MM",
  "MMM..MM..~~~~~~.BBBBBBBB......MM",
  "MM~~.MM..~~~~~~.~~~~~~~~..~~~~MM",
  "M~~~.....~~~~~~.....~~~~..~~~~MM",
  "M~~~~~~~B~~~~~~..W..~~~~..~~~~MM",
  "M~~~~~~~B~~~~~~.....BBBB......MM",
  "M~~.......~~~~~..W..~~~~..W...MM",
  "M~~..W....~~~~~.....~~~~..X...MM",
  "M~~.......~~~~~~~B~~~~~~......MM",
  "M~~.X..W..~~~~~~~B~~~~~~..~~~~MM",
  "M~~~......~~~~~~~B~~~~~~..~~~~MM",
  "M~~~~~~~~~..~~........~~..~~~~MM",
  "MM~~~~~~~~..~~..W.....~~~~~~~~MM",
  "MM~~~.......~~......~~~~....MMMM",
  "MM~~~..W............BBBB.....MMM",
  "MM~~~.....MMMM..~~~~~~~~..W..MMM",
  "MM...X....MMMM..~~~~~~~~..>..MMM",
  "MMMM......MMMMM.......~~~....MMM",
  "MMMMMMMMMMMMMMMMMMM....MMMMMMMMM",
  "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM"
];

const floor3MapRaw: string[] = [
  "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM",
  "MMMMMMM....MMMMM.....MMMMMMMMMMMMM",
  "MMMM..W....MMMM..W.X.W..MMMMMMMMMM",
  "MMM........~~~..........M.....MMMM",
  "MM..W..X...BBB.....W........>.MMMM",
  "MM........~~~~~~~..MM.........MMMM",
  "MMM..MM...~~~~.....MM...W..MM..MMM",
  "MMM..MM....~~~B~~~......M..MM..MMM",
  "MM~~.......~~~B~~~......M......MMM",
  "M~~~..W....~~.....~~...W.MM..W..MM",
  "M~~~.......BB.@@..BB............MM",
  "M~~~..W....~~.....~~...W..MM....MM",
  "MM~~.......~~~B~~~........MM....MM",
  "MMM..MM....~~~B~~~..MMMM........MM",
  "MMM..MM....~~~B~~~..MMMM..W..W..MM",
  "MM........~~~~...~~~~......M....MM",
  "MM..MMMM..~~~~...~~~~...M..M.X..MM",
  "MM..MMMM..~~~~...~~~~...M.......MM",
  "MM<.......~~~~~B~~~~~...MMMM...MMM",
  "MMMM......~~~~.X.~~~~......MMMMMMM",
  "MMMMMMM...~~~~~~~~~~~......MMMMMMM",
  "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM"
];

const floor4MapRaw: string[] = [
  "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMM",
  "MMMMMMM~~~~~~~~~~~~~~~~MMMMMMM",
  "MMMMM~~~~~~........~~~~~~MMMMM",
  "MMM~~~~..W..........W..~~~~MMM",
  "MM~~~..X....W....W....X..~~~MM",
  "MM~~~..W..............W..~~~MM",
  "M~~~~......W......W......~~~~M",
  "M~~~~.........@@.........~~~~M",
  "M~~~~..W..............W..~~~~M",
  "M~...~~~..............~~~...~M",
  "M~.X.BBB..............BBB.X.~M",
  "M~...~~~...W......W...~~~...~M",
  "MM~~~~...MMMM....MMMM...~~~~MM",
  "MM~~~~~..MMMM....MMMM..~~~~~MM",
  "MMM~~~~~~~~~~~BB~~~~~~~~~~~MMM",
  "MMM~~~~~~~~~~~BB~~~~~~~~~~~MMM",
  "MMM~~~~~~~~~~~BB~~~~~~~~~~~MMM",
  "MM~~~~..................~~~~MM",
  "MMM~~~~..W..........W..~~~~MMM",
  "MM~~..........WW..........~~MM",
  "MM<....W..............W.....MM",
  "MMMM........MMMMMM........MMMM",
  "MMMMMMM....MMMMMMMMM....MMMMMM",
  "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMM"
];

export const dungeonFogo: DungeonArea = {
  id: 'DUNGEON_FOGO',
  name: 'Monte Gulg',
  subtitle: 'Caldeira Vulcânica Ardente',
  theme: 'fogo',
  entranceFloorId: 'DUNGEON_FOGO_1',
  entranceSpawn: { x: 5, y: 19 },
  floors: [
    {
      id: 'DUNGEON_FOGO_1',
      floorNumber: 1,
      name: 'Monte Gulg - Borda da Cratera B1',
      subtitle: 'Subsolo 1 - Túneis de Obsidiana e Fendas Ardentes',
      map: floor1MapRaw.map(row => row.split('') as MapTile[]),
      stairs: [
        {
          tile: '>',
          fromX: 30,
          fromY: 3,
          targetMapId: 'DUNGEON_FOGO_2',
          targetX: 4,
          targetY: 2,
          sound: 'stairs'
        },
        {
          tile: '<',
          fromX: 4,
          fromY: 19,
          targetMapId: 'OVERWORLD',
          targetX: 138,
          targetY: 98,
          sound: 'door'
        }
      ],
      chests: {
        'DUNGEON_FOGO_1_3_3': { type: 'item', itemId: 'hi_pocao', name: 'Hi-Poção Térmica de Gulg' },
        'DUNGEON_FOGO_1_4_10': { type: 'item', itemId: 'eter', name: 'Éter Vulcânico' },
        'DUNGEON_FOGO_1_15_11': { type: 'gold', gold: 420, name: '420 Moedas da Caldeira' },
        'DUNGEON_FOGO_1_30_14': { type: 'item', itemId: 'super_pocao', name: 'Super Poção de Basalto' }
      },
      encounters: {
        expMult: 1.4,
        goldMult: 1.3,
        minEnemies: 3,
        maxEnemies: 4,
        allowedTypes: ['salamandra', 'dragao_lava', 'elemental_fogo']
      }
    },
    {
      id: 'DUNGEON_FOGO_2',
      floorNumber: 2,
      name: 'Monte Gulg - Ilhas do Magma B2',
      subtitle: 'Subsolo 2 - Arquipélago Incandescente e Pontes',
      map: floor2MapRaw.map(row => row.split('') as MapTile[]),
      stairs: [
        {
          tile: '<',
          fromX: 3,
          fromY: 2,
          targetMapId: 'DUNGEON_FOGO_1',
          targetX: 29,
          targetY: 3,
          sound: 'stairs'
        },
        {
          tile: '>',
          fromX: 26,
          fromY: 20,
          targetMapId: 'DUNGEON_FOGO_3',
          targetX: 3,
          targetY: 18,
          sound: 'stairs'
        }
      ],
      chests: {
        'DUNGEON_FOGO_2_26_3': { type: 'item', itemId: 'fenix', name: 'Pluma de Fênix Flamejante' },
        'DUNGEON_FOGO_2_26_11': { type: 'gold', gold: 500, name: '500 Moedas Incandescentes' },
        'DUNGEON_FOGO_2_4_13': { type: 'weapon', weaponId: 'cajado_arcano', name: 'Cajado Arcano das Brasas' },
        'DUNGEON_FOGO_2_5_20': { type: 'item', itemId: 'hi_pocao', name: 'Hi-Poção das Cinzas' }
      },
      encounters: {
        expMult: 1.5,
        goldMult: 1.35,
        minEnemies: 3,
        maxEnemies: 5,
        allowedTypes: ['dragao_lava', 'elemental_fogo', 'salamandra']
      }
    },
    {
      id: 'DUNGEON_FOGO_3',
      floorNumber: 3,
      name: 'Monte Gulg - Caldeira Central B3',
      subtitle: 'Subsolo 3 - Arena do Lorde do Magma e Fissuras',
      map: floor3MapRaw.map(row => row.split('') as MapTile[]),
      stairs: [
        {
          tile: '<',
          fromX: 2,
          fromY: 18,
          targetMapId: 'DUNGEON_FOGO_2',
          targetX: 25,
          targetY: 20,
          sound: 'stairs'
        },
        {
          tile: '>',
          fromX: 28,
          fromY: 4,
          targetMapId: 'DUNGEON_FOGO_4',
          targetX: 3,
          targetY: 20,
          sound: 'stairs'
        }
      ],
      chests: {
        'DUNGEON_FOGO_3_19_2': { type: 'gold', gold: 600, name: '600 Moedas Vulcânicas' },
        'DUNGEON_FOGO_3_7_4': { type: 'item', itemId: 'elixir', name: 'Elixir das Brasas' },
        'DUNGEON_FOGO_3_29_16': { type: 'weapon', weaponId: 'arco_elfico', name: 'Cetro Arcano de Obsidiana' },
        'DUNGEON_FOGO_3_15_19': { type: 'item', itemId: 'eter', name: 'Éter Ígneo' }
      },
      encounters: {
        expMult: 1.6,
        goldMult: 1.4,
        minEnemies: 0,
        maxEnemies: 0,
        allowedTypes: []
      },
      isMiniBossFloor: true,
      miniBoss: {
        id: 'mini_boss_fogo',
        name: 'Lorde do Magma',
        x: 14,
        y: 10,
        type: 'mini_boss_fogo',
        isMiniBoss: true,
        stats: { hp: 4500, maxHp: 4500, mp: 140, maxMp: 140, sp: 0, maxSp: 100, batPwr: 70, def: 30, magDef: 26, mBlock: 14, vel: 16, vigor: 44, magPwr: 50, mov: 3, for: 44, int: 50 },
        weapon: WEAPONS.espada_flamejante,
        emoji: '',
        goldReward: 1100,
        expReward: 1250
      }
    },
    {
      id: 'DUNGEON_FOGO_4',
      floorNumber: 4,
      name: 'Monte Gulg - Santuário de Marilith B4',
      subtitle: 'Subsolo 4 - Núcleo Ardente e Altar do Cristal',
      map: floor4MapRaw.map(row => row.split('') as MapTile[]),
      stairs: [
        {
          tile: '<',
          fromX: 2,
          fromY: 20,
          targetMapId: 'DUNGEON_FOGO_3',
          targetX: 27,
          targetY: 4,
          sound: 'stairs'
        }
      ],
      chests: {
        'DUNGEON_FOGO_4_7_4': { type: 'weapon', weaponId: 'espada_flamejante', name: 'Lâmina Flamejante de Marilith' },
        'DUNGEON_FOGO_4_22_4': { type: 'item', itemId: 'elixir', name: 'Elixir de Fogo Sagrado' },
        'DUNGEON_FOGO_4_3_10': { type: 'item', itemId: 'fenix', name: 'Pluma de Fênix Flamejante' },
        'DUNGEON_FOGO_4_26_10': { type: 'gold', gold: 900, name: '900 Moedas da Câmara de Fogo' }
      },
      encounters: {
        expMult: 1.7,
        goldMult: 1.5,
        minEnemies: 0,
        maxEnemies: 0,
        allowedTypes: []
      },
      isBossFloor: true,
      boss: {
        id: 'boss_fogo',
        name: 'Marilith de Fogo',
        x: 14,
        y: 7,
        type: 'boss_fogo',
        isBoss: true,
        stats: { hp: 6400, maxHp: 6400, mp: 220, maxMp: 220, sp: 0, maxSp: 100, batPwr: 80, def: 32, magDef: 30, mBlock: 16, vel: 18, vigor: 50, magPwr: 66, mov: 3, for: 50, int: 66 },
        weapon: WEAPONS.espada_flamejante,
        emoji: '',
        goldReward: 1600,
        expReward: 1800
      }
    }
  ]
};
