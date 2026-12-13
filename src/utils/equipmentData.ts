import { Hero, EquipmentItem, EquipmentSlot, HeroEquipment, EntityStats } from '../types';
import { getHeroMaxSp } from './magicData';

export const STARTER_EQUIPMENT_CATALOG: EquipmentItem[] = [];

export const CORNELIA_FORGE_EQUIPMENT: EquipmentItem[] = [
  // Escudos
  { id: 's_escudo_redondo', name: 'Escudo Redondo', slot: 'lHand', defense: 12, evade: 5, price: 120, icon: 'shield', desc: 'Escudo pequeno e agil de guarda' },
  { id: 's_orbe_protecao', name: 'Escudo Runico de Madeira', slot: 'lHand', defense: 11, magPwr: 5, magDef: 14, mBlock: 8, price: 150, icon: 'shield', desc: 'Escudo leve entalhado com runas arcanas para magos' },
  { id: 's_ferro', name: 'Escudo de Ferro', slot: 'lHand', defense: 18, mBlock: 3, price: 240, icon: 'shield', desc: 'Defesa solida contra ataques fisicos' },
  // Armaduras
  { id: 'b_tunica_arcana', name: 'Tunica do Aprendiz Mago', slot: 'body', defense: 18, magPwr: 8, magDef: 20, mBlock: 6, price: 180, icon: 'body', desc: 'Vestimenta leve encantada para magos iniciantes' },
  { id: 'b_manto_seda', name: 'Manto de Seda', slot: 'body', magPwr: 6, magDef: 24, evade: 4, mBlock: 5, price: 260, icon: 'body', desc: 'Tecido fino que dissipa magias' },
  { id: 'b_cota_malha', name: 'Cota de Malha', slot: 'body', defense: 34, stamina: 4, magDef: 12, price: 380, icon: 'body', desc: 'Aneis entreplacados de ferro' },
  // Elmos
  { id: 'h_capuz_mistico', name: 'Capuz Mistico', slot: 'head', defense: 9, magPwr: 6, magDef: 14, mBlock: 6, price: 130, icon: 'head', desc: 'Capuz leve tecido com fios arcanos para magos' },
  { id: 'h_chapeu_mago', name: 'Chapeu de Mago', slot: 'head', magPwr: 5, magDef: 12, mBlock: 4, price: 160, icon: 'head', desc: 'Aumenta concentracao magica' },
  { id: 'h_elmo_ferro', name: 'Elmo de Ferro', slot: 'head', defense: 15, stamina: 2, price: 210, icon: 'head', desc: 'Protecao rigida para cavaleiros' },
];

export const PRAVOCA_FORGE_EQUIPMENT: EquipmentItem[] = [
  // Escudos
  { id: 's_ferro', name: 'Escudo de Ferro', slot: 'lHand', defense: 18, mBlock: 3, price: 240, icon: 'shield', desc: 'Defesa solida contra ataques fisicos' },
  { id: 's_pesado', name: 'Escudo Pesado', slot: 'lHand', defense: 26, stamina: 3, mBlock: 2, price: 420, icon: 'shield', desc: 'Grande barreira de protecao' },
  { id: 's_mistico', name: 'Broquel Mistico', slot: 'lHand', defense: 18, magPwr: 8, magDef: 18, mBlock: 10, price: 480, icon: 'shield', desc: 'Encantado contra feiticos e ideal para magos' },
  { id: 's_tome_escudo', name: 'Grimorio Escudo das Cinzas', slot: 'lHand', defense: 16, magPwr: 12, magDef: 22, mBlock: 12, price: 540, icon: 'shield', desc: 'Tomo arcano que projeta barreira mistica para magos' },
  // Armaduras
  { id: 'b_cota_malha', name: 'Cota de Malha', slot: 'body', defense: 34, stamina: 4, magDef: 12, price: 380, icon: 'body', desc: 'Aneis entreplacados de ferro' },
  { id: 'b_armadura_aco', name: 'Armadura de Aco', slot: 'body', defense: 46, vigor: 5, stamina: 4, price: 650, icon: 'body', desc: 'Peitoral de aco impenetravel' },
  { id: 'b_manto_seda', name: 'Manto de Seda', slot: 'body', magPwr: 6, magDef: 24, evade: 4, mBlock: 5, price: 260, icon: 'body', desc: 'Tecido fino que dissipa magias' },
  { id: 'b_veste_rubi', name: 'Veste Escarlate Arcana', slot: 'body', defense: 30, magPwr: 14, magDef: 32, mBlock: 10, price: 620, icon: 'body', desc: 'Manto bordado com runas rubras para magos de combate' },
  { id: 'b_armadura_chamas', name: 'Armadura das Chamas', slot: 'body', defense: 52, vigor: 6, magDef: 18, price: 820, icon: 'body', desc: 'Forjada em carvao mineral de Pravoca' },
  // Elmos
  { id: 'h_elmo_ferro', name: 'Elmo de Ferro', slot: 'head', defense: 15, stamina: 2, price: 210, icon: 'head', desc: 'Protecao rigida para cavaleiros' },
  { id: 'h_tiara_mithril', name: 'Tiara de Mithril', slot: 'head', magPwr: 10, magDef: 20, mBlock: 8, price: 450, icon: 'head', desc: 'Tiara ornamentada com gemas puras para magos' },
  { id: 'h_chapeu_arcanista', name: 'Chapeu de Arcanista', slot: 'head', defense: 14, magPwr: 12, magDef: 22, mBlock: 10, price: 480, icon: 'head', desc: 'Chapeu pontudo bordado em prata que amplia magias' },
  { id: 'h_elmo_aco', name: 'Elmo de Aco Vulcanico', slot: 'head', defense: 22, stamina: 4, vigor: 3, price: 520, icon: 'head', desc: 'Forjado na brasa da forja de Pravoca' },
];

