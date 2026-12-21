// Definicao e catalogo canonico das Magias nos 3 tipos:
// 1. Cura: Magia restauradora com ponto branco antes do nome. Foco na recuperacao de aliados.
// 2. Ataque: Magia ofensiva com ponto preto antes do nome. Foco em dano elemental ou nao elemental em inimigos.
// 3. Efeito: Magia de status com ponto cinza antes do nome. Foco em suporte, buffs em aliados e debuffs puros sem dano em inimigos.

import { normKey, stripAccents } from './textFormat';

export type MagicCategory = 'Cura' | 'Ataque' | 'Efeito';

export interface SpellDefinition {
  id: string;
  name: string;
  category: MagicCategory;
  cost: number;
  price: number; // Preco para comprar na Loja de Magia / Tomos
  requiredLevel: number; // Nivel minimo do heroi para aprender
  desc: string;
  targetType: 'ally' | 'enemy' | 'all_allies' | 'all_enemies' | 'self';
  element?: 'fire' | 'ice' | 'lightning' | 'holy' | 'poison' | 'earth' | 'wind' | 'neutral';
  power?: number; // Poder base para cura ou dano
  effectType?: 'buff_atk' | 'buff_def' | 'slow' | 'haste' | 'sleep' | 'poison' | 'shield' | 'dispel' | 'freeze' | 'blind' | 'silence' | 'break_def';
  canCastInField?: boolean; // Se pode ser conjurada fora de combate no menu
}

