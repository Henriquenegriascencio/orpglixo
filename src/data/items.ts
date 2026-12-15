import { Weapon, Item } from '../types';

export const WEAPONS: Record<string, Weapon> = {
  espada_madeira: { id: 'w0', name: 'Espada de Madeira', type: 'espada', range: 1, damage: 8 },
  espada: { id: 'w1', name: 'Espada Longa', type: 'espada', range: 1, damage: 16 },
  espada_ferro: { id: 'w1_ferro', name: 'Espada de Ferro', type: 'espada', range: 1, damage: 20 },
  espada_aco: { id: 'w1b', name: 'Espada de Aco', type: 'espada', range: 1, damage: 34 },
  espada_flamejante: { id: 'w1c', name: 'Espada Flamejante', type: 'espada', range: 1, damage: 56 },
  excalibur: { id: 'w_excalibur', name: 'Excalibur Sagrada', type: 'espada', range: 1, damage: 76 },
  masamune: { id: 'w_masamune', name: 'Masamune Lendaria', type: 'espada', range: 1, damage: 86 },
  arco: { id: 'w2', name: 'Varinha Runica', type: 'cajado', range: 3, damage: 12, magPwr: 14, magDef: 8, aoe: true, desc: 'Varinha gravada com runas que amplia o poder magico dos conjuradores' },
  arco_longo: { id: 'w2b', name: 'Cajado Cristalino', type: 'cajado', range: 4, damage: 18, magPwr: 22, magDef: 14, mBlock: 6, aoe: true, desc: 'Cajado de cristal puro para magos de ataque e cura' },
  arco_elfico: { id: 'w2_elfico', name: 'Cetro Elfico Arcano', type: 'cajado', range: 4, damage: 26, magPwr: 30, magDef: 18, mBlock: 8, aoe: true, desc: 'Cetro ancestral dos sabios de Gaia que eleva feiticos ao maximo' },
  arco_celestial: { id: 'w2c', name: 'Grimorio Celestial', type: 'cajado', range: 4, damage: 34, magPwr: 42, magDef: 24, mBlock: 12, aoe: true, desc: 'Tomo estelar supremo forjado para arquimagos' },
  cajado: { id: 'w3', name: 'Cajado Magico', type: 'cajado', range: 2, damage: 10, magPwr: 12, magDef: 6, aoe: true, desc: 'Cajado classico de madeira encantada para magos' },
  cajado_aprendiz: { id: 'w3_aprendiz', name: 'Cajado de Aprendiz', type: 'cajado', range: 2, damage: 14, magPwr: 16, magDef: 10, aoe: true, desc: 'Cajado equilibrado para magos em treinamento' },
  cajado_anciao: { id: 'w3b', name: 'Cajado do Anciao', type: 'cajado', range: 3, damage: 20, magPwr: 24, magDef: 16, mBlock: 8, aoe: true, desc: 'Cajado cerimonial que fortalece cura e magia negra' },
  cajado_arcano: { id: 'w3c', name: 'Cajado Arcano', type: 'cajado', range: 3, damage: 28, magPwr: 32, magDef: 20, mBlock: 10, aoe: true, desc: 'Cajado de alto poder arcano para magos veteranos' },
  luva_ferro: { id: 'w_luva', name: 'Luvas de Ferro', type: 'espada', range: 1, damage: 28 },
  chave_inglesa: { id: 'w_chave', name: 'Cetro Runico do Sabio', type: 'cajado', range: 2, damage: 18, magPwr: 20, magDef: 12, mBlock: 5, aoe: true, desc: 'Cetro mistico que canaliza energia arcana para magos' },
  tridente_sagrado: { id: 'w4', name: 'Tridente Sagrado', type: 'lanca', range: 2, damage: 58 },
};