export const GAIA_FORGE_EQUIPMENT: EquipmentItem[] = [
  // Escudos
  { id: 's_prata', name: 'Escudo de Prata', slot: 'lHand', defense: 28, magDef: 18, evade: 8, mBlock: 6, price: 750, icon: 'shield', desc: 'Brilho de prata que repele as trevas' },
  { id: 's_sagrado_gaia', name: 'Escudo Sagrado de Gaia', slot: 'lHand', defense: 38, magDef: 25, mBlock: 10, vigor: 4, price: 1200, icon: 'shield', desc: 'Forjado com bencoes celestiais' },
  { id: 's_mistico', name: 'Broquel Mistico', slot: 'lHand', defense: 18, magPwr: 8, magDef: 18, mBlock: 10, price: 480, icon: 'shield', desc: 'Encantado contra feiticos arcanos' },
  { id: 's_aegis_estelar', name: 'Escudo Estelar dos Sabios', slot: 'lHand', defense: 26, magPwr: 16, magDef: 32, mBlock: 16, price: 1150, icon: 'shield', desc: 'Barreira luminosa forjada para arquimagos de Gaia' },
  // Armaduras
  { id: 'b_armadura_aco', name: 'Armadura de Aco', slot: 'body', defense: 46, vigor: 5, stamina: 4, price: 650, icon: 'body', desc: 'Peitoral de aco impenetravel' },
  { id: 'b_armadura_mitril', name: 'Armadura de Mitril', slot: 'body', defense: 62, vigor: 8, magDef: 20, stamina: 6, price: 1400, icon: 'body', desc: 'Armadura lendaria dos campeoes de Gaia' },
  { id: 'b_manto_eldoria', name: 'Manto de Eldoria', slot: 'body', defense: 42, magDef: 32, magPwr: 14, mBlock: 10, vigor: 4, price: 1100, icon: 'body', desc: 'Vestimenta sagrada dos herois e conjuradores' },
  { id: 'b_toga_arquimago', name: 'Toga Suprema do Arquimago', slot: 'body', defense: 38, magPwr: 22, magDef: 44, mBlock: 16, price: 1850, icon: 'body', desc: 'Manto lendario tecido com poeira estelar para magos supremos' },
  { id: 'b_armadura_dragao', name: 'Armadura do Dragao Celestial', slot: 'body', defense: 72, vigor: 10, stamina: 8, magDef: 28, price: 2200, icon: 'body', desc: 'Escamas puras banhadas em fogo divino' },
  // Elmos
  { id: 'h_tiara_mithril', name: 'Tiara de Mithril', slot: 'head', magPwr: 10, magDef: 20, mBlock: 8, price: 450, icon: 'head', desc: 'Tiara ornamentada com gemas puras para magos' },
  { id: 'h_elmo_mitril', name: 'Elmo de Mitril', slot: 'head', defense: 30, stamina: 5, magDef: 15, price: 950, icon: 'head', desc: 'Elmo celestial inquebravel' },
  { id: 'h_coroa_arcana', name: 'Tiara Suprema Celestial', slot: 'head', defense: 18, magPwr: 18, magDef: 30, mBlock: 14, price: 1250, icon: 'head', desc: 'Coroa elfica que eleva o poder magico ao apice' },
  { id: 'h_coroa_real', name: 'Coroa Real', slot: 'head', vigor: 4, magPwr: 6, defense: 20, magDef: 18, price: 1300, icon: 'head', desc: 'Simbolo de autoridade soberana' },
];

