import { Weapon, Item } from '../types';
import { normKey } from '../utils/textFormat';

export const WEAPONS: Record<string, Weapon> = {
  espada_madeira: { id: 'w0', name: 'Espada de Madeira', type: 'espada', range: 1, damage: 8 },
  espada: { id: 'w1', name: 'Espada Longa', type: 'espada', range: 1, damage: 16 },
  espada_ferro: { id: 'w1_ferro', name: 'Espada de Ferro', type: 'espada', range: 1, damage: 20 },
  espada_aco: { id: 'w1b', name: 'Espada de Aço', type: 'espada', range: 1, damage: 34 },
  espada_flamejante: { id: 'w1c', name: 'Espada Flamejante', type: 'espada', range: 1, damage: 56 },
  excalibur: { id: 'w_excalibur', name: 'Excalibur Sagrada', type: 'espada', range: 1, damage: 76 },
  masamune: { id: 'w_masamune', name: 'Masamune Lendária', type: 'espada', range: 1, damage: 86 },
  arco: { id: 'w2', name: 'Varinha Rúnica', type: 'cajado', range: 3, damage: 12, magPwr: 14, magDef: 8, aoe: true, desc: 'Varinha gravada com runas que amplia o poder mágico dos conjuradores' },
  arco_longo: { id: 'w2b', name: 'Cajado Cristalino', type: 'cajado', range: 4, damage: 18, magPwr: 22, magDef: 14, mBlock: 6, aoe: true, desc: 'Cajado de cristal puro para magos de ataque e cura' },
  arco_elfico: { id: 'w2_elfico', name: 'Cetro Élfico Arcano', type: 'cajado', range: 4, damage: 26, magPwr: 30, magDef: 18, mBlock: 8, aoe: true, desc: 'Cetro ancestral dos sábios de Gaia que eleva feitiços ao máximo' },
  arco_celestial: { id: 'w2c', name: 'Grimório Celestial', type: 'cajado', range: 4, damage: 34, magPwr: 42, magDef: 24, mBlock: 12, aoe: true, desc: 'Tomo estelar supremo forjado para arquimagos' },
  cajado: { id: 'w3', name: 'Cajado Mágico', type: 'cajado', range: 2, damage: 10, magPwr: 12, magDef: 6, aoe: true, desc: 'Cajado clássico de madeira encantada para magos' },
  cajado_aprendiz: { id: 'w3_aprendiz', name: 'Cajado de Aprendiz', type: 'cajado', range: 2, damage: 14, magPwr: 16, magDef: 10, aoe: true, desc: 'Cajado equilibrado para magos em treinamento' },
  cajado_anciao: { id: 'w3b', name: 'Cajado do Ancião', type: 'cajado', range: 3, damage: 20, magPwr: 24, magDef: 16, mBlock: 8, aoe: true, desc: 'Cajado cerimonial que fortalece cura e magia negra' },
  cajado_arcano: { id: 'w3c', name: 'Cajado Arcano', type: 'cajado', range: 3, damage: 28, magPwr: 32, magDef: 20, mBlock: 10, aoe: true, desc: 'Cajado de alto poder arcano para magos veteranos' },
  luva_ferro: { id: 'w_luva', name: 'Luvas de Ferro', type: 'espada', range: 1, damage: 28 },
  chave_inglesa: { id: 'w_chave', name: 'Cetro Rúnico do Sábio', type: 'cajado', range: 2, damage: 18, magPwr: 20, magDef: 12, mBlock: 5, aoe: true, desc: 'Cetro místico que canaliza energia arcana para magos' },
  tridente_sagrado: { id: 'w4', name: 'Tridente Sagrado', type: 'lanca', range: 2, damage: 58 },
};

