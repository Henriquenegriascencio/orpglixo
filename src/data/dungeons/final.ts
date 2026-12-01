import { Enemy, MapTile } from '../../types';
import { WEAPONS } from '../items';
import { DungeonArea } from './types';

// TEMPLO DO CAOS: Fortaleza Dimensional do Fim dos Tempos (5 Andares)
// Reune memorias e elementos de TODAS as dungeons anteriores:
// - Area 1: Vestibulo das Memorias - Ruinas do Preludio + Arena/Prisao do Desafio (D, I, G, S) + Pilares da Terra
// - Area 2: Camara de Terra e Fogo - Revanche contra Lich Supremo e Marilith Suprema + Cristal de Cura (N)
// - Area 3: Abismo de Agua e Ar - Revanche contra Kraken Supremo e Tiamat Suprema + Cristal de Cura (N)
// - Area 4: Ponte dos Seis Ecos - Passarela cosmica sobre o vazio, celas lendarias e Arauto do Apocalipse
// - Area 5: Trono Primordial de Chaos - Altares dos 4 Elementos, Primeira Forma e Climax com o Rei Possuido

const floor1MapRaw: string[] = [
  "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW",
  "W......W.....WDDDDW.....W......W",
  "W.M..M.W..X..WDDDDW..X..W.M..M.W",
  "W......W..S..WGWWGW..S..W......W",
  "W..~~..W.....W....W.....W..BB..W",
  "W..BB..WWW.WWWGWWGWWW.WWW..BB..W",
  "W..~~........D....D........~~..W",
  "W......MM....D.SS.D....MM......W",
  "W..WW........D....D........WW..W",
  "W..WIIIWW....DDDDDD....WWIIIW..W",
  "W..W.X..G....D....D....G..X.W..W",
  "W..WIIIWW....D.SS.D....WWIIIW..W",
  "W..WW........DDDDDD........WW..W",
  "W......MM....D....D....MM......W",
  "W..~~........D....D........~~..W",
  "W..BB..WWW.WWW....WWW.WWW..BB..W",
  "W..~~..W.....W....W.....W..~~..W",
  "W......W.....W....W.....W......W",
  "W.M..M.W....<W....W>....W.M..M.W",
  "W......W................W......W",
  "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW",
  "~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~"
];

const floor2MapRaw: string[] = [
  "~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
  "~WWWWWWWWWWWWWWWWWWWWWWWWWWWWWW~",
  "~W............W..W............W~",
  "~W.MM....MM...W..W...~~~~~~...W~",
  "~W.MM....MM...W..W...~~~~~~...W~",
  "~W............W..W...~~BB~~...W~",
  "~W....@@......W..W.....@@.....W~",
  "~W............W..W...~~BB~~...W~",
  "~W.MM....MM...W..W...~~~~~~...W~",
  "~W.MM....MM...W..W...~~~~~~...W~",
  "~W.....X......W..W......X.....W~",
  "~WWWWWW..WWWWWW..WWWWWW..WWWWWW~",
  "~W............<...............W~",
  "~W.........N..................W~",
  "~W.......WWWWWGWWWWWW.........W~",
  "~W.......W..........W.........W~",
  "~W.......W....>>....W.........W~",
  "~W.......W..........W.........W~",
  "~W.......WWWWWWWWWWWW.........W~",
  "~WWWWWWWWWWWWWWWWWWWWWWWWWWWWWW~",
  "~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
  "~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~"
];

