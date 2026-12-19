import { MapTile } from '../../types';
import { DungeonArea } from './types';

// DUNGEON PASSAGEM: Caverna dos Renegados
// Complexo subterraneo de 2 andares com salas distintas, corredores estreitos,
// galerias de contrabando, cofres opcionais e um grande rio/lago subterraneo por andar.
// Conecta o Litoral de Pravoca (122, 60) ao Planalto da Cidadela dos Desafios (78, 63).

// Floor 1 (60x28): Tunel Leste
// - Entrada Leste (55,17) -> Encruzilhada Central -> Ponte sobre o Rio Subterraneo -> Posto Oeste -> Saida NW (3,3)
// - Salas opcionais: Alojamento NE, Deposito Norte, Alcova da Fonte SW, Cofre SE
const floor1MapRaw: string[] = [
  'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM', // 0
  'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM', // 1
  'MM.......MMMMMM.....MM.................MMMMMMM............MM', // 2
  'MM.>.....MMMMMM..X..MM..X..............MMMMMMM..........X.MM', // 3
  'MM....W..MMMMMM.....MM...MMMMMMMMM........MMMM..W.........MM', // 4
  'MM.......MMMMMM..M..MM...MMMMMMMMM........................MM', // 5
  'MM....W..MMMMMM..M..MM...MMMMMMMMM..W..MMMMMMM....W.......MM', // 6
  'MMMMM..MMMMMMMM..M..MM..MMMMMMMMMM.....MMMMMMM............MM', // 7
  'MMMMM..MMMMMMMM........MMMMMMMMMMM..MMMMMMMMMMMMMM...MMMMMMM', // 8
  'MMMMM..MM....MM..MMMMM..MM~~~~MMMM..MMMMMMMMMMMMMM...MMMMMMM', // 9
  'MMMMM..MM.MMMMM..MMMMM..MM~~~~MMMM..MMMMMMMMMMMMMM...MMMMMMM', // 10
  'MMMMM..MM.MMMMM..MMMMM..MM~~~~MMMM..MMMMMMMMMMMMMM...MMMMMMM', // 11
  'MMMMM.......MMMM....MM..MM~~~~MMMM.....MMMMMM..MMM...MMMMMMM', // 12
  'MMMMMMMMM.......W...MM..MM~~~~MMMM.W...MMMMMM..MMM...MMMMMMM', // 13
  'MMMMMMMMM.................BBBB.........MMMMMM..MMM...MMMMMMM', // 14
  'MMMMMMMMM...M...W.........BBBB.....W...........MMM........MM', // 15
  'MMMMMMMMM...M...W.......MM~~~~MM...W...MMM.....MMM...W....MM', // 16
  'MMMMMMMMM...M...W...MM..MM~~~~MMMM..W..MMM..............<.MM', // 17
  'MMMMMMMMM...MMMM....MM..MM~~~~MMMM........................MM', // 18
  'MMMMMMMMM...MMMMMMMMMM..MM~~~~MMMM..MMMMMMMM..MMMM...W....MM', // 19
  'MMMMMMMMM...MMMMMMMMMM..MM~~~~MMMM..MMMMMMMM..MMMM........MM', // 20
  'MMM.........MMMMMMMMMM..MM~~~~MMMM..MMMMMMMM..MMMMMMMMMMMMMM', // 21
  'MMM.X.......MMMMMMMMMM..MM~~~~MMMM..MMMM.........MMMMMMMMMMM', // 22
  'MMM...~~....MMMMMMMMMM..MM~~~~MMMM..MMMM....W....MMMMMMMMMMM', // 23
  'MMM..~~~............MM..MM~~~~MMMM..MMMM..X......MMMMMMMMMMM', // 24
  'MMM..~~~........X...MM..MM~~~~MMMM..MMMM.........MMMMMMMMMMM', // 25
  'MMMMMMMMMMMMMMMMMMMMMMMMMM~~~~MMMMMMMMMMMMMMMMMMMMMMMMMMMMMM', // 26
  'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM'  // 27
];

