import { MapTile } from '../../types';
import { WEAPONS } from '../items';
import { DungeonArea } from './types';

// DUNGEON PRELUDIO: Caverna do Preludio - Ruinas Antigas em Gruta Colossal
// 3 andares distintos com salas monumentais assimetricas, rios subterraneos, pontes, pilares esculpidos e atalhos

const floor1MapRaw: string[] = [
  "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM",
  "MMMMM.....W......MMMM....MMMMMMMMM",
  "MMM..W.X..W..........M.......>.MMM",
  "MM.......W...MMMM....M..W..W....MM",
  "MM..W........MMMM.......W..W....MM",
  "MMM...MMMM...~~~~B~~~~..........MM",
  "MM~~..MMMM...~~~~B~~~~..MM..W..MMM",
  "M~~~..~~~~...~~~~B~~~~..MM.....MMM",
  "M~~~..~~~~..~~~~~B~~~~.....MM...MM",
  "M~~...BBBB..~~~~.X.~~~..W..MM...MM",
  "M~~.X.~~~~..~~~.....~~..........MM",
  "M~~...~~~~..~~~.....~~~~B~~~~~..MM",
  "MMM...~~~~..~~~~~~B~~~~~B~~~~~..MM",
  "MMMM........~~~~~~B~~~~~B~~~~~..MM",
  "MMMMM..W....MMMM....~~~~B~......MM",
  "MMMM........MMMM..W.~~~~B~.W....MM",
  "MMM...W..W........W........MM.X.MM",
  "MM................MMMM.....MM...MM",
  "MM..<....W..W.....MMMM.......W..MM",
  "MM....W............X.........MMMMM",
  "MMMMMMM....MMMMM......MMMMM..MMMMM",
  "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM"
];

const floor2MapRaw: string[] = [
  "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM",
  "MMMM........W......MMMMMMMMMMMMM",
  "MM.<.............W.....~~~~~..MM",
  "MM.....W...W...........~~~~~..MM",
  "MMM..........MMMM......BBBBB.XMM",
  "MMMM..MMMM...MMMM..W...~~~~~..MM",
  "MM~~..MMMM.............~~~~~..MM",
  "M~~~.......~~~~B~~~..W........MM",
  "M~~~..W....~~~~B~~~....MM..W..MM",
  "M~~........~~~~B~~~....MM.....MM",
  "M~~..~~B~~.~~~~B~~~...........MM",
  "M~~..~~B~~...........W....W...MM",
  "MM...~~B~~...MMMM.............MM",
  "MM.X.........MMMM..W......W...MM",
  "MMM....W......................MM",
  "MMMM..MMMM.......@@......MM...MM",
  "MMMM..MMMM.......@@......MM.X.MM",
  "MMM..........W...........MM...MM",
  "MM...W.............W..........MM",
  "MM.......MMMM............W....MM",
  "MM.......MMMM....W.........>..MM",
  "MMMM..............MMMM........MM",
  "MMMMMMM...MMMMMM..MMMMMMMM..MMMM",
  "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM"
];

const floor3MapRaw: string[] = [
  "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM",
  "MMMMMMMMM....W..X..W.....MMMMMMMMM",
  "MMMMMM..........W...........MMMMMM",
  "MMMM...~~~~~~.......~~~~~~....MMMM",
  "MMM....~~~~~~.......~~~~~~.....MMM",
  "MM.....~~~~~~.......~~~~~~..X...MM",
  "MM..~~~~~~..W.......W..~~~......MM",
  "MM..~~~~~~.............~~~..W...MM",
  "MM..~~~~~~..W.......W..~~~......MM",
  "MM.....~~~.............~~~......MM",
  "MM.<...BBB.............BBB..@@..MM",
  "MM.....BBB.............BBB..@@..MM",
  "MM.....~~~.............~~~......MM",
  "MM..~~~~~~..W.......W..~~~..W...MM",
  "MM..~~~~~~.............~~~......MM",
  "MM..~~~~~~..W.......W..~~~~~~...MM",
  "MM.....~~~~~~.......~~~~~~......MM",
  "MMM....~~~~~~.......~~~~~~.....MMM",
  "MMMM...~~~~~~.......~~~~~~....MMMM",
  "MMMMMM..........W...........MMMMMM",
  "MMMMMMMMM....W..X..W.....MMMMMMMMM",
  "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM"
];

