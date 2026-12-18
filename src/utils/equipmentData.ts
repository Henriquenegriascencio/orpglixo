import { Hero, EquipmentItem, EquipmentSlot, HeroEquipment, EntityStats } from '../types';
import { getHeroMaxSp } from './magicData';
import { normKey } from './textFormat';

export const STARTER_EQUIPMENT_CATALOG: EquipmentItem[] = [];

export const CORNELIA_FORGE_EQUIPMENT: EquipmentItem[] = [
  // Escudos
  { id: 's_escudo_redondo', name: 'Escudo Redondo', slot: 'lHand', defense: 6, evade: 4, price: 120, icon: 'shield', desc: 'Escudo pequeno e ágil de guarda' },
  { id: 's_orbe_protecao', name: 'Escudo Rúnico de Madeira', slot: 'lHand', defense: 5, magPwr: 4, magDef: 7, mBlock: 5, price: 150, icon: 'shield', desc: 'Escudo leve entalhado com runas arcanas para magos' },
  { id: 's_ferro', name: 'Escudo de Ferro', slot: 'lHand', defense: 9, mBlock: 3, price: 240, icon: 'shield', desc: 'Defesa sólida contra ataques físicos' },
  // Armaduras
  { id: 'b_tunica_arcana', name: 'Túnica do Aprendiz Mago', slot: 'body', defense: 7, magPwr: 6, magDef: 10, mBlock: 4, price: 180, icon: 'body', desc: 'Vestimenta leve encantada para magos iniciantes' },
  { id: 'b_manto_seda', name: 'Manto de Seda', slot: 'body', defense: 6, magPwr: 5, magDef: 12, evade: 3, mBlock: 4, price: 260, icon: 'body', desc: 'Tecido fino que dissipa magias' },
  { id: 'b_cota_malha', name: 'Cota de Malha', slot: 'body', defense: 14, stamina: 3, magDef: 6, price: 380, icon: 'body', desc: 'Anéis entrelaçados de ferro' },
  // Elmos
  { id: 'h_capuz_mistico', name: 'Capuz Místico', slot: 'head', defense: 4, magPwr: 4, magDef: 7, mBlock: 4, price: 130, icon: 'head', desc: 'Capuz leve tecido com fios arcanos para magos' },
  { id: 'h_chapeu_mago', name: 'Chapéu de Mago', slot: 'head', defense: 3, magPwr: 4, magDef: 6, mBlock: 3, price: 160, icon: 'head', desc: 'Aumenta concentração mágica' },
  { id: 'h_elmo_ferro', name: 'Elmo de Ferro', slot: 'head', defense: 6, stamina: 2, vigor: 2, price: 210, icon: 'head', desc: 'Proteção rígida para cavaleiros' },
];

