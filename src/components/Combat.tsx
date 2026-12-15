import React, { useState, useEffect, useLayoutEffect, useRef, useCallback, useMemo } from 'react';
import { CombatUnit, Weapon, MapId, Item, EquipmentItem, EnemyType, CombatTerrainContext } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { UnitAvatar } from './HeroPortrait';
import { soundFX, bgm } from '../utils/audio';
import { generateCombatSceneTextures } from '../utils/textures';
import { SPELLS_CATALOG, getMagicDotBadge, getSpellByIdOrName, MagicCategory, SpellDefinition, canHeroUseMagic, canHeroUseTechniques, getHeroMaxSp, filterFieldPersistentDebuffs } from '../utils/magicData';
import { MagicVisualEffect } from './MagicVisualEffect';
import { rollCombatLoot, getEquipmentSlotLabel, getEnemyTacticalTraits, EnemyTacticalTraits } from '../utils/enemyDrops';
import { rollEnemyEquipment, rollEnemyHeldItems } from '../utils/enemyEquipment';
import { FF6DamagePopup, FF6MagicIcon, FF6ActionIcon, FF6StatusIcon, FF6TurnPointer, FF6EnemyCornerBadges } from './FF6Icons';
import { AREA_MODIFIERS, ENEMY_TEMPLATES, ITEMS, getAreaIndexFromMapId, normalizeItem } from '../constants';
import { Battle3DVFX, LiveCameraSnapshot } from './Battle3DVFX';
import { CombatSceneryPropType, getCombatBiomeProfile } from './CombatScenery';
import { Combat2DBackdrop } from './Combat2DBackdrop';
import { Combat3DSkybox } from './Combat3DSkybox';
import { getMpGainPerLevel, getClassLevelGrowth } from '../utils/equipmentData';
import { buildCombatIntroDialogueLines } from '../utils/dialogueAdapter';
import { useDeviceMode } from '../context/DeviceModeContext';
import { useTypewriterText } from '../utils/textSettings';
import {
  CombatAmbientParticles,
  CombatSceneryLayer,
  CombatGridLayer,
  CombatUnitsLayer,
  CombatTurnQueue,
  GridHighlightMode,
} from './CombatBoardLayers';

type CombatProps = {
  mapId: MapId;
  terrainContext?: CombatTerrainContext;
  playerUnits: CombatUnit[];
  enemyUnits: CombatUnit[];
  inventory?: Item[];
  onVictory: (exp: number, gold: number, drops: string[], finalParty: CombatUnit[], finalInventory: Item[], droppedEquipment?: EquipmentItem[]) => void;
  onDefeat: (finalParty: CombatUnit[], finalInventory: Item[]) => void;
  onEscape?: (finalParty: CombatUnit[], finalInventory: Item[]) => void;
  onUpdateInventory?: (items: Item[]) => void;
};

const GRID_SIZE = 8;

const THEMES: Record<MapId, { bg: string, wrapperBg: string, tileBg: string, tileBorder: string }> = {
  FOREST_PROLOGUE: { bg: 'bg-emerald-950', wrapperBg: 'bg-emerald-900/70', tileBg: 'bg-emerald-800/80', tileBorder: 'border-emerald-950/90' },
  OVERWORLD: { bg: 'bg-green-950', wrapperBg: 'bg-green-900/60', tileBg: 'bg-green-800/80', tileBorder: 'border-green-900/80' },
  DUNGEON_PRELUDIO_1: { bg: 'bg-stone-950', wrapperBg: 'bg-stone-900/60', tileBg: 'bg-amber-900/80', tileBorder: 'border-amber-950/80' },
  DUNGEON_PRELUDIO_2: { bg: 'bg-stone-950', wrapperBg: 'bg-stone-900/60', tileBg: 'bg-amber-900/80', tileBorder: 'border-amber-950/80' },
  DUNGEON_PRELUDIO_3: { bg: 'bg-stone-950', wrapperBg: 'bg-stone-900/60', tileBg: 'bg-amber-900/80', tileBorder: 'border-amber-950/80' },
  DUNGEON_PASSAGEM_1: { bg: 'bg-stone-950', wrapperBg: 'bg-stone-900/60', tileBg: 'bg-amber-900/80', tileBorder: 'border-amber-950/80' },
  DUNGEON_PASSAGEM_2: { bg: 'bg-stone-950', wrapperBg: 'bg-stone-900/60', tileBg: 'bg-amber-900/80', tileBorder: 'border-amber-950/80' },
  DUNGEON_DESAFIO_1: { bg: 'bg-indigo-950', wrapperBg: 'bg-indigo-900/60', tileBg: 'bg-slate-800/80', tileBorder: 'border-indigo-950/80' },
  DUNGEON_DESAFIO_2: { bg: 'bg-indigo-950', wrapperBg: 'bg-indigo-900/60', tileBg: 'bg-slate-800/80', tileBorder: 'border-indigo-950/80' },
  DUNGEON_DESAFIO_3: { bg: 'bg-indigo-950', wrapperBg: 'bg-indigo-900/60', tileBg: 'bg-slate-800/80', tileBorder: 'border-indigo-950/80' },
  TOWN_CORNELIA: { bg: 'bg-emerald-950', wrapperBg: 'bg-emerald-900/60', tileBg: 'bg-emerald-800/80', tileBorder: 'border-emerald-950/80' },
  TOWN_PRAVOCA: { bg: 'bg-teal-950', wrapperBg: 'bg-teal-900/60', tileBg: 'bg-teal-800/80', tileBorder: 'border-teal-950/80' },
  TOWN_GAIA: { bg: 'bg-cyan-950', wrapperBg: 'bg-cyan-900/60', tileBg: 'bg-cyan-800/80', tileBorder: 'border-cyan-950/80' },
  DUNGEON_TERRA_1: { bg: 'bg-stone-950', wrapperBg: 'bg-stone-900/60', tileBg: 'bg-amber-900/80', tileBorder: 'border-amber-950/80' },
  DUNGEON_TERRA_2: { bg: 'bg-stone-950', wrapperBg: 'bg-stone-900/60', tileBg: 'bg-amber-900/80', tileBorder: 'border-amber-950/80' },
  DUNGEON_TERRA_3: { bg: 'bg-stone-950', wrapperBg: 'bg-stone-900/60', tileBg: 'bg-amber-900/80', tileBorder: 'border-amber-950/80' },
  DUNGEON_FOGO_1: { bg: 'bg-red-950', wrapperBg: 'bg-red-900/60', tileBg: 'bg-orange-900/80', tileBorder: 'border-orange-950/80' },
  DUNGEON_FOGO_2: { bg: 'bg-red-950', wrapperBg: 'bg-red-900/60', tileBg: 'bg-orange-900/80', tileBorder: 'border-orange-950/80' },
  DUNGEON_FOGO_3: { bg: 'bg-red-950', wrapperBg: 'bg-red-900/60', tileBg: 'bg-orange-900/80', tileBorder: 'border-orange-950/80' },
  DUNGEON_FOGO_4: { bg: 'bg-red-950', wrapperBg: 'bg-red-900/60', tileBg: 'bg-orange-900/80', tileBorder: 'border-orange-950/80' },
  DUNGEON_AGUA_1: { bg: 'bg-blue-950', wrapperBg: 'bg-blue-900/60', tileBg: 'bg-cyan-900/80', tileBorder: 'border-cyan-950/80' },
  DUNGEON_AGUA_2: { bg: 'bg-blue-950', wrapperBg: 'bg-blue-900/60', tileBg: 'bg-cyan-900/80', tileBorder: 'border-cyan-950/80' },
  DUNGEON_AGUA_3: { bg: 'bg-blue-950', wrapperBg: 'bg-blue-900/60', tileBg: 'bg-cyan-900/80', tileBorder: 'border-cyan-950/80' },
  DUNGEON_AGUA_4: { bg: 'bg-blue-950', wrapperBg: 'bg-blue-900/60', tileBg: 'bg-cyan-900/80', tileBorder: 'border-cyan-950/80' },
  DUNGEON_AGUA_5: { bg: 'bg-blue-950', wrapperBg: 'bg-blue-900/60', tileBg: 'bg-cyan-900/80', tileBorder: 'border-cyan-950/80' },
  DUNGEON_AGUA_6: { bg: 'bg-blue-950', wrapperBg: 'bg-blue-900/60', tileBg: 'bg-cyan-900/80', tileBorder: 'border-cyan-950/80' },
  DUNGEON_AR_1: { bg: 'bg-slate-900', wrapperBg: 'bg-slate-800/60', tileBg: 'bg-sky-200/80', tileBorder: 'border-white/50' },
  DUNGEON_AR_2: { bg: 'bg-slate-900', wrapperBg: 'bg-slate-800/60', tileBg: 'bg-sky-200/80', tileBorder: 'border-white/50' },
  DUNGEON_AR_3: { bg: 'bg-slate-900', wrapperBg: 'bg-slate-800/60', tileBg: 'bg-sky-200/80', tileBorder: 'border-white/50' },
  DUNGEON_AR_4: { bg: 'bg-slate-900', wrapperBg: 'bg-slate-800/60', tileBg: 'bg-sky-200/80', tileBorder: 'border-white/50' },
  DUNGEON_AR_5: { bg: 'bg-slate-900', wrapperBg: 'bg-slate-800/60', tileBg: 'bg-sky-200/80', tileBorder: 'border-white/50' },
  DUNGEON_AR_6: { bg: 'bg-slate-900', wrapperBg: 'bg-slate-800/60', tileBg: 'bg-sky-200/80', tileBorder: 'border-white/50' },
  DUNGEON_FINAL_1: { bg: 'bg-purple-950', wrapperBg: 'bg-purple-900/60', tileBg: 'bg-purple-900/80', tileBorder: 'border-purple-950/80' },
  DUNGEON_FINAL_2: { bg: 'bg-purple-950', wrapperBg: 'bg-purple-900/60', tileBg: 'bg-purple-900/80', tileBorder: 'border-purple-950/80' },
  DUNGEON_FINAL_3: { bg: 'bg-purple-950', wrapperBg: 'bg-purple-900/60', tileBg: 'bg-purple-900/80', tileBorder: 'border-purple-950/80' },
  DUNGEON_FINAL_4: { bg: 'bg-purple-950', wrapperBg: 'bg-purple-900/60', tileBg: 'bg-purple-900/80', tileBorder: 'border-purple-950/80' },
  DUNGEON_FINAL_5: { bg: 'bg-purple-950', wrapperBg: 'bg-purple-900/60', tileBg: 'bg-purple-900/80', tileBorder: 'border-purple-950/80' },
  SECRET_RIFT: { bg: 'bg-zinc-950', wrapperBg: 'bg-fuchsia-950/50', tileBg: 'bg-purple-950/85', tileBorder: 'border-fuchsia-900/80' },
  DUNGEON_FOGO: { bg: 'bg-red-950', wrapperBg: 'bg-red-900/60', tileBg: 'bg-orange-900/80', tileBorder: 'border-orange-950/80' },
  DUNGEON_AGUA: { bg: 'bg-blue-950', wrapperBg: 'bg-blue-900/60', tileBg: 'bg-cyan-900/80', tileBorder: 'border-cyan-950/80' },
  DUNGEON_AR: { bg: 'bg-slate-900', wrapperBg: 'bg-slate-800/60', tileBg: 'bg-sky-200/80', tileBorder: 'border-white/50' },
  DUNGEON_TERRA: { bg: 'bg-stone-950', wrapperBg: 'bg-stone-900/60', tileBg: 'bg-amber-900/80', tileBorder: 'border-amber-950/80' },
  INTERIOR_CORNELIA_CASTLE: { bg: 'bg-slate-950', wrapperBg: 'bg-indigo-950/70', tileBg: 'bg-slate-800/80', tileBorder: 'border-indigo-950/80' },
  INTERIOR_CORNELIA_HOUSE: { bg: 'bg-amber-950', wrapperBg: 'bg-amber-900/60', tileBg: 'bg-amber-800/80', tileBorder: 'border-amber-950/80' },
  INTERIOR_CORNELIA_SHOP: { bg: 'bg-amber-950', wrapperBg: 'bg-amber-900/60', tileBg: 'bg-amber-800/80', tileBorder: 'border-amber-950/80' },
  INTERIOR_CORNELIA_TOOLSMITH: { bg: 'bg-amber-950', wrapperBg: 'bg-amber-900/60', tileBg: 'bg-amber-800/80', tileBorder: 'border-amber-950/80' },
  INTERIOR_CORNELIA_INN: { bg: 'bg-amber-950', wrapperBg: 'bg-amber-900/60', tileBg: 'bg-amber-800/80', tileBorder: 'border-amber-950/80' },
  INTERIOR_PRAVOCA_HOUSE: { bg: 'bg-teal-950', wrapperBg: 'bg-teal-900/60', tileBg: 'bg-teal-800/80', tileBorder: 'border-teal-950/80' },
  INTERIOR_PRAVOCA_SHOP: { bg: 'bg-teal-950', wrapperBg: 'bg-teal-900/60', tileBg: 'bg-teal-800/80', tileBorder: 'border-teal-950/80' },
  INTERIOR_PRAVOCA_TOOLSMITH: { bg: 'bg-teal-950', wrapperBg: 'bg-teal-900/60', tileBg: 'bg-teal-800/80', tileBorder: 'border-teal-950/80' },
  INTERIOR_PRAVOCA_INN: { bg: 'bg-teal-950', wrapperBg: 'bg-teal-900/60', tileBg: 'bg-teal-800/80', tileBorder: 'border-teal-950/80' },
  INTERIOR_GAIA_HOUSE: { bg: 'bg-cyan-950', wrapperBg: 'bg-cyan-900/60', tileBg: 'bg-cyan-800/80', tileBorder: 'border-cyan-950/80' },
  INTERIOR_GAIA_SHOP: { bg: 'bg-cyan-950', wrapperBg: 'bg-cyan-900/60', tileBg: 'bg-cyan-800/80', tileBorder: 'border-cyan-950/80' },
  INTERIOR_GAIA_TOOLSMITH: { bg: 'bg-cyan-950', wrapperBg: 'bg-cyan-900/60', tileBg: 'bg-cyan-800/80', tileBorder: 'border-cyan-950/80' },
  INTERIOR_GAIA_INN: { bg: 'bg-cyan-950', wrapperBg: 'bg-cyan-900/60', tileBg: 'bg-cyan-800/80', tileBorder: 'border-cyan-950/80' }
};

type CombatSkillKind =
  | 'attack'
  | 'heal_ally'
  | 'heal_party'
  | 'drain_hp'
  | 'drain_mp'
  | 'strike_shield'
  | 'strike_pierce'
  | 'strike_poison'
  | 'hybrid_heal'
  | 'self_haste_shield'
  | 'aoe_enemies';

type CombatSkillStatScale = 'physical' | 'agile' | 'magical' | 'hybrid';

interface CombatSkillDef {
  id: string;
  name: string;
  cost: number;
  minLevel: number;
  multiplier: number;
  kind: CombatSkillKind;
  statScale: CombatSkillStatScale;
  targetType: 'enemy' | 'ally' | 'all_allies';
  range?: number;
  shieldBonus?: number;
  tag: string;
  desc: string;
}

interface CombatMagicDef {
  id: string;
  name: string;
  category: MagicCategory; // Cura, Ataque, Efeito
  cost: number;
  element?: 'fire' | 'ice' | 'lightning' | 'holy' | 'poison' | 'earth' | 'neutral';
  desc: string;
  targetType?: 'ally' | 'enemy' | 'all_allies' | 'all_enemies';
  power?: number;
}

interface CombatItemDef {
  id: string;
  name: string;
  desc: string;
  type: 'heal_hp' | 'heal_mp' | 'heal_all' | 'cure_debuff';
  value: number;
}

const CLASS_SKILLS_DATA: Record<string, CombatSkillDef[]> = {
  'Guerreiro': [
    { id: 'skill_1', name: 'Golpe Esmagador', cost: 25, minLevel: 3, multiplier: 1.30, kind: 'attack', statScale: 'physical', targetType: 'enemy', tag: 'PERF', desc: 'Ataque tatico de 1.30x que atravessa 65 por cento da defesa inimiga.' },
    { id: 'skill_2', name: 'Escudo Protetor', cost: 55, minLevel: 6, multiplier: 1.60, kind: 'strike_shield', statScale: 'physical', targetType: 'enemy', shieldBonus: 12, tag: 'ESCUDO', desc: 'Golpe tatico de 1.60x que ergue Escudo por 2 turnos.' },
    { id: 'skill_3', name: 'Corte Supremo', cost: 100, minLevel: 10, multiplier: 2.10, kind: 'attack', statScale: 'physical', targetType: 'enemy', tag: 'PERF', desc: 'Corte pesado de 2.10x que atravessa 65 por cento da defesa.' },
  ],
  'Cavaleiro': [
    { id: 'skill_1', name: 'Golpe Real', cost: 25, minLevel: 3, multiplier: 1.30, kind: 'attack', statScale: 'physical', targetType: 'enemy', tag: 'PERF', desc: 'Ataque honrado de 1.30x que atravessa 65 por cento da defesa inimiga.' },
    { id: 'skill_2', name: 'Baluarte Sagrado', cost: 55, minLevel: 6, multiplier: 1.60, kind: 'strike_shield', statScale: 'physical', targetType: 'enemy', shieldBonus: 16, tag: 'ESCUDO', desc: 'Contra-golpe tatico de 1.60x que ergue Escudo por 2 turnos.' },
    { id: 'skill_3', name: 'Lamina Divina', cost: 100, minLevel: 10, multiplier: 2.10, kind: 'attack', statScale: 'physical', targetType: 'enemy', tag: 'PERF', desc: 'Corte sagrado de 2.10x que atravessa 65 por cento da defesa.' },
  ],
  'Ladrao': [
    { id: 'skill_1', name: 'Golpe Furtivo', cost: 25, minLevel: 3, multiplier: 1.30, kind: 'attack', statScale: 'agile', targetType: 'enemy', tag: 'PERF', desc: 'Ataque agil de 1.30x que atravessa 65 por cento da defesa.' },
    { id: 'skill_2', name: 'Passo das Sombras', cost: 55, minLevel: 6, multiplier: 1.65, kind: 'strike_pierce', statScale: 'agile', targetType: 'enemy', tag: 'PERF', desc: 'Investida precisa de 1.65x que ignora 65 por cento da defesa inimiga.' },
    { id: 'skill_3', name: 'Assalto Veloz', cost: 100, minLevel: 10, multiplier: 2.10, kind: 'attack', statScale: 'agile', targetType: 'enemy', tag: 'PERF', desc: 'Combo relampago de 2.10x que atravessa 65 por cento da defesa.' },
  ],
  'Ninja': [
    { id: 'skill_1', name: 'Shuriken Letal', cost: 25, minLevel: 3, multiplier: 1.30, kind: 'attack', statScale: 'agile', targetType: 'enemy', range: 2, tag: 'PERF', desc: 'Disparo ninja de 1.30x que atravessa 65 por cento da defesa.' },
    { id: 'skill_2', name: 'Ninjutsu Sombrio', cost: 55, minLevel: 6, multiplier: 1.65, kind: 'strike_pierce', statScale: 'agile', targetType: 'enemy', tag: 'PERF', desc: 'Golpe das sombras de 1.65x que ignora 65 por cento da defesa.' },
    { id: 'skill_3', name: 'Furacao Oculto', cost: 100, minLevel: 10, multiplier: 2.10, kind: 'attack', statScale: 'agile', targetType: 'enemy', tag: 'PERF', desc: 'Tecnica ninja de 2.10x que ignora 65 por cento das defesas.' },
  ],
  'Monge': [
    { id: 'skill_1', name: 'Soco de Ferro', cost: 25, minLevel: 3, multiplier: 1.30, kind: 'attack', statScale: 'physical', targetType: 'enemy', tag: 'PERF', desc: 'Impacto marcial de 1.30x que atravessa 65 por cento da defesa.' },
    { id: 'skill_2', name: 'Chute Voador', cost: 55, minLevel: 6, multiplier: 1.65, kind: 'attack', statScale: 'physical', targetType: 'enemy', tag: 'PERF', desc: 'Chute acrobatico de 1.65x que atravessa 65 por cento da defesa.' },
    { id: 'skill_3', name: 'Explosao de Ki', cost: 100, minLevel: 10, multiplier: 2.10, kind: 'attack', statScale: 'physical', targetType: 'enemy', tag: 'PERF', desc: 'Energia espiritual de 2.10x que atravessa 65 por cento da defesa.' },
  ],
  'Mestre': [
    { id: 'skill_1', name: 'Palma do Dragao', cost: 25, minLevel: 3, multiplier: 1.30, kind: 'attack', statScale: 'physical', targetType: 'enemy', tag: 'PERF', desc: 'Golpe marcial de 1.30x que atravessa 65 por cento da defesa.' },
    { id: 'skill_2', name: 'Combo do Tigre', cost: 55, minLevel: 6, multiplier: 1.65, kind: 'attack', statScale: 'physical', targetType: 'enemy', tag: 'PERF', desc: 'Sequencia marcial de 1.65x que atravessa 65 por cento da defesa.' },
    { id: 'skill_3', name: 'Punho dos Deuses', cost: 100, minLevel: 10, multiplier: 2.10, kind: 'attack', statScale: 'physical', targetType: 'enemy', tag: 'PERF', desc: 'Golpe marcial supremo de 2.10x com perfuracao de 65 por cento.' },
  ],
  'Mago Branco': [
    { id: 'skill_1', name: 'Luz Sagrada', cost: 25, minLevel: 3, multiplier: 1.20, kind: 'attack', statScale: 'magical', targetType: 'enemy', range: 3, tag: 'PERF', desc: 'Feixe divino de apoio com 1.20x que ignora parte da defesa magica.' },
    { id: 'skill_2', name: 'Prece Curativa', cost: 55, minLevel: 6, multiplier: 1.75, kind: 'heal_ally', statScale: 'magical', targetType: 'ally', range: 3, tag: 'CURA', desc: 'Bencao que cura HP em 1.75x e limpa debuffs de um aliado.' },
    { id: 'skill_3', name: 'Julgamento Santo', cost: 100, minLevel: 10, multiplier: 1.90, kind: 'attack', statScale: 'magical', targetType: 'enemy', range: 3, tag: 'PERF', desc: 'Luz sagrada de 1.90x que atravessa 65 por cento das defesas.' },
  ],
  'Mago Branco Superior': [
    { id: 'skill_1', name: 'Luz Divina', cost: 25, minLevel: 3, multiplier: 1.20, kind: 'attack', statScale: 'magical', targetType: 'enemy', range: 3, tag: 'PERF', desc: 'Raio de pureza de 1.20x que ignora parte da defesa magica.' },
    { id: 'skill_2', name: 'Aura Celestial', cost: 55, minLevel: 6, multiplier: 1.75, kind: 'heal_party', statScale: 'magical', targetType: 'all_allies', range: 99, tag: 'GRUPO', desc: 'Energia celestial que cura 1.75x de HP e purifica todo o grupo.' },
    { id: 'skill_3', name: 'Luz Suprema', cost: 100, minLevel: 10, multiplier: 1.90, kind: 'attack', statScale: 'magical', targetType: 'enemy', range: 3, tag: 'PERF', desc: 'Feixe sagrado de 1.90x que atravessa 65 por cento das defesas.' },
  ],
  'Mago Negro': [
    { id: 'skill_1', name: 'Estouro Arcano', cost: 25, minLevel: 3, multiplier: 1.20, kind: 'attack', statScale: 'magical', targetType: 'enemy', range: 3, tag: 'PERF', desc: 'Tiro arcano de apoio com 1.20x que atravessa 65 por cento da defesa.' },
    { id: 'skill_2', name: 'Dreno Caotico', cost: 55, minLevel: 6, multiplier: 1.55, kind: 'drain_mp', statScale: 'magical', targetType: 'enemy', range: 3, tag: 'DRENO', desc: 'Causa 1.55x e recupera MP do conjurador.' },
    { id: 'skill_3', name: 'Meteoro Negro', cost: 100, minLevel: 10, multiplier: 1.90, kind: 'attack', statScale: 'magical', targetType: 'enemy', range: 3, tag: 'PERF', desc: 'Descarga arcana de 1.90x que atravessa 65 por cento da defesa.' },
  ],
  'Mago Negro Superior': [
    { id: 'skill_1', name: 'Explosao Astral', cost: 25, minLevel: 3, multiplier: 1.20, kind: 'attack', statScale: 'magical', targetType: 'enemy', range: 3, tag: 'PERF', desc: 'Vortex magico de 1.20x que atravessa 65 por cento da defesa.' },
    { id: 'skill_2', name: 'Singularidade', cost: 55, minLevel: 6, multiplier: 1.55, kind: 'attack', statScale: 'magical', targetType: 'enemy', range: 3, tag: 'PERF', desc: 'Colapso gravitacional de 1.55x com perfuracao de 65 por cento.' },
    { id: 'skill_3', name: 'Apocalipse', cost: 100, minLevel: 10, multiplier: 1.90, kind: 'attack', statScale: 'magical', targetType: 'enemy', range: 3, tag: 'PERF', desc: 'Feitico concentrado de 1.90x que ignora 65 por cento da defesa.' },
  ],
  'Mago Vermelho': [
    { id: 'skill_1', name: 'Estocada Arcana', cost: 25, minLevel: 3, multiplier: 1.25, kind: 'attack', statScale: 'hybrid', targetType: 'enemy', tag: 'PERF', desc: 'Esgrima e magia de 1.25x que atravessa 65 por cento da defesa.' },
    { id: 'skill_2', name: 'Lamina Elemental', cost: 55, minLevel: 6, multiplier: 1.60, kind: 'attack', statScale: 'hybrid', targetType: 'enemy', tag: 'PERF', desc: 'Corte encantado de 1.60x com perfuracao de 65 por cento.' },
    { id: 'skill_3', name: 'Magia Dupla', cost: 100, minLevel: 10, multiplier: 2.00, kind: 'attack', statScale: 'hybrid', targetType: 'enemy', tag: 'PERF', desc: 'Sequencia hibrida de 2.00x com perfuracao de 65 por cento.' },
  ],
  'Mago Vermelho Superior': [
    { id: 'skill_1', name: 'Corte Escarlate', cost: 25, minLevel: 3, multiplier: 1.25, kind: 'attack', statScale: 'hybrid', targetType: 'enemy', tag: 'PERF', desc: 'Golpe magistral de 1.25x que atravessa 65 por cento da defesa.' },
    { id: 'skill_2', name: 'Fusao Primordial', cost: 55, minLevel: 6, multiplier: 1.60, kind: 'hybrid_heal', statScale: 'hybrid', targetType: 'enemy', tag: 'HIBRIDO', desc: 'Causa 1.60x de dano e cura o aliado mais ferido.' },
    { id: 'skill_3', name: 'Mestre Rubro', cost: 100, minLevel: 10, multiplier: 2.00, kind: 'attack', statScale: 'hybrid', targetType: 'enemy', tag: 'PERF', desc: 'Poder hibrido de 2.00x que atravessa 65 por cento da defesa.' },
  ],
  'Cavalheiro': [
    { id: 'skill_1', name: 'Golpe Esmagador', cost: 25, minLevel: 3, multiplier: 1.30, kind: 'attack', statScale: 'physical', targetType: 'enemy', tag: 'PERF', desc: 'Ataque pesado de 1.30x que atravessa 65 por cento da defesa.' },
    { id: 'skill_2', name: 'Defesa Absoluta', cost: 55, minLevel: 6, multiplier: 1.60, kind: 'strike_shield', statScale: 'physical', targetType: 'enemy', shieldBonus: 12, tag: 'ESCUDO', desc: 'Golpe tatico de 1.60x que ativa Escudo por 2 turnos.' },
    { id: 'skill_3', name: 'Lamina Sagrada', cost: 100, minLevel: 10, multiplier: 2.10, kind: 'attack', statScale: 'physical', targetType: 'enemy', tag: 'PERF', desc: 'Golpe divino de 2.10x com perfuracao de 65 por cento.' },
  ],
  'Mago': [
    { id: 'skill_1', name: 'Explosao Arcana', cost: 25, minLevel: 3, multiplier: 1.20, kind: 'attack', statScale: 'magical', targetType: 'enemy', range: 3, tag: 'PERF', desc: 'Energia arcana de 1.20x que ignora 65 por cento da defesa.' },
    { id: 'skill_2', name: 'Dreno de Vida', cost: 55, minLevel: 6, multiplier: 1.55, kind: 'drain_hp', statScale: 'magical', targetType: 'enemy', range: 3, tag: 'DRENO', desc: 'Causa 1.55x e restaura parte do HP do conjurador.' },
    { id: 'skill_3', name: 'Meteoro', cost: 100, minLevel: 10, multiplier: 1.90, kind: 'attack', statScale: 'magical', targetType: 'enemy', range: 3, tag: 'PERF', desc: 'Meteoro arcano de 1.90x com perfuracao de 65 por cento.' },
  ],
  'Arqueiro': [
    { id: 'skill_1', name: 'Chuva de Flechas', cost: 25, minLevel: 3, multiplier: 1.30, kind: 'attack', statScale: 'agile', targetType: 'enemy', range: 3, tag: 'PERF', desc: 'Disparo preciso de 1.30x que atravessa 65 por cento da defesa.' },
    { id: 'skill_2', name: 'Flecha Perfurante', cost: 55, minLevel: 6, multiplier: 1.65, kind: 'strike_pierce', statScale: 'agile', targetType: 'enemy', range: 3, tag: 'PERF', desc: 'Flecha de 1.65x que ignora 65 por cento da defesa inimiga.' },
    { id: 'skill_3', name: 'Tiro Fatal', cost: 100, minLevel: 10, multiplier: 2.10, kind: 'attack', statScale: 'agile', targetType: 'enemy', range: 3, tag: 'PERF', desc: 'Disparo vital de 2.10x com perfuracao de 65 por cento.' },
  ],
  'Alquimista': [
    { id: 'skill_1', name: 'Pocao Explosiva', cost: 25, minLevel: 3, multiplier: 1.25, kind: 'attack', statScale: 'hybrid', targetType: 'enemy', range: 2, tag: 'PERF', desc: 'Frasco volatil de 1.25x que atravessa 65 por cento da defesa.' },
    { id: 'skill_2', name: 'Gas Toxico', cost: 55, minLevel: 6, multiplier: 1.55, kind: 'strike_poison', statScale: 'hybrid', targetType: 'enemy', range: 2, tag: 'VENENO', desc: 'Nuvem quimica de 1.55x que aplica Veneno no alvo.' },
    { id: 'skill_3', name: 'Elixir Mistico', cost: 100, minLevel: 10, multiplier: 2.20, kind: 'heal_ally', statScale: 'magical', targetType: 'ally', range: 3, tag: 'CURA', desc: 'Frasco supremo que cura aliado em 2.20x, restaura MP e limpa debuffs.' },
  ],
  'Lutador': [
    { id: 'skill_1', name: 'Soco Furacao', cost: 25, minLevel: 3, multiplier: 1.30, kind: 'attack', statScale: 'physical', targetType: 'enemy', tag: 'PERF', desc: 'Sequencia veloz de 1.30x que atravessa 65 por cento da defesa.' },
    { id: 'skill_2', name: 'Chute Relampago', cost: 55, minLevel: 6, multiplier: 1.65, kind: 'attack', statScale: 'physical', targetType: 'enemy', tag: 'PERF', desc: 'Chute supersonico de 1.65x que atravessa 65 por cento da defesa.' },
    { id: 'skill_3', name: 'Combo Infinito', cost: 100, minLevel: 10, multiplier: 2.10, kind: 'attack', statScale: 'physical', targetType: 'enemy', tag: 'PERF', desc: 'Sequencia marcial de 2.10x com perfuracao de 65 por cento.' },
  ],
  'Inventor': [
    { id: 'skill_1', name: 'Raio Laser', cost: 25, minLevel: 3, multiplier: 1.25, kind: 'attack', statScale: 'hybrid', targetType: 'enemy', range: 2, tag: 'PERF', desc: 'Feixe de energia de 1.25x que atravessa 65 por cento da defesa.' },
    { id: 'skill_2', name: 'Torreta Movel', cost: 55, minLevel: 6, multiplier: 1.60, kind: 'strike_pierce', statScale: 'hybrid', targetType: 'enemy', range: 2, tag: 'PERF', desc: 'Disparo automatizado de 1.60x com perfuracao de 65 por cento.' },
    { id: 'skill_3', name: 'Autodestruicao', cost: 100, minLevel: 10, multiplier: 2.00, kind: 'attack', statScale: 'hybrid', targetType: 'enemy', tag: 'PERF', desc: 'Ogiva experimental de 2.00x que atravessa 65 por cento da defesa.' },
  ],
  'Lifye': [
    { id: 'skill_lifye_rifle_1', name: 'Disparo de Rifle', cost: 20, minLevel: 1, multiplier: 1.25, kind: 'attack', statScale: 'agile', targetType: 'enemy', range: 5, tag: 'RIFLE', desc: 'Tiro preciso de 1.25x com rifle que atravessa 65 por cento da defesa.' },
    { id: 'skill_lifye_drone_2', name: 'Drone Metralhador', cost: 25, minLevel: 1, multiplier: 1.45, kind: 'strike_pierce', statScale: 'agile', targetType: 'enemy', range: 5, tag: 'DRONE', desc: 'Drone dispara rajada de 1.45x que ignora 65 por cento da defesa.' },
    { id: 'skill_lifye_drone_3', name: 'Barreira de Drones', cost: 25, minLevel: 1, multiplier: 1.0, kind: 'self_haste_shield', statScale: 'agile', targetType: 'ally', range: 0, tag: 'DRONE', desc: 'Aciona drones defensivos - cura 15 por cento HP, sobe VEL, Esquiva e ativa Escudo 2T.' },
    { id: 'skill_lifye_drone_4', name: 'Enxame de Drones', cost: 45, minLevel: 4, multiplier: 1.35, kind: 'aoe_enemies', statScale: 'agile', targetType: 'enemy', range: 99, tag: 'DRONE', desc: 'Drones atingem todos os inimigos na arena com 1.35x.' },
    { id: 'skill_lifye_rifle_5', name: 'Tiro Carregado de Rifle', cost: 65, minLevel: 6, multiplier: 1.55, kind: 'aoe_enemies', statScale: 'agile', targetType: 'enemy', range: 99, tag: 'RIFLE', desc: 'Disparo sobrecarregado que atinge todos os inimigos com 1.55x.' },
  ],
  'Lifye Despertada': [
    { id: 'skill_lifye_1', name: 'Rajada Dupla', cost: 20, minLevel: 1, multiplier: 1.30, kind: 'attack', statScale: 'agile', targetType: 'enemy', range: 4, tag: 'SMG', desc: 'Rajada dupla de 1.30x que atravessa 65 por cento da defesa.' },
    { id: 'skill_lifye_2', name: 'Descarga Eletrica', cost: 25, minLevel: 1, multiplier: 1.55, kind: 'strike_pierce', statScale: 'agile', targetType: 'enemy', range: 4, tag: 'RAIO', desc: 'Disparo eletrificado de 1.55x que ignora 65 por cento da defesa.' },
    { id: 'skill_lifye_3', name: 'Sobrevelocidade', cost: 25, minLevel: 1, multiplier: 1.0, kind: 'self_haste_shield', statScale: 'agile', targetType: 'ally', range: 0, tag: 'VELOZ', desc: 'Acelera reflexos - cura 15 por cento HP, sobe VEL, MOV, Esquiva e ativa Escudo 2T.' },
    { id: 'skill_lifye_4', name: 'Tempestade de Raios', cost: 45, minLevel: 4, multiplier: 1.45, kind: 'aoe_enemies', statScale: 'agile', targetType: 'enemy', range: 99, tag: 'RAIO', desc: 'Atinge todos os inimigos com descargas de 1.45x.' },
    { id: 'skill_lifye_5', name: 'Chuva das Submetralhadoras', cost: 65, minLevel: 6, multiplier: 1.68, kind: 'aoe_enemies', statScale: 'agile', targetType: 'enemy', range: 99, tag: 'SMG', desc: 'Esvazia os pentes duplos causando 1.68x em todos os inimigos.' },
  ]
};

const getPhysicalPower = (unit: CombatUnit): number => {
  const batPwr = unit.stats.batPwr || unit.stats.vigor || unit.stats.for || 16;
  const vigor = unit.stats.vigor ?? unit.stats.for ?? 12;
  const cls = (unit.heroClass || '').trim();
  const isMonkLine = cls === 'Monge' || cls === 'Mestre' || cls === 'Lutador';
  return batPwr + Math.round(vigor * (isMonkLine ? 0.45 : 0.35));
};

interface PhysicalBasicProfile {
  atkMult: number;
  armorPierce: number;
  critChance: number;
  critMult: number;
  velBonusScale: number;
  breakDefChance: number;
  exposedBonusMult: number;
  doubleHitChance: number;
  doubleHitScale: number;
  doubleHitTag: string;
}

const getPhysicalBasicProfile = (unit: CombatUnit): PhysicalBasicProfile => {
  const cls = (unit.heroClass || '').trim();
  if (cls === 'Guerreiro' || cls === 'Cavalheiro') {
    return {
      atkMult: 1.80,
      armorPierce: 0.35,
      critChance: 0.28,
      critMult: 1.55,
      velBonusScale: 0,
      breakDefChance: 0.38,
      exposedBonusMult: 1.15,
      doubleHitChance: 0,
      doubleHitScale: 0,
      doubleHitTag: '',
    };
  }
  if (cls === 'Cavaleiro') {
    return {
      atkMult: 1.72,
      armorPierce: 0.30,
      critChance: 0.28,
      critMult: 1.55,
      velBonusScale: 0,
      breakDefChance: 0.35,
      exposedBonusMult: 1.15,
      doubleHitChance: 0,
      doubleHitScale: 0,
      doubleHitTag: '',
    };
  }
  if (cls === 'Ladrao') {
    return {
      atkMult: 1.52,
      armorPierce: 0.20,
      critChance: 0.42,
      critMult: 1.75,
      velBonusScale: 0.55,
      breakDefChance: 0,
      exposedBonusMult: 1.0,
      doubleHitChance: 0.38,
      doubleHitScale: 0.55,
      doubleHitTag: 'DUPLO!',
    };
  }
  if (cls === 'Ninja') {
    return {
      atkMult: 1.54,
      armorPierce: 0.25,
      critChance: 0.48,
      critMult: 1.80,
      velBonusScale: 0.65,
      breakDefChance: 0,
      exposedBonusMult: 1.0,
      doubleHitChance: 0.50,
      doubleHitScale: 0.62,
      doubleHitTag: 'DUPLO!',
    };
  }
  if (cls === 'Arqueiro' || cls === 'Inventor') {
    return {
      atkMult: 1.48,
      armorPierce: 0.20,
      critChance: 0.35,
      critMult: 1.65,
      velBonusScale: 0.40,
      breakDefChance: 0,
      exposedBonusMult: 1.0,
      doubleHitChance: 0.25,
      doubleHitScale: 0.50,
      doubleHitTag: 'DUPLO!',
    };
  }
  if (cls === 'Monge' || cls === 'Lutador') {
    return {
      atkMult: 1.26,
      armorPierce: 0.25,
      critChance: 0.30,
      critMult: 1.55,
      velBonusScale: 0.20,
      breakDefChance: 0,
      exposedBonusMult: 1.0,
      doubleHitChance: 1.0,
      doubleHitScale: 0.68,
      doubleHitTag: 'COMBO!',
    };
  }
  if (cls === 'Mestre') {
    return {
      atkMult: 1.34,
      armorPierce: 0.30,
      critChance: 0.34,
      critMult: 1.60,
      velBonusScale: 0.25,
      breakDefChance: 0,
      exposedBonusMult: 1.0,
      doubleHitChance: 1.0,
      doubleHitScale: 0.78,
      doubleHitTag: 'COMBO!',
    };
  }
  if (cls === 'Mago Vermelho' || cls === 'Mago Vermelho Superior' || cls === 'Alquimista') {
    return {
      atkMult: 1.45,
      armorPierce: 0.10,
      critChance: 0.25,
      critMult: 1.50,
      velBonusScale: 0,
      breakDefChance: 0,
      exposedBonusMult: 1.0,
      doubleHitChance: 0,
      doubleHitScale: 0,
      doubleHitTag: '',
    };
  }
  if (cls === 'Lifye' || cls === 'Lifye Despertada') {
    return {
      atkMult: cls === 'Lifye Despertada' ? 1.48 : 1.42,
      armorPierce: 0.15,
      critChance: 0.26,
      critMult: 1.50,
      velBonusScale: 0.25,
      breakDefChance: 0,
      exposedBonusMult: 1.0,
      doubleHitChance: 0,
      doubleHitScale: 0,
      doubleHitTag: '',
    };
  }
  if (cls.includes('Mago')) {
    return {
      atkMult: 1.15,
      armorPierce: 0,
      critChance: 0.18,
      critMult: 1.40,
      velBonusScale: 0,
      breakDefChance: 0,
      exposedBonusMult: 1.0,
      doubleHitChance: 0,
      doubleHitScale: 0,
      doubleHitTag: '',
    };
  }
  return {
    atkMult: 1.35,
    armorPierce: 0,
    critChance: 0.25,
    critMult: 1.50,
    velBonusScale: 0,
    breakDefChance: 0,
    exposedBonusMult: 1.0,
    doubleHitChance: 0,
    doubleHitScale: 0,
    doubleHitTag: '',
  };
};

const getBasicAttackSpGain = (unit: CombatUnit): number => {
  if (!unit.isPlayer || !canHeroUseTechniques(unit)) return 0;
  const cls = (unit.heroClass || '').trim();
  if (
    cls === 'Guerreiro' ||
    cls === 'Cavaleiro' ||
    cls === 'Cavalheiro' ||
    cls === 'Ladrao' ||
    cls === 'Ninja' ||
    cls === 'Monge' ||
    cls === 'Mestre' ||
    cls === 'Lutador'
  ) {
    return 6;
  }
  if (cls.includes('Mago Vermelho') || cls === 'Alquimista' || cls === 'Arqueiro' || cls === 'Inventor' || cls === 'Lifye' || cls === 'Lifye Despertada') {
    return 4;
  }
  return 2;
};

const getMagicalPower = (unit: CombatUnit): number => {
  return unit.stats.magPwr ?? unit.stats.int ?? 12;
};

const isMagicAttackUnit = (unit: CombatUnit, specialName?: string): boolean => {
  const wType = unit.weapon?.type;
  const eType = (unit.enemyType || (unit as any).type || '') as string;
  if (wType === 'cajado' || wType === 'magic') return true;
  if (
    eType === 'elemental' ||
    eType === 'elemental_fogo' ||
    eType === 'fantasma' ||
    eType === 'mago_arcano' ||
    eType === 'medusa' ||
    eType === 'demonio_vazio' ||
    eType === 'boss_terra' ||
    eType === 'mini_boss_agua' ||
    eType === 'mini_boss_ar'
  ) {
    return true;
  }
  if (unit.heroClass && (unit.heroClass.includes('Mago Branco') || unit.heroClass.includes('Mago Negro'))) {
    return true;
  }
  if (specialName) {
    const lower = specialName.toLowerCase();
    if (
      lower.includes('arcana') ||
      lower.includes('gelida') ||
      lower.includes('raio') ||
      lower.includes('cura') ||
      lower.includes('sombri') ||
      lower.includes('necro') ||
      lower.includes('supernova') ||
      lower.includes('vortice') ||
      lower.includes('cosmos') ||
      lower.includes('juizo') ||
      lower.includes('sopro')
    ) {
      return true;
    }
  }
  return false;
};

const doesUnitBlockPhysicalWithShield = (unit: CombatUnit): boolean => {
  if (unit.debuffs?.some(d => d.type === 'freeze' || d.type === 'sleep' || d.type === 'break_def')) return false;
  const shieldItem = unit.equipment?.lHand || unit.shield;
  if (!shieldItem) return false;
  const blockChance = Math.min(24, Math.max(8, Math.round((shieldItem.defense || 12) * 0.45)));
  return Math.random() * 100 < blockChance;
};

const getSkillBasePower = (unit: CombatUnit, scale: CombatSkillStatScale): number => {
  const phys = getPhysicalPower(unit);
  const mag = getMagicalPower(unit);
  const vel = unit.stats.vel || 12;

  if (scale === 'magical') {
    return mag;
  }
  if (scale === 'agile') {
    return Math.round(phys * 0.78 + vel * 0.65);
  }
  if (scale === 'hybrid') {
    return Math.round(phys * 0.55 + mag * 0.55);
  }
  return phys;
};

const getSkillRangeForUnit = (unit: CombatUnit, skill: CombatSkillDef): number => {
  if (skill.targetType === 'all_allies') return 99;
  if (skill.range !== undefined) {
    return Math.max(skill.range, unit.weapon?.range || 1);
  }
  if (unit.heroClass === 'Arqueiro') {
    return Math.max(3, unit.weapon?.range || 3);
  }
  return unit.weapon?.range || 1;
};

// Verifica se um heroi possui uma magia aprendida em seu grimorio
export const isSpellLearnedByHero = (magicDef: CombatMagicDef, heroMagics: string[] | undefined): boolean => {
  if (!heroMagics || heroMagics.length === 0) return false;
  const targetId = magicDef.id.toLowerCase().replace(/[\s_]/g, '');
  const targetName = magicDef.name.toLowerCase().replace(/[\s_]/g, '');

  return heroMagics.some(m => {
    const raw = m.toLowerCase().replace(/[\s_]/g, '');
    if (targetId === 'trovoada' || targetName === 'trovoada') {
      return raw === 'trovoada' || raw === 'trovaoda' || raw === 'trovao1' || raw === 'trovao';
    }
    if (targetId === 'trovao' || targetName === 'trovao') {
      return raw === 'trovao2' || m.trim() === 'Trovao';
    }
    if (raw === targetId || raw === targetName) return true;
    // Aliases e retrocompatibilidade com saves anteriores
    if ((raw === 'fogo' || raw === 'brasa') && (targetId === 'brasa' || targetName === 'brasa' || targetId === 'fogo' || targetName === 'fogo')) return true;
    if ((raw === 'fogo2' || raw === 'fogo_2' || raw === 'incendio') && (targetId === 'incendio' || targetName === 'incendio' || targetId === 'fogo2' || targetName === 'fogo2')) return true;
    if ((raw === 'gelo2' || raw === 'gelo_2' || raw === 'nevasca') && (targetId === 'nevasca' || targetName === 'nevasca' || targetId === 'gelo2' || targetName === 'gelo2')) return true;
    if ((raw === 'antidotomagico' || raw === 'antidoto') && (targetId === 'remedio' || targetName === 'remedio')) return true;
    return false;
  });
};

const COMBAT_MAGICS_DATA: CombatMagicDef[] = [
  // 1. CURA (Ponto Branco: '○') - Magia restauradora e de recuperacao (Apenas em aliados)
  { id: 'Cura', name: 'Cura', category: 'Cura', cost: 10, element: 'holy', targetType: 'ally', power: 45, desc: 'Prece sagrada que restaura HP de um aliado.' },
  { id: 'Cura 2', name: 'Cura 2', category: 'Cura', cost: 24, element: 'holy', targetType: 'ally', power: 110, desc: 'Restaura grande quantidade de HP de um aliado.' },
  { id: 'Curaga', name: 'Curaga', category: 'Cura', cost: 48, element: 'holy', targetType: 'all_allies', power: 90, desc: 'Prece sagrada que restaura o HP de todo o grupo.' },
  { id: 'Remedio', name: 'Remedio', category: 'Cura', cost: 8, element: 'holy', targetType: 'ally', power: 20, desc: 'Purifica veneno, queimadura e debuffs do aliado.' },
  { id: 'Milagre', name: 'Milagre', category: 'Cura', cost: 55, element: 'holy', targetType: 'all_allies', power: 250, desc: 'Prece suprema que restaura HP maximo e limpa debuffs de todo o grupo.' },

  // 2. ATAQUE (Ponto Preto: '●') - Magia ofensiva de dano elemental e nao-elemental (Apenas em inimigos)
  { id: 'Brasa', name: 'Brasa', category: 'Ataque', cost: 10, element: 'fire', targetType: 'enemy', power: 58, desc: 'Chamas ardentes que causam dano elemental de fogo no alvo.' },
  { id: 'Incendio', name: 'Incendio', category: 'Ataque', cost: 25, element: 'fire', targetType: 'enemy', power: 140, desc: 'Explosao de chamas intensas com dano massivo de fogo.' },
  { id: 'Gelo', name: 'Gelo', category: 'Ataque', cost: 10, element: 'ice', targetType: 'enemy', power: 55, desc: 'Estacas pontiagudas de gelo com dano congelante no alvo.' },
  { id: 'Nevasca', name: 'Nevasca', category: 'Ataque', cost: 25, element: 'ice', targetType: 'enemy', power: 135, desc: 'Tempestade de gelo profundo com alto dano glacial.' },
  { id: 'Trovoada', name: 'Trovoada', category: 'Ataque', cost: 12, element: 'lightning', targetType: 'enemy', power: 65, desc: 'Relampago eletrico veloz de impacto imediato.' },
  { id: 'Trovao', name: 'Trovao', category: 'Ataque', cost: 28, element: 'lightning', targetType: 'enemy', power: 155, desc: 'Descarga eletrica tempestuosa de altissima voltagem.' },
  { id: 'Sismo', name: 'Sismo', category: 'Ataque', cost: 28, element: 'earth', targetType: 'all_enemies', power: 145, desc: 'Terremoto global que atinge todos os inimigos e reduz Defesa.' },
  { id: 'Cometa', name: 'Cometa', category: 'Ataque', cost: 35, element: 'neutral', targetType: 'enemy', power: 180, desc: 'Chuva de 3 meteoros no alvo com explosao astral em area 3x3.' },
  { id: 'Fade', name: 'Fade', category: 'Ataque', cost: 60, element: 'holy', targetType: 'all_enemies', power: 260, desc: 'Luz sagrada primordial em area que expurga todos os inimigos.' },
  { id: 'Flare', name: 'Flare', category: 'Ataque', cost: 65, element: 'fire', targetType: 'enemy', power: 310, desc: 'Explosao de fogo termonuclear suprema com dano igneo devastador.' },

  // 3. EFEITO (Ponto Cinza: '•') - Magia de status e suporte: Buffs em aliados ou Debuffs puros em inimigos (Sem dano direto)
  { id: 'Escudo', name: 'Escudo', category: 'Efeito', cost: 12, targetType: 'ally', desc: 'Envolve o aliado com Escudo por 2 turnos, reduzindo o dano recebido em 65 por cento.' },
  { id: 'Furia', name: 'Furia', category: 'Efeito', cost: 14, targetType: 'ally', desc: 'Energiza o aliado aumentando em 25 por cento o Poder de Batalha por 3 turnos.' },
  { id: 'Pressa', name: 'Pressa', category: 'Efeito', cost: 16, targetType: 'ally', desc: 'Aumenta a Velocidade em 30 por cento e o Movimento em 1 por 3 turnos.' },
  { id: 'Lentidao', name: 'Lentidao', category: 'Efeito', cost: 12, targetType: 'enemy', desc: 'Reduz em 30 por cento a Velocidade e em 1 o movimento do alvo por 3 turnos.' },
  { id: 'Sono', name: 'Sono', category: 'Efeito', cost: 15, targetType: 'enemy', desc: 'Faz o alvo dormir por 2 turnos ou ate sofrer qualquer dano direto.' },
  { id: 'Veneno', name: 'Veneno', category: 'Efeito', cost: 10, element: 'poison', targetType: 'enemy', desc: 'Infecta o alvo com veneno que drena 5 por cento do HP por turno.' },
  { id: 'Geada', name: 'Geada', category: 'Efeito', cost: 14, element: 'ice', targetType: 'enemy', desc: 'Congela o alvo por 1 turno e aplica Lentidao ao derreter.' },
  { id: 'Cegueira', name: 'Cegueira', category: 'Efeito', cost: 10, targetType: 'enemy', desc: 'Ofusca a visao do alvo dando 40 por cento de chance de errar golpes e magias.' },
  { id: 'Silencio', name: 'Silencio', category: 'Efeito', cost: 12, targetType: 'enemy', desc: 'Impede o inimigo de conjurar magias e tecnicas por 3 turnos.' },
  { id: 'Desarmar', name: 'Desarmar', category: 'Efeito', cost: 12, targetType: 'enemy', desc: 'Quebra a postura reduzindo a Defesa do alvo em 25 por cento por 3 turnos.' },
];

const COMBAT_ITEMS_DATA: CombatItemDef[] = [
  { id: 'potion', name: 'Pocao de Cura', desc: 'Restaura 50 HP de um aliado.', type: 'heal_hp', value: 50 },
  { id: 'super_potion', name: 'Super Pocao', desc: 'Restaura 120 HP de um aliado.', type: 'heal_hp', value: 120 },
  { id: 'ether', name: 'Eter', desc: 'Restaura 40 MP de um aliado.', type: 'heal_mp', value: 40 },
  { id: 'antidote', name: 'Antidoto', desc: 'Cura efeitos de veneno e queimadura.', type: 'cure_debuff', value: 0 },
  { id: 'elixir', name: 'Elixir', desc: 'Restaura 100 HP e 50 MP de um aliado.', type: 'heal_all', value: 100 },
];

export type ElementType = 'Fogo' | 'Gelo' | 'Trovao' | 'Veneno' | 'Terra' | 'Luz';

export interface EnemyWeaknessInfo {
  element: ElementType;
  badgeBg: string;
  badgeBorder: string;
  badgeText: string;
  desc: string;
}

const isSecretRiftBoss = (unit: CombatUnit): boolean => {
  const idLower = (unit.id || '').toLowerCase();
  const typeLower = (unit.enemyType || '').toLowerCase();
  const type2Lower = ((unit as any).type || '').toLowerCase();
  return idLower === 'boss_secret_rift' || typeLower === 'boss_secret_rift' || type2Lower === 'boss_secret_rift';
};

const doesUnitEvadeAttack = (unit: CombatUnit): boolean => {
  if (unit.debuffs?.some(d => d.type === 'freeze' || d.type === 'sleep')) return false;
  const evasionPct = unit.stats.evasion || 0;
  if (evasionPct <= 0) return false;
  return Math.random() * 100 < evasionPct;
};

export const getEnemyWeakness = (unit: CombatUnit): EnemyWeaknessInfo => {
  const nameLower = (unit.name || '').toLowerCase();
  const idLower = (unit.id || '').toLowerCase();
  const type = unit.enemyType || (nameLower.includes('slime') ? 'slime' : nameLower.includes('goblin') ? 'goblin' : nameLower.includes('orc') ? 'orc' : nameLower.includes('elemental') ? 'elemental' : 'boss');

  if (isSecretRiftBoss(unit)) {
    return { element: 'Veneno', badgeBg: 'bg-fuchsia-950/90', badgeBorder: 'border-fuchsia-500', badgeText: 'text-fuchsia-200', desc: 'Esquiva 99.999 por cento e Bloqueio Magico 100 por cento - apenas debuffs funcionam' };
  }

  // 1. Specific Dungeon Bosses & Mini-Bosses
  // PRELUDIO (Caverna de Pedra e Gargula)
  if (idLower.includes('preludio') || nameLower.includes('gargula') || nameLower.includes('guardiao de pedra')) {
    return { element: 'Trovao', badgeBg: 'bg-amber-950/90', badgeBorder: 'border-amber-500', badgeText: 'text-amber-300', desc: 'Vulneravel a Relampagos e Quebra' };
  }

  // DESAFIO (Cidadela dos Campeoes)
  if (idLower.includes('desafio') || nameLower.includes('campeao') || nameLower.includes('duelista')) {
    if (idLower.includes('mini') || nameLower.includes('duelista')) {
      return { element: 'Fogo', badgeBg: 'bg-red-950/90', badgeBorder: 'border-red-500', badgeText: 'text-red-300', desc: 'Vulneravel a Chamas Purificadoras' };
    }
    return { element: 'Trovao', badgeBg: 'bg-amber-950/90', badgeBorder: 'border-amber-500', badgeText: 'text-amber-300', desc: 'Vulneravel a Conducao Eletrica' };
  }

  // TERRA (Lich / Golem de Granito)
  if (idLower.includes('terra') || nameLower.includes('lich') || nameLower.includes('granito')) {
    if (idLower.includes('mini') || nameLower.includes('granito')) {
      return { element: 'Trovao', badgeBg: 'bg-amber-950/90', badgeBorder: 'border-amber-500', badgeText: 'text-amber-300', desc: 'Vulneravel a Fratura Eletrica' };
    }
    return { element: 'Fogo', badgeBg: 'bg-red-950/90', badgeBorder: 'border-red-500', badgeText: 'text-red-300', desc: 'Vulneravel a Chamas Purificadoras' };
  }

  // FOGO (Marilith / Salamandra de Lava)
  if (idLower.includes('fogo') || nameLower.includes('marilith') || nameLower.includes('salamandra') || type === 'elemental_fogo') {
    return { element: 'Gelo', badgeBg: 'bg-cyan-950/90', badgeBorder: 'border-cyan-500', badgeText: 'text-cyan-300', desc: 'Vulneravel ao Resfriamento Glacial' };
  }

  // AGUA (Kraken / Sirena do Abismo)
  if (idLower.includes('agua') || nameLower.includes('kraken') || nameLower.includes('sirena')) {
    return { element: 'Trovao', badgeBg: 'bg-amber-950/90', badgeBorder: 'border-amber-500', badgeText: 'text-amber-300', desc: 'Vulneravel a Descargas Eletricas' };
  }

  // AR (Tiamat / Gargula dos Ventos)
  if (idLower.includes('ar') || nameLower.includes('tiamat')) {
    if (idLower.includes('mini') || nameLower.includes('gargula')) {
      return { element: 'Gelo', badgeBg: 'bg-cyan-950/90', badgeBorder: 'border-cyan-500', badgeText: 'text-cyan-300', desc: 'Vulneravel ao Frio Glacial' };
    }
    return { element: 'Veneno', badgeBg: 'bg-emerald-950/90', badgeBorder: 'border-emerald-500', badgeText: 'text-emerald-300', desc: 'Vulneravel a Toxinas Arcanas' };
  }

  // FINAL / CHAOS (Arauto das Trevas / Chaos Supremo / Forma Cosmica)
  if (nameLower.includes('cosmica') || nameLower.includes('forma cosmica')) {
    return { element: 'Luz', badgeBg: 'bg-yellow-950/90', badgeBorder: 'border-yellow-400', badgeText: 'text-yellow-200', desc: 'Vulneravel a Radiance Sagrada' };
  }
  if (idLower.includes('final') || idLower.includes('chaos') || nameLower.includes('chaos') || nameLower.includes('arauto')) {
    if (idLower.includes('mini') || nameLower.includes('arauto')) {
      return { element: 'Fogo', badgeBg: 'bg-red-950/90', badgeBorder: 'border-red-500', badgeText: 'text-red-300', desc: 'Vulneravel a Chamas e Luz' };
    }
    return { element: 'Trovao', badgeBg: 'bg-amber-950/90', badgeBorder: 'border-amber-500', badgeText: 'text-amber-300', desc: 'Vulneravel a Trovao Primordial' };
  }

  // Standard regular enemies
  if (type === 'slime') {
    return { element: 'Fogo', badgeBg: 'bg-red-950/90', badgeBorder: 'border-red-500', badgeText: 'text-red-300', desc: 'Vulneravel a Chamas' };
  }
  if (type === 'goblin') {
    return { element: 'Trovao', badgeBg: 'bg-amber-950/90', badgeBorder: 'border-amber-500', badgeText: 'text-amber-300', desc: 'Vulneravel a Eletricidade' };
  }
  if (type === 'orc') {
    return { element: 'Veneno', badgeBg: 'bg-emerald-950/90', badgeBorder: 'border-emerald-500', badgeText: 'text-emerald-300', desc: 'Vulneravel a Toxinas' };
  }
  if (type === 'bandido') {
    return { element: 'Gelo', badgeBg: 'bg-cyan-950/90', badgeBorder: 'border-cyan-500', badgeText: 'text-cyan-300', desc: 'Vulneravel ao Congelamento' };
  }
  if (type === 'cavaleiro_renegado') {
    return { element: 'Trovao', badgeBg: 'bg-amber-950/90', badgeBorder: 'border-amber-500', badgeText: 'text-amber-300', desc: 'Vulneravel a Descargas Eletricas' };
  }
  if (type === 'elemental') {
    return { element: 'Gelo', badgeBg: 'bg-cyan-950/90', badgeBorder: 'border-cyan-500', badgeText: 'text-cyan-300', desc: 'Vulneravel ao Congelamento' };
  }

  return { element: 'Fogo', badgeBg: 'bg-red-950/90', badgeBorder: 'border-red-500', badgeText: 'text-red-300', desc: 'Vulneravel ao Fogo' };
};

export const getEnemyResistances = (unit: CombatUnit): string[] => {
  const idLower = (unit.id || '').toLowerCase();
  const typeLower = (unit.enemyType || '').toLowerCase();
  const nameLower = (unit.name || '').toLowerCase();

  if (isSecretRiftBoss(unit)) {
    return ['fire', 'ice', 'lightning', 'earth', 'holy'];
  }
  if (nameLower.includes('cosmica') || nameLower.includes('forma cosmica')) {
    return ['fire', 'ice', 'earth', 'poison'];
  }
  if (idLower.includes('fogo') || typeLower.includes('fogo') || nameLower.includes('marilith') || nameLower.includes('salamandra')) {
    return ['fire'];
  }
  if (idLower.includes('agua') || typeLower.includes('agua') || nameLower.includes('kraken') || nameLower.includes('sirena')) {
    return ['ice'];
  }
  if (idLower.includes('terra') || typeLower.includes('terra') || nameLower.includes('lich') || nameLower.includes('granito')) {
    return ['earth', 'poison'];
  }
  if (idLower.includes('ar') || typeLower.includes('ar') || nameLower.includes('tiamat')) {
    return ['lightning'];
  }
  if (idLower.includes('preludio') || nameLower.includes('gargula')) {
    return ['earth'];
  }
  if (idLower.includes('desafio') || nameLower.includes('campeao')) {
    return ['poison'];
  }
  if (idLower.includes('final') || idLower.includes('chaos') || nameLower.includes('chaos')) {
    return ['poison', 'earth'];
  }
  return [];
};

export const isCombatBossUnit = (u: CombatUnit): boolean => {
  if (u.isPlayer) return false;
  const idLower = (u.id || '').toLowerCase();
  const typeLower = (u.enemyType || '').toLowerCase();
  const nameLower = (u.name || '').toLowerCase();
  return (
    u.isBoss === true ||
    idLower === 'boss' ||
    idLower === 'boss_preludio' ||
    idLower === 'boss_desafio' ||
    idLower === 'boss_terra' ||
    idLower === 'boss_fogo' ||
    idLower === 'boss_agua' ||
    idLower === 'boss_ar' ||
    idLower === 'boss_final' ||
    idLower === 'boss_chaos' ||
    idLower === 'boss_secret_rift' ||
    idLower.startsWith('boss_') ||
    typeLower === 'boss_secret_rift' ||
    typeLower.startsWith('boss') ||
    nameLower.includes('chaos') ||
    nameLower.includes('marilith') ||
    nameLower.includes('kraken') ||
    nameLower.includes('tiamat') ||
    nameLower.includes('lich') ||
    nameLower.includes('gargula')
  );
};

export const isCombatMiniBossUnit = (u: CombatUnit): boolean => {
  if (u.isPlayer) return false;
  const idLower = (u.id || '').toLowerCase();
  const typeLower = (u.enemyType || '').toLowerCase();
  const nameLower = (u.name || '').toLowerCase();
  return (
    u.isMiniBoss === true ||
    idLower.startsWith('mini_boss_') ||
    typeLower.startsWith('mini_boss') ||
    nameLower.includes('arauto') ||
    nameLower.includes('salamandra') ||
    nameLower.includes('sirena') ||
    nameLower.includes('duelista') ||
    nameLower.includes('granito') ||
    nameLower.includes('obsidiana')
  );
};

export const generateRoundTokens = (unitList: CombatUnit[], roundNum: number): string[] => {
  const aliveUnits = unitList.filter(u => u.stats.hp > 0);
  const tokenEntries: { token: string; vel: number }[] = [];

  aliveUnits.forEach(u => {
    tokenEntries.push({
      token: u.id,
      vel: u.stats.vel || 15
    });

    if (isCombatBossUnit(u)) {
      tokenEntries.push({
        token: `${u.id}__act2`,
        vel: Math.max(1, Math.round((u.stats.vel || 15) * 0.65))
      });
    }

    if (isCombatMiniBossUnit(u) && roundNum % 2 === 0) {
      tokenEntries.push({
        token: `${u.id}__act2`,
        vel: Math.max(1, Math.round((u.stats.vel || 15) * 0.65))
      });
    }
  });

  tokenEntries.sort((a, b) => b.vel - a.vel);
  return tokenEntries.map(e => e.token);
};

export interface BossActionPlan {
  moveName: string;
  isAoE: boolean;
  dmgMult: number;
  debuffType?: 'burn' | 'poison' | 'freeze' | 'sleep' | 'slow' | 'blind' | 'silence' | 'break_def';
  announcement: string;
  magicKind: string;
}

export const getBossSpecialMove = (
  unit: CombatUnit,
  chaosPhase: number
): BossActionPlan => {
  const idLower = (unit.id || '').toLowerCase();
  const nameLower = (unit.name || '').toLowerCase();

  // 0. MULHER MISTERIOSA (Chefe Secreto da Fenda)
  if (idLower === 'boss_secret_rift' || nameLower.includes('mulher misteriosa')) {
    if (Math.random() < 0.50) {
      return {
        moveName: 'Colapso Sem Roteiro',
        isAoE: true,
        dmgMult: 1.55,
        debuffType: 'break_def',
        magicKind: 'Cosmos',
        announcement: 'quebra a quarta parede com Colapso Sem Roteiro!'
      };
    }
    return {
      moveName: 'Rajada de Submetralhadora',
      isAoE: false,
      dmgMult: 2.0,
      debuffType: 'blind',
      magicKind: 'Tiros',
      announcement: 'descarrega um pente inteiro com Rajada de Submetralhadora!'
    };
  }

  // 1. FINAL / CHAOS
  if (!idLower.includes('mini_boss') && (idLower.includes('chaos') || idLower.includes('final') || nameLower.includes('chaos'))) {
    if (chaosPhase === 2) {
      const roll = Math.random();
      if (roll < 0.35) {
        return {
          moveName: 'Supernova do Apocalipse',
          isAoE: true,
          dmgMult: 2.10,
          debuffType: 'burn',
          magicKind: 'Supernova',
          announcement: 'detona a cataclismica Supernova do Apocalipse!'
        };
      } else if (roll < 0.70) {
        return {
          moveName: 'Vortice do Fim dos Tempos',
          isAoE: true,
          dmgMult: 1.90,
          debuffType: 'slow',
          magicKind: 'Vortice',
          announcement: 'traga a realidade com Vortice do Fim dos Tempos!'
        };
      } else {
        return {
          moveName: 'Grito Primordial da Destruicao',
          isAoE: true,
          dmgMult: 1.95,
          debuffType: 'break_def',
          magicKind: 'Grito',
          announcement: 'ecoara o infinito com Grito Primordial da Destruicao!'
        };
      }
    } else {
      if (Math.random() < 0.60) {
        return {
          moveName: 'Colapso do Cosmos',
          isAoE: true,
          dmgMult: 1.75,
          debuffType: 'break_def',
          magicKind: 'Cosmos',
          announcement: 'distorce o espaco com Colapso do Cosmos!'
        };
      } else {
        return {
          moveName: 'Raio do Juizo Final',
          isAoE: false,
          dmgMult: 1.85,
          debuffType: 'burn',
          magicKind: 'Juizo',
          announcement: 'dispara o fulminante Raio do Juizo Final!'
        };
      }
    }
  }

  // 2. ARAUTO (Mini-Boss Final)
  if (idLower.includes('mini_boss_final') || nameLower.includes('arauto')) {
    if (Math.random() < 0.50) {
      return {
        moveName: 'Julgamento Apocaliptico do Arauto',
        isAoE: true,
        dmgMult: 1.65,
        debuffType: 'break_def',
        magicKind: 'Julgamento',
        announcement: 'declara o Julgamento Apocaliptico do Arauto!'
      };
    } else {
      return {
        moveName: 'Cetro da Perdicao',
        isAoE: false,
        dmgMult: 1.75,
        debuffType: 'silence',
        magicKind: 'Perdicao',
        announcement: 'golpeia com o Cetro da Perdicao!'
      };
    }
  }

  // 3. TIAMAT (Boss Ar)
  if (idLower.includes('boss_ar') || nameLower.includes('tiamat')) {
    if (Math.random() < 0.55) {
      return {
        moveName: 'Sopro Eletrico Primordial',
        isAoE: true,
        dmgMult: 1.70,
        debuffType: 'blind',
        magicKind: 'Trovoada',
        announcement: 'dispara o titanico Sopro Eletrico Primordial!'
      };
    } else {
      return {
        moveName: 'Presas Venenosas do Firmamento',
        isAoE: false,
        dmgMult: 1.80,
        debuffType: 'poison',
        magicKind: 'Presas',
        announcement: 'rasga com Presas Venenosas do Firmamento!'
      };
    }
  }

  // 4. QUIMERA / GARGULA DO AR (Mini-Boss Ar)
  if (idLower.includes('mini_boss_ar') || (idLower.includes('ar') && idLower.includes('mini'))) {
    if (Math.random() < 0.45) {
      return {
        moveName: 'Tempestade Eletrica Celestial',
        isAoE: true,
        dmgMult: 1.55,
        debuffType: 'blind',
        magicKind: 'Trovao',
        announcement: 'desencadeia Tempestade Eletrica Celestial!'
      };
    } else {
      return {
        moveName: 'Bote Aereo Eletrizante',
        isAoE: false,
        dmgMult: 1.65,
        debuffType: 'silence',
        magicKind: 'Raio',
        announcement: 'mergulha dos ceus com Bote Aereo Eletrizante!'
      };
    }
  }

  // 5. KRAKEN (Boss Agua)
  if (idLower.includes('boss_agua') || nameLower.includes('kraken')) {
    if (Math.random() < 0.55) {
      return {
        moveName: 'Maremoto Devastador do Abismo',
        isAoE: true,
        dmgMult: 1.65,
        debuffType: 'slow',
        magicKind: 'Tsunami',
        announcement: 'convoca o catastrofico Maremoto Devastador do Abismo!'
      };
    } else {
      return {
        moveName: 'Tentaculos Esmagadores',
        isAoE: false,
        dmgMult: 1.75,
        debuffType: 'freeze',
        magicKind: 'Esmagamento',
        announcement: 'espreme com Tentaculos Esmagadores!'
      };
    }
  }

  // 6. SIRENA ABISSAL (Mini-Boss Agua)
  if (idLower.includes('mini_boss_agua') || nameLower.includes('sirena') || (idLower.includes('agua') && idLower.includes('mini'))) {
    if (Math.random() < 0.45) {
      return {
        moveName: 'Canto Hipnotico do Abismo',
        isAoE: true,
        dmgMult: 1.45,
        debuffType: 'sleep',
        magicKind: 'Voz Abissal',
        announcement: 'entoa o melodico Canto Hipnotico do Abismo!'
      };
    } else {
      return {
        moveName: 'Chicote de Agua Abissal',
        isAoE: false,
        dmgMult: 1.60,
        debuffType: 'slow',
        magicKind: 'Agua',
        announcement: 'chicotela com Chicote de Agua Abissal!'
      };
    }
  }

  // 7. MARILITH (Boss Fogo)
  if (idLower.includes('boss_fogo') || nameLower.includes('marilith')) {
    if (Math.random() < 0.55) {
      return {
        moveName: 'Inferno das Seis Laminas de Fogo',
        isAoE: true,
        dmgMult: 1.65,
        debuffType: 'burn',
        magicKind: 'Flare',
        announcement: 'gira com o furioso Inferno das Seis Laminas de Fogo!'
      };
    } else {
      return {
        moveName: 'Danca Magmatica Incandescente',
        isAoE: false,
        dmgMult: 1.75,
        debuffType: 'break_def',
        magicKind: 'Corte Igneo',
        announcement: 'desfere a violenta Danca Magmatica Incandescente!'
      };
    }
  }

  // 8. SALAMANDRA (Mini-Boss Fogo)
  if (idLower.includes('mini_boss_fogo') || nameLower.includes('salamandra') || (idLower.includes('fogo') && idLower.includes('mini'))) {
    if (Math.random() < 0.45) {
      return {
        moveName: 'Onda Calorifica Eruptiva',
        isAoE: true,
        dmgMult: 1.50,
        debuffType: 'burn',
        magicKind: 'Incendio',
        announcement: 'expele lava com Onda Calorifica Eruptiva!'
      };
    } else {
      return {
        moveName: 'Presas Incandescentes',
        isAoE: false,
        dmgMult: 1.60,
        debuffType: 'burn',
        magicKind: 'Fogo',
        announcement: 'morde com Presas Incandescentes!'
      };
    }
  }

  // 9. LICH (Boss Terra)
  if (idLower.includes('boss_terra') || nameLower.includes('lich')) {
    if (Math.random() < 0.55) {
      return {
        moveName: 'Necro-Pulso do Sepulcro',
        isAoE: true,
        dmgMult: 1.60,
        debuffType: 'poison',
        magicKind: 'Morte',
        announcement: 'libera energia funebre com Necro-Pulso do Sepulcro!'
      };
    } else {
      return {
        moveName: 'Ceifador de Almas',
        isAoE: false,
        dmgMult: 1.70,
        debuffType: 'silence',
        magicKind: 'Ceifador',
        announcement: 'conjura o toque fatal de Ceifador de Almas!'
      };
    }
  }

  // 10. GOLEM DE OBSIDIANA (Mini-Boss Terra)
  if (idLower.includes('mini_boss_terra') || (idLower.includes('terra') && idLower.includes('mini'))) {
    if (Math.random() < 0.45) {
      return {
        moveName: 'Desmoronamento da Caverna',
        isAoE: true,
        dmgMult: 1.50,
        debuffType: 'slow',
        magicKind: 'Sismo',
        announcement: 'abala o teto com Desmoronamento da Caverna!'
      };
    } else {
      return {
        moveName: 'Martelo de Obsidiana',
        isAoE: false,
        dmgMult: 1.60,
        debuffType: 'break_def',
        magicKind: 'Esmagamento',
        announcement: 'desfere Martelo de Obsidiana!'
      };
    }
  }

  // 11. CAVALEIRO RENEGADO (Boss Desafio)
  if (idLower.includes('boss_desafio') || nameLower.includes('campeao')) {
    if (Math.random() < 0.50) {
      return {
        moveName: 'Julgamento das Sombras',
        isAoE: true,
        dmgMult: 1.50,
        debuffType: 'break_def',
        magicKind: 'Escuridao',
        announcement: 'irrompe em colera com Julgamento das Sombras!'
      };
    } else {
      return {
        moveName: 'Lamina do Abismo Profano',
        isAoE: false,
        dmgMult: 1.65,
        debuffType: 'burn',
        magicKind: 'Corte Negro',
        announcement: 'desfere Lamina do Abismo Profano!'
      };
    }
  }

  // 12. DUELISTA ESPECTRAL (Mini-Boss Desafio)
  if (idLower.includes('mini_boss_desafio') || nameLower.includes('duelista')) {
    if (Math.random() < 0.45) {
      return {
        moveName: 'Danca Fantasmagorica das Laminas',
        isAoE: true,
        dmgMult: 1.45,
        debuffType: 'break_def',
        magicKind: 'Sombra',
        announcement: 'executa Danca Fantasmagorica das Laminas!'
      };
    } else {
      return {
        moveName: 'Estocada do Vazio Espectral',
        isAoE: false,
        dmgMult: 1.60,
        debuffType: 'silence',
        magicKind: 'Perfurante',
        announcement: 'desfere Estocada do Vazio Espectral!'
      };
    }
  }

  // 13. GARGULA ALADA (Boss Preludio / Boss default)
  if (idLower.includes('boss_preludio') || idLower === 'boss' || nameLower.includes('gargula')) {
    if (Math.random() < 0.50) {
      return {
        moveName: 'Vendaval Cortante da Gargula',
        isAoE: true,
        dmgMult: 1.45,
        debuffType: 'blind',
        magicKind: 'Nevasca',
        announcement: 'bate as asas gerando Vendaval Cortante da Gargula!'
      };
    } else {
      return {
        moveName: 'Garras Petrificantes',
        isAoE: false,
        dmgMult: 1.55,
        debuffType: 'slow',
        magicKind: 'Garra',
        announcement: 'desfere Garras Petrificantes com crueldade!'
      };
    }
  }

  // 14. GOLEM DE GRANITO (Mini-Boss Preludio)
  if (idLower.includes('mini_boss_preludio') || nameLower.includes('granito')) {
    if (Math.random() < 0.45) {
      return {
        moveName: 'Impacto Sismico de Rocha',
        isAoE: true,
        dmgMult: 1.40,
        debuffType: 'slow',
        magicKind: 'Sismo',
        announcement: 'esmaga o solo com Impacto Sismico de Rocha!'
      };
    } else {
      return {
        moveName: 'Punho Demolidor de Granito',
        isAoE: false,
        dmgMult: 1.50,
        debuffType: 'break_def',
        magicKind: 'Impacto',
        announcement: 'desfere Punho Demolidor de Granito!'
      };
    }
  }

  // Fallback for generic boss
  return {
    moveName: 'Sopro Primordial Ancestral',
    isAoE: Math.random() < 0.40,
    dmgMult: 1.45,
    debuffType: 'burn',
    magicKind: 'Fogo',
    announcement: 'canaliza o temivel Sopro Primordial Ancestral!'
  };
};

export interface DebuffVisualInfo {
  icon: string;
  label: string;
  badgeClass: string;
  expireMsg: (name: string) => string;
}

export const getDebuffVisual = (type: string): DebuffVisualInfo => {
  switch (type) {
    case 'burn':
      return {
        icon: 'FOGO',
        label: 'QUEIMADURA',
        badgeClass: 'bg-red-950 border-red-500 text-amber-300 shadow-[0_0_8px_rgba(239,68,68,0.8)]',
        expireMsg: (name: string) => `O efeito de Queimadura em ${name} apagou!`
      };
    case 'poison':
      return {
        icon: 'VEN',
        label: 'VENENO',
        badgeClass: 'bg-purple-950 border-purple-400 text-purple-200 shadow-[0_0_8px_rgba(168,85,247,0.8)]',
        expireMsg: (name: string) => `O efeito de Veneno em ${name} passou!`
      };
    case 'freeze':
      return {
        icon: 'GELO',
        label: 'CONGELADO',
        badgeClass: 'bg-cyan-950 border-cyan-400 text-cyan-200 shadow-[0_0_8px_rgba(6,182,212,0.8)]',
        expireMsg: (name: string) => `O gelo sobre ${name} derreteu!`
      };
    case 'sleep':
      return {
        icon: 'SONO',
        label: 'SONO',
        badgeClass: 'bg-indigo-950 border-indigo-400 text-indigo-200 shadow-[0_0_8px_rgba(129,140,248,0.8)]',
        expireMsg: (name: string) => `${name} acordou do sono!`
      };
    case 'slow':
      return {
        icon: 'LENT',
        label: 'LENTIDAO',
        badgeClass: 'bg-blue-950 border-blue-400 text-sky-200 shadow-[0_0_8px_rgba(56,189,248,0.8)]',
        expireMsg: (name: string) => `O efeito de Lentidao em ${name} passou!`
      };
    case 'blind':
      return {
        icon: 'CEGO',
        label: 'CEGUEIRA',
        badgeClass: 'bg-zinc-950 border-zinc-500 text-zinc-300 shadow-[0_0_8px_rgba(161,161,170,0.8)]',
        expireMsg: (name: string) => `A visao de ${name} foi restaurada!`
      };
    case 'silence':
      return {
        icon: 'SIL',
        label: 'SILENCIO',
        badgeClass: 'bg-amber-950 border-amber-500 text-yellow-200 shadow-[0_0_8px_rgba(245,158,11,0.8)]',
        expireMsg: (name: string) => `O efeito de Silencio em ${name} dissipou!`
      };
    case 'break_def':
      return {
        icon: 'DES',
        label: 'DESARMADO',
        badgeClass: 'bg-orange-950 border-orange-500 text-orange-200 shadow-[0_0_8px_rgba(249,115,22,0.8)]',
        expireMsg: (name: string) => `A postura de ${name} se recuperou!`
      };
    case 'shield':
      return {
        icon: 'ESC',
        label: 'ESCUDO',
        badgeClass: 'bg-sky-950 border-cyan-400 text-cyan-200 shadow-[0_0_8px_rgba(56,189,248,0.85)]',
        expireMsg: (name: string) => `O Escudo protetor em ${name} dissipou!`
      };
    case 'buff_atk':
      return {
        icon: 'ATK+',
        label: 'FURIA',
        badgeClass: 'bg-rose-950 border-rose-400 text-rose-200 shadow-[0_0_8px_rgba(244,63,94,0.85)]',
        expireMsg: (name: string) => `O efeito de Furia em ${name} passou!`
      };
    case 'buff_def':
      return {
        icon: 'DEF+',
        label: 'POSTURA',
        badgeClass: 'bg-emerald-950 border-emerald-400 text-emerald-200 shadow-[0_0_8px_rgba(16,185,129,0.85)]',
        expireMsg: (name: string) => `O bonus de Defesa em ${name} passou!`
      };
    case 'haste':
      return {
        icon: 'VEL+',
        label: 'PRESSA',
        badgeClass: 'bg-amber-950 border-yellow-400 text-yellow-200 shadow-[0_0_8px_rgba(250,204,21,0.85)]',
        expireMsg: (name: string) => `O efeito de Pressa em ${name} passou!`
      };
    default:
      return {
        icon: 'DEBUFF',
        label: 'DEBUFF',
        badgeClass: 'bg-slate-900 border-slate-500 text-slate-200 shadow-[0_0_8px_rgba(100,116,139,0.8)]',
        expireMsg: (name: string) => `O efeito negativo em ${name} passou!`
      };
  }
};

let globalCombatEffectCounter = 0;
const generateUniqueEffectId = (): number => {
  globalCombatEffectCounter = (globalCombatEffectCounter + 1) % 1000000;
  return Date.now() * 1000 + globalCombatEffectCounter;
};

export const getDungeonReinforcementEnemyType = (currentMapId: MapId, unit: CombatUnit): EnemyType => {
  if (currentMapId.startsWith('DUNGEON_PRELUDIO')) {
    const list: EnemyType[] = ['lobo', 'esqueleto', 'goblin'];
    return list[Math.floor(Math.random() * list.length)];
  }
  if (currentMapId.startsWith('DUNGEON_PASSAGEM')) {
    const list: EnemyType[] = ['bandido', 'cavaleiro_renegado'];
    return list[Math.floor(Math.random() * list.length)];
  }
  if (currentMapId.startsWith('DUNGEON_DESAFIO')) {
    const list: EnemyType[] = ['cavaleiro_renegado', 'esqueleto', 'fantasma'];
    return list[Math.floor(Math.random() * list.length)];
  }
  if (currentMapId.startsWith('DUNGEON_TERRA')) {
    const list: EnemyType[] = ['golem_pedra', 'orc', 'escorpiao'];
    return list[Math.floor(Math.random() * list.length)];
  }
  if (currentMapId.startsWith('DUNGEON_FOGO')) {
    const list: EnemyType[] = ['dragao_lava', 'salamandra', 'elemental_fogo'];
    return list[Math.floor(Math.random() * list.length)];
  }
  if (currentMapId.startsWith('DUNGEON_AGUA')) {
    const list: EnemyType[] = ['serpente_mar', 'medusa', 'pirata_fantasma'];
    return list[Math.floor(Math.random() * list.length)];
  }
  if (currentMapId.startsWith('DUNGEON_AR')) {
    const list: EnemyType[] = ['harpa', 'mago_arcano', 'elemental'];
    return list[Math.floor(Math.random() * list.length)];
  }
  if (currentMapId.startsWith('DUNGEON_FINAL')) {
    const list: EnemyType[] = ['quimera', 'demonio_vazio', 'cavaleiro_apocalipse'];
    return list[Math.floor(Math.random() * list.length)];
  }

  const unitEnemyType = (unit as any).enemyType || (unit as any).type;
  const isBossOrMini = unit.isBoss === true || unit.isMiniBoss === true || unit.id === 'boss' || unit.id?.startsWith('boss_') || unit.id?.startsWith('mini_boss_');

  if (!isBossOrMini && unitEnemyType && ENEMY_TEMPLATES[unitEnemyType as EnemyType]) {
    return unitEnemyType as EnemyType;
  }

  const fallbackList: EnemyType[] = ['goblin', 'lobo', 'esqueleto', 'slime'];
  return fallbackList[Math.floor(Math.random() * fallbackList.length)];
};

const VictoryExpBar: React.FC<{
  initialLevel: number;
  initialExp: number;
  expGained: number;
  isMobile: boolean;
}> = ({ initialLevel, initialExp, expGained, isMobile }) => {
  const [addedExp, setAddedExp] = useState(0);
  const [isFilling, setIsFilling] = useState(expGained > 0);

  useEffect(() => {
    if (expGained <= 0) {
      setAddedExp(0);
      setIsFilling(false);
      return;
    }

    setAddedExp(0);
    setIsFilling(true);

    let rafId = 0;
    const delayMs = 200;
    const durationMs = 1050;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime - delayMs;
      if (elapsed < 0) {
        rafId = requestAnimationFrame(tick);
        return;
      }
      const t = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setAddedExp(expGained * eased);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setAddedExp(expGained);
        setIsFilling(false);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [initialLevel, initialExp, expGained]);

  let dispLevel = Math.max(1, initialLevel);
  let dispExp = Math.max(0, initialExp) + addedExp;
  while (dispExp >= dispLevel * 100) {
    dispExp -= dispLevel * 100;
    dispLevel++;
  }
  const reqExp = dispLevel * 100;
  const fillRatio = reqExp > 0 ? Math.max(0, Math.min(1, dispExp / reqExp)) : 0;

  return (
    <div className="w-full flex flex-col gap-1 pt-0.5">
      <div
        className={`relative w-full h-3 sm:h-3.5 bg-slate-950/90 border rounded-sm overflow-hidden shadow-[inset_0_1px_3px_rgba(0,0,0,0.9)] transition-all duration-300 ${
          isFilling
            ? 'border-yellow-300/90 shadow-[0_0_12px_rgba(250,204,21,0.65)]'
            : 'border-slate-500/80'
        }`}
      >
        <div
          className="relative h-full bg-gradient-to-r from-amber-500 via-yellow-400 to-yellow-200 overflow-hidden"
          style={{ width: `${(fillRatio * 100).toFixed(2)}%` }}
        >
          {isFilling && fillRatio > 0.01 && (
            <>
              <div className="absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-white/75 to-transparent victory-exp-shimmer" />
              <div className="absolute right-0 top-0 bottom-0 w-1.5 bg-white/95 shadow-[0_0_8px_#fef08a]" />
            </>
          )}
        </div>
      </div>
      <div
        className={`flex justify-between items-center text-amber-200/90 font-bold tracking-wide ${
          isMobile ? 'text-[18px] leading-[16px]' : 'text-[22px] leading-[18px]'
        }`}
      >
        <span>NV {dispLevel}</span>
        <span>{Math.floor(dispExp)} / {reqExp} EXP</span>
      </div>
    </div>
  );
};

export const Combat: React.FC<CombatProps> = ({ mapId, terrainContext, playerUnits, enemyUnits, inventory, onVictory, onDefeat, onEscape, onUpdateInventory }) => {
  const { isMobile } = useDeviceMode();
  const combatSceneTextures = useMemo(() => generateCombatSceneTextures(), []);
  const tileType = terrainContext?.tileType;
  const nearTrees = terrainContext?.nearTrees;
  const nearMountains = terrainContext?.nearMountains;
  const nearRocks = terrainContext?.nearRocks;
  const nearSand = terrainContext?.nearSand;
  const nearWater = terrainContext?.nearWater;

  const biomeProfile = useMemo(
    () =>
      getCombatBiomeProfile(mapId, {
        tileType,
        nearTrees,
        nearMountains,
        nearRocks,
        nearSand,
        nearWater,
      }),
    [mapId, tileType, nearTrees, nearMountains, nearRocks, nearSand, nearWater]
  );
  const currentCombatTex = combatSceneTextures[biomeProfile.sceneId] || combatSceneTextures.grass_plain;

  const [units, setUnits] = useState<CombatUnit[]>([]);
  const [elevations, setElevations] = useState<number[][]>([]);
  const [turnQueue, setTurnQueue] = useState<string[]>([]);
  const [sceneryItems, setSceneryItems] = useState<{x: number, y: number, propType: CombatSceneryPropType}[]>([]);
  const [actionText, setActionText] = useState<{text: string, id: number} | null>(null);
  const [prologueEscapeScolded, setPrologueEscapeScolded] = useState(false);
  const [activeUnitId, setActiveUnitId] = useState<string>('');
  const [activeTurnToken, setActiveTurnToken] = useState<string>('');
  const activeTurnTokenRef = useRef<string>('');
  activeTurnTokenRef.current = activeTurnToken;
  const combatRoundRef = useRef<number>(1);
  const [chaosPhase, setChaosPhase] = useState<number>(() =>
    enemyUnits.some(e => e.id === 'boss_chaos' || e.type === 'boss_chaos') ? 2 : 1
  );
  const chaosPhaseRef = useRef<number>(chaosPhase);
  chaosPhaseRef.current = chaosPhase;
  const [isTurnTransitioning, setIsTurnTransitioning] = useState(false);
  const [nextUpcomingUnitId, setNextUpcomingUnitId] = useState<string | null>(null);
  const turnTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const unitsRef = useRef<CombatUnit[]>([]);
  const turnQueueRef = useRef<string[]>([]);
  unitsRef.current = units;
  turnQueueRef.current = turnQueue;

  // Memoria tatica de turnos da IA contra hiperfoco em um unico heroi
  const enemyTargetMemoryRef = useRef<Map<string, { lastHeroId?: string; repeatCount: number }>>(new Map());
  const recentTeamTargetsRef = useRef<string[]>([]);
  // Limite de itens consumiveis usados por inimigos no combate (maximo 2 por inimigo)
  const enemyItemUsesRef = useRef<Map<string, number>>(new Map());

  const [is3D, setIs3D] = useState(true);
  const [rotZ, setRotZ] = useState(35);
  const [rotX, setRotX] = useState(50);
  const [dragTool, setDragTool] = useState<'orbit' | 'pan'>('orbit');
  const [envScenery, setEnvScenery] = useState<{x:number, y:number, propType: CombatSceneryPropType}[]>([]);

  // Requirement 2 & 6: Combat Intro Cinematic Dialogues for First Battle and Bosses
  const isBossFight = useMemo(() => {
    return enemyUnits.some(e => 
      !e.isPlayer && (
        e.isBoss === true ||
        e.isMiniBoss === true ||
        e.id === 'boss' ||
        e.id === 'boss_preludio' ||
        e.id === 'mini_boss_preludio' ||
        e.id === 'boss_desafio' ||
        e.id === 'mini_boss_desafio' ||
        e.id === 'boss_terra' ||
        e.id === 'mini_boss_terra' ||
        e.id === 'boss_fogo' ||
        e.id === 'mini_boss_fogo' ||
        e.id === 'boss_agua' ||
        e.id === 'mini_boss_agua' ||
        e.id === 'boss_ar' ||
        e.id === 'mini_boss_ar' ||
        e.id === 'boss_final' ||
        e.id === 'mini_boss_final' ||
        e.id === 'boss_chaos' ||
        e.id === 'boss_secret_rift'
      )
    );
  }, [enemyUnits]);

  const currentBossUnit = useMemo(() => {
    return units.find(u => 
      !u.isPlayer && u.stats.hp > 0 && (
        u.isBoss === true ||
        u.isMiniBoss === true ||
        u.id === 'boss' ||
        u.id === 'boss_preludio' ||
        u.id === 'mini_boss_preludio' ||
        u.id === 'boss_desafio' ||
        u.id === 'mini_boss_desafio' ||
        u.id === 'boss_terra' ||
        u.id === 'mini_boss_terra' ||
        u.id === 'boss_fogo' ||
        u.id === 'mini_boss_fogo' ||
        u.id === 'boss_agua' ||
        u.id === 'mini_boss_agua' ||
        u.id === 'boss_ar' ||
        u.id === 'mini_boss_ar' ||
        u.id === 'boss_final' ||
        u.id === 'mini_boss_final' ||
        u.id === 'boss_chaos' ||
        u.id === 'boss_secret_rift'
      )
    ) || units.find(u => 
      !u.isPlayer && (
        u.isBoss === true ||
        u.isMiniBoss === true ||
        u.id === 'boss' ||
        u.id.startsWith('boss_') ||
        u.id.startsWith('mini_boss_')
      )
    ) || null;
  }, [units]);

  const introDialogueLines = useMemo(() => {
    return buildCombatIntroDialogueLines(isBossFight, currentBossUnit, playerUnits);
  }, [isBossFight, currentBossUnit, playerUnits]);

  const [combatIntroStep, setCombatIntroStep] = useState<number | null>(() => {
    const isLifyeSolo = playerUnits.some(u => u.heroClass === 'Lifye' || u.heroClass === 'Lifye Despertada');
    if (isLifyeSolo) return null;
    const isBoss = enemyUnits.some(e => 
      e.isBoss === true || 
      e.isMiniBoss === true || 
      e.id === 'boss' || 
      e.id?.startsWith('boss_') || 
      e.id?.startsWith('mini_boss_')
    );
    if (isBoss) return 0;
    try {
      const seen = localStorage.getItem('eldoria_seen_first_combat_dialogue');
      return seen === 'true' ? null : 0;
    } catch {
      return null;
    }
  });

  const isCombatDialogueActive = combatIntroStep !== null && Boolean(introDialogueLines && introDialogueLines[combatIntroStep]);
  const currentIntroText = isCombatDialogueActive && combatIntroStep !== null ? (introDialogueLines[combatIntroStep]?.text || '') : '';
  const { displayedText: typedIntroText, isTyping: isIntroTyping, revealAll: revealIntroText } = useTypewriterText(currentIntroText);

  // Camera State: Auto Tracking & Free Camera
  const [isFreeCamera, setIsFreeCamera] = useState(false);
  const [userZoom, setUserZoom] = useState(() => (isMobile ? 0.76 : 1));
  const [actionZoomMultiplier, setActionZoomMultiplier] = useState(1);
  const [cameraFocus, setCameraFocus] = useState<{ x: number, y: number }>({ x: 3.5, y: 3.5 });
  const [freeCamOffset, setFreeCamOffset] = useState<{ x: number, y: number }>({ x: 0, y: 0 });
  // Combat Speed Mode: 1X or 2X
  const [combatSpeed, setCombatSpeed] = useState<'1x' | '2x'>(() => {
    try {
      const saved = localStorage.getItem('eldoria_combat_speed');
      return saved === '2x' ? '2x' : '1x';
    } catch {
      return '1x';
    }
  });

  const speedMultiplier = combatSpeed === '2x' ? 2 : 1;
  const TELEGRAPH_PAUSE_MS = 560;
  const STRIKE_ANIM_PAUSE_MS = 520;
  const DAMAGE_SETTLE_MS = 1550;
  const scaledTimeout = useCallback((fn: () => void, ms: number) => {
    return setTimeout(fn, Math.max(20, Math.round(ms / (combatSpeed === '2x' ? 2 : 1))));
  }, [combatSpeed]);

  const toggleCombatSpeed = useCallback(() => {
    setCombatSpeed(prev => {
      const next = prev === '1x' ? '2x' : '1x';
      try {
        localStorage.setItem('eldoria_combat_speed', next);
      } catch {
        // Ignore storage errors
      }
      soundFX.playSelect();
      return next;
    });
  }, []);

  const [isActionBusy, setIsActionBusy] = useState(false);

  const boardRef = useRef<HTMLDivElement>(null);
  const cameraRigRef = useRef<HTMLDivElement>(null);
  const shakeWrapperRef = useRef<HTMLDivElement>(null);
  const battlefieldContainerRef = useRef<HTMLDivElement>(null);

  const isDraggingRef = useRef(false);
  const liveShakeRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const liveOrbitRef = useRef<{ rotX: number; rotZ: number }>({ rotX: 50, rotZ: 35 });
  const livePanRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const isFreeCameraRef = useRef(false);
  const liveCameraRef = useRef<LiveCameraSnapshot | null>({
    x: 0,
    y: 0,
    rotX: 50,
    rotZ: 35,
    zoom: 1,
    isDragging: false,
  });
  const shakeTimeoutsRef = useRef<number[]>([]);
  const bossShakeIntervalRef = useRef<number | null>(null);

  const applyLiveShake = useCallback((sx: number, sy: number) => {
    liveShakeRef.current = { x: sx, y: sy };
    if (shakeWrapperRef.current) {
      shakeWrapperRef.current.style.transform = `translate3d(${sx}px, ${sy}px, 0)`;
    }
    if (liveCameraRef.current) {
      const base = isFreeCameraRef.current ? livePanRef.current : liveCameraBaseRef.current;
      liveCameraRef.current.x = base.x + sx;
      liveCameraRef.current.y = base.y + sy;
    }
  }, []);

  const clearActiveShakes = useCallback(() => {
    shakeTimeoutsRef.current.forEach(id => clearTimeout(id));
    shakeTimeoutsRef.current = [];
    if (bossShakeIntervalRef.current !== null) {
      clearInterval(bossShakeIntervalRef.current);
      bossShakeIntervalRef.current = null;
    }
  }, []);

  const triggerCameraShake = useCallback((intensity: number = 6) => {
    clearActiveShakes();
    const sX = (Math.random() > 0.5 ? 1 : -1) * intensity;
    const sY = (Math.random() > 0.5 ? 1 : -1) * (intensity * 0.7);
    applyLiveShake(sX, sY);
    const t1 = window.setTimeout(() => {
      applyLiveShake(-sX * 0.6, -sY * 0.6);
      const t2 = window.setTimeout(() => {
        applyLiveShake(sX * 0.2, -sY * 0.2);
        const t3 = window.setTimeout(() => {
          applyLiveShake(0, 0);
        }, 50);
        shakeTimeoutsRef.current.push(t3);
      }, 50);
      shakeTimeoutsRef.current.push(t2);
    }, 50);
    shakeTimeoutsRef.current.push(t1);
  }, [applyLiveShake, clearActiveShakes]);

  // Boss Defeat Screen Shake: Continuous intense rumble with decaying amplitude
  const triggerBossCameraShake = useCallback((durationMs: number = 2400, maxIntensity: number = 14) => {
    clearActiveShakes();
    const startTime = Date.now();
    bossShakeIntervalRef.current = window.setInterval(() => {
      const elapsed = Date.now() - startTime;
      if (elapsed >= durationMs) {
        if (bossShakeIntervalRef.current !== null) {
          clearInterval(bossShakeIntervalRef.current);
          bossShakeIntervalRef.current = null;
        }
        applyLiveShake(0, 0);
        return;
      }
      const progress = elapsed / durationMs;
      const currentIntensity = Math.max(2, maxIntensity * (1 - progress * 0.7));
      const sX = (Math.random() - 0.5) * 2 * currentIntensity;
      const sY = (Math.random() - 0.5) * 2 * currentIntensity;
      applyLiveShake(sX, sY);
    }, 40);
  }, [applyLiveShake, clearActiveShakes]);

  // Boss Defeat Cinematic Sequence State
  const [bossDefeatState, setBossDefeatState] = useState<{
    unitId: string;
    name: string;
    x: number;
    y: number;
    elev: number;
    phase: number;
    flashColor: 'white' | 'red' | 'yellow' | 'none';
    explosions: Array<{ id: number; xOffset: number; yOffset: number; size: number; delay: number; kind: 'huge' | 'small' | 'burst' }>;
  } | null>(null);

  const isPointerDownRef = useRef(false);
  const dragModeRef = useRef<'pan' | 'orbit'>('pan');
  const dragStartPosRef = useRef({ x: 0, y: 0 });
  const lastPointerPosRef = useRef({ x: 0, y: 0 });
  const hasDraggedRef = useRef(false);

  const handleToggle3D = () => {
    setIs3D(prev => {
      const next = !prev;
      setRotZ(next ? 35 : 0);
      setRotX(next ? 50 : 0);
      return next;
    });
  };

  const [selectedAction, setSelectedAction] = useState<'MOVE' | 'ATTACK' | 'MAGIC' | 'ITEM' | 'SKILL' | null>(null);
  const [actionMenu, setActionMenu] = useState<'MAIN' | 'SKILLS' | 'MAGIC' | 'ITEM'>('MAIN');
  const [selectedSubItem, setSelectedSubItem] = useState<string | null>(null);
  const [selectedItemForTarget, setSelectedItemForTarget] = useState<Item | null>(null);
  const [hoveredSubItem, setHoveredSubItem] = useState<string | null>(null);
  const [isVictoryCelebration, setIsVictoryCelebration] = useState(false);
  const [currentInventory, setCurrentInventory] = useState<Item[]>(() => {
    if (inventory && inventory.length > 0) return inventory.map(it => normalizeItem(it));
    return [
      { ...ITEMS.pocao, count: 3 },
      { ...ITEMS.eter, count: 2 },
      { ...ITEMS.antidoto, count: 2 }
    ];
  });

  useEffect(() => {
    if (inventory) {
      setCurrentInventory(inventory.map(it => normalizeItem(it)));
    }
  }, [inventory]);

  const [visualEffects, setVisualEffects] = useState<{
    id: number;
    unitId: string;
    type: 'attack' | 'hit' | 'heal' | 'magic' | 'smoke_puff' | 'shockwave';
    value?: string;
    x: number;
    y: number;
    startX?: number;
    startY?: number;
    attackKind?: 'melee' | 'ranged' | 'magic';
    magicKind?: string;
  }[]>([]);
  const [victoryData, setVictoryData] = useState<{ 
    exp: number; 
    gold: number; 
    drops: string[]; 
    equipmentDrops: EquipmentItem[];
    levelUps?: { name: string; heroClass?: string; oldLevel: number; newLevel: number; hpGain: number; mpGain: number; strGain?: number }[];
    noRewardNotice?: string;
    leadInitialLevel?: number;
    leadInitialExp?: number;
  } | null>(null);

  // Convert grid coordinates (0..7) to screen offset in pixels (centered on character body)
  const getCameraOffset = useCallback((gridX: number, gridY: number) => {
    const localX = (gridX - 3.5) * 56;
    const localY = (gridY - 3.5) * 56;

    const rad = (rotZ * Math.PI) / 180;
    const pitchRad = (rotX * Math.PI) / 180;
    const rotGridX = localX * Math.cos(rad) - localY * Math.sin(rad);
    const rotGridY = localX * Math.sin(rad) + localY * Math.cos(rad);

    const roundedX = Math.max(0, Math.min(7, Math.round(gridX)));
    const roundedY = Math.max(0, Math.min(7, Math.round(gridY)));
    const elev = elevations[roundedY]?.[roundedX] || 0;
    const elevOffsetY = is3D ? (elev * 16 * Math.sin(pitchRad)) : 0;
    // Offset vertically by ~16px so the camera frames the character's body center rather than the tile ground
    const bodyCenterOffsetY = is3D ? (16 * Math.cos(pitchRad)) : 16;

    const screenX = rotGridX;
    const screenY = is3D ? (rotGridY * Math.cos(pitchRad) - elevOffsetY - bodyCenterOffsetY) : (rotGridY - bodyCenterOffsetY);

    return {
      x: -screenX,
      y: -screenY,
    };
  }, [rotZ, rotX, is3D, elevations]);

  const billboardTransform = is3D ? `rotateZ(${-rotZ}deg) rotateX(${-rotX}deg)` : 'none';

  const currentAutoOffset = useMemo(
    () => getCameraOffset(cameraFocus.x, cameraFocus.y),
    [getCameraOffset, cameraFocus.x, cameraFocus.y]
  );
  const cameraX = isFreeCamera ? freeCamOffset.x : currentAutoOffset.x;
  const cameraY = isFreeCamera ? freeCamOffset.y : currentAutoOffset.y;
  const liveCameraBaseRef = useRef<{ x: number; y: number }>({ x: cameraX, y: cameraY });
  liveCameraBaseRef.current = { x: cameraX, y: cameraY };
  // Comfortable balanced zoom so target and surroundings remain clearly framed
  const effectiveZoom = Math.min(1.8, Math.max(isMobile ? 0.55 : 0.65, userZoom * actionZoomMultiplier));
  const effectiveZoomRef = useRef(effectiveZoom);
  effectiveZoomRef.current = effectiveZoom;

  const applyBoardAndRigTransforms = useCallback((
    x: number,
    y: number,
    rx: number,
    rz: number,
    zoomVal: number,
    draggingNow: boolean,
    mode3D: boolean
  ) => {
    const rigEl = cameraRigRef.current;
    if (rigEl) {
      rigEl.style.transition = draggingNow ? 'none' : 'transform 0.65s cubic-bezier(0.16, 1, 0.3, 1)';
      rigEl.style.transform = mode3D
        ? `translate3d(${x}px, ${y}px, 0px) scale(${zoomVal})`
        : `translate(${x}px, ${y}px) scale(${zoomVal})`;
    }
    const boardEl = boardRef.current;
    if (boardEl) {
      boardEl.style.transform = mode3D ? `rotateX(${rx}deg) rotateZ(${rz}deg)` : `rotateZ(${rz}deg)`;
      boardEl.style.setProperty('--combat-scenery-billboard', mode3D ? `rotateZ(${-rz}deg) rotateX(${-rx}deg)` : 'none');
      boardEl.style.setProperty('--combat-unit-billboard', mode3D ? `rotateZ(${-rz}deg) rotateX(${-rx}deg) translateZ(10px)` : 'none');
      boardEl.style.setProperty('--combat-bb-transition', draggingNow ? 'none' : 'transform 0.35s ease-out');
    }
    liveCameraRef.current = {
      x: x + liveShakeRef.current.x,
      y: y + liveShakeRef.current.y,
      rotX: rx,
      rotZ: rz,
      zoom: zoomVal,
      isDragging: draggingNow,
    };
  }, []);

  useLayoutEffect(() => {
    if (isDraggingRef.current) return;
    liveOrbitRef.current = { rotX, rotZ };
    livePanRef.current = { x: cameraX, y: cameraY };
    isFreeCameraRef.current = isFreeCamera;
    applyBoardAndRigTransforms(cameraX, cameraY, rotX, rotZ, effectiveZoom, false, is3D);
  }, [cameraX, cameraY, rotX, rotZ, effectiveZoom, is3D, isFreeCamera, applyBoardAndRigTransforms]);

  const focusOnGrid = useCallback((gx: number, gy: number, zoomMult: number = 1.08) => {
    setCameraFocus({ x: gx, y: gy });
    setActionZoomMultiplier(zoomMult);
    const newOffset = getCameraOffset(gx, gy);
    setFreeCamOffset(newOffset);
  }, [getCameraOffset]);

  const focusBetweenUnits = useCallback((x1: number, y1: number, x2: number, y2: number, zoomMult: number = 1.10) => {
    // Focus weighted towards target unit (60% target, 40% attacker) so target is centered with surrounding view
    const midX = x2 * 0.6 + x1 * 0.4;
    const midY = y2 * 0.6 + y1 * 0.4;
    focusOnGrid(midX, midY, zoomMult);
  }, [focusOnGrid]);

  const resetActionZoom = useCallback(() => {
    setActionZoomMultiplier(1);
  }, []);

  const snapToActiveUnit = useCallback((targetUnit?: CombatUnit) => {
    const u = targetUnit || unitsRef.current.find(unit => unit.id === activeUnitId);
    if (u) {
      setCameraFocus({ x: u.x, y: u.y });
      setFreeCamOffset(getCameraOffset(u.x, u.y));
    }
    isFreeCameraRef.current = false;
    setIsFreeCamera(false);
    setActionZoomMultiplier(1);
  }, [activeUnitId, getCameraOffset]);

  // Handle intro dialogue advance / skip
  const handleAdvanceIntro = useCallback(() => {
    if (combatIntroStep === null) return;
    if (isIntroTyping) {
      revealIntroText();
      return;
    }
    if (combatIntroStep < introDialogueLines.length - 1) {
      soundFX.playSelect();
      setCombatIntroStep(prev => (prev !== null ? prev + 1 : null));
    } else {
      soundFX.playSelect();
      localStorage.setItem('eldoria_seen_first_combat_dialogue', 'true');
      setCombatIntroStep(null);
      snapToActiveUnit();
      showActionText(isBossFight ? 'Batalha Contra Chefe Iniciada!' : 'Combate Iniciado!');
    }
  }, [combatIntroStep, isIntroTyping, revealIntroText, introDialogueLines.length, isBossFight, snapToActiveUnit]);

  const handleSkipIntro = useCallback(() => {
    soundFX.playCancel();
    localStorage.setItem('eldoria_seen_first_combat_dialogue', 'true');
    setCombatIntroStep(null);
    snapToActiveUnit();
    showActionText(isBossFight ? 'Batalha Contra Chefe Iniciada!' : 'Combate Iniciado!');
  }, [isBossFight, snapToActiveUnit]);

  // Keyboard navigation for dialogue
  useEffect(() => {
    if (combatIntroStep === null) return;
    const handleIntroKey = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        handleAdvanceIntro();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        handleSkipIntro();
      }
    };
    window.addEventListener('keydown', handleIntroKey);
    return () => window.removeEventListener('keydown', handleIntroKey);
  }, [combatIntroStep, handleAdvanceIntro, handleSkipIntro]);

  useEffect(() => {
    if (combatIntroStep !== null) return;
    const handleCombatKey = (e: KeyboardEvent) => {
      // Toggle combat speed with Z or z
      if (e.key === 'z' || e.key === 'Z') {
        e.preventDefault();
        toggleCombatSpeed();
        showActionText(`Velocidade de Combate: ${combatSpeed === '1x' ? '2X' : '1X'}`);
        return;
      }

      if (isActionBusy) return;

      if (e.key === 'Escape') {
        if (selectedItemForTarget) {
          e.preventDefault();
          soundFX.playCancel();
          setSelectedItemForTarget(null);
        } else if (actionMenu !== 'MAIN') {
          e.preventDefault();
          soundFX.playCancel();
          setActionMenu('MAIN');
          setSelectedAction(null);
          setSelectedSubItem(null);
          setSelectedItemForTarget(null);
        } else if (selectedAction) {
          e.preventDefault();
          soundFX.playCancel();
          setSelectedAction(null);
          setSelectedSubItem(null);
        }
      }
    };
    window.addEventListener('keydown', handleCombatKey);
    return () => window.removeEventListener('keydown', handleCombatKey);
  }, [combatIntroStep, isActionBusy, selectedItemForTarget, actionMenu, selectedAction, toggleCombatSpeed, combatSpeed]);

  // Camera closeup during cinematic dialogues
  useEffect(() => {
    if (combatIntroStep === null || units.length === 0) return;
    const currentLine = introDialogueLines[combatIntroStep];
    if (!currentLine) return;

    if (currentLine.isBoss) {
      const boss = units.find(u => !u.isPlayer && (u.type === 'boss' || u.id.includes('boss') || u.id === currentLine.speakerUnitId)) || units.find(u => !u.isPlayer);
      if (boss) {
        focusOnGrid(boss.x, boss.y, 1.45);
      }
    } else {
      const hero = units.find(u => u.isPlayer && (u.id === currentLine.speakerUnitId || u.name === currentLine.speaker || u.heroClass === currentLine.role)) || units.find(u => u.isPlayer);
      if (hero) {
        focusOnGrid(hero.x, hero.y, 1.45);
      } else {
        const playerUnitsAlive = units.filter(u => u.isPlayer);
        if (playerUnitsAlive.length > 0) {
          const avgX = playerUnitsAlive.reduce((acc, p) => acc + p.x, 0) / playerUnitsAlive.length;
          const avgY = playerUnitsAlive.reduce((acc, p) => acc + p.y, 0) / playerUnitsAlive.length;
          focusOnGrid(avgX, avgY, 1.35);
        }
      }
    }
  }, [combatIntroStep, units, introDialogueLines, focusOnGrid]);

  const nudgeCamera = (dx: number, dy: number) => {
    if (!isFreeCamera) {
      setIsFreeCamera(true);
      setFreeCamOffset({ x: currentAutoOffset.x + dx, y: currentAutoOffset.y + dy });
    } else {
      setFreeCamOffset(prev => ({
        x: Math.max(-600, Math.min(600, prev.x + dx)),
        y: Math.max(-600, Math.min(600, prev.y + dy)),
      }));
    }
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse') {
      if (e.button === 2 || e.button === 1) {
        // Botao direito ou meio do mouse: MOVER a camera (Pan)
        dragModeRef.current = 'pan';
      } else if (e.button === 0) {
        // Botao esquerdo do mouse: GIRAR a camera 3D (Orbit), ou mover caso esteja em 2D ou selecionou 'pan'
        if (is3D) {
          dragModeRef.current = dragTool === 'pan' ? 'pan' : 'orbit';
        } else {
          dragModeRef.current = 'pan';
        }
      } else {
        return;
      }
    } else {
      // Touch screen: obedece a ferramenta selecionada (Girar ou Mover)
      dragModeRef.current = (is3D && dragTool === 'orbit') ? 'orbit' : 'pan';
    }
    isPointerDownRef.current = true;
    hasDraggedRef.current = false;
    dragStartPosRef.current = { x: e.clientX, y: e.clientY };
    lastPointerPosRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isPointerDownRef.current) return;
    const dx = e.clientX - lastPointerPosRef.current.x;
    const dy = e.clientY - lastPointerPosRef.current.y;
    lastPointerPosRef.current = { x: e.clientX, y: e.clientY };

    const totalDist = Math.hypot(e.clientX - dragStartPosRef.current.x, e.clientY - dragStartPosRef.current.y);
    if (totalDist > 4) {
      if (!hasDraggedRef.current) {
        hasDraggedRef.current = true;
        isDraggingRef.current = true;
        if (dragModeRef.current === 'pan' && !isFreeCameraRef.current) {
          isFreeCameraRef.current = true;
          livePanRef.current = { x: currentAutoOffset.x, y: currentAutoOffset.y };
        }
      }

      if (dragModeRef.current === 'orbit' && is3D) {
        liveOrbitRef.current = {
          rotZ: liveOrbitRef.current.rotZ + dx * 0.45,
          rotX: Math.max(25, Math.min(75, liveOrbitRef.current.rotX - dy * 0.3)),
        };
      } else {
        const z = effectiveZoomRef.current || 1;
        livePanRef.current = {
          x: Math.max(-600, Math.min(600, livePanRef.current.x + dx / z)),
          y: Math.max(-600, Math.min(600, livePanRef.current.y + dy / z)),
        };
      }

      const activePan = isFreeCameraRef.current ? livePanRef.current : liveCameraBaseRef.current;
      applyBoardAndRigTransforms(
        activePan.x,
        activePan.y,
        liveOrbitRef.current.rotX,
        liveOrbitRef.current.rotZ,
        effectiveZoomRef.current,
        true,
        is3D
      );
    }
  };

  const handlePointerUp = () => {
    const wasDragging = isDraggingRef.current;
    isPointerDownRef.current = false;
    isDraggingRef.current = false;

    if (wasDragging) {
      const nextRotZ = Math.round(liveOrbitRef.current.rotZ);
      const nextRotX = Math.round(liveOrbitRef.current.rotX);
      const nextPan = { x: Math.round(livePanRef.current.x), y: Math.round(livePanRef.current.y) };
      liveOrbitRef.current = { rotX: nextRotX, rotZ: nextRotZ };

      if (dragModeRef.current === 'orbit' && is3D) {
        setRotZ(nextRotZ);
        setRotX(nextRotX);
      } else if (isFreeCameraRef.current) {
        setIsFreeCamera(true);
        setFreeCamOffset(nextPan);
      }
      const activePan = isFreeCameraRef.current ? nextPan : liveCameraBaseRef.current;
      applyBoardAndRigTransforms(
        activePan.x,
        activePan.y,
        nextRotX,
        nextRotZ,
        effectiveZoomRef.current,
        false,
        is3D
      );
    }

    setTimeout(() => {
      hasDraggedRef.current = false;
    }, 80);
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.12 : -0.12;
    setUserZoom(z => Math.min(2.2, Math.max(0.5, parseFloat((z + delta).toFixed(2)))));
  };

  const baseTheme = THEMES[mapId] || THEMES.OVERWORLD;
  const theme = {
    ...baseTheme,
    wrapperBg: biomeProfile.wrapperBgClass || baseTheme.wrapperBg,
    tileBg: biomeProfile.tileBgClass || baseTheme.tileBg,
    tileBorder: biomeProfile.tileBorderClass || baseTheme.tileBorder,
  };

  // Initialize Combat
  useEffect(() => {
    const isBossFight = enemyUnits.some(e => 
      e.isBoss === true ||
      e.isMiniBoss === true ||
      e.id === 'boss' || 
      e.id?.startsWith('boss_') || 
      e.id?.startsWith('mini_boss_')
    );

    const newElevations: number[][] = [];

    if (isBossFight) {
      // ARENA PERFEITA DE CHEFE:
      // Grande arena tatica com trono elevado central para o chefe e bastioes taticos elevados para os herois
      for (let y = 0; y < GRID_SIZE; y++) {
        const row: number[] = [];
        for (let x = 0; x < GRID_SIZE; x++) {
          let elev = 0;
          // Trono Central do Chefe (fundo central)
          if ((x === 3 || x === 4) && (y === 1 || y === 2)) {
            elev = 2;
          }
          // Bastioes Taticos Elevados (Terreno Alto para a equipe se posicionar estrategicamente)
          else if ((x === 1 && (y === 1 || y === 2)) || (x === 6 && (y === 1 || y === 2))) {
            elev = 2; // Bastioes avancados noroeste e nordeste
          }
          else if ((x === 1 && (y === 5 || y === 6)) || (x === 6 && (y === 5 || y === 6))) {
            elev = 2; // Bastioes de retaguarda sudoeste e sudeste
          }
          else if ((x === 3 || x === 4) && (y === 0 || y === 3)) {
            elev = 1; // Rampas de acesso ao trono
          }
          else if ((x === 2 || x === 5) && (y === 2 || y === 5)) {
            elev = 1; // Rampas de acesso aos bastioes
          }
          row.push(elev);
        }
        newElevations.push(row);
      }
    } else {
      // Generate terrain elevation: 40% chance of 'zigzag' board layout!
      const boardPatternRoll = Math.random();

      if (boardPatternRoll < 0.40) {
        // ZIGUE-ZAGUE battlefield layout:
        // Alternating elevated ridge platforms that form a winding serpentine zigzag route
        for (let y = 0; y < GRID_SIZE; y++) {
          const row: number[] = [];
          for (let x = 0; x < GRID_SIZE; x++) {
            let elev = 0;
            if (y === 1 && x <= 5) elev = 2;
            else if (y === 3 && x >= 2) elev = 2;
            else if (y === 5 && x <= 5) elev = 2;
            else if (y === 2 && (x === 0 || x === 7)) elev = 1;
            else if (y === 4 && (x === 0 || x === 7)) elev = 1;
            else if ((x === 6 && y === 1) || (x === 1 && y === 3) || (x === 6 && y === 5)) elev = 1;
            row.push(elev);
          }
          newElevations.push(row);
        }
      } else if (boardPatternRoll < 0.70) {
        // Elevated plateau center
        for (let y = 0; y < GRID_SIZE; y++) {
          const row: number[] = [];
          for (let x = 0; x < GRID_SIZE; x++) {
            let elev = 0;
            if (x >= 2 && x <= 5 && y >= 2 && y <= 5) elev = 2;
            else if (x >= 1 && x <= 6 && y >= 1 && y <= 6) elev = 1;
            row.push(elev);
          }
          newElevations.push(row);
        }
      } else {
        // Scattered tactical rocks/hills
        for (let y = 0; y < GRID_SIZE; y++) {
          const row: number[] = [];
          for (let x = 0; x < GRID_SIZE; x++) {
            let elev = 0;
            const r = Math.random();
            if (r > 0.88) elev = 2;
            else if (r > 0.72) elev = 1;
            row.push(elev);
          }
          newElevations.push(row);
        }
      }
    }
    setElevations(newElevations);

    // 1. Calculate max VEL for players and enemies
    const maxPlayerVel = Math.max(...playerUnits.map(p => p.stats.vel));
    const maxEnemyVel = Math.max(...enemyUnits.map(e => e.stats.vel));
    // Slow early-area enemies never unfairly ambush a high-level fast party
    const canBeAmbushed = maxEnemyVel >= maxPlayerVel * 0.75;
    const isAmbush = isBossFight ? false : (maxEnemyVel > maxPlayerVel || (canBeAmbushed && Math.random() < 0.38));
    const isPincer = isBossFight ? false : (isAmbush && Math.random() < 0.50);

    const occupied = new Set<string>();

    const getFreePosFromCandidates = (candidates: { x: number; y: number }[]) => {
      const shuffled = [...candidates].sort(() => Math.random() - 0.5);
      for (const pos of shuffled) {
        if (!occupied.has(`${pos.x},${pos.y}`)) {
          occupied.add(`${pos.x},${pos.y}`);
          return pos;
        }
      }
      for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          if (!occupied.has(`${c},${r}`)) {
            occupied.add(`${c},${r}`);
            return { x: c, y: r };
          }
        }
      }
      return { x: 0, y: 0 };
    };

    let initPlayers: CombatUnit[] = [];
    let initEnemies: CombatUnit[] = [];

    const prepareCombatPlayerUnit = (p: CombatUnit, pos: { x: number; y: number }): CombatUnit => {
      const cleanDebuffs = filterFieldPersistentDebuffs(p.debuffs);
      const nextStats = {
        ...p.stats,
        sp: Math.max(0, Math.min(getHeroMaxSp(p), typeof p.stats?.sp === 'number' ? p.stats.sp : 0)),
        maxSp: getHeroMaxSp(p)
      };
      const preparedDebuffs = cleanDebuffs.map(d => {
        if (d.type === 'slow') {
          const baseVel = nextStats.vel || 10;
          const baseMov = nextStats.mov || 3;
          const slowLoss = Math.max(2, Math.min(baseVel - 2, Math.round(baseVel * 0.30)));
          const movLoss = baseMov > 1 ? 1 : 0;
          nextStats.vel = Math.max(2, baseVel - slowLoss);
          nextStats.mov = Math.max(1, baseMov - movLoss);
          return { ...d, value: slowLoss, extraValue: movLoss };
        }
        return { ...d };
      });
      return {
        ...p,
        ...pos,
        hasMoved: false,
        hasActed: false,
        debuffs: preparedDebuffs,
        stats: nextStats
      };
    };

    if (isBossFight) {
      // ARENA DE CHEFE:
      // Herois organizados em formacao tatica de frente ao trono
      const playerCandidates: { x: number; y: number }[] = [
        { x: 3, y: 6 }, { x: 4, y: 6 }, { x: 2, y: 6 }, { x: 5, y: 6 },
        { x: 3, y: 5 }, { x: 4, y: 5 }, { x: 2, y: 5 }, { x: 5, y: 5 }
      ];
      initPlayers = playerUnits.map(p => prepareCombatPlayerUnit(p, getFreePosFromCandidates(playerCandidates)));

      // Chefe no trono central elevado
      const bossIdx = enemyUnits.findIndex(e => 
        e.isBoss || 
        e.isMiniBoss || 
        e.type === 'boss' || 
        e.type?.startsWith('boss') || 
        e.type?.startsWith('mini_boss') ||
        e.enemyType?.startsWith('boss') || 
        e.id === 'boss' || 
        e.id.includes('boss')
      );
      const actualBossIdx = bossIdx >= 0 ? bossIdx : 0;

      const bossPos = getFreePosFromCandidates([{ x: 3, y: 1 }, { x: 4, y: 1 }, { x: 3, y: 2 }, { x: 4, y: 2 }]);
      const minionCandidates: { x: number; y: number }[] = [
        { x: 1, y: 1 }, { x: 6, y: 1 },
        { x: 2, y: 2 }, { x: 5, y: 2 },
        { x: 1, y: 3 }, { x: 6, y: 3 },
        { x: 2, y: 3 }, { x: 5, y: 3 }
      ];

      initEnemies = enemyUnits.map((e, idx) => {
        const pos = (idx === actualBossIdx) ? bossPos : getFreePosFromCandidates(minionCandidates);
        const resolvedType = e.enemyType || e.type;
        const isB = e.isBoss ?? (idx === actualBossIdx);
        const isMB = e.isMiniBoss ?? (e.id?.includes('mini_boss') || false);
        return { 
          ...e, 
          ...pos, 
          stats: { ...e.stats },
          weapon: { ...e.weapon },
          heldItems: e.heldItems ? e.heldItems.map(hi => ({ ...hi })) : undefined,
          enemyType: resolvedType,
          type: resolvedType,
          isBoss: isB,
          isMiniBoss: isMB,
          specialMeter: (isB || isMB) ? 0 : undefined,
          hasMoved: false, 
          hasActed: false, 
          debuffs: [] 
        };
      });
    } else if (isPincer) {
      // EMBOSCADA EM PINCA:
      // Players in center pocket (surrounded)
      const playerCandidates: { x: number; y: number }[] = [
        { x: 3, y: 3 }, { x: 4, y: 3 }, { x: 3, y: 4 }, { x: 4, y: 4 },
        { x: 2, y: 3 }, { x: 5, y: 3 }, { x: 3, y: 2 }, { x: 4, y: 5 }
      ];
      initPlayers = playerUnits.map(p => prepareCombatPlayerUnit(p, getFreePosFromCandidates(playerCandidates)));

      // Enemies split between Left Pincer (cols 0, 1) and Right Pincer (cols 6, 7)
      const leftPincer: { x: number; y: number }[] = [];
      const rightPincer: { x: number; y: number }[] = [];
      for (let r = 1; r < 7; r++) {
        leftPincer.push({ x: 0, y: r }, { x: 1, y: r });
        rightPincer.push({ x: 6, y: r }, { x: 7, y: r });
      }

      initEnemies = enemyUnits.map((e, idx) => {
        const flank = (idx % 2 === 0) ? leftPincer : rightPincer;
        const pos = getFreePosFromCandidates(flank);
        const resolvedType = e.enemyType || e.type;
        const isB = e.isBoss || false;
        const isMB = e.isMiniBoss || false;
        return { 
          ...e, 
          ...pos, 
          stats: { ...e.stats },
          weapon: { ...e.weapon },
          heldItems: e.heldItems ? e.heldItems.map(hi => ({ ...hi })) : undefined,
          enemyType: resolvedType,
          type: resolvedType,
          isBoss: isB,
          isMiniBoss: isMB,
          specialMeter: (isB || isMB) ? 0 : undefined,
          hasMoved: false, 
          hasActed: false, 
          debuffs: [] 
        };
      });
    } else if (isAmbush) {
      // Frontal Ambush: Enemies push aggressively close
      const playerCandidates: { x: number; y: number }[] = [];
      for (let r = 3; r < 8; r++) {
        for (let c = 0; c < 3; c++) {
          playerCandidates.push({ x: c, y: r });
        }
      }
      initPlayers = playerUnits.map(p => prepareCombatPlayerUnit(p, getFreePosFromCandidates(playerCandidates)));

      const enemyCandidates: { x: number; y: number }[] = [];
      for (let r = 1; r < 6; r++) {
        for (let c = 3; c < 6; c++) {
          enemyCandidates.push({ x: c, y: r });
        }
      }
      initEnemies = enemyUnits.map(e => {
        const pos = getFreePosFromCandidates(enemyCandidates);
        const resolvedType = e.enemyType || e.type;
        const isB = e.isBoss || false;
        const isMB = e.isMiniBoss || false;
        return { 
          ...e, 
          ...pos, 
          stats: { ...e.stats },
          weapon: { ...e.weapon },
          heldItems: e.heldItems ? e.heldItems.map(hi => ({ ...hi })) : undefined,
          enemyType: resolvedType,
          type: resolvedType,
          isBoss: isB,
          isMiniBoss: isMB,
          specialMeter: (isB || isMB) ? 0 : undefined,
          hasMoved: false, 
          hasActed: false, 
          debuffs: [] 
        };
      });
    } else {
      // Standard / Scattered Encounter with randomized distribution
      const playerCandidates: { x: number; y: number }[] = [];
      for (let r = 1; r < 7; r++) {
        for (let c = 0; c < 4; c++) {
          playerCandidates.push({ x: c, y: r });
        }
      }
      initPlayers = playerUnits.map(p => prepareCombatPlayerUnit(p, getFreePosFromCandidates(playerCandidates)));

      const enemyCandidates: { x: number; y: number }[] = [];
      for (let r = 1; r < 7; r++) {
        for (let c = 4; c < 8; c++) {
          enemyCandidates.push({ x: c, y: r });
        }
      }
      initEnemies = enemyUnits.map(e => {
        const pos = getFreePosFromCandidates(enemyCandidates);
        const resolvedType = e.enemyType || e.type;
        const isB = e.isBoss || false;
        const isMB = e.isMiniBoss || false;
        return { 
          ...e, 
          ...pos, 
          stats: { ...e.stats },
          weapon: { ...e.weapon },
          heldItems: e.heldItems ? e.heldItems.map(hi => ({ ...hi })) : undefined,
          enemyType: resolvedType,
          type: resolvedType,
          isBoss: isB,
          isMiniBoss: isMB,
          specialMeter: (isB || isMB) ? 0 : undefined,
          hasMoved: false, 
          hasActed: false, 
          debuffs: [] 
        };
      });
    }
    
    const allUnits = [...initPlayers, ...initEnemies];
    unitsRef.current = allUnits;
    enemyItemUsesRef.current.clear();
    
    combatRoundRef.current = 1;
    const initialQueue = generateRoundTokens(allUnits, 1);
    turnQueueRef.current = initialQueue;
    
    setUnits(allUnits);
    setTurnQueue(initialQueue);
    const firstToken = initialQueue[0] || '';
    const firstUnitId = firstToken.split('__')[0];
    setActiveTurnToken(firstToken);
    setActiveUnitId(firstUnitId);
    if (isBossFight) showActionText('CONFRONTO CONTRA O CHEFE!');
    else if (isPincer) showActionText('EMBOSCADA EM PINCA! Tropa cercada!');
    else if (isAmbush) showActionText('EMBOSCADA! Inimigos atacam!');
    else showActionText('Combate Iniciado!');

    // Generate Biome-Coherent Scenery
    const activeBiome = getCombatBiomeProfile(mapId, terrainContext);
    const borderDensityThreshold = activeBiome.sceneId === 'dense_forest' ? 0.58 : activeBiome.sceneId === 'rocky_plain' ? 0.68 : 0.8;
    const sItems: {x: number, y: number, propType: CombatSceneryPropType}[] = [];
    for(let i = -2; i <= GRID_SIZE + 1; i++) {
        for(let j = -2; j <= GRID_SIZE + 1; j++) {
            if (i >= 0 && i < GRID_SIZE && j >= 0 && j < GRID_SIZE) continue;
            if (Math.random() > borderDensityThreshold) {
                const chosenProp = activeBiome.borderProps[Math.floor(Math.random() * activeBiome.borderProps.length)];
                sItems.push({ x: i, y: j, propType: chosenProp });
            }
        }
    }
    setSceneryItems(sItems);
    
    // Generate environment scenery (outside grid)
    const envCount = activeBiome.sceneId === 'dense_forest' ? 56 : activeBiome.sceneId === 'rocky_plain' ? 48 : 40;
    const envItems: {x: number, y: number, propType: CombatSceneryPropType}[] = [];
    for(let i = 0; i < envCount; i++) {
        let ex = Math.floor(Math.random() * 20) - 6;
        let ey = Math.floor(Math.random() * 20) - 6;
        if (ex >= -1 && ex <= GRID_SIZE && ey >= -1 && ey <= GRID_SIZE) continue; // Keep area around board clear
        envItems.push({ x: ex, y: ey, propType: activeBiome.envProps[Math.floor(Math.random() * activeBiome.envProps.length)] });
    }
    setEnvScenery(envItems);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Cleanup timeout & shakes on unmount
  useEffect(() => {
    return () => {
      if (turnTimeoutRef.current) {
        clearTimeout(turnTimeoutRef.current);
      }
      clearActiveShakes();
    };
  }, [clearActiveShakes]);

  const showActionText = (msg: string) => {
    const id = Date.now();
    setActionText({ text: msg, id });
    scaledTimeout(() => setActionText(prev => prev?.id === id ? null : prev), 4500);
  };

  const livingUnits = useMemo(() => units.filter(u => u.stats.hp > 0), [units]);

  const unitByIdMap = useMemo(() => {
    const map = new Map<string, CombatUnit>();
    units.forEach(u => map.set(u.id, u));
    return map;
  }, [units]);

  const unitByCoordMap = useMemo(() => {
    const map = new Map<string, CombatUnit>();
    livingUnits.forEach(u => map.set(`${u.x},${u.y}`, u));
    return map;
  }, [livingUnits]);

  const bossFlagsById = useMemo(() => {
    const map = new Map<string, boolean>();
    units.forEach(u => {
      if (!u.isPlayer && (isCombatBossUnit(u) || isCombatMiniBossUnit(u))) {
        map.set(u.id, true);
      }
    });
    return map;
  }, [units]);

  const weaknessById = useMemo(() => {
    const map = new Map<string, EnemyWeaknessInfo>();
    livingUnits.forEach(u => {
      if (!u.isPlayer) {
        map.set(u.id, getEnemyWeakness(u));
      }
    });
    return map;
  }, [livingUnits]);

  const traitsById = useMemo(() => {
    const map = new Map<string, EnemyTacticalTraits>();
    livingUnits.forEach(u => {
      if (!u.isPlayer) {
        const tplKey = (u.enemyType || u.type || '') as EnemyType;
        map.set(u.id, getEnemyTacticalTraits(u, ENEMY_TEMPLATES[tplKey]?.drops));
      }
    });
    return map;
  }, [livingUnits]);

  const enemyTooltipsById = useMemo(() => {
    const map = new Map<string, string>();
    livingUnits.forEach(u => {
      if (!u.isPlayer) {
        const traits = traitsById.get(u.id);
        const bat = u.stats.batPwr ?? u.stats.vigor ?? u.stats.for ?? 0;
        const def = u.stats.def ?? 0;
        const vel = u.stats.vel ?? 0;
        const vig = u.stats.vigor ?? u.stats.for ?? 0;
        const mag = u.stats.magPwr ?? u.stats.int ?? 0;
        const mdef = u.stats.magDef ?? 0;
        const statsLine = `HP ${u.stats.hp} de ${u.stats.maxHp} - BAT ${bat} - DEF ${def} - VEL ${vel} - VIG ${vig} - MAG ${mag} - M.DEF ${mdef}`;
        map.set(
          u.id,
          `${u.name || 'Inimigo'} - ${statsLine}${traits?.tooltipText ? ' - ' + traits.tooltipText : ''}`
        );
      }
    });
    return map;
  }, [livingUnits, traitsById]);

  const effectsByUnitId = useMemo(() => {
    const map = new Map<string, { isHit: boolean; isBuff: boolean; hitKey: number }>();
    visualEffects.forEach(v => {
      const prev = map.get(v.unitId) || { isHit: false, isBuff: false, hitKey: 0 };
      if (v.type === 'hit') {
        const valStr = String(v.value || '').trim();
        const isDamageHit = valStr.startsWith('-') && !/^-0(\D|$)/.test(valStr);
        if (isDamageHit) {
          prev.isHit = true;
          prev.hitKey = v.id;
        }
      }
      if (v.type === 'heal' || v.type === 'magic') prev.isBuff = true;
      map.set(v.unitId, prev);
    });
    return map;
  }, [visualEffects]);

  const speakingUnitId = useMemo(() => {
    if (combatIntroStep === null) return null;
    const currentLine = introDialogueLines[combatIntroStep];
    if (!currentLine) return null;
    const matched = livingUnits.find(unit =>
      (currentLine.speakerUnitId === unit.id) ||
      (currentLine.isBoss && !unit.isPlayer && (unit.type === 'boss' || unit.id.includes('boss') || unit.name === currentLine.speaker)) ||
      (!currentLine.isBoss && unit.isPlayer && (unit.name === currentLine.speaker || unit.heroClass === currentLine.role))
    );
    return matched?.id || null;
  }, [combatIntroStep, introDialogueLines, livingUnits]);

  const activeUnit = unitByIdMap.get(activeUnitId);
  const nextUpcomingUnit = nextUpcomingUnitId ? unitByIdMap.get(nextUpcomingUnitId) : undefined;

  const gridHighlightConfig = useMemo<{
    highlightMode: GridHighlightMode;
    highlightRange: number;
    highlightSupportAllAllies: boolean;
    itemReviveOnly: boolean;
  }>(() => {
    if (selectedAction === 'MOVE' && activeUnit) {
      return { highlightMode: 'MOVE', highlightRange: activeUnit.stats.mov, highlightSupportAllAllies: false, itemReviveOnly: false };
    }
    if (selectedItemForTarget && actionMenu === 'ITEM' && !selectedAction) {
      return { highlightMode: 'ITEM', highlightRange: 99, highlightSupportAllAllies: false, itemReviveOnly: !!selectedItemForTarget.revive };
    }
    if (selectedAction === 'MAGIC' && activeUnit) {
      const spellDef = COMBAT_MAGICS_DATA.find(m => m.name === selectedSubItem) || COMBAT_MAGICS_DATA[0];
      if (spellDef.category === 'Cura' || spellDef.targetType === 'ally' || spellDef.targetType === 'all_allies') {
        return { highlightMode: 'HEAL_MAGIC', highlightRange: 3, highlightSupportAllAllies: false, itemReviveOnly: false };
      }
      return { highlightMode: 'OFFENSE_MAGIC', highlightRange: spellDef.targetType === 'all_enemies' ? 99 : 3, highlightSupportAllAllies: false, itemReviveOnly: false };
    }
    if (selectedAction === 'ATTACK' && activeUnit) {
      return { highlightMode: 'ATTACK', highlightRange: activeUnit.weapon.range, highlightSupportAllAllies: false, itemReviveOnly: false };
    }
    if (selectedAction === 'SKILL' && activeUnit) {
      const classSkills = CLASS_SKILLS_DATA[activeUnit.heroClass || 'Cavalheiro'] || CLASS_SKILLS_DATA['Cavalheiro'];
      const skillDef = classSkills.find(s => s.id === selectedSubItem) || classSkills[0];
      const skillRange = getSkillRangeForUnit(activeUnit, skillDef);
      if (skillDef.kind === 'heal_ally' || skillDef.kind === 'heal_party' || skillDef.kind === 'self_haste_shield') {
        return { highlightMode: 'SUPPORT_SKILL', highlightRange: skillDef.kind === 'self_haste_shield' ? 0 : skillRange, highlightSupportAllAllies: skillDef.kind === 'heal_party', itemReviveOnly: false };
      }
      if (skillDef.kind === 'aoe_enemies') {
        return { highlightMode: 'OFFENSE_SKILL', highlightRange: 99, highlightSupportAllAllies: false, itemReviveOnly: false };
      }
      return { highlightMode: 'OFFENSE_SKILL', highlightRange: skillRange, highlightSupportAllAllies: false, itemReviveOnly: false };
    }
    return { highlightMode: null, highlightRange: 0, highlightSupportAllAllies: false, itemReviveOnly: false };
  }, [selectedAction, activeUnit, selectedItemForTarget, actionMenu, selectedSubItem]);

  const handleCellClickRef = useRef<(x: number, y: number) => void>(() => {});
  const stableOnCellClick = useCallback((x: number, y: number) => {
    handleCellClickRef.current(x, y);
  }, []);

  // Helper to detect newly defeated enemies and trigger appropriate smoke or boss defeat effects
  const spawnEnemyDefeatVFX = useCallback((defeatedUnits: CombatUnit[]) => {
    const newEffects: Array<{ id: number; unitId: string; type: 'smoke_puff'; x: number; y: number }> = [];
    defeatedUnits.forEach(enemy => {
      const isBossUnit = enemy.isBoss || enemy.isMiniBoss || enemy.enemyType?.startsWith('boss') || enemy.id.includes('boss');
      if (!isBossUnit) {
        newEffects.push({
          id: generateUniqueEffectId(),
          unitId: enemy.id,
          type: 'smoke_puff',
          x: enemy.x,
          y: enemy.y
        });
      }
    });

    if (newEffects.length > 0) {
      setVisualEffects(prev => [...prev, ...newEffects]);
      soundFX.playHit();
      scaledTimeout(() => {
        setVisualEffects(prev => prev.filter(v => !newEffects.some(ne => ne.id === v.id)));
      }, 1000);
    }
  }, [scaledTimeout]);

  // Cinematic Boss Defeat Sequence
  const triggerBossDefeatCinematic = useCallback((boss: CombatUnit, onComplete: () => void) => {
    focusOnGrid(boss.x, boss.y, 1.25);
    soundFX.playBossDeath();
    triggerBossCameraShake(Math.round(2700 / speedMultiplier), 16);

    const explosionsList = [
      { id: 1, xOffset: -14, yOffset: -10, size: 36, delay: 0, kind: 'small' as const },
      { id: 2, xOffset: 16, yOffset: 12, size: 40, delay: 200, kind: 'small' as const },
      { id: 3, xOffset: 0, yOffset: -18, size: 48, delay: 420, kind: 'huge' as const },
      { id: 4, xOffset: -18, yOffset: 14, size: 44, delay: 680, kind: 'small' as const },
      { id: 5, xOffset: 18, yOffset: -12, size: 50, delay: 920, kind: 'huge' as const },
      { id: 6, xOffset: -6, yOffset: 8, size: 56, delay: 1180, kind: 'burst' as const },
      { id: 7, xOffset: 10, yOffset: -6, size: 52, delay: 1440, kind: 'huge' as const },
      { id: 8, xOffset: -12, yOffset: -14, size: 48, delay: 1700, kind: 'small' as const },
      { id: 9, xOffset: 0, yOffset: 0, size: 76, delay: 1980, kind: 'huge' as const },
    ];

    setBossDefeatState({
      unitId: boss.id,
      name: boss.name,
      x: boss.x,
      y: boss.y,
      elev: elevations[boss.y]?.[boss.x] || 0,
      phase: 1,
      flashColor: 'red',
      explosions: explosionsList
    });

    // Staggered retro explosions sounds and flash pulses
    explosionsList.forEach(exp => {
      scaledTimeout(() => {
        if (exp.kind === 'huge' || exp.kind === 'burst') {
          soundFX.playExplosion();
        } else {
          soundFX.playSmallExplosion();
        }
        setBossDefeatState(prev => prev ? {
          ...prev,
          flashColor: exp.id % 2 === 0 ? 'white' : 'yellow'
        } : null);

        setTimeout(() => {
          setBossDefeatState(prev => prev ? { ...prev, flashColor: 'none' } : null);
        }, 120);
      }, exp.delay);
    });

    // Dissolve phase
    scaledTimeout(() => {
      setBossDefeatState(prev => prev ? { ...prev, phase: 2, flashColor: 'white' } : null);
      soundFX.playHugeAttack();
      setTimeout(() => {
        setBossDefeatState(prev => prev ? { ...prev, flashColor: 'none' } : null);
      }, 200);
    }, 2050);

    // End sequence and proceed to victory fanfare
    scaledTimeout(() => {
      setBossDefeatState(null);
      onComplete();
    }, 2750);
  }, [elevations, focusOnGrid, speedMultiplier, triggerBossCameraShake, scaledTimeout]);

  const combatEndedRef = useRef(false);

  const checkWinCondition = (currentUnits: CombatUnit[]): boolean => {
     if (combatEndedRef.current) return true;
     const alivePlayers = currentUnits.filter(u => u.isPlayer && u.stats.hp > 0);
     const aliveEnemies = currentUnits.filter(u => !u.isPlayer && u.stats.hp > 0);

     if (alivePlayers.length === 0) {
        combatEndedRef.current = true;
        showActionText('Todos os herois cairam!');
        soundFX.playDefeat();
        scaledTimeout(() => {
           const updatedParty = playerUnits.map(pu => currentUnits.find(u => u.id === pu.id) || pu);
           onDefeat(updatedParty, currentInventory);
        }, 1400);
        return true;
     } else if (aliveEnemies.length === 0) {
        combatEndedRef.current = true;
        const lastBoss = enemyUnits.find(e => 
          e.isBoss === true || 
          e.isMiniBoss === true || 
          e.id === 'boss' || 
          e.id?.startsWith('boss_') || 
          e.id?.startsWith('mini_boss_') ||
          e.id?.startsWith('rematch_boss_')
        );

        const isSecretBossFight = enemyUnits.some(e => isSecretRiftBoss(e));

        const proceedToVictory = () => {
          setIsVictoryCelebration(true);
          bgm.playVictory();
          showActionText(
            isSecretBossFight
              ? 'Vitoria inutil... Nenhuma recompensa foi entregue!'
              : lastBoss
              ? 'Vitoria lendaria contra o Chefe!'
              : 'Vitoria!'
          );
          scaledTimeout(() => {
            const totalExp = isSecretBossFight ? 0 : enemyUnits.reduce((sum, e) => sum + (e.expReward ?? 50), 0);
            const totalGold = isSecretBossFight ? 0 : enemyUnits.reduce((sum, e) => sum + (e.goldReward ?? 40), 0);
            const loot = isSecretBossFight ? { items: [], equipment: [] } : rollCombatLoot(enemyUnits);
            
            // Calculo de subida de nivel para o grupo de herois
            const levelUps: { name: string; heroClass?: string; oldLevel: number; newLevel: number; hpGain: number; mpGain: number; strGain: number }[] = [];
            for (const unit of playerUnits) {
              const currentHeroLevel = unit.level || 1;
              const currentHeroExp = unit.exp || 0;
              let projectedExp = currentHeroExp + totalExp;
              let projectedLevel = currentHeroLevel;
              let levelsGained = 0;

              while (projectedExp >= projectedLevel * 100) {
                projectedExp -= projectedLevel * 100;
                projectedLevel++;
                levelsGained++;
              }

              if (levelsGained > 0) {
                const growth = getClassLevelGrowth(unit.heroClass);
                levelUps.push({
                  name: unit.name || unit.heroClass || 'Heroi',
                  heroClass: unit.heroClass,
                  oldLevel: currentHeroLevel,
                  newLevel: projectedLevel,
                  hpGain: levelsGained * growth.hp,
                  mpGain: levelsGained * growth.mp,
                  strGain: levelsGained * growth.vigor
                });
              }
            }

            if (levelUps.length > 0) {
              soundFX.playLevelUp();
            }

            const leadUnit = playerUnits[0];
            setVictoryData({ 
              exp: totalExp, 
              gold: totalGold, 
              drops: loot.items, 
              equipmentDrops: loot.equipment,
              levelUps,
              noRewardNotice: isSecretBossFight ? 'LUTA SEM RECOMPENSA - TODO ESSE ESFORCO PRA NADA' : undefined,
              leadInitialLevel: leadUnit?.level || 1,
              leadInitialExp: leadUnit?.exp || 0,
            });
          }, 1200);
        };

        if (lastBoss) {
          const bossUnitPos = currentUnits.find(u => u.id === lastBoss.id) || lastBoss;
          triggerBossDefeatCinematic(bossUnitPos, proceedToVictory);
        } else {
          proceedToVictory();
        }
        return true;
     }
     return false;
  };

  const nextTurn = () => {
    if (isTurnTransitioning || combatIntroStep !== null) return;

    setSelectedAction(null);
    setActionMenu('MAIN');
    setSelectedSubItem(null);
    setSelectedItemForTarget(null);
    setIsActionBusy(false);
    resetActionZoom();

    const currentQueue = turnQueueRef.current.length > 0 ? turnQueueRef.current : turnQueue;
    const currentUnits = unitsRef.current.length > 0 ? unitsRef.current : units;

    // Check if combat is already concluded
    const aliveEnemies = currentUnits.filter(u => !u.isPlayer && u.stats.hp > 0);
    const alivePlayers = currentUnits.filter(u => u.isPlayer && u.stats.hp > 0);
    if (aliveEnemies.length === 0 || alivePlayers.length === 0) {
      checkWinCondition(currentUnits);
      return;
    }

    // Find next valid token in current round
    const currentToken = activeTurnTokenRef.current || activeTurnToken;
    let nextToken: string | null = null;
    let nextUnit: CombatUnit | null = null;

    const currIdx = currentQueue.indexOf(currentToken);
    const startIdx = currIdx >= 0 ? currIdx + 1 : 0;

    for (let i = 0; i < currentQueue.length; i++) {
      const idx = (startIdx + i) % currentQueue.length;
      if (idx === 0 && startIdx > 0) {
        break;
      }
      const candToken = currentQueue[idx];
      const baseId = candToken.split('__')[0];
      const found = currentUnits.find(u => u.id === baseId && u.stats.hp > 0);
      if (found) {
        nextToken = candToken;
        nextUnit = found;
        break;
      }
    }

    let workingQueue = currentQueue;
    if (!nextToken || !nextUnit) {
      combatRoundRef.current += 1;
      const nextRoundQueue = generateRoundTokens(currentUnits, combatRoundRef.current);
      workingQueue = nextRoundQueue;
      turnQueueRef.current = nextRoundQueue;
      for (const candToken of nextRoundQueue) {
        const baseId = candToken.split('__')[0];
        const found = currentUnits.find(u => u.id === baseId && u.stats.hp > 0);
        if (found) {
          nextToken = candToken;
          nextUnit = found;
          break;
        }
      }
    }

    if (!nextToken || !nextUnit) {
      checkWinCondition(currentUnits);
      return;
    }

    const rotateIdx = workingQueue.indexOf(nextToken);
    const rotatedQueue = rotateIdx >= 0 ? [...workingQueue.slice(rotateIdx), ...workingQueue.slice(0, rotateIdx)] : workingQueue;
    turnQueueRef.current = rotatedQueue;
    setTurnQueue(rotatedQueue);

    const isSecondAct = nextToken.includes('__act2');
    const turnLabel = isSecondAct ? `${nextUnit.name || 'Chefe'} - Acao 2` : (nextUnit.name || 'Combatente');

    setIsTurnTransitioning(true);
    setNextUpcomingUnitId(nextUnit.id);
    showActionText(`Turno de ${turnLabel}!`);
    soundFX.playTurnStart();

    focusOnGrid(nextUnit.x, nextUnit.y, 1.05);

    if (turnTimeoutRef.current) {
      clearTimeout(turnTimeoutRef.current);
    }

    const resolvedNextToken = nextToken;
    const resolvedNextUnit = nextUnit;

    turnTimeoutRef.current = setTimeout(() => {
      setUnits(prev => prev.map(u => {
        if (u.id === resolvedNextUnit.id) {
          return { ...u, hasMoved: false, hasActed: false };
        }
        return u;
      }));

      turnStepCount.current += 1;
      setActiveTurnToken(resolvedNextToken);
      setActiveUnitId(resolvedNextUnit.id);
      setNextUpcomingUnitId(null);
      setIsTurnTransitioning(false);

      focusOnGrid(resolvedNextUnit.x, resolvedNextUnit.y, 1.05);
    }, 1600);
  };

  const handleEscape = () => {
    if (isActionBusy || isTurnTransitioning || combatIntroStep !== null) return;
    soundFX.playSelect();

    if (mapId === 'FOREST_PROLOGUE') {
      if (prologueEscapeScolded) return;
      soundFX.playCancel();
      const heroName = activeUnit?.name || 'Heroi';
      const heroClass = activeUnit?.heroClass;
      const sarcasticQuipsByClass: Record<string, string> = {
        Guerreiro: `${heroName}: Fugir de um goblin na primeira luta? Quer que eu entregue minha espada tambem?!`,
        Mago: `${heroName}: Estudei anos nas torres arcanas para fugir na primeira batalha? Nem pensar!`,
        Arqueiro: `${heroName}: Minhas flechas nem sairam da aljava e voce ja quer correr? Fique firme!`,
        Lutador: `${heroName}: Correr logo no aquecimento? Que vergonha, vai encarar esses monstros sim!`,
        Ladrao: `${heroName}: Ate um ladrao tem orgulho! Fugir da primeira luta seria humilhante demais!`,
        Clerigo: `${heroName}: A luz nao abencoa covardes no primeiro passo da jornada. Lute com coragem!`,
        Cavaleiro: `${heroName}: Um cavaleiro fugindo de uma emboscada inicial? Jamais manche nosso juramento!`,
        Ninja: `${heroName}: Sumir nas sombras ja no primeiro combate? Isso seria patetico ate para um aprendiz!`
      };
      const fallbackQuips = [
        `${heroName}: Fugir logo na primeira luta do jogo? Levante essa cabeca e enfrente o perigo!`,
        `${heroName}: Ei, comandante! Nao da para fugir no primeiro passo da jornada! Vamos lutar!`
      ];
      const scoldMsg = (heroClass && sarcasticQuipsByClass[heroClass]) || fallbackQuips[Math.floor(Math.random() * fallbackQuips.length)];
      showActionText(scoldMsg);
      setPrologueEscapeScolded(true);
      return;
    }

    const isBossFight = enemyUnits.some(e => 
      e.isBoss === true || 
      e.isMiniBoss === true || 
      e.id === 'boss' || 
      e.id?.startsWith('boss_') || 
      e.id?.startsWith('mini_boss_')
    );
    if (isBossFight) {
      soundFX.playCancel();
      showActionText('Nao e possivel fugir de uma batalha contra Chefe!');
      return;
    }

    // FF1/FF6 Authentic Escape calculation: Ladrao / Ninja have highest escape rate
    const hasThief = units.some(u => u.isPlayer && u.stats.hp > 0 && (u.heroClass === 'Ladrao' || u.heroClass === 'Ninja' || u.heroClass === 'Arqueiro'));
    const activeIsThief = activeUnit?.heroClass === 'Ladrao' || activeUnit?.heroClass === 'Ninja';
    const vel = activeUnit?.stats.vel || 10;
    
    let escapeChance = 0.55;
    if (hasThief) escapeChance += 0.30;
    if (activeIsThief) escapeChance += 0.15;
    if (vel > 15) escapeChance += 0.10;

    const roll = Math.random();
    if (roll < escapeChance) {
      setIsActionBusy(true);
      showActionText('A equipe fugiu da batalha com sucesso!');
      soundFX.playRunAway();
      setTimeout(() => {
        setIsActionBusy(false);
        const updatedParty = playerUnits.map(pu => unitsRef.current.find(u => u.id === pu.id) || pu);
        if (onEscape) {
          onEscape(updatedParty, currentInventory);
        } else {
          onDefeat(updatedParty, currentInventory);
        }
      }, 1000);
    } else {
      setIsActionBusy(true);
      showActionText('Tentativa de fuga falhou!');
      soundFX.playCancel();
      setTimeout(() => {
        setIsActionBusy(false);
        nextTurn();
      }, 1200);
    }
  };

  const turnStepCount = useRef<number>(0);
  const lastProcessedTurnTokenRef = useRef<string>('');
  const debuffKilledUnitIdRef = useRef<string | null>(null);

  // Synchronize unitsRef with state whenever units update to guarantee persistence across SOS and turns
  useEffect(() => {
    unitsRef.current = units;
  }, [units]);

  // Process debuffs on turn start and guard against softlocks when units die from debuffs
  useEffect(() => {
    if (combatIntroStep !== null || isTurnTransitioning || !activeUnitId || !activeTurnToken) return;

    if (lastProcessedTurnTokenRef.current === activeTurnToken) return;
    lastProcessedTurnTokenRef.current = activeTurnToken;

    // Boss second action in the same round does not re-tick DoT or decrement turn durations
    if (activeTurnToken.includes('__act2')) return;

    const currentUnit = unitsRef.current.find(u => u.id === activeUnitId);
    if (!currentUnit || !currentUnit.debuffs || currentUnit.debuffs.length === 0 || currentUnit.stats.hp <= 0) return;

    const activeDebuffs = currentUnit.debuffs.filter(d => d.duration > 0);
    if (activeDebuffs.length === 0) {
      const cleaned = unitsRef.current.map(u => u.id === activeUnitId ? { ...u, debuffs: [] } : u);
      unitsRef.current = cleaned;
      setUnits(cleaned);
      return;
    }

    let unitDied = false;
    const areaIdx = getAreaIndexFromMapId(mapId);
    const enemyDotCap = areaIdx <= 1 ? 75 : areaIdx <= 3 ? 130 : areaIdx <= 7 ? 210 : 300;
    const newPopupEffects: typeof visualEffects = [];

    const nextUnits = unitsRef.current.map(u => {
      if (u.id === activeUnitId && u.debuffs && u.debuffs.length > 0 && u.stats.hp > 0) {
        let newHp = u.stats.hp;
        const stats = { ...u.stats };
        let remainingDebuffs: typeof u.debuffs = [];
        const dotCap = u.isPlayer ? Math.round(60 + (u.level || 1) * 10) : enemyDotCap;

        for (const d of u.debuffs) {
          if (d.duration > 0) {
            const maxHp = u.stats.maxHp || u.stats.hp || 100;
            const dotDamage = Math.min(dotCap, Math.max(8, Math.round(maxHp * 0.05)));
            if (d.type === 'burn') {
              newHp -= dotDamage;
              showActionText(`${u.name || 'Combatente'} sofreu ${dotDamage} de dano de Queimadura!`);
              newPopupEffects.push({ id: generateUniqueEffectId(), unitId: u.id, type: 'hit', value: `-${dotDamage} FOGO`, x: u.x, y: u.y });
            } else if (d.type === 'poison') {
              newHp -= dotDamage;
              showActionText(`${u.name || 'Combatente'} sofreu ${dotDamage} de dano de Veneno!`);
              newPopupEffects.push({ id: generateUniqueEffectId(), unitId: u.id, type: 'hit', value: `-${dotDamage} VENENO`, x: u.x, y: u.y });
            }

            const nextDur = d.duration - 1;
            if (nextDur > 0) {
              remainingDebuffs.push({ ...d, duration: nextDur });
            } else {
              if (d.type === 'freeze') {
                // Thawing from 1-turn Freeze transitions into 2-turn Slow (-30 por cento VEL, -1 MOV)
                const hadSlow = remainingDebuffs.some(r => r.type === 'slow') || u.debuffs.some(x => x !== d && x.type === 'slow' && x.duration > 1);
                if (!hadSlow) {
                  const slowLoss = Math.max(2, Math.min((stats.vel || 10) - 2, Math.round((stats.vel || 10) * 0.30)));
                  const movLoss = (stats.mov || 3) > 1 ? 1 : 0;
                  stats.vel = Math.max(2, (stats.vel || 10) - slowLoss);
                  stats.mov = Math.max(1, (stats.mov || 3) - movLoss);
                  remainingDebuffs.push({ type: 'slow', duration: 2, value: slowLoss, extraValue: movLoss });
                }
                showActionText(`O gelo sobre ${u.name || 'Combatente'} derreteu, mas deixou Lentidao!`);
              } else {
                const debInfo = getDebuffVisual(d.type);
                showActionText(debInfo.expireMsg(u.name || 'Combatente'));
                if (d.type === 'slow') {
                  stats.vel = (stats.vel || 10) + (d.value ?? 5);
                  stats.mov = (stats.mov || 3) + (d.extraValue ?? 1);
                } else if (d.type === 'haste') {
                  stats.vel = Math.max(2, (stats.vel || 10) - (d.value ?? 4));
                  stats.mov = Math.max(1, (stats.mov || 3) - (d.extraValue ?? 1));
                } else if (d.type === 'break_def') {
                  stats.def = (stats.def || 10) + (d.value ?? 5);
                } else if (d.type === 'buff_atk') {
                  const atkBoost = d.value ?? 0;
                  const vigBoost = d.extraValue ?? 0;
                  stats.batPwr = Math.max(4, (stats.batPwr || 20) - atkBoost);
                  if (vigBoost > 0) {
                    stats.vigor = Math.max(4, (stats.vigor || 10) - vigBoost);
                    stats.for = Math.max(4, (stats.for || 10) - vigBoost);
                  }
                } else if (d.type === 'buff_def') {
                  stats.def = Math.max(1, (stats.def || 10) - (d.value ?? 0));
                } else if (d.type === 'shield') {
                  const defBoost = d.value ?? 0;
                  if (defBoost > 0) {
                    const magBoost = Math.round(defBoost * 0.7);
                    stats.def = Math.max(1, (stats.def || 10) - defBoost);
                    stats.magDef = Math.max(1, (stats.magDef || 8) - magBoost);
                  }
                }
              }
            }
          }
        }

        newHp = Math.max(0, newHp);
        if (newHp <= 0) {
          unitDied = true;
          remainingDebuffs = [];
        }
        return { ...u, stats: { ...stats, hp: newHp }, debuffs: remainingDebuffs };
      }
      return u;
    });

    unitsRef.current = nextUnits;
    setUnits(nextUnits);

    if (newPopupEffects.length > 0) {
      setVisualEffects(v => [...v, ...newPopupEffects]);
      setTimeout(() => setVisualEffects(v => v.filter(item => !newPopupEffects.some(p => p.id === item.id))), 1000);
    }

    if (unitDied) {
      debuffKilledUnitIdRef.current = activeUnitId;
      const deadUnit = nextUnits.find(u => u.id === activeUnitId);
      showActionText(`${deadUnit?.name || 'Unidade'} sucumbiu ao debuff!`);
      const isOver = checkWinCondition(nextUnits);
      if (!isOver) {
        setTimeout(() => {
          debuffKilledUnitIdRef.current = null;
          nextTurn();
        }, 1400);
      }
    }
  }, [activeTurnToken, combatIntroStep, isTurnTransitioning]);

  // Turno do heroi adormecido ou congelado passa automaticamente
  useEffect(() => {
    const liveUnit = unitsRef.current.find(u => u.id === activeUnitId) || activeUnit;
    if (combatIntroStep === null && !isTurnTransitioning && liveUnit && liveUnit.isPlayer && !isActionBusy && liveUnit.stats.hp > 0) {
      const isPlayerAsleep = liveUnit.debuffs?.some(d => d.type === 'sleep');
      const isPlayerFrozen = liveUnit.debuffs?.some(d => d.type === 'freeze');
      if (isPlayerAsleep || isPlayerFrozen) {
        setIsActionBusy(true);
        showActionText(`${liveUnit.name || 'Heroi'} esta ${isPlayerFrozen ? 'congelado no gelo' : 'dormindo profundamente'} e nao pode agir!`);
        const t = setTimeout(() => {
          setIsActionBusy(false);
          nextTurn();
        }, 1600);
        return () => clearTimeout(t);
      }
    }
  }, [activeUnitId, activeTurnToken, isTurnTransitioning, combatIntroStep]);

  const getDistance = (x1: number, y1: number, x2: number, y2: number) => {
    return Math.abs(x1 - x2) + Math.abs(y1 - y2); // Manhattan distance
  };

  const handleUseItem = (rawItem: Item, chosenTarget?: CombatUnit) => {
    if (isActionBusy || combatIntroStep !== null || activeUnit?.hasActed || !activeUnit) return;
    if (!rawItem || (rawItem.count || 0) <= 0) {
      soundFX.playCancel();
      showActionText('Item esgotado!');
      return;
    }
    const item = normalizeItem(rawItem);

    const playerAllies = units.filter(u => u.isPlayer);
    const deadAllies = playerAllies.filter(u => u.stats.hp <= 0);
    const aliveAllies = playerAllies.filter(u => u.stats.hp > 0);
    const aliveEnemies = units.filter(u => !u.isPlayer && u.stats.hp > 0);

    // Battle Tools that target all enemies (like Bomba Pirata or Orbe Celestial)
    if (item.damageAll && item.damageAll > 0) {
      if (aliveEnemies.length === 0) return;
      soundFX.playCursor();
      setIsActionBusy(true);
      setActionMenu('MAIN');
      setSelectedAction(null);
      setSelectedItemForTarget(null);

      focusOnGrid(Math.floor(GRID_SIZE / 2), Math.floor(GRID_SIZE / 2), 0.98);
      showActionText(`${activeUnit.name || 'Heroi'} prepara ${item.name} contra todos os inimigos!`);

      const updatedInv = currentInventory
        .map(it => it.id === item.id ? { ...it, count: it.count - 1 } : it)
        .filter(it => it.count > 0);
      setCurrentInventory(updatedInv);
      if (onUpdateInventory) {
        onUpdateInventory(updatedInv);
      }

      // Beat 1 -> Beat 2: Strike / Projectile Animation
      scaledTimeout(() => {
        if (item.name.toLowerCase().includes('bomba')) {
          soundFX.playExplosion();
        } else {
          soundFX.playMagic(item.name);
        }
        showActionText(`${activeUnit.name || 'Heroi'} detonou ${item.name}!`);
        const strikeEffects: Array<{ id: number; unitId: string; type: 'attack' | 'hit' | 'heal' | 'magic' | 'shockwave'; startX?: number; startY?: number; attackKind?: 'melee' | 'ranged' | 'magic'; magicKind?: string; value?: string; x: number; y: number }> = [];
        unitsRef.current.forEach(u => {
          if (!u.isPlayer && u.stats.hp > 0) {
            strikeEffects.push({
              id: generateUniqueEffectId(),
              unitId: u.id,
              type: 'attack',
              startX: activeUnit.x,
              startY: activeUnit.y,
              attackKind: 'ranged',
              magicKind: item.name,
              x: u.x,
              y: u.y
            });
            strikeEffects.push({
              id: generateUniqueEffectId(),
              unitId: u.id,
              type: 'magic',
              magicKind: item.name,
              x: u.x,
              y: u.y
            });
          }
        });
        setVisualEffects(prev => [...prev, ...strikeEffects]);
        scaledTimeout(() => setVisualEffects(prev => prev.filter(v => !strikeEffects.some(se => se.id === v.id))), 1100);

        // Beat 2 -> Beat 3: Damage Animation & Resolution
        scaledTimeout(() => {
          soundFX.playHit();
          triggerCameraShake(8);
          const dmgBase = item.damageAll || 50;
          const dmgEffects: Array<{ id: number; unitId: string; type: 'attack' | 'hit' | 'heal' | 'magic' | 'shockwave'; value?: string; x: number; y: number }> = [];
          const killedTargets: CombatUnit[] = [];

          const isMagicTool = /orbe|cristal|pergaminho|sagrado|estrela/i.test(item.name);
          const nextUnits = unitsRef.current.map(u => {
            if (!u.isPlayer && u.stats.hp > 0) {
              const hasShield = (u.debuffs || []).some(d => d.type === 'shield' && d.duration > 0);
              const fullMBlock = isMagicTool && (u.stats.mBlock || 0) >= 100;
              const toolEvaded = !fullMBlock && !isMagicTool && doesUnitEvadeAttack(u);
              const rawToolDmg = (fullMBlock || toolEvaded)
                ? 0
                : Math.max(Math.max(12, Math.round(dmgBase * 0.45)), dmgBase - Math.floor((u.stats.magDef || 0) * 0.25));
              const actualDmg = (fullMBlock || toolEvaded)
                ? 0
                : hasShield
                ? Math.max(1, Math.round(rawToolDmg * 0.35))
                : rawToolDmg;
              const newHp = Math.max(0, u.stats.hp - actualDmg);
              if (newHp <= 0) killedTargets.push(u);
              dmgEffects.push({
                id: generateUniqueEffectId(),
                unitId: u.id,
                type: 'hit',
                value: fullMBlock ? 'BLOQ 100!' : toolEvaded ? 'ESQUIVOU!' : hasShield ? `-${actualDmg} ESCUDO!` : `-${actualDmg}`,
                x: u.x,
                y: u.y
              });
              if (is3D && actualDmg > 0) {
                dmgEffects.push({
                  id: generateUniqueEffectId(),
                  unitId: u.id,
                  type: 'shockwave',
                  x: u.x,
                  y: u.y
                });
              }
              return { ...u, stats: { ...u.stats, hp: newHp } };
            }
            if (u.id === activeUnit.id) {
              let newMp = u.stats.mp;
              if (item.mpHeal) {
                newMp = Math.min(u.stats.maxMp, u.stats.mp + item.mpHeal);
                dmgEffects.push({
                  id: generateUniqueEffectId(),
                  unitId: u.id,
                  type: 'heal',
                  value: `+${item.mpHeal} MP`,
                  x: u.x,
                  y: u.y
                });
              }
              return { ...u, stats: { ...u.stats, mp: newMp }, hasActed: true };
            }
            return u;
          });

          setUnits(nextUnits);
          unitsRef.current = nextUnits;
          setVisualEffects(prev => [...prev, ...dmgEffects]);
          if (killedTargets.length > 0) {
            spawnEnemyDefeatVFX(killedTargets);
          }

          scaledTimeout(() => setVisualEffects(prev => prev.filter(v => !dmgEffects.some(de => de.id === v.id))), 1200);
          scaledTimeout(() => {
            setVisualEffects([]);
            setIsActionBusy(false);
            resetActionZoom();
            if (!checkWinCondition(nextUnits)) {
              nextTurn();
            }
          }, DAMAGE_SETTLE_MS);
        }, STRIKE_ANIM_PAUSE_MS);
      }, TELEGRAPH_PAUSE_MS);
      return;
    }

    // Party-wide buff/heal battle tools (like Estandarte Real de Cornelia)
    if (item.isBattleTool && (item.buffAtk || item.buffDef)) {
      soundFX.playCursor();
      setIsActionBusy(true);
      setActionMenu('MAIN');
      setSelectedAction(null);
      setSelectedItemForTarget(null);

      focusOnGrid(activeUnit.x, activeUnit.y, 1.05);
      showActionText(`${activeUnit.name || 'Heroi'} prepara ${item.name}!`);

      const updatedInv = currentInventory
        .map(it => it.id === item.id ? { ...it, count: it.count - 1 } : it)
        .filter(it => it.count > 0);
      setCurrentInventory(updatedInv);
      if (onUpdateInventory) {
        onUpdateInventory(updatedInv);
      }

      // Beat 1 -> Beat 2: Aura Animation
      scaledTimeout(() => {
        soundFX.playCurativeItem();
        showActionText(`${activeUnit.name || 'Heroi'} ergueu ${item.name}!`);
        const auraEffects = unitsRef.current
          .filter(u => u.isPlayer && u.stats.hp > 0)
          .map(u => ({
            id: generateUniqueEffectId(),
            unitId: u.id,
            type: 'magic' as const,
            magicKind: 'Cura',
            x: u.x,
            y: u.y
          }));
        setVisualEffects(prev => [...prev, ...auraEffects]);
        scaledTimeout(() => setVisualEffects(prev => prev.filter(v => !auraEffects.some(ae => ae.id === v.id))), 1100);

        // Beat 2 -> Beat 3: Heal & Buff Popup Resolution
        scaledTimeout(() => {
          const newVisualEffects: Array<{ id: number; unitId: string; type: 'attack' | 'hit' | 'heal' | 'magic'; value?: string; x: number; y: number }> = [];

          const nextUnits = unitsRef.current.map(u => {
            if (u.isPlayer && u.stats.hp > 0) {
              const healVal = item.heal || 65;
              const newHp = Math.min(u.stats.maxHp, u.stats.hp + healVal);
              const atkPct = item.buffAtk || 25;
              const defPct = item.buffDef || 25;
              let nextDebuffs = [...(u.debuffs || [])];
              let baseBatPwr = u.stats.batPwr || 20;
              let baseDef = u.stats.def || 10;

              const prevAtkBuff = nextDebuffs.find(d => d.type === 'buff_atk');
              if (prevAtkBuff?.value) {
                baseBatPwr = Math.max(4, baseBatPwr - prevAtkBuff.value);
              }
              const prevDefBuff = nextDebuffs.find(d => d.type === 'buff_def');
              if (prevDefBuff?.value) {
                baseDef = Math.max(1, baseDef - prevDefBuff.value);
              }

              const atkGain = Math.max(3, Math.round(baseBatPwr * (atkPct / 100)));
              const defGain = Math.max(2, Math.round(baseDef * (defPct / 100)));
              nextDebuffs = [
                ...nextDebuffs.filter(d => d.type !== 'buff_atk' && d.type !== 'buff_def'),
                { type: 'buff_atk', duration: 3, value: atkGain },
                { type: 'buff_def', duration: 3, value: defGain }
              ];

              newVisualEffects.push({
                id: generateUniqueEffectId(),
                unitId: u.id,
                type: 'heal',
                value: `+${healVal} HP BUFF`,
                x: u.x,
                y: u.y
              });
              return {
                ...u,
                debuffs: nextDebuffs,
                stats: { ...u.stats, hp: newHp, batPwr: baseBatPwr + atkGain, def: baseDef + defGain },
                hasActed: u.id === activeUnit.id ? true : u.hasActed
              };
            }
            return u;
          });

          setUnits(nextUnits);
          unitsRef.current = nextUnits;
          setVisualEffects(prev => [...prev, ...newVisualEffects]);

          scaledTimeout(() => {
            setVisualEffects([]);
            setIsActionBusy(false);
            resetActionZoom();
            nextTurn();
          }, DAMAGE_SETTLE_MS);
        }, STRIKE_ANIM_PAUSE_MS);
      }, TELEGRAPH_PAUSE_MS);
      return;
    }

    // Single-target consumable items: prompt player to select target if not already chosen
    if (!chosenTarget) {
      soundFX.playSelect();
      setSelectedItemForTarget(item);
      showActionText(`Selecione quem recebera ${item.name} - Si mesmo ou aliado`);
      return;
    }

    let target: CombatUnit = chosenTarget;

    if (item.revive) {
      if (target.stats.hp > 0) {
        soundFX.playCancel();
        showActionText(`${target.name} ainda esta consciente!`);
        return;
      }
    } else {
      if (target.stats.hp <= 0) {
        soundFX.playCancel();
        showActionText(`${target.name} esta derrotado! Use Pluma de Fenix.`);
        return;
      }
    }

    soundFX.playCursor();
    setIsActionBusy(true);
    setActionMenu('MAIN');
    setSelectedAction(null);
    setSelectedItemForTarget(null);

    const isSelf = target.id === activeUnit.id;
    if (isSelf) {
      focusOnGrid(target.x, target.y, 1.08);
      showActionText(`${activeUnit.name || 'Heroi'} prepara ${item.name} em si mesmo!`);
    } else {
      focusBetweenUnits(activeUnit.x, activeUnit.y, target.x, target.y, 1.10);
      showActionText(`${activeUnit.name || 'Heroi'} prepara ${item.name} em ${target.name || 'Aliado'}!`);
    }

    const updatedInv = currentInventory
      .map(it => it.id === item.id ? { ...it, count: it.count - 1 } : it)
      .filter(it => it.count > 0);
    setCurrentInventory(updatedInv);
    if (onUpdateInventory) {
      onUpdateInventory(updatedInv);
    }

    // Beat 1 -> Beat 2: Item / Aura Animation
    scaledTimeout(() => {
      if (item.name.toLowerCase().includes('fenix') || item.id === 'i6' || item.id === 'i_fenix_maximizada' || item.revive) {
        soundFX.playPhoenixDown();
      } else if (
        item.name.toLowerCase().includes('elixir') ||
        item.name.toLowerCase().includes('restauracao') ||
        item.id === 'i4' ||
        item.id === 'i_restauracao_maxima'
      ) {
        soundFX.playElixir();
      } else {
        soundFX.playCurativeItem();
      }
      const auraId = generateUniqueEffectId();
      setVisualEffects(prev => [
        ...prev,
        { id: auraId, unitId: target.id, type: 'magic', magicKind: 'Cura', x: target.x, y: target.y }
      ]);
      scaledTimeout(() => setVisualEffects(prev => prev.filter(v => v.id !== auraId)), 1100);

      // Beat 2 -> Beat 3: Heal Popup & Resolution
      scaledTimeout(() => {
        let popupVal = `+${item.heal || 50}`;
        const nextUnits = unitsRef.current.map(u => {
          if (u.id === target.id) {
            let newHp = u.stats.hp;
            let newMp = u.stats.mp;
            const targetMaxSp = u.isPlayer ? getHeroMaxSp(u) : (u.stats.maxSp || 100);
            let newSp = Math.max(0, Math.min(targetMaxSp, u.stats.sp || 0));
            let newDebuffs = u.debuffs || [];
            const hpAmount = item.healPercent
              ? Math.max(1, Math.round(u.stats.maxHp * (item.healPercent / 100)))
              : (item.heal || 0);
            const mpAmount = item.mpHealPercent
              ? Math.max(0, Math.round(u.stats.maxMp * (item.mpHealPercent / 100)))
              : (item.mpHeal || 0);

            if (item.revive) {
              newHp = Math.min(u.stats.maxHp, hpAmount || 100);
              if (mpAmount > 0 && canHeroUseMagic(u)) {
                newMp = Math.min(u.stats.maxMp, mpAmount);
              }
              newDebuffs = [];
              popupVal = item.healPercent && item.healPercent >= 100 ? `REVIVEU ${newHp} HP` : `REVIVEU +${newHp}`;
            } else if (hpAmount > 0 && mpAmount > 0) {
              newHp = Math.min(u.stats.maxHp, u.stats.hp + hpAmount);
              const gainedHp = Math.max(0, newHp - u.stats.hp);
              let gainedMp = 0;
              if (canHeroUseMagic(u)) {
                newMp = Math.min(u.stats.maxMp, u.stats.mp + mpAmount);
                gainedMp = Math.max(0, newMp - u.stats.mp);
              }
              if (item.healPercent && item.healPercent >= 100 && item.mpHealPercent && item.mpHealPercent >= 100) {
                popupVal = canHeroUseMagic(u) ? 'HP E MP MAXIMOS!' : 'HP MAXIMO!';
              } else {
                popupVal = canHeroUseMagic(u) ? `+${gainedHp} HP e +${gainedMp} MP` : `+${gainedHp} HP`;
              }
            } else if (hpAmount > 0) {
              newHp = Math.min(u.stats.maxHp, u.stats.hp + hpAmount);
              popupVal = item.healPercent && item.healPercent >= 100 ? 'HP MAXIMO!' : `+${hpAmount} HP`;
            } else if (mpAmount > 0) {
              newMp = Math.min(u.stats.maxMp, u.stats.mp + mpAmount);
              popupVal = item.mpHealPercent && item.mpHealPercent >= 100 ? 'MP MAXIMO!' : `+${mpAmount} MP`;
            }
            if (item.spHeal && canHeroUseTechniques(u)) {
              const prevSp = Math.min(targetMaxSp, u.stats.sp || 0);
              newSp = Math.min(targetMaxSp, prevSp + item.spHeal);
              const gainedSp = Math.max(0, newSp - prevSp);
              if (gainedSp > 0) {
                popupVal += ` e +${gainedSp} SP`;
              }
            }
            const isCureDebuffItem = Boolean(item.cureAllDebuffs) || item.id === 'i5' || item.id === 'i_panaceia' || item.name.toLowerCase().includes('antidoto') || item.name.toLowerCase().includes('panaceia');
            const nextStats = { ...u.stats, hp: newHp, mp: newMp, sp: newSp };
            if (isCureDebuffItem) {
              const prevDebuffs = [...newDebuffs];
              newDebuffs = prevDebuffs.filter(d => d.type === 'shield');
              for (const d of prevDebuffs) {
                if (d.type === 'slow') {
                  nextStats.vel = (nextStats.vel || 10) + (d.value ?? 5);
                  nextStats.mov = (nextStats.mov || 3) + (d.extraValue ?? 1);
                } else if (d.type === 'break_def') {
                  nextStats.def = (nextStats.def || 10) + (d.value ?? 5);
                }
              }
              if (!item.heal && !item.healPercent) {
                nextStats.hp = Math.min(u.stats.maxHp, u.stats.hp + 30);
                popupVal = 'PURIFICADO +30 HP';
              } else {
                popupVal = `${popupVal} PURIFICADO`.trim();
              }
            }
            return { ...u, stats: nextStats, debuffs: newDebuffs };
          }
          if (u.id === activeUnit.id) {
            return { ...u, hasActed: true };
          }
          return u;
        });

        setUnits(nextUnits);
        unitsRef.current = nextUnits;
        const effId = generateUniqueEffectId();
        setVisualEffects(prev => [
          ...prev,
          { id: effId, unitId: target.id, type: 'heal', value: popupVal, x: target.x, y: target.y }
        ]);
        if (isSelf) {
          showActionText(`${activeUnit.name || 'Heroi'} recuperou com ${item.name}!`);
        } else {
          showActionText(`${target.name || 'Aliado'} recebeu auxilio de ${activeUnit.name || 'Heroi'} com ${item.name}!`);
        }

        scaledTimeout(() => setVisualEffects(prev => prev.filter(v => v.id !== effId)), 1200);

        scaledTimeout(() => {
          setIsActionBusy(false);
          resetActionZoom();
          nextTurn();
        }, DAMAGE_SETTLE_MS);
      }, STRIKE_ANIM_PAUSE_MS);
    }, TELEGRAPH_PAUSE_MS);
  };

  const handleCellClick = (x: number, y: number) => {
    if (combatIntroStep !== null || hasDraggedRef.current || isDraggingRef.current) return;
    if (isTurnTransitioning || isActionBusy || !activeUnit || !activeUnit.isPlayer) return;

    if (selectedItemForTarget && actionMenu === 'ITEM' && !selectedAction) {
      const clickedPlayerUnit = units.find(u => u.x === x && u.y === y && u.isPlayer);
      if (clickedPlayerUnit) {
        handleUseItem(selectedItemForTarget, clickedPlayerUnit);
        return;
      } else {
        soundFX.playCancel();
        showActionText('Selecione si mesmo ou um aliado valido!');
        return;
      }
    }

    if (!selectedAction && !selectedItemForTarget) {
      const inspectedEnemy = units.find(u => u.x === x && u.y === y && u.stats.hp > 0 && !u.isPlayer);
      if (inspectedEnemy) {
        soundFX.playCursor();
        const tooltip = enemyTooltipsById.get(inspectedEnemy.id);
        if (tooltip) showActionText(tooltip);
      }
      return;
    }

    if (selectedAction === 'MOVE' && !activeUnit.hasMoved) {
      const dist = getDistance(activeUnit.x, activeUnit.y, x, y);
      const isDifferentTile = x !== activeUnit.x || y !== activeUnit.y;
      if (isDifferentTile && dist <= activeUnit.stats.mov) {
        if (units.some(u => u.x === x && u.y === y && u.stats.hp > 0)) {
          soundFX.playCancel();
          showActionText('Celula ocupada!');
          return;
        }
        soundFX.playCursor();
        setIsActionBusy(true);
        setSelectedAction(null);

        // Camera smoothly follows movement to destination
        focusOnGrid(x, y, 1.1);

        setUnits(prev => {
          const updated = prev.map(u => u.id === activeUnit.id ? { ...u, x, y, hasMoved: true } : u);
          unitsRef.current = updated;
          return updated;
        });
        showActionText(`${activeUnit.name || 'Heroi'} moveu-se no campo.`);
        
        // Interval after move scaled with combat speed
        scaledTimeout(() => {
          setIsActionBusy(false);
        }, 1200);
      } else {
        soundFX.playCancel();
      }
    } 
    else if (selectedAction === 'ATTACK' && !activeUnit.hasActed) {
      const target = units.find(u => u.x === x && u.y === y && u.stats.hp > 0 && !u.isPlayer);
      if (target) {
        const dist = getDistance(activeUnit.x, activeUnit.y, x, y);
        if (dist <= activeUnit.weapon.range) {
          setIsActionBusy(true);
          setSelectedAction(null);
          soundFX.playCursor();

          // 1. Camera focuses and telegraph banner informs player what is about to happen
          focusBetweenUnits(activeUnit.x, activeUnit.y, target.x, target.y, 1.10);
          showActionText(`${activeUnit.name || 'Heroi'} prepara ataque contra ${target.name || 'Inimigo'}!`);

          // Beat 1 -> Beat 2: Strike Animation
          scaledTimeout(() => {
            const isLifyeSmg = activeUnit.heroClass === 'Lifye Despertada';
            const isLifyeRifle = activeUnit.heroClass === 'Lifye';
            if (isLifyeSmg) {
              soundFX.playGunBurst();
            } else if (isLifyeRifle) {
              soundFX.playLaser();
            } else {
              soundFX.playAttack();
            }
            const effAttId = generateUniqueEffectId();
            const attKind: 'melee' | 'ranged' | 'magic' = activeUnit.weapon?.type === 'ranged' ? 'ranged' : activeUnit.weapon?.type === 'magic' ? 'magic' : 'melee';
            const lifyeAttackMagicKind = isLifyeSmg
              ? 'Rajada de Submetralhadora'
              : isLifyeRifle
              ? 'Tiro de Rifle'
              : undefined;
            const strikeEffects: typeof visualEffects = [
              { id: effAttId, unitId: target.id, type: 'attack', startX: activeUnit.x, startY: activeUnit.y, attackKind: attKind, magicKind: lifyeAttackMagicKind, x: target.x, y: target.y }
            ];
            if (isLifyeSmg || isLifyeRifle) {
              strikeEffects.push({
                id: generateUniqueEffectId(),
                unitId: target.id,
                type: 'magic',
                magicKind: lifyeAttackMagicKind,
                x: target.x,
                y: target.y
              });
            }
            setVisualEffects(prev => [...prev, ...strikeEffects]);
            scaledTimeout(() => setVisualEffects(prev => prev.filter(v => !strikeEffects.some(se => se.id === v.id))), 950);

            // Beat 2 -> Beat 3: Damage Animation & Resolution
            scaledTimeout(() => {
              const physProfile = getPhysicalBasicProfile(activeUnit);
              const targetElev = elevations[target.y]?.[target.x] || 0;
              const attackerElev = elevations[activeUnit.y]?.[activeUnit.x] || 0;
              const isHighGround = targetElev > attackerElev && targetElev > 0;

              const isBlind = activeUnit.debuffs?.some(d => d.type === 'blind');
              const isBlindMiss = isBlind && Math.random() < 0.40;
              const isEvaded = !isBlindMiss && doesUnitEvadeAttack(target);
              const isMiss = isBlindMiss || isEvaded;

              const isTargetShielded = !isMiss && (target.debuffs || []).some(d => d.type === 'shield' && d.duration > 0);
              const isEquipShieldBlocked = !isMiss && !isTargetShielded && doesUnitBlockPhysicalWithShield(target);

              const baseAtkPwr = getPhysicalPower(activeUnit);
              const velBonus = physProfile.velBonusScale > 0 ? Math.round((activeUnit.stats.vel || 12) * physProfile.velBonusScale) : 0;
              const atkPwr = baseAtkPwr + velBonus;
              const targetDef = target.stats.def || 10;
              const defMitigation = Math.round(targetDef * 0.45 * (1 - physProfile.armorPierce));

              // Elemental check from weapon
              const weaponEffect = activeUnit.weapon?.effect;
              const wName = (activeUnit.weapon?.name || '').toLowerCase();
              let weaponElem: string | null = null;
              if (weaponEffect === 'burn' || wName.includes('fogo') || wName.includes('chama') || wName.includes('flamejante') || wName.includes('magma')) weaponElem = 'fire';
              else if (weaponEffect === 'freeze' || wName.includes('gelo') || wName.includes('glac')) weaponElem = 'ice';
              else if (wName.includes('trovao') || wName.includes('raio') || wName.includes('eletric')) weaponElem = 'lightning';
              else if (weaponEffect === 'poison' || wName.includes('venen')) weaponElem = 'poison';

              const weaknessInfo = getEnemyWeakness(target);
              const resists = getEnemyResistances(target);
              const isWeaknessHit = !!(weaponElem && (
                (weaponElem === 'fire' && weaknessInfo.element === 'Fogo') ||
                (weaponElem === 'ice' && weaknessInfo.element === 'Gelo') ||
                (weaponElem === 'lightning' && weaknessInfo.element === 'Trovao') ||
                (weaponElem === 'poison' && weaknessInfo.element === 'Veneno')
              ));
              const isResisted = !!(weaponElem && resists.includes(weaponElem));

              const targetAlreadyExposed = (target.debuffs || []).some(d => d.type === 'break_def' || d.type === 'shield');
              const exposedBonus = targetAlreadyExposed ? physProfile.exposedBonusMult : 1.0;

              const isCrit = !isMiss && Math.random() < physProfile.critChance;
              const critMult = isCrit ? physProfile.critMult : 1.0;
              const elementalMult = isWeaknessHit ? 1.75 : isResisted ? 0.55 : 1.0;
              const finalMult = ((isCrit && isWeaknessHit) ? (critMult + elementalMult - 1.0) : isCrit ? critMult : isWeaknessHit ? elementalMult : isResisted ? 0.55 : 1.0) * exposedBonus;
              const calculatedDamage = Math.round(((atkPwr * physProfile.atkMult) - defMitigation) * finalMult);
              const minFloor = Math.max(12, Math.round(atkPwr * 0.50 * finalMult));
              const rawDamage = isMiss ? 0 : Math.max(minFloor, calculatedDamage);
              const preShieldDamage = isMiss ? 0 : (isHighGround ? Math.max(8, Math.round(rawDamage * 0.75)) : rawDamage);
              const afterEquipShield = isEquipShieldBlocked ? Math.max(1, Math.round(preShieldDamage * 0.65)) : preShieldDamage;
              const damage = isMiss ? 0 : isTargetShielded ? Math.max(1, Math.round(afterEquipShield * 0.35)) : afterEquipShield;

              // Passiva de golpe duplo / combo marcial (Monge, Mestre, Ladrao, Ninja)
              const canRollFollowUp = !isMiss && target.stats.hp - damage > 0 && physProfile.doubleHitChance > 0 && Math.random() < physProfile.doubleHitChance;
              let followUpDamage = 0;
              let followUpCrit = false;
              let followUpEvaded = false;
              if (canRollFollowUp) {
                followUpEvaded = doesUnitEvadeAttack(target);
                if (!followUpEvaded) {
                  followUpCrit = Math.random() < (physProfile.critChance * 0.85);
                  const followCritMult = followUpCrit ? physProfile.critMult : 1.0;
                  const followMult = ((followCritMult + (isWeaknessHit ? 0.40 : 0) - (isResisted ? 0.35 : 0))) * physProfile.doubleHitScale;
                  const followRaw = Math.max(
                    Math.max(8, Math.round(atkPwr * 0.35 * followMult)),
                    Math.round(((atkPwr * physProfile.atkMult) - defMitigation) * followMult)
                  );
                  const followHigh = isHighGround ? Math.max(6, Math.round(followRaw * 0.80)) : followRaw;
                  followUpDamage = isTargetShielded ? Math.max(1, Math.round(followHigh * 0.35)) : followHigh;
                }
              }

              const totalDamage = damage + followUpDamage;
              const isTargetKilled = !isMiss && target.stats.hp - totalDamage <= 0;

              // Passiva de quebra de guarda (Guerreiro e Cavaleiro)
              const appliedBreakDef = !isMiss && !isTargetKilled && physProfile.breakDefChance > 0 && Math.random() < physProfile.breakDefChance;

              if (isMiss) {
                soundFX.playCancel();
              } else {
                soundFX.playHit();
                triggerCameraShake(isCrit ? 10 : 6);
              }

              const atkSpGain = getBasicAttackSpGain(activeUnit);

              const nextUnits = unitsRef.current.map(u => {
                if (u.id === target.id) {
                  const newHp = Math.max(0, u.stats.hp - totalDamage);
                  const isBOrM = isCombatBossUnit(u) || isCombatMiniBossUnit(u);
                  const curMeter = u.specialMeter || 0;
                  const newMeter = isBOrM ? Math.min(100, curMeter + Math.floor(Math.random() * 11) + 15) : curMeter;
                  let debuffs = u.debuffs || [];
                  const targetStats = { ...u.stats, hp: newHp };
                  if (debuffs.some(d => d.type === 'sleep') && totalDamage > 0) {
                    debuffs = debuffs.filter(d => d.type !== 'sleep');
                  }
                  if (appliedBreakDef && newHp > 0) {
                    const prevBreak = debuffs.find(d => d.type === 'break_def');
                    const baseDef = (targetStats.def || 10) + (prevBreak?.value ?? 0);
                    const defLoss = Math.max(2, Math.min(baseDef - 1, Math.round(baseDef * 0.25)));
                    targetStats.def = Math.max(1, baseDef - defLoss);
                    debuffs = [...debuffs.filter(d => d.type !== 'break_def'), { type: 'break_def', duration: 2, value: defLoss }];
                  }
                  return { ...u, specialMeter: newMeter, debuffs, stats: targetStats };
                }
                if (u.id === activeUnit.id) {
                  const maxSpCap = getHeroMaxSp(u);
                  return {
                    ...u,
                    hasActed: true,
                    stats: {
                      ...u.stats,
                      sp: maxSpCap > 0 ? Math.min(maxSpCap, (u.stats.sp || 0) + atkSpGain) : 0,
                      maxSp: maxSpCap
                    }
                  };
                }
                return u;
              });
              unitsRef.current = nextUnits;

              const effHitId = generateUniqueEffectId();
              const hitPopupText = isTargetShielded
                ? `-${damage} ESCUDO!`
                : isEquipShieldBlocked
                ? `-${damage} BLOQ!`
                : isEvaded
                ? 'ESQUIVOU!'
                : isBlindMiss
                ? 'ERROU!'
                : isCrit && isWeaknessHit
                ? `-${damage} CRIT FRAQ!`
                : isCrit
                ? `-${damage} CRIT!`
                : isWeaknessHit
                ? `-${damage} FRAQ!`
                : isResisted
                ? `-${damage} RESIST!`
                : appliedBreakDef
                ? `-${damage} QUEBRA DEF!`
                : `-${damage}`;

              const dmgEffects: typeof visualEffects = [
                { id: effHitId, unitId: target.id, type: 'hit', value: hitPopupText, x: target.x, y: target.y }
              ];

              if (is3D && !isMiss) {
                dmgEffects.push({
                  id: generateUniqueEffectId(),
                  unitId: target.id,
                  type: 'shockwave',
                  x: target.x,
                  y: target.y
                });
              }

              setVisualEffects(prev => [...prev, ...dmgEffects]);
              setUnits(nextUnits);

              if (canRollFollowUp) {
                scaledTimeout(() => {
                  const fAtkId = generateUniqueEffectId();
                  const fHitId = generateUniqueEffectId();
                  if (followUpEvaded) {
                    soundFX.playCancel();
                  } else {
                    soundFX.playAttack();
                    soundFX.playHit();
                    triggerCameraShake(followUpCrit ? 9 : 5);
                  }
                  const followText = followUpEvaded
                    ? 'ESQUIVOU!'
                    : followUpCrit
                    ? `-${followUpDamage} ${physProfile.doubleHitTag} CRIT!`
                    : `-${followUpDamage} ${physProfile.doubleHitTag}`;
                  const followBatch: typeof visualEffects = [
                    { id: fAtkId, unitId: target.id, type: 'attack', startX: activeUnit.x, startY: activeUnit.y, attackKind: attKind, x: target.x, y: target.y },
                    { id: fHitId, unitId: target.id, type: 'hit', value: followText, x: target.x, y: target.y }
                  ];
                  setVisualEffects(prev => [...prev, ...followBatch]);
                  scaledTimeout(() => setVisualEffects(prev => prev.filter(v => !followBatch.some(fb => fb.id === v.id))), 1050);
                }, 190);
              }

              if (isTargetKilled) {
                scaledTimeout(() => spawnEnemyDefeatVFX([target]), canRollFollowUp ? 210 : 0);
              }

              if (isTargetShielded) {
                showActionText(`${target.name || 'Alvo'} reduziu o dano em 65 por cento com Escudo e sofreu ${totalDamage} de dano!`);
              } else if (isEquipShieldBlocked) {
                const shName = target.equipment?.lHand?.name || target.shield?.name || 'Escudo';
                showActionText(`${target.name || 'Inimigo'} aparou parte do golpe com ${shName} e sofreu ${totalDamage} de dano!`);
              } else if (isEvaded) {
                showActionText(`${target.name || 'Inimigo'} esquivou do ataque com facilidade!`);
              } else if (isBlindMiss) {
                showActionText(`${activeUnit.name || 'Heroi'} atacou mas errou o golpe devido a Cegueira!`);
              } else if (canRollFollowUp && !followUpEvaded) {
                showActionText(`${activeUnit.name || 'Heroi'} encaixou ${physProfile.doubleHitTag === 'COMBO!' ? 'combo marcial' : 'golpe duplo'} somando ${totalDamage} de dano!`);
              } else if (appliedBreakDef) {
                showActionText(`${activeUnit.name || 'Heroi'} causou ${totalDamage} de dano e rachou a defesa de ${target.name || 'Inimigo'}!`);
              } else if (isCrit && isWeaknessHit) {
                showActionText(`${activeUnit.name || 'Heroi'} desferiu um CRITICO e atingiu o ponto fraco causando ${totalDamage} de dano!`);
              } else if (isCrit) {
                showActionText(`${activeUnit.name || 'Heroi'} desferiu um ATAQUE CRITICO de ${totalDamage} de dano!`);
              } else if (isWeaknessHit) {
                showActionText(`${activeUnit.name || 'Heroi'} causou ${totalDamage} de dano - Ponto Fraco Atingido!`);
              } else if (isResisted) {
                showActionText(`${activeUnit.name || 'Heroi'} causou ${totalDamage} de dano - O alvo resistiu!`);
              } else if (isHighGround) {
                showActionText(`${activeUnit.name || 'Heroi'} causou ${totalDamage} de dano em Terreno Alto!`);
              } else {
                showActionText(`${activeUnit.name || 'Heroi'} causou ${totalDamage} de dano em ${target.name || 'Inimigo'}!`);
              }

              scaledTimeout(() => setVisualEffects(prev => prev.filter(v => !dmgEffects.some(de => de.id === v.id))), 1200);

              scaledTimeout(() => {
                setIsActionBusy(false);
                resetActionZoom();
                if (!checkWinCondition(nextUnits)) {
                  nextTurn();
                }
              }, DAMAGE_SETTLE_MS + (canRollFollowUp ? 220 : 0));
            }, STRIKE_ANIM_PAUSE_MS);
          }, TELEGRAPH_PAUSE_MS);
        }
      }
    }
    else if (selectedAction === 'MAGIC' && !activeUnit.hasActed) {
      const spellDef = COMBAT_MAGICS_DATA.find(m => m.name === selectedSubItem) || COMBAT_MAGICS_DATA[0];
      const spellCategory = spellDef.category;
      const spellCost = spellDef.cost;

      // Garante que o heroi aprendeu a magia em seu grimorio
      if (activeUnit.isPlayer && !isSpellLearnedByHero(spellDef, activeUnit.magics)) {
        soundFX.playCancel();
        showActionText(`${activeUnit.name || 'Heroi'} nao aprendeu a magia ${spellDef.name}!`);
        setSelectedAction(null);
        return;
      }

      if (activeUnit.stats.mp < spellCost) {
        soundFX.playCancel();
        showActionText(`MP Insuficiente para ${spellDef.name}! Requer ${spellCost} MP`);
        return;
      }

      // 1. MAGIAS DE CURA (Restauracao, ponto branco) - Apenas em aliados, JAMAIS causam dano
      if (spellCategory === 'Cura') {
        const enemyClicked = units.find(u => u.x === x && u.y === y && u.stats.hp > 0 && !u.isPlayer);
        if (enemyClicked) {
          soundFX.playCancel();
          showActionText('Magias de Cura so podem ser usadas em aliados!');
          return;
        }

        const allyTarget = units.find(u => u.x === x && u.y === y && u.stats.hp > 0 && u.isPlayer);
        if (allyTarget) {
          const dist = getDistance(activeUnit.x, activeUnit.y, x, y);
          if (dist <= 3) {
            setIsActionBusy(true);
            setSelectedAction(null);
            soundFX.playMagicCast('Cura');
            focusBetweenUnits(activeUnit.x, activeUnit.y, allyTarget.x, allyTarget.y, 1.10);
            showActionText(`${activeUnit.name || 'Heroi'} prepara ${spellDef.name} em ${allyTarget.name || 'Heroi'}...`);

            // Beat 1 -> Beat 2: Magic Aura Animation
            scaledTimeout(() => {
              const isGroupCura = spellDef.id === 'Curaga' || spellDef.id === 'Milagre';
              soundFX.playHeal(spellDef.name);
              const auraList = isGroupCura
                ? unitsRef.current.filter(u => u.isPlayer && u.stats.hp > 0).map(u => ({
                    id: generateUniqueEffectId(),
                    unitId: u.id,
                    type: 'magic' as const,
                    magicKind: spellDef.name,
                    x: u.x,
                    y: u.y
                  }))
                : [{
                    id: generateUniqueEffectId(),
                    unitId: allyTarget.id,
                    type: 'magic' as const,
                    magicKind: spellDef.name,
                    x: allyTarget.x,
                    y: allyTarget.y
                  }];
              setVisualEffects(prev => [...prev, ...auraList]);
              scaledTimeout(() => setVisualEffects(prev => prev.filter(v => !auraList.some(a => a.id === v.id))), 1100);

              // Beat 2 -> Beat 3: Heal Numbers & Resolution
              scaledTimeout(() => {
                const magPwr = getMagicalPower(activeUnit);
                const healAmount = Math.max(25, Math.round((magPwr * 1.25) + (spellDef.power || 25)));
                let effectMsg = spellDef.id === 'Milagre'
                  ? `${activeUnit.name || 'Heroi'} restaurou todo o grupo com Milagre!`
                  : isGroupCura
                  ? `${activeUnit.name || 'Heroi'} curou todo o grupo com ${spellDef.name}!`
                  : `${allyTarget.name || 'Heroi'} recuperou ${healAmount} HP!`;

                const nextUnits = unitsRef.current.map(u => {
                  if (u.isPlayer && u.stats.hp > 0 && (isGroupCura || u.id === allyTarget.id)) {
                    let newHp = Math.min(u.stats.maxHp, u.stats.hp + healAmount);
                    let debuffs = u.debuffs || [];
                    const nextStats = { ...u.stats, hp: newHp };

                    if (spellDef.id === 'Remedio' || spellDef.id === 'Milagre') {
                      const prevDebuffs = [...debuffs];
                      debuffs = prevDebuffs.filter(d => d.type === 'shield');
                      for (const d of prevDebuffs) {
                        if (d.type === 'slow') {
                          nextStats.vel = (nextStats.vel || 10) + (d.value ?? 5);
                          nextStats.mov = (nextStats.mov || 3) + (d.extraValue ?? 1);
                        } else if (d.type === 'break_def') {
                          nextStats.def = (nextStats.def || 10) + (d.value ?? 5);
                        }
                      }
                      if (spellDef.id === 'Remedio') {
                        nextStats.hp = Math.min(u.stats.maxHp, u.stats.hp + 20);
                        effectMsg = `${allyTarget.name || 'Heroi'} foi purificado de todos os efeitos negativos!`;
                      } else {
                        nextStats.hp = u.stats.maxHp;
                      }
                    }

                    return { ...u, debuffs, stats: nextStats };
                  }
                  if (u.id === activeUnit.id) {
                    return { ...u, hasActed: true, stats: { ...u.stats, mp: Math.max(0, u.stats.mp - spellCost) } };
                  }
                  return u;
                });

                unitsRef.current = nextUnits;
                const healPopups = isGroupCura
                  ? nextUnits.filter(u => u.isPlayer && u.stats.hp > 0).map(u => ({
                      id: generateUniqueEffectId(),
                      unitId: u.id,
                      type: 'heal' as const,
                      value: spellDef.id === 'Milagre' ? 'HP MAX!' : `+${healAmount}`,
                      x: u.x,
                      y: u.y
                    }))
                  : [{
                      id: generateUniqueEffectId(),
                      unitId: allyTarget.id,
                      type: 'heal' as const,
                      value: spellDef.id === 'Remedio' ? 'CURADO!' : `+${healAmount}`,
                      x: allyTarget.x,
                      y: allyTarget.y
                    }];

                setVisualEffects(prev => [...prev, ...healPopups]);
                setUnits(nextUnits);
                showActionText(effectMsg);
                scaledTimeout(() => setVisualEffects(prev => prev.filter(v => !healPopups.some(item => item.id === v.id))), 1200);
                scaledTimeout(() => {
                  setIsActionBusy(false);
                  resetActionZoom();
                  nextTurn();
                }, DAMAGE_SETTLE_MS);
              }, STRIKE_ANIM_PAUSE_MS);
            }, TELEGRAPH_PAUSE_MS);
            return;
          } else {
            showActionText(`Fora de alcance de ${spellDef.name}.`);
            return;
          }
        }
      }

      // 2. MAGIAS DE EFEITO (Ponto Cinza) - Buffs em aliados ou Debuffs puros em inimigos (Sem dano direto)
      else if (spellCategory === 'Efeito') {
        const isBuffOnAlly = spellDef.targetType === 'ally' || spellDef.targetType === 'all_allies';

        if (isBuffOnAlly) {
          const enemyClicked = units.find(u => u.x === x && u.y === y && u.stats.hp > 0 && !u.isPlayer);
          if (enemyClicked) {
            soundFX.playCancel();
            showActionText('Esta magia de suporte deve ser usada em aliados!');
            return;
          }

          const allyTarget = units.find(u => u.x === x && u.y === y && u.stats.hp > 0 && u.isPlayer);
          if (allyTarget) {
            const dist = getDistance(activeUnit.x, activeUnit.y, x, y);
            if (dist <= 3) {
              setIsActionBusy(true);
              setSelectedAction(null);
              soundFX.playMagicCast('Efeito');
              focusBetweenUnits(activeUnit.x, activeUnit.y, allyTarget.x, allyTarget.y, 1.10);
              showActionText(`${activeUnit.name || 'Heroi'} conjura ${spellDef.name} em ${allyTarget.name || 'Heroi'}...`);

              // Beat 1 -> Beat 2: Magic Aura
              scaledTimeout(() => {
                soundFX.playMagic(spellDef.name);
                const effMagId = generateUniqueEffectId();
                setVisualEffects(prev => [
                  ...prev,
                  { id: effMagId, unitId: allyTarget.id, type: 'magic', x: allyTarget.x, y: allyTarget.y, magicKind: spellDef.name }
                ]);
                scaledTimeout(() => setVisualEffects(prev => prev.filter(v => v.id !== effMagId)), 1100);

                // Beat 2 -> Beat 3: Buff Popup & Resolution
                scaledTimeout(() => {
                  let effectMsg = `${spellDef.name} ativado em ${allyTarget.name}!`;
                  let buffTag = 'BUFF!';

                  const nextUnits = unitsRef.current.map(u => {
                    if (u.id === allyTarget.id || u.id === activeUnit.id) {
                      const newStats = { ...u.stats };
                      let newDebuffs = [...(u.debuffs || [])];
                      let nextHasActed = u.hasActed;

                      if (u.id === allyTarget.id) {
                        if (spellDef.id === 'Escudo') {
                          newDebuffs = [
                            ...newDebuffs.filter(d => d.type !== 'shield'),
                            { type: 'shield', duration: 2, value: 0 }
                          ];
                          effectMsg = `Escudo ativado! ${allyTarget.name} reduzira o dano em 65 por cento por 2 turnos!`;
                          buffTag = 'ESCUDO 2T';
                        } else if (spellDef.id === 'Furia') {
                          const prevAtk = newDebuffs.find(d => d.type === 'buff_atk');
                          const baseBat = Math.max(4, (newStats.batPwr || 20) - (prevAtk?.value ?? 0));
                          const atkGain = Math.max(3, Math.round(baseBat * 0.25));
                          newStats.batPwr = baseBat + atkGain;
                          newDebuffs = [
                            ...newDebuffs.filter(d => d.type !== 'buff_atk'),
                            { type: 'buff_atk', duration: 3, value: atkGain }
                          ];
                          effectMsg = `Furia ativada! Ataque de ${allyTarget.name} aumentado em 25 por cento por 3 turnos!`;
                          buffTag = 'FURIA ATK+';
                        } else if (spellDef.id === 'Pressa') {
                          const prevHaste = newDebuffs.find(d => d.type === 'haste');
                          const baseVel = Math.max(2, (newStats.vel || 10) - (prevHaste?.value ?? 0));
                          const baseMov = Math.max(1, (newStats.mov || 3) - (prevHaste?.extraValue ?? 0));
                          const velGain = Math.max(3, Math.round(baseVel * 0.30));
                          newStats.vel = baseVel + velGain;
                          newStats.mov = baseMov + 1;
                          newDebuffs = [
                            ...newDebuffs.filter(d => d.type !== 'haste'),
                            { type: 'haste', duration: 3, value: velGain, extraValue: 1 }
                          ];
                          effectMsg = `Pressa ativada! Velocidade em +30 por cento e +1 Movimento em ${allyTarget.name} por 3 turnos!`;
                          buffTag = 'PRESSA VEL+';
                        }
                      }

                      if (u.id === activeUnit.id) {
                        nextHasActed = true;
                        newStats.mp = Math.max(0, newStats.mp - spellCost);
                      }

                      return { ...u, hasActed: nextHasActed, stats: newStats, debuffs: newDebuffs };
                    }
                    return u;
                  });

                  unitsRef.current = nextUnits;
                  const effId = generateUniqueEffectId();
                  setVisualEffects(prev => [
                    ...prev,
                    { id: effId, unitId: allyTarget.id, type: 'heal', value: buffTag, x: allyTarget.x, y: allyTarget.y }
                  ]);
                  setUnits(nextUnits);
                  showActionText(effectMsg);
                  scaledTimeout(() => setVisualEffects(prev => prev.filter(v => v.id !== effId)), 1200);
                  scaledTimeout(() => {
                    setIsActionBusy(false);
                    resetActionZoom();
                    nextTurn();
                  }, DAMAGE_SETTLE_MS);
                }, STRIKE_ANIM_PAUSE_MS);
              }, TELEGRAPH_PAUSE_MS);
              return;
            } else {
              showActionText(`Fora de alcance de ${spellDef.name}.`);
              return;
            }
          }
        } else {
          // Debuff em inimigos: EXCLUSIVAMENTE status, SEM DANO DIRETO!
          const allyClicked = units.find(u => u.x === x && u.y === y && u.stats.hp > 0 && u.isPlayer);
          if (allyClicked) {
            soundFX.playCancel();
            showActionText('Esta magia de debuff deve ser usada em inimigos!');
            return;
          }

          const target = units.find(u => u.x === x && u.y === y && u.stats.hp > 0 && !u.isPlayer);
          if (target) {
            const dist = getDistance(activeUnit.x, activeUnit.y, x, y);
            if (dist <= 3) {
              setIsActionBusy(true);
              setSelectedAction(null);
              soundFX.playMagicCast('Efeito');
              focusBetweenUnits(activeUnit.x, activeUnit.y, target.x, target.y, 1.10);
              showActionText(`${activeUnit.name || 'Heroi'} conjura ${spellDef.name} em ${target.name}...`);

              // Beat 1 -> Beat 2: Spell Visual
              scaledTimeout(() => {
                soundFX.playMagic(spellDef.name);
                const effMagId = generateUniqueEffectId();
                setVisualEffects(prev => [
                  ...prev,
                  { id: effMagId, unitId: target.id, type: 'magic', x: target.x, y: target.y, magicKind: spellDef.name }
                ]);
                scaledTimeout(() => setVisualEffects(prev => prev.filter(v => v.id !== effMagId)), 1100);

                // Beat 2 -> Beat 3: Debuff Tag & Resolution
                scaledTimeout(() => {
                  let debuffTag = 'DEBUFF!';
                  let effectMsg = `${spellDef.name} aplicado em ${target.name}!`;

                  const nextUnits = unitsRef.current.map(u => {
                    if (u.id === target.id) {
                      let debuffs = [...(u.debuffs || [])];
                      const stats = { ...u.stats };

                      const debuffChance = isSecretRiftBoss(target) ? 0.50 : 0.70;
                      const success = Math.random() < debuffChance;

                      if (!success) {
                        debuffTag = 'FALHOU!';
                        effectMsg = `${spellDef.name} falhou em ${target.name}! O alvo resistiu!`;
                      } else if (spellDef.id === 'Lentidao') {
                        const prevSlow = debuffs.find(d => d.type === 'slow');
                        const baseVel = (stats.vel || 10) + (prevSlow?.value ?? 0);
                        const baseMov = (stats.mov || 3) + (prevSlow?.extraValue ?? 0);
                        const velLoss = Math.max(2, Math.min(baseVel - 2, Math.round(baseVel * 0.30)));
                        const movLoss = baseMov > 1 ? 1 : 0;
                        stats.vel = Math.max(2, baseVel - velLoss);
                        stats.mov = Math.max(1, baseMov - movLoss);
                        debuffs = [...debuffs.filter(d => d.type !== 'slow'), { type: 'slow', duration: 3, value: velLoss, extraValue: movLoss }];
                        debuffTag = 'LENTO!';
                        effectMsg = `${target.name} sofreu Lentidao! Velocidade reduzida em 30 por cento e -1 passo!`;
                      } else if (spellDef.id === 'Sono') {
                        debuffs = [...debuffs.filter(d => d.type !== 'sleep'), { type: 'sleep', duration: 3 }];
                        debuffTag = 'SONO!';
                        effectMsg = `${target.name} adormeceu por 2 turnos e acorda se sofrer dano!`;
                      } else if (spellDef.id === 'Veneno') {
                        debuffs = [...debuffs.filter(d => d.type !== 'poison'), { type: 'poison', duration: 3 }];
                        debuffTag = 'VENENO!';
                        effectMsg = `${target.name} foi envenenado! Perdera 5 por cento de HP por turno!`;
                      } else if (spellDef.id === 'Geada') {
                        debuffs = [...debuffs.filter(d => d.type !== 'freeze'), { type: 'freeze', duration: 2 }];
                        debuffTag = 'CONGELADO!';
                        effectMsg = `${target.name} foi congelado por 1 turno e depois sofrera Lentidao!`;
                      } else if (spellDef.id === 'Cegueira') {
                        debuffs = [...debuffs.filter(d => d.type !== 'blind'), { type: 'blind', duration: 3 }];
                        debuffTag = 'CEGO!';
                        effectMsg = `${target.name} ficou cego! 40 por cento de chance de errar golpes por 3 turnos!`;
                      } else if (spellDef.id === 'Silencio') {
                        debuffs = [...debuffs.filter(d => d.type !== 'silence'), { type: 'silence', duration: 3 }];
                        debuffTag = 'SILENCIO!';
                        effectMsg = `${target.name} foi silenciado! Magias bloqueadas por 3 turnos!`;
                      } else if (spellDef.id === 'Desarmar') {
                        const prevBreak = debuffs.find(d => d.type === 'break_def');
                        const baseDef = (stats.def || 10) + (prevBreak?.value ?? 0);
                        const defLoss = Math.max(2, Math.min(baseDef - 1, Math.round(baseDef * 0.25)));
                        stats.def = Math.max(1, baseDef - defLoss);
                        debuffs = [...debuffs.filter(d => d.type !== 'break_def'), { type: 'break_def', duration: 3, value: defLoss }];
                        debuffTag = 'DESARMADO!';
                        effectMsg = `${target.name} teve a postura quebrada! Defesa reduzida em 25 por cento por 3 turnos!`;
                      }

                      return { ...u, debuffs, stats };
                    }
                    if (u.id === activeUnit.id) {
                      const maxSpCap = getHeroMaxSp(u);
                      return { ...u, hasActed: true, stats: { ...u.stats, mp: Math.max(0, u.stats.mp - spellCost), maxSp: maxSpCap } };
                    }
                    return u;
                  });

                  unitsRef.current = nextUnits;
                  const effHitId = generateUniqueEffectId();
                  setVisualEffects(prev => [
                    ...prev,
                    { id: effHitId, unitId: target.id, type: 'hit', value: debuffTag, x: target.x, y: target.y }
                  ]);
                  setUnits(nextUnits);
                  showActionText(effectMsg);

                  scaledTimeout(() => setVisualEffects(prev => prev.filter(v => v.id !== effHitId)), 1200);
                  scaledTimeout(() => {
                    setIsActionBusy(false);
                    resetActionZoom();
                    nextTurn();
                  }, DAMAGE_SETTLE_MS);
                }, STRIKE_ANIM_PAUSE_MS);
              }, TELEGRAPH_PAUSE_MS);
              return;
            } else {
              showActionText('Fora de alcance.');
              return;
            }
          }
        }
      }

      // 3. MAGIAS DE ATAQUE (Ponto Preto) - Causam dano estritamente em inimigos
      else if (spellCategory === 'Ataque') {
        const allyClicked = units.find(u => u.x === x && u.y === y && u.stats.hp > 0 && u.isPlayer);
        if (allyClicked) {
          soundFX.playCancel();
          showActionText('Magias de Ataque so podem ser usadas em inimigos!');
          return;
        }

        const target = units.find(u => u.x === x && u.y === y && u.stats.hp > 0 && !u.isPlayer);
        if (target) {
          const isGlobalSismo = spellDef.id === 'Sismo' || spellDef.name === 'Sismo' || spellDef.targetType === 'all_enemies';
          const isCometaSpell = spellDef.id === 'Cometa' || spellDef.name === 'Cometa';
          const dist = getDistance(activeUnit.x, activeUnit.y, x, y);

          if (isGlobalSismo) {
            const allLivingEnemies = unitsRef.current.filter(u => !u.isPlayer && u.stats.hp > 0);
            if (allLivingEnemies.length === 0) return;

            setIsActionBusy(true);
            setSelectedAction(null);
            soundFX.playMagicCast('Ataque');
            focusOnGrid(Math.floor(GRID_SIZE / 2), Math.floor(GRID_SIZE / 2), 0.96);
            showActionText(`${activeUnit.name || 'Heroi'} conjura ${spellDef.name} por toda a arena!`);

            // Beat 1 -> Beat 2: Tectonic Quake & Fissures on all living enemies
            scaledTimeout(() => {
              soundFX.playMagic(spellDef.name);
              triggerCameraShake(14);
              const quakeEffects: typeof visualEffects = [];
              allLivingEnemies.forEach(en => {
                quakeEffects.push({
                  id: generateUniqueEffectId(),
                  unitId: en.id,
                  type: 'magic',
                  x: en.x,
                  y: en.y,
                  magicKind: spellDef.name
                });
                if (is3D) {
                  quakeEffects.push({
                    id: generateUniqueEffectId(),
                    unitId: en.id,
                    type: 'shockwave',
                    x: en.x,
                    y: en.y
                  });
                }
              });
              setVisualEffects(prev => [...prev, ...quakeEffects]);
              scaledTimeout(() => setVisualEffects(prev => prev.filter(v => !quakeEffects.some(qe => qe.id === v.id))), 1150);

              // Beat 2 -> Beat 3: AoE Damage + Defense Break
              scaledTimeout(() => {
                const isAttackerBlind = (activeUnit.debuffs || []).some(d => d.type === 'blind');
                const attackerElev = elevations[activeUnit.y]?.[activeUnit.x] || 0;
                const effectiveMag = getMagicalPower(activeUnit);
                const spellPowerBonus = spellDef.power || 100;
                const aoeElem = spellDef.element || (spellDef.id === 'Fade' ? 'holy' : 'earth');
                const isSismoBreakDef = spellDef.id === 'Sismo' || spellDef.name === 'Sismo';

                const resultsById = new Map<string, {
                  damage: number;
                  blindMiss: boolean;
                  fullBlock: boolean;
                  blocked: boolean;
                  shielded: boolean;
                  crit: boolean;
                  weaknessHit: boolean;
                  resisted: boolean;
                  brokeDef: boolean;
                  killed: boolean;
                }>();

                allLivingEnemies.forEach(en => {
                  const weaknessInfo = getEnemyWeakness(en);
                  const resists = getEnemyResistances(en);
                  const isWeaknessHit = !!(weaknessInfo && (
                    (aoeElem === 'earth' && weaknessInfo.element === 'Terra') ||
                    (aoeElem === 'holy' && weaknessInfo.element === 'Luz') ||
                    (aoeElem === 'fire' && weaknessInfo.element === 'Fogo') ||
                    (aoeElem === 'ice' && weaknessInfo.element === 'Gelo') ||
                    (aoeElem === 'lightning' && weaknessInfo.element === 'Trovao')
                  ));
                  const isResisted = resists.includes(aoeElem);
                  const targetElev = elevations[en.y]?.[en.x] || 0;
                  const isHighGround = targetElev > attackerElev && targetElev > 0;
                  const isSpellBlindMiss = isAttackerBlind && Math.random() < 0.40;
                  const isTargetShielded = !isSpellBlindMiss && (en.debuffs || []).some(d => d.type === 'shield' && d.duration > 0);
                  const isFullMagicBlock = !isSpellBlindMiss && (en.stats.mBlock || 0) >= 100;
                  const isBlocked = !isSpellBlindMiss && (isFullMagicBlock || (!isWeaknessHit && (en.stats.mBlock || 0) > 0 && Math.random() * 100 < (en.stats.mBlock || 0)));

                  const targetMagDef = en.stats.magDef || en.stats.def || 10;
                  const magMitigation = targetMagDef * 0.35;
                  const baseDamage = (((effectiveMag * 1.45) + (spellPowerBonus * 1.15)) - magMitigation) * 0.90;
                  const isCrit = !isSpellBlindMiss && !isFullMagicBlock && Math.random() < 0.20;
                  const critMult = isCrit ? 1.5 : 1.0;
                  const elementalMult = isWeaknessHit ? 1.75 : isResisted ? 0.55 : 1.0;
                  const finalMult = (isCrit && isWeaknessHit) ? (critMult + elementalMult - 1.0) : isCrit ? critMult : elementalMult;
                  const minMagDamage = Math.max(18, Math.round(((effectiveMag * 0.70) + (spellPowerBonus * 0.70)) * finalMult));
                  let rawDamage = Math.max(minMagDamage, Math.round(baseDamage * finalMult));
                  if (isSpellBlindMiss || isFullMagicBlock) {
                    rawDamage = 0;
                  } else if (isBlocked) {
                    rawDamage = Math.max(10, Math.round(rawDamage * 0.70));
                  }
                  const preShieldDamage = (isSpellBlindMiss || isFullMagicBlock) ? 0 : (isHighGround ? Math.max(10, Math.round(rawDamage * 0.80)) : rawDamage);
                  const damage = (isSpellBlindMiss || isFullMagicBlock) ? 0 : isTargetShielded ? Math.max(1, Math.round(preShieldDamage * 0.35)) : preShieldDamage;
                  const killed = !isSpellBlindMiss && !isFullMagicBlock && en.stats.hp - damage <= 0;
                  const brokeDef = isSismoBreakDef && !isSpellBlindMiss && !isFullMagicBlock && !killed;

                  resultsById.set(en.id, {
                    damage,
                    blindMiss: isSpellBlindMiss,
                    fullBlock: isFullMagicBlock,
                    blocked: isBlocked,
                    shielded: isTargetShielded,
                    crit: isCrit,
                    weaknessHit: isWeaknessHit,
                    resisted: isResisted,
                    brokeDef,
                    killed,
                  });
                });

                const anyHit = Array.from(resultsById.values()).some(r => !r.blindMiss && !r.fullBlock);
                if (anyHit) {
                  soundFX.playHit();
                  triggerCameraShake(11);
                } else {
                  soundFX.playCancel();
                }

                const nextUnits = unitsRef.current.map(u => {
                  const res = resultsById.get(u.id);
                  if (res) {
                    const newHp = Math.max(0, u.stats.hp - res.damage);
                    const isBOrM = isCombatBossUnit(u) || isCombatMiniBossUnit(u);
                    const curMeter = u.specialMeter || 0;
                    const newMeter = isBOrM ? Math.min(100, curMeter + Math.floor(Math.random() * 11) + 15) : curMeter;
                    let debuffs = [...(u.debuffs || [])];
                    const nextStats = {
                      ...u.stats,
                      hp: newHp
                    };
                    if (debuffs.some(d => d.type === 'sleep') && res.damage > 0) {
                      debuffs = debuffs.filter(d => d.type !== 'sleep');
                    }
                    if (res.brokeDef && newHp > 0) {
                      const prevBreak = debuffs.find(d => d.type === 'break_def');
                      const baseDef = (nextStats.def || 10) + (prevBreak?.value ?? 0);
                      const defLoss = Math.max(2, Math.min(baseDef - 1, Math.round(baseDef * 0.25)));
                      nextStats.def = Math.max(1, baseDef - defLoss);
                      debuffs = [...debuffs.filter(d => d.type !== 'break_def'), { type: 'break_def', duration: 3, value: defLoss }];
                    }
                    return { ...u, specialMeter: newMeter, debuffs, stats: nextStats };
                  }
                  if (u.id === activeUnit.id) {
                    const maxSpCap = getHeroMaxSp(u);
                    return { ...u, hasActed: true, stats: { ...u.stats, mp: Math.max(0, u.stats.mp - spellCost), maxSp: maxSpCap } };
                  }
                  return u;
                });
                unitsRef.current = nextUnits;

                const dmgEffects: typeof visualEffects = [];
                const killedEnemies: CombatUnit[] = [];
                allLivingEnemies.forEach(en => {
                  const res = resultsById.get(en.id)!;
                  const hitPopupText = res.blindMiss
                    ? 'ERROU!'
                    : res.fullBlock
                    ? 'BLOQ 100!'
                    : res.shielded
                    ? `-${res.damage} ESCUDO!`
                    : res.blocked
                    ? `-${res.damage} BLOQ!`
                    : res.crit && res.weaknessHit
                    ? `-${res.damage} CRIT FRAQ!`
                    : res.crit
                    ? `-${res.damage} CRIT!`
                    : res.weaknessHit
                    ? `-${res.damage} FRAQ!`
                    : res.resisted
                    ? `-${res.damage} RESIST!`
                    : res.brokeDef
                    ? `-${res.damage} QUEBRA DEF!`
                    : `-${res.damage}`;
                  dmgEffects.push({
                    id: generateUniqueEffectId(),
                    unitId: en.id,
                    type: 'hit',
                    value: hitPopupText,
                    x: en.x,
                    y: en.y
                  });
                  if (is3D && !res.blindMiss && !res.fullBlock) {
                    dmgEffects.push({
                      id: generateUniqueEffectId(),
                      unitId: en.id,
                      type: 'shockwave',
                      x: en.x,
                      y: en.y
                    });
                  }
                  if (res.killed) killedEnemies.push(en);
                });

                setVisualEffects(prev => [...prev, ...dmgEffects]);
                setUnits(nextUnits);

                if (killedEnemies.length > 0) {
                  spawnEnemyDefeatVFX(killedEnemies);
                }

                const brokeCount = Array.from(resultsById.values()).filter(r => r.brokeDef).length;
                if (!anyHit) {
                  showActionText(`${spellDef.name} nao conseguiu atingir os inimigos!`);
                } else if (brokeCount > 0) {
                  showActionText(`${spellDef.name} abalou toda a arena e reduziu a Defesa de ${brokeCount} ${brokeCount === 1 ? 'inimigo' : 'inimigos'}!`);
                } else {
                  showActionText(`${spellDef.name} devastou todos os inimigos da arena!`);
                }

                scaledTimeout(() => setVisualEffects(prev => prev.filter(v => !dmgEffects.some(de => de.id === v.id))), 1200);
                scaledTimeout(() => {
                  setIsActionBusy(false);
                  resetActionZoom();
                  if (!checkWinCondition(nextUnits)) {
                    nextTurn();
                  }
                }, DAMAGE_SETTLE_MS);
              }, STRIKE_ANIM_PAUSE_MS);
            }, TELEGRAPH_PAUSE_MS);
            return;
          }

          if (isCometaSpell) {
            if (dist > 3) {
              showActionText('Fora de alcance.');
              return;
            }
            setIsActionBusy(true);
            setSelectedAction(null);
            soundFX.playMagicCast('Ataque');
            focusBetweenUnits(activeUnit.x, activeUnit.y, target.x, target.y, 1.08);
            showActionText(`${activeUnit.name || 'Heroi'} invoca chuva de Cometas sobre ${target.name}!`);

            const isAttackerBlind = (activeUnit.debuffs || []).some(d => d.type === 'blind');
            const isSpellBlindMiss = isAttackerBlind && Math.random() < 0.40;
            const attackerElev = elevations[activeUnit.y]?.[activeUnit.x] || 0;
            const effectiveMag = getMagicalPower(activeUnit);
            const spellPowerBonus = spellDef.power || 135;

            const computeCometaHit = (u: CombatUnit, scaleFactor: number, critChance: number) => {
              const targetElev = elevations[u.y]?.[u.x] || 0;
              const isHighGround = targetElev > attackerElev && targetElev > 0;
              const isTargetShielded = !isSpellBlindMiss && (u.debuffs || []).some(d => d.type === 'shield' && d.duration > 0);
              const isFullMagicBlock = !isSpellBlindMiss && (u.stats.mBlock || 0) >= 100;
              const targetMagDef = u.stats.magDef || u.stats.def || 10;
              const magMitigation = targetMagDef * 0.25;
              const baseDamage = ((effectiveMag * 1.35) + (spellPowerBonus * 1.05)) - magMitigation;
              const isCrit = !isSpellBlindMiss && !isFullMagicBlock && Math.random() < critChance;
              const critMult = isCrit ? 1.5 : 1.0;
              const minMagDamage = Math.max(14, Math.round(((effectiveMag * 0.65) + (spellPowerBonus * 0.65)) * scaleFactor * critMult));
              let rawDamage = Math.max(minMagDamage, Math.round(baseDamage * scaleFactor * critMult));
              if (isSpellBlindMiss || isFullMagicBlock) {
                rawDamage = 0;
              }
              const preShieldDamage = (isSpellBlindMiss || isFullMagicBlock) ? 0 : (isHighGround ? Math.max(8, Math.round(rawDamage * 0.80)) : rawDamage);
              const damage = (isSpellBlindMiss || isFullMagicBlock) ? 0 : isTargetShielded ? Math.max(1, Math.round(preShieldDamage * 0.35)) : preShieldDamage;
              return { damage, isCrit, isTargetShielded, isFullMagicBlock };
            };

            const defeatedIds = new Set<string>();
            let totalPrimaryDmg = 0;

            const applyCometaSingleHit = (meteorNumber: number, isFinalMeteor: boolean) => {
              soundFX.playComet();
              const cometEffects: typeof visualEffects = [
                { id: generateUniqueEffectId(), unitId: target.id, type: 'magic', x: target.x, y: target.y, magicKind: 'Cometa' }
              ];
              if (meteorNumber === 1) {
                cometEffects.push({
                  id: generateUniqueEffectId(),
                  unitId: target.id,
                  type: 'attack',
                  startX: activeUnit.x,
                  startY: activeUnit.y,
                  attackKind: 'magic',
                  magicKind: 'Cometa',
                  x: target.x,
                  y: target.y
                });
              }

              const splashUnits = isFinalMeteor
                ? unitsRef.current.filter(u =>
                    !u.isPlayer &&
                    u.stats.hp > 0 &&
                    u.id !== target.id &&
                    Math.abs(u.x - target.x) <= 1 &&
                    Math.abs(u.y - target.y) <= 1
                  )
                : [];

              if (isFinalMeteor) {
                splashUnits.forEach(su => {
                  cometEffects.push({
                    id: generateUniqueEffectId(),
                    unitId: su.id,
                    type: 'magic',
                    x: su.x,
                    y: su.y,
                    magicKind: 'Cometa Splash'
                  });
                });
              }

              setVisualEffects(prev => [...prev, ...cometEffects]);
              scaledTimeout(() => setVisualEffects(prev => prev.filter(v => !cometEffects.some(ce => ce.id === v.id))), 950);

              scaledTimeout(() => {
                const liveTarget = unitsRef.current.find(u => u.id === target.id) || target;
                const primaryWasAlive = liveTarget.stats.hp > 0;
                const primaryHit = computeCometaHit(liveTarget, 0.45, 0.20);
                if (primaryWasAlive) {
                  totalPrimaryDmg += primaryHit.damage;
                }

                const splashResults = new Map<string, ReturnType<typeof computeCometaHit>>();
                if (isFinalMeteor) {
                  splashUnits.forEach(su => {
                    const liveSplash = unitsRef.current.find(u => u.id === su.id) || su;
                    if (liveSplash.stats.hp > 0) {
                      splashResults.set(su.id, computeCometaHit(liveSplash, 0.68, 0.15));
                    }
                  });
                }

                if (isSpellBlindMiss) {
                  soundFX.playCancel();
                } else if (primaryHit.isFullMagicBlock && splashResults.size === 0) {
                  soundFX.playCancel();
                } else {
                  if (isFinalMeteor) {
                    soundFX.playExplosion();
                    triggerCameraShake(13);
                  } else {
                    soundFX.playHit();
                    triggerCameraShake(8 + meteorNumber);
                  }
                }

                const newlyDefeated: CombatUnit[] = [];
                const nextUnits = unitsRef.current.map(u => {
                  if (u.id === target.id) {
                    const dmg = u.stats.hp > 0 ? primaryHit.damage : 0;
                    const newHp = Math.max(0, u.stats.hp - dmg);
                    if (u.stats.hp > 0 && newHp <= 0 && !defeatedIds.has(u.id)) {
                      defeatedIds.add(u.id);
                      newlyDefeated.push(u);
                    }
                    const isBOrM = isCombatBossUnit(u) || isCombatMiniBossUnit(u);
                    const curMeter = u.specialMeter || 0;
                    const newMeter = isBOrM && dmg > 0 ? Math.min(100, curMeter + Math.floor(Math.random() * 8) + 8) : curMeter;
                    let debuffs = u.debuffs || [];
                    if (debuffs.some(d => d.type === 'sleep') && dmg > 0) {
                      debuffs = debuffs.filter(d => d.type !== 'sleep');
                    }
                    return { ...u, debuffs, specialMeter: newMeter, stats: { ...u.stats, hp: newHp } };
                  }
                  const spRes = splashResults.get(u.id);
                  if (spRes) {
                    const newHp = Math.max(0, u.stats.hp - spRes.damage);
                    if (u.stats.hp > 0 && newHp <= 0 && !defeatedIds.has(u.id)) {
                      defeatedIds.add(u.id);
                      newlyDefeated.push(u);
                    }
                    const isBOrM = isCombatBossUnit(u) || isCombatMiniBossUnit(u);
                    const curMeter = u.specialMeter || 0;
                    const newMeter = isBOrM && spRes.damage > 0 ? Math.min(100, curMeter + Math.floor(Math.random() * 10) + 12) : curMeter;
                    let debuffs = u.debuffs || [];
                    if (debuffs.some(d => d.type === 'sleep') && spRes.damage > 0) {
                      debuffs = debuffs.filter(d => d.type !== 'sleep');
                    }
                    return { ...u, debuffs, specialMeter: newMeter, stats: { ...u.stats, hp: newHp } };
                  }
                  if (isFinalMeteor && u.id === activeUnit.id) {
                    const maxSpCap = getHeroMaxSp(u);
                    return { ...u, hasActed: true, stats: { ...u.stats, mp: Math.max(0, u.stats.mp - spellCost), maxSp: maxSpCap } };
                  }
                  return u;
                });
                unitsRef.current = nextUnits;

                const hitEffects: typeof visualEffects = [];
                if (primaryWasAlive || meteorNumber === 1) {
                  const popup = isSpellBlindMiss
                    ? 'ERROU!'
                    : primaryHit.isFullMagicBlock
                    ? 'BLOQ 100!'
                    : primaryHit.isTargetShielded
                    ? `-${primaryHit.damage} ESCUDO!`
                    : primaryHit.isCrit
                    ? `-${primaryHit.damage} CRIT!`
                    : `-${primaryHit.damage}`;
                  hitEffects.push({
                    id: generateUniqueEffectId(),
                    unitId: target.id,
                    type: 'hit',
                    value: popup,
                    x: target.x,
                    y: target.y
                  });
                }
                if (is3D && !isSpellBlindMiss && !primaryHit.isFullMagicBlock) {
                  hitEffects.push({
                    id: generateUniqueEffectId(),
                    unitId: target.id,
                    type: 'shockwave',
                    x: target.x,
                    y: target.y
                  });
                }
                if (isFinalMeteor) {
                  splashResults.forEach((spRes, spId) => {
                    const su = splashUnits.find(xUnit => xUnit.id === spId);
                    if (!su) return;
                    const spPopup = isSpellBlindMiss
                      ? 'ERROU!'
                      : spRes.isFullMagicBlock
                      ? 'BLOQ 100!'
                      : spRes.isTargetShielded
                      ? `-${spRes.damage} ESCUDO!`
                      : spRes.isCrit
                      ? `-${spRes.damage} AREA!`
                      : `-${spRes.damage} AREA!`;
                    hitEffects.push({
                      id: generateUniqueEffectId(),
                      unitId: su.id,
                      type: 'hit',
                      value: spPopup,
                      x: su.x,
                      y: su.y
                    });
                    if (is3D && !isSpellBlindMiss && !spRes.isFullMagicBlock) {
                      hitEffects.push({
                        id: generateUniqueEffectId(),
                        unitId: su.id,
                        type: 'shockwave',
                        x: su.x,
                        y: su.y
                      });
                    }
                  });
                }

                setVisualEffects(prev => [...prev, ...hitEffects]);
                setUnits(nextUnits);

                if (newlyDefeated.length > 0) {
                  spawnEnemyDefeatVFX(newlyDefeated);
                }

                scaledTimeout(() => setVisualEffects(prev => prev.filter(v => !hitEffects.some(he => he.id === v.id))), 1100);

                if (isFinalMeteor) {
                  if (isSpellBlindMiss) {
                    showActionText(`${activeUnit.name || 'Heroi'} errou Cometa devido a Cegueira!`);
                  } else if (splashResults.size > 0) {
                    showActionText(`Cometa atingiu ${target.name} 3 vezes com ${totalPrimaryDmg} de dano e explodiu em ${splashResults.size} ${splashResults.size === 1 ? 'inimigo' : 'inimigos'} ao redor!`);
                  } else {
                    showActionText(`Cometa atingiu ${target.name} com 3 meteoros causando ${totalPrimaryDmg} de dano total!`);
                  }

                  scaledTimeout(() => {
                    setIsActionBusy(false);
                    resetActionZoom();
                    if (!checkWinCondition(nextUnits)) {
                      nextTurn();
                    }
                  }, DAMAGE_SETTLE_MS);
                }
              }, 220);
            };

            scaledTimeout(() => {
              applyCometaSingleHit(1, false);
              scaledTimeout(() => applyCometaSingleHit(2, false), 260);
              scaledTimeout(() => applyCometaSingleHit(3, true), 520);
            }, TELEGRAPH_PAUSE_MS);
            return;
          }

          if (dist <= 3) {
            setIsActionBusy(true);
            setSelectedAction(null);
            soundFX.playMagicCast('Ataque');

            focusBetweenUnits(activeUnit.x, activeUnit.y, target.x, target.y, 1.10);
            showActionText(`${activeUnit.name || 'Heroi'} conjura ${spellDef.name} em ${target.name}...`);

            // Beat 1 -> Beat 2: Spell Cast Visual Animation
            scaledTimeout(() => {
              soundFX.playMagic(spellDef.name);
              const effMagId = generateUniqueEffectId();
              const effBoltId = generateUniqueEffectId();
              const spellStrikeEffects: typeof visualEffects = [
                { id: effBoltId, unitId: target.id, type: 'attack', startX: activeUnit.x, startY: activeUnit.y, attackKind: 'magic', magicKind: spellDef.name, x: target.x, y: target.y },
                { id: effMagId, unitId: target.id, type: 'magic', x: target.x, y: target.y, magicKind: spellDef.name }
              ];
              setVisualEffects(prev => [...prev, ...spellStrikeEffects]);
              scaledTimeout(() => setVisualEffects(prev => prev.filter(v => !spellStrikeEffects.some(se => se.id === v.id))), 1100);

              // Beat 2 -> Beat 3: Damage Animation & Resolution
              scaledTimeout(() => {
                const weaknessInfo = getEnemyWeakness(target);
                const resists = getEnemyResistances(target);

                let spellElem: string | null = spellDef.element || null;
                if (!spellElem) {
                  if (spellDef.name.includes('Brasa') || spellDef.name.includes('Incendio') || spellDef.name.includes('Fogo') || spellDef.name.includes('Flare')) spellElem = 'fire';
                  else if (spellDef.name.includes('Gelo') || spellDef.name.includes('Nevasca')) spellElem = 'ice';
                  else if (spellDef.name.includes('Trovao') || spellDef.name.includes('Trovoada')) spellElem = 'lightning';
                  else if (spellDef.name.includes('Sismo')) spellElem = 'earth';
                  else if (spellDef.name.includes('Fade')) spellElem = 'holy';
                  else if (spellDef.name.includes('Veneno')) spellElem = 'poison';
                }

                const isWeaknessHit = !!(
                  weaknessInfo &&
                  spellElem && (
                    (spellElem === 'fire' && weaknessInfo.element === 'Fogo') ||
                    (spellElem === 'ice' && weaknessInfo.element === 'Gelo') ||
                    (spellElem === 'lightning' && weaknessInfo.element === 'Trovao') ||
                    (spellElem === 'earth' && weaknessInfo.element === 'Terra') ||
                    (spellElem === 'holy' && weaknessInfo.element === 'Luz') ||
                    (spellElem === 'poison' && weaknessInfo.element === 'Veneno')
                  )
                );

                const isResisted = !!(spellElem && resists.includes(spellElem));

                const targetElev = elevations[target.y]?.[target.x] || 0;
                const attackerElev = elevations[activeUnit.y]?.[activeUnit.x] || 0;
                const isHighGround = targetElev > attackerElev && targetElev > 0;

                const isAttackerBlind = (activeUnit.debuffs || []).some(d => d.type === 'blind');
                const isSpellBlindMiss = isAttackerBlind && Math.random() < 0.40;

                const isTargetShielded = !isSpellBlindMiss && (target.debuffs || []).some(d => d.type === 'shield' && d.duration > 0);
                const isCometa = spellDef.id === 'Cometa' || spellDef.name === 'Cometa';
                const isFullMagicBlock = !isSpellBlindMiss && (target.stats.mBlock || 0) >= 100;
                const isBlocked = !isSpellBlindMiss && (isFullMagicBlock || (!isWeaknessHit && !isCometa && (target.stats.mBlock || 0) > 0 && Math.random() * 100 < (target.stats.mBlock || 0)));
                const effectiveMag = getMagicalPower(activeUnit);
                const targetMagDef = target.stats.magDef || target.stats.def || 10;
                const spellPowerBonus = spellDef.power || 20;
                const magMitigation = targetMagDef * (isCometa ? 0.25 : 0.35);
                const baseDamage = ((effectiveMag * 1.45) + (spellPowerBonus * 1.15)) - magMitigation;
                const isCrit = !isSpellBlindMiss && !isFullMagicBlock && Math.random() < 0.25;
                const critMult = isCrit ? 1.5 : 1.0;
                const elementalMult = isWeaknessHit ? 1.75 : isResisted ? 0.55 : 1.0;
                const finalMult = (isCrit && isWeaknessHit) ? (critMult + elementalMult - 1.0) : isCrit ? critMult : isWeaknessHit ? elementalMult : isResisted ? 0.55 : 1.0;
                const minMagDamage = Math.max(20, Math.round(((effectiveMag * 0.75) + (spellPowerBonus * 0.75)) * finalMult));
                let rawDamage = Math.max(minMagDamage, Math.round(baseDamage * finalMult));
                if (isSpellBlindMiss || isFullMagicBlock) {
                  rawDamage = 0;
                } else if (isBlocked) {
                  rawDamage = Math.max(10, Math.round(rawDamage * 0.70));
                }
                const preShieldDamage = (isSpellBlindMiss || isFullMagicBlock) ? 0 : (isHighGround ? Math.max(10, Math.round(rawDamage * 0.80)) : rawDamage);
                const damage = (isSpellBlindMiss || isFullMagicBlock) ? 0 : isTargetShielded ? Math.max(1, Math.round(preShieldDamage * 0.35)) : preShieldDamage;
                if (isSpellBlindMiss) {
                  soundFX.playCancel();
                } else if (isFullMagicBlock) {
                  soundFX.playCancel();
                } else {
                  soundFX.playHit();
                  triggerCameraShake(isCrit ? 10 : 7);
                }

                const isTargetKilled = !isSpellBlindMiss && !isFullMagicBlock && target.stats.hp - damage <= 0;

                const nextUnits = unitsRef.current.map(u => {
                  if (u.id === target.id) {
                    const newHp = Math.max(0, u.stats.hp - damage);
                    const isBOrM = isCombatBossUnit(u) || isCombatMiniBossUnit(u);
                    const curMeter = u.specialMeter || 0;
                    const newMeter = isBOrM ? Math.min(100, curMeter + Math.floor(Math.random() * 11) + 15) : curMeter;
                    let debuffs = u.debuffs || [];
                    if (debuffs.some(d => d.type === 'sleep') && damage > 0) {
                      debuffs = debuffs.filter(d => d.type !== 'sleep');
                    }
                    return { ...u, specialMeter: newMeter, debuffs, stats: { ...u.stats, hp: newHp } };
                  }
                  if (u.id === activeUnit.id) {
                    const maxSpCap = getHeroMaxSp(u);
                    return { ...u, hasActed: true, stats: { ...u.stats, mp: Math.max(0, u.stats.mp - spellCost), maxSp: maxSpCap } };
                  }
                  return u;
                });
                unitsRef.current = nextUnits;

                const effHitId = generateUniqueEffectId();
                const hitPopupText = isSpellBlindMiss
                  ? 'ERROU!'
                  : isFullMagicBlock
                  ? 'BLOQ 100!'
                  : isTargetShielded
                  ? `-${damage} ESCUDO!`
                  : isBlocked
                  ? `-${damage} BLOQ!`
                  : isCrit && isWeaknessHit
                  ? `-${damage} CRIT FRAQ!`
                  : isCrit
                  ? `-${damage} CRIT!`
                  : isWeaknessHit
                  ? `-${damage} FRAQ!`
                  : isResisted
                  ? `-${damage} RESIST!`
                  : `-${damage}`;

                const dmgEffects: typeof visualEffects = [
                  { id: effHitId, unitId: target.id, type: 'hit', value: hitPopupText, x: target.x, y: target.y }
                ];

                if (is3D && !isSpellBlindMiss && !isFullMagicBlock) {
                  dmgEffects.push({
                    id: generateUniqueEffectId(),
                    unitId: target.id,
                    type: 'shockwave',
                    x: target.x,
                    y: target.y
                  });
                }

                setVisualEffects(prev => [...prev, ...dmgEffects]);
                setUnits(nextUnits);

                if (isTargetKilled) {
                  spawnEnemyDefeatVFX([target]);
                }

                if (isSpellBlindMiss) {
                  showActionText(`${activeUnit.name || 'Heroi'} errou ${spellDef.name} devido a Cegueira!`);
                } else if (isFullMagicBlock) {
                  showActionText(`${spellDef.name} foi 100 por cento bloqueada por ${target.name || 'Alvo'}!`);
                } else if (isTargetShielded) {
                  showActionText(`${target.name || 'Alvo'} reduziu ${spellDef.name} em 65 por cento com Escudo e sofreu ${damage} de dano!`);
                } else if (isBlocked) {
                  showActionText(`${spellDef.name} causou ${damage} de dano - Bloqueio Magico!`);
                } else if (isCrit && isWeaknessHit) {
                  showActionText(`${spellDef.name} desferiu um CRITICO e atingiu o ponto fraco causando ${damage} de dano!`);
                } else if (isCrit) {
                  showActionText(`${spellDef.name} desferiu um ACERTO CRITICO de ${damage} de dano!`);
                } else if (isWeaknessHit) {
                  showActionText(`${spellDef.name} causou ${damage} de dano - Ponto Fraco Atingido!`);
                } else if (isResisted) {
                  showActionText(`${spellDef.name} causou ${damage} de dano - O alvo resistiu!`);
                } else {
                  showActionText(`${spellDef.name} causou ${damage} de dano em ${target.name || 'Alvo'}!`);
                }

                scaledTimeout(() => setVisualEffects(prev => prev.filter(v => !dmgEffects.some(de => de.id === v.id))), 1200);

                scaledTimeout(() => {
                  setIsActionBusy(false);
                  resetActionZoom();
                  if (!checkWinCondition(nextUnits)) {
                    nextTurn();
                  }
                }, DAMAGE_SETTLE_MS);
              }, STRIKE_ANIM_PAUSE_MS);
            }, TELEGRAPH_PAUSE_MS);
          } else {
            showActionText('Fora de alcance.');
          }
        }
      }
    }
    else if (selectedAction === 'SKILL' && !activeUnit.hasActed) {
      const cls = activeUnit.heroClass || 'Cavalheiro';
      const classSkills = CLASS_SKILLS_DATA[cls] || CLASS_SKILLS_DATA['Cavalheiro'];
      const skillDef = classSkills.find(s => s.id === selectedSubItem) || classSkills[0];
      const spCost = skillDef.cost;
      const minLvl = skillDef.minLevel;

      const unitLevel = activeUnit.level || 1;
      if (unitLevel < minLvl) {
        soundFX.playCancel();
        showActionText(`Tecnica bloqueada! Requer Nivel ${minLvl}.`);
        setSelectedAction(null);
        return;
      }

      if ((activeUnit.stats.sp || 0) < spCost) {
        soundFX.playCancel();
        showActionText('SP insuficiente para executar tecnica.');
        setSelectedAction(null);
        return;
      }

      const isSupportSkill = skillDef.kind === 'heal_ally' || skillDef.kind === 'heal_party';
      const skillRange = getSkillRangeForUnit(activeUnit, skillDef);

      if (isSupportSkill) {
        const enemyClicked = units.find(u => u.x === x && u.y === y && u.stats.hp > 0 && !u.isPlayer);
        if (enemyClicked) {
          soundFX.playCancel();
          showActionText('Esta tecnica de cura deve ser usada em aliados!');
          return;
        }

        const allyTarget = units.find(u => u.x === x && u.y === y && u.stats.hp > 0 && u.isPlayer);
        if (!allyTarget) return;

        const dist = getDistance(activeUnit.x, activeUnit.y, x, y);
        if (skillDef.kind === 'heal_ally' && dist > skillRange) {
          soundFX.playCancel();
          showActionText('Aliado fora do alcance da tecnica.');
          return;
        }

        setIsActionBusy(true);
        setSelectedAction(null);
        soundFX.playMagicCast('Cura');
        focusBetweenUnits(activeUnit.x, activeUnit.y, allyTarget.x, allyTarget.y, 1.10);
        showActionText(`${activeUnit.name || 'Heroi'} prepara ${skillDef.name}!`);

        // Beat 1 -> Beat 2: Skill Aura Animation
        scaledTimeout(() => {
          const isGroupHeal = skillDef.kind === 'heal_party';
          soundFX.playHeal(skillDef.name);
          const auraUnits = isGroupHeal
            ? unitsRef.current.filter(u => u.isPlayer && u.stats.hp > 0)
            : unitsRef.current.filter(u => u.id === allyTarget.id);
          const auraEffects = auraUnits.map(hu => ({
            id: generateUniqueEffectId(),
            unitId: hu.id,
            type: 'magic' as const,
            magicKind: skillDef.name,
            x: hu.x,
            y: hu.y
          }));
          setVisualEffects(prev => [...prev, ...auraEffects]);
          scaledTimeout(() => setVisualEffects(prev => prev.filter(v => !auraEffects.some(ae => ae.id === v.id))), 1100);

          // Beat 2 -> Beat 3: Heal Numbers & Resolution
          scaledTimeout(() => {
            const basePwr = getSkillBasePower(activeUnit, skillDef.statScale);
            const healAmount = Math.max(35, Math.round(basePwr * skillDef.multiplier));
            const isElixir = skillDef.name === 'Elixir Mistico';
            const mpRestore = isElixir ? 30 : 0;

            const nextUnits = unitsRef.current.map(u => {
              const isHealedTarget = u.isPlayer && u.stats.hp > 0 && (isGroupHeal || u.id === allyTarget.id);
              const isCaster = u.id === activeUnit.id;
              if (!isHealedTarget && !isCaster) return u;

              let updatedStats = { ...u.stats };
              let updatedDebuffs = u.debuffs || [];

              if (isHealedTarget) {
                updatedStats.hp = Math.min(updatedStats.maxHp, updatedStats.hp + healAmount);
                if (mpRestore > 0) {
                  updatedStats.mp = Math.min(updatedStats.maxMp, updatedStats.mp + mpRestore);
                }
                const prevDebuffs = [...updatedDebuffs];
                updatedDebuffs = prevDebuffs.filter(d => d.type === 'shield');
                for (const d of prevDebuffs) {
                  if (d.type === 'slow') {
                    updatedStats.vel = (updatedStats.vel || 10) + (d.value ?? 5);
                    updatedStats.mov = (updatedStats.mov || 3) + (d.extraValue ?? 1);
                  } else if (d.type === 'break_def') {
                    updatedStats.def = (updatedStats.def || 10) + (d.value ?? 5);
                  }
                }
              }

              if (isCaster) {
                updatedStats.sp = Math.max(0, (updatedStats.sp || 0) - spCost);
              }

              return {
                ...u,
                hasActed: isCaster ? true : u.hasActed,
                debuffs: updatedDebuffs,
                stats: updatedStats
              };
            });

            unitsRef.current = nextUnits;

            const healedUnits = isGroupHeal
              ? nextUnits.filter(u => u.isPlayer && u.stats.hp > 0)
              : nextUnits.filter(u => u.id === allyTarget.id);

            const healEffects: typeof visualEffects = healedUnits.map(hu => ({
              id: generateUniqueEffectId(),
              unitId: hu.id,
              type: 'heal' as const,
              value: mpRestore > 0 ? `+${healAmount} HP +${mpRestore} MP` : `+${healAmount}`,
              x: hu.x,
              y: hu.y,
              magicKind: skillDef.name
            }));

            setVisualEffects(prev => [...prev, ...healEffects]);
            setUnits(nextUnits);

            if (isGroupHeal) {
              showActionText(`${skillDef.name} curou ${healAmount} HP e purificou todo o grupo!`);
            } else if (isElixir) {
              showActionText(`${skillDef.name} restaurou ${healAmount} HP e ${mpRestore} MP em ${allyTarget.name}!`);
            } else {
              showActionText(`${skillDef.name} curou ${healAmount} HP e purificou ${allyTarget.name}!`);
            }

            scaledTimeout(() => setVisualEffects(prev => prev.filter(v => !healEffects.some(ae => ae.id === v.id))), 1200);
            scaledTimeout(() => {
              setIsActionBusy(false);
              resetActionZoom();
              nextTurn();
            }, DAMAGE_SETTLE_MS);
          }, STRIKE_ANIM_PAUSE_MS);
        }, TELEGRAPH_PAUSE_MS);
        return;
      }

      const isSelfHasteShield = skillDef.kind === 'self_haste_shield';
      if (isSelfHasteShield) {
        const allyTarget = units.find(u => u.x === x && u.y === y && u.stats.hp > 0 && u.id === activeUnit.id);
        if (!allyTarget) {
          soundFX.playCancel();
          showActionText(`Clique em ${activeUnit.name || 'Lifye'} no grid para ativar ${skillDef.name}!`);
          return;
        }

        setIsActionBusy(true);
        setSelectedAction(null);
        soundFX.playSkill(skillDef.name, activeUnit.heroClass);
        focusOnGrid(activeUnit.x, activeUnit.y, 1.12);
        showActionText(`${activeUnit.name || 'Lifye'} ativa ${skillDef.name}!`);

        scaledTimeout(() => {
          const auraId = generateUniqueEffectId();
          setVisualEffects(prev => [
            ...prev,
            { id: auraId, unitId: activeUnit.id, type: 'magic', magicKind: skillDef.name, x: activeUnit.x, y: activeUnit.y }
          ]);
          scaledTimeout(() => setVisualEffects(prev => prev.filter(v => v.id !== auraId)), 1100);

          scaledTimeout(() => {
            const healAmt = Math.max(18, Math.round(activeUnit.stats.maxHp * 0.15));
            const nextUnits = unitsRef.current.map(u => {
              if (u.id !== activeUnit.id) return u;
              const prevHaste = (u.debuffs || []).find(d => d.type === 'haste');
              const baseVel = Math.max(2, (u.stats.vel || 18) - (prevHaste?.value ?? 0));
              const baseMov = Math.max(1, (u.stats.mov || 5) - (prevHaste?.extraValue ?? 0));
              const velGain = Math.max(3, Math.round(baseVel * 0.30));
              const nextVel = Math.min(99, baseVel + velGain);
              const nextMov = Math.min(7, baseMov + 1);
              const nextEva = Math.min(50, (u.stats.evasion || 20) + 12);
              const updatedDebuffs = [
                ...(u.debuffs || []).filter(d => d.type !== 'shield' && d.type !== 'haste'),
                { type: 'shield' as const, duration: 2, value: 0 },
                { type: 'haste' as const, duration: 3, value: velGain, extraValue: 1 }
              ];
              return {
                ...u,
                hasActed: true,
                debuffs: updatedDebuffs,
                stats: {
                  ...u.stats,
                  hp: Math.min(u.stats.maxHp, u.stats.hp + healAmt),
                  sp: Math.max(0, (u.stats.sp || 0) - spCost),
                  vel: nextVel,
                  mov: nextMov,
                  evasion: nextEva,
                }
              };
            });

            unitsRef.current = nextUnits;
            const effId = generateUniqueEffectId();
            setVisualEffects(prev => [
              ...prev,
              { id: effId, unitId: activeUnit.id, type: 'heal', value: `+${healAmt} HP PRESSA ESCUDO`, x: activeUnit.x, y: activeUnit.y, magicKind: skillDef.name }
            ]);
            setUnits(nextUnits);
            showActionText(`${skillDef.name}: curou ${healAmt} HP, acelerou e ativou Escudo 2T!`);

            scaledTimeout(() => setVisualEffects(prev => prev.filter(v => v.id !== effId)), 1200);
            scaledTimeout(() => {
              setIsActionBusy(false);
              resetActionZoom();
              nextTurn();
            }, DAMAGE_SETTLE_MS);
          }, STRIKE_ANIM_PAUSE_MS);
        }, TELEGRAPH_PAUSE_MS);
        return;
      }

      if (skillDef.kind === 'aoe_enemies') {
        const clickedEnemy = units.find(u => u.x === x && u.y === y && u.stats.hp > 0 && !u.isPlayer);
        if (!clickedEnemy) {
          soundFX.playCancel();
          showActionText('Selecione qualquer inimigo no grid para disparar em area!');
          return;
        }
        const allLivingEnemies = unitsRef.current.filter(u => !u.isPlayer && u.stats.hp > 0);
        if (allLivingEnemies.length === 0) return;

        setIsActionBusy(true);
        setSelectedAction(null);
        focusBetweenUnits(activeUnit.x, activeUnit.y, clickedEnemy.x, clickedEnemy.y, 1.05);
        soundFX.playCursor();
        showActionText(`${activeUnit.name || 'Lifye'} dispara ${skillDef.name} em todos os inimigos!`);

        scaledTimeout(() => {
          soundFX.playSkill(skillDef.name, activeUnit.heroClass);
          const strikeEffects: typeof visualEffects = [];
          allLivingEnemies.forEach(en => {
            strikeEffects.push(
              { id: generateUniqueEffectId(), unitId: en.id, type: 'attack', startX: activeUnit.x, startY: activeUnit.y, attackKind: 'ranged', magicKind: skillDef.name, x: en.x, y: en.y },
              { id: generateUniqueEffectId(), unitId: en.id, type: 'magic', x: en.x, y: en.y, magicKind: skillDef.name }
            );
          });
          setVisualEffects(prev => [...prev, ...strikeEffects]);
          scaledTimeout(() => setVisualEffects(prev => prev.filter(v => !strikeEffects.some(se => se.id === v.id))), 1100);

          scaledTimeout(() => {
            const isAttackerBlind = (activeUnit.debuffs || []).some(d => d.type === 'blind');
            const basePwr = getSkillBasePower(activeUnit, skillDef.statScale);
            const mult = skillDef.multiplier;
            const dmgResults = new Map<string, { damage: number; shielded: boolean; equipBlocked: boolean; blindMiss: boolean; evaded: boolean; killed: boolean }>();

            allLivingEnemies.forEach(en => {
              const isBlindMiss = isAttackerBlind && Math.random() < 0.40;
              const isEvaded = !isBlindMiss && doesUnitEvadeAttack(en);
              const isTargetShielded = !isBlindMiss && !isEvaded && (en.debuffs || []).some(d => d.type === 'shield' && d.duration > 0);
              const targetDef = en.stats.def || 10;
              const defMit = Math.round(targetDef * 0.30);
              const rawCalc = Math.round((basePwr * mult) - defMit);
              const minDmg = Math.max(14, Math.round(basePwr * 0.45 * mult));
              const preShield = (isEvaded || isBlindMiss) ? 0 : Math.max(minDmg, rawCalc);
              const damage = (isEvaded || isBlindMiss) ? 0 : isTargetShielded ? Math.max(1, Math.round(preShield * 0.65)) : preShield;
              dmgResults.set(en.id, {
                damage,
                shielded: isTargetShielded,
                equipBlocked: false,
                blindMiss: isBlindMiss,
                evaded: isEvaded,
                killed: damage > 0 && en.stats.hp - damage <= 0,
              });
            });

            const anyHit = Array.from(dmgResults.values()).some(r => r.damage > 0);
            if (anyHit) {
              soundFX.playHit();
              triggerCameraShake(10);
            } else {
              soundFX.playCancel();
            }

            const nextUnits = unitsRef.current.map(u => {
              const res = dmgResults.get(u.id);
              if (res) {
                const newHp = Math.max(0, u.stats.hp - res.damage);
                const isBOrM = isCombatBossUnit(u) || isCombatMiniBossUnit(u);
                const curMeter = u.specialMeter || 0;
                const newMeter = isBOrM ? Math.min(100, curMeter + Math.floor(Math.random() * 11) + 15) : curMeter;
                let updatedDebuffs = u.debuffs || [];
                if (updatedDebuffs.some(d => d.type === 'sleep') && res.damage > 0) {
                  updatedDebuffs = updatedDebuffs.filter(d => d.type !== 'sleep');
                }
                return {
                  ...u,
                  specialMeter: newMeter,
                  debuffs: updatedDebuffs,
                  stats: { ...u.stats, hp: newHp }
                };
              }
              if (u.id === activeUnit.id) {
                return {
                  ...u,
                  hasActed: true,
                  stats: { ...u.stats, sp: Math.max(0, (u.stats.sp || 0) - spCost) }
                };
              }
              return u;
            });

            unitsRef.current = nextUnits;

            const dmgEffects: typeof visualEffects = [];
            const killedEnemies: CombatUnit[] = [];
            allLivingEnemies.forEach(en => {
              const res = dmgResults.get(en.id)!;
              dmgEffects.push({
                id: generateUniqueEffectId(),
                unitId: en.id,
                type: 'hit',
                value: res.blindMiss ? 'ERROU!' : res.evaded ? 'ESQUIVOU!' : res.shielded ? `-${res.damage} ESCUDO!` : `-${res.damage}`,
                x: en.x,
                y: en.y
              });
              if (is3D && res.damage > 0) {
                dmgEffects.push({ id: generateUniqueEffectId(), unitId: en.id, type: 'shockwave', x: en.x, y: en.y });
              }
              if (res.killed) killedEnemies.push(en);
            });

            setVisualEffects(prev => [...prev, ...dmgEffects]);
            setUnits(nextUnits);

            if (killedEnemies.length > 0) {
              spawnEnemyDefeatVFX(killedEnemies);
            }

            showActionText(`${skillDef.name} atingiu ${allLivingEnemies.length} alvos na arena!`);
            scaledTimeout(() => setVisualEffects(prev => prev.filter(v => !dmgEffects.some(de => de.id === v.id))), 1200);
            scaledTimeout(() => {
              setIsActionBusy(false);
              resetActionZoom();
              if (!checkWinCondition(nextUnits)) {
                nextTurn();
              }
            }, DAMAGE_SETTLE_MS);
          }, STRIKE_ANIM_PAUSE_MS);
        }, TELEGRAPH_PAUSE_MS);
        return;
      }

      const allyClicked = units.find(u => u.x === x && u.y === y && u.stats.hp > 0 && u.isPlayer);
      if (allyClicked) {
        soundFX.playCancel();
        showActionText('Esta tecnica ofensiva deve ser usada em inimigos!');
        return;
      }

      const target = units.find(u => u.x === x && u.y === y && u.stats.hp > 0 && !u.isPlayer);
      if (target) {
        const dist = getDistance(activeUnit.x, activeUnit.y, x, y);
        if (dist > skillRange) {
          soundFX.playCancel();
          showActionText('Alvo fora do alcance da tecnica.');
          return;
        }

        setIsActionBusy(true);
        setSelectedAction(null);

        focusBetweenUnits(activeUnit.x, activeUnit.y, target.x, target.y, 1.12);
        if (skillDef.statScale === 'magical' || skillDef.statScale === 'hybrid') {
          soundFX.playMagicCast('Ataque');
        } else {
          soundFX.playCursor();
        }
        showActionText(`${activeUnit.name || 'Heroi'} prepara ${skillDef.name} em ${target.name}!`);

        // Beat 1 -> Beat 2: Skill Strike & Aura Animation
        scaledTimeout(() => {
          soundFX.playSkill(skillDef.name, activeUnit.heroClass);
          const effAttId = generateUniqueEffectId();
          const effMagId = generateUniqueEffectId();
          const skillAttackKind: 'melee' | 'ranged' | 'magic' =
            (activeUnit.heroClass === 'Arqueiro' || activeUnit.heroClass === 'Lifye' || activeUnit.heroClass === 'Lifye Despertada' || activeUnit.weapon?.type === 'ranged')
              ? 'ranged'
              : (skillDef.statScale === 'magical')
                ? 'magic'
                : 'melee';
          const strikeEffects: typeof visualEffects = [
            { id: effAttId, unitId: target.id, type: 'attack', startX: activeUnit.x, startY: activeUnit.y, attackKind: skillAttackKind, magicKind: skillDef.name, x: target.x, y: target.y },
            { id: effMagId, unitId: target.id, type: 'magic', x: target.x, y: target.y, magicKind: skillDef.name }
          ];
          setVisualEffects(prev => [...prev, ...strikeEffects]);
          scaledTimeout(() => setVisualEffects(prev => prev.filter(v => !strikeEffects.some(se => se.id === v.id))), 1100);

          // Beat 2 -> Beat 3: Damage Animation & Resolution
          scaledTimeout(() => {
            const targetElev = elevations[target.y]?.[target.x] || 0;
            const attackerElev = elevations[activeUnit.y]?.[activeUnit.x] || 0;
            const isHighGround = targetElev > attackerElev && targetElev > 0;

            const basePwr = getSkillBasePower(activeUnit, skillDef.statScale);
            const mult = skillDef.multiplier;
            const isAttackerBlind = (activeUnit.debuffs || []).some(d => d.type === 'blind');
            const isSkillBlindMiss = isAttackerBlind && Math.random() < 0.40;

            // Tecnicas nao sao consideradas magias: nao sofrem bloqueio magico e ignoram qualquer tipo de defesa
            const isSkillEvaded = !isSkillBlindMiss && doesUnitEvadeAttack(target);
            const noDamageSkill = isSkillBlindMiss || isSkillEvaded;
            const isTargetShielded = !noDamageSkill && (target.debuffs || []).some(d => d.type === 'shield' && d.duration > 0);
            const isPierceSkill = skillDef.tag === 'PERF' || skillDef.kind === 'strike_pierce';
            const relevantDef = skillDef.statScale === 'magical' ? (target.stats.magDef || target.stats.def || 10) : (target.stats.def || 10);
            const skillDefMitigation = Math.round(relevantDef * (isPierceSkill ? 0.16 : 0.28));

            const rawCalc = Math.round((basePwr * mult) - skillDefMitigation);
            const minSkillDmg = Math.max(14, Math.round(basePwr * 0.45 * mult));
            let damage = noDamageSkill ? 0 : Math.max(minSkillDmg, rawCalc);

            if (!noDamageSkill && isTargetShielded) {
              damage = Math.max(4, Math.round(damage * 0.65));
            }
            if (!noDamageSkill && isHighGround) {
              damage = Math.max(6, Math.floor(damage * 0.85));
            }

            if (isSkillBlindMiss) {
              soundFX.playCancel();
            } else if (noDamageSkill) {
              soundFX.playCancel();
            } else {
              soundFX.playHit();
              triggerCameraShake(8);
            }

            const isTargetKilled = !noDamageSkill && target.stats.hp - damage <= 0;

            let drainedHp = 0;
            let drainedMp = 0;
            if (!noDamageSkill && skillDef.kind === 'drain_hp') {
              drainedHp = Math.max(15, Math.round(damage * 0.40));
            } else if (!noDamageSkill && skillDef.kind === 'drain_mp') {
              drainedMp = Math.max(12, Math.round(damage * 0.25));
            }

            let hybridHealedUnitId: string | null = null;
            let hybridHealAmount = 0;
            if (!noDamageSkill && skillDef.kind === 'hybrid_heal') {
              const livingPlayers = unitsRef.current.filter(u => u.isPlayer && u.stats.hp > 0);
              const mostInjured = livingPlayers.sort((a, b) => (a.stats.hp / a.stats.maxHp) - (b.stats.hp / b.stats.maxHp))[0];
              hybridHealedUnitId = mostInjured ? mostInjured.id : activeUnit.id;
              const casterMag = getMagicalPower(activeUnit);
              hybridHealAmount = Math.max(25, Math.round(casterMag * 1.45));
            }

            let appliedPoison = false;
            if (!noDamageSkill && skillDef.kind === 'strike_poison' && !isTargetKilled) {
              const poisonChance = isSecretRiftBoss(target) ? 0.50 : 0.70;
              appliedPoison = Math.random() < poisonChance;
            }

            const shieldBonus = skillDef.kind === 'strike_shield' ? (skillDef.shieldBonus || 12) : 0;

            const nextUnits = unitsRef.current.map(u => {
              if (u.id === target.id) {
                const newHp = Math.max(0, u.stats.hp - damage);
                const isBOrM = isCombatBossUnit(u) || isCombatMiniBossUnit(u);
                const curMeter = u.specialMeter || 0;
                const newMeter = isBOrM ? Math.min(100, curMeter + Math.floor(Math.random() * 11) + 15) : curMeter;
                let updatedDebuffs = u.debuffs || [];
                if (updatedDebuffs.some(d => d.type === 'sleep') && damage > 0) {
                  updatedDebuffs = updatedDebuffs.filter(d => d.type !== 'sleep');
                }
                if (appliedPoison && newHp > 0) {
                  updatedDebuffs = [...updatedDebuffs.filter(d => d.type !== 'poison'), { type: 'poison', duration: 3 }];
                }
                return {
                  ...u,
                  specialMeter: newMeter,
                  debuffs: updatedDebuffs,
                  stats: {
                    ...u.stats,
                    hp: newHp
                  }
                };
              }

              if (u.id === activeUnit.id) {
                let updatedStats = {
                  ...u.stats,
                  sp: Math.max(0, (u.stats.sp || 0) - spCost)
                };
                let updatedDebuffs = u.debuffs || [];

                if (drainedHp > 0) {
                  updatedStats.hp = Math.min(updatedStats.maxHp, updatedStats.hp + drainedHp);
                }
                if (drainedMp > 0) {
                  updatedStats.mp = Math.min(updatedStats.maxMp, updatedStats.mp + drainedMp);
                }
                if (hybridHealedUnitId === u.id && hybridHealAmount > 0) {
                  updatedStats.hp = Math.min(updatedStats.maxHp, updatedStats.hp + hybridHealAmount);
                }
                if (shieldBonus > 0) {
                  updatedDebuffs = [
                    ...updatedDebuffs.filter(d => d.type !== 'shield'),
                    { type: 'shield', duration: 2, value: 0 }
                  ];
                }

                return {
                  ...u,
                  hasActed: true,
                  debuffs: updatedDebuffs,
                  stats: updatedStats
                };
              }

              if (hybridHealedUnitId === u.id && hybridHealAmount > 0 && u.stats.hp > 0) {
                return {
                  ...u,
                  stats: {
                    ...u.stats,
                    hp: Math.min(u.stats.maxHp, u.stats.hp + hybridHealAmount)
                  }
                };
              }

              return u;
            });

            unitsRef.current = nextUnits;

            const effHitId = generateUniqueEffectId();
            const dmgEffects: typeof visualEffects = [
              {
                id: effHitId,
                unitId: target.id,
                type: 'hit',
                value: isSkillBlindMiss
                  ? 'ERROU!'
                  : isSkillEvaded
                  ? 'ESQUIVOU!'
                  : isTargetShielded
                  ? `-${damage} ESCUDO!`
                  : isPierceSkill
                  ? `-${damage} PERF!`
                  : `-${damage}`,
                x: target.x,
                y: target.y
              }
            ];

            if (drainedHp > 0) {
              dmgEffects.push({
                id: generateUniqueEffectId(),
                unitId: activeUnit.id,
                type: 'heal',
                value: `+${drainedHp} HP`,
                x: activeUnit.x,
                y: activeUnit.y,
                magicKind: skillDef.name
              });
            }
            if (drainedMp > 0) {
              dmgEffects.push({
                id: generateUniqueEffectId(),
                unitId: activeUnit.id,
                type: 'heal',
                value: `+${drainedMp} MP`,
                x: activeUnit.x,
                y: activeUnit.y,
                magicKind: skillDef.name
              });
            }
            if (shieldBonus > 0) {
              dmgEffects.push({
                id: generateUniqueEffectId(),
                unitId: activeUnit.id,
                type: 'heal',
                value: 'ESCUDO 2T',
                x: activeUnit.x,
                y: activeUnit.y,
                magicKind: skillDef.name
              });
            }
            if (hybridHealedUnitId && hybridHealAmount > 0) {
              const healedAlly = nextUnits.find(u => u.id === hybridHealedUnitId);
              if (healedAlly) {
                dmgEffects.push({
                  id: generateUniqueEffectId(),
                  unitId: healedAlly.id,
                  type: 'heal',
                  value: `+${hybridHealAmount} HP`,
                  x: healedAlly.x,
                  y: healedAlly.y,
                  magicKind: skillDef.name
                });
              }
            }

            if (is3D && !noDamageSkill) {
              dmgEffects.push({
                id: generateUniqueEffectId(),
                unitId: target.id,
                type: 'shockwave',
                x: target.x,
                y: target.y
              });
            }

            setVisualEffects(prev => [...prev, ...dmgEffects]);
            setUnits(nextUnits);

            if (isTargetKilled) {
              spawnEnemyDefeatVFX([target]);
            }

            if (isSkillBlindMiss) {
              showActionText(`${activeUnit.name || 'Heroi'} errou ${skillDef.name} devido a Cegueira!`);
            } else if (isSkillEvaded) {
              showActionText(`${target.name} esquivou de ${skillDef.name}!`);
            } else if (shieldBonus > 0) {
              showActionText(`${skillDef.name} causou ${damage} de dano e ativou Escudo por 2 turnos!`);
            } else if (drainedHp > 0) {
              showActionText(`${skillDef.name} causou ${damage} de dano e drenou ${drainedHp} HP!`);
            } else if (drainedMp > 0) {
              showActionText(`${skillDef.name} causou ${damage} de dano e recuperou ${drainedMp} MP!`);
            } else if (hybridHealedUnitId && hybridHealAmount > 0) {
              const healedAlly = nextUnits.find(u => u.id === hybridHealedUnitId);
              showActionText(`${skillDef.name} causou ${damage} de dano e curou ${hybridHealAmount} HP em ${healedAlly?.name || 'Aliado'}!`);
            } else if (appliedPoison) {
              showActionText(`${skillDef.name} causou ${damage} de dano e aplicou Veneno!`);
            } else if (isPierceSkill) {
              showActionText(`${skillDef.name} atravessou 65 por cento da defesa e causou ${damage} de dano em ${target.name}!`);
            } else {
              showActionText(`${skillDef.name} causou ${damage} de dano em ${target.name}!`);
            }

            scaledTimeout(() => setVisualEffects(prev => prev.filter(v => !dmgEffects.some(de => de.id === v.id))), 1200);

            scaledTimeout(() => {
              setIsActionBusy(false);
              resetActionZoom();
              if (!checkWinCondition(nextUnits)) {
                nextTurn();
              }
            }, DAMAGE_SETTLE_MS);
          }, STRIKE_ANIM_PAUSE_MS);
        }, TELEGRAPH_PAUSE_MS);
      }
    }
  };
  handleCellClickRef.current = handleCellClick;

  // AI Turn Implementation with camera follow, zoom in on attack, and pacing delays
  useEffect(() => {
    if (combatIntroStep === null && !isTurnTransitioning && activeUnit && !activeUnit.isPlayer) {
       const liveActive = unitsRef.current.find(u => u.id === activeUnitId) || activeUnit;
       // Safety: if enemy died from turn-start DoT, debuff handler already advances turn
       if (debuffKilledUnitIdRef.current === activeUnitId || liveActive.stats.hp <= 0) {
          if (debuffKilledUnitIdRef.current !== activeUnitId) {
             nextTurn();
          }
          return;
       }

       let isCancelled = false;

        const runAi = async () => {
          setIsActionBusy(true);

          // 1. Camera focuses on active enemy
          focusOnGrid(liveActive.x, liveActive.y, 1.08);

          // Inimigo dormindo ou congelado perde a acao no turno
          const isEnemyAsleep = liveActive.debuffs?.some(d => d.type === 'sleep');
          const isEnemyFrozen = liveActive.debuffs?.some(d => d.type === 'freeze');
          if (isEnemyAsleep || isEnemyFrozen) {
             showActionText(`${liveActive.name || 'Inimigo'} esta ${isEnemyFrozen ? 'congelado no gelo' : 'dormindo profundamente'} e nao pode agir!`);
             await new Promise(r => setTimeout(r, Math.max(20, Math.round(1400 / speedMultiplier))));
             if (isCancelled) return;
             setIsActionBusy(false);
             nextTurn();
             return;
          }

          // Deliberation pause for readable turn transition
          await new Promise(r => setTimeout(r, Math.max(20, Math.round(1000 / speedMultiplier))));
          if (isCancelled) return;
          
          const alivePlayers = units.filter(u => u.isPlayer && u.stats.hp > 0);
          if (alivePlayers.length === 0) {
             setIsActionBusy(false);
             nextTurn();
             return;
          }

          const aliveEnemies = units.filter(u => !u.isPlayer && u.stats.hp > 0);
          // SOS Reinforcement logic (Disabled for bosses / mini-bosses / secret rift boss)
          const canCallSos = !isCombatBossUnit(activeUnit) && !isCombatMiniBossUnit(activeUnit) && !isSecretRiftBoss(activeUnit);
          if (canCallSos && aliveEnemies.length < 4 && activeUnit.stats.hp <= (activeUnit.stats.maxHp || 50) * 0.45 && Math.random() < 0.40) {
             showActionText(`${activeUnit.name || 'Inimigo'} convocou reforcos pelo Chamado SOS!`);
             focusOnGrid(activeUnit.x, activeUnit.y, 1.10);
             soundFX.playMagic();
             await new Promise(r => setTimeout(r, Math.max(20, Math.round(600 / speedMultiplier))));

             const newId = `sos_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
             const occupied = new Set(units.filter(u => u.stats.hp > 0).map(u => `${u.x},${u.y}`));
             let spawnX = activeUnit.x;
             let spawnY = activeUnit.y;
             let foundPos = false;

             const offsets = [[1, 0], [0, 1], [0, -1], [-1, 0], [1, 1], [1, -1]];
             for (const [ox, oy] of offsets) {
               const tx = activeUnit.x + ox;
               const ty = activeUnit.y + oy;
               if (tx >= 0 && tx < GRID_SIZE && ty >= 0 && ty < GRID_SIZE && !occupied.has(`${tx},${ty}`)) {
                 spawnX = tx;
                 spawnY = ty;
                 foundPos = true;
                 break;
               }
             }
             if (!foundPos) {
               for (let r = 0; r < GRID_SIZE; r++) {
                 for (let c = GRID_SIZE - 1; c >= 0; c--) {
                   if (!occupied.has(`${c},${r}`)) {
                     spawnX = c;
                     spawnY = r;
                     foundPos = true;
                     break;
                   }
                 }
                 if (foundPos) break;
               }
             }

             const reinforceType = getDungeonReinforcementEnemyType(mapId, activeUnit);
             const template = ENEMY_TEMPLATES[reinforceType] || ENEMY_TEMPLATES.goblin;
             const areaInfo = AREA_MODIFIERS[mapId] || AREA_MODIFIERS.OVERWORLD;
             const areaMult = areaInfo.expMult || 1.0;
             const areaVelScale = Math.min(1.65, Math.max(0.85, areaMult * 0.90));
             const sosBaseStats = {
                maxHp: Math.max(20, Math.round((template.stats.maxHp || 60) * areaMult)),
                hp: Math.max(20, Math.round((template.stats.maxHp || 60) * areaMult)),
                mp: template.stats.maxMp || 20,
                maxMp: template.stats.maxMp || 20,
                sp: 0,
                maxSp: 100,
                vigor: Math.max(4, Math.round((template.stats.vigor || 16) * areaMult)),
                magPwr: Math.max(2, Math.round((template.stats.magPwr || 12) * areaMult)),
                def: Math.max(4, Math.round((template.stats.def || 10) * areaMult)),
                magDef: Math.max(4, Math.round((template.stats.magDef || 10) * areaMult)),
                mBlock: Math.min(40, template.stats.mBlock || 0),
                vel: Math.max(4, Math.round((template.stats.vel || 8) * areaVelScale)),
                mov: template.stats.mov || 2,
                batPwr: Math.max(10, Math.round((template.stats.batPwr || 20) * areaMult)),
                for: Math.max(4, Math.round((template.stats.for || 16) * areaMult)),
                int: Math.max(2, Math.round((template.stats.int || 12) * areaMult))
             };
             const sosEquip = rollEnemyEquipment(reinforceType, sosBaseStats, getAreaIndexFromMapId(mapId), false);
             const sosHeldItems = rollEnemyHeldItems(template.drops, false, reinforceType);
             const newEnemy: CombatUnit = {
                id: newId,
                name: `${template.name} - Reforco`,
                enemyType: reinforceType,
                type: reinforceType,
                heroClass: undefined,
                emoji: template.emoji || '',
                weapon: sosEquip.weapon || (template.weapon ? { ...template.weapon } : { id: 'w_enemy', name: 'Garra', type: 'espada', damage: 8, range: 1 }),
                equipment: sosEquip.equipment,
                shield: sosEquip.shield,
                armor: sosEquip.armor,
                helmet: sosEquip.helmet,
                heldItems: sosHeldItems,
                equipmentDrops: sosEquip.equipmentDrops,
                stats: sosEquip.modifiedStats,
                x: spawnX, 
                y: spawnY,
                isPlayer: false,
                hasActed: false, 
                hasMoved: false,
                isBoss: false,
                isMiniBoss: false,
                debuffs: []
             };

             setUnits(prev => {
                const updated = [...prev, newEnemy];
                unitsRef.current = updated;
                return updated;
             });
             setTurnQueue(prev => {
                const updated = [...prev, newId];
                turnQueueRef.current = updated;
                return updated;
             });

             const sosEffId = generateUniqueEffectId();
             setVisualEffects(prev => [...prev, {id: sosEffId, unitId: newId, type: 'hit', value: 'SOS', x: newEnemy.x, y: newEnemy.y}]);
             setTimeout(() => setVisualEffects(prev => prev.filter(v => v.id !== sosEffId)), 1200);
             
             await new Promise(r => setTimeout(r, 1800));
             setIsActionBusy(false);
             resetActionZoom();
             nextTurn();
             return;
          }

          // 2. Uso real de itens consumiveis carregados pelo inimigo (heldItems)
          // Regra: Inimigos so podem usar itens no maximo 2 vezes por combate para nao curarem toda hora
          const enemyUsedCount = enemyItemUsesRef.current.get(activeUnit.id) || 0;
          const availableHeldItems = enemyUsedCount < 2
            ? (activeUnit.heldItems || []).filter(hi => hi.count > 0)
            : [];
          if (availableHeldItems.length > 0) {
             const alliesInItemRange = aliveEnemies
               .filter(ally => getDistance(activeUnit.x, activeUnit.y, ally.x, ally.y) <= 3)
               .sort((a, b) => (a.stats.hp / Math.max(1, a.stats.maxHp)) - (b.stats.hp / Math.max(1, b.stats.maxHp)));

             // 2a. Curar status negativo (Erva Antidoto)
             const cureItem = availableHeldItems.find(it => it.cureDebuff);
             const debuffedAlly = cureItem
               ? alliesInItemRange.find(ally => (ally.debuffs || []).some(d => ['poison', 'burn', 'blind', 'slow', 'silence'].includes(d.type)))
               : undefined;

             if (cureItem && debuffedAlly) {
                enemyItemUsesRef.current.set(activeUnit.id, enemyUsedCount + 1);
                focusBetweenUnits(activeUnit.x, activeUnit.y, debuffedAlly.x, debuffedAlly.y, 1.10);
                soundFX.playCursor();
                showActionText(`${activeUnit.name || 'Inimigo'} usa ${cureItem.name} em ${debuffedAlly.name || 'Aliado'}!`);
                await new Promise(r => setTimeout(r, Math.max(20, Math.round(TELEGRAPH_PAUSE_MS / speedMultiplier))));
                if (isCancelled) return;

                soundFX.playHeal();
                const auraId = generateUniqueEffectId();
                setVisualEffects(prev => [...prev, { id: auraId, unitId: debuffedAlly.id, type: 'magic', magicKind: 'Cura', x: debuffedAlly.x, y: debuffedAlly.y }]);
                scaledTimeout(() => setVisualEffects(prev => prev.filter(v => v.id !== auraId)), 1100);
                await new Promise(r => setTimeout(r, Math.max(20, Math.round(STRIKE_ANIM_PAUSE_MS / speedMultiplier))));
                if (isCancelled) return;

                const bonusHp = cureItem.heal || 25;
                const effId = generateUniqueEffectId();
                setVisualEffects(prev => [...prev, { id: effId, unitId: debuffedAlly.id, type: 'heal', value: `+${bonusHp} PURA!`, x: debuffedAlly.x, y: debuffedAlly.y }]);
                setUnits(prev => {
                   const updated = prev.map(u => {
                      let nextUnit = u;
                      if (u.id === activeUnit.id && u.heldItems) {
                         let consumed = false;
                         const nextHeld = u.heldItems.map(hi => {
                            if (!consumed && hi.id === cureItem.id && hi.count > 0) {
                               consumed = true;
                               return { ...hi, count: hi.count - 1 };
                            }
                            return hi;
                         });
                         nextUnit = { ...nextUnit, heldItems: nextHeld };
                      }
                      if (u.id === debuffedAlly.id) {
                         nextUnit = {
                            ...nextUnit,
                            debuffs: (nextUnit.debuffs || []).filter(d => d.type === 'shield'),
                            stats: { ...nextUnit.stats, hp: Math.min(nextUnit.stats.maxHp, nextUnit.stats.hp + bonusHp) }
                         };
                      }
                      return nextUnit;
                   });
                   unitsRef.current = updated;
                   return updated;
                });
                showActionText(`${debuffedAlly.name || 'Aliado'} foi purificado com ${cureItem.name} e recuperou ${bonusHp} HP!`);
                scaledTimeout(() => setVisualEffects(prev => prev.filter(v => v.id !== effId)), 1200);
                await new Promise(r => setTimeout(r, Math.max(20, Math.round(DAMAGE_SETTLE_MS / speedMultiplier))));
                if (isCancelled) return;
                setIsActionBusy(false);
                resetActionZoom();
                nextTurn();
                return;
             }

             // 2b. Curar HP proprio ou de aliado com Pocao / Hi-Pocao / Super Pocao / Elixir
             const woundedTarget = alliesInItemRange.find(ally => ally.stats.hp <= ally.stats.maxHp * 0.58);
             const healItems = availableHeldItems
               .filter(it => (it.heal && it.heal > 0) || (it.healPercent && it.healPercent > 0))
               .sort((a, b) => (a.heal || 9999) - (b.heal || 9999));

             if (woundedTarget && healItems.length > 0) {
                enemyItemUsesRef.current.set(activeUnit.id, enemyUsedCount + 1);
                const chosenItem = woundedTarget.stats.hp <= woundedTarget.stats.maxHp * 0.30
                  ? healItems[healItems.length - 1]
                  : healItems[0];
                focusBetweenUnits(activeUnit.x, activeUnit.y, woundedTarget.x, woundedTarget.y, 1.10);
                soundFX.playCursor();
                showActionText(`${activeUnit.name || 'Inimigo'} usa ${chosenItem.name} em ${woundedTarget.name || 'Aliado'}!`);
                await new Promise(r => setTimeout(r, Math.max(20, Math.round(TELEGRAPH_PAUSE_MS / speedMultiplier))));
                if (isCancelled) return;

                soundFX.playHeal();
                const auraId = generateUniqueEffectId();
                setVisualEffects(prev => [...prev, { id: auraId, unitId: woundedTarget.id, type: 'magic', magicKind: 'Cura', x: woundedTarget.x, y: woundedTarget.y }]);
                scaledTimeout(() => setVisualEffects(prev => prev.filter(v => v.id !== auraId)), 1100);
                await new Promise(r => setTimeout(r, Math.max(20, Math.round(STRIKE_ANIM_PAUSE_MS / speedMultiplier))));
                if (isCancelled) return;

                const healHp = chosenItem.healPercent
                  ? Math.max(1, Math.round(woundedTarget.stats.maxHp * chosenItem.healPercent))
                  : (chosenItem.heal || 50);
                const healMp = chosenItem.mpHealPercent
                  ? Math.max(0, Math.round(woundedTarget.stats.maxMp * chosenItem.mpHealPercent))
                  : (chosenItem.mpHeal || 0);
                const effId = generateUniqueEffectId();
                setVisualEffects(prev => [
                   ...prev,
                   { id: effId, unitId: woundedTarget.id, type: 'heal', value: `+${healHp}`, x: woundedTarget.x, y: woundedTarget.y }
                ]);
                setUnits(prev => {
                   const updated = prev.map(u => {
                      let nextUnit = u;
                      if (u.id === activeUnit.id && u.heldItems) {
                         let consumed = false;
                         const nextHeld = u.heldItems.map(hi => {
                            if (!consumed && hi.id === chosenItem.id && hi.count > 0) {
                               consumed = true;
                               return { ...hi, count: hi.count - 1 };
                            }
                            return hi;
                         });
                         nextUnit = { ...nextUnit, heldItems: nextHeld };
                      }
                      if (u.id === woundedTarget.id) {
                         nextUnit = {
                            ...nextUnit,
                            stats: {
                               ...nextUnit.stats,
                               hp: Math.min(nextUnit.stats.maxHp, nextUnit.stats.hp + healHp),
                               mp: Math.min(nextUnit.stats.maxMp, (nextUnit.stats.mp || 0) + healMp)
                            }
                         };
                      }
                      return nextUnit;
                   });
                   unitsRef.current = updated;
                   return updated;
                });
                showActionText(`${woundedTarget.name || 'Aliado'} recuperou ${healHp} HP com ${chosenItem.name}!`);
                scaledTimeout(() => setVisualEffects(prev => prev.filter(v => v.id !== effId)), 1200);
                await new Promise(r => setTimeout(r, Math.max(20, Math.round(DAMAGE_SETTLE_MS / speedMultiplier))));
                if (isCancelled) return;
                setIsActionBusy(false);
                resetActionZoom();
                nextTurn();
                return;
             }

             // 2c. Restaurar MP com Eter se conjurador estiver sem MP
             const mpItem = availableHeldItems.find(it => (it.mpHeal && it.mpHeal > 0) || (it.mpHealPercent && it.mpHealPercent > 0));
             const lowMpTarget = mpItem
               ? alliesInItemRange.find(ally => (ally.stats.maxMp || 0) >= 30 && (ally.stats.mp || 0) < (ally.stats.maxMp || 0) * 0.30)
               : undefined;

             if (mpItem && lowMpTarget) {
                enemyItemUsesRef.current.set(activeUnit.id, enemyUsedCount + 1);
                focusBetweenUnits(activeUnit.x, activeUnit.y, lowMpTarget.x, lowMpTarget.y, 1.10);
                soundFX.playCursor();
                showActionText(`${activeUnit.name || 'Inimigo'} usa ${mpItem.name} em ${lowMpTarget.name || 'Aliado'}!`);
                await new Promise(r => setTimeout(r, Math.max(20, Math.round(TELEGRAPH_PAUSE_MS / speedMultiplier))));
                if (isCancelled) return;

                soundFX.playHeal();
                const healMp = mpItem.mpHealPercent
                  ? Math.max(10, Math.round(lowMpTarget.stats.maxMp * mpItem.mpHealPercent))
                  : (mpItem.mpHeal || 40);
                const effId = generateUniqueEffectId();
                setVisualEffects(prev => [...prev, { id: effId, unitId: lowMpTarget.id, type: 'heal', value: `+${healMp} MP`, x: lowMpTarget.x, y: lowMpTarget.y }]);
                setUnits(prev => {
                   const updated = prev.map(u => {
                      let nextUnit = u;
                      if (u.id === activeUnit.id && u.heldItems) {
                         let consumed = false;
                         const nextHeld = u.heldItems.map(hi => {
                            if (!consumed && hi.id === mpItem.id && hi.count > 0) {
                               consumed = true;
                               return { ...hi, count: hi.count - 1 };
                            }
                            return hi;
                         });
                         nextUnit = { ...nextUnit, heldItems: nextHeld };
                      }
                      if (u.id === lowMpTarget.id) {
                         nextUnit = {
                            ...nextUnit,
                            stats: { ...nextUnit.stats, mp: Math.min(nextUnit.stats.maxMp, (nextUnit.stats.mp || 0) + healMp) }
                         };
                      }
                      return nextUnit;
                   });
                   unitsRef.current = updated;
                   return updated;
                });
                showActionText(`${lowMpTarget.name || 'Aliado'} recuperou ${healMp} MP com ${mpItem.name}!`);
                scaledTimeout(() => setVisualEffects(prev => prev.filter(v => v.id !== effId)), 1200);
                await new Promise(r => setTimeout(r, Math.max(20, Math.round(DAMAGE_SETTLE_MS / speedMultiplier))));
                if (isCancelled) return;
                setIsActionBusy(false);
                resetActionZoom();
                nextTurn();
                return;
             }
          }

          // Support Action: Magical Healing Spell (only casters with magPwr >= 16 and MP >= 15) or Warcry Buff
          const otherAliveEnemies = aliveEnemies.filter(u => u.id !== activeUnit.id);
          const isCaster = (activeUnit.stats.magPwr || 0) >= 16 && (activeUnit.stats.mp || 0) >= 15 && !activeUnit.debuffs?.some(d => d.type === 'silence');
          const woundedAlly = isCaster
            ? otherAliveEnemies.find(ally => ally.stats.hp < ally.stats.maxHp * 0.65 && getDistance(activeUnit.x, activeUnit.y, ally.x, ally.y) <= 3)
            : undefined;

          if (woundedAlly && Math.random() < 0.65) {
             focusBetweenUnits(activeUnit.x, activeUnit.y, woundedAlly.x, woundedAlly.y, 1.10);
             soundFX.playCursor();
             showActionText(`${activeUnit.name || 'Inimigo'} prepara Cura Sombria em ${woundedAlly.name || 'Aliado'}!`);
             await new Promise(r => setTimeout(r, Math.max(20, Math.round(TELEGRAPH_PAUSE_MS / speedMultiplier))));
             if (isCancelled) return;

             soundFX.playHeal();
             const auraId = generateUniqueEffectId();
             setVisualEffects(prev => [...prev, { id: auraId, unitId: woundedAlly.id, type: 'magic', magicKind: 'Cura', x: woundedAlly.x, y: woundedAlly.y }]);
             scaledTimeout(() => setVisualEffects(prev => prev.filter(v => v.id !== auraId)), 1100);
             await new Promise(r => setTimeout(r, Math.max(20, Math.round(STRIKE_ANIM_PAUSE_MS / speedMultiplier))));
             if (isCancelled) return;

             const healVal = Math.round(woundedAlly.stats.maxHp * 0.22 + getMagicalPower(activeUnit) * 1.15);
             const effId = generateUniqueEffectId();
             setVisualEffects(prev => [
                ...prev,
                { id: effId, unitId: woundedAlly.id, type: 'heal', value: `+${healVal}`, x: woundedAlly.x, y: woundedAlly.y }
             ]);
             setUnits(prev => {
                const updated = prev.map(u => {
                   if (u.id === woundedAlly.id) {
                      return { ...u, stats: { ...u.stats, hp: Math.min(u.stats.maxHp, u.stats.hp + healVal) } };
                   }
                   if (u.id === activeUnit.id) {
                      return { ...u, stats: { ...u.stats, mp: Math.max(0, (u.stats.mp || 0) - 15) } };
                   }
                   return u;
                });
                unitsRef.current = updated;
                return updated;
             });
             showActionText(`${woundedAlly.name || 'Aliado'} recuperou ${healVal} HP!`);
             scaledTimeout(() => setVisualEffects(prev => prev.filter(v => v.id !== effId)), 1200);

             await new Promise(r => setTimeout(r, Math.max(20, Math.round(DAMAGE_SETTLE_MS / speedMultiplier))));
             if (isCancelled) return;
             setIsActionBusy(false);
             resetActionZoom();
             nextTurn();
             return;
          }

          const nearbyAlly = otherAliveEnemies.find(ally => getDistance(activeUnit.x, activeUnit.y, ally.x, ally.y) <= 2);
          if (nearbyAlly && Math.random() < 0.25) {
             focusBetweenUnits(activeUnit.x, activeUnit.y, nearbyAlly.x, nearbyAlly.y, 1.10);
             soundFX.playCursor();
             showActionText(`${activeUnit.name || 'Inimigo'} prepara Grito de Guerra em ${nearbyAlly.name || 'Aliado'}!`);
             await new Promise(r => setTimeout(r, Math.max(20, Math.round(TELEGRAPH_PAUSE_MS / speedMultiplier))));
             if (isCancelled) return;

             soundFX.playMagic();
             const auraId = generateUniqueEffectId();
             setVisualEffects(prev => [
                ...prev,
                { id: auraId, unitId: nearbyAlly.id, type: 'magic', magicKind: 'Furia', x: nearbyAlly.x, y: nearbyAlly.y }
             ]);
             scaledTimeout(() => setVisualEffects(prev => prev.filter(v => v.id !== auraId)), 1100);
             await new Promise(r => setTimeout(r, Math.max(20, Math.round(STRIKE_ANIM_PAUSE_MS / speedMultiplier))));
             if (isCancelled) return;

             const effId = generateUniqueEffectId();
             setVisualEffects(prev => [
                ...prev,
                { id: effId, unitId: nearbyAlly.id, type: 'heal', value: '+ATK', x: nearbyAlly.x, y: nearbyAlly.y }
             ]);
             setUnits(prev => {
                const updated = prev.map(u => {
                  if (u.id !== nearbyAlly.id) return u;
                  const prevAtkBuff = (u.debuffs || []).find(d => d.type === 'buff_atk');
                  const baseBat = Math.max(4, (u.stats.batPwr || 20) - (prevAtkBuff?.value ?? 0));
                  const baseVig = Math.max(4, (u.stats.vigor || 20) - (prevAtkBuff?.extraValue ?? 0));
                  const atkGain = Math.max(3, Math.round(baseBat * 0.20));
                  const vigGain = Math.max(2, Math.round(baseVig * 0.20));
                  const nextDebuffs = [
                    ...(u.debuffs || []).filter(d => d.type !== 'buff_atk'),
                    { type: 'buff_atk', duration: 3, value: atkGain, extraValue: vigGain }
                  ];
                  return {
                    ...u,
                    debuffs: nextDebuffs,
                    stats: { ...u.stats, batPwr: baseBat + atkGain, vigor: baseVig + vigGain, for: baseVig + vigGain }
                  };
                });
                unitsRef.current = updated;
                return updated;
             });
             showActionText(`${nearbyAlly.name || 'Aliado'} teve seu ataque fortalecido!`);
             scaledTimeout(() => setVisualEffects(prev => prev.filter(v => v.id !== effId)), 1200);

             await new Promise(r => setTimeout(r, Math.max(20, Math.round(DAMAGE_SETTLE_MS / speedMultiplier))));
             if (isCancelled) return;
             setIsActionBusy(false);
             resetActionZoom();
             nextTurn();
             return;
          }

          // Tactical Advantage AI Target Selection & Adaptive Decision Making
          const isBossOrMini = isCombatBossUnit(activeUnit) || isCombatMiniBossUnit(activeUnit);
          const aiIsMagicPrimary = isMagicAttackUnit(activeUnit);
          const rawEType = activeUnit.enemyType || (activeUnit.name?.toLowerCase().includes('slime') ? 'slime' : activeUnit.name?.toLowerCase().includes('goblin') ? 'goblin' : activeUnit.name?.toLowerCase().includes('bandido') ? 'bandido' : activeUnit.name?.toLowerCase().includes('renegado') ? 'cavaleiro_renegado' : activeUnit.name?.toLowerCase().includes('orc') ? 'orc' : activeUnit.name?.toLowerCase().includes('elemental') ? 'elemental' : (isBossOrMini ? 'boss' : 'orc'));
          const eType = String(rawEType);
          const isBrute = ['orc', 'golem_pedra', 'esqueleto', 'minotauro_cavernas', 'gigante_magma'].includes(eType);
          const isRogue = ['goblin', 'bandido', 'escorpiao', 'morcego_sombrio'].includes(eType);
          const isMage = ['elemental', 'fantasma', 'mago_arcano', 'salamandra', 'mago_afogado', 'harpa'].includes(eType) || aiIsMagicPrimary;
          const weaponRange = Math.max(1, activeUnit.weapon?.range || 1);
          const enemyMemory = enemyTargetMemoryRef.current.get(activeUnit.id) || { repeatCount: 0 };

          // Funcao de avaliacao multifatorial de alvos
          const scorePlayer = (p: CombatUnit, fromX: number, fromY: number) => {
             const dist = getDistance(fromX, fromY, p.x, p.y);
             const attackerAtk = aiIsMagicPrimary ? getMagicalPower(activeUnit) : getPhysicalPower(activeUnit);
             const targetDefVal = aiIsMagicPrimary ? (p.stats.magDef || p.stats.def || 10) : (p.stats.def || 10);
             const potentialDmg = Math.max(4, Math.round((attackerAtk * 1.20) - (targetDefVal * 0.50)));
             const hpRatio = p.stats.hp / Math.max(1, p.stats.maxHp);
             const isLethalOpportunity = potentialDmg >= p.stats.hp;

             let score = potentialDmg * 2.2;
             score += (1 - hpRatio) * 60;

             // Leitura de defesas e adaptacao a escudos
             const hasShieldBuff = (p.debuffs || []).some(d => d.type === 'shield' && d.duration > 0);
             const hasShieldEquipped = doesUnitBlockPhysicalWithShield(p);
             const isSleeping = (p.debuffs || []).some(d => d.type === 'sleep');

             if (hasShieldBuff) {
                // Escudo ativo reduz dano em 65 por cento; penaliza golpe fisico para buscar alvo vulneravel
                score -= aiIsMagicPrimary ? 25 : 85;
             }
             if (hasShieldEquipped && !aiIsMagicPrimary) {
                // Escudo aparador de ferro ou aco
                score -= 30;
             }
             if (isSleeping) {
                // Atacar alvo que esta dormindo vai acorda-lo; melhor deixar adormecido se houver outro acordado
                if (alivePlayers.length > 1) {
                   score -= 75;
                }
             }

             // Memoria tatica contra hiperfoco em um unico heroi
             const isRepeatedTarget = enemyMemory.lastHeroId === p.id;
             const teamFocusCount = recentTeamTargetsRef.current.filter(id => id === p.id).length;

             if (isLethalOpportunity) {
                // Oportunidade real de nocaute supera a aversao a repetir alvo
                score += 180;
             } else {
                if (isRepeatedTarget) {
                   score -= enemyMemory.repeatCount >= 2 ? 90 : 50;
                }
                if (teamFocusCount >= 2) {
                   score -= 40;
                }
             }

             // Diferenciacao tatica por papel e patente
             if (isBossOrMini) {
                // Chefes identificam ameacas e curandeiros com precisao estrategica
                if (p.heroClass === 'Mago Branco' || (p.stats.mp || 0) >= 35) {
                   score += 50;
                }
                if ((p.stats.batPwr || 0) >= 35 || (p.stats.magPwr || 0) >= 35) {
                   score += 35;
                }
             } else if (isRogue) {
                // Salteadores focam alvos com baixa armadura e retaguarda
                if (targetDefVal <= 14) score += 40;
                if (p.heroClass === 'Mago' || p.heroClass === 'Mago Negro' || p.heroClass === 'Arqueiro' || p.heroClass === 'Ladrao') {
                   score += 35;
                }
             } else if (isMage) {
                // Conjuradores atacam alvos com menor defesa magica
                const mDefVal = p.stats.magDef || 10;
                if (mDefVal <= 14) score += 45;
             } else if (isBrute) {
                // Brutos preferem o alvo mais proximo e visivel
                if (dist <= 1) score += 35;
             }

             // Distancia e alcance da arma
             if (dist <= weaponRange) {
                score += 45;
             } else {
                score -= dist * 7;
             }

             return score;
          };

          // Selecionar alvo prioritario inicial a partir da posicao atual
          let bestPlayer = alivePlayers[0];
          let bestScore = -9999;
          for (const p of alivePlayers) {
             const sc = scorePlayer(p, activeUnit.x, activeUnit.y);
             if (sc > bestScore) {
                bestScore = sc;
                bestPlayer = p;
             }
          }

          // Busca de celula tatica com BFS considerando alcance, terreno elevado e obstaculos
          const maxMov = activeUnit.stats.mov || 2;
          const currentElev = elevations[activeUnit.y]?.[activeUnit.x] || 0;
          const occupiedCoords = new Set<string>();
          units.forEach(u => {
             if (u.stats.hp > 0 && !(u.x === activeUnit.x && u.y === activeUnit.y)) {
                occupiedCoords.add(`${u.x},${u.y}`);
             }
          });

          // BFS para encontrar todas as celulas alcancaveis pelo inimigo
          const reachableTiles: { x: number; y: number; steps: number }[] = [{ x: activeUnit.x, y: activeUnit.y, steps: 0 }];
          const visitedTiles = new Map<string, number>();
          visitedTiles.set(`${activeUnit.x},${activeUnit.y}`, 0);
          const queue: { x: number; y: number; steps: number }[] = [{ x: activeUnit.x, y: activeUnit.y, steps: 0 }];

          while (queue.length > 0) {
             const cur = queue.shift()!;
             if (cur.steps >= maxMov) continue;

             const neighbors = [
                { x: cur.x + 1, y: cur.y },
                { x: cur.x - 1, y: cur.y },
                { x: cur.x, y: cur.y + 1 },
                { x: cur.x, y: cur.y - 1 }
             ];

             for (const n of neighbors) {
                if (n.x >= 0 && n.x < GRID_SIZE && n.y >= 0 && n.y < GRID_SIZE) {
                   const key = `${n.x},${n.y}`;
                   if (!occupiedCoords.has(key)) {
                      const nextSteps = cur.steps + 1;
                      if (!visitedTiles.has(key) || (visitedTiles.get(key) ?? 99) > nextSteps) {
                         visitedTiles.set(key, nextSteps);
                         queue.push({ x: n.x, y: n.y, steps: nextSteps });
                         reachableTiles.push({ x: n.x, y: n.y, steps: nextSteps });
                      }
                   }
                }
             }
          }

          // Avaliar cada celula alcancavel para escolher o melhor posicionamento tatico
          let bestCand = { x: activeUnit.x, y: activeUnit.y, steps: 0 };
          let bestTileScore = -99999;

          for (const cand of reachableTiles) {
             const candElev = elevations[cand.y]?.[cand.x] || 0;
             let candScore = 0;

             // Bonus de terreno elevado (30 por cento de defesa contra ataques de terreno mais baixo)
             if (candElev > currentElev) {
                candScore += (isBossOrMini ? 65 : 45) * (candElev - currentElev);
             } else if (candElev < currentElev) {
                candScore -= 25; // Evitar descer para terreno desvantajoso sem necessidade
             }

             // Avaliar os herois alcancaveis a partir desta celula
             let bestHeroScoreFromCand = -9999;
             let anyHeroInReach = false;

             for (const p of alivePlayers) {
                const dist = getDistance(cand.x, cand.y, p.x, p.y);
                if (dist <= weaponRange) {
                   anyHeroInReach = true;
                   const sc = scorePlayer(p, cand.x, cand.y);
                   if (sc > bestHeroScoreFromCand) {
                      bestHeroScoreFromCand = sc;
                   }
                }
             }

             if (anyHeroInReach) {
                candScore += 50 + bestHeroScoreFromCand;
                // Para arqueiros ou magos, manter distancia segura sem ficar corpo a corpo
                if (weaponRange >= 2) {
                   const closestDist = Math.min(...alivePlayers.map(p => getDistance(cand.x, cand.y, p.x, p.y)));
                   if (closestDist === weaponRange) candScore += 25;
                   if (closestDist === 1) candScore -= 30; // Evitar ficar colado no guerreiro
                }
             } else {
                // Se nao alcanca ninguem, priorizar aproximacao segura do alvo ideal
                const distToTarget = getDistance(cand.x, cand.y, bestPlayer.x, bestPlayer.y);
                candScore -= distToTarget * 8;
             }

             // Pequena penalidade por passos para evitar mover a toa se a posicao atual ja for boa
             candScore -= cand.steps * 2;

             if (candScore > bestTileScore) {
                bestTileScore = candScore;
                bestCand = cand;
             }
          }

          let curX = bestCand.x;
          let curY = bestCand.y;
          const stepsTaken = bestCand.steps;

          if (stepsTaken > 0 && (curX !== activeUnit.x || curY !== activeUnit.y)) {
             setUnits(prev => {
                const updated = prev.map(u => u.id === activeUnit.id ? { ...u, x: curX, y: curY, hasMoved: true } : u);
                unitsRef.current = updated;
                return updated;
             });

             const newElev = elevations[curY]?.[curX] || 0;
             if (newElev > currentElev) {
                showActionText(`${activeUnit.name || 'Inimigo'} subiu para terreno alto para obter vantagem.`);
             } else {
                showActionText(`${activeUnit.name || 'Inimigo'} avancou com postura tatica.`);
             }

             focusOnGrid(curX, curY, 1.08);
             // Interval after move scaled with combat speed
             await new Promise(r => setTimeout(r, Math.max(20, Math.round(1200 / speedMultiplier))));
             if (isCancelled) return;
          }

          // Check for Boss / Mini-Boss Signature Action (Only when specialMeter reaches 100%)
          if (isBossOrMini) {
             const inc = Math.floor(Math.random() * 11) + 15; // 15% to 25% charge per turn
             setUnits(prev => {
               const updated = prev.map(u => u.id === activeUnit.id ? { ...u, specialMeter: Math.min(100, (u.specialMeter || 0) + inc) } : u);
               unitsRef.current = updated;
               return updated;
             });
          }

          const currentBossUnitUpdated = unitsRef.current.find(u => u.id === activeUnit.id) || activeUnit;
          const isEnemySilenced = currentBossUnitUpdated.debuffs?.some(d => d.type === 'silence');
          const hasFullMeter = isBossOrMini ? (currentBossUnitUpdated.specialMeter || 0) >= 100 : false;
          const bossPlan = (isBossOrMini && hasFullMeter && !isEnemySilenced) ? getBossSpecialMove(currentBossUnitUpdated, chaosPhaseRef.current) : null;

          if (bossPlan) {
             setUnits(prev => {
               const updated = prev.map(u => u.id === activeUnit.id ? { ...u, specialMeter: 0 } : u);
               unitsRef.current = updated;
               return updated;
             });
          }

          if (bossPlan && bossPlan.isAoE) {
             // Beat 1: Telegraph Boss AoE
             focusOnGrid(Math.floor(GRID_SIZE / 2), Math.floor(GRID_SIZE / 2), 0.95);
             soundFX.playMagicCast('Ataque');
             showActionText(`${activeUnit.name || 'Chefe'} ${bossPlan.announcement}`);
             await new Promise(r => setTimeout(r, Math.max(20, Math.round(TELEGRAPH_PAUSE_MS / speedMultiplier))));
             if (isCancelled) return;

             // Beat 2: Strike / Spell Visual Animation across targets
             soundFX.playBossSpecial(bossPlan.magicKind, bossPlan.moveName);
             triggerBossCameraShake(Math.round(1800 / speedMultiplier), 14);
             const aoeStrikeEffects: typeof visualEffects = [];
             unitsRef.current.forEach(u => {
               if (u.isPlayer && u.stats.hp > 0) {
                 aoeStrikeEffects.push({
                   id: generateUniqueEffectId(),
                   unitId: u.id,
                   type: 'magic',
                   x: u.x,
                   y: u.y,
                   magicKind: bossPlan.magicKind
                 });
               }
             });
             setVisualEffects(prev => [...prev, ...aoeStrikeEffects]);
             scaledTimeout(() => setVisualEffects(prev => prev.filter(v => !aoeStrikeEffects.some(se => se.id === v.id))), 1400);
             await new Promise(r => setTimeout(r, Math.max(20, Math.round(STRIKE_ANIM_PAUSE_MS / speedMultiplier))));
             if (isCancelled) return;

             // Beat 3: Damage Animation & Resolution
             let anyShieldBlocked = false;
             let anyDamageDealt = false;
             const aoeDamageEffects: typeof visualEffects = [];
             const isBossMagicAoE = isMagicAttackUnit(activeUnit, bossPlan.moveName);
             const attackerAtk = isBossMagicAoE ? getMagicalPower(activeUnit) : getPhysicalPower(activeUnit);
             const isBossBlind = (activeUnit.debuffs || []).some(d => d.type === 'blind');

             let nextUnits: CombatUnit[] = [];
             setUnits(prev => {
                nextUnits = prev.map(u => {
                   if (u.isPlayer && u.stats.hp > 0) {
                      const hasShield = (u.debuffs || []).some(d => d.type === 'shield' && d.duration > 0);
                      const isBlindMiss = isBossBlind && Math.random() < 0.40;
                      const targetElev = elevations[u.y]?.[u.x] || 0;
                      const attackerElev = elevations[curY]?.[curX] || 0;
                      const isHighGround = targetElev > attackerElev && targetElev > 0;
                      const isBlocked = !isBlindMiss && isBossMagicAoE && (u.stats.mBlock || 0) > 0 && Math.random() * 100 < (u.stats.mBlock || 0);
                      const isEquipShieldBlocked = !isBlindMiss && !isBossMagicAoE && !hasShield && doesUnitBlockPhysicalWithShield(u);
                      const defVal = isBossMagicAoE ? (u.stats.magDef || u.stats.def || 10) : (u.stats.def || 10);
                      const defMit = Math.round(defVal * 0.45);
                      const calculatedDmg = Math.round((attackerAtk * 1.25 * bossPlan.dmgMult) - defMit);
                      const minFloor = Math.max(5, Math.round(attackerAtk * 0.40 * bossPlan.dmgMult));
                      let rawDamage = Math.max(minFloor, calculatedDmg);
                      if (isBlocked) rawDamage = Math.max(2, Math.round(rawDamage * 0.45));
                      if (isEquipShieldBlocked) rawDamage = Math.max(2, Math.round(rawDamage * 0.65));
                      const preShieldDamage = isBlindMiss ? 0 : (isHighGround ? Math.max(2, Math.round(rawDamage * 0.70)) : rawDamage);
                      const damage = isBlindMiss ? 0 : hasShield ? Math.max(1, Math.round(preShieldDamage * 0.35)) : preShieldDamage;

                      if (hasShield && !isBlindMiss) anyShieldBlocked = true;
                      if (damage > 0) anyDamageDealt = true;

                      const newHp = Math.max(0, u.stats.hp - damage);
                      const nextStats = { ...u.stats };
                      let updatedDebuffs = [...(u.debuffs || [])];
                      if (damage > 0 && updatedDebuffs.some(d => d.type === 'sleep')) {
                         updatedDebuffs = updatedDebuffs.filter(d => d.type !== 'sleep');
                      }
                      if (bossPlan.debuffType && !isBlindMiss && newHp > 0) {
                         if (bossPlan.debuffType === 'slow') {
                            const prevSlow = updatedDebuffs.find(d => d.type === 'slow');
                            const baseVel = (nextStats.vel || 10) + (prevSlow?.value ?? 0);
                            const baseMov = (nextStats.mov || 3) + (prevSlow?.extraValue ?? 0);
                            const velLoss = Math.max(2, Math.min(baseVel - 2, Math.round(baseVel * 0.30)));
                            const movLoss = baseMov > 1 ? 1 : 0;
                            nextStats.vel = Math.max(2, baseVel - velLoss);
                            nextStats.mov = Math.max(1, baseMov - movLoss);
                            updatedDebuffs = [...updatedDebuffs.filter(d => d.type !== 'slow'), { type: 'slow', duration: 3, value: velLoss, extraValue: movLoss }];
                         } else if (bossPlan.debuffType === 'break_def') {
                            const prevBreak = updatedDebuffs.find(d => d.type === 'break_def');
                            const baseDef = (nextStats.def || 10) + (prevBreak?.value ?? 0);
                            const defLoss = Math.max(2, Math.min(baseDef - 1, Math.round(baseDef * 0.25)));
                            nextStats.def = Math.max(1, baseDef - defLoss);
                            updatedDebuffs = [...updatedDebuffs.filter(d => d.type !== 'break_def'), { type: 'break_def', duration: 3, value: defLoss }];
                         } else {
                            const dur = bossPlan.debuffType === 'freeze' ? 2 : 3;
                            updatedDebuffs = [...updatedDebuffs.filter(d => d.type !== bossPlan.debuffType), { type: bossPlan.debuffType, duration: dur }];
                         }
                      }

                      aoeDamageEffects.push({
                         id: generateUniqueEffectId(),
                         unitId: u.id,
                         type: 'hit',
                         value: isBlindMiss ? 'ERROU!' : hasShield ? `-${damage} ESCUDO!` : isBlocked ? `-${damage} BLOQ!` : `-${damage}`,
                         x: u.x,
                         y: u.y
                      });
                      if (is3D && !isBlindMiss) {
                         aoeDamageEffects.push({
                            id: generateUniqueEffectId(),
                            unitId: u.id,
                            type: 'shockwave',
                            x: u.x,
                            y: u.y
                         });
                      }

                      const maxSpCap = getHeroMaxSp(u);
                      return {
                         ...u,
                         stats: {
                            ...nextStats,
                            hp: newHp,
                            sp: (newHp > 0 && maxSpCap > 0) ? Math.min(maxSpCap, (u.stats.sp || 0) + 3) : 0,
                            maxSp: maxSpCap
                         },
                         debuffs: updatedDebuffs
                      };
                   }
                   return u;
                });
                unitsRef.current = nextUnits;
                return nextUnits;
             });

             if (anyDamageDealt) {
                soundFX.playExplosion();
             }
             if (anyShieldBlocked) {
                showActionText(`Escudo reduziu o dano de ${bossPlan.moveName} em 65 por cento!`);
             }

             setVisualEffects(prev => [...prev, ...aoeDamageEffects]);
             scaledTimeout(() => setVisualEffects(prev => prev.filter(v => !aoeDamageEffects.some(ae => ae.id === v.id))), 1400);

             await new Promise(r => setTimeout(r, Math.max(20, Math.round(DAMAGE_SETTLE_MS / speedMultiplier))));
             if (isCancelled) return;

             // No golpe em area do chefe, toda a equipe foi alvejada de forma ampla
             enemyTargetMemoryRef.current.set(activeUnit.id, { lastHeroId: undefined, repeatCount: 0 });

             setIsActionBusy(false);
             resetActionZoom();

             if (checkWinCondition(nextUnits)) {
                return;
             }
             nextTurn();
             return;
          }

          // Reavaliar alvos alcancaveis a partir da posicao final (curX, curY)
          const maxReach = isBossOrMini ? Math.max(weaponRange, 2) : weaponRange;
          const reachableHeroesAtEnd = alivePlayers.filter(p => getDistance(curX, curY, p.x, p.y) <= maxReach);

          if (reachableHeroesAtEnd.length > 0) {
             // Escolher o heroi com melhor pontuacao tatica alcancavel nesta celula
             let targetPlayer = reachableHeroesAtEnd[0];
             let bestFinalScore = -9999;
             for (const p of reachableHeroesAtEnd) {
                const sc = scorePlayer(p, curX, curY);
                if (sc > bestFinalScore) {
                   bestFinalScore = sc;
                   targetPlayer = p;
                }
             }

             if (targetPlayer.id !== bestPlayer.id) {
                showActionText(`${activeUnit.name || 'Inimigo'} adaptou a tatica e mirou em ${targetPlayer.name || 'Heroi'}!`);
             }

             focusBetweenUnits(curX, curY, targetPlayer.x, targetPlayer.y, 1.10);

             const isSpecial = isBossOrMini || Math.random() < 0.45;
             let specialName = bossPlan ? bossPlan.moveName : '';
             let dmgMult = bossPlan ? bossPlan.dmgMult : 1.0;
             let debuffType: string | null = bossPlan ? (bossPlan.debuffType || null) : null;

             if (!bossPlan && isSpecial) {
                if (eType === 'orc') {
                   specialName = 'Golpe Demolidor';
                   dmgMult = 1.35;
                } else if (eType === 'goblin') {
                   specialName = 'Disparo Envenenado';
                   dmgMult = 1.20;
                   debuffType = 'poison';
                } else if (eType === 'bandido') {
                   specialName = 'Golpe Traicoeiro';
                   dmgMult = 1.25;
                   debuffType = 'poison';
                } else if (eType === 'elemental') {
                   specialName = 'Rajada Gelida';
                   dmgMult = 1.25;
                   debuffType = 'freeze';
                } else if (eType === 'slime') {
                   specialName = 'Ataque Viscoso';
                   dmgMult = 1.15;
                   debuffType = 'poison';
                } else if (eType === 'cavaleiro_renegado') {
                   specialName = 'Investida Profana';
                   dmgMult = 1.30;
                   debuffType = 'break_def';
                } else if (eType === 'mago_arcano' || eType === 'mago_afogado') {
                   specialName = 'Raio de Energia Arcana';
                   dmgMult = 1.35;
                } else if (eType === 'esqueleto' || eType === 'esqueleto_guerreiro') {
                   specialName = 'Corte Espectral';
                   dmgMult = 1.25;
                } else if (eType === 'fantasma' || eType === 'fantasma_penitente') {
                   specialName = 'Sopro Assombrado';
                   dmgMult = 1.25;
                   debuffType = 'blind';
                } else if (eType === 'golem_pedra') {
                   specialName = 'Impacto Rochoso';
                   dmgMult = 1.35;
                } else if (eType === 'escorpiao' || eType === 'escorpiao_venenoso') {
                   specialName = 'Ferroada Toxica';
                   dmgMult = 1.20;
                   debuffType = 'poison';
                } else if (eType === 'salamandra') {
                   specialName = 'Chama Rastejante';
                   dmgMult = 1.30;
                   debuffType = 'burn';
                } else if (eType === 'quimera') {
                   specialName = 'Mordida Tripla';
                   dmgMult = 1.40;
                   debuffType = 'poison';
                } else if (eType === 'demonio_vazio' || eType === 'demonio_chamas') {
                   specialName = 'Garras do Caos';
                   dmgMult = 1.40;
                   debuffType = 'break_def';
                } else if (eType === 'cavaleiro_apocalipse') {
                   specialName = 'Lamina do Julgamento';
                   dmgMult = 1.45;
                }
             }

             // Beat 1: Telegraph Pause so player knows what is about to happen
             if (bossPlan) {
                soundFX.playMagicCast('Ataque');
             } else {
                soundFX.playCursor();
             }
             if (specialName) {
                showActionText(`${activeUnit.name || 'Inimigo'} prepara ${specialName} contra ${targetPlayer.name || 'Heroi'}!`);
             } else if (activeUnit.weapon?.name) {
                showActionText(`${activeUnit.name || 'Inimigo'} prepara golpe com ${activeUnit.weapon.name} em ${targetPlayer.name || 'Heroi'}!`);
             } else {
                showActionText(`${activeUnit.name || 'Inimigo'} prepara ataque contra ${targetPlayer.name || 'Heroi'}!`);
             }
             await new Promise(r => setTimeout(r, Math.max(20, Math.round(TELEGRAPH_PAUSE_MS / speedMultiplier))));
             if (isCancelled) return;

             // Beat 2: Strike Animation before damage
             if (bossPlan || specialName) {
                soundFX.playBossSpecial(bossPlan?.magicKind || debuffType || specialName, bossPlan?.moveName || specialName);
             } else {
                soundFX.playAttack();
             }
             const effAttId = generateUniqueEffectId();
             const attKind: 'melee' | 'ranged' | 'magic' =
               activeUnit.weapon?.type === 'ranged'
                 ? 'ranged'
                 : isMagicAttackUnit(activeUnit, specialName || bossPlan?.moveName)
                   ? 'magic'
                   : 'melee';
             const strikeEffects: typeof visualEffects = [
               { id: effAttId, unitId: targetPlayer.id, type: 'attack', startX: curX, startY: curY, attackKind: attKind, magicKind: specialName || debuffType || undefined, x: targetPlayer.x, y: targetPlayer.y }
             ];
             if (specialName || debuffType) {
               strikeEffects.push({
                 id: generateUniqueEffectId(),
                 unitId: targetPlayer.id,
                 type: 'magic',
                 x: targetPlayer.x,
                 y: targetPlayer.y,
                 magicKind: specialName || debuffType || 'Arcano'
               });
             }
             setVisualEffects(prev => [...prev, ...strikeEffects]);
             scaledTimeout(() => setVisualEffects(prev => prev.filter(v => !strikeEffects.some(se => se.id === v.id))), 1000);

             await new Promise(r => setTimeout(r, Math.max(20, Math.round(STRIKE_ANIM_PAUSE_MS / speedMultiplier))));
             if (isCancelled) return;

             // Beat 3: Damage Animation & Resolution
             const targetElev = elevations[targetPlayer.y]?.[targetPlayer.x] || 0;
             const attackerElev = elevations[curY]?.[curX] || 0;
             const isHighGround = targetElev > attackerElev && targetElev > 0;

             const isEnemyBlind = activeUnit.debuffs?.some(d => d.type === 'blind');
             const isBlindMiss = isEnemyBlind && Math.random() < 0.40;
             const isMagicAttack = isMagicAttackUnit(activeUnit, specialName || bossPlan?.moveName);
             const isEvadedByPlayer = !isBlindMiss && !isMagicAttack && doesUnitEvadeAttack(targetPlayer);
             const isEnemyMiss = isBlindMiss || isEvadedByPlayer;

             const weaponEffect = activeUnit.weapon?.effect;
             const weaponProc = (!isEnemyMiss && weaponEffect && Math.random() < 0.35) ? weaponEffect : null;
             const appliedDebuff = debuffType || weaponProc;

             const isTargetShielded = !isEnemyMiss && (targetPlayer.debuffs || []).some(d => d.type === 'shield' && d.duration > 0);
             const isEquipShieldBlocked = !isEnemyMiss && !isMagicAttack && !isTargetShielded && doesUnitBlockPhysicalWithShield(targetPlayer);
             const isBlocked = !isEnemyMiss && isMagicAttack && (targetPlayer.stats.mBlock || 0) > 0 && Math.random() * 100 < (targetPlayer.stats.mBlock || 0);
             const attackerAtk = isMagicAttack ? getMagicalPower(activeUnit) : getPhysicalPower(activeUnit);
             const defVal = isMagicAttack ? (targetPlayer.stats.magDef || targetPlayer.stats.def || 10) : (targetPlayer.stats.def || 10);
             const defMit = Math.round(defVal * 0.50);
             const calculatedDmg = Math.round((attackerAtk * 1.20 * dmgMult) - defMit);
             const minFloor = Math.max(4, Math.round(attackerAtk * 0.35 * dmgMult));
             let rawDamage = isEnemyMiss ? 0 : Math.max(minFloor, calculatedDmg);
             if (isBlocked) {
                rawDamage = Math.max(2, Math.round(rawDamage * 0.45));
             } else if (isEquipShieldBlocked) {
                rawDamage = Math.max(2, Math.round(rawDamage * 0.65));
             }
             const preShieldDamage = isEnemyMiss ? 0 : (isHighGround ? Math.max(2, Math.round(rawDamage * 0.70)) : rawDamage);
             const damage = isEnemyMiss ? 0 : isTargetShielded ? Math.max(1, Math.round(preShieldDamage * 0.35)) : preShieldDamage;

             if (isBlindMiss) {
                soundFX.playCancel();
                showActionText(`${activeUnit.name || 'Inimigo'} atacou mas errou o golpe devido a Cegueira!`);
             } else if (isEvadedByPlayer) {
                soundFX.playCancel();
                showActionText(`${targetPlayer.name || 'Heroi'} esquivou do golpe!`);
             } else {
                soundFX.playHit();
                triggerCameraShake(7);
                if (isTargetShielded) {
                   showActionText(`${targetPlayer.name || 'Heroi'} reduziu o dano em 65 por cento com Escudo e sofreu ${damage} de dano!`);
                } else if (isBlocked) {
                   showActionText(`${activeUnit.name || 'Inimigo'} causou ${damage} de dano em ${targetPlayer.name || 'Heroi'} - Bloqueio Magico!`);
                } else if (isEquipShieldBlocked) {
                   const shName = targetPlayer.equipment?.lHand?.name || targetPlayer.shield?.name || 'Escudo';
                   showActionText(`${targetPlayer.name || 'Heroi'} aparou parte do ataque com ${shName} e sofreu ${damage} de dano!`);
                } else if (isHighGround) {
                   showActionText(`${activeUnit.name || 'Inimigo'} causou ${damage} de dano em ${targetPlayer.name || 'Heroi'} em Terreno Alto!`);
                } else if (specialName) {
                   showActionText(`${specialName} causou ${damage} de dano em ${targetPlayer.name || 'Heroi'}!`);
                } else {
                   showActionText(`${activeUnit.name || 'Inimigo'} causou ${damage} de dano em ${targetPlayer.name || 'Heroi'}!`);
                }
             }

             const effHitId = generateUniqueEffectId();
             const dmgEffects: typeof visualEffects = [
               { id: effHitId, unitId: targetPlayer.id, type: 'hit', value: isBlindMiss ? 'ERROU!' : isEvadedByPlayer ? 'ESQUIVOU!' : isTargetShielded ? `-${damage} ESCUDO!` : (isBlocked || isEquipShieldBlocked) ? `-${damage} BLOQ!` : `-${damage}`, x: targetPlayer.x, y: targetPlayer.y }
             ];

             if (is3D && !isEnemyMiss) {
               dmgEffects.push({
                 id: generateUniqueEffectId(),
                 unitId: targetPlayer.id,
                 type: 'shockwave',
                 x: targetPlayer.x,
                 y: targetPlayer.y
               });
             }

             setVisualEffects(prev => [...prev, ...dmgEffects]);

             let nextUnits: CombatUnit[] = [];
             setUnits(prev => {
                nextUnits = prev.map(u => {
                   if (u.id === targetPlayer.id) {
                      const newHp = Math.max(0, u.stats.hp - damage);
                      const nextStats = { ...u.stats };
                      let updatedDebuffs = [...(u.debuffs || [])];
                      if (appliedDebuff && !isEnemyMiss && newHp > 0) {
                        if (appliedDebuff === 'slow') {
                          const prevSlow = updatedDebuffs.find(d => d.type === 'slow');
                          const baseVel = (nextStats.vel || 10) + (prevSlow?.value ?? 0);
                          const baseMov = (nextStats.mov || 3) + (prevSlow?.extraValue ?? 0);
                          const velLoss = Math.max(2, Math.min(baseVel - 2, Math.round(baseVel * 0.30)));
                          const movLoss = baseMov > 1 ? 1 : 0;
                          nextStats.vel = Math.max(2, baseVel - velLoss);
                          nextStats.mov = Math.max(1, baseMov - movLoss);
                          updatedDebuffs = [...updatedDebuffs.filter(d => d.type !== 'slow'), { type: 'slow', duration: 3, value: velLoss, extraValue: movLoss }];
                        } else if (appliedDebuff === 'break_def') {
                          const prevBreak = updatedDebuffs.find(d => d.type === 'break_def');
                          const baseDef = (nextStats.def || 10) + (prevBreak?.value ?? 0);
                          const defLoss = Math.max(2, Math.min(baseDef - 1, Math.round(baseDef * 0.25)));
                          nextStats.def = Math.max(1, baseDef - defLoss);
                          updatedDebuffs = [...updatedDebuffs.filter(d => d.type !== 'break_def'), { type: 'break_def', duration: 3, value: defLoss }];
                        } else {
                          const dur = appliedDebuff === 'freeze' ? 2 : 3;
                          updatedDebuffs = [...updatedDebuffs.filter(d => d.type !== appliedDebuff), { type: appliedDebuff, duration: dur }];
                        }
                      }
                      if (appliedDebuff === 'break_def' && !isEnemyMiss) {
                         showActionText(`${u.name || 'Heroi'} teve a armadura rachada pelo impacto!`);
                      } else if (appliedDebuff && !debuffType && !isEnemyMiss) {
                         showActionText(`${activeUnit.name || 'Inimigo'} aplicou efeito com sua arma!`);
                      }
                      if (updatedDebuffs.some(d => d.type === 'sleep') && damage > 0) {
                         updatedDebuffs = updatedDebuffs.filter(d => d.type !== 'sleep');
                         showActionText(`${u.name || 'Heroi'} acordou do sono com o impacto do golpe!`);
                      }
                      const maxSpCap = getHeroMaxSp(u);
                      return { ...u, stats: { ...nextStats, hp: newHp, sp: (newHp > 0 && maxSpCap > 0) ? Math.min(maxSpCap, (u.stats.sp || 0) + 4) : 0, maxSp: maxSpCap }, debuffs: updatedDebuffs };
                   }
                   return u;
                });
                unitsRef.current = nextUnits;
                return nextUnits;
             });

             // Atualizar memoria tatica para evitar hiperfoco no mesmo heroi em turnos futuros
             const prevMem = enemyTargetMemoryRef.current.get(activeUnit.id);
             const isSameHero = prevMem?.lastHeroId === targetPlayer.id;
             enemyTargetMemoryRef.current.set(activeUnit.id, {
                lastHeroId: targetPlayer.id,
                repeatCount: isSameHero ? (prevMem.repeatCount + 1) : 1
             });
             recentTeamTargetsRef.current.push(targetPlayer.id);
             if (recentTeamTargetsRef.current.length > 6) {
                recentTeamTargetsRef.current.shift();
             }

             scaledTimeout(() => setVisualEffects(prev => prev.filter(v => !dmgEffects.some(ae => ae.id === v.id))), 1200);

             await new Promise(r => setTimeout(r, Math.max(20, Math.round(DAMAGE_SETTLE_MS / speedMultiplier))));
             if (isCancelled) return;

             setIsActionBusy(false);
             resetActionZoom();

             if (checkWinCondition(nextUnits)) {
                return;
             }
          } else {
             // Interval if no attack
             showActionText(`${activeUnit.name || 'Inimigo'} encerrou seu movimento.`);
             await new Promise(r => setTimeout(r, Math.max(20, Math.round(1000 / speedMultiplier))));
             setIsActionBusy(false);
             resetActionZoom();
          }

          nextTurn();
       };

       runAi();
       return () => { isCancelled = true; };
    }
  }, [activeTurnToken, combatIntroStep, isTurnTransitioning]);

  // Safety check: if player unit is dead at turn start, advance immediately
  useEffect(() => {
    const liveUnit = unitsRef.current.find(u => u.id === activeUnitId) || activeUnit;
    if (!isTurnTransitioning && liveUnit && liveUnit.isPlayer && liveUnit.stats.hp <= 0 && debuffKilledUnitIdRef.current !== activeUnitId) {
      nextTurn();
    }
  }, [activeUnit, activeTurnToken, isTurnTransitioning]);


  // Mouse Drag Camera Handlers
  

    
  const renderEffects = () => {
    if (is3D) {
      return null;
    }

    return visualEffects.map((eff, effIdx) => {
      const effectKey = `vfx_${eff.id}_${effIdx}`;

      if (eff.type === 'hit') {
        const valStr = String(eff.value || '');
        return (
          <div
            key={effectKey}
            className="absolute pointer-events-none z-[9999]"
            style={{
              left: 8 + eff.x * 56,
              top: 8 + eff.y * 56,
              width: 56,
              height: 56,
            }}
          >
            <FF6DamagePopup
              value={valStr}
              is3D={false}
              billboardTransform="none"
            />
          </div>
        );
      }

      if (eff.type === 'attack' && eff.startX !== undefined && eff.startY !== undefined) {
        const isMelee = eff.attackKind !== 'ranged' && eff.attackKind !== 'magic';

        if (isMelee) {
          return (
            <div
              key={effectKey}
              className="absolute pointer-events-none z-[160]"
              style={{
                left: 8 + eff.x * 56,
                top: 8 + eff.y * 56,
                width: 56,
                height: 56,
              }}
            >
              <motion.div
                initial={{ scale: 0.35, opacity: 0.95, rotate: -28 }}
                animate={{ scale: [0.35, 1.5, 1.15], opacity: [0.95, 1, 0], rotate: [-28, 12, 0] }}
                transition={{ duration: 0.36, ease: "easeOut" }}
                className="relative flex items-center justify-center w-full h-full"
              >
                <svg viewBox="0 0 32 32" className="w-14 h-14" style={{ imageRendering: 'pixelated' }}>
                  <path d="M4 28 C8 12 18 5 29 3 C21 10 14 18 9 28 Z" fill="#fef08a" stroke="#090d16" strokeWidth="1.2" />
                  <path d="M3 6 C14 9 22 18 28 28 C19 22 11 15 4 9 Z" fill="#fb923c" stroke="#090d16" strokeWidth="1" />
                  <circle cx="16" cy="16" r="3" fill="#ffffff" />
                  <rect x="24" y="6" width="2" height="2" fill="#ffffff" />
                  <rect x="6" y="22" width="2" height="2" fill="#facc15" />
                </svg>
              </motion.div>
            </div>
          );
        }

        const flightAngle = Math.atan2(eff.y - eff.startY, eff.x - eff.startX) * (180 / Math.PI);
        return (
          <div key={effectKey} className="absolute inset-0 pointer-events-none z-[160]">
            <motion.div
              initial={{
                left: 8 + eff.startX * 56,
                top: 8 + eff.startY * 56,
                scale: 0.75,
              }}
              animate={{
                left: 8 + eff.x * 56,
                top: 8 + eff.y * 56,
                scale: [0.75, 1.4, 1.15],
              }}
              transition={{ duration: 0.28, ease: "easeInOut" }}
              className="absolute pointer-events-none flex items-center justify-center"
              style={{ width: 56, height: 56 }}
            >
              <div className="relative flex items-center justify-center">
                {eff.attackKind === 'ranged' ? (
                  eff.magicKind?.toLowerCase().includes('submetralhadora') || eff.magicKind?.toLowerCase().includes('rajada') ? (
                    <svg viewBox="0 0 32 32" className="w-12 h-12" style={{ transform: `rotate(${flightAngle}deg)`, imageRendering: 'pixelated' }}>
                      <rect x="4" y="10" width="14" height="3" fill="#38bdf8" stroke="#090d16" strokeWidth="0.9" />
                      <rect x="12" y="18" width="14" height="3" fill="#facc15" stroke="#090d16" strokeWidth="0.9" />
                      <polygon points="22,11.5 17,9 17,14" fill="#ffffff" />
                      <polygon points="29,19.5 24,17 24,22" fill="#ffffff" />
                    </svg>
                  ) : eff.magicKind?.toLowerCase().includes('rifle') || eff.magicKind?.toLowerCase().includes('drone') ? (
                    <svg viewBox="0 0 32 32" className="w-12 h-12" style={{ transform: `rotate(${flightAngle}deg)`, imageRendering: 'pixelated' }}>
                      <rect x="4" y="14" width="19" height="4" fill="#38bdf8" stroke="#090d16" strokeWidth="1" />
                      <rect x="16" y="15" width="9" height="2" fill="#e0f2fe" />
                      <polygon points="29,16 21,11 21,21" fill="#ffffff" stroke="#090d16" strokeWidth="0.9" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 32 32" className="w-12 h-12" style={{ transform: `rotate(${flightAngle}deg)`, imageRendering: 'pixelated' }}>
                      <rect x="3" y="14.5" width="20" height="3" fill="#facc15" stroke="#090d16" strokeWidth="1" />
                      <polygon points="29,16 20,10 20,22" fill="#e2e8f0" stroke="#090d16" strokeWidth="1" />
                      <polygon points="2,12 7,16 2,20" fill="#ef4444" stroke="#090d16" strokeWidth="0.9" />
                    </svg>
                  )
                ) : (
                  <svg viewBox="0 0 32 32" className="w-12 h-12 text-cyan-300 animate-spin" style={{ imageRendering: 'pixelated' }}>
                    <polygon points="16,2 19,12 30,16 19,20 16,30 13,20 2,16 13,12" fill="#38bdf8" stroke="#090d16" strokeWidth="1.2" />
                    <circle cx="16" cy="16" r="3.5" fill="#ffffff" />
                  </svg>
                )}
              </div>
            </motion.div>
          </div>
        );
      }

      if (eff.type === 'smoke_puff') {
        return (
          <div
            key={effectKey}
            className="absolute pointer-events-none flex items-center justify-center z-[180]"
            style={{
              left: 8 + eff.x * 56,
              top: 8 + eff.y * 56,
              width: 56,
              height: 56,
            }}
          >
            <div className="relative w-full h-full flex items-center justify-center">
              {[
                { x: 15, y: -14, scale: 1.2, delay: 0 },
                { x: 11, y: -26, scale: 1.4, delay: 0.04 },
                { x: -11, y: -26, scale: 1.4, delay: 0.06 },
                { x: -16, y: -13, scale: 1.3, delay: 0.02 },
                { x: 0, y: -30, scale: 1.3, delay: 0.08 },
              ].map((sp, sIdx) => (
                <motion.div
                  key={`smoke_p_${sIdx}`}
                  initial={{ x: 0, y: 0, scale: 0.35, opacity: 0.92 }}
                  animate={{
                    x: sp.x,
                    y: sp.y,
                    scale: [0.35, sp.scale, sp.scale * 1.25],
                    opacity: [0.92, 0.72, 0],
                  }}
                  transition={{ duration: 0.7, delay: sp.delay, ease: "easeOut" }}
                  className="absolute rounded-full border border-zinc-300/60 bg-zinc-200/85 pointer-events-none"
                  style={{ width: '20px', height: '20px', willChange: 'transform, opacity' }}
                />
              ))}
              <motion.div
                initial={{ scale: 0.4, opacity: 0.95 }}
                animate={{ scale: [0.4, 1.7, 2.0], opacity: [0.95, 0.5, 0] }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                className="w-10 h-10 rounded-full bg-white/85"
                style={{ willChange: 'transform, opacity' }}
              />
            </div>
          </div>
        );
      }

      if (eff.type === 'shockwave') {
        return (
          <div
            key={effectKey}
            className="absolute pointer-events-none flex items-center justify-center z-[130]"
            style={{
              left: 8 + eff.x * 56,
              top: 8 + eff.y * 56,
              width: 56,
              height: 56,
            }}
          >
            <motion.div
              initial={{ scale: 0.3, opacity: 0.9 }}
              animate={{ scale: [0.3, 1.8, 2.2], opacity: [0.9, 0.4, 0] }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="w-14 h-14 rounded-full border-2 border-amber-300 bg-amber-400/20"
            />
          </div>
        );
      }

      return (
        <div
          key={effectKey}
          className="absolute pointer-events-none flex items-center justify-center z-[150]"
          style={{
            left: 8 + eff.x * 56,
            top: 8 + eff.y * 56,
            width: 56,
            height: 56,
          }}
        >
          {eff.type === 'magic' && (
            <MagicVisualEffect
              magicKind={eff.magicKind}
              is3D={false}
              billboardTransform="none"
            />
          )}

          {eff.type === 'heal' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.6, y: 15 }}
              animate={{ opacity: [0, 1, 1, 0], scale: 1.4, y: -35 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="flex flex-col items-center justify-center"
            >
              <div className="w-12 h-12 relative flex items-center justify-center rounded-full bg-emerald-400/20 border border-emerald-300/60">
                <svg viewBox="0 0 24 24" className="w-9 h-9 text-emerald-400" fill="currentColor">
                  <rect x="9" y="2" width="6" height="20" rx="1" stroke="#064e3b" strokeWidth="1" />
                  <rect x="2" y="9" width="20" height="6" rx="1" stroke="#064e3b" strokeWidth="1" />
                </svg>
              </div>
              {eff.value && (
                <span
                  className="text-green-300 font-black text-2xl tracking-wider -mt-2"
                  style={{ textShadow: '0 2px 3px #000, -1px -1px 0 #000, 1px -1px 0 #000' }}
                >
                  {eff.value}
                </span>
              )}
            </motion.div>
          )}
        </div>
      );
    });
  };

  return (
    <div className="absolute inset-0 bg-slate-950 z-50 flex flex-col font-sans text-slate-200 transition-colors duration-1000 overflow-hidden">
      {/* 3D Battlefield Area with Hardware 3D Perspective */}
      <div 
        ref={battlefieldContainerRef}
        className="flex-1 relative flex justify-center items-center overflow-hidden cursor-grab active:cursor-grabbing select-none"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onContextMenu={(e) => e.preventDefault()}
        onWheel={handleWheel}
        style={{
          background: biomeProfile.backdropGradient,
        }}
      >
        {/* 2D Illustrated Background or 3D Camera-Synced Skybox */}
        {is3D ? (
          <Combat3DSkybox
            sceneId={biomeProfile.sceneId}
            palette={biomeProfile.skyPalette}
            is3D={is3D}
            liveCameraRef={liveCameraRef}
            rotX={rotX}
            rotZ={rotZ}
            cameraX={cameraX}
            cameraY={cameraY}
            zoom={effectiveZoom}
          />
        ) : (
          <Combat2DBackdrop
            sceneId={biomeProfile.sceneId}
            palette={biomeProfile.skyPalette}
            cameraX={cameraX}
            cameraY={cameraY}
          />
        )}
        {/* Turn Order Queue Ribbon (FF6 Action Menu Style) */}
        {!isCombatDialogueActive && (
          <CombatTurnQueue
            turnQueue={turnQueue}
            unitByIdMap={unitByIdMap}
            bossFlagsById={bossFlagsById}
            isMainBossFn={isCombatBossUnit}
            activeTurnToken={activeTurnToken}
            activeUnitId={activeUnitId}
            nextUpcomingUnitId={nextUpcomingUnitId}
            isMobile={isMobile}
          />
        )}

        {/* Combat Action Log (Positioned at top comfortable area without large obstructing HUDs) */}
        {!isCombatDialogueActive && actionText && (
          <div className="absolute left-1/2 transform -translate-x-1/2 z-40 pointer-events-none max-w-[94vw] md:max-w-lg w-full flex justify-center top-14">
             <div className={`rounded-lg border-[3px] md:border-[4px] border-slate-200 text-white shadow-[inset_0_0_0_2px_#000,0_6px_12px_rgba(0,0,0,0.7)] animate-fade-in-down font-black uppercase tracking-wider text-center ${
               isMobile ? 'text-[22px] leading-[18px] px-3.5 py-2 max-w-[92vw]' : 'text-base md:text-xl px-4 py-2 tracking-widest'
             }`} style={{ background: 'linear-gradient(to bottom, #1e3a8a 0%, #000000 100%)' }}>
                {actionText.text}
             </div>
          </div>
        )}

        {/* Simplified Combat Dialogue Box (Blocks action until finished or skipped) */}
        {isCombatDialogueActive && (() => {
          const currentLine = introDialogueLines[combatIntroStep];
          if (!currentLine) return null;

          return (
            <div 
              id="combat_dialogue_box"
              className={`absolute left-1/2 transform -translate-x-1/2 z-50 pointer-events-auto max-w-xl md:max-w-2xl w-[94%] cursor-pointer select-none ${
                isMobile ? 'bottom-5' : 'bottom-16 md:bottom-20'
              }`}
              onClick={handleAdvanceIntro}
            >
              <div 
                className={`rounded-lg border-[3px] md:border-[4px] border-slate-200 shadow-[inset_0_0_0_2px_#000,0_12px_30px_rgba(0,0,0,0.95)] animate-fade-in-up font-mono flex flex-col ${
                  isMobile ? 'p-3.5 gap-2.5 max-h-[54dvh]' : 'p-4 md:p-5 gap-3'
                }`}
                style={{ background: 'linear-gradient(to bottom, #1d2794 0%, #151b70 45%, #0d1250 80%, #060930 100%)' }}
              >
                {/* Header: Speaker Name on left, single Skip button on right */}
                <div className="flex items-center justify-between border-b border-blue-400/40 pb-2 gap-2">
                  <div className={`font-black uppercase tracking-wider font-mono ${
                    isMobile ? 'text-[26px] leading-[22px]' : 'text-xl md:text-2xl'
                  } ${currentLine.isBoss ? 'text-red-400' : 'text-yellow-300'}`}>
                    {currentLine.speaker}
                  </div>

                  <button
                    id="combat_skip_dialogue_btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSkipIntro();
                    }}
                    className={`text-slate-100 hover:text-white rounded border border-slate-300 bg-black/60 hover:bg-white/20 uppercase font-black tracking-wider transition-colors cursor-pointer active:scale-95 ${
                      isMobile ? 'min-h-[44px] px-4 py-1.5 text-[22px] leading-[18px]' : 'min-h-[42px] px-3.5 py-1.5 text-sm'
                    }`}
                  >
                    Pular
                  </button>
                </div>

                {/* Phrase Text: Readable font size and clean line height */}
                <div className={`text-white font-mono font-black uppercase tracking-wide py-1 ${
                  isMobile ? 'text-[22px] leading-[20px]' : 'text-base sm:text-lg md:text-xl leading-relaxed'
                }`}>
                  {typedIntroText}
                </div>
              </div>
            </div>
          );
        })()}

        {/* Boss Defeat Full Screen Flash Pulses */}
        {bossDefeatState && bossDefeatState.flashColor !== 'none' && (
          <div 
            className={`fixed inset-0 pointer-events-none z-[300] transition-opacity duration-100 ${
              bossDefeatState.flashColor === 'white' ? 'bg-white/80' : bossDefeatState.flashColor === 'yellow' ? 'bg-amber-300/60' : 'bg-red-600/50'
            }`}
          />
        )}

        {/* Camera and View Controls (Compact Bar) */}
        {!isCombatDialogueActive && (
          <div
            className={`absolute z-50 flex items-center rounded border-2 border-slate-200 shadow-[inset_0_0_0_1px_#000,0_3px_6px_rgba(0,0,0,0.6)] font-mono uppercase font-black pointer-events-auto ${
              isMobile ? 'top-2 right-2 gap-1 p-1' : 'top-2.5 right-2.5 gap-1 p-1'
            }`}
            style={{ background: 'linear-gradient(to bottom, #1e3a8a 0%, #000000 100%)' }}
          >
            {/* Speed Multiplier: 1X / 2X */}
            <button
              onClick={toggleCombatSpeed}
              className={`rounded font-mono font-black transition-all border flex items-center justify-center hover:brightness-110 active:scale-95 ${
                isMobile ? 'min-h-[34px] px-2 text-[17px] leading-[15px]' : 'h-7 px-2 text-xs'
              } ${
                combatSpeed === '2x'
                  ? 'bg-amber-600 text-yellow-100 border-amber-300'
                  : 'bg-slate-800 text-slate-200 border-slate-400'
              }`}
              title="Velocidade da batalha: 1X ou 2X - TECLA Z"
            >
              {combatSpeed === '2x' ? '2X' : '1X'}
            </button>

            {/* View Mode: 3D / 2D */}
            <button
              onClick={handleToggle3D}
              className={`rounded font-mono font-black transition-all border flex items-center justify-center hover:brightness-110 active:scale-95 ${
                isMobile ? 'min-h-[34px] px-2 text-[17px] leading-[15px]' : 'h-7 px-2 text-xs'
              } ${
                is3D
                  ? 'bg-blue-600 text-cyan-100 border-cyan-300'
                  : 'bg-slate-800 text-slate-200 border-slate-400'
              }`}
              title="Alternar visao 3D ou 2D"
            >
              {is3D ? '3D' : '2D'}
            </button>

            {/* Mobile Touch Drag Tool: GIRAR / MOVER */}
            {isMobile && is3D && (
              <button
                onClick={() => setDragTool(prev => (prev === 'orbit' ? 'pan' : 'orbit'))}
                className={`min-h-[34px] px-2 rounded font-mono font-black text-[17px] leading-[15px] border transition-all active:scale-95 ${
                  dragTool === 'orbit'
                    ? 'bg-indigo-700 text-indigo-100 border-indigo-300'
                    : 'bg-slate-800 text-cyan-200 border-cyan-400'
                }`}
                title="Alternar toque entre girar e mover camera"
              >
                {dragTool === 'orbit' ? 'GIRAR' : 'MOVER'}
              </button>
            )}

            {/* Compact Zoom Controls (Desktop) */}
            {!isMobile && (
              <>
                <button
                  onClick={() => setUserZoom(prev => Math.min(1.8, prev + 0.15))}
                  className="h-7 w-7 text-xs rounded font-black bg-slate-900/90 hover:bg-slate-700 text-white border border-slate-400 flex items-center justify-center active:scale-95"
                  title="Aumentar Zoom"
                >
                  +
                </button>
                <button
                  onClick={() => setUserZoom(prev => Math.max(0.7, prev - 0.15))}
                  className="h-7 w-7 text-xs rounded font-black bg-slate-900/90 hover:bg-slate-700 text-white border border-slate-400 flex items-center justify-center active:scale-95"
                  title="Diminuir Zoom"
                >
                  -
                </button>
              </>
            )}

            {/* Single Camera Reset / Focus Toggle */}
            <button
              onClick={() => {
                if (is3D) {
                  setRotZ(35);
                  setRotX(50);
                }
                setUserZoom(isMobile ? 0.76 : 1);
                snapToActiveUnit();
              }}
              className={`rounded font-mono font-black transition-all border flex items-center justify-center hover:brightness-110 active:scale-95 ${
                isMobile ? 'min-h-[34px] px-2 text-[17px] leading-[15px]' : 'h-7 px-2 text-xs'
              } ${
                isFreeCamera
                  ? 'bg-cyan-600 text-white border-cyan-200 animate-pulse'
                  : 'bg-slate-900/90 text-amber-300 border-amber-400/70'
              }`}
              title="Centralizar camera e focar turno ativo"
            >
              {isFreeCamera ? 'FOCO' : 'CENTRO'}
            </button>
          </div>
        )}
        
        {/* Isolated Hardware 3D Perspective Stage above z-0 skybox/backdrop */}
        <div
          className="relative z-10 w-full h-full flex justify-center items-center pointer-events-none"
          style={{
            perspective: is3D ? '1100px' : 'none',
            perspectiveOrigin: 'center center',
          }}
        >
        {/* Shake Wrapper (Decoupled from smooth Camera Rig transitions) */}
        <div
          ref={shakeWrapperRef}
          className="relative flex justify-center items-center select-none pointer-events-none"
          style={{
            transformStyle: is3D ? 'preserve-3d' : 'flat',
            willChange: 'transform',
          }}
        >
        {/* Dynamic Camera Rig (True 3D Spatial Geometry - Smooth Elevation Alignment) */}
        <div
          ref={cameraRigRef}
          className="relative flex justify-center items-center select-none pointer-events-none"
          style={{
            transformStyle: is3D ? 'preserve-3d' : 'flat',
            transform: is3D
              ? `translate3d(${cameraX}px, ${cameraY}px, 0px) scale(${effectiveZoom})`
              : `translate(${cameraX}px, ${cameraY}px) scale(${effectiveZoom})`,
            transformOrigin: 'center center',
            transition: 'transform 0.65s cubic-bezier(0.16, 1, 0.3, 1)',
            willChange: 'transform',
          }}
        >

        <div
          ref={boardRef}
          className={`relative p-2 rounded-xl shadow-[0_35px_80px_rgba(0,0,0,0.9)] inline-grid grid-cols-8 gap-0 border-4 ${biomeProfile.boardBorderClass} ${theme.wrapperBg} pointer-events-auto`}
          style={{
             transformStyle: is3D ? 'preserve-3d' : 'flat',
             minWidth: '464px',
             minHeight: '464px',
             transform: is3D ? `rotateX(${rotX}deg) rotateZ(${rotZ}deg)` : `rotateZ(${rotZ}deg)`,
             transformOrigin: 'center center',
             willChange: is3D ? 'transform' : 'auto',
          }}
        >
          {/* 3D Atmospheric Ambient Dust and Spark Particles */}
          {is3D && <CombatAmbientParticles particleColors={biomeProfile.particleColors} />}

          {/* Boss Defeat Cinematic Explosions & Dissolve Emitters */}
          {bossDefeatState && (
            <div
              className="absolute pointer-events-none z-[250]"
              style={{
                left: 8 + bossDefeatState.x * 56,
                top: 8 + bossDefeatState.y * 56,
                width: 56,
                height: 56,
                transformStyle: is3D ? 'preserve-3d' : 'flat',
                transform: is3D ? `translateZ(${bossDefeatState.elev * 16 + 50}px)` : 'none',
              }}
            >
              <div
                className="relative w-full h-full"
                style={{
                  transformStyle: is3D ? 'preserve-3d' : 'flat',
                  transform: is3D ? 'var(--combat-scenery-billboard, none)' : 'none',
                }}
              >
                {/* Sparks Emitters */}
                <div className="absolute -inset-10 flex items-center justify-center">
                  {Array.from({ length: 10 }).map((_, i) => (
                    <motion.div
                      key={`spark-${i}`}
                      initial={{ scale: 0.5, x: 0, y: 0, opacity: 1 }}
                      animate={{
                        scale: [0.5, 1.5, 0],
                        x: Math.cos((i / 10) * Math.PI * 2) * 55 + Math.sin(i * 4.1) * 8,
                        y: Math.sin((i / 10) * Math.PI * 2) * 55 - 30,
                        opacity: [1, 1, 0],
                      }}
                      transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.12 }}
                      className="absolute w-3.5 h-3.5 rounded-full bg-amber-300"
                    />
                  ))}
                </div>

                {/* Staggered Retro Explosions (Apenas no Modo 2D Reto) */}
                {!is3D && bossDefeatState.explosions.map(exp => (
                  <motion.div
                    key={`boss_exp_${exp.id}`}
                    initial={{ scale: 0.2, opacity: 0 }}
                    animate={{
                      scale: [0.2, 1.8, 2.4],
                      opacity: [0, 1, 1, 0],
                    }}
                    transition={{ duration: 0.55, delay: exp.delay / 1000, ease: "easeOut" }}
                    className="absolute flex items-center justify-center pointer-events-none"
                    style={{
                      left: `calc(50% + ${exp.xOffset}px - ${exp.size / 2}px)`,
                      top: `calc(50% + ${exp.yOffset}px - ${exp.size / 2}px)`,
                      width: `${exp.size}px`,
                      height: `${exp.size}px`,
                    }}
                  >
                    <div className="relative w-full h-full flex items-center justify-center">
                      <div className="absolute inset-0 rounded-full bg-gradient-to-r from-yellow-300 via-orange-500 to-red-600 animate-ping" />
                      <div className="w-6 h-6 rotate-45 bg-yellow-100 border-2 border-amber-300" />
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* Base Platform for Environment in 3D */}
          {is3D && (
            <div
              className="absolute pointer-events-none rounded-2xl border-4 border-black/80 shadow-[0_30px_60px_rgba(0,0,0,0.85)]"
              style={{
                inset: '-6px',
                transform: 'translateZ(-14px)',
                transformStyle: 'preserve-3d',
                backgroundImage: `url(${currentCombatTex.wallDataUrl})`,
                backgroundSize: '32px 32px',
                imageRendering: 'pixelated',
              }}
            >
              <div
                className="absolute top-full left-0 w-full h-4 origin-top border-x border-b border-black/90 shadow-lg"
                style={{
                  transform: 'rotateX(-90deg)',
                  backgroundImage: `url(${currentCombatTex.wallDataUrl})`,
                  backgroundSize: '56px 16px',
                  imageRendering: 'pixelated',
                }}
              />
              <div
                className="absolute top-0 right-full h-full w-4 origin-right border-y border-l border-black/90 shadow-lg"
                style={{
                  transform: 'rotateY(-90deg)',
                  backgroundImage: `url(${currentCombatTex.wallDataUrl})`,
                  backgroundSize: '16px 56px',
                  imageRendering: 'pixelated',
                }}
              />
            </div>
          )}

          <CombatSceneryLayer
            sceneryItems={sceneryItems}
            envScenery={envScenery}
            elevations={elevations}
            is3D={is3D}
          />
          <CombatGridLayer
            gridSize={GRID_SIZE}
            elevations={elevations}
            unitByCoordMap={unitByCoordMap}
            activeUnitX={activeUnit ? activeUnit.x : null}
            activeUnitY={activeUnit ? activeUnit.y : null}
            nextUpcomingX={nextUpcomingUnit ? nextUpcomingUnit.x : null}
            nextUpcomingY={nextUpcomingUnit ? nextUpcomingUnit.y : null}
            highlightMode={gridHighlightConfig.highlightMode}
            highlightRange={gridHighlightConfig.highlightRange}
            highlightSupportAllAllies={gridHighlightConfig.highlightSupportAllAllies}
            itemReviveOnly={gridHighlightConfig.itemReviveOnly}
            tileBgClass={theme.tileBg}
            tileBorderClass={theme.tileBorder}
            tileDataUrl={currentCombatTex.tileDataUrl}
            wallDataUrl={currentCombatTex.wallDataUrl}
            is3D={is3D}
            enemyTooltipsById={enemyTooltipsById}
            onCellClick={stableOnCellClick}
          />
          <CombatUnitsLayer
            livingUnits={livingUnits}
            elevations={elevations}
            effectsByUnitId={effectsByUnitId}
            activeUnitId={activeUnitId}
            nextUpcomingUnitId={nextUpcomingUnitId}
            bossFlagsById={bossFlagsById}
            weaknessById={weaknessById}
            traitsById={traitsById}
            is3D={is3D}
            isVictoryCelebration={isVictoryCelebration}
            speakingUnitId={speakingUnitId}
            getDebuffVisual={getDebuffVisual}
            isMobile={isMobile}
          />
          {renderEffects()}
        </div>
        </div>
        </div>
        </div>

      {/* Real-time WebGL 3D VFX Overlay (Camera Sincronizada com Modo 3D Iso) */}
      {is3D && (
        <Battle3DVFX
          effects={visualEffects}
          bossDefeatState={bossDefeatState}
          elevations={elevations}
          combatSpeed={combatSpeed}
          is3D={is3D}
          boardRef={boardRef}
          cameraRigRef={cameraRigRef}
          containerRef={battlefieldContainerRef}
          liveCameraRef={liveCameraRef}
          rotX={rotX}
          rotZ={rotZ}
          cameraX={cameraX}
          cameraY={cameraY}
          zoom={effectiveZoom}
          isDragging={false}
        />
      )}
      </div>

      {victoryData && (() => {
        const groupedDrops = Array.from(
          victoryData.drops.reduce((acc, name) => {
            acc.set(name, (acc.get(name) || 0) + 1);
            return acc;
          }, new Map<string, number>())
        ).map(([name, count]) => ({ name, count }));
        const hasLoot = groupedDrops.length > 0 || (victoryData.equipmentDrops && victoryData.equipmentDrops.length > 0);

        return (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 p-2.5 sm:p-3 md:p-5 font-mono">
            <div
              className={`rounded-lg border-[3px] md:border-[4px] border-slate-200 px-3.5 py-3 sm:px-5 sm:py-4 md:px-7 md:py-5 flex flex-col gap-2.5 sm:gap-3 shadow-[inset_0_0_0_2px_#000,0_4px_18px_rgba(0,0,0,0.85)] max-h-[92dvh] w-full ${
                hasLoot ? 'max-w-4xl' : 'max-w-lg'
              }`}
              style={{ background: 'linear-gradient(to bottom, #1e3a8a 0%, #000000 100%)' }}
            >
              <h2 className={`${isMobile ? 'text-[34px] leading-[26px]' : 'text-[52px] leading-[36px]'} text-white font-black uppercase tracking-widest text-center shrink-0 border-b border-slate-600/70 pb-2 drop-shadow-[0_2px_2px_rgba(0,0,0,1)]`}>
                Vitoria
              </h2>

              <div
                className={`flex-1 min-h-0 overflow-y-auto custom-scrollbar pr-1 grid gap-3 sm:gap-4 ${
                  hasLoot ? 'grid-cols-1 md:grid-cols-2 items-start' : 'grid-cols-1'
                }`}
              >
                {/* Coluna Esquerda: EXP, GP e Level Ups */}
                <div className="flex flex-col gap-2 sm:gap-2.5 w-full">
                  <div className="flex flex-col gap-1.5 w-full border-b border-slate-700/80 pb-2 sm:pb-2.5">
                    <div className={`flex justify-between items-center w-full ${isMobile ? 'text-[24px] leading-[20px]' : 'text-[35px] leading-[24px]'}`}>
                      <span className="text-slate-300">Experiencia:</span>
                      <span className="text-white font-bold">+{victoryData.exp} EXP</span>
                    </div>
                    <VictoryExpBar
                      initialLevel={victoryData.leadInitialLevel ?? (playerUnits[0]?.level || 1)}
                      initialExp={victoryData.leadInitialExp ?? (playerUnits[0]?.exp || 0)}
                      expGained={victoryData.exp}
                      isMobile={isMobile}
                    />
                  </div>
                  <div className={`flex justify-between items-center w-full border-b border-slate-700/80 pb-1.5 sm:pb-2 ${isMobile ? 'text-[24px] leading-[20px]' : 'text-[35px] leading-[24px]'}`}>
                    <span className="text-slate-300">GP:</span>
                    <span className="text-white font-bold">+{victoryData.gold} GP</span>
                  </div>
                  {victoryData.noRewardNotice && (
                    <div className={`w-full text-center rounded border border-fuchsia-500/60 bg-fuchsia-950/50 px-3 py-2 text-fuchsia-200 font-black uppercase tracking-wide ${isMobile ? 'text-[20px] leading-[18px]' : 'text-[26px] leading-[22px]'}`}>
                      {victoryData.noRewardNotice}
                    </div>
                  )}

                  {victoryData.levelUps && victoryData.levelUps.length > 0 && (
                    <div className="flex flex-col w-full text-left mt-1 border-t border-yellow-500/60 bg-yellow-950/40 p-2.5 sm:p-3 rounded-lg border border-yellow-500/40 shadow-[0_0_10px_rgba(234,179,8,0.2)]">
                      <span className={`text-yellow-400 font-black tracking-wider uppercase mb-1 sm:mb-1.5 flex items-center gap-1.5 ${isMobile ? 'text-[24px] leading-[20px]' : 'text-[35px] leading-[24px]'}`}>
                        <span className="animate-pulse">*</span>
                        <span>LEVEL UP ALCANCADO!</span>
                        <span className="animate-pulse">*</span>
                      </span>
                      <div className="flex flex-col gap-1.5 sm:gap-2">
                        {victoryData.levelUps.map((lu, idx) => (
                          <div key={idx} className="flex flex-col">
                            <span className={`text-white font-black tracking-wide ${isMobile ? 'text-[24px] leading-[20px]' : 'text-[35px] leading-[22px]'}`}>
                              ► {lu.name} - Nivel {lu.newLevel}
                            </span>
                            <span className={`text-emerald-300 pl-3 sm:pl-4 font-bold ${isMobile ? 'text-[20px] leading-[18px]' : 'text-[28px] leading-[20px]'}`}>
                              +{lu.hpGain} Max HP, +{lu.mpGain} Max MP e +{lu.strGain || 6} Forca
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Coluna Direita: Itens Encontrados Agrupados e Equipamentos Raros */}
                {hasLoot && (
                  <motion.div
                    initial={{ opacity: 0, x: 28 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.32, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                    className="flex flex-col gap-2.5 sm:gap-3 w-full md:border-l md:border-slate-700/70 md:pl-4 overflow-x-hidden"
                  >
                    {groupedDrops.length > 0 && (
                      <div className="flex flex-col w-full text-left">
                        <span className={`text-slate-300 mb-1 sm:mb-1.5 font-bold uppercase tracking-wide ${isMobile ? 'text-[24px] leading-[20px]' : 'text-[35px] leading-[24px]'}`}>
                          Itens Encontrados:
                        </span>
                        <div className="flex flex-col gap-1 sm:gap-1.5">
                          {groupedDrops.map((item, i) => (
                            <motion.div
                              key={i}
                              initial={{ opacity: 0, x: 44 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{
                                duration: 0.34,
                                delay: 0.22 + i * 0.11,
                                ease: [0.16, 1, 0.3, 1],
                              }}
                              className={`flex items-center justify-between text-green-400 bg-black/30 border border-emerald-500/25 px-2.5 py-1.5 rounded ${isMobile ? 'text-[22px] leading-[18px]' : 'text-[35px] leading-[24px]'}`}
                            >
                              <span className="truncate">► {item.name}</span>
                              {item.count > 1 && (
                                <span className="text-amber-300 font-black ml-2 shrink-0">x{item.count}</span>
                              )}
                            </motion.div>
                          ))}
                        </div>
                      </div>
                    )}

                    {victoryData.equipmentDrops && victoryData.equipmentDrops.length > 0 && (
                      <div className="flex flex-col w-full text-left border-t border-slate-700/60 pt-2">
                        <span className={`text-amber-300 mb-1 sm:mb-1.5 font-bold uppercase tracking-wide ${isMobile ? 'text-[24px] leading-[20px]' : 'text-[35px] leading-[24px]'}`}>
                          Equipamentos Raros:
                        </span>
                        <div className="flex flex-col gap-1 sm:gap-1.5">
                          {victoryData.equipmentDrops.map((eq, i) => (
                            <motion.div
                              key={i}
                              initial={{ opacity: 0, x: 44 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{
                                duration: 0.34,
                                delay: 0.22 + (groupedDrops.length + i) * 0.11,
                                ease: [0.16, 1, 0.3, 1],
                              }}
                              className="flex flex-col bg-black/30 border border-yellow-500/25 px-2.5 py-1.5 rounded"
                            >
                              <span className={`text-yellow-400 font-bold ${isMobile ? 'text-[22px] leading-[18px]' : 'text-[35px] leading-[22px]'}`}>► {eq.name} - {getEquipmentSlotLabel(eq.slot)}</span>
                              <span className={`text-slate-300 pl-3 sm:pl-4 ${isMobile ? 'text-[20px] leading-[18px]' : 'text-[28px] leading-[20px]'}`}>{eq.desc}</span>
                            </motion.div>
                          ))}
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </div>

              <div className="shrink-0 pt-2 border-t border-slate-700/70 flex justify-center">
                <button
                  id="btn-victory-continue"
                  className={`bg-white text-black hover:bg-slate-300 font-black uppercase rounded shadow-[inset_0_0_0_2px_#000,0_4px_6px_rgba(0,0,0,0.5)] transition-transform hover:scale-105 cursor-pointer ${
                    isMobile ? 'min-h-[48px] px-8 py-2 text-[26px] leading-[20px]' : 'px-10 py-2.5 text-[35px] leading-[24px]'
                  }`}
                  onClick={() => {
                    soundFX.playSelect();
                    const finalParty = playerUnits.map(pu => unitsRef.current.find(u => u.id === pu.id) || pu);
                    const finalInv = currentInventory.map(it => normalizeItem(it));
                    for (const dropName of victoryData.drops) {
                      const normalizedDrop = normalizeItem({ name: dropName });
                      const exist = finalInv.find(it => it.name === normalizedDrop.name || it.id === normalizedDrop.id);
                      if (exist) {
                        exist.count = (exist.count || 0) + 1;
                      } else {
                        finalInv.push({ ...normalizedDrop, count: 1 });
                      }
                    }
                    onVictory(victoryData.exp, victoryData.gold, victoryData.drops, finalParty, finalInv, victoryData.equipmentDrops);
                  }}
                >
                  Continuar
                </button>
              </div>
            </div>
          </div>
        );
      })()}
      {/* FF6 Style HUD */}
      {!isCombatDialogueActive && (
        isMobile ? (
          <div
            className="relative z-20 bg-black p-1.5 flex flex-col gap-1.5 shrink-0 border-t-2 border-slate-700 font-mono uppercase font-black"
            style={{ background: '#000' }}
          >
            {isTurnTransitioning ? (
              <div
                className="min-h-[196px] rounded-lg border-[3px] border-slate-200 p-3 flex flex-col items-center justify-center text-center shadow-[inset_0_0_0_2px_#000,0_4px_6px_rgba(0,0,0,0.5)]"
                style={{ background: 'linear-gradient(to bottom, #1e3a8a 0%, #000000 100%)' }}
              >
                <div className="text-[24px] leading-[18px] text-cyan-300 animate-pulse tracking-wider">
                  PREPARANDO TURNO
                </div>
                <div className="text-[26px] leading-[22px] text-white mt-2 truncate max-w-[90vw]">
                  {nextUpcomingUnit ? (nextUpcomingUnit.name || nextUpcomingUnit.heroClass || (nextUpcomingUnit.isPlayer ? 'Heroi' : 'Inimigo')) : 'Proximo...'}
                </div>
                <span className="text-[18px] leading-[14px] text-cyan-200/80 mt-2 tracking-widest">
                  AGUARDE
                </span>
                <div className="w-full max-w-xs h-2.5 bg-black border border-slate-300 rounded-sm mt-2.5 overflow-hidden shadow-[inset_0_0_0_1px_#000]">
                  <div className="h-full bg-gradient-to-r from-blue-500 via-cyan-400 to-blue-600 animate-pulse w-full" />
                </div>
              </div>
            ) : !activeUnit?.isPlayer ? (
              <div
                className="min-h-[168px] rounded-lg border-[3px] border-slate-200 p-2.5 flex flex-col justify-between gap-2 shadow-[inset_0_0_0_2px_#000,0_4px_6px_rgba(0,0,0,0.5)]"
                style={{ background: 'linear-gradient(to bottom, #1e3a8a 0%, #000000 100%)' }}
              >
                <div className="text-center text-red-400 animate-pulse text-[26px] leading-[20px] py-1">
                  TURNO INIMIGO
                </div>
                <div className="grid grid-cols-2 gap-1.5 border-t border-blue-400/30 pt-2">
                  {units.filter(u => u.isPlayer).map(player => (
                    <div key={player.id} className="flex items-center justify-between gap-1 px-2 py-1 rounded bg-black/35 text-[20px] leading-[16px]">
                      <span className={`truncate ${player.stats.hp <= 0 ? 'text-red-400/70' : 'text-slate-100'}`}>
                        {player.name || player.heroClass || 'Heroi'}
                      </span>
                      <span className={`shrink-0 ${player.stats.hp <= 0 ? 'text-red-400' : 'text-emerald-300'}`}>
                        {player.stats.hp <= 0 ? 'KO' : `${player.stats.hp}`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : actionMenu === 'SKILLS' ? (
              <div
                className="h-[222px] rounded-lg border-[3px] border-slate-200 p-2 flex flex-col shadow-[inset_0_0_0_2px_#000,0_4px_6px_rgba(0,0,0,0.5)] overflow-hidden"
                style={{ background: 'linear-gradient(to bottom, #1e3a8a 0%, #000000 100%)' }}
              >
                <div className="flex items-center justify-between border-b-2 border-slate-600 pb-1.5 mb-1.5 shrink-0 gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-white text-[24px] leading-[18px] truncate">
                      {(activeUnit.heroClass === 'Lifye' || activeUnit.heroClass === 'Lifye Despertada') ? 'FERRAMENTAS' : 'TECNICAS'}
                    </span>
                    <span className="text-cyan-300 text-[22px] leading-[18px] shrink-0">
                      SP {Math.min(getHeroMaxSp(activeUnit), activeUnit.stats.sp || 0)}/{getHeroMaxSp(activeUnit)}
                    </span>
                  </div>
                  <button
                    onClick={() => { soundFX.playCancel(); setActionMenu('MAIN'); setSelectedAction(null); setSelectedSubItem(null); setSelectedItemForTarget(null); }}
                    className="min-h-[42px] px-3.5 py-1 rounded bg-black/50 border border-cyan-400/60 text-cyan-300 text-[22px] leading-[18px] shrink-0 active:scale-95"
                  >
                    Voltar
                  </button>
                </div>
                <div className="flex-1 flex flex-col gap-1 overflow-y-auto custom-scrollbar pr-1">
                  {(CLASS_SKILLS_DATA[activeUnit.heroClass || 'Cavalheiro'] || CLASS_SKILLS_DATA['Cavalheiro']).map((skill, idx) => {
                    const unitLevel = activeUnit.level || 1;
                    const reqLevel = skill.minLevel ?? 3;
                    const isLevelUnlocked = unitLevel >= reqLevel;
                    const isAffordable = (activeUnit.stats.sp || 0) >= skill.cost;
                    const isSelected = selectedAction === 'SKILL' && selectedSubItem === skill.id;
                    const canUse = isLevelUnlocked && isAffordable && !isActionBusy;
                    return (
                      <button
                        key={`mob_skill_${skill.id}_${idx}`}
                        onClick={() => {
                          if (!isLevelUnlocked) {
                            soundFX.playCancel();
                            showActionText(`${skill.name} esta bloqueada! Requer Nivel ${reqLevel}.`);
                            return;
                          }
                          if (!isAffordable) {
                            soundFX.playCancel();
                            showActionText(`SP insuficiente para ${skill.name}! Requer ${skill.cost} SP.`);
                            return;
                          }
                          if (isActionBusy) return;
                          soundFX.playSelect();
                          setSelectedItemForTarget(null);
                          setSelectedSubItem(skill.id);
                          setSelectedAction('SKILL');
                          if (skill.kind === 'self_haste_shield') {
                            showActionText(`${skill.name}: Toque em ${activeUnit.name || 'Lifye'} no campo`);
                          } else if (skill.kind === 'heal_party') {
                            showActionText(`${skill.name}: Toque em um aliado para curar o grupo`);
                          } else if (skill.kind === 'heal_ally') {
                            showActionText(`${skill.name}: Toque em um aliado no campo`);
                          } else if (skill.kind === 'aoe_enemies') {
                            showActionText(`${skill.name}: Toque em qualquer inimigo`);
                          } else {
                            showActionText(`${skill.name}: Toque no inimigo no campo`);
                          }
                        }}
                        disabled={!canUse}
                        className={`min-h-[46px] flex items-center justify-between px-2.5 py-1.5 rounded text-left uppercase ${
                          isSelected
                            ? 'text-cyan-300 bg-white/20 border border-cyan-300/60'
                            : !isLevelUnlocked
                              ? 'text-slate-500 bg-black/25 opacity-60'
                              : isAffordable
                                ? 'text-white bg-black/25 active:bg-white/20'
                                : 'text-slate-400 opacity-60'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="w-4 text-cyan-300 shrink-0 text-[20px] leading-[16px]">{isSelected ? '►' : ''}</span>
                          <span className="truncate text-[22px] leading-[18px]">{skill.name}</span>
                        </div>
                        <span className={`shrink-0 ml-2 text-[22px] leading-[18px] ${!isLevelUnlocked ? 'text-amber-400' : isAffordable ? 'text-cyan-300' : 'text-red-400'}`}>
                          {!isLevelUnlocked ? `NV ${reqLevel}` : `${skill.cost} SP`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : actionMenu === 'MAGIC' ? (
              <div
                className="h-[222px] rounded-lg border-[3px] border-slate-200 p-2 flex flex-col shadow-[inset_0_0_0_2px_#000,0_4px_6px_rgba(0,0,0,0.5)] overflow-hidden"
                style={{ background: 'linear-gradient(to bottom, #1e3a8a 0%, #000000 100%)' }}
              >
                <div className="flex items-center justify-between border-b-2 border-slate-600 pb-1.5 mb-1.5 shrink-0 gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-white text-[24px] leading-[18px]">MAGIAS</span>
                    <span className="text-cyan-300 text-[22px] leading-[18px] shrink-0">
                      MP {activeUnit.stats.mp}/{activeUnit.stats.maxMp}
                    </span>
                  </div>
                  <button
                    onClick={() => { soundFX.playCancel(); setActionMenu('MAIN'); setSelectedAction(null); setSelectedSubItem(null); setSelectedItemForTarget(null); }}
                    className="min-h-[42px] px-3.5 py-1 rounded bg-black/50 border border-cyan-400/60 text-cyan-300 text-[22px] leading-[18px] shrink-0 active:scale-95"
                  >
                    Voltar
                  </button>
                </div>
                <div className="flex-1 flex flex-col gap-1 overflow-y-auto custom-scrollbar pr-1">
                  {(() => {
                    const learnedMagics = COMBAT_MAGICS_DATA.filter(magic => isSpellLearnedByHero(magic, activeUnit.magics));
                    if (learnedMagics.length === 0) {
                      return (
                        <div className="py-6 text-center text-slate-300 text-[22px] leading-[18px]">
                          Nenhuma magia aprendida
                        </div>
                      );
                    }
                    return learnedMagics.map((magic, idx) => {
                      const isAffordable = activeUnit.stats.mp >= magic.cost;
                      const isSelected = selectedAction === 'MAGIC' && selectedSubItem === magic.name;
                      const isAllyTarget = magic.targetType === 'ally' || magic.targetType === 'all_allies';
                      return (
                        <button
                          key={`mob_magic_${magic.name}_${idx}`}
                          onClick={() => {
                            if (!isAffordable || isActionBusy) return;
                            soundFX.playSelect();
                            setSelectedItemForTarget(null);
                            setSelectedSubItem(magic.name);
                            setSelectedAction('MAGIC');
                            showActionText(isAllyTarget ? `${magic.name}: Toque em um aliado` : `${magic.name}: Toque em um inimigo`);
                          }}
                          disabled={!isAffordable || isActionBusy}
                          className={`min-h-[46px] flex items-center justify-between px-2.5 py-1.5 rounded text-left uppercase ${
                            isSelected
                              ? 'text-cyan-300 bg-white/20 border border-cyan-300/60'
                              : isAffordable
                                ? 'text-white bg-black/25 active:bg-white/20'
                                : 'text-slate-500 opacity-60'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="w-4 text-cyan-300 shrink-0 text-[20px] leading-[16px]">{isSelected ? '►' : ''}</span>
                            <FF6MagicIcon category={magic.category} element={magic.element} size={16} />
                            <span className="truncate text-[22px] leading-[18px]">{magic.name}</span>
                          </div>
                          <span className={`shrink-0 ml-2 text-[22px] leading-[18px] ${isAffordable ? 'text-cyan-300' : 'text-red-400'}`}>
                            {magic.cost} MP
                          </span>
                        </button>
                      );
                    });
                  })()}
                </div>
              </div>
            ) : actionMenu === 'ITEM' ? (
              <div
                className="h-[222px] rounded-lg border-[3px] border-slate-200 p-2 flex flex-col shadow-[inset_0_0_0_2px_#000,0_4px_6px_rgba(0,0,0,0.5)] overflow-hidden"
                style={{ background: 'linear-gradient(to bottom, #1e3a8a 0%, #000000 100%)' }}
              >
                {selectedItemForTarget ? (
                  <>
                    <div className="flex items-center justify-between border-b-2 border-slate-600 pb-1.5 mb-1.5 shrink-0 gap-2">
                      <span className="text-yellow-300 text-[22px] leading-[18px] truncate">
                        ► ALVO: {selectedItemForTarget.name}
                      </span>
                      <button
                        onClick={() => { soundFX.playCancel(); setSelectedItemForTarget(null); }}
                        className="min-h-[42px] px-3.5 py-1 rounded bg-black/50 border border-cyan-400/60 text-cyan-300 text-[22px] leading-[18px] shrink-0 active:scale-95"
                      >
                        Voltar
                      </button>
                    </div>
                    <div className="flex-1 flex flex-col gap-1.5 overflow-y-auto custom-scrollbar pr-1">
                      {units.filter(u => u.isPlayer).map(hero => {
                        const isSelf = hero.id === activeUnit.id;
                        const isDefeated = hero.stats.hp <= 0;
                        const isRevive = !!selectedItemForTarget.revive;
                        const isValid = isRevive ? isDefeated : !isDefeated;
                        return (
                          <button
                            key={`mob_target_hero_${hero.id}`}
                            onClick={() => handleUseItem(selectedItemForTarget, hero)}
                            disabled={!isValid || isActionBusy}
                            className={`min-h-[48px] flex items-center justify-between px-3 py-1.5 rounded border text-left ${
                              isValid
                                ? 'bg-slate-900/85 border-slate-500 active:border-yellow-400 text-white'
                                : 'bg-black/45 border-slate-800 opacity-50 text-slate-500'
                            }`}
                          >
                            <span className={`truncate text-[22px] leading-[18px] ${isSelf ? 'text-yellow-300' : 'text-white'}`}>
                              ► {hero.name}
                            </span>
                            <span className={`shrink-0 ml-2 text-[22px] leading-[18px] ${isDefeated ? 'text-red-400' : 'text-emerald-300'}`}>
                              {isDefeated ? 'KO' : `HP ${hero.stats.hp}/${hero.stats.maxHp}`}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center justify-between border-b-2 border-slate-600 pb-1.5 mb-1.5 shrink-0 gap-2">
                      <span className="text-white text-[24px] leading-[18px]">ITENS</span>
                      <button
                        onClick={() => { soundFX.playCancel(); setActionMenu('MAIN'); setSelectedAction(null); setSelectedSubItem(null); setSelectedItemForTarget(null); }}
                        className="min-h-[42px] px-3.5 py-1 rounded bg-black/50 border border-cyan-400/60 text-cyan-300 text-[22px] leading-[18px] shrink-0 active:scale-95"
                      >
                        Voltar
                      </button>
                    </div>
                    <div className="flex-1 flex flex-col gap-1 overflow-y-auto custom-scrollbar pr-1">
                      {currentInventory.length === 0 ? (
                        <div className="py-6 text-center text-slate-300 text-[22px] leading-[18px]">
                          Nenhum item na mochila
                        </div>
                      ) : (
                        currentInventory.map((item, idx) => {
                          const count = item.count || 0;
                          const hasItem = count > 0;
                          return (
                            <button
                              key={`mob_item_${item.id}_${idx}`}
                              onClick={() => handleUseItem(item)}
                              disabled={!hasItem || isActionBusy || activeUnit.hasActed}
                              className={`min-h-[46px] flex items-center justify-between px-2.5 py-1.5 rounded text-left uppercase ${
                                hasItem && !activeUnit.hasActed
                                  ? 'text-white bg-black/25 active:bg-white/20'
                                  : 'text-slate-500 opacity-60'
                              }`}
                            >
                              <div className="flex items-center gap-1.5 min-w-0">
                                <span className="w-4 text-cyan-300 shrink-0 text-[20px] leading-[16px]">{hasItem ? '►' : ''}</span>
                                <span className="truncate text-[22px] leading-[18px]">{item.name}</span>
                              </div>
                              <span className={`shrink-0 ml-2 text-[22px] leading-[18px] ${hasItem ? 'text-cyan-300' : 'text-slate-600'}`}>
                                x{count}
                              </span>
                            </button>
                          );
                        })
                      )}
                    </div>
                  </>
                )}
              </div>
            ) : (
              /* Mobile Active Player Main HUD: Focused Hero + Essential Large Buttons */
              <div
                className="rounded-lg border-[3px] border-slate-200 p-2 flex flex-col gap-1.5 shadow-[inset_0_0_0_2px_#000,0_4px_6px_rgba(0,0,0,0.5)]"
                style={{ background: 'linear-gradient(to bottom, #1e3a8a 0%, #000000 100%)' }}
              >
                {/* Top Strip: Active Hero Status + Compact Allies */}
                <div className="flex flex-col gap-1 border-b border-blue-400/35 pb-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-cyan-300 text-[24px] leading-[18px] truncate">
                      ► {activeUnit.name || activeUnit.heroClass || 'Heroi'}
                    </span>
                    <div className="flex items-center gap-2.5 shrink-0 text-[22px] leading-[18px]">
                      <span className="text-emerald-300">HP {activeUnit.stats.hp}/{activeUnit.stats.maxHp}</span>
                      {canHeroUseMagic(activeUnit) && (
                        <span className="text-cyan-200">MP {activeUnit.stats.mp}</span>
                      )}
                      {canHeroUseTechniques(activeUnit) && (
                        <span className="text-amber-300">SP {Math.min(getHeroMaxSp(activeUnit), activeUnit.stats.sp || 0)}/{getHeroMaxSp(activeUnit)}</span>
                      )}
                    </div>
                  </div>
                  {units.filter(u => u.isPlayer && u.id !== activeUnit.id).length > 0 && (
                    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar text-[18px] leading-[14px]">
                      {units.filter(u => u.isPlayer && u.id !== activeUnit.id).map(ally => (
                        <span
                          key={ally.id}
                          className={`shrink-0 px-1.5 py-0.5 rounded bg-black/35 ${ally.stats.hp <= 0 ? 'text-red-400' : 'text-slate-200'}`}
                        >
                          {ally.name} {ally.stats.hp <= 0 ? 'KO' : ally.stats.hp}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Essential Commands Grid */}
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    id="ff6_cmd_move"
                    className={`min-h-[44px] flex items-center justify-center gap-2 px-2 rounded border-2 disabled:opacity-40 transition-colors ${
                      selectedAction === 'MOVE'
                        ? 'bg-cyan-900/60 border-cyan-300 text-cyan-200'
                        : 'bg-black/35 border-slate-500/70 text-white active:bg-white/20'
                    }`}
                    onClick={() => {
                      soundFX.playSelect();
                      setSelectedItemForTarget(null);
                      setSelectedSubItem(null);
                      setSelectedAction('MOVE');
                      setActionMenu('MAIN');
                      showActionText('Use as setas ou toque numa celula azul.');
                    }}
                    disabled={activeUnit.hasMoved || isActionBusy}
                  >
                    <FF6ActionIcon type="boot" size={16} />
                    <span className="text-[24px] leading-[18px]">Mover</span>
                  </button>

                  <button
                    id="ff6_cmd_attack"
                    className={`min-h-[44px] flex items-center justify-center gap-2 px-2 rounded border-2 disabled:opacity-40 transition-colors ${
                      selectedAction === 'ATTACK'
                        ? 'bg-red-900/60 border-amber-300 text-amber-200'
                        : 'bg-black/35 border-slate-500/70 text-white active:bg-white/20'
                    }`}
                    onClick={() => {
                      soundFX.playSelect();
                      setSelectedItemForTarget(null);
                      setSelectedSubItem(null);
                      setSelectedAction('ATTACK');
                      setActionMenu('MAIN');
                      showActionText('Toque em um inimigo vermelho para atacar.');
                    }}
                    disabled={activeUnit.hasActed || isActionBusy}
                  >
                    <FF6ActionIcon type="sword" size={16} />
                    <span className="text-[24px] leading-[18px]">Atacar</span>
                  </button>
                </div>

                {(() => {
                  const isLifyeUnit = activeUnit.heroClass === 'Lifye' || activeUnit.heroClass === 'Lifye Despertada';
                  const isHeroPhysical = activeUnit.heroClass === 'Guerreiro' || activeUnit.heroClass === 'Cavaleiro' || activeUnit.heroClass === 'Ladrao' || activeUnit.heroClass === 'Ninja' || activeUnit.heroClass === 'Monge' || activeUnit.heroClass === 'Mestre' || activeUnit.heroClass === 'Cavalheiro' || activeUnit.heroClass === 'Lutador';
                  const actionLabel = isLifyeUnit ? 'Ferram.' : isHeroPhysical ? 'Tecnica' : 'Especial';
                  const hasAnySkillUnlocked = canHeroUseTechniques(activeUnit);
                  const isSilenced = activeUnit.debuffs?.some(d => d.type === 'silence');
                  const heroCanCast = canHeroUseMagic(activeUnit);
                  const learnedMagics = COMBAT_MAGICS_DATA.filter(magic => isSpellLearnedByHero(magic, activeUnit.magics));
                  const hasSpells = heroCanCast && learnedMagics.length > 0;
                  const visibleCount = (hasAnySkillUnlocked ? 1 : 0) + (heroCanCast ? 1 : 0) + 1;
                  const gridColsClass = visibleCount === 3 ? 'grid-cols-3' : visibleCount === 2 ? 'grid-cols-2' : 'grid-cols-1';

                  return (
                    <div className={`grid ${gridColsClass} gap-1.5`}>
                      {hasAnySkillUnlocked && (
                        <button
                          id="ff6_cmd_skills"
                          className="min-h-[42px] flex items-center justify-center gap-1 px-1.5 rounded border disabled:opacity-40 bg-black/35 border-slate-500/70 text-white active:bg-white/20"
                          onClick={() => {
                            soundFX.playSelect();
                            setSelectedItemForTarget(null);
                            setSelectedSubItem(null);
                            setActionMenu('SKILLS');
                            setSelectedAction(null);
                            showActionText(isLifyeUnit ? 'Escolha uma ferramenta.' : 'Escolha uma tecnica.');
                          }}
                          disabled={activeUnit.hasActed || isActionBusy}
                        >
                          <span className="truncate text-[22px] leading-[18px]">{actionLabel}</span>
                        </button>
                      )}

                      {heroCanCast && (
                        <button
                          id="ff6_cmd_magic"
                          className={`min-h-[42px] flex items-center justify-center gap-1 px-1.5 rounded border disabled:opacity-40 ${
                            isSilenced
                              ? 'bg-amber-950/50 border-amber-500/60 text-amber-300'
                              : !hasSpells
                                ? 'bg-black/25 border-slate-700 text-slate-400'
                                : 'bg-black/35 border-slate-500/70 text-white active:bg-white/20'
                          }`}
                          onClick={() => {
                            if (isSilenced) {
                              soundFX.playCancel();
                              showActionText(`${activeUnit.name || 'Heroi'} esta sob Silencio.`);
                              return;
                            }
                            if (!hasSpells) {
                              soundFX.playCancel();
                              showActionText('Nenhuma magia aprendida.');
                              return;
                            }
                            soundFX.playSelect();
                            setSelectedItemForTarget(null);
                            setSelectedSubItem(null);
                            setActionMenu('MAGIC');
                            setSelectedAction(null);
                            showActionText('Escolha uma magia.');
                          }}
                          disabled={activeUnit.hasActed || isActionBusy || !hasSpells}
                        >
                          <span className="truncate text-[22px] leading-[18px]">Magia</span>
                        </button>
                      )}

                      <button
                        id="btn-item-combat"
                        className="min-h-[42px] flex items-center justify-center gap-1 px-1.5 rounded border bg-black/35 border-slate-500/70 text-white active:bg-white/20 disabled:opacity-40"
                        onClick={() => {
                          soundFX.playSelect();
                          setSelectedItemForTarget(null);
                          setSelectedSubItem(null);
                          setActionMenu('ITEM');
                          setSelectedAction(null);
                          showActionText('Escolha um item da bolsa.');
                        }}
                        disabled={activeUnit.hasActed || isActionBusy}
                      >
                        <span className="truncate text-[22px] leading-[18px]">Item</span>
                      </button>
                    </div>
                  );
                })()}

                <div className="grid grid-cols-2 gap-1.5">
                  {(() => {
                    const isPrologueEscapeLocked = mapId === 'FOREST_PROLOGUE' && prologueEscapeScolded;
                    return (
                      <button
                        id="btn-escape-combat"
                        className={`min-h-[42px] flex items-center justify-center px-2 rounded border ${
                          isPrologueEscapeLocked
                            ? 'opacity-35 bg-black/25 border-red-900 text-red-400/70 line-through'
                            : 'bg-black/35 border-slate-600 text-slate-200 active:bg-white/20 disabled:opacity-40'
                        }`}
                        onClick={handleEscape}
                        disabled={isTurnTransitioning || isActionBusy || isPrologueEscapeLocked}
                      >
                        <span className="text-[22px] leading-[18px]">Fugir</span>
                      </button>
                    );
                  })()}

                  <button
                    id="btn-end-turn-combat"
                    className="min-h-[42px] flex items-center justify-center px-2 rounded border bg-black/35 border-slate-600 text-slate-200 active:bg-white/20 disabled:opacity-40"
                    onClick={() => { soundFX.playSelect(); nextTurn(); }}
                    disabled={isTurnTransitioning || isActionBusy}
                  >
                    <span className="text-[22px] leading-[18px]">Fim Turno</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
        <div
          className={`relative z-20 bg-black p-1 md:p-2 flex gap-1 md:gap-2 shrink-0 border-t-2 border-slate-700 font-mono uppercase font-black ${
            isMobile ? 'h-[216px] text-xs' : 'h-56 text-xl'
          }`}
          style={{ background: '#000' }}
        >
          {/* Left Panel: Action Menu (collapsed on mobile while submenu is open so submenu gets full width) */}
          <div 
            className={`${
              isMobile && activeUnit?.isPlayer && actionMenu !== 'MAIN'
                ? 'hidden'
                : isMobile
                  ? 'w-[42%] p-1.5 border-[3px]'
                  : 'w-1/3 md:w-1/4 p-2 md:p-3 border-[4px]'
            } rounded-lg border-slate-200 flex flex-col shadow-[inset_0_0_0_2px_#000,0_4px_6px_rgba(0,0,0,0.5)] overflow-y-auto custom-scrollbar select-none`}
            style={{ background: 'linear-gradient(to bottom, #1e3a8a 0%, #000000 100%)' }}
          >
             {isTurnTransitioning ? (
                <div className="flex flex-col items-center justify-center h-full text-center p-1.5 sm:p-2 font-mono uppercase font-black">
                    <div className={`flex items-center gap-1 text-cyan-300 animate-pulse tracking-wider ${isMobile ? 'text-xs' : 'text-base md:text-2xl'}`}>
                       <span>PREPARANDO TURNO</span>
                    </div>
                    {nextUpcomingUnit ? (
                       <div className={`text-white mt-1 tracking-wide flex items-center justify-center gap-1.5 ${isMobile ? 'text-[11px]' : 'text-sm md:text-lg'}`}>
                          <span className="truncate max-w-[120px] md:max-w-[200px]">{nextUpcomingUnit.name || nextUpcomingUnit.heroClass || (nextUpcomingUnit.isPlayer ? 'Heroi' : 'Inimigo')}</span>
                       </div>
                    ) : (
                       <span className="text-[11px] md:text-sm text-slate-300 mt-1">Proximo...</span>
                    )}
                    <span className="text-[9px] md:text-xs text-cyan-200/80 mt-1 tracking-widest">
                       AGUARDE
                    </span>
                    <div className="w-full h-2 sm:h-2.5 bg-black border border-slate-300 rounded-sm mt-2 overflow-hidden shadow-[inset_0_0_0_1px_#000]">
                       <div className="h-full bg-gradient-to-r from-blue-500 via-cyan-400 to-blue-600 animate-pulse w-full" />
                    </div>
                </div>
             ) : activeUnit?.isPlayer ? (
                <div className={`flex flex-col h-full justify-between select-none ${isMobile ? 'gap-0.5' : 'gap-1'}`}>
                    <button 
                      id="ff6_cmd_move"
                      style={isMobile ? undefined : { fontSize: '35px', lineHeight: '16px' }}
                      className={`flex items-center gap-1 sm:gap-1.5 text-left hover:bg-white/20 rounded disabled:opacity-40 transition-colors ${
                        isMobile ? 'px-1.5 py-0.5 min-h-[28px] sm:min-h-[30px] text-xs sm:text-sm font-black leading-snug' : 'p-1'
                      } ${selectedAction === 'MOVE' ? 'text-cyan-300 bg-white/10' : 'text-white'}`} 
                      onClick={() => { 
                        soundFX.playSelect(); 
                        setSelectedItemForTarget(null);
                        setSelectedSubItem(null);
                        setSelectedAction('MOVE'); 
                        setActionMenu('MAIN'); 
                        showActionText('Selecione uma celula azul para mover.');
                      }} 
                      disabled={activeUnit.hasMoved || isActionBusy}
                    >
                        <span className={`${isMobile ? 'w-3' : 'w-5'} text-cyan-300 shrink-0`}>{selectedAction === 'MOVE' ? '►' : ''}</span>
                        <FF6ActionIcon type="boot" size={isMobile ? 15 : 18} />
                        <span className="truncate">Mover</span>
                    </button>
                    
                    <button 
                      id="ff6_cmd_attack"
                      style={isMobile ? undefined : { fontSize: '35px', lineHeight: '16px' }}
                      className={`flex items-center gap-1 sm:gap-1.5 text-left hover:bg-white/20 rounded disabled:opacity-40 transition-colors ${
                        isMobile ? 'px-1.5 py-0.5 min-h-[28px] sm:min-h-[30px] text-xs sm:text-sm font-black leading-snug' : 'p-1'
                      } ${selectedAction === 'ATTACK' ? 'text-cyan-300 bg-white/10' : 'text-white'}`} 
                      onClick={() => { 
                        soundFX.playSelect(); 
                        setSelectedItemForTarget(null);
                        setSelectedSubItem(null);
                        setSelectedAction('ATTACK'); 
                        setActionMenu('MAIN'); 
                        showActionText('Selecione um inimigo vermelho para atacar.');
                      }} 
                      disabled={activeUnit.hasActed || isActionBusy}
                    >
                        <span className={`${isMobile ? 'w-3' : 'w-5'} text-cyan-300 shrink-0`}>{selectedAction === 'ATTACK' ? '►' : ''}</span>
                        <FF6ActionIcon type="sword" size={isMobile ? 15 : 18} />
                        <span className="truncate">Atacar</span>
                    </button>

                    {(() => {
                      if (!canHeroUseTechniques(activeUnit)) return null;
                      const isLifyeUnit = activeUnit.heroClass === 'Lifye' || activeUnit.heroClass === 'Lifye Despertada';
                      const isHeroPhysical = activeUnit.heroClass === 'Guerreiro' || activeUnit.heroClass === 'Cavaleiro' || activeUnit.heroClass === 'Ladrao' || activeUnit.heroClass === 'Ninja' || activeUnit.heroClass === 'Monge' || activeUnit.heroClass === 'Mestre' || activeUnit.heroClass === 'Cavalheiro' || activeUnit.heroClass === 'Lutador';
                      const actionLabel = isLifyeUnit ? 'Ferramentas' : isHeroPhysical ? 'Tecnica' : 'Especial';

                      return (
                        <button 
                          id="ff6_cmd_skills"
                          style={isMobile ? undefined : { fontSize: '35px', lineHeight: '16px' }}
                          className={`flex items-center gap-1 sm:gap-1.5 text-left hover:bg-white/20 rounded disabled:opacity-40 transition-colors ${
                            isMobile ? 'px-1.5 py-0.5 min-h-[28px] sm:min-h-[30px] text-xs sm:text-sm font-black leading-snug' : 'p-1'
                          } ${actionMenu === 'SKILLS' ? 'text-cyan-300 bg-white/10' : 'text-white'}`} 
                          onClick={() => { 
                            soundFX.playSelect(); 
                            setSelectedItemForTarget(null);
                            setSelectedSubItem(null);
                            setActionMenu('SKILLS'); 
                            setSelectedAction(null); 
                            showActionText(isLifyeUnit ? 'Escolha uma ferramenta.' : 'Escolha uma tecnica.');
                          }} 
                          disabled={activeUnit.hasActed || isActionBusy}
                        >
                            <span className={`${isMobile ? 'w-3' : 'w-5'} text-cyan-300 shrink-0`}>{actionMenu === 'SKILLS' ? '►' : ''}</span>
                            <FF6ActionIcon type="sparkle" size={isMobile ? 15 : 18} />
                            <span className="truncate">{actionLabel}</span>
                        </button>
                      );
                    })()}

                    {(() => {
                      const heroCanCast = canHeroUseMagic(activeUnit);
                      if (!heroCanCast) return null;
                      const isSilenced = activeUnit.debuffs?.some(d => d.type === 'silence');
                      const learnedMagics = COMBAT_MAGICS_DATA.filter(magic => isSpellLearnedByHero(magic, activeUnit.magics));
                      const hasSpells = learnedMagics.length > 0;

                      return (
                        <button 
                          id="ff6_cmd_magic"
                          style={isMobile ? undefined : { fontSize: '35px', lineHeight: '16px' }}
                          className={`flex items-center gap-1 sm:gap-1.5 text-left hover:bg-white/20 rounded disabled:opacity-40 transition-colors ${
                            isMobile ? 'px-1.5 py-0.5 min-h-[28px] sm:min-h-[30px] text-xs sm:text-sm font-black leading-snug' : 'p-1'
                          } ${actionMenu === 'MAGIC' ? 'text-cyan-300 bg-white/10' : isSilenced ? 'text-amber-400' : !hasSpells ? 'text-slate-400' : 'text-white'}`} 
                          onClick={() => { 
                            if (isSilenced) {
                              soundFX.playCancel();
                              showActionText(`${activeUnit.name || 'Heroi'} esta sob Silencio e nao pode conjurar magias!`);
                              return;
                            }
                            if (!hasSpells) {
                              soundFX.playCancel();
                              showActionText(`${activeUnit.name || 'Heroi'} nao possui magias aprendidas no grimorio.`);
                              return;
                            }
                            soundFX.playSelect(); 
                            setSelectedItemForTarget(null);
                            setSelectedSubItem(null);
                            setActionMenu('MAGIC'); 
                            setSelectedAction(null); 
                            showActionText('Escolha uma magia.');
                          }} 
                          disabled={activeUnit.hasActed || isActionBusy || !hasSpells}
                        >
                            <span className={`${isMobile ? 'w-3' : 'w-5'} text-cyan-300 shrink-0`}>{actionMenu === 'MAGIC' ? '►' : ''}</span>
                            <FF6ActionIcon type="wand" size={isMobile ? 15 : 18} />
                            <span className="truncate">
                              Magia {isMobile
                                ? (isSilenced ? '- SIL' : !hasSpells ? '- NADA' : '')
                                : (isSilenced ? '- SILENCIO' : !hasSpells ? '- SEM MAGIA' : '')}
                            </span>
                        </button>
                      );
                    })()}

                    <button 
                      id="btn-item-combat"
                      style={isMobile ? undefined : { fontSize: '35px', lineHeight: '16px' }}
                      className={`flex items-center gap-1 sm:gap-1.5 text-left hover:bg-white/20 rounded disabled:opacity-40 transition-colors ${
                        isMobile ? 'px-1.5 py-0.5 min-h-[28px] sm:min-h-[30px] text-xs sm:text-sm font-black leading-snug' : 'p-1'
                      } ${actionMenu === 'ITEM' ? 'text-cyan-300 bg-white/10' : 'text-white'}`} 
                      onClick={() => { 
                        soundFX.playSelect(); 
                        setSelectedItemForTarget(null);
                        setSelectedSubItem(null);
                        setActionMenu('ITEM'); 
                        setSelectedAction(null); 
                        showActionText('Escolha um item da bolsa.');
                      }} 
                      disabled={activeUnit.hasActed || isActionBusy}
                    >
                        <span className={`${isMobile ? 'w-3' : 'w-5'} text-cyan-300 shrink-0`}>{actionMenu === 'ITEM' ? '►' : ''}</span>
                        <FF6ActionIcon type="potion" size={isMobile ? 15 : 18} />
                        <span className="truncate">Item</span>
                    </button>

                    {(() => {
                      const isPrologueEscapeLocked = mapId === 'FOREST_PROLOGUE' && prologueEscapeScolded;
                      return (
                        <button 
                          id="btn-escape-combat"
                          style={isMobile ? undefined : { fontSize: '35px', lineHeight: '16px' }}
                          title={isPrologueEscapeLocked ? 'Sem fuga na primeira batalha!' : undefined}
                          className={`flex items-center gap-1 sm:gap-1.5 text-left rounded transition-colors ${
                            isMobile ? 'px-1.5 py-0.5 min-h-[28px] sm:min-h-[30px] text-xs sm:text-sm font-black leading-snug' : 'p-1'
                          } ${
                            isPrologueEscapeLocked
                              ? 'opacity-35 cursor-not-allowed text-red-400/70 line-through'
                              : 'hover:bg-white/20 disabled:opacity-40 text-slate-300 hover:text-white'
                          }`} 
                          onClick={handleEscape} 
                          disabled={isTurnTransitioning || isActionBusy || isPrologueEscapeLocked}
                        >
                            <span className={`${isMobile ? 'w-3' : 'w-5'} shrink-0`}></span>
                            <FF6ActionIcon type="escape" size={isMobile ? 15 : 18} />
                            <span className="truncate">Fugir</span>
                        </button>
                      );
                    })()}

                    <button 
                      id="btn-end-turn-combat"
                      style={isMobile ? undefined : { fontSize: '35px', lineHeight: '16px' }}
                      className={`mt-auto flex items-center gap-1 sm:gap-1.5 text-left hover:bg-white/20 rounded disabled:opacity-40 text-slate-300 hover:text-white ${
                        isMobile ? 'px-1.5 py-0.5 min-h-[28px] sm:min-h-[30px] text-xs sm:text-sm font-black leading-snug' : 'p-1'
                      }`} 
                      onClick={() => { soundFX.playSelect(); nextTurn(); }} 
                      disabled={isTurnTransitioning || isActionBusy}
                    >
                        <span className={`${isMobile ? 'w-3' : 'w-5'} shrink-0`}></span>
                        <FF6ActionIcon type="inn" size={isMobile ? 15 : 18} />
                        <span className="truncate">Fim Turno</span>
                    </button>
                </div>
             ) : (
                <div className="flex flex-col items-center justify-center h-full">
                    <span className={`text-red-400 animate-pulse text-center ${isMobile ? 'text-xs' : ''}`}>TURNO<br/>INIMIGO</span>
                </div>
             )}
          </div>

          {/* Right Panel: Party Status OR Action Submenu (Tecnica, Magia, Item) */}
          <div 
            className={`flex-1 rounded-lg border-slate-200 flex flex-col shadow-[inset_0_0_0_2px_#000,0_4px_6px_rgba(0,0,0,0.5)] overflow-hidden relative ${
              isMobile ? 'border-[3px] p-1.5' : 'border-[4px] p-2 md:p-3'
            }`}
            style={{ background: 'linear-gradient(to bottom, #1e3a8a 0%, #000000 100%)' }}
          >
             {/* Submenu: Tecnicas */}
             {activeUnit?.isPlayer && actionMenu === 'SKILLS' ? (
                <div className="flex flex-col h-full overflow-hidden animate-fade-in font-mono">
                     <div className="flex items-center justify-between border-b-2 border-slate-600 pb-1 mb-1.5 shrink-0">
                        <div className="flex items-center gap-2">
                            <span 
                              className="text-white font-black tracking-wider text-xs sm:text-base"
                              style={isMobile ? undefined : { fontSize: '35px', lineHeight: '16px' }}
                            >
                              {(activeUnit.heroClass === 'Lifye' || activeUnit.heroClass === 'Lifye Despertada') ? 'FERRAMENTAS' : 'TECNICAS'}
                            </span>
                            <span 
                              className="text-cyan-300 font-bold text-xs sm:text-base"
                              style={isMobile ? undefined : { fontSize: '35px', lineHeight: '16px' }}
                            >
                              SP {Math.min(getHeroMaxSp(activeUnit), activeUnit.stats.sp || 0)}/{getHeroMaxSp(activeUnit)}
                            </span>
                        </div>
                        <button 
                          onClick={() => { soundFX.playCancel(); setActionMenu('MAIN'); setSelectedAction(null); setSelectedSubItem(null); setSelectedItemForTarget(null); }}
                          className="min-h-[34px] px-2.5 py-0.5 rounded bg-black/40 border border-cyan-400/50 text-cyan-300 hover:text-white font-bold tracking-wider transition-colors text-xs sm:text-base"
                        >
                          <span style={isMobile ? undefined : { fontSize: '35px', lineHeight: '16px' }}>Voltar</span>
                        </button>
                    </div>
                    
                    <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-1 overflow-y-auto custom-scrollbar pr-1 text-xs sm:text-base md:text-xl">
                        {(CLASS_SKILLS_DATA[activeUnit.heroClass || 'Cavalheiro'] || CLASS_SKILLS_DATA['Cavalheiro']).map((skill, idx) => {
                            const unitLevel = activeUnit.level || 1;
                            const reqLevel = skill.minLevel ?? 3;
                            const isLevelUnlocked = unitLevel >= reqLevel;
                            const isAffordable = (activeUnit.stats.sp || 0) >= skill.cost;
                            const isSelected = selectedAction === 'SKILL' && selectedSubItem === skill.id;
                            const canUse = isLevelUnlocked && isAffordable && !isActionBusy;
                            const isSupportSkill = skill.kind === 'heal_ally' || skill.kind === 'heal_party' || skill.kind === 'self_haste_shield';
                            const tagColorClass = isSupportSkill
                              ? 'text-emerald-300'
                              : skill.kind === 'strike_shield' || skill.kind === 'aoe_enemies'
                                ? 'text-sky-300'
                                : 'text-amber-300';

                            return (
                                <button
                                  key={`combat_skill_${skill.id}_${idx}`}
                                  onClick={() => {
                                      if (!isLevelUnlocked) {
                                        soundFX.playCancel();
                                        showActionText(`${skill.name} esta bloqueada! Requer Nivel ${reqLevel}.`);
                                        return;
                                      }
                                      if (!isAffordable) {
                                        soundFX.playCancel();
                                        showActionText(`SP insuficiente para ${skill.name}! Requer ${skill.cost} SP.`);
                                        return;
                                      }
                                      if (isActionBusy) return;
                                      soundFX.playSelect();
                                      setSelectedItemForTarget(null);
                                      setSelectedSubItem(skill.id);
                                      setSelectedAction('SKILL');
                                      if (skill.kind === 'self_haste_shield') {
                                        showActionText(`${skill.name}: Clique em ${activeUnit.name || 'Lifye'} no grid`);
                                      } else if (skill.kind === 'heal_party') {
                                        showActionText(`${skill.name}: Selecione qualquer aliado para curar o grupo`);
                                      } else if (skill.kind === 'heal_ally') {
                                        showActionText(`${skill.name}: Selecione um aliado no grid`);
                                      } else if (skill.kind === 'aoe_enemies') {
                                        showActionText(`${skill.name}: Clique em qualquer inimigo para acertar todos`);
                                      } else {
                                        showActionText(`${skill.name}: Selecione o inimigo no grid`);
                                      }
                                  }}
                                  disabled={!canUse}
                                  className={`min-h-[36px] flex items-center justify-between px-2 py-1 rounded text-left transition-colors uppercase ${
                                      isSelected
                                        ? 'text-cyan-300 bg-white/20'
                                        : !isLevelUnlocked
                                          ? 'text-slate-500 bg-black/20 cursor-not-allowed opacity-60'
                                          : isAffordable
                                            ? 'text-white hover:bg-white/15'
                                            : 'text-slate-400 cursor-not-allowed'
                                  }`}
                                >
                                     <div className="flex items-center gap-1 min-w-0">
                                        <span className="w-4 text-cyan-300 shrink-0">{isSelected ? '►' : ' '}</span>
                                        <span 
                                          className={`font-black shrink-0 text-[11px] sm:text-xs ${tagColorClass}`}
                                          style={isMobile ? undefined : { fontSize: '26px', lineHeight: '16px' }}
                                        >
                                          {skill.tag}
                                        </span>
                                        <span 
                                          className="truncate font-bold text-xs sm:text-base"
                                          style={isMobile ? undefined : { fontSize: '35px', lineHeight: '16px' }}
                                        >
                                          {skill.name}
                                        </span>
                                    </div>
                                    <span 
                                      className={`font-mono shrink-0 ml-2 text-xs sm:text-base ${!isLevelUnlocked ? 'text-amber-400' : isAffordable ? 'text-cyan-300' : 'text-red-400'}`}
                                      style={isMobile ? undefined : { fontSize: '35px', lineHeight: '16px' }}
                                    >
                                        {!isLevelUnlocked ? `NV ${reqLevel}` : `${skill.cost} SP`}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                    <div className="pt-1 mt-1 border-t border-slate-700/80 text-[11px] sm:text-xs md:text-sm text-slate-300 truncate shrink-0">
                        {(() => {
                          const skills = (CLASS_SKILLS_DATA[activeUnit.heroClass || 'Cavalheiro'] || CLASS_SKILLS_DATA['Cavalheiro']);
                          const selected = skills.find(s => s.id === selectedSubItem);
                          if (selected) {
                            const req = selected.minLevel ?? 3;
                            const isUnlocked = (activeUnit.level || 1) >= req;
                            return isUnlocked ? `${selected.tag} - ${selected.desc}` : `Bloqueado - Requer Nivel ${req}. ${selected.desc}`;
                          }
                          return (activeUnit.heroClass === 'Lifye' || activeUnit.heroClass === 'Lifye Despertada') ? 'Selecione uma ferramenta' : 'Selecione uma tecnica';
                        })()}
                    </div>
                </div>
             ) : activeUnit?.isPlayer && actionMenu === 'MAGIC' ? (
                /* Submenu: Magias */
                <div className="flex flex-col h-full overflow-hidden animate-fade-in font-mono">
                    <div className="flex items-center justify-between border-b-2 border-slate-600 pb-1 mb-1.5 shrink-0">
                        <div className="flex items-center gap-2">
                            <span 
                               className="text-white text-xs sm:text-base md:text-xl font-black tracking-wider"
                               style={isMobile ? undefined : { fontSize: '35px', lineHeight: '16px' }}
                            >
                              MAGIAS
                            </span>
                            <span 
                               className="text-cyan-300 font-bold text-xs sm:text-base"
                               style={isMobile ? undefined : { fontSize: '35px', lineHeight: '16px' }}
                            >
                              MP {activeUnit.stats.mp}/{activeUnit.stats.maxMp}
                            </span>
                        </div>
                        <button 
                          onClick={() => { soundFX.playCancel(); setActionMenu('MAIN'); setSelectedAction(null); setSelectedSubItem(null); setSelectedItemForTarget(null); }}
                          className="min-h-[34px] px-2.5 py-0.5 rounded bg-black/40 border border-cyan-400/50 text-cyan-300 hover:text-white font-bold tracking-wider transition-colors text-xs sm:text-base"
                        >
                          <span style={isMobile ? undefined : { fontSize: '35px', lineHeight: '16px' }}>Voltar</span>
                        </button>
                    </div>

                    <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-1 overflow-y-auto custom-scrollbar pr-1 text-xs sm:text-base md:text-xl">
                        {(() => {
                          const learnedMagics = COMBAT_MAGICS_DATA.filter(magic => isSpellLearnedByHero(magic, activeUnit.magics));
                          if (learnedMagics.length === 0) {
                            return (
                              <div className="col-span-2 py-6 text-center text-slate-400 text-xs sm:text-base">
                                <span style={isMobile ? undefined : { fontSize: '30px', lineHeight: '18px' }}>
                                  Nenhuma magia aprendida no grimorio
                                </span>
                              </div>
                            );
                          }
                          return learnedMagics.map((magic, idx) => {
                            const isAffordable = activeUnit.stats.mp >= magic.cost;
                            const isSelected = selectedAction === 'MAGIC' && selectedSubItem === magic.name;
                            const isAllyTarget = magic.targetType === 'ally' || magic.targetType === 'all_allies';

                            return (
                                <button
                                  key={`combat_magic_${magic.name}_${idx}`}
                                  onClick={() => {
                                      if (!isAffordable || isActionBusy) return;
                                      soundFX.playSelect();
                                      setSelectedItemForTarget(null);
                                      setSelectedSubItem(magic.name);
                                      setSelectedAction('MAGIC');
                                      if (isAllyTarget) {
                                        showActionText(`${magic.name} - ${magic.category}: Selecione um aliado no grid`);
                                      } else {
                                        showActionText(`${magic.name} - ${magic.category}: Selecione um inimigo no grid`);
                                      }
                                  }}
                                  disabled={!isAffordable || isActionBusy}
                                  className={`min-h-[36px] flex items-center justify-between px-2 py-1 rounded text-left transition-colors uppercase ${
                                      isSelected
                                        ? 'text-cyan-300 bg-white/20'
                                        : isAffordable
                                          ? 'text-white hover:bg-white/15'
                                          : 'text-slate-500 cursor-not-allowed'
                                  }`}
                                >
                                    <div className="flex items-center gap-1.5 min-w-0">
                                        <span className="w-3 text-cyan-300 shrink-0">{isSelected ? '►' : ' '}</span>
                                        <FF6MagicIcon category={magic.category} element={magic.element} size={isMobile ? 14 : 18} />
                                        <span 
                                          className="truncate font-bold text-xs sm:text-base"
                                          style={isMobile ? undefined : { fontSize: '32px', lineHeight: '16px' }}
                                        >
                                          {magic.name}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-1 shrink-0 ml-2">
                                        <span 
                                          className={`font-mono text-xs sm:text-base ${isAffordable ? 'text-cyan-300' : 'text-red-400'}`}
                                          style={isMobile ? undefined : { fontSize: '30px', lineHeight: '16px' }}
                                        >
                                          {magic.cost} MP
                                        </span>
                                    </div>
                                </button>
                            );
                          });
                        })()}
                    </div>
                    <div className="pt-1 mt-1 border-t border-slate-700/80 text-[11px] sm:text-xs md:text-sm text-slate-300 flex items-center justify-between shrink-0 truncate">
                        {(() => {
                          const learnedMagics = COMBAT_MAGICS_DATA.filter(magic => isSpellLearnedByHero(magic, activeUnit.magics));
                          const curr = learnedMagics.find(m => m.name === selectedSubItem);
                          if (!curr) {
                            return (
                              <span className="truncate">
                                {learnedMagics.length > 0 
                                  ? 'Selecione uma magia - Branco: Cura | Preto: Ataque | Cinza: Efeito'
                                  : 'Adquira tomos magicos nas cidades para aprender novos feiticos'}
                              </span>
                            );
                          }
                          const b = getMagicDotBadge(curr.category);
                          return (
                            <div className="flex items-center gap-2 truncate">
                              <span className={`text-sm sm:text-base ${b.dotColorClass}`}>{b.dotSymbol}</span>
                              <span className="text-yellow-300 font-bold">{curr.category}:</span>
                              <span className="truncate">{curr.desc}</span>
                            </div>
                          );
                        })()}
                    </div>
                </div>
             ) : activeUnit?.isPlayer && actionMenu === 'ITEM' ? (
                selectedItemForTarget ? (
                    /* Submenu: Selecao de Alvo para Item Consumivel */
                    <div className="flex flex-col h-full overflow-hidden animate-fade-in font-mono">
                        <div className="flex items-center justify-between border-b-2 border-slate-600 pb-1 mb-1 shrink-0">
                            <div className="flex items-center gap-2 min-w-0">
                                <span 
                                  className="text-yellow-400 font-black shrink-0 text-xs sm:text-base"
                                  style={isMobile ? undefined : { fontSize: '32px', lineHeight: '16px' }}
                                >
                                  ► ALVO:
                                </span>
                                <span 
                                  className="text-white font-black truncate text-xs sm:text-base"
                                  style={isMobile ? undefined : { fontSize: '32px', lineHeight: '16px' }}
                                >
                                  {selectedItemForTarget.name}
                                </span>
                            </div>
                            <button 
                              onClick={() => { soundFX.playCancel(); setSelectedItemForTarget(null); }}
                              className="min-h-[34px] px-2.5 py-0.5 rounded bg-black/40 border border-cyan-400/50 text-cyan-300 hover:text-white font-bold tracking-wider transition-colors cursor-pointer shrink-0 text-xs sm:text-base"
                            >
                              <span style={isMobile ? undefined : { fontSize: '32px', lineHeight: '16px' }}>Voltar</span>
                            </button>
                        </div>

                        <div className="text-[11px] sm:text-xs text-cyan-300 mb-1 shrink-0 font-bold uppercase tracking-wider">
                            Escolha o alvo - si mesmo ou aliado:
                        </div>

                        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-1.5 overflow-y-auto custom-scrollbar pr-1">
                            {units.filter(u => u.isPlayer).map((hero) => {
                                const isSelf = hero.id === activeUnit.id;
                                const isDefeated = hero.stats.hp <= 0;
                                const isRevive = !!selectedItemForTarget.revive;
                                const isValid = isRevive ? isDefeated : !isDefeated;
                                return (
                                    <button
                                      key={`target_hero_${hero.id}`}
                                      onClick={() => handleUseItem(selectedItemForTarget, hero)}
                                      disabled={!isValid || isActionBusy}
                                      className={`min-h-[40px] flex flex-col p-1.5 rounded border text-left transition-all ${
                                          isValid
                                            ? 'bg-slate-900/80 hover:bg-blue-900/60 border-slate-600 hover:border-yellow-400 cursor-pointer shadow hover:scale-[1.01]'
                                            : 'bg-black/50 border-slate-800 opacity-50 cursor-not-allowed'
                                      }`}
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-1.5 min-w-0">
                                                <span className="text-yellow-400 text-xs sm:text-sm">►</span>
                                                <span 
                                                  className={`font-black truncate text-xs sm:text-base ${isSelf ? 'text-yellow-300' : 'text-white'}`}
                                                  style={isMobile ? undefined : { fontSize: '28px', lineHeight: '18px' }}
                                                >
                                                  {hero.name}
                                                </span>
                                                <span className="text-[9px] sm:text-[10px] px-1 sm:px-1.5 py-0.5 rounded bg-blue-950 border border-slate-500 text-cyan-300 font-bold tracking-tight shrink-0">
                                                  {isSelf ? 'SI MESMO' : 'ALIADO'}
                                                </span>
                                            </div>
                                            {isDefeated ? (
                                                <span className="text-red-400 text-[11px] sm:text-xs font-black shrink-0">DERROTADO</span>
                                            ) : (
                                                <span className="text-emerald-400 text-[11px] sm:text-xs font-black shrink-0">HP {hero.stats.hp} / {hero.stats.maxHp}</span>
                                            )}
                                        </div>
                                        {!isDefeated && (canHeroUseMagic(hero) || canHeroUseTechniques(hero)) && (
                                            <div className="flex items-center gap-3 text-[11px] sm:text-xs text-slate-300 mt-0.5 pl-4">
                                                {canHeroUseMagic(hero) && <span>MP {hero.stats.mp} / {hero.stats.maxMp}</span>}
                                                {canHeroUseTechniques(hero) && <span>SP {Math.min(getHeroMaxSp(hero), hero.stats.sp || 0)} / {getHeroMaxSp(hero)}</span>}
                                            </div>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                ) : (
                /* Submenu: Itens */
                <div className="flex flex-col h-full overflow-hidden animate-fade-in font-mono">
                    <div className="flex items-center justify-between border-b-2 border-slate-600 pb-1 mb-1.5 shrink-0">
                        <span 
                          className="text-white font-black tracking-wider text-xs sm:text-base"
                          style={isMobile ? undefined : { fontSize: '35px', lineHeight: '16px' }}
                        >
                          ITENS
                        </span>
                        <button 
                          onClick={() => { soundFX.playCancel(); setActionMenu('MAIN'); setSelectedAction(null); setSelectedSubItem(null); setSelectedItemForTarget(null); }}
                          className="min-h-[34px] px-2.5 py-0.5 rounded bg-black/40 border border-cyan-400/50 text-cyan-300 hover:text-white font-bold tracking-wider transition-colors text-xs sm:text-base"
                        >
                          <span style={isMobile ? undefined : { fontSize: '35px', lineHeight: '16px' }}>Voltar</span>
                        </button>
                    </div>

                    <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-1 overflow-y-auto custom-scrollbar pr-1 text-xs sm:text-base md:text-xl">
                        {currentInventory.length === 0 ? (
                            <div className="col-span-2 text-center text-slate-400 py-4 font-mono text-xs sm:text-base">
                                Nenhum item na mochila
                            </div>
                        ) : (
                            currentInventory.map((item, idx) => {
                                const count = item.count || 0;
                                const hasItem = count > 0;
                                return (
                                    <button
                                      key={`combat_item_${item.id}_${idx}`}
                                      onClick={() => handleUseItem(item)}
                                      disabled={!hasItem || isActionBusy || activeUnit.hasActed}
                                      className={`min-h-[36px] flex items-center justify-between px-2 py-1 rounded text-left transition-colors uppercase ${
                                          hasItem && !activeUnit.hasActed
                                            ? 'text-white hover:bg-white/15 cursor-pointer'
                                            : 'text-slate-500 cursor-not-allowed'
                                      }`}
                                    >
                                        <div className="flex items-center gap-1 min-w-0">
                                            <span className="w-4 text-cyan-300 shrink-0">{hasItem ? '►' : ' '}</span>
                                            <span 
                                              className="truncate font-bold text-xs sm:text-base"
                                              style={isMobile ? undefined : { fontSize: '35px', lineHeight: '16px' }}
                                            >
                                              {item.name}
                                            </span>
                                        </div>
                                        <span 
                                          className={`font-mono shrink-0 ml-2 text-xs sm:text-base ${hasItem ? 'text-cyan-300' : 'text-slate-600'}`}
                                          style={isMobile ? undefined : { fontSize: '35px', lineHeight: '16px' }}
                                        >
                                            x{count}
                                        </span>
                                    </button>
                                );
                            })
                        )}
                    </div>
                    <div className="pt-1 mt-1 border-t border-slate-700/80 text-[11px] sm:text-xs md:text-sm text-slate-300 truncate shrink-0">
                        Selecione um item para utilizar em si mesmo ou nos aliados
                    </div>
                </div>
                )
             ) : (
                /* Default: Party Status HP/MP/SP Bars */
                isMobile ? (
                  <div className="flex flex-col gap-1 h-full justify-around overflow-y-auto custom-scrollbar pr-0.5">
                    {units.filter(u => u.isPlayer).map((player) => {
                      const isDefeated = player.stats.hp <= 0;
                      const isActiveHero = activeUnit?.id === player.id;
                      return (
                        <div
                          key={player.id}
                          className={`flex flex-col gap-0.5 px-1.5 py-1 rounded border-b border-blue-400/20 last:border-b-0 ${
                            isDefeated
                              ? 'text-red-500/70 bg-red-950/20'
                              : isActiveHero
                                ? 'text-cyan-300 bg-cyan-950/40 border border-cyan-400/40'
                                : 'text-slate-100'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1 leading-snug">
                            <span className="truncate flex-1 text-xs sm:text-sm font-black tracking-wide">
                              {isActiveHero ? '► ' : ''}{player.name || player.heroClass || 'Heroi'}
                            </span>
                            {isDefeated ? (
                              <span className="text-red-400 shrink-0 text-xs font-black">DERROTADO</span>
                            ) : (
                              <span className="text-emerald-300 shrink-0 font-mono text-xs sm:text-sm font-black">
                                HP {player.stats.hp}
                              </span>
                            )}
                          </div>
                          {!isDefeated && (canHeroUseMagic(player) || canHeroUseTechniques(player)) && (
                            <div className="flex items-center gap-2 text-xs leading-tight">
                              {canHeroUseMagic(player) && (
                                <span className="text-cyan-200 shrink-0 font-mono font-bold text-xs">
                                  MP {player.stats.mp}
                                </span>
                              )}
                              {canHeroUseTechniques(player) && (
                                <div className="flex-1 flex items-center gap-1.5 min-w-0">
                                  <span className="text-amber-300 shrink-0 font-bold text-[11px]">SP</span>
                                  <div className="flex-1 h-2 sm:h-2.5 bg-slate-900 border border-slate-500 rounded overflow-hidden">
                                    <div
                                      className="h-full bg-gradient-to-r from-amber-600 to-yellow-400 transition-all"
                                      style={{ width: `${(Math.min(getHeroMaxSp(player), player.stats.sp || 0) / Math.max(1, getHeroMaxSp(player))) * 100}%` }}
                                    />
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                <div className="flex flex-col gap-1 md:gap-2 h-full justify-around text-xl md:text-3xl">
                   {units.filter(u => u.isPlayer).map((player) => {
                       const isDefeated = player.stats.hp <= 0;
                       return (
                         <div 
                           key={player.id} 
                           className={`flex items-center tracking-widest ${
                             isDefeated 
                               ? 'text-red-500/70' 
                               : activeUnit?.id === player.id 
                                 ? 'text-cyan-300 drop-shadow-[0_0_8px_rgba(6,182,212,0.8)]' 
                                 : 'text-slate-100'
                           }`}
                         >
                             <div className="w-40 md:w-64 truncate flex items-center gap-2">
                                {player.name || player.heroClass || 'Heroi'}
                             </div>
                             {isDefeated ? (
                               <div className="flex-1 text-center font-bold text-red-500 tracking-widest text-lg md:text-2xl">
                                 DERROTADO
                               </div>
                             ) : (
                               <>
                                 <div className="w-32 md:w-40 text-right pr-2 md:pr-4">HP {player.stats.hp.toString().padStart(3, '0')}</div>
                                 <div className="w-32 md:w-40 text-right pr-2 md:pr-4">
                                    {canHeroUseMagic(player) ? `MP ${player.stats.mp.toString().padStart(3, '0')}` : ''}
                                 </div>
                                 {canHeroUseTechniques(player) ? (
                                   <div className="flex-1 flex items-center gap-2">
                                      <span className="text-lg md:text-2xl text-amber-300">SP</span>
                                      <div className="flex-1 h-3 md:h-4 bg-slate-900 border border-slate-500 rounded overflow-hidden">
                                         <div className="h-full bg-gradient-to-r from-amber-600 to-yellow-400 transition-all" style={{ width: `${(Math.min(getHeroMaxSp(player), player.stats.sp || 0) / Math.max(1, getHeroMaxSp(player))) * 100}%` }} />
                                      </div>
                                   </div>
                                 ) : (
                                   <div className="flex-1" />
                                 )}
                               </>
                             )}
                         </div>
                       );
                   })}
                 </div>
                )
             )}
          </div>
      </div>
        )
      )}
    </div>
  );
};
