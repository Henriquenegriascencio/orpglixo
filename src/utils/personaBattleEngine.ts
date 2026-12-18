import {
  PersonaElement,
  PersonaAffinity,
  PersonaSkill,
  PersonaBattleUnit,
  AttackResult,
} from './personaBattleTypes';
import { Hero } from '../types';

export const PERSONA_SKILLS_CATALOG: Record<string, PersonaSkill> = {
  // Physical Skills
  golpe_forte: {
    id: 'golpe_forte',
    name: 'Golpe Firme',
    element: 'Fisico',
    cost: 8,
    costType: 'HP',
    power: 32,
    target: 'single_enemy',
    desc: 'Impacto físico robusto com chance crítica',
    critChance: 0.25,
  },
  investida_veloz: {
    id: 'investida_veloz',
    name: 'Investida Dupla',
    element: 'Fisico',
    cost: 16,
    costType: 'HP',
    power: 48,
    target: 'single_enemy',
    desc: 'Dois cortes ágeis e velozes',
    critChance: 0.35,
  },
  corte_circular: {
    id: 'corte_circular',
    name: 'Corte Furacão',
    element: 'Fisico',
    cost: 22,
    costType: 'HP',
    power: 36,
    target: 'all_enemies',
    desc: 'Giro cortante que atinge todos os oponentes',
    critChance: 0.15,
  },

  // Fire Skills (Agi)
  agi: {
    id: 'agi',
    name: 'Agi',
    element: 'Fogo',
    cost: 6,
    costType: 'SP',
    power: 34,
    target: 'single_enemy',
    desc: 'Chama ardente que queima um inimigo',
  },
  maragi: {
    id: 'maragi',
    name: 'Maragi',
    element: 'Fogo',
    cost: 14,
    costType: 'SP',
    power: 30,
    target: 'all_enemies',
    desc: 'Explosão de fogo em todos os oponentes',
  },

  // Ice Skills (Bufu)
  bufu: {
    id: 'bufu',
    name: 'Bufu',
    element: 'Gelo',
    cost: 6,
    costType: 'SP',
    power: 34,
    target: 'single_enemy',
    desc: 'Estilhaço de gelo afiado que congela o alvo',
  },
  mabufu: {
    id: 'mabufu',
    name: 'Mabufu',
    element: 'Gelo',
    cost: 14,
    costType: 'SP',
    power: 30,
    target: 'all_enemies',
    desc: 'Nevasca cortante que atinge toda a tropa inimiga',
  },

  // Electric Skills (Zio)
  zio: {
    id: 'zio',
    name: 'Zio',
    element: 'Raio',
    cost: 6,
    costType: 'SP',
    power: 34,
    target: 'single_enemy',
    desc: 'Descarga de eletricidade que atinge um inimigo',
  },
  mazio: {
    id: 'mazio',
    name: 'Mazio',
    element: 'Raio',
    cost: 14,
    costType: 'SP',
    power: 30,
    target: 'all_enemies',
    desc: 'Trovoada arrebatadora que atinge todos os oponentes',
  },

  // Wind Skills (Garu)
  garu: {
    id: 'garu',
    name: 'Garu',
    element: 'Vento',
    cost: 6,
    costType: 'SP',
    power: 34,
    target: 'single_enemy',
    desc: 'Lâmina de vento cortante em um alvo',
  },
  magaru: {
    id: 'magaru',
    name: 'Magaru',
    element: 'Vento',
    cost: 14,
    costType: 'SP',
    power: 30,
    target: 'all_enemies',
    desc: 'Ciclone violento em toda a tropa oponente',
  },

  // Holy / Light Skills (Kouha / Dia)
  kouha: {
    id: 'kouha',
    name: 'Kouha',
    element: 'Sagrado',
    cost: 8,
    costType: 'SP',
    power: 36,
    target: 'single_enemy',
    desc: 'Feixe sagrado purificador de alta precisão',
  },
  dia: {
    id: 'dia',
    name: 'Dia',
    element: 'Sagrado',
    cost: 8,
    costType: 'SP',
    power: -65, // Negative power indicates healing
    target: 'single_ally',
    desc: 'Restaura moderada quantidade de HP de um aliado',
  },
  media: {
    id: 'media',
    name: 'Media',
    element: 'Sagrado',
    cost: 18,
    costType: 'SP',
    power: -50,
    target: 'all_allies',
    desc: 'Onda curativa que recupera HP de toda a equipe',
  },

  // Dark Skills (Eiha)
  eiha: {
    id: 'eiha',
    name: 'Eiha',
    element: 'Trevas',
    cost: 8,
    costType: 'SP',
    power: 36,
    target: 'single_enemy',
    desc: 'Golpe espectral sombrio que drena a força vital',
  },
  maeiha: {
    id: 'maeiha',
    name: 'Maeiha',
    element: 'Trevas',
    cost: 16,
    costType: 'SP',
    power: 32,
    target: 'all_enemies',
    desc: 'Onda espectral de trevas em todos os oponentes',
  },
};

