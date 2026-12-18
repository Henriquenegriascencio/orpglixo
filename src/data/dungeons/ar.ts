import { MapTile } from '../../types';
import { WEAPONS } from '../items';
import { DungeonArea } from './types';

// TORRE DA MIRAGEM (Vento / Ar): Torre Celestial Aberta de 6 Andares
// Arquitetura aerea com sacadas abertas (D), parapeitos (H), pilares celestes (M), pontes suspensas (B) e ceu de nuvens animadas (~)

const floor1MapRaw: string[] = [
  "~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
  "~~~~~~~HHHHHHHHHHHHHH~~~~~~~",
  "~~~~~~~HDDDD....DDDDH~~~~~~~",
  "~~~~~~~HD.W..>..W.XDH~~~~~~~",
  "~~~~~~~HD.W.....W..DH~~~~~~~",
  "~~~~~HHHWW........WWHHH~~~~~",
  "~~~~~HD.W..M....M..W.DH~~~~~",
  "~~~HHH..W..........W..HHH~~~",
  "~~~HD...M..........M...DH~~~",
  "~~~HD.X..............X.DH~~~",
  "~~~HD....M........M....DH~~~",
  "~~~HDD...M........M...DDH~~~",
  "~~~HHHHHH..........HHHHHH~~~",
  "~~~~~~HWW..........WWH~~~~~~",
  "~~~~~~HD............DH~~~~~~",
  "~~~~~~HD..M......M..DH~~~~~~",
  "~~~~~~HD..........X.DH~~~~~~",
  "~~~~~~HDDDD......DDDDH~~~~~~",
  "~~~~~~~HHHHHH..HHHHHH~~~~~~~",
  "~~~~~~~~~~~~~BB~~~~~~~~~~~~~",
  "~~~~~~~~~~~HHDDHH~~~~~~~~~~~",
  "~~~~~~~~~~~HH<HHH~~~~~~~~~~~"
];

const floor2MapRaw: string[] = [
  "~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
  "~~~~~~~~HHHHHHHHHHHH~~~~~~~~",
  "~~~~~~~~HDDDD>.DDDDH~~~~~~~~",
  "~~~~~~~~HD..M..M..DH~~~~~~~~",
  "~~~~~~~~HWW......WWH~~~~~~~~",
  "~~~~~~~~HD........DH~~~~~~~~",
  "~~HHHH~~HD..M..M..DH~~HHHH~~",
  "~~HDDH~~HD........DH~~HDDH~~",
  "~~HD.H~~HD..W..W..DH~~H.DH~~",
  "~~HD.DBBDD........DDBBD.DH~~",
  "~~HDX.~~HD........DH~~.XDH~~",
  "~~HD.DBBDD........DDBBD.DH~~",
  "~~HD.H~~HD..W..W..DH~~H.DH~~",
  "~~HDDH~~HD........DH~~HDDH~~",
  "~~HHHH~~HD..M..M..DH~~HHHH~~",
  "~~~~~~~~HWW......WWH~~~~~~~~",
  "~~~~~~~~HD........DH~~~~~~~~",
  "~~~~~~~~HD..M..M..DH~~~~~~~~",
  "~~~~~~~~HDDDD..DDDDH~~~~~~~~",
  "~~~~~~~~~HHHHDDHHHH~~~~~~~~~",
  "~~~~~~~~~~~HH<HHH~~~~~~~~~~~",
  "~~~~~~~~~~~~~~~~~~~~~~~~~~~~"
];

