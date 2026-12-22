import { bgm, ALL_MUSIC_TRACKS, MusicTrack } from './music';
import { soundFX } from './audio';
import { TILE_SIZE } from '../constants';
import { generateTextures, generateCombatTextures, generateCombatSceneTextures } from './textures';
import { getOverworldTerrainCache } from './overworldTerrain';
import { getHeroPortraitUrl, getNpcPortraitUrl, getEnemyPortraitUrl } from './pixelPortraits';
import { getBossMapSpriteCanvas } from './bossMapSprites';
import { EnemyType, HeroClass, NPCSpriteType } from '../types';

export type AssetStageId =
  | 'fonts'
  | 'code'
  | 'sfx'
  | 'bgm'
  | 'textures_world'
  | 'textures_combat'
  | 'sprites'
  | 'effects';

export interface AssetStageState {
  id: AssetStageId;
  labelPt: string;
  labelEn: string;
  status: 'pending' | 'active' | 'done';
}

export interface AssetLoadProgress {
  percent: number;
  current: number;
  total: number;
  stageId: AssetStageId;
  label: string;
  detail: string;
  stages: AssetStageState[];
}

const STAGE_DEFS: { id: AssetStageId; labelPt: string; labelEn: string; weight: number }[] = [
  { id: 'fonts', labelPt: 'Fontes', labelEn: 'Fonts', weight: 5 },
  { id: 'code', labelPt: 'Codigos', labelEn: 'Code', weight: 8 },
  { id: 'sfx', labelPt: 'Sons', labelEn: 'Sounds', weight: 22 },
  { id: 'bgm', labelPt: 'Musicas', labelEn: 'Music', weight: 32 },
  { id: 'textures_world', labelPt: 'Mapas', labelEn: 'Maps', weight: 11 },
  { id: 'textures_combat', labelPt: 'Combate', labelEn: 'Combat', weight: 10 },
  { id: 'sprites', labelPt: 'Sprites', labelEn: 'Sprites', weight: 8 },
  { id: 'effects', labelPt: 'Efeitos', labelEn: 'Effects', weight: 4 },
];

const BGM_LABELS: Record<Exclude<MusicTrack, null>, { pt: string; en: string }> = {
  prologue: { pt: 'Musica do Prologo', en: 'Prologue Theme' },
  overworld: { pt: 'Musica do Mapa Mundi', en: 'World Map Theme' },
  town: { pt: 'Musica das Cidades', en: 'Town Theme' },
  dungeon_water: { pt: 'Musica da Agua', en: 'Water Shrine Theme' },
  dungeon_chaos: { pt: 'Musica do Caos', en: 'Chaos Temple Theme' },
  dungeon_fire: { pt: 'Musica de Fogo', en: 'Fire Shrine Theme' },
  dungeon_earth: { pt: 'Musica de Terra', en: 'Earth Shrine Theme' },
  dungeon_wind: { pt: 'Musica do Vento', en: 'Wind Tower Theme' },
  dungeon_prelude: { pt: 'Musica do Preludio', en: 'Prelude Cave Theme' },
  boss_metamorphosis: { pt: 'Musica do Desafio', en: 'Trial Boss Theme' },
  battle: { pt: 'Musica de Batalha', en: 'Battle Theme' },
  boss: { pt: 'Musica de Chefe', en: 'Boss Theme' },
  final_boss: { pt: 'Musica do Chefe Final', en: 'Final Boss Theme' },
  victory: { pt: 'Fanfarra da Vitoria', en: 'Victory Fanfare' },
  lockes_theme: { pt: 'Tema dos Guardioes', en: 'Guardians Theme' },
  searching_for_friends: { pt: 'Tema da Jornada', en: 'Journey Theme' },
  balance_is_restored: { pt: 'Musica Final', en: 'Ending Theme' },
};

const ALL_HERO_CLASSES: HeroClass[] = [
  'Guerreiro',
  'Ladrao',
  'Monge',
  'Mago Branco',
  'Mago Negro',
  'Mago Vermelho',
  'Cavaleiro',
  'Ninja',
  'Mestre',
  'Mago Branco Superior',
  'Mago Negro Superior',
  'Mago Vermelho Superior',
  'Lifye',
  'Lifye Despertada',
];

const ALL_NPC_TYPES: NPCSpriteType[] = [
  'citizen_m',
  'citizen_f',
  'scholar',
  'guard',
  'elder',
  'merchant',
  'blacksmith',
  'innkeeper',
  'pirate',
  'kid',
  'elf',
];

