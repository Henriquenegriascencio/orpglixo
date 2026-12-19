import { EnemyType, TownNPC } from '../types';

export type PeacefulBadgeType = 'heart' | 'music' | 'spark';

export type PeacefulMonsterNPC = TownNPC & {
  friendlyMonsterType: EnemyType;
  peaceBadge: PeacefulBadgeType;
};

export type FestivalStallKind = 'stall_food' | 'stall_craft' | 'stall_music' | 'stall_magic';

export type FestivalStall = {
  x: number;
  y: number;
  kind: FestivalStallKind;
  awningA: string;
  awningB: string;
  trim: string;
};

export type FestivalFeastTable = {
  x: number;
  y: number;
  clothColor: string;
  accentColor: string;
};

export type FestivalBunting = {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  colors: string[];
};

export type FestivalBanner = {
  x: number;
  y: number;
  color: string;
  trim: string;
};

export type FestivalRug = {
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  border: string;
};

export type TownFestivalConfig = {
  stalls: FestivalStall[];
  feastTables: FestivalFeastTable[];
  buntings: FestivalBunting[];
  banners: FestivalBanner[];
  rugs: FestivalRug[];
  confettiColors: string[];
  extraNpcs: (TownNPC | PeacefulMonsterNPC)[];
  peaceDialogues: Record<string, string[]>;
};

export const isPeacefulWorldActive = (storyFlags?: Record<string, boolean>): boolean => {
  return Boolean(storyFlags?.['empty_world'] || storyFlags?.['peaceful_world']);
};