export const PRAVOCA_FORGE_EQUIPMENT: EquipmentItem[] = [
  // Escudos
  { id: 's_ferro', name: 'Escudo de Ferro', slot: 'lHand', defense: 9, mBlock: 3, price: 240, icon: 'shield', desc: 'Defesa sólida contra ataques físicos' },
  { id: 's_pesado', name: 'Escudo Pesado', slot: 'lHand', defense: 13, stamina: 3, mBlock: 4, price: 420, icon: 'shield', desc: 'Grande barreira de proteção' },
  { id: 's_mistico', name: 'Broquel Místico', slot: 'lHand', defense: 8, magPwr: 6, magDef: 10, mBlock: 7, price: 480, icon: 'shield', desc: 'Encantado contra feitiços e ideal para magos' },
  { id: 's_tome_escudo', name: 'Grimório Escudo das Cinzas', slot: 'lHand', defense: 7, magPwr: 8, magDef: 12, mBlock: 8, price: 540, icon: 'shield', desc: 'Tomo arcano que projeta barreira mística para magos' },
  // Armaduras
  { id: 'b_cota_malha', name: 'Cota de Malha', slot: 'body', defense: 14, stamina: 3, magDef: 6, price: 380, icon: 'body', desc: 'Anéis entrelaçados de ferro' },
  { id: 'b_armadura_aco', name: 'Armadura de Aço', slot: 'body', defense: 20, vigor: 3, stamina: 4, magDef: 8, price: 650, icon: 'body', desc: 'Peitoral de aço impenetrável' },
  { id: 'b_manto_seda', name: 'Manto de Seda', slot: 'body', defense: 6, magPwr: 5, magDef: 12, evade: 3, mBlock: 4, price: 260, icon: 'body', desc: 'Tecido fino que dissipa magias' },
  { id: 'b_veste_rubi', name: 'Veste Escarlate Arcana', slot: 'body', defense: 13, magPwr: 9, magDef: 16, mBlock: 7, price: 620, icon: 'body', desc: 'Manto bordado com runas rubras para magos de combate' },
  { id: 'b_armadura_chamas', name: 'Armadura das Chamas', slot: 'body', defense: 22, vigor: 4, magDef: 11, price: 820, icon: 'body', desc: 'Forjada em carvão mineral de Pravoka' },
  // Elmos
  { id: 'h_elmo_ferro', name: 'Elmo de Ferro', slot: 'head', defense: 6, stamina: 2, vigor: 2, price: 210, icon: 'head', desc: 'Proteção rígida para cavaleiros' },
  { id: 'h_tiara_mithril', name: 'Tiara de Mithril', slot: 'head', defense: 5, magPwr: 6, magDef: 10, mBlock: 6, price: 450, icon: 'head', desc: 'Tiara ornamentada com gemas puras para magos' },
  { id: 'h_chapeu_arcanista', name: 'Chapéu de Arcanista', slot: 'head', defense: 6, magPwr: 7, magDef: 12, mBlock: 7, price: 480, icon: 'head', desc: 'Chapéu pontudo bordado em prata que amplia magias' },
  { id: 'h_elmo_aco', name: 'Elmo de Aço Vulcânico', slot: 'head', defense: 10, stamina: 3, vigor: 3, magDef: 5, price: 520, icon: 'head', desc: 'Forjado na brasa da forja de Pravoka' },
];

export const GAIA_FORGE_EQUIPMENT: EquipmentItem[] = [
  // Escudos
  { id: 's_prata', name: 'Escudo de Prata', slot: 'lHand', defense: 15, magDef: 11, evade: 5, mBlock: 6, price: 750, icon: 'shield', desc: 'Brilho de prata que repele as trevas' },
  { id: 's_sagrado_gaia', name: 'Escudo Sagrado de Gaia', slot: 'lHand', defense: 18, magDef: 14, mBlock: 8, vigor: 3, price: 1200, icon: 'shield', desc: 'Forjado com bênçãos celestiais' },
  { id: 's_mistico', name: 'Broquel Místico', slot: 'lHand', defense: 8, magPwr: 6, magDef: 10, mBlock: 7, price: 480, icon: 'shield', desc: 'Encantado contra feitiços arcanos' },
  { id: 's_aegis_estelar', name: 'Escudo Estelar dos Sábios', slot: 'lHand', defense: 12, magPwr: 10, magDef: 18, mBlock: 11, price: 1150, icon: 'shield', desc: 'Barreira luminosa forjada para arquimagos de Gaia' },
  // Armaduras
  { id: 'b_armadura_aco', name: 'Armadura de Aço', slot: 'body', defense: 20, vigor: 3, stamina: 4, magDef: 8, price: 650, icon: 'body', desc: 'Peitoral de aço impenetrável' },
  { id: 'b_armadura_mitril', name: 'Armadura de Mitril', slot: 'body', defense: 28, vigor: 5, magDef: 14, stamina: 5, price: 1400, icon: 'body', desc: 'Armadura lendária dos campeões de Gaia' },
  { id: 'b_manto_eldoria', name: 'Manto de Eldoria', slot: 'body', defense: 20, magDef: 20, magPwr: 10, mBlock: 8, vigor: 3, price: 1100, icon: 'body', desc: 'Vestimenta sagrada dos heróis e conjuradores' },
  { id: 'b_toga_arquimago', name: 'Toga Suprema do Arquimago', slot: 'body', defense: 19, magPwr: 14, magDef: 26, mBlock: 12, price: 1850, icon: 'body', desc: 'Manto lendário tecido com poeira estelar para magos supremos' },
  { id: 'b_armadura_dragao', name: 'Armadura do Dragão Celestial', slot: 'body', defense: 34, vigor: 6, stamina: 6, magDef: 18, price: 2200, icon: 'body', desc: 'Escamas puras banhadas em fogo divino' },
  // Elmos
  { id: 'h_tiara_mithril', name: 'Tiara de Mithril', slot: 'head', defense: 5, magPwr: 6, magDef: 10, mBlock: 6, price: 450, icon: 'head', desc: 'Tiara ornamentada com gemas puras para magos' },
  { id: 'h_elmo_mitril', name: 'Elmo de Mitril', slot: 'head', defense: 14, stamina: 4, magDef: 10, vigor: 3, price: 950, icon: 'head', desc: 'Elmo celestial inquebrável' },
  { id: 'h_coroa_arcana', name: 'Tiara Suprema Celestial', slot: 'head', defense: 9, magPwr: 11, magDef: 18, mBlock: 10, price: 1250, icon: 'head', desc: 'Coroa élfica que eleva o poder mágico ao ápice' },
  { id: 'h_coroa_real', name: 'Coroa Real', slot: 'head', vigor: 4, magPwr: 5, defense: 12, magDef: 14, price: 1300, icon: 'head', desc: 'Símbolo de autoridade soberana' },
];

