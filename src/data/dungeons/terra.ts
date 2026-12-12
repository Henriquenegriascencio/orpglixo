import { MapTile } from '../../types';
import { WEAPONS } from '../items';
import { DungeonArea } from './types';

// DUNGEON TERRA: Santuario da Terra
// 3 andares distintos com criptas organicas assimetricas, lagos subterraneos, pontes e pilares antigos

const floor1MapRaw: string[] = [
  "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM",
  "MMMMM..........W....MMMMMMMMMMMMMM",
  "MMM..W.....W........M.........MMMM",
  "MM..W.X....W..MMMM..M...W.X...M>.M",
  "MM.........W..MMMM......W.....M..M",
  "MM..W..W..........MMMM..W..W.....M",
  "MMM...........MMM.MMMM........MM.M",
  "MMMM..~~~~~~B~~~~~~..MMM..WW..MM.M",
  "MMM..~~~~~~~B~~~~~~~.MMM.........M",
  "MM..~~~~~~~~B~~~~~~~~..M...MMMM..M",
  "MM..~~~~~~~~B~~~~~~~~......MMMM..M",
  "MM...~~~~~~~B~~~~~~~..MM.........M",
  "MMM...~~~~~~B~~~~~~..MMMM..W..W..M",
  "MMMM................MMMMM........M",
  "MMMM...MMM.....MM..M~~~~~B~~~.MMMM",
  "MMM....MMMMM...MM..M~~~~~B~~~.MMMM",
  "MM............MMM..M~~~~~B~~~....M",
  "MM..WW...W.........M~~~~~B~~~.W..M",
  "MM................MM.........X...M",
  "MM.<...............MMMM......MM..M",
  "MMMMMM....MMMMM........MMMM..MMMMM",
  "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM"
];

const floor2MapRaw: string[] = [
  "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMM",
  "MMMM........MMMMMMMMMMMMMMMMMM",
  "MM.<........MMMMMMMMMMMMMMMMMM",
  "MM.....W..W.......~~~~~~...MMM",
  "MMM...............~~~~~~.X.MMM",
  "MMMM..MMMM..MM....BBBBBB...MMM",
  "MM~~..MMMM..MM....~~~~~~...MMM",
  "MM~~~~......MM....~~~~~~MMMMMM",
  "MM~~~~~~..........MMMM..MMMMMM",
  "MM~~~~~~..W...W.........MMMMMM",
  "MM...~~~...........W.......MMM",
  "MM.X.BBB..W.......MMM..W...MMM",
  "MM...~~~...................MMM",
  "MM~~~~~~.....W.@@.W.....MMMMMM",
  "MM~~~~~~...W........W...MMMMMM",
  "MMM.....................MMMMMM",
  "MMM......MMM...W...W.......MMM",
  "MMMM..MMMMMM..........MMM...MM",
  "MMMM..MMMMMM..MMM....MMMM...MM",
  "MMMM.....X....MMM..........MMM",
  "MMMMMMM....MMMMMMM...W..>..MMM",
  "MMMMMMMM..MMMMMMMM.........MMM",
  "MMMMMMMMMMMMMMMMMMMMM...MMMMMM",
  "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMM"
];

const floor3MapRaw: string[] = [
  "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM",
  "MMMM.....MMMMMMMMMM.....MMMMMMMMMMMM",
  "MM.X.W...MMMMMMMMM..W..W..MMMMMMMMMM",
  "MM...W...MMMMMM......X..W.MMMMMMMMMM",
  "MM.......MMMMMM...W....M~~~~~~~~~~MM",
  "MMM..W.....W...........M~~~~~~~~~~MM",
  "MM............W....MM.~~~~~........M",
  "MM..W...@@...W........BBBB....W..W.M",
  "MM..W...@@.........MM.~~~~~........M",
  "MM...........W.....MM.~~~~~..MMM...M",
  "MMM..W...W.........MM.~~~~~..MMM...M",
  "MMMM........MMMM...MM.~~~~~........M",
  "MMMMM..M....MMMMM.....~~~~~..W..W..M",
  "MMMMM..M....MMMMM.....~~~~~........M",
  "MMMMM...............M.~~~~~...MMM..M",
  "MMMMMM..MMM...........BBBB....MMM..M",
  "MMMMMM..MMMMM...~~..~~~~~~~........M",
  "MMMMMM....W.....~~..~~~~~~~..W.....M",
  "MMMMMMM....X..W.~~..~~~~~~~.....<.MM",
  "MMMMMMMMMM......~~..~~~~~~~.......MM",
  "MMMMMMMMMMMMMM..~~~~~~~~~~~~~~...MMM",
  "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM"
];