// Catalogo completo de magias
export const SPELLS_CATALOG: Record<string, SpellDefinition> = {
  // === MAGIAS DE CURA (Ponto Branco) - Apenas curam e removem debuffs em aliados ===
  cura: {
    id: 'cura',
    name: 'Cura',
    category: 'Cura',
    cost: 10,
    price: 80,
    requiredLevel: 1,
    targetType: 'ally',
    element: 'holy',
    power: 45,
    desc: 'Restaura HP moderado de um aliado.',
    canCastInField: true
  },
  cura_2: {
    id: 'cura_2',
    name: 'Cura 2',
    category: 'Cura',
    cost: 24,
    price: 250,
    requiredLevel: 6,
    targetType: 'ally',
    element: 'holy',
    power: 110,
    desc: 'Restaura grande quantidade de HP de um aliado.',
    canCastInField: true
  },
  curaga: {
    id: 'curaga',
    name: 'Curaga',
    category: 'Cura',
    cost: 48,
    price: 600,
    requiredLevel: 14,
    targetType: 'all_allies',
    element: 'holy',
    power: 90,
    desc: 'Prece sagrada que restaura o HP de todo o grupo.',
    canCastInField: true
  },
  vida: {
    id: 'vida',
    name: 'Vida',
    category: 'Cura',
    cost: 30,
    price: 350,
    requiredLevel: 9,
    targetType: 'ally',
    element: 'holy',
    power: 50,
    desc: 'Revive um herói caído com 50 de HP.',
    canCastInField: true
  },
  antidoto_magico: {
    id: 'antidoto_magico',
    name: 'Remédio',
    category: 'Cura',
    cost: 8,
    price: 70,
    requiredLevel: 1,
    targetType: 'ally',
    element: 'holy',
    desc: 'Remove veneno, queimadura e lentidão de um aliado.',
    canCastInField: true
  },
  milagre: {
    id: 'milagre',
    name: 'Milagre',
    category: 'Cura',
    cost: 55,
    price: 950,
    requiredLevel: 18,
    targetType: 'all_allies',
    element: 'holy',
    power: 250,
    desc: 'Prece suprema que restaura HP máximo e limpa debuffs de todo o grupo.',
    canCastInField: true
  },

  // === MAGIAS DE ATAQUE (Ponto Preto) - Causam dano em inimigos ===
  fogo: {
    id: 'fogo',
    name: 'Brasa',
    category: 'Ataque',
    cost: 10,
    price: 90,
    requiredLevel: 1,
    targetType: 'enemy',
    element: 'fire',
    power: 58,
    desc: 'Chamas ardentes que causam dano elemental de fogo no alvo.'
  },
  fogo_2: {
    id: 'fogo_2',
    name: 'Incêndio',
    category: 'Ataque',
    cost: 25,
    price: 300,
    requiredLevel: 7,
    targetType: 'enemy',
    element: 'fire',
    power: 140,
    desc: 'Explosão de chamas intensas com dano massivo de fogo.'
  },
  gelo: {
    id: 'gelo',
    name: 'Gelo',
    category: 'Ataque',
    cost: 10,
    price: 90,
    requiredLevel: 1,
    targetType: 'enemy',
    element: 'ice',
    power: 55,
    desc: 'Estacas pontiagudas de gelo com dano congelante no alvo.'
  },
  gelo_2: {
    id: 'gelo_2',
    name: 'Nevasca',
    category: 'Ataque',
    cost: 25,
    price: 300,
    requiredLevel: 7,
    targetType: 'enemy',
    element: 'ice',
    power: 135,
    desc: 'Tempestade de gelo profundo com alto dano glacial.'
  },
  trovao: {
    id: 'trovao',
    name: 'Trovoada',
    category: 'Ataque',
    cost: 12,
    price: 100,
    requiredLevel: 1,
    targetType: 'enemy',
    element: 'lightning',
    power: 65,
    desc: 'Relâmpago elétrico veloz de impacto imediato.'
  },
  trovao_2: {
    id: 'trovao_2',
    name: 'Trovão',
    category: 'Ataque',
    cost: 28,
    price: 320,
    requiredLevel: 8,
    targetType: 'enemy',
    element: 'lightning',
    power: 155,
    desc: 'Descarga elétrica tempestuosa de altíssima voltagem.'
  },
  sismo: {
    id: 'sismo',
    name: 'Sismo',
    category: 'Ataque',
    cost: 28,
    price: 340,
    requiredLevel: 8,
    targetType: 'all_enemies',
    element: 'earth',
    power: 145,
    desc: 'Terremoto global que atinge todos os inimigos e reduz a Defesa.'
  },
  cometa: {
    id: 'cometa',
    name: 'Cometa',
    category: 'Ataque',
    cost: 35,
    price: 500,
    requiredLevel: 12,
    targetType: 'enemy',
    element: 'neutral',
    power: 180,
    desc: 'Chuva de 3 meteoros no alvo com explosão astral em área 3x3.'
  },
  fade: {
    id: 'fade',
    name: 'Fade',
    category: 'Ataque',
    cost: 60,
    price: 1200,
    requiredLevel: 20,
    targetType: 'all_enemies',
    element: 'holy',
    power: 260,
    desc: 'Luz sagrada primordial de alta potência que expurga as trevas.'
  },
  flare: {
    id: 'flare',
    name: 'Flare',
    category: 'Ataque',
    cost: 65,
    price: 1400,
    requiredLevel: 20,
    targetType: 'enemy',
    element: 'fire',
    power: 310,
    desc: 'Explosão de fogo termonuclear suprema com dano ígneo devastador.'
  },

  // === MAGIAS DE EFEITO (Ponto Cinza) - Buffs em aliados ou Debuffs PUROS sem dano em inimigos ===
  escudo: {
    id: 'escudo',
    name: 'Escudo',
    category: 'Efeito',
    cost: 12,
    price: 120,
    requiredLevel: 2,
    targetType: 'ally',
    effectType: 'shield',
    desc: 'Envolve o aliado com Escudo por 2 turnos, reduzindo o dano recebido em 65%.'
  },
  veneno: {
    id: 'veneno',
    name: 'Bio Veneno',
    category: 'Efeito',
    cost: 10,
    price: 100,
    requiredLevel: 2,
    targetType: 'enemy',
    effectType: 'poison',
    element: 'poison',
    desc: 'Infecta o alvo com veneno que drena 5% do HP por turno.'
  },
  cegueira: {
    id: 'cegueira',
    name: 'Cegueira',
    category: 'Efeito',
    cost: 10,
    price: 100,
    requiredLevel: 3,
    targetType: 'enemy',
    effectType: 'blind',
    desc: 'Ofusca a visão do alvo dando 40% de chance de errar golpes e magias.'
  },
  furia: {
    id: 'furia',
    name: 'Fúria',
    category: 'Efeito',
    cost: 14,
    price: 130,
    requiredLevel: 4,
    targetType: 'ally',
    effectType: 'buff_atk',
    desc: 'Energiza o aliado aumentando em 25% o Poder de Batalha por 3 turnos.'
  },
  sono: {
    id: 'sono',
    name: 'Sono',
    category: 'Efeito',
    cost: 15,
    price: 140,
    requiredLevel: 4,
    targetType: 'enemy',
    effectType: 'sleep',
    desc: 'Faz o alvo dormir por 2 turnos ou até sofrer qualquer dano direto.'
  },
  lentidao: {
    id: 'lentidao',
    name: 'Lentidão',
    category: 'Efeito',
    cost: 12,
    price: 110,
    requiredLevel: 5,
    targetType: 'enemy',
    effectType: 'slow',
    desc: 'Reduz em 30% a Velocidade e em 1 o movimento do alvo por 3 turnos.'
  },
  desarmar: {
    id: 'desarmar',
    name: 'Desarmar',
    category: 'Efeito',
    cost: 12,
    price: 120,
    requiredLevel: 5,
    targetType: 'enemy',
    effectType: 'break_def',
    desc: 'Quebra a postura reduzindo a Defesa do alvo em 25% por 3 turnos.'
  },
  pressa: {
    id: 'pressa',
    name: 'Pressa',
    category: 'Efeito',
    cost: 16,
    price: 150,
    requiredLevel: 6,
    targetType: 'ally',
    effectType: 'haste',
    desc: 'Aumenta a Velocidade em 30% e o Movimento em 1 por 3 turnos.'
  },
  geada: {
    id: 'geada',
    name: 'Geada',
    category: 'Efeito',
    cost: 14,
    price: 130,
    requiredLevel: 7,
    targetType: 'enemy',
    effectType: 'freeze',
    element: 'ice',
    desc: 'Congela o alvo por 1 turno e aplica Lentidão ao derreter.'
  },
  silencio: {
    id: 'silencio',
    name: 'Silêncio',
    category: 'Efeito',
    cost: 12,
    price: 120,
    requiredLevel: 7,
    targetType: 'enemy',
    effectType: 'silence',
    desc: 'Impede o inimigo de conjurar magias e técnicas por 3 turnos.'
  }
};