export const ITEMS: Record<string, Item> = {
  pocao: { 
    id: 'i1', 
    name: 'Pocao', 
    heal: 50, 
    count: 0, 
    price: 10, 
    desc: 'Gosto amargo de grama macerada com agua de poca. Fecha cortes na hora e ninguem sabe a ciencia por tras. Restaura 50 HP' 
  },
  hi_pocao: { 
    id: 'i2', 
    name: 'Hi-Pocao', 
    heal: 150, 
    count: 0, 
    price: 30, 
    desc: 'A mesma pocao de sempre so que com corante azul e cobrada pelo triplo do preco pelos comerciantes. Restaura 150 HP' 
  },
  super_pocao: { 
    id: 'i2b', 
    name: 'Super Pocao', 
    heal: 250, 
    count: 0, 
    price: 60, 
    desc: 'Xarope espesso que desce queimando. Cura feridas graves enquanto faz o guerreiro questionar suas escolhas de vida. Restaura 250 HP' 
  },
  eter: { 
    id: 'i3', 
    name: 'Eter', 
    heal: 0, 
    mpHeal: 35, 
    count: 0, 
    price: 25, 
    desc: 'Destilado azulado com cheiro suspeito de alcool de farmacia. Reabastece o suco cosmico do cerebro para conjurar mais foguinho. Restaura 35 MP' 
  },
  elixir: { 
    id: 'i4', 
    name: 'Elixir', 
    heal: 200, 
    mpHeal: 60, 
    count: 0, 
    price: 75, 
    desc: 'Bebida lendaria que todo aventureiro jura guardar para o chefe final e termina o jogo inteiro sem coragem de usar. Restaura 200 HP e 60 MP' 
  },
  antidoto: { 
    id: 'i5', 
    name: 'Erva Antidoto', 
    heal: 30, 
    cureAllDebuffs: true,
    count: 0, 
    price: 15, 
    desc: 'Erva purificadora que remove Veneno, Cegueira, Congelado, Queimado, Silencio e Lentidao. Restaura 30 HP e limpa todos os debuffs' 
  },
  panaceia: {
    id: 'i_panaceia',
    name: 'Panaceia Pura',
    heal: 120,
    cureAllDebuffs: true,
    count: 0,
    price: 85,
    desc: 'Tonicagem elfica completa que purifica qualquer estado negativo dentro ou fora da batalha. Restaura 120 HP e remove todos os debuffs'
  },
  fenix: { 
    id: 'i6', 
    name: 'Pluma de Fenix', 
    heal: 100, 
    mpHeal: 30, 
    revive: true, 
    count: 0, 
    price: 100, 
    desc: 'Pena arrancada de uma ave lendaria que por algum motivo misterioso acorda gente desmaiada apos levar um meteoro na cabeca. Revive com 100 HP' 
  },
  restauracao_maxima: {
    id: 'i_restauracao_maxima',
    name: 'Restauracao Maxima',
    heal: 0,
    mpHeal: 0,
    healPercent: 100,
    mpHealPercent: 100,
    cureAllDebuffs: true,
    count: 0,
    price: 650,
    desc: 'Elixir supremo de pureza absoluta. Restaura 100 por cento de HP e MP e cura todos os debuffs de um aliado'
  },
  fenix_maximizada: {
    id: 'i_fenix_maximizada',
    name: 'Pluma de Fenix Maximizada',
    heal: 0,
    healPercent: 100,
    revive: true,
    count: 0,
    price: 500,
    desc: 'Pena dourada incandescente da ave imortal. Revive um aliado caido com 100 por cento de HP'
  },
  // ITENS E FERRAMENTAS EXCLUSIVAS POR CIDADE
  estandarte_cornelia: { 
    id: 'i_estandarte', 
    name: 'Estandarte Real de Cornelia', 
    heal: 40, 
    buffAtk: 25, 
    buffDef: 25, 
    isBattleTool: true, 
    cityOrigin: 'Cornelia', 
    count: 0, 
    price: 180, 
    desc: 'Pedaco de pano da nobreza de Cornelia. Lembra o grupo pelo que esta lutando embora nenhum nobre tenha saido do castelo. Cura 40 HP e aumenta ATK e DEF em 25 por cento' 
  },
  tonico_real: { 
    id: 'i_tonico_real', 
    name: 'Tonico Revitalizante Real', 
    heal: 120, 
    spHeal: 35, 
    cityOrigin: 'Cornelia', 
    count: 0, 
    price: 65, 
    desc: 'Bebida energetica refinada da corte com gosto de uva passa. Enche a barra de acao para o proximo golpe acrobatico. Restaura 120 HP e 35 SP' 
  },
  bomba_pirata: { 
    id: 'i_bomba_pirata', 
    name: 'Bomba Vulcanica de Polvora', 
    heal: 0, 
    damageAll: 65, 
    isBattleTool: true, 
    cityOrigin: 'Pravoca', 
    count: 0, 
    price: 200, 
    desc: 'Barrilzinho explosivo contrabandeado do porto. Fio curto, perigo iminente e fumaca preta tossida por todo mundo. 65 de dano em combate' 
  },
  rum_marujo: { 
    id: 'i_rum_marujo', 
    name: 'Elixir das Brasas', 
    heal: 80, 
    spHeal: 50, 
    cityOrigin: 'Pravoca', 
    count: 0, 
    price: 70, 
    desc: 'Mistura pesada de rum pirata e graxa de forja. Tao forte que te faz esquecer o cansaco na marra. Restaura 80 HP e 50 SP' 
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
    desc: 'Esfera flutuante elfica cheia de purpurina celestial. Pesa mais que o ego do mago e distorce o espaco. Causa 130 de dano e restaura 40 MP' 
  },
  nectar_estrelas: { 
    id: 'i_nectar_estrelas', 
    name: 'Nectar das Estrelas', 
    heal: 350, 
    mpHeal: 120, 
    cityOrigin: 'Gaia', 
    count: 0, 
    price: 280, 
    desc: 'Gotas de poeira cosmica engarrafadas pelos elfos das alturas. Sabor de vitoria divina com preco abusivo. Restaura 350 HP e 120 MP' 
  },
};