const ALL_ENEMY_TYPES: EnemyType[] = [
  'slime',
  'goblin',
  'lobo',
  'orc',
  'bandido',
  'esqueleto',
  'fantasma',
  'cavaleiro_renegado',
  'golem_pedra',
  'escorpiao',
  'dragao_lava',
  'elemental_fogo',
  'salamandra',
  'serpente_mar',
  'pirata_fantasma',
  'medusa',
  'harpa',
  'mago_arcano',
  'elemental',
  'quimera',
  'demonio_vazio',
  'cavaleiro_apocalipse',
  'boss',
  'boss_preludio',
  'boss_desafio',
  'boss_terra',
  'boss_fogo',
  'boss_agua',
  'boss_ar',
  'boss_final',
  'boss_chaos',
  'boss_secret_rift',
  'mini_boss_preludio',
  'mini_boss_desafio',
  'mini_boss_terra',
  'mini_boss_fogo',
  'mini_boss_agua',
  'mini_boss_ar',
  'mini_boss_final',
  'mimico_bau',
  'cactuar_fugitivo',
  'tonberry_cozinha',
];

const ALL_BOSS_SPRITE_KEYS: string[] = [
  'mini_boss_preludio',
  'boss_preludio',
  'mini_boss_desafio',
  'boss_desafio',
  'mini_boss_terra',
  'boss_terra',
  'mini_boss_fogo',
  'boss_fogo',
  'mini_boss_agua',
  'boss_agua',
  'mini_boss_ar',
  'boss_ar',
  'mini_boss_final',
  'boss_chaos',
  'boss_secret_rift',
  'boss_final',
];

// Kept referenced in memory so decoded portrait/texture images stay GPU-ready
const predecodedImageCache: HTMLImageElement[] = [];
let fullLoadCompleted = false;

function yieldToBrowser(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(() => setTimeout(resolve, 0));
    } else {
      setTimeout(resolve, 0);
    }
  });
}

function predecodeImageUrl(url: string): Promise<void> {
  if (!url || typeof Image === 'undefined') return Promise.resolve();
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      predecodedImageCache.push(img);
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {}).finally(resolve);
      } else {
        resolve();
      }
    };
    img.onerror = () => resolve();
    img.src = url;
  });
}

async function warmupWebGLEffects(): Promise<void> {
  if (typeof document === 'undefined') return;
  try {
    // 1. Warm up 2D canvas blend modes used by combat flashes and overlays
    const c2d = document.createElement('canvas');
    c2d.width = 16;
    c2d.height = 16;
    const ctx = c2d.getContext('2d');
    if (ctx) {
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, 16, 16);
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.fillRect(2, 2, 12, 12);
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillRect(4, 4, 8, 8);
    }

    // 2. Warm up WebGL shader compiler on an isolated 1x1 canvas and release it cleanly
    const glCanvas = document.createElement('canvas');
    glCanvas.width = 1;
    glCanvas.height = 1;
    const gl =
      glCanvas.getContext('webgl2', { powerPreference: 'default', antialias: false }) ||
      glCanvas.getContext('webgl', { powerPreference: 'default', antialias: false });

    if (gl) {
      const vs = gl.createShader(gl.VERTEX_SHADER);
      const fs = gl.createShader(gl.FRAGMENT_SHADER);
      const prog = gl.createProgram();
      if (vs && fs && prog) {
        gl.shaderSource(vs, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.0,1.0);}');
        gl.compileShader(vs);
        gl.shaderSource(fs, 'precision mediump float;void main(){gl_FragColor=vec4(1.0);}');
        gl.compileShader(fs);
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);
        gl.useProgram(prog);
        gl.deleteProgram(prog);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
      }
      const loseExt = gl.getExtension('WEBGL_lose_context');
      loseExt?.loseContext();
    }
  } catch {
    // WebGL warmup is best-effort and never blocks startup
  }
}