// Default Affinities per Hero Class
const CLASS_DEFAULT_AFFINITIES: Record<string, Record<PersonaElement, PersonaAffinity>> = {
  Guerreiro: {
    Fisico: 'RESIST',
    Fogo: 'NORMAL',
    Gelo: 'NORMAL',
    Raio: 'WEAK',
    Vento: 'NORMAL',
    Sagrado: 'NORMAL',
    Trevas: 'NORMAL',
  },
  Cavaleiro: {
    Fisico: 'RESIST',
    Fogo: 'NORMAL',
    Gelo: 'NORMAL',
    Raio: 'NORMAL',
    Vento: 'NORMAL',
    Sagrado: 'RESIST',
    Trevas: 'WEAK',
  },
  Ladino: {
    Fisico: 'NORMAL',
    Fogo: 'NORMAL',
    Gelo: 'WEAK',
    Raio: 'NORMAL',
    Vento: 'RESIST',
    Sagrado: 'NORMAL',
    Trevas: 'NORMAL',
  },
  Ninja: {
    Fisico: 'NORMAL',
    Fogo: 'NORMAL',
    Gelo: 'NORMAL',
    Raio: 'NORMAL',
    Vento: 'RESIST',
    Sagrado: 'WEAK',
    Trevas: 'RESIST',
  },
  Monge: {
    Fisico: 'RESIST',
    Fogo: 'NORMAL',
    Gelo: 'NORMAL',
    Raio: 'NORMAL',
    Vento: 'NORMAL',
    Sagrado: 'NORMAL',
    Trevas: 'WEAK',
  },
  Mestre: {
    Fisico: 'RESIST',
    Fogo: 'NORMAL',
    Gelo: 'NORMAL',
    Raio: 'NORMAL',
    Vento: 'NORMAL',
    Sagrado: 'NORMAL',
    Trevas: 'NORMAL',
  },
  'Mago Branco': {
    Fisico: 'WEAK',
    Fogo: 'NORMAL',
    Gelo: 'NORMAL',
    Raio: 'NORMAL',
    Vento: 'NORMAL',
    Sagrado: 'NULL',
    Trevas: 'WEAK',
  },
  'Mago Branco Superior': {
    Fisico: 'NORMAL',
    Fogo: 'NORMAL',
    Gelo: 'NORMAL',
    Raio: 'NORMAL',
    Vento: 'NORMAL',
    Sagrado: 'DRAIN',
    Trevas: 'WEAK',
  },
  'Mago Negro': {
    Fisico: 'WEAK',
    Fogo: 'RESIST',
    Gelo: 'RESIST',
    Raio: 'RESIST',
    Vento: 'NORMAL',
    Sagrado: 'WEAK',
    Trevas: 'NULL',
  },
  'Mago Negro Superior': {
    Fisico: 'NORMAL',
    Fogo: 'RESIST',
    Gelo: 'RESIST',
    Raio: 'RESIST',
    Vento: 'NORMAL',
    Sagrado: 'WEAK',
    Trevas: 'DRAIN',
  },
  'Mago Vermelho': {
    Fisico: 'NORMAL',
    Fogo: 'RESIST',
    Gelo: 'NORMAL',
    Raio: 'WEAK',
    Vento: 'NORMAL',
    Sagrado: 'NORMAL',
    Trevas: 'NORMAL',
  },
  'Mago Vermelho Superior': {
    Fisico: 'NORMAL',
    Fogo: 'RESIST',
    Gelo: 'RESIST',
    Raio: 'NORMAL',
    Vento: 'NORMAL',
    Sagrado: 'NORMAL',
    Trevas: 'NORMAL',
  },
};

