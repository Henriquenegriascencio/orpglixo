import { MapTile } from '../../types';
import { WEAPONS } from '../items';
import { DungeonArea } from './types';

// DUNGEON DESAFIO: Cidadela dos Desafios
// 1F: Coliseu dos Desafios (arena de batalhas com portao norte secreto)
// 2F: Prisao Secreta - Ala das Celas (celas com grades de ferro e armadilhas no chao)
// 3F: Prisao Profunda - Camara do Carcereiro (celas de seguranca maxima e altar do chefe)

const floor1MapRaw: string[] = [
  "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW",
  "WWWWWWWWWWWWWW.>..WWWWWWWWWWWWWW",
  "WWWWWWWWWWWWWW....WWWWWWWWWWWWWW",
  "WWWWWWWWWWWWWW....WWWWWWWWWWWWWW",
  "W..MMMM..WWWWWWGGWWWWWW..MMMM..W",
  "W..............................W",
  "W....W..W..............W..W....W",
  "W......DDDDDDDDDDDDDDDDDD......W",
  "W..W...DDDDDDDDDDDDDDDDDD...W..W",
  "W.X....DDDDDDDDDDDDDDDDDD....X.W",
  "W..W...DDDDDDDDDDDDDDDDDD...W..W",
  "W......DDDDDDDDDDDDDDDDDD......W",
  "W..W...DDDDDDDDDDDDDDDDDD...W..W",
  "W......DDDDDDDDDDDDDDDDDD......W",
  "W..W...DDDDDDDDDDDDDDDDDD...W..W",
  "W......DDDDDDDDDDDDDDDDDD......W",
  "W....W..W..............W..W....W",
  "W..............................W",
  "W..W........W......W........W..W",
  "W..............................W",
  "W...............<..............W",
  "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW"
];

const floor2MapRaw: string[] = [
  "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW",
  "WWWWWWWWWW.....<......WWWWWWWWWW",
  "WWWWWWWWWW..M......M..WWWWWWWWWW",
  "W.X.....I......S.......I.....X.W",
  "W.......G..............G.......W",
  "W.......I..............I.......W",
  "WWWWWWWWW....M....M....WWWWWWWWW",
  "W.......I..S........S..I.......W",
  "W.......G..............G.......W",
  "W.......I......M.......I.......W",
  "WWWWWWWWW..............WWWWWWWWW",
  "W.......I..............I.......W",
  "W..X....G......S.......G....X..W",
  "W.......I..............I.......W",
  "WWWWWWWWW....M....M....WWWWWWWWW",
  "W.......I..S........S..I.......W",
  "W.......G..............G.......W",
  "W.......I..............I.......W",
  "WWWWWWWWW......S.......WWWWWWWWW",
  "WWWWWWWWWW............WWWWWWWWWW",
  "WWWWWWWWWW.....>......WWWWWWWWWW",
  "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW"
];

const floor3MapRaw: string[] = [
  "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW",
  "WWWWWWWWW..MMMM..MMMM..WWWWWWWWW",
  "WWWWWWWWW..............WWWWWWWWW",
  "WWWWWWWWW..W........W..WWWWWWWWW",
  "WWWWWWWWW..............WWWWWWWWW",
  "WWWWWWWWW..M........M..WWWWWWWWW",
  "WWWWWWWWW..............WWWWWWWWW",
  "WWWWWWWWW......@.......WWWWWWWWW",
  "WWWWWWWWW..............WWWWWWWWW",
  "WWWWWWWWW..W........W..WWWWWWWWW",
  "W.......I..............I.......W",
  "W...X...G..............G...X...W",
  "W.......I..............I.......W",
  "WWWWWWWWW.....SSS......WWWWWWWWW",
  "W.......I..............I.......W",
  "W.......G..............G.......W",
  "W.......I..............I.......W",
  "WWWWWWWWW..............WWWWWWWWW",
  "WWWWWWWWWW..M......M..WWWWWWWWWW",
  "WWWWWWWWWW............WWWWWWWWWW",
  "WWWWWWWWWW.....<......WWWWWWWWWW",
  "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW"
];

