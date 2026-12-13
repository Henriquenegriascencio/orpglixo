import { EnemyHeldItem, EnemyType, EntityStats, EquipmentItem, HeroEquipment, Weapon } from '../types';
import { ITEMS } from '../data/items';
import { ENEMY_EXCLUSIVE_EQUIPMENT } from './enemyDrops';

export interface EnemyEquipmentRoll {
  weapon: Weapon;
  equipment: HeroEquipment;
  shield: EquipmentItem | null;
  armor: EquipmentItem | null;
  helmet: EquipmentItem | null;
  modifiedStats: EntityStats;
  bonusTitle?: string;
  equipmentDrops: EquipmentItem[];
}

// Armas tematicas para inimigos com efeitos especiais
const ENEMY_WEAPONS: Record<string, Weapon> = {
  // Armas cortantes e contundentes comuns
  espada_madeira: { id: 'w_en_espada_madeira', name: 'Espada de Madeira', type: 'espada', range: 1, damage: 6 },
  espada_ferro: { id: 'w_en_espada_ferro', name: 'Espada de Ferro', type: 'espada', range: 1, damage: 16 },
  espada_aco: { id: 'w_en_espada_aco', name: 'Espada de Aco', type: 'espada', range: 1, damage: 24 },
  machado_guerra: { id: 'w_en_machado', name: 'Machado de Batalha', type: 'espada', range: 1, damage: 26, effect: 'break_def' },
  adaga_rapida: { id: 'w_en_adaga', name: 'Adaga Agil', type: 'espada', range: 1, damage: 14 },
  adaga_veneno: { id: 'w_en_adaga_tox', name: 'Adaga Envenenada', type: 'espada', range: 1, damage: 16, effect: 'poison' },
  arco_curto: { id: 'w_en_arco', name: 'Varinha Runica', type: 'cajado', range: 3, damage: 14, magPwr: 10, magDef: 6, aoe: true },
  arco_venenoso: { id: 'w_en_arco_tox', name: 'Cajado Toxico Arcano', type: 'cajado', range: 3, damage: 18, magPwr: 14, magDef: 8, aoe: true, effect: 'poison' },
  lanca_sombria: { id: 'w_en_lanca_som', name: 'Lanca Sombria', type: 'lanca', range: 2, damage: 25, effect: 'blind' },
  lamina_chamas: { id: 'w_en_lamina_flam', name: 'Lamina Flamejante', type: 'espada', range: 1, damage: 32, effect: 'burn' },
  lamina_gelo: { id: 'w_en_lamina_gelo', name: 'Lamina Glacial', type: 'espada', range: 1, damage: 30, effect: 'freeze' },
  espada_apocalipse: { id: 'w_en_apocalipse', name: 'Lamina do Apocalipse', type: 'espada', range: 1, damage: 45, effect: 'break_def' },

  // Cajados magicos de inimigos
  cajado_aprendiz: { id: 'w_en_caj_ap', name: 'Cajado Runico', type: 'cajado', range: 2, damage: 14, magPwr: 10, magDef: 6, aoe: true },
  cajado_arcano: { id: 'w_en_caj_arc', name: 'Cajado Arcano', type: 'cajado', range: 3, damage: 24, magPwr: 22, magDef: 12, mBlock: 6, aoe: true, effect: 'silence' },
  cajado_gelo: { id: 'w_en_caj_gelo', name: 'Cajado de Nevasca', type: 'cajado', range: 3, damage: 26, magPwr: 24, magDef: 10, aoe: true, effect: 'freeze' },
  cajado_fogo: { id: 'w_en_caj_fogo', name: 'Cajado de Brasas', type: 'cajado', range: 3, damage: 28, magPwr: 26, magDef: 10, aoe: true, effect: 'burn' },

  // Armas naturais de feras e monstros
  presas_ferozes: { id: 'w_en_presas', name: 'Presas Dilacerantes', type: 'espada', range: 1, damage: 15 },
  presas_sanguinarias: { id: 'w_en_presas_sang', name: 'Presas Sanguinarias', type: 'espada', range: 1, damage: 19, effect: 'slow' },
  ferrao_venenoso: { id: 'w_en_ferrao', name: 'Ferrao Toxico', type: 'espada', range: 1, damage: 18, effect: 'poison' },
  chamas_vulcanicas: { id: 'w_en_chamas', name: 'Sopro de Brasa', type: 'cajado', range: 2, damage: 25, magPwr: 20, magDef: 8, aoe: true, effect: 'burn' },
  constricao_marinha: { id: 'w_en_serp_mar', name: 'Presas Abissais', type: 'espada', range: 1, damage: 24, effect: 'freeze' },
  ataque_espectral: { id: 'w_en_espectro', name: 'Toque Espiritual', type: 'cajado', range: 2, damage: 20, magPwr: 18, magDef: 10, effect: 'blind' },
  garras_quimera: { id: 'w_en_quimera', name: 'Garras Misticas', type: 'espada', range: 1, damage: 32, effect: 'poison' },
};

