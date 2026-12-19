import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { Player, Enemy, EnemyType, EntityStats, Weapon, MapTile, MapId, Hero, HeroClass, TownNPC, NPCMovementType, NPCSpriteType, Cutscene, MoveStepResult } from '../types';
import { MAPS, TILE_SIZE, ENEMY_TEMPLATES, isLifyeModePlayer, canAccessSecretRift } from '../constants';
import { generateTextures } from '../utils/textures';
import { MinimapOverlay } from './MinimapOverlay';
import { TOWN_CONFIGS, TOWNS_CONFIG, getTownBuildingAt } from '../data/townData';
import { getCompanionForestDialogue } from '../utils/dialogueAdapter';
import { useGameState } from '../context/GameStateContext';
import { useDeviceMode } from '../context/DeviceModeContext';
import { getBossMapSpriteCanvas } from '../utils/bossMapSprites';
import { drawOverworldTile } from '../utils/overworldTerrain';
import { soundFX } from '../utils/audio';
import { FF6StatusIcon, StatusEffectType } from './FF6Icons';
import { filterFieldPersistentDebuffs } from '../utils/magicData';
import {
  PEACEFUL_MONSTER_NPCS,
  TOWN_FESTIVALS,
  PeacefulBadgeType,
  isPeacefulFestivalBlocking,
  isPeacefulWorldActive,
} from '../data/peacefulWorld';
import {
  drawFestivalGroundDecor,
  drawFestivalOverhead,
  drawFriendlyMonster,
} from '../utils/peacefulSprites';

type ExplorationProps = {
  mapId: MapId;
  player: Player;
  enemies: { id: string; name: string; x: number; y: number; emoji: string; type: EnemyType }[];
  artifacts: { id: string; x: number; y: number; emoji: string }[];
  onMove: (dx: number, dy: number, expectedFromX?: number, expectedFromY?: number) => MoveStepResult;
  onInteract: (facingDir: FacingDir) => void;
  onInteractNpc?: (npc: TownNPC) => void;
  onEquipWeapon: (wType: string) => void;
  onBlockedBridge?: () => void;
  onBlockedStep?: (targetX: number, targetY: number) => void;
  isMenuOpen?: boolean;
  onToggleMenu?: () => void;
  isCutsceneActive?: boolean;
  activeCutscene?: Cutscene | null;
  cutsceneStepIndex?: number;
  onCutsceneStepAdvance?: (nextIndex: number) => void;
  onCutsceneActorPosition?: (x: number, y: number, dir: FacingDir) => void;
  onCutsceneEvent?: (eventName: 'evolve_party' | 'play_lockes_theme') => void;
  activeTownNpcPosition?: { x: number; y: number } | null;
  onDialogPositionHint?: (pos: 'top' | 'bottom') => void;
};

// Facing directions: 0 = Down, 1 = Up, 2 = Left, 3 = Right
export type FacingDir = 0 | 1 | 2 | 3;

interface TrailNode {
  x: number;
  y: number;
  dir: FacingDir;
}

export interface DynamicNPC {
  id: string;
  name: string;
  role: string;
  dialogue: string[];
  spriteType: NPCSpriteType;
  movementType: NPCMovementType;
  facingDir: FacingDir;
  x: number;
  y: number;
  visualX: number;
  visualY: number;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  isMoving: boolean;
  moveStartTime: number;
  moveDuration: number;
  nextActionTime: number;
  patrolDir: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  patrolRange: number;
  hero?: Hero;
  heroIndex?: number;
  lunchSeated?: boolean;
  lunchHandItem?: 'mug' | 'bread';
  lunchIdleMs?: number;
  bossSpriteId?: EnemyType;
  friendlyMonsterType?: EnemyType;
  peaceBadge?: PeacefulBadgeType;
  breadEating?: boolean;
}

export type HeroIdleMode = 'none' | 'aura' | 'wait' | 'lunch' | 'communicator' | 'sit_observe';

export interface HeroIdleRenderState {
  mode: HeroIdleMode;
  auraAlpha: number;
  idleTimeMs: number;
  handItem?: 'mug' | 'bread';
}

export interface HeroDebuffRenderState {
  debuffs: string[];
  freezeRole?: 'frozen' | 'pusher';
  pushDir?: FacingDir;
}

interface DustParticle {
  wx: number;
  wy: number;
  vx: number;
  vy: number;
  size: number;
  born: number;
  life: number;
  color: string;
}

interface AfterimageGhost {
  wx: number;
  wy: number;
  dir: FacingDir;
  born: number;
  life: number;
  color: string;
  dx: number;
  dy: number;
}

interface LightningStepArc {
  wx: number;
  wy: number;
  born: number;
  life: number;
  seed: number;
}

interface TreeBird {
  key: string;
  homeTileX: number;
  homeTileY: number;
  wx: number;
  wy: number;
  vx: number;
  vy: number;
  altitude: number;
  vz: number;
  state: 'perched' | 'flying' | 'away';
  startleTime: number;
  respawnAt: number;
  wingOffset: number;
  color: string;
  belly: string;
}

interface OverworldWindGust {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
  phase: number;
}

const AWAKENED_HERO_CLASSES = new Set<string>([
  'Cavaleiro',
  'Ninja',
  'Mestre',
  'Mago Branco Superior',
  'Mago Negro Superior',
  'Mago Vermelho Superior',
  'Lifye Despertada',
]);

function isAwakenedHeroClass(heroClass?: HeroClass | string): boolean {
  return Boolean(heroClass && AWAKENED_HERO_CLASSES.has(heroClass));
}

function getHeroAuraColors(heroClass?: HeroClass | string): { ring: string; glow: string; spark: string } {
  switch (heroClass) {
    case 'Cavaleiro':
    case 'Cavalheiro':
      return { ring: '96, 165, 250', glow: '250, 204, 21', spark: '#fef08a' };
    case 'Guerreiro':
      return { ring: '239, 68, 68', glow: '248, 113, 113', spark: '#fca5a5' };
    case 'Ladrao':
      return { ring: '52, 211, 153', glow: '16, 185, 129', spark: '#6ee7b7' };
    case 'Ninja':
      return { ring: '244, 63, 94', glow: '148, 163, 184', spark: '#fda4af' };
    case 'Monge':
    case 'Lutador':
    case 'Mestre':
      return { ring: '245, 158, 11', glow: '250, 204, 21', spark: '#fde047' };
    case 'Mago Branco':
    case 'Mago Branco Superior':
      return { ring: '125, 211, 252', glow: '248, 250, 252', spark: '#e0f2fe' };
    case 'Mago Negro':
    case 'Mago':
    case 'Mago Negro Superior':
      return { ring: '168, 85, 247', glow: '129, 140, 248', spark: '#d8b4fe' };
    case 'Mago Vermelho':
    case 'Mago Vermelho Superior':
      return { ring: '239, 68, 68', glow: '251, 191, 36', spark: '#fed7aa' };
    case 'Lifye':
      return { ring: '147, 197, 253', glow: '186, 230, 253', spark: '#e0f2fe' };
    case 'Lifye Despertada':
      return { ring: '56, 189, 248', glow: '129, 140, 248', spark: '#bae6fd' };
    default:
      return { ring: '148, 163, 184', glow: '226, 232, 240', spark: '#f8fafc' };
  }
}

const LUNCH_CHAT_LINES = [
  'Hora do almoço!',
  'Esse ensopado tá ótimo!',
  'Mais pão por favor!',
  'Merecemos uma pausa.',
  'Alguém quer mais água?',
  'Melhor comida de Eldoria!',
  'Daqui a pouco a gente segue.',
];

const SAGE_LUNCH_LINES = [
  'Na minha época o ensopado era melhor!',
  'Ótimo almoço, jovens heróis!',
  'Meus velhos ossos agradecem a pausa.',
  'Mais pão para este velho sábio!',
];

const FOREST_TERRAIN_RENDER_MAP: MapTile[][] = (MAPS.FOREST_PROLOGUE || []).map(row =>
  row.map(ch => (ch === 'W' ? 'T' : ch === 'G' ? '.' : ch) as MapTile)
);

const LIFYE_COMM_LINES = [
  'Sem sinal por aqui...',
  'Comunicador sem rede.',
  'Outro universo mesmo...',
];

const LIFYE_OBSERVE_LINES = [
  '...',
  'Mundo curioso esse...',
  'Até que é tranquilo aqui.',
  'O vento daqui é diferente.',
];

const FOREST_FLOWER_SPOTS = [
  { ox: 7, oy: 9, c: '#f43f5e' },
  { ox: 21, oy: 11, c: '#facc15' },
  { ox: 13, oy: 22, c: '#e0f2fe' },
  { ox: 24, oy: 23, c: '#c084fc' },
];

const createLightGlowCanvas = (radius: number, innerRgba: string, midRgba: string, outerRgba: string) => {
  if (typeof document === 'undefined') return null;
  const size = radius * 2;
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const octx = off.getContext('2d');
  if (!octx) return null;
  const grad = octx.createRadialGradient(radius, radius, 2, radius, radius, radius);
  grad.addColorStop(0, innerRgba);
  grad.addColorStop(0.55, midRgba);
  grad.addColorStop(1, outerRgba);
  octx.fillStyle = grad;
  octx.beginPath();
  octx.arc(radius, radius, radius, 0, Math.PI * 2);
  octx.fill();
  return off;
};

let cachedLanternGlow: HTMLCanvasElement | null = null;
const getLanternGlowCanvas = () => {
  if (!cachedLanternGlow) {
    cachedLanternGlow = createLightGlowCanvas(
      Math.round(TILE_SIZE * 1.2),
      'rgba(253, 224, 71, 0.45)',
      'rgba(251, 146, 60, 0.18)',
      'rgba(0, 0, 0, 0)'
    );
  }
  return cachedLanternGlow;
};

let cachedRiftGlow: HTMLCanvasElement | null = null;
const getRiftGlowCanvas = () => {
  if (!cachedRiftGlow) {
    cachedRiftGlow = createLightGlowCanvas(
      Math.round(TILE_SIZE * 0.95),
      'rgba(217, 70, 239, 0.38)',
      'rgba(225, 29, 72, 0.22)',
      'rgba(0, 0, 0, 0)'
    );
  }
  return cachedRiftGlow;
};

let cachedCampfireGlow: HTMLCanvasElement | null = null;
const getCampfireGlowCanvas = () => {
  if (!cachedCampfireGlow) {
    cachedCampfireGlow = createLightGlowCanvas(
      26,
      'rgba(251, 146, 60, 0.35)',
      'rgba(249, 115, 22, 0.16)',
      'rgba(251, 146, 60, 0)'
    );
  }
  return cachedCampfireGlow;
};

let cachedLowHpGlow: HTMLCanvasElement | null = null;
const getLowHpGlowCanvas = () => {
  if (!cachedLowHpGlow) {
    cachedLowHpGlow = createLightGlowCanvas(
      20,
      'rgba(239, 68, 68, 0.42)',
      'rgba(220, 38, 38, 0.20)',
      'rgba(0, 0, 0, 0)'
    );
  }
  return cachedLowHpGlow;
};

const cachedHeroAuras = new Map<string, HTMLCanvasElement>();
const getHeroAuraCanvas = (glowColor: string, ringColor: string) => {
  const key = `${glowColor}_${ringColor}`;
  let cvs = cachedHeroAuras.get(key);
  if (!cvs) {
    cvs = createLightGlowCanvas(
      18,
      `rgba(${glowColor}, 0.24)`,
      `rgba(${ringColor}, 0.12)`,
      'rgba(0, 0, 0, 0)'
    ) || undefined;
    if (cvs) cachedHeroAuras.set(key, cvs);
  }
  return cvs;
};

const cachedBossAuras = new Map<string, HTMLCanvasElement>();
const getBossAuraCanvas = (colorInner: string, colorOuter: string) => {
  const key = `${colorInner}_${colorOuter}`;
  let cvs = cachedBossAuras.get(key);
  if (!cvs) {
    cvs = createLightGlowCanvas(36, colorInner, colorOuter, 'rgba(0, 0, 0, 0)') || undefined;
    if (cvs) cachedBossAuras.set(key, cvs);
  }
  return cvs;
};

let cachedSubterraneanHalo: HTMLCanvasElement | null = null;
const getSubterraneanHaloCanvas = () => {
  if (!cachedSubterraneanHalo) {
    const size = 300;
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const octx = off.getContext('2d');
    if (octx) {
      const half = size / 2;
      const grad = octx.createRadialGradient(half, half, 15, half, half, half);
      grad.addColorStop(0, 'rgba(251, 191, 36, 0.22)');
      grad.addColorStop(0.55, 'rgba(245, 158, 11, 0.10)');
      grad.addColorStop(1, 'rgba(15, 23, 42, 0.38)');
      octx.fillStyle = grad;
      octx.beginPath();
      octx.arc(half, half, half, 0, Math.PI * 2);
      octx.fill();
      cachedSubterraneanHalo = off;
    }
  }
  return cachedSubterraneanHalo;
};

export const Exploration: React.FC<ExplorationProps> = ({ 
  mapId, 
  player, 
  enemies, 
  artifacts, 
  onMove, 
  onInteract, 
  onInteractNpc,
  onBlockedBridge,
  onBlockedStep,
  isMenuOpen = false,
  onToggleMenu,
  isCutsceneActive = false,
  activeCutscene = null,
  cutsceneStepIndex = 0,
  onCutsceneStepAdvance,
  onCutsceneActorPosition,
  onCutsceneEvent,
  activeTownNpcPosition = null,
  onDialogPositionHint,
}) => {
  const { canMove } = useGameState();
  const { isMobile } = useDeviceMode();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasSizeRef = useRef<{ w: number; h: number }>({ w: 1280, h: 720 });
  const cameraSnapshotRef = useRef<{ cameraX: number; cameraY: number; zoom: number }>({ cameraX: 0, cameraY: 0, zoom: 1.3 });
  const textures = useMemo(() => generateTextures(TILE_SIZE), []);

  // Mode 7 / 3D tilt option: enabled by default on OVERWORLD & FOREST_PROLOGUE in PC mode; flat crisp 2D on mobile by default
  const [isTilted, setIsTilted] = useState((mapId === 'OVERWORLD' || mapId === 'FOREST_PROLOGUE') && !isMobile);
  const [facingDirState, setFacingDirState] = useState<FacingDir>(0);
  const [activeDpadDir, setActiveDpadDir] = useState<FacingDir | null>(null);

  // Keep tilt synced with OVERWORLD & FOREST_PROLOGUE on PC; keep crisp flat view on mobile by default
  useEffect(() => {
    if ((mapId === 'OVERWORLD' || mapId === 'FOREST_PROLOGUE') && !isMobile) {
      setIsTilted(true);
    } else {
      setIsTilted(false);
    }
  }, [mapId, isMobile]);

  // Use only player-created party
  const partyHeroes = useMemo<Hero[]>(() => {
    return player.party || [];
  }, [player.party]);

  const afflictedPartyMembers = useMemo(() => {
    return (player.party || [])
      .map(hero => ({
        id: hero.id,
        name: hero.name,
        debuffs: filterFieldPersistentDebuffs(hero.debuffs),
      }))
      .filter(entry => entry.debuffs.length > 0);
  }, [player.party]);

  // Movement State Machine with dynamic cadence based on party class evolution
  // STEP_DURATION: standard is 210ms per tile.
  // When classes evolve (Cavaleiro, Ninja, Mestre, Mago Superior), movement is 2x faster (105ms per tile)!
  const isPartyEvolved = Boolean(
    player.storyFlags?.class_promoted ||
    player.storyFlags?.cidadela_desafios_defeated ||
    player.storyFlags?.boss_desafio_defeated ||
    (partyHeroes && partyHeroes.length > 0 && partyHeroes.some(h =>
      ['Cavaleiro', 'Ninja', 'Mestre', 'Mago Branco Superior', 'Mago Negro Superior', 'Mago Vermelho Superior'].includes(h.heroClass)
    ))
  );
  const STEP_DURATION = isPartyEvolved ? 105 : 210;
  const stepDurationRef = useRef(STEP_DURATION);
  stepDurationRef.current = STEP_DURATION;
  
  const isMovingRef = useRef(false);
  const movementHaltedRef = useRef(false);
  const stepStartTimeRef = useRef(0);
  const moveDirectionRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const stepStartPosRef = useRef<{ x: number; y: number }>({ x: player.x, y: player.y });
  const stepTargetPosRef = useRef<{ x: number; y: number }>({ x: player.x, y: player.y });
  const lastCommittedPosRef = useRef<{ x: number; y: number }>({ x: player.x, y: player.y });
  const recentMoveTargetsRef = useRef<string[]>([]);
  const leaderDirRef = useRef<FacingDir>(0);

  // Trail history for up to 5 caterpillar followers (4 heroes + temporary Velho Sabio)
  const trailRef = useRef<TrailNode[]>([
    { x: player.x, y: player.y, dir: 0 },
    { x: player.x, y: player.y, dir: 0 },
    { x: player.x, y: player.y, dir: 0 },
    { x: player.x, y: player.y, dir: 0 },
    { x: player.x, y: player.y, dir: 0 },
  ]);

  // Current interpolated visual positions for camera and rendering
  const visualPositionsRef = useRef<Array<{ x: number; y: number; dir: FacingDir }>>([
    { x: player.x, y: player.y, dir: 0 },
    { x: player.x, y: player.y, dir: 0 },
    { x: player.x, y: player.y, dir: 0 },
    { x: player.x, y: player.y, dir: 0 },
    { x: player.x, y: player.y, dir: 0 },
  ]);

  // Track active held directional keys and mobile tap path
  const heldKeysRef = useRef<Set<string>>(new Set());
  const tapPathRef = useRef<Array<{ dx: number; dy: number }>>([]);
  const pendingTapInteractRef = useRef<FacingDir | null>(null);
  const tapMarkerRef = useRef<{ x: number; y: number; endTime: number } | null>(null);
  const bridgeBlockCooldownRef = useRef(0);
  const blockedStepCooldownRef = useRef(0);
  const lastActiveTimeRef = useRef<number>(typeof performance !== 'undefined' ? performance.now() : 0);
  const stepEffectsRef = useRef<{
    dust: DustParticle[];
    afterimages: AfterimageGhost[];
    lightning: LightningStepArc[];
    lastDustAt: number;
    lastTrailAt: number;
    lastBoltAt: number;
  }>({
    dust: [],
    afterimages: [],
    lightning: [],
    lastDustAt: 0,
    lastTrailAt: 0,
    lastBoltAt: 0,
  });
  const overworldAmbientRef = useRef<{
    initialized: boolean;
    gusts: OverworldWindGust[];
    treeBirds: Map<string, TreeBird[]>;
    lastMapId: string;
    lastTick: number;
  }>({
    initialized: false,
    gusts: [],
    treeBirds: new Map(),
    lastMapId: '',
    lastTick: 0,
  });

  // Refs for instantaneous 60fps checks without tearing down the render loop
  const isMenuOpenRef = useRef(isMenuOpen);
  isMenuOpenRef.current = isMenuOpen;
  const isCutsceneActiveRef = useRef(isCutsceneActive);
  isCutsceneActiveRef.current = isCutsceneActive;
  const canMoveRef = useRef(canMove);
  canMoveRef.current = canMove;
  const lastMapIdRef = useRef(mapId);
  const playerRef = useRef(player);
  playerRef.current = player;
  const partyHeroesRef = useRef(partyHeroes);
  partyHeroesRef.current = partyHeroes;
  const enemiesRef = useRef(enemies);
  enemiesRef.current = enemies;
  const artifactsRef = useRef(artifacts);
  artifactsRef.current = artifacts;
  const playerPosRef = useRef({ x: player.x, y: player.y });
  playerPosRef.current = { x: player.x, y: player.y };
  const playerStoryFlagsRef = useRef(player.storyFlags);
  playerStoryFlagsRef.current = player.storyFlags;
  const onMoveRef = useRef(onMove);
  onMoveRef.current = onMove;
  const onBlockedBridgeRef = useRef(onBlockedBridge);
  onBlockedBridgeRef.current = onBlockedBridge;
  const onBlockedStepRef = useRef(onBlockedStep);
  onBlockedStepRef.current = onBlockedStep;
  const onToggleMenuRef = useRef(onToggleMenu);
  onToggleMenuRef.current = onToggleMenu;
  const onInteractRef = useRef(onInteract);
  onInteractRef.current = onInteract;
  const onInteractNpcRef = useRef(onInteractNpc);
  onInteractNpcRef.current = onInteractNpc;
  const isMobileRef = useRef(isMobile);
  isMobileRef.current = isMobile;

  // Choreographed Cutscene Director refs
  const activeCutsceneRef = useRef<Cutscene | null>(activeCutscene);
  activeCutsceneRef.current = activeCutscene;
  const cutsceneStepIndexRef = useRef<number>(cutsceneStepIndex);
  cutsceneStepIndexRef.current = cutsceneStepIndex;
  const onCutsceneStepAdvanceRef = useRef(onCutsceneStepAdvance);
  onCutsceneStepAdvanceRef.current = onCutsceneStepAdvance;
  const onCutsceneActorPositionRef = useRef(onCutsceneActorPosition);
  onCutsceneActorPositionRef.current = onCutsceneActorPosition;
  const onCutsceneEventRef = useRef(onCutsceneEvent);
  onCutsceneEventRef.current = onCutsceneEvent;
  const activeTownNpcPositionRef = useRef(activeTownNpcPosition);
  activeTownNpcPositionRef.current = activeTownNpcPosition;
  const onDialogPositionHintRef = useRef(onDialogPositionHint);
  onDialogPositionHintRef.current = onDialogPositionHint;
  const lastDialogPosHintRef = useRef<'top' | 'bottom' | null>(null);
  const isCutsceneStepMovingRef = useRef(false);
  const cameraOverrideRef = useRef<{ active: boolean; x: number; y: number } | null>(null);
  const cameraShakeRef = useRef<{ endTime: number; intensity: number } | null>(null);
  const activeEmotesRef = useRef<Array<{ actorId: string; emote: '!' | '?' | '...' | 'heart' | 'sweat'; endTime: number }>>([]);
  const cutsceneVfxRef = useRef<{
    bossHidden: boolean;
    bossExplodeLoop: { active: boolean; x: number; y: number; nextBurstAt: number } | null;
    explosions: Array<{ x: number; y: number; born: number; life: number; radius: number }>;
    cosmicDissolve: {
      x: number;
      y: number;
      born: number;
      durationMs: number;
      particles: Array<{
        ox: number;
        oy: number;
        vx: number;
        vy: number;
        size: number;
        color: string;
        delay: number;
        twinkle: number;
        swirl: number;
      }>;
    } | null;
    stoneDrop: { x: number; y: number; born: number; durationMs: number } | null;
    flash: { born: number; durationMs: number } | null;
    kingPurpleShadow: boolean;
  }>({
    bossHidden: false,
    bossExplodeLoop: null,
    explosions: [],
    cosmicDissolve: null,
    stoneDrop: null,
    flash: null,
    kingPurpleShadow: false,
  });
  const stepRuntimeRef = useRef<{
    cutsceneId: string;
    stepIndex: number;
    startTime: number;
    panFromX: number;
    panFromY: number;
    actorMoveFromX: number;
    actorMoveFromY: number;
    initialTrail?: TrailNode[];
    formationFrom?: Array<{ x: number; y: number; dir: FacingDir }>;
    formationTo?: Array<{ x: number; y: number; dir: FacingDir }>;
    stepCompleted: boolean;
  } | null>(null);

  useEffect(() => {
    isCutsceneStepMovingRef.current = false;
    cameraOverrideRef.current = null;
    cameraShakeRef.current = null;
    activeEmotesRef.current = [];
    stepRuntimeRef.current = null;
    cutsceneVfxRef.current = {
      bossHidden: false,
      bossExplodeLoop: null,
      explosions: [],
      cosmicDissolve: null,
      stoneDrop: null,
      flash: null,
      kingPurpleShadow: false,
    };
  }, [activeCutscene?.id]);

  // Dynamic NPCs State
  const npcsRef = useRef<DynamicNPC[]>([]);

  // Initialize or re-sync dynamic NPCs on map change
  useEffect(() => {
    if (mapId === 'FOREST_PROLOGUE') {
      const reserve = player.reserveParty && player.reserveParty.length >= 4 ? player.reserveParty : player.party;
      const comp1 = reserve[1];
      const comp2 = reserve[2];
      const comp3 = reserve[3];

      const leaderName = player.party[0]?.name || 'Lider';

      const forestNpcs: DynamicNPC[] = [];
      if (comp1 && !player.party.some(h => h.id === comp1.id)) {
        forestNpcs.push({
          id: 'forest_companion_1',
          name: comp1.name,
          role: comp1.heroClass || 'Mago Negro',
          dialogue: [getCompanionForestDialogue(comp1, leaderName)],
          spriteType: 'CITIZEN',
          movementType: 'TURN_ONLY',
          facingDir: 0,
          x: 4,
          y: 16,
          visualX: 4,
          visualY: 16,
          startX: 4,
          startY: 16,
          targetX: 4,
          targetY: 16,
          isMoving: false,
          moveStartTime: 0,
          moveDuration: 420,
          nextActionTime: performance.now() + 1500,
          patrolDir: 1,
          minX: 4,
          maxX: 4,
          minY: 16,
          maxY: 16,
          patrolRange: 0,
          hero: comp1,
          heroIndex: 1
        });
      }

      if (comp2 && !player.party.some(h => h.id === comp2.id)) {
        forestNpcs.push({
          id: 'forest_companion_2',
          name: comp2.name,
          role: comp2.heroClass || 'Ladrao',
          dialogue: [getCompanionForestDialogue(comp2, leaderName)],
          spriteType: 'CITIZEN',
          movementType: 'TURN_ONLY',
          facingDir: 2,
          x: 19,
          y: 12,
          visualX: 19,
          visualY: 12,
          startX: 19,
          startY: 12,
          targetX: 19,
          targetY: 12,
          isMoving: false,
          moveStartTime: 0,
          moveDuration: 420,
          nextActionTime: performance.now() + 1500,
          patrolDir: 1,
          minX: 19,
          maxX: 19,
          minY: 12,
          maxY: 12,
          patrolRange: 0,
          hero: comp2,
          heroIndex: 2
        });
      }

      if (comp3 && !player.party.some(h => h.id === comp3.id)) {
        forestNpcs.push({
          id: 'forest_companion_3',
          name: comp3.name,
          role: comp3.heroClass || 'Mago Branco',
          dialogue: [getCompanionForestDialogue(comp3, leaderName)],
          spriteType: 'CITIZEN',
          movementType: 'TURN_ONLY',
          facingDir: 3,
          x: 5,
          y: 6,
          visualX: 5,
          visualY: 6,
          startX: 5,
          startY: 6,
          targetX: 5,
          targetY: 6,
          isMoving: false,
          moveStartTime: 0,
          moveDuration: 420,
          nextActionTime: performance.now() + 1500,
          patrolDir: 1,
          minX: 5,
          maxX: 5,
          minY: 6,
          maxY: 6,
          patrolRange: 0,
          hero: comp3,
          heroIndex: 3
        });
      }
      npcsRef.current = forestNpcs;
      return;
    }

    const rawNpcs = (mapId === 'TOWN_CORNELIA' && activeCutscene?.id === 'cornelia_ending_celebration')
      ? []
      : (TOWN_CONFIGS[mapId]?.npcs || []);
    const mappedNpcs: DynamicNPC[] = rawNpcs.map((n) => {
      const isOffsetCorneliaGuard = mapId === 'TOWN_CORNELIA' && activeCutscene?.id === 'cornelia_arrival' && n.id === 'cornelia_guard';
      const isOffsetPravocaMiner = mapId === 'TOWN_PRAVOCA' && activeCutscene?.id === 'pravoca_arrival' && n.id === 'pravoca_miner';
      const baseX = isOffsetCorneliaGuard ? 11 : isOffsetPravocaMiner ? 9 : n.x;
      const baseY = n.y;
      const pRange = n.patrolRange ?? 2;
      const minX = n.minX !== undefined ? n.minX : Math.max(1, baseX - pRange);
      const maxX = n.maxX !== undefined ? n.maxX : baseX + pRange;
      const minY = n.minY !== undefined ? n.minY : Math.max(1, baseY - pRange);
      const maxY = n.maxY !== undefined ? n.maxY : baseY + pRange;
      const initDir: FacingDir = (n.facingDir ?? 0) as FacingDir;

      return {
        id: n.id,
        name: n.name,
        role: n.role,
        dialogue: n.dialogue,
        spriteType: n.spriteType || 'CITIZEN',
        movementType: (isOffsetCorneliaGuard || isOffsetPravocaMiner) ? 'STATIONARY' : (n.movementType || 'STATIONARY'),
        facingDir: initDir,
        x: baseX,
        y: baseY,
        visualX: baseX,
        visualY: baseY,
        startX: baseX,
        startY: baseY,
        targetX: baseX,
        targetY: baseY,
        isMoving: false,
        moveStartTime: 0,
        moveDuration: 420,
        nextActionTime: performance.now() + 800 + Math.random() * 2200,
        patrolDir: Math.random() > 0.5 ? 1 : -1,
        minX,
        maxX,
        minY,
        maxY,
        patrolRange: pRange,
      };
    });

    if (mapId === 'TOWN_CORNELIA' && activeCutscene?.id === 'cornelia_arrival') {
      mappedNpcs.push(
        {
          id: 'cornelia_gate_guard_3',
          name: 'Sentinela Norte',
          role: 'Guarda do Portão',
          dialogue: ['Fiquem em formação até falarem com o Rei!'],
          spriteType: 'GUARD',
          movementType: 'STATIONARY',
          facingDir: 0,
          x: 16,
          y: 21,
          visualX: 16,
          visualY: 21,
          startX: 16,
          startY: 21,
          targetX: 16,
          targetY: 21,
          isMoving: false,
          moveStartTime: 0,
          moveDuration: 420,
          nextActionTime: performance.now() + 99999,
          patrolDir: 1,
          minX: 14,
          maxX: 18,
          minY: 21,
          maxY: 26,
          patrolRange: 0,
        },
        {
          id: 'cornelia_gate_guard_4',
          name: 'Sentinela Sul',
          role: 'Guarda do Portão',
          dialogue: ['Ninguém passa sem se apresentar ao castelo!'],
          spriteType: 'GUARD',
          movementType: 'STATIONARY',
          facingDir: 1,
          x: 15,
          y: 26,
          visualX: 15,
          visualY: 26,
          startX: 15,
          startY: 26,
          targetX: 15,
          targetY: 26,
          isMoving: false,
          moveStartTime: 0,
          moveDuration: 420,
          nextActionTime: performance.now() + 99999,
          patrolDir: 1,
          minX: 14,
          maxX: 18,
          minY: 21,
          maxY: 26,
          patrolRange: 0,
        }
      );
    }

    if (
      mapId === 'TOWN_PRAVOCA' &&
      (!player.storyFlags?.['pravoca_arrival'] || activeCutscene?.id === 'pravoca_arrival')
    ) {
      mappedNpcs.push({
        id: 'pravoca_royal_sage',
        name: 'Velho Sábio',
        role: 'Amigo do Rei de Cornélia',
        dialogue: ['A Dungeon do Desafio guarda um poder incompreensível!'],
        spriteType: 'ELDER',
        movementType: 'STATIONARY',
        facingDir: 0,
        x: 15,
        y: 12,
        visualX: 15,
        visualY: 12,
        startX: 15,
        startY: 12,
        targetX: 15,
        targetY: 12,
        isMoving: false,
        moveStartTime: 0,
        moveDuration: 420,
        nextActionTime: performance.now() + 99999,
        patrolDir: 1,
        minX: 12,
        maxX: 17,
        minY: 12,
        maxY: 19,
        patrolRange: 0,
      });
    }

    if (
      mapId === 'DUNGEON_DESAFIO_3' &&
      activeCutscene?.id === 'desafio_boss_victory_sage'
    ) {
      mappedNpcs.push(
        {
          id: 'desafio_boss_prop',
          name: 'Carcereiro Sombrio',
          role: 'Guardião da Pedra',
          dialogue: [],
          spriteType: 'ELDER',
          bossSpriteId: 'boss_desafio',
          movementType: 'STATIONARY',
          facingDir: 0,
          x: 15,
          y: 7,
          visualX: 15,
          visualY: 7,
          startX: 15,
          startY: 7,
          targetX: 15,
          targetY: 7,
          isMoving: false,
          moveStartTime: 0,
          moveDuration: 420,
          nextActionTime: performance.now() + 99999,
          patrolDir: 1,
          minX: 15,
          maxX: 15,
          minY: 7,
          maxY: 7,
          patrolRange: 0,
        },
        {
          id: 'desafio_sage_npc',
          name: 'Velho Sábio',
          role: 'Amigo do Rei de Cornélia',
          dialogue: ['Fico muito satisfeito por ter ajudado vocês!'],
          spriteType: 'ELDER',
          movementType: 'STATIONARY',
          facingDir: 3,
          x: 10,
          y: 12,
          visualX: 10,
          visualY: 12,
          startX: 10,
          startY: 12,
          targetX: 10,
          targetY: 12,
          isMoving: false,
          moveStartTime: 0,
          moveDuration: 420,
          nextActionTime: performance.now() + 99999,
          patrolDir: 1,
          minX: 9,
          maxX: 22,
          minY: 6,
          maxY: 16,
          patrolRange: 0,
        }
      );
    }

    if (
      mapId === 'DUNGEON_FINAL_5' &&
      activeCutscene?.id === 'chaos_phase1_escape'
    ) {
      mappedNpcs.push(
        {
          id: 'chaos_boss_prop',
          name: 'Chaos - O Deus da Destruição',
          role: 'Deus da Destruição',
          dialogue: [],
          spriteType: 'ELDER',
          bossSpriteId: 'boss_final',
          movementType: 'STATIONARY',
          facingDir: 0,
          x: 15,
          y: 6,
          visualX: 15,
          visualY: 6,
          startX: 15,
          startY: 6,
          targetX: 15,
          targetY: 6,
          isMoving: false,
          moveStartTime: 0,
          moveDuration: 420,
          nextActionTime: performance.now() + 99999,
          patrolDir: 1,
          minX: 15,
          maxX: 15,
          minY: 6,
          maxY: 6,
          patrolRange: 0,
        },
        {
          id: 'final_sage_npc',
          name: 'Velho Sábio',
          role: 'Mensageiro de Gaia',
          dialogue: ['HERÓIS! SOCORRO! DEU MUITO RUIM LÁ EM GAIA!!'],
          spriteType: 'ELDER',
          movementType: 'STATIONARY',
          facingDir: 1,
          x: 15,
          y: 18,
          visualX: 15,
          visualY: 18,
          startX: 15,
          startY: 18,
          targetX: 15,
          targetY: 18,
          isMoving: false,
          moveStartTime: 0,
          moveDuration: 420,
          nextActionTime: performance.now() + 99999,
          patrolDir: 1,
          minX: 12,
          maxX: 19,
          minY: 6,
          maxY: 18,
          patrolRange: 0,
        },
        {
          id: 'final_king_npc',
          name: 'Rei de Cornélia',
          role: 'Rei de Eldoria',
          dialogue: ['Jovens heróis! Eu subi essas escadas às pressas!'],
          spriteType: 'NOBLE',
          movementType: 'STATIONARY',
          facingDir: 1,
          x: 16,
          y: 18,
          visualX: 16,
          visualY: 18,
          startX: 16,
          startY: 18,
          targetX: 16,
          targetY: 18,
          isMoving: false,
          moveStartTime: 0,
          moveDuration: 420,
          nextActionTime: performance.now() + 99999,
          patrolDir: 1,
          minX: 12,
          maxX: 19,
          minY: 6,
          maxY: 18,
          patrolRange: 0,
        }
      );
    }

    if (
      mapId === 'TOWN_GAIA' &&
      player.artifacts.length >= 4 &&
      !player.storyFlags?.['gaia_destroyed'] &&
      (!player.storyFlags?.['gaia_sage_reunion'] || activeCutscene?.id === 'gaia_sage_reunion')
    ) {
      mappedNpcs.push({
        id: 'gaia_sage_npc',
        name: 'Velho Sábio',
        role: 'Guardião dos Mares',
        dialogue: ['Tenho um barco perto da maré para ajudar vocês a chegar na Ilha de Chaos!'],
        spriteType: 'ELDER',
        movementType: 'STATIONARY',
        facingDir: 2,
        x: 20,
        y: 16,
        visualX: 20,
        visualY: 16,
        startX: 20,
        startY: 16,
        targetX: 20,
        targetY: 16,
        isMoving: false,
        moveStartTime: 0,
        moveDuration: 420,
        nextActionTime: performance.now() + 99999,
        patrolDir: 1,
        minX: 16,
        maxX: 20,
        minY: 16,
        maxY: 17,
        patrolRange: 0,
      });
    }

    if (
      mapId === 'OVERWORLD' &&
      !player.storyFlags?.['cornelia_castle_audience'] &&
      !player.storyFlags?.['boss_preludio_defeated'] &&
      !isLifyeModePlayer(player)
    ) {
      mappedNpcs.push({
        id: 'preludio_entrance_guard',
        name: 'Guarda do Prelúdio',
        role: 'Sentinela Real',
        dialogue: [
          'Alto lá! A Caverna do Prelúdio é perigosa demais sem autorização do Rei de Cornélia!'
        ],
        spriteType: 'GUARD',
        movementType: 'STATIONARY',
        facingDir: 2,
        x: 77,
        y: 88,
        visualX: 77,
        visualY: 88,
        startX: 77,
        startY: 88,
        targetX: 77,
        targetY: 88,
        isMoving: false,
        moveStartTime: 0,
        moveDuration: 420,
        nextActionTime: performance.now() + 99999,
        patrolDir: 1,
        minX: 77,
        maxX: 77,
        minY: 88,
        maxY: 88,
        patrolRange: 0,
      });
    }

    if (
      mapId === 'OVERWORLD' &&
      activeCutscene?.id === 'chaos_voyage_shore'
    ) {
      mappedNpcs.push({
        id: 'chaos_shore_sage',
        name: 'Velho Sábio',
        role: 'Capitão Misterioso',
        dialogue: ['Subam todos no barco perto da maré!'],
        spriteType: 'ELDER',
        movementType: 'STATIONARY',
        facingDir: 0,
        x: 32,
        y: 13,
        visualX: 32,
        visualY: 13,
        startX: 32,
        startY: 13,
        targetX: 32,
        targetY: 13,
        isMoving: false,
        moveStartTime: 0,
        moveDuration: 420,
        nextActionTime: performance.now() + 99999,
        patrolDir: 1,
        minX: 32,
        maxX: 32,
        minY: 13,
        maxY: 13,
        patrolRange: 0,
      });
    }

    if (
      mapId === 'TOWN_CORNELIA' &&
      activeCutscene?.id === 'cornelia_ending_celebration'
    ) {
      const makeStaticNpc = (
        id: string,
        name: string,
        role: string,
        spriteType: DynamicNPC['spriteType'],
        x: number,
        y: number,
        facingDir: FacingDir
      ): DynamicNPC => ({
        id,
        name,
        role,
        dialogue: [],
        spriteType,
        movementType: 'STATIONARY',
        facingDir,
        x,
        y,
        visualX: x,
        visualY: y,
        startX: x,
        startY: y,
        targetX: x,
        targetY: y,
        isMoving: false,
        moveStartTime: 0,
        moveDuration: 420,
        nextActionTime: performance.now() + 99999,
        patrolDir: 1,
        minX: x,
        maxX: x,
        minY: y,
        maxY: y,
        patrolRange: 0,
      });

      mappedNpcs.push(
        makeStaticNpc('ending_king', 'Rei de Cornélia', 'Monarca de Eldoria', 'NOBLE', 16, 13, 0),
        makeStaticNpc('ending_elder', 'Lord Aldus', 'Governador do Reino', 'ELDER', 15, 13, 0),
        makeStaticNpc('ending_sage', 'Velho Sábio', 'Amigo do Rei', 'ELDER', 17, 13, 0),
        makeStaticNpc('ending_guard', 'Sir Ronald', 'Capitão da Guarda', 'GUARD', 14, 13, 0),
        makeStaticNpc('ending_scholar', 'Mestra Elena', 'Historiadora Real', 'scholar', 18, 13, 0),
        makeStaticNpc('ending_citizen', 'Tobias', 'Cidadão de Cornélia', 'CITIZEN', 13, 14, 3),
        makeStaticNpc('ending_girl', 'Clara Menina', 'Moradora de Cornélia', 'CHILD', 19, 14, 2)
      );
    }

    const isPeacefulWorld = isPeacefulWorldActive(player.storyFlags);
    if (isPeacefulWorld && mapId.startsWith('TOWN_') && TOWN_FESTIVALS[mapId] && activeCutscene?.id !== 'cornelia_ending_celebration') {
      const festival = TOWN_FESTIVALS[mapId];
      mappedNpcs.forEach(npc => {
        const peaceLines = festival.peaceDialogues[npc.id];
        if (peaceLines && peaceLines.length > 0) {
          npc.dialogue = peaceLines;
        }
      });
      festival.extraNpcs.forEach(extra => {
        const pRange = extra.patrolRange ?? 1;
        const initDir: FacingDir = (extra.facingDir ?? 0) as FacingDir;
        const friendlyType = 'friendlyMonsterType' in extra ? extra.friendlyMonsterType : undefined;
        const peaceBadge = 'peaceBadge' in extra ? extra.peaceBadge : undefined;
        mappedNpcs.push({
          id: extra.id,
          name: extra.name,
          role: extra.role,
          dialogue: extra.dialogue,
          spriteType: extra.spriteType || 'CITIZEN',
          movementType: extra.movementType || 'STATIONARY',
          facingDir: initDir,
          x: extra.x,
          y: extra.y,
          visualX: extra.x,
          visualY: extra.y,
          startX: extra.x,
          startY: extra.y,
          targetX: extra.x,
          targetY: extra.y,
          isMoving: false,
          moveStartTime: 0,
          moveDuration: 420,
          nextActionTime: performance.now() + 1000 + Math.random() * 2000,
          patrolDir: Math.random() > 0.5 ? 1 : -1,
          minX: extra.minX ?? extra.x,
          maxX: extra.maxX ?? extra.x,
          minY: extra.minY ?? extra.y,
          maxY: extra.maxY ?? extra.y,
          patrolRange: pRange,
          friendlyMonsterType: friendlyType,
          peaceBadge,
        });
      });
    }

    if (isPeacefulWorld && mapId === 'OVERWORLD') {
      PEACEFUL_MONSTER_NPCS.forEach(mon => {
        const initDir: FacingDir = (mon.facingDir ?? 0) as FacingDir;
        mappedNpcs.push({
          id: mon.id,
          name: mon.name,
          role: mon.role,
          dialogue: mon.dialogue,
          spriteType: mon.spriteType || 'CITIZEN',
          movementType: mon.movementType || 'ROAM_FREE',
          facingDir: initDir,
          x: mon.x,
          y: mon.y,
          visualX: mon.x,
          visualY: mon.y,
          startX: mon.x,
          startY: mon.y,
          targetX: mon.x,
          targetY: mon.y,
          isMoving: false,
          moveStartTime: 0,
          moveDuration: 520,
          nextActionTime: performance.now() + 1200 + Math.random() * 2400,
          patrolDir: Math.random() > 0.5 ? 1 : -1,
          minX: mon.minX ?? mon.x,
          maxX: mon.maxX ?? mon.x,
          minY: mon.minY ?? mon.y,
          maxY: mon.maxY ?? mon.y,
          patrolRange: mon.patrolRange ?? 1,
          friendlyMonsterType: mon.friendlyMonsterType,
          peaceBadge: mon.peaceBadge,
        });
      });
    }

    const secretRiftDefeated = Boolean(
      player.storyFlags?.['secret_rift_boss_defeated'] ||
      player.storyFlags?.['boss_secret_rift_defeated']
    );
    if (
      mapId === 'TOWN_CORNELIA' &&
      secretRiftDefeated &&
      !player.storyFlags?.['lifye_joined_party'] &&
      !isLifyeModePlayer(player) &&
      activeCutscene?.id !== 'cornelia_ending_celebration'
    ) {
      const lifyeNpcHero: Hero = {
        id: 'npc_lifye_cornelia',
        name: 'Lifye',
        heroClass: 'Lifye',
        level: 30,
        exp: 0,
        emoji: '',
        weapon: { id: 'w_rifle_lifye', name: 'Rifle Tático', type: 'ranged', range: 5, damage: 18 },
        magics: [],
        skills: [],
        stats: { hp: 200, maxHp: 200, mp: 0, maxMp: 0, sp: 0, maxSp: 25, batPwr: 35, def: 20, magDef: 20, mBlock: 10, vel: 18, vigor: 22, magPwr: 0, mov: 5 },
      };
      mappedNpcs.push({
        id: 'cornelia_lifye_bread',
        name: 'Mulher Misteriosa',
        role: 'Comendo Pão de Mel',
        dialogue: ['Nhoc nhoc...'],
        spriteType: 'CITIZEN',
        movementType: 'STATIONARY',
        facingDir: 0,
        x: 10,
        y: 6,
        visualX: 10,
        visualY: 6,
        startX: 10,
        startY: 6,
        targetX: 10,
        targetY: 6,
        isMoving: false,
        moveStartTime: 0,
        moveDuration: 420,
        nextActionTime: performance.now() + 99999,
        patrolDir: 1,
        minX: 10,
        maxX: 10,
        minY: 6,
        maxY: 6,
        patrolRange: 0,
        hero: lifyeNpcHero,
        heroIndex: 0,
        breadEating: true,
      });
    }

    if (mapId === 'SECRET_RIFT' && activeCutscene?.id === 'secret_rift_victory') {
      mappedNpcs.push({
        id: 'secret_rift_boss_prop',
        name: 'Mulher Misteriosa',
        role: 'Anomalia Dimensional',
        dialogue: [],
        spriteType: 'ELDER',
        bossSpriteId: 'boss_secret_rift',
        movementType: 'STATIONARY',
        facingDir: 0,
        x: 12,
        y: 4,
        visualX: 12,
        visualY: 4,
        startX: 12,
        startY: 4,
        targetX: 12,
        targetY: 4,
        isMoving: false,
        moveStartTime: 0,
        moveDuration: 420,
        nextActionTime: performance.now() + 99999,
        patrolDir: 1,
        minX: 12,
        maxX: 12,
        minY: 4,
        maxY: 4,
        patrolRange: 0,
      });
    }

    npcsRef.current = mappedNpcs;
  }, [mapId, player.party.length, player.reserveParty, player.artifacts.length, activeCutscene?.id, player.storyFlags?.['cornelia_castle_audience'], player.storyFlags?.['boss_preludio_defeated'], player.storyFlags?.['pravoca_arrival'], player.storyFlags?.['gaia_sage_reunion'], player.storyFlags?.['gaia_destroyed'], player.storyFlags?.['empty_world'], player.storyFlags?.['peaceful_world'], player.storyFlags?.['secret_rift_boss_defeated'], player.storyFlags?.['boss_secret_rift_defeated'], player.storyFlags?.['lifye_joined_party']]);

  // Re-sync if map changes, external teleport/recover occurs, or stationary divergence happens
  useEffect(() => {
    const mapChanged = mapId !== lastMapIdRef.current;
    if (mapChanged) {
      lastMapIdRef.current = mapId;
      recentMoveTargetsRef.current = [];
      heldKeysRef.current.clear();
    }

    const coordKey = `${player.x},${player.y}`;
    const recentIdx = recentMoveTargetsRef.current.indexOf(coordKey);
    const isKnownStepCommit = !mapChanged && recentIdx !== -1;
    if (isKnownStepCommit) {
      recentMoveTargetsRef.current = recentMoveTargetsRef.current.slice(recentIdx + 1);
    }

    const currentLeader = trailRef.current[0];
    const distX = Math.abs(player.x - currentLeader.x);
    const distY = Math.abs(player.y - currentLeader.y);
    const dist = Math.max(distX, distY);

    const isExternalJump = !isKnownStepCommit && (
      player.x !== lastCommittedPosRef.current.x ||
      player.y !== lastCommittedPosRef.current.y
    );

    if (
      mapChanged ||
      isExternalJump ||
      (dist >= 1 && !isMovingRef.current && !isCutsceneStepMovingRef.current && !movementHaltedRef.current)
    ) {
      isMovingRef.current = false;
      movementHaltedRef.current = false;
      tapPathRef.current = [];
      pendingTapInteractRef.current = null;
      stepStartPosRef.current = { x: player.x, y: player.y };
      stepTargetPosRef.current = { x: player.x, y: player.y };
      lastCommittedPosRef.current = { x: player.x, y: player.y };
      trailRef.current = [
        { x: player.x, y: player.y, dir: leaderDirRef.current },
        { x: player.x, y: player.y, dir: leaderDirRef.current },
        { x: player.x, y: player.y, dir: leaderDirRef.current },
        { x: player.x, y: player.y, dir: leaderDirRef.current },
        { x: player.x, y: player.y, dir: leaderDirRef.current },
      ];
      visualPositionsRef.current = [
        { x: player.x, y: player.y, dir: leaderDirRef.current },
        { x: player.x, y: player.y, dir: leaderDirRef.current },
        { x: player.x, y: player.y, dir: leaderDirRef.current },
        { x: player.x, y: player.y, dir: leaderDirRef.current },
        { x: player.x, y: player.y, dir: leaderDirRef.current },
      ];
    }
  }, [player.x, player.y, mapId]);

  const isCutsceneTileOpenForParty = (x: number, y: number): boolean => {
    const currentMap = MAPS[mapId];
    if (!currentMap || y < 0 || y >= currentMap.length || x < 0 || x >= currentMap[0].length) return false;
    const tile = currentMap[y][x];
    if (mapId.startsWith('INTERIOR_')) {
      if (tile === 'W' || tile === 'T' || tile === 'I' || tile === 'B' || tile === 'H' || tile === 'E') return false;
    } else {
      if (
        tile === 'M' || tile === '~' || tile === 'W' || tile === 'P' || tile === 'E' ||
        tile === 'I' || tile === 'H' || tile === 'L' ||
        (mapId.startsWith('DUNGEON_') && tile === 'N') ||
        (mapId === 'FOREST_PROLOGUE' && tile === 'T')
      ) {
        return false;
      }
    }
    if (mapId.startsWith('TOWN_') && isPeacefulFestivalBlocking(mapId, x, y, playerStoryFlagsRef.current)) return false;
    if (enemiesRef.current.some(e => e.x === x && e.y === y)) return false;
    if (npcsRef.current.some(n => Math.round(n.visualX) === x && Math.round(n.visualY) === y)) return false;
    return true;
  };

  const ensureNonOverlappingCutsceneParty = () => {
    if (activeCutscene?.id?.startsWith('chaos_voyage')) return;
    const activeCount = Math.max(1, partyHeroesRef.current.length);
    const hasTempSage = Boolean(
      playerStoryFlagsRef.current?.['desafio_sage_joined'] &&
      !playerStoryFlagsRef.current?.['desafio_sage_left'] &&
      activeCutscene?.id !== 'pravoca_arrival' &&
      activeCutscene?.id !== 'desafio_boss_victory_sage'
    );
    const neededCount = Math.min(5, activeCount + (hasTempSage ? 1 : 0));
    if (neededCount <= 1) return;

    const slots = visualPositionsRef.current;
    if (!slots || slots.length < neededCount) return;
    let hasOverlap = false;
    for (let i = 0; i < neededCount; i++) {
      for (let j = i + 1; j < neededCount; j++) {
        const s1 = slots[i];
        const s2 = slots[j];
        if (!s1 || typeof s1 !== 'object' || typeof s1.x !== 'number' || typeof s1.y !== 'number' || !s2 || typeof s2 !== 'object' || typeof s2.x !== 'number' || typeof s2.y !== 'number') continue;
        if (Math.hypot(s1.x - s2.x, s1.y - s2.y) < 0.72) {
          hasOverlap = true;
          break;
        }
      }
      if (hasOverlap) break;
    }
    if (!hasOverlap) return;

    const leadX = Math.round(slots[0].x);
    const leadY = Math.round(slots[0].y);
    const leadDir = slots[0].dir;
    const assigned: Array<{ x: number; y: number; dir: FacingDir }> = [{ x: leadX, y: leadY, dir: leadDir }];
    const used = new Set<string>([`${leadX},${leadY}`]);

    // Prefer tiles behind the leader's facing direction first so spread looks natural
    const dirOrder: Array<{ dx: number; dy: number }> =
      leadDir === 1 ? [{ dx: 0, dy: 1 }, { dx: -1, dy: 0 }, { dx: 1, dy: 0 }, { dx: 0, dy: -1 }] :
      leadDir === 0 ? [{ dx: 0, dy: -1 }, { dx: -1, dy: 0 }, { dx: 1, dy: 0 }, { dx: 0, dy: 1 }] :
      leadDir === 2 ? [{ dx: 1, dy: 0 }, { dx: 0, dy: 1 }, { dx: 0, dy: -1 }, { dx: -1, dy: 0 }] :
                      [{ dx: -1, dy: 0 }, { dx: 0, dy: 1 }, { dx: 0, dy: -1 }, { dx: 1, dy: 0 }];

    const queue: Array<{ x: number; y: number }> = [{ x: leadX, y: leadY }];
    const visited = new Set<string>([`${leadX},${leadY}`]);
    while (queue.length > 0 && assigned.length < neededCount && visited.size < 180) {
      const cur = queue.shift()!;
      for (const d of dirOrder) {
        const nx = cur.x + d.dx;
        const ny = cur.y + d.dy;
        const key = `${nx},${ny}`;
        if (visited.has(key)) continue;
        visited.add(key);
        if (isCutsceneTileOpenForParty(nx, ny)) {
          queue.push({ x: nx, y: ny });
          if (!used.has(key) && assigned.length < neededCount) {
            used.add(key);
            const fDir = getDirFromDelta(assigned[assigned.length - 1].x - nx, assigned[assigned.length - 1].y - ny, leadDir);
            assigned.push({ x: nx, y: ny, dir: fDir });
          }
        }
      }
    }

    const fallbackOffsets = [
      { dx: -1, dy: 0 },
      { dx: 1, dy: 0 },
      { dx: 0, dy: 1 },
      { dx: 0, dy: -1 },
    ];
    for (let i = 0; i < 5; i++) {
      const node = assigned[i] || {
        x: leadX + (fallbackOffsets[(i - 1) % 4]?.dx || 0),
        y: leadY + (fallbackOffsets[(i - 1) % 4]?.dy || 0),
        dir: leadDir,
      };
      trailRef.current[i] = { x: node.x, y: node.y, dir: node.dir };
      visualPositionsRef.current[i] = { x: node.x, y: node.y, dir: node.dir };
    }
  };

  useEffect(() => {
    if (activeCutscene?.id) {
      ensureNonOverlappingCutsceneParty();
    }
  }, [activeCutscene?.id, mapId]);

  // Immediately clear held keys and queued tap paths when locked; release movementHalt when unlocked
  useEffect(() => {
    lastActiveTimeRef.current = performance.now();
    if (isMenuOpen || isCutsceneActive || !canMove) {
      heldKeysRef.current.clear();
      tapPathRef.current = [];
      pendingTapInteractRef.current = null;
      setActiveDpadDir(null);
    } else {
      movementHaltedRef.current = false;
    }
  }, [isMenuOpen, isCutsceneActive, canMove]);

  const triggerInteract = useCallback((explicitDir?: FacingDir) => {
    lastActiveTimeRef.current = performance.now();
    if (isMenuOpenRef.current || isCutsceneActiveRef.current || !canMoveRef.current || isMovingRef.current) return;
    const curDir = explicitDir !== undefined ? explicitDir : leaderDirRef.current;
    if (explicitDir !== undefined) {
      leaderDirRef.current = explicitDir;
      trailRef.current[0].dir = explicitDir;
      visualPositionsRef.current[0].dir = explicitDir;
      setFacingDirState(explicitDir);
    }
    const dx = curDir === 3 ? 1 : curDir === 2 ? -1 : 0;
    const dy = curDir === 0 ? 1 : curDir === 1 ? -1 : 0;
    const facingX = trailRef.current[0].x + dx;
    const facingY = trailRef.current[0].y + dy;

    const targetNpc = npcsRef.current.find(n =>
      (n.x === facingX && n.y === facingY) ||
      (n.isMoving && n.targetX === facingX && n.targetY === facingY) ||
      (Math.round(n.visualX) === facingX && Math.round(n.visualY) === facingY)
    );
    if (targetNpc) {
      targetNpc.facingDir = curDir === 0 ? 1 : curDir === 1 ? 0 : curDir === 2 ? 3 : 2;
      if (onInteractNpcRef.current) {
        onInteractNpcRef.current(targetNpc);
        return;
      }
    }

    onInteractRef.current(curDir);
  }, []);

  const triggerInteractRef = useRef(triggerInteract);
  triggerInteractRef.current = triggerInteract;

  // Input event listeners (stable across steps and timer ticks)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // If menu, dialogue, cutscene, modal is open or movement locked, completely lock exploration inputs
      if (isMenuOpenRef.current || isCutsceneActiveRef.current || !canMoveRef.current) {
        heldKeysRef.current.clear();
        return;
      }
      lastActiveTimeRef.current = performance.now();

      // Menu toggle
      if (e.key === 'm' || e.key === 'M' || e.key === 'Tab') {
        if (onToggleMenuRef.current) {
          e.preventDefault();
          onToggleMenuRef.current();
          return;
        }
      }

      if (e.key === 'Enter' || e.key === ' ' || e.key === 'e' || e.key === 'E' || e.key === 'z' || e.key === 'Z') {
        e.preventDefault();
        triggerInteractRef.current();
        return;
      }

      if (['w', 'a', 's', 'd', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        heldKeysRef.current.add(e.key.toLowerCase());
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (['w', 'a', 's', 'd', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        heldKeysRef.current.delete(e.key.toLowerCase());
      }
    };

    const handleBlur = () => {
      heldKeysRef.current.clear();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, []);

  // Helper to determine facing direction from delta
  const getDirFromDelta = (dx: number, dy: number, currentDir: FacingDir): FacingDir => {
    if (dy > 0) return 0; // Down
    if (dy < 0) return 1; // Up
    if (dx < 0) return 2; // Left
    if (dx > 0) return 3; // Right
    return currentDir;
  };

  const isRoyalBridgeLockedTile = (x: number, y: number): boolean => {
    const currentMap = MAPS[mapId];
    if (!currentMap || mapId !== 'OVERWORLD') return false;
    const tile = currentMap[y]?.[x];
    return (
      tile === 'B' &&
      x >= 84 &&
      x <= 88 &&
      (y === 77 || y === 78) &&
      !playerStoryFlagsRef.current?.['cornelia_bridge_unlocked']
    );
  };

  // Pre-step validation for locked dungeons & story-gated exits so the sprite stops BEFORE stepping in
  const isPreStepLockedEntranceTile = (x: number, y: number): boolean => {
    const currentMap = MAPS[mapId];
    if (!currentMap || y < 0 || y >= currentMap.length || x < 0 || x >= (currentMap[y]?.length || currentMap[0]?.length || 0)) {
      return false;
    }
    const tile = currentMap[y][x];
    const p = playerRef.current;
    const flags = p.storyFlags || {};

    if (mapId === 'FOREST_PROLOGUE') {
      if (y <= 2 && p.party.length < 4) return true;
      if (tile === '<' && !flags.forest_victory) return true;
      return false;
    }

    if (mapId === 'OVERWORLD') {
      if (
        !isLifyeModePlayer(p) &&
        !flags['cornelia_castle_audience'] &&
        !flags['boss_preludio_defeated'] &&
        (tile === '0' || (x === 77 && y === 88))
      ) {
        return true;
      }
      if (tile === '6' && !flags['pravoca_arrival'] && !flags['desafio_sage_joined'] && !flags['cidadela_desafios_defeated']) {
        return true;
      }
      if (tile === '1' && (!flags['boss_preludio_defeated'] || !flags['cidadela_desafios_defeated'])) {
        return true;
      }
      if (tile === '2' && !p.artifacts.includes('Terra')) return true;
      if (tile === '3' && !p.artifacts.includes('Fogo')) return true;
      if (tile === '4' && !p.artifacts.includes('Agua')) return true;
      if ((tile === '5' || tile === 'F') && p.artifacts.length < 4) return true;
    }

    return false;
  };

  // Check if a tile can be stepped into by player
  const isTileWalkable = (x: number, y: number, allowDoorFromX?: number, allowDoorFromY?: number): boolean => {
    const currentMap = MAPS[mapId];
    if (!currentMap || y < 0 || y >= currentMap.length || x < 0 || x >= currentMap[0].length) return false;
    const tile = currentMap[y][x];

    if (isRoyalBridgeLockedTile(x, y) || isPreStepLockedEntranceTile(x, y)) {
      return false;
    }

    if (mapId.startsWith('INTERIOR_')) {
      if (tile === 'W' || tile === 'T' || tile === 'I' || tile === 'B' || tile === 'H' || tile === 'E') {
        return false;
      }
      // Check dynamic NPC blocking
      if (npcsRef.current.some(n => (n.isMoving ? (n.targetX === x && n.targetY === y) : (n.x === x && n.y === y)))) {
        return false;
      }
      return true;
    }

    // In Town: Allow stepping directly onto the front door tile of an establishment ONLY when moving from doorstep into door
    if (mapId.startsWith('TOWN_')) {
      const curY = allowDoorFromY !== undefined ? allowDoorFromY : trailRef.current[0].y;
      const curX = allowDoorFromX !== undefined ? allowDoorFromX : trailRef.current[0].x;
      const targetBldg = getTownBuildingAt(mapId, x, y);
      if (targetBldg && targetBldg.doorstepX === x && targetBldg.doorstepY === curY && curX === x && y === targetBldg.maxY) {
        return true;
      }
    }

    // Dungeon do Desafio & Templo do Caos Gates ('G')
    if (mapId === 'DUNGEON_DESAFIO_1' && tile === 'G') {
      if (!playerStoryFlagsRef.current?.['desafio_gate_opened']) {
        return false;
      }
    } else if ((mapId === 'DUNGEON_DESAFIO_2' || mapId === 'DUNGEON_DESAFIO_3') && tile === 'G') {
      if (!playerStoryFlagsRef.current?.[`prison_gate_${mapId}_${x}_${y}`]) {
        return false;
      }
    } else if (mapId === 'DUNGEON_FINAL_1' && tile === 'G') {
      if (!isLifyeModePlayer(playerRef.current) && !playerStoryFlagsRef.current?.[`prison_gate_${mapId}_${x}_${y}`]) {
        return false;
      }
    } else if (mapId === 'DUNGEON_FINAL_2' && tile === 'G') {
      if (!isLifyeModePlayer(playerRef.current) && !playerStoryFlagsRef.current?.['final2_gate_opened']) {
        return false;
      }
    } else if (mapId === 'DUNGEON_FINAL_3' && tile === 'G') {
      if (!isLifyeModePlayer(playerRef.current) && !playerStoryFlagsRef.current?.['final3_gate_opened']) {
        return false;
      }
    } else if (mapId === 'DUNGEON_FINAL_4' && tile === 'G') {
      if (!isLifyeModePlayer(playerRef.current) && y >= 8 && !playerStoryFlagsRef.current?.[`prison_gate_${mapId}_${x}_${y}`]) {
        return false;
      }
    }

    // Solid obstacles: M (Mountain), ~ (Water/Sky/Void), W (Wall), L (Lantern), P/E/I/H (Building walls / Prison bars / Balustrades), N (Dungeon Healing Crystal)
    if (
      tile === 'M' ||
      tile === '~' ||
      tile === 'W' ||
      tile === 'P' ||
      tile === 'E' ||
      tile === 'I' ||
      tile === 'H' ||
      tile === 'L' ||
      (mapId.startsWith('DUNGEON_') && tile === 'N') ||
      (mapId === 'FOREST_PROLOGUE' && tile === 'T')
    ) {
      return false;
    }
    if (mapId.startsWith('TOWN_') && isPeacefulFestivalBlocking(mapId, x, y, playerStoryFlagsRef.current)) {
      return false;
    }
    if (enemiesRef.current.some(e => e.x === x && e.y === y)) {
      return false;
    }
    // Check dynamic NPC blocking
    if (npcsRef.current.some(n => (n.isMoving ? (n.targetX === x && n.targetY === y) : (n.x === x && n.y === y)))) {
      return false;
    }
    return true;
  };

  // Check if a tile can be stepped into by an NPC
  const isTileWalkableForNPC = (x: number, y: number, npcId: string): boolean => {
    const currentMap = MAPS[mapId];
    if (!currentMap || y < 0 || y >= currentMap.length || x < 0 || x >= currentMap[0].length) return false;
    const tile = currentMap[y][x];

    if (mapId.startsWith('INTERIOR_')) {
      if (tile === 'W' || tile === 'T' || tile === 'I' || tile === 'B' || tile === 'H' || tile === 'E' || tile === '<') {
        return false;
      }
    } else {
      if (tile === 'M' || tile === '~' || tile === 'W' || tile === 'P' || tile === 'E' || tile === 'I' || tile === 'H' || tile === '<' || tile === '>' || tile === 'L' || tile === 'G' || (mapId === 'FOREST_PROLOGUE' && tile === 'T')) {
        return false;
      }
    }

    // Do not walk on top of player
    if (playerPosRef.current.x === x && playerPosRef.current.y === y) return false;
    if (trailRef.current.some(t => t.x === x && t.y === y)) return false;

    if (mapId.startsWith('TOWN_') && isPeacefulFestivalBlocking(mapId, x, y, playerStoryFlagsRef.current)) {
      return false;
    }

    // Do not walk on top of another NPC
    if (npcsRef.current.some(n => n.id !== npcId && ((n.isMoving && n.targetX === x && n.targetY === y) || (n.x === x && n.y === y)))) {
      return false;
    }

    return true;
  };

  // Detect interactable directly in front of player for HUD prompt
  const adjacentInteractable = useMemo(() => {
    const currentMap = MAPS[mapId];
    if (!currentMap) return null;
    const px = Math.round(Number(player.x) || 0);
    const py = Math.round(Number(player.y) || 0);
    const facing = facingDirState;
    const dx = facing === 3 ? 1 : facing === 2 ? -1 : 0;
    const dy = facing === 0 ? 1 : facing === 1 ? -1 : 0;
    const facingX = px + dx;
    const facingY = py + dy;

    if (facingY < 0 || facingY >= currentMap.length || facingX < 0 || facingX >= currentMap[0].length) {
      return null;
    }

    // Dynamic NPC check directly in front
    const npcInFront = npcsRef.current.find(n => 
      (n.x === facingX && n.y === facingY) || 
      (n.isMoving && n.targetX === facingX && n.targetY === facingY) ||
      (Math.round(n.visualX) === facingX && Math.round(n.visualY) === facingY)
    );
    if (npcInFront) {
      return { label: `CONVERSAR COM ${npcInFront.name.toUpperCase()}`, icon: '' };
    }

    // Living Enemy/Boss check directly in front
    if (!mapId.startsWith('TOWN_') && !mapId.startsWith('INTERIOR_')) {
      const e = enemies.find(en => en.x === facingX && en.y === facingY);
      if (e) {
        return { label: `DESAFIAR: ${e.name ? e.name.toUpperCase() : 'CHEFE'}`, icon: '' };
      }
    }

    // Standing directly on a treasure chest
    const standingTile = currentMap[py]?.[px];
    if (standingTile === 'X') {
      const chestKey = `${mapId}_${px}_${py}`;
      const isOpened = player.openedChests?.includes(chestKey);
      return { label: isOpened ? 'VERIFICAR BAÚ VAZIO' : 'ABRIR BAÚ DE TESOURO', icon: '' };
    }

    const t = currentMap[facingY]?.[facingX];
    if (!t) return null;

    if (mapId === 'FOREST_PROLOGUE') {
      if (t === '<' || (facingY <= 1 && (facingX === 10 || facingX === 11))) {
        return { label: 'SAIR DA FLORESTA', icon: '' };
      }
      if (t === 'X') {
        const chestKey = `${mapId}_${facingX}_${facingY}`;
        const isOpened = player.openedChests?.includes(chestKey);
        return { label: isOpened ? 'VERIFICAR BAÚ VAZIO' : 'ABRIR BAÚ DE TESOURO', icon: '' };
      }
      return null;
    }

    if (mapId.startsWith('INTERIOR_')) {
      const cfg = TOWNS_CONFIG[mapId];
      const shopkeeper = cfg?.npcs[0];
      const isFacingClerkDesk = mapId !== 'INTERIOR_CORNELIA_CASTLE' && shopkeeper && (
        (facingX === shopkeeper.x && facingY === shopkeeper.y) ||
        (t === 'T' && Math.abs(facingX - shopkeeper.x) <= 3 && Math.abs(facingY - shopkeeper.y) <= 2)
      );

      if (isFacingClerkDesk && shopkeeper) {
        if (mapId.includes('_SHOP')) return { label: 'FALAR COM BALCONISTA - LOJA DE ITENS', icon: '' };
        if (mapId.includes('_TOOLSMITH')) return { label: 'FALAR COM FERREIRO - FORJA DE EQUIPAMENTOS', icon: '' };
        if (mapId.includes('_INN')) return { label: 'FALAR COM ESTALAJADEIRO - POUSADA', icon: '' };
        if (mapId.includes('_HOUSE')) return { label: `CONVERSAR COM ${shopkeeper.name.toUpperCase()}`, icon: '' };
      }

      if (t === '<') {
        return { label: 'SAIR PARA A CIDADE', icon: '' };
      }
      if (t === 'T') {
        if (mapId === 'INTERIOR_CORNELIA_CASTLE') return { label: 'EXAMINAR REGISTROS REAIS', icon: '' };
        return { label: 'EXAMINAR MESA DE TRABALHO', icon: '' };
      }
      if (t === 'E') return { label: 'EXAMINAR EQUIPAMENTO DA FORJA', icon: '' };
      if (t === 'I') return { label: 'EXAMINAR CAMA', icon: '' };
      if (t === 'B') return { label: 'EXAMINAR ESTANTE DE LIVROS', icon: '' };
      if (t === 'H') return { label: 'EXAMINAR LAREIRA', icon: '' };
      if (t === 'X') {
        const chestKey = `${mapId}_${facingX}_${facingY}`;
        const isOpened = player.openedChests?.includes(chestKey);
        return { label: isOpened ? 'VERIFICAR BAÚ VAZIO' : 'ABRIR BAÚ DE TESOURO', icon: '' };
      }
      return null;
    }

    if (mapId.startsWith('TOWN_')) {
      // In Town: Show entry prompt ONLY when standing at doorstep and facing the exact entrance door
      const bldg = getTownBuildingAt(mapId, facingX, facingY);
      if (bldg && player.x === bldg.doorstepX && player.y === bldg.doorstepY && facingX === bldg.doorstepX && facingY === bldg.maxY) {
        return { label: `ENTRAR: ${bldg.name.toUpperCase()}`, icon: '' };
      }
      if (t === '<') return { label: 'SAIR PARA O MAPA MUNDI', icon: '' };
      if (t === 'X') {
        const chestKey = `${mapId}_${facingX}_${facingY}`;
        const isOpened = player.openedChests?.includes(chestKey);
        return { label: isOpened ? 'VERIFICAR BAÚ VAZIO' : 'ABRIR BAÚ DE TESOURO', icon: '' };
      }
      return null;
    }

    if (mapId.startsWith('DUNGEON_')) {
      if (t === 'N') {
        return { label: 'ATIVAR CRISTAL DE CURA', icon: '' };
      }
      if (mapId === 'DUNGEON_DESAFIO_1' && t === 'G' && !player.storyFlags?.['desafio_gate_opened']) {
        return {
          label: player.storyFlags?.['mini_boss_desafio_defeated'] ? 'ABRIR PORTÃO DO COLISEU' : 'EXAMINAR PORTÃO TRANCADO',
          icon: ''
        };
      }
      if ((mapId === 'DUNGEON_DESAFIO_2' || mapId === 'DUNGEON_DESAFIO_3') && t === 'G' && !player.storyFlags?.[`prison_gate_${mapId}_${facingX}_${facingY}`]) {
        return { label: 'ABRIR PORTÃO DA CELA', icon: '' };
      }
      if (!isLifyeModePlayer(player) && (mapId === 'DUNGEON_FINAL_1' || (mapId === 'DUNGEON_FINAL_4' && facingY >= 8)) && t === 'G' && !player.storyFlags?.[`prison_gate_${mapId}_${facingX}_${facingY}`]) {
        return { label: 'ABRIR PORTÃO DA CELA', icon: '' };
      }
      if (!isLifyeModePlayer(player) && mapId === 'DUNGEON_FINAL_2' && t === 'G' && !player.storyFlags?.['final2_gate_opened']) {
        const bothDefeated = player.storyFlags?.['rematch_boss_terra_defeated'] && player.storyFlags?.['rematch_boss_fogo_defeated'];
        return { label: bothDefeated ? 'ABRIR PORTÃO DO SELO' : 'EXAMINAR PORTÃO SELADO', icon: '' };
      }
      if (!isLifyeModePlayer(player) && mapId === 'DUNGEON_FINAL_3' && t === 'G' && !player.storyFlags?.['final3_gate_opened']) {
        const bothDefeated = player.storyFlags?.['rematch_boss_agua_defeated'] && player.storyFlags?.['rematch_boss_ar_defeated'];
        return { label: bothDefeated ? 'ABRIR PORTÃO DO SELO' : 'EXAMINAR PORTÃO SELADO', icon: '' };
      }
      if ((mapId.startsWith('DUNGEON_DESAFIO') || mapId === 'DUNGEON_FINAL_1') && t === 'I') {
        return { label: 'EXAMINAR GRADES DA PRISÃO', icon: '' };
      }
      if (t === '>') return { label: 'DESCER ESCADAS', icon: '' };
      if (t === '<') {
        if (mapId.endsWith('_1')) return { label: 'SAIR DA MASMORRA', icon: '' };
        return { label: 'SUBIR ESCADAS', icon: '' };
      }
      if (t === 'X') {
        const chestKey = `${mapId}_${facingX}_${facingY}`;
        const isOpened = player.openedChests?.includes(chestKey);
        return { label: isOpened ? 'VERIFICAR BAÚ VAZIO' : 'ABRIR BAÚ DE TESOURO', icon: '' };
      }
      return null;
    }

    if (mapId === 'OVERWORLD') {
      if (t === 'C') {
        const distCornelia = Math.abs(facingX - 36) + Math.abs(facingY - 84);
        const distPravoca = Math.abs(facingX - 110) + Math.abs(facingY - 76);
        const distGaia = Math.abs(facingX - 96) + Math.abs(facingY - 24);
        if (distCornelia <= distPravoca && distCornelia <= distGaia) {
          return { label: 'ENTRAR NO REINO DE CORNÉLIA', icon: '' };
        } else if (distPravoca <= distGaia) {
          return { label: 'ENTRAR NO PORTO DE PRAVOCA', icon: '' };
        } else {
          return { label: 'ENTRAR NA ALDEIA DE GAIA', icon: '' };
        }
      }
      if (t === 'P') return { label: 'ENTRAR NO PORTO DE PRAVOCA', icon: '' };
      if (t === 'G') return { label: 'ENTRAR NA ALDEIA DE GAIA', icon: '' };
      if (t === '0') {
        if (!isLifyeModePlayer(player) && !player.storyFlags?.['cornelia_castle_audience'] && !player.storyFlags?.['boss_preludio_defeated']) {
          return { label: 'FALAR COM GUARDA DO PRELÚDIO', icon: '' };
        }
        return { label: 'ENTRAR NA CAVERNA DO PRELÚDIO', icon: '' };
      }
      if (t === '6') return { label: 'ENTRAR NA CIDADELA DOS DESAFIOS', icon: '' };
      if (t === '7') return { label: facingX > 100 ? 'ENTRAR NA CAVERNA DOS RENEGADOS' : 'ENTRAR NA PASSAGEM SUBTERRÂNEA', icon: '' };
      if (t === '1') return { label: 'ENTRAR NO SANTUÁRIO DA TERRA', icon: '' };
      if (t === '2') return { label: 'ENTRAR NO MONTE GULG', icon: '' };
      if (t === '3') return { label: 'ENTRAR NO SANTUÁRIO SUBMERSO', icon: '' };
      if (t === '4') return { label: 'ENTRAR NA TORRE DA MIRAGEM', icon: '' };
      if (t === '5') return { label: 'ENTRAR NO TEMPLO DO CAOS', icon: '' };
      if (t === 'X') {
        const chestKey = `${mapId}_${facingX}_${facingY}`;
        const isOpened = player.openedChests?.includes(chestKey);
        return { label: isOpened ? 'VERIFICAR BAÚ VAZIO' : 'ABRIR BAÚ DE TESOURO', icon: '' };
      }
      const isChaosLanding =
        player.x >= 18 &&
        player.x <= 19 &&
        player.y >= 13 &&
        player.y <= 15 &&
        facingX > player.x;
      const isContinentePier =
        player.x >= 31 &&
        player.x <= 34 &&
        player.y >= 13 &&
        player.y <= 16 &&
        t === '~';
      const isVulcaoPier =
        player.x >= 143 &&
        player.x <= 148 &&
        player.y >= 106 &&
        player.y <= 111 &&
        t === '~';
      const hasWinCondition = canAccessSecretRift(player);
      if (hasWinCondition && facingX === 7 && facingY === 88) {
        return { label: 'ENTRAR NA FENDA ESQUECIDA', icon: '' };
      }
      if (isChaosLanding || isContinentePier || isVulcaoPier) {
        return { label: 'EMBARCAR NO NAVIO ANCESTRAL', icon: '' };
      }
      return null;
    }

    if (mapId === 'SECRET_RIFT' && t === '<') {
      return { label: 'SAIR DA FENDA ESQUECIDA', icon: '' };
    }

    if (mapId === 'TOWN_PRAVOCA' && facingX === 8 && facingY === 7) {
      return { label: 'FALAR COM CAPITÃO DRAKE - NAVIO', icon: '' };
    }

    if (t === 'X') {
      const chestKey = `${mapId}_${facingX}_${facingY}`;
      const isOpened = player.openedChests?.includes(chestKey);
      return { label: isOpened ? 'VERIFICAR BAÚ VAZIO' : 'ABRIR BAÚ DE TESOURO', icon: '' };
    }

    return null;
  }, [mapId, player.x, player.y, player.party.length, enemies, player.openedChests, player.storyFlags, facingDirState]);

  // Attempt to initiate a fixed-cadence step
  const tryStartStep = (dx: number, dy: number, nowOverride?: number) => {
    if (
      isMovingRef.current ||
      movementHaltedRef.current ||
      isMenuOpenRef.current ||
      isCutsceneActiveRef.current ||
      !canMoveRef.current
    ) {
      return;
    }
    lastActiveTimeRef.current = nowOverride ?? performance.now();

    const currentX = trailRef.current[0].x;
    const currentY = trailRef.current[0].y;
    const targetX = currentX + dx;
    const targetY = currentY + dy;

    // Always update facing direction even if blocked by obstacle/wall/NPC
    const newDir = getDirFromDelta(dx, dy, leaderDirRef.current);
    leaderDirRef.current = newDir;
    trailRef.current[0].dir = newDir;
    setFacingDirState(newDir);

    // Locked Ponte Real de Cornelia: block 100 percent and trigger modal notice once per attempt
    if (isRoyalBridgeLockedTile(targetX, targetY)) {
      tapPathRef.current = [];
      pendingTapInteractRef.current = null;
      const now = performance.now();
      if (now - bridgeBlockCooldownRef.current > 650) {
        bridgeBlockCooldownRef.current = now;
        onBlockedBridgeRef.current?.();
      }
      return;
    }

    // Locked dungeon entrances / prologue blocks: trigger blocked modal BEFORE moving sprite
    if (isPreStepLockedEntranceTile(targetX, targetY)) {
      tapPathRef.current = [];
      pendingTapInteractRef.current = null;
      const now = performance.now();
      if (now - blockedStepCooldownRef.current > 650) {
        blockedStepCooldownRef.current = now;
        onBlockedStepRef.current?.(targetX, targetY);
      }
      return;
    }

    // Check collision
    if (!isTileWalkable(targetX, targetY)) {
      tapPathRef.current = [];
      pendingTapInteractRef.current = null;
      return;
    }

    // Begin step transition
    isMovingRef.current = true;
    stepStartTimeRef.current = nowOverride ?? performance.now();
    moveDirectionRef.current = { dx, dy };
    stepStartPosRef.current = { x: currentX, y: currentY };
    stepTargetPosRef.current = { x: targetX, y: targetY };
  };

  // Resolve which direction key is currently held
  const getActiveDirection = (): { dx: number; dy: number } | null => {
    const keys = heldKeysRef.current;
    if (keys.has('w') || keys.has('arrowup')) return { dx: 0, dy: -1 };
    if (keys.has('s') || keys.has('arrowdown')) return { dx: 0, dy: 1 };
    if (keys.has('a') || keys.has('arrowleft')) return { dx: -1, dy: 0 };
    if (keys.has('d') || keys.has('arrowright')) return { dx: 1, dy: 0 };
    return null;
  };

  // Tap-to-walk BFS pathfinding on mobile canvas
  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    lastActiveTimeRef.current = performance.now();
    if (!isMobileRef.current || isTilted) return;
    if (isMenuOpenRef.current || isCutsceneActiveRef.current || !canMoveRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const { w, h } = canvasSizeRef.current;
    const localX = ((e.clientX - rect.left) / rect.width) * w;
    const localY = ((e.clientY - rect.top) / rect.height) * h;
    const { cameraX, cameraY, zoom } = cameraSnapshotRef.current;
    const targetTileX = Math.floor(cameraX + localX / (TILE_SIZE * zoom));
    const targetTileY = Math.floor(cameraY + localY / (TILE_SIZE * zoom));

    const currentMap = MAPS[mapId];
    if (!currentMap || targetTileY < 0 || targetTileY >= currentMap.length || targetTileX < 0 || targetTileX >= currentMap[0].length) return;

    const startX = trailRef.current[0].x;
    const startY = trailRef.current[0].y;

    // Tapped on self -> interact with current tile / facing target
    if (targetTileX === startX && targetTileY === startY) {
      tapPathRef.current = [];
      pendingTapInteractRef.current = null;
      triggerInteract();
      return;
    }

    const manhattan = Math.abs(targetTileX - startX) + Math.abs(targetTileY - startY);
    const hasNpcAtTarget = npcsRef.current.some(n => (n.isMoving ? (n.targetX === targetTileX && n.targetY === targetTileY) : (n.x === targetTileX && n.y === targetTileY)));
    const hasEnemyAtTarget = !mapId.startsWith('TOWN_') && !mapId.startsWith('INTERIOR_') && enemiesRef.current.some(en => en.x === targetTileX && en.y === targetTileY);
    const targetTile = currentMap[targetTileY][targetTileX];
    const isInteractTile = hasNpcAtTarget || hasEnemyAtTarget || ['X', '<', '>', 'C', '0', '1', '2', '3', '4', '5', '6', '7', 'T', 'E', 'I', 'B', 'H', 'G', 'N'].includes(targetTile);

    // Adjacent direct tap on interactable, locked entrance, or locked bridge
    if (manhattan === 1) {
      const ddx = targetTileX - startX;
      const ddy = targetTileY - startY;
      const dir = getDirFromDelta(ddx, ddy, leaderDirRef.current);
      if (isRoyalBridgeLockedTile(targetTileX, targetTileY) || isPreStepLockedEntranceTile(targetTileX, targetTileY)) {
        tryStartStep(ddx, ddy);
        return;
      }
      if (hasNpcAtTarget || hasEnemyAtTarget || !isTileWalkable(targetTileX, targetTileY, startX, startY)) {
        tapPathRef.current = [];
        pendingTapInteractRef.current = null;
        triggerInteract(dir);
        return;
      }
    }

    // BFS shortest path (up to 45 steps)
    const canWalkTarget = isTileWalkable(targetTileX, targetTileY);
    const queue: Array<{ x: number; y: number }> = [{ x: startX, y: startY }];
    const parent = new Map<string, { px: number; py: number; dx: number; dy: number }>();
    const visited = new Set<string>([`${startX},${startY}`]);
    let foundGoal: { x: number; y: number } | null = null;
    const dirs = [
      { dx: 0, dy: 1 },
      { dx: 0, dy: -1 },
      { dx: -1, dy: 0 },
      { dx: 1, dy: 0 }
    ];

    while (queue.length > 0 && visited.size < 1400) {
      const cur = queue.shift()!;
      if (canWalkTarget && cur.x === targetTileX && cur.y === targetTileY) {
        foundGoal = cur;
        break;
      }
      if (!canWalkTarget && isInteractTile && Math.abs(cur.x - targetTileX) + Math.abs(cur.y - targetTileY) === 1) {
        foundGoal = cur;
        break;
      }
      for (const d of dirs) {
        const nx = cur.x + d.dx;
        const ny = cur.y + d.dy;
        const key = `${nx},${ny}`;
        if (visited.has(key)) continue;
        if (!isTileWalkable(nx, ny, cur.x, cur.y)) continue;
        visited.add(key);
        parent.set(key, { px: cur.x, py: cur.y, dx: d.dx, dy: d.dy });
        queue.push({ x: nx, y: ny });
      }
    }

    if (!foundGoal) return;

    const steps: Array<{ dx: number; dy: number }> = [];
    let trace = foundGoal;
    while (trace.x !== startX || trace.y !== startY) {
      const p = parent.get(`${trace.x},${trace.y}`);
      if (!p) break;
      steps.push({ dx: p.dx, dy: p.dy });
      trace = { x: p.px, y: p.py };
    }
    steps.reverse();
    if (steps.length > 45) steps.length = 45;

    tapPathRef.current = steps;
    tapMarkerRef.current = { x: targetTileX, y: targetTileY, endTime: performance.now() + 900 };
    if (!canWalkTarget && isInteractTile) {
      pendingTapInteractRef.current = getDirFromDelta(targetTileX - foundGoal.x, targetTileY - foundGoal.y, leaderDirRef.current);
    } else {
      pendingTapInteractRef.current = null;
    }
  };

  // ResizeObserver for crisp dynamic mobile viewport canvas (PC preserves 1280x720)
  useEffect(() => {
    if (!isMobile) {
      canvasSizeRef.current = { w: 1280, h: 720 };
      const canvas = canvasRef.current;
      if (canvas) {
        canvas.width = 1280;
        canvas.height = 720;
      }
      return;
    }

    const updateSize = () => {
      const el = containerRef.current;
      const canvas = canvasRef.current;
      if (!el || !canvas) return;
      const w = Math.max(320, Math.round(el.clientWidth || window.innerWidth));
      const h = Math.max(240, Math.round(el.clientHeight || window.innerHeight));
      canvasSizeRef.current = { w, h };
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    if (containerRef.current) ro.observe(containerRef.current);
    window.addEventListener('resize', updateSize);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', updateSize);
    };
  }, [isMobile]);

  // Main Render and Animation Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    const currentMap = MAPS[mapId];
    const isInterior = mapId.startsWith('INTERIOR_');
    const mapW = currentMap[0].length;
    const mapH = currentMap.length;

    const render = (timestamp: number) => {
      if (typeof document !== 'undefined' && document.hidden) {
        animationFrameId = requestAnimationFrame(render);
        return;
      }
      const { w: logicalW, h: logicalH } = canvasSizeRef.current;
      const dpr = 1;

      let ZOOM = 1.3;
      if (isMobileRef.current) {
        if (isInterior) {
          const fitZoomX = logicalW / (mapW * TILE_SIZE);
          const fitZoomY = logicalH / (mapH * TILE_SIZE);
          ZOOM = Math.max(0.95, Math.min(2.1, Math.max(fitZoomX, fitZoomY)));
        } else {
          ZOOM = Math.max(1.05, Math.min(1.55, Math.min(logicalW, logicalH) / (10.5 * TILE_SIZE)));
        }
      } else if (isInterior) {
        const fitZoomX = 1280 / (mapW * TILE_SIZE);
        const fitZoomY = 720 / (mapH * TILE_SIZE);
        ZOOM = Math.max(fitZoomX, fitZoomY);
      }

      const effectiveTile = TILE_SIZE * ZOOM;
      const viewW = logicalW / effectiveTile;
      const viewH = logicalH / effectiveTile;

      // 0. CHOREOGRAPHED CUTSCENE DIRECTOR STEP EXECUTION
      let scriptedLeaderMoving = false;
      let scriptedLeaderWalkPhase = 0;
      const ac = activeCutsceneRef.current;
      const sIdx = cutsceneStepIndexRef.current;
      if (ac && ac.steps && sIdx < ac.steps.length) {
        const step = ac.steps[sIdx];
        if (step.type !== 'DIALOGUE') {
          let rt = stepRuntimeRef.current;
          if (!rt || rt.cutsceneId !== ac.id || rt.stepIndex !== sIdx) {
            const curCamX = cameraOverrideRef.current?.active
              ? cameraOverrideRef.current.x
              : visualPositionsRef.current[0].x + 0.5;
            const curCamY = cameraOverrideRef.current?.active
              ? cameraOverrideRef.current.y
              : visualPositionsRef.current[0].y + 0.5;

            let actorFromX = visualPositionsRef.current[0].x;
            let actorFromY = visualPositionsRef.current[0].y;
            if (step.type === 'MOVE_ACTOR' && step.actorId !== 'player') {
              const targetNpc = npcsRef.current.find(n => n.id === step.actorId);
              if (targetNpc) {
                actorFromX = targetNpc.visualX;
                actorFromY = targetNpc.visualY;
              }
            }

            let formationFrom: Array<{ x: number; y: number; dir: FacingDir }> | undefined;
            let formationTo: Array<{ x: number; y: number; dir: FacingDir }> | undefined;
            if (step.type === 'FORMATION') {
              formationFrom = visualPositionsRef.current.map(p => ({ ...p }));
              const fDir = (Number.isFinite(step.dir) ? step.dir : leaderDirRef.current) as FacingDir;
              const cx = step.centerX;
              const cy = step.centerY;
              if (step.pattern === 'cross') {
                const slots = [
                  { x: cx, y: cy - 1, dir: fDir },
                  { x: cx - 1, y: cy, dir: fDir },
                  { x: cx + 1, y: cy, dir: fDir },
                  { x: cx, y: cy + 1, dir: fDir },
                  { x: cx, y: cy + 2, dir: fDir },
                ];
                formationTo = slots;
              } else if (step.pattern === 'circle') {
                const r = step.radius ?? 2.0;
                const d = r * 0.7071;
                formationTo = [
                  { x: cx - d, y: cy - d, dir: 0 as FacingDir },
                  { x: cx + d, y: cy - d, dir: 0 as FacingDir },
                  { x: cx - d, y: cy + d, dir: 1 as FacingDir },
                  { x: cx + d, y: cy + d, dir: 1 as FacingDir },
                  { x: cx, y: cy + r + 0.6, dir: 1 as FacingDir },
                ];
              } else if (step.pattern === 'line_h') {
                const pLen = Math.max(1, partyHeroesRef.current.length);
                const spacing = 1.25;
                const startOffset = -((pLen - 1) * spacing) / 2;
                formationTo = [0, 1, 2, 3, 4].map(idx => ({
                  x: cx + startOffset + idx * spacing,
                  y: idx >= pLen ? cy + 1.2 : cy,
                  dir: fDir,
                }));
              } else {
                formationTo = [
                  { x: cx, y: cy, dir: fDir },
                  { x: cx - 1, y: cy + 1, dir: fDir },
                  { x: cx + 1, y: cy + 1, dir: fDir },
                  { x: cx, y: cy + 2, dir: fDir },
                  { x: cx - 1, y: cy + 2, dir: fDir },
                ];
              }
            }

            rt = {
              cutsceneId: ac.id,
              stepIndex: sIdx,
              startTime: timestamp,
              panFromX: curCamX,
              panFromY: curCamY,
              actorMoveFromX: actorFromX,
              actorMoveFromY: actorFromY,
              initialTrail: trailRef.current.map(t => ({ ...t })),
              formationFrom,
              formationTo,
              stepCompleted: false,
            };
            stepRuntimeRef.current = rt;

            // Instant step initializers
            if (step.type === 'SFX') {
              if (step.sfx === 'levelup' || step.sfx === 'fanfare') soundFX.playLevelUp();
              else if (step.sfx === 'door') soundFX.playDoor();
              else if (step.sfx === 'explosion') soundFX.playExplosion();
              else if (step.sfx === 'holy') soundFX.playHoly();
              else if (step.sfx === 'magic') soundFX.playMagic();
              else if (step.sfx === 'alert' || step.sfx === 'step') soundFX.playCursor();
              else soundFX.playSelect();
              rt.stepCompleted = true;
              onCutsceneStepAdvanceRef.current?.(sIdx + 1);
            } else if (step.type === 'CUTSCENE_EVENT') {
              onCutsceneEventRef.current?.(step.event);
              rt.stepCompleted = true;
              onCutsceneStepAdvanceRef.current?.(sIdx + 1);
            } else if (step.type === 'VFX_EFFECT') {
              const vfx = cutsceneVfxRef.current;
              const vx = step.x ?? 15;
              const vy = step.y ?? 7;
              if (step.kind === 'boss_explode') {
                vfx.explosions.push(
                  { x: vx, y: vy, born: timestamp, life: step.durationMs ?? 750, radius: 1.8 },
                  { x: vx - 0.55, y: vy - 0.35, born: timestamp + 90, life: 600, radius: 1.25 },
                  { x: vx + 0.55, y: vy + 0.3, born: timestamp + 170, life: 620, radius: 1.35 }
                );
              } else if (step.kind === 'boss_explode_loop_start') {
                vfx.bossExplodeLoop = { active: true, x: vx, y: vy, nextBurstAt: timestamp };
              } else if (step.kind === 'boss_explode_loop_stop') {
                vfx.bossExplodeLoop = null;
              } else if (step.kind === 'cosmic_dust_dissolve') {
                const palette = ['#f8fafc', '#22d3ee', '#d946ef', '#a855f7', '#c4b5fd', '#fde047'];
                const particles = Array.from({ length: 78 }, (_, idx) => {
                  const angle = (Math.PI * 2 * idx) / 78 + Math.random() * 0.45;
                  const spread = Math.random();
                  return {
                    ox: (Math.random() - 0.5) * 26,
                    oy: (Math.random() - 0.5) * 34 - 4,
                    vx: Math.cos(angle) * (10 + spread * 46) + (Math.random() - 0.5) * 14,
                    vy: -28 - Math.random() * 72 + Math.sin(angle) * 12,
                    size: idx % 7 === 0 ? 3 : idx % 3 === 0 ? 2 : 1.5,
                    color: palette[idx % palette.length],
                    delay: Math.random() * 0.42,
                    twinkle: Math.random() * Math.PI * 2,
                    swirl: (Math.random() > 0.5 ? 1 : -1) * (4 + Math.random() * 14),
                  };
                });
                vfx.cosmicDissolve = {
                  x: vx,
                  y: vy,
                  born: timestamp,
                  durationMs: step.durationMs ?? 2400,
                  particles,
                };
              } else if (step.kind === 'hide_boss_actor') {
                vfx.bossHidden = true;
              } else if (step.kind === 'evolution_stone_drop') {
                vfx.stoneDrop = { x: vx, y: vy, born: timestamp, durationMs: step.durationMs ?? 2500 };
              } else if (step.kind === 'evolution_flash') {
                vfx.stoneDrop = null;
                vfx.flash = { born: timestamp, durationMs: step.durationMs ?? 1200 };
              } else if (step.kind === 'king_purple_shadow_on') {
                vfx.kingPurpleShadow = true;
              } else if (step.kind === 'king_purple_shadow_off') {
                vfx.kingPurpleShadow = false;
              }
              rt.stepCompleted = true;
              onCutsceneStepAdvanceRef.current?.(sIdx + 1);
            } else if (step.type === 'FACE_ACTOR') {
              const faceDir = (Number.isFinite(step.dir) ? step.dir : 0) as FacingDir;
              if (step.actorId === 'player') {
                leaderDirRef.current = faceDir;
                for (let i = 0; i < 5; i++) {
                  trailRef.current[i].dir = faceDir;
                  visualPositionsRef.current[i].dir = faceDir;
                }
                setFacingDirState(faceDir);
                onCutsceneActorPositionRef.current?.(Math.round(trailRef.current[0].x), Math.round(trailRef.current[0].y), faceDir);
              } else {
                const npc = npcsRef.current.find(n => n.id === step.actorId);
                if (npc) {
                  npc.facingDir = faceDir;
                } else {
                  const enemy = enemiesRef.current.find(e => e.id === step.actorId);
                  if (enemy) enemy.facingDir = faceDir;
                }
              }
              rt.stepCompleted = true;
              onCutsceneStepAdvanceRef.current?.(sIdx + 1);
            } else if (step.type === 'CAMERA_SHAKE') {
              cameraShakeRef.current = { endTime: timestamp + Math.max(100, Number(step.durationMs) || 300), intensity: Number(step.intensity) || 3 };
              rt.stepCompleted = true;
              onCutsceneStepAdvanceRef.current?.(sIdx + 1);
            } else if (step.type === 'EMOTE') {
              soundFX.playCursor();
              activeEmotesRef.current = [
                ...activeEmotesRef.current.filter(e => e.actorId !== step.actorId && e.endTime > timestamp),
                { actorId: step.actorId, emote: step.emote, endTime: timestamp + Math.max(900, Number(step.durationMs) || 600) }
              ];
            }
          }

          if (!rt.stepCompleted) {
            const elapsed = timestamp - rt.startTime;
            if (step.type === 'WAIT') {
              const waitDur = Math.max(1, Number(step.durationMs) || 250);
              if (elapsed >= waitDur) {
                rt.stepCompleted = true;
                onCutsceneStepAdvanceRef.current?.(sIdx + 1);
              }
            } else if (step.type === 'FORMATION') {
              const dur = Math.max(1, Number(step.durationMs) || 350);
              const t = Math.min(1, elapsed / dur);
              const ease = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
              const fromArr = rt.formationFrom || visualPositionsRef.current;
              const toArr = rt.formationTo || visualPositionsRef.current;
              isCutsceneStepMovingRef.current = t < 1;
              scriptedLeaderMoving = t < 1;
              scriptedLeaderWalkPhase = elapsed / 180;
              for (let i = 0; i < 5; i++) {
                const f = fromArr[i] || fromArr[0];
                const to = toArr[i] || toArr[0];
                const curX = f.x + (to.x - f.x) * ease;
                const curY = f.y + (to.y - f.y) * ease;
                const moveDir = t < 1
                  ? getDirFromDelta(to.x - f.x, to.y - f.y, to.dir)
                  : to.dir;
                visualPositionsRef.current[i] = { x: curX, y: curY, dir: moveDir };
                if (t >= 1) {
                  trailRef.current[i] = { x: Math.round(to.x), y: Math.round(to.y), dir: to.dir };
                }
              }
              if (t >= 1) {
                isCutsceneStepMovingRef.current = false;
                leaderDirRef.current = (toArr[0]?.dir ?? leaderDirRef.current) as FacingDir;
                setFacingDirState(leaderDirRef.current);
                lastCommittedPosRef.current = { x: Math.round(toArr[0].x), y: Math.round(toArr[0].y) };
                onCutsceneActorPositionRef.current?.(Math.round(toArr[0].x), Math.round(toArr[0].y), leaderDirRef.current);
                rt.stepCompleted = true;
                onCutsceneStepAdvanceRef.current?.(sIdx + 1);
              }
            } else if (step.type === 'EMOTE') {
              const emoteDur = Math.max(1, Math.min(Number(step.durationMs) || 600, 650));
              if (elapsed >= emoteDur) {
                rt.stepCompleted = true;
                onCutsceneStepAdvanceRef.current?.(sIdx + 1);
              }
            } else if (step.type === 'CAMERA_PAN') {
              const dur = Math.max(1, Number(step.durationMs) || 700);
              const t = Math.min(1, elapsed / dur);
              const ease = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
              const rawTargetX = (step as any).targetX ?? (step as any).x;
              const rawTargetY = (step as any).targetY ?? (step as any).y;
              const goalX = Number.isFinite(rawTargetX) ? Number(rawTargetX) + 0.5 : rt.panFromX;
              const goalY = Number.isFinite(rawTargetY) ? Number(rawTargetY) + 0.5 : rt.panFromY;
              cameraOverrideRef.current = {
                active: true,
                x: rt.panFromX + (goalX - rt.panFromX) * ease,
                y: rt.panFromY + (goalY - rt.panFromY) * ease
              };
              if (t >= 1) {
                rt.stepCompleted = true;
                onCutsceneStepAdvanceRef.current?.(sIdx + 1);
              }
            } else if (step.type === 'CAMERA_RESET') {
              const dur = Math.max(1, Number(step.durationMs) || 650);
              const t = Math.min(1, elapsed / dur);
              const ease = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
              const targetX = visualPositionsRef.current[0].x + 0.5;
              const targetY = visualPositionsRef.current[0].y + 0.5;
              cameraOverrideRef.current = {
                active: true,
                x: rt.panFromX + (targetX - rt.panFromX) * ease,
                y: rt.panFromY + (targetY - rt.panFromY) * ease
              };
              if (t >= 1) {
                cameraOverrideRef.current = null;
                rt.stepCompleted = true;
                onCutsceneStepAdvanceRef.current?.(sIdx + 1);
              }
            } else if (step.type === 'MOVE_ACTOR') {
              const rawStep: any = step;
              const rawPath: Array<{ x: number; y: number }> =
                Array.isArray(rawStep.path) && rawStep.path.length > 0
                  ? rawStep.path.filter((p: any) => p && Number.isFinite(p.x) && Number.isFinite(p.y))
                  : (Number.isFinite(rawStep.toX) && Number.isFinite(rawStep.toY))
                    ? [{ x: Number(rawStep.toX), y: Number(rawStep.toY) }]
                    : [];

              const waypoints: Array<{ x: number; y: number }> = [{ x: rt.actorMoveFromX, y: rt.actorMoveFromY }];
              for (const pt of rawPath) {
                const prev = waypoints[waypoints.length - 1];
                if (Math.hypot(pt.x - prev.x, pt.y - prev.y) > 0.05) {
                  waypoints.push({ x: pt.x, y: pt.y });
                }
              }

              const numSegments = waypoints.length - 1;
              const stepMs = Math.max(80, Number(rawStep.stepMs) || 200);
              const dur = numSegments <= 0 ? 1 : Math.max(1, Number(rawStep.durationMs) || numSegments * stepMs);
              const t = numSegments <= 0 ? 1 : Math.min(1, elapsed / dur);

              let curX = rt.actorMoveFromX;
              let curY = rt.actorMoveFromY;
              let moveDir = leaderDirRef.current;

              if (numSegments > 0) {
                const scaled = t * numSegments;
                const segIdx = Math.min(numSegments - 1, Math.floor(scaled));
                const segT = Math.min(1, Math.max(0, scaled - segIdx));
                const p0 = waypoints[segIdx];
                const p1 = waypoints[segIdx + 1] ?? p0;
                curX = p0.x + (p1.x - p0.x) * segT;
                curY = p0.y + (p1.y - p0.y) * segT;
                moveDir = getDirFromDelta(p1.x - p0.x, p1.y - p0.y, leaderDirRef.current);
              }

              const finalPt = waypoints[waypoints.length - 1];
              const finalDir = (Number.isFinite(rawStep.faceAfter)
                ? rawStep.faceAfter
                : Number.isFinite(rawStep.dir)
                  ? rawStep.dir
                  : moveDir) as FacingDir;

              if (step.actorId === 'player') {
                isCutsceneStepMovingRef.current = t < 1;
                scriptedLeaderMoving = t < 1;
                scriptedLeaderWalkPhase = elapsed / 210;
                leaderDirRef.current = moveDir;
                visualPositionsRef.current[0] = { x: curX, y: curY, dir: moveDir };

                // Keep followers smoothly trailing along full chain [P_i, ..., P_1, P_0, ...rawPath] without ever stacking
                const initTrail = rt.initialTrail || trailRef.current;
                const totalStepsMoved = t * numSegments;
                for (let i = 1; i < 5; i++) {
                  const prefix: Array<{ x: number; y: number }> = [];
                  for (let k = i; k >= 1; k--) {
                    const node = initTrail[k] || initTrail[0] || { x: curX, y: curY, dir: moveDir };
                    prefix.push({ x: node.x, y: node.y });
                  }
                  const fullChain = [...prefix, ...waypoints];
                  const posIdx = Math.min(fullChain.length - 1, totalStepsMoved);
                  const segIdx = Math.min(fullChain.length - 2, Math.floor(posIdx));
                  const segT = Math.max(0, posIdx - segIdx);
                  const fp0 = fullChain[segIdx] || initTrail[i] || initTrail[0] || { x: curX, y: curY };
                  const fp1 = fullChain[segIdx + 1] || fp0;
                  const fdx = fp1.x - fp0.x;
                  const fdy = fp1.y - fp0.y;
                  visualPositionsRef.current[i] = {
                    x: fp0.x + fdx * segT,
                    y: fp0.y + fdy * segT,
                    dir: (Math.abs(fdx) > 0.01 || Math.abs(fdy) > 0.01)
                      ? getDirFromDelta(fdx, fdy, moveDir)
                      : (initTrail[i]?.dir ?? moveDir)
                  };
                }

                if (t >= 1) {
                  isCutsceneStepMovingRef.current = false;
                  leaderDirRef.current = finalDir;
                  setFacingDirState(finalDir);
                  for (let i = 0; i < 5; i++) {
                    const vis = visualPositionsRef.current[i] || { x: finalPt.x, y: finalPt.y, dir: finalDir };
                    trailRef.current[i] = { x: Math.round(vis.x), y: Math.round(vis.y), dir: i === 0 ? finalDir : vis.dir };
                    visualPositionsRef.current[i] = { x: vis.x, y: vis.y, dir: i === 0 ? finalDir : vis.dir };
                  }
                  lastCommittedPosRef.current = { x: finalPt.x, y: finalPt.y };
                  recentMoveTargetsRef.current.push(`${finalPt.x},${finalPt.y}`);
                  if (recentMoveTargetsRef.current.length > 6) {
                    recentMoveTargetsRef.current.shift();
                  }
                  onCutsceneActorPositionRef.current?.(finalPt.x, finalPt.y, finalDir);
                  rt.stepCompleted = true;
                  onCutsceneStepAdvanceRef.current?.(sIdx + 1);
                }
              } else {
                const npc = npcsRef.current.find(n => n.id === step.actorId);
                if (!npc) {
                  rt.stepCompleted = true;
                  onCutsceneStepAdvanceRef.current?.(sIdx + 1);
                } else {
                  npc.isMoving = t < 1;
                  npc.moveStartTime = rt.startTime;
                  npc.moveDuration = dur;
                  npc.facingDir = getDirFromDelta(curX - npc.visualX, curY - npc.visualY, npc.facingDir);
                  npc.visualX = curX;
                  npc.visualY = curY;
                  if (t >= 1) {
                    npc.isMoving = false;
                    npc.x = finalPt.x;
                    npc.y = finalPt.y;
                    npc.visualX = finalPt.x;
                    npc.visualY = finalPt.y;
                    npc.facingDir = finalDir;
                    rt.stepCompleted = true;
                    onCutsceneStepAdvanceRef.current?.(sIdx + 1);
                  }
                }
              }
            }
          }
        }
      }

      // 1. STEP STATE MACHINE UPDATE
      if (isMovingRef.current) {
        const elapsed = Math.max(0, timestamp - stepStartTimeRef.current);
        const progress = Math.min(1, elapsed / stepDurationRef.current);

        // Interpolate Leader (index 0)
        const start = stepStartPosRef.current;
        const target = stepTargetPosRef.current;
        visualPositionsRef.current[0] = {
          x: start.x + (target.x - start.x) * progress,
          y: start.y + (target.y - start.y) * progress,
          dir: leaderDirRef.current
        };

        // Interpolate Followers 1, 2, 3, 4 (4 heroes + temporary follower)
        // Each follower moves from trail[i] towards trail[i - 1]
        for (let i = 1; i < 5; i++) {
          const fromNode = trailRef.current[i];
          const toNode = trailRef.current[i - 1];
          const followDx = toNode.x - fromNode.x;
          const followDy = toNode.y - fromNode.y;
          const followerDir = getDirFromDelta(followDx, followDy, fromNode.dir);

          visualPositionsRef.current[i] = {
            x: fromNode.x + followDx * progress,
            y: fromNode.y + followDy * progress,
            dir: followerDir
          };
        }

        // Check step completion
        if (progress >= 1) {
          isMovingRef.current = false;

          const { dx, dy } = moveDirectionRef.current;
          const moveResult = onMoveRef.current(dx, dy, stepStartPosRef.current.x, stepStartPosRef.current.y);

          if (moveResult.status === 'moved') {
            const finalLeaderPos = {
              x: moveResult.x,
              y: moveResult.y,
              dir: leaderDirRef.current
            };
            const newTrail: TrailNode[] = [finalLeaderPos];
            for (let i = 0; i < 4; i++) {
              newTrail.push({ ...trailRef.current[i] });
            }
            trailRef.current = newTrail;
            for (let i = 0; i < 5; i++) {
              visualPositionsRef.current[i] = { ...trailRef.current[i] };
            }
            lastCommittedPosRef.current = { x: moveResult.x, y: moveResult.y };
            recentMoveTargetsRef.current.push(`${moveResult.x},${moveResult.y}`);
            if (recentMoveTargetsRef.current.length > 6) {
              recentMoveTargetsRef.current.shift();
            }

            // Seamlessly chain next step ONLY after authoritative step succeeded
            if (!movementHaltedRef.current && !isMenuOpenRef.current && !isCutsceneActiveRef.current && canMoveRef.current) {
              const nextDir = getActiveDirection();
              if (nextDir) {
                tapPathRef.current = [];
                pendingTapInteractRef.current = null;
                tryStartStep(nextDir.dx, nextDir.dy, timestamp);
              } else if (tapPathRef.current.length > 0) {
                const stepDir = tapPathRef.current.shift();
                if (stepDir) {
                  tryStartStep(stepDir.dx, stepDir.dy, timestamp);
                }
              } else if (pendingTapInteractRef.current !== null) {
                const pDir = pendingTapInteractRef.current;
                pendingTapInteractRef.current = null;
                triggerInteractRef.current(pDir);
              }
            }
          } else if (moveResult.status === 'blocked') {
            // Rollback trail & visuals synchronously to authoritative coordinates
            tapPathRef.current = [];
            pendingTapInteractRef.current = null;
            stepStartPosRef.current = { x: moveResult.x, y: moveResult.y };
            stepTargetPosRef.current = { x: moveResult.x, y: moveResult.y };
            lastCommittedPosRef.current = { x: moveResult.x, y: moveResult.y };
            const currentZero = trailRef.current[0];
            if (currentZero.x !== moveResult.x || currentZero.y !== moveResult.y) {
              trailRef.current = [
                { x: moveResult.x, y: moveResult.y, dir: leaderDirRef.current },
                { x: moveResult.x, y: moveResult.y, dir: leaderDirRef.current },
                { x: moveResult.x, y: moveResult.y, dir: leaderDirRef.current },
                { x: moveResult.x, y: moveResult.y, dir: leaderDirRef.current },
                { x: moveResult.x, y: moveResult.y, dir: leaderDirRef.current },
              ];
            }
            for (let i = 0; i < 5; i++) {
              visualPositionsRef.current[i] = { ...trailRef.current[i] };
            }
          } else {
            // transitioned | encounter | cutscene: halt chaining cleanly
            movementHaltedRef.current = true;
            heldKeysRef.current.clear();
            tapPathRef.current = [];
            pendingTapInteractRef.current = null;
            lastCommittedPosRef.current = { x: moveResult.x, y: moveResult.y };
            if (moveResult.status === 'encounter' || moveResult.status === 'cutscene') {
              recentMoveTargetsRef.current.push(`${moveResult.x},${moveResult.y}`);
              if (recentMoveTargetsRef.current.length > 6) {
                recentMoveTargetsRef.current.shift();
              }
              const newTrail: TrailNode[] = [{ x: moveResult.x, y: moveResult.y, dir: leaderDirRef.current }];
              for (let i = 0; i < 4; i++) {
                newTrail.push({ ...trailRef.current[i] });
              }
              trailRef.current = newTrail;
            }
            for (let i = 0; i < 5; i++) {
              visualPositionsRef.current[i] = { ...trailRef.current[i] };
            }
          }
        }
      } else {
        // When stationary, check if direction key or tap-to-walk queue is active
        if (!movementHaltedRef.current && !isMenuOpenRef.current && !isCutsceneActiveRef.current && canMoveRef.current) {
          const nextDir = getActiveDirection();
          if (nextDir) {
            tapPathRef.current = [];
            pendingTapInteractRef.current = null;
            tryStartStep(nextDir.dx, nextDir.dy, timestamp);
          } else if (tapPathRef.current.length > 0) {
            const stepDir = tapPathRef.current.shift();
            if (stepDir) {
              tryStartStep(stepDir.dx, stepDir.dy, timestamp);
            }
          } else if (pendingTapInteractRef.current !== null) {
            const pDir = pendingTapInteractRef.current;
            pendingTapInteractRef.current = null;
            triggerInteractRef.current(pDir);
          }
        }
      }

      // Update Dynamic NPCs (Movement & AI Wander/Patrol)
      if (!isMenuOpenRef.current && !isCutsceneActiveRef.current) {
        const now = timestamp;
        npcsRef.current.forEach(npc => {
          if (npc.isMoving) {
            const elapsed = now - npc.moveStartTime;
            const progress = Math.min(1, elapsed / npc.moveDuration);
            // Smooth easing
            const ease = progress < 0.5 ? 2 * progress * progress : -1 + (4 - 2 * progress) * progress;
            npc.visualX = npc.startX + (npc.targetX - npc.startX) * ease;
            npc.visualY = npc.startY + (npc.targetY - npc.startY) * ease;
            if (progress >= 1) {
              npc.isMoving = false;
              npc.x = npc.targetX;
              npc.y = npc.targetY;
              npc.visualX = npc.targetX;
              npc.visualY = npc.targetY;
              npc.nextActionTime = now + 1500 + Math.random() * 2500;
            }
          } else if (now >= npc.nextActionTime) {
            if (npc.movementType === 'TURN_ONLY') {
              const dirs: FacingDir[] = [0, 1, 2, 3];
              const otherDirs = dirs.filter(d => d !== npc.facingDir);
              npc.facingDir = otherDirs[Math.floor(Math.random() * otherDirs.length)];
              npc.nextActionTime = now + 2000 + Math.random() * 3000;
            } else if (npc.movementType === 'WALK_HORIZONTAL') {
              let targetX = npc.x + npc.patrolDir;
              if (targetX > npc.maxX || targetX < npc.minX || !isTileWalkableForNPC(targetX, npc.y, npc.id)) {
                npc.patrolDir *= -1;
                targetX = npc.x + npc.patrolDir;
              }
              if (targetX >= npc.minX && targetX <= npc.maxX && isTileWalkableForNPC(targetX, npc.y, npc.id)) {
                npc.isMoving = true;
                npc.startX = npc.x;
                npc.startY = npc.y;
                npc.targetX = targetX;
                npc.targetY = npc.y;
                npc.facingDir = npc.patrolDir > 0 ? 3 : 2;
                npc.moveStartTime = now;
                npc.moveDuration = 450;
              } else {
                npc.nextActionTime = now + 1500 + Math.random() * 2000;
              }
            } else if (npc.movementType === 'WALK_VERTICAL') {
              let targetY = npc.y + npc.patrolDir;
              if (targetY > npc.maxY || targetY < npc.minY || !isTileWalkableForNPC(npc.x, targetY, npc.id)) {
                npc.patrolDir *= -1;
                targetY = npc.y + npc.patrolDir;
              }
              if (targetY >= npc.minY && targetY <= npc.maxY && isTileWalkableForNPC(npc.x, targetY, npc.id)) {
                npc.isMoving = true;
                npc.startX = npc.x;
                npc.startY = npc.y;
                npc.targetX = npc.x;
                npc.targetY = targetY;
                npc.facingDir = npc.patrolDir > 0 ? 0 : 1;
                npc.moveStartTime = now;
                npc.moveDuration = 450;
              } else {
                npc.nextActionTime = now + 1500 + Math.random() * 2000;
              }
            } else if (npc.movementType === 'ROAM_FREE') {
              const possibleDirs: { dx: number; dy: number; dir: FacingDir }[] = [
                { dx: 0, dy: 1, dir: 0 },
                { dx: 0, dy: -1, dir: 1 },
                { dx: -1, dy: 0, dir: 2 },
                { dx: 1, dy: 0, dir: 3 },
              ];
              possibleDirs.sort(() => Math.random() - 0.5);
              let started = false;
              for (const pd of possibleDirs) {
                const nx = npc.x + pd.dx;
                const ny = npc.y + pd.dy;
                if (
                  nx >= npc.minX && nx <= npc.maxX &&
                  ny >= npc.minY && ny <= npc.maxY &&
                  isTileWalkableForNPC(nx, ny, npc.id)
                ) {
                  npc.isMoving = true;
                  npc.startX = npc.x;
                  npc.startY = npc.y;
                  npc.targetX = nx;
                  npc.targetY = ny;
                  npc.facingDir = pd.dir;
                  npc.moveStartTime = now;
                  npc.moveDuration = 450;
                  started = true;
                  break;
                }
              }
              if (!started) {
                npc.facingDir = Math.floor(Math.random() * 4) as FacingDir;
                npc.nextActionTime = now + 1500 + Math.random() * 2000;
              }
            }
          }
        });
      }

      // 2. CAMERA CALCULATION (Choreographed pan override, or centered on Leader / small interior)
      const leaderVisual = visualPositionsRef.current[0] || trailRef.current[0] || { x: player.x, y: player.y, dir: 0 };
      const rawFocusX = cameraOverrideRef.current?.active ? cameraOverrideRef.current.x : ((leaderVisual.x ?? player.x) + 0.5);
      const rawFocusY = cameraOverrideRef.current?.active ? cameraOverrideRef.current.y : ((leaderVisual.y ?? player.y) + 0.5);
      const safeFallbackX = Number.isFinite(trailRef.current[0]?.x) ? trailRef.current[0].x + 0.5 : 0.5;
      const safeFallbackY = Number.isFinite(trailRef.current[0]?.y) ? trailRef.current[0].y + 0.5 : 0.5;
      const focusX = Number.isFinite(rawFocusX) ? rawFocusX : safeFallbackX;
      const focusY = Number.isFinite(rawFocusY) ? rawFocusY : safeFallbackY;
      let cameraX: number;
      let cameraY: number;

      if (mapW <= viewW) {
        cameraX = (mapW - viewW) / 2;
      } else {
        cameraX = Math.max(0, Math.min(mapW - viewW, focusX - viewW / 2));
      }

      if (mapH <= viewH) {
        cameraY = (mapH - viewH) / 2;
      } else {
        cameraY = Math.max(0, Math.min(mapH - viewH, focusY - viewH / 2));
      }

      if (cameraShakeRef.current && timestamp < cameraShakeRef.current.endTime) {
        const shakePx = cameraShakeRef.current.intensity;
        cameraX += (Math.sin(timestamp * 0.085) * shakePx) / TILE_SIZE;
        cameraY += (Math.cos(timestamp * 0.115) * shakePx) / TILE_SIZE;
      }

      cameraSnapshotRef.current = { cameraX, cameraY, zoom: ZOOM };

      if (onDialogPositionHintRef.current && (activeCutsceneRef.current || activeTownNpcPositionRef.current)) {
        const safeViewH = Math.max(1, viewH);
        const leaderRelY = ((visualPositionsRef.current[0]?.y ?? 0) + 0.5 - cameraY) / safeViewH;
        const focusRelY = (focusY - cameraY) / safeViewH;
        const npcPos = activeTownNpcPositionRef.current;
        const npcRelY = npcPos ? ((npcPos.y + 0.5 - cameraY) / safeViewH) : focusRelY;
        const maxSubjectRelY = Math.max(leaderRelY, focusRelY, npcRelY);
        const nextHint: 'top' | 'bottom' = maxSubjectRelY > 0.58 ? 'top' : 'bottom';
        if (lastDialogPosHintRef.current !== nextHint) {
          lastDialogPosHintRef.current = nextHint;
          onDialogPositionHintRef.current(nextHint);
        }
      } else if (lastDialogPosHintRef.current !== null) {
        lastDialogPosHintRef.current = null;
      }

      // 3. DRAW CANVAS
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, logicalW, logicalH);

      ctx.save();
      ctx.scale(ZOOM, ZOOM);

      // Pre-compute map theme, animated frame indices, and default textures outside the tile loops
      const dungeonTheme = mapId.startsWith('DUNGEON_PRELUDIO')
        ? 'PRELUDIO'
        : mapId.startsWith('DUNGEON_PASSAGEM')
        ? 'PASSAGEM'
        : mapId.startsWith('DUNGEON_DESAFIO')
        ? 'DESAFIO'
        : mapId.startsWith('DUNGEON_TERRA')
        ? 'TERRA'
        : mapId.startsWith('DUNGEON_FOGO')
        ? 'FOGO'
        : mapId.startsWith('DUNGEON_AGUA')
        ? 'AGUA'
        : mapId.startsWith('DUNGEON_AR')
        ? 'AR'
        : mapId.startsWith('DUNGEON_FINAL')
        ? 'FINAL'
        : mapId === 'SECRET_RIFT'
        ? 'RIFT'
        : null;

      const isDesafioPrison = mapId === 'DUNGEON_DESAFIO_2' || mapId === 'DUNGEON_DESAFIO_3';

      const interiorCity = mapId.includes('PRAVOCA') ? 'PRAVOCA' : mapId.includes('GAIA') ? 'GAIA' : 'CORNELIA';
      const interiorPillarTexture = interiorCity === 'PRAVOCA'
        ? (textures.interiorPillarPravoca || textures.interiorWallPravoca || textures.interiorWall)
        : interiorCity === 'GAIA'
        ? (textures.interiorPillarGaia || textures.interiorWallGaia || textures.interiorWall)
        : (textures.interiorPillarCornelia || textures.interiorWall);

      const interiorWallTexture = interiorCity === 'PRAVOCA'
        ? (textures.interiorWallPravoca || textures.interiorWall)
        : interiorCity === 'GAIA'
        ? (textures.interiorWallGaia || textures.interiorWall)
        : textures.interiorWall;

      const interiorSconceTexture = interiorCity === 'PRAVOCA'
        ? (textures.interiorWallPravocaSconce || textures.interiorWallPravoca || textures.interiorWall)
        : interiorCity === 'GAIA'
        ? (textures.interiorWallGaiaSconce || textures.interiorWallGaia || textures.interiorWall)
        : (textures.interiorWallSconce || textures.interiorWall);

      const interiorFloorTexture = mapId.includes('_TOOLSMITH')
        ? (textures.interiorStoneFloor || textures.interiorWoodFloor)
        : interiorCity === 'PRAVOCA'
        ? (textures.interiorFloorPravoca || textures.interiorWoodFloor)
        : interiorCity === 'GAIA'
        ? (textures.interiorFloorGaia || textures.interiorWoodFloor)
        : textures.interiorWoodFloor;

      const interiorCarpetTexture = interiorCity === 'PRAVOCA'
        ? (textures.carpetPravoca || textures.interiorFloorPravoca || textures.interiorWoodFloor)
        : interiorCity === 'GAIA'
        ? (textures.carpetGaia || textures.interiorFloorGaia || textures.interiorWoodFloor)
        : (textures.carpetCornelia || textures.interiorWoodFloor);

      const townCobbleTexture = mapId === 'TOWN_PRAVOCA'
        ? (textures.cobblePravoca || textures.cobble)
        : mapId === 'TOWN_GAIA'
        ? (textures.cobbleGaia || textures.cobble)
        : textures.cobble;

      const defaultDungeonFloor = dungeonTheme === 'PRELUDIO'
        ? textures.floorPreludio
        : dungeonTheme === 'PASSAGEM'
        ? textures.floorPassagem
        : dungeonTheme === 'DESAFIO'
        ? (isDesafioPrison ? (textures.floorPrisonDesafio || textures.floorDesafio) : textures.floorDesafio)
        : dungeonTheme === 'TERRA'
        ? textures.floorTerra
        : dungeonTheme === 'FOGO'
        ? textures.floorFogo
        : dungeonTheme === 'AGUA'
        ? textures.floorAgua
        : dungeonTheme === 'FINAL'
        ? textures.floorFinal
        : dungeonTheme === 'RIFT'
        ? (textures.floorRift || textures.floorFinal)
        : textures.floorFinal;

      const baseFloorTexture = isInterior
        ? interiorFloorTexture
        : dungeonTheme
        ? defaultDungeonFloor
        : mapId.startsWith('TOWN_')
        ? townCobbleTexture
        : textures.grass;

      const waterFrameIdx = Math.floor((timestamp / 110) % textures.waterFrames.length);
      const currentWaterFrame = textures.waterFrames[waterFrameIdx] || textures.water;
      const cloudFrame = textures.cloudsArFrames?.[Math.floor((timestamp / 220) % textures.cloudsArFrames.length)] || textures.cloudsFloor;
      const voidFrame = textures.voidFrames?.[Math.floor((timestamp / 260) % textures.voidFrames.length)] || textures.voidFloor;
      const voidRiftFrame = textures.voidRiftFrames?.[Math.floor((timestamp / 240) % textures.voidRiftFrames.length)] || textures.voidFloor;
      const preludioTorchFrames = textures.wallPreludioTorchFrames || [textures.wallPreludioTorch || textures.wallPreludio];
      const preludioTorchBaseIdx = Math.floor(timestamp / 140);
      const passagemTorchFrames = textures.wallPassagemTorchFrames || [textures.wallPassagemTorch || textures.wallPassagem];
      const passagemTorchBaseIdx = Math.floor(timestamp / 140);

      // Draw Map Ground Tiles
      const startX = Math.floor(cameraX);
      const startY = Math.floor(cameraY);
      const offsetX = (cameraX - startX) * TILE_SIZE;
      const offsetY = (cameraY - startY) * TILE_SIZE;

      for (let y = -1; y <= viewH + 2; y++) {
        for (let x = -1; x <= viewW + 2; x++) {
          const mapX = startX + x;
          const mapY = startY + y;

          let tile: string | MapTile = isInterior ? 'W' : (mapId.startsWith('DUNGEON_AR') || mapId.startsWith('DUNGEON_FINAL') || mapId === 'SECRET_RIFT') ? '~' : 'M';
          if (mapY >= 0 && mapY < currentMap.length && mapX >= 0 && mapX < currentMap[0].length) {
            tile = currentMap[mapY][mapX];
          }

          const drawX = x * TILE_SIZE - offsetX;
          const drawY = y * TILE_SIZE - offsetY;

          const isFinalTerraWing = dungeonTheme === 'FINAL' && mapId === 'DUNGEON_FINAL_2' && mapY >= 2 && mapY <= 10 && mapX >= 2 && mapX <= 13;
          const isFinalFogoWing = dungeonTheme === 'FINAL' && mapId === 'DUNGEON_FINAL_2' && mapY >= 2 && mapY <= 10 && mapX >= 18 && mapX <= 29;
          const isFinalAguaWing = dungeonTheme === 'FINAL' && mapId === 'DUNGEON_FINAL_3' && mapY >= 2 && mapY <= 8 && mapX >= 2 && mapX <= 11;
          const isFinalArWing = dungeonTheme === 'FINAL' && mapId === 'DUNGEON_FINAL_3' && mapY >= 2 && mapY <= 8 && mapX >= 20 && mapX <= 29;

          let texture = (dungeonTheme === 'FINAL')
            ? (
                isFinalTerraWing ? textures.floorTerra :
                isFinalFogoWing ? textures.floorFogo :
                isFinalAguaWing ? textures.floorAgua :
                isFinalArWing ? textures.floorAr :
                baseFloorTexture
              )
            : baseFloorTexture;

          const floorTexture = texture;
          let drawFloorUnderneath = false;
          let customUnderlayTexture: HTMLCanvasElement | null = null;
          let custom2x2FountainQuad: { frame: HTMLCanvasElement; sx: number; sy: number } | null = null;

          if (mapId.startsWith('INTERIOR_')) {
            if (tile === 'W') {
              const isUp = mapY > 0 && currentMap[mapY - 1]?.[mapX] === 'W';
              const isDown = mapY < currentMap.length - 1 && currentMap[mapY + 1]?.[mapX] === 'W';
              const isLeft = mapX > 0 && currentMap[mapY]?.[mapX - 1] === 'W';
              const isRight = mapX < currentMap[0].length - 1 && currentMap[mapY]?.[mapX + 1] === 'W';
              const isInner = mapX > 0 && mapX < currentMap[0].length - 1 && mapY > 0 && mapY < currentMap.length - 1;
              const isPillar = isInner && !isLeft && !isRight && !isDown;
              const hasFloorBelow = mapY < currentMap.length - 1 && currentMap[mapY + 1]?.[mapX] !== 'W';
              const isSconce = hasFloorBelow && mapX % 5 === 2;

              if (isPillar) {
                drawFloorUnderneath = true;
                texture = interiorPillarTexture;
              } else if (isSconce) {
                texture = interiorSconceTexture;
              } else {
                texture = interiorWallTexture;
              }
            } else if (tile === 'T') {
              drawFloorUnderneath = true;
              // Connected Counters (horizontal, vertical, L-corners) and 2x2 Tables
              const isUp = mapY > 0 && currentMap[mapY - 1]?.[mapX] === 'T';
              const isDown = mapY < currentMap.length - 1 && currentMap[mapY + 1]?.[mapX] === 'T';
              const isLeft = mapX > 0 && currentMap[mapY]?.[mapX - 1] === 'T';
              const isRight = mapX < currentMap[0].length - 1 && currentMap[mapY]?.[mapX + 1] === 'T';
              const isUpLeft = mapY > 0 && mapX > 0 && currentMap[mapY - 1]?.[mapX - 1] === 'T';
              const isUpRight = mapY > 0 && mapX < currentMap[0].length - 1 && currentMap[mapY - 1]?.[mapX + 1] === 'T';
              const isDownLeft = mapY < currentMap.length - 1 && mapX > 0 && currentMap[mapY + 1]?.[mapX - 1] === 'T';
              const isDownRight = mapY < currentMap.length - 1 && mapX < currentMap[0].length - 1 && currentMap[mapY + 1]?.[mapX + 1] === 'T';

              if (isDown && isRight && isDownRight && !isUp && !isLeft) {
                texture = textures.tableTL;
              } else if (isDown && isLeft && isDownLeft && !isUp && !isRight) {
                texture = textures.tableTR;
              } else if (isUp && isRight && isUpRight && !isDown && !isLeft) {
                texture = textures.tableBL;
              } else if (isUp && isLeft && isUpLeft && !isDown && !isRight) {
                texture = textures.tableBR;
              } else if (isUp && isRight && !isDown && !isLeft) {
                texture = textures.counterCornerBL || textures.counterL;
              } else if (isUp && isLeft && !isDown && !isRight) {
                texture = textures.counterCornerBR || textures.counterR;
              } else if (isDown && !isUp && !isLeft && !isRight) {
                texture = textures.counterTop || textures.interiorCounter;
              } else if (isUp && isDown && !isLeft && !isRight) {
                texture = textures.counterMidV || textures.interiorCounter;
              } else if (!isLeft && isRight) {
                texture = textures.counterL;
              } else if (isLeft && isRight) {
                texture = textures.counterM;
              } else if (isLeft && !isRight) {
                texture = textures.counterR;
              } else {
                texture = textures.interiorCounter;
              }
            } else if (tile === 'I') {
              drawFloorUnderneath = true;
              // Connected Beds (2x2 King Bed, 1x2 Vertical Bed)
              const isUp = mapY > 0 && currentMap[mapY - 1]?.[mapX] === 'I';
              const isDown = mapY < currentMap.length - 1 && currentMap[mapY + 1]?.[mapX] === 'I';
              const isLeft = mapX > 0 && currentMap[mapY]?.[mapX - 1] === 'I';
              const isRight = mapX < currentMap[0].length - 1 && currentMap[mapY]?.[mapX + 1] === 'I';

              if (!isUp && !isLeft && (isDown || isRight)) {
                texture = textures.bedTL;
              } else if (!isUp && !isRight && (isDown || isLeft)) {
                texture = textures.bedTR;
              } else if (!isDown && !isLeft && (isUp || isRight)) {
                texture = textures.bedBL;
              } else if (!isDown && !isRight && (isUp || isLeft)) {
                texture = textures.bedBR;
              } else if (!isUp && isDown) {
                texture = textures.bedTop;
              } else if (!isDown && isUp) {
                texture = textures.bedBottom;
              } else {
                texture = textures.interiorBed;
              }
            } else if (tile === 'B') {
              drawFloorUnderneath = true;
              // Connected Bookshelves
              const isLeft = mapX > 0 && currentMap[mapY]?.[mapX - 1] === 'B';
              const isRight = mapX < currentMap[0].length - 1 && currentMap[mapY]?.[mapX + 1] === 'B';
              if (!isLeft && isRight) {
                texture = textures.bookshelfL;
              } else if (isLeft && isRight) {
                texture = textures.bookshelfM;
              } else if (isLeft && !isRight) {
                texture = textures.bookshelfR;
              } else {
                texture = textures.interiorBookshelf;
              }
            } else if (tile === 'H') {
              drawFloorUnderneath = true;
              // Connected Grand Fireplace (Spanning multiple tiles)
              const isLeft = mapX > 0 && currentMap[mapY]?.[mapX - 1] === 'H';
              const isRight = mapX < currentMap[0].length - 1 && currentMap[mapY]?.[mapX + 1] === 'H';
              if (!isLeft && isRight) {
                texture = textures.fireplaceL;
              } else if (isLeft && !isRight) {
                texture = textures.fireplaceR;
              } else if (isLeft && isRight) {
                const isFarther = mapX > 1 && currentMap[mapY]?.[mapX - 2] === 'H';
                texture = isFarther ? textures.fireplaceMR : textures.fireplaceML;
              } else {
                texture = textures.interiorFireplace;
              }
            } else if (tile === 'E') {
              drawFloorUnderneath = true;
              // Connected Interior Forge Stations
              const isLeft = mapX > 0 && currentMap[mapY]?.[mapX - 1] === 'E';
              const isRight = mapX < currentMap[0].length - 1 && currentMap[mapY]?.[mapX + 1] === 'E';
              if (!isLeft) {
                texture = textures.interiorForgeFurnace;
              } else if (isLeft && isRight) {
                texture = textures.interiorForgeAnvil;
              } else if (!isRight) {
                texture = textures.interiorForgeRacks;
              } else {
                texture = textures.interiorForge;
              }
            } else if (tile === '<') {
              drawFloorUnderneath = true;
              texture = textures.interiorDoormat;
            } else if (tile === 'N') {
              drawFloorUnderneath = true;
              texture = interiorCarpetTexture;
            } else if (tile === 'X') {
              drawFloorUnderneath = true;
              const chestKey = `${mapId}_${mapX}_${mapY}`;
              const isOpened = playerRef.current.openedChests?.includes(chestKey);
              texture = isOpened ? textures.chestOpen : textures.chest;
            }
          } else if (dungeonTheme) {
            // DISTINCT THEMATIC TILES FOR EACH ELEMENTAL DUNGEON
            if (tile === 'M' || tile === 'W') {
              const belowTile = mapY < currentMap.length - 1 ? currentMap[mapY + 1]?.[mapX] : undefined;
              const hasFloorBelow = belowTile !== undefined && (
                belowTile === '.' ||
                belowTile === 'X' ||
                belowTile === '<' ||
                belowTile === '>' ||
                belowTile === '@' ||
                belowTile === 'B' ||
                belowTile === '~' ||
                belowTile === 'D' ||
                belowTile === 'S' ||
                belowTile === 'G' ||
                belowTile === 'I'
              );

              if (dungeonTheme === 'PRELUDIO') {
                if (tile === 'W') {
                  texture = textures.pillarPreludio || textures.wallPreludio;
                } else {
                  const isTorchSpot = hasFloorBelow && ((mapX % 4 === 2) || (mapX === 10) || (mapX === 2 && mapY === 2));
                  const torchIdx = (preludioTorchBaseIdx + mapX * 2) % preludioTorchFrames.length;
                  const isMossSpot = (mapX * 5 + mapY * 11) % 7 === 0;
                  texture = isTorchSpot
                    ? preludioTorchFrames[torchIdx]
                    : isMossSpot
                    ? (textures.wallPreludioMoss || textures.wallPreludio)
                    : textures.wallPreludio;
                }
              } else if (dungeonTheme === 'PASSAGEM') {
                if (tile === 'W') {
                  texture = textures.pillarPassagem || textures.wallPassagem;
                } else {
                  const isLanternSpot = hasFloorBelow && ((mapX % 5 === 2) || (mapX === 8 && mapY === 2));
                  const lanternIdx = (passagemTorchBaseIdx + mapX * 2) % passagemTorchFrames.length;
                  const isOreSpot = (mapX * 7 + mapY * 11) % 9 === 0;
                  texture = isLanternSpot
                    ? passagemTorchFrames[lanternIdx]
                    : isOreSpot
                    ? (textures.wallPassagemOre || textures.wallPassagem)
                    : textures.wallPassagem;
                }
              } else if (dungeonTheme === 'DESAFIO') {
                if (isDesafioPrison) {
                  texture = tile === 'M'
                    ? (textures.wallPrisonChainDesafio || textures.wallPrisonDesafio || textures.wallDesafio)
                    : (textures.wallPrisonDesafio || textures.wallDesafio);
                } else {
                  const isBannerSpot = tile === 'M' || (hasFloorBelow && ((mapX % 5 === 2) || (mapX === 11)));
                  texture = isBannerSpot ? (textures.wallDesafioBanner || textures.wallDesafio) : textures.wallDesafio;
                }
              } else if (dungeonTheme === 'TERRA') {
                if (tile === 'W') {
                  texture = textures.pillarTerra || textures.wallTerra;
                } else {
                  const isCrystalSpot = (mapX * 7 + mapY * 13) % 8 === 0;
                  texture = isCrystalSpot ? (textures.wallTerraCrystal || textures.wallTerra) : textures.wallTerra;
                }
              } else if (dungeonTheme === 'FOGO') {
                if (tile === 'W') {
                  texture = textures.pillarFogo || textures.wallFogo;
                } else {
                  const isFissureSpot = (mapX * 5 + mapY * 11) % 7 === 0;
                  texture = isFissureSpot ? (textures.wallFogoFissure || textures.wallFogo) : textures.wallFogo;
                }
              } else if (dungeonTheme === 'AGUA') {
                if (tile === 'W') {
                  texture = textures.pillarAgua || textures.wallAgua;
                } else {
                  const isCoralSpot = (mapX * 3 + mapY * 7) % 8 === 0;
                  texture = isCoralSpot ? (textures.wallAguaCoral || textures.wallAgua) : textures.wallAgua;
                }
              } else if (dungeonTheme === 'AR') {
                if (tile === 'M') {
                  drawFloorUnderneath = true;
                  texture = textures.pillarAr || textures.wallAr;
                } else {
                  const isGlyphSpot = (mapX * 3 + mapY * 5) % 8 === 0;
                  texture = isGlyphSpot ? (textures.wallArGlyph || textures.wallAr) : textures.wallAr;
                }
              } else if (dungeonTheme === 'FINAL') {
                // DUNGEON_FINAL cohesive Chaos Citadel with bounded elemental boss sanctums
                if (isFinalTerraWing) {
                  if (tile === 'M') {
                    drawFloorUnderneath = true;
                    texture = textures.pillarTerra || textures.wallTerra;
                  } else {
                    const isCrystalSpot = (mapX * 7 + mapY * 13) % 8 === 0;
                    texture = isCrystalSpot ? (textures.wallTerraCrystal || textures.wallTerra) : textures.wallTerra;
                  }
                } else if (isFinalFogoWing) {
                  if (tile === 'M') {
                    drawFloorUnderneath = true;
                    texture = textures.pillarFogo || textures.wallFogo;
                  } else {
                    const isFissureSpot = (mapX * 5 + mapY * 11) % 7 === 0;
                    texture = isFissureSpot ? (textures.wallFogoFissure || textures.wallFogo) : textures.wallFogo;
                  }
                } else if (isFinalAguaWing) {
                  if (tile === 'M') {
                    drawFloorUnderneath = true;
                    texture = textures.pillarAgua || textures.wallAgua;
                  } else {
                    const isCoralSpot = (mapX * 3 + mapY * 7) % 8 === 0;
                    texture = isCoralSpot ? (textures.wallAguaCoral || textures.wallAgua) : textures.wallAgua;
                  }
                } else if (isFinalArWing) {
                  if (tile === 'M') {
                    drawFloorUnderneath = true;
                    texture = textures.pillarAr || textures.wallAr;
                  } else {
                    const isGlyphSpot = (mapX * 3 + mapY * 5) % 8 === 0;
                    texture = isGlyphSpot ? (textures.wallArGlyph || textures.wallAr) : textures.wallAr;
                  }
                } else if (tile === 'M') {
                  drawFloorUnderneath = true;
                  texture = textures.pillarFinal || textures.wallFinal;
                } else {
                  const isCrestSpot = hasFloorBelow && ((mapX % 5 === 2) || (mapX === 11));
                  texture = isCrestSpot ? (textures.wallFinalSkull || textures.wallFinal) : textures.wallFinal;
                }
              } else if (dungeonTheme === 'RIFT') {
                if (tile === 'M') {
                  drawFloorUnderneath = true;
                  texture = textures.pillarRift || textures.wallRift || textures.wallFinal;
                } else {
                  const isAnomalySpot = (mapX * 3 + mapY * 7) % 5 === 0;
                  texture = isAnomalySpot
                    ? (textures.wallRiftAnomaly || textures.wallRift || textures.wallFinal)
                    : (textures.wallRift || textures.wallFinal);
                }
              } else {
                texture = textures.wallFinal;
              }
            } else if (tile === '~') {
              const lavaFrame = textures.lavaFrames?.[Math.floor((timestamp / 170) % textures.lavaFrames.length)] || textures.lavaFloor;
              const deepWaterFrame = textures.waterDeepFrames?.[Math.floor((timestamp / 190) % textures.waterDeepFrames.length)] || textures.waterDeep;

              if (dungeonTheme === 'FOGO') {
                texture = lavaFrame;
              } else if (dungeonTheme === 'AGUA') {
                texture = deepWaterFrame;
              } else if (dungeonTheme === 'AR') {
                texture = cloudFrame;
              } else if (dungeonTheme === 'FINAL') {
                if (isFinalFogoWing) {
                  texture = lavaFrame;
                } else if (isFinalAguaWing) {
                  texture = deepWaterFrame;
                } else if (isFinalArWing) {
                  texture = cloudFrame;
                } else {
                  texture = voidFrame;
                }
              } else if (dungeonTheme === 'RIFT') {
                texture = voidRiftFrame;
              } else {
                texture = currentWaterFrame;
              }
            } else if (tile === 'B') {
              const isWaterLeft = mapX > 0 && currentMap[mapY]?.[mapX - 1] === '~';
              const isWaterRight = mapX < currentMap[0].length - 1 && currentMap[mapY]?.[mapX + 1] === '~';
              const isWaterUp = mapY > 0 && currentMap[mapY - 1]?.[mapX] === '~';
              const isWaterDown = mapY < currentMap.length - 1 && currentMap[mapY + 1]?.[mapX] === '~';
              const isBUp = mapY > 0 && currentMap[mapY - 1]?.[mapX] === 'B';
              const isBDown = mapY < currentMap.length - 1 && currentMap[mapY + 1]?.[mapX] === 'B';
              const isV = (isWaterLeft || isWaterRight)
                ? true
                : (isWaterUp || isWaterDown)
                ? false
                : (isBUp || isBDown);
              if (dungeonTheme === 'FOGO' || isFinalFogoWing) {
                texture = isV ? (textures.bridgeFogoV || textures.bridgeV) : (textures.bridgeFogoH || textures.bridgeH);
              } else if (dungeonTheme === 'AGUA' || isFinalAguaWing) {
                texture = isV ? (textures.bridgeAguaV || textures.bridgeV) : (textures.bridgeAguaH || textures.bridgeH);
              } else if (dungeonTheme === 'AR' || isFinalArWing) {
                customUnderlayTexture = cloudFrame;
                texture = isV ? (textures.bridgeArV || textures.bridgeV) : (textures.bridgeArH || textures.bridgeH);
              } else if (dungeonTheme === 'FINAL') {
                customUnderlayTexture = voidFrame;
                texture = isV ? (textures.bridgeFinalV || textures.bridgeV) : (textures.bridgeFinalH || textures.bridgeH);
              } else if (dungeonTheme === 'RIFT') {
                customUnderlayTexture = voidRiftFrame;
                texture = isV ? (textures.bridgeRiftV || textures.bridgeFinalV || textures.bridgeV) : (textures.bridgeRiftH || textures.bridgeFinalH || textures.bridgeH);
              } else {
                texture = isV ? textures.bridgeV : textures.bridgeH;
              }
            } else if (tile === '<') {
              drawFloorUnderneath = true;
              texture = textures.stairsUp;
            } else if (tile === '>') {
              texture = textures.stairsDown;
            } else if (tile === 'X') {
              ctx.drawImage(texture, drawX, drawY);
              const chestKey = `${mapId}_${mapX}_${mapY}`;
              const isOpened = playerRef.current.openedChests?.includes(chestKey);
              texture = isOpened ? textures.chestOpen : textures.chest;
            } else if (dungeonTheme === 'AR') {
              if (tile === 'D') {
                texture = textures.floorBalconyAr || textures.floorAr;
              } else if (tile === 'H') {
                customUnderlayTexture = cloudFrame;
                const hUp = mapY > 0 && currentMap[mapY - 1]?.[mapX] === 'H';
                const hDown = mapY < currentMap.length - 1 && currentMap[mapY + 1]?.[mapX] === 'H';
                const hLeft = mapX > 0 && currentMap[mapY]?.[mapX - 1] === 'H';
                const hRight = mapX < currentMap[0].length - 1 && currentMap[mapY]?.[mapX + 1] === 'H';
                if ((hLeft || hRight) && !(hUp || hDown)) {
                  texture = textures.balconyRailAr || textures.wallAr;
                } else if ((hUp || hDown) && !(hLeft || hRight)) {
                  texture = textures.balconyRailArV || textures.balconyRailAr || textures.wallAr;
                } else {
                  texture = textures.balconyPostAr || textures.balconyRailAr || textures.wallAr;
                }
              }
            } else if (dungeonTheme === 'DESAFIO') {
              if (tile === 'D') {
                texture = textures.floorArenaDesafio || textures.floorDesafio;
              } else if (tile === 'G') {
                drawFloorUnderneath = true;
                if (mapId === 'DUNGEON_DESAFIO_1') {
                  texture = playerStoryFlagsRef.current?.['desafio_gate_opened']
                    ? (textures.gateDesafioOpen || textures.floorDesafio)
                    : (textures.gateDesafioClosed || textures.wallDesafio);
                } else {
                  const isCellOpen = Boolean(playerStoryFlagsRef.current?.[`prison_gate_${mapId}_${mapX}_${mapY}`]);
                  texture = isCellOpen
                    ? (textures.prisonGateOpenDesafio || floorTexture)
                    : (textures.prisonGateClosedDesafio || textures.wallPrisonDesafio || textures.wallDesafio);
                }
              } else if (tile === 'I') {
                drawFloorUnderneath = true;
                texture = textures.prisonBarsDesafio || textures.wallPrisonDesafio || textures.wallDesafio;
              } else if (tile === 'S') {
                const isDisarmed = Boolean(playerStoryFlagsRef.current?.[`trap_disarmed_${mapId}_${mapX}_${mapY}`]);
                texture = isDisarmed
                  ? (textures.prisonTrapDisarmedDesafio || floorTexture)
                  : (textures.prisonTrapDesafio || floorTexture);
              }
            } else if (dungeonTheme === 'FINAL') {
              if (tile === 'D') {
                texture = isFinalArWing
                  ? (textures.floorBalconyAr || textures.floorAr)
                  : (textures.floorCarpetFinal || textures.floorFinal);
              } else if (tile === 'H') {
                customUnderlayTexture = isFinalArWing ? cloudFrame : voidFrame;
                const hUp = mapY > 0 && currentMap[mapY - 1]?.[mapX] === 'H';
                const hDown = mapY < currentMap.length - 1 && currentMap[mapY + 1]?.[mapX] === 'H';
                const hLeft = mapX > 0 && currentMap[mapY]?.[mapX - 1] === 'H';
                const hRight = mapX < currentMap[0].length - 1 && currentMap[mapY]?.[mapX + 1] === 'H';
                if (isFinalArWing) {
                  if ((hLeft || hRight) && !(hUp || hDown)) {
                    texture = textures.balconyRailAr || textures.wallAr;
                  } else if ((hUp || hDown) && !(hLeft || hRight)) {
                    texture = textures.balconyRailArV || textures.balconyRailAr || textures.wallAr;
                  } else {
                    texture = textures.balconyPostAr || textures.balconyRailAr || textures.wallAr;
                  }
                } else {
                  if ((hLeft || hRight) && !(hUp || hDown)) {
                    texture = textures.balconyRailFinal || textures.wallFinal;
                  } else if ((hUp || hDown) && !(hLeft || hRight)) {
                    texture = textures.balconyRailFinalV || textures.balconyRailFinal || textures.wallFinal;
                  } else {
                    texture = textures.balconyPostFinal || textures.balconyRailFinal || textures.wallFinal;
                  }
                }
              } else if (tile === 'L') {
                drawFloorUnderneath = true;
                const brazierFrames = textures.brazierFinalFrames;
                texture = brazierFrames && brazierFrames.length > 0
                  ? brazierFrames[Math.floor((timestamp / 150 + mapX) % brazierFrames.length)]
                  : (textures.lantern || textures.wallFinal);
              } else if (tile === 'N') {
                drawFloorUnderneath = true;
                texture = textures.healingCrystalFinal || textures.floorFinal;
              } else if (tile === 'I') {
                drawFloorUnderneath = true;
                texture = textures.prisonBarsDesafio || textures.wallFinal;
              } else if (tile === 'S') {
                const isDisarmed = Boolean(playerStoryFlagsRef.current?.[`trap_disarmed_${mapId}_${mapX}_${mapY}`]);
                texture = isDisarmed
                  ? (textures.prisonTrapDisarmedDesafio || floorTexture)
                  : (textures.prisonTrapDesafio || floorTexture);
              } else if (tile === 'G') {
                drawFloorUnderneath = true;
                const isLifyeFinalOpen = isLifyeModePlayer(playerRef.current);
                if (mapId === 'DUNGEON_FINAL_1' || (mapId === 'DUNGEON_FINAL_4' && mapY >= 8)) {
                  const isCellOpen = isLifyeFinalOpen || Boolean(playerStoryFlagsRef.current?.[`prison_gate_${mapId}_${mapX}_${mapY}`]);
                  texture = isCellOpen
                    ? (textures.prisonGateOpenDesafio || floorTexture)
                    : (textures.prisonGateClosedDesafio || textures.wallFinal);
                } else {
                  const gateFlag = mapId === 'DUNGEON_FINAL_2'
                    ? 'final2_gate_opened'
                    : mapId === 'DUNGEON_FINAL_3'
                    ? 'final3_gate_opened'
                    : 'final4_gate_opened';
                  texture = (isLifyeFinalOpen || playerStoryFlagsRef.current?.[gateFlag])
                    ? (textures.gateFinalOpen || textures.floorFinal)
                    : (textures.gateFinalClosed || textures.wallFinal);
                }
              }
            } else if (dungeonTheme === 'RIFT') {
              if (tile === 'D') {
                texture = textures.floorRiftDais || textures.floorRift || textures.floorFinal;
              } else if (tile === 'H') {
                customUnderlayTexture = voidRiftFrame;
                const hUp = mapY > 0 && currentMap[mapY - 1]?.[mapX] === 'H';
                const hDown = mapY < currentMap.length - 1 && currentMap[mapY + 1]?.[mapX] === 'H';
                const hLeft = mapX > 0 && currentMap[mapY]?.[mapX - 1] === 'H';
                const hRight = mapX < currentMap[0].length - 1 && currentMap[mapY]?.[mapX + 1] === 'H';
                if ((hLeft || hRight) && !(hUp || hDown)) {
                  texture = textures.balconyRailRift || textures.balconyRailFinal || textures.wallFinal;
                } else if ((hUp || hDown) && !(hLeft || hRight)) {
                  texture = textures.balconyRailRiftV || textures.balconyRailRift || textures.wallFinal;
                } else {
                  texture = textures.balconyPostRift || textures.balconyRailRift || textures.wallFinal;
                }
              } else if (tile === 'L') {
                drawFloorUnderneath = true;
                const riftFrames = textures.brazierRiftFrames;
                texture = riftFrames && riftFrames.length > 0
                  ? riftFrames[Math.floor((timestamp / 160 + mapX) % riftFrames.length)]
                  : (textures.brazierFinalFrames?.[0] || textures.lantern || textures.wallFinal);
              }
            }
          } else {
            const isTownMap = mapId.startsWith('TOWN_');
            const isCorneliaFountain = mapId === 'TOWN_CORNELIA' && mapX >= 16 && mapX <= 17 && mapY >= 10 && mapY <= 11;

            if (tile === '~') {
              if (isCorneliaFountain) {
                drawFloorUnderneath = true;
                const f2x2 = textures.fountain2x2Frames;
                if (f2x2 && f2x2.length > 0) {
                  const frame = f2x2[Math.floor((timestamp / 130) % f2x2.length)];
                  custom2x2FountainQuad = {
                    frame,
                    sx: (mapX - 16) * TILE_SIZE,
                    sy: (mapY - 10) * TILE_SIZE,
                  };
                } else {
                  const fountainFrames = textures.fountainFrames || [textures.fountain];
                  texture = fountainFrames[Math.floor((timestamp / 130) % fountainFrames.length)];
                }
              } else {
                texture = currentWaterFrame;
              }
            } else if (tile === 'M' || tile === 'W') {
              if (isTownMap) {
                const isWallTile = (t?: string) => t === 'M' || t === 'W';
                const isWallLeft = mapX > 0 && isWallTile(currentMap[mapY]?.[mapX - 1]);
                const isWallRight = mapX < currentMap[0].length - 1 && isWallTile(currentMap[mapY]?.[mapX + 1]);
                const isInnerTown = mapX > 0 && mapX < currentMap[0].length - 1 && mapY > 0 && mapY < currentMap.length - 1;
                const isPillar = isInnerTown && !isWallLeft && !isWallRight;

                if (isPillar) {
                  drawFloorUnderneath = true;
                  texture = mapId === 'TOWN_PRAVOCA'
                    ? (textures.townPillarPravoca || textures.townWallPravoca || textures.wallStone)
                    : mapId === 'TOWN_GAIA'
                    ? (textures.townPillarGaia || textures.townWallGaia || textures.wallStone)
                    : (textures.townPillarCornelia || textures.wallStone);
                } else {
                  texture = mapId === 'TOWN_PRAVOCA'
                    ? (textures.townWallPravoca || textures.wallStone)
                    : mapId === 'TOWN_GAIA'
                    ? (textures.townWallGaia || textures.wallStone)
                    : textures.wallStone;
                }
              } else if (tile === 'W') {
                texture = mapId === 'FOREST_PROLOGUE' ? textures.forest : textures.mountain;
              } else {
                texture = textures.mountain;
              }
            } else if (tile === 'G') {
              texture = isTownMap && mapId === 'TOWN_GAIA'
                ? (textures.flowerbedGaia || textures.flowerbed)
                : textures.flowerbed;
            } else if (tile === 'L') {
              if (isTownMap) drawFloorUnderneath = true;
              texture = textures.lantern;
            } else if (tile === 'T') {
              if (isTownMap) {
                drawFloorUnderneath = true;
                texture = mapId === 'TOWN_GAIA'
                  ? (textures.townTreeGaia || textures.townTree || textures.forest)
                  : (textures.townTree || textures.forest);
              } else {
                texture = textures.forest;
              }
            } else if (tile === 'D') {
              texture = textures.desert;
            } else if (tile === 'S') {
              texture = textures.marsh;
            } else if (tile === 'B') {
              const isWaterLeft = mapX > 0 && currentMap[mapY]?.[mapX - 1] === '~';
              const isWaterRight = mapX < currentMap[0].length - 1 && currentMap[mapY]?.[mapX + 1] === '~';
              const isWaterUp = mapY > 0 && currentMap[mapY - 1]?.[mapX] === '~';
              const isWaterDown = mapY < currentMap.length - 1 && currentMap[mapY + 1]?.[mapX] === '~';
              const isBUp = mapY > 0 && currentMap[mapY - 1]?.[mapX] === 'B';
              const isBDown = mapY < currentMap.length - 1 && currentMap[mapY + 1]?.[mapX] === 'B';
              const isV = (isWaterLeft || isWaterRight)
                ? true
                : (isWaterUp || isWaterDown)
                ? false
                : (isBUp || isBDown);
              if (isTownMap) {
                ctx.drawImage(currentWaterFrame, drawX, drawY);
                texture = isV ? (textures.townBridgeV || textures.bridgeV) : (textures.townBridgeH || textures.bridgeH);
              } else {
                texture = isV ? textures.bridgeV : textures.bridgeH;
              }
            } else if (tile === 'C') {
              texture = textures.town;
            } else if (tile === 'H' || tile === 'P' || tile === 'E' || tile === 'I') {
              if (isTownMap) {
                drawFloorUnderneath = true;
                const bldg = getTownBuildingAt(mapId, mapX, mapY);
                const bTile = tile;
                if (bldg) {
                  const isTop = mapY === bldg.minY;
                  const isBottom = mapY === bldg.maxY;
                  const isMiddle = !isTop && !isBottom;
                  const isLeft = mapX === bldg.minX;
                  const isRight = mapX === bldg.maxX;
                  const isDoor = mapX === bldg.doorstepX && isBottom;
                  const isRoofCenter = mapX === bldg.doorstepX && isTop;

                  if (bTile === 'H') {
                    if (bldg.type === 'CASTLE') {
                      if (isTop) {
                        if (isLeft) texture = textures.castleRoofL;
                        else if (isRight) texture = textures.castleRoofR;
                        else if (isRoofCenter) texture = textures.castleCrest;
                        else texture = textures.castleRoofM;
                      } else if (isMiddle) {
                        if (isLeft) texture = textures.castleWallL;
                        else if (isRight) texture = textures.castleWallR;
                        else texture = textures.castleWallM;
                      } else {
                        if (isDoor) texture = textures.castleDoor;
                        else if (isLeft) texture = textures.castleWallL;
                        else if (isRight) texture = textures.castleWallR;
                        else texture = textures.castleWallM;
                      }
                    } else if (isTop) {
                      if (isLeft) texture = textures.houseRoofL;
                      else if (isRight) texture = textures.houseRoofR;
                      else if (isRoofCenter) texture = textures.houseDormer;
                      else texture = textures.houseRoofM;
                    } else if (isMiddle) {
                      if (isLeft) texture = textures.houseWallL;
                      else if (isRight) texture = textures.houseWallR;
                      else texture = textures.houseWallM;
                    } else {
                      if (isDoor) texture = textures.houseDoor;
                      else if (isLeft) texture = textures.houseWallL;
                      else if (isRight) texture = textures.houseWallR;
                      else texture = textures.houseWallM;
                    }
                  } else if (bTile === 'P') {
                    if (isTop) {
                      if (isLeft) texture = textures.shopRoofL;
                      else if (isRight) texture = textures.shopRoofR;
                      else texture = textures.shopRoofM;
                    } else if (isMiddle) {
                      if (isLeft) texture = textures.shopWallL;
                      else if (isRight) texture = textures.shopWallR;
                      else texture = textures.shopDisplay;
                    } else {
                      if (isDoor) texture = textures.shopDoor;
                      else if (isLeft) texture = textures.shopWallL;
                      else if (isRight) texture = textures.shopWallR;
                      else texture = textures.shopWallM;
                    }
                  } else if (bTile === 'E') {
                    if (isTop) {
                      if (isLeft) texture = textures.forgeRoofL;
                      else if (isRight) texture = textures.forgeRoofR;
                      else if (isRoofCenter) texture = textures.forgeChimney;
                      else texture = textures.forgeRoofM;
                    } else if (isMiddle) {
                      if (isLeft) texture = textures.forgeWallL;
                      else if (isRight) texture = textures.forgeWallR;
                      else texture = textures.forgeWallM;
                    } else {
                      if (isDoor) texture = textures.forgeDoor;
                      else if (isLeft) texture = textures.forgeWallL;
                      else if (isRight) texture = textures.forgeWallR;
                      else texture = textures.forgeWallM;
                    }
                  } else if (bTile === 'I') {
                    if (isTop) {
                      if (isLeft) texture = textures.innRoofL;
                      else if (isRight) texture = textures.innRoofR;
                      else if (isRoofCenter) texture = textures.innBalcony;
                      else texture = textures.innRoofM;
                    } else if (isMiddle) {
                      if (isLeft) texture = textures.innWallL;
                      else if (isRight) texture = textures.innWallR;
                      else texture = textures.innWallM;
                    } else {
                      if (isDoor) texture = textures.innDoor;
                      else if (isLeft) texture = textures.innWallL;
                      else if (isRight) texture = textures.innWallR;
                      else texture = textures.innWallM;
                    }
                  }
                } else {
                  if (tile === 'H') texture = textures.house;
                  else if (tile === 'P') texture = textures.itemShop;
                  else if (tile === 'E') texture = textures.toolsmith;
                  else if (tile === 'I') texture = textures.inn;
                }
              } else {
                if (tile === 'H') texture = textures.house;
                else if (tile === 'P') texture = textures.itemShop;
                else if (tile === 'E') texture = textures.toolsmith;
                else if (tile === 'I') texture = textures.inn;
              }
            } else if (tile === 'N') {
              texture = isTownMap ? floorTexture : textures.grass;
            } else if (tile === '0') {
              texture = textures.dungeonPreludio;
            } else if (tile === '7') {
              texture = textures.dungeonPassagem;
            } else if (tile === '6') {
              texture = textures.dungeonDesafio;
            } else if (tile === '1') {
              texture = textures.dungeonTerra;
            } else if (tile === '2') {
              texture = textures.dungeonFogo;
            } else if (tile === '3') {
              texture = textures.dungeonAgua;
            } else if (tile === '4') {
              texture = textures.dungeonAr;
            } else if (tile === '5' || tile === 'F') {
              texture = textures.portalChaos;
            } else if (tile === '<') {
              if (isTownMap) drawFloorUnderneath = true;
              texture = textures.stairsUp;
            } else if (tile === '>') {
              if (isTownMap) drawFloorUnderneath = true;
              texture = textures.stairsDown;
            } else if (tile === 'X') {
              ctx.drawImage(texture, drawX, drawY);
              const chestKey = `${mapId}_${mapX}_${mapY}`;
              const isOpened = playerRef.current.openedChests?.includes(chestKey);
              texture = isOpened ? textures.chestOpen : textures.chest;
            }
          }

          if (mapId === 'OVERWORLD' || mapId === 'FOREST_PROLOGUE') {
            const terrainGrid = mapId === 'FOREST_PROLOGUE' ? FOREST_TERRAIN_RENDER_MAP : currentMap;
            let specialOverlay: HTMLCanvasElement | undefined;
            if (tile === 'B') {
              const isWaterLeft = mapX > 0 && currentMap[mapY]?.[mapX - 1] === '~';
              const isWaterRight = mapX < currentMap[0].length - 1 && currentMap[mapY]?.[mapX + 1] === '~';
              const isV = isWaterLeft || isWaterRight || (mapY > 0 && currentMap[mapY - 1]?.[mapX] === 'B') || (mapY < currentMap.length - 1 && currentMap[mapY + 1]?.[mapX] === 'B');
              specialOverlay = isV ? textures.bridgeV : textures.bridgeH;
            } else if (mapId === 'OVERWORLD') {
              if (tile === 'C') {
                specialOverlay = textures.town;
              } else if (tile === '0') {
                specialOverlay = textures.dungeonPreludio;
              } else if (tile === '7') {
                specialOverlay = textures.dungeonPassagem;
              } else if (tile === '6') {
                specialOverlay = textures.dungeonDesafio;
              } else if (tile === '1') {
                specialOverlay = textures.dungeonTerra;
              } else if (tile === '2') {
                specialOverlay = textures.dungeonFogo;
              } else if (tile === '3') {
                specialOverlay = textures.dungeonAgua;
              } else if (tile === '4') {
                specialOverlay = textures.dungeonAr;
              } else if (tile === '5' || tile === 'F') {
                specialOverlay = textures.portalChaos;
              } else if (tile === '<') {
                specialOverlay = textures.stairsUp;
              } else if (tile === '>') {
                specialOverlay = textures.stairsDown;
              } else if (tile === 'X') {
                const chestKey = `${mapId}_${mapX}_${mapY}`;
                const isOpened = playerRef.current.openedChests?.includes(chestKey);
                specialOverlay = isOpened ? textures.chestOpen : textures.chest;
              }
            } else {
              if (tile === '<') {
                specialOverlay = textures.stairsUp;
              } else if (tile === '>') {
                specialOverlay = textures.stairsDown;
              } else if (tile === 'X') {
                const chestKey = `${mapId}_${mapX}_${mapY}`;
                const isOpened = playerRef.current.openedChests?.includes(chestKey);
                specialOverlay = isOpened ? textures.chestOpen : textures.chest;
              }
            }
            const hasWinCondition = mapId === 'OVERWORLD' && canAccessSecretRift({
              ...playerRef.current,
              storyFlags: playerStoryFlagsRef.current
            });
            const isOverworldSecretRift = hasWinCondition && mapX === 7 && mapY === 88;
            if (isOverworldSecretRift && textures.portalRift) {
              specialOverlay = textures.portalRift;
            }
            drawOverworldTile(ctx, terrainGrid, mapX, mapY, drawX, drawY, TILE_SIZE, timestamp, currentWaterFrame, specialOverlay);
            if (mapId === 'FOREST_PROLOGUE' && tile === 'G') {
              const windWave = Math.sin(timestamp * 0.0038 + mapX * 0.7 + mapY * 0.45);
              const lean = windWave > 0.3 ? 1 : windWave < -0.3 ? -1 : 0;
              for (let f = 0; f < FOREST_FLOWER_SPOTS.length; f++) {
                const fl = FOREST_FLOWER_SPOTS[f];
                ctx.fillStyle = '#15803d';
                ctx.fillRect(drawX + fl.ox, drawY + fl.oy + 1, 1, 2);
                ctx.fillStyle = fl.c;
                ctx.fillRect(drawX + fl.ox + lean, drawY + fl.oy, 2, 2);
              }
            }
            if (isOverworldSecretRift) {
              const riftHalo = getRiftGlowCanvas();
              if (riftHalo) {
                const pulse = 0.55 + Math.sin(timestamp * 0.006) * 0.35;
                ctx.save();
                ctx.globalAlpha = pulse;
                const rSize = riftHalo.width;
                ctx.drawImage(riftHalo, drawX + TILE_SIZE * 0.5 - rSize * 0.5, drawY + TILE_SIZE * 0.5 - rSize * 0.5);
                ctx.restore();
              }
            }
          } else {
            if (customUnderlayTexture) {
              ctx.drawImage(customUnderlayTexture, drawX, drawY);
            }
            if (drawFloorUnderneath) {
              ctx.drawImage(floorTexture, drawX, drawY);
            }
            if (custom2x2FountainQuad) {
              ctx.drawImage(
                custom2x2FountainQuad.frame,
                custom2x2FountainQuad.sx,
                custom2x2FountainQuad.sy,
                TILE_SIZE,
                TILE_SIZE,
                drawX,
                drawY,
                TILE_SIZE,
                TILE_SIZE
              );
            } else {
              ctx.drawImage(texture, drawX, drawY);
            }

            // Auto-tiled balcony balustrade corner connectors & inner platform curb for Torre da Miragem & Templo do Caos ('H')
            if ((dungeonTheme === 'AR' || dungeonTheme === 'FINAL') && tile === 'H' && mapY >= 0 && mapY < currentMap.length && mapX >= 0 && mapX < currentMap[0].length) {
              const hUp = mapY > 0 && currentMap[mapY - 1]?.[mapX] === 'H';
              const hDown = mapY < currentMap.length - 1 && currentMap[mapY + 1]?.[mapX] === 'H';
              const hLeft = mapX > 0 && currentMap[mapY]?.[mapX - 1] === 'H';
              const hRight = mapX < currentMap[0].length - 1 && currentMap[mapY]?.[mapX + 1] === 'H';
              const isCornerOrJunction = (hLeft || hRight) && (hUp || hDown);
              if (isCornerOrJunction) {
                const useChaosPalette = dungeonTheme === 'FINAL' && !isFinalArWing;
                const railX = Math.floor(TILE_SIZE * 0.31);
                const railW = Math.floor(TILE_SIZE * 0.38);
                const postLeft = Math.floor(TILE_SIZE * 0.25);
                const postRight = postLeft + Math.floor(TILE_SIZE * 0.5);
                const outlineCol = useChaosPalette ? '#07040d' : '#0f172a';
                const capCol = useChaosPalette ? '#3b2e54' : '#e2e8f0';
                const goldCol = useChaosPalette ? '#b45309' : '#d97706';
                const curbCol = useChaosPalette ? '#281c3d' : '#94a3b8';
                const vertStoneCol = useChaosPalette ? '#33234d' : '#cbd5e1';
                const drawHorizArm = (ax: number, aw: number) => {
                  ctx.fillStyle = outlineCol;
                  ctx.fillRect(drawX + ax, drawY + 5, aw, 5);
                  ctx.fillStyle = capCol;
                  ctx.fillRect(drawX + ax, drawY + 6, aw, 3);
                  ctx.fillStyle = goldCol;
                  ctx.fillRect(drawX + ax, drawY + 7, aw, 2);
                  if (useChaosPalette) {
                    ctx.fillStyle = '#facc15';
                    ctx.fillRect(drawX + ax, drawY + 7, aw, 1);
                  }
                  ctx.fillStyle = outlineCol;
                  ctx.fillRect(drawX + ax, drawY + TILE_SIZE - 9, aw, 6);
                  ctx.fillStyle = curbCol;
                  ctx.fillRect(drawX + ax, drawY + TILE_SIZE - 8, aw, 4);
                };
                const drawVertArm = (ay: number, ah: number) => {
                  ctx.fillStyle = outlineCol;
                  ctx.fillRect(drawX + railX, drawY + ay, railW, ah);
                  ctx.fillStyle = vertStoneCol;
                  ctx.fillRect(drawX + railX + 1, drawY + ay, railW - 2, ah);
                  ctx.fillStyle = goldCol;
                  ctx.fillRect(drawX + railX + 4, drawY + ay, Math.max(1, railW - 9), ah);
                };
                if (hLeft) drawHorizArm(0, postLeft + 1);
                if (hRight) drawHorizArm(postRight - 1, TILE_SIZE - (postRight - 1));
                if (hUp) drawVertArm(0, 5);
                if (hDown) drawVertArm(TILE_SIZE - 3, 3);
              }
            }
          }

          // Auto-tiled outer stone border curb around town flowerbeds ('G')
          if (mapId.startsWith('TOWN_') && tile === 'G') {
            const topEdge = mapY === 0 || currentMap[mapY - 1]?.[mapX] !== 'G';
            const bottomEdge = mapY === currentMap.length - 1 || currentMap[mapY + 1]?.[mapX] !== 'G';
            const leftEdge = mapX === 0 || currentMap[mapY]?.[mapX - 1] !== 'G';
            const rightEdge = mapX === currentMap[0].length - 1 || currentMap[mapY]?.[mapX + 1] !== 'G';
            if (topEdge) {
              ctx.fillStyle = '#090d16';
              ctx.fillRect(drawX, drawY, TILE_SIZE, 1);
              ctx.fillStyle = '#94a3b8';
              ctx.fillRect(drawX, drawY + 1, TILE_SIZE, 1);
              ctx.fillStyle = '#475569';
              ctx.fillRect(drawX, drawY + 2, TILE_SIZE, 1);
              ctx.fillStyle = 'rgba(0,0,0,0.22)';
              ctx.fillRect(drawX, drawY + 3, TILE_SIZE, 1);
            }
            if (bottomEdge) {
              ctx.fillStyle = '#64748b';
              ctx.fillRect(drawX, drawY + TILE_SIZE - 3, TILE_SIZE, 1);
              ctx.fillStyle = '#334155';
              ctx.fillRect(drawX, drawY + TILE_SIZE - 2, TILE_SIZE, 1);
              ctx.fillStyle = '#090d16';
              ctx.fillRect(drawX, drawY + TILE_SIZE - 1, TILE_SIZE, 1);
            }
            if (leftEdge) {
              ctx.fillStyle = '#090d16';
              ctx.fillRect(drawX, drawY, 1, TILE_SIZE);
              ctx.fillStyle = '#94a3b8';
              ctx.fillRect(drawX + 1, drawY, 1, TILE_SIZE);
              ctx.fillStyle = '#475569';
              ctx.fillRect(drawX + 2, drawY, 1, TILE_SIZE);
            }
            if (rightEdge) {
              ctx.fillStyle = '#64748b';
              ctx.fillRect(drawX + TILE_SIZE - 3, drawY, 1, TILE_SIZE);
              ctx.fillStyle = '#334155';
              ctx.fillRect(drawX + TILE_SIZE - 2, drawY, 1, TILE_SIZE);
              ctx.fillStyle = '#090d16';
              ctx.fillRect(drawX + TILE_SIZE - 1, drawY, 1, TILE_SIZE);
            }
          }

          // Animated town lantern warm light halo
          if (tile === 'L') {
            const halo = getLanternGlowCanvas();
            if (halo) {
              const flicker = 0.75 + Math.sin(timestamp * 0.005 + mapX * 2 + mapY * 3) * 0.25;
              ctx.save();
              ctx.globalAlpha = flicker;
              const hSize = halo.width;
              ctx.drawImage(halo, drawX + TILE_SIZE * 0.5 - hSize * 0.5, drawY + TILE_SIZE * 0.5 - hSize * 0.5);
              ctx.restore();
            }
          }

          // Animated town fountain sparkles (only on Cornelia 2x2 plaza fountain)
          if (tile === '~' && mapId === 'TOWN_CORNELIA' && mapX >= 16 && mapX <= 17 && mapY >= 10 && mapY <= 11) {
            const sparkle = Math.sin(timestamp * 0.008 + mapX + mapY) > 0.3;
            if (sparkle) {
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(drawX + TILE_SIZE * 0.5 - 1 + Math.sin(timestamp * 0.01) * 4, drawY + TILE_SIZE * 0.5 - 2, 2, 2);
            }
          }

          // Visual indicator that Ponte Real de Cornelia (x:84..88, y:77..78) is raised/locked until King lowers it
          if (mapId === 'OVERWORLD' && tile === 'B' && !playerStoryFlagsRef.current?.['cornelia_bridge_unlocked'] && mapX >= 84 && mapX <= 88 && (mapY === 77 || mapY === 78)) {
            ctx.drawImage(currentWaterFrame, drawX, drawY);
            ctx.fillStyle = '#78350f';
            ctx.fillRect(drawX + 4, drawY + 14, TILE_SIZE - 8, 6);
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(drawX + 6, drawY + 15, TILE_SIZE - 12, 3);
            ctx.fillStyle = '#fbbf24';
            ctx.fillRect(drawX + 4, drawY + 10, 4, 14);
            ctx.fillRect(drawX + TILE_SIZE - 8, drawY + 10, 4, 14);
          }

          // Town Building Signboard (Only rendered ONCE per building, directly above the entrance doorway)
          if (mapId.startsWith('TOWN_')) {
            const isDoor =
              texture === textures.shopDoor ||
              texture === textures.forgeDoor ||
              texture === textures.innDoor ||
              texture === textures.houseDoor ||
              texture === textures.castleDoor;

            if (isDoor) {
              const signText =
                texture === textures.castleDoor ? 'CASTELO' :
                texture === textures.shopDoor ? 'LOJA' :
                texture === textures.forgeDoor ? 'FORJA' :
                texture === textures.innDoor ? 'POUSADA' : 'CASA';
              const signColor =
                texture === textures.castleDoor ? '#facc15' :
                texture === textures.shopDoor ? '#38bdf8' :
                texture === textures.forgeDoor ? '#f97316' :
                texture === textures.innDoor ? '#4ade80' : '#fbbf24';

              // Hanging wooden signboard plaque
              ctx.fillStyle = '#451a03';
              ctx.fillRect(drawX + 3, drawY + 1, TILE_SIZE - 6, 9);
              ctx.fillStyle = '#78350f';
              ctx.fillRect(drawX + 4, drawY + 2, TILE_SIZE - 8, 7);
              // Hanging iron chains
              ctx.fillStyle = '#94a3b8';
              ctx.fillRect(drawX + 6, drawY - 1, 1, 3);
              ctx.fillRect(drawX + TILE_SIZE - 7, drawY - 1, 1, 3);

              ctx.font = 'bold 8px monospace';
              ctx.fillStyle = signColor;
              ctx.textAlign = 'center';
              ctx.fillText(signText, drawX + TILE_SIZE * 0.5, drawY + 8);
            }
          }

          // Town canal stone embankments vs animated shoreline foam for other maps
          if (mapId !== 'OVERWORLD' && tile === '~' && mapY >= 0 && mapY < currentMap.length && mapX >= 0 && mapX < currentMap[0].length) {
            const isCorneliaFountain = mapId === 'TOWN_CORNELIA' && mapX >= 16 && mapX <= 17 && mapY >= 10 && mapY <= 11;
            if (mapId.startsWith('TOWN_') && !isCorneliaFountain) {
              const topLand = mapY > 0 && currentMap[mapY - 1]?.[mapX] !== '~' && currentMap[mapY - 1]?.[mapX] !== 'B';
              const bottomLand = mapY < currentMap.length - 1 && currentMap[mapY + 1]?.[mapX] !== '~' && currentMap[mapY + 1]?.[mapX] !== 'B';
              const leftLand = mapX > 0 && currentMap[mapY]?.[mapX - 1] !== '~' && currentMap[mapY]?.[mapX - 1] !== 'B';
              const rightLand = mapX < currentMap[0].length - 1 && currentMap[mapY]?.[mapX + 1] !== '~' && currentMap[mapY]?.[mapX + 1] !== 'B';

              if (topLand) {
                ctx.fillStyle = '#090d16';
                ctx.fillRect(drawX, drawY, TILE_SIZE, 1);
                ctx.fillStyle = '#64748b';
                ctx.fillRect(drawX, drawY + 1, TILE_SIZE, 2);
                ctx.fillStyle = '#334155';
                ctx.fillRect(drawX, drawY + 3, TILE_SIZE, 1);
                ctx.fillStyle = 'rgba(0,0,0,0.32)';
                ctx.fillRect(drawX, drawY + 4, TILE_SIZE, 2);
              }
              if (bottomLand) {
                ctx.fillStyle = '#94a3b8';
                ctx.fillRect(drawX, drawY + TILE_SIZE - 3, TILE_SIZE, 1);
                ctx.fillStyle = '#475569';
                ctx.fillRect(drawX, drawY + TILE_SIZE - 2, TILE_SIZE, 1);
                ctx.fillStyle = '#090d16';
                ctx.fillRect(drawX, drawY + TILE_SIZE - 1, TILE_SIZE, 1);
              }
              if (leftLand) {
                ctx.fillStyle = '#090d16';
                ctx.fillRect(drawX, drawY, 1, TILE_SIZE);
                ctx.fillStyle = '#64748b';
                ctx.fillRect(drawX + 1, drawY, 2, TILE_SIZE);
                ctx.fillStyle = 'rgba(0,0,0,0.22)';
                ctx.fillRect(drawX + 3, drawY, 2, TILE_SIZE);
              }
              if (rightLand) {
                ctx.fillStyle = '#475569';
                ctx.fillRect(drawX + TILE_SIZE - 3, drawY, 2, TILE_SIZE);
                ctx.fillStyle = '#090d16';
                ctx.fillRect(drawX + TILE_SIZE - 1, drawY, 1, TILE_SIZE);
              }
            } else if (
              !mapId.startsWith('TOWN_') &&
              !mapId.startsWith('DUNGEON_AR') &&
              mapId !== 'SECRET_RIFT' &&
              !(mapId.startsWith('DUNGEON_FINAL') && !(mapId === 'DUNGEON_FINAL_3' && mapY >= 2 && mapY <= 8 && mapX >= 2 && mapX <= 11))
            ) {
              const foamWave = Math.sin(timestamp * 0.006 + (mapX * 0.7) + (mapY * 0.9)) * 1.5;
              ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
              if (mapY > 0 && currentMap[mapY - 1]?.[mapX] !== '~' && currentMap[mapY - 1]?.[mapX] !== 'B') {
                ctx.fillRect(drawX, drawY, TILE_SIZE, 3 + foamWave);
              }
              if (mapY < currentMap.length - 1 && currentMap[mapY + 1]?.[mapX] !== '~' && currentMap[mapY + 1]?.[mapX] !== 'B') {
                ctx.fillRect(drawX, drawY + TILE_SIZE - (3 + foamWave), TILE_SIZE, 3 + foamWave);
              }
              if (mapX > 0 && currentMap[mapY]?.[mapX - 1] !== '~' && currentMap[mapY]?.[mapX - 1] !== 'B') {
                ctx.fillRect(drawX, drawY, 3 + foamWave, TILE_SIZE);
              }
              if (mapX < currentMap[0].length - 1 && currentMap[mapY]?.[mapX + 1] !== '~' && currentMap[mapY]?.[mapX + 1] !== 'B') {
                ctx.fillRect(drawX + TILE_SIZE - (3 + foamWave), drawY, 3 + foamWave, TILE_SIZE);
              }
            }
          }

          // Tower elevation under-ledge & drop-shadow onto sky/clouds on Torre da Miragem (DUNGEON_AR) & Final cosmic void walkways
          if (
            (mapId.startsWith('DUNGEON_AR') || mapId === 'DUNGEON_FINAL_3' || mapId === 'DUNGEON_FINAL_4' || mapId === 'DUNGEON_FINAL_5' || mapId === 'SECRET_RIFT') &&
            tile === '~' &&
            mapY >= 0 &&
            mapY < currentMap.length &&
            mapX >= 0 &&
            mapX < currentMap[0].length
          ) {
            const isArSky = mapId.startsWith('DUNGEON_AR') || (mapId === 'DUNGEON_FINAL_3' && mapY >= 2 && mapY <= 8 && mapX >= 20 && mapX <= 29);
            const northTile = mapY > 0 ? currentMap[mapY - 1]?.[mapX] : undefined;
            if (northTile && northTile !== '~' && northTile !== 'B') {
              if (isArSky) {
                // Crisp 16-bit celestial stone under-ledge & cast cloud shadow
                ctx.fillStyle = '#0f172a';
                ctx.fillRect(drawX, drawY, TILE_SIZE, 1);
                ctx.fillStyle = '#94a3b8';
                ctx.fillRect(drawX, drawY + 1, TILE_SIZE, 2);
                ctx.fillStyle = '#475569';
                ctx.fillRect(drawX, drawY + 3, TILE_SIZE, 2);
                ctx.fillStyle = '#1e293b';
                ctx.fillRect(drawX, drawY + 5, TILE_SIZE, 1);
                ctx.fillStyle = 'rgba(3, 105, 161, 0.38)';
                ctx.fillRect(drawX, drawY + 6, TILE_SIZE, 5);
              } else if (mapId === 'SECRET_RIFT') {
                // Fractured anomalous void lip
                ctx.fillStyle = '#030108';
                ctx.fillRect(drawX, drawY, TILE_SIZE, 1);
                ctx.fillStyle = '#0891b2';
                ctx.fillRect(drawX, drawY + 1, TILE_SIZE, 1);
                ctx.fillStyle = '#1e1638';
                ctx.fillRect(drawX, drawY + 2, TILE_SIZE, 2);
                ctx.fillStyle = 'rgba(4, 1, 10, 0.75)';
                ctx.fillRect(drawX, drawY + 4, TILE_SIZE, 6);
              } else {
                // Crisp 16-bit obsidian under-ledge over astral void
                ctx.fillStyle = '#07040d';
                ctx.fillRect(drawX, drawY, TILE_SIZE, 1);
                ctx.fillStyle = '#3b2e54';
                ctx.fillRect(drawX, drawY + 1, TILE_SIZE, 2);
                ctx.fillStyle = '#191026';
                ctx.fillRect(drawX, drawY + 3, TILE_SIZE, 2);
                ctx.fillStyle = 'rgba(5, 3, 13, 0.65)';
                ctx.fillRect(drawX, drawY + 5, TILE_SIZE, 5);
              }
            }
            if (isArSky) {
              const westTile = mapX > 0 ? currentMap[mapY]?.[mapX - 1] : undefined;
              const eastTile = mapX < currentMap[0].length - 1 ? currentMap[mapY]?.[mapX + 1] : undefined;
              if (westTile && westTile !== '~' && westTile !== 'B') {
                ctx.fillStyle = 'rgba(3, 105, 161, 0.25)';
                ctx.fillRect(drawX, drawY, 3, TILE_SIZE);
              }
              if (eastTile && eastTile !== '~' && eastTile !== 'B') {
                ctx.fillStyle = 'rgba(3, 105, 161, 0.25)';
                ctx.fillRect(drawX + TILE_SIZE - 3, drawY, 3, TILE_SIZE);
              }
            }
          }

          // Subtle grid line / tile relief for structured interiors, towns, and dungeons (omitted on organic Overworld & Forest)
          if (mapId !== 'OVERWORLD' && mapId !== 'FOREST_PROLOGUE' && tile !== '~') {
            ctx.strokeStyle = 'rgba(0,0,0,0.06)';
            ctx.lineWidth = 1;
            ctx.strokeRect(drawX, drawY, TILE_SIZE, TILE_SIZE);
          }

          // Final boss portal seal
          if (tile === 'F' && playerRef.current.artifacts.length < 4) {
            ctx.fillStyle = 'rgba(0,0,0,0.75)';
            ctx.fillRect(drawX, drawY, TILE_SIZE, TILE_SIZE);
            ctx.strokeStyle = '#ef4444';
            ctx.strokeRect(drawX + 2, drawY + 2, TILE_SIZE - 4, TILE_SIZE - 4);
          }

          // Town / City entrance landmark highlight
          if (tile === 'C') {
            ctx.fillStyle = 'rgba(251, 191, 36, 0.25)';
            ctx.beginPath();
            ctx.arc(drawX + TILE_SIZE / 2, drawY + TILE_SIZE / 2, 14, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Draw Artifacts with glowing pulse and floating hover
      const floatOffset = Math.sin(timestamp * 0.005) * 3;
      artifactsRef.current.forEach(art => {
        if (art.x >= cameraX - 1 && art.x < cameraX + viewW + 1 && art.y >= cameraY - 1 && art.y < cameraY + viewH + 1) {
          const screenX = (art.x - cameraX) * TILE_SIZE + TILE_SIZE / 2;
          const screenY = (art.y - cameraY) * TILE_SIZE + TILE_SIZE / 2;

          // Golden glow ring
          ctx.save();
          ctx.fillStyle = 'rgba(250, 204, 21, 0.35)';
          ctx.beginPath();
          ctx.arc(screenX, screenY + 4, 18, 0, Math.PI * 2);
          ctx.fill();

          // Drop shadow
          ctx.fillStyle = 'rgba(0,0,0,0.4)';
          ctx.beginPath();
          ctx.ellipse(screenX, screenY + 12, 12, 5, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.font = '28px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(art.emoji, screenX, screenY + floatOffset);
          ctx.restore();
        }
      });

      // Draw Cutscene VFX: Continuous/Burst Boss Explosions, Slow-Falling Evolution Stone, and Evolution Screen Flash
      const cvfx = cutsceneVfxRef.current;
      if (cvfx.bossExplodeLoop?.active && timestamp >= cvfx.bossExplodeLoop.nextBurstAt) {
        const ox = cvfx.bossExplodeLoop.x + (Math.random() - 0.5) * 1.1;
        const oy = cvfx.bossExplodeLoop.y + (Math.random() - 0.5) * 0.9;
        cvfx.explosions.push({
          x: ox,
          y: oy,
          born: timestamp,
          life: 480 + Math.random() * 180,
          radius: 0.95 + Math.random() * 0.55,
        });
        cvfx.bossExplodeLoop.nextBurstAt = timestamp + 165;
        if (!cameraShakeRef.current || cameraShakeRef.current.endTime < timestamp) {
          cameraShakeRef.current = { endTime: timestamp + 160, intensity: 3 };
        }
      }

      if (cvfx.explosions.length > 0) {
        cvfx.explosions = cvfx.explosions.filter(ex => timestamp - ex.born < ex.life);
        cvfx.explosions.forEach(ex => {
          const age = Math.max(0, timestamp - ex.born);
          const p = Math.min(1, age / ex.life);
          const sx = (ex.x - cameraX) * TILE_SIZE + TILE_SIZE / 2;
          const sy = (ex.y - cameraY) * TILE_SIZE + TILE_SIZE / 2;
          const r = ex.radius * TILE_SIZE * (0.35 + p * 0.95);
          const alpha = Math.max(0, 1 - p * p);

          ctx.save();
          const grad = ctx.createRadialGradient(sx, sy, 2, sx, sy, r);
          grad.addColorStop(0, `rgba(255, 255, 240, ${alpha})`);
          grad.addColorStop(0.45, `rgba(251, 146, 60, ${alpha * 0.9})`);
          grad.addColorStop(0.8, `rgba(220, 38, 38, ${alpha * 0.55})`);
          grad.addColorStop(1, 'rgba(124, 45, 18, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(sx, sy, r, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = `rgba(254, 240, 138, ${alpha * 0.85})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(sx, sy, r * 0.88, 0, Math.PI * 2);
          ctx.stroke();

          for (let sp = 0; sp < 8; sp++) {
            const ang = (Math.PI * 2 * sp) / 8 + ex.born * 0.01;
            const dist = r * (0.4 + p * 0.9);
            ctx.fillStyle = sp % 2 === 0 ? `rgba(254, 240, 138, ${alpha})` : `rgba(249, 115, 22, ${alpha})`;
            ctx.fillRect(Math.round(sx + Math.cos(ang) * dist), Math.round(sy + Math.sin(ang) * dist), 3, 3);
          }
          ctx.restore();
        });
      }

      if (cvfx.cosmicDissolve) {
        const cd = cvfx.cosmicDissolve;
        const elapsed = Math.max(0, timestamp - cd.born);
        const totalLife = cd.durationMs + 1400;
        const fadeP = Math.min(1, elapsed / cd.durationMs);
        const sx = (cd.x - cameraX) * TILE_SIZE + TILE_SIZE / 2;
        const sy = (cd.y - cameraY) * TILE_SIZE + TILE_SIZE / 2;

        if (fadeP >= 1) {
          cvfx.bossHidden = true;
        }

        ctx.save();
        // Expanding violet-cyan-white cosmic glow halo
        if (fadeP < 1) {
          const haloAlpha = Math.sin(fadeP * Math.PI) * 0.68;
          const haloR = TILE_SIZE * (0.75 + fadeP * 1.45);
          const halo = ctx.createRadialGradient(sx, sy - 2, 2, sx, sy - 2, haloR);
          halo.addColorStop(0, `rgba(255, 255, 255, ${haloAlpha})`);
          halo.addColorStop(0.32, `rgba(34, 211, 238, ${haloAlpha * 0.85})`);
          halo.addColorStop(0.68, `rgba(217, 70, 239, ${haloAlpha * 0.5})`);
          halo.addColorStop(1, 'rgba(88, 28, 135, 0)');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(sx, sy - 2, haloR, 0, Math.PI * 2);
          ctx.fill();

          // Soft rising shimmer bands across her disappearing silhouette
          for (let ring = 0; ring < 3; ring++) {
            const rp = (fadeP * 1.8 + ring * 0.33) % 1;
            const ringY = sy + 14 - rp * 40;
            const ringW = (14 + ring * 5) * (1 - rp * 0.45);
            ctx.strokeStyle = ring % 2 === 0
              ? `rgba(103, 232, 249, ${(1 - fadeP) * (1 - rp) * 0.75})`
              : `rgba(240, 171, 252, ${(1 - fadeP) * (1 - rp) * 0.75})`;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.ellipse(sx, ringY, ringW, 3.2, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
        }

        // Swirling cosmic dust & starlight pixels drifting upward
        cd.particles.forEach(pt => {
          const pDelayMs = pt.delay * cd.durationMs;
          const pAge = elapsed - pDelayMs;
          if (pAge <= 0) return;
          const pLife = cd.durationMs * 0.95;
          const t = Math.min(1, pAge / pLife);
          if (t >= 1) return;
          const ease = 1 - Math.pow(1 - t, 2);
          const px = sx + pt.ox + pt.vx * ease + Math.sin(t * 7 + pt.twinkle) * pt.swirl * t;
          const py = sy + pt.oy + pt.vy * ease;
          const twinkleAlpha = 0.65 + Math.sin(timestamp * 0.018 + pt.twinkle) * 0.35;
          const alpha = Math.max(0, (1 - t * t) * twinkleAlpha);
          ctx.globalAlpha = alpha;
          ctx.fillStyle = pt.color;
          const sz = pt.size * (1 - t * 0.35);
          ctx.fillRect(Math.round(px - sz / 2), Math.round(py - sz / 2), Math.max(1, sz), Math.max(1, sz));
          if (pt.size >= 2.8 && t < 0.7) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(Math.round(px - sz - 1), Math.round(py), sz * 2 + 2, 1);
            ctx.fillRect(Math.round(px), Math.round(py - sz - 1), 1, sz * 2 + 2);
          }
        });
        ctx.restore();

        if (elapsed >= totalLife) {
          cvfx.cosmicDissolve = null;
        }
      }

      if (cvfx.stoneDrop) {
        const sd = cvfx.stoneDrop;
        const p = Math.min(1, Math.max(0, (timestamp - sd.born) / sd.durationMs));
        // Phase 1 (0..0.30): launch high upward from boss; Phase 2 (0.30..1): descend slowly into the circle center
        let curTileY: number;
        let curTileX: number = sd.x;
        if (p < 0.30) {
          const lp = p / 0.30;
          const launchEase = 1 - Math.pow(1 - lp, 2);
          curTileY = sd.y - 2.6 * launchEase;
        } else {
          const dp = (p - 0.30) / 0.70;
          const descendEase = dp * dp * (3 - 2 * dp);
          curTileY = (sd.y - 2.6) + 2.75 * descendEase;
          curTileX = sd.x + Math.sin(dp * Math.PI * 4) * 0.14 * (1 - dp);
        }
        const sx = (curTileX - cameraX) * TILE_SIZE + TILE_SIZE / 2;
        const sy = (curTileY - cameraY) * TILE_SIZE + TILE_SIZE / 2;
        const pulse = 0.85 + Math.sin(timestamp * 0.012) * 0.15;

        ctx.save();
        // Ground target shimmer
        const groundY = (sd.y + 0.15 - cameraY) * TILE_SIZE + TILE_SIZE / 2;
        ctx.fillStyle = `rgba(250, 204, 21, ${0.22 + p * 0.25})`;
        ctx.beginPath();
        ctx.ellipse((sd.x - cameraX) * TILE_SIZE + TILE_SIZE / 2, groundY + 8, 12, 4, 0, 0, Math.PI * 2);
        ctx.fill();

        // Radiating golden-cyan stone halo
        const halo = ctx.createRadialGradient(sx, sy, 2, sx, sy, 24 * pulse);
        halo.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
        halo.addColorStop(0.45, 'rgba(56, 189, 248, 0.65)');
        halo.addColorStop(0.8, 'rgba(250, 204, 21, 0.35)');
        halo.addColorStop(1, 'rgba(250, 204, 21, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(sx, sy, 24 * pulse, 0, Math.PI * 2);
        ctx.fill();

        // Faceted Evolution Stone crystal
        ctx.fillStyle = '#fef08a';
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(sx, sy - 9);
        ctx.lineTo(sx + 7, sy);
        ctx.lineTo(sx, sy + 9);
        ctx.lineTo(sx - 7, sy);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.moveTo(sx, sy - 5);
        ctx.lineTo(sx + 3.5, sy);
        ctx.lineTo(sx, sy + 5);
        ctx.lineTo(sx - 3.5, sy);
        ctx.closePath();
        ctx.fill();

        // Sparkles around falling stone
        for (let sp = 0; sp < 4; sp++) {
          const ang = timestamp * 0.006 + (sp * Math.PI) / 2;
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(Math.round(sx + Math.cos(ang) * 12), Math.round(sy + Math.sin(ang) * 10), 2, 2);
        }
        ctx.restore();
      }

      if (cvfx.flash) {
        const elapsedFlash = timestamp - cvfx.flash.born;
        if (elapsedFlash >= cvfx.flash.durationMs) {
          cvfx.flash = null;
        } else {
          const p = elapsedFlash / cvfx.flash.durationMs;
          const flashAlpha = p < 0.18 ? (p / 0.18) * 0.96 : Math.max(0, (1 - (p - 0.18) / 0.82) * 0.96);
          ctx.save();
          ctx.fillStyle = `rgba(255, 251, 230, ${flashAlpha})`;
          ctx.fillRect(0, 0, viewW * TILE_SIZE, viewH * TILE_SIZE);
          ctx.restore();
        }
      }

      // 4. DRAW ALL ENTITIES (Sorted by Y for correct depth perspective)
      type RenderEntity =
        | { type: 'hero'; hero: Hero; index: number; screenX: number; screenY: number; facingDir: FacingDir; walkPhase: number; isMoving: boolean; idleState?: HeroIdleRenderState; debuffState?: HeroDebuffRenderState }
        | { type: 'npc'; npc: DynamicNPC; screenX: number; screenY: number; walkPhase: number; isPlayerFacing: boolean }
        | { type: 'enemy'; enemy: { id: string; name: string; x: number; y: number; emoji: string; type: EnemyType }; screenX: number; screenY: number }
        | { type: 'boat'; screenX: number; screenY: number; isSailing: boolean; heroes: Hero[] }
        | { type: 'picnic'; screenX: number; screenY: number; progress: number };

      // Peaceful World Town Festival ground layer (rugs, banners, feast tables, market stalls)
      if (isPeacefulWorldActive(playerStoryFlagsRef.current) && mapId.startsWith('TOWN_')) {
        drawFestivalGroundDecor(ctx, mapId, cameraX, cameraY, viewW, viewH, TILE_SIZE, timestamp);
      }

      const entitiesToRender: RenderEntity[] = [];

      // Tap-to-walk target indicator on canvas
      if (tapMarkerRef.current && timestamp < tapMarkerRef.current.endTime) {
        const m = tapMarkerRef.current;
        const mX = (m.x - cameraX) * TILE_SIZE;
        const mY = (m.y - cameraY) * TILE_SIZE;
        const pulse = 0.55 + Math.sin(timestamp * 0.015) * 0.35;
        ctx.save();
        ctx.strokeStyle = `rgba(34, 211, 238, ${pulse})`;
        ctx.lineWidth = 2;
        ctx.strokeRect(mX + 3, mY + 3, TILE_SIZE - 6, TILE_SIZE - 6);
        ctx.restore();
      } else if (tapMarkerRef.current && timestamp >= tapMarkerRef.current.endTime) {
        tapMarkerRef.current = null;
      }

      const activePartyHeroes = partyHeroesRef.current;
      const isBoatSailingCutscene = mapId === 'OVERWORLD' && activeCutsceneRef.current?.id === 'chaos_voyage_sea';
      const isBoatShoreCutscene = mapId === 'OVERWORLD' && activeCutsceneRef.current?.id === 'chaos_voyage_shore';

      if (isBoatShoreCutscene) {
        entitiesToRender.push({
          type: 'boat',
          screenX: (30.8 - cameraX) * TILE_SIZE + TILE_SIZE / 2,
          screenY: (14.0 - cameraY) * TILE_SIZE + TILE_SIZE / 2,
          isSailing: false,
          heroes: [],
        });
      }

      if (isBoatSailingCutscene) {
        const boatPos = visualPositionsRef.current[0] || { x: 26, y: 14 };
        entitiesToRender.push({
          type: 'boat',
          screenX: (boatPos.x - cameraX) * TILE_SIZE + TILE_SIZE / 2,
          screenY: (boatPos.y - cameraY) * TILE_SIZE + TILE_SIZE / 2,
          isSailing: true,
          heroes: activePartyHeroes,
        });
      }

      const isCorneliaEnding = mapId === 'TOWN_CORNELIA' && activeCutsceneRef.current?.id === 'cornelia_ending_celebration';
      let partyVanishAlpha = 1;
      let isPartyVanishing = false;
      let partyVanishProgress = 0;
      if (isCorneliaEnding) {
        const magicIdx = activeCutsceneRef.current?.steps?.findIndex(st => st.type === 'SFX' && st.sfx === 'magic') ?? -1;
        if (magicIdx >= 0 && cutsceneStepIndexRef.current > magicIdx + 1) {
          partyVanishAlpha = 0;
          partyVanishProgress = 1;
        } else if (magicIdx >= 0 && cutsceneStepIndexRef.current === magicIdx + 1) {
          isPartyVanishing = true;
          const rt = stepRuntimeRef.current;
          const elapsed = rt && rt.stepIndex === magicIdx + 1 ? Math.max(0, timestamp - rt.startTime) : 0;
          partyVanishProgress = Math.min(1, elapsed / 1150);
          partyVanishAlpha = Math.max(0, 1 - partyVanishProgress);
        }
      }

      // Movement dust puffs, awakened speed trails, and Lifye Despertada lightning steps
      const effectiveMoving = isMovingRef.current || scriptedLeaderMoving;
      const fx = stepEffectsRef.current;
      if (effectiveMoving || isMenuOpenRef.current || isCutsceneActiveRef.current || !canMoveRef.current || isBoatSailingCutscene || isCorneliaEnding) {
        lastActiveTimeRef.current = timestamp;
      }

      if (effectiveMoving && !isBoatSailingCutscene && partyVanishAlpha >= 1) {
        const stepDx = isMovingRef.current ? (moveDirectionRef.current?.dx ?? 0) : (leaderDirRef.current === 3 ? 1 : leaderDirRef.current === 2 ? -1 : 0);
        const stepDy = isMovingRef.current ? (moveDirectionRef.current?.dy ?? 0) : (leaderDirRef.current === 0 ? 1 : leaderDirRef.current === 1 ? -1 : 0);

        if (timestamp - fx.lastDustAt >= 90) {
          fx.lastDustAt = timestamp;
          activePartyHeroes.forEach((hero, index) => {
            const pos = visualPositionsRef.current[index];
            if (!pos) return;
            const jitterX = (Math.random() - 0.5) * 0.22 - stepDx * 0.14;
            const jitterY = 0.2 + (Math.random() - 0.5) * 0.1 - stepDy * 0.1;
            fx.dust.push({
              wx: pos.x + jitterX,
              wy: pos.y + jitterY,
              vx: -stepDx * 0.35 + (Math.random() - 0.5) * 0.25,
              vy: -0.3 - Math.random() * 0.25,
              size: 2.5 + Math.random() * 2,
              born: timestamp,
              life: 360 + Math.random() * 120,
              color: (mapId === 'OVERWORLD' || mapId === 'FOREST_PROLOGUE') ? '#e7e5e4' : '#cbd5e1',
            });
          });
        }

        if (timestamp - fx.lastTrailAt >= 52) {
          fx.lastTrailAt = timestamp;
          activePartyHeroes.forEach((hero, index) => {
            if (!isAwakenedHeroClass(hero.heroClass)) return;
            const pos = visualPositionsRef.current[index];
            if (!pos) return;
            const auraCol = getHeroAuraColors(hero.heroClass);
            fx.afterimages.push({
              wx: pos.x,
              wy: pos.y,
              dir: pos.dir,
              born: timestamp,
              life: 210,
              color: auraCol.spark,
              dx: stepDx,
              dy: stepDy,
            });
          });
        }

        if (timestamp - fx.lastBoltAt >= 95) {
          const lifyeAwakenedIdx = activePartyHeroes.findIndex(h => h.heroClass === 'Lifye Despertada');
          if (lifyeAwakenedIdx >= 0) {
            fx.lastBoltAt = timestamp;
            const pos = visualPositionsRef.current[lifyeAwakenedIdx];
            if (pos) {
              fx.lightning.push({
                wx: pos.x + (Math.random() - 0.5) * 0.16,
                wy: pos.y + 0.15,
                born: timestamp,
                life: 270,
                seed: Math.random() * 100,
              });
            }
          }
        }
      }

      // Prune & draw step effects on the ground behind entities
      fx.dust = fx.dust.filter(p => timestamp - p.born < p.life);
      fx.afterimages = fx.afterimages.filter(g => timestamp - g.born < g.life);
      fx.lightning = fx.lightning.filter(l => timestamp - l.born < l.life);

      fx.dust.forEach(p => {
        const age = (timestamp - p.born) / p.life;
        const sx = (p.wx + p.vx * age - cameraX) * TILE_SIZE + TILE_SIZE / 2;
        const sy = (p.wy + p.vy * age - cameraY) * TILE_SIZE + TILE_SIZE / 2;
        const alpha = Math.max(0, (1 - age) * 0.52);
        const r = p.size * (0.85 + age * 0.8);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      fx.afterimages.forEach(g => {
        if (!g) return;
        const age = (timestamp - g.born) / g.life;
        const sx = (g.wx - cameraX) * TILE_SIZE + TILE_SIZE / 2;
        const sy = (g.wy - cameraY) * TILE_SIZE + TILE_SIZE / 2;
        const alpha = Math.max(0, (1 - age) * 0.34);
        ctx.save();
        ctx.globalAlpha = alpha;
        // Sleek pixel speed afterimage silhouette + trailing motion streaks
        ctx.fillStyle = g.color;
        ctx.beginPath();
        ctx.ellipse(sx, sy - 14, 7.5, 13, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.3;
        const gDx = typeof g.dx === 'number' ? g.dx : 0;
        const gDy = typeof g.dy === 'number' ? g.dy : 0;
        const streakDx = -gDx * (8 + age * 10);
        const streakDy = -gDy * (8 + age * 10);
        for (let lineIdx = -1; lineIdx <= 1; lineIdx++) {
          const offY = sy - 20 + lineIdx * 7;
          ctx.beginPath();
          ctx.moveTo(sx + lineIdx * 2, offY);
          ctx.lineTo(sx + lineIdx * 2 + streakDx, offY + streakDy);
          ctx.stroke();
        }
        ctx.restore();
      });

      fx.lightning.forEach(l => {
        const age = (timestamp - l.born) / l.life;
        const sx = (l.wx - cameraX) * TILE_SIZE + TILE_SIZE / 2;
        const sy = (l.wy - cameraY) * TILE_SIZE + TILE_SIZE / 2;
        const alpha = Math.max(0, 1 - age);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.lineCap = 'square';
        // Glow halo
        ctx.fillStyle = 'rgba(56, 189, 248, 0.32)';
        ctx.beginPath();
        ctx.ellipse(sx, sy + 2, 11, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        // Jagged 2-branch step lightning sparks
        for (let b = 0; b < 2; b++) {
          const dirSign = b === 0 ? -1 : 1;
          const midX = sx + dirSign * (4 + Math.sin(l.seed + b * 3) * 3);
          const midY = sy - 5 - b * 2;
          const endX = sx + dirSign * (9 + Math.cos(l.seed + b * 5) * 4);
          const endY = sy - 11 - (b % 2) * 3;
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(sx + dirSign * 2, sy + 1);
          ctx.lineTo(midX, midY);
          ctx.lineTo(endX, endY);
          ctx.stroke();
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(sx + dirSign * 2, sy + 1);
          ctx.lineTo(midX, midY);
          ctx.lineTo(endX, endY);
          ctx.stroke();
        }
        ctx.restore();
      });

      // Compute Inactivity / Idle animation state when stationary and free
      const isFreeAndIdle =
        !effectiveMoving &&
        !isMenuOpenRef.current &&
        !isCutsceneActiveRef.current &&
        canMoveRef.current &&
        !isBoatSailingCutscene &&
        !isCorneliaEnding &&
        partyVanishAlpha >= 1 &&
        activePartyHeroes.length > 0;

      const idleElapsedMs = isFreeAndIdle ? Math.max(0, timestamp - lastActiveTimeRef.current) : 0;
      const IDLE_TRIGGER_MS = 30000;
      const PHASE2_TRIGGER_MS = 38000;
      const auraAlpha = idleElapsedMs >= IDLE_TRIGGER_MS ? Math.min(1, (idleElapsedMs - IDLE_TRIGGER_MS) / 1400) : 0;
      const isPlayerLifyeSolo = isLifyeModePlayer(playerRef.current) || activePartyHeroes.every(
        h => h.heroClass === 'Lifye' || h.heroClass === 'Lifye Despertada'
      );

      let standardIdleMode: HeroIdleMode = 'none';
      let lifyeIdleMode: HeroIdleMode = 'none';
      if (idleElapsedMs >= PHASE2_TRIGGER_MS) {
        standardIdleMode = 'lunch';
        lifyeIdleMode = 'sit_observe';
      } else if (idleElapsedMs >= IDLE_TRIGGER_MS) {
        standardIdleMode = 'wait';
        lifyeIdleMode = 'communicator';
      }

      // Detect Temporary Velho Sabio follower (from Pravoca until end of Dungeon do Desafio)
      const hasTemporarySageFollower = Boolean(
        playerStoryFlagsRef.current?.['desafio_sage_joined'] &&
        !playerStoryFlagsRef.current?.['desafio_sage_left'] &&
        activeCutsceneRef.current?.id !== 'pravoca_arrival' &&
        activeCutsceneRef.current?.id !== 'desafio_boss_victory_sage'
      );
      const sagePos = visualPositionsRef.current[Math.min(4, activePartyHeroes.length)] || visualPositionsRef.current[0];
      const sageBaseCoord = {
        sx: (sagePos.x - cameraX) * TILE_SIZE + TILE_SIZE / 2,
        sy: (sagePos.y - cameraY) * TILE_SIZE + TILE_SIZE / 2,
        dir: sagePos.dir,
      };

      // Compute cozy picnic/lunch formation if standard party (and optional Old Sage) reaches lunch phase
      let lunchCenterX = 0;
      let lunchCenterY = 0;
      const lunchBlend = standardIdleMode === 'lunch' ? Math.min(1, (idleElapsedMs - PHASE2_TRIGGER_MS) / 700) : 0;
      const partyVisualCoords = activePartyHeroes.map((_, idx) => {
        const p = visualPositionsRef.current[idx] || visualPositionsRef.current[0];
        return {
          sx: (p.x - cameraX) * TILE_SIZE + TILE_SIZE / 2,
          sy: (p.y - cameraY) * TILE_SIZE + TILE_SIZE / 2,
          dir: p.dir,
        };
      });

      if (!isPlayerLifyeSolo && standardIdleMode === 'lunch' && partyVisualCoords.length > 0) {
        const coordsForCenter = hasTemporarySageFollower ? [...partyVisualCoords, sageBaseCoord] : partyVisualCoords;
        const sumX = coordsForCenter.reduce((acc, c) => acc + c.sx, 0);
        const sumY = coordsForCenter.reduce((acc, c) => acc + c.sy, 0);
        lunchCenterX = sumX / coordsForCenter.length;
        lunchCenterY = sumY / coordsForCenter.length + 4;
        entitiesToRender.push({
          type: 'picnic',
          screenX: lunchCenterX,
          screenY: lunchCenterY + 2,
          progress: lunchBlend,
        });
      }

      // Add party characters (suppressed on ground while aboard the sailing boat or vanished at ending)
      const heroWalkPhase = isMovingRef.current
        ? (Math.max(0, timestamp - stepStartTimeRef.current) / stepDurationRef.current)
        : scriptedLeaderMoving
        ? scriptedLeaderWalkPhase
        : 0;
      const lunchOffsets: Array<{ dx: number; dy: number; dir: FacingDir; handItem: 'mug' | 'bread' }> = [
        { dx: -20, dy: -3, dir: 3, handItem: 'mug' },
        { dx: 20, dy: -3, dir: 2, handItem: 'bread' },
        { dx: -15, dy: 12, dir: 1, handItem: 'bread' },
        { dx: 15, dy: 12, dir: 1, handItem: 'mug' },
        { dx: 0, dy: -16, dir: 0, handItem: 'mug' },
      ];
      const heroBubblesToDraw: Array<{ screenX: number; screenY: number; text: string }> = [];

      if (!isBoatSailingCutscene && partyVanishAlpha > 0) {
        const heroDebuffLists = activePartyHeroes.map(h =>
          filterFieldPersistentDebuffs(h.debuffs).map(d => d.type)
        );
        const frozenIndices = heroDebuffLists
          .map((list, i) => (list.includes('freeze') ? i : -1))
          .filter(i => i >= 0);
        const nonFrozenIndices = heroDebuffLists
          .map((list, i) => (!list.includes('freeze') ? i : -1))
          .filter(i => i >= 0);

        const pusherAssignments = new Map<number, { targetIndex: number; pushDir: FacingDir }>();
        const usedHelpers = new Set<number>();
        if (!isCutsceneActiveRef.current && frozenIndices.length > 0 && nonFrozenIndices.length > 0) {
          for (const fIdx of frozenIndices) {
            const candidate =
              nonFrozenIndices.find(hIdx => !usedHelpers.has(hIdx) && Math.abs(hIdx - fIdx) === 1) ??
              nonFrozenIndices.find(hIdx => !usedHelpers.has(hIdx)) ??
              nonFrozenIndices[0];
            if (candidate !== undefined) {
              usedHelpers.add(candidate);
              const fPos = partyVisualCoords[fIdx] || partyVisualCoords[0];
              pusherAssignments.set(candidate, {
                targetIndex: fIdx,
                pushDir: fPos ? fPos.dir : leaderDirRef.current,
              });
            }
          }
        }

        activePartyHeroes.forEach((hero, index) => {
          const vPos = visualPositionsRef.current[index] || visualPositionsRef.current[0] || { x: player.x, y: player.y, dir: 0 };
          const baseCoord = partyVisualCoords[index] || {
            sx: (vPos.x - cameraX) * TILE_SIZE + TILE_SIZE / 2,
            sy: (vPos.y - cameraY) * TILE_SIZE + TILE_SIZE / 2,
            dir: vPos.dir,
          };
          const heroDebuffs = heroDebuffLists[index] || [];
          const hasAnyDebuff = heroDebuffs.length > 0;
          const isThisLifye = hero.heroClass === 'Lifye' || hero.heroClass === 'Lifye Despertada';
          const pushAssignment = pusherAssignments.get(index);
          const isFrozenHero = heroDebuffs.includes('freeze');
          const heroIdleMode: HeroIdleMode = (hasAnyDebuff || isFrozenHero || pushAssignment)
            ? 'none'
            : (isThisLifye ? lifyeIdleMode : standardIdleMode);

          let finalScreenX = baseCoord.sx;
          let finalScreenY = baseCoord.sy;
          let finalDir = baseCoord.dir;
          let handItem: 'mug' | 'bread' | undefined;

          if (!isThisLifye && heroIdleMode === 'lunch' && lunchOffsets.length > 0) {
            const seat = lunchOffsets[index % 4];
            if (seat) {
              const targetX = lunchCenterX + seat.dx;
              const targetY = lunchCenterY + seat.dy;
              finalScreenX = baseCoord.sx + (targetX - baseCoord.sx) * lunchBlend;
              finalScreenY = baseCoord.sy + (targetY - baseCoord.sy) * lunchBlend;
              if (lunchBlend > 0.45) {
                finalDir = seat.dir;
              }
              handItem = seat.handItem;
            }
          } else if (pushAssignment) {
            const targetCoord = partyVisualCoords[pushAssignment.targetIndex];
            if (targetCoord) {
              const pDir = pushAssignment.pushDir;
              const behindOffsetX = pDir === 2 ? 19 : pDir === 3 ? -19 : 0;
              const behindOffsetY = pDir === 0 ? -19 : pDir === 1 ? 19 : 0;
              finalScreenX = targetCoord.sx + behindOffsetX;
              finalScreenY = targetCoord.sy + behindOffsetY;
              finalDir = pDir;
            }
          }

          const debuffState: HeroDebuffRenderState | undefined = (hasAnyDebuff || pushAssignment)
            ? {
                debuffs: heroDebuffs,
                freezeRole: isFrozenHero ? 'frozen' : pushAssignment ? 'pusher' : undefined,
                pushDir: pushAssignment ? pushAssignment.pushDir : isFrozenHero ? finalDir : undefined,
              }
            : undefined;

          entitiesToRender.push({
            type: 'hero',
            hero,
            index,
            screenX: finalScreenX,
            screenY: finalScreenY,
            facingDir: finalDir,
            walkPhase: heroWalkPhase,
            isMoving: effectiveMoving,
            idleState: heroIdleMode !== 'none' ? {
              mode: heroIdleMode,
              auraAlpha,
              idleTimeMs: idleElapsedMs,
              handItem,
            } : undefined,
            debuffState,
          });
        });

        // Queue clean ASCII idle speech bubbles for chatting lunch or Lifye communicator/observing (after 30s idle)
        if (idleElapsedMs >= 30800) {
          if (isPlayerLifyeSolo) {
            const leadCoord = partyVisualCoords[0];
            if (leadCoord) {
              if (lifyeIdleMode === 'communicator') {
                const slot = Math.floor((idleElapsedMs - 30800) / 2600);
                const msg = LIFYE_COMM_LINES[Math.abs(slot) % LIFYE_COMM_LINES.length];
                heroBubblesToDraw.push({ screenX: leadCoord.sx, screenY: leadCoord.sy - 46, text: msg });
              } else if (lifyeIdleMode === 'sit_observe' && idleElapsedMs >= 38000) {
                const cycleMs = (idleElapsedMs - 38000) % 5200;
                if (cycleMs > 1200 && cycleMs < 4300) {
                  const slot = Math.floor((idleElapsedMs - 38000) / 5200);
                  const msg = LIFYE_OBSERVE_LINES[Math.abs(slot) % LIFYE_OBSERVE_LINES.length];
                  heroBubblesToDraw.push({ screenX: leadCoord.sx, screenY: leadCoord.sy - 41, text: msg });
                }
              }
            }
          } else if (standardIdleMode === 'lunch' && lunchBlend > 0.75 && idleElapsedMs >= 38600) {
            const elapsedSinceLunchChat = idleElapsedMs - 38600;
            const chatCycleMs = elapsedSinceLunchChat % 3400;
            const totalSpeakers = activePartyHeroes.length + (hasTemporarySageFollower ? 1 : 0);
            if (chatCycleMs < 2600 && totalSpeakers > 0 && lunchOffsets.length > 0) {
              const turn = Math.floor(elapsedSinceLunchChat / 3400);
              const speakerIdx = Math.abs(turn) % totalSpeakers;
              if (hasTemporarySageFollower && speakerIdx === activePartyHeroes.length) {
                const sageSeat = lunchOffsets[4];
                const msg = SAGE_LUNCH_LINES[Math.abs(turn) % SAGE_LUNCH_LINES.length];
                heroBubblesToDraw.push({
                  screenX: lunchCenterX + sageSeat.dx,
                  screenY: lunchCenterY + sageSeat.dy - 42,
                  text: msg,
                });
              } else {
                const seat = lunchOffsets[speakerIdx % 4];
                if (seat) {
                  const sx = lunchCenterX + seat.dx;
                  const sy = lunchCenterY + seat.dy;
                  const msg = LUNCH_CHAT_LINES[Math.abs(turn) % LUNCH_CHAT_LINES.length];
                  heroBubblesToDraw.push({ screenX: sx, screenY: sy - 42, text: msg });
                }
              }
            }
          }
        }
      }

      // Temporary Velho Sabio follower (walks behind heroes & joins idle lunch from Pravoca until end of Dungeon do Desafio)
      if (hasTemporarySageFollower) {
        const isSageLunch = !isPlayerLifyeSolo && standardIdleMode === 'lunch';
        const sageSeat = lunchOffsets[4];
        const sageScreenX = isSageLunch
          ? sageBaseCoord.sx + (lunchCenterX + sageSeat.dx - sageBaseCoord.sx) * lunchBlend
          : sageBaseCoord.sx;
        const sageScreenY = isSageLunch
          ? sageBaseCoord.sy + (lunchCenterY + sageSeat.dy - sageBaseCoord.sy) * lunchBlend
          : sageBaseCoord.sy;
        const sageFacingDir: FacingDir = isSageLunch && lunchBlend > 0.45 ? sageSeat.dir : sagePos.dir;
        const sageWalkingAnim = effectiveMoving || (isSageLunch && lunchBlend < 0.94);

        const tempSageNpc: DynamicNPC = {
          id: 'temp_sage_follower',
          name: 'Velho Sábio',
          role: 'Amigo do Rei',
          dialogue: [],
          spriteType: 'ELDER',
          movementType: 'STATIONARY',
          facingDir: sageFacingDir,
          x: Math.round(sagePos.x),
          y: Math.round(sagePos.y),
          visualX: sagePos.x,
          visualY: sagePos.y,
          startX: sagePos.x,
          startY: sagePos.y,
          targetX: sagePos.x,
          targetY: sagePos.y,
          isMoving: sageWalkingAnim,
          moveStartTime: 0,
          moveDuration: stepDurationRef.current,
          nextActionTime: 0,
          patrolDir: 1,
          minX: 0,
          maxX: 999,
          minY: 0,
          maxY: 999,
          patrolRange: 0,
          lunchSeated: isSageLunch && lunchBlend > 0.65,
          lunchHandItem: sageSeat.handItem,
          lunchIdleMs: idleElapsedMs,
        };
        entitiesToRender.push({
          type: 'npc',
          npc: tempSageNpc,
          screenX: sageScreenX,
          screenY: sageScreenY,
          walkPhase: isSageLunch && lunchBlend < 0.94 ? (lunchBlend * 2.5) % 1 : heroWalkPhase,
          isPlayerFacing: false,
        });
      }

      // Add dynamic NPCs in view
      const leadDir = leaderDirRef.current;
      const facingDx = leadDir === 3 ? 1 : leadDir === 2 ? -1 : 0;
      const facingDy = leadDir === 0 ? 1 : leadDir === 1 ? -1 : 0;
      const playerFrontX = trailRef.current[0].x + facingDx;
      const playerFrontY = trailRef.current[0].y + facingDy;

      npcsRef.current.forEach(npc => {
        if ((npc.id === 'desafio_boss_prop' || npc.id === 'chaos_boss_prop' || npc.id === 'secret_rift_boss_prop') && cutsceneVfxRef.current.bossHidden) {
          return;
        }
        if (activeCutsceneRef.current?.id === 'chaos_phase1_escape') {
          if (npc.id === 'final_sage_npc' && npc.visualY >= 17.8 && !npc.isMoving) {
            return;
          }
          if (npc.id === 'final_king_npc' && !cutsceneVfxRef.current.kingPurpleShadow) {
            return;
          }
        }
        if (
          npc.visualX >= cameraX - 1.5 &&
          npc.visualX <= cameraX + viewW + 1.5 &&
          npc.visualY >= cameraY - 1.5 &&
          npc.visualY <= cameraY + viewH + 1.5
        ) {
          const screenX = (npc.visualX - cameraX) * TILE_SIZE + TILE_SIZE / 2;
          const screenY = (npc.visualY - cameraY) * TILE_SIZE + TILE_SIZE / 2;
          const npcWalkPhase = npc.isMoving ? ((timestamp - npc.moveStartTime) / npc.moveDuration) : 0;
          const isPlayerFacing = (npc.x === playerFrontX && npc.y === playerFrontY) || (npc.targetX === playerFrontX && npc.targetY === playerFrontY);

          entitiesToRender.push({
            type: 'npc',
            npc,
            screenX,
            screenY,
            walkPhase: npcWalkPhase,
            isPlayerFacing,
          });
        }
      });

      // Add Enemies & Bosses in view
      enemiesRef.current.forEach(enemy => {
        if (
          enemy.x >= cameraX - 1 &&
          enemy.x < cameraX + viewW + 1 &&
          enemy.y >= cameraY - 1 &&
          enemy.y < cameraY + viewH + 1
        ) {
          const screenX = (enemy.x - cameraX) * TILE_SIZE + TILE_SIZE / 2;
          const screenY = (enemy.y - cameraY) * TILE_SIZE + TILE_SIZE / 2;
          entitiesToRender.push({
            type: 'enemy',
            enemy,
            screenX,
            screenY,
          });
        }
      });

      // Sort all entities strictly by screenY so foreground entities occlude background entities
      entitiesToRender.sort((a, b) => a.screenY - b.screenY);

      entitiesToRender.forEach(entity => {
        if (entity.type === 'hero') {
          ctx.save();
          if (partyVanishAlpha < 1) {
            ctx.globalAlpha = partyVanishAlpha;
          }
          drawPartyHero(
            ctx,
            entity.hero,
            entity.screenX,
            entity.screenY,
            entity.facingDir,
            entity.walkPhase,
            entity.isMoving,
            entity.index,
            entity.idleState,
            entity.debuffState
          );
          ctx.restore();

          if (isPartyVanishing) {
            ctx.save();
            for (let p = 0; p < 7; p++) {
              const px = entity.screenX + Math.sin(partyVanishProgress * 9 + p * 1.4 + entity.index) * (4 + p * 1.6);
              const py = entity.screenY - partyVanishProgress * (16 + p * 4) - (p % 3) * 3;
              const pAlpha = Math.max(0, (1 - partyVanishProgress * 0.85) * 0.9);
              ctx.fillStyle = p % 2 === 0 ? `rgba(253, 224, 71, ${pAlpha})` : `rgba(224, 242, 254, ${pAlpha})`;
              ctx.fillRect(Math.round(px), Math.round(py), 2, 2);
            }
            ctx.restore();
          }
        } else if (entity.type === 'picnic') {
          drawIdleLunchCampfire(ctx, entity.screenX, entity.screenY, timestamp, entity.progress);
        } else if (entity.type === 'npc') {
          if (entity.npc.hero) {
            drawPartyHero(
              ctx,
              entity.npc.hero,
              entity.screenX,
              entity.screenY,
              entity.npc.facingDir,
              entity.walkPhase,
              false,
              entity.npc.heroIndex ?? 1
            );
            if (entity.npc.breadEating) {
              const chew = Math.sin(timestamp * 0.011) * 1.4;
              const bx = Math.round(entity.screenX + 5);
              const by = Math.round(entity.screenY - 2 + chew);
              ctx.save();
              ctx.fillStyle = '#090d16';
              ctx.fillRect(bx - 1, by - 1, 10, 7);
              ctx.fillStyle = '#b45309';
              ctx.fillRect(bx, by, 8, 5);
              ctx.fillStyle = '#f59e0b';
              ctx.fillRect(bx + 1, by + 1, 6, 3);
              ctx.fillStyle = '#fde68a';
              ctx.fillRect(bx + 2, by + 1, 3, 1);
              // Tiny bread crumbs falling while munching
              const crumbDrop = (timestamp * 0.02) % 8;
              ctx.fillStyle = '#fde68a';
              ctx.fillRect(bx + 2, Math.round(by + 6 + crumbDrop), 1, 1);
              ctx.restore();
            }
            if (entity.isPlayerFacing) {
              const bubbleY = entity.screenY - 14 + Math.sin(timestamp * 0.005) * 2;
              ctx.fillStyle = '#ffffff';
              ctx.strokeStyle = '#1e1b4b';
              ctx.lineWidth = 1.5;
              ctx.beginPath();
              ctx.roundRect(entity.screenX + 2, bubbleY, 14, 10, 3);
              ctx.fill();
              ctx.stroke();
              ctx.fillStyle = '#1e1b4b';
              for (let dot = 0; dot < 3; dot++) {
                ctx.fillRect(entity.screenX + 4.5 + dot * 3.5, bubbleY + 4, 1.5, 1.5);
              }
            }
          } else if (entity.npc.bossSpriteId) {
            const isDissolvingRiftWoman = entity.npc.id === 'secret_rift_boss_prop' && cutsceneVfxRef.current.cosmicDissolve;
            if (isDissolvingRiftWoman) {
              const cd = cutsceneVfxRef.current.cosmicDissolve!;
              const dp = Math.min(1, Math.max(0, (timestamp - cd.born) / cd.durationMs));
              const flicker = 0.85 + Math.sin(timestamp * 0.05) * 0.15;
              const jitterX = (1 - dp) * Math.sin(timestamp * 0.06) * dp * 2.6;
              const liftY = dp * 12;
              ctx.save();
              ctx.globalAlpha = Math.max(0, (1 - dp * dp * 1.1) * flicker);
              drawMapEnemy(
                ctx,
                {
                  id: entity.npc.bossSpriteId,
                  name: entity.npc.name,
                  x: entity.npc.x,
                  y: entity.npc.y,
                  emoji: '',
                  type: entity.npc.bossSpriteId,
                  facingDir: entity.npc.facingDir,
                } as any,
                entity.screenX + jitterX,
                entity.screenY - liftY,
                timestamp
              );
              ctx.restore();
            } else {
              drawMapEnemy(
                ctx,
                {
                  id: entity.npc.bossSpriteId,
                  name: entity.npc.name,
                  x: entity.npc.x,
                  y: entity.npc.y,
                  emoji: '',
                  type: entity.npc.bossSpriteId,
                  facingDir: entity.npc.facingDir,
                } as any,
                entity.screenX,
                entity.screenY,
                timestamp
              );
            }
          } else if (entity.npc.friendlyMonsterType) {
            drawFriendlyMonster(
              ctx,
              entity.npc.friendlyMonsterType,
              entity.screenX,
              entity.screenY,
              entity.npc.facingDir,
              entity.walkPhase,
              entity.npc.isMoving,
              timestamp,
              entity.npc.peaceBadge || 'heart',
              entity.npc.x * 0.73 + entity.npc.y * 1.19
            );
            if (entity.isPlayerFacing) {
              const bubbleY = entity.screenY - 22 + Math.sin(timestamp * 0.005) * 2;
              ctx.fillStyle = '#ffffff';
              ctx.strokeStyle = '#1e1b4b';
              ctx.lineWidth = 1.5;
              ctx.beginPath();
              ctx.roundRect(entity.screenX + 2, bubbleY, 14, 10, 3);
              ctx.fill();
              ctx.stroke();
              ctx.fillStyle = '#1e1b4b';
              for (let dot = 0; dot < 3; dot++) {
                ctx.fillRect(entity.screenX + 4.5 + dot * 3.5, bubbleY + 4, 1.5, 1.5);
              }
            }
          } else {
            if (entity.npc.id === 'final_king_npc' && cutsceneVfxRef.current.kingPurpleShadow) {
              const shadowPulse = 0.72 + Math.sin(timestamp * 0.008) * 0.2;
              const sway = Math.sin(timestamp * 0.005) * 2.5;
              ctx.save();
              const auraGrad = ctx.createRadialGradient(
                entity.screenX,
                entity.screenY + 2,
                3,
                entity.screenX,
                entity.screenY + 2,
                26
              );
              auraGrad.addColorStop(0, `rgba(126, 34, 206, ${0.65 * shadowPulse})`);
              auraGrad.addColorStop(0.55, `rgba(88, 28, 135, ${0.42 * shadowPulse})`);
              auraGrad.addColorStop(1, 'rgba(59, 7, 100, 0)');
              ctx.fillStyle = auraGrad;
              ctx.beginPath();
              ctx.arc(entity.screenX, entity.screenY + 2, 26, 0, Math.PI * 2);
              ctx.fill();

              // Looming purple shadow silhouette behind the King
              ctx.fillStyle = `rgba(59, 7, 100, ${0.78 * shadowPulse})`;
              ctx.beginPath();
              ctx.ellipse(entity.screenX + sway * 0.4, entity.screenY - 8, 13, 18, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = `rgba(168, 85, 247, ${0.55 * shadowPulse})`;
              ctx.beginPath();
              ctx.arc(entity.screenX - 4 + sway * 0.3, entity.screenY - 14, 2, 0, Math.PI * 2);
              ctx.arc(entity.screenX + 4 + sway * 0.3, entity.screenY - 14, 2, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
            drawTownNPC(
              ctx,
              entity.npc,
              entity.screenX,
              entity.screenY,
              entity.walkPhase,
              entity.isPlayerFacing,
              timestamp
            );
          }
        } else if (entity.type === 'enemy') {
          drawMapEnemy(ctx, entity.enemy, entity.screenX, entity.screenY, timestamp);
        } else if (entity.type === 'boat') {
          drawOverworldBoat(ctx, entity.screenX, entity.screenY, timestamp, entity.isSailing, entity.heroes);
        }
      });

      // Peaceful World Town Festival overhead layer (swaying bunting & drifting confetti)
      if (isPeacefulWorldActive(playerStoryFlagsRef.current) && mapId.startsWith('TOWN_')) {
        drawFestivalOverhead(ctx, mapId, cameraX, cameraY, viewW, viewH, TILE_SIZE, timestamp);
      }

      // Draw clean ASCII idle speech bubbles above heroes
      heroBubblesToDraw.forEach(b => {
        ctx.save();
        ctx.font = 'bold 8px monospace';
        const tw = ctx.measureText(b.text).width;
        const bw = tw + 12;
        const bh = 15;
        const bx = Math.round(b.screenX - bw / 2);
        const by = Math.round(b.screenY - bh + Math.sin(timestamp * 0.004) * 1.2);

        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, 4);
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(b.screenX - 3, by + bh);
        ctx.lineTo(b.screenX, by + bh + 4);
        ctx.lineTo(b.screenX + 3, by + bh);
        ctx.closePath();
        ctx.fillStyle = '#f8fafc';
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#0f172a';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(b.text, b.screenX, by + bh / 2 + 0.5);
        ctx.restore();
      });

      // Draw Active Choreographed Cutscene Emotes above actors
      activeEmotesRef.current = activeEmotesRef.current.filter(em => em.endTime > timestamp);
      activeEmotesRef.current.forEach(em => {
        let ax: number | null = null;
        let ay: number | null = null;
        if (em.actorId === 'player') {
          ax = (visualPositionsRef.current[0].x - cameraX) * TILE_SIZE + TILE_SIZE / 2;
          ay = (visualPositionsRef.current[0].y - cameraY) * TILE_SIZE + TILE_SIZE / 2;
        } else {
          const npc = npcsRef.current.find(n => n.id === em.actorId);
          if (npc) {
            ax = (npc.visualX - cameraX) * TILE_SIZE + TILE_SIZE / 2;
            ay = (npc.visualY - cameraY) * TILE_SIZE + TILE_SIZE / 2;
          } else {
            const enemy = enemiesRef.current.find(e => e.id === em.actorId);
            if (enemy) {
              ax = (enemy.x - cameraX) * TILE_SIZE + TILE_SIZE / 2;
              ay = (enemy.y - cameraY) * TILE_SIZE + TILE_SIZE / 2;
            }
          }
        }
        if (ax !== null && ay !== null) {
          const bob = Math.sin(timestamp * 0.015) * 2;
          const bx = ax;
          const by = ay - (isBoatSailingCutscene && em.actorId === 'player' ? 46 : 36) + bob;
          ctx.save();
          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.roundRect(bx - 12, by - 10, 24, 18, 5);
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(bx - 3, by + 8);
          ctx.lineTo(bx, by + 13);
          ctx.lineTo(bx + 3, by + 8);
          ctx.fillStyle = '#ffffff';
          ctx.fill();
          ctx.stroke();

          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          if (em.emote === 'heart') {
            ctx.fillStyle = '#e11d48';
            ctx.beginPath();
            ctx.arc(bx - 2.5, by - 2, 2.5, 0, Math.PI * 2);
            ctx.arc(bx + 2.5, by - 2, 2.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(bx - 5, by - 1);
            ctx.lineTo(bx, by + 4);
            ctx.lineTo(bx + 5, by - 1);
            ctx.fill();
          } else if (em.emote === 'sweat') {
            ctx.fillStyle = '#0284c7';
            ctx.beginPath();
            ctx.moveTo(bx, by - 6);
            ctx.lineTo(bx + 4, by + 1);
            ctx.arc(bx, by + 1, 4, 0, Math.PI, false);
            ctx.closePath();
            ctx.fill();
          } else {
            ctx.fillStyle = em.emote === '!' ? '#dc2626' : '#0f172a';
            ctx.font = 'bold 12px monospace';
            ctx.fillText(em.emote, bx, by - 0.5);
          }
          ctx.restore();
        }
      });

      // 5. DUNGEON & FOREST PROLOGUE ATMOSPHERIC LIGHTING
      if (mapId === 'FOREST_PROLOGUE') {
        const screenW = viewW * TILE_SIZE;
        const screenH = viewH * TILE_SIZE;

        ctx.fillStyle = 'rgba(6, 78, 59, 0.08)';
        ctx.fillRect(0, 0, screenW, screenH);

        for (let i = 0; i < 16; i++) {
          const seed = (i * 997 + Math.floor(timestamp * 0.02)) % 1000;
          const lx = ((i * 67 + seed * 1.2 + Math.sin(timestamp * 0.0015 + i) * 25) % screenW);
          const ly = ((timestamp * 0.03 + i * 53) % screenH);
          const leafW = (i % 3) + 2.5;
          const leafH = (i % 2) + 1.8;
          ctx.fillStyle = i % 2 === 0 ? 'rgba(74, 222, 128, 0.4)' : 'rgba(250, 204, 21, 0.35)';
          ctx.beginPath();
          ctx.ellipse(lx, ly, leafW, leafH, timestamp * 0.002 + i, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (mapId.startsWith('DUNGEON_')) {
        const screenW = viewW * TILE_SIZE;
        const screenH = viewH * TILE_SIZE;
        const leadPos = visualPositionsRef.current[0] || { x: cameraX, y: cameraY };
        const leadScreenX = (leadPos.x - cameraX) * TILE_SIZE + TILE_SIZE / 2;
        const leadScreenY = (leadPos.y - cameraY) * TILE_SIZE + TILE_SIZE / 2;

        if (mapId.startsWith('DUNGEON_FOGO')) {
          // Volcanic heat ambience & floating embers
          const heatFlicker = Math.sin(timestamp * 0.004) * 0.03 + 0.09;
          ctx.fillStyle = `rgba(234, 88, 12, ${heatFlicker})`;
          ctx.fillRect(0, 0, screenW, screenH);

          // Fiery embers rising
          for (let i = 0; i < 18; i++) {
            const seed = (i * 997 + Math.floor(timestamp * 0.04)) % 1000;
            const px = ((i * 59 + seed * 1.3) % screenW);
            const py = (screenH - ((timestamp * 0.06 + i * 47) % screenH));
            const size = (i % 3) + 1.5;
            ctx.fillStyle = i % 2 === 0 ? '#f97316' : '#fef08a';
            ctx.fillRect(px, py, size, size);
          }
        } else if (mapId.startsWith('DUNGEON_AGUA')) {
          // Submerged aquatic caustic glow & bubbles
          ctx.fillStyle = 'rgba(6, 182, 212, 0.08)';
          ctx.fillRect(0, 0, screenW, screenH);

          // Rising bubbles
          for (let i = 0; i < 16; i++) {
            const bx = ((i * 73 + timestamp * 0.015) % screenW);
            const by = (screenH - ((timestamp * 0.045 + i * 53) % screenH));
            const bRad = (i % 3) + 1.5;
            ctx.strokeStyle = 'rgba(153, 246, 228, 0.6)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(bx + Math.sin(timestamp * 0.003 + i) * 8, by, bRad, 0, Math.PI * 2);
            ctx.stroke();
          }
        } else if (mapId.startsWith('DUNGEON_AR')) {
          // Celestial wind mist & floating breeze wisps
          ctx.fillStyle = 'rgba(56, 189, 248, 0.06)';
          ctx.fillRect(0, 0, screenW, screenH);

          // Drifting celestial mist streaks
          for (let i = 0; i < 10; i++) {
            const mx = ((i * 110 + timestamp * 0.07) % (screenW + 120)) - 60;
            const my = (i * 75 + Math.sin(timestamp * 0.002 + i) * 20) % screenH;
            ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
            ctx.beginPath();
            ctx.ellipse(mx, my, 28 + (i % 4) * 8, 4 + (i % 2) * 2, 0.1, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (mapId.startsWith('DUNGEON_FINAL')) {
          // Apocalyptic void chaos energy
          const voidPulse = Math.sin(timestamp * 0.003) * 0.04 + 0.10;
          ctx.fillStyle = `rgba(147, 51, 234, ${voidPulse})`;
          ctx.fillRect(0, 0, screenW, screenH);

          // Chaotic purple & crimson void motes
          for (let i = 0; i < 20; i++) {
            const vx = (i * 53 + Math.sin(timestamp * 0.005 + i) * 40) % screenW;
            const vy = (i * 41 + Math.cos(timestamp * 0.004 + i) * 40) % screenH;
            ctx.fillStyle = i % 2 === 0 ? 'rgba(192, 132, 252, 0.7)' : 'rgba(239, 68, 68, 0.6)';
            ctx.fillRect(vx, vy, 2.5, 2.5);
          }
        } else if (mapId === 'SECRET_RIFT') {
          // Anomalous reality distortion & chromatic scan wisps
          const riftPulse = Math.sin(timestamp * 0.004) * 0.03 + 0.07;
          ctx.fillStyle = `rgba(168, 85, 247, ${riftPulse})`;
          ctx.fillRect(0, 0, screenW, screenH);

          for (let i = 0; i < 4; i++) {
            const gy = (i * 85 + Math.sin(timestamp * 0.003 + i) * 30 + timestamp * 0.02) % screenH;
            ctx.fillStyle = i % 2 === 0 ? 'rgba(34, 211, 238, 0.12)' : 'rgba(232, 121, 249, 0.10)';
            ctx.fillRect(0, gy, screenW, 1.5);
          }

          for (let i = 0; i < 22; i++) {
            const rx = (i * 47 + Math.sin(timestamp * 0.004 + i * 2) * 35) % screenW;
            const ry = (i * 37 + Math.cos(timestamp * 0.003 + i * 3) * 35) % screenH;
            ctx.fillStyle = i % 3 === 0
              ? 'rgba(34, 211, 238, 0.75)'
              : i % 3 === 1
              ? 'rgba(232, 121, 249, 0.75)'
              : 'rgba(244, 114, 182, 0.65)';
            ctx.fillRect(rx, ry, 2, 2);
          }
        } else if (mapId.startsWith('DUNGEON_TERRA')) {
          // Earth sanctuary emerald spore motes
          ctx.fillStyle = 'rgba(34, 197, 94, 0.06)';
          ctx.fillRect(0, 0, screenW, screenH);

          ctx.fillStyle = 'rgba(74, 222, 128, 0.55)';
          for (let i = 0; i < 15; i++) {
            const sx = (i * 67 + Math.sin(timestamp * 0.002 + i) * 30) % screenW;
            const sy = (screenH - ((timestamp * 0.025 + i * 59) % screenH));
            ctx.fillRect(Math.round(sx), Math.round(sy), 2, 2);
          }
        } else if (mapId.startsWith('DUNGEON_DESAFIO')) {
          // Golden arena glints
          ctx.fillStyle = 'rgba(245, 158, 11, 0.06)';
          ctx.fillRect(0, 0, screenW, screenH);

          for (let i = 0; i < 14; i++) {
            const gx = (i * 79 + Math.cos(timestamp * 0.003 + i) * 25) % screenW;
            const gy = (i * 61 + Math.sin(timestamp * 0.003 + i) * 25) % screenH;
            ctx.fillStyle = 'rgba(251, 191, 36, 0.65)';
            ctx.fillRect(gx, gy, 2, 2);
          }
        }
      }

      // Ruined Gaia ash overlay when Chaos destroys Gaia during climax
      if (
        (mapId === 'TOWN_GAIA' || mapId.startsWith('INTERIOR_GAIA')) &&
        playerStoryFlagsRef.current?.['gaia_destroyed'] &&
        !playerStoryFlagsRef.current?.['boss_chaos_defeated']
      ) {
        const screenW = viewW * TILE_SIZE;
        const screenH = viewH * TILE_SIZE;
        ctx.fillStyle = 'rgba(28, 12, 16, 0.34)';
        ctx.fillRect(0, 0, screenW, screenH);
        for (let i = 0; i < 24; i++) {
          const ax = (i * 57 + Math.sin(timestamp * 0.002 + i) * 28) % screenW;
          const ay = (timestamp * 0.04 + i * 39) % screenH;
          ctx.fillStyle = i % 3 === 0 ? 'rgba(249, 115, 22, 0.55)' : 'rgba(148, 163, 184, 0.65)';
          ctx.fillRect(ax, ay, 2.5, 2.5);
        }
      }

      // Overworld wind breeze streaks + Birds perched in trees that startle & fly away when approached
      if (mapId === 'OVERWORLD' || mapId === 'FOREST_PROLOGUE' || mapId.startsWith('TOWN_')) {
        const screenW = viewW * TILE_SIZE;
        const screenH = viewH * TILE_SIZE;
        const amb = overworldAmbientRef.current;

        if (!amb.initialized || amb.lastMapId !== mapId) {
          amb.initialized = true;
          amb.lastMapId = mapId;
          amb.lastTick = timestamp;
          amb.treeBirds.clear();
          amb.gusts = Array.from({ length: 6 }, (_, idx) => ({
            x: (idx * 180) % Math.max(300, screenW),
            y: (idx * 115 + 40) % Math.max(200, screenH),
            len: 26 + (idx % 3) * 14,
            speed: 95 + (idx % 3) * 28,
            alpha: 0.13 + (idx % 2) * 0.06,
            phase: idx * 1.4,
          }));
        }

        const dtSec = Math.min(0.05, Math.max(0.001, (timestamp - amb.lastTick) / 1000));
        amb.lastTick = timestamp;

        const leadPos = visualPositionsRef.current[0] || { x: playerPosRef.current.x, y: playerPosRef.current.y };

        // Scan visible tree tiles ('T') to register perched birds
        const minTX = Math.max(0, startX - 2);
        const maxTX = Math.min(mapW - 1, Math.ceil(cameraX + viewW + 2));
        const minTY = Math.max(0, startY - 2);
        const maxTY = Math.min(mapH - 1, Math.ceil(cameraY + viewH + 2));
        const birdPalettes = [
          { color: '#60a5fa', belly: '#e0f2fe' },
          { color: '#f59e0b', belly: '#fef3c7' },
          { color: '#f8fafc', belly: '#cbd5e1' },
          { color: '#ef4444', belly: '#fee2e2' },
        ];

        for (let ty = minTY; ty <= maxTY; ty++) {
          for (let tx = minTX; tx <= maxTX; tx++) {
            if (currentMap[ty]?.[tx] !== 'T') continue;
            const tileKey = `${mapId}_${tx}_${ty}`;
            if (!amb.treeBirds.has(tileKey)) {
              const th = ((tx * 73856093) ^ (ty * 19349663)) >>> 0;
              // ~16% of tree tiles host 1 or 2 perched songbirds
              if (th % 6 === 0) {
                const count = ((th >> 3) % 2) + 1;
                const birdsForTree: TreeBird[] = [];
                for (let bi = 0; bi < count; bi++) {
                  const pal = birdPalettes[(th + bi) % birdPalettes.length];
                  const offX = bi === 0 ? 0.34 + ((th >> 4) % 20) * 0.01 : 0.62 + ((th >> 6) % 15) * 0.01;
                  const offY = bi === 0 ? 0.30 + ((th >> 5) % 14) * 0.01 : 0.44 + ((th >> 7) % 14) * 0.01;
                  birdsForTree.push({
                    key: `${tileKey}_${bi}`,
                    homeTileX: tx,
                    homeTileY: ty,
                    wx: tx + offX,
                    wy: ty + offY,
                    vx: 0,
                    vy: 0,
                    altitude: 0,
                    vz: 0,
                    state: 'perched',
                    startleTime: 0,
                    respawnAt: 0,
                    wingOffset: (th % 17) * 0.4 + bi * 1.3,
                    color: pal.color,
                    belly: pal.belly,
                  });
                }
                amb.treeBirds.set(tileKey, birdsForTree);
              } else {
                amb.treeBirds.set(tileKey, []);
              }
            }
          }
        }

        // Update & draw tree birds (only perched inside trees or startled flying out)
        ctx.save();
        amb.treeBirds.forEach((birds, key) => {
          if (birds.length === 0) return;
          const first = birds[0];
          const distTiles = Math.hypot(leadPos.x - first.homeTileX, leadPos.y - first.homeTileY);

          // Prune far off-screen away birds to keep map light
          if (distTiles > 26 && first.state === 'away') {
            amb.treeBirds.delete(key);
            return;
          }

          birds.forEach((b, idx) => {
            if (b.state === 'perched') {
              if (distTiles <= 3.15) {
                b.state = 'flying';
                b.startleTime = timestamp;
                const awayDx = (b.homeTileX + 0.5) - leadPos.x;
                const awayDy = (b.homeTileY + 0.5) - leadPos.y;
                const baseAngle = (awayDx === 0 && awayDy === 0)
                  ? (-Math.PI * 0.35 + idx * 0.6)
                  : Math.atan2(awayDy, awayDx) + (idx === 0 ? -0.35 : 0.4);
                const speed = 2.6 + (idx * 0.35);
                b.vx = Math.cos(baseAngle) * speed;
                b.vy = Math.sin(baseAngle) * speed - 0.85;
                b.vz = 28 + idx * 5;
                b.altitude = 2;
              }
            } else if (b.state === 'flying') {
              b.wx += b.vx * dtSec;
              b.wy += b.vy * dtSec;
              b.altitude += b.vz * dtSec;
              b.vz = Math.max(8, b.vz - 5 * dtSec);
              const flightElapsed = timestamp - b.startleTime;
              if (flightElapsed >= 2300) {
                b.state = 'away';
                b.respawnAt = timestamp + 16000;
              }
            } else if (b.state === 'away') {
              if (timestamp >= b.respawnAt && distTiles > 6.5) {
                const th = ((b.homeTileX * 73856093) ^ (b.homeTileY * 19349663)) >>> 0;
                const offX = idx === 0 ? 0.34 + ((th >> 4) % 20) * 0.01 : 0.62 + ((th >> 6) % 15) * 0.01;
                const offY = idx === 0 ? 0.30 + ((th >> 5) % 14) * 0.01 : 0.44 + ((th >> 7) % 14) * 0.01;
                b.wx = b.homeTileX + offX;
                b.wy = b.homeTileY + offY;
                b.vx = 0;
                b.vy = 0;
                b.altitude = 0;
                b.vz = 0;
                b.state = 'perched';
              }
              return;
            }

            if (
              b.wx < cameraX - 2 ||
              b.wx > cameraX + viewW + 2 ||
              b.wy < cameraY - 2 ||
              b.wy > cameraY + viewH + 2
            ) {
              return;
            }

            const sx = (b.wx - cameraX) * TILE_SIZE;
            const sy = (b.wy - cameraY) * TILE_SIZE;

            if (b.state === 'perched') {
              // Tiny perched songbird resting/hopping subtly inside tree canopy
              const hopPhase = Math.sin(timestamp * 0.005 + b.wingOffset);
              const hop = hopPhase > 0.88 ? -1.5 : 0;
              const bx = Math.round(sx);
              const by = Math.round(sy + hop);
              ctx.fillStyle = '#090d16';
              ctx.fillRect(bx - 3, by - 2, 6, 4);
              ctx.fillStyle = b.color;
              ctx.fillRect(bx - 2, by - 1, 4, 3);
              ctx.fillStyle = b.belly;
              ctx.fillRect(bx - 1, by, 2, 1.5);
              // Tiny gold beak
              ctx.fillStyle = '#facc15';
              ctx.fillRect(bx + 2, by - 1, 1.5, 1.2);
            } else if (b.state === 'flying') {
              const flightElapsed = timestamp - b.startleTime;
              const fade = flightElapsed > 1650 ? Math.max(0, 1 - (flightElapsed - 1650) / 650) : 1;
              const bx = Math.round(sx);
              const by = Math.round(sy - b.altitude);
              const flap = Math.sin(timestamp * 0.025 + b.wingOffset);

              ctx.save();
              ctx.globalAlpha = fade;
              // Ground shadow directly beneath flying bird
              ctx.fillStyle = 'rgba(2, 6, 23, 0.28)';
              ctx.beginPath();
              ctx.ellipse(bx, Math.round(sy + 4), 3.5, 1.4, 0, 0, Math.PI * 2);
              ctx.fill();

              // Flapping wings
              const wingY = by - flap * 3.8;
              ctx.strokeStyle = '#090d16';
              ctx.lineWidth = 2.4;
              ctx.beginPath();
              ctx.moveTo(bx - 4.5, wingY);
              ctx.lineTo(bx, by + 1);
              ctx.lineTo(bx + 4.5, wingY);
              ctx.stroke();

              ctx.strokeStyle = b.color;
              ctx.lineWidth = 1.4;
              ctx.beginPath();
              ctx.moveTo(bx - 4, wingY);
              ctx.lineTo(bx, by + 1);
              ctx.lineTo(bx + 4, wingY);
              ctx.stroke();

              // Small bird body dot
              ctx.fillStyle = b.belly;
              ctx.fillRect(bx - 1, by - 1, 2, 2);
              ctx.restore();
            }
          });
        });
        ctx.restore();

        // Wind breeze streaks on OVERWORLD & FOREST_PROLOGUE
        if (mapId === 'OVERWORLD' || mapId === 'FOREST_PROLOGUE') {
          ctx.save();
          ctx.lineCap = 'round';
          amb.gusts.forEach(gust => {
            gust.x += gust.speed * dtSec;
            if (gust.x - gust.len > screenW + 40) {
              gust.x = -gust.len - 20;
              gust.y = (gust.y + 83) % screenH;
            }
            const waveY = Math.sin(timestamp * 0.003 + gust.phase) * 3;
            ctx.strokeStyle = `rgba(240, 249, 255, ${gust.alpha})`;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(gust.x, gust.y + waveY);
            ctx.quadraticCurveTo(
              gust.x + gust.len * 0.5,
              gust.y - waveY * 0.8 - 2,
              gust.x + gust.len,
              gust.y + waveY * 0.6
            );
            ctx.stroke();
          });
          ctx.restore();
        }
      }

      ctx.restore(); // Restore zoom scale

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animationFrameId);
  }, [mapId]);

  const zoneLabel = useMemo(() => {
    if (mapId === 'FOREST_PROLOGUE') return 'FLORESTA DO PRELÚDIO';
    if (mapId === 'OVERWORLD') return 'MAPA DE ELDORIA';
    if (mapId.startsWith('TOWN_CORNELIA')) return 'REINO DE CORNÉLIA';
    if (mapId.startsWith('TOWN_PRAVOCA')) return 'PORTO DE PRAVOCA';
    if (mapId.startsWith('TOWN_GAIA')) {
      return player.storyFlags?.['gaia_destroyed'] && !player.storyFlags?.['boss_chaos_defeated']
        ? 'GAIA - DESTRUÍDA PELO CAOS'
        : 'ALDEIA DE GAIA';
    }
    if (mapId === 'INTERIOR_CORNELIA_CASTLE') return 'CASTELO DE CORNÉLIA';
    if (mapId.startsWith('INTERIOR_')) return 'ESTABELECIMENTO';
    if (mapId.startsWith('DUNGEON_PRELUDIO')) return 'CAVERNA DO PRELÚDIO';
    if (mapId.startsWith('DUNGEON_PASSAGEM')) return 'CAVERNA DOS RENEGADOS';
    if (mapId === 'DUNGEON_DESAFIO_1') return 'COLISEU DOS DESAFIOS';
    if (mapId.startsWith('DUNGEON_DESAFIO')) return 'PRISÃO SECRETA';
    if (mapId.startsWith('DUNGEON_TERRA')) return 'SANTUÁRIO TERRA';
    if (mapId.startsWith('DUNGEON_FOGO')) return 'MONTE GULG';
    if (mapId.startsWith('DUNGEON_AGUA')) return 'SANTUÁRIO ÁGUA';
    if (mapId.startsWith('DUNGEON_AR')) return 'TORRE DA MIRAGEM';
    if (mapId === 'DUNGEON_FINAL_5') return 'TRONO DO CAOS';
    if (mapId.startsWith('DUNGEON_FINAL')) return 'TEMPLO DO CAOS';
    if (mapId === 'SECRET_RIFT') return 'FENDA DIMENSIONAL';
    return 'ELDORIA';
  }, [mapId, player.storyFlags]);

  const setVirtualDpadDir = (dir: FacingDir | null) => {
    heldKeysRef.current.delete('arrowup');
    heldKeysRef.current.delete('arrowdown');
    heldKeysRef.current.delete('arrowleft');
    heldKeysRef.current.delete('arrowright');
    setActiveDpadDir(dir);
    if (dir === null) return;
    lastActiveTimeRef.current = performance.now();
    tapPathRef.current = [];
    pendingTapInteractRef.current = null;
    if (dir === 1) heldKeysRef.current.add('arrowup');
    else if (dir === 0) heldKeysRef.current.add('arrowdown');
    else if (dir === 2) heldKeysRef.current.add('arrowleft');
    else if (dir === 3) heldKeysRef.current.add('arrowright');
  };

  const handleDpadPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (isMenuOpenRef.current || isCutsceneActiveRef.current || !canMoveRef.current) {
      setVirtualDpadDir(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    if (Math.hypot(dx, dy) < 12) {
      setVirtualDpadDir(null);
      return;
    }
    if (Math.abs(dx) > Math.abs(dy)) {
      setVirtualDpadDir(dx > 0 ? 3 : 2);
    } else {
      setVirtualDpadDir(dy > 0 ? 0 : 1);
    }
  };

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 bg-[#020617] overflow-hidden select-none touch-none-select"
      style={{
        perspective: isTilted ? '950px' : 'none',
        perspectiveOrigin: '50% 65%',
      }}
    >
      {/* 3D Mode 7 Tilted World Map Container */}
      <div
        className="w-full h-full origin-[50%_65%] transition-transform duration-500 ease-out"
        style={{
          transform: isTilted ? 'rotateX(22deg) scale(1.18)' : 'none',
          transformStyle: isTilted ? 'preserve-3d' : 'flat',
        }}
      >
        <canvas
          ref={canvasRef}
          width={1280}
          height={720}
          onPointerDown={handleCanvasPointerDown}
          className={`block w-full h-full ${isMobile ? '' : 'object-cover'}`}
          style={{
            imageRendering: 'pixelated',
          }}
        />
      </div>

      {/* HUD Elements (Hidden during active cutscenes/dialogues) */}
      {!isCutsceneActive && (
        <>
          {isMobile ? (
            <>
              {/* COMPACT MOBILE TOP HUD */}
              <div className="absolute top-0 inset-x-0 z-20 flex items-center justify-between px-2.5 py-2 safe-pt pointer-events-none">
                <div className="pointer-events-auto bg-slate-950/90 border-2 border-slate-400/80 rounded-lg px-3 py-1.5 shadow-lg max-w-[50vw] flex items-center gap-2 min-h-[44px]">
                  <span className="text-[22px] leading-[18px] font-mono font-black text-cyan-300 uppercase tracking-wider truncate">
                    {zoneLabel}
                  </span>
                </div>

                <div className="pointer-events-auto flex items-center gap-2">
                  <button
                    id="toggle_map_tilt_btn"
                    onClick={() => setIsTilted(prev => !prev)}
                    className={`min-h-[44px] min-w-[48px] px-3 rounded-lg text-[24px] leading-[18px] font-mono font-black border-2 shadow-lg transition-all active:scale-95 cursor-pointer ${
                      isTilted
                        ? 'bg-blue-600 text-white border-blue-300'
                        : 'bg-slate-900/90 text-slate-200 border-slate-400'
                    }`}
                    title="Alternar Inclinação 3D do Mapa"
                  >
                    {isTilted ? '3D' : '2D'}
                  </button>

                  <button
                    id="hud_open_menu_btn"
                    onClick={onToggleMenu}
                    className="min-h-[44px] px-4 bg-gradient-to-b from-blue-700 via-blue-900 to-[#050b33] text-white font-mono font-black text-[24px] leading-[18px] rounded-lg border-2 border-[#d8d8d8] shadow-lg cursor-pointer active:scale-95 uppercase tracking-wider"
                  >
                    MENU
                  </button>
                </div>
              </div>

              {/* BOTTOM LEFT: VIRTUAL D-PAD WITH TOUCH SLIDING */}
              <div
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  handleDpadPointer(e);
                }}
                onPointerMove={(e) => {
                  if (e.buttons > 0 || e.pointerType === 'touch') {
                    handleDpadPointer(e);
                  }
                }}
                onPointerUp={() => setVirtualDpadDir(null)}
                onPointerCancel={() => setVirtualDpadDir(null)}
                className="absolute bottom-3 left-3 z-20 w-[154px] h-[154px] grid grid-cols-3 grid-rows-3 gap-1 p-1 rounded-2xl bg-slate-950/60 border border-slate-500/50 backdrop-blur-xs safe-pb touch-none-select"
              >
                <div />
                <div className={`min-h-[46px] rounded-xl border flex items-center justify-center font-black text-xl transition-colors ${activeDpadDir === 1 ? 'bg-cyan-400 text-slate-950 border-white' : 'bg-slate-900/85 text-white border-slate-400/60'}`}>▲</div>
                <div />
                <div className={`min-h-[46px] rounded-xl border flex items-center justify-center font-black text-xl transition-colors ${activeDpadDir === 2 ? 'bg-cyan-400 text-slate-950 border-white' : 'bg-slate-900/85 text-white border-slate-400/60'}`}>◀</div>
                <div className="rounded-full bg-slate-800/80 border border-slate-600/60 m-2" />
                <div className={`min-h-[46px] rounded-xl border flex items-center justify-center font-black text-xl transition-colors ${activeDpadDir === 3 ? 'bg-cyan-400 text-slate-950 border-white' : 'bg-slate-900/85 text-white border-slate-400/60'}`}>▶</div>
                <div />
                <div className={`min-h-[46px] rounded-xl border flex items-center justify-center font-black text-xl transition-colors ${activeDpadDir === 0 ? 'bg-cyan-400 text-slate-950 border-white' : 'bg-slate-900/85 text-white border-slate-400/60'}`}>▼</div>
                <div />
              </div>

              {/* BOTTOM RIGHT: PRIMARY CONTEXTUAL ACTION BUTTON */}
              <div className="absolute bottom-4 right-3 z-20 flex flex-col items-end gap-2 safe-pb">
                {adjacentInteractable && (
                  <div className="bg-slate-950/90 border-2 border-yellow-400/80 px-3 py-1.5 rounded-lg text-[20px] leading-[16px] font-mono font-black text-yellow-300 uppercase max-w-[52vw] truncate shadow-lg">
                    {adjacentInteractable.label}
                  </div>
                )}
                <button
                  id="mobile_interact_btn"
                  onClick={() => triggerInteract()}
                  className={`min-h-[58px] min-w-[100px] px-5 rounded-2xl border-2 font-mono font-black text-[26px] leading-[20px] uppercase tracking-wider shadow-xl transition-all active:scale-95 cursor-pointer ${
                    adjacentInteractable
                      ? 'bg-gradient-to-b from-amber-400 to-amber-600 text-slate-950 border-white shadow-[0_0_20px_rgba(251,191,36,0.65)]'
                      : 'bg-slate-900/90 text-slate-100 border-slate-400/80'
                  }`}
                >
                  AÇÃO
                </button>
              </div>
            </>
          ) : (
            /* PC HUD: TOP RIGHT Tilt Toggle & Menu Button */
            <div className="absolute top-4 right-4 flex items-center gap-2.5 z-20">
              <button
                id="toggle_map_tilt_btn"
                onClick={() => setIsTilted(prev => !prev)}
                className={`px-3 py-2 rounded-xl text-xs md:text-sm font-black border flex items-center gap-1.5 shadow-lg transition-all active:scale-95 ${
                  isTilted 
                    ? 'bg-blue-600 text-white border-blue-300 shadow-blue-500/40' 
                    : 'bg-slate-800 text-slate-300 border-slate-600 hover:text-white'
                }`}
                title="Alternar Inclinação 3D do Mapa"
              >
                <span>{isTilted ? '3D' : '2D'}</span>
              </button>

              <button
                id="hud_open_menu_btn"
                onClick={onToggleMenu}
                className="px-4 py-2 bg-gradient-to-b from-blue-700 via-blue-900 to-[#050b33] hover:from-blue-600 hover:to-blue-800 text-white font-black text-sm md:text-base rounded-xl border-2 border-[#d8d8d8] shadow-[inset_0_0_0_1px_#000028,0_4px_12px_rgba(0,0,0,0.8)] flex items-center gap-2 cursor-pointer transition-all active:scale-95 uppercase tracking-wider select-none hover:shadow-[0_0_15px_rgba(56,189,248,0.5)]"
                title="Abrir Menu do Jogo - Tecla M"
              >
                <span className="drop-shadow-[1px_1px_0_#000]">MENU - M</span>
              </button>
            </div>
          )}

          {/* DEBUFF ALERT HUD ON WORLD MAP / DUNGEONS (MOBILE ONLY) */}
          {afflictedPartyMembers.length > 0 && isMobile && (
            <button
              id="hud_debuff_alert_mobile"
              onClick={onToggleMenu}
              className="absolute top-14 left-2.5 z-20 max-w-[66vw] px-2.5 py-1.5 rounded-lg border-2 border-amber-300/90 shadow-lg flex items-center gap-2 flex-wrap text-left cursor-pointer active:scale-95 font-mono uppercase"
              style={{
                background: 'linear-gradient(to bottom, #1e3a8a 0%, #020617 100%)',
              }}
              title="Abrir Menu para curar debuffs"
            >
              <span className="text-[16px] leading-[14px] font-black text-amber-300">DEBUFF:</span>
              {afflictedPartyMembers.slice(0, 2).map(member => (
                <span key={`mob_hud_debuff_${member.id}`} className="inline-flex items-center gap-1 text-[16px] leading-[14px] font-bold text-white">
                  <span className="truncate max-w-[70px]">{member.name}</span>
                  {member.debuffs.map(d => (
                    <FF6StatusIcon key={`mob_ic_${member.id}_${d.type}`} type={d.type as StatusEffectType} size={13} />
                  ))}
                </span>
              ))}
              <span className="text-[15px] leading-[13px] text-emerald-300 font-black">CURAR</span>
            </button>
          )}

          {/* OVERLAY MINIMAP - No Mapa Mundi apos receber o Mapa do Rei */}
          {mapId === 'OVERWORLD' && !!player.storyFlags?.['map_unlocked'] && (
            <MinimapOverlay
              mapId={mapId}
              playerPos={{ x: player.x, y: player.y }}
              enemies={enemies}
              artifacts={artifacts}
              openedChests={player.openedChests || []}
              isMenuOpen={isMenuOpen}
            />
          )}
        </>
      )}
    </div>
  );
};

// ==========================================
// COZY IDLE LUNCH PICNIC & CAMPFIRE PROP
// ==========================================
function drawIdleLunchCampfire(
  ctx: CanvasRenderingContext2D,
  screenX: number,
  screenY: number,
  timestamp: number,
  progress: number
) {
  ctx.save();
  ctx.globalAlpha = Math.min(1, Math.max(0, progress));
  const x = Math.round(screenX);
  const y = Math.round(screenY);

  const fireFlicker = Math.sin(timestamp * 0.015) * 1.5;

  // Soft warm ambient glow around campfire
  const glow = getCampfireGlowCanvas();
  if (glow) {
    const flicker = 0.85 + (fireFlicker / 1.5) * 0.15;
    ctx.save();
    ctx.globalAlpha = flicker * Math.min(1, Math.max(0, progress));
    const gSize = glow.width;
    ctx.drawImage(glow, x - gSize * 0.5, y - 2 - gSize * 0.5);
    ctx.restore();
  }

  // Compact checkered picnic cloth slightly left/front
  ctx.fillStyle = '#090d16';
  ctx.fillRect(x - 16, y - 5, 32, 13);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(x - 15, y - 4, 30, 11);
  ctx.fillStyle = '#dc2626';
  for (let cy = 0; cy < 3; cy++) {
    for (let cx = 0; cx < 7; cx++) {
      if ((cx + cy) % 2 === 0) {
        ctx.fillRect(x - 14 + cx * 4, y - 3 + cy * 3.5, 3.5, 3);
      }
    }
  }

  // Bread loaf & small plates on cloth
  ctx.fillStyle = '#090d16';
  ctx.fillRect(x - 13, y - 1, 7, 5);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(x - 12, y, 5, 3);
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(x - 11, y, 2, 2);

  ctx.fillStyle = '#090d16';
  ctx.fillRect(x + 7, y, 6, 4);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(x + 8, y + 1, 4, 2);

  // Stone campfire & warm stew pot in center
  const stones = [
    [-5, 2], [-2, 4], [2, 4], [5, 2], [-4, -1], [4, -1]
  ];
  stones.forEach(([sx, sy]) => {
    ctx.fillStyle = '#090d16';
    ctx.fillRect(x + sx - 1.5, y + sy - 1.5, 4, 3.5);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(x + sx - 1, y + sy - 1, 3, 2.5);
  });

  // Animated fire & stew pot
  ctx.fillStyle = '#ea580c';
  ctx.fillRect(x - 3, y - 2, 6, 4);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x - 2, y - 3 - Math.round(Math.abs(fireFlicker) * 0.6), 4, 3);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(x - 1, y - 2, 2, 2);

  // Iron pot over fire
  ctx.fillStyle = '#090d16';
  ctx.fillRect(x - 4, y - 9, 8, 6);
  ctx.fillStyle = '#334155';
  ctx.fillRect(x - 3, y - 8, 6, 4);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x - 2, y - 8, 4, 1.5);

  // Gentle rising steam wisps
  for (let s = 0; s < 2; s++) {
    const phase = ((timestamp * 0.002 + s * 0.5) % 1);
    const sy = y - 10 - phase * 9;
    const sx = x - 1 + s * 2 + Math.sin(timestamp * 0.006 + s * 2) * 1.5;
    ctx.fillStyle = `rgba(248, 250, 252, ${(1 - phase) * 0.55})`;
    ctx.fillRect(Math.round(sx), Math.round(sy), 2, 2);
  }

  ctx.restore();
}

// ==========================================
// DETAILED PARTY HERO SPRITE DRAWING ENGINE
// ==========================================
export function drawPartyHero(
  ctx: CanvasRenderingContext2D,
  hero: Hero,
  screenX: number,
  screenY: number,
  facingDir: FacingDir,
  walkPhase: number,
  isMoving: boolean,
  slotIndex: number,
  idleState?: HeroIdleRenderState,
  debuffState?: HeroDebuffRenderState
) {
  ctx.save();

  const debuffsList = debuffState?.debuffs || filterFieldPersistentDebuffs(hero.debuffs).map(d => d.type);
  const debuffSet = new Set(debuffsList);
  const isPoisoned = debuffSet.has('poison');
  const isBlind = debuffSet.has('blind');
  const isFrozen = debuffSet.has('freeze') || debuffState?.freezeRole === 'frozen';
  const isBurned = debuffSet.has('burn');
  const isSilenced = debuffSet.has('silence');
  const isSlowed = debuffSet.has('slow');
  const isPushing = debuffState?.freezeRole === 'pusher' && !isFrozen;

  const heroClass = hero.heroClass || 'Cavalheiro';
  const hasDebuffsOrPush = debuffSet.size > 0 || isPushing;
  const idleMode: HeroIdleMode = !isMoving && !hasDebuffsOrPush ? (idleState?.mode || 'none') : 'none';
  const auraAlpha = !isMoving && !hasDebuffsOrPush ? (idleState?.auraAlpha || 0) : 0;
  const idleTimeMs = idleState?.idleTimeMs || 0;
  const isSeated = idleMode === 'lunch' || idleMode === 'sit_observe';

  const maxHp = hero.stats?.maxHp || 0;
  const curHp = hero.stats?.hp ?? maxHp;
  const isLowHp = maxHp > 0 && curHp > 0 && curHp <= maxHp * 0.25;

  const nowMs = Date.now();
  const dangerPulse = isLowHp ? 0.5 + 0.5 * Math.sin(nowMs * 0.0085 + slotIndex * 1.1) : 0;

  // Frozen hero has zero walk/idle limb animation; only stiff vibration when pushed
  const limbMoving = isFrozen ? false : isMoving;
  const effectiveWalkPhase = isSlowed ? (walkPhase * 0.6) % 1 : walkPhase;

  const idleBreath = !limbMoving && !isFrozen
    ? (idleMode === 'wait'
      ? Math.sin(nowMs * 0.005 + slotIndex * 1.4) * 1.0
      : isLowHp
      ? Math.sin(nowMs * 0.005 + slotIndex * 1.4) * 1.0
      : Math.sin(nowMs * 0.0035 + slotIndex * 1.4) * 0.7)
    : 0;
  const bob = limbMoving
    ? Math.abs(Math.sin(effectiveWalkPhase * Math.PI * 2)) * (isSlowed ? 2.1 : 3.5)
    : idleBreath;
  const legSwing = limbMoving ? Math.sin(effectiveWalkPhase * Math.PI * 2) * (isSlowed ? 3.5 : 5) : 0;
  const footTap = idleMode === 'wait' && slotIndex === 0 ? Math.max(0, Math.sin(idleTimeMs * 0.011)) * 1.8 : 0;
  const sitDrop = isSeated ? 5 : 0;
  const tiredSlump = isLowHp && !limbMoving && !isSeated && !isFrozen && !isBurned ? 1 : 0;

  // Apply dizzy wobble & stagger for Poison, or stiff slide shake for Frozen
  const poisonTilt = isPoisoned && !isFrozen
    ? Math.sin(nowMs * 0.0055 + slotIndex * 1.3) * (limbMoving ? 0.16 : 0.09)
    : 0;
  const poisonSwayX = isPoisoned && !isFrozen
    ? Math.sin(nowMs * 0.0043 + slotIndex * 1.7) * (limbMoving ? 3.2 : 1.4)
    : 0;
  const frozenSlideX = isFrozen && isMoving ? Math.sin(nowMs * 0.045 + slotIndex) * 0.8 : 0;

  // Compute gentle glance offset for waiting & observing world poses
  let glanceOffsetX = 0;
  let effectiveFacingDir = facingDir;
  if (isPushing && debuffState?.pushDir !== undefined) {
    effectiveFacingDir = debuffState.pushDir;
  } else if (idleMode === 'wait') {
    const cycle = Math.floor(idleTimeMs / 1800) % 4;
    if (facingDir === 0) {
      if (cycle === 1) glanceOffsetX = -1.1;
      else if (cycle === 3) glanceOffsetX = 1.1;
    }
  } else if (idleMode === 'sit_observe') {
    const gazeWave = Math.sin(idleTimeMs * 0.0012);
    glanceOffsetX = gazeWave * 1.8;
    if (gazeWave < -0.78) effectiveFacingDir = 2;
    else if (gazeWave > 0.78) effectiveFacingDir = 3;
    else effectiveFacingDir = 0;
  } else if (isBlind && limbMoving) {
    glanceOffsetX = Math.sin(nowMs * 0.004 + slotIndex) * 1.2;
  }

  // Pusher leans slightly into the ice block
  const pushLeanX = isPushing
    ? (effectiveFacingDir === 3 ? 2 : effectiveFacingDir === 2 ? -2 : 0)
    : 0;
  const pushLeanY = isPushing
    ? (effectiveFacingDir === 0 ? 1.5 : effectiveFacingDir === 1 ? -1.5 : 0)
    : 0;

  const drawX = screenX + poisonSwayX + frozenSlideX + pushLeanX;
  const drawY = screenY + pushLeanY;

  // Ground oval shadow
  ctx.fillStyle = 'rgba(2, 6, 23, 0.48)';
  ctx.beginPath();
  ctx.ellipse(drawX, drawY + 3, isSeated ? 15.5 : 14.5, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Subtle warm orange ground glow when burning
  if (isBurned) {
    const firePulse = 0.5 + 0.5 * Math.sin(nowMs * 0.015 + slotIndex);
    ctx.save();
    ctx.fillStyle = `rgba(249, 115, 22, ${0.18 + firePulse * 0.14})`;
    ctx.beginPath();
    ctx.ellipse(drawX, drawY + 2.5, 16 + firePulse * 2, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Critical Low-HP red body danger aura & pulsing ring
  if (isLowHp && !isFrozen && !isBurned) {
    ctx.save();
    ctx.strokeStyle = `rgba(239, 68, 68, ${0.42 + dangerPulse * 0.36})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(drawX, drawY + 2.5, 13.5 + dangerPulse * 2.2, 5.2 + dangerPulse * 0.9, 0, 0, Math.PI * 2);
    ctx.stroke();

    const lowY = drawY - (isSeated ? 11 : 17);
    const lowCvs = getLowHpGlowCanvas();
    if (lowCvs) {
      ctx.save();
      ctx.globalAlpha = 0.65 + dangerPulse * 0.35;
      const sz = lowCvs.width;
      ctx.drawImage(lowCvs, drawX - sz * 0.5, lowY - sz * 0.5);
      ctx.restore();
    }
    ctx.restore();
  }

  // Subtle, restrained idle power aura
  if (auraAlpha > 0) {
    const auraColors = getHeroAuraColors(heroClass);
    const pulse = 0.5 + 0.5 * Math.sin(nowMs * 0.005 + slotIndex);
    ctx.save();
    ctx.strokeStyle = `rgba(${auraColors.ring}, ${(0.22 + pulse * 0.1) * auraAlpha})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(drawX, drawY + 2.5, 13 + pulse * 2, 5 + pulse * 0.8, 0, 0, Math.PI * 2);
    ctx.stroke();

    const auraY = drawY - (isSeated ? 11 : 16);
    const auraCvs = getHeroAuraCanvas(auraColors.glow, auraColors.ring);
    if (auraCvs) {
      ctx.save();
      ctx.globalAlpha = auraAlpha * (0.65 + pulse * 0.35);
      const sz = auraCvs.width;
      ctx.drawImage(auraCvs, drawX - sz * 0.5, auraY - sz * 0.5);
      ctx.restore();
    }

    for (let s = 0; s < 3; s++) {
      const pPhase = ((nowMs * 0.0011 + s * 0.34 + slotIndex * 0.19) % 1);
      const sx = drawX - 7 + s * 7 + Math.sin(nowMs * 0.004 + s * 2) * 2;
      const sy = drawY - 2 - pPhase * 24;
      ctx.globalAlpha = (1 - pPhase) * 0.42 * auraAlpha;
      ctx.fillStyle = auraColors.spark;
      ctx.fillRect(Math.round(sx), Math.round(sy), 1.5, 1.5);
    }
    ctx.restore();
  }

  // Subtle step dust puffs when walking (or frost scrape when frozen & pushed)
  if (isFrozen && isMoving) {
    ctx.fillStyle = 'rgba(186, 230, 253, 0.7)';
    const frostDir = effectiveFacingDir === 2 ? 1 : effectiveFacingDir === 3 ? -1 : 0;
    ctx.fillRect(Math.round(drawX - 6 + frostDir * 7), Math.round(drawY + 2), 4, 2);
    ctx.fillRect(Math.round(drawX + 3 + frostDir * 5), Math.round(drawY + 3), 3, 2);
  } else if (limbMoving && Math.abs(Math.sin(effectiveWalkPhase * Math.PI * 2)) > 0.72) {
    ctx.fillStyle = 'rgba(226, 232, 240, 0.45)';
    ctx.fillRect(Math.round(drawX - 8 + (legSwing > 0 ? -3 : 10)), Math.round(drawY + 1), 3, 2);
  }

  // Rotate sprite around feet center if poisoned dizzy wobble applies
  if (poisonTilt !== 0) {
    ctx.translate(drawX, drawY + 2);
    ctx.rotate(poisonTilt);
    ctx.translate(-drawX, -(drawY + 2));
  }

  const feetY = Math.round(drawY + 2 - bob + sitDrop);
  const x = Math.round(drawX);

  const isSide = effectiveFacingDir === 2 || effectiveFacingDir === 3;
  const flip = effectiveFacingDir === 2 ? -1 : 1;

  // SLOW DEBUBFF: Heavy Iron Ball & Chain attached to ankle (behind hero when facing Down/Side)
  const drawSlowBallAndChain = () => {
    if (!isSlowed) return;
    const dragDragBounce = limbMoving ? Math.abs(Math.sin(effectiveWalkPhase * Math.PI)) * 1.4 : 0;
    let ankleX = x - 5;
    let ankleY = feetY - 3;
    let ballX = x - 15;
    let ballY = feetY + 1 - dragDragBounce;

    if (isSide) {
      ankleX = x - flip * 2;
      ankleY = feetY - 3;
      ballX = x - flip * 14;
      ballY = feetY + 1 - dragDragBounce;
    } else if (effectiveFacingDir === 1) {
      ankleX = x + 5;
      ballX = x + 14;
      ballY = feetY + 2 - dragDragBounce;
    }

    ctx.save();
    // Ankle shackle ring
    ctx.fillStyle = '#090d16';
    ctx.fillRect(Math.round(ankleX - 3), Math.round(ankleY - 2), 6, 4);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(Math.round(ankleX - 2), Math.round(ankleY - 1), 4, 2);

    // Pixel chain links
    const links = 4;
    for (let li = 1; li < links; li++) {
      const t = li / links;
      const lx = ankleX + (ballX - ankleX) * t;
      const ly = ankleY + (ballY - ankleY) * t + Math.sin(t * Math.PI) * 1.8;
      ctx.fillStyle = '#090d16';
      ctx.fillRect(Math.round(lx - 1.5), Math.round(ly - 1.5), 3, 3);
      ctx.fillStyle = li % 2 === 0 ? '#94a3b8' : '#475569';
      ctx.fillRect(Math.round(lx - 1), Math.round(ly - 1), 2, 2);
    }

    // Shaded heavy round iron ball
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.arc(ballX, ballY, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(ballX, ballY, 4.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.arc(ballX - 1, ballY - 1, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(Math.round(ballX - 2), Math.round(ballY - 2.5), 1.5, 1.5);
    ctx.restore();
  };

  if (isSlowed && effectiveFacingDir !== 1) {
    drawSlowBallAndChain();
  }

  // 1. LEGS / SHADED BOOTS with 1px SNES outline (including full 2-leg side stride)
  const drawBoot = (
    bx: number,
    by: number,
    bw: number,
    bh: number,
    withCyanStrap = false,
    isBackLeg = false,
    sideDir: number = 0
  ) => {
    const isLifyeLike = heroClass === 'Lifye' || heroClass === 'Lifye Despertada';
    ctx.fillStyle = '#090d16';
    ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
    if (sideDir !== 0) {
      const toeX = sideDir > 0 ? bx + bw - 1 : bx - 2;
      ctx.fillRect(toeX, by + bh - 4, 3, 5);
    }

    ctx.fillStyle = isBackLeg
      ? (isLifyeLike ? '#090d16' : '#1e293b')
      : (isLifyeLike ? '#0f172a' : '#334155');
    ctx.fillRect(bx, by, bw, bh);

    ctx.fillStyle = isBackLeg ? '#090d16' : (isLifyeLike ? '#090d16' : '#1e293b');
    ctx.fillRect(bx, by + bh - 3, bw, 3);
    if (sideDir !== 0) {
      const toeX = sideDir > 0 ? bx + bw - 1 : bx - 1;
      ctx.fillRect(toeX, by + bh - 3, 2, 3);
    }

    ctx.fillStyle = isBackLeg
      ? (isLifyeLike ? '#1e293b' : '#334155')
      : (isLifyeLike ? '#334155' : '#64748b');
    ctx.fillRect(bx, by, bw - 1, 2);

    if (withCyanStrap && !isBackLeg) {
      ctx.fillStyle = '#475569';
      ctx.fillRect(bx, by - 2, bw, 3);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(bx + 1, by + 2, bw - 2, 1.2);
      ctx.fillRect(bx + 1, by + Math.max(3, bh - 4), bw - 2, 1.2);
      ctx.fillRect(bx + 2, by + 3, 1.5, 2);
    }
  };

  if (isSeated) {
    drawBoot(x - 10, feetY - 5, 8, 5, heroClass === 'Lifye');
    drawBoot(x + 2, feetY - 5, 8, 5, false);
  } else if (isSide) {
    const stride = limbMoving ? Math.sin(effectiveWalkPhase * Math.PI * 2) * (isSlowed ? 3.4 : 5.2) : 0;
    const frontLift = limbMoving ? Math.max(0, Math.sin(effectiveWalkPhase * Math.PI * 2)) * (isSlowed ? 1.2 : 2) : 0;
    const backLift = limbMoving ? Math.max(0, -Math.sin(effectiveWalkPhase * Math.PI * 2)) * (isSlowed ? 1.2 : 2) : 0;
    drawBoot(Math.round(x - 3 - stride * flip), Math.round(feetY - 10 - backLift), 6, 10, false, true, flip);
    drawBoot(Math.round(x - 3 + stride * flip), Math.round(feetY - 10 - frontLift - footTap), 7, 10, heroClass === 'Lifye', false, flip);
  } else {
    drawBoot(x - 8, Math.round(feetY - 10 + legSwing * 0.3), 6, 10, heroClass === 'Lifye');
    drawBoot(x + 2, Math.round(feetY - 10 - legSwing * 0.3 - footTap), 6, 10, false);
  }

  // Awakened Lifye cyan-blue hip armor fins
  if (heroClass === 'Lifye Despertada') {
    if (isSide && !isSeated) {
      ctx.fillStyle = '#090d16';
      ctx.fillRect(x - flip * 5 - 1, feetY - 13, 3, 5);
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(x - flip * 5 - 0.5, feetY - 12.5, 2, 4);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(x - flip * 5 - 0.5, feetY - 12.5, 2, 1.5);
    } else {
      ctx.fillStyle = '#090d16';
      ctx.fillRect(x - 10, feetY - (isSeated ? 10 : 13), 3, 5);
      ctx.fillRect(x + 7, feetY - (isSeated ? 10 : 13), 3, 5);
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(x - 9.5, feetY - (isSeated ? 9.5 : 12.5), 2, 4);
      ctx.fillRect(x + 7.5, feetY - (isSeated ? 9.5 : 12.5), 2, 4);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(x - 9.5, feetY - (isSeated ? 9.5 : 12.5), 2, 1.5);
      ctx.fillRect(x + 7.5, feetY - (isSeated ? 9.5 : 12.5), 2, 1.5);
    }
  }

  const torsoY = feetY - (isSeated ? 22 : 26) + tiredSlump;
  const headY = feetY - (isSeated ? 34 : 38) + tiredSlump * 2;
  const armPose: 'normal' | 'forward' | 'push' = isFrozen
    ? 'normal'
    : isPushing
    ? 'push'
    : isBlind
    ? 'forward'
    : 'normal';

  // 2. CAPE / BACK COAT, BACK HAIR & BACK-STORED WEAPONS (behind torso when facing Down or Side)
  if (effectiveFacingDir !== 1) {
    drawCapeOrCoat(ctx, heroClass, x, torsoY, effectiveFacingDir, limbMoving, effectiveWalkPhase);
    drawBackStoredGear(ctx, heroClass, x, torsoY, headY, effectiveFacingDir, limbMoving, effectiveWalkPhase);
    drawLifyeBackHair(ctx, heroClass, x, headY, effectiveFacingDir, limbMoving, effectiveWalkPhase);
  }

  // 3. TORSO / ARMOR / TUNIC (with side-walking arms or blind/push outstretched arms)
  drawTorso(ctx, heroClass, x, torsoY, effectiveFacingDir, limbMoving, effectiveWalkPhase, armPose, nowMs, slotIndex);

  // Subtle green poison tint or red low-HP pulse glow across body
  if (isPoisoned && !isFrozen) {
    ctx.save();
    ctx.fillStyle = 'rgba(134, 239, 172, 0.22)';
    const tw = isSide ? 12 : 16;
    ctx.fillRect(x - tw / 2, torsoY, tw, 16);
    ctx.restore();
  } else if (isLowHp && !isFrozen && !isBurned) {
    ctx.save();
    ctx.fillStyle = `rgba(239, 68, 68, ${0.15 + dangerPulse * 0.14})`;
    const tw = isSide ? 12 : 16;
    ctx.fillRect(x - tw / 2, torsoY, tw, 16);
    ctx.restore();
  }

  // Waist-holstered weapons for Ladrao / Ninja / Arqueiro / Lifye (drawn over hip belt in Down & Side)
  if (effectiveFacingDir !== 1) {
    drawWaistGear(ctx, heroClass, x, torsoY, effectiveFacingDir);
  }

  // 4. CAPE & BACK WEAPONS (drawn over back when facing Up)
  if (effectiveFacingDir === 1) {
    drawCapeOrCoat(ctx, heroClass, x, torsoY, effectiveFacingDir, limbMoving, effectiveWalkPhase);
    drawWaistGear(ctx, heroClass, x, torsoY, effectiveFacingDir);
  }

  if (isSlowed && effectiveFacingDir === 1) {
    drawSlowBallAndChain();
  }

  // 5. HEAD & FACE (includes debuff face cues: blindfold, tape on mouth, dizzy eyes, calm burn face)
  drawHead(
    ctx,
    heroClass,
    x,
    headY,
    effectiveFacingDir,
    glanceOffsetX,
    isLowHp && !isBurned && !isFrozen,
    nowMs,
    {
      isPoisoned,
      isBlind,
      isSilenced,
      isCalmOnFire: isBurned,
      isPushingMoving: isPushing && limbMoving,
    }
  );
  if (effectiveFacingDir === 1) {
    drawLifyeBackHair(ctx, heroClass, x, headY, effectiveFacingDir, limbMoving, effectiveWalkPhase);
    drawBackStoredGear(ctx, heroClass, x, torsoY, headY, effectiveFacingDir, limbMoving, effectiveWalkPhase);
  }

  // 6. CARRIED WEAPONS (hidden when outstretched blind/pushing or frozen) OR IDLE PROPS
  if (armPose !== 'normal') {
    // Outstretched arms already drawn by drawTorso
  } else if (idleMode === 'communicator') {
    const pulse = (nowMs * 0.005) % 1;
    const armShift = Math.sin(nowMs * 0.006) * 1.2;
    ctx.save();
    ctx.translate(x + 8, torsoY + 6 + armShift);
    ctx.fillStyle = '#090d16';
    ctx.fillRect(-3, -5, 7, 9);
    ctx.fillStyle = '#475569';
    ctx.fillRect(-2, -4, 5, 7);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-1, -3, 3, 4);
    if (Math.floor(nowMs / 380) % 2 === 0) {
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(1, -4, 1.5, 1.5);
    }
    ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - pulse) * 0.75})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(1, -6, 3 + pulse * 5, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.strokeStyle = `rgba(186, 230, 253, ${(1 - ((pulse + 0.5) % 1)) * 0.65})`;
    ctx.beginPath();
    ctx.arc(1, -6, 3 + ((pulse + 0.5) % 1) * 5, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.restore();
  } else if (idleMode === 'lunch') {
    const sipLift = Math.max(0, Math.sin(idleTimeMs * 0.003 + slotIndex * 1.7)) * 3;
    const handX = effectiveFacingDir === 2 ? x - 8 : x + 8;
    const handY = torsoY + 7 - sipLift;
    ctx.save();
    if (idleState?.handItem === 'bread') {
      ctx.fillStyle = '#090d16';
      ctx.fillRect(handX - 3, handY - 2, 6, 5);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(handX - 2, handY - 1, 4, 3);
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(handX - 1, handY - 1, 2, 1.5);
    } else {
      ctx.fillStyle = '#090d16';
      ctx.fillRect(handX - 3, handY - 3, 6, 6);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(handX - 2, handY - 2, 4, 4);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(handX - 1, handY - 2, 2, 1.5);
    }
    ctx.restore();
  } else if (idleMode === 'sit_observe') {
    // Lifye sits quietly observing; weapons remain stored and her drone stays deactivated/docked on back
  } else {
    drawWeaponOrGear(ctx, heroClass, x, feetY - 20 + tiredSlump, effectiveFacingDir, limbMoving, effectiveWalkPhase);
  }

  // 7. FOREGROUND DEBUFF VISUAL EFFECTS (Ice Block, Fire Flames, Dizzy Stars, Silence Bubble)
  if (isFrozen) {
    ctx.save();
    // Translucent ice prism encapsulating the rigid hero
    ctx.fillStyle = 'rgba(56, 189, 248, 0.34)';
    ctx.beginPath();
    ctx.moveTo(x - 11, feetY + 1);
    ctx.lineTo(x - 13, torsoY + 2);
    ctx.lineTo(x - 8, headY - 12);
    ctx.lineTo(x - 1, headY - 15);
    ctx.lineTo(x + 9, headY - 11);
    ctx.lineTo(x + 13, torsoY + 1);
    ctx.lineTo(x + 11, feetY + 1);
    ctx.closePath();
    ctx.fill();

    // Faceted ice border & crisp highlights
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.fillStyle = 'rgba(224, 242, 254, 0.55)';
    ctx.beginPath();
    ctx.moveTo(x - 7, headY - 9);
    ctx.lineTo(x - 2, headY - 12);
    ctx.lineTo(x - 8, torsoY + 10);
    ctx.lineTo(x - 10, torsoY + 6);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.fillRect(x + 4, headY - 6, 2, 6);
    ctx.fillRect(x - 7, torsoY + 10, 4, 2);

    // Twinkling frost sparkles around ice block
    for (let sp = 0; sp < 3; sp++) {
      const ang = nowMs * 0.002 + sp * 2.1 + slotIndex;
      const fx = x + Math.cos(ang) * 12;
      const fy = torsoY + Math.sin(ang * 1.3) * 11;
      ctx.fillStyle = sp % 2 === 0 ? '#ffffff' : '#bae6fd';
      ctx.fillRect(Math.round(fx), Math.round(fy), 2, 2);
    }
    ctx.restore();
  }

  if (isBurned) {
    ctx.save();
    const flameSeeds = [
      { ox: -7, oy: torsoY + 6, h: 12, spd: 0.015 },
      { ox: 6, oy: torsoY + 7, h: 11, spd: 0.018 },
      { ox: -2, oy: headY - 7, h: 12, spd: 0.016 },
      { ox: 4, oy: headY - 5, h: 10, spd: 0.021 },
      { ox: 0, oy: torsoY + 2, h: 10, spd: 0.014 },
    ];
    flameSeeds.forEach((f, fi) => {
      const wave = Math.sin(nowMs * f.spd + fi * 1.9 + slotIndex);
      const fh = f.h + wave * 3;
      const fx = x + f.ox + Math.cos(nowMs * 0.012 + fi) * 1.5;
      const fy = f.oy;

      ctx.fillStyle = 'rgba(220, 38, 38, 0.85)';
      ctx.beginPath();
      ctx.moveTo(fx - 3.5, fy);
      ctx.lineTo(fx + wave * 1.5, fy - fh);
      ctx.lineTo(fx + 3.5, fy);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(249, 115, 22, 0.92)';
      ctx.beginPath();
      ctx.moveTo(fx - 2.3, fy);
      ctx.lineTo(fx + wave * 0.8, fy - fh * 0.72);
      ctx.lineTo(fx + 2.3, fy);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = 'rgba(250, 204, 21, 0.96)';
      ctx.fillRect(Math.round(fx - 1), Math.round(fy - fh * 0.42), 2, Math.max(2, Math.round(fh * 0.42)));
    });

    // Rising glowing embers
    for (let e = 0; e < 3; e++) {
      const ePhase = (nowMs * 0.002 + e * 0.33 + slotIndex * 0.2) % 1;
      const ex = x - 6 + e * 6 + Math.sin(nowMs * 0.01 + e) * 2;
      const ey = torsoY - ePhase * 24;
      ctx.globalAlpha = 1 - ePhase;
      ctx.fillStyle = e % 2 === 0 ? '#fef08a' : '#fb923c';
      ctx.fillRect(Math.round(ex), Math.round(ey), 2, 2);
    }
    ctx.restore();
  }

  if (isPoisoned) {
    ctx.save();
    // 3 dizzy yellow/lime pixel stars spinning above head
    for (let st = 0; st < 3; st++) {
      const ang = nowMs * 0.006 + (st * Math.PI * 2) / 3 + slotIndex;
      const sx = x + Math.cos(ang) * 9.5;
      const sy = headY - 14 + Math.sin(ang) * 3.2;
      ctx.fillStyle = '#090d16';
      ctx.fillRect(Math.round(sx - 2), Math.round(sy - 2), 4, 4);
      ctx.fillStyle = st === 1 ? '#a3e635' : '#fde047';
      ctx.fillRect(Math.round(sx - 1.5), Math.round(sy - 0.5), 3, 1);
      ctx.fillRect(Math.round(sx - 0.5), Math.round(sy - 1.5), 1, 3);
    }
    // Floating purple/green toxic bubble
    const pPhase = (nowMs * 0.0018 + slotIndex * 0.31) % 1;
    const bx = x + 8 + Math.sin(nowMs * 0.008 + slotIndex) * 2;
    const by = headY - 4 - pPhase * 16;
    ctx.globalAlpha = 1 - pPhase;
    ctx.fillStyle = '#a855f7';
    ctx.fillRect(Math.round(bx), Math.round(by), 3, 3);
    ctx.fillStyle = '#86efac';
    ctx.fillRect(Math.round(bx), Math.round(by), 1.5, 1.5);
    ctx.restore();
  }

  if (isBlind) {
    ctx.save();
    // Gentle periodic lost '?' cue above head
    if (Math.floor((nowMs + slotIndex * 400) / 1400) % 2 === 0) {
      const qy = headY - 18 + Math.sin(nowMs * 0.005) * 1.2;
      const qx = x + 9;
      ctx.fillStyle = '#090d16';
      ctx.fillRect(Math.round(qx - 2), Math.round(qy - 6), 5, 8);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(Math.round(qx - 1), Math.round(qy - 5), 3, 1);
      ctx.fillRect(Math.round(qx + 1), Math.round(qy - 4), 1, 2);
      ctx.fillRect(Math.round(qx), Math.round(qy - 2), 1, 1);
      ctx.fillRect(Math.round(qx), Math.round(qy), 1, 1);
    }
    ctx.restore();
  }

  if (isSilenced) {
    ctx.save();
    // Subtle muted bubble cue beside head
    if (Math.floor((nowMs + slotIndex * 500) / 1500) % 2 === 0) {
      const my = headY - 16 + Math.sin(nowMs * 0.004) * 1;
      const mx = x - 12;
      ctx.fillStyle = '#090d16';
      ctx.fillRect(Math.round(mx - 1), Math.round(my - 1), 9, 7);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(Math.round(mx), Math.round(my), 7, 5);
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(mx + 1, my + 4);
      ctx.lineTo(mx + 6, my + 1);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.restore();
}

function drawLifyeBackHair(
  ctx: CanvasRenderingContext2D,
  heroClass: HeroClass,
  x: number,
  headY: number,
  facingDir: FacingDir,
  isMoving: boolean,
  walkPhase: number
) {
  if (heroClass !== 'Lifye' && heroClass !== 'Lifye Despertada') return;
  const facingUp = facingDir === 1;
  const isSide = facingDir === 2 || facingDir === 3;
  const flip = facingDir === 2 ? -1 : 1;
  const sway = isMoving ? Math.sin(walkPhase * Math.PI * 2) * 1.6 : Math.sin(Date.now() * 0.003) * 0.5;
  const isAwakened = heroClass === 'Lifye Despertada';

  ctx.save();
  if (isSide) {
    const backSway = -flip * Math.abs(sway * 1.2);
    const topY = headY - 3;
    const botY = headY + (isAwakened ? 24 : 21);
    ctx.beginPath();
    ctx.moveTo(x - flip * 1, topY);
    ctx.lineTo(x - flip * 7, topY + 2);
    ctx.lineTo(x - flip * 11 + backSway, botY);
    ctx.lineTo(x - flip * 3 + backSway * 0.5, botY);
    ctx.closePath();
    ctx.fillStyle = isAwakened ? '#cbd5e1' : '#bfd0e4';
    ctx.fill();
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.fillStyle = isAwakened ? '#e2e8f0' : '#dbeafe';
    ctx.fillRect(x - flip * (flip > 0 ? 7 : 4) + backSway * 0.4, topY + 4, 3, botY - topY - 7);
    ctx.restore();
    return;
  }

  const topY = facingUp ? headY - 6 : headY - 2;
  const botY = headY + (isAwakened ? 26 : 23);
  const topHalfW = facingUp ? 8.8 : 8.5;
  const botHalfW = isAwakened ? 10.2 : 9.4;

  ctx.beginPath();
  ctx.moveTo(x - topHalfW, topY);
  ctx.lineTo(x + topHalfW, topY);
  ctx.lineTo(x + botHalfW + sway, botY);
  ctx.lineTo(x - botHalfW + sway, botY);
  ctx.closePath();
  ctx.fillStyle = isAwakened ? '#cbd5e1' : '#bfd0e4';
  ctx.fill();
  ctx.strokeStyle = '#090d16';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.fillStyle = isAwakened ? '#e2e8f0' : '#dbeafe';
  ctx.fillRect(x - 5 + sway * 0.3, topY + 2, 10, botY - topY - 4);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(x - botHalfW + 1.5 + sway * 0.5, topY + 4, 2, botY - topY - 6);
  ctx.fillRect(x + botHalfW - 3.5 + sway * 0.5, topY + 4, 2, botY - topY - 6);
  ctx.restore();
}

// Draw Back-Stored Weapons & Docked Deactivated Drone
function drawBackStoredGear(
  ctx: CanvasRenderingContext2D,
  heroClass: HeroClass,
  x: number,
  torsoY: number,
  headY: number,
  facingDir: FacingDir,
  isMoving: boolean,
  walkPhase: number
) {
  const isUp = facingDir === 1;
  const isSide = facingDir === 2 || facingDir === 3;
  const flip = facingDir === 2 ? -1 : 1;
  const bobShift = isMoving ? Math.sin(walkPhase * Math.PI * 2) * 0.5 : 0;

  ctx.save();

  switch (heroClass) {
    case 'Guerreiro':
    case 'Cavaleiro':
    case 'Cavalheiro': {
      const isKnight = heroClass === 'Cavaleiro' || heroClass === 'Cavalheiro';
      const hiltColor = isKnight ? '#facc15' : '#94a3b8';
      const pommelColor = isKnight ? '#38bdf8' : '#b91c1c';
      const scabbardColor = isKnight ? '#1e3a8a' : '#78350f';

      if (isUp) {
        ctx.translate(x, torsoY + 8);
        ctx.rotate(-0.62);
        // Leather shoulder strap across back
        ctx.fillStyle = '#451a03';
        ctx.fillRect(-1.5, -13, 3, 25);
        // Outlined sword scabbard & protruding ornate hilt
        ctx.fillStyle = '#090d16';
        ctx.fillRect(-2.5, -19, 5, 29);
        ctx.fillStyle = scabbardColor;
        ctx.fillRect(-1.5, -10, 3, 19);
        ctx.fillStyle = hiltColor;
        ctx.fillRect(-4.5, -12, 9, 2.5);
        ctx.fillStyle = '#451a03';
        ctx.fillRect(-1, -17, 2, 5);
        ctx.fillStyle = pommelColor;
        ctx.fillRect(-1.5, -19, 3, 2.5);
      } else if (isSide) {
        ctx.translate(x - flip * 5, torsoY + 6 + bobShift);
        ctx.rotate(-flip * 0.48);
        ctx.fillStyle = '#090d16';
        ctx.fillRect(-2, -16, 4.5, 24);
        ctx.fillStyle = scabbardColor;
        ctx.fillRect(-1, -7, 2.5, 14);
        ctx.fillStyle = hiltColor;
        ctx.fillRect(-3.5, -9, 7, 2.2);
        ctx.fillStyle = '#451a03';
        ctx.fillRect(-1, -14, 2, 5);
        ctx.fillStyle = pommelColor;
        ctx.fillRect(-1.2, -16, 2.5, 2);
      } else {
        // Down: sword hilt rising behind right shoulder + scabbard tip peeking behind left hip
        ctx.save();
        ctx.translate(x + 7, torsoY - 3);
        ctx.rotate(0.55);
        ctx.fillStyle = '#090d16';
        ctx.fillRect(-2, -9, 4, 11);
        ctx.fillStyle = '#451a03';
        ctx.fillRect(-1, -7, 2, 6);
        ctx.fillStyle = hiltColor;
        ctx.fillRect(-3.5, -2, 7, 2);
        ctx.fillStyle = pommelColor;
        ctx.fillRect(-1.2, -9, 2.5, 2);
        ctx.restore();

        ctx.save();
        ctx.translate(x - 7, torsoY + 14);
        ctx.rotate(0.55);
        ctx.fillStyle = '#090d16';
        ctx.fillRect(-2, -2, 4, 8);
        ctx.fillStyle = scabbardColor;
        ctx.fillRect(-1, -1, 2, 6);
        ctx.restore();
      }
      break;
    }

    case 'Mago Branco':
    case 'Mago Branco Superior': {
      const isSuperior = heroClass === 'Mago Branco Superior';
      const shaftColor = isSuperior ? '#facc15' : '#78350f';

      if (isUp) {
        ctx.translate(x, torsoY + 7);
        ctx.rotate(-0.56);
        ctx.fillStyle = '#090d16';
        ctx.fillRect(-2, -17, 4, 30);
        ctx.fillStyle = shaftColor;
        ctx.fillRect(-1, -15, 2, 27);
        if (isSuperior) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(-4, -17, 8, 2.5);
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.arc(0, -16, 2.6, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(0, -16, 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#7dd3fc';
          ctx.beginPath();
          ctx.arc(0, -16, 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (isSide) {
        ctx.translate(x - flip * 5, torsoY + 5 + bobShift);
        ctx.rotate(-flip * 0.45);
        ctx.fillStyle = '#090d16';
        ctx.fillRect(-1.8, -17, 3.6, 28);
        ctx.fillStyle = shaftColor;
        ctx.fillRect(-1, -15, 2, 25);
        if (isSuperior) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(-3.5, -17, 7, 2.5);
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.arc(0, -16, 2.3, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(0, -16, 2.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#7dd3fc';
          ctx.beginPath();
          ctx.arc(0, -16, 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Down: crystal/winged finial peeking cleanly over right shoulder + tail behind left hip
        ctx.save();
        ctx.translate(x + 8, torsoY - 4);
        ctx.rotate(0.5);
        ctx.fillStyle = '#090d16';
        ctx.fillRect(-1.8, -9, 3.6, 12);
        ctx.fillStyle = shaftColor;
        ctx.fillRect(-1, -7, 2, 9);
        if (isSuperior) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(-3.5, -10, 7, 2.5);
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.arc(0, -9, 2.3, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(0, -9, 2.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#7dd3fc';
          ctx.beginPath();
          ctx.arc(0, -9, 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        ctx.save();
        ctx.translate(x - 7, torsoY + 14);
        ctx.rotate(0.5);
        ctx.fillStyle = '#090d16';
        ctx.fillRect(-1.5, -2, 3, 7);
        ctx.fillStyle = shaftColor;
        ctx.fillRect(-0.8, -1, 1.6, 5);
        ctx.restore();
      }
      break;
    }

    case 'Lifye': {
      // Chunky rifle strapped diagonally across back + DOCKED DEACTIVATED DRONE (stationary, grey powered-off lens)
      if (isUp) {
        ctx.save();
        ctx.translate(x, torsoY + 7);
        ctx.rotate(-0.62);
        ctx.fillStyle = '#090d16';
        ctx.fillRect(-2.5, -16, 5, 26);
        ctx.fillStyle = '#334155';
        ctx.fillRect(-1.5, -10, 3, 18);
        ctx.fillStyle = '#64748b';
        ctx.fillRect(-1.2, -15, 2.4, 6);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(-0.8, -6, 1.6, 3);
        ctx.restore();

        // Docked deactivated drone strapped onto back pack
        ctx.fillStyle = '#090d16';
        ctx.fillRect(x - 4, torsoY + 4, 8, 6);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(x - 3, torsoY + 5, 6, 4);
        ctx.fillStyle = '#475569';
        ctx.fillRect(x - 1, torsoY + 6.2, 2, 1.6);
      } else if (isSide) {
        ctx.save();
        ctx.translate(x - flip * 5, torsoY + 5 + bobShift);
        ctx.rotate(-flip * 0.48);
        ctx.fillStyle = '#090d16';
        ctx.fillRect(-2, -15, 4, 24);
        ctx.fillStyle = '#334155';
        ctx.fillRect(-1.2, -9, 2.4, 16);
        ctx.fillStyle = '#64748b';
        ctx.fillRect(-1, -14, 2, 6);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(-0.6, -5, 1.2, 2.5);
        ctx.restore();

        // Deactivated folded drone docked tightly to rear pack
        const dx = flip > 0 ? x - 8 : x + 2;
        ctx.fillStyle = '#090d16';
        ctx.fillRect(dx, torsoY + 3, 6, 5);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(dx + 1, torsoY + 4, 4, 3);
        ctx.fillStyle = '#475569';
        ctx.fillRect(dx + 2, torsoY + 5, 2, 1);
      } else {
        // Down: rifle barrel behind right shoulder + stock behind left hip + docked drone wing at back shoulder
        ctx.save();
        ctx.translate(x + 7, torsoY - 3);
        ctx.rotate(0.56);
        ctx.fillStyle = '#090d16';
        ctx.fillRect(-2, -9, 4, 11);
        ctx.fillStyle = '#64748b';
        ctx.fillRect(-1, -8, 2, 7);
        ctx.restore();

        ctx.save();
        ctx.translate(x - 7, torsoY + 13);
        ctx.rotate(0.56);
        ctx.fillStyle = '#090d16';
        ctx.fillRect(-2, -1, 4, 7);
        ctx.fillStyle = '#334155';
        ctx.fillRect(-1, 0, 2, 5);
        ctx.restore();

        // Docked deactivated drone unit peeking behind left upper pack (stationary, powered off)
        ctx.fillStyle = '#090d16';
        ctx.fillRect(x - 10, torsoY + 1, 5, 5);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(x - 9, torsoY + 2, 3, 3);
        ctx.fillStyle = '#475569';
        ctx.fillRect(x - 8, torsoY + 3, 1.5, 1);
      }
      break;
    }

    case 'Lifye Despertada': {
      // Twin tactical carbines strapped on back + docked deactivated drone pack
      if (isUp) {
        for (const dirSign of [-1, 1]) {
          ctx.save();
          ctx.translate(x + dirSign * 1.5, torsoY + 7);
          ctx.rotate(dirSign * 0.52);
          ctx.fillStyle = '#090d16';
          ctx.fillRect(-2, -15, 4, 24);
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(-1.2, -10, 2.4, 17);
          ctx.fillStyle = '#64748b';
          ctx.fillRect(-1, -14, 2, 5);
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(-0.6, -6, 1.2, 2.5);
          ctx.restore();
        }
        // Docked deactivated drone unit at mid-lower back
        ctx.fillStyle = '#090d16';
        ctx.fillRect(x - 4, torsoY + 5, 8, 5);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(x - 3, torsoY + 6, 6, 3);
        ctx.fillStyle = '#475569';
        ctx.fillRect(x - 1, torsoY + 7, 2, 1);
      } else if (isSide) {
        ctx.save();
        ctx.translate(x - flip * 5, torsoY + 5 + bobShift);
        ctx.rotate(-flip * 0.45);
        ctx.fillStyle = '#090d16';
        ctx.fillRect(-2, -14, 4, 22);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(-1.2, -9, 2.4, 15);
        ctx.fillStyle = '#64748b';
        ctx.fillRect(-1, -13, 2, 5);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(-0.6, -5, 1.2, 2);
        ctx.restore();

        const dx = flip > 0 ? x - 8 : x + 2;
        ctx.fillStyle = '#090d16';
        ctx.fillRect(dx, torsoY + 4, 6, 5);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(dx + 1, torsoY + 5, 4, 3);
        ctx.fillStyle = '#475569';
        ctx.fillRect(dx + 2, torsoY + 6, 2, 1);
      } else {
        for (const dirSign of [-1, 1]) {
          ctx.save();
          ctx.translate(x + dirSign * 7, torsoY - 3);
          ctx.rotate(dirSign * 0.55);
          ctx.fillStyle = '#090d16';
          ctx.fillRect(-2, -8, 4, 10);
          ctx.fillStyle = '#64748b';
          ctx.fillRect(-1, -7, 2, 6);
          ctx.restore();
        }
        ctx.fillStyle = '#090d16';
        ctx.fillRect(x - 10, torsoY + 1, 5, 5);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(x - 9, torsoY + 2, 3, 3);
        ctx.fillStyle = '#475569';
        ctx.fillRect(x - 8, torsoY + 3, 1.5, 1);
      }
      break;
    }

    default:
      break;
  }

  ctx.restore();
}

// Draw Waist-Holstered Daggers / Sidearms
function drawWaistGear(
  ctx: CanvasRenderingContext2D,
  heroClass: HeroClass,
  x: number,
  torsoY: number,
  facingDir: FacingDir
) {
  const isSide = facingDir === 2 || facingDir === 3;
  const flip = facingDir === 2 ? -1 : 1;

  ctx.save();
  switch (heroClass) {
    case 'Ladrao': {
      const drawSheathedKnife = (kx: number, ky: number, ang: number) => {
        ctx.save();
        ctx.translate(kx, ky);
        ctx.rotate(ang);
        ctx.fillStyle = '#090d16';
        ctx.fillRect(-1.5, -4, 3.5, 10);
        ctx.fillStyle = '#451a03';
        ctx.fillRect(-0.8, 0, 2, 5);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(-1.8, -1, 4, 1.5);
        ctx.fillStyle = '#78350f';
        ctx.fillRect(-0.8, -3.5, 2, 2.5);
        ctx.restore();
      };
      if (isSide) {
        drawSheathedKnife(x + flip * 1, torsoY + 13, -flip * 0.35);
      } else {
        drawSheathedKnife(x - 7, torsoY + 13, 0.3);
        drawSheathedKnife(x + 7, torsoY + 13, -0.3);
      }
      break;
    }

    case 'Ninja':
    case 'Arqueiro': {
      const drawWaistKunai = (kx: number, ky: number, ang: number) => {
        ctx.save();
        ctx.translate(kx, ky);
        ctx.rotate(ang);
        ctx.fillStyle = '#090d16';
        ctx.fillRect(-1.5, -4, 3, 9);
        ctx.fillStyle = '#18181b';
        ctx.fillRect(-0.8, 0, 1.8, 4.5);
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(-0.8, -3, 1.8, 3);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(-1, -4.5, 2, 1.5);
        ctx.restore();
      };
      if (isSide) {
        drawWaistKunai(x + flip * 1, torsoY + 13, -flip * 0.4);
      } else {
        drawWaistKunai(x - 7, torsoY + 13, 0.38);
        drawWaistKunai(x + 7, torsoY + 13, -0.38);
      }
      break;
    }

    case 'Lifye': {
      // Tactical waist sidearm holster & ammo pouch on belt
      const hx = isSide ? x + flip * 1 : x + 7;
      ctx.save();
      ctx.translate(hx, torsoY + 13);
      ctx.rotate(isSide ? -flip * 0.25 : -0.15);
      ctx.fillStyle = '#090d16';
      ctx.fillRect(-2, -3, 4.5, 8);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-1.2, -0.5, 3, 4.5);
      ctx.fillStyle = '#475569';
      ctx.fillRect(-1.5, -2.5, 3.5, 2.2);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-0.5, 0.5, 1.2, 2);
      ctx.restore();
      if (!isSide) {
        ctx.fillStyle = '#090d16';
        ctx.fillRect(x - 9, torsoY + 12, 4, 5);
        ctx.fillStyle = '#334155';
        ctx.fillRect(x - 8, torsoY + 13, 2.5, 3);
      }
      break;
    }

    case 'Lifye Despertada': {
      // Dual compact SMG hip holsters
      const drawHolster = (hx: number, ang: number) => {
        ctx.save();
        ctx.translate(hx, torsoY + 13);
        ctx.rotate(ang);
        ctx.fillStyle = '#090d16';
        ctx.fillRect(-2, -3, 4.5, 8.5);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(-1.2, -0.5, 3, 5);
        ctx.fillStyle = '#64748b';
        ctx.fillRect(-1.6, -2.5, 3.6, 2.2);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(-0.5, 0.5, 1.3, 2.5);
        ctx.restore();
      };
      if (isSide) {
        drawHolster(x + flip * 1, -flip * 0.25);
      } else {
        drawHolster(x - 7.5, 0.22);
        drawHolster(x + 7.5, -0.22);
      }
      break;
    }

    default:
      break;
  }
  ctx.restore();
}

// Draw Outlined Shaded Cape / Coat
function drawCapeOrCoat(
  ctx: CanvasRenderingContext2D,
  heroClass: HeroClass,
  x: number,
  y: number,
  facingDir: FacingDir,
  isMoving: boolean,
  walkPhase: number
) {
  const sway = isMoving ? Math.sin(walkPhase * Math.PI * 2) * 2.5 : Math.sin(Date.now() * 0.003) * 0.8;
  const isSide = facingDir === 2 || facingDir === 3;
  const flip = facingDir === 2 ? -1 : 1;

  const drawOutlinedCloak = (fill: string, shade: string, trim?: string, extraH = 0) => {
    if (isSide) {
      const backFlare = 11 + Math.abs(sway) * 1.1;
      ctx.beginPath();
      ctx.moveTo(x - flip * 1, y + 1);
      ctx.lineTo(x - flip * 6, y + 1);
      ctx.lineTo(x - flip * backFlare, y + 18 + extraH);
      ctx.lineTo(x - flip * 3, y + 18 + extraH);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = shade;
      ctx.fillRect(x - flip * (flip > 0 ? 8 : 5), y + 4, 3, 12 + extraH);
      if (trim) {
        ctx.fillStyle = trim;
        const tx1 = Math.min(x - flip * backFlare, x - flip * 3);
        const tw = Math.abs(-flip * backFlare - -flip * 3);
        ctx.fillRect(tx1 + 1, y + 16 + extraH, Math.max(4, tw - 2), 2);
      }
      return;
    }

    ctx.beginPath();
    ctx.moveTo(x - 9, y);
    ctx.lineTo(x + 9, y);
    ctx.lineTo(x + 12 + sway, y + 18 + extraH);
    ctx.lineTo(x - 12 + sway, y + 18 + extraH);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = shade;
    ctx.fillRect(x + 2 + sway * 0.5, y + 3, 4, 13 + extraH);

    if (trim) {
      ctx.fillStyle = trim;
      ctx.fillRect(x - 11 + sway, y + 16 + extraH, 22, 2);
    }
  };

  switch (heroClass) {
    case 'Guerreiro':
      drawOutlinedCloak('#b91c1c', '#7f1d1d');
      break;

    case 'Cavaleiro':
    case 'Cavalheiro':
      drawOutlinedCloak('#1d4ed8', '#1e3a8a', '#facc15', 1);
      break;

    case 'Ladrao':
      drawOutlinedCloak('#047857', '#064e3b', undefined, -2);
      break;

    case 'Ninja':
    case 'Arqueiro': {
      const trailDir = isSide ? -flip : -1;
      const tailLen = isSide ? 15 + Math.abs(sway) * 2.2 : 15 + sway * 2.4;
      ctx.beginPath();
      ctx.moveTo(x + trailDir * 3, y - 4);
      ctx.lineTo(x + trailDir * tailLen, y + 5);
      ctx.lineTo(x + trailDir * (tailLen - 3), y + 10);
      ctx.lineTo(x - trailDir * 1, y + 1);
      ctx.closePath();
      ctx.fillStyle = '#dc2626';
      ctx.fill();
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      break;
    }

    case 'Monge':
    case 'Lutador': {
      const trailDir = isSide ? -flip : -1;
      const tailLen = isSide ? 14 + Math.abs(sway) * 1.8 : 15 + sway * 2;
      ctx.beginPath();
      ctx.moveTo(x + trailDir * 3, y - 8);
      ctx.lineTo(x + trailDir * tailLen, y - 4);
      ctx.lineTo(x + trailDir * (tailLen - 3), y + 1);
      ctx.closePath();
      ctx.fillStyle = '#f59e0b';
      ctx.fill();
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 1.3;
      ctx.stroke();
      break;
    }

    case 'Mestre': {
      const trailDir = isSide ? -flip : -1;
      const tailLen = isSide ? 16 + Math.abs(sway) * 2.2 : 17 + sway * 2.5;
      ctx.beginPath();
      ctx.moveTo(x + trailDir * 3, y - 8);
      ctx.lineTo(x + trailDir * tailLen, y - 2);
      ctx.lineTo(x + trailDir * (tailLen - 4), y + 4);
      ctx.closePath();
      ctx.fillStyle = '#ef4444';
      ctx.fill();
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      break;
    }

    case 'Mago Branco':
      drawOutlinedCloak('#f8fafc', '#cbd5e1', '#dc2626');
      break;

    case 'Mago Branco Superior':
      drawOutlinedCloak('#ffffff', '#e2e8f0', '#facc15', 1);
      break;

    case 'Mago Negro':
    case 'Mago':
      drawOutlinedCloak('#1e1b4b', '#0f172a', '#d97706', 1);
      break;

    case 'Mago Negro Superior':
      drawOutlinedCloak('#4c1d95', '#2e1065', '#c084fc', 2);
      break;

    case 'Mago Vermelho':
      drawOutlinedCloak('#b91c1c', '#7f1d1d');
      break;

    case 'Lifye':
      if (isSide) {
        const backFlare = 11 + Math.abs(sway);
        ctx.beginPath();
        ctx.moveTo(x - flip * 1, y + 1);
        ctx.lineTo(x - flip * 6, y + 1);
        ctx.lineTo(x - flip * backFlare, y + 20);
        ctx.lineTo(x - flip * 2, y + 20);
        ctx.closePath();
        ctx.fillStyle = '#dbeafe';
        ctx.fill();
        ctx.strokeStyle = '#090d16';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(x + 3, y);
        ctx.lineTo(x + 10, y + 1);
        ctx.lineTo(x + 14 + sway, y + 21);
        ctx.lineTo(x + 6 + sway * 0.6, y + 21);
        ctx.closePath();
        ctx.fillStyle = '#dbeafe';
        ctx.fill();
        ctx.strokeStyle = '#090d16';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
      break;

    case 'Lifye Despertada':
      if (isSide) {
        const backFlare = 11 + Math.abs(sway);
        ctx.beginPath();
        ctx.moveTo(x - flip * 1, y + 1);
        ctx.lineTo(x - flip * 6, y + 1);
        ctx.lineTo(x - flip * backFlare, y + 19);
        ctx.lineTo(x - flip * 3, y + 19);
        ctx.closePath();
        ctx.fillStyle = '#1e293b';
        ctx.fill();
        ctx.strokeStyle = '#090d16';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.fillStyle = '#facc15';
        ctx.fillRect(Math.min(x - flip * backFlare, x - flip * 3) + 1, y + 17.5, 6, 1.5);
      } else {
        ctx.beginPath();
        ctx.moveTo(x - 8, y + 1);
        ctx.lineTo(x - 2, y + 2);
        ctx.lineTo(x - 4 + sway * 0.5, y + 20);
        ctx.lineTo(x - 13 + sway, y + 20);
        ctx.closePath();
        ctx.fillStyle = '#1e293b';
        ctx.fill();
        ctx.strokeStyle = '#090d16';
        ctx.lineWidth = 1.4;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(x + 8, y + 1);
        ctx.lineTo(x + 2, y + 2);
        ctx.lineTo(x + 4 + sway * 0.5, y + 20);
        ctx.lineTo(x + 13 + sway, y + 20);
        ctx.closePath();
        ctx.fillStyle = '#1e293b';
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#facc15';
        ctx.fillRect(x - 12 + sway, y + 18.5, 7, 1.5);
        ctx.fillRect(x + 5 + sway, y + 18.5, 7, 1.5);
      }
      break;

    case 'Mago Vermelho Superior':
    case 'Alquimista':
    case 'Inventor':
    default:
      drawOutlinedCloak('#991b1b', '#7f1d1d', '#facc15', 1);
      break;
  }
}

// Draw Outlined Shaded Character Torso & Armor (supports front/back & side profile with swinging arm)
function drawTorso(
  ctx: CanvasRenderingContext2D,
  heroClass: HeroClass,
  x: number,
  y: number,
  facingDir: FacingDir,
  isMoving = false,
  walkPhase = 0,
  armPose: 'normal' | 'forward' | 'push' = 'normal',
  nowMs = Date.now(),
  slotIndex = 0
) {
  const isSide = facingDir === 2 || facingDir === 3;
  const flip = facingDir === 2 ? -1 : 1;
  const armSwing = isMoving ? Math.sin(walkPhase * Math.PI * 2) * 3 : 0;

  const getArmColors = (hc: HeroClass): { sleeve: string; cuff: string; hand: string } => {
    switch (hc) {
      case 'Guerreiro': return { sleeve: '#475569', cuff: '#94a3b8', hand: '#fbc69f' };
      case 'Cavaleiro':
      case 'Cavalheiro': return { sleeve: '#1d4ed8', cuff: '#eab308', hand: '#e2e8f0' };
      case 'Ladrao': return { sleeve: '#065f46', cuff: '#78350f', hand: '#fbc69f' };
      case 'Ninja':
      case 'Arqueiro': return { sleeve: '#18181b', cuff: '#dc2626', hand: '#fbc69f' };
      case 'Monge':
      case 'Lutador': return { sleeve: '#f4b384', cuff: '#f8fafc', hand: '#fbc69f' };
      case 'Mestre': return { sleeve: '#f4b384', cuff: '#facc15', hand: '#fbc69f' };
      case 'Mago Branco': return { sleeve: '#f8fafc', cuff: '#dc2626', hand: '#fbc69f' };
      case 'Mago Branco Superior': return { sleeve: '#ffffff', cuff: '#facc15', hand: '#fbc69f' };
      case 'Mago Negro':
      case 'Mago': return { sleeve: '#1e3a8a', cuff: '#d97706', hand: '#090d16' };
      case 'Mago Negro Superior': return { sleeve: '#4c1d95', cuff: '#facc15', hand: '#090d16' };
      case 'Mago Vermelho': return { sleeve: '#dc2626', cuff: '#f8fafc', hand: '#fbc69f' };
      case 'Lifye': return { sleeve: '#bfdbfe', cuff: '#334155', hand: '#fbc69f' };
      case 'Lifye Despertada': return { sleeve: '#0f172a', cuff: '#2563eb', hand: '#fbc69f' };
      default: return { sleeve: '#991b1b', cuff: '#facc15', hand: '#fbc69f' };
    }
  };

  const drawOutstretchedArms = () => {
    const { sleeve, cuff, hand } = getArmColors(heroClass);
    const grope = armPose === 'forward'
      ? Math.sin(nowMs * 0.009 + slotIndex) * 1.1
      : (isMoving ? Math.sin(walkPhase * Math.PI * 2) * 0.8 : 0);

    ctx.save();
    if (isSide) {
      // Far arm slightly higher/offset + near arm extended straight forward
      const drawHorizArm = (ay: number, reachOffset: number, darker: boolean) => {
        const startX = flip > 0 ? x + 2 : x - 2;
        const len = 10 + reachOffset;
        const leftX = flip > 0 ? startX : startX - len;
        ctx.fillStyle = '#090d16';
        ctx.fillRect(Math.round(leftX - 1), Math.round(ay - 1), Math.round(len + 2), 6);
        ctx.fillStyle = darker ? '#1e293b' : sleeve;
        ctx.fillRect(Math.round(leftX), Math.round(ay), Math.round(len), 4);
        const cuffX = flip > 0 ? leftX + len - 4 : leftX + 2;
        ctx.fillStyle = cuff;
        ctx.fillRect(Math.round(cuffX), Math.round(ay), 2, 4);
        const handX = flip > 0 ? leftX + len - 2 : leftX;
        ctx.fillStyle = hand;
        ctx.fillRect(Math.round(handX), Math.round(ay + 0.5), 3, 3);
      };
      drawHorizArm(y + 1, grope * 0.6, true);
      drawHorizArm(y + 4, -grope * 0.6, false);
    } else if (facingDir === 0) {
      // Front view: both arms stretched forward-downward groping or pushing ahead
      const drawFrontArm = (ax: number, shiftY: number) => {
        const ay = y + 4 + shiftY;
        ctx.fillStyle = '#090d16';
        ctx.fillRect(Math.round(ax - 1), Math.round(ay - 1), 6, 12);
        ctx.fillStyle = sleeve;
        ctx.fillRect(Math.round(ax), Math.round(ay), 4, 7);
        ctx.fillStyle = cuff;
        ctx.fillRect(Math.round(ax), Math.round(ay + 6), 4, 2);
        ctx.fillStyle = hand;
        ctx.fillRect(Math.round(ax + 0.5), Math.round(ay + 8), 3, 3);
      };
      drawFrontArm(x - 10, grope);
      drawFrontArm(x + 6, -grope);
    } else {
      // Back view (Up): arms stretched up-forward ahead of shoulders
      const drawUpArm = (ax: number, shiftY: number) => {
        const ay = y - 6 + shiftY;
        ctx.fillStyle = '#090d16';
        ctx.fillRect(Math.round(ax - 1), Math.round(ay - 1), 6, 10);
        ctx.fillStyle = sleeve;
        ctx.fillRect(Math.round(ax), Math.round(ay + 2), 4, 6);
        ctx.fillStyle = cuff;
        ctx.fillRect(Math.round(ax), Math.round(ay + 1), 4, 2);
        ctx.fillStyle = hand;
        ctx.fillRect(Math.round(ax + 0.5), Math.round(ay - 1), 3, 2);
      };
      drawUpArm(x - 10, grope);
      drawUpArm(x + 6, -grope);
    }
    ctx.restore();
  };

  if (isSide) {
    // Sleek narrower side-profile torso
    ctx.fillStyle = '#090d16';
    ctx.fillRect(x - 7, y - 1, 14, 18);

    const drawSideArm = (sleeveColor: string, cuffColor: string, handColor = '#fbc69f') => {
      if (armPose !== 'normal') {
        drawOutstretchedArms();
        return;
      }
      const ay = y + 3 - Math.round(armSwing * 0.8);
      const ax = x - flip * 1 + Math.round(-armSwing * flip * 0.8);
      ctx.fillStyle = '#090d16';
      ctx.fillRect(ax - 3, ay - 1, 6, 11);
      ctx.fillStyle = sleeveColor;
      ctx.fillRect(ax - 2, ay, 4, 7);
      ctx.fillStyle = cuffColor;
      ctx.fillRect(ax - 2, ay + 6, 4, 2);
      ctx.fillStyle = handColor;
      ctx.fillRect(ax - 1.5, ay + 8, 3, 2);
    };

    switch (heroClass) {
      case 'Guerreiro':
        ctx.fillStyle = '#475569';
        ctx.fillRect(x - 6, y, 12, 16);
        ctx.fillStyle = '#b91c1c';
        ctx.fillRect(flip > 0 ? x : x - 4, y + 4, 4, 8);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(x - 6, y + 12, 12, 3);
        ctx.fillStyle = '#090d16';
        ctx.fillRect(x - 4, y - 3, 8, 8);
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(x - 3, y - 2, 6, 6);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(x - 3, y - 2, 4, 2);
        drawSideArm('#475569', '#94a3b8');
        break;

      case 'Cavaleiro':
      case 'Cavalheiro':
        ctx.fillStyle = '#1d4ed8';
        ctx.fillRect(x - 6, y, 12, 16);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(flip > 0 ? x + 1 : x - 5, y + 2, 4, 9);
        ctx.fillStyle = '#ca8a04';
        ctx.fillRect(x - 6, y + 12, 12, 3);
        ctx.fillStyle = '#090d16';
        ctx.fillRect(x - 4, y - 3, 8, 8);
        ctx.fillStyle = '#eab308';
        ctx.fillRect(x - 3, y - 2, 6, 6);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(x - 3, y - 2, 4, 2);
        drawSideArm('#1d4ed8', '#eab308', '#e2e8f0');
        break;

      case 'Ladrao':
        ctx.fillStyle = '#065f46';
        ctx.fillRect(x - 6, y, 12, 16);
        ctx.fillStyle = '#10b981';
        ctx.fillRect(x - 4, y + 1, 8, 6);
        ctx.fillStyle = '#78350f';
        ctx.fillRect(x - 6, y + 11, 12, 3);
        drawSideArm('#065f46', '#78350f');
        break;

      case 'Ninja':
      case 'Arqueiro':
        ctx.fillStyle = '#18181b';
        ctx.fillRect(x - 6, y, 12, 16);
        ctx.fillStyle = '#3f3f46';
        ctx.fillRect(x - 4, y + 1, 8, 5);
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(x - 6, y + 10, 12, 4);
        drawSideArm('#18181b', '#dc2626');
        break;

      case 'Monge':
      case 'Lutador':
        ctx.fillStyle = '#f4b384';
        ctx.fillRect(x - 5, y, 10, 15);
        ctx.fillStyle = '#d97706';
        ctx.fillRect(x - 6, y, 6, 15);
        ctx.fillStyle = '#18181b';
        ctx.fillRect(x - 6, y + 11, 12, 3);
        drawSideArm('#f4b384', '#f8fafc');
        break;

      case 'Mestre':
        ctx.fillStyle = '#f4b384';
        ctx.fillRect(x - 5, y, 10, 15);
        ctx.fillStyle = '#b91c1c';
        ctx.fillRect(x - 6, y, 6, 15);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(x - 6, y + 11, 12, 3);
        drawSideArm('#f4b384', '#facc15');
        break;

      case 'Mago Branco':
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(x - 6, y, 12, 16);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(x - 4, y + 1, 4, 14);
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(x - 5, y + 12, 3, 3);
        ctx.fillRect(x + 1, y + 12, 3, 3);
        drawSideArm('#f8fafc', '#dc2626');
        break;

      case 'Mago Branco Superior':
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x - 6, y, 12, 16);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(x - 6, y + 12, 12, 3);
        ctx.fillStyle = '#b91c1c';
        ctx.fillRect(x - 5, y + 4, 10, 2);
        drawSideArm('#ffffff', '#facc15');
        break;

      case 'Mago Negro':
      case 'Mago':
        ctx.fillStyle = '#1e3a8a';
        ctx.fillRect(x - 6, y, 12, 16);
        ctx.fillStyle = '#2563eb';
        ctx.fillRect(x - 4, y + 1, 8, 12);
        ctx.fillStyle = '#78350f';
        ctx.fillRect(x - 6, y + 11, 12, 3);
        drawSideArm('#1e3a8a', '#d97706', '#090d16');
        break;

      case 'Mago Negro Superior':
        ctx.fillStyle = '#4c1d95';
        ctx.fillRect(x - 6, y, 12, 16);
        ctx.fillStyle = '#7e22ce';
        ctx.fillRect(x - 4, y + 1, 8, 12);
        ctx.fillStyle = '#18181b';
        ctx.fillRect(x - 6, y + 11, 12, 3);
        drawSideArm('#4c1d95', '#facc15', '#090d16');
        break;

      case 'Mago Vermelho':
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(x - 6, y, 12, 16);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(flip > 0 ? x : x - 4, y, 4, 5);
        ctx.fillStyle = '#78350f';
        ctx.fillRect(x - 6, y + 11, 12, 3);
        drawSideArm('#dc2626', '#f8fafc');
        break;

      case 'Lifye':
        ctx.fillStyle = '#475569';
        ctx.fillRect(x - 5, y + 13, 10, 3);
        ctx.beginPath();
        ctx.moveTo(x - 5, y + 1);
        ctx.lineTo(x + 5, y + 1);
        ctx.lineTo(x + 7, y + 15);
        ctx.lineTo(x - 7, y + 15);
        ctx.closePath();
        ctx.fillStyle = '#93b5d9';
        ctx.fill();
        ctx.strokeStyle = '#090d16';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.fillStyle = '#090d16';
        ctx.fillRect(flip > 0 ? x + 2 : x - 4, y + 3, 2, 5);
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(x - 5, y - 2, 10, 4);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(x - 4, y - 2, 8, 2);
        drawSideArm('#bfdbfe', '#334155');
        break;

      case 'Lifye Despertada':
        ctx.fillStyle = '#090d16';
        ctx.fillRect(x - 6, y, 12, 16);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(flip > 0 ? x - 1 : x - 5, y, 6, 9);
        ctx.fillStyle = '#2563eb';
        ctx.fillRect(flip > 0 ? x + 2 : x - 4, y + 6, 2, 3);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(x - 2, y + 12, 1.5, 1.5);
        ctx.fillRect(x + 1, y + 12, 1.5, 1.5);
        ctx.fillStyle = '#2563eb';
        ctx.fillRect(x - 4, y - 1, 7, 2.5);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(x - 3, y - 1, 5, 1.2);
        ctx.fillStyle = '#090d16';
        ctx.fillRect(x - 2, y - 2, 4, 2);
        drawSideArm('#0f172a', '#2563eb');
        break;

      case 'Mago Vermelho Superior':
      case 'Alquimista':
      case 'Inventor':
      default:
        ctx.fillStyle = '#991b1b';
        ctx.fillRect(x - 6, y, 12, 16);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(x - 6, y, 12, 2);
        ctx.fillRect(x - 6, y + 11, 12, 3);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(flip > 0 ? x : x - 4, y + 2, 4, 4);
        drawSideArm('#991b1b', '#facc15');
        break;
    }
    return;
  }

  // Front / Back Torso
  ctx.fillStyle = '#090d16';
  ctx.fillRect(x - 9, y - 1, 18, 18);

  switch (heroClass) {
    case 'Guerreiro':
      ctx.fillStyle = '#475569';
      ctx.fillRect(x - 8, y, 16, 16);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(x - 8, y, 10, 4);
      ctx.fillStyle = '#090d16';
      ctx.fillRect(x - 11, y - 3, 7, 8);
      ctx.fillRect(x + 4, y - 3, 7, 8);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(x - 10, y - 2, 5, 6);
      ctx.fillRect(x + 5, y - 2, 5, 6);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(x - 10, y - 2, 4, 2);
      ctx.fillRect(x + 5, y - 2, 4, 2);
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(x - 4, y + 4, 8, 8);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(x - 8, y + 12, 16, 3);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(x - 2, y + 12, 4, 3);
      break;

    case 'Cavaleiro':
    case 'Cavalheiro':
      ctx.fillStyle = '#1d4ed8';
      ctx.fillRect(x - 8, y, 16, 16);
      ctx.fillStyle = '#090d16';
      ctx.fillRect(x - 11, y - 3, 8, 8);
      ctx.fillRect(x + 3, y - 3, 8, 8);
      ctx.fillStyle = '#eab308';
      ctx.fillRect(x - 10, y - 2, 6, 6);
      ctx.fillRect(x + 4, y - 2, 6, 6);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(x - 10, y - 2, 4, 2);
      ctx.fillRect(x + 4, y - 2, 4, 2);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(x - 4, y + 2, 8, 9);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x - 3, y + 3, 3, 5);
      ctx.fillStyle = '#ca8a04';
      ctx.fillRect(x - 8, y + 12, 16, 3);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(x - 1, y + 12, 2, 3);
      break;

    case 'Ladrao':
      ctx.fillStyle = '#065f46';
      ctx.fillRect(x - 8, y, 16, 16);
      ctx.fillStyle = '#10b981';
      ctx.fillRect(x - 6, y + 1, 10, 6);
      ctx.fillStyle = '#047857';
      ctx.fillRect(x - 6, y + 5, 12, 8);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(x - 8, y + 11, 16, 3);
      ctx.fillRect(x - 4, y + 1, 3, 12);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(x - 2, y + 11, 3, 3);
      break;

    case 'Ninja':
    case 'Arqueiro':
      ctx.fillStyle = '#18181b';
      ctx.fillRect(x - 8, y, 16, 16);
      ctx.fillStyle = '#3f3f46';
      ctx.fillRect(x - 6, y + 1, 10, 5);
      ctx.fillStyle = '#27272a';
      ctx.fillRect(x - 6, y + 6, 12, 6);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(x - 8, y + 10, 16, 4);
      ctx.fillStyle = '#f87171';
      ctx.fillRect(x - 6, y + 10, 8, 1.5);
      break;

    case 'Monge':
    case 'Lutador':
      ctx.fillStyle = '#f4b384';
      ctx.fillRect(x - 7, y, 14, 15);
      ctx.fillStyle = '#fed7aa';
      ctx.fillRect(x - 5, y + 1, 5, 6);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(x - 8, y, 5, 15);
      ctx.fillRect(x + 3, y, 5, 15);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(x - 8, y, 3, 7);
      ctx.fillStyle = '#18181b';
      ctx.fillRect(x - 8, y + 11, 16, 3);
      break;

    case 'Mestre':
      ctx.fillStyle = '#f4b384';
      ctx.fillRect(x - 7, y, 14, 15);
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(x - 8, y, 5, 15);
      ctx.fillRect(x + 3, y, 5, 15);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(x - 8, y, 3, 7);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(x - 8, y + 11, 16, 3);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(x - 3, y + 11, 6, 2);
      break;

    case 'Mago Branco':
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(x - 8, y, 16, 16);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(x + 3, y + 1, 5, 14);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(x - 7, y + 12, 4, 3);
      ctx.fillRect(x - 1, y + 12, 3, 3);
      ctx.fillRect(x + 4, y + 12, 3, 3);
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(x - 2, y + 2, 4, 3);
      break;

    case 'Mago Branco Superior':
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x - 8, y, 16, 16);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(x - 8, y + 12, 16, 3);
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(x - 6, y + 4, 12, 2);
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(x, y + 3, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x - 1, y + 2, 1, 1);
      break;

    case 'Mago Negro':
    case 'Mago':
      ctx.fillStyle = '#1e3a8a';
      ctx.fillRect(x - 8, y, 16, 16);
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(x - 6, y + 1, 10, 12);
      ctx.fillStyle = '#60a5fa';
      ctx.fillRect(x - 5, y + 1, 4, 6);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(x - 8, y + 11, 16, 3);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(x - 2, y + 11, 4, 3);
      break;

    case 'Mago Negro Superior':
      ctx.fillStyle = '#4c1d95';
      ctx.fillRect(x - 8, y, 16, 16);
      ctx.fillStyle = '#7e22ce';
      ctx.fillRect(x - 6, y + 1, 10, 12);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(x - 2, y + 3, 4, 8);
      ctx.fillStyle = '#c084fc';
      ctx.fillRect(x - 1, y + 4, 2, 6);
      ctx.fillStyle = '#18181b';
      ctx.fillRect(x - 8, y + 11, 16, 3);
      break;

    case 'Mago Vermelho':
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(x - 8, y, 16, 16);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(x - 7, y + 1, 8, 9);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(x - 4, y, 8, 5);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(x - 8, y + 11, 16, 3);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(x - 1, y + 2, 2, 2);
      break;

    case 'Lifye':
      ctx.fillStyle = '#475569';
      ctx.fillRect(x - 7, y + 13, 14, 3);
      ctx.beginPath();
      ctx.moveTo(x - 7, y + 1);
      ctx.lineTo(x + 7, y + 1);
      ctx.lineTo(x + 10, y + 15);
      ctx.lineTo(x - 10, y + 15);
      ctx.closePath();
      ctx.fillStyle = '#93b5d9';
      ctx.fill();
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = '#bfdbfe';
      ctx.fillRect(x - 5, y + 3, 6, 9);
      ctx.fillStyle = '#090d16';
      ctx.fillRect(x - 2, y + 3, 3, 5);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(x - 7, y - 2, 14, 4);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(x - 6, y - 2, 10, 2);
      break;

    case 'Lifye Despertada':
      ctx.fillStyle = '#090d16';
      ctx.fillRect(x - 8, y, 16, 16);
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(x - 7, y);
      ctx.lineTo(x + 7, y);
      ctx.lineTo(x + 3, y + 8);
      ctx.lineTo(x, y + 11);
      ctx.lineTo(x - 3, y + 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(x - 5, y + 6, 2, 3);
      ctx.fillRect(x + 3, y + 6, 2, 3);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(x - 4, y + 11, 1.5, 1.5);
      ctx.fillRect(x + 2.5, y + 11, 1.5, 1.5);
      ctx.fillRect(x - 0.7, y + 13, 1.5, 1.5);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x - 9, y + 2, 3, 9);
      ctx.fillRect(x + 6, y + 2, 3, 9);
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(x - 11, y - 1, 4, 2.5);
      ctx.fillRect(x + 7, y - 1, 4, 2.5);
      ctx.fillRect(x - 9, y + 10, 3, 3);
      ctx.fillRect(x + 6, y + 10, 3, 3);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(x - 11, y - 1, 3, 1.2);
      ctx.fillRect(x + 8, y - 1, 3, 1.2);
      ctx.fillStyle = '#090d16';
      ctx.fillRect(x - 3, y - 2, 6, 2);
      break;

    case 'Mago Vermelho Superior':
    case 'Alquimista':
    case 'Inventor':
    default:
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(x - 8, y, 16, 16);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(x - 7, y + 1, 8, 10);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(x - 8, y, 16, 2);
      ctx.fillRect(x - 8, y + 11, 16, 3);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x - 3, y + 1, 6, 4);
      break;
  }

  if (armPose !== 'normal') {
    drawOutstretchedArms();
  }
}

// Draw Stylized 16-bit Character Head, Hair, Eyes & Hats (with Side Profile + Low-HP & Debuff Expressions)
function drawHead(
  ctx: CanvasRenderingContext2D,
  heroClass: HeroClass,
  x: number,
  y: number,
  facingDir: FacingDir,
  glanceOffsetX = 0,
  isLowHp = false,
  nowMs = Date.now(),
  debuffVisuals?: {
    isPoisoned?: boolean;
    isBlind?: boolean;
    isSilenced?: boolean;
    isCalmOnFire?: boolean;
    isPushingMoving?: boolean;
  }
) {
  const isSide = facingDir === 2 || facingDir === 3;
  const flip = facingDir === 2 ? -1 : 1;
  const isPoisoned = Boolean(debuffVisuals?.isPoisoned);
  const isBlind = Boolean(debuffVisuals?.isBlind);
  const isSilenced = Boolean(debuffVisuals?.isSilenced);
  const isCalmOnFire = Boolean(debuffVisuals?.isCalmOnFire);
  const isPushingMoving = Boolean(debuffVisuals?.isPushingMoving);

  // Base head silhouette outline
  ctx.fillStyle = '#090d16';
  ctx.beginPath();
  ctx.arc(x, y, 8.2, 0, Math.PI * 2);
  ctx.fill();

  // Warm shaded skin (tinted slightly pale green when poisoned)
  ctx.fillStyle = isPoisoned ? '#c5dfb3' : '#fbc69f';
  ctx.beginPath();
  ctx.arc(x, y, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = isPoisoned ? '#dcfce7' : '#ffe1c6';
  ctx.beginPath();
  ctx.arc(x - (isSide ? -flip * 1.5 : 1.5), y - 1.5, 4, 0, Math.PI * 2);
  ctx.fill();

  // Expressive anime eyes (or blindfold/dizzy/calm fire expression)
  if (facingDir !== 1 && !heroClass.includes('Mago Negro') && heroClass !== 'Cavaleiro') {
    const drawEye = (ex: number) => {
      const gx = ex + glanceOffsetX;
      if (isPoisoned) {
        // Woozy half-closed / crooked eyes
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(gx, y - 0.5, 2.5, 2);
        ctx.fillStyle = '#4c1d95';
        ctx.fillRect(gx + (Math.floor(nowMs / 240) % 2 === 0 ? 0.8 : 0), y, 1.5, 1.5);
        ctx.fillStyle = '#365314';
        ctx.fillRect(gx - 0.3, y - 1.4, 3, 1.1);
      } else if (isCalmOnFire) {
        // Unfazed stoic deadpan eyes while burning
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(gx, y - 0.2, 2.5, 2.2);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(gx + 0.5, y + 0.4, 1.8, 1.6);
        ctx.fillStyle = '#e5a375';
        ctx.fillRect(gx - 0.2, y - 1.2, 3, 1.3);
      } else if (heroClass === 'Lifye' || heroClass === 'Lifye Despertada') {
        ctx.fillStyle = '#090d16';
        ctx.fillRect(gx - 0.5, y - 1.5, 3, 1.2);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(gx, y - 0.5, 2.2, isLowHp ? 1.5 : 2.4);
        if (!isLowHp) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(gx, y - 0.5, 1, 1);
        }
      } else {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(gx, y - 1, 2.5, 3);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(gx + 0.5, y, 2, 2);
        if (!isLowHp) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(gx, y - 1, 1, 1);
        }
      }

      if (isLowHp && !isPoisoned && !isCalmOnFire) {
        // Heavy droopy half-closed eyelid + tired dark under-eye bag
        ctx.fillStyle = '#e5a375';
        ctx.fillRect(gx - 0.3, y - 1.6, 3, 1.8);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(gx, y + 0.1, 2.4, 0.9);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.38)';
        ctx.fillRect(gx, y + 2.1, 2.5, 1);
      }
    };
    if (facingDir === 2) {
      drawEye(x - 5.2);
    } else if (facingDir === 3) {
      drawEye(x + 2.7);
    } else {
      drawEye(x - 4.2);
      drawEye(x + 1.8);
    }
  }

  // Mouth cue: deadpan calm line on burn, or tired panting mouth on low HP
  if (isCalmOnFire && !isSilenced && facingDir !== 1 && !heroClass.includes('Mago Negro') && heroClass !== 'Cavaleiro' && heroClass !== 'Ninja' && heroClass !== 'Arqueiro') {
    if (facingDir === 0) {
      ctx.fillStyle = '#7c2d12';
      ctx.fillRect(x - 1.5, y + 3.5, 3, 1);
    } else {
      ctx.fillStyle = '#7c2d12';
      ctx.fillRect(flip > 0 ? x + 2.5 : x - 4.5, y + 3.5, 2, 1);
    }
  } else if (isLowHp && !isSilenced && facingDir !== 1 && !heroClass.includes('Mago Negro') && heroClass !== 'Cavaleiro' && heroClass !== 'Ninja' && heroClass !== 'Arqueiro') {
    if (facingDir === 0) {
      ctx.fillStyle = '#7f1d1d';
      ctx.fillRect(x - 1.5, y + 3.2, 3, 1.2);
      ctx.fillStyle = '#090d16';
      ctx.fillRect(x - 2, y + 4.1, 1, 0.8);
      ctx.fillRect(x + 1, y + 4.1, 1, 0.8);
    } else {
      ctx.fillStyle = '#7f1d1d';
      ctx.fillRect(flip > 0 ? x + 2.5 : x - 4.5, y + 3.2, 2, 1.2);
    }
  }

  // Class Headwear / Hair / Hats with crisp 1px dark ink outlines
  ctx.strokeStyle = '#090d16';
  ctx.lineWidth = 1.4;

  switch (heroClass) {
    case 'Guerreiro':
      ctx.fillStyle = '#b91c1c';
      ctx.beginPath();
      ctx.arc(x, y - 2, 7.8, Math.PI * 0.9, Math.PI * 2.1);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(x - 4, y - 9, 5, 4);
      if (isSide) {
        ctx.fillStyle = '#b91c1c';
        ctx.fillRect(flip > 0 ? x - 8 : x + 2, y - 2, 6, 7);
      } else {
        ctx.fillRect(x - 8, y - 2, 3, 6);
        ctx.fillRect(x + 5, y - 2, 3, 6);
      }
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(x - 6, y - 4, 12, 2.5);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(x - 4, y - 4, 5, 1);
      break;

    case 'Cavaleiro':
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.arc(x, y - 1, 8.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(x - 5, y - 7, 6, 4);
      if (facingDir !== 1) {
        ctx.fillStyle = '#0f172a';
        if (isSide) {
          ctx.fillRect(flip > 0 ? x : x - 7, y - 2, 7, 3);
          ctx.fillStyle = isLowHp ? '#f87171' : '#38bdf8';
          ctx.fillRect(flip > 0 ? x + 3 : x - 5, y - 1, 2.5, isLowHp ? 1 : 1.5);
        } else {
          ctx.fillRect(x - 5, y - 2, 10, 3);
          ctx.fillStyle = isLowHp ? '#f87171' : '#38bdf8';
          ctx.fillRect(x - 3.5, y - 1, 2, isLowHp ? 1 : 1.5);
          ctx.fillRect(x + 1.5, y - 1, 2, isLowHp ? 1 : 1.5);
        }
      }
      ctx.fillStyle = '#eab308';
      ctx.beginPath();
      ctx.moveTo(x - 2.5, y - 7);
      ctx.lineTo(x + 2.5, y - 7);
      ctx.lineTo(x - (isSide ? flip * 2 : 0), y - 15);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;

    case 'Cavalheiro':
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(x, y - 2, 8, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (isSide) {
        ctx.fillRect(flip > 0 ? x - 8 : x + 1, y - 2, 7, 7);
      } else {
        ctx.fillRect(x - 8, y - 2, 3, 7);
        ctx.fillRect(x + 5, y - 2, 3, 7);
      }
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(x - 5, y - 5, 10, 2);
      break;

    case 'Ladrao':
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.arc(x, y - 2, 8, Math.PI * 0.9, Math.PI * 2.1);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(x - 6, y - 5, 8, 2);
      ctx.fillStyle = '#0369a1';
      ctx.fillRect(isSide ? x - flip * 9 : x - 10, y - 2, 3, 5);
      break;

    case 'Ninja':
    case 'Arqueiro':
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.arc(x, y - 2, 8, Math.PI * 0.8, Math.PI * 2.2);
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(isSide ? (flip > 0 ? x - 3 : x - 6) : x - 6, y + 1, isSide ? 9 : 12, 6);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(x - 7, y - 4, 14, 2.5);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(isSide ? x + flip * 2 : x - 3, y - 4, isSide ? 4 : 6, 2.5);
      break;

    case 'Monge':
    case 'Lutador':
      ctx.fillStyle = '#292524';
      ctx.beginPath();
      ctx.arc(x, y - 2, 7.8, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (isSide) {
        ctx.fillRect(flip > 0 ? x - 7 : x + 2, y - 2, 5, 5);
      } else {
        ctx.fillRect(x - 7, y - 2, 2.5, 4);
        ctx.fillRect(x + 4.5, y - 2, 2.5, 4);
      }
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(x - 7, y - 4, 14, 3);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(x - 4, y - 4, 5, 1);
      break;

    case 'Mestre':
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(x, y - 2, 8.2, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (isSide) {
        ctx.fillRect(flip > 0 ? x - 8 : x + 2, y - 2, 6, 7);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(flip > 0 ? x + 2 : x - 6, y + 3, 4, 5);
      } else {
        ctx.fillRect(x - 8, y - 2, 3, 7);
        ctx.fillRect(x + 5, y - 2, 3, 7);
        if (facingDir !== 1) {
          ctx.fillStyle = '#e2e8f0';
          ctx.fillRect(x - 3, y + 3, 6, 5);
        }
      }
      ctx.fillStyle = '#facc15';
      ctx.fillRect(x - 7, y - 4, 14, 3);
      break;

    case 'Mago Branco':
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x, y - 2, 8.4, Math.PI * 0.8, Math.PI * 2.2);
      ctx.fill();
      ctx.stroke();
      if (isSide) {
        ctx.fillRect(flip > 0 ? x - 8 : x + 1, y - 3, 7, 8);
      } else {
        ctx.fillRect(x - 8, y - 3, 3, 7);
        ctx.fillRect(x + 5, y - 3, 3, 7);
      }
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(x - 6, y - 6, 12, 2);
      break;

    case 'Mago Branco Superior':
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x, y - 2, 8.8, Math.PI * 0.8, Math.PI * 2.2);
      ctx.fill();
      ctx.stroke();
      if (isSide) {
        ctx.fillRect(flip > 0 ? x - 8 : x + 1, y - 3, 7, 9);
      } else {
        ctx.fillRect(x - 8.5, y - 3, 3.5, 8);
        ctx.fillRect(x + 5, y - 3, 3.5, 8);
      }
      ctx.fillStyle = '#facc15';
      ctx.fillRect(x - 6, y - 6, 12, 2.5);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(isSide ? x + flip * 2 : x - 1, y - 7, 2, 2.5);
      break;

    case 'Mago Negro':
    case 'Mago':
      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.moveTo(x - 12, y - 2);
      ctx.lineTo(x + 12, y - 2);
      ctx.lineTo(x + (isSide ? -flip * 4 : 3), y - 19);
      ctx.lineTo(x + (isSide ? -flip * 8 : -2), y - 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.moveTo(x - 7, y - 2);
      ctx.lineTo(x + 5, y - 2);
      ctx.lineTo(x - (isSide ? flip * 3 : 0), y - 16);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#020617';
      ctx.fillRect(x - 6, y - 2, 12, 7);
      if (facingDir !== 1) {
        ctx.fillStyle = '#fef08a';
        const eyeH = isLowHp ? 1.1 : 2;
        if (isSide) {
          ctx.fillRect(flip > 0 ? x + 2.2 : x - 4.7, y + (isLowHp ? 0.6 : 0), 2.5, eyeH);
        } else {
          ctx.fillRect(x - 4, y + (isLowHp ? 0.6 : 0), 2.5, eyeH);
          ctx.fillRect(x + 1.5, y + (isLowHp ? 0.6 : 0), 2.5, eyeH);
        }
      }
      break;

    case 'Mago Negro Superior':
      ctx.fillStyle = '#3b0764';
      ctx.beginPath();
      ctx.moveTo(x - 12, y - 2);
      ctx.lineTo(x + 12, y - 2);
      ctx.lineTo(x + (isSide ? -flip * 4 : 3), y - 20);
      ctx.lineTo(x + (isSide ? -flip * 8 : -2), y - 19);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#6b21a8';
      ctx.beginPath();
      ctx.moveTo(x - 7, y - 2);
      ctx.lineTo(x + 5, y - 2);
      ctx.lineTo(x - (isSide ? flip * 3 : 0), y - 17);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.fillRect(x - 1.5, y - 11, 3, 3);
      ctx.fillStyle = '#020617';
      ctx.fillRect(x - 6, y - 2, 12, 7);
      if (facingDir !== 1) {
        ctx.fillStyle = '#f43f5e';
        const eyeH = isLowHp ? 1.1 : 2;
        if (isSide) {
          ctx.fillRect(flip > 0 ? x + 2.2 : x - 4.7, y + (isLowHp ? 0.6 : 0), 2.5, eyeH);
        } else {
          ctx.fillRect(x - 4, y + (isLowHp ? 0.6 : 0), 2.5, eyeH);
          ctx.fillRect(x + 1.5, y + (isLowHp ? 0.6 : 0), 2.5, eyeH);
        }
      }
      break;

    case 'Mago Vermelho':
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      if (isSide) {
        ctx.moveTo(x - flip * 2, y - 4);
        ctx.lineTo(x - flip * 12, y - 15);
        ctx.lineTo(x - flip * 6, y - 7);
      } else {
        ctx.moveTo(x + 4, y - 4);
        ctx.lineTo(x + 13, y - 15);
        ctx.lineTo(x + 8, y - 7);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#b91c1c';
      ctx.beginPath();
      ctx.moveTo(x - 11, y - 2);
      ctx.lineTo(x + 11, y - 2);
      ctx.lineTo(x + 3, y - 13);
      ctx.lineTo(x - 7, y - 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(x - 8, y - 4, 16, 2.5);
      break;

    case 'Lifye':
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.arc(x, y - 2, 8.6, Math.PI * 0.85, Math.PI * 2.15);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#dbeafe';
      if (isSide) {
        ctx.fillRect(flip > 0 ? x - 8 : x + 2, y - 2, 6, 8);
        ctx.fillRect(flip > 0 ? x + 4 : x - 6, y - 2, 2, 7.5);
        ctx.fillRect(x - 4, y - 9, 8, 4);
        ctx.fillStyle = '#090d16';
        ctx.fillRect(x - 1, y - 5, 2.2, 3);
      } else {
        ctx.fillRect(x - 7.6, y - 2, 1.8, 7.5);
        ctx.fillRect(x + 5.8, y - 2, 1.8, 7.5);
        ctx.fillRect(x - 5, y - 9, 10, 4);
        ctx.fillRect(x - 3, y - 6, 6, 3);
        ctx.fillStyle = '#090d16';
        ctx.fillRect(x - 7, y - 5, 2, 3);
        ctx.fillRect(x + 5, y - 5, 2, 3);
      }
      break;

    case 'Lifye Despertada':
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.arc(x, y - 2, 8.6, Math.PI * 0.85, Math.PI * 2.15);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e2e8f0';
      if (isSide) {
        ctx.fillRect(flip > 0 ? x - 8 : x + 2, y - 2, 6, 8.5);
        ctx.fillRect(flip > 0 ? x + 4 : x - 6, y - 2, 2, 7.5);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(x - 4, y - 9, 8, 4);
        ctx.fillStyle = '#090d16';
        ctx.fillRect(flip > 0 ? x + 3 : x - 5, y - 7, 2, 5);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(flip > 0 ? x + 3.5 : x - 4.5, y - 5, 1, 1.5);
      } else {
        ctx.fillRect(x - 7.5, y - 2, 1.8, 8);
        ctx.fillRect(x + 5.7, y - 2, 1.8, 8);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(x - 5, y - 9, 10, 4);
        ctx.fillRect(x - 4, y - 6, 3, 3.5);
        ctx.fillRect(x + 1, y - 6, 3, 3.5);
        ctx.fillStyle = '#090d16';
        ctx.fillRect(x - 1, y - 8, 2, 6);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(x - 0.5, y - 5.5, 1, 1.5);
      }
      break;

    case 'Mago Vermelho Superior':
    case 'Alquimista':
    case 'Inventor':
    default:
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      if (isSide) {
        ctx.moveTo(x - flip * 2, y - 4);
        ctx.lineTo(x - flip * 13, y - 16);
        ctx.lineTo(x - flip * 6, y - 8);
      } else {
        ctx.moveTo(x + 4, y - 4);
        ctx.lineTo(x + 14, y - 16);
        ctx.lineTo(x + 8, y - 8);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#7f1d1d';
      ctx.beginPath();
      ctx.moveTo(x - 12, y - 2);
      ctx.lineTo(x + 12, y - 2);
      ctx.lineTo(x + 4, y - 14);
      ctx.lineTo(x - 8, y - 13);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.fillRect(x - 9, y - 4, 18, 2);
      break;
  }

  // Animated temple sweat drop when exhausted / low HP or pushing frozen ally
  if (isLowHp || isPushingMoving) {
    const sweatY = y - 3 + ((nowMs * 0.008) % 3);
    const sweatX = isSide ? x - flip * 2 : x + 6;
    ctx.fillStyle = '#090d16';
    ctx.fillRect(sweatX - 0.5, sweatY - 0.5, 3, 4);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(sweatX, sweatY, 2, 3);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(sweatX, sweatY, 1, 1);
  }

  // BLIND DEBUFF: Cloth blindfold wrapped across eyes
  if (isBlind) {
    ctx.save();
    ctx.fillStyle = '#090d16';
    ctx.fillRect(x - 7.5, y - 2, 15, 4);
    ctx.fillStyle = '#27272a';
    ctx.fillRect(x - 6.5, y - 1.2, 13, 2.5);
    ctx.fillStyle = '#52525b';
    ctx.fillRect(x - 4, y - 1.2, 6, 1);
    if (facingDir === 1 || isSide) {
      const knotX = isSide ? (x - flip * 8) : (x - 1);
      ctx.fillStyle = '#090d16';
      ctx.fillRect(knotX, y - 1, 3, 4);
      ctx.fillStyle = '#3f3f46';
      ctx.fillRect(knotX + 0.5, y - 0.5, 2, 3);
    }
    ctx.restore();
  }

  // SILENCE DEBUFF: Adhesive tape sealed across the mouth
  if (isSilenced && facingDir !== 1) {
    ctx.save();
    const tapeY = y + 2.2;
    if (isSide) {
      const tapeX = flip > 0 ? x + 1.5 : x - 6.5;
      ctx.fillStyle = '#090d16';
      ctx.fillRect(tapeX - 0.5, tapeY - 0.5, 6, 3.8);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(tapeX, tapeY, 5, 2.8);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(tapeX + 1, tapeY + 1, 3, 0.8);
    } else {
      ctx.fillStyle = '#090d16';
      ctx.fillRect(x - 4, tapeY - 0.5, 8, 4);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(x - 3.2, tapeY, 6.4, 3);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(x - 2, tapeY + 1, 4, 0.9);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(x - 3.2, tapeY, 1, 3);
      ctx.fillRect(x + 2.2, tapeY, 1, 3);
    }
    ctx.restore();
  }
}

// Draw Outlined Class Weapon Carried in Hand (Mages carry staffs in hand; Warriors/Knights/WhiteMage use back; Thieves/Lifye store weapons)
function drawWeaponOrGear(
  ctx: CanvasRenderingContext2D,
  heroClass: HeroClass,
  x: number,
  y: number,
  facingDir: FacingDir,
  isMoving: boolean,
  walkPhase: number
) {
  const armSwing = isMoving ? Math.sin(walkPhase * Math.PI * 2) * 3 : 0;
  const isSide = facingDir === 2 || facingDir === 3;
  const flip = facingDir === 2 ? -1 : 1;

  switch (heroClass) {
    // Weapons carried stored on back or waist during exploration
    case 'Guerreiro':
    case 'Cavaleiro':
    case 'Cavalheiro':
    case 'Ladrao':
    case 'Ninja':
    case 'Arqueiro':
    case 'Mago Branco':
    case 'Mago Branco Superior':
    case 'Lifye':
    case 'Lifye Despertada':
      break;

    case 'Monge':
    case 'Lutador':
      if (isSide) {
        ctx.fillStyle = '#090d16';
        ctx.fillRect(x + flip * (3 - armSwing * 0.9) - 2, y + 3, 6, 6);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(x + flip * (3 - armSwing * 0.9) - 1, y + 4, 4, 4);
      } else {
        ctx.fillStyle = '#090d16';
        ctx.fillRect(x - 11, y + 2 + armSwing, 6, 6);
        ctx.fillRect(x + 6, y + 2 - armSwing, 6, 6);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(x - 10, y + 3 + armSwing, 4, 4);
        ctx.fillRect(x + 7, y + 3 - armSwing, 4, 4);
      }
      break;

    case 'Mestre':
      if (isSide) {
        ctx.fillStyle = '#090d16';
        ctx.beginPath();
        ctx.arc(x + flip * (3 - armSwing * 0.9), y + 5, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(x + flip * (3 - armSwing * 0.9), y + 5, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x + flip * (3 - armSwing * 0.9) - 1, y + 4, 2, 2);
      } else {
        ctx.fillStyle = '#090d16';
        ctx.beginPath();
        ctx.arc(x - 8, y + 5 + armSwing, 4.5, 0, Math.PI * 2);
        ctx.arc(x + 9, y + 5 - armSwing, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(x - 8, y + 5 + armSwing, 3.5, 0, Math.PI * 2);
        ctx.arc(x + 9, y + 5 - armSwing, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x - 9, y + 4 + armSwing, 2, 2);
        ctx.fillRect(x + 8, y + 4 - armSwing, 2, 2);
      }
      break;

    case 'Mago Negro':
    case 'Mago':
      ctx.save();
      if (isSide) {
        ctx.translate(x + flip * (5 - armSwing * 0.7), y - 1);
        ctx.rotate(flip * 0.16);
      } else {
        ctx.translate(x + 9, y - 2 - armSwing);
      }
      ctx.fillStyle = '#090d16';
      ctx.fillRect(-1, -13, 4.5, 24);
      ctx.fillStyle = '#451a03';
      ctx.fillRect(0, -12, 2.5, 22);
      ctx.fillStyle = '#818cf8';
      ctx.beginPath();
      ctx.arc(1.2, -13, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(1.2, -13, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      break;

    case 'Mago Negro Superior':
      ctx.save();
      if (isSide) {
        ctx.translate(x + flip * (5 - armSwing * 0.7), y - 2);
        ctx.rotate(flip * 0.16);
      } else {
        ctx.translate(x + 9, y - 3 - armSwing);
      }
      ctx.fillStyle = '#090d16';
      ctx.fillRect(-1, -14, 4.5, 25);
      ctx.fillStyle = '#18181b';
      ctx.fillRect(0, -13, 2.5, 23);
      ctx.fillStyle = '#c084fc';
      ctx.beginPath();
      ctx.arc(1.2, -14, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.arc(1.2, -14, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      break;

    case 'Mago Vermelho':
      ctx.save();
      if (isSide) {
        ctx.translate(x + flip * (5 - armSwing * 0.7), y);
        ctx.rotate(flip * 0.16);
      } else {
        ctx.translate(x + 9, y - 1 - armSwing);
      }
      ctx.fillStyle = '#090d16';
      ctx.fillRect(-1, -13, 4.5, 24);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(0, -12, 2.5, 22);
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(1.2, -13, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(1.2, -13, 1.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      break;

    case 'Mago Vermelho Superior':
    case 'Alquimista':
    case 'Inventor':
    default:
      ctx.save();
      if (isSide) {
        ctx.translate(x + flip * (5 - armSwing * 0.7), y - 1);
        ctx.rotate(flip * 0.16);
      } else {
        ctx.translate(x + 9, y - 2 - armSwing);
      }
      ctx.fillStyle = '#090d16';
      ctx.fillRect(-1, -14, 4.5, 25);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(0, -13, 2.5, 23);
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(1.2, -14, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(1.2, -14, 1.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      break;
  }
}

// ==========================================
// DETAILED MAP ENEMY & BOSS SPRITE DRAWING
// ==========================================
export function drawMapEnemy(
  ctx: CanvasRenderingContext2D,
  enemy: Enemy | { id: string; name: string; x: number; y: number; emoji: string; type: EnemyType; heroClass?: HeroClass; stats?: EntityStats; weapon?: Weapon; facingDir?: 0 | 1 | 2 | 3 },
  screenX: number,
  screenY: number,
  timestamp: number
) {
  ctx.save();

  if (enemy.heroClass) {
    const idleHero: Hero = {
      id: enemy.id,
      name: enemy.name || enemy.heroClass,
      heroClass: enemy.heroClass,
      level: 50,
      exp: 0,
      stats: {} as any,
      weapon: {} as any,
      emoji: '',
      magics: []
    };
    drawPartyHero(ctx, idleHero, screenX, screenY + 4, 0, 0, false, 0);
    ctx.restore();
    return;
  }

  const isBoss = enemy.type === 'boss' || enemy.type?.startsWith('boss_') || enemy.id === 'boss' || enemy.id.startsWith('boss_') || enemy.id.startsWith('mini_boss_');
  const isMiniBoss = enemy.id.startsWith('mini_boss_') || enemy.type?.startsWith('mini_boss_');
  const isRiftWoman = enemy.id === 'boss_secret_rift' || enemy.type === 'boss_secret_rift';

  // Ground Shadow (bosses grounded directly on the floor, no floating)
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.beginPath();
  ctx.ellipse(screenX, screenY + 16, isBoss ? 20 : 13, isBoss ? 6 : 4, 0, 0, Math.PI * 2);
  ctx.fill();

  if (isBoss) {
    // Subtle, gentle ambient boss aura with significantly reduced brightness
    let colorInner = 'rgba(147, 51, 234, 0.25)';
    let colorOuter = 'rgba(88, 28, 135, 0.04)';
    if (enemy.id === 'boss_terra' || enemy.type === 'boss_terra' || enemy.id === 'mini_boss_terra') {
      colorInner = 'rgba(34, 197, 94, 0.22)';
      colorOuter = 'rgba(22, 101, 52, 0.04)';
    } else if (enemy.id === 'boss_fogo' || enemy.type === 'boss_fogo' || enemy.id === 'mini_boss_fogo') {
      colorInner = 'rgba(239, 68, 68, 0.25)';
      colorOuter = 'rgba(185, 28, 28, 0.04)';
    } else if (enemy.id === 'boss_agua' || enemy.type === 'boss_agua' || enemy.id === 'mini_boss_agua') {
      colorInner = 'rgba(56, 189, 248, 0.25)';
      colorOuter = 'rgba(3, 105, 161, 0.04)';
    } else if (enemy.id === 'boss_ar' || enemy.type === 'boss_ar' || enemy.id === 'mini_boss_ar') {
      colorInner = 'rgba(250, 204, 21, 0.22)';
      colorOuter = 'rgba(202, 138, 4, 0.04)';
    } else if (enemy.id === 'boss_desafio' || enemy.type === 'boss_desafio' || enemy.id === 'mini_boss_desafio') {
      colorInner = 'rgba(168, 85, 247, 0.25)';
      colorOuter = 'rgba(107, 33, 168, 0.04)';
    } else if (enemy.id === 'boss_secret_rift' || enemy.type === 'boss_secret_rift') {
      colorInner = 'rgba(217, 70, 239, 0.26)';
      colorOuter = 'rgba(34, 211, 238, 0.05)';
    }

    const bossAuraCvs = getBossAuraCanvas(colorInner, colorOuter);
    const yOff = screenY + 4;

    if (bossAuraCvs) {
      ctx.save();
      const pulseAnim = 0.94 + Math.sin(timestamp / 420) * 0.06;
      const sz = Math.round((isMiniBoss ? 38 : 46) * pulseAnim);
      ctx.drawImage(bossAuraCvs, screenX - sz * 0.5, yOff - sz * 0.5 - 2, sz, sz);
      ctx.restore();
    }

    if (isRiftWoman) {
      const enemyObj = enemy as Partial<Enemy>;
      const riftWomanHero = {
        id: enemy.id,
        name: enemy.name || 'Mulher Misteriosa',
        heroClass: 'Lifye Despertada' as HeroClass,
        stats: enemyObj.stats || { hp: 1000, maxHp: 1000 },
        weapon: enemyObj.weapon || { id: 'w_secret', name: 'Submetralhadora', type: 'ranged', damage: 95 },
        debuffs: [],
      } as unknown as Hero;
      const facing = (typeof enemyObj.facingDir === 'number' ? enemyObj.facingDir : 1) as FacingDir;
      drawPartyHero(
        ctx,
        riftWomanHero,
        screenX,
        yOff,
        facing,
        0,
        false,
        0
      );
    } else {
      const bossSprite = getBossMapSpriteCanvas(enemy.id, enemy.type);
      if (bossSprite) {
        const drawSize = isMiniBoss ? 44 : 50;
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(
          bossSprite,
          Math.round(screenX - drawSize / 2),
          Math.round(yOff - drawSize / 2 - 2),
          drawSize,
          drawSize
        );
        ctx.restore();
      }
    }
  } else if (enemy.type === 'bandido' || enemy.type === 'cavaleiro_renegado') {
    const bob = Math.sin(timestamp / 220 + enemy.x) * 1.5;
    const x = Math.round(screenX);
    const y = Math.round(screenY + bob);
    const isKnight = enemy.type === 'cavaleiro_renegado';

    // 1px dark outline silhouette
    ctx.fillStyle = '#090d16';
    ctx.fillRect(x - 10, y - 16, 20, 28);

    if (isKnight) {
      // Dark steel armored renegade knight + crimson cape & plume
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(x - 9, y - 6, 18, 16); // Cape
      ctx.fillStyle = '#334155';
      ctx.fillRect(x - 7, y - 6, 14, 14); // Plate armor
      ctx.fillStyle = '#475569';
      ctx.fillRect(x - 6, y - 14, 12, 9); // Helm
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(x - 2, y - 18, 5, 4); // Plume
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(x - 4, y - 10, 3, 2); // Visor glow L
      ctx.fillRect(x + 1, y - 10, 3, 2); // Visor glow R
      // Steel broadsword
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(x + 8, y - 12, 3, 14);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(x + 6, y + 1, 7, 2);
    } else {
      // Hooded bandit + crimson mask + dagger
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(x - 8, y - 5, 16, 15); // Cloak torso
      ctx.fillStyle = '#7c2d12';
      ctx.fillRect(x - 6, y - 3, 12, 11); // Leather vest
      ctx.fillStyle = '#334155';
      ctx.fillRect(x - 7, y - 14, 14, 10); // Hood
      ctx.fillStyle = '#f1c27d';
      ctx.fillRect(x - 4, y - 11, 8, 4); // Eyes brow
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(x - 5, y - 8, 10, 4); // Red mask
      ctx.fillStyle = '#facc15';
      ctx.fillRect(x - 3, y - 10, 2, 2);
      ctx.fillRect(x + 1, y - 10, 2, 2);
      // Curved dagger
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(x + 7, y - 5, 4, 8);
    }

    const label = (enemy.name || (isKnight ? 'CAVALEIRO RENEGADO' : 'BANDIDO')).toUpperCase();
    ctx.font = 'bold 9px monospace';
    const textW = ctx.measureText(label).width;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.fillRect(x - textW / 2 - 4, y - 31, textW + 8, 12);
    ctx.strokeStyle = isKnight ? '#ef4444' : '#f97316';
    ctx.lineWidth = 1;
    ctx.strokeRect(x - textW / 2 - 4, y - 31, textW + 8, 12);
    ctx.fillStyle = isKnight ? '#fca5a5' : '#fdba74';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x, y - 25);
  } else {
    ctx.font = '28px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const displayEmoji = enemy.emoji || ENEMY_TEMPLATES[enemy.type]?.emoji || '👾';
    ctx.fillText(displayEmoji, screenX, screenY + 2);
  }

  ctx.restore();
}

/**
 * Draw Dynamic Town NPC with accurate directional sprites, walk bounce, shadows, and status indicators.
 */
export function drawTownNPC(
  ctx: CanvasRenderingContext2D,
  npc: DynamicNPC,
  screenX: number,
  screenY: number,
  walkPhase: number,
  isPlayerFacing: boolean,
  timestamp: number
) {
  ctx.save();

  // Walk bounce, idle breathing, seated offset and foot offsets
  const isWalking = npc.isMoving;
  const isLunchSeated = Boolean(npc.lunchSeated);
  const sitDrop = isLunchSeated ? 4 : 0;
  const idleBreath = !isWalking ? Math.sin(timestamp * 0.0035 + npc.x * 1.7) * 0.7 : 0;
  const bob = isWalking ? Math.sin(walkPhase * Math.PI * 2) * 2.2 : idleBreath;
  const legOffset = isWalking ? Math.sin(walkPhase * Math.PI * 2) * 3 : 0;
  const drawY = Math.round(screenY + bob + sitDrop);
  const x = Math.round(screenX);

  // Ground drop shadow
  ctx.fillStyle = 'rgba(2, 6, 23, 0.42)';
  ctx.beginPath();
  ctx.ellipse(x, screenY + 12, isLunchSeated ? 13 : 11.5, 4.8, 0, 0, Math.PI * 2);
  ctx.fill();

  const dir = npc.facingDir; // 0: Down, 1: Up, 2: Left, 3: Right
  const rawSprite = String(npc.spriteType || 'CITIZEN').toUpperCase();
  const isFemale =
    rawSprite === 'CITIZEN_F' ||
    npc.name.toLowerCase().includes('marta') ||
    npc.name.toLowerCase().includes('lunaria') ||
    npc.name.toLowerCase().includes('melissa') ||
    npc.name.toLowerCase().includes('driade') ||
    npc.name.toLowerCase().includes('sacerdotisa');

  if (rawSprite === 'CAT' || rawSprite === 'DOG') {
    const isCat = rawSprite === 'CAT';
    const bodyColor = isCat ? '#f97316' : '#b45309';
    const detailColor = isCat ? '#c2410c' : '#78350f';
    const earColor = isCat ? '#fdba74' : '#78350f';

    // Crisp 1px dark contour
    ctx.fillStyle = '#090d16';
    ctx.fillRect(x - 9, drawY - 3, 18, 12);
    ctx.fillStyle = bodyColor;
    ctx.fillRect(x - 8, drawY - 2, 16, 10);
    if (isCat) {
      ctx.fillStyle = '#ea580c';
      ctx.fillRect(x - 4, drawY - 2, 2, 4);
      ctx.fillRect(x + 2, drawY - 2, 2, 4);
    } else {
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(x - 6, drawY - 2, 12, 2);
    }

    ctx.fillStyle = detailColor;
    ctx.fillRect(x - 7 + legOffset, drawY + 8, 3, 4);
    ctx.fillRect(x + 4 - legOffset, drawY + 8, 3, 4);

    const headX = dir === 2 ? x - 9 : dir === 3 ? x + 1 : x - 4;
    ctx.fillStyle = '#090d16';
    ctx.fillRect(headX - 1, drawY - 10, 11, 10);
    ctx.fillStyle = bodyColor;
    ctx.fillRect(headX, drawY - 9, 9, 8);

    ctx.fillStyle = earColor;
    ctx.fillRect(headX, drawY - 12, 2.5, 3);
    ctx.fillRect(headX + 6.5, drawY - 12, 2.5, 3);

    if (dir !== 1) {
      ctx.fillStyle = isCat ? '#22c55e' : '#0f172a';
      if (dir === 0) {
        ctx.fillRect(headX + 1.5, drawY - 7, 2, 2);
        ctx.fillRect(headX + 5.5, drawY - 7, 2, 2);
      } else if (dir === 2) {
        ctx.fillRect(headX + 1, drawY - 7, 2, 2);
      } else if (dir === 3) {
        ctx.fillRect(headX + 6, drawY - 7, 2, 2);
      }
    }

    const tailAnim = Math.sin(timestamp * 0.008) * 3;
    ctx.strokeStyle = detailColor;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    const tailX = dir === 3 ? x - 8 : x + 8;
    ctx.moveTo(tailX, drawY + 2);
    ctx.lineTo(tailX + (dir === 3 ? -5 : 5), drawY - 4 + tailAnim);
    ctx.stroke();
  } else if (rawSprite === 'BIRD') {
    const flap = Math.sin(timestamp * 0.014) * 2;
    ctx.fillStyle = '#090d16';
    ctx.fillRect(x - 6, drawY - 5, 12, 10);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(x - 5, drawY - 4, 10, 8);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(x - 3, drawY - 9, 6, 5);
    ctx.fillStyle = '#f59e0b';
    const beakX = dir === 2 ? x - 6 : x + 3;
    ctx.fillRect(beakX, drawY - 7, 3, 2);
    ctx.fillStyle = '#334155';
    ctx.fillRect(x - 3, drawY - 3 + flap, 6, 4);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(x - 3, drawY + 4, 2, 3);
    ctx.fillRect(x + 1, drawY + 4, 2, 3);
  } else {
    const isChild = rawSprite === 'CHILD' || rawSprite === 'KID';
    const scaleY = isChild ? 0.8 : 1;

    let skinColor = '#fbc69f';
    let hairColor = '#78350f';
    let robeColor = isFemale ? '#0d9488' : '#0284c7';
    let accentColor = isFemale ? '#f43f5e' : '#38bdf8';
    let pantsColor = '#1e293b';

    if (rawSprite === 'ELDER') {
      skinColor = '#fdd3b0';
      hairColor = '#e2e8f0';
      robeColor = '#312e81';
      accentColor = '#f59e0b';
      pantsColor = '#1e1b4b';
    } else if (rawSprite === 'GUARD') {
      skinColor = '#fbc69f';
      hairColor = '#475569';
      robeColor = '#64748b';
      accentColor = '#1d4ed8';
      pantsColor = '#334155';
    } else if (rawSprite === 'MERCHANT') {
      skinColor = '#fbc69f';
      hairColor = '#92400e';
      robeColor = '#1d4ed8';
      accentColor = '#fbbf24';
      pantsColor = '#1e3a8a';
    } else if (rawSprite === 'BLACKSMITH') {
      skinColor = '#f4b384';
      hairColor = '#1e293b';
      robeColor = '#78350f';
      accentColor = '#ea580c';
      pantsColor = '#451a03';
    } else if (rawSprite === 'INNKEEPER') {
      skinColor = '#fbc69f';
      hairColor = '#78350f';
      robeColor = '#15803d';
      accentColor = '#f8fafc';
      pantsColor = '#451a03';
    } else if (rawSprite === 'CHILD' || rawSprite === 'KID') {
      skinColor = '#ffe1c6';
      hairColor = '#ea580c';
      robeColor = '#e11d48';
      accentColor = '#fbbf24';
      pantsColor = '#881337';
    } else if (rawSprite === 'MONK' || rawSprite === 'SCHOLAR') {
      skinColor = '#fbc69f';
      hairColor = '#4c1d95';
      robeColor = '#581c87';
      accentColor = '#c084fc';
      pantsColor = '#3b0764';
    } else if (rawSprite === 'ELF') {
      skinColor = '#ffe1c6';
      hairColor = '#fef08a';
      robeColor = '#047857';
      accentColor = '#facc15';
      pantsColor = '#064e3b';
    } else if (rawSprite === 'NOBLE' || rawSprite === 'PIRATE') {
      skinColor = '#fbc69f';
      hairColor = '#451a03';
      robeColor = rawSprite === 'PIRATE' ? '#b91c1c' : '#6b21a8';
      accentColor = '#facc15';
      pantsColor = '#3b0764';
    }

    // Legs / Shoes with 1px dark outline (seated legs tucked when joining idle lunch)
    if (isLunchSeated) {
      ctx.fillStyle = '#090d16';
      ctx.fillRect(x - 10, drawY + Math.round(9 * scaleY), 8, Math.round(5 * scaleY));
      ctx.fillRect(x + 2, drawY + Math.round(9 * scaleY), 8, Math.round(5 * scaleY));
      ctx.fillStyle = pantsColor;
      ctx.fillRect(x - 9, drawY + Math.round(10 * scaleY), 6, Math.round(3 * scaleY));
      ctx.fillRect(x + 3, drawY + Math.round(10 * scaleY), 6, Math.round(3 * scaleY));
    } else if (dir === 0 || dir === 1) {
      ctx.fillStyle = '#090d16';
      ctx.fillRect(x - 7 + legOffset, drawY + Math.round(9 * scaleY), 6, Math.round(9 * scaleY));
      ctx.fillRect(x + 1 - legOffset, drawY + Math.round(9 * scaleY), 6, Math.round(9 * scaleY));
      ctx.fillStyle = pantsColor;
      ctx.fillRect(x - 6 + legOffset, drawY + Math.round(10 * scaleY), 4, Math.round(6 * scaleY));
      ctx.fillRect(x + 2 - legOffset, drawY + Math.round(10 * scaleY), 4, Math.round(6 * scaleY));
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x - 7 + legOffset, drawY + Math.round(14 * scaleY), 5, Math.round(3 * scaleY));
      ctx.fillRect(x + 2 - legOffset, drawY + Math.round(14 * scaleY), 5, Math.round(3 * scaleY));
    } else {
      ctx.fillStyle = '#090d16';
      ctx.fillRect(x - 4 + legOffset, drawY + Math.round(9 * scaleY), 8, Math.round(9 * scaleY));
      ctx.fillStyle = pantsColor;
      ctx.fillRect(x - 3 + legOffset, drawY + Math.round(10 * scaleY), 6, Math.round(6 * scaleY));
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(dir === 2 ? x - 5 : x - 1, drawY + Math.round(14 * scaleY), 6, Math.round(3 * scaleY));
    }

    // Body / Tunic with crisp dark outline
    ctx.fillStyle = '#090d16';
    ctx.fillRect(x - 9, drawY - Math.round(4 * scaleY), 18, Math.round(16 * scaleY));
    ctx.fillStyle = robeColor;
    ctx.fillRect(x - 8, drawY - Math.round(3 * scaleY), 16, Math.round(14 * scaleY));
    ctx.fillStyle = accentColor;
    ctx.fillRect(x - 8, drawY + Math.round(5 * scaleY), 16, Math.round(2.5 * scaleY));

    // Archetype body details & props
    if (rawSprite === 'GUARD') {
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(x - 7, drawY - Math.round(1 * scaleY), 14, Math.round(6 * scaleY));
      ctx.fillStyle = '#1d4ed8';
      ctx.fillRect(x - 3, drawY - Math.round(1 * scaleY), 6, Math.round(11 * scaleY));
      ctx.fillStyle = '#78350f';
      ctx.fillRect(x + 9, drawY - 14, 2, 26);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(x + 8.5, drawY - 19, 3, 6);
    } else if (rawSprite === 'BLACKSMITH') {
      ctx.fillStyle = '#451a03';
      ctx.fillRect(x - 5, drawY - 1, 10, 12);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(x + 8, drawY - 4, 5, 4);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(x + 9, drawY, 2, 9);
    } else if (rawSprite === 'INNKEEPER') {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(x - 5, drawY + 2, 10, 9);
      ctx.fillStyle = '#b45309';
      ctx.fillRect(x + 7, drawY + 2, 4, 5);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(x + 7, drawY + 1, 4, 1.5);
    } else if (rawSprite === 'ELDER') {
      if (isLunchSeated) {
        // Walking staff rests quietly leaning against his left side while holding his lunch mug/bread
        ctx.fillStyle = '#78350f';
        ctx.fillRect(x - 11, drawY - 6, 2, 18);
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(x - 12, drawY - 9, 4, 4);
      } else {
        ctx.fillStyle = '#78350f';
        ctx.fillRect(x + 9, drawY - 10, 2, 22);
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(x + 8, drawY - 13, 4, 4);
      }
    } else if (rawSprite === 'SCHOLAR') {
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(x - 10, drawY + 2, 4, 6);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(x - 9, drawY + 3, 2, 3);
    }

    // Head with crisp dark outline
    ctx.fillStyle = '#090d16';
    ctx.fillRect(x - 7, drawY - Math.round(16 * scaleY), 14, Math.round(14 * scaleY));
    ctx.fillStyle = skinColor;
    ctx.fillRect(x - 6, drawY - Math.round(15 * scaleY), 12, Math.round(12 * scaleY));

    // Hair / Helmet / Hats
    if (rawSprite === 'GUARD') {
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(x - 7, drawY - Math.round(18 * scaleY), 14, Math.round(8 * scaleY));
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(x - 2, drawY - Math.round(23 * scaleY), 4, Math.round(6 * scaleY));
    } else if (rawSprite === 'MERCHANT') {
      ctx.fillStyle = '#1e3a8a';
      ctx.fillRect(x - 8, drawY - 19, 16, 6);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(x + 4, drawY - 23, 3, 5);
    } else if (rawSprite === 'BLACKSMITH') {
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(x - 7, drawY - 17, 14, 4);
    } else if (rawSprite === 'PIRATE') {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x - 9, drawY - 18, 18, 4);
      ctx.fillRect(x - 5, drawY - 21, 10, 4);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(x - 1, drawY - 20, 2, 2);
    } else {
      ctx.fillStyle = hairColor;
      ctx.fillRect(x - 7, drawY - Math.round(18 * scaleY), 14, Math.round(6 * scaleY));
      if (dir === 2) {
        ctx.fillRect(x - 8, drawY - Math.round(16 * scaleY), 3, Math.round(8 * scaleY));
      } else if (dir === 3) {
        ctx.fillRect(x + 5, drawY - Math.round(16 * scaleY), 3, Math.round(8 * scaleY));
      } else if (dir === 0) {
        ctx.fillRect(x - 7, drawY - Math.round(14 * scaleY), 3, Math.round(6 * scaleY));
        ctx.fillRect(x + 4, drawY - Math.round(14 * scaleY), 3, Math.round(6 * scaleY));
      }
      if (rawSprite === 'ELF') {
        ctx.fillStyle = skinColor;
        ctx.fillRect(x - 8, drawY - 11, 2, 2);
        ctx.fillRect(x + 6, drawY - 11, 2, 2);
      }
    }

    // Expressive eyes & facial hair
    if (dir !== 1) {
      const drawNpcEye = (ex: number, ey: number) => {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(ex, ey, 2.5, 2.5 * scaleY);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(ex + 0.5, ey + 0.5, 1.8, 1.8 * scaleY);
      };
      const ey = drawY - Math.round(10 * scaleY);
      if (dir === 0) {
        drawNpcEye(x - 4.2, ey);
        drawNpcEye(x + 1.8, ey);
        if (rawSprite === 'ELDER') {
          ctx.fillStyle = '#f8fafc';
          ctx.fillRect(x - 4, drawY - Math.round(6 * scaleY), 8, Math.round(7 * scaleY));
        } else if (rawSprite === 'BLACKSMITH') {
          ctx.fillStyle = '#451a03';
          ctx.fillRect(x - 4, drawY - 6, 8, 4);
        } else if (rawSprite === 'SCHOLAR') {
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(x - 5, ey, 3.5, 2);
          ctx.fillRect(x + 1.5, ey, 3.5, 2);
        }
      } else if (dir === 2) {
        drawNpcEye(x - 4.5, ey);
        if (rawSprite === 'ELDER') {
          ctx.fillStyle = '#f8fafc';
          ctx.fillRect(x - 6, drawY - Math.round(6 * scaleY), 5, Math.round(7 * scaleY));
        }
      } else if (dir === 3) {
        drawNpcEye(x + 2, ey);
        if (rawSprite === 'ELDER') {
          ctx.fillStyle = '#f8fafc';
          ctx.fillRect(x + 1, drawY - Math.round(6 * scaleY), 5, Math.round(7 * scaleY));
        }
      }
    }

    // Held lunch mug / bread when seated with the party
    if (isLunchSeated) {
      const sipLift = Math.max(0, Math.sin((npc.lunchIdleMs || 0) * 0.003 + 4 * 1.7)) * 3;
      const handX = dir === 2 ? x - 8 : x + 8;
      const handY = drawY + 2 - sipLift;
      if (npc.lunchHandItem === 'bread') {
        ctx.fillStyle = '#090d16';
        ctx.fillRect(handX - 3, handY - 2, 6, 5);
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(handX - 2, handY - 1, 4, 3);
        ctx.fillStyle = '#fef3c7';
        ctx.fillRect(handX - 1, handY - 1, 2, 1.5);
      } else {
        ctx.fillStyle = '#090d16';
        ctx.fillRect(handX - 3, handY - 3, 6, 6);
        ctx.fillStyle = '#92400e';
        ctx.fillRect(handX - 2, handY - 2, 4, 4);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(handX - 1, handY - 2, 2, 1.5);
      }
    }

    if (rawSprite === 'NOBLE') {
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(x - 4, drawY - Math.round(21 * scaleY), 8, Math.round(3.5 * scaleY));
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(x - 1, drawY - Math.round(20 * scaleY), 2, Math.round(2 * scaleY));
    }
  }

  // Name Tag & Chat Prompt Bubble when facing player
  if (isPlayerFacing) {
    // Glowing Speech Bubble Indicator
    const bubbleY = drawY - 28;
    const bubblePulse = Math.sin(timestamp * 0.008) * 2;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(screenX - 12, bubbleY + bubblePulse, 24, 14, 4);
    ctx.fill();
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Little pointer triangle
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(screenX - 3, bubbleY + 14 + bubblePulse);
    ctx.lineTo(screenX, bubbleY + 18 + bubblePulse);
    ctx.lineTo(screenX + 3, bubbleY + 14 + bubblePulse);
    ctx.fill();

    // 3 animated speech dots
    ctx.fillStyle = '#0284c7';
    const dotPhase = Math.floor((timestamp / 200) % 3);
    for (let i = 0; i < 3; i++) {
      const dotY = bubbleY + 7 + bubblePulse - (i === dotPhase ? 2 : 0);
      ctx.beginPath();
      ctx.arc(screenX - 5 + i * 5, dotY, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

function drawOverworldBoat(
  ctx: CanvasRenderingContext2D,
  screenX: number,
  screenY: number,
  timestamp: number,
  isSailing: boolean,
  heroes: Hero[]
) {
  ctx.save();
  const bob = Math.sin(timestamp * 0.0055) * 1.8;
  const cx = Math.round(screenX);
  const cy = Math.round(screenY + bob);

  // Sea wake behind stern when sailing west
  if (isSailing) {
    const wakePulse = Math.sin(timestamp * 0.016) * 2;
    ctx.fillStyle = 'rgba(224, 242, 254, 0.55)';
    ctx.fillRect(cx + 20, cy + 8, 12 + wakePulse, 2);
    ctx.fillRect(cx + 24, cy + 4, 14 - wakePulse, 2);
    ctx.fillRect(cx + 24, cy + 12, 14 - wakePulse, 2);
  }

  // Water foam ripple under hull
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 11, 24, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Boat hull outline and planks
  ctx.fillStyle = '#090d16';
  ctx.beginPath();
  ctx.moveTo(cx - 24, cy + 1);
  ctx.lineTo(cx + 23, cy + 1);
  ctx.lineTo(cx + 18, cy + 13);
  ctx.lineTo(cx - 17, cy + 13);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#78350f';
  ctx.beginPath();
  ctx.moveTo(cx - 22, cy + 2);
  ctx.lineTo(cx + 21, cy + 2);
  ctx.lineTo(cx + 16, cy + 11);
  ctx.lineTo(cx - 15, cy + 11);
  ctx.closePath();
  ctx.fill();

  // Plank highlight & deck rim
  ctx.fillStyle = '#b45309';
  ctx.fillRect(cx - 19, cy + 2, 37, 4);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(cx - 21, cy + 1, 41, 2);

  // Golden prow figurehead facing west
  ctx.fillStyle = '#facc15';
  ctx.fillRect(cx - 25, cy - 1, 4, 4);

  // Mini passengers aboard deck during sea voyage (4 heroes + Old Sage)
  if (isSailing) {
    const getMiniTunic = (hc?: HeroClass) => {
      if (!hc) return '#dc2626';
      if (hc.includes('Branco')) return '#f8fafc';
      if (hc.includes('Negro')) return '#2563eb';
      if (hc.includes('Vermelho')) return '#dc2626';
      if (hc === 'Ladrao' || hc === 'Ninja') return '#0284c7';
      if (hc === 'Monge' || hc === 'Mestre') return '#d97706';
      return '#b91c1c';
    };

    const passengers: Array<{ ox: number; robe: string; hair: string; hat?: string }> = [
      { ox: -13, robe: getMiniTunic(heroes[0]?.heroClass), hair: '#b91c1c' },
      { ox: -7, robe: getMiniTunic(heroes[1]?.heroClass), hair: '#fef08a' },
      { ox: 6, robe: getMiniTunic(heroes[2]?.heroClass), hair: '#38bdf8' },
      { ox: 12, robe: getMiniTunic(heroes[3]?.heroClass), hair: '#ffffff' },
      { ox: 17, robe: '#312e81', hair: '#e2e8f0', hat: '#f59e0b' },
    ];
    passengers.forEach((p, idx) => {
      const px = cx + p.ox;
      const py = cy - 4 + (idx % 2 === 0 ? 0 : 1);
      ctx.fillStyle = '#090d16';
      ctx.fillRect(px - 3, py - 5, 6, 10);
      ctx.fillStyle = p.robe;
      ctx.fillRect(px - 2, py, 4, 5);
      ctx.fillStyle = '#fbc69f';
      ctx.fillRect(px - 2, py - 4, 4, 4);
      ctx.fillStyle = p.hat || p.hair;
      ctx.fillRect(px - 2, py - 6, 4, 2);
    });
  }

  // Mast
  ctx.fillStyle = '#090d16';
  ctx.fillRect(cx - 2, cy - 29, 5, 31);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(cx - 1, cy - 28, 3, 29);

  // Yardarm & billowing sail
  ctx.fillStyle = '#78350f';
  ctx.fillRect(cx - 14, cy - 24, 28, 2);

  const sailSwell = isSailing ? 2.5 : 1;
  ctx.fillStyle = '#090d16';
  ctx.fillRect(cx - 12 - sailSwell, cy - 22, 23 + sailSwell, 19);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(cx - 11 - sailSwell, cy - 21, 21 + sailSwell, 17);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(cx + 3, cy - 21, 7, 17);
  // Blue Eldoria cross stripe on sail
  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(cx - 11 - sailSwell, cy - 14, 21 + sailSwell, 4);

  // Masthead pennant fluttering east
  const flagWave = Math.sin(timestamp * 0.015) * 1.5;
  ctx.fillStyle = '#facc15';
  ctx.fillRect(cx + 2, cy - 30, 8, 3);
  ctx.fillRect(cx + 8, cy - 30 + flagWave, 4, 2);

  ctx.restore();
}
