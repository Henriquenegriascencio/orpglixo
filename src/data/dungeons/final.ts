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
  "W..~~..W.....W....W.....W..~~..W",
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
  "~~~~~~~~~~~HDWWW.WWWH~~~~~~~~~~~",
  "~~~~~~~~~~~HD.......H~~~~~~~~~~~",
  "~~~~~~~~~~~HD...@@..H~~~~~~~~~~~",
  "~~~~WWWW~~~HD.......H~~~WWWW~~~~",
  "~~~~WX.GBBBB..DDD..BBBBBG.XW~~~~",
  "~~~~WWWW~~~HHD.....DH~~~WWWW~~~~",
  "~~~~~~~~~~~~~H..D..H~~~~~~~~~~~~",
  "~~WWWWWW~~~~~H..D..H~~~~~WWWWWW~",
  "~~W.....BBBBBBDDDDDBBBBBB.....W~",
  "~~W.M..W~~~~~H..D..H~~~~~W..M.W~",
  "~~W.X..W~~~~~H..D..H~~~~~W..X.W~",
  "~~WWWWWW~~~~~H..D..H~~~~~WWWWWW~",
  "~~~~~~~~~~~~~H..D..H~~~~~~~~~~~~",
  "~~~~~~~~~~~HHH..D..HHH~~~~~~~~~~",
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
  "~~~~~~~~~HWW...DD...WWH~~~~~~~~~",
  "~~~~~~~~~~HH...DD...HH~~~~~~~~~~",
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
  name: 'Chaos Supremo - Rei Possuído',
  x: 15,
  y: 6,
  type: 'boss_chaos',
  isBoss: true,
  stats: {
    hp: 13500,
    maxHp: 13500,
    mp: 999,
    maxMp: 999,
    sp: 0,
    maxSp: 100,
    batPwr: 118,
    def: 44,
    magDef: 48,
    mBlock: 22,
    vel: 25,
    vigor: 72,
    magPwr: 106,
    mov: 4,
    for: 72,
    int: 106
  },
  weapon: WEAPONS.espada_flamejante,
  emoji: '',
  goldReward: 15000,
  expReward: 18000
};

export const dungeonFinal: DungeonArea = {
  id: 'DUNGEON_FINAL',
  name: 'Templo do Caos',
  subtitle: 'Santuário Primordial dos Quatro Ecos',
  theme: 'final',
  entranceFloorId: 'DUNGEON_FINAL_1',
  entranceSpawn: { x: 12, y: 17 },
  floors: [
    {
      id: 'DUNGEON_FINAL_1',
      floorNumber: 1,
      name: 'Templo do Caos - Área 1',
      subtitle: 'Área 1 - Vestíbulo das Memórias e Prisão do Desafio',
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
        'DUNGEON_FINAL_1_5_10': { type: 'item', itemId: 'fenix', name: 'Pena de Fênix das Celas' },
        'DUNGEON_FINAL_1_26_10': { type: 'gold', gold: 1800, name: '1800 Moedas da Prisão Sombria' }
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
      name: 'Templo do Caos - Área 2',
      subtitle: 'Área 2 - Câmara de Terra e Fogo',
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
        'DUNGEON_FINAL_2_24_10': { type: 'item', itemId: 'fenix', name: 'Pena de Fênix Vulcânica' }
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
        name: 'Lich - Eco da Terra',
        x: 6,
        y: 6,
        type: 'boss_terra',
        isBoss: true,
        stats: { hp: 7200, maxHp: 7200, mp: 220, maxMp: 220, sp: 0, maxSp: 100, batPwr: 88, def: 36, magDef: 42, mBlock: 18, vel: 20, vigor: 54, magPwr: 88, mov: 3, for: 54, int: 88 },
        weapon: WEAPONS.cajado_anciao,
        emoji: '',
        goldReward: 3200,
        expReward: 3800
      },
      extraBosses: [
        {
          id: 'rematch_boss_fogo',
          name: 'Marilith - Eco do Fogo',
          x: 24,
          y: 6,
          type: 'boss_fogo',
          isBoss: true,
          stats: { hp: 8200, maxHp: 8200, mp: 260, maxMp: 260, sp: 0, maxSp: 100, batPwr: 102, def: 40, magDef: 38, mBlock: 18, vel: 22, vigor: 64, magPwr: 86, mov: 3, for: 64, int: 86 },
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
      name: 'Templo do Caos - Área 3',
      subtitle: 'Área 3 - Abismo de Água e Torre do Ar',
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
        name: 'Kraken - Eco da Água',
        x: 6,
        y: 5,
        type: 'boss_agua',
        isBoss: true,
        stats: { hp: 9000, maxHp: 9000, mp: 300, maxMp: 300, sp: 0, maxSp: 100, batPwr: 100, def: 38, magDef: 42, mBlock: 20, vel: 21, vigor: 60, magPwr: 94, mov: 3, for: 60, int: 94 },
        weapon: WEAPONS.cajado_anciao,
        emoji: '',
        goldReward: 3800,
        expReward: 4400
      },
      extraBosses: [
        {
          id: 'rematch_boss_ar',
          name: 'Tiamat - Eco do Ar',
          x: 24,
          y: 5,
          type: 'boss_ar',
          isBoss: true,
          stats: { hp: 9800, maxHp: 9800, mp: 340, maxMp: 340, sp: 0, maxSp: 100, batPwr: 108, def: 40, magDef: 42, mBlock: 20, vel: 24, vigor: 66, magPwr: 98, mov: 3, for: 66, int: 98 },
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
      name: 'Templo do Caos - Área 4',
      subtitle: 'Área 4 - Ponte dos Seis Ecos',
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
        'DUNGEON_FINAL_4_28_15': { type: 'item', itemId: 'fenix', name: 'Pena Imortal do Infinito' }
      },
      encounters: {
        expMult: 2.8,
        goldMult: 2.3,
        minEnemies: 0,
        maxEnemies: 0,
        allowedTypes: []
      }
    },
    {
      id: 'DUNGEON_FINAL_5',
      floorNumber: 5,
      name: 'Templo do Caos - Trono Primordial',
      subtitle: 'Área 5 - Altar de Chaos e Origem do Fim',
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
        name: 'Chaos - O Deus da Destruição',
        x: 15,
        y: 6,
        type: 'boss_final',
        isBoss: true,
        stats: { hp: 11200, maxHp: 11200, mp: 550, maxMp: 550, sp: 0, maxSp: 100, batPwr: 106, def: 40, magDef: 44, mBlock: 20, vel: 23, vigor: 68, magPwr: 94, mov: 3, for: 68, int: 94 },
        weapon: WEAPONS.espada_flamejante,
        emoji: '',
        goldReward: 8500,
        expReward: 9500
      }
    }
  ]
};