export const getDefaultHeroEquipment = (hero: Hero): HeroEquipment => {
  if (hero.equipment && (hero.equipment.rHand !== undefined || hero.equipment.body !== undefined)) {
    return hero.equipment;
  }

  const cls = hero.heroClass;

  // 0A. Lifye Nao Despertada: Rifle Tatico, Drone de Apoio e Poncho Azul Claro
  if (cls === 'Lifye') {
    return {
      rHand: {
        id: `starter_wep_${hero.id}`,
        name: 'Rifle Tatico',
        slot: 'rHand',
        batPwr: 16,
        speed: 3,
        evade: 6,
        icon: 'weapon',
        desc: 'Rifle de precisao usado antes do despertar'
      },
      lHand: {
        id: `starter_shd_${hero.id}`,
        name: 'Drone de Apoio',
        slot: 'lHand',
        batPwr: 8,
        defense: 10,
        speed: 2,
        evade: 8,
        icon: 'shield',
        desc: 'Pequeno drone autonomo de suporte e escudo'
      },
      head: {
        id: `starter_head_${hero.id}`,
        name: 'Presilhas Simples',
        slot: 'head',
        defense: 6,
        magDef: 10,
        speed: 2,
        mBlock: 12,
        icon: 'head',
        desc: 'Presilhas pretas discretas de cabelo'
      },
      body: {
        id: `starter_body_${hero.id}`,
        name: 'Poncho Azul Claro',
        slot: 'body',
        defense: 14,
        magDef: 15,
        speed: 2,
        evade: 10,
        mBlock: 16,
        icon: 'body',
        desc: 'Poncho azul claro com cachecol cinza e bota com tiras ciano'
      }
    };
  }

  // 0B. Lifye Despertada: Duas Submetralhadoras, Marca Frontal Preta e Traje Branco e Azul
  if (cls === 'Lifye Despertada') {
    return {
      rHand: {
        id: `starter_wep_${hero.id}`,
        name: 'Submetralhadora Direita',
        slot: 'rHand',
        batPwr: 20,
        speed: 5,
        evade: 12,
        icon: 'weapon',
        desc: 'Submetralhadora tatica azul e preta de disparo rapido'
      },
      lHand: {
        id: `starter_shd_${hero.id}`,
        name: 'Submetralhadora Esquerda',
        slot: 'lHand',
        batPwr: 16,
        defense: 10,
        speed: 5,
        evade: 12,
        icon: 'weapon',
        desc: 'Segunda submetralhadora para rajada cruzada'
      },
      head: {
        id: `starter_head_${hero.id}`,
        name: 'Marca Frontal Preta',
        slot: 'head',
        defense: 10,
        magDef: 14,
        speed: 4,
        mBlock: 16,
        icon: 'head',
        desc: 'Selo frontal escuro que amplifica foco e reflexos eletricos'
      },
      body: {
        id: `starter_body_${hero.id}`,
        name: 'Traje Branco e Azul Despertado',
        slot: 'body',
        defense: 20,
        magDef: 22,
        speed: 4,
        evade: 18,
        mBlock: 22,
        icon: 'body',
        desc: 'Traje branco e preto com detalhes dourados e aletas azuis'
      }
    };
  }

  // 1. Monge e Mestre: Lutadores desarmados! Comecam sem armas pesadas para maximizar poder dos punhos
  if (cls === 'Monge' || cls === 'Mestre' || cls === 'Lutador') {
    return {
      rHand: null,
      lHand: null,
      head: {
        id: `starter_head_${hero.id}`,
        name: 'Faixa Marcial',
        slot: 'head',
        defense: 4,
        vigor: 4,
        speed: 2,
        icon: 'head',
        desc: 'Faixa leve para artistas marciais'
      },
      body: {
        id: `starter_body_${hero.id}`,
        name: 'Traje de Treino',
        slot: 'body',
        defense: 12,
        vigor: 6,
        speed: 3,
        icon: 'body',
        desc: 'Vestimenta leve que nao restringe movimentos'
      }
    };
  }

  // 2. Magos (Branco, Negro, Vermelho e evolucoes)
  if (cls === 'Mago Branco' || cls === 'Mago Branco Superior' || cls === 'Mago Negro' || cls === 'Mago Negro Superior') {
    return {
      rHand: {
        id: `starter_wep_${hero.id}`,
        name: cls.includes('Branco') ? 'Maca Sagrada' : 'Cajado Arcano',
        slot: 'rHand',
        batPwr: 14,
        magPwr: 12,
        magDef: 8,
        icon: 'weapon',
        desc: 'Canalizador de energia espiritual'
      },
      lHand: null,
      head: {
        id: `starter_head_${hero.id}`,
        name: 'Chapeu de Mago',
        slot: 'head',
        defense: 6,
        magPwr: 6,
        magDef: 12,
        mBlock: 5,
        icon: 'head',
        desc: 'Aumenta a concentracao arcana'
      },
      body: {
        id: `starter_body_${hero.id}`,
        name: 'Manto de Seda',
        slot: 'body',
        defense: 16,
        magDef: 24,
        magPwr: 8,
        mBlock: 6,
        icon: 'body',
        desc: 'Tecido fino com resistencia mistica'
      }
    };
  }

  // 3. Ladrao / Ninja
  if (cls === 'Ladrao' || cls === 'Ninja' || cls === 'Arqueiro') {
    return {
      rHand: {
        id: `starter_wep_${hero.id}`,
        name: 'Adaga de Mithril',
        slot: 'rHand',
        batPwr: 20,
        speed: 5,
        evade: 4,
        icon: 'weapon',
        desc: 'Lamina veloz para ataques rapidos'
      },
      lHand: {
        id: `starter_shd_${hero.id}`,
        name: 'Escudo Redondo',
        slot: 'lHand',
        defense: 10,
        evade: 6,
        icon: 'shield',
        desc: 'Escudo pequeno de manuseio rapido'
      },
      head: {
        id: `starter_head_${hero.id}`,
        name: 'Capuz de Bandido',
        slot: 'head',
        defense: 7,
        speed: 3,
        evade: 3,
        icon: 'head',
        desc: 'Capuz escuro que auxilia na evasao'
      },
      body: {
        id: `starter_body_${hero.id}`,
        name: 'Colete de Couro',
        slot: 'body',
        defense: 18,
        speed: 4,
        evade: 4,
        icon: 'body',
        desc: 'Vestimenta agil que nao atrapalha a fuga'
      }
    };
  }

  // 4. Guerreiro / Cavaleiro / Mago Vermelho / Padrao
  const defaultWeapon: EquipmentItem = {
    id: `starter_wep_${hero.id}`,
    name: hero.weapon?.name || 'Espada Longa',
    slot: 'rHand',
    batPwr: hero.weapon?.damage || 24,
    vigor: 3,
    icon: 'weapon',
    desc: 'Arma de combate forjada em ferro'
  };

  const defaultShield: EquipmentItem = {
    id: `starter_shd_${hero.id}`,
    name: 'Escudo de Ferro',
    slot: 'lHand',
    defense: 16,
    mBlock: 4,
    icon: 'shield',
    desc: 'Defesa solida contra ataques fisicos'
  };

  const defaultHead: EquipmentItem = {
    id: `starter_head_${hero.id}`,
    name: 'Elmo de Ferro',
    slot: 'head',
    defense: 12,
    vigor: 2,
    icon: 'head',
    desc: 'Protecao rigida para cavaleiros'
  };

  const defaultBody: EquipmentItem = {
    id: `starter_body_${hero.id}`,
    name: 'Cota de Malha',
    slot: 'body',
    defense: 32,
    vigor: 4,
    icon: 'body',
    desc: 'Peitoral de metal de alta durabilidade'
  };

  return {
    rHand: defaultWeapon,
    lHand: defaultShield,
    head: defaultHead,
    body: defaultBody,
  };
};