export async function loadAllGameAssets(
  onProgress: (progress: AssetLoadProgress) => void,
  lang: 'pt' | 'en' = 'pt'
): Promise<void> {
  const en = lang === 'en';
  const totalWeight = STAGE_DEFS.reduce((sum, s) => sum + s.weight, 0);
  const completedWeightByStage = new Map<AssetStageId, number>();
  const stages: AssetStageState[] = STAGE_DEFS.map((s) => ({
    id: s.id,
    labelPt: s.labelPt,
    labelEn: s.labelEn,
    status: fullLoadCompleted ? 'done' : 'pending',
  }));

  const emit = (
    stageId: AssetStageId,
    stageFraction: number,
    label: string,
    detail: string,
    current = 0,
    total = 0
  ) => {
    const def = STAGE_DEFS.find((s) => s.id === stageId);
    const weight = def?.weight || 0;
    completedWeightByStage.set(stageId, weight * Math.max(0, Math.min(1, stageFraction)));

    let accWeight = 0;
    for (const s of STAGE_DEFS) {
      accWeight += completedWeightByStage.get(s.id) || 0;
    }

    const percent = Math.min(100, Math.round((accWeight / totalWeight) * 100));
    onProgress({
      percent,
      current,
      total,
      stageId,
      label,
      detail,
      stages: stages.map((st) => ({ ...st })),
    });
  };

  const setStageStatus = (stageId: AssetStageId, status: 'pending' | 'active' | 'done') => {
    const st = stages.find((s) => s.id === stageId);
    if (st) st.status = status;
  };

  // Clear decoded list only on first run so repeated calls stay instant
  if (!fullLoadCompleted) {
    predecodedImageCache.length = 0;
  }

  // ------------------------------------------------------------------
  // 1. FONTS & ICON
  // ------------------------------------------------------------------
  setStageStatus('fonts', 'active');
  emit('fonts', 0.1, en ? 'Loading game fonts' : 'Carregando fontes do jogo', '1 de 3');
  try {
    await Promise.allSettled([
      fetch('/fonts/final_fantasy_36_font.woff'),
      fetch('/favicon.svg?v=2'),
    ]);
    emit('fonts', 0.6, en ? 'Applying pixel fonts' : 'Aplicando fontes pixeladas', '2 de 3');
    if (typeof document !== 'undefined' && 'fonts' in document) {
      await Promise.allSettled([
        (document as any).fonts.load("16px 'Final Fantasy 3/6 Font Regular'"),
        (document as any).fonts.load("16px 'Final Fantasy VI SNESb'"),
      ]);
    }
  } catch {
    // Graceful fallback
  }
  setStageStatus('fonts', 'done');
  emit('fonts', 1, en ? 'Fonts ready' : 'Fontes prontas', '3 de 3');
  await yieldToBrowser();

  // ------------------------------------------------------------------
  // 2. CODE, DATA TABLES & SYSTEM MODULES
  // ------------------------------------------------------------------
  setStageStatus('code', 'active');
  const codeLoaders: { name: string; run: () => Promise<unknown> }[] = [
    { name: en ? 'World data' : 'Dados do mundo', run: () => import('../constants') },
    { name: en ? 'Items' : 'Itens', run: () => import('../data/items') },
    { name: en ? 'Equipment' : 'Equipamentos', run: () => import('./equipmentData') },
    { name: en ? 'Magic' : 'Magias', run: () => import('./magicData') },
    { name: en ? 'Enemies' : 'Inimigos', run: () => import('./enemyDrops') },
    { name: en ? 'Enemy gear' : 'Equipamento inimigo', run: () => import('./enemyEquipment') },
    { name: en ? 'Achievements' : 'Conquistas', run: () => import('./achievements') },
    { name: en ? 'Save system' : 'Sistema de save', run: () => import('./saveSystem') },
    { name: en ? 'Translations' : 'Traducoes', run: () => import('../i18n/translator') },
    { name: en ? 'Battle effects 3D' : 'Efeitos 3D de batalha', run: () => import('../components/Battle3DVFX') },
    { name: en ? 'Magic effects' : 'Efeitos de magia', run: () => import('../components/MagicVisualEffect') },
    { name: en ? 'Battle backdrop' : 'Cenarios de batalha', run: () => import('../components/Combat2DBackdrop') },
    { name: en ? 'Battle skybox' : 'Ceu 3D de batalha', run: () => import('../components/Combat3DSkybox') },
    { name: en ? 'Battle scenery' : 'Objetos de batalha', run: () => import('../components/CombatScenery') },
  ];

  let codeDone = 0;
  emit('code', 0, en ? 'Preparing game code' : 'Preparando codigos do jogo', `0 de ${codeLoaders.length}`, 0, codeLoaders.length);
  await Promise.allSettled(
    codeLoaders.map(async (loader) => {
      try {
        await loader.run();
      } catch {
        // Ignore isolated module warmup error
      }
      codeDone++;
      emit(
        'code',
        codeDone / codeLoaders.length,
        loader.name,
        en ? `${codeDone} of ${codeLoaders.length}` : `${codeDone} de ${codeLoaders.length}`,
        codeDone,
        codeLoaders.length
      );
    })
  );
  setStageStatus('code', 'done');
  await yieldToBrowser();

  // ------------------------------------------------------------------
  // 3. SOUND EFFECTS (Deduplicated, batched, zero startup burst)
  // ------------------------------------------------------------------
  setStageStatus('sfx', 'active');
  emit('sfx', 0, en ? 'Loading sound effects' : 'Carregando efeitos sonoros', en ? 'Starting' : 'Iniciando');
  await soundFX.preloadSounds((loaded, total) => {
    emit(
      'sfx',
      total > 0 ? loaded / total : 1,
      en ? 'Loading sound effects' : 'Carregando efeitos sonoros',
      en ? `${loaded} of ${total}` : `${loaded} de ${total}`,
      loaded,
      total
    );
  });
  setStageStatus('sfx', 'done');
  await yieldToBrowser();

  // ------------------------------------------------------------------
  // 4. ALL BACKGROUND MUSIC TRACKS (Batched concurrency of 3)
  // ------------------------------------------------------------------
  setStageStatus('bgm', 'active');
  const totalTracks = ALL_MUSIC_TRACKS.length;
  let loadedTracks = 0;
  const BGM_BATCH = 3;
  emit(
    'bgm',
    0,
    en ? 'Loading soundtrack' : 'Carregando musicas',
    en ? `0 of ${totalTracks}` : `0 de ${totalTracks}`,
    0,
    totalTracks
  );

  for (let i = 0; i < ALL_MUSIC_TRACKS.length; i += BGM_BATCH) {
    const batch = ALL_MUSIC_TRACKS.slice(i, i + BGM_BATCH);
    await Promise.allSettled(
      batch.map(async (track) => {
        try {
          await bgm.preloadTrack(track);
        } catch {
          // Ignore single track failure so loading never stalls
        }
        loadedTracks++;
        const lbl = BGM_LABELS[track];
        emit(
          'bgm',
          loadedTracks / totalTracks,
          lbl ? (en ? lbl.en : lbl.pt) : en ? 'Loading music' : 'Carregando musica',
          en ? `${loadedTracks} of ${totalTracks}` : `${loadedTracks} de ${totalTracks}`,
          loadedTracks,
          totalTracks
        );
      })
    );
    await yieldToBrowser();
  }
  setStageStatus('bgm', 'done');
  await yieldToBrowser();

  // ------------------------------------------------------------------
  // 5. WORLD & EXPLORATION TEXTURES (Cached globally!)
  // ------------------------------------------------------------------
  setStageStatus('textures_world', 'active');
  emit('textures_world', 0.1, en ? 'Generating exploration textures' : 'Gerando texturas de exploracao', '1 de 2');
  await yieldToBrowser();
  try {
    generateTextures(TILE_SIZE);
  } catch {
    // Fallback on demand
  }
  emit('textures_world', 0.6, en ? 'Generating world terrain' : 'Gerando terreno do mapa mundi', '2 de 2');
  await yieldToBrowser();
  try {
    getOverworldTerrainCache(TILE_SIZE);
  } catch {
    // Fallback on demand
  }
  setStageStatus('textures_world', 'done');
  emit('textures_world', 1, en ? 'Map textures ready' : 'Texturas de mapa prontas', '2 de 2');
  await yieldToBrowser();

  // ------------------------------------------------------------------
  // 6. COMBAT ARENA TEXTURES & IMAGE DECODING
  // ------------------------------------------------------------------
  setStageStatus('textures_combat', 'active');
  emit('textures_combat', 0.1, en ? 'Generating combat textures' : 'Gerando texturas de combate', '1 de 3');
  await yieldToBrowser();
  try {
    generateCombatTextures();
  } catch {
    // Fallback on demand
  }
  emit('textures_combat', 0.45, en ? 'Generating battle scenes' : 'Gerando cenarios de batalha', '2 de 3');
  await yieldToBrowser();
  const urlsToDecode: string[] = [];
  try {
    const sceneTextures = generateCombatSceneTextures();
    for (const tex of Object.values(sceneTextures)) {
      if (tex?.tileDataUrl) urlsToDecode.push(tex.tileDataUrl);
      if (tex?.wallDataUrl) urlsToDecode.push(tex.wallDataUrl);
    }
  } catch {
    // Fallback on demand
  }
  if (urlsToDecode.length > 0) {
    emit('textures_combat', 0.72, en ? 'Decoding battle textures' : 'Decodificando texturas de batalha', '3 de 3');
    const uniqueUrls = Array.from(new Set(urlsToDecode));
    const DECODE_BATCH = 8;
    for (let i = 0; i < uniqueUrls.length; i += DECODE_BATCH) {
      await Promise.allSettled(uniqueUrls.slice(i, i + DECODE_BATCH).map(predecodeImageUrl));
    }
  }
  setStageStatus('textures_combat', 'done');
  emit('textures_combat', 1, en ? 'Combat textures ready' : 'Texturas de combate prontas', '3 de 3');
  await yieldToBrowser();

  // ------------------------------------------------------------------
  // 7. PIXEL PORTRAITS & BOSS MAP SPRITES
  // ------------------------------------------------------------------
  setStageStatus('sprites', 'active');
  const portraitUrls: string[] = [];
  const totalSpriteSteps = ALL_HERO_CLASSES.length + ALL_NPC_TYPES.length + ALL_ENEMY_TYPES.length + ALL_BOSS_SPRITE_KEYS.length;
  let spriteDone = 0;

  emit('sprites', 0, en ? 'Generating hero portraits' : 'Gerando retratos dos herois', `0 de ${totalSpriteSteps}`, 0, totalSpriteSteps);

  for (const cls of ALL_HERO_CLASSES) {
    try {
      const url = getHeroPortraitUrl(cls);
      if (url) portraitUrls.push(url);
    } catch {
      // Ignore single portrait error
    }
    spriteDone++;
  }
  emit('sprites', spriteDone / totalSpriteSteps, en ? 'Generating NPC portraits' : 'Gerando retratos dos NPCs', `${spriteDone} de ${totalSpriteSteps}`, spriteDone, totalSpriteSteps);
  await yieldToBrowser();

  for (const npc of ALL_NPC_TYPES) {
    try {
      const url = getNpcPortraitUrl(npc);
      if (url) portraitUrls.push(url);
    } catch {
      // Ignore single portrait error
    }
    spriteDone++;
  }
  emit('sprites', spriteDone / totalSpriteSteps, en ? 'Generating enemy portraits' : 'Gerando retratos dos inimigos', `${spriteDone} de ${totalSpriteSteps}`, spriteDone, totalSpriteSteps);
  await yieldToBrowser();

  for (let i = 0; i < ALL_ENEMY_TYPES.length; i++) {
    try {
      const url = getEnemyPortraitUrl(ALL_ENEMY_TYPES[i]);
      if (url) portraitUrls.push(url);
    } catch {
      // Ignore single portrait error
    }
    spriteDone++;
    if (i > 0 && i % 10 === 0) {
      emit('sprites', spriteDone / totalSpriteSteps, en ? 'Generating enemy portraits' : 'Gerando retratos dos inimigos', `${spriteDone} de ${totalSpriteSteps}`, spriteDone, totalSpriteSteps);
      await yieldToBrowser();
    }
  }

  for (let i = 0; i < ALL_BOSS_SPRITE_KEYS.length; i++) {
    try {
      const key = ALL_BOSS_SPRITE_KEYS[i];
      getBossMapSpriteCanvas(key, key);
    } catch {
      // Ignore single boss sprite error
    }
    spriteDone++;
    if (i > 0 && i % 6 === 0) {
      emit('sprites', spriteDone / totalSpriteSteps, en ? 'Generating boss sprites' : 'Gerando sprites dos chefes', `${spriteDone} de ${totalSpriteSteps}`, spriteDone, totalSpriteSteps);
      await yieldToBrowser();
    }
  }

  // Decode generated portrait URLs in gentle batches so UI portraits pop in instantaneously
  const uniquePortraits = Array.from(new Set(portraitUrls));
  for (let i = 0; i < uniquePortraits.length; i += 12) {
    await Promise.allSettled(uniquePortraits.slice(i, i + 12).map(predecodeImageUrl));
  }

  setStageStatus('sprites', 'done');
  emit('sprites', 1, en ? 'Sprites ready' : 'Sprites prontos', `${totalSpriteSteps} de ${totalSpriteSteps}`, totalSpriteSteps, totalSpriteSteps);
  await yieldToBrowser();

  // ------------------------------------------------------------------
  // 8. VISUAL EFFECTS & WEBGL SHADER WARMUP
  // ------------------------------------------------------------------
  setStageStatus('effects', 'active');
  emit('effects', 0.25, en ? 'Warming up visual effects' : 'Aquecendo efeitos visuais e GPU', '1 de 1');
  await yieldToBrowser();
  await warmupWebGLEffects();
  setStageStatus('effects', 'done');
  fullLoadCompleted = true;
  emit('effects', 1, en ? 'All resources ready' : 'Todos os recursos prontos', '100 de 100');
}

// Backwards-compatible wrapper for any older callers
export async function loadGameAssets(
  onProgress: (current: number, total: number, label: string) => void
): Promise<void> {
  await loadAllGameAssets((progress) => {
    onProgress(progress.percent, 100, progress.label);
  });
}