export const PEACEFUL_MONSTER_NPCS: PeacefulMonsterNPC[] = [
  {
    id: 'peace_slime_cornelia',
    name: 'Slime Gelatina',
    role: 'Monstro Amigável',
    avatar: '',
    x: 39,
    y: 85,
    movementType: 'ROAM_FREE',
    facingDir: 0,
    spriteType: 'CITIZEN',
    friendlyMonsterType: 'slime',
    peaceBadge: 'heart',
    minX: 38,
    maxX: 40,
    minY: 84,
    maxY: 86,
    dialogue: [
      'Boing boing! Agora que a paz voltou a Eldória, parei de pular nos viajantes!',
      'Dizem que tem bolo grátis na feira de Cornélia. Estou indo lá experimentar!'
    ]
  },
  {
    id: 'peace_goblin_preludio',
    name: 'Goblin Tímido',
    role: 'Monstro Aposentado',
    avatar: '',
    x: 75,
    y: 88,
    movementType: 'WALK_HORIZONTAL',
    facingDir: 2,
    spriteType: 'CITIZEN',
    friendlyMonsterType: 'goblin',
    peaceBadge: 'music',
    minX: 74,
    maxX: 76,
    minY: 87,
    maxY: 89,
    dialogue: [
      'Troquei meu porrete por uma flauta de bambu depois que o Chaos caiu.',
      'A Caverna do Prelúdio agora virou clube de ensaio da nossa banda de goblins!'
    ]
  },
  {
    id: 'peace_lobo_pravoca',
    name: 'Lobo Brisa',
    role: 'Cachorro da Estrada',
    avatar: '',
    x: 113,
    y: 76,
    movementType: 'ROAM_FREE',
    facingDir: 0,
    spriteType: 'DOG',
    friendlyMonsterType: 'lobo',
    peaceBadge: 'heart',
    minX: 112,
    maxX: 114,
    minY: 75,
    maxY: 77,
    dialogue: [
      'Auuu! Sem escuridão no continente, a grama fica mais gostosa para tirar soneca.',
      'Se passar em Pravoca, leva um espetinho da feira para mim?'
    ]
  },
  {
    id: 'peace_orc_plains',
    name: 'Orc Benedito',
    role: 'Jardineiro da Planície',
    avatar: '',
    x: 60,
    y: 104,
    movementType: 'TURN_ONLY',
    facingDir: 0,
    spriteType: 'CITIZEN',
    friendlyMonsterType: 'orc',
    peaceBadge: 'spark',
    minX: 59,
    maxX: 61,
    minY: 103,
    maxY: 105,
    dialogue: [
      'Antigamente eu fazia cara feia o dia todo. Doía até a mandíbula!',
      'Hoje cultivo flores nestas planícies e acompanho o festival de longe.'
    ]
  },
  {
    id: 'peace_golem_desafio',
    name: 'Golem Pedregulho',
    role: 'Guardião Tranquilo',
    avatar: '',
    x: 25,
    y: 50,
    movementType: 'STATIONARY',
    facingDir: 0,
    spriteType: 'GUARD',
    friendlyMonsterType: 'golem_pedra',
    peaceBadge: 'spark',
    minX: 25,
    maxX: 25,
    minY: 50,
    maxY: 50,
    dialogue: [
      'Nenhuma batalha hoje. Apenas pedra, sol e silêncio bom.',
      'Obrigado por trazerem a paz de volta, guerreiros da luz.'
    ]
  },
  {
    id: 'peace_salamandra_fogo',
    name: 'Salamandra Faísca',
    role: 'Cozinheira Vulcânica',
    avatar: '',
    x: 141,
    y: 46,
    movementType: 'WALK_VERTICAL',
    facingDir: 0,
    spriteType: 'CITIZEN',
    friendlyMonsterType: 'salamandra',
    peaceBadge: 'heart',
    minX: 140,
    maxX: 142,
    minY: 45,
    maxY: 47,
    dialogue: [
      'Meu fogo não queima mais ninguém. Agora uso só para assar pão de queijo!',
      'O cheirinho da feira de Pravoca chega até aqui no deserto!'
    ]
  },
  {
    id: 'peace_escorpiao_agua',
    name: 'Escorpião Sereno',
    role: 'Escultor de Areia',
    avatar: '',
    x: 52,
    y: 25,
    movementType: 'WALK_HORIZONTAL',
    facingDir: 3,
    spriteType: 'CITIZEN',
    friendlyMonsterType: 'escorpiao',
    peaceBadge: 'spark',
    minX: 51,
    maxX: 53,
    minY: 24,
    maxY: 26,
    dialogue: [
      'Minhas pinças agora fazem castelos de areia bem bonitinhos.',
      'Quer ver o castelo de Cornélia que eu moldei aqui na duna?'
    ]
  },
  {
    id: 'peace_serpente_east',
    name: 'Serpente Serena',
    role: 'Viajante da Costa',
    avatar: '',
    x: 132,
    y: 71,
    movementType: 'TURN_ONLY',
    facingDir: 0,
    spriteType: 'CITIZEN',
    friendlyMonsterType: 'serpente_mar',
    peaceBadge: 'music',
    minX: 131,
    maxX: 133,
    minY: 70,
    maxY: 72,
    dialogue: [
      'Sssssalve, heróis! A brisa do mar está uma maravilha hoje.',
      'Cantei com os pássaros a manhã toda celebrando Eldória livre.'
    ]
  },
  {
    id: 'peace_esqueleto_passagem',
    name: 'Esqueleto Bidu',
    role: 'Guia Turístico',
    avatar: '',
    x: 80,
    y: 55,
    movementType: 'WALK_HORIZONTAL',
    facingDir: 0,
    spriteType: 'CITIZEN',
    friendlyMonsterType: 'esqueleto',
    peaceBadge: 'music',
    minX: 79,
    maxX: 81,
    minY: 54,
    maxY: 56,
    dialogue: [
      'Não tenho carne, mas tenho um coração enorme cheio de gratidão!',
      'Se quiser visitar todas as feiras, siga as trilhas centrais sem pressa.'
    ]
  },
  {
    id: 'peace_fantasma_terra',
    name: 'Fantasma Gaspar',
    role: 'Espírito Festivo',
    avatar: '',
    x: 144,
    y: 104,
    movementType: 'ROAM_FREE',
    facingDir: 0,
    spriteType: 'CITIZEN',
    friendlyMonsterType: 'fantasma',
    peaceBadge: 'heart',
    minX: 143,
    maxX: 145,
    minY: 103,
    maxY: 105,
    dialogue: [
      'Buuu... quer dizer, olá! Não assusto mais ninguém desde a vitória de vocês.',
      'Até os pântanos ficaram tranquilos e cheios de vagalumes.'
    ]
  },
  {
    id: 'peace_mago_gaia',
    name: 'Mago Arcano Orion',
    role: 'Prestidigitador',
    avatar: '',
    x: 96,
    y: 27,
    movementType: 'TURN_ONLY',
    facingDir: 0,
    spriteType: 'scholar',
    friendlyMonsterType: 'mago_arcano',
    peaceBadge: 'spark',
    minX: 95,
    maxX: 97,
    minY: 26,
    maxY: 28,
    dialogue: [
      'Meus feitiços agora são apenas fogos de artifício coloridos!',
      'Suba até a Cidade de Gaia para ver a feira das luzes celestes.'
    ]
  },
  {
    id: 'peace_cactuar_final',
    name: 'Cactuar Folião',
    role: 'Dançarino da Paz',
    avatar: '',
    x: 13,
    y: 16,
    movementType: 'TURN_ONLY',
    facingDir: 0,
    spriteType: 'CITIZEN',
    friendlyMonsterType: 'cactuar_fugitivo',
    peaceBadge: 'music',
    minX: 12,
    maxX: 14,
    minY: 15,
    maxY: 16,
    dialogue: [
      'Mil espinhos de felicidade! Nem vou fugir hoje!',
      'Esta ilha que antes dava medo virou o melhor ponto para ver o pôr do sol.'
    ]
  }
];