// Floor 2 (60x28): Covil Profundo
// - Escada Leste (56,16) -> Galeria dos Contrabandistas -> Salao do Lago Subterraneo (ilha central com Elixir!)
//   -> Corredor da Prisao Oeste -> Camara de Saida NW (3,2)
// - Salas opcionais: Vigia NE, Galeria Norte, Sala do Tesouro SE, Camara de Armas Sul, Alcova SW
const floor2MapRaw: string[] = [
  'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM', // 0
  'MM.........MMMMMMMMM...................MMMMM..............MM', // 1
  'MM.>...W.X.MMMMMMMMM..X................MMMMM..W...........MM', // 2
  'MM.........MMMMMMMMM.......W..W........MMMMM............X.MM', // 3
  'MM.........MMMMMMMMM...MMMMMMMMMMMMM......................MM', // 4
  'MM...W.....MMMMMMMMM...MMMMMMMMMMMMM...MMMMM..W.....W.....MM', // 5
  'MMMM...MMMMMMMMMMMMMMMMMMMMMMMMMMMMM...MMMMM..............MM', // 6
  'MMMM...MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM...MMMMMMM', // 7
  'MMMM...MMMMMMMMMMMM~~~~~~~~~~~~~~~~~MMMMMMMMMMMMMM...MMMMMMM', // 8
  'MMMM...MMMMMMMMMMMM~~~~~~~~~~~~~~~~~MMMMMMMMMMMMMM...MMMMMMM', // 9
  'MMMM...MMMM........~~~~~~~~~~~~~~~~~...MMMMMMMMMMM...MMMMMMM', // 10
  'MMMM...MMMM.MMMMMM.~~~...........~~~...MMMMMMMMMMM...MMMMMMM', // 11
  'MMMM...MMMM.MMMMMM.~~~...W...W...~~~...MMMMMMMMMMM...MMMMMMM', // 12
  'MMMM...MMMM........BBB.....X.....BBB...........MMM...MMMMMMM', // 13
  'MMMM...MMMM........BBB...........BBB......................MM', // 14
  'MM.....W....MMMMMM.~~~...W...W...~~~...MMMMM...MMM...W....MM', // 15
  'MM..........MMMMMM.~~~...........~~~...W................<.MM', // 16
  'MM.....W....MMMMMM.~~~~~~~BB~~~~~~~~...W..................MM', // 17
  'MM..........MMMMMM.~~~~~~~BB~~~~~~~~...MMMMM...MMM...W....MM', // 18
  'MM..MMMMMMMMMMMMMM.~~~~~~~BB~~~~~~~~...MMMMM...MMM........MM', // 19
  'MM..MMMMMMMMMMMMMM.~~~~~~~BB~~~~~~~~...MMMMM...MMMMMMMMMMMMM', // 20
  'MM..MMMMMMMMMMMMMM.MMMMM......MMMMMM...MMM...MMMMMMMMMMMMMMM', // 21
  'MM..MMMM...MMMMMMM.MMMMM......MMMMMM...MMM........MMMMMMMMMM', // 22
  'MM.........MMMMMMM..............MMMM...MMM...W....MMMMMMMMMM', // 23
  'MM..X..W...MMMMMMM...W......X...MMMM...MMM.....X..MMMMMMMMMM', // 24
  'MM.........MMMMMMM..............MMMM...MMM........MMMMMMMMMM', // 25
  'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM', // 26
  'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM'  // 27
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
  subtitle: 'Passagem Subterrânea para a Cidadela',
  theme: 'passagem',
  entranceFloorId: 'DUNGEON_PASSAGEM_1',
  entranceSpawn: { x: 55, y: 17 },
  floors: [
    {
      id: 'DUNGEON_PASSAGEM_1',
      floorNumber: 1,
      name: 'Caverna dos Renegados - Túnel Leste',
      subtitle: 'Trecho 1 - Passagem Subterrânea',
      map: floor1MapRaw.map(row => row.split('') as MapTile[]),
      stairs: [
        {
          tile: '<',
          fromX: 56,
          fromY: 17,
          targetMapId: 'OVERWORLD',
          targetX: 122,
          targetY: 61,
          sound: 'door'
        },
        {
          tile: '>',
          fromX: 3,
          fromY: 3,
          targetMapId: 'DUNGEON_PASSAGEM_2',
          targetX: 55,
          targetY: 16,
          sound: 'stairs'
        }
      ],
      chests: {
        'DUNGEON_PASSAGEM_1_56_3': { type: 'item', itemId: 'hi_pocao', name: 'Hi-Poção dos Bandidos' },
        'DUNGEON_PASSAGEM_1_24_3': { type: 'item', itemId: 'eter', name: 'Éter dos Contrabandistas' },
        'DUNGEON_PASSAGEM_1_17_3': { type: 'gold', gold: 240, name: '240 Moedas Escondidas' },
        'DUNGEON_PASSAGEM_1_4_22': { type: 'item', itemId: 'antidoto', name: 'Erva Antídoto do Túnel' },
        'DUNGEON_PASSAGEM_1_16_25': { type: 'weapon', weaponId: 'espada_ferro', name: 'Espada de Ferro Pilhada' },
        'DUNGEON_PASSAGEM_1_42_24': { type: 'gold', gold: 280, name: '280 Moedas do Esconderijo' }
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
          fromX: 56,
          fromY: 16,
          targetMapId: 'DUNGEON_PASSAGEM_1',
          targetX: 4,
          targetY: 3,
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
        'DUNGEON_PASSAGEM_2_9_2': { type: 'item', itemId: 'hi_pocao', name: 'Hi-Poção da Vigia Oeste' },
        'DUNGEON_PASSAGEM_2_22_2': { type: 'item', itemId: 'eter', name: 'Éter da Passagem' },
        'DUNGEON_PASSAGEM_2_56_3': { type: 'gold', gold: 320, name: '320 Moedas dos Renegados' },
        'DUNGEON_PASSAGEM_2_27_13': { type: 'item', itemId: 'elixir', name: 'Elixir Roubado' },
        'DUNGEON_PASSAGEM_2_47_24': { type: 'item', itemId: 'fenix', name: 'Pluma de Fênix Oculta' },
        'DUNGEON_PASSAGEM_2_4_24': { type: 'gold', gold: 350, name: '350 Moedas do Cofre Renegado' },
        'DUNGEON_PASSAGEM_2_28_24': { type: 'weapon', weaponId: 'espada_aco', name: 'Lâmina dos Renegados' }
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
