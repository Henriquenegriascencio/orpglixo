import { MapTile } from '../../types';
import { ITEMS, WEAPONS } from '../items';
import { GAIA_FORGE_EQUIPMENT } from '../../utils/equipmentData';
import { TownArea } from './types';

// CIDADE DE GAIA: Santuario Elfico das Alturas nas Montanhas
// Mapa exterior assimetrico 34x22 com lagos celestiais, pontes, bosques sagrados e terracos

const exteriorMapRaw: string[] = [
  "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM",
  "M.TTTTT.L.....GGGGGG.....L.TTTTT.M",
  "M.THHHHHHH.....T..X.....EEEEEEE..M",
  "M.THHHHHHH..L..GGGG..L..EEEEEEE.TM",
  "M.THHHHHHH..............EEEEEEE..M",
  "M.T..L......TT......TT..EEEEEEE..M",
  "M.............................L..M",
  "M..GGGG...................GGGG...M",
  "M.~~~~BB~~~~~~~BB~~~~~~~~BB~~~~~.M",
  "M.~~~~BB~~~~~~~BB~~~~~~~~BB~~~~~.M",
  "M...L......GGGG..GGGG.......L....M",
  "M.TTT........................TTT.M",
  "M.IIIIIII...L......L.............M",
  "M.IIIIIII..............PPPPPPP.G.M",
  "M.IIIIIII..GG~~~~~~GG..PPPPPPP.G.M",
  "M.IIIIIII..GGGGGGGGGG..PPPPPPP...M",
  "M.....L........L.........L.......M",
  "M..TTTT..................GGGG....M",
  "M..TTTT....L........L....GGGG....M",
  "M.TT..GGGG............GGGG...T.X.M",
  "M.TT..GGGG.....<<<<...GGGG...TTT.M",
  "MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM"
];

// 9. GAIA - CASA NA COPA DOS SABIOS (26x16): Observatorio amplo com biblioteca, rotunda estelar e aposento
const interiorHouseRaw: string[] = [
  "WWWWWWWWWWWWWWWWWWWWWWWWWW",
  "W.BBBB.W...BBBB...W.BBBB.W",
  "W......W..........W......W",
  "W......W....NN....W..II..W",
  "W.BB...W....NN....W..II.XW",
  "W......W....NN....W......W",
  "W......W..........W......W",
  "W..........N..N..........W",
  "W.........N.TT.N.........W",
  "W......W...NNNN...W......W",
  "W......W....NN....W......W",
  "W.BB...W....NN....W..TT..W",
  "W......W....NN....W..TT..W",
  "W.X....W....NN....W......W",
  "W......W...<<<<...W......W",
  "WWWWWWWWWWWWWWWWWWWWWWWWWW"
];

// 10. GAIA - BOTICARIO ELFICO ARCANO (24x16): Galeria simetrica com alcoves de ervas e balcao elevado
const interiorShopRaw: string[] = [
  "WWWWWWWWWWWWWWWWWWWWWWWW",
  "W.BBB.W..BBBBBB..W.BBB.W",
  "W.X...W..........W...X.W",
  "W.....W..........W.....W",
  "W.....W..........W.....W",
  "W........TTTTTT........W",
  "W.BBB.W....NN....W.BBB.W",
  "W.....W....NN....W.....W",
  "W.....W....NN....W.....W",
  "W..........NN..........W",
  "W..........NN..........W",
  "W.TT..W....NN....W..TT.W",
  "W.TT..W....NN....W..TT.W",
  "W.....W....NN....W.....W",
  "W.....W...<<<<...W.....W",
  "WWWWWWWWWWWWWWWWWWWWWWWW"
];

