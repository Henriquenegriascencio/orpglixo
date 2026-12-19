import {
  CORNELIA_FORGE_EQUIPMENT,
  PRAVOCA_FORGE_EQUIPMENT,
  GAIA_FORGE_EQUIPMENT,
} from './equipmentData';
import { SPELLS_CATALOG } from './magicData';

export type AchievementId =
  | 'first_mandatory_win'
  | 'first_fight_escape'
  | 'guard_before_cornelia'
  | 'defeat_gargoyle'
  | 'coliseum_evolution_stone'
  | 'exclusive_city_item'
  | 'bomb_kill'
  | 'defeat_lich'
  | 'defeat_marilith'
  | 'defeat_kraken'
  | 'defeat_tiamat'
  | 'all_spells_bought'
  | 'all_arsenal_bought'
  | 'defeat_all_chaos_forms'
  | 'finish_game'
  | 'speedrun_under_2h'
  | 'defeat_mysterious_woman'
  | 'unlock_lifye'
  | 'lifye_defeat_heroes'
  | 'one_turn_victory'
  | 'no_skip_story'
  | 'platinum_complete';

export type AchievementCategory = 'História' | 'Combate' | 'Coleção' | 'Segredo' | 'Platina';

export type AchievementIconKind =
  | 'sword'
  | 'escape'
  | 'guard'
  | 'gargoyle'
  | 'crystal_evo'
  | 'bag'
  | 'bomb'
  | 'earth'
  | 'fire'
  | 'water'
  | 'wind'
  | 'tome'
  | 'arsenal'
  | 'chaos'
  | 'crown'
  | 'hourglass'
  | 'rift'
  | 'lifye'
  | 'heroes'
  | 'lightning'
  | 'book'
  | 'platinum';

export interface AchievementDefinition {
  id: AchievementId;
  title: string;
  description: string;
  category: AchievementCategory;
  icon: AchievementIconKind;
  hidden?: boolean;
  missable?: boolean;
  isPlatinum?: boolean;
}

export interface AchievementUnlockRecord {
  unlockedAt: string;
  timestamp: number;
}

export interface AchievementProgressState {
  unlocked: Partial<Record<AchievementId, AchievementUnlockRecord>>;
  boughtSpellIds: string[];
  boughtWeaponIds: string[];
  boughtEquipmentIds: string[];
  chaosForm1Defeated: boolean;
  chaosForm2Defeated: boolean;
  platinumClaimedAt?: string;
}

const STORAGE_KEY = 'eldoria_achievements_v1';

// Todas as armas compraveis nas forjas de Cornelia, Pravoca e Gaia
export const PURCHASABLE_WEAPON_IDS: readonly string[] = [
  'w1_ferro',
  'w1b',
  'w1c',
  'w_excalibur',
  'w_masamune',
  'w2b',
  'w2_elfico',
  'w2c',
  'w3_aprendiz',
  'w3c',
  'w3b',
  'w_luva',
  'w_chave',
  'w4',
];

// Todos os escudos, armaduras e elmos compraveis nas 3 forjas
const ALL_FORGE_EQUIPMENT = [
  ...CORNELIA_FORGE_EQUIPMENT,
  ...PRAVOCA_FORGE_EQUIPMENT,
  ...GAIA_FORGE_EQUIPMENT,
];

export const PURCHASABLE_SHIELD_IDS: readonly string[] = Array.from(
  new Set(ALL_FORGE_EQUIPMENT.filter(e => e.slot === 'lHand').map(e => e.id))
);

export const PURCHASABLE_BODY_IDS: readonly string[] = Array.from(
  new Set(ALL_FORGE_EQUIPMENT.filter(e => e.slot === 'body').map(e => e.id))
);

export const PURCHASABLE_HEAD_IDS: readonly string[] = Array.from(
  new Set(ALL_FORGE_EQUIPMENT.filter(e => e.slot === 'head').map(e => e.id))
);

export const PURCHASABLE_EQUIPMENT_IDS: readonly string[] = Array.from(
  new Set(ALL_FORGE_EQUIPMENT.map(e => e.id))
);

