import { MapTile } from '../../types';
import { ITEMS, WEAPONS } from '../items';
import { PRAVOCA_FORGE_EQUIPMENT } from '../../utils/equipmentData';
import { TownArea } from './types';

// CIDADE DE PRAVOCA: Vila das Forjas e Mineracao de Pravoca
// Mapa exterior assimetrico 34x22 escavado na rocha com canal termico e patio industrial

const exteriorMapRaw: string[] = [
  "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM",
  "M.GGGG.L...MMM.....X..M..L..GGGG.M",
  "M.EEEEEEEE..M.........M..........M",
  "M.EEEEEEEE.....L...L....PPPPPPP..M",
  "M.EEEEEEEE..............PPPPPPP.MM",
  "M.EEEEEEEE..MMM.........PPPPPPP..M",
  "M....L.......M............L......M",
  "M..MM...................M........M",
  "M......MM~~~~~~BB~~~~~~~~BB~~~~~.M",
  "M......MM~~~~~~BB~~~~~~~~BB~~~~~.M",
  "M...L.......M.......L.......M....M",
  "M.MMM....................GGGG....M",
  "M..........L.........IIIIIIII.L..M",
  "M..HHHHHH............IIIIIIII....M",
  "M..HHHHHH..MMM.......IIIIIIII.MM.M",
  "M..HHHHHH..M.........IIIIIIII.MM.M",
  "M.L.............L........L.......M",
  "M..GGGG..............L....GGGG...M",
  "M..MM......L........L.....G~~G...M",
  "M.X..GGGG.............GGGGGGGG..MM",
  "M....GGGG.....<<<<....GGGG.......M",
  "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM"
];

// 5. PRAVOCA - CABANA DOS MINERADORES (22x16): Dormitorio oeste, refeitorio e escritorio leste
const interiorHouseRaw: string[] = [
  "WWWWWWWWWWWWWWWWWWWWWW",
  "W.II.II.W..HH...BBBB.W",
  "W.II.II.W............W",
  "W.......W............W",
  "W.BB.............TTT.W",
  "W...........TT....N..W",
  "W...........TT....N..W",
  "W.......W.........N..W",
  "W.X.....W....NN...N..W",
  "W.......W....NN......W",
  "WWWWWW.WW....NN.WWWWWW",
  "W............NN.W....W",
  "W............NN......W",
  "W............NN.W..X.W",
  "W...........<<<<W....W",
  "WWWWWWWWWWWWWWWWWWWWWW"
];

// 6. PRAVOCA - EMPORIO DOS EXPLOSIVOS (24x16): Paiol ao noroeste e balcao em L no nordeste
const interiorShopRaw: string[] = [
  "WWWWWWWWWWWWWWWWWWWWWWWW",
  "W.BBBB.W..BBBB.........W",
  "W......W...............W",
  "W.X....W........T....B.W",
  "W......W........T......W",
  "W.BB...W........TTTTT..W",
  "W......W..........N....W",
  "WWWW.WWW..........N....W",
  "W...........NN....N....W",
  "W...........NN....N....W",
  "W..TT.......NN..WWW.WWWW",
  "W..TT.......NN..W......W",
  "W...........NN..W......W",
  "W...........NN..W....X.W",
  "W..........<<<<.W......W",
  "WWWWWWWWWWWWWWWWWWWWWWWW"
];

// 7. PRAVOCA - FORJA VULCANICA (24x17): Sala de moldes a oeste + duas baias de fundicao
const interiorToolsmithRaw: string[] = [
  "WWWWWWWWWWWWWWWWWWWWWWWW",
  "W.BBBB.W.EEE.HH..HH.EEEW",
  "W......W...............W",
  "W.X....W...............W",
  "W......W...............W",
  "W.BB...W...............W",
  "W......W...............W",
  "W......W...............W",
  "W......W....TTTTT......W",
  "W......W......NN.......W",
  "W......W......NN.......W",
  "W.............NN.......W",
  "W.............NN..WW.WWW",
  "W.TT...W......NN..W....W",
  "W.TT...W......NN..W..X.W",
  "W......W.....<<<<.W....W",
  "WWWWWWWWWWWWWWWWWWWWWWWW"
];