export const TOWN_FESTIVALS: Record<string, TownFestivalConfig> = {
  TOWN_CORNELIA: {
    stalls: [
      { x: 8, y: 6, kind: 'stall_food', awningA: '#dc2626', awningB: '#fef3c7', trim: '#f59e0b' },
      { x: 23, y: 6, kind: 'stall_craft', awningA: '#2563eb', awningB: '#fef3c7', trim: '#facc15' },
      { x: 9, y: 18, kind: 'stall_music', awningA: '#16a34a', awningB: '#fef9c3', trim: '#f59e0b' },
      { x: 22, y: 18, kind: 'stall_magic', awningA: '#9333ea', awningB: '#fef3c7', trim: '#fbbf24' },
    ],
    feastTables: [
      { x: 12, y: 20, clothColor: '#fef9c3', accentColor: '#dc2626' },
      { x: 17, y: 20, clothColor: '#fef9c3', accentColor: '#2563eb' },
    ],
    buntings: [
      { x1: 6, y1: 6, x2: 12, y2: 6, colors: ['#ef4444', '#facc15', '#3b82f6', '#22c55e'] },
      { x1: 20, y1: 6, x2: 26, y2: 6, colors: ['#facc15', '#3b82f6', '#ef4444', '#a855f7'] },
      { x1: 8, y1: 13, x2: 24, y2: 13, colors: ['#ef4444', '#fef08a', '#3b82f6', '#22c55e', '#f97316'] },
      { x1: 7, y1: 17, x2: 26, y2: 17, colors: ['#facc15', '#ef4444', '#a855f7', '#3b82f6'] },
      { x1: 10, y1: 24, x2: 22, y2: 24, colors: ['#ef4444', '#facc15', '#3b82f6', '#fef08a'] },
    ],
    banners: [
      { x: 12, y: 6, color: '#dc2626', trim: '#facc15' },
      { x: 20, y: 6, color: '#2563eb', trim: '#facc15' },
      { x: 13, y: 25, color: '#dc2626', trim: '#fef08a' },
      { x: 19, y: 25, color: '#2563eb', trim: '#fef08a' },
    ],
    rugs: [],
    confettiColors: ['#fde047', '#f87171', '#60a5fa', '#4ade80', '#f9a8d4'],
    extraNpcs: [
      {
        id: 'cornelia_fest_baker',
        name: 'Padeira Rosita',
        role: 'Feira da Paz',
        avatar: '',
        x: 8,
        y: 5,
        movementType: 'STATIONARY',
        facingDir: 0,
        spriteType: 'citizen_f',
        dialogue: [
          'Bolos de mel e tortas de morango por conta da coroa!',
          'Hoje todo mundo em Cornélia comemora a grande paz de Eldória!'
        ]
      },
      {
        id: 'cornelia_fest_artisan',
        name: 'Artesão Bruno',
        role: 'Barraca de Fitas',
        avatar: '',
        x: 23,
        y: 5,
        movementType: 'STATIONARY',
        facingDir: 0,
        spriteType: 'merchant',
        dialogue: [
          'Levem uma fita dourada dos Guerreiros da Luz para dar sorte!',
          'Nunca vi as ruas da capital tão coloridas e cheias de sorrisos.'
        ]
      },
      {
        id: 'cornelia_fest_drinks',
        name: 'Bardo Mateus',
        role: 'Música da Feira',
        avatar: '',
        x: 9,
        y: 17,
        movementType: 'STATIONARY',
        facingDir: 0,
        spriteType: 'citizen_m',
        dialogue: [
          'Suco fresco de fruta e modas alegres o dia inteiro!',
          'Compus uma canção sobre a vitória de vocês e até o Slime ali gostou.'
        ]
      },
      {
        id: 'cornelia_fest_toys',
        name: 'Vendedora Bia',
        role: 'Barraca de Lembranças',
        avatar: '',
        x: 22,
        y: 17,
        movementType: 'STATIONARY',
        facingDir: 0,
        spriteType: 'kid',
        dialogue: [
          'Bonecos de pano dos quatro heróis esgotaram em cinco minutos!',
          'A feira vai durar a semana inteira celebrando a paz!'
        ]
      },
      {
        id: 'cornelia_fest_slime',
        name: 'Slime Convidado',
        role: 'Turista da Feira',
        avatar: '',
        x: 14,
        y: 19,
        movementType: 'TURN_ONLY',
        facingDir: 0,
        spriteType: 'CITIZEN',
        friendlyMonsterType: 'slime',
        peaceBadge: 'heart',
        dialogue: [
          'Me convidaram para a festa e ganhei um pedaço gigante de bolo!',
          'Viva a amizade entre humanos e monstros em Eldória!'
        ]
      }
    ],
    peaceDialogues: {
      cornelia_gate_guard_1: [
        'Bem-vindos de volta, heróis! A feira da paz está aberta por toda a cidade!',
        'Fiquem à vontade para aproveitar as barracas e a música na praça!'
      ],
      cornelia_gate_guard_2: [
        'Nem acredito que finalmente troquei meu turno de alerta por confete e bolo!',
        'Obrigado por salvarem o reino de Cornélia e toda Eldória!'
      ],
      cornelia_castle_guard_ext_1: [
        'O Rei liberou os jardins e as barracas para comemorar a vitória de vocês!'
      ],
      cornelia_castle_guard_ext_2: [
        'Até as sentinelas ganharam doce de mel hoje. Melhor dia de serviço da história!'
      ],
      cornelia_elder: [
        'Salvadores de Eldória! Nossa praça da fonte agora vibra com alegria e fartura!',
        'Aproveitem as barracas de doces, músicas e lembranças da Grande Feira Real!'
      ],
      cornelia_guard: [
        'Hoje patrulho apenas para garantir que ninguém fique sem fatia de torta!',
        'Os monstros da estrada até apareceram para festejar em paz conosco.'
      ],
      cornelia_scholar: [
        'Vou registrar este grande festival nos livros de história de Cornélia!',
        'Uma era dourada de paz e amizade acabou de começar.'
      ],
      cornelia_citizen: [
        'Viajei muito e nunca vi uma feira tão linda quanto esta de Cornélia!',
        'Coma alguma coisa nas mesas comunitárias e curta as bandeirinhas!'
      ],
      cornelia_girl: [
        'O Slime convidado é tão fofinho! Quero um igual para levar para casa!',
        'Obrigado por fazerem o mundo ficar cheio de festas e paz!'
      ]
    }
  },
  TOWN_PRAVOCA: {
    stalls: [
      { x: 16, y: 3, kind: 'stall_food', awningA: '#ea580c', awningB: '#fef3c7', trim: '#facc15' },
      { x: 20, y: 3, kind: 'stall_craft', awningA: '#b45309', awningB: '#fde68a', trim: '#f97316' },
      { x: 14, y: 12, kind: 'stall_music', awningA: '#dc2626', awningB: '#fed7aa', trim: '#fbbf24' },
      { x: 18, y: 12, kind: 'stall_magic', awningA: '#d97706', awningB: '#fef9c3', trim: '#ef4444' },
    ],
    feastTables: [
      { x: 15, y: 14, clothColor: '#fed7aa', accentColor: '#c2410c' },
      { x: 17, y: 14, clothColor: '#fed7aa', accentColor: '#b91c1c' },
    ],
    buntings: [
      { x1: 12, y1: 3, x2: 23, y2: 3, colors: ['#f97316', '#facc15', '#ef4444', '#fef08a'] },
      { x1: 10, y1: 12, x2: 21, y2: 12, colors: ['#ef4444', '#fb923c', '#facc15', '#fef3c7'] },
      { x1: 7, y1: 16, x2: 22, y2: 16, colors: ['#facc15', '#f97316', '#ef4444', '#fde047'] },
    ],
    banners: [
      { x: 13, y: 3, color: '#ea580c', trim: '#facc15' },
      { x: 22, y: 3, color: '#dc2626', trim: '#fde047' },
      { x: 12, y: 17, color: '#b45309', trim: '#facc15' },
      { x: 20, y: 17, color: '#ea580c', trim: '#fef08a' },
    ],
    rugs: [],
    confettiColors: ['#fb923c', '#fde047', '#f87171', '#fef3c7', '#fbbf24'],
    extraNpcs: [
      {
        id: 'pravoca_fest_chef',
        name: 'Chef Vulcão',
        role: 'Cozinha da Feira',
        avatar: '',
        x: 16,
        y: 2,
        movementType: 'STATIONARY',
        facingDir: 0,
        spriteType: 'innkeeper',
        dialogue: [
          'Ensopado temperado e espetinho na brasa direto da forja!',
          'Em paz, o fogo serve para reunir os amigos em volta da mesa!'
        ]
      },
      {
        id: 'pravoca_fest_smith',
        name: 'Artesão Ferrão',
        role: 'Lembranças de Cobre',
        avatar: '',
        x: 20,
        y: 2,
        movementType: 'STATIONARY',
        facingDir: 0,
        spriteType: 'blacksmith',
        dialogue: [
          'Forjei medalhas da paz no lugar de espadas desta vez!',
          'Todo minerador de Pravoca quer uma lembrança da vitória.'
        ]
      },
      {
        id: 'pravoca_fest_brewer',
        name: 'Taverneira Rosa',
        role: 'Barraca de Bebidas',
        avatar: '',
        x: 14,
        y: 11,
        movementType: 'STATIONARY',
        facingDir: 0,
        spriteType: 'citizen_f',
        dialogue: [
          'Caldo quente e limonada termal bem geladinha para o povo!',
          'A feira das brasas está mais animada do que nunca!'
        ]
      },
      {
        id: 'pravoca_fest_pyro',
        name: 'Mestre Faísca',
        role: 'Show de Luzes',
        avatar: '',
        x: 18,
        y: 11,
        movementType: 'STATIONARY',
        facingDir: 0,
        spriteType: 'merchant',
        dialogue: [
          'Transformei toda a pólvora do estoque em fogos coloridos para o céu!',
          'Nenhuma guerra mais, só estrelas brilhando sobre Pravoca!'
        ]
      },
      {
        id: 'pravoca_fest_goblin',
        name: 'Goblin Festivo',
        role: 'Visitante das Minas',
        avatar: '',
        x: 10,
        y: 17,
        movementType: 'TURN_ONLY',
        facingDir: 0,
        spriteType: 'CITIZEN',
        friendlyMonsterType: 'goblin',
        peaceBadge: 'music',
        dialogue: [
          'Os mineiros me deixaram tocar tambor na feira das brasas!',
          'Paz em Eldória significa festa sem fim!'
        ]
      }
    ],
    peaceDialogues: {
      pravoca_overseer: [
        'As minas descansam hoje! Toda Pravoca celebra a paz com feira e churrasco!',
        'Nossos fornos agora aquecem as panelas do grande banquete!'
      ],
      pravoca_sage: [
        'Estudei séculos de história e nunca li sobre uma festa tão grandiosa quanto esta!',
        'Vocês devolveram o sorriso às cordilheiras.'
      ],
      pravoca_merchant: [
        'Trocamos encomendas de guerra por fitas, panelas e medalhas comemorativas!',
        'O comércio em paz rende o dobro de alegria.'
      ],
      pravoca_miner: [
        'Hoje nada de picareta! Só música, mesa farta e boas risadas com a vila!',
        'Até o Goblin Festivo mandou bem no tambor.'
      ],
      pravoca_girl: [
        'Olha os fogos de faísca refletindo na água termal!',
        'Tomara que a feira de Pravoca dure o ano inteiro!'
      ]
    }
  },
  TOWN_GAIA: {
    stalls: [
      { x: 13, y: 3, kind: 'stall_food', awningA: '#0d9488', awningB: '#ecfeff', trim: '#67e8f9' },
      { x: 20, y: 3, kind: 'stall_craft', awningA: '#0284c7', awningB: '#e0f2fe', trim: '#fde047' },
      { x: 14, y: 12, kind: 'stall_music', awningA: '#4f46e5', awningB: '#e0e7ff', trim: '#a5b4fc' },
      { x: 18, y: 12, kind: 'stall_magic', awningA: '#059669', awningB: '#d1fae5', trim: '#6ee7b7' },
    ],
    feastTables: [
      { x: 15, y: 13, clothColor: '#e0f2fe', accentColor: '#0284c7' },
      { x: 17, y: 13, clothColor: '#d1fae5', accentColor: '#059669' },
    ],
    buntings: [
      { x1: 11, y1: 4, x2: 22, y2: 4, colors: ['#67e8f9', '#fef08a', '#6ee7b7', '#c4b5fd'] },
      { x1: 10, y1: 12, x2: 22, y2: 12, colors: ['#38bdf8', '#fde047', '#34d399', '#a78bfa'] },
      { x1: 9, y1: 17, x2: 23, y2: 17, colors: ['#6ee7b7', '#67e8f9', '#fef08a', '#c4b5fd'] },
    ],
    banners: [
      { x: 12, y: 4, color: '#0d9488', trim: '#fef08a' },
      { x: 21, y: 4, color: '#0284c7', trim: '#fef08a' },
      { x: 13, y: 17, color: '#4f46e5', trim: '#67e8f9' },
      { x: 20, y: 17, color: '#059669', trim: '#fde047' },
    ],
    rugs: [],
    confettiColors: ['#67e8f9', '#fde047', '#6ee7b7', '#c4b5fd', '#f8fafc'],
    extraNpcs: [
      {
        id: 'gaia_fest_tea',
        name: 'Elfa Lyra',
        role: 'Chá das Estrelas',
        avatar: '',
        x: 13,
        y: 2,
        movementType: 'STATIONARY',
        facingDir: 0,
        spriteType: 'elf',
        dialogue: [
          'Chá de ervas celestes quentinho para aquecer o coração!',
          'A paz chegou até os picos mais altos de Gaia!'
        ]
      },
      {
        id: 'gaia_fest_florist',
        name: 'Botânica Flora',
        role: 'Flores Celestes',
        avatar: '',
        x: 20,
        y: 2,
        movementType: 'STATIONARY',
        facingDir: 0,
        spriteType: 'citizen_f',
        dialogue: [
          'Coroas de flores luminosas para celebrar os heróis da luz!',
          'As pétalas flutuam ao vento acompanhando a música élfica.'
        ]
      },
      {
        id: 'gaia_fest_chimer',
        name: 'Harpista Solon',
        role: 'Música Celestial',
        avatar: '',
        x: 14,
        y: 11,
        movementType: 'STATIONARY',
        facingDir: 0,
        spriteType: 'elf',
        dialogue: [
          'Os sinos de cristal ecoam por todo o lago refletindo paz!',
          'Fiquem um pouco e ouçam a serenata das alturas.'
        ]
      },
      {
        id: 'gaia_fest_sweets',
        name: 'Anciã Celeste',
        role: 'Doces Lunares',
        avatar: '',
        x: 18,
        y: 11,
        movementType: 'STATIONARY',
        facingDir: 0,
        spriteType: 'elder',
        dialogue: [
          'Biscoitos em forma de estrela feitos especialmente para o festival!',
          'Que Eldória viva mil primaveras de harmonia.'
        ]
      },
      {
        id: 'gaia_fest_cactuar',
        name: 'Cactuar Celeste',
        role: 'Dançarino da Feira',
        avatar: '',
        x: 19,
        y: 18,
        movementType: 'TURN_ONLY',
        facingDir: 0,
        spriteType: 'CITIZEN',
        friendlyMonsterType: 'cactuar_fugitivo',
        peaceBadge: 'spark',
        dialogue: [
          'Subi a montanha inteira só para dançar na feira de Gaia!',
          'As luzes daqui combinam perfeitamente com meus bracinhos!'
        ]
      }
    ],
    peaceDialogues: {
      gaia_high_priestess: [
        'Os quatro cristais brilham em harmonia perfeita sobre os céus de Gaia!',
        'Celebramos hoje a Grande Feira das Estrelas em honra à paz de Eldória.'
      ],
      gaia_elder: [
        'Finalmente podemos repousar nossos cajados e celebrar com chá e música!',
        'As portas celestes estarão sempre abertas aos seus amigos.'
      ],
      gaia_archer: [
        'De cima destes penhascos, vemos as luzes das festas em Cornélia e Pravoca também!',
        'O continente inteiro virou uma grande celebração.'
      ],
      gaia_herbalist: [
        'As flores sagradas desabrocharam todas de uma vez nesta manhã de paz!',
        'Passe nas barracas e experimente o chá estelar.'
      ],
      gaia_child: [
        'O Cactuar Celeste dança melhor que todo mundo na aldeia!',
        'Obrigado por trazerem a paz de volta para o nosso lar!'
      ]
    }
  }
};

export const isPeacefulFestivalBlocking = (
  mapId: string,
  x: number,
  y: number,
  storyFlags?: Record<string, boolean>
): boolean => {
  if (!isPeacefulWorldActive(storyFlags)) return false;
  const fest = TOWN_FESTIVALS[mapId];
  if (!fest) return false;
  for (let i = 0; i < fest.stalls.length; i++) {
    const s = fest.stalls[i];
    if (s.x === x && s.y === y) return true;
  }
  for (let i = 0; i < fest.feastTables.length; i++) {
    const t = fest.feastTables[i];
    if (t.x === x && t.y === y) return true;
  }
  return false;
};