// 11. GAIA - FORJA LENDARIA DE MITRIL (24x17): Templo-oficina com altar ao fundo e camaras de reliquias
const interiorToolsmithRaw: string[] = [
  "WWWWWWWWWWWWWWWWWWWWWWWW",
  "W.EEE.W..EEHHHEE.W.EEE.W",
  "W.....W..........W.....W",
  "W.....W....NN....W.....W",
  "W.X...W....NN....W...X.W",
  "W.....W..........W.....W",
  "W.BBB.W..........W.BBB.W",
  "W.....W..........W.....W",
  "W.....W..TTTTTT..W.....W",
  "W.....W....NN....W.....W",
  "W.....W....NN....W.....W",
  "W..........NN..........W",
  "W..........NN..........W",
  "W.....W....NN....W.....W",
  "W.....W....NN....W.....W",
  "W.....W...<<<<...W.....W",
  "WWWWWWWWWWWWWWWWWWWWWWWW"
];

// 12. GAIA - SANTUARIO DO REPOUSO (24x16): Recepcao serena e duas alas laterais de meditacao
const interiorInnRaw: string[] = [
  "WWWWWWWWWWWWWWWWWWWWWWWW",
  "W.II.BW..BBBBBB..WB.II.W",
  "W.II..W..........W..II.W",
  "W.....W..........W.....W",
  "W.II..W..........W..II.W",
  "W.II..W..TTTTTT..W..II.W",
  "W.....W....NN....W.....W",
  "W..N..W....NN....W..N..W",
  "W..N.......NN.......N..W",
  "W..N.......NN.......N..W",
  "W..N..W....NN....W..N..W",
  "W.BB..W....NN....W..BB.W",
  "W.....W....NN....W.....W",
  "W.X...W....NN....W...X.W",
  "W.....W...<<<<...W.....W",
  "WWWWWWWWWWWWWWWWWWWWWWWW"
];