export const PURCHASABLE_SPELL_IDS: readonly string[] = Object.keys(SPELLS_CATALOG);

// Catalogo completo das 22 conquistas - sem emojis e sem colchetes, parenteses, porcentagem ou aspas
export const ACHIEVEMENTS_CATALOG: AchievementDefinition[] = [
  {
    id: 'first_mandatory_win',
    title: 'Primeiro de muitos',
    description: 'Vença a sua primeira luta que é obrigatória',
    category: 'História',
    icon: 'sword',
  },
  {
    id: 'first_fight_escape',
    title: 'Na-na-ni-na não',
    description: 'Tente escapar da primeira luta obrigatória',
    category: 'Combate',
    icon: 'escape',
  },
  {
    id: 'guard_before_cornelia',
    title: 'Segue o roteiro',
    description: 'Interaja com o guarda da caverna do prelúdio antes de ter entrado em Cornélia',
    category: 'História',
    icon: 'guard',
  },
  {
    id: 'defeat_gargoyle',
    title: 'A coisa desinteressante',
    description: 'Derrote a gárgula do prelúdio',
    category: 'História',
    icon: 'gargoyle',
  },
  {
    id: 'coliseum_evolution_stone',
    title: 'Hora de morfar',
    description: 'Consiga a pedra da evolução no Coliseu',
    category: 'História',
    icon: 'crystal_evo',
  },
  {
    id: 'exclusive_city_item',
    title: 'Estou interessado nisso',
    description: 'Compre qualquer item que é exclusivo de uma cidade específica',
    category: 'Coleção',
    icon: 'bag',
  },
  {
    id: 'bomb_kill',
    title: 'Bombas? você quer? É seu meu camarada - Oculto',
    description: 'Derrote qualquer inimigo usando qualquer item usável de bomba',
    category: 'Combate',
    icon: 'bomb',
    hidden: true,
  },
  {
    id: 'defeat_lich',
    title: 'Momento de defunto',
    description: 'Derrote o lich da terra',
    category: 'História',
    icon: 'earth',
  },
  {
    id: 'defeat_marilith',
    title: 'Fica frio ai',
    description: 'Derrote maralith do fogo',
    category: 'História',
    icon: 'fire',
  },
  {
    id: 'defeat_kraken',
    title: 'Hora da pesca',
    description: 'Derrote o kraken da água',
    category: 'História',
    icon: 'water',
  },
  {
    id: 'defeat_tiamat',
    title: 'Ventilador no Zero',
    description: 'Derrote o tiamat do vento',
    category: 'História',
    icon: 'wind',
  },
  {
    id: 'all_spells_bought',
    title: 'Especialista em tudo',
    description: 'Compre todas as magias possíveis',
    category: 'Coleção',
    icon: 'tome',
  },
  {
    id: 'all_arsenal_bought',
    title: 'Apreciador de arsenal',
    description: 'Compre todas as armas, armaduras, escudos e elmos',
    category: 'Coleção',
    icon: 'arsenal',
  },
  {
    id: 'defeat_all_chaos_forms',
    title: 'Morra seu monstro',
    description: 'Derrote todas as formas do chaos',
    category: 'História',
    icon: 'chaos',
  },
  {
    id: 'finish_game',
    title: 'É só isso?',
    description: 'Finalize o jogo',
    category: 'História',
    icon: 'crown',
  },
  {
    id: 'speedrun_under_2h',
    title: 'Maratonista - Oculto',
    description: 'Zere o jogo em menos de 2 horas',
    category: 'Segredo',
    icon: 'hourglass',
    hidden: true,
  },
  {
    id: 'defeat_mysterious_woman',
    title: 'Combatente de outro mundo - Oculto',
    description: 'Derrote a mulher misteriosa',
    category: 'Segredo',
    icon: 'rift',
    hidden: true,
  },
  {
    id: 'unlock_lifye',
    title: 'Ajudante de outro mundo? - Oculto',
    description: 'Desbloqueie a Lifye',
    category: 'Segredo',
    icon: 'lifye',
    hidden: true,
  },
  {
    id: 'lifye_defeat_heroes',
    title: 'Isso não é um evento canônico - Oculto',
    description: 'Derrote os 6 heróis na campanha da Lifye',
    category: 'Segredo',
    icon: 'heroes',
    hidden: true,
  },
  {
    id: 'one_turn_victory',
    title: 'Eu tenho a força - Oculto',
    description: 'Comece a batalha com o primeiro turno e derrote todos os inimigos nele antes que o turno passe para outro heroi ou inimigo',
    category: 'Combate',
    icon: 'lightning',
    hidden: true,
  },
  {
    id: 'no_skip_story',
    title: 'Gosto por literatura - Perdível',
    description: 'Não aperte o botão de pular diálogo ou cena nenhuma vez durante a campanha',
    category: 'Segredo',
    icon: 'book',
    missable: true,
  },
  {
    id: 'platinum_complete',
    title: 'Certificado de completo - Platina',
    description: 'Pegue todas as conquistas do jogo e ganhe um diploma por isso',
    category: 'Platina',
    icon: 'platinum',
    isPlatinum: true,
  },
];