const floor3MapRaw: string[] = [
  "~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
  "~~~~~~~~~HHHHHHHHHH~~~~~~~~~",
  "~~~~~~~~~HDDDDDDDDH~~~~~~~~~",
  "~~~~~~~~~HD.M..M.DH~~~~~~~~~",
  "~~~~~~~~~HD..X...DH~~~~~~~~~",
  "~~~~~~~~~HHH....HHH~~~~~~~~~",
  "~~~~~~~~~~~~~BB~~~~~~~~~~~~~",
  "~~~~HHHH~~~~~BB~~~~~HHHH~~~~",
  "~~~~HDDH~~~HHDDHH~~~HDDH~~~~",
  "~~HHH..HHHHHD..DHHHHH..HHH~~",
  "~~H<D..BBBB..MM..BBBB..D>H~~",
  "~~HHH..HHHHHD..DHHHHH..HHH~~",
  "~~~~HDDH~~~HHDDHH~~~HDDH~~~~",
  "~~~~HHHH~~~~~BB~~~~~HHHH~~~~",
  "~~~~~~~~~~~~~BB~~~~~~~~~~~~~",
  "~~~~~~~~~HHH....HHH~~~~~~~~~",
  "~~~~~~~~~HD......DH~~~~~~~~~",
  "~~~~~~~~~HD..M..MDH~~~~~~~~~",
  "~~~~~~~~~HDDDDXDDDH~~~~~~~~~",
  "~~~~~~~~~HHHHHHHHHH~~~~~~~~~",
  "~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
  "~~~~~~~~~~~~~~~~~~~~~~~~~~~~"
];

const floor4MapRaw: string[] = [
  "~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
  "~~~~~~~~HHHHHHHHHHHH~~~~~~~~",
  "~~~~~~~~HDDDD..>DDDH~~~~~~~~",
  "~~~~~~~~HD..M..M..DH~~~~~~~~",
  "~~~HHHHHHWW......WWHHHHHH~~~",
  "~~~HDDX.BB........BB.XDDH~~~",
  "~~~HDD..HHD......DHH..DDH~~~",
  "~~~HHHHHHHD..MM..DHHHHHHH~~~",
  "~~~~~~~~~HD......DH~~~~~~~~~",
  "~~~~~~~~~HBB....BBH~~~~~~~~~",
  "~~~~~~~~~~HD....DH~~~~~~~~~~",
  "~~~~~~~~~HBB....BBH~~~~~~~~~",
  "~~~~~~~~~HD......DH~~~~~~~~~",
  "~~~HHHHHHHD..MM..DHHHHHHH~~~",
  "~~~HDD..HHD......DHH..DDH~~~",
  "~~~HDD..BB........BB..DDH~~~",
  "~~~HHX..W..........W..XHH~~~",
  "~~~HHHHHHW........WHHHHHH~~~",
  "~~~~~~~~HD........DH~~~~~~~~",
  "~~~~~~~~HDDDD<DDDDDH~~~~~~~~",
  "~~~~~~~~HHHHHHHHHHHH~~~~~~~~",
  "~~~~~~~~~~~~~~~~~~~~~~~~~~~~"
];

const floor5MapRaw: string[] = [
  "~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
  "~~~~~~~~HHHHHHHHHHHH~~~~~~~~",
  "~~~~~~~~HDDDD..>DDDH~~~~~~~~",
  "~~~~~~~~HD..M..M..DH~~~~~~~~",
  "~~~~HHHHHWW......WWHHHHH~~~~",
  "~~~~HDDX............XDDH~~~~",
  "~~~~HD...M........M...DH~~~~",
  "~~~~HD................DH~~~~",
  "~~~~HWW..M........M..WWH~~~~",
  "~~~~HD................DH~~~~",
  "~~~~HD.......@........DH~~~~",
  "~~~~HD................DH~~~~",
  "~~~~HWW..M........M..WWH~~~~",
  "~~~~HD................DH~~~~",
  "~~~~HD...M........M...DH~~~~",
  "~~~~HDDX............XDDH~~~~",
  "~~~~HHHHHWW......WWHHHHH~~~~",
  "~~~~~~~~HD..M..M..DH~~~~~~~~",
  "~~~~~~~~HDDDD..DDDDH~~~~~~~~",
  "~~~~~~~~~HHHH<HHHHH~~~~~~~~~",
  "~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
  "~~~~~~~~~~~~~~~~~~~~~~~~~~~~"
];