// Escudos de inimigos
const ENEMY_SHIELDS: Record<string, EquipmentItem> = {
  escudo_redondo: { id: 's_escudo_redondo', name: 'Escudo Redondo', slot: 'lHand', defense: 12, evade: 5, speed: 1, icon: 'shield', desc: 'Escudo pequeno e agil de guarda' },
  escudo_ferro: { id: 's_ferro', name: 'Escudo de Ferro', slot: 'lHand', defense: 18, mBlock: 4, icon: 'shield', desc: 'Defesa solida contra ataques fisicos' },
  escudo_pesado: { id: 's_pesado', name: 'Escudo Pesado', slot: 'lHand', defense: 26, stamina: 3, vigor: 2, speed: -1, mBlock: 3, icon: 'shield', desc: 'Grande barreira de protecao' },
  broquel_mistico: { id: 's_mistico', name: 'Broquel Mistico', slot: 'lHand', defense: 18, magPwr: 8, magDef: 18, mBlock: 10, icon: 'shield', desc: 'Encantado contra feiticos e ideal para magos' },
  escudo_prata: { id: 's_prata', name: 'Escudo de Prata', slot: 'lHand', defense: 28, magDef: 18, evade: 8, mBlock: 6, icon: 'shield', desc: 'Brilho de prata que repele as trevas' },
};

// Armaduras de inimigos
const ENEMY_ARMORS: Record<string, EquipmentItem> = {
  armadura_couro: { id: 'b_tunica_arcana', name: 'Tunica do Aprendiz Mago', slot: 'body', defense: 18, magPwr: 8, magDef: 20, mBlock: 6, icon: 'body', desc: 'Vestimenta leve encantada para magos iniciantes' },
  cota_malha: { id: 'b_cota_malha', name: 'Cota de Malha', slot: 'body', defense: 34, stamina: 4, magDef: 12, vigor: 2, icon: 'body', desc: 'Aneis entrelacados de ferro' },
  armadura_aco: { id: 'b_armadura_aco', name: 'Armadura de Aco', slot: 'body', defense: 46, vigor: 5, stamina: 4, speed: -1, icon: 'body', desc: 'Peitoral de aco impenetravel' },
  manto_seda: { id: 'b_manto_seda', name: 'Manto de Seda', slot: 'body', magPwr: 6, magDef: 24, evade: 4, mBlock: 5, speed: 1, icon: 'body', desc: 'Tecido fino que dissipa magias' },
  armadura_chamas: { id: 'b_armadura_chamas', name: 'Armadura das Chamas', slot: 'body', defense: 52, vigor: 6, magDef: 18, icon: 'body', desc: 'Forjada em carvao mineral de Pravoca' },
  armadura_mitril: { id: 'b_armadura_mitril', name: 'Armadura de Mitril', slot: 'body', defense: 62, vigor: 8, magDef: 20, stamina: 6, speed: 2, icon: 'body', desc: 'Armadura lendaria dos campeoes de Gaia' },
  manto_eldoria: { id: 'b_manto_eldoria', name: 'Manto de Eldoria', slot: 'body', defense: 42, magDef: 32, magPwr: 14, mBlock: 10, vigor: 4, icon: 'body', desc: 'Vestimenta sagrada dos herois e conjuradores' },
  carapaca_natural: { id: 'b_carapaca_nat', name: 'Carapaca Endurecida', slot: 'body', defense: 25, magDef: 15, vigor: 3, icon: 'body', desc: 'Blindagem natural resistente' },
  escamas_dragao: { id: 'b_escamas_drag', name: 'Escamas de Dragao', slot: 'body', defense: 50, magDef: 25, stamina: 6, vigor: 5, icon: 'body', desc: 'Escamas carmesim densas e impenetraveis' },
};