const floor3MapRaw: string[] = [
  "~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
  "~WWWWWWWWWWWW~~~~~~HHHHHHHHHHHH~",
  "~W..........W~~~~~~HDDDDDDDDDDH~",
  "~W..~~~~~~..W~~~~~~HD..M....MDH~",
  "~W..~~~~~~..W~~~~~~HD.........H~",
  "~W..BB@@BB..B......B....@@....H~",
  "~W..~~~~~~..W~~~~~~HD.........H~",
  "~W..~~~~~~..W~~~~~~HD..M....MDH~",
  "~W.....X....W~~~~~~HDDDD..XDDDH~",
  "~WWWW..WWWWWW~~~~~~HHHHH..HHHHH~",
  "~W.....W................W.....W~",
  "~W..<..........N........W.....W~",
  "~W.....W................W.....W~",
  "~WWWWWWWWWWWWWGWWWWWWWWWWWWWWWW~",
  "~W............................W~",
  "~W............>...............W~",
  "~W............................W~",
  "~WWWWWWWWWWWWWWWWWWWWWWWWWWWWWW~",
  "~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
  "~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
  "~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
  "~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~"
];

const floor4MapRaw: string[] = [
  "~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
  "~~~~~~~~~~~HHHHHHHHHH~~~~~~~~~~~",
  "~~~~~~~~~~~HDDDD>DDDH~~~~~~~~~~~",
  "~~~~~~~~~~~HDWWWWWWWH~~~~~~~~~~~",
  "~~~~~~~~~~~HDW..N..WH~~~~~~~~~~~",
  "~~~~~~~~~~~HDWWWGWWWH~~~~~~~~~~~",
  "~~~~~~~~~~~HD.......H~~~~~~~~~~~",
  "~~~~~~~~~~~HD...@@..H~~~~~~~~~~~",
  "~~~~WWWW~~~HD.......H~~~WWWW~~~~",
  "~~~~WX.G...BB.......BB..G.XW~~~~",
  "~~~~WWWW~~~HHD.....DH~~~WWWW~~~~",
  "~~~~~~~~~~~~~H..B..H~~~~~~~~~~~~",
  "~~WWWWWW~~~~~H..B..H~~~~~WWWWWW~",
  "~~W....B.....B..B..B.....B....W~",
  "~~W.M..W~~~~~H..B..H~~~~~W.~~.W~",
  "~~W.X..W~~~~~H..B..H~~~~~W.X..W~",
  "~~WWWWWW~~~~~H..B..H~~~~~WWWWWW~",
  "~~~~~~~~~~~~~H..B..H~~~~~~~~~~~~",
  "~~~~~~~~~~~HHH..B..HHH~~~~~~~~~~",
  "~~~~~~~~~~~HD...<...DH~~~~~~~~~~",
  "~~~~~~~~~~~HHHHHHHHHHH~~~~~~~~~~",
  "~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~"
];

const floor5MapRaw: string[] = [
  "~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
  "~~~~~HHHHHHHHHHHHHHHHHHHHHH~~~~~",
  "~~~~~HWWWWWWWWWWWWWWWWWWWWH~~~~~",
  "~~~~~HWL......MMMM......LWH~~~~~",
  "~~~~~HW..M............M..WH~~~~~",
  "~~~~~HW........@@........WH~~~~~",
  "~~~~~HW........@@........WH~~~~~",
  "~~~~~HW..M............M..WH~~~~~",
  "~~~~~HW..................WH~~~~~",
  "~~~~~HWW...L........L...WWH~~~~~",
  "~~~~~~HWW..............WWH~~~~~~",
  "~~~~~~~HWW.....N......WWH~~~~~~~",
  "~~~~~~~~HWW..........WWH~~~~~~~~",
  "~~~~~~~~~HWW...BB...WWH~~~~~~~~~",
  "~~~~~~~~~~HH...BB...HH~~~~~~~~~~",
  "~~~~~~~~~~~~~~~BB~~~~~~~~~~~~~~~",
  "~~~~~~~~~~~~~HHDDHH~~~~~~~~~~~~~",
  "~~~~~~~~~~~~~HD..DH~~~~~~~~~~~~~",
  "~~~~~~~~~~~~~HD.<DH~~~~~~~~~~~~~",
  "~~~~~~~~~~~~~HHHHHH~~~~~~~~~~~~~",
  "~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
  "~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~"
];