export interface ClassBaseStatsTemplate {
  maxHp: number;
  maxMp: number;
  batPwr: number;
  vigor: number;
  magPwr: number;
  def: number;
  magDef: number;
  mBlock: number;
  vel: number;
  evasion: number;
  mov: number;
  for: number;
  int: number;
}

export interface ClassLevelGrowth {
  hp: number;
  mp: number;
  batPwr: number;
  vigor: number;
  magPwr: number;
  def: number;
  magDef: number;
  vel: number;
  mBlock: number;
}

export const CLASS_STARTER_BASE_STATS: Record<string, ClassBaseStatsTemplate> = {
  'Guerreiro': { maxHp: 135, maxMp: 12, batPwr: 21, vigor: 21, magPwr: 4, def: 13, magDef: 8, mBlock: 6, vel: 9, evasion: 0, mov: 3, for: 21, int: 4 },
  'Cavaleiro': { maxHp: 165, maxMp: 32, batPwr: 28, vigor: 25, magPwr: 8, def: 17, magDef: 12, mBlock: 9, vel: 11, evasion: 0, mov: 3, for: 25, int: 8 },
  'Ladrao': { maxHp: 105, maxMp: 24, batPwr: 18, vigor: 16, magPwr: 8, def: 10, magDef: 10, mBlock: 10, vel: 17, evasion: 10, mov: 4, for: 16, int: 8 },
  'Ninja': { maxHp: 135, maxMp: 42, batPwr: 24, vigor: 20, magPwr: 12, def: 14, magDef: 14, mBlock: 12, vel: 20, evasion: 12, mov: 4, for: 20, int: 12 },
  'Monge': { maxHp: 125, maxMp: 16, batPwr: 20, vigor: 21, magPwr: 4, def: 11, magDef: 9, mBlock: 8, vel: 14, evasion: 5, mov: 4, for: 21, int: 4 },
  'Mestre': { maxHp: 155, maxMp: 28, batPwr: 27, vigor: 27, magPwr: 6, def: 15, magDef: 12, mBlock: 10, vel: 17, evasion: 8, mov: 4, for: 27, int: 6 },
  'Mago Branco': { maxHp: 90, maxMp: 65, batPwr: 11, vigor: 10, magPwr: 16, def: 9, magDef: 15, mBlock: 12, vel: 9, evasion: 0, mov: 3, for: 10, int: 16 },
  'Mago Branco Superior': { maxHp: 120, maxMp: 95, batPwr: 15, vigor: 13, magPwr: 22, def: 13, magDef: 20, mBlock: 16, vel: 11, evasion: 0, mov: 3, for: 13, int: 22 },
  'Mago Negro': { maxHp: 80, maxMp: 65, batPwr: 10, vigor: 8, magPwr: 18, def: 7, magDef: 14, mBlock: 12, vel: 10, evasion: 0, mov: 3, for: 8, int: 18 },
  'Mago Negro Superior': { maxHp: 110, maxMp: 95, batPwr: 14, vigor: 11, magPwr: 24, def: 11, magDef: 19, mBlock: 16, vel: 12, evasion: 0, mov: 3, for: 11, int: 24 },
  'Mago Vermelho': { maxHp: 110, maxMp: 45, batPwr: 15, vigor: 15, magPwr: 13, def: 11, magDef: 11, mBlock: 10, vel: 11, evasion: 2, mov: 3, for: 15, int: 13 },
  'Mago Vermelho Superior': { maxHp: 140, maxMp: 70, batPwr: 20, vigor: 19, magPwr: 18, def: 15, magDef: 15, mBlock: 13, vel: 13, evasion: 3, mov: 3, for: 19, int: 18 },
  'Lifye': { maxHp: 150, maxMp: 0, batPwr: 18, vigor: 18, magPwr: 0, def: 14, magDef: 14, mBlock: 14, vel: 16, evasion: 15, mov: 4, for: 18, int: 0 },
  'Lifye Despertada': { maxHp: 185, maxMp: 0, batPwr: 24, vigor: 22, magPwr: 0, def: 18, magDef: 18, mBlock: 18, vel: 21, evasion: 22, mov: 6, for: 22, int: 0 },
  // Retrocompatibilidade
  'Cavalheiro': { maxHp: 135, maxMp: 12, batPwr: 21, vigor: 21, magPwr: 4, def: 13, magDef: 8, mBlock: 6, vel: 9, evasion: 0, mov: 3, for: 21, int: 4 },
  'Arqueiro': { maxHp: 105, maxMp: 24, batPwr: 18, vigor: 16, magPwr: 8, def: 10, magDef: 10, mBlock: 10, vel: 17, evasion: 10, mov: 4, for: 16, int: 8 },
  'Lutador': { maxHp: 125, maxMp: 16, batPwr: 20, vigor: 21, magPwr: 4, def: 11, magDef: 9, mBlock: 8, vel: 14, evasion: 5, mov: 4, for: 21, int: 4 },
  'Mago': { maxHp: 80, maxMp: 65, batPwr: 10, vigor: 8, magPwr: 18, def: 7, magDef: 14, mBlock: 12, vel: 10, evasion: 0, mov: 3, for: 8, int: 18 },
  'Alquimista': { maxHp: 110, maxMp: 45, batPwr: 15, vigor: 15, magPwr: 13, def: 11, magDef: 11, mBlock: 10, vel: 11, evasion: 2, mov: 3, for: 15, int: 13 },
  'Inventor': { maxHp: 105, maxMp: 24, batPwr: 18, vigor: 16, magPwr: 8, def: 10, magDef: 10, mBlock: 10, vel: 17, evasion: 10, mov: 4, for: 16, int: 8 },
};