export interface CalculatedFF6Stats {
  batPwr: number; // Poder de Batalha
  defense: number; // Defesa
  magDef: number; // Defesa Magica
  mBlock: number; // Bloqueio Magico (em porcentagem)
  speed: number; // Velocidade
  vigor: number; // Vigor
  magPwr: number; // Poder de Magia
  stamina?: number;
  evade?: number;
}

export const ensureHeroBaseStats = (hero: Hero): EntityStats => {
  if (hero.baseStats) {
    return { ...hero.baseStats };
  }
  const eq = hero.equipment;
  if (!eq) {
    return { ...hero.stats };
  }
  const items = [eq.rHand, eq.lHand, eq.head, eq.body].filter(Boolean) as EquipmentItem[];
  const bonusBatPwr = items.reduce((acc, it) => acc + (it.batPwr || 0), 0);
  const bonusDefense = items.reduce((acc, it) => acc + (it.defense || 0), 0);
  const bonusMagDef = items.reduce((acc, it) => acc + (it.magDef || 0), 0);
  const bonusMBlock = items.reduce((acc, it) => acc + (it.mBlock || 0), 0);
  const bonusSpeed = items.reduce((acc, it) => acc + (it.speed || 0), 0);
  const bonusVigor = items.reduce((acc, it) => acc + (it.vigor || 0), 0);
  const bonusMagPwr = items.reduce((acc, it) => acc + (it.magPwr || 0), 0);

  return {
    ...hero.stats,
    batPwr: Math.max(10, (hero.stats.batPwr || 20) - bonusBatPwr),
    def: Math.max(6, (hero.stats.def || 16) - bonusDefense),
    magDef: Math.max(6, (hero.stats.magDef || 12) - bonusMagDef),
    mBlock: Math.max(0, (hero.stats.mBlock || 8) - bonusMBlock),
    vel: Math.max(4, (hero.stats.vel || 10) - bonusSpeed),
    vigor: Math.max(8, (hero.stats.vigor || 16) - bonusVigor),
    magPwr: Math.max(4, (hero.stats.magPwr || 10) - bonusMagPwr),
    for: Math.max(8, (hero.stats.for || 16) - bonusVigor),
    int: Math.max(4, (hero.stats.int || 10) - bonusMagPwr),
  };
};