// Helper para normalizar itens e garantir integridade de propriedades
export const normalizeItem = (item?: Partial<Item> | null): Item => {
  if (!item) {
    return { ...ITEMS.pocao, count: 0 };
  }
  const templateKey = Object.keys(ITEMS).find(k => 
    ITEMS[k].id === item.id || 
    ITEMS[k].name?.toLowerCase() === item.name?.toLowerCase() ||
    k === item.id
  );
  const base = templateKey ? ITEMS[templateKey] : null;

  const id = item.id || base?.id || 'i1';
  const name = item.name || base?.name || 'Item Desconhecido';
  const price = item.price ?? base?.price ?? 10;
  const count = item.count ?? 1;
  const desc = item.desc || base?.desc || 'Item util na jornada';
  const heal = item.heal ?? base?.heal ?? (name.toLowerCase().includes('pocao') ? (name.toLowerCase().includes('super') ? 250 : name.toLowerCase().includes('hi') ? 150 : 50) : 0);
  const mpHeal = item.mpHeal ?? base?.mpHeal ?? (name.toLowerCase().includes('eter') || id === 'i3' ? 35 : (id === 'i4' || name.toLowerCase().includes('elixir') ? 60 : 0));
  const healPercent = item.healPercent ?? base?.healPercent ?? ((id === 'i_restauracao_maxima' || id === 'i_fenix_maximizada' || name.toLowerCase().includes('restauracao maxima') || name.toLowerCase().includes('fenix maximizada')) ? 100 : undefined);
  const mpHealPercent = item.mpHealPercent ?? base?.mpHealPercent ?? ((id === 'i_restauracao_maxima' || name.toLowerCase().includes('restauracao maxima')) ? 100 : undefined);
  const spHeal = item.spHeal ?? base?.spHeal ?? 0;
  const revive = item.revive ?? base?.revive ?? (id === 'i6' || id === 'i_fenix_maximizada' || name.toLowerCase().includes('fenix') || false);
  const cureAllDebuffs = item.cureAllDebuffs ?? base?.cureAllDebuffs ?? (id === 'i5' || id === 'i_panaceia' || id === 'i_restauracao_maxima' || name.toLowerCase().includes('antidoto') || name.toLowerCase().includes('panaceia') || false);
  const damageAll = item.damageAll ?? base?.damageAll;
  const buffAtk = item.buffAtk ?? base?.buffAtk;
  const buffDef = item.buffDef ?? base?.buffDef;
  const isBattleTool = item.isBattleTool ?? base?.isBattleTool;
  const cityOrigin = item.cityOrigin ?? base?.cityOrigin;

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