export const ITEMS: Record<string, Item> = {
  pocao: { 
    id: 'i1', 
    name: 'Poção', 
    heal: 50, 
    count: 0, 
    price: 10, 
    desc: 'Gosto amargo de grama macerada com água de poça. Fecha cortes na hora e ninguém sabe a ciência por trás. Restaura 50 HP' 
  },
  hi_pocao: { 
    id: 'i2', 
    name: 'Hi-Poção', 
    heal: 150, 
    count: 0, 
    price: 30, 
    desc: 'A mesma poção de sempre, só que com corante azul e cobrada pelo triplo do preço pelos comerciantes. Restaura 150 HP' 
  },
  super_pocao: { 
    id: 'i2b', 
    name: 'Super Poção', 
    heal: 250, 
    count: 0, 
    price: 60, 
    desc: 'Xarope espesso que desce queimando. Cura feridas graves enquanto faz o guerreiro questionar suas escolhas de vida. Restaura 250 HP' 
  },
  eter: { 
    id: 'i3', 
    name: 'Éter', 
    heal: 0, 
    mpHeal: 35, 
    count: 0, 
    price: 25, 
    desc: 'Destilado azulado com cheiro suspeito de álcool de farmácia. Reabastece o suco cósmico do cérebro para conjurar mais foguinho. Restaura 35 MP' 
  },
  elixir: { 
    id: 'i4', 
    name: 'Elixir', 
    heal: 200, 
    mpHeal: 60, 
    count: 0, 
    price: 75, 
    desc: 'Bebida lendária que todo aventureiro jura guardar para o chefe final e termina o jogo inteiro sem coragem de usar. Restaura 200 HP e 60 MP' 
  },
  antidoto: { 
    id: 'i5', 
    name: 'Antidoto', 
    heal: 0, 
    curesDebuffs: ['poison'], 
    count: 0, 
    price: 20, 
    desc: 'Frasco de ervas concentradas que neutraliza toxinas. Cura apenas Veneno de um aliado' 
  },
  colirio: {
    id: 'i_colirio',
    name: 'Colirio',
    heal: 0,
    curesDebuffs: ['blind'],
    count: 0,
    price: 20,
    desc: 'Gotas cristalinas para limpar os olhos turvos no calor da luta. Cura apenas Cegueira de um aliado'
  },
  fosforo: {
    id: 'i_fosforo',
    name: 'Fosforo',
    heal: 0,
    curesDebuffs: ['freeze'],
    count: 0,
    price: 25,
    desc: 'Chama rapida que derrete o gelo ao redor do corpo sem ferir a pele. Cura apenas Congelamento de um aliado'
  },
  colutorio: {
    id: 'i_colutorio',
    name: 'Colutorio',
    heal: 0,
    curesDebuffs: ['silence'],
    count: 0,
    price: 25,
    desc: 'Elixir refrescante que destrava a garganta dos conjuradores. Cura apenas Silencio de um aliado'
  },
  serra: {
    id: 'i_serra',
    name: 'Serra',
    heal: 0,
    curesDebuffs: ['slow'],
    count: 0,
    price: 25,
    desc: 'Lamina dentada usada para cortar amarras e pesos nos pes. Remove apenas Lentidao de um aliado'
  },
  agua_engarrafada: {
    id: 'i_agua_engarrafada',
    name: 'Agua Engarrafada',
    heal: 35,
    curesDebuffs: ['burn'],
    count: 0,
    price: 30,
    desc: 'Agua pura e fresca que apaga chamas no corpo. Cura Queimadura e restaura 35 HP'
  },
  panaceia: {
    id: 'i_panaceia',
    name: 'Panacéia Pura',
    heal: 120,
    cureAllDebuffs: true,
    count: 0,
    price: 85,
    desc: 'Tonicagem élfica completa que purifica estados negativos dentro ou fora da batalha, exceto Desarmar. Restaura 120 HP'
  },
  fenix: { 
    id: 'i6', 
    name: 'Pluma de Fênix', 
    heal: 100, 
    mpHeal: 30, 
    revive: true, 
    count: 0, 
    price: 100, 
    desc: 'Pena arrancada de uma ave lendária que, por algum motivo misterioso, acorda gente desmaiada após levar um meteoro na cabeça. Revive com 100 HP' 
  },
  restauracao_maxima: {
    id: 'i_restauracao_maxima',
    name: 'Restauração Máxima',
    heal: 0,
    mpHeal: 0,
    healPercent: 100,
    mpHealPercent: 100,
    cureAllDebuffs: true,
    count: 0,
    price: 650,
    desc: 'Elixir supremo de pureza absoluta. Restaura 100 por cento de HP e MP e cura debuffs curaveis de um aliado'
  },
  fenix_maximizada: {
    id: 'i_fenix_maximizada',
    name: 'Pluma de Fênix Maximizada',
    heal: 0,
    healPercent: 100,
    revive: true,
    count: 0,
    price: 500,
    desc: 'Pena dourada incandescente da ave imortal. Revive um aliado caído com 100 por cento de HP'
  },
  // ITENS E FERRAMENTAS EXCLUSIVAS POR CIDADE
  estandarte_cornelia: { 
    id: 'i_estandarte', 
    name: 'Estandarte Real de Cornélia', 
    heal: 40, 
    buffAtk: 25, 
    buffDef: 25, 
    isBattleTool: true, 
    cityOrigin: 'Cornelia', 
    count: 0, 
    price: 180, 
    desc: 'Pedaço de pano da nobreza de Cornélia. Lembra o grupo pelo que está lutando, embora nenhum nobre tenha saído do castelo. Cura 40 HP e aumenta ATK e DEF em 25%' 
  },
  tonico_real: { 
    id: 'i_tonico_real', 
    name: 'Tônico Revitalizante Real', 
    heal: 120, 
    spHeal: 35, 
    cityOrigin: 'Cornelia', 
    count: 0, 
    price: 65, 
    desc: 'Bebida energética refinada da corte com gosto de uva passa. Enche a barra de ação para o próximo golpe acrobático. Restaura 120 HP e 35 SP' 
  },
  bomba_pirata: { 
    id: 'i_bomba_pirata', 
    name: 'Bomba Vulcânica de Pólvora', 
    heal: 0, 
    damageAll: 65, 
    isBattleTool: true, 
    cityOrigin: 'Pravoca', 
    count: 0, 
    price: 200, 
    desc: 'Barrilzinho explosivo contrabandeado do porto. Pavio curto, perigo iminente e fumaça preta tossida por todo mundo. 65 de dano em combate' 
  },
  rum_marujo: { 
    id: 'i_rum_marujo', 
    name: 'Elixir das Brasas', 
    heal: 80, 
    spHeal: 50, 
    cityOrigin: 'Pravoca', 
    count: 0, 
    price: 70, 
    desc: 'Mistura pesada de rum pirata e graxa de forja. Tão forte que te faz esquecer o cansaço na marra. Restaura 80 HP e 50 SP' 
  },
  orbe_gaia: { 
    id: 'i_orbe_gaia', 
    name: 'Orbe Gravitacional Celestial', 
    heal: 0, 
    mpHeal: 40, 
    damageAll: 130, 
    isBattleTool: true, 
    cityOrigin: 'Gaia', 
    count: 0, 
    price: 350, 
    desc: 'Esfera flutuante élfica cheia de purpurina celestial. Pesa mais que o ego do mago e distorce o espaço. Causa 130 de dano e restaura 40 MP' 
  },
  nectar_estrelas: { 
    id: 'i_nectar_estrelas', 
    name: 'Néctar das Estrelas', 
    heal: 350, 
    mpHeal: 120, 
    cityOrigin: 'Gaia', 
    count: 0, 
    price: 280, 
    desc: 'Gotas de poeira cósmica engarrafadas pelos elfos das alturas. Sabor de vitória divina com preço abusivo. Restaura 350 HP e 120 MP' 
  },
};