export const townGaia: TownArea = {
  id: 'TOWN_GAIA',
  name: 'Cidade de Gaia',
  subtitle: 'Santuário Élfico das Alturas de Gaia',
  welcomeMessage: 'Bem-vindo a Gaia! A sagrada aldeia celestial dos elfos e guardiões das nuvens.',
  innCost: 0,
  entranceSpawn: { x: 16, y: 18 },
  exteriorMap: exteriorMapRaw.map(row => row.split('') as MapTile[]),
  buildings: [
    { townId: 'TOWN_GAIA', type: 'HOUSE', name: 'Casa na Copa dos Sábios', minX: 3, maxX: 9, minY: 2, maxY: 4, doorstepX: 6, doorstepY: 5, interiorMap: 'INTERIOR_GAIA_HOUSE' },
    { townId: 'TOWN_GAIA', type: 'TOOLSMITH', name: 'Forja Sagrada de Mitril', minX: 24, maxX: 30, minY: 2, maxY: 5, doorstepX: 27, doorstepY: 6, interiorMap: 'INTERIOR_GAIA_TOOLSMITH' },
    { townId: 'TOWN_GAIA', type: 'INN', name: 'Santuário do Repouso', minX: 2, maxX: 8, minY: 12, maxY: 15, doorstepX: 5, doorstepY: 16, interiorMap: 'INTERIOR_GAIA_INN' },
    { townId: 'TOWN_GAIA', type: 'SHOP', name: 'Boticário Élfico Arcano', minX: 23, maxX: 29, minY: 13, maxY: 15, doorstepX: 26, doorstepY: 16, interiorMap: 'INTERIOR_GAIA_SHOP' }
  ],
  interiors: {
    INTERIOR_GAIA_HOUSE: {
      name: 'Retiro da Montanha',
      subtitle: 'Observatório do Hermita Nicholas',
      welcomeMessage: 'Prateleiras repletas de manuscritos ancestrais, rotunda estelar e aposento do sábio.',
      entranceSpawn: { x: 13, y: 13 },
      map: interiorHouseRaw.map(row => row.split('') as MapTile[]),
      npcs: [
        {
          id: 'gaia_house_nicholas',
          name: 'Hermita Nicholas',
          role: 'Sábio Observador',
          avatar: '',
          x: 12,
          y: 4,
          facingDir: 0,
          spriteType: 'scholar',
          dialogue: [
            'Saudações, andarilhos das estrelas!',
            'Este observatório estuda as constelações, nossa biblioteca oeste e os quatro templos sagrados de Eldória.',
            'Que a sabedoria dos picos celestes ilumine seus passos na escalada das masmorras!'
          ]
        },
        {
          id: 'gaia_house_elf',
          name: 'Arquivista Mira',
          role: 'Guardiã dos Livros',
          avatar: '',
          x: 4,
          y: 6,
          movementType: 'TURN_ONLY',
          facingDir: 1,
          spriteType: 'elf',
          dialogue: [
            'Catalogo mapas estelares antigos escritos pelos primeiros elfos de Gaia.'
          ]
        },
        {
          id: 'gaia_house_monk',
          name: 'Sábio Kael',
          role: 'Discípulo das Alturas',
          avatar: '',
          x: 20,
          y: 8,
          movementType: 'TURN_ONLY',
          facingDir: 2,
          spriteType: 'MONK',
          dialogue: [
            'O vento puro das montanhas clareia a mente para estudar o cosmos.'
          ]
        },
        {
          id: 'gaia_house_bird',
          name: 'Coruja Celeste',
          role: 'Mensageira do Retiro',
          avatar: '',
          x: 12,
          y: 11,
          movementType: 'TURN_ONLY',
          facingDir: 0,
          spriteType: 'BIRD',
          dialogue: [
            'Uhu! A coruja pisca seus olhos brilhantes com serenidade.'
          ]
        }
      ],
      chests: {
        'INTERIOR_GAIA_HOUSE_2_13': { type: 'item', itemId: 'elixir', name: 'Elixir das Alturas' },
        'INTERIOR_GAIA_HOUSE_24_4': { type: 'gold', gold: 350, name: '350 Moedas Sagradas' }
      }
    },
    INTERIOR_GAIA_SHOP: {
      name: 'Loja Celestial de Gaia',
      subtitle: 'Boticário Élfico Arcano',
      welcomeMessage: 'Galeria élfica com alcovas de ervas celestiais, frascos luminosos e cristais raros.',
      entranceSpawn: { x: 12, y: 13 },
      map: interiorShopRaw.map(row => row.split('') as MapTile[]),
      npcs: [
        {
          id: 'gaia_shop_orion',
          name: 'Sábio Orion',
          role: 'Alquimista Arcano',
          avatar: '',
          x: 11,
          y: 4,
          facingDir: 0,
          spriteType: 'merchant',
          dialogue: [
            'Saudações celestes! Bem-vindos ao Boticário Arcano das Alturas.',
            'Temos o lendário Orbe Gravitacional Celestial, capaz de esmagar hordas de inimigos com poder astral, e o Néctar das Estrelas!',
            'Interajam com o balcão elevado ao centro para adquirir essas relíquias divinas!'
          ]
        },
        {
          id: 'gaia_shop_elf',
          name: 'Curandeira Ira',
          role: 'Ervanaria Celestial',
          avatar: '',
          x: 3,
          y: 9,
          movementType: 'TURN_ONLY',
          facingDir: 3,
          spriteType: 'elf',
          dialogue: [
            'As ervas daqui são colhidas sob o orvalho mais puro da montanha.'
          ]
        },
        {
          id: 'gaia_shop_noble',
          name: 'Dama Selena',
          role: 'Cliente das Alturas',
          avatar: '',
          x: 19,
          y: 9,
          movementType: 'TURN_ONLY',
          facingDir: 2,
          spriteType: 'NOBLE',
          dialogue: [
            'Viajei até Gaia apenas para levar o Néctar das Estrelas na bagagem.'
          ]
        },
        {
          id: 'gaia_shop_cat',
          name: 'Gato Estrela',
          role: 'Mascote do Boticário',
          avatar: '',
          x: 16,
          y: 13,
          movementType: 'ROAM_FREE',
          facingDir: 0,
          spriteType: 'CAT',
          minX: 15,
          maxX: 17,
          minY: 12,
          maxY: 13,
          dialogue: [
            'Miau! Brilha como um floco de poeira estelar!'
          ]
        }
      ],
      shopItems: [
        { ...ITEMS.hi_pocao, count: 99, price: 80 },
        { ...ITEMS.super_pocao, count: 99, price: 160 },
        { ...ITEMS.antidoto, count: 99, price: 20 },
        { ...ITEMS.colirio, count: 99, price: 20 },
        { ...ITEMS.fosforo, count: 99, price: 25 },
        { ...ITEMS.colutorio, count: 99, price: 25 },
        { ...ITEMS.serra, count: 99, price: 25 },
        { ...ITEMS.agua_engarrafada, count: 99, price: 30 },
        { ...ITEMS.panaceia, count: 99, price: 95 },
        { ...ITEMS.eter, count: 99, price: 75 },
        { ...ITEMS.fenix, count: 99, price: 150 },
        { ...ITEMS.elixir, count: 99, price: 450 },
        { ...ITEMS.orbe_gaia, count: 99, price: 350 },
        { ...ITEMS.nectar_estrelas, count: 99, price: 280 },
        { ...ITEMS.fenix_maximizada, count: 99, price: 500 },
        { ...ITEMS.restauracao_maxima, count: 99, price: 650 }
      ],
      chests: {
        'INTERIOR_GAIA_SHOP_2_2': { type: 'gold', gold: 400, name: '400 Moedas Celestes' },
        'INTERIOR_GAIA_SHOP_21_2': { type: 'item', itemId: 'super_pocao', name: 'Super Poção das Estrelas' }
      }
    },
    INTERIOR_GAIA_TOOLSMITH: {
      name: 'Forja Lendária de Gaia',
      subtitle: 'Oficina Sagrada de Mitril',
      welcomeMessage: 'Um templo-oficina onde o altar de chamas azuis molda as mais poderosas lâminas de Eldória.',
      entranceSpawn: { x: 12, y: 14 },
      map: interiorToolsmithRaw.map(row => row.split('') as MapTile[]),
      npcs: [
        {
          id: 'gaia_toolsmith_hephaestus',
          name: 'Mestre Hephaestus',
          role: 'Armeiro Mitológico',
          avatar: '',
          x: 12,
          y: 7,
          facingDir: 0,
          spriteType: 'blacksmith',
          dialogue: [
            'Bem-vindos à Forja Sagrada das Alturas!',
            'No altar sagrado ao fundo temperamos a Excalibur, armaduras de mitril, escudos divinos e a lendária Masamune.',
            'Falem comigo no balcão cerimonial para forjar os armamentos supremos do reino!'
          ]
        },
        {
          id: 'gaia_forge_apprentice',
          name: 'Forjador Elen',
          role: 'Aprendiz de Mitril',
          avatar: '',
          x: 11,
          y: 5,
          movementType: 'TURN_ONLY',
          facingDir: 0,
          spriteType: 'elf',
          dialogue: [
            'Moldar mitril requer leveza, paciência e o brilho certo da chama azul.'
          ]
        },
        {
          id: 'gaia_forge_guard',
          name: 'Sentinela Aron',
          role: 'Guarda do Templo',
          avatar: '',
          x: 4,
          y: 10,
          movementType: 'TURN_ONLY',
          facingDir: 3,
          spriteType: 'guard',
          dialogue: [
            'Nenhuma oficina em Eldória forja lâminas tão puras quanto esta.'
          ]
        }
      ],
      toolsmithWeapons: [
        WEAPONS.espada_aco,
        WEAPONS.espada_flamejante,
        WEAPONS.excalibur,
        WEAPONS.arco_elfico,
        WEAPONS.arco_celestial,
        WEAPONS.cajado_anciao,
        WEAPONS.masamune
      ],
      toolsmithEquipment: GAIA_FORGE_EQUIPMENT,
      chests: {
        'INTERIOR_GAIA_TOOLSMITH_2_4': { type: 'weapon', weaponId: 'excalibur', name: 'Lâmina Mitológica de Mitril' },
        'INTERIOR_GAIA_TOOLSMITH_21_4': { type: 'gold', gold: 500, name: '500 Moedas da Forja Mitril' }
      }
    },
    INTERIOR_GAIA_INN: {
      name: 'Estalagem das Alturas',
      subtitle: 'Santuário do Repouso de Gaia',
      welcomeMessage: 'Duas alas silenciosas de repouso ladeiam a recepção serena com tapetes celestiais.',
      entranceSpawn: { x: 12, y: 13 },
      map: interiorInnRaw.map(row => row.split('') as MapTile[]),
      npcs: [
        {
          id: 'gaia_inn_alistair',
          name: 'Guardião Alistair',
          role: 'Sacerdote do Descanso',
          avatar: '',
          x: 12,
          y: 4,
          facingDir: 0,
          spriteType: 'innkeeper',
          dialogue: [
            'Bem-vindos ao Santuário do Repouso de Gaia.',
            'Nossas duas alas laterais de meditação e repouso restauram plenamente a vitalidade física e o poder mágico.',
            'Falem comigo no balcão cerimonial ou usem os leitos para renovar toda a equipe!'
          ]
        },
        {
          id: 'gaia_inn_monk',
          name: 'Sacerdote Dori',
          role: 'Hóspede em Meditação',
          avatar: '',
          x: 4,
          y: 8,
          movementType: 'TURN_ONLY',
          facingDir: 3,
          spriteType: 'MONK',
          dialogue: [
            'Nesta ala oeste, o silêncio das nuvens renova o corpo e o espírito.'
          ]
        },
        {
          id: 'gaia_inn_elf_f',
          name: 'Viajante Luma',
          role: 'Elfa Peregrina',
          avatar: '',
          x: 19,
          y: 8,
          movementType: 'TURN_ONLY',
          facingDir: 2,
          spriteType: 'elf',
          dialogue: [
            'Sempre descanso aqui antes de descer pelos atalhos da montanha.'
          ]
        },
        {
          id: 'gaia_inn_bird',
          name: 'Pássaro Brisa',
          role: 'Amigo do Santuário',
          avatar: '',
          x: 16,
          y: 12,
          movementType: 'TURN_ONLY',
          facingDir: 0,
          spriteType: 'BIRD',
          dialogue: [
            'Piu! Ele canta uma melodia calma e cristalina!'
          ]
        }
      ],
      chests: {
        'INTERIOR_GAIA_INN_2_13': { type: 'item', itemId: 'elixir', name: 'Elixir do Santuário' },
        'INTERIOR_GAIA_INN_21_13': { type: 'gold', gold: 250, name: '250 Moedas Sagradas' }
      }
    }
  },
  npcs: [
    {
      id: 'gaia_high_priestess',
      name: 'Sacerdotisa Lunária',
      role: 'Guardiã dos Cristais',
      avatar: '',
      x: 16,
      y: 6,
      movementType: 'TURN_ONLY',
      facingDir: 0,
      spriteType: 'elf',
      dialogue: [
        'Saudações, Filhos da Luz! As alturas de Gaia conectam o plano terrestre à Torre da Miragem.',
        'Nosso boticário celestial no sudeste oferece o mítico Orbe Gravitacional Celestial!',
        'No norte das montanhas ergue-se o pináculo dos ventos onde o dragão Tiamat vigia o quarto cristal!'
      ]
    },
    {
      id: 'gaia_elder',
      name: 'Patriarca Sylas',
      role: 'Ancião dos Elfos',
      avatar: '',
      x: 10,
      y: 6,
      movementType: 'WALK_VERTICAL',
      facingDir: 2,
      spriteType: 'elder',
      minY: 4,
      maxY: 7,
      dialogue: [
        'O destino de Eldória está selado se os quatro cristais permanecerem apagados.',
        'Visitem nossa forja sagrada de mitril no patamar nordeste para equipar as armas mais lendárias do continente.',
        'Descansem no Santuário do Repouso para purificar seus corpos e espíritos antes da batalha final!'
      ]
    },
    {
      id: 'gaia_archer',
      name: 'Legolas Elfo',
      role: 'Vigia Arcano',
      avatar: '',
      x: 21,
      y: 6,
      movementType: 'WALK_HORIZONTAL',
      facingDir: 3,
      spriteType: 'elf',
      minX: 18,
      maxX: 23,
      dialogue: [
        'Dos altos penhascos de Gaia avistamos os quatro cantos do mundo sobre o lago celestial.',
        'O Grimório Celestial forjado em nossas oficinas canaliza feitiços infundidos com a luz das estrelas.',
        'Certifiquem-se de equipar seus magos com o melhor que as alturas podem oferecer!'
      ]
    },
    {
      id: 'gaia_herbalist',
      name: 'Dríade Melissa',
      role: 'Botânica Celestial',
      avatar: '',
      x: 12,
      y: 16,
      movementType: 'WALK_HORIZONTAL',
      facingDir: 1,
      spriteType: 'citizen_f',
      minX: 9,
      maxX: 14,
      dialogue: [
        'Cultivo as flores sagradas que desabrocham sob o orvalho dos cometas junto ao espelho d água.',
        'O Néctar das Estrelas vendido em nossa boticaria cura ferimentos e concede bênçãos milagrosas.',
        'Levem consigo suprimentos celestiais antes de enfrentarem a escuridão do Caos!'
      ]
    },
    {
      id: 'gaia_child',
      name: 'Pip Pequeno Elfo',
      role: 'Aprendiz Alado',
      avatar: '',
      x: 21,
      y: 17,
      movementType: 'TURN_ONLY',
      facingDir: 0,
      spriteType: 'kid',
      dialogue: [
        'Voar entre as nuvens e as pontes do lago de Gaia é como sonhar acordado!',
        'Vocês vão derrotar todos os vilões e trazer a paz de volta para Eldória, não vão?'
      ]
    }
  ],
  shopItems: [
    { ...ITEMS.hi_pocao, count: 99, price: 80 },
    { ...ITEMS.super_pocao, count: 99, price: 160 },
    { ...ITEMS.antidoto, count: 99, price: 20 },
    { ...ITEMS.colirio, count: 99, price: 20 },
    { ...ITEMS.fosforo, count: 99, price: 25 },
    { ...ITEMS.colutorio, count: 99, price: 25 },
    { ...ITEMS.serra, count: 99, price: 25 },
    { ...ITEMS.agua_engarrafada, count: 99, price: 30 },
    { ...ITEMS.panaceia, count: 99, price: 95 },
    { ...ITEMS.eter, count: 99, price: 75 },
    { ...ITEMS.fenix, count: 99, price: 150 },
    { ...ITEMS.elixir, count: 99, price: 450 },
    { ...ITEMS.orbe_gaia, count: 99, price: 350 },
    { ...ITEMS.nectar_estrelas, count: 99, price: 280 },
    { ...ITEMS.fenix_maximizada, count: 99, price: 500 },
    { ...ITEMS.restauracao_maxima, count: 99, price: 650 }
  ],
  toolsmithWeapons: [
    WEAPONS.espada_aco,
    WEAPONS.espada_flamejante,
    WEAPONS.excalibur,
    WEAPONS.arco_elfico,
    WEAPONS.arco_celestial,
    WEAPONS.cajado_anciao,
    WEAPONS.masamune
  ],
  toolsmithEquipment: GAIA_FORGE_EQUIPMENT,
  chests: {
    'TOWN_GAIA_18_2': { type: 'gold', gold: 300, name: '300 Moedas Sagradas de Gaia' },
    'TOWN_GAIA_31_19': { type: 'item', itemId: 'eter', name: 'Éter Mago Celestial' }
  }
};