const floor6MapRaw: string[] = [
  "~~~~~~~~~~~~~~~~~~~~~~~~~~~~",
  "~~~~~~~HHHHHHHHHHHHHH~~~~~~~",
  "~~~~~~~HDDDDDDDDDDDDH~~~~~~~",
  "~~~~~HHH..M......M..HHH~~~~~",
  "~~~~~HDX............XDH~~~~~",
  "~~~~~HD...W......W...DH~~~~~",
  "~~~~HHD..M........M..DHH~~~~",
  "~~~~HD................DH~~~~",
  "~~~~HD.......@........DH~~~~",
  "~~~~HD................DH~~~~",
  "~~~~HHD..M........M..DHH~~~~",
  "~~~~~HD...W......W...DH~~~~~",
  "~~~~~HDX............XDH~~~~~",
  "~~~~~HHH..M......M..HHH~~~~~",
  "~~~~~~~HDDDD....DDDDH~~~~~~~",
  "~~~~~~~~HHHHHBBHHHHH~~~~~~~~",
  "~~~~~~~~~~~~~BB~~~~~~~~~~~~~",
  "~~~~~~~~~~~~~BB~~~~~~~~~~~~~",
  "~~~~~~~~~~~HHDDHH~~~~~~~~~~~",
  "~~~~~~~~~~~HDDDDH~~~~~~~~~~~",
  "~~~~~~~~~~~HH<HHH~~~~~~~~~~~",
  "~~~~~~~~~~~~~~~~~~~~~~~~~~~~"
];