export const getMpGainPerLevel = (heroClass?: string): number => {
  if (!heroClass) return 2;
  if (heroClass === 'Lifye' || heroClass === 'Lifye Despertada') return 0;
  if (heroClass.includes('Mago Vermelho') || heroClass === 'Alquimista') return 12;
  if (heroClass.includes('Mago')) return 16;
  if (heroClass === 'Cavaleiro' || heroClass === 'Ninja' || heroClass === 'Arqueiro') return 6;
  return 2;
};

export const getPromotionMpBonus = (heroClass?: string): number => {
  if (!heroClass) return 8;
  if (heroClass === 'Lifye' || heroClass === 'Lifye Despertada') return 0;
  if (heroClass.includes('Mago Vermelho') || heroClass === 'Alquimista') return 35;
  if (heroClass.includes('Mago')) return 45;
  if (heroClass === 'Cavaleiro' || heroClass === 'Ninja' || heroClass === 'Arqueiro') return 20;
  return 8;
};

export const getWeaponShopPrice = (weapon: { damage: number; magPwr?: number }): number => {
  return Math.max(80, Math.round((weapon.damage + (weapon.magPwr || 0) * 0.6) * 16));
};

export const getClassLevelGrowth = (heroClass?: string): ClassLevelGrowth => {
  const cls = heroClass || 'Guerreiro';
  const mp = getMpGainPerLevel(cls);
  if (cls === 'Lifye' || cls === 'Lifye Despertada') {
    return { hp: 38, mp: 0, batPwr: 4, vigor: 3, magPwr: 0, def: 3, magDef: 3, vel: 2, mBlock: 1 };
  }
  if (cls === 'Mago Negro' || cls === 'Mago Negro Superior' || cls === 'Mago') {
    return { hp: 20, mp, batPwr: 1, vigor: 1, magPwr: 3, def: 2, magDef: 3, vel: 1, mBlock: 1 };
  }
  if (cls === 'Mago Branco' || cls === 'Mago Branco Superior') {
    return { hp: 22, mp, batPwr: 1, vigor: 1, magPwr: 3, def: 2, magDef: 3, vel: 1, mBlock: 1 };
  }
  if (cls.includes('Mago Vermelho') || cls === 'Alquimista') {
    return { hp: 26, mp, batPwr: 2, vigor: 2, magPwr: 2, def: 2, magDef: 2, vel: 1, mBlock: 1 };
  }
  if (cls === 'Ladrao' || cls === 'Ninja' || cls === 'Arqueiro' || cls === 'Inventor') {
    return { hp: 25, mp, batPwr: 3, vigor: 2, magPwr: cls === 'Ninja' ? 2 : 1, def: 2, magDef: 2, vel: 3, mBlock: 1 };
  }
  if (cls === 'Monge' || cls === 'Mestre' || cls === 'Lutador') {
    return { hp: 31, mp, batPwr: 3, vigor: 4, magPwr: 0, def: 2, magDef: 2, vel: 2, mBlock: 1 };
  }
  // Guerreiro / Cavaleiro
  return { hp: 34, mp, batPwr: 4, vigor: 3, magPwr: cls === 'Cavaleiro' ? 1 : 0, def: 3, magDef: 2, vel: 1, mBlock: 1 };
};