export const calculateHeroFF6Stats = (hero: Hero, equipmentOverride?: HeroEquipment): CalculatedFF6Stats => {
  const eq = equipmentOverride || getDefaultHeroEquipment(hero);
  const items = [eq.rHand, eq.lHand, eq.head, eq.body].filter(Boolean) as EquipmentItem[];

  const bonusBatPwr = items.reduce((acc, it) => acc + (it.batPwr || 0), 0);
  const bonusDefense = items.reduce((acc, it) => acc + (it.defense || 0), 0);
  const bonusMagDef = items.reduce((acc, it) => acc + (it.magDef || 0), 0);
  const bonusMBlock = items.reduce((acc, it) => acc + (it.mBlock || 0), 0);
  const bonusSpeed = items.reduce((acc, it) => acc + (it.speed || 0), 0);
  const bonusVigor = items.reduce((acc, it) => acc + (it.vigor || 0), 0);
  const bonusMagPwr = items.reduce((acc, it) => acc + (it.magPwr || 0), 0);
  const bonusEvade = items.reduce((acc, it) => acc + (it.evade || 0), 0);

  // Status base do heroi diretamente alinhados aos 7 status solicitados (puros, sem acumulos)
  const base = hero.baseStats || ensureHeroBaseStats(hero);
  const isLifye = hero.heroClass === 'Lifye' || hero.heroClass === 'Lifye Despertada';
  let baseBatPwr = base.batPwr ?? (eq.rHand ? 24 : 14);
  let baseDefense = base.def ?? 16;
  let baseMagDef = base.magDef ?? 14;
  let baseMBlock = base.mBlock ?? 10;
  let baseSpeed = base.vel ?? 10;
  let baseVigor = base.vigor ?? (base.for ?? 16);
  let baseMagPwr = isLifye ? 0 : (base.magPwr ?? (base.int ?? 12));
  const baseEvade = base.evasion ?? 0;

  // REGRA ESPECIAL DE CLASSE: MONGE E MESTRE
  // Dano desarmado e defesa passiva rebalanceados para evitar escalonamento excessivo
  const isMonkFamily = hero.heroClass === 'Monge' || hero.heroClass === 'Mestre' || hero.heroClass === 'Lutador';
  if (isMonkFamily) {
    const isMaster = hero.heroClass === 'Mestre';
    const isBareHanded = !eq.rHand;
    const isUnshielded = !eq.lHand;
    const hasHeavyArmor = eq.body?.name.includes('Aco') || eq.body?.name.includes('Cota') || eq.body?.name.includes('Mitril') || eq.body?.name.includes('Dragao');

    if (isBareHanded) {
      const unarmedBonus = Math.round(hero.level * (isMaster ? 2.5 : 1.5)) + Math.round(baseVigor * (isMaster ? 0.55 : 0.35));
      baseBatPwr += unarmedBonus;
    }
    if (isUnshielded && !hasHeavyArmor) {
      baseSpeed += isMaster ? 3 : 2;
      baseDefense += Math.round(hero.level * (isMaster ? 1.1 : 0.7));
    }
  }

  return {
    batPwr: baseBatPwr + bonusBatPwr,
    defense: baseDefense + bonusDefense,
    magDef: baseMagDef + bonusMagDef,
    mBlock: Math.min(95, baseMBlock + bonusMBlock),
    speed: baseSpeed + bonusSpeed,
    vigor: baseVigor + bonusVigor,
    magPwr: isLifye ? 0 : (baseMagPwr + bonusMagPwr),
    evade: Math.min(80, baseEvade + bonusEvade),
  };
};