export const dungeonAr: DungeonArea = {
  id: 'DUNGEON_AR',
  name: 'Torre da Miragem',
  subtitle: 'Torre Celeste de Sacadas Abertas',
  theme: 'ar',
  entranceFloorId: 'DUNGEON_AR_1',
  entranceSpawn: { x: 13, y: 20 },
  floors: [
    {
      id: 'DUNGEON_AR_1',
      floorNumber: 1,
      name: 'Torre da Miragem - 1F',
      subtitle: 'Nível 1 - Átrium Aberto e Sacadas do Sul',
      map: floor1MapRaw.map(row => row.split('') as MapTile[]),
      stairs: [
        {
          tile: '>',
          fromX: 13,
          fromY: 3,
          targetMapId: 'DUNGEON_AR_2',
          targetX: 13,
          targetY: 19,
          sound: 'stairs'
        },
        {
          tile: '<',
          fromX: 13,
          fromY: 21,
          targetMapId: 'OVERWORLD',
          targetX: 130,
          targetY: 40,
          sound: 'door'
        }
      ],
      chests: {
        'DUNGEON_AR_1_18_3': { type: 'item', itemId: 'hi_pocao', name: 'Hi-Poção Celestial' },
        'DUNGEON_AR_1_6_9': { type: 'gold', gold: 600, name: '600 Moedas dos Ventos' },
        'DUNGEON_AR_1_21_9': { type: 'item', itemId: 'eter', name: 'Éter Astral' },
        'DUNGEON_AR_1_18_16': { type: 'gold', gold: 600, name: '600 Moedas dos Ventos' }
      },
      encounters: {
        expMult: 1.6,
        goldMult: 1.4,
        minEnemies: 3,
        maxEnemies: 5,
        allowedTypes: ['harpa', 'mago_arcano', 'elemental']
      }
    },
    {
      id: 'DUNGEON_AR_2',
      floorNumber: 2,
      name: 'Torre da Miragem - 2F',
      subtitle: 'Nível 2 - Galeria das Nuvens e Sacadas Laterais',
      map: floor2MapRaw.map(row => row.split('') as MapTile[]),
      stairs: [
        {
          tile: '<',
          fromX: 13,
          fromY: 20,
          targetMapId: 'DUNGEON_AR_1',
          targetX: 13,
          targetY: 4,
          sound: 'stairs'
        },
        {
          tile: '>',
          fromX: 13,
          fromY: 2,
          targetMapId: 'DUNGEON_AR_3',
          targetX: 4,
          targetY: 10,
          sound: 'stairs'
        }
      ],
      chests: {
        'DUNGEON_AR_2_4_10': { type: 'item', itemId: 'eter', name: 'Éter Cristalino do Ar' },
        'DUNGEON_AR_2_23_10': { type: 'weapon', weaponId: 'adaga_mitril', name: 'Adaga das Rajadas' }
      },
      encounters: {
        expMult: 1.7,
        goldMult: 1.45,
        minEnemies: 3,
        maxEnemies: 5,
        allowedTypes: ['mago_arcano', 'elemental', 'harpa']
      }
    },
    {
      id: 'DUNGEON_AR_3',
      floorNumber: 3,
      name: 'Torre da Miragem - 3F',
      subtitle: 'Nível 3 - Passarelas Suspensas sobre o Céu',
      map: floor3MapRaw.map(row => row.split('') as MapTile[]),
      stairs: [
        {
          tile: '<',
          fromX: 3,
          fromY: 10,
          targetMapId: 'DUNGEON_AR_2',
          targetX: 13,
          targetY: 3,
          sound: 'stairs'
        },
        {
          tile: '>',
          fromX: 24,
          fromY: 10,
          targetMapId: 'DUNGEON_AR_4',
          targetX: 13,
          targetY: 18,
          sound: 'stairs'
        }
      ],
      chests: {
        'DUNGEON_AR_3_13_4': { type: 'item', itemId: 'elixir', name: 'Elixir dos Quatro Ventos' },
        'DUNGEON_AR_3_14_18': { type: 'gold', gold: 750, name: '750 Moedas Antigas' }
      },
      encounters: {
        expMult: 1.8,
        goldMult: 1.5,
        minEnemies: 3,
        maxEnemies: 5,
        allowedTypes: ['elemental', 'harpa', 'mago_arcano']
      }
    },
    {
      id: 'DUNGEON_AR_4',
      floorNumber: 4,
      name: 'Torre da Miragem - 4F',
      subtitle: 'Nível 4 - Terraços Aéreos e Jardins das Nuvens',
      map: floor4MapRaw.map(row => row.split('') as MapTile[]),
      stairs: [
        {
          tile: '<',
          fromX: 13,
          fromY: 19,
          targetMapId: 'DUNGEON_AR_3',
          targetX: 23,
          targetY: 10,
          sound: 'stairs'
        },
        {
          tile: '>',
          fromX: 15,
          fromY: 2,
          targetMapId: 'DUNGEON_AR_5',
          targetX: 13,
          targetY: 18,
          sound: 'stairs'
        }
      ],
      chests: {
        'DUNGEON_AR_4_6_5': { type: 'item', itemId: 'fenix', name: 'Pena de Fênix Celeste' },
        'DUNGEON_AR_4_21_5': { type: 'gold', gold: 850, name: '850 Moedas Celestes' },
        'DUNGEON_AR_4_5_16': { type: 'item', itemId: 'eter', name: 'Éter Puro das Nuvens' },
        'DUNGEON_AR_4_22_16': { type: 'weapon', weaponId: 'espada_flamejante', name: 'Lâmina Eólica' }
      },
      encounters: {
        expMult: 1.85,
        goldMult: 1.55,
        minEnemies: 3,
        maxEnemies: 5,
        allowedTypes: ['harpa', 'mago_arcano', 'elemental']
      }
    },
    {
      id: 'DUNGEON_AR_5',
      floorNumber: 5,
      name: 'Torre da Miragem - 5F',
      subtitle: 'Nível 5 - Observatório Aberto dos Ventos',
      map: floor5MapRaw.map(row => row.split('') as MapTile[]),
      stairs: [
        {
          tile: '<',
          fromX: 13,
          fromY: 19,
          targetMapId: 'DUNGEON_AR_4',
          targetX: 14,
          targetY: 2,
          sound: 'stairs'
        },
        {
          tile: '>',
          fromX: 15,
          fromY: 2,
          targetMapId: 'DUNGEON_AR_6',
          targetX: 13,
          targetY: 19,
          sound: 'stairs'
        }
      ],
      chests: {
        'DUNGEON_AR_5_7_5': { type: 'item', itemId: 'elixir', name: 'Elixir do Firmamento' },
        'DUNGEON_AR_5_20_5': { type: 'gold', gold: 1000, name: '1000 Moedas Celestiais' },
        'DUNGEON_AR_5_7_15': { type: 'weapon', weaponId: 'cajado_anciao', name: 'Cajado Tempestuoso' },
        'DUNGEON_AR_5_20_15': { type: 'item', itemId: 'fenix', name: 'Pena de Fênix Ancestral' }
      },
      encounters: {
        expMult: 1.9,
        goldMult: 1.6,
        minEnemies: 0,
        maxEnemies: 0,
        allowedTypes: []
      },
      isMiniBossFloor: true,
      miniBoss: {
        id: 'mini_boss_ar',
        name: 'Vento Tempestuoso',
        x: 13,
        y: 10,
        type: 'mini_boss_ar',
        isMiniBoss: true,
        stats: { hp: 6800, maxHp: 6800, mp: 220, maxMp: 220, sp: 0, maxSp: 100, batPwr: 82, def: 30, magDef: 32, mBlock: 16, vel: 20, vigor: 46, magPwr: 80, mov: 3, for: 46, int: 80 },
        weapon: WEAPONS.cajado_anciao,
        emoji: '',
        goldReward: 2000,
        expReward: 2300
      }
    },
    {
      id: 'DUNGEON_AR_6',
      floorNumber: 6,
      name: 'Torre da Miragem - 6F',
      subtitle: 'Nível 6 - Pináculo Celeste e Altar de Tiamat',
      map: floor6MapRaw.map(row => row.split('') as MapTile[]),
      stairs: [
        {
          tile: '<',
          fromX: 13,
          fromY: 20,
          targetMapId: 'DUNGEON_AR_5',
          targetX: 14,
          targetY: 2,
          sound: 'stairs'
        }
      ],
      chests: {
        'DUNGEON_AR_6_7_4': { type: 'item', itemId: 'fenix', name: 'Pena de Fênix Mítica' },
        'DUNGEON_AR_6_20_4': { type: 'weapon', weaponId: 'espada_flamejante', name: 'Espada do Dragão Celeste' },
        'DUNGEON_AR_6_7_12': { type: 'gold', gold: 1200, name: '1200 Moedas de Tiamat' },
        'DUNGEON_AR_6_20_12': { type: 'item', itemId: 'elixir', name: 'Elixir Supremo do Ar' }
      },
      encounters: {
        expMult: 2.1,
        goldMult: 1.8,
        minEnemies: 0,
        maxEnemies: 0,
        allowedTypes: []
      },
      isBossFloor: true,
      boss: {
        id: 'boss_ar',
        name: 'Tiamat - O Dragão das Tempestades',
        x: 13,
        y: 8,
        type: 'boss_ar',
        isBoss: true,
        stats: { hp: 9200, maxHp: 9200, mp: 300, maxMp: 300, sp: 0, maxSp: 100, batPwr: 94, def: 34, magDef: 36, mBlock: 18, vel: 22, vigor: 54, magPwr: 88, mov: 3, for: 54, int: 88 },
        weapon: WEAPONS.espada_flamejante,
        emoji: '',
        goldReward: 3000,
        expReward: 3400
      }
    }
  ]
};