// Enemy Definitions with distinct weaknesses
export interface EnemyArchetype {
  type: string;
  name: string;
  maxHp: number;
  maxSp: number;
  atk: number;
  def: number;
  mag: number;
  spd: number;
  affinities: Record<PersonaElement, PersonaAffinity>;
  skills: string[];
}

export const ENEMY_ARCHETYPES: Record<string, EnemyArchetype> = {
  goblin: {
    type: 'goblin',
    name: 'Goblin Salteador',
    maxHp: 85,
    maxSp: 20,
    atk: 18,
    def: 12,
    mag: 10,
    spd: 14,
    affinities: {
      Fisico: 'NORMAL',
      Fogo: 'WEAK',
      Gelo: 'NORMAL',
      Raio: 'NORMAL',
      Vento: 'NORMAL',
      Sagrado: 'NORMAL',
      Trevas: 'NORMAL',
    },
    skills: ['golpe_forte'],
  },
  wolf: {
    type: 'wolf',
    name: 'Lobo Glacial',
    maxHp: 110,
    maxSp: 25,
    atk: 22,
    def: 14,
    mag: 14,
    spd: 18,
    affinities: {
      Fisico: 'NORMAL',
      Fogo: 'WEAK',
      Gelo: 'DRAIN',
      Raio: 'NORMAL',
      Vento: 'NORMAL',
      Sagrado: 'NORMAL',
      Trevas: 'NORMAL',
    },
    skills: ['bufu', 'golpe_forte'],
  },
  shadow: {
    type: 'shadow',
    name: 'Sombra Arcana',
    maxHp: 140,
    maxSp: 45,
    atk: 16,
    def: 16,
    mag: 24,
    spd: 16,
    affinities: {
      Fisico: 'RESIST',
      Fogo: 'NORMAL',
      Gelo: 'NORMAL',
      Raio: 'NORMAL',
      Vento: 'NORMAL',
      Sagrado: 'WEAK',
      Trevas: 'NULL',
    },
    skills: ['eiha', 'maeiha'],
  },
  specter: {
    type: 'specter',
    name: 'Espectro Elétrico',
    maxHp: 130,
    maxSp: 40,
    atk: 15,
    def: 14,
    mag: 25,
    spd: 20,
    affinities: {
      Fisico: 'NORMAL',
      Fogo: 'NORMAL',
      Gelo: 'NORMAL',
      Raio: 'NULL',
      Vento: 'WEAK',
      Sagrado: 'NORMAL',
      Trevas: 'NORMAL',
    },
    skills: ['zio', 'mazio'],
  },
  gargoyle: {
    type: 'gargoyle',
    name: 'Gárgula de Pedra',
    maxHp: 220,
    maxSp: 35,
    atk: 26,
    def: 24,
    mag: 16,
    spd: 10,
    affinities: {
      Fisico: 'RESIST',
      Fogo: 'NORMAL',
      Gelo: 'WEAK',
      Raio: 'NORMAL',
      Vento: 'RESIST',
      Sagrado: 'NORMAL',
      Trevas: 'NORMAL',
    },
    skills: ['golpe_forte', 'garu'],
  },
  boss: {
    type: 'boss',
    name: 'Tirano das Trevas',
    maxHp: 480,
    maxSp: 120,
    atk: 32,
    def: 22,
    mag: 30,
    spd: 15,
    affinities: {
      Fisico: 'RESIST',
      Fogo: 'NORMAL',
      Gelo: 'NORMAL',
      Raio: 'WEAK',
      Vento: 'NORMAL',
      Sagrado: 'WEAK',
      Trevas: 'DRAIN',
    },
    skills: ['maeiha', 'corte_circular', 'maragi'],
  },
};

/**
 * Creates PersonaBattleUnit from party Hero
 */