export const dungeonTerra: DungeonArea = {
  id: 'DUNGEON_TERRA',
  name: 'Santuario da Terra',
  subtitle: 'Mausoleu Telurico das Profundezas',
  theme: 'terra',
  entranceFloorId: 'DUNGEON_TERRA_1',
  entranceSpawn: { x: 4, y: 19 },
  floors: [
    {
      id: 'DUNGEON_TERRA_1',
      floorNumber: 1,
      name: 'Santuario da Terra - Andar Superior 1F',
      subtitle: 'Nivel 1 - Cavernas da Raiz e Lagoa Subterranea',
      map: floor1MapRaw.map(row => row.split('') as MapTile[]),
      stairs: [
        {
          tile: '>',
          fromX: 31,
          fromY: 3,
          targetMapId: 'DUNGEON_TERRA_2',
          targetX: 4,
          targetY: 2,
          sound: 'stairs'
        },
        {
          tile: '<',
          fromX: 3,
          fromY: 19,
          targetMapId: 'OVERWORLD',
          targetX: 22,
          targetY: 50,
          sound: 'door'
        }
      ],
      chests: {
        'DUNGEON_TERRA_1_6_3': { type: 'item', itemId: 'hi_pocao', name: 'Hi-Pocao Mineral de Lich' },
        'DUNGEON_TERRA_1_26_3': { type: 'gold', gold: 280, name: '280 Moedas Petrificadas' },
        'DUNGEON_TERRA_1_29_18': { type: 'gold', gold: 320, name: '320 Moedas Petrificadas' }
      },
      encounters: {
        expMult: 1.3,
        goldMult: 1.25,
        minEnemies: 3,
        maxEnemies: 4,
        allowedTypes: ['orc', 'golem_pedra', 'escorpiao']
      }
    },
    {
      id: 'DUNGEON_TERRA_2',
      floorNumber: 2,
      name: 'Santuario da Terra - Andar Inferior B1',
      subtitle: 'Subsolo 1 - Galerias das Pontes e Mausoleu do Golem',
      map: floor2MapRaw.map(row => row.split('') as MapTile[]),
      stairs: [
        {
          tile: '<',
          fromX: 3,
          fromY: 2,
          targetMapId: 'DUNGEON_TERRA_1',
          targetX: 31,
          targetY: 4,
          sound: 'stairs'
        },
        {
          tile: '>',
          fromX: 24,
          fromY: 20,
          targetMapId: 'DUNGEON_TERRA_3',
          targetX: 31,
          targetY: 18,
          sound: 'stairs'
        }
      ],
      chests: {
        'DUNGEON_TERRA_2_25_4': { type: 'weapon', weaponId: 'espada_aco', name: 'Espada de Aco Titanesco' },
        'DUNGEON_TERRA_2_3_11': { type: 'item', itemId: 'eter', name: 'Eter Magico da Terra' },
        'DUNGEON_TERRA_2_9_19': { type: 'gold', gold: 450, name: '450 Moedas das Minas' }
      },
      encounters: {
        expMult: 1.4,
        goldMult: 1.3,
        minEnemies: 0,
        maxEnemies: 0,
        allowedTypes: []
      },
      isMiniBossFloor: true,
      miniBoss: {
        id: 'mini_boss_terra',
        name: 'Golem Ancestral',
        x: 15,
        y: 13,
        type: 'mini_boss_terra',
        isMiniBoss: true,
        stats: { hp: 2100, maxHp: 2100, mp: 100, maxMp: 100, sp: 0, maxSp: 100, batPwr: 52, def: 22, magDef: 16, mBlock: 10, vel: 11, vigor: 38, magPwr: 24, mov: 3, for: 38, int: 24 },
        weapon: WEAPONS.espada_aco,
        emoji: '',
        goldReward: 750,
        expReward: 850
      }
    },
    {
      id: 'DUNGEON_TERRA_3',
      floorNumber: 3,
      name: 'Santuario da Terra - Andar Inferior B2',
      subtitle: 'Subsolo 2 - Abismo Telurico e Altar de Lich',
      map: floor3MapRaw.map(row => row.split('') as MapTile[]),
      stairs: [
        {
          tile: '<',
          fromX: 32,
          fromY: 18,
          targetMapId: 'DUNGEON_TERRA_2',
          targetX: 23,
          targetY: 20,
          sound: 'stairs'
        }
      ],
      chests: {
        'DUNGEON_TERRA_3_3_2': { type: 'weapon', weaponId: 'cajado_anciao', name: 'Cajado do Anciao da Terra' },
        'DUNGEON_TERRA_3_21_3': { type: 'item', itemId: 'eter', name: 'Eter Ancestral da Terra' },
        'DUNGEON_TERRA_3_11_18': { type: 'gold', gold: 600, name: '600 Moedas de Lich' }
      },
      encounters: {
        expMult: 1.5,
        goldMult: 1.35,
        minEnemies: 0,
        maxEnemies: 0,
        allowedTypes: []
      },
      isBossFloor: true,
      boss: {
        id: 'boss_terra',
        name: 'Lich da Terra',
        x: 8,
        y: 7,
        type: 'boss_terra',
        isBoss: true,
        stats: { hp: 3200, maxHp: 3200, mp: 180, maxMp: 180, sp: 0, maxSp: 100, batPwr: 54, def: 20, magDef: 26, mBlock: 14, vel: 15, vigor: 34, magPwr: 48, mov: 3, for: 34, int: 48 },
        weapon: WEAPONS.cajado_anciao,
        emoji: '',
        goldReward: 1100,
        expReward: 1250
      }
    }
  ]
};