// Mapeamento de evolucao de classes
export const CLASS_PROMOTIONS: Record<string, string> = {
  'Guerreiro': 'Cavaleiro',
  'Ladrao': 'Ninja',
  'Monge': 'Mestre',
  'Mago Branco': 'Mago Branco Superior',
  'Mago Negro': 'Mago Negro Superior',
  'Mago Vermelho': 'Mago Vermelho Superior',
  // Retrocompatibilidade
  'Cavalheiro': 'Cavaleiro',
  'Arqueiro': 'Ninja',
  'Lutador': 'Mestre',
  'Alquimista': 'Mago Vermelho Superior',
  'Mago': 'Mago Negro Superior',
  'Inventor': 'Ninja'
};

export const getSpellByIdOrName = (identifier: string): SpellDefinition | undefined => {
  const trimmed = stripAccents(identifier).trim();
  const norm = trimmed.toLowerCase().replace(/[\s_]/g, '');
  if (trimmed === 'Trovao') return SPELLS_CATALOG['trovao_2'];
  if (SPELLS_CATALOG[identifier]) return SPELLS_CATALOG[identifier];

  // Aliases and renames
  if (norm === 'fogo' || norm === 'brasa') return SPELLS_CATALOG['fogo'];
  if (norm === 'fogo2' || norm === 'incendio') return SPELLS_CATALOG['fogo_2'];
  if (norm === 'gelo2' || norm === 'nevasca') return SPELLS_CATALOG['gelo_2'];
  if (norm === 'trovaoda' || norm === 'trovoada' || norm === 'trovao1' || norm === 'trovao') return SPELLS_CATALOG['trovao'];
  if (norm === 'trovao2') return SPELLS_CATALOG['trovao_2'];
  if (norm === 'remedio' || norm === 'antidoto' || norm === 'antidotomagico') return SPELLS_CATALOG['antidoto_magico'];

  return Object.values(SPELLS_CATALOG).find(s => {
    const sId = normKey(s.id).replace(/[\s_]/g, '');
    const sName = normKey(s.name).replace(/[\s_]/g, '');
    return sId === norm || sName === norm;
  });
};