// Elmos e Chapeus de inimigos
const ENEMY_HELMETS: Record<string, EquipmentItem> = {
  chapeu_couro: { id: 'h_capuz_mistico', name: 'Capuz Mistico', slot: 'head', defense: 9, magPwr: 6, magDef: 14, mBlock: 6, speed: 1, icon: 'head', desc: 'Capuz leve tecido com fios arcanos para magos' },
  elmo_ferro: { id: 'h_elmo_ferro', name: 'Elmo de Ferro', slot: 'head', defense: 15, stamina: 2, vigor: 2, icon: 'head', desc: 'Protecao rigida para cavaleiros' },
  elmo_aco: { id: 'h_elmo_aco', name: 'Elmo de Aco Vulcanico', slot: 'head', defense: 22, stamina: 4, vigor: 3, icon: 'head', desc: 'Forjado na brasa da forja de Pravoca' },
  chapeu_mago: { id: 'h_chapeu_mago', name: 'Chapeu de Mago', slot: 'head', magPwr: 5, magDef: 12, mBlock: 4, icon: 'head', desc: 'Aumenta concentracao magica' },
  tiara_mithril: { id: 'h_tiara_mithril', name: 'Tiara de Mithril', slot: 'head', magPwr: 10, magDef: 20, mBlock: 8, speed: 1, icon: 'head', desc: 'Tiara ornamentada com gemas puras para magos' },
  coroa_real: { id: 'h_coroa_real', name: 'Coroa Real', slot: 'head', vigor: 4, magPwr: 6, defense: 20, magDef: 18, icon: 'head', desc: 'Simbolo de autoridade soberana' },
};

const inferWeaponFromEquipmentItem = (item: EquipmentItem, fallbackWeapon: Weapon): Weapon => {
  const nameLower = item.name.toLowerCase();
  const isStaff =
    nameLower.includes('cajado') ||
    nameLower.includes('varinha') ||
    nameLower.includes('cetro') ||
    nameLower.includes('grimorio') ||
    nameLower.includes('tomo') ||
    ((item.magPwr || 0) > (item.batPwr || 0) * 0.7 && (item.magPwr || 0) >= 12);
  const isSpear = nameLower.includes('lanca') || nameLower.includes('tridente') || nameLower.includes('alabarda');
  const isRanged = nameLower.includes('arco') || nameLower.includes('shuriken') || nameLower.includes('submetralhadora') || nameLower.includes('rifle');

  let effect: Weapon['effect'] = fallbackWeapon.effect;
  if (nameLower.includes('venen') || nameLower.includes('toxic') || nameLower.includes('peconh')) effect = 'poison';
  else if (nameLower.includes('chama') || nameLower.includes('fogo') || nameLower.includes('vulcan') || nameLower.includes('brasa') || nameLower.includes('ign')) effect = 'burn';
  else if (nameLower.includes('gelo') || nameLower.includes('glacial') || nameLower.includes('nevasc')) effect = 'freeze';
  else if (nameLower.includes('sombr') || nameLower.includes('espectr')) effect = 'blind';
  else if (nameLower.includes('machad') || nameLower.includes('demolidor') || nameLower.includes('apocalip') || nameLower.includes('juizo')) effect = 'break_def';

  return {
    id: item.id,
    name: item.name,
    type: isStaff ? 'cajado' : isSpear ? 'lanca' : isRanged ? 'ranged' : 'espada',
    range: isStaff ? Math.max(fallbackWeapon.range || 2, 3) : isSpear ? 2 : isRanged ? 3 : fallbackWeapon.range || 1,
    damage: item.batPwr || fallbackWeapon.damage || 16,
    magPwr: item.magPwr ?? (isStaff ? Math.max(8, Math.round((item.batPwr || 16) * 0.65)) : fallbackWeapon.magPwr),
    magDef: item.magDef ?? fallbackWeapon.magDef,
    mBlock: item.mBlock ?? fallbackWeapon.mBlock,
    aoe: isStaff,
    effect,
    desc: item.desc || fallbackWeapon.desc,
  };
};

export interface EnemyGearInput {
  weapon?: Weapon | null;
  weaponItem?: EquipmentItem | null;
  shield?: EquipmentItem | null;
  armor?: EquipmentItem | null;
  helmet?: EquipmentItem | null;
}

/**
 * Aplica todos os status de equipamento (HP, Poder de Batalha, Defesa, Defesa Magica,
 * Bloqueio Magico, Velocidade, Vigor, Poder de Magia e Esquiva) a um inimigo,
 * funcionando de forma equivalente ao calculo dos herois.
 */