// 8. PRAVOCA - ESTALAGEM DAS BRASAS (24x16): Alojamento oeste, lareira central e bar em L a leste
const interiorInnRaw: string[] = [
  "WWWWWWWWWWWWWWWWWWWWWWWW",
  "W.II.B.W..BBBB.........W",
  "W.II...W...............W",
  "W......W........T...XW.W",
  "W...............T......W",
  "W.II...W........TTTTT..W",
  "W.II...W....NNN...N....W",
  "W......W...N...N..N....W",
  "W......W...N.HHH..N....W",
  "W......W...N...N..N....W",
  "W......W....NNN...N....W",
  "W..........NN....TT....W",
  "W......W...NN....TT....W",
  "W.X....W...NN..........W",
  "W......W..<<<<.........W",
  "WWWWWWWWWWWWWWWWWWWWWWWW"
];

export const townPravoca: TownArea = {
  id: 'TOWN_PRAVOCA',
  name: 'Cidade de Pravoca',
  subtitle: 'Vila das Forjas e Mineracao de Pravoca',
  welcomeMessage: 'Bem-vindo a Pravoca! O centro mineiro e forjador aos pes das cordilheiras vulcanicas.',
  innCost: 0,
  entranceSpawn: { x: 15, y: 18 },
  exteriorMap: exteriorMapRaw.map(row => row.split('') as MapTile[]),
  buildings: [
    { townId: 'TOWN_PRAVOCA', type: 'TOOLSMITH', name: 'Forja Vulcanica', minX: 2, maxX: 9, minY: 2, maxY: 5, doorstepX: 6, doorstepY: 6, interiorMap: 'INTERIOR_PRAVOCA_TOOLSMITH' },
    { townId: 'TOWN_PRAVOCA', type: 'SHOP', name: 'Emporio dos Explosivos', minX: 24, maxX: 30, minY: 3, maxY: 5, doorstepX: 27, doorstepY: 6, interiorMap: 'INTERIOR_PRAVOCA_SHOP' },
    { townId: 'TOWN_PRAVOCA', type: 'HOUSE', name: 'Cabana dos Mineradores', minX: 3, maxX: 8, minY: 13, maxY: 15, doorstepX: 5, doorstepY: 16, interiorMap: 'INTERIOR_PRAVOCA_HOUSE' },
    { townId: 'TOWN_PRAVOCA', type: 'INN', name: 'Estalagem das Brasas', minX: 21, maxX: 28, minY: 12, maxY: 15, doorstepX: 24, doorstepY: 16, interiorMap: 'INTERIOR_PRAVOCA_INN' }
  ],
  interiors: {
    INTERIOR_PRAVOCA_HOUSE: {
      name: 'Residencia dos Mineradores',
      subtitle: 'Cabana do Mestre Barnaby',
      welcomeMessage: 'Picaretas, lanternas de oleo e amostras de minerais brutos decoram esta rustica cabana em L.',
      entranceSpawn: { x: 13, y: 13 },
      map: interiorHouseRaw.map(row => row.split('') as MapTile[]),
      npcs: [
        {
          id: 'pravoca_house_barnaby',
          name: 'Mestre Barnaby',
          role: 'Engenheiro das Minas',
          avatar: '',
          x: 18,
          y: 3,
          facingDir: 0,
          spriteType: 'elder',
          dialogue: [
            'Bem-vindos ao alojamento dos mineradores!',
            'Mapeio as galerias de minerio aqui na mesa de engenharia enquanto a equipe descansa no dormitorio ao lado.',
            'Fiquem a vontade para conferir os suprimentos na despensa do canto sudeste!'
          ]
        }
      ],
      chests: {
        'INTERIOR_PRAVOCA_HOUSE_2_8': { type: 'item', itemId: 'eter', name: 'Eter do Construtor Naval' },
        'INTERIOR_PRAVOCA_HOUSE_19_13': { type: 'gold', gold: 220, name: '220 Moedas de Ouro' }
      }
    },
    INTERIOR_PRAVOCA_SHOP: {
      name: 'Emporio de Explosivos',
      subtitle: 'Mercado de Minerios e Polvora de Pravoca',
      welcomeMessage: 'Caixas de polvora vulcanica, paiol isolado e frascos de reagentes preenchem o deposito.',
      entranceSpawn: { x: 12, y: 13 },
      map: interiorShopRaw.map(row => row.split('') as MapTile[]),
      npcs: [
        {
          id: 'pravoca_shop_silas',
          name: 'Mercador Silas',
          role: 'Balconista de Reagentes',
          avatar: '',
          x: 18,
          y: 4,
          facingDir: 0,
          spriteType: 'merchant',
          dialogue: [
            'Bem-vindos ao Emporio de Explosivos e Minerios de Pravoca!',
            'Aqui temos a autentica Bomba Vulcanica de Polvora, que causa dano explosivo em todos os monstros, e o Elixir das Brasas!',
            'Venham ao balcao em L no canto nordeste para reabastecer sua bolsa!'
          ]
        }
      ],
      shopItems: [
        { ...ITEMS.pocao, count: 99, price: 25 },
        { ...ITEMS.hi_pocao, count: 99, price: 80 },
        { ...ITEMS.eter, count: 99, price: 75 },
        { ...ITEMS.antidoto, count: 99, price: 30 },
        { ...ITEMS.fenix, count: 99, price: 150 },
        { ...ITEMS.elixir, count: 99, price: 500 },
        { ...ITEMS.bomba_pirata, count: 99, price: 200 },
        { ...ITEMS.rum_marujo, count: 99, price: 70 }
      ],
      chests: {
        'INTERIOR_PRAVOCA_SHOP_2_3': { type: 'gold', gold: 250, name: '250 Moedas do Emporio' },
        'INTERIOR_PRAVOCA_SHOP_21_13': { type: 'item', itemId: 'hi_pocao', name: 'Hi-Pocao da Prateleira' }
      }
    },
    INTERIOR_PRAVOCA_TOOLSMITH: {
      name: 'Forja Vulcanica',
      subtitle: 'Oficina de Forja de Pravoca',
      welcomeMessage: 'Fagulhas brilhantes de duas grandes baias de fundicao aquecem o chao de pedra.',
      entranceSpawn: { x: 14, y: 14 },
      map: interiorToolsmithRaw.map(row => row.split('') as MapTile[]),
      npcs: [
        {
          id: 'pravoca_toolsmith_thorne',
          name: 'Ferreiro Thorne',
          role: 'Mestre Forjador',
          avatar: '',
          x: 14,
          y: 7,
          facingDir: 0,
          spriteType: 'blacksmith',
          dialogue: [
            'Bem-vindos a Forja Vulcanica de Pravoca!',
            'Trabalho com ligas temperadas em duas fornalhas duplas: espadas flamejantes, armaduras de aco, escudos e tridentes.',
            'Aproximem-se da bancada central para conferir os armamentos forjados no fogo!'
          ]
        }
      ],
      toolsmithWeapons: [
        WEAPONS.espada_aco,
        WEAPONS.espada_flamejante,
        WEAPONS.arco_longo,
        WEAPONS.arco_elfico,
        WEAPONS.cajado_arcano,
        WEAPONS.cajado_anciao,
        WEAPONS.tridente_sagrado
      ],
      toolsmithEquipment: PRAVOCA_FORGE_EQUIPMENT,
      chests: {
        'INTERIOR_PRAVOCA_TOOLSMITH_2_3': { type: 'gold', gold: 280, name: '280 Moedas da Bigorna' },
        'INTERIOR_PRAVOCA_TOOLSMITH_21_14': { type: 'weapon', weaponId: 'espada_aco', name: 'Espada de Aco Vulcanica' }
      }
    },
    INTERIOR_PRAVOCA_INN: {
      name: 'Estalagem das Brasas',
      subtitle: 'Pousada Termica de Pravoca',
      welcomeMessage: 'Uma grande lareira central irradia calor constante entre o dormitorio oeste e o bar.',
      entranceSpawn: { x: 11, y: 13 },
      map: interiorInnRaw.map(row => row.split('') as MapTile[]),
      npcs: [
        {
          id: 'pravoca_inn_wendy',
          name: 'Taberneira Wendy',
          role: 'Estalajadeira Chefe',
          avatar: '',
          x: 18,
          y: 4,
          facingDir: 0,
          spriteType: 'innkeeper',
          dialogue: [
            'Bem-vindos a Estalagem das Brasas de Pravoca!',
            'Nossa lareira central e o dormitorio oeste aquecido garantem descanso perfeito apos longas jornadas.',
            'Falem comigo no bar a leste ou utilizem as camas para renovar todas as forcas!'
          ]
        }
      ],
      chests: {
        'INTERIOR_PRAVOCA_INN_2_13': { type: 'item', itemId: 'hi_pocao', name: 'Hi-Pocao da Estalagem' },
        'INTERIOR_PRAVOCA_INN_20_3': { type: 'gold', gold: 180, name: '180 Moedas Esquecidas' }
      }
    }
  },
  npcs: [
    {
      id: 'pravoca_overseer',
      name: 'Mestre Garrick',
      role: 'Inspetor das Minas',
      avatar: '',
      x: 16,
      y: 6,
      movementType: 'TURN_ONLY',
      facingDir: 0,
      spriteType: 'elder',
      dialogue: [
        'Saudacoes, aventureiros! Nossas minas de enxofre e ferro abastecem todo o reino de Eldoria.',
        'Em nosso emporio de explosivos a nordeste oferecemos a poderosa Bomba Vulcanica de Polvora!',
        'Experimentem tambem o revigorante Elixir das Brasas para restaurar energia vital e pontos de bravura!'
      ]
    },
    {
      id: 'pravoca_sage',
      name: 'Erudito Valerius',
      role: 'Geologo das Cordilheiras',
      avatar: '',
      x: 11,
      y: 6,
      movementType: 'WALK_VERTICAL',
      facingDir: 2,
      spriteType: 'scholar',
      minY: 4,
      maxY: 7,
      dialogue: [
        'As montanhas a noroeste de Pravoca guardam segredos antigos e covis de feras temiveis.',
        'Ao sul, a lendaria Cidadela dos Desafios testa os limites dos guerreiros mais valentes.',
        'Recomendo que visitem a Grande Forja Vulcanica aqui no patamar norte antes de partir!'
      ]
    },
    {
      id: 'pravoca_merchant',
      name: 'Bartholomew',
      role: 'Mercador de Metais',
      avatar: '',
      x: 23,
      y: 6,
      movementType: 'WALK_HORIZONTAL',
      facingDir: 3,
      spriteType: 'merchant',
      minX: 19,
      maxX: 25,
      dialogue: [
        'Nossa forja vulcanica produz armamentos temperados no calor mineral das montanhas.',
        'A Espada Flamejante vendida aqui corta o vento com fogo incandescente.',
        'Equipem toda a sua equipe com armas forjadas em Pravoca para garantir supremacia!'
      ]
    },
    {
      id: 'pravoca_miner',
      name: 'Thorin Mineiro',
      role: 'Trabalhador Subterraneo',
      avatar: '',
      x: 12,
      y: 16,
      movementType: 'WALK_HORIZONTAL',
      facingDir: 1,
      spriteType: 'citizen_m',
      minX: 8,
      maxX: 14,
      dialogue: [
        'O trabalho nas minas e pesado, mas traz as riquezas que sustentam as cidades.',
        'Apos um turno cansativo nas galerias de carvao, o descanso na Estalagem das Brasas ao sudeste e restaurador.',
        'Aproveitem a estadia e conversem com todos os mestres locais!'
      ]
    },
    {
      id: 'pravoca_girl',
      name: 'Lia das Minas',
      role: 'Jovem Exploradora',
      avatar: '',
      x: 22,
      y: 17,
      movementType: 'TURN_ONLY',
      facingDir: 0,
      spriteType: 'kid',
      dialogue: [
        'As aguas aquecidas pelas forjas formam um lago termico bem na frente da estalagem!',
        'Um dia quero subir ate o Santuario Elfico de Gaia e contemplar o mundo la de cima!'
      ]
    }
  ],
  shopItems: [
    { ...ITEMS.pocao, count: 99, price: 25 },
    { ...ITEMS.hi_pocao, count: 99, price: 80 },
    { ...ITEMS.eter, count: 99, price: 75 },
    { ...ITEMS.antidoto, count: 99, price: 30 },
    { ...ITEMS.fenix, count: 99, price: 150 },
    { ...ITEMS.elixir, count: 99, price: 500 },
    { ...ITEMS.bomba_pirata, count: 99, price: 200 },
    { ...ITEMS.rum_marujo, count: 99, price: 70 }
  ],
  toolsmithWeapons: [
    WEAPONS.espada_aco,
    WEAPONS.espada_flamejante,
    WEAPONS.arco_longo,
    WEAPONS.arco_elfico,
    WEAPONS.cajado_arcano,
    WEAPONS.cajado_anciao,
    WEAPONS.tridente_sagrado
  ],
  toolsmithEquipment: PRAVOCA_FORGE_EQUIPMENT,
  chests: {
    'TOWN_PRAVOCA_19_1': { type: 'gold', gold: 150, name: '150 Moedas do Cais de Pravoca' },
    'TOWN_PRAVOCA_2_19': { type: 'item', itemId: 'antidoto', name: 'Antidoto dos Marinheiros' }
  }
};
