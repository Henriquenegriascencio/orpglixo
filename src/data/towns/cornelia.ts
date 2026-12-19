import { MapTile } from '../../types';
import { ITEMS, WEAPONS } from '../items';
import { CORNELIA_FORGE_EQUIPMENT } from '../../utils/equipmentData';
import { TownArea } from './types';

// CIDADE DE CORNELIA: Capital Real Fortificada de Eldoria
// Mapa exterior assimetrico 34x29 com Castelo Real ao norte, canal, 3 pontes, praca da fonte e 4 distritos

const exteriorMapRaw: string[] = [
  "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW",
  "W.GGGG..L..HHHHHHHHHHH..L..GGGG..W",
  "W..........HHHHHHHHHHH...........W",
  "W..TT......HHHHHHHHHHH......TT...W",
  "W..TT......HHHHHHHHHHH......TT...W",
  "W..........HHHHHHHHHHH...........W",
  "W.....L....................L.....W",
  "W..GGGGGGGG............GGGGGGGG..W",
  "W.GGGG..L...GG......GG....L.GGGG.W",
  "W.HHHHHHH....G......G.......L..GXW",
  "W.HHHHHHH....G..~~..G..PPPPPPP...W",
  "W.HHHHHHH....G..~~..G..PPPPPPP.G.W",
  "W.HHHHHHH....L.G..G.L..PPPPPPP.G.W",
  "W.....L....................L.....W",
  "W..GGG....................GGG....W",
  "W.~~~~BB~~~~~~~BB~~~~~~~~BB~~~~~.W",
  "W.~~~~BB~~~~~~~BB~~~~~~~~BB~~~~~.W",
  "W...L.......L......L.......L.....W",
  "W..TTT......................TTT..W",
  "W.EEEEEEE...L......L.............W",
  "W.EEEEEEE............IIIIIIII....W",
  "W.EEEEEEE..GGGGGGGG..IIIIIIII.TT.W",
  "W.EEEEEEE..G......G..IIIIIIII.TT.W",
  "W.......L......L.....L.......L...W",
  "W..GGGG..................GGGG....W",
  "W..GGGG....L........L....GGGG....W",
  "W.X....GGGG..........GGGG.....TT.W",
  "W......GGGG...<<<<...GGGG.....TT.W",
  "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW"
];

// 0. CORNELIA - CASTELO DE CORNELIA (24x18): Salao do Trono Real com tapete vermelho, pilares e arquivos
const interiorCastleRaw: string[] = [
  "WWWWWWWWWWWWWWWWWWWWWWWW",
  "W.BB..W....NN....W..BB.W",
  "W.....W...NNNN...W.....W",
  "W..........NN..........W",
  "W..W.......NN.......W..W",
  "W..........NN..........W",
  "W..........NN..........W",
  "W..W.......NN.......W..W",
  "W..........NN..........W",
  "W..........NN..........W",
  "W..W.......NN.......W..W",
  "W.TT.......NN.......TT.W",
  "W.TT.......NN.......TT.W",
  "W..........NN..........W",
  "W.X........NN........X.W",
  "W..........NN..........W",
  "W.........<<<<.........W",
  "WWWWWWWWWWWWWWWWWWWWWWWW"
];

// 1. CORNELIA - MANSAO DE CORNELIA (24x16): Ala de estudos, salao da lareira e suite nobre
const interiorHouseRaw: string[] = [
  "WWWWWWWWWWWWWWWWWWWWWWWW",
  "W.BBBB.W..HHHH..W.BBBB.W",
  "W......W........W......W",
  "W......W...NN...W..II..W",
  "W.BB...W...NN...W..II..W",
  "W......W...NN...W......W",
  "W.TT.......NN.......BB.W",
  "W.TT...W...NN...W....X.W",
  "W......W...NN...W......W",
  "W.BB...W...NN...W..TT..W",
  "W......W...NN...W......W",
  "W..........NN..........W",
  "W......W...NN...W......W",
  "W.X....W...NN...W......W",
  "W......W..<<<<..W......W",
  "WWWWWWWWWWWWWWWWWWWWWWWW"
];