export const dungeonPreludio: DungeonArea = {
  id: 'DUNGEON_PRELUDIO',
  name: 'Caverna do Prelúdio',
  subtitle: 'Ruínas Antigas da Gruta Ancestral',
  theme: 'preludio',
  entranceFloorId: 'DUNGEON_PRELUDIO_1',
  entranceSpawn: { x: 5, y: 18 },
  floors: [
    {
      id: 'DUNGEON_PRELUDIO_1',
      floorNumber: 1,
      name: 'Caverna do Prelúdio - Andar Inferior B1',
      subtitle: 'Subsolo 1 - Gruta da Nascente e Ruínas da Entrada',
      map: floor1MapRaw.map(row => row.split('') as MapTile[]),
      stairs: [
        {
          tile: '>',
          fromX: 29,
          fromY: 2,
          targetMapId: 'DUNGEON_PRELUDIO_2',
          targetX: 4,
          targetY: 2,
          sound: 'stairs'
        },
        {
          tile: '<',
          fromX: 4,
          fromY: 18,
          targetMapId: 'OVERWORLD',
          targetX: 78,
          targetY: 88,
          sound: 'door'
        }
      ],
      chests: {
        'DUNGEON_PRELUDIO_1_7_2': { type: 'item', itemId: 'pocao', name: 'Poção de Cura da Ala Oeste' },
        'DUNGEON_PRELUDIO_1_4_10': { type: 'item', itemId: 'antidoto', name: 'Antidoto Cavernoso' },
        'DUNGEON_PRELUDIO_1_17_9': { type: 'gold', gold: 150, name: '150 Moedas da Câmara Oculta' },
        'DUNGEON_PRELUDIO_1_30_16': { type: 'item', itemId: 'agua_engarrafada', name: 'Agua Engarrafada da Cascata' },
        'DUNGEON_PRELUDIO_1_19_19': { type: 'gold', gold: 120, name: '120 Moedas das Ruínas do Sul' }
      },
      encounters: {
        expMult: 1.15,
        goldMult: 1.1,
        minEnemies: 2,
        maxEnemies: 4,
        allowedTypes: ['slime', 'goblin', 'lobo']
      }
    },
    {
      id: 'DUNGEON_PRELUDIO_2',
      floorNumber: 2,
      name: 'Caverna do Prelúdio - Andar Inferior B2',
      subtitle: 'Subsolo 2 - Galeria Submersa e Câmara do Sentinela',
      map: floor2MapRaw.map(row => row.split('') as MapTile[]),
      stairs: [
        {
          tile: '<',
          fromX: 3,
          fromY: 2,
          targetMapId: 'DUNGEON_PRELUDIO_1',
          targetX: 28,
          targetY: 2,
          sound: 'stairs'
        },
        {
          tile: '>',
          fromX: 27,
          fromY: 20,
          targetMapId: 'DUNGEON_PRELUDIO_3',
          targetX: 4,
          targetY: 10,
          sound: 'stairs'
        }
      ],
      chests: {
        'DUNGEON_PRELUDIO_2_29_4': { type: 'item', itemId: 'hi_pocao', name: 'Hi-Poção da Câmara Intermediária' },
        'DUNGEON_PRELUDIO_2_3_13': { type: 'weapon', weaponId: 'espada_ferro', name: 'Espada de Ferro Reforçada' },
        'DUNGEON_PRELUDIO_2_28_16': { type: 'gold', gold: 200, name: '200 Moedas da Cripta' }
      },
      encounters: {
        expMult: 1.25,
        goldMult: 1.2,
        minEnemies: 0,
        maxEnemies: 0,
        allowedTypes: []
      },
      isMiniBossFloor: true,
      miniBoss: {
        id: 'mini_boss_preludio',
        name: 'Sentinela do Prelúdio',
        x: 17,
        y: 15,
        type: 'mini_boss_preludio',
        isMiniBoss: true,
        stats: { hp: 1150, maxHp: 1150, mp: 50, maxMp: 50, sp: 0, maxSp: 100, batPwr: 28, def: 15, magDef: 14, mBlock: 10, vel: 11, vigor: 20, magPwr: 16, mov: 3, for: 20, int: 16 },
        weapon: WEAPONS.espada_ferro,
        emoji: '',
        goldReward: 240,
        expReward: 260
      }
    },
    {
      id: 'DUNGEON_PRELUDIO_3',
      floorNumber: 3,
      name: 'Caverna do Prelúdio - Andar Inferior B3',
      subtitle: 'Subsolo 3 - Nave Ancestral e Covil da Gárgula',
      map: floor3MapRaw.map(row => row.split('') as MapTile[]),
      stairs: [
        {
          tile: '<',
          fromX: 3,
          fromY: 10,
          targetMapId: 'DUNGEON_PRELUDIO_2',
          targetX: 26,
          targetY: 20,
          sound: 'stairs'
        }
      ],
      chests: {
        'DUNGEON_PRELUDIO_3_16_1': { type: 'item', itemId: 'fenix', name: 'Pena de Fênix do Santuário' },
        'DUNGEON_PRELUDIO_3_16_20': { type: 'weapon', weaponId: 'espada_aco', name: 'Espada de Aço do Covil' },
        'DUNGEON_PRELUDIO_3_28_5': { type: 'gold', gold: 300, name: '300 Moedas da Câmara Real' }
      },
      encounters: {
        expMult: 1.35,
        goldMult: 1.25,
        minEnemies: 0,
        maxEnemies: 0,
        allowedTypes: []
      },
      isBossFloor: true,
      boss: {
        id: 'boss_preludio',
        name: 'Gárgula do Prelúdio',
        x: 28,
        y: 10,
        type: 'boss_preludio',
        isBoss: true,
        stats: { hp: 1750, maxHp: 1750, mp: 80, maxMp: 80, sp: 0, maxSp: 100, batPwr: 34, def: 18, magDef: 16, mBlock: 12, vel: 13, vigor: 24, magPwr: 22, mov: 3, for: 24, int: 22 },
        weapon: WEAPONS.espada_aco,
        emoji: '',
        goldReward: 400,
        expReward: 450
      }
    }
  ]
};