export const applyEquipmentToEnemy = (
  baseStats: EntityStats,
  gear: EnemyGearInput,
  options?: { isCappedEndgameBoss?: boolean; preserveExactVitals?: boolean }
): EntityStats => {
  const modifiedStats: EntityStats = { ...baseStats };
  const isCappedEndgameBoss = options?.isCappedEndgameBoss ?? false;
  const { weapon, weaponItem, shield, armor, helmet } = gear;

  const isMageWeapon = weapon
    ? weapon.type === 'cajado' || weapon.type === 'magic' || (weapon.magPwr || 0) > 0
    : false;

  const gearArmorPieces = [shield, armor, helmet].filter(Boolean) as EquipmentItem[];
  const allGearPieces = [weaponItem, ...gearArmorPieces].filter(Boolean) as EquipmentItem[];

  // 1. Poder de Batalha (Arma + bonus ofensivos de armadura/elmo/escudo)
  const weaponDamageStat = weaponItem?.batPwr ?? weapon?.damage ?? 0;
  const extraPieceBatPwr = gearArmorPieces.reduce((sum, it) => sum + (it.batPwr || 0), 0);
  if (weaponDamageStat > 0 || extraPieceBatPwr > 0) {
    modifiedStats.batPwr = (modifiedStats.batPwr || 16) + Math.round(weaponDamageStat * 0.4) + extraPieceBatPwr;
  }

  // 2. Vigor (forca fisica e resistencia)
  const pieceVigor = allGearPieces.reduce((sum, it) => sum + (it.vigor || 0), 0);
  if (pieceVigor !== 0) {
    const nextVigor = Math.max(1, (modifiedStats.vigor ?? modifiedStats.for ?? 16) + pieceVigor);
    modifiedStats.vigor = nextVigor;
    modifiedStats.for = nextVigor;
  } else {
    modifiedStats.vigor = modifiedStats.vigor ?? modifiedStats.for ?? 16;
    modifiedStats.for = modifiedStats.vigor;
  }

  // 3. Poder de Magia (Cajados, mantos, tiaras, broqueis)
  const weaponMagBonus =
    weaponItem?.magPwr ??
    weapon?.magPwr ??
    (isMageWeapon && weapon?.damage ? Math.max(6, Math.round(weapon.damage * 0.45)) : 0);
  const armorMagBonus = gearArmorPieces.reduce((sum, it) => sum + (it.magPwr || 0), 0);
  const totalGearMagPwr = weaponMagBonus + armorMagBonus;
  if (totalGearMagPwr !== 0) {
    const nextMagPwr = Math.max(1, (modifiedStats.magPwr ?? modifiedStats.int ?? 10) + totalGearMagPwr);
    modifiedStats.magPwr = nextMagPwr;
    modifiedStats.int = nextMagPwr;
  } else {
    modifiedStats.magPwr = modifiedStats.magPwr ?? modifiedStats.int ?? 10;
    modifiedStats.int = modifiedStats.magPwr;
  }

  // 4. Velocidade (bonus/penalidade natural dos equipamentos, nunca escala pelo nivel do jogador)
  const pieceSpeed = allGearPieces.reduce((sum, it) => sum + (it.speed || 0), 0);
  if (pieceSpeed !== 0) {
    modifiedStats.vel = Math.max(2, (modifiedStats.vel || 6) + pieceSpeed);
  }

  // 5. Defesa, Defesa Magica, Bloqueio Magico, Esquiva e HP extra
  const rawGearDef = gearArmorPieces.reduce((sum, it) => sum + (it.defense || 0), 0);
  const rawGearMagDef = (weaponItem?.magDef ?? weapon?.magDef ?? 0) + gearArmorPieces.reduce((sum, it) => sum + (it.magDef || 0), 0);
  const rawGearMBlock = (weaponItem?.mBlock ?? weapon?.mBlock ?? 0) + gearArmorPieces.reduce((sum, it) => sum + (it.mBlock || 0), 0);
  const rawGearEvade = gearArmorPieces.reduce((sum, it) => sum + (it.evade || 0), 0);
  const rawGearHp = gearArmorPieces.reduce((sum, it) => sum + (it.stamina || 0) * 6, 0);

  if (isCappedEndgameBoss) {
    modifiedStats.def = (modifiedStats.def || 10) + Math.min(24, Math.round(rawGearDef * 0.25));
    modifiedStats.magDef = (modifiedStats.magDef || 8) + Math.min(24, Math.round(rawGearMagDef * 0.25));
    if (rawGearMBlock > 0) {
      modifiedStats.mBlock = Math.min(28, (modifiedStats.mBlock || 0) + Math.min(6, Math.round(rawGearMBlock * 0.45)));
    } else {
      modifiedStats.mBlock = Math.min(28, modifiedStats.mBlock || 0);
    }
    if (rawGearEvade > 0 && (modifiedStats.evasion || 0) < 90) {
      modifiedStats.evasion = Math.min(35, (modifiedStats.evasion || 0) + Math.min(8, Math.round(rawGearEvade * 0.5)));
    }
    if (rawGearHp > 0) {
      modifiedStats.maxHp = (modifiedStats.maxHp || 50) + Math.min(240, rawGearHp);
      if (!options?.preserveExactVitals) {
        modifiedStats.hp = modifiedStats.maxHp;
      }
    }
  } else {
    modifiedStats.def = (modifiedStats.def || 10) + rawGearDef;
    modifiedStats.magDef = (modifiedStats.magDef || 8) + rawGearMagDef;
    if (rawGearMBlock > 0) {
      modifiedStats.mBlock = Math.min(48, (modifiedStats.mBlock || 0) + rawGearMBlock);
    }
    if (rawGearEvade > 0 && (modifiedStats.evasion || 0) < 90) {
      modifiedStats.evasion = Math.min(50, (modifiedStats.evasion || 0) + rawGearEvade);
    }
    if (rawGearHp > 0) {
      modifiedStats.maxHp = (modifiedStats.maxHp || 50) + rawGearHp;
      if (!options?.preserveExactVitals) {
        modifiedStats.hp = modifiedStats.maxHp;
      }
    }
  }

  return modifiedStats;
};