// 2. CORNELIA - EMPORIO DE MAGIAS (22x16): Salao com balcao em U, vitrine e cofre nos fundos
const interiorShopRaw: string[] = [
  "WWWWWWWWWWWWWWWWWWWWWW",
  "W.BBBB..BBBB..B.W.BB.W",
  "W...............W....W",
  "W...............W..X.W",
  "W.....T...T.....W....W",
  "W.....TTTTT.....W.BB.W",
  "W.......N.......W....W",
  "W.......N.......W....W",
  "W.......N.......W....W",
  "W.......N.......W....W",
  "W.TT....N.......W....W",
  "W...............N....W",
  "W.......N.......W....W",
  "W.X.....N.......W....W",
  "W.......<<......W....W",
  "WWWWWWWWWWWWWWWWWWWWWW"
];

// 3. CORNELIA - FORJA REAL (24x16): Baia de fundicao ao norte separada por arco da recepcao
const interiorToolsmithRaw: string[] = [
  "WWWWWWWWWWWWWWWWWWWWWWWW",
  "W.EEE..HHH..HHH..EEE...W",
  "W......................W",
  "W......................W",
  "W.X..................X.W",
  "W......................W",
  "WWWWWWWWW....WWWWWWWWWWW",
  "W......................W",
  "W..........N...........W",
  "W........TTTTTT........W",
  "W..........NN..........W",
  "W..EE......NN......EE..W",
  "W..........NN..........W",
  "W..........NN..........W",
  "W.........<<<<.........W",
  "WWWWWWWWWWWWWWWWWWWWWWWW"
];

// 4. CORNELIA - ESTALAGEM DO REINO (24x17): Dois quartos privativos no piso superior + taverna
const interiorInnRaw: string[] = [
  "WWWWWWWWWWWWWWWWWWWWWWWW",
  "W.II.BB..II.W.II..BB.IIW",
  "W.II.....II.W.II.....IIW",
  "W...........W..........W",
  "W.X.........W........X.W",
  "W...........W..........W",
  "WWWWW.WWWWWWW.WWWWWWWWWW",
  "W..........HH..........W",
  "W......................W",
  "W.TTTTT......NN..TT....W",
  "W............NN..TT....W",
  "W............NN........W",
  "W............NN........W",
  "W............NN...TT...W",
  "W............NN...TT...W",
  "W..........<<<<........W",
  "WWWWWWWWWWWWWWWWWWWWWWWW"
];