export const heroHasSpell = (spellList: string[] | undefined, targetSpellIdOrName: string): boolean => {
  if (!spellList || spellList.length === 0) return false;
  const targetSpell = getSpellByIdOrName(targetSpellIdOrName);
  const targetNorm = normKey(targetSpellIdOrName).replace(/[\s_]/g, '');
  return spellList.some(entry => {
    const resolved = getSpellByIdOrName(entry);
    if (targetSpell && resolved) {
      return resolved.id === targetSpell.id;
    }
    return normKey(entry).replace(/[\s_]/g, '') === targetNorm;
  });
};

// Verifica se um heroi pode aprender/equipar uma magia de acordo com sua classe, nivel e evolucao
export const canHeroLearnSpell = (
  heroClass: string,
  spellId: string,
  heroLevel?: number
): { allowed: boolean; reason?: string; requiredLevel: number } => {
  const normSpell = normKey(spellId).replace(/[\s_]/g, '');
  const spell = getSpellByIdOrName(spellId);
  const reqLevel = spell?.requiredLevel || 1;

  // -1. Lifye nao usa magia - apenas ferramentas, submetralhadoras e raios
  if ((heroClass || '').toLowerCase().includes('lifye')) {
    return {
      allowed: false,
      reason: 'Lifye não utiliza magia - apenas suas ferramentas',
      requiredLevel: reqLevel
    };
  }

  // 0. Validacao de nivel
  if (heroLevel !== undefined && heroLevel < reqLevel) {
    return {
      allowed: false,
      reason: `Nível insuficiente - Requer Nível ${reqLevel}`,
      requiredLevel: reqLevel
    };
  }

  // 1. Magia Suprema Branca: Fade
  if (normSpell === 'fade') {
    if (heroClass === 'Mago Branco Superior') return { allowed: true, requiredLevel: reqLevel };
    return { allowed: false, reason: 'Exclusivo para Mago Branco Superior', requiredLevel: reqLevel };
  }

  // 2. Magia Suprema Negra: Flare
  if (normSpell === 'flare') {
    if (heroClass === 'Mago Negro Superior') return { allowed: true, requiredLevel: reqLevel };
    return { allowed: false, reason: 'Exclusivo para Mago Negro Superior', requiredLevel: reqLevel };
  }

  // 3. Monge e Mestre: Luta desarmada pura, foco em vigor marcial
  if (heroClass === 'Monge' || heroClass === 'Mestre') {
    return { allowed: false, reason: 'Monges e Mestres não utilizam tomos mágicos', requiredLevel: reqLevel };
  }

  // 4. Guerreiro base: Tanque fisico puro, nao usa magia ate evoluir
  if (heroClass === 'Guerreiro') {
    return { allowed: false, reason: 'Guerreiro precisa evoluir para Cavaleiro para usar magia', requiredLevel: reqLevel };
  }

  // 5. Cavaleiro (Guerreiro evoluido): Magias brancas basicas e magias de ataque basicas (Brasa, Gelo, Trovoada)
  if (heroClass === 'Cavaleiro' || heroClass === 'Cavalheiro') {
    const resolvedId = spell?.id || normSpell;
    const allowedSpellIds = ['cura', 'antidoto_magico', 'escudo', 'fogo', 'gelo', 'trovao'];
    const allowedAliases = ['cura', 'antidoto_magico', 'antidotomagico', 'remedio', 'escudo', 'fogo', 'brasa', 'gelo', 'trovoada'];
    if (allowedSpellIds.includes(resolvedId) || (!spell && allowedAliases.includes(normSpell))) {
      return { allowed: true, requiredLevel: reqLevel };
    }
    return { allowed: false, reason: 'Cavaleiro domina apenas magias brancas e de ataque básicas', requiredLevel: reqLevel };
  }

  // 6. Ladrao base: Agilidade e fuga, sem magia
  if (heroClass === 'Ladrao') {
    return { allowed: false, reason: 'Ladrão precisa evoluir para Ninja para usar magia', requiredLevel: reqLevel };
  }

  // 7. Ninja (Ladrao evoluido): Magias brancas e negras de nivel basico e intermediario
  if (heroClass === 'Ninja' || heroClass === 'Arqueiro') {
    const allowedSpells = [
      'fogo', 'brasa', 'gelo', 'trovao', 'trovoada', 'cura', 'antidoto_magico',
      'antidotomagico', 'remedio', 'pressa', 'escudo', 'lentidao', 'veneno', 'bioveneno'
    ];
    if (allowedSpells.includes(normSpell)) return { allowed: true, requiredLevel: reqLevel };
    return { allowed: false, reason: 'Ninja usa apenas magias de nível básico e intermediário', requiredLevel: reqLevel };
  }

  // 8. Mago Branco e Mago Branco Superior: Especialistas em Cura e Suporte
  if (heroClass === 'Mago Branco' || heroClass === 'Mago Branco Superior') {
    if (spell && (spell.category === 'Cura' || spell.category === 'Efeito')) {
      return { allowed: true, requiredLevel: reqLevel };
    }
    return { allowed: false, reason: 'Mago Branco utiliza apenas magias de Cura e Efeito', requiredLevel: reqLevel };
  }

  // 9. Mago Negro e Mago Negro Superior: Especialistas em Ataque e Debuffs
  if (heroClass === 'Mago Negro' || heroClass === 'Mago Negro Superior') {
    if (spell && (spell.category === 'Ataque' || spell.category === 'Efeito')) {
      return { allowed: true, requiredLevel: reqLevel };
    }
    return { allowed: false, reason: 'Mago Negro utiliza magias de Ataque e Debuffs', requiredLevel: reqLevel };
  }

  // 10. Mago Vermelho: Aprende magias brancas e negras basicas e intermediarias
  if (heroClass === 'Mago Vermelho') {
    const forbiddenHighLevel = ['curaga', 'vida', 'cometa', 'fogo_2', 'gelo_2', 'trovao_2', 'incendio', 'nevasca', 'fade', 'flare', 'milagre'];
    if (forbiddenHighLevel.includes(normSpell)) {
      return { allowed: false, reason: 'Mago Vermelho não domina magias de nível avançado', requiredLevel: reqLevel };
    }
    return { allowed: true, requiredLevel: reqLevel };
  }

  // 11. Mago Vermelho Superior: Melhora o dominio de magias avancadas (exceto supremas)
  if (heroClass === 'Mago Vermelho Superior' || heroClass === 'Alquimista') {
    if (normSpell === 'fade' || normSpell === 'flare') {
      return { allowed: false, reason: 'Magias supremas são exclusivas de Magos puros Superiores', requiredLevel: reqLevel };
    }
    return { allowed: true, requiredLevel: reqLevel };
  }

  // Classes genericas
  return { allowed: true, requiredLevel: reqLevel };
};