export function convertHeroToPersonaUnit(hero: Hero): PersonaBattleUnit {
  const heroClass = hero.heroClass || 'Guerreiro';
  const defaultAff = CLASS_DEFAULT_AFFINITIES[heroClass] || CLASS_DEFAULT_AFFINITIES['Guerreiro'];

  // Map starting skills based on class
  const skillList: PersonaSkill[] = [PERSONA_SKILLS_CATALOG.golpe_forte];

  if (heroClass.includes('Mago Branco')) {
    skillList.push(PERSONA_SKILLS_CATALOG.dia, PERSONA_SKILLS_CATALOG.kouha, PERSONA_SKILLS_CATALOG.media);
  } else if (heroClass.includes('Mago Negro')) {
    skillList.push(PERSONA_SKILLS_CATALOG.agi, PERSONA_SKILLS_CATALOG.bufu, PERSONA_SKILLS_CATALOG.zio, PERSONA_SKILLS_CATALOG.maragi);
  } else if (heroClass.includes('Mago Vermelho')) {
    skillList.push(PERSONA_SKILLS_CATALOG.agi, PERSONA_SKILLS_CATALOG.dia, PERSONA_SKILLS_CATALOG.garu);
  } else if (heroClass.includes('Ladino') || heroClass.includes('Ninja')) {
    skillList.push(PERSONA_SKILLS_CATALOG.investida_veloz, PERSONA_SKILLS_CATALOG.eiha);
  } else if (heroClass.includes('Guerreiro') || heroClass.includes('Cavaleiro')) {
    skillList.push(PERSONA_SKILLS_CATALOG.investida_veloz, PERSONA_SKILLS_CATALOG.corte_circular);
  } else if (heroClass.includes('Monge') || heroClass.includes('Mestre')) {
    skillList.push(PERSONA_SKILLS_CATALOG.investida_veloz, PERSONA_SKILLS_CATALOG.garu);
  }

  // Also include skills from hero.skills if present
  if (hero.skills) {
    for (const sId of hero.skills) {
      const lower = sId.toLowerCase();
      if (lower.includes('cura') && !skillList.some(s => s.id === 'dia')) {
        skillList.push(PERSONA_SKILLS_CATALOG.dia);
      } else if (lower.includes('fogo') && !skillList.some(s => s.id === 'agi')) {
        skillList.push(PERSONA_SKILLS_CATALOG.agi);
      } else if (lower.includes('gelo') && !skillList.some(s => s.id === 'bufu')) {
        skillList.push(PERSONA_SKILLS_CATALOG.bufu);
      } else if (lower.includes('trovao') && !skillList.some(s => s.id === 'zio')) {
        skillList.push(PERSONA_SKILLS_CATALOG.zio);
      }
    }
  }

  const hp = hero.stats.hp > 0 ? hero.stats.hp : hero.stats.maxHp;
  const sp = hero.stats.sp !== undefined ? hero.stats.sp : 50;

  return {
    id: hero.id,
    name: hero.name,
    isPlayer: true,
    heroClass,
    level: hero.level || 1,
    hp,
    maxHp: hero.stats.maxHp,
    sp,
    maxSp: hero.stats.maxSp || 100,
    atk: (hero.stats.batPwr || hero.stats.vigor || 20) + (hero.weapon?.damage || 0),
    def: hero.stats.def || 16,
    mag: hero.stats.magPwr || 20,
    spd: hero.stats.vel || 15,
    isDown: false,
    isDefeated: false,
    guarding: false,
    oneMoreUsedThisTurn: false,
    affinities: { ...defaultAff },
    skills: skillList,
  };
}

/**
 * Creates PersonaBattleUnit for an enemy
 */