export const isMageHeroClass = (heroClass?: string): boolean => {
  if (!heroClass) return false;
  return heroClass.includes('Mago') || heroClass === 'Alquimista';
};

export const getMpGainPerLevel = (heroClass?: string): number => {
  if (heroClass === 'Lifye' || heroClass === 'Lifye Despertada') return 0;
  return isMageHeroClass(heroClass) ? 9 : 14;
};

export const getPromotionMpBonus = (heroClass?: string): number => {
  if (heroClass === 'Lifye' || heroClass === 'Lifye Despertada') return 0;
  return isMageHeroClass(heroClass) ? 25 : 40;
};

export const applyEquipmentToHero = (hero: Hero, equipmentOverride?: HeroEquipment): Hero => {
  const baseStats = ensureHeroBaseStats(hero);
  const eq = equipmentOverride !== undefined ? equipmentOverride : (hero.equipment || getDefaultHeroEquipment(hero));
  const calculated = calculateHeroFF6Stats({ ...hero, baseStats }, eq);
  const isAwakenedLifye = hero.heroClass === 'Lifye Despertada';
  const isLifye = hero.heroClass === 'Lifye' || isAwakenedLifye;

  const updatedWeapon = isLifye
    ? {
        id: hero.weapon?.id || (isAwakenedLifye ? 'w_duas_submetralhadoras' : 'w_rifle_lifye'),
        name: hero.weapon?.name || (isAwakenedLifye ? 'Duas Submetralhadoras' : 'Rifle Tatico'),
        type: 'ranged' as const,
        range: isAwakenedLifye ? Math.max(4, hero.weapon?.range || 4) : Math.max(5, hero.weapon?.range || 5),
        damage: eq.rHand?.batPwr || hero.weapon?.damage || (isAwakenedLifye ? 20 : 16),
      }
    : eq.rHand
    ? {
        ...hero.weapon,
        name: eq.rHand.name,
        damage: eq.rHand.batPwr || hero.weapon.damage || 20,
      }
    : hero.weapon;

  const dynamicMaxSp = getHeroMaxSp(hero);

  const updatedStats: EntityStats = {
    ...hero.stats,
    hp: hero.stats.hp,
    maxHp: baseStats.maxHp !== undefined ? baseStats.maxHp : hero.stats.maxHp,
    mp: isLifye ? 0 : hero.stats.mp,
    maxMp: isLifye ? 0 : (baseStats.maxMp !== undefined ? baseStats.maxMp : hero.stats.maxMp),
    sp: Math.max(0, Math.min(dynamicMaxSp, hero.stats.sp !== undefined ? hero.stats.sp : 0)),
    maxSp: dynamicMaxSp,
    mov: hero.stats.mov || (isAwakenedLifye ? 6 : hero.heroClass === 'Lifye' ? 4 : 3),
    batPwr: calculated.batPwr,
    def: calculated.defense,
    magDef: calculated.magDef,
    mBlock: calculated.mBlock,
    vel: calculated.speed,
    vigor: calculated.vigor,
    magPwr: isLifye ? 0 : calculated.magPwr,
    evasion: calculated.evade ?? hero.stats.evasion,
    for: calculated.vigor,
    int: isLifye ? 0 : calculated.magPwr,
  };

  return {
    ...hero,
    baseStats,
    equipment: eq,
    weapon: updatedWeapon,
    magics: isLifye ? [] : hero.magics,
    stats: updatedStats,
  };
};