// Funcao auxiliar para obter a representacao visual do ponto conforme o tipo:
// Cura: ponto branco
// Ataque: ponto preto
// Efeito: ponto cinza
export const getMagicDotBadge = (category: MagicCategory) => {
  if (category === 'Cura') {
    return {
      dotSymbol: '○',
      dotColorClass: 'text-white drop-shadow-[0_0_2px_#ffffff]',
      label: 'Cura',
      badgeClass: 'bg-white/20 text-white border-white/60'
    };
  }
  if (category === 'Ataque') {
    return {
      dotSymbol: '●',
      dotColorClass: 'text-slate-900 drop-shadow-[0_0_1px_#ffffff]',
      label: 'Ataque',
      badgeClass: 'bg-red-950/60 text-red-300 border-red-500/50'
    };
  }
  // Efeito
  return {
    dotSymbol: '•',
    dotColorClass: 'text-slate-400 drop-shadow-[0_0_1px_#000000]',
    label: 'Efeito',
    badgeClass: 'bg-slate-800 text-slate-300 border-slate-500'
  };
};

// Determina se a classe usa magia:
// Mago Branco, Mago Negro, Mago Vermelho e suas evolucoes superiores
// Cavaleiro e Ninja apos evolucao na Cidadela dos Desafios
// Guerreiro, Ladrao, Monge e Mestre nao usam magias
export const doesClassUseMagic = (heroClass?: string): boolean => {
  if (!heroClass) return false;
  const c = heroClass.trim();
  if (c.toLowerCase().includes('lifye')) return false;
  if (c.includes('Mago') || c === 'Alquimista') return true;
  if (c === 'Cavaleiro' || c === 'Cavalheiro' || c === 'Ninja' || c === 'Arqueiro') return true;
  return false;
};