/**
 * Rola consumiveis reais carregados pelo inimigo com base em sua tabela de drops.
 * Inimigos que possuem o icone de item agora efetivamente carregam e usam esses itens na luta.
 */
export function rollEnemyHeldItems(
  templateDrops: { itemId?: string; name: string; chance: number }[] | undefined,
  isBossOrMini: boolean = false,
  enemyType?: string
): EnemyHeldItem[] {
  if (!templateDrops || templateDrops.length === 0 || enemyType === 'boss_secret_rift') {
    return [];
  }

  const held: EnemyHeldItem[] = [];

  for (let i = 0; i < templateDrops.length; i++) {
    const drop = templateDrops[i];
    const key = drop.itemId || '';
    const itemDef = (key && ITEMS[key]) || Object.values(ITEMS).find(it => it.name.toLowerCase() === drop.name.toLowerCase());
    if (!itemDef) continue;

    // Chance maior para garantir que inimigos com drops levem itens utilizaveis em combate
    const carryChance = isBossOrMini
      ? Math.min(1.0, Math.max(0.75, drop.chance))
      : Math.min(0.85, Math.max(0.45, drop.chance + 0.15));

    if (Math.random() <= carryChance) {
      const count = isBossOrMini && drop.chance >= 0.8 ? 2 : 1;
      held.push({
        id: itemDef.id,
        itemId: key || itemDef.id,
        name: itemDef.name,
        count,
        heal: itemDef.heal,
        mpHeal: itemDef.mpHeal,
        healPercent: itemDef.healPercent,
        mpHealPercent: itemDef.mpHealPercent,
        cureDebuff: key === 'antidoto' || itemDef.id === 'i5' || itemDef.name.toLowerCase().includes('antidoto'),
        buffAtk: itemDef.buffAtk,
        buffDef: itemDef.buffDef,
      });
    }
  }

  return held;
}

/**
 * Rola aleatoriamente equipamentos para inimigos com base em seu tipo,
 * regiao do jogo e probabilidade tematica.
 */