export const getClassPromotionBonus = (heroClass?: string): ClassLevelGrowth => {
  const cls = heroClass || 'Guerreiro';
  const mp = getPromotionMpBonus(cls);
  if (cls === 'Lifye Despertada') {
    return { hp: 90, mp: 0, batPwr: 10, vigor: 6, magPwr: 0, def: 8, magDef: 7, vel: 5, mBlock: 4 };
  }
  if (cls.includes('Mago Negro')) {
    return { hp: 60, mp, batPwr: 4, vigor: 3, magPwr: 8, def: 5, magDef: 7, vel: 3, mBlock: 4 };
  }
  if (cls.includes('Mago Branco')) {
    return { hp: 65, mp, batPwr: 4, vigor: 3, magPwr: 8, def: 5, magDef: 7, vel: 3, mBlock: 4 };
  }
  if (cls.includes('Mago Vermelho')) {
    return { hp: 75, mp, batPwr: 6, vigor: 5, magPwr: 6, def: 7, magDef: 6, vel: 3, mBlock: 3 };
  }
  if (cls === 'Ninja') {
    return { hp: 75, mp, batPwr: 9, vigor: 6, magPwr: 4, def: 5, magDef: 5, vel: 5, mBlock: 3 };
  }
  if (cls === 'Mestre') {
    return { hp: 85, mp, batPwr: 8, vigor: 8, magPwr: 0, def: 6, magDef: 5, vel: 4, mBlock: 3 };
  }
  return { hp: 95, mp, batPwr: 10, vigor: 7, magPwr: 3, def: 8, magDef: 6, vel: 3, mBlock: 3 };
};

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
        name: 'Rifle Tático',
        slot: 'rHand',
        batPwr: 18,
        speed: 3,
        evade: 4,
        icon: 'weapon',
        desc: 'Rifle de precisão usado antes do despertar'
      },
      lHand: {
        id: `starter_shd_${hero.id}`,
        name: 'Drone de Apoio',
        slot: 'lHand',
        batPwr: 6,
        defense: 6,
        speed: 2,
        evade: 5,
        icon: 'shield',
        desc: 'Pequeno drone autônomo de suporte e escudo'
      },
      head: {
        id: `starter_head_${hero.id}`,
        name: 'Presilhas Simples',
        slot: 'head',
        defense: 3,
        magDef: 6,
        speed: 2,
        mBlock: 6,
        icon: 'head',
        desc: 'Presilhas pretas discretas de cabelo'
      },
      body: {
        id: `starter_body_${hero.id}`,
        name: 'Poncho Azul Claro',
        slot: 'body',
        defense: 8,
        magDef: 8,
        speed: 2,
        evade: 6,
        mBlock: 8,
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
        batPwr: 24,
        speed: 5,
        evade: 6,
        icon: 'weapon',
        desc: 'Submetralhadora tática azul e preta de disparo rápido'
      },
      lHand: {
        id: `starter_shd_${hero.id}`,
        name: 'Submetralhadora Esquerda',
        slot: 'lHand',
        batPwr: 18,
        defense: 8,
        speed: 4,
        evade: 6,
        icon: 'weapon',
        desc: 'Segunda submetralhadora para rajada cruzada'
      },
      head: {
        id: `starter_head_${hero.id}`,
        name: 'Marca Frontal Preta',
        slot: 'head',
        defense: 6,
        magDef: 8,
        speed: 3,
        mBlock: 8,
        icon: 'head',
        desc: 'Selo frontal escuro que amplifica foco e reflexos elétricos'
      },
      body: {
        id: `starter_body_${hero.id}`,
        name: 'Traje Branco e Azul Despertado',
        slot: 'body',
        defense: 14,
        magDef: 14,
        speed: 4,
        evade: 8,
        mBlock: 10,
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
        defense: 3,
        vigor: 3,
        speed: 2,
        icon: 'head',
        desc: 'Faixa leve para artistas marciais'
      },
      body: {
        id: `starter_body_${hero.id}`,
        name: 'Traje de Treino',
        slot: 'body',
        defense: 8,
        vigor: 4,
        speed: 2,
        icon: 'body',
        desc: 'Vestimenta leve que não restringe movimentos'
      }
    };
  }

  // 2. Magos puros (Branco, Negro e evolucoes)
  if (cls === 'Mago Branco' || cls === 'Mago Branco Superior' || cls === 'Mago Negro' || cls === 'Mago Negro Superior' || cls === 'Mago') {
    return {
      rHand: {
        id: `starter_wep_${hero.id}`,
        name: cls.includes('Branco') ? 'Maça Sagrada' : 'Cajado Arcano',
        slot: 'rHand',
        batPwr: 10,
        magPwr: 10,
        magDef: 5,
        icon: 'weapon',
        desc: 'Canalizador de energia espiritual'
      },
      lHand: null,
      head: {
        id: `starter_head_${hero.id}`,
        name: 'Chapéu de Mago',
        slot: 'head',
        defense: 3,
        magPwr: 3,
        magDef: 6,
        mBlock: 3,
        icon: 'head',
        desc: 'Aumenta a concentração arcana'
      },
      body: {
        id: `starter_body_${hero.id}`,
        name: 'Manto de Seda',
        slot: 'body',
        defense: 6,
        magDef: 10,
        magPwr: 5,
        mBlock: 4,
        icon: 'body',
        desc: 'Tecido fino com resistência mística'
      }
    };
  }

  // 3. Ladrao / Ninja
  if (cls === 'Ladrao' || cls === 'Ninja' || cls === 'Arqueiro' || cls === 'Inventor') {
    return {
      rHand: {
        id: `starter_wep_${hero.id}`,
        name: 'Adaga de Cobre',
        slot: 'rHand',
        batPwr: 14,
        speed: 3,
        evade: 3,
        icon: 'weapon',
        desc: 'Lâmina veloz para ataques rápidos'
      },
      lHand: {
        id: `starter_shd_${hero.id}`,
        name: 'Escudo Redondo',
        slot: 'lHand',
        defense: 5,
        evade: 4,
        icon: 'shield',
        desc: 'Escudo pequeno de manuseio rápido'
      },
      head: {
        id: `starter_head_${hero.id}`,
        name: 'Capuz de Bandido',
        slot: 'head',
        defense: 3,
        speed: 2,
        evade: 2,
        icon: 'head',
        desc: 'Capuz escuro que auxilia na evasão'
      },
      body: {
        id: `starter_body_${hero.id}`,
        name: 'Colete de Couro',
        slot: 'body',
        defense: 8,
        speed: 2,
        evade: 3,
        icon: 'body',
        desc: 'Vestimenta ágil que não atrapalha a fuga'
      }
    };
  }

  // 4. Mago Vermelho
  if (cls === 'Mago Vermelho' || cls === 'Mago Vermelho Superior' || cls === 'Alquimista') {
    return {
      rHand: {
        id: `starter_wep_${hero.id}`,
        name: hero.weapon?.name || 'Florete de Aço',
        slot: 'rHand',
        batPwr: hero.weapon?.damage || 14,
        magPwr: 7,
        speed: 2,
        icon: 'weapon',
        desc: 'Lâmina leve equilibrada entre esgrima e magia'
      },
      lHand: {
        id: `starter_shd_${hero.id}`,
        name: 'Broquel Escarlate',
        slot: 'lHand',
        defense: 5,
        magDef: 6,
        mBlock: 4,
        icon: 'shield',
        desc: 'Escudo leve banhado em runas rubras'
      },
      head: {
        id: `starter_head_${hero.id}`,
        name: 'Chapéu de Duelista',
        slot: 'head',
        defense: 3,
        magPwr: 3,
        magDef: 4,
        icon: 'head',
        desc: 'Proteção leve para conjuradores ágeis'
      },
      body: {
        id: `starter_body_${hero.id}`,
        name: 'Sobretudo Rubro',
        slot: 'body',
        defense: 8,
        magDef: 8,
        magPwr: 4,
        icon: 'body',
        desc: 'Traje intermediário de combate arcano'
      }
    };
  }

  // 5. Guerreiro / Cavaleiro / Padrao
  const defaultWeapon: EquipmentItem = {
    id: `starter_wep_${hero.id}`,
    name: hero.weapon?.name || 'Espada Longa',
    slot: 'rHand',
    batPwr: hero.weapon?.damage || 16,
    vigor: 2,
    icon: 'weapon',
    desc: 'Arma de combate forjada em ferro'
  };

  const defaultShield: EquipmentItem = {
    id: `starter_shd_${hero.id}`,
    name: 'Escudo Redondo',
    slot: 'lHand',
    defense: 5,
    evade: 3,
    icon: 'shield',
    desc: 'Escudo inicial leve de guarda'
  };

  const defaultHead: EquipmentItem = {
    id: `starter_head_${hero.id}`,
    name: 'Elmo de Couro Reforçado',
    slot: 'head',
    defense: 4,
    vigor: 1,
    icon: 'head',
    desc: 'Proteção inicial de campanha'
  };

  const defaultBody: EquipmentItem = {
    id: `starter_body_${hero.id}`,
    name: 'Peitoral de Couro e Ferro',
    slot: 'body',
    defense: 8,
    vigor: 2,
    icon: 'body',
    desc: 'Armadura leve de recruta'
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
    batPwr: Math.max(10, (hero.stats.batPwr || 16) - bonusBatPwr),
    def: Math.max(6, (hero.stats.def || 12) - bonusDefense),
    magDef: Math.max(6, (hero.stats.magDef || 10) - bonusMagDef),
    mBlock: Math.max(0, (hero.stats.mBlock || 8) - bonusMBlock),
    vel: Math.max(4, (hero.stats.vel || 10) - bonusSpeed),
    vigor: Math.max(8, (hero.stats.vigor || 14) - bonusVigor),
    magPwr: Math.max(4, (hero.stats.magPwr || 10) - bonusMagPwr),
    for: Math.max(8, (hero.stats.for || 14) - bonusVigor),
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

  const base = hero.baseStats || ensureHeroBaseStats(hero);
  const isLifye = hero.heroClass === 'Lifye' || hero.heroClass === 'Lifye Despertada';
  let baseBatPwr = base.batPwr ?? 16;
  let baseDefense = base.def ?? 12;
  let baseMagDef = base.magDef ?? 10;
  let baseMBlock = base.mBlock ?? 8;
  let baseSpeed = base.vel ?? 10;
  let baseVigor = base.vigor ?? (base.for ?? 14);
  let baseMagPwr = isLifye ? 0 : (base.magPwr ?? (base.int ?? 10));
  const baseEvade = base.evasion ?? 0;

  // REGRA ESPECIAL DE CLASSE: MONGE E MESTRE (paridade desarmada 50/50 com classes armadas)
  const isMonkFamily = hero.heroClass === 'Monge' || hero.heroClass === 'Mestre' || hero.heroClass === 'Lutador';
  if (isMonkFamily) {
    const isMaster = hero.heroClass === 'Mestre';
    const isBareHanded = !eq.rHand;
    const isUnshielded = !eq.lHand;
    const bodyNorm = normKey(eq.body?.name);
    const hasHeavyArmor = bodyNorm.includes('aco') || bodyNorm.includes('cota') || bodyNorm.includes('mitril') || bodyNorm.includes('dragao');

    if (isBareHanded) {
      const unarmedBonus = Math.round(hero.level * (isMaster ? 3.2 : 2.2)) + Math.round(baseVigor * (isMaster ? 0.65 : 0.50));
      baseBatPwr += unarmedBonus;
    }
    if (isUnshielded && !hasHeavyArmor) {
      baseSpeed += isMaster ? 3 : 2;
      baseDefense += Math.round(hero.level * (isMaster ? 1.2 : 0.8));
    }
  }

  return {
    batPwr: baseBatPwr + bonusBatPwr,
    defense: baseDefense + bonusDefense,
    magDef: baseMagDef + bonusMagDef,
    mBlock: Math.min(55, baseMBlock + bonusMBlock),
    speed: baseSpeed + bonusSpeed,
    vigor: baseVigor + bonusVigor,
    magPwr: isLifye ? 0 : (baseMagPwr + bonusMagPwr),
    evade: Math.min(50, baseEvade + bonusEvade),
  };
};