const createEmptyProgress = (): AchievementProgressState => ({
  unlocked: {},
  boughtSpellIds: [],
  boughtWeaponIds: [],
  boughtEquipmentIds: [],
  chaosForm1Defeated: false,
  chaosForm2Defeated: false,
});

export const getAchievementProgress = (): AchievementProgressState => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyProgress();
    const parsed = JSON.parse(raw) as Partial<AchievementProgressState>;
    return {
      unlocked: parsed.unlocked && typeof parsed.unlocked === 'object' ? parsed.unlocked : {},
      boughtSpellIds: Array.isArray(parsed.boughtSpellIds) ? parsed.boughtSpellIds : [],
      boughtWeaponIds: Array.isArray(parsed.boughtWeaponIds) ? parsed.boughtWeaponIds : [],
      boughtEquipmentIds: Array.isArray(parsed.boughtEquipmentIds) ? parsed.boughtEquipmentIds : [],
      chaosForm1Defeated: Boolean(parsed.chaosForm1Defeated),
      chaosForm2Defeated: Boolean(parsed.chaosForm2Defeated),
      platinumClaimedAt: parsed.platinumClaimedAt,
    };
  } catch {
    return createEmptyProgress();
  }
};

const saveAchievementProgress = (state: AchievementProgressState): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage failures
  }
};

type AchievementListener = (newlyUnlocked: AchievementDefinition[], state: AchievementProgressState) => void;
const listeners = new Set<AchievementListener>();