export function rollEnemyEquipment(
  enemyType: EnemyType | string,
  baseStats: EntityStats,
  areaIndex: number = 0,
  isBoss: boolean = false
): EnemyEquipmentRoll {
  let weapon: Weapon = ENEMY_WEAPONS.espada_ferro;
  let shield: EquipmentItem | null = null;
  let armor: EquipmentItem | null = null;
  let helmet: EquipmentItem | null = null;
  let bonusTitle: string | undefined = undefined;
  const drops: EquipmentItem[] = [];

  const tier = Math.min(3, Math.max(1, Math.floor(areaIndex / 2) + 1));
  const roll = Math.random();

  switch (enemyType) {
    case 'slime':
      weapon = roll < 0.35
        ? { id: 'w_slime_acid', name: 'Gosma Venenosa', type: 'espada', range: 1, damage: 10, effect: 'poison' }
        : { id: 'w_slime_hit', name: 'Impacto Viscoso', type: 'espada', range: 1, damage: 8 };
      break;

    case 'goblin':
      if (roll < 0.40) {
        weapon = ENEMY_WEAPONS.adaga_veneno;
        bonusTitle = 'com Adaga Venenosa';
      } else if (roll < 0.70) {
        weapon = ENEMY_WEAPONS.arco_venenoso;
        bonusTitle = 'Bruxo Toxico';
      } else {
        weapon = ENEMY_WEAPONS.adaga_rapida;
      }

      if (Math.random() < 0.45) {
        armor = ENEMY_ARMORS.armadura_couro;
        if (Math.random() < 0.30) drops.push(armor);
      }
      if (weapon.type !== 'cajado' && Math.random() < 0.30) {
        shield = ENEMY_SHIELDS.escudo_redondo;
        if (Math.random() < 0.25) drops.push(shield);
      }
      if (Math.random() < 0.25) {
        helmet = ENEMY_HELMETS.chapeu_couro;
      }
      break;

    case 'bandido':
      if (roll < 0.45) {
        weapon = ENEMY_WEAPONS.adaga_veneno;
        bonusTitle = 'Traicoeiro';
      } else if (roll < 0.80) {
        weapon = ENEMY_WEAPONS.espada_ferro;
        bonusTitle = 'Saqueador';
      } else {
        weapon = ENEMY_WEAPONS.adaga_rapida;
        bonusTitle = 'Emboscador';
      }
      if (Math.random() < 0.55) {
        armor = ENEMY_ARMORS.cota_malha;
        if (Math.random() < 0.28) drops.push(armor);
      }
      if (Math.random() < 0.35) {
        shield = ENEMY_SHIELDS.escudo_redondo;
        if (Math.random() < 0.25) drops.push(shield);
      }
      if (Math.random() < 0.50) {
        helmet = ENEMY_HELMETS.chapeu_couro;
      }
      break;

    case 'lobo':
      if (roll < 0.35) {
        weapon = ENEMY_WEAPONS.presas_sanguinarias;
        bonusTitle = 'Alfa Sanguinario';
      } else {
        weapon = ENEMY_WEAPONS.presas_ferozes;
      }
      if (tier >= 2 || Math.random() < 0.30) {
        armor = { id: 'b_couro_lobo', name: 'Pelagem Espessa', slot: 'body', defense: 14, magDef: 6, speed: 1, icon: 'body' };
      }
      break;

    case 'orc':
    case 'minotauro_cavernas':
      if (roll < 0.45) {
        weapon = ENEMY_WEAPONS.machado_guerra;
        bonusTitle = 'Demolidor de Armadura';
      } else if (tier >= 2 || roll < 0.75) {
        weapon = ENEMY_WEAPONS.espada_aco;
        bonusTitle = 'Veterano de Aco';
      } else {
        weapon = ENEMY_WEAPONS.espada_ferro;
      }

      if (Math.random() < 0.65) {
        armor = tier >= 2 ? ENEMY_ARMORS.armadura_aco : ENEMY_ARMORS.cota_malha;
        if (Math.random() < 0.30) drops.push(armor);
      }
      if (Math.random() < 0.50) {
        shield = tier >= 2 ? ENEMY_SHIELDS.escudo_pesado : ENEMY_SHIELDS.escudo_ferro;
        if (Math.random() < 0.25) drops.push(shield);
      }
      if (Math.random() < 0.40) {
        helmet = tier >= 2 ? ENEMY_HELMETS.elmo_aco : ENEMY_HELMETS.elmo_ferro;
      }
      break;

    case 'esqueleto':
    case 'esqueleto_guerreiro':
    case 'cavaleiro_osso':
      if (roll < 0.30) {
        weapon = ENEMY_WEAPONS.lanca_sombria;
        bonusTitle = 'Lanceiro das Sombras';
      } else if (roll < 0.60) {
        weapon = ENEMY_WEAPONS.espada_aco;
        bonusTitle = 'Sentinela de Aco';
      } else {
        weapon = ENEMY_WEAPONS.espada_ferro;
      }

      if (Math.random() < 0.70) {
        shield = tier >= 2 ? ENEMY_SHIELDS.escudo_pesado : ENEMY_SHIELDS.escudo_ferro;
        if (Math.random() < 0.25) drops.push(shield);
      }
      if (Math.random() < 0.60) {
        armor = ENEMY_ARMORS.cota_malha;
        if (Math.random() < 0.25) drops.push(armor);
      }
      if (Math.random() < 0.45) {
        helmet = ENEMY_HELMETS.elmo_ferro;
      }
      break;

    case 'cavaleiro_renegado':
    case 'cavaleiro_apocalipse':
    case 'boss_desafio':
    case 'mini_boss_desafio':
      if (enemyType === 'cavaleiro_apocalipse') {
        weapon = ENEMY_WEAPONS.espada_apocalipse;
        armor = ENEMY_ARMORS.armadura_chamas;
        shield = ENEMY_SHIELDS.escudo_prata;
        helmet = ENEMY_HELMETS.elmo_aco;
        bonusTitle = 'Cavaleiro do Fim';
      } else {
        weapon = roll < 0.40 ? ENEMY_WEAPONS.lamina_chamas : ENEMY_WEAPONS.espada_aco;
        armor = ENEMY_ARMORS.armadura_aco;
        shield = ENEMY_SHIELDS.escudo_pesado;
        helmet = ENEMY_HELMETS.elmo_aco;
        bonusTitle = 'Armadura Pesada';
      }
      if (armor && Math.random() < 0.35) drops.push(armor);
      if (shield && Math.random() < 0.30) drops.push(shield);
      break;

    case 'escorpiao':
    case 'escorpiao_venenoso':
      weapon = ENEMY_WEAPONS.ferrao_venenoso;
      armor = ENEMY_ARMORS.carapaca_natural;
      bonusTitle = 'Ferrao Letal';
      break;

    case 'fantasma':
    case 'fantasma_penitente':
    case 'mago_afogado':
    case 'mago_arcano':
      if (roll < 0.35) {
        weapon = ENEMY_WEAPONS.cajado_gelo;
        bonusTitle = 'Conjurador do Gelo';
      } else if (roll < 0.70) {
        weapon = ENEMY_WEAPONS.cajado_arcano;
        bonusTitle = 'Silenciador';
      } else {
        weapon = ENEMY_WEAPONS.cajado_aprendiz;
      }
      armor = ENEMY_ARMORS.manto_seda;
      shield = ENEMY_SHIELDS.broquel_mistico;
      helmet = ENEMY_HELMETS.chapeu_mago;
      if (armor && Math.random() < 0.30) drops.push(armor);
      break;

    case 'elemental':
    case 'elemental_fogo':
    case 'salamandra':
    case 'dragao_lava':
    case 'demonio_chamas':
      weapon = ENEMY_WEAPONS.chamas_vulcanicas;
      armor = tier >= 2 ? ENEMY_ARMORS.escamas_dragao : ENEMY_ARMORS.carapaca_natural;
      bonusTitle = 'Flamejante';
      break;

    case 'serpente_mar':
    case 'serpente_marinha':
      weapon = ENEMY_WEAPONS.constricao_marinha;
      armor = ENEMY_ARMORS.carapaca_natural;
      bonusTitle = 'Abissal';
      break;

    case 'pirata_fantasma':
    case 'sahuagin':
      weapon = roll < 0.40 ? ENEMY_WEAPONS.adaga_veneno : ENEMY_WEAPONS.espada_ferro;
      shield = ENEMY_SHIELDS.escudo_redondo;
      armor = ENEMY_ARMORS.armadura_couro;
      helmet = ENEMY_HELMETS.chapeu_couro;
      break;

    case 'medusa':
      weapon = ENEMY_WEAPONS.cajado_arcano;
      armor = ENEMY_ARMORS.manto_seda;
      helmet = ENEMY_HELMETS.tiara_mithril;
      bonusTitle = 'Coralina';
      break;

    case 'harpa':
      weapon = ENEMY_WEAPONS.adaga_rapida;
      armor = ENEMY_ARMORS.manto_seda;
      bonusTitle = 'dos Ventos';
      break;

    case 'golem_pedra':
      weapon = ENEMY_WEAPONS.machado_guerra;
      armor = ENEMY_ARMORS.carapaca_natural;
      bonusTitle = 'Granito';
      break;

    case 'quimera':
      weapon = ENEMY_WEAPONS.garras_quimera;
      armor = ENEMY_ARMORS.escamas_dragao;
      bonusTitle = 'Tripla Ameaca';
      break;

    case 'demonio_vazio':
      weapon = ENEMY_WEAPONS.cajado_fogo;
      armor = ENEMY_ARMORS.manto_eldoria;
      shield = ENEMY_SHIELDS.broquel_mistico;
      helmet = ENEMY_HELMETS.tiara_mithril;
      bonusTitle = 'do Vazio';
      break;

    case 'boss_terra':
    case 'mini_boss_terra':
    case 'boss_fogo':
    case 'mini_boss_fogo':
    case 'boss_agua':
    case 'mini_boss_agua':
    case 'boss_ar':
    case 'mini_boss_ar':
    case 'boss_final':
    case 'mini_boss_final':
    case 'boss_chaos':
    case 'boss_preludio':
    case 'mini_boss_preludio':
    case 'boss':
      if (enemyType === 'boss_terra' || enemyType === 'mini_boss_terra') {
        weapon = ENEMY_WEAPONS.cajado_arcano;
        shield = ENEMY_SHIELDS.broquel_mistico;
        armor = ENEMY_ARMORS.manto_eldoria;
        helmet = ENEMY_HELMETS.tiara_mithril;
      } else if (enemyType === 'boss_fogo' || enemyType === 'mini_boss_fogo') {
        weapon = ENEMY_WEAPONS.lamina_chamas;
        armor = ENEMY_ARMORS.armadura_chamas;
        shield = ENEMY_SHIELDS.escudo_prata;
        helmet = ENEMY_HELMETS.coroa_real;
      } else if (enemyType === 'boss_agua' || enemyType === 'mini_boss_agua') {
        weapon = ENEMY_WEAPONS.constricao_marinha;
        armor = ENEMY_ARMORS.escamas_dragao;
        shield = ENEMY_SHIELDS.escudo_pesado;
      } else if (enemyType === 'boss_ar' || enemyType === 'mini_boss_ar' || enemyType === 'boss_chaos' || enemyType === 'boss_final' || enemyType === 'mini_boss_final') {
        weapon = ENEMY_WEAPONS.espada_apocalipse;
        armor = ENEMY_ARMORS.armadura_mitril;
        shield = ENEMY_SHIELDS.escudo_prata;
        helmet = ENEMY_HELMETS.coroa_real;
      } else {
        weapon = ENEMY_WEAPONS.espada_aco;
        armor = ENEMY_ARMORS.armadura_aco;
        shield = ENEMY_SHIELDS.escudo_pesado;
        helmet = ENEMY_HELMETS.elmo_aco;
      }
      if (armor) drops.push(armor);
      if (shield) drops.push(shield);
      break;

    default:
      if (Math.random() < 0.40) {
        weapon = ENEMY_WEAPONS.espada_ferro;
      }
      if (Math.random() < 0.35) {
        armor = ENEMY_ARMORS.armadura_couro;
      }
      break;
  }

  // Equipar tambem equipamentos exclusivos tematicos do inimigo para que ele realmente os use em combate
  const exclusivePool = ENEMY_EXCLUSIVE_EQUIPMENT[String(enemyType)] || [];
  let exclusiveWeaponItem: EquipmentItem | null = null;
  if (exclusivePool.length > 0 && enemyType !== 'boss_secret_rift') {
    const equipChance = isBoss ? 1.0 : 0.40;
    for (const ex of exclusivePool) {
      if (Math.random() <= equipChance) {
        if (ex.slot === 'rHand') {
          exclusiveWeaponItem = ex;
          weapon = inferWeaponFromEquipmentItem(ex, weapon);
          if (!drops.some(d => d.name === ex.name)) drops.push(ex);
        } else if (ex.slot === 'lHand') {
          shield = ex;
          if (!drops.some(d => d.name === ex.name)) drops.push(ex);
        } else if (ex.slot === 'body') {
          armor = ex;
          if (!drops.some(d => d.name === ex.name)) drops.push(ex);
        } else if (ex.slot === 'head') {
          helmet = ex;
          if (!drops.some(d => d.name === ex.name)) drops.push(ex);
        }
      }
    }
  }

  if (isBoss && !weapon) {
    weapon = ENEMY_WEAPONS.espada_aco;
  }

  const isMageWeapon = weapon ? (weapon.type === 'cajado' || weapon.type === 'magic' || (weapon.magPwr || 0) > 0) : false;
  const isNaturalUnarmedSlime = weapon?.id === 'w_slime_hit';

  const weaponItem: EquipmentItem | null = exclusiveWeaponItem
    ? exclusiveWeaponItem
    : weapon && !isNaturalUnarmedSlime
    ? {
        id: `wep_${weapon.id}`,
        name: weapon.name,
        slot: 'rHand',
        batPwr: weapon.damage,
        vigor: isMageWeapon ? undefined : Math.max(1, Math.round(weapon.damage * 0.15)),
        speed: weapon.id === 'w_en_adaga' || weapon.id === 'w_en_adaga_tox' ? 2 : undefined,
        magPwr: weapon.magPwr ?? (isMageWeapon ? Math.max(8, Math.round(weapon.damage * 0.65)) : undefined),
        magDef: weapon.magDef,
        mBlock: weapon.mBlock,
        icon: 'weapon',
        desc: weapon.effect ? `Arma arcana com efeito de ${weapon.effect}` : isMageWeapon ? `Arma magica com poder de ataque ${weapon.damage}` : `Arma com poder de ataque ${weapon.damage}`,
      }
    : null;

  if (weaponItem && Math.random() < 0.35 && !drops.some(d => d.name === weaponItem.name)) {
    drops.push(weaponItem);
  }

  const terraToChaosBossTypes = ['boss_terra', 'mini_boss_terra', 'boss_fogo', 'mini_boss_fogo', 'boss_agua', 'mini_boss_agua', 'boss_ar', 'mini_boss_ar', 'boss_final', 'mini_boss_final', 'boss_chaos'];
  const isCappedEndgameBoss = isBoss && (areaIndex >= 2 || terraToChaosBossTypes.includes(String(enemyType)));

  const modifiedStats = applyEquipmentToEnemy(
    baseStats,
    { weapon, weaponItem, shield, armor, helmet },
    { isCappedEndgameBoss }
  );

  const equipment: HeroEquipment = {
    rHand: weaponItem,
    lHand: shield,
    body: armor,
    head: helmet,
  };

  return {
    weapon,
    equipment,
    shield,
    armor,
    helmet,
    modifiedStats,
    bonusTitle,
    equipmentDrops: drops.map(d => ({
      ...d,
      slot: d.slot || 'body',
      icon: d.icon || (d.slot === 'rHand' ? 'weapon' : d.slot === 'lHand' ? 'shield' : d.slot === 'head' ? 'head' : 'body'),
    })),
  };
}