const inferDebuffsFromNormalizedName = (nNorm: string): Item['curesDebuffs'] | undefined => {
  if (nNorm.includes('antidoto')) return ['poison'];
  if (nNorm.includes('colirio')) return ['blind'];
  if (nNorm.includes('fosforo')) return ['freeze'];
  if (nNorm.includes('colutorio')) return ['silence'];
  if (nNorm.includes('serra')) return ['slow'];
  if (nNorm.includes('agua engarrafada')) return ['burn'];
  return undefined;
};

// Helper para normalizar itens e garantir integridade de propriedades
export const normalizeItem = (item?: Partial<Item> | null): Item => {
  if (!item) {
    return { ...ITEMS.pocao, count: 0 };
  }
  const itemNorm = normKey(item.name);
  const resolvedAliasKey = itemNorm === 'erva antidoto' ? 'antidoto' : undefined;
  const templateKey = resolvedAliasKey || Object.keys(ITEMS).find(k => 
    ITEMS[k].id === item.id || 
    normKey(ITEMS[k].name) === itemNorm ||
    k === item.id
  );
  const base = templateKey ? ITEMS[templateKey] : null;

  const id = base?.id || item.id || 'i1';
  const name = base?.name || item.name || 'Item Desconhecido';
  const nNorm = normKey(name);
  const price = base?.price ?? item.price ?? 10;
  const count = item.count ?? 1;
  const desc = base?.desc || item.desc || 'Item util na jornada';
  const heal = base ? base.heal : (item.heal ?? (nNorm.includes('pocao') ? (nNorm.includes('super') ? 250 : nNorm.includes('hi') ? 150 : 50) : 0));
  const mpHeal = base?.mpHeal ?? item.mpHeal ?? (nNorm.includes('eter') || id === 'i3' ? 35 : (id === 'i4' || nNorm.includes('elixir') ? 60 : 0));
  const healPercent = base?.healPercent ?? item.healPercent ?? ((id === 'i_restauracao_maxima' || id === 'i_fenix_maximizada' || nNorm.includes('restauracao maxima') || nNorm.includes('fenix maximizada')) ? 100 : undefined);
  const mpHealPercent = base?.mpHealPercent ?? item.mpHealPercent ?? ((id === 'i_restauracao_maxima' || nNorm.includes('restauracao maxima')) ? 100 : undefined);
  const spHeal = base?.spHeal ?? item.spHeal ?? 0;
  const revive = base?.revive ?? item.revive ?? (id === 'i6' || id === 'i_fenix_maximizada' || nNorm.includes('fenix') || false);
  const cureAllDebuffs = base
    ? Boolean(base.cureAllDebuffs)
    : (Boolean(item.cureAllDebuffs) || id === 'i_panaceia' || id === 'i_restauracao_maxima' || nNorm.includes('panaceia'));
  const curesDebuffs = base
    ? (base.curesDebuffs ? [...base.curesDebuffs] : undefined)
    : (item.curesDebuffs ? [...item.curesDebuffs] : inferDebuffsFromNormalizedName(nNorm));
  const damageAll = base?.damageAll ?? item.damageAll;
  const buffAtk = base?.buffAtk ?? item.buffAtk;
  const buffDef = base?.buffDef ?? item.buffDef;
  const isBattleTool = base?.isBattleTool ?? item.isBattleTool;
  const cityOrigin = base?.cityOrigin ?? item.cityOrigin;

  return {
    id,
    name,
    heal,
    mpHeal,
    healPercent,
    mpHealPercent,
    spHeal,
    revive,
    cureAllDebuffs,
    curesDebuffs,
    damageAll,
    buffAtk,
    buffDef,
    isBattleTool,
    cityOrigin,
    count,
    price,
    desc
  };
};