export const isMageHeroClass = (heroClass?: string): boolean => {
  if (!heroClass) return false;
  return heroClass.includes('Mago') || heroClass === 'Alquimista';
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
        name: hero.weapon?.name || (isAwakenedLifye ? 'Duas Submetralhadoras' : 'Rifle Tático'),
        type: 'ranged' as const,
        range: isAwakenedLifye ? Math.max(4, hero.weapon?.range || 4) : Math.max(5, hero.weapon?.range || 5),
        damage: eq.rHand?.batPwr || hero.weapon?.damage || (isAwakenedLifye ? 24 : 18),
      }
    : eq.rHand
    ? {
        ...hero.weapon,
        name: eq.rHand.name,
        damage: eq.rHand.batPwr || hero.weapon.damage || 16,
      }
    : hero.weapon;

  const dynamicMaxSp = getHeroMaxSp(hero);

  const updatedStats: EntityStats = {
    ...hero.stats,
    hp: hero.stats.hp,
    maxHp: baseStats.maxHp !== undefined ? baseStats.maxHp : hero.stats.maxHp,
    mp: isLifye ? 0 : hero.stats.mp,
    maxMp: isLifye ? 0 : (baseStats.maxMp !== undefined ? baseStats.maxMp : hero.stats.maxMp),
    sp: Math.max(0, Math.min(dynamicMaxSp, typeof hero.stats?.sp === 'number' ? hero.stats.sp : 0)),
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