export function createPersonaEnemyUnit(enemyKey: string, customId = ''): PersonaBattleUnit {
  const archetype = ENEMY_ARCHETYPES[enemyKey] || ENEMY_ARCHETYPES.shadow;
  const skills = archetype.skills.map(sId => PERSONA_SKILLS_CATALOG[sId] || PERSONA_SKILLS_CATALOG.golpe_forte);

  return {
    id: customId || `enemy_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    name: archetype.name,
    isPlayer: false,
    enemyType: archetype.type,
    level: 3,
    hp: archetype.maxHp,
    maxHp: archetype.maxHp,
    sp: archetype.maxSp,
    maxSp: archetype.maxSp,
    atk: archetype.atk,
    def: archetype.def,
    mag: archetype.mag,
    spd: archetype.spd,
    isDown: false,
    isDefeated: false,
    guarding: false,
    oneMoreUsedThisTurn: false,
    affinities: { ...archetype.affinities },
    skills,
  };
}

/**
 * Executes an attack calculation applying Persona 5 elemental rules:
 * - Checks Weakness (triggers Down & 1.5x damage)
 * - Checks Resistance (0.5x damage)
 * - Checks Null (0 damage)
 * - Checks Drain (heals target instead)
 * - Checks Critical Hit (triggers Down & 1.5x damage on physical attacks)
 */
export function calculatePersonaDamage(
  attacker: PersonaBattleUnit,
  target: PersonaBattleUnit,
  skill?: PersonaSkill
): AttackResult {
  // If target is guarding, no weakness can be exploited and damage is halved
  const isGuarding = target.guarding;

  // Determine element and base power
  const element: PersonaElement = skill ? skill.element : 'Fisico';
  const basePower = skill ? Math.abs(skill.power) : 26;
  const isHealing = skill && skill.power < 0;

  // Healing action
  if (isHealing) {
    const healAmount = Math.round(basePower + attacker.mag * 1.6);
    return {
      damage: healAmount,
      isCrit: false,
      isWeak: false,
      isBlocked: false,
      isDrain: false,
      targetDown: false,
      text: `${target.name} recuperou ${healAmount} HP`,
    };
  }

  // Affinity check
  const affinity = target.affinities[element] || 'NORMAL';

  if (affinity === 'NULL') {
    return {
      damage: 0,
      isCrit: false,
      isWeak: false,
      isBlocked: true,
      isDrain: false,
      targetDown: false,
      text: `NULO! O ataque não causou nenhum efeito em ${target.name}`,
    };
  }

  if (affinity === 'DRAIN') {
    const rawDmg = Math.round((attacker.mag + basePower) * 0.9);
    return {
      damage: rawDmg,
      isCrit: false,
      isWeak: false,
      isBlocked: false,
      isDrain: true,
      targetDown: false,
      text: `ABSORVEU! ${target.name} absorveu a energia e curou +${rawDmg} HP`,
    };
  }

  // Calculate Base Damage
  const offensiveStat = element === 'Fisico' ? attacker.atk : attacker.mag;
  let rawDamage = Math.max(8, (offensiveStat * 1.5 + basePower) - (target.def * 0.65));

  let isWeak = false;
  let isCrit = false;

  // Weakness Trigger (Only if target is NOT guarding)
  if (affinity === 'WEAK' && !isGuarding) {
    isWeak = true;
    rawDamage *= 1.5;
  } else if (affinity === 'RESIST') {
    rawDamage *= 0.5;
  }

  // Critical Hit (Physical attacks only, higher chance if target already Down)
  if (element === 'Fisico' && !isWeak && !isGuarding) {
    const critRate = (skill?.critChance || 0.12) + (target.isDown ? 0.25 : 0);
    if (Math.random() < critRate) {
      isCrit = true;
      rawDamage *= 1.5;
    }
  }

  // Guard halving
  if (isGuarding) {
    rawDamage *= 0.5;
  }

  // Variance +/- 8%
  const variance = 0.92 + Math.random() * 0.16;
  const finalDamage = Math.max(4, Math.round(rawDamage * variance));

  // Determine Down State
  const targetDown = (isWeak || isCrit) && !target.isDown;

  let text = `${finalDamage} de dano`;
  if (isWeak) {
    text = `FRAQUEZA! ${finalDamage} de dano crítico elemental`;
  } else if (isCrit) {
    text = `GOLPE CRÍTICO! ${finalDamage} de dano devastador`;
  } else if (affinity === 'RESIST') {
    text = `RESISTIU! ${finalDamage} de dano mitigado`;
  }

  return {
    damage: finalDamage,
    isCrit,
    isWeak,
    isBlocked: false,
    isDrain: false,
    targetDown,
    text,
  };
}

/**
 * Checks if all living enemies are Down (All-Out Attack condition)
 */
export function canTriggerAllOutAttack(enemies: PersonaBattleUnit[]): boolean {
  const aliveEnemies = enemies.filter(e => !e.isDefeated && e.hp > 0);
  if (aliveEnemies.length === 0) return false;
  return aliveEnemies.every(e => e.isDown);
}