export const CURABLE_DEBUFF_TYPES = ['poison', 'blind', 'freeze', 'silence', 'slow', 'burn'] as const;
export type CurableDebuffType = (typeof CURABLE_DEBUFF_TYPES)[number];

export const getItemCurableDebuffs = (item?: Partial<Item> | null): CurableDebuffType[] => {
  if (!item) return [];
  const norm = normKey(item.name);
  if (
    item.cureAllDebuffs ||
    item.id === 'i_panaceia' ||
    item.id === 'i_restauracao_maxima' ||
    norm.includes('panaceia') ||
    norm.includes('restauracao maxima')
  ) {
    return [...CURABLE_DEBUFF_TYPES];
  }
  if (Array.isArray(item.curesDebuffs) && item.curesDebuffs.length > 0) {
    return item.curesDebuffs.filter((t): t is CurableDebuffType =>
      (CURABLE_DEBUFF_TYPES as readonly string[]).includes(t)
    );
  }
  if (item.id === 'i5' || norm.includes('antidoto')) return ['poison'];
  if (item.id === 'i_colirio' || norm.includes('colirio')) return ['blind'];
  if (item.id === 'i_fosforo' || norm.includes('fosforo')) return ['freeze'];
  if (item.id === 'i_colutorio' || norm.includes('colutorio')) return ['silence'];
  if (item.id === 'i_serra' || norm.includes('serra')) return ['slow'];
  if (item.id === 'i_agua_engarrafada' || norm.includes('agua engarrafada')) return ['burn'];
  return [];
};

export const getItemCureLabel = (item?: Partial<Item> | null): string | null => {
  const types = getItemCurableDebuffs(item);
  if (types.length === 0) return null;
  if (types.length >= CURABLE_DEBUFF_TYPES.length) return 'Cura todos os debuffs';
  const labels: Record<CurableDebuffType, string> = {
    poison: 'Cura Veneno',
    blind: 'Cura Cegueira',
    freeze: 'Cura Congelamento',
    silence: 'Cura Silencio',
    slow: 'Remove Lentidao',
    burn: 'Cura Queimadura',
  };
  return types.map(t => labels[t] || t).join(', ');
};