export const CHAOS_PHASE2_POSSESSED_KING: Enemy = {
  id: 'boss_chaos',
  name: 'Chaos Supremo - Rei Possuido',
  x: 15,
  y: 6,
  type: 'boss_chaos',
  isBoss: true,
  stats: {
    hp: 15500,
    maxHp: 15500,
    mp: 999,
    maxMp: 999,
    sp: 0,
    maxSp: 100,
    batPwr: 126,
    def: 62,
    magDef: 72,
    mBlock: 38,
    vel: 26,
    vigor: 76,
    magPwr: 108,
    mov: 4,
    for: 76,
    int: 108
  },
  weapon: WEAPONS.espada_flamejante,
  emoji: '',
  goldReward: 15000,
  expReward: 18000
};

export const dungeonFinal: DungeonArea = {
  id: 'DUNGEON_FINAL',
  name: 'Templo do Caos',
  subtitle: 'Santuario Primordial dos Quatro Ecos',
  theme: 'final',
  entranceFloorId: 'DUNGEON_FINAL_1',
  entranceSpawn: { x: 12, y: 17 },
  floors: [
    {
      id: 'DUNGEON_FINAL_1',
      floorNumber: 1,
      name: 'Templo do Caos - Area 1',
      subtitle: 'Area 1 - Vestibulo das Memorias e Prisao do Desafio',
      map: floor1MapRaw.map(row => row.split('') as MapTile[]),
      stairs: [
        {
          tile: '<',
          fromX: 12,
          fromY: 18,
          targetMapId: 'OVERWORLD',
          targetX: 80,
          targetY: 80,
          sound: 'door'
        },
        {
          tile: '>',
          fromX: 19,
          fromY: 18,
          targetMapId: 'DUNGEON_FINAL_2',
          targetX: 15,
          targetY: 12,
          sound: 'stairs'
        }
      ],
      chests: {
        'DUNGEON_FINAL_1_10_2': { type: 'item', itemId: 'elixir', name: 'Elixir do Vazio' },
        'DUNGEON_FINAL_1_21_2': { type: 'gold', gold: 1500, name: '1500 Moedas da Arena Antiga' },
        'DUNGEON_FINAL_1_5_10': { type: 'item', itemId: 'fenix', name: 'Pena de Fenix das Celas' },
        'DUNGEON_FINAL_1_26_10': { type: 'gold', gold: 1800, name: '1800 Moedas da Prisao Sombria' }
      },
      encounters: {
        expMult: 2.2,
        goldMult: 1.8,
        minEnemies: 4,
        maxEnemies: 6,
        allowedTypes: ['quimera', 'cavaleiro_apocalipse', 'demonio_vazio']
      }
    },
    {
      id: 'DUNGEON_FINAL_2',
      floorNumber: 2,
      name: 'Templo do Caos - Area 2',
      subtitle: 'Area 2 - Camara de Terra e Fogo',
      map: floor2MapRaw.map(row => row.split('') as MapTile[]),
      stairs: [
        {
          tile: '<',
          fromX: 14,
          fromY: 12,
          targetMapId: 'DUNGEON_FINAL_1',
          targetX: 19,
          targetY: 17,
          sound: 'stairs'
        },
        {
          tile: '>',
          fromX: 14,
          fromY: 16,
          targetMapId: 'DUNGEON_FINAL_3',
          targetX: 5,
          targetY: 11,
          sound: 'stairs'
        },
        {
          tile: '>',
          fromX: 15,
          fromY: 16,
          targetMapId: 'DUNGEON_FINAL_3',
          targetX: 5,
          targetY: 11,
          sound: 'stairs'
        }
      ],
      chests: {
        'DUNGEON_FINAL_2_7_10': { type: 'item', itemId: 'elixir', name: 'Elixir da Cripta Suprema' },
        'DUNGEON_FINAL_2_24_10': { type: 'item', itemId: 'fenix', name: 'Pena de Fenix Vulcanic' }
      },
      encounters: {
        expMult: 2.5,
        goldMult: 2.0,
        minEnemies: 0,
        maxEnemies: 0,
        allowedTypes: []
      },
      isBossFloor: true,
      boss: {
        id: 'rematch_boss_terra',
        name: 'Lich Supremo - Eco da Terra',
        x: 6,
        y: 6,
        type: 'boss_terra',
        isBoss: true,
        stats: { hp: 9200, maxHp: 9200, mp: 350, maxMp: 350, sp: 0, maxSp: 100, batPwr: 88, def: 52, magDef: 58, mBlock: 32, vel: 20, vigor: 54, magPwr: 82, mov: 3, for: 54, int: 82 },
        weapon: WEAPONS.cajado_anciao,
        emoji: '',
        goldReward: 3200,
        expReward: 3800
      },
      extraBosses: [
        {
          id: 'rematch_boss_fogo',
          name: 'Marilith Suprema - Eco do Fogo',
          x: 24,
          y: 6,
          type: 'boss_fogo',
          isBoss: true,
          stats: { hp: 9800, maxHp: 9800, mp: 340, maxMp: 340, sp: 0, maxSp: 100, batPwr: 96, def: 48, magDef: 56, mBlock: 30, vel: 23, vigor: 60, magPwr: 84, mov: 4, for: 60, int: 84 },
          weapon: WEAPONS.espada_flamejante,
          emoji: '',
          goldReward: 3500,
          expReward: 4100
        }
      ]
    },
    {
      id: 'DUNGEON_FINAL_3',
      floorNumber: 3,
      name: 'Templo do Caos - Area 3',
      subtitle: 'Area 3 - Abismo de Agua e Torre do Ar',
      map: floor3MapRaw.map(row => row.split('') as MapTile[]),
      stairs: [
        {
          tile: '<',
          fromX: 4,
          fromY: 11,
          targetMapId: 'DUNGEON_FINAL_2',
          targetX: 15,
          targetY: 12,
          sound: 'stairs'
        },
        {
          tile: '>',
          fromX: 14,
          fromY: 15,
          targetMapId: 'DUNGEON_FINAL_4',
          targetX: 15,
          targetY: 18,
          sound: 'stairs'
        }
      ],
      chests: {
        'DUNGEON_FINAL_3_7_8': { type: 'item', itemId: 'elixir', name: 'Elixir Abissal Supremo' },
        'DUNGEON_FINAL_3_26_8': { type: 'item', itemId: 'fenix', name: 'Pena Celeste da Miragem' }
      },
      encounters: {
        expMult: 2.7,
        goldMult: 2.2,
        minEnemies: 0,
        maxEnemies: 0,
        allowedTypes: []
      },
      isBossFloor: true,
      boss: {
        id: 'rematch_boss_agua',
        name: 'Kraken Supremo - Eco da Agua',
        x: 6,
        y: 5,
        type: 'boss_agua',
        isBoss: true,
        stats: { hp: 10400, maxHp: 10400, mp: 380, maxMp: 380, sp: 0, maxSp: 100, batPwr: 98, def: 52, magDef: 60, mBlock: 34, vel: 22, vigor: 62, magPwr: 86, mov: 3, for: 62, int: 86 },
        weapon: WEAPONS.cajado_anciao,
        emoji: '',
        goldReward: 3800,
        expReward: 4400
      },
      extraBosses: [
        {
          id: 'rematch_boss_ar',
          name: 'Tiamat Suprema - Eco do Ar',
          x: 24,
          y: 5,
          type: 'boss_ar',
          isBoss: true,
          stats: { hp: 11000, maxHp: 11000, mp: 420, maxMp: 420, sp: 0, maxSp: 100, batPwr: 102, def: 54, magDef: 64, mBlock: 36, vel: 24, vigor: 64, magPwr: 90, mov: 4, for: 64, int: 90 },
          weapon: WEAPONS.espada_flamejante,
          emoji: '',
          goldReward: 4200,
          expReward: 4800
        }
      ]
    },
    {
      id: 'DUNGEON_FINAL_4',
      floorNumber: 4,
      name: 'Templo do Caos - Area 4',
      subtitle: 'Area 4 - Ponte dos Seis Ecos e Guardiao do Umbral',
      map: floor4MapRaw.map(row => row.split('') as MapTile[]),
      stairs: [
        {
          tile: '<',
          fromX: 16,
          fromY: 19,
          targetMapId: 'DUNGEON_FINAL_3',
          targetX: 14,
          targetY: 14,
          sound: 'stairs'
        },
        {
          tile: '>',
          fromX: 16,
          fromY: 2,
          targetMapId: 'DUNGEON_FINAL_5',
          targetX: 15,
          targetY: 17,
          sound: 'stairs'
        }
      ],
      chests: {
        'DUNGEON_FINAL_4_5_9': { type: 'weapon', weaponId: 'espada_flamejante', name: 'Excalibur Divina' },
        'DUNGEON_FINAL_4_26_9': { type: 'weapon', weaponId: 'cajado_anciao', name: 'Cajado do Apocalipse' },
        'DUNGEON_FINAL_4_4_15': { type: 'item', itemId: 'elixir', name: 'Elixir dos Quatro Elementos' },
        'DUNGEON_FINAL_4_27_15': { type: 'item', itemId: 'fenix', name: 'Pena Imortal do Infinito' }
      },
      encounters: {
        expMult: 2.8,
        goldMult: 2.3,
        minEnemies: 0,
        maxEnemies: 0,
        allowedTypes: []
      },
      isMiniBossFloor: true,
      miniBoss: {
        id: 'mini_boss_final',
        name: 'Arauto do Apocalipse',
        x: 16,
        y: 7,
        type: 'boss_final',
        isMiniBoss: true,
        stats: { hp: 11500, maxHp: 11500, mp: 420, maxMp: 420, sp: 0, maxSp: 100, batPwr: 104, def: 54, magDef: 62, mBlock: 34, vel: 23, vigor: 66, magPwr: 92, mov: 3, for: 66, int: 92 },
        weapon: WEAPONS.espada_flamejante,
        emoji: '',
        goldReward: 5000,
        expReward: 5800
      }
    },
    {
      id: 'DUNGEON_FINAL_5',
      floorNumber: 5,
      name: 'Templo do Caos - Trono Primordial',
      subtitle: 'Area 5 - Altar de Chaos e Origem do Fim',
      map: floor5MapRaw.map(row => row.split('') as MapTile[]),
      stairs: [
        {
          tile: '<',
          fromX: 16,
          fromY: 18,
          targetMapId: 'DUNGEON_FINAL_4',
          targetX: 16,
          targetY: 6,
          sound: 'stairs'
        }
      ],
      chests: {},
      encounters: {
        expMult: 3.0,
        goldMult: 2.5,
        minEnemies: 0,
        maxEnemies: 0,
        allowedTypes: []
      },
      isBossFloor: true,
      boss: {
        id: 'boss_final',
        name: 'Chaos - O Deus da Destruicao',
        x: 15,
        y: 6,
        type: 'boss_final',
        isBoss: true,
        stats: { hp: 12500, maxHp: 12500, mp: 550, maxMp: 550, sp: 0, maxSp: 100, batPwr: 110, def: 58, magDef: 66, mBlock: 36, vel: 24, vigor: 70, magPwr: 96, mov: 3, for: 70, int: 96 },
        weapon: WEAPONS.espada_flamejante,
        emoji: '',
        goldReward: 8500,
        expReward: 9500
      }
    }
  ]
};