export const subscribeAchievements = (listener: AchievementListener): (() => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const notifyListeners = (newlyUnlocked: AchievementDefinition[], state: AchievementProgressState) => {
  if (newlyUnlocked.length === 0) return;
  listeners.forEach(fn => {
    try {
      fn(newlyUnlocked, state);
    } catch {
      // ignore listener errors
    }
  });
};

const applyPlatinumCheck = (state: AchievementProgressState): AchievementDefinition | null => {
  if (state.unlocked['platinum_complete']) return null;
  const nonPlatinum = ACHIEVEMENTS_CATALOG.filter(a => !a.isPlatinum);
  const allDone = nonPlatinum.every(a => Boolean(state.unlocked[a.id]));
  if (!allDone) return null;

  const now = Date.now();
  const dateLabel = new Date(now).toLocaleDateString('pt-BR');
  state.unlocked['platinum_complete'] = {
    unlockedAt: dateLabel,
    timestamp: now,
  };
  state.platinumClaimedAt = dateLabel;
  return ACHIEVEMENTS_CATALOG.find(a => a.id === 'platinum_complete') || null;
};

export const unlockAchievement = (id: AchievementId): AchievementDefinition[] => {
  const def = ACHIEVEMENTS_CATALOG.find(a => a.id === id);
  if (!def) return [];

  const state = getAchievementProgress();
  if (state.unlocked[id]) return [];

  const now = Date.now();
  state.unlocked[id] = {
    unlockedAt: new Date(now).toLocaleDateString('pt-BR'),
    timestamp: now,
  };

  const newlyUnlocked: AchievementDefinition[] = [def];
  const platinum = applyPlatinumCheck(state);
  if (platinum) {
    newlyUnlocked.push(platinum);
  }

  saveAchievementProgress(state);
  notifyListeners(newlyUnlocked, state);
  return newlyUnlocked;
};

export const unlockAchievementsBatch = (ids: AchievementId[]): AchievementDefinition[] => {
  if (ids.length === 0) return [];
  const state = getAchievementProgress();
  const newlyUnlocked: AchievementDefinition[] = [];
  const now = Date.now();
  const dateLabel = new Date(now).toLocaleDateString('pt-BR');

  for (const id of ids) {
    if (state.unlocked[id]) continue;
    const def = ACHIEVEMENTS_CATALOG.find(a => a.id === id);
    if (!def) continue;
    state.unlocked[id] = { unlockedAt: dateLabel, timestamp: now };
    newlyUnlocked.push(def);
  }

  if (newlyUnlocked.length === 0) return [];
  const platinum = applyPlatinumCheck(state);
  if (platinum) {
    newlyUnlocked.push(platinum);
  }

  saveAchievementProgress(state);
  notifyListeners(newlyUnlocked, state);
  return newlyUnlocked;
};

export const recordSpellPurchased = (spellId: string): AchievementDefinition[] => {
  if (!PURCHASABLE_SPELL_IDS.includes(spellId)) return [];
  const state = getAchievementProgress();
  if (!state.boughtSpellIds.includes(spellId)) {
    state.boughtSpellIds = [...state.boughtSpellIds, spellId];
  }

  const allBought = PURCHASABLE_SPELL_IDS.every(id => state.boughtSpellIds.includes(id));
  const newlyUnlocked: AchievementDefinition[] = [];

  if (allBought && !state.unlocked['all_spells_bought']) {
    const now = Date.now();
    state.unlocked['all_spells_bought'] = {
      unlockedAt: new Date(now).toLocaleDateString('pt-BR'),
      timestamp: now,
    };
    const def = ACHIEVEMENTS_CATALOG.find(a => a.id === 'all_spells_bought');
    if (def) newlyUnlocked.push(def);
    const platinum = applyPlatinumCheck(state);
    if (platinum) newlyUnlocked.push(platinum);
  }

  saveAchievementProgress(state);
  notifyListeners(newlyUnlocked, state);
  return newlyUnlocked;
};

const checkAllArsenalComplete = (state: AchievementProgressState): boolean => {
  const allWeapons = PURCHASABLE_WEAPON_IDS.every(id => state.boughtWeaponIds.includes(id));
  const allEquip = PURCHASABLE_EQUIPMENT_IDS.every(id => state.boughtEquipmentIds.includes(id));
  return allWeapons && allEquip;
};

export const recordWeaponPurchased = (weaponId: string): AchievementDefinition[] => {
  if (!PURCHASABLE_WEAPON_IDS.includes(weaponId)) return [];
  const state = getAchievementProgress();
  if (!state.boughtWeaponIds.includes(weaponId)) {
    state.boughtWeaponIds = [...state.boughtWeaponIds, weaponId];
  }

  const newlyUnlocked: AchievementDefinition[] = [];
  if (checkAllArsenalComplete(state) && !state.unlocked['all_arsenal_bought']) {
    const now = Date.now();
    state.unlocked['all_arsenal_bought'] = {
      unlockedAt: new Date(now).toLocaleDateString('pt-BR'),
      timestamp: now,
    };
    const def = ACHIEVEMENTS_CATALOG.find(a => a.id === 'all_arsenal_bought');
    if (def) newlyUnlocked.push(def);
    const platinum = applyPlatinumCheck(state);
    if (platinum) newlyUnlocked.push(platinum);
  }

  saveAchievementProgress(state);
  notifyListeners(newlyUnlocked, state);
  return newlyUnlocked;
};

export const recordEquipmentPurchased = (equipId: string): AchievementDefinition[] => {
  if (!PURCHASABLE_EQUIPMENT_IDS.includes(equipId)) return [];
  const state = getAchievementProgress();
  if (!state.boughtEquipmentIds.includes(equipId)) {
    state.boughtEquipmentIds = [...state.boughtEquipmentIds, equipId];
  }

  const newlyUnlocked: AchievementDefinition[] = [];
  if (checkAllArsenalComplete(state) && !state.unlocked['all_arsenal_bought']) {
    const now = Date.now();
    state.unlocked['all_arsenal_bought'] = {
      unlockedAt: new Date(now).toLocaleDateString('pt-BR'),
      timestamp: now,
    };
    const def = ACHIEVEMENTS_CATALOG.find(a => a.id === 'all_arsenal_bought');
    if (def) newlyUnlocked.push(def);
    const platinum = applyPlatinumCheck(state);
    if (platinum) newlyUnlocked.push(platinum);
  }

  saveAchievementProgress(state);
  notifyListeners(newlyUnlocked, state);
  return newlyUnlocked;
};

export const recordChaosFormDefeated = (form: 'phase1' | 'phase2'): AchievementDefinition[] => {
  const state = getAchievementProgress();
  if (form === 'phase1') state.chaosForm1Defeated = true;
  if (form === 'phase2') state.chaosForm2Defeated = true;

  const newlyUnlocked: AchievementDefinition[] = [];
  if (state.chaosForm1Defeated && state.chaosForm2Defeated && !state.unlocked['defeat_all_chaos_forms']) {
    const now = Date.now();
    state.unlocked['defeat_all_chaos_forms'] = {
      unlockedAt: new Date(now).toLocaleDateString('pt-BR'),
      timestamp: now,
    };
    const def = ACHIEVEMENTS_CATALOG.find(a => a.id === 'defeat_all_chaos_forms');
    if (def) newlyUnlocked.push(def);
    const platinum = applyPlatinumCheck(state);
    if (platinum) newlyUnlocked.push(platinum);
  }

  saveAchievementProgress(state);
  notifyListeners(newlyUnlocked, state);
  return newlyUnlocked;
};

export const getAchievementSummary = (state: AchievementProgressState = getAchievementProgress()) => {
  const total = ACHIEVEMENTS_CATALOG.length;
  const unlockedCount = ACHIEVEMENTS_CATALOG.filter(a => Boolean(state.unlocked[a.id])).length;
  const spellsBought = PURCHASABLE_SPELL_IDS.filter(id => state.boughtSpellIds.includes(id)).length;
  const spellsTotal = PURCHASABLE_SPELL_IDS.length;
  const weaponsBought = PURCHASABLE_WEAPON_IDS.filter(id => state.boughtWeaponIds.includes(id)).length;
  const weaponsTotal = PURCHASABLE_WEAPON_IDS.length;
  const shieldsBought = PURCHASABLE_SHIELD_IDS.filter(id => state.boughtEquipmentIds.includes(id)).length;
  const shieldsTotal = PURCHASABLE_SHIELD_IDS.length;
  const bodiesBought = PURCHASABLE_BODY_IDS.filter(id => state.boughtEquipmentIds.includes(id)).length;
  const bodiesTotal = PURCHASABLE_BODY_IDS.length;
  const headsBought = PURCHASABLE_HEAD_IDS.filter(id => state.boughtEquipmentIds.includes(id)).length;
  const headsTotal = PURCHASABLE_HEAD_IDS.length;
  const arsenalBought = weaponsBought + shieldsBought + bodiesBought + headsBought;
  const arsenalTotal = weaponsTotal + shieldsTotal + bodiesTotal + headsTotal;
  const isPlatinum = Boolean(state.unlocked['platinum_complete']);

  return {
    total,
    unlockedCount,
    spellsBought,
    spellsTotal,
    weaponsBought,
    weaponsTotal,
    shieldsBought,
    shieldsTotal,
    bodiesBought,
    bodiesTotal,
    headsBought,
    headsTotal,
    arsenalBought,
    arsenalTotal,
    isPlatinum,
  };
};