export const dungeonDesafio: DungeonArea = {
  id: 'DUNGEON_DESAFIO',
  name: 'Cidadela dos Desafios',
  subtitle: 'Coliseu e Prisao Secreta',
  theme: 'desafio',
  entranceFloorId: 'DUNGEON_DESAFIO_1',
  entranceSpawn: { x: 15, y: 19 },
  floors: [
    {
      id: 'DUNGEON_DESAFIO_1',
      floorNumber: 1,
      name: 'Coliseu dos Desafios - Arena Central',
      subtitle: 'Nivel 1 - Arena de Batalhas do Coliseu',
      map: floor1MapRaw.map(row => row.split('') as MapTile[]),
      stairs: [
        {
          tile: '>',
          fromX: 15,
          fromY: 1,
          targetMapId: 'DUNGEON_DESAFIO_2',
          targetX: 15,
          targetY: 2,
          sound: 'stairs'
        },
        {
          tile: '<',
          fromX: 16,
          fromY: 20,
          targetMapId: 'OVERWORLD',
          targetX: 80,
          targetY: 52,
          sound: 'door'
        }
      ],
      chests: {
        'DUNGEON_DESAFIO_1_2_9': { type: 'item', itemId: 'hi_pocao', name: 'Hi-Pocao da Arena do Coliseu' },
        'DUNGEON_DESAFIO_1_29_9': { type: 'gold', gold: 350, name: '350 Moedas dos Campeoes' }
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
        id: 'mini_boss_desafio',
        name: 'Campeao do Coliseu',
        x: 15,
        y: 11,
        type: 'mini_boss_desafio',
        isMiniBoss: true,
        stats: { hp: 2400, maxHp: 2400, mp: 80, maxMp: 80, sp: 0, maxSp: 100, batPwr: 48, def: 22, magDef: 20, mBlock: 14, vel: 14, vigor: 30, magPwr: 28, mov: 3, for: 30, int: 28 },
        weapon: WEAPONS.espada_aco,
        emoji: '',
        goldReward: 450,
        expReward: 500
      }
    },
    {
      id: 'DUNGEON_DESAFIO_2',
      floorNumber: 2,
      name: 'Prisao Secreta - Ala das Celas',
      subtitle: 'Nivel 2 - Masmorra Oculta do Coliseu',
      map: floor2MapRaw.map(row => row.split('') as MapTile[]),
      stairs: [
        {
          tile: '<',
          fromX: 15,
          fromY: 1,
          targetMapId: 'DUNGEON_DESAFIO_1',
          targetX: 15,
          targetY: 2,
          sound: 'stairs'
        },
        {
          tile: '>',
          fromX: 15,
          fromY: 20,
          targetMapId: 'DUNGEON_DESAFIO_3',
          targetX: 15,
          targetY: 19,
          sound: 'stairs'
        }
      ],
      chests: {
        'DUNGEON_DESAFIO_2_2_3': { type: 'item', itemId: 'eter', name: 'Eter da Cela Noroeste' },
        'DUNGEON_DESAFIO_2_29_3': { type: 'gold', gold: 400, name: '400 Moedas da Cela Nordeste' },
        'DUNGEON_DESAFIO_2_3_12': { type: 'item', itemId: 'elixir', name: 'Elixir do Carcereiro' },
        'DUNGEON_DESAFIO_2_28_12': { type: 'item', itemId: 'hi_pocao', name: 'Hi-Pocao dos Prisioneiros' }
      },
      encounters: {
        expMult: 1.35,
        goldMult: 1.25,
        minEnemies: 2,
        maxEnemies: 4,
        allowedTypes: ['esqueleto', 'fantasma', 'cavaleiro_renegado']
      }
    },
    {
      id: 'DUNGEON_DESAFIO_3',
      floorNumber: 3,
      name: 'Prisao Profunda - Camara do Carcereiro',
      subtitle: 'Nivel 3 - Cela Ancestral do Cavaleiro Sombrio',
      map: floor3MapRaw.map(row => row.split('') as MapTile[]),
      stairs: [
        {
          tile: '<',
          fromX: 15,
          fromY: 20,
          targetMapId: 'DUNGEON_DESAFIO_2',
          targetX: 15,
          targetY: 19,
          sound: 'stairs'
        }
      ],
      chests: {
        'DUNGEON_DESAFIO_3_4_11': { type: 'weapon', weaponId: 'espada_aco', name: 'Lamina dos Campeoes' },
        'DUNGEON_DESAFIO_3_27_11': { type: 'item', itemId: 'fenix', name: 'Pena de Fenix Sagrada' }
      },
      encounters: {
        expMult: 1.45,
        goldMult: 1.35,
        minEnemies: 0,
        maxEnemies: 0,
        allowedTypes: []
      },
      isBossFloor: true,
      boss: {
        id: 'boss_desafio',
        name: 'Cavaleiro Sombrio Ancestral',
        x: 15,
        y: 7,
        type: 'boss_desafio',
        isBoss: true,
        stats: { hp: 3600, maxHp: 3600, mp: 120, maxMp: 120, sp: 0, maxSp: 100, batPwr: 56, def: 26, magDef: 24, mBlock: 16, vel: 16, vigor: 34, magPwr: 36, mov: 3, for: 34, int: 36 },
        weapon: WEAPONS.espada_aco,
        emoji: '',
        goldReward: 700,
        expReward: 780
      }
    }
  ]
};