// Determina se o heroi pode utilizar magias e exibir a barra de MP
export const canHeroUseMagic = (hero?: { heroClass?: string; magics?: string[]; skills?: string[] } | null): boolean => {
  if (!hero) return false;
  if ((hero.heroClass || '').toLowerCase().includes('lifye')) return false;
  if (doesClassUseMagic(hero.heroClass)) return true;
  if (Array.isArray(hero.magics) && hero.magics.length > 0) return true;
  return false;
};

// Determina o nivel minimo para desbloquear tecnicas ou ferramentas da classe
export const getHeroMinTechniqueLevel = (heroClass?: string): number => {
  const c = (heroClass || '').trim();
  if (c === 'Lifye' || c === 'Lifye Despertada') return 1;
  return 3;
};

// Limite maximo canonico de SP da barra de tecnicas (padrao 100)
export const getHeroMaxSp = (hero?: { heroClass?: string; level?: number; stats?: { maxSp?: number } } | null): number => {
  const cls = (hero?.heroClass || '').trim();
  if (cls === 'Lifye' || cls === 'Lifye Despertada') {
    return Math.max(100, hero?.stats?.maxSp || 100);
  }
  if (hero?.stats && typeof hero.stats.maxSp === 'number' && hero.stats.maxSp > 0) {
    return hero.stats.maxSp;
  }
  return 100;
};

// Determina se o heroi pode utilizar tecnicas e exibir a barra de SP
export const canHeroUseTechniques = (hero?: { heroClass?: string; level?: number } | null): boolean => {
  return !!hero;
};

// Debuffs que permanecem fora das batalhas ate serem curados no mapa/menu/estalagem
export const FIELD_PERSISTENT_DEBUFF_TYPES = ['poison', 'blind', 'freeze', 'burn', 'silence', 'slow'] as const;
export type FieldDebuffType = (typeof FIELD_PERSISTENT_DEBUFF_TYPES)[number];

export interface DebuffEntry {
  type: string;
  duration: number;
  value?: number;
  extraValue?: number;
}

export const filterFieldPersistentDebuffs = (debuffs?: DebuffEntry[] | null): DebuffEntry[] => {
  if (!Array.isArray(debuffs) || debuffs.length === 0) return [];
  const byType = new Map<string, DebuffEntry>();
  for (const d of debuffs) {
    if (!d || d.duration <= 0) continue;
    if (!(FIELD_PERSISTENT_DEBUFF_TYPES as readonly string[]).includes(d.type)) continue;
    const prev = byType.get(d.type);
    if (!prev || d.duration > prev.duration) {
      byType.set(d.type, { ...d });
    }
  }
  return Array.from(byType.values());
};

export const DEBUFF_DISPLAY_INFO: Record<
  FieldDebuffType,
  { label: string; shortLabel: string; badgeClass: string; desc: string }
> = {
  poison: {
    label: 'Veneno',
    shortLabel: 'VEN',
    badgeClass: 'bg-purple-950/90 border-purple-400 text-purple-200',
    desc: 'Fica zonzo e sofre dano por turno em combate'
  },
  blind: {
    label: 'Cegueira',
    shortLabel: 'CEG',
    badgeClass: 'bg-zinc-900/95 border-zinc-400 text-zinc-200',
    desc: 'Visão ofuscada com chance de errar golpes'
  },
  freeze: {
    label: 'Congelado',
    shortLabel: 'GEL',
    badgeClass: 'bg-sky-950/90 border-cyan-300 text-cyan-200',
    desc: 'Preso no gelo e empurrado até descongelar'
  },
  burn: {
    label: 'Queimado',
    shortLabel: 'FGO',
    badgeClass: 'bg-red-950/90 border-orange-400 text-orange-200',
    desc: 'Em chamas sofrendo dano por turno em combate'
  },
  silence: {
    label: 'Silêncio',
    shortLabel: 'SIL',
    badgeClass: 'bg-amber-950/90 border-yellow-400 text-yellow-200',
    desc: 'Impedido de conjurar magias e técnicas'
  },
  slow: {
    label: 'Lentidão',
    shortLabel: 'LEN',
    badgeClass: 'bg-blue-950/90 border-sky-400 text-sky-200',
    desc: 'Velocidade reduzida pela bola de ferro na perna'
  }
};