export const townCornelia: TownArea = {
  id: 'TOWN_CORNELIA',
  name: 'Cidade de Cornélia',
  subtitle: 'Capital Real Fortificada de Eldória',
  welcomeMessage: 'Bem-vindo a Cornélia! A imponente capital fortificada protegida pela guarda real.',
  innCost: 0,
  entranceSpawn: { x: 16, y: 25 },
  exteriorMap: exteriorMapRaw.map(row => row.split('') as MapTile[]),
  buildings: [
    { townId: 'TOWN_CORNELIA', type: 'CASTLE', name: 'Castelo de Cornélia', minX: 11, maxX: 21, minY: 1, maxY: 5, doorstepX: 16, doorstepY: 6, interiorMap: 'INTERIOR_CORNELIA_CASTLE' },
    { townId: 'TOWN_CORNELIA', type: 'HOUSE', name: 'Mansão de Cornélia', minX: 2, maxX: 8, minY: 9, maxY: 12, doorstepX: 5, doorstepY: 13, interiorMap: 'INTERIOR_CORNELIA_HOUSE' },
    { townId: 'TOWN_CORNELIA', type: 'SHOP', name: 'Empório de Magias', minX: 23, maxX: 29, minY: 10, maxY: 12, doorstepX: 26, doorstepY: 13, interiorMap: 'INTERIOR_CORNELIA_SHOP' },
    { townId: 'TOWN_CORNELIA', type: 'TOOLSMITH', name: 'Forja Real de Cornélia', minX: 2, maxX: 8, minY: 19, maxY: 22, doorstepX: 5, doorstepY: 23, interiorMap: 'INTERIOR_CORNELIA_TOOLSMITH' },
    { townId: 'TOWN_CORNELIA', type: 'INN', name: 'Estalagem do Reino', minX: 21, maxX: 28, minY: 20, maxY: 22, doorstepX: 25, doorstepY: 23, interiorMap: 'INTERIOR_CORNELIA_INN' }
  ],
  interiors: {
    INTERIOR_CORNELIA_CASTLE: {
      name: 'Castelo de Cornélia',
      subtitle: 'Sala do Trono Real',
      welcomeMessage: 'Você entrou na majestosa Sala do Trono do Castelo de Cornélia, onde o Rei aguarda.',
      entranceSpawn: { x: 11, y: 15 },
      map: interiorCastleRaw.map(row => row.split('') as MapTile[]),
      npcs: [
        {
          id: 'cornelia_king',
          name: 'Rei de Cornélia',
          role: 'Monarca Genérico do Reino',
          avatar: '',
          x: 11,
          y: 3,
          movementType: 'STATIONARY',
          facingDir: 0,
          spriteType: 'NOBLE',
          dialogue: [
            'Oh, bravos aventureiros! Eu sou o Rei de Cornélia, governante genérico destas terras!',
            'Como disse antes, a Ponte Real depois da Caverna do Prelúdio só pode ser abaixada quando a Gárgula do Prelúdio for derrotada.',
            'Cruzem a ponte do rio ao leste, entrem na Caverna do Prelúdio e retornem aqui com a vitória!'
          ]
        },
        {
          id: 'cornelia_castle_guard_l',
          name: 'Guarda Real Alistair',
          role: 'Sentinela do Trono',
          avatar: '',
          x: 9,
          y: 4,
          movementType: 'STATIONARY',
          facingDir: 0,
          spriteType: 'GUARD',
          dialogue: [
            'Mantenham a compostura diante de Sua Majestade!',
            'Ele ensaiou o discurso dramático sobre a Gárgula do Prelúdio a semana inteira!'
          ]
        },
        {
          id: 'cornelia_castle_guard_r',
          name: 'Guarda Real Bertram',
          role: 'Sentinela do Trono',
          avatar: '',
          x: 14,
          y: 4,
          movementType: 'STATIONARY',
          facingDir: 0,
          spriteType: 'GUARD',
          dialogue: [
            'Ninguém passa pela Ponte Real além da Caverna do Prelúdio sem autorização expressa do trono!',
            'Assim que a Gárgula do Prelúdio cair, Sua Majestade prometeu liberar a ponte e entregar um mapa antigo do reino.'
          ]
        },
        {
          id: 'cornelia_castle_chancellor',
          name: 'Conselheiro Genildo',
          role: 'Conselheiro Real',
          avatar: '',
          x: 6,
          y: 11,
          movementType: 'TURN_ONLY',
          facingDir: 3,
          spriteType: 'ELDER',
          dialogue: [
            'A burocracia do reino de Cornélia segue estritamente o manual de todo RPG clássico.',
            'Primeiro vocês conversam com o Rei, depois enfrentam o chefe da primeira caverna e só então ganham uma ponte abaixada e um mapa!'
          ]
        },
        {
          id: 'cornelia_castle_noble_f',
          name: 'Dama Beatriz',
          role: 'Nobre da Corte',
          avatar: '',
          x: 19,
          y: 10,
          movementType: 'TURN_ONLY',
          facingDir: 2,
          spriteType: 'NOBLE',
          dialogue: [
            'Os salões do castelo recebem músicos e viajantes de todos os cantos de Eldória.',
            'Que bom ver rostos novos circulando pela corte real!'
          ]
        },
        {
          id: 'cornelia_castle_monk',
          name: 'Frei Aurélio',
          role: 'Capelão Real',
          avatar: '',
          x: 4,
          y: 7,
          movementType: 'STATIONARY',
          facingDir: 0,
          spriteType: 'MONK',
          dialogue: [
            'Rezo todos os dias pela proteção dos viajantes e pela harmonia dos quatro cristais.'
          ]
        },
        {
          id: 'cornelia_castle_page',
          name: 'Pagem Theo',
          role: 'Mensageiro da Coroa',
          avatar: '',
          x: 17,
          y: 13,
          movementType: 'WALK_HORIZONTAL',
          facingDir: 2,
          spriteType: 'kid',
          minX: 16,
          maxX: 19,
          dialogue: [
            'Entrego pergaminhos do trono para os guardas sem deixar nenhum cair!',
            'Um dia vou virar cavaleiro igual a Sir Ronald!'
          ]
        }
      ],
      chests: {
        'INTERIOR_CORNELIA_CASTLE_2_14': { type: 'gold', gold: 200, name: '200 Moedas do Tesouro Real' },
        'INTERIOR_CORNELIA_CASTLE_21_14': { type: 'item', itemId: 'hi_pocao', name: 'Hi-Poção da Coroa' }
      }
    },
    INTERIOR_CORNELIA_HOUSE: {
      name: 'Mansão de Cornélia',
      subtitle: 'Residência de Dona Marta e Lord Aldus',
      welcomeMessage: 'Você entrou na nobre sala de estar da mansão com lareira acesa e móveis de mogno.',
      entranceSpawn: { x: 11, y: 13 },
      map: interiorHouseRaw.map(row => row.split('') as MapTile[]),
      npcs: [
        {
          id: 'cornelia_house_marta',
          name: 'Dona Marta',
          role: 'Matriarca Nobre',
          avatar: '',
          x: 11,
          y: 4,
          facingDir: 0,
          spriteType: 'NOBLE',
          dialogue: [
            'Sejam muito bem-vindos à nossa mansão real!',
            'A lareira de pedra mantém o salão aquecido, nossa biblioteca a oeste guarda registros antigos e a suíte leste oferece descanso.',
            'Fiquem à vontade para explorar cada aposento da residência!'
          ]
        },
        {
          id: 'cornelia_house_scholar',
          name: 'Tutor Ernesto',
          role: 'Arquivista da Família',
          avatar: '',
          x: 3,
          y: 5,
          movementType: 'TURN_ONLY',
          facingDir: 1,
          spriteType: 'scholar',
          dialogue: [
            'Esta biblioteca guarda registros antigos de cada ponte, castelo e vila do reino.'
          ]
        },
        {
          id: 'cornelia_house_maid',
          name: 'Governanta Clara',
          role: 'Cuidadora da Mansão',
          avatar: '',
          x: 19,
          y: 11,
          movementType: 'TURN_ONLY',
          facingDir: 2,
          spriteType: 'citizen_f',
          dialogue: [
            'Acabei de preparar chá quente e arrumar os quartos para os visitantes.'
          ]
        },
        {
          id: 'cornelia_house_cat',
          name: 'Gato Mingau',
          role: 'Mascote da Mansão',
          avatar: '',
          x: 5,
          y: 12,
          movementType: 'ROAM_FREE',
          facingDir: 0,
          spriteType: 'CAT',
          minX: 3,
          maxX: 6,
          minY: 11,
          maxY: 13,
          dialogue: [
            'Miau! Parece gostar do calor da lareira!'
          ]
        }
      ],
      chests: {
        'INTERIOR_CORNELIA_HOUSE_2_13': { type: 'item', itemId: 'hi_pocao', name: 'Hi-Poção de Dona Marta' },
        'INTERIOR_CORNELIA_HOUSE_21_7': { type: 'gold', gold: 120, name: '120 Moedas de Ouro' }
      }
    },
    INTERIOR_CORNELIA_SHOP: {
      name: 'Loja de Itens e Magias',
      subtitle: 'Empório Comercial de Cornélia',
      welcomeMessage: 'Bem-vindo ao Empório Comercial de Cornélia! Suprimentos médicos e relíquias da guarda real.',
      entranceSpawn: { x: 8, y: 13 },
      map: interiorShopRaw.map(row => row.split('') as MapTile[]),
      npcs: [
        {
          id: 'cornelia_shop_merchant',
          name: 'Mestre Barnabé',
          role: 'Balconista e Alquimista',
          avatar: '',
          x: 8,
          y: 4,
          facingDir: 0,
          spriteType: 'merchant',
          dialogue: [
            'Olá nobres aventureiros! Bem-vindos ao balcão de poções do Empório Real.',
            'Temos poções de cura, plumas de fênix e o exclusivo Estandarte Real de Cornélia, ideal para liderar investidas em masmorras!',
            'Falem comigo no balcão em U para escolher seus itens!'
          ]
        },
        {
          id: 'cornelia_shop_customer_1',
          name: 'Cliente Sofia',
          role: 'Moradora de Cornélia',
          avatar: '',
          x: 12,
          y: 8,
          movementType: 'TURN_ONLY',
          facingDir: 2,
          spriteType: 'citizen_f',
          dialogue: [
            'Vim buscar alguns tônicos e poções antes de visitar meus parentes.'
          ]
        },
        {
          id: 'cornelia_shop_scholar',
          name: 'Alquimista Ivo',
          role: 'Freguês Assíduo',
          avatar: '',
          x: 4,
          y: 11,
          movementType: 'TURN_ONLY',
          facingDir: 3,
          spriteType: 'scholar',
          dialogue: [
            'O Mestre Barnabé sempre separa os melhores frascos de éter da capital.'
          ]
        },
        {
          id: 'cornelia_shop_dog',
          name: 'Cão Duque',
          role: 'Guardião da Loja',
          avatar: '',
          x: 13,
          y: 12,
          movementType: 'ROAM_FREE',
          facingDir: 0,
          spriteType: 'DOG',
          minX: 12,
          maxX: 14,
          minY: 11,
          maxY: 13,
          dialogue: [
            'Au au! Ele abana o rabo perto do balcão!'
          ]
        }
      ],
      shopItems: [
        { ...ITEMS.pocao, count: 99, price: 25 },
        { ...ITEMS.hi_pocao, count: 99, price: 80 },
        { ...ITEMS.eter, count: 99, price: 75 },
        { ...ITEMS.antidoto, count: 99, price: 20 },
        { ...ITEMS.colirio, count: 99, price: 20 },
        { ...ITEMS.fosforo, count: 99, price: 25 },
        { ...ITEMS.colutorio, count: 99, price: 25 },
        { ...ITEMS.serra, count: 99, price: 25 },
        { ...ITEMS.agua_engarrafada, count: 99, price: 30 },
        { ...ITEMS.fenix, count: 99, price: 150 },
        { ...ITEMS.estandarte_cornelia, count: 99, price: 180 },
        { ...ITEMS.tonico_real, count: 99, price: 65 }
      ],
      chests: {
        'INTERIOR_CORNELIA_SHOP_19_3': { type: 'gold', gold: 150, name: '150 Moedas do Caixa' },
        'INTERIOR_CORNELIA_SHOP_2_13': { type: 'item', itemId: 'eter', name: 'Éter da Prateleira' }
      }
    },
    INTERIOR_CORNELIA_TOOLSMITH: {
      name: 'Forja e Ferramenteiro',
      subtitle: 'Oficina Real de Cornélia',
      welcomeMessage: 'O calor da fornalha real e o som cadenciado da bigorna ecoam por toda a oficina.',
      entranceSpawn: { x: 11, y: 13 },
      map: interiorToolsmithRaw.map(row => row.split('') as MapTile[]),
      npcs: [
        {
          id: 'cornelia_toolsmith_vorn',
          name: 'Ferreiro Vorn',
          role: 'Mestre Armeiro da Forja',
          avatar: '',
          x: 11,
          y: 8,
          facingDir: 0,
          spriteType: 'blacksmith',
          dialogue: [
            'Saudações guerreiros! Bem-vindos à Forja Real de Cornélia.',
            'Nossas grandes fornalhas ao fundo temperam ferro fundido, escudos, armaduras e aço para os cavaleiros do reino.',
            'Aproximem-se do balcão para forjar e equipar armas e proteções resistentes!'
          ]
        },
        {
          id: 'cornelia_forge_apprentice',
          name: 'Aprendiz Pedro',
          role: 'Ajudante da Forja',
          avatar: '',
          x: 6,
          y: 3,
          movementType: 'WALK_HORIZONTAL',
          facingDir: 3,
          spriteType: 'citizen_m',
          minX: 5,
          maxX: 8,
          dialogue: [
            'Mantenho as fornalhas acesas enquanto o Mestre Vorn prepara o aço.'
          ]
        },
        {
          id: 'cornelia_forge_guard',
          name: 'Cabo Renato',
          role: 'Cliente da Guarda',
          avatar: '',
          x: 17,
          y: 12,
          movementType: 'TURN_ONLY',
          facingDir: 1,
          spriteType: 'guard',
          dialogue: [
            'Nada supera o brilho de um escudo recém polido na Forja Real!'
          ]
        }
      ],
      toolsmithWeapons: [
        WEAPONS.espada_ferro,
        WEAPONS.espada_aco,
        WEAPONS.arco_longo,
        WEAPONS.cajado_aprendiz,
        WEAPONS.cajado_arcano,
        WEAPONS.luva_ferro,
        WEAPONS.chave_inglesa
      ],
      toolsmithEquipment: CORNELIA_FORGE_EQUIPMENT,
      chests: {
        'INTERIOR_CORNELIA_TOOLSMITH_2_4': { type: 'weapon', weaponId: 'espada_ferro', name: 'Espada de Ferro da Oficina' },
        'INTERIOR_CORNELIA_TOOLSMITH_21_4': { type: 'gold', gold: 180, name: '180 Moedas da Bigorna' }
      }
    },
    INTERIOR_CORNELIA_INN: {
      name: 'Estalagem de Cornélia',
      subtitle: 'Repouso dos Guerreiros da Luz',
      welcomeMessage: 'Aconchegante recepção com aroma de chá quente e quartos privativos no andar dos fundos.',
      entranceSpawn: { x: 12, y: 14 },
      map: interiorInnRaw.map(row => row.split('') as MapTile[]),
      npcs: [
        {
          id: 'cornelia_inn_cedric',
          name: 'Taberneiro Cedric',
          role: 'Atendente da Estalagem',
          avatar: '',
          x: 4,
          y: 8,
          facingDir: 0,
          spriteType: 'innkeeper',
          dialogue: [
            'Sejam bem-vindos à Estalagem do Reino!',
            'Preparamos dois aposentos individuais além do salão da taverna para acolher toda a equipe.',
            'Falem comigo aqui no balcão lateral ou deitem-se nas camas dos quartos para renovar todo o HP e MP!'
          ]
        },
        {
          id: 'cornelia_inn_bard',
          name: 'Menestrel Hugo',
          role: 'Músico da Taverna',
          avatar: '',
          x: 9,
          y: 11,
          movementType: 'TURN_ONLY',
          facingDir: 0,
          spriteType: 'pirate',
          dialogue: [
            'Cada cidade de Eldória tem uma história ótima para virar cantiga!'
          ]
        },
        {
          id: 'cornelia_inn_traveler',
          name: 'Viajante Artur',
          role: 'Comerciante Hospedado',
          avatar: '',
          x: 17,
          y: 11,
          movementType: 'TURN_ONLY',
          facingDir: 2,
          spriteType: 'citizen_m',
          dialogue: [
            'As camas da Estalagem do Reino são as mais confortáveis da estrada!'
          ]
        },
        {
          id: 'cornelia_inn_guest',
          name: 'Hóspede Lívia',
          role: 'Dama Viajante',
          avatar: '',
          x: 6,
          y: 3,
          movementType: 'TURN_ONLY',
          facingDir: 0,
          spriteType: 'NOBLE',
          dialogue: [
            'Este quarto dos fundos é tão silencioso e acolhedor.'
          ]
        },
        {
          id: 'cornelia_inn_cat',
          name: 'Gata Luna',
          role: 'Mascote da Estalagem',
          avatar: '',
          x: 18,
          y: 3,
          movementType: 'ROAM_FREE',
          facingDir: 0,
          spriteType: 'CAT',
          minX: 17,
          maxX: 20,
          minY: 3,
          maxY: 4,
          dialogue: [
            'Miau! Ronrona suavemente perto dos travesseiros!'
          ]
        }
      ],
      chests: {
        'INTERIOR_CORNELIA_INN_2_4': { type: 'item', itemId: 'pocao', name: 'Poção da Estalagem' },
        'INTERIOR_CORNELIA_INN_21_4': { type: 'gold', gold: 100, name: '100 Moedas Esquecidas' }
      }
    }
  },
  npcs: [
    {
      id: 'cornelia_gate_guard_1',
      name: 'Guarda do Portão Marcos',
      role: 'Sentinela da Entrada Sul',
      avatar: '',
      x: 14,
      y: 25,
      movementType: 'STATIONARY',
      facingDir: 0,
      spriteType: 'GUARD',
      dialogue: [
        'Saudações, bravos viajantes! Sejam bem-vindos à Cidade de Cornélia!',
        'Sigam pela avenida central através da ponte do canal até o grande Castelo de Cornélia ao norte. Sua Majestade aguarda por heróis!'
      ]
    },
    {
      id: 'cornelia_gate_guard_2',
      name: 'Guarda do Portão Bruno',
      role: 'Sentinela da Entrada Sul',
      avatar: '',
      x: 18,
      y: 25,
      movementType: 'STATIONARY',
      facingDir: 0,
      spriteType: 'GUARD',
      dialogue: [
        'Alto lá! Oh, vocês têm cara de protagonistas de aventura!',
        'Apresentem-se no Castelo de Cornélia ao norte antes de sair rumo à Caverna do Prelúdio no leste!'
      ]
    },
    {
      id: 'cornelia_castle_guard_ext_1',
      name: 'Sentinela Real Hector',
      role: 'Guarda do Castelo',
      avatar: '',
      x: 13,
      y: 6,
      movementType: 'STATIONARY',
      facingDir: 0,
      spriteType: 'GUARD',
      dialogue: [
        'Aqui está a entrada do Castelo de Cornélia! Entrem pela porta central para falar com o Rei.'
      ]
    },
    {
      id: 'cornelia_castle_guard_ext_2',
      name: 'Sentinela Real Lucas',
      role: 'Guarda do Castelo',
      avatar: '',
      x: 19,
      y: 6,
      movementType: 'STATIONARY',
      facingDir: 0,
      spriteType: 'GUARD',
      dialogue: [
        'Sua Majestade está no trono logo adentro. Ele não para de falar sobre a Gárgula do Prelúdio.'
      ]
    },
    {
      id: 'cornelia_elder',
      name: 'Lord Aldus',
      role: 'Governador do Reino',
      avatar: '',
      x: 16,
      y: 13,
      movementType: 'TURN_ONLY',
      facingDir: 0,
      spriteType: 'elder',
      dialogue: [
        'Saudações, heróis de Eldória! O Rei de Cornélia espera por vocês logo ali ao norte, dentro do Castelo!',
        'A ponte do rio até a Caverna do Prelúdio no leste está livre, mas a Ponte Real que leva além dela permanece erguida até a Gárgula do Prelúdio ser derrotada!',
        'Equipem-se nas lojas locais e falem com Sua Majestade antes de partir!'
      ]
    },
    {
      id: 'cornelia_guard',
      name: 'Sir Ronald',
      role: 'Capitão da Guarda',
      avatar: '',
      x: 14,
      y: 24,
      movementType: 'WALK_HORIZONTAL',
      facingDir: 3,
      spriteType: 'guard',
      minX: 10,
      maxX: 20,
      dialogue: [
        'Patrulho o calçadão principal mantendo a segurança dos cidadãos e dos mercadores.',
        'Nossa loja do nordeste vende o Estandarte Real de Cornélia, uma ferramenta de combate que fortalece o ataque e a defesa de todo o grupo!',
        'Comprem armamentos de aço na forja do sudoeste antes de encarar a Gárgula do Prelúdio!'
      ]
    },
    {
      id: 'cornelia_scholar',
      name: 'Mestra Elena',
      role: 'Historiadora Real',
      avatar: '',
      x: 21,
      y: 12,
      movementType: 'WALK_VERTICAL',
      facingDir: 2,
      spriteType: 'scholar',
      minY: 10,
      maxY: 14,
      dialogue: [
        'Cornélia é o coração do continente. O Castelo ao norte guarda mapas antigos do reino que o Rei entrega apenas a quem ajuda a coroa.',
        'Dizem que em Pravoca há ferramentas de combate únicas que não existem em nenhuma outra cidade.',
        'Visitem cada cidade com atenção para descobrir itens exclusivos para sua jornada!'
      ]
    },
    {
      id: 'cornelia_citizen',
      name: 'Tobias',
      role: 'Mercador Viajante',
      avatar: '',
      x: 10,
      y: 12,
      movementType: 'WALK_VERTICAL',
      facingDir: 2,
      spriteType: 'citizen_m',
      minY: 10,
      maxY: 14,
      dialogue: [
        'Vim de terras distantes para admirar o Castelo de Cornélia e seu grande canal.',
        'O Tônico Revitalizante Real vendido aqui restaura vida e pontos especiais na hora da batalha.',
        'Aproveitem o descanso na estalagem do sudeste para recuperar todas as forças sem custo!'
      ]
    },
    {
      id: 'cornelia_girl',
      name: 'Clara Menina',
      role: 'Garota Sonhadora',
      avatar: '',
      x: 12,
      y: 24,
      movementType: 'TURN_ONLY',
      facingDir: 0,
      spriteType: 'kid',
      dialogue: [
        'A fonte na praça é muito refrescante e o castelo atrás dela é enorme!',
        'Quando eu crescer quero ser uma grande maga e aprender todos os feitiços de Eldória!'
      ]
    }
  ],
  shopItems: [
    { ...ITEMS.pocao, count: 99, price: 25 },
    { ...ITEMS.hi_pocao, count: 99, price: 80 },
    { ...ITEMS.eter, count: 99, price: 75 },
    { ...ITEMS.antidoto, count: 99, price: 20 },
    { ...ITEMS.colirio, count: 99, price: 20 },
    { ...ITEMS.fosforo, count: 99, price: 25 },
    { ...ITEMS.colutorio, count: 99, price: 25 },
    { ...ITEMS.serra, count: 99, price: 25 },
    { ...ITEMS.agua_engarrafada, count: 99, price: 30 },
    { ...ITEMS.fenix, count: 99, price: 150 },
    { ...ITEMS.estandarte_cornelia, count: 99, price: 180 },
    { ...ITEMS.tonico_real, count: 99, price: 65 }
  ],
  toolsmithWeapons: [
    WEAPONS.espada_ferro,
    WEAPONS.espada_aco,
    WEAPONS.arco_longo,
    WEAPONS.cajado_aprendiz,
    WEAPONS.cajado_arcano,
    WEAPONS.luva_ferro,
    WEAPONS.chave_inglesa
  ],
  toolsmithEquipment: CORNELIA_FORGE_EQUIPMENT,
  chests: {
    'TOWN_CORNELIA_32_9': { type: 'gold', gold: 100, name: '100 Moedas da Fonte de Cornélia' },
    'TOWN_CORNELIA_2_26': { type: 'item', itemId: 'pocao', name: 'Poção dos Guardas de Cornélia' }
  }
};
