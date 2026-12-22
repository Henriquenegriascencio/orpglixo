// Textures generator for Overworld, Dungeons, and Combat Battlefields
// Features multi-frame animated water, shore foam, authentic 16-bit RPG terrain,
// and textured battle arena surfaces for 3D/2D combat.

import { CombatSceneId, MapId } from '../types';

export interface ExplorationTextures {
  waterFrames: HTMLCanvasElement[];
  foamFrames: HTMLCanvasElement[];
  water: HTMLCanvasElement;
  grass: HTMLCanvasElement;
  forest: HTMLCanvasElement;
  mountain: HTMLCanvasElement;
  desert: HTMLCanvasElement;
  marsh: HTMLCanvasElement;
  bridgeH: HTMLCanvasElement;
  bridgeV: HTMLCanvasElement;
  town: HTMLCanvasElement;
  dungeon: HTMLCanvasElement;
  dungeonFogo: HTMLCanvasElement;
  dungeonAgua: HTMLCanvasElement;
  dungeonAr: HTMLCanvasElement;
  dungeonTerra: HTMLCanvasElement;
  portalChaos: HTMLCanvasElement;
  portalRift?: HTMLCanvasElement;
  stairsDown: HTMLCanvasElement;
  stairsUp: HTMLCanvasElement;
  chest: HTMLCanvasElement;
  chestOpen: HTMLCanvasElement;
  dungeonPreludio: HTMLCanvasElement;
  dungeonPassagem: HTMLCanvasElement;
  dungeonDesafio: HTMLCanvasElement;
  dungeonFinal: HTMLCanvasElement;
  house: HTMLCanvasElement;
  itemShop: HTMLCanvasElement;
  toolsmith: HTMLCanvasElement;
  inn: HTMLCanvasElement;
  // Connected Town Buildings:
  houseRoofL: HTMLCanvasElement;
  houseRoofM: HTMLCanvasElement;
  houseRoofR: HTMLCanvasElement;
  houseDormer: HTMLCanvasElement;
  houseWallL: HTMLCanvasElement;
  houseWallM: HTMLCanvasElement;
  houseWallR: HTMLCanvasElement;
  houseDoor: HTMLCanvasElement;
  shopRoofL: HTMLCanvasElement;
  shopRoofM: HTMLCanvasElement;
  shopRoofR: HTMLCanvasElement;
  shopDisplay: HTMLCanvasElement;
  shopWallL: HTMLCanvasElement;
  shopWallM: HTMLCanvasElement;
  shopWallR: HTMLCanvasElement;
  shopDoor: HTMLCanvasElement;
  forgeRoofL: HTMLCanvasElement;
  forgeRoofM: HTMLCanvasElement;
  forgeRoofR: HTMLCanvasElement;
  forgeChimney: HTMLCanvasElement;
  forgeWallL: HTMLCanvasElement;
  forgeWallM: HTMLCanvasElement;
  forgeWallR: HTMLCanvasElement;
  forgeDoor: HTMLCanvasElement;
  innRoofL: HTMLCanvasElement;
  innRoofM: HTMLCanvasElement;
  innRoofR: HTMLCanvasElement;
  innBalcony: HTMLCanvasElement;
  innWallL: HTMLCanvasElement;
  innWallM: HTMLCanvasElement;
  innWallR: HTMLCanvasElement;
  innDoor: HTMLCanvasElement;
  castleRoofL: HTMLCanvasElement;
  castleRoofM: HTMLCanvasElement;
  castleRoofR: HTMLCanvasElement;
  castleCrest: HTMLCanvasElement;
  castleWallL: HTMLCanvasElement;
  castleWallM: HTMLCanvasElement;
  castleWallR: HTMLCanvasElement;
  castleDoor: HTMLCanvasElement;
  cobble: HTMLCanvasElement;
  cobblePravoca?: HTMLCanvasElement;
  cobbleGaia?: HTMLCanvasElement;
  fountain: HTMLCanvasElement;
  fountainFrames: HTMLCanvasElement[];
  fountain2x2Frames?: HTMLCanvasElement[];
  townBridgeH?: HTMLCanvasElement;
  townBridgeV?: HTMLCanvasElement;
  townTree?: HTMLCanvasElement;
  townTreeGaia?: HTMLCanvasElement;
  npcCitizen: HTMLCanvasElement;
  flowerbed?: HTMLCanvasElement;
  flowerbedGaia?: HTMLCanvasElement;
  lantern?: HTMLCanvasElement;
  wallStone?: HTMLCanvasElement;
  townWallPravoca?: HTMLCanvasElement;
  townWallGaia?: HTMLCanvasElement;
  townPillarCornelia?: HTMLCanvasElement;
  townPillarPravoca?: HTMLCanvasElement;
  townPillarGaia?: HTMLCanvasElement;
  interiorWoodFloor: HTMLCanvasElement;
  interiorFloorPravoca?: HTMLCanvasElement;
  interiorFloorGaia?: HTMLCanvasElement;
  interiorStoneFloor?: HTMLCanvasElement;
  interiorWall: HTMLCanvasElement;
  interiorWallPravoca?: HTMLCanvasElement;
  interiorWallGaia?: HTMLCanvasElement;
  interiorWallSconce?: HTMLCanvasElement;
  interiorWallPravocaSconce?: HTMLCanvasElement;
  interiorWallGaiaSconce?: HTMLCanvasElement;
  interiorPillarCornelia?: HTMLCanvasElement;
  interiorPillarPravoca?: HTMLCanvasElement;
  interiorPillarGaia?: HTMLCanvasElement;
  carpetCornelia?: HTMLCanvasElement;
  carpetPravoca?: HTMLCanvasElement;
  carpetGaia?: HTMLCanvasElement;
  interiorCounter: HTMLCanvasElement;
  interiorBed: HTMLCanvasElement;
  interiorBookshelf: HTMLCanvasElement;
  interiorFireplace: HTMLCanvasElement;
  interiorForge: HTMLCanvasElement;
  interiorDoormat: HTMLCanvasElement;
  // Connected Interior Furniture:
  bedTL: HTMLCanvasElement;
  bedTR: HTMLCanvasElement;
  bedBL: HTMLCanvasElement;
  bedBR: HTMLCanvasElement;
  bedTop: HTMLCanvasElement;
  bedBottom: HTMLCanvasElement;
  counterL: HTMLCanvasElement;
  counterM: HTMLCanvasElement;
  counterR: HTMLCanvasElement;
  counterTop?: HTMLCanvasElement;
  counterMidV?: HTMLCanvasElement;
  counterCornerBL?: HTMLCanvasElement;
  counterCornerBR?: HTMLCanvasElement;
  tableTL: HTMLCanvasElement;
  tableTR: HTMLCanvasElement;
  tableBL: HTMLCanvasElement;
  tableBR: HTMLCanvasElement;
  fireplaceL: HTMLCanvasElement;
  fireplaceML: HTMLCanvasElement;
  fireplaceMR: HTMLCanvasElement;
  fireplaceR: HTMLCanvasElement;
  bookshelfL: HTMLCanvasElement;
  bookshelfM: HTMLCanvasElement;
  bookshelfR: HTMLCanvasElement;
  interiorForgeAnvil: HTMLCanvasElement;
  interiorForgeFurnace: HTMLCanvasElement;
  interiorForgeRacks: HTMLCanvasElement;
  npcMerchant: HTMLCanvasElement;
  npcBlacksmith: HTMLCanvasElement;
  npcInnkeeper: HTMLCanvasElement;
  npcResident: HTMLCanvasElement;
  npcGuard?: HTMLCanvasElement;
  npcScholar?: HTMLCanvasElement;
  npcElder?: HTMLCanvasElement;
  npcPirate?: HTMLCanvasElement;
  npcKid?: HTMLCanvasElement;
  npcElf?: HTMLCanvasElement;
  // Dungeons Distinct Floors & Walls
  floorPreludio: HTMLCanvasElement;
  wallPreludio: HTMLCanvasElement;
  wallPreludioMoss?: HTMLCanvasElement;
  pillarPreludio?: HTMLCanvasElement;
  wallPreludioTorch?: HTMLCanvasElement;
  wallPreludioTorchFrames?: HTMLCanvasElement[];
  floorPassagem: HTMLCanvasElement;
  wallPassagem: HTMLCanvasElement;
  wallPassagemOre?: HTMLCanvasElement;
  pillarPassagem?: HTMLCanvasElement;
  wallPassagemTorch?: HTMLCanvasElement;
  wallPassagemTorchFrames?: HTMLCanvasElement[];
  floorDesafio: HTMLCanvasElement;
  wallDesafio: HTMLCanvasElement;
  wallDesafioBanner?: HTMLCanvasElement;
  floorArenaDesafio?: HTMLCanvasElement;
  gateDesafioClosed?: HTMLCanvasElement;
  gateDesafioOpen?: HTMLCanvasElement;
  floorPrisonDesafio?: HTMLCanvasElement;
  wallPrisonDesafio?: HTMLCanvasElement;
  wallPrisonChainDesafio?: HTMLCanvasElement;
  prisonBarsDesafio?: HTMLCanvasElement;
  prisonGateClosedDesafio?: HTMLCanvasElement;
  prisonGateOpenDesafio?: HTMLCanvasElement;
  prisonTrapDesafio?: HTMLCanvasElement;
  prisonTrapDisarmedDesafio?: HTMLCanvasElement;
  floorTerra: HTMLCanvasElement;
  wallTerra: HTMLCanvasElement;
  wallTerraCrystal?: HTMLCanvasElement;
  pillarTerra?: HTMLCanvasElement;
  floorFogo: HTMLCanvasElement;
  wallFogo: HTMLCanvasElement;
  wallFogoFissure?: HTMLCanvasElement;
  pillarFogo?: HTMLCanvasElement;
  bridgeFogoH?: HTMLCanvasElement;
  bridgeFogoV?: HTMLCanvasElement;
  floorAgua: HTMLCanvasElement;
  wallAgua: HTMLCanvasElement;
  wallAguaCoral?: HTMLCanvasElement;
  pillarAgua?: HTMLCanvasElement;
  bridgeAguaH?: HTMLCanvasElement;
  bridgeAguaV?: HTMLCanvasElement;
  floorAr: HTMLCanvasElement;
  wallAr: HTMLCanvasElement;
  wallArGlyph?: HTMLCanvasElement;
  cloudsArFrames?: HTMLCanvasElement[];
  floorBalconyAr?: HTMLCanvasElement;
  pillarAr?: HTMLCanvasElement;
  balconyRailAr?: HTMLCanvasElement;
  balconyRailArV?: HTMLCanvasElement;
  balconyPostAr?: HTMLCanvasElement;
  bridgeArH?: HTMLCanvasElement;
  bridgeArV?: HTMLCanvasElement;
  floorFinal: HTMLCanvasElement;
  floorCarpetFinal?: HTMLCanvasElement;
  wallFinal: HTMLCanvasElement;
  wallFinalSkull?: HTMLCanvasElement;
  pillarFinal?: HTMLCanvasElement;
  balconyRailFinal?: HTMLCanvasElement;
  balconyRailFinalV?: HTMLCanvasElement;
  balconyPostFinal?: HTMLCanvasElement;
  bridgeFinalH?: HTMLCanvasElement;
  bridgeFinalV?: HTMLCanvasElement;
  gateFinalClosed?: HTMLCanvasElement;
  gateFinalOpen?: HTMLCanvasElement;
  brazierFinalFrames?: HTMLCanvasElement[];
  healingCrystalFinal?: HTMLCanvasElement;
  // Secret Rift (Anomalia & Materia Bizonha)
  floorRift?: HTMLCanvasElement;
  floorRiftDais?: HTMLCanvasElement;
  wallRift?: HTMLCanvasElement;
  wallRiftAnomaly?: HTMLCanvasElement;
  pillarRift?: HTMLCanvasElement;
  bridgeRiftH?: HTMLCanvasElement;
  bridgeRiftV?: HTMLCanvasElement;
  balconyRailRift?: HTMLCanvasElement;
  balconyRailRiftV?: HTMLCanvasElement;
  balconyPostRift?: HTMLCanvasElement;
  brazierRiftFrames?: HTMLCanvasElement[];
  voidRiftFrames?: HTMLCanvasElement[];
  // Hazard & Special Dungeon Tiles
  lavaFloor: HTMLCanvasElement;
  lavaFrames?: HTMLCanvasElement[];
  waterDeep: HTMLCanvasElement;
  waterDeepFrames?: HTMLCanvasElement[];
  voidFloor: HTMLCanvasElement;
  voidFrames?: HTMLCanvasElement[];
  cloudsFloor: HTMLCanvasElement;
  bossAltar: HTMLCanvasElement;
  bossAltarPreludio: HTMLCanvasElement;
  bossAltarDesafio: HTMLCanvasElement;
  bossAltarTerra: HTMLCanvasElement;
  bossAltarFogo: HTMLCanvasElement;
  bossAltarAgua: HTMLCanvasElement;
  bossAltarAr: HTMLCanvasElement;
  bossAltarFinal: HTMLCanvasElement;
}

export interface CombatEnvironmentTextures {
  tileDataUrl: string;
  wallDataUrl: string;
  accentColor: string;
}

const createTileCanvas = (size: number, draw: (ctx: CanvasRenderingContext2D) => void): HTMLCanvasElement => {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = false;
    draw(ctx);
  }
  return canvas;
};

// Deterministic 16-bit SNES ordered 2x2 Bayer dither & bevel helpers
const BAYER_2X2 = [
  [0, 2],
  [3, 1],
];

const drawDitherPatch = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  threshold: 1 | 2 | 3 = 2,
  step = 1
) => {
  ctx.fillStyle = color;
  const sx = Math.floor(x);
  const sy = Math.floor(y);
  const ex = Math.floor(x + w);
  const ey = Math.floor(y + h);
  for (let py = sy; py < ey; py += step) {
    const by = Math.floor(py / step) & 1;
    for (let px = sx; px < ex; px += step) {
      const bx = Math.floor(px / step) & 1;
      if (BAYER_2X2[by][bx] < threshold) {
        ctx.fillRect(px, py, step, step);
      }
    }
  }
};

const drawBeveledBlock = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  highlight: string,
  shadow: string,
  mortar = '#090d16'
) => {
  ctx.fillStyle = mortar;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = base;
  ctx.fillRect(x + 1, y + 1, Math.max(1, w - 2), Math.max(1, h - 2));
  ctx.fillStyle = highlight;
  ctx.fillRect(x + 1, y + 1, Math.max(1, w - 2), 1);
  ctx.fillRect(x + 1, y + 1, 1, Math.max(1, h - 2));
  ctx.fillStyle = shadow;
  ctx.fillRect(x + 1, y + h - 2, Math.max(1, w - 2), 1);
  ctx.fillRect(x + w - 2, y + 1, 1, Math.max(1, h - 2));
};

const drawPixelOutlineRect = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  outline = '#090d16'
) => {
  ctx.fillStyle = outline;
  ctx.fillRect(x - 1, y, w + 2, h);
  ctx.fillRect(x, y - 1, w, h + 2);
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
};

const cachedExplorationTexturesBySize = new Map<number, ExplorationTextures>();

// Generate rich textures for overworld exploration (cached globally by tileSize)
export const generateTextures = (tileSize: number): ExplorationTextures => {
  const existing = cachedExplorationTexturesBySize.get(tileSize);
  if (existing) return existing;

  // 1. ANIMATED WATER (8 smoothly looping animation frames)
  const WATER_FRAME_COUNT = 8;
  const waterFrames: HTMLCanvasElement[] = [];
  const foamFrames: HTMLCanvasElement[] = [];

  for (let f = 0; f < WATER_FRAME_COUNT; f++) {
    const phase = (f / WATER_FRAME_COUNT) * Math.PI * 2;

    // Ocean Water Tile (16-bit SNES Bayer-dithered depth & caustic highlights)
    const waterCanvas = createTileCanvas(tileSize, (ctx) => {
      ctx.fillStyle = '#153478';
      ctx.fillRect(0, 0, tileSize, tileSize);

      // Ordered dithered ocean depth bands
      drawDitherPatch(ctx, 0, 0, tileSize, Math.floor(tileSize * 0.45), '#1d4ba3', 2, 1);
      drawDitherPatch(ctx, 0, Math.floor(tileSize * 0.58), tileSize, Math.ceil(tileSize * 0.42), '#0f275c', 2, 1);

      // Wave troughs & lit crests
      const waveOffsets = [
        { yBase: 0.18, amp: 1.8, freq: 0.25, speed: 1.0, shadow: '#0d2252', crest: '#38bdf8', cap: '#bae6fd' },
        { yBase: 0.50, amp: 2.2, freq: 0.30, speed: -1.0, shadow: '#112a63', crest: '#60a5fa', cap: '#e0f2fe' },
        { yBase: 0.80, amp: 1.8, freq: 0.22, speed: 0.8, shadow: '#0b1c45', crest: '#2563eb', cap: '#7dd3fc' },
      ];

      waveOffsets.forEach((w) => {
        for (let x = 0; x < tileSize; x += 2) {
          const waveY = Math.floor(w.yBase * tileSize + Math.sin(x * w.freq + phase * w.speed) * w.amp);
          ctx.fillStyle = w.shadow;
          ctx.fillRect(x, waveY + 2, 2, 1);
          ctx.fillStyle = w.crest;
          ctx.fillRect(x, waveY, 2, 2);
          if ((x + f * 2) % 8 === 0) {
            ctx.fillStyle = w.cap;
            ctx.fillRect(x, waveY, 2, 1);
          }
        }
      });

      // Shimmering 16-bit star-cross water glints
      const glints = [
        { x: (tileSize * 0.24 + Math.sin(phase) * 3) % tileSize, y: tileSize * 0.28 },
        { x: (tileSize * 0.66 + Math.cos(phase) * 4) % tileSize, y: tileSize * 0.60 },
        { x: (tileSize * 0.84 + Math.sin(phase + 1) * 3) % tileSize, y: tileSize * 0.14 },
        { x: (tileSize * 0.38 + Math.cos(phase + 2) * 3) % tileSize, y: tileSize * 0.84 },
      ];

      glints.forEach((g, idx) => {
        const gx = Math.floor((g.x + tileSize) % tileSize);
        const gy = Math.floor(g.y);
        ctx.fillStyle = '#7dd3fc';
        ctx.fillRect(gx - 1, gy, 3, 1);
        ctx.fillRect(gx, gy - 1, 1, 3);
        ctx.fillStyle = (idx + f) % 2 === 0 ? '#ffffff' : '#e0f2fe';
        ctx.fillRect(gx, gy, 1, 1);
      });
    });

    // Coastal Shoreline Foam Overlay Tile
    const foamCanvas = createTileCanvas(tileSize, (ctx) => {
      ctx.clearRect(0, 0, tileSize, tileSize);
      const foamOffset = Math.round(Math.sin(phase) * 1.5);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.fillRect(0, 0, tileSize, 2 + Math.max(0, foamOffset));
      ctx.fillStyle = 'rgba(186, 230, 253, 0.65)';
      for (let x = 0; x < tileSize; x += 2) {
        const notch = (x + f) % 4 === 0 ? 1 : 0;
        ctx.fillRect(x, 2 + Math.max(0, foamOffset), 2, 1 + notch);
      }
    });

    waterFrames.push(waterCanvas);
    foamFrames.push(foamCanvas);
  }

  // 2. LUSH GRASS / PLAINS (SNES Bayer-dithered meadow with crisp foliage)
  const grass = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = '#256c2b';
    ctx.fillRect(0, 0, tileSize, tileSize);

    // Organic 2x2 Bayer-dithered turf patches
    drawDitherPatch(ctx, 0, 0, tileSize, tileSize, '#1c5422', 1, 1);
    drawDitherPatch(ctx, 2, 2, tileSize * 0.5, tileSize * 0.45, '#2f8237', 2, 1);
    drawDitherPatch(ctx, tileSize * 0.45, tileSize * 0.5, tileSize * 0.5, tileSize * 0.45, '#2f8237', 2, 1);

    // Rich dark soil dots & mossy shadow pockets
    ctx.fillStyle = '#133d17';
    ctx.fillRect(5, 19, 3, 2);
    ctx.fillRect(22, 13, 3, 2);
    ctx.fillRect(15, 29, 4, 2);

    // Multi-shade grass blade clusters with AO base
    const clusters = [
      { x: 4, y: 8, h: 5 },
      { x: 14, y: 22, h: 4 },
      { x: 25, y: 10, h: 5 },
      { x: 29, y: 25, h: 4 },
      { x: 8, y: 28, h: 5 },
      { x: 19, y: 4, h: 4 },
    ];

    clusters.forEach((c) => {
      const cx = Math.min(tileSize - 5, Math.max(3, c.x % tileSize));
      const cy = Math.min(tileSize - 6, Math.max(2, c.y % tileSize));

      ctx.fillStyle = '#0d2e11';
      ctx.fillRect(cx - 2, cy + c.h - 1, 6, 2);

      ctx.fillStyle = '#33993d';
      ctx.fillRect(cx, cy, 2, c.h);
      ctx.fillRect(cx + 2, cy + 1, 2, c.h - 1);
      ctx.fillRect(cx - 2, cy + 2, 2, c.h - 2);

      ctx.fillStyle = '#86efac';
      ctx.fillRect(cx, cy - 1, 1, 2);
      ctx.fillRect(cx + 2, cy, 1, 1);
    });

    // Charming pixel wildflowers with subtle ground shadow
    ctx.fillStyle = '#0f3814';
    ctx.fillRect(9, 13, 4, 3);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(10, 14, 1, 1);
    ctx.fillRect(12, 12, 1, 1);
    ctx.fillRect(8, 12, 1, 1);
    ctx.fillRect(10, 10, 1, 1);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(10, 12, 2, 2);

    ctx.fillStyle = '#0f3814';
    ctx.fillRect(25, 28, 4, 3);
    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(26, 27, 3, 2);
    ctx.fillStyle = '#fda4af';
    ctx.fillRect(27, 26, 1, 1);
  });

  // 3. FOREST / WOODS (16-bit layered pine grove with sunlit crown dithering & mushroom)
  const forest = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = '#123915';
    ctx.fillRect(0, 0, tileSize, tileSize);
    drawDitherPatch(ctx, 0, 0, tileSize, tileSize, '#0b260d', 2, 1);

    // Leaf litter & woodland red-cap mushroom
    ctx.fillStyle = '#3f6212';
    ctx.fillRect(4, 27, 4, 2);
    ctx.fillRect(25, 6, 4, 2);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(6, 25, 2, 2);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(5, 23, 4, 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(6, 23, 1, 1);

    const drawTree = (cx: number, cy: number, scale: number) => {
      const w = 14 * scale;
      const h = 20 * scale;

      // Ground contact shadow
      ctx.fillStyle = 'rgba(5, 16, 8, 0.55)';
      ctx.beginPath();
      ctx.ellipse(cx + 1, cy + h * 0.46, w * 0.72, 4 * scale, 0, 0, Math.PI * 2);
      ctx.fill();

      // Outlined bark trunk
      ctx.fillStyle = '#1f0d04';
      ctx.fillRect(Math.floor(cx - 3 * scale), Math.floor(cy + h * 0.14), Math.ceil(6 * scale), Math.ceil(7 * scale));
      ctx.fillStyle = '#5c2b0e';
      ctx.fillRect(Math.floor(cx - 2 * scale), Math.floor(cy + h * 0.14), Math.ceil(4 * scale), Math.ceil(6 * scale));
      ctx.fillStyle = '#92400e';
      ctx.fillRect(Math.floor(cx - 1.5 * scale), Math.floor(cy + h * 0.14), Math.ceil(1.5 * scale), Math.ceil(5 * scale));

      const drawTier = (topY: number, botY: number, halfW: number, dark: string, mid: string, lit: string) => {
        // Dark pixel outline shell
        ctx.fillStyle = '#041f0e';
        ctx.beginPath();
        ctx.moveTo(cx, topY - 1);
        ctx.lineTo(cx + halfW + 1, botY + 1);
        ctx.lineTo(cx - halfW - 1, botY + 1);
        ctx.closePath();
        ctx.fill();

        // Shaded right half
        ctx.fillStyle = dark;
        ctx.beginPath();
        ctx.moveTo(cx, topY);
        ctx.lineTo(cx + halfW, botY);
        ctx.lineTo(cx - halfW, botY);
        ctx.closePath();
        ctx.fill();

        // Mid-lit left half
        ctx.fillStyle = mid;
        ctx.beginPath();
        ctx.moveTo(cx, topY);
        ctx.lineTo(cx + halfW * 0.15, botY);
        ctx.lineTo(cx - halfW, botY);
        ctx.closePath();
        ctx.fill();

        // Specular edge strip
        ctx.fillStyle = lit;
        ctx.fillRect(Math.floor(cx - halfW * 0.45), Math.floor(topY + (botY - topY) * 0.4), Math.max(2, Math.floor(halfW * 0.35)), 2);
      };

      drawTier(cy - h * 0.15, cy + h * 0.28, w * 0.62, '#063d1e', '#15803d', '#22c55e');
      drawTier(cy - h * 0.42, cy + h * 0.05, w * 0.52, '#0b5328', '#16a34a', '#4ade80');
      drawTier(cy - h * 0.66, cy - h * 0.18, w * 0.38, '#146e36', '#22c55e', '#86efac');

      ctx.fillStyle = '#dcfce7';
      ctx.fillRect(Math.floor(cx - 1.5 * scale), Math.floor(cy - h * 0.48), Math.max(2, Math.floor(2.5 * scale)), 2);
    };

    drawTree(tileSize * 0.28, tileSize * 0.38, 0.95);
    drawTree(tileSize * 0.76, tileSize * 0.42, 0.9);
    drawTree(tileSize * 0.5, tileSize * 0.74, 1.1);
  });

  // 4. MOUNTAINS (Chiseled SNES crags with rock strata, ridge outline & snow summit)
  const mountain = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = '#162032';
    ctx.fillRect(0, 0, tileSize, tileSize);
    drawDitherPatch(ctx, 0, 0, tileSize, tileSize, '#0f172a', 1, 1);

    const peakX = tileSize * 0.5;
    const peakY = 4;
    const leftBaseX = 2;
    const rightBaseX = tileSize - 2;
    const baseY = tileSize - 2;

    // Dark pixel mountain silhouette outline
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.moveTo(peakX, peakY - 1.5);
    ctx.lineTo(rightBaseX + 1.5, baseY + 1);
    ctx.lineTo(leftBaseX - 1.5, baseY + 1);
    ctx.closePath();
    ctx.fill();

    // Shadow slope (East)
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(peakX, peakY);
    ctx.lineTo(rightBaseX, baseY);
    ctx.lineTo(peakX, baseY);
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(peakX + 2, peakY + 5);
    ctx.lineTo(rightBaseX - 2, baseY);
    ctx.lineTo(peakX + 3, baseY);
    ctx.fill();

    // Lit slope (West) with crisp strata facets
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.moveTo(peakX, peakY);
    ctx.lineTo(leftBaseX, baseY);
    ctx.lineTo(peakX, baseY);
    ctx.fill();

    ctx.fillStyle = '#64748b';
    ctx.beginPath();
    ctx.moveTo(peakX, peakY);
    ctx.lineTo(peakX - 9, baseY * 0.62);
    ctx.lineTo(peakX, baseY * 0.72);
    ctx.fill();

    // Chiseled ridge & horizontal pixel cracks
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(peakX, peakY);
    ctx.lineTo(peakX + 3, baseY * 0.45);
    ctx.lineTo(peakX + 1, baseY);
    ctx.stroke();

    ctx.fillStyle = '#334155';
    ctx.fillRect(peakX - 7, Math.floor(baseY * 0.56), 5, 1);
    ctx.fillRect(peakX - 10, Math.floor(baseY * 0.74), 6, 1);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(peakX - 6, Math.floor(baseY * 0.56) - 1, 4, 1);

    // Snow-capped summit with glacial blue shadow
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(peakX, peakY);
    ctx.lineTo(peakX + 8, peakY + 12);
    ctx.lineTo(peakX + 3, peakY + 10);
    ctx.lineTo(peakX - 3, peakY + 13);
    ctx.lineTo(peakX - 8, peakY + 11);
    ctx.fill();

    ctx.fillStyle = '#93c5fd';
    ctx.beginPath();
    ctx.moveTo(peakX, peakY);
    ctx.lineTo(peakX + 8, peakY + 12);
    ctx.lineTo(peakX + 2, peakY + 10);
    ctx.lineTo(peakX, peakY + 10);
    ctx.fill();
    ctx.fillStyle = '#60a5fa';
    ctx.fillRect(peakX + 2, peakY + 6, 3, 3);

    // Secondary foothill & scree rocks
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.moveTo(tileSize * 0.22, tileSize * 0.56);
    ctx.lineTo(tileSize * 0.54, baseY + 1);
    ctx.lineTo(0, baseY + 1);
    ctx.fill();
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.moveTo(tileSize * 0.22, tileSize * 0.58);
    ctx.lineTo(tileSize * 0.52, baseY);
    ctx.lineTo(0, baseY);
    ctx.fill();
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(3, baseY - 4, 4, 2);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(rightBaseX - 8, baseY - 3, 4, 2);
  });

  // 5. DESERT / SAND (16-bit Bayer-dithered golden dunes + tiny desert cactus)
  const desert = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = '#b45309';
    ctx.fillRect(0, 0, tileSize, tileSize);
    drawDitherPatch(ctx, 0, tileSize * 0.55, tileSize, tileSize * 0.45, '#92400e', 2, 1);

    // Primary golden dune sweep
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(tileSize * 0.5, tileSize * 0.35, tileSize, tileSize * 0.2);
    ctx.lineTo(tileSize, tileSize * 0.72);
    ctx.quadraticCurveTo(tileSize * 0.5, tileSize * 0.94, 0, tileSize * 0.78);
    ctx.fill();

    // Bright sunlit crest & dithered slope transition
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(tileSize * 0.5, tileSize * 0.3, tileSize, tileSize * 0.15);
    ctx.lineTo(tileSize, 0);
    ctx.fill();
    drawDitherPatch(ctx, 0, Math.floor(tileSize * 0.16), tileSize, 6, '#fbbf24', 1, 1);

    // Wind ripples & trough shading
    for (let i = 0; i < tileSize; i += 4) {
      const y1 = Math.floor(7 + Math.sin(i * 0.35) * 2.5);
      const y2 = Math.floor(21 + Math.cos(i * 0.3) * 3);
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(i, y1, 3, 1);
      ctx.fillRect(i, y2, 3, 1);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(i + 1, y1 + 2, 2, 1);
      ctx.fillRect(i + 1, y2 + 2, 2, 1);
    }

    // Specular sand sparkle & tiny pixel desert pebble
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(11, 13, 2, 1);
    ctx.fillRect(27, 27, 2, 1);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(tileSize - 7, 5, 3, 2);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(tileSize - 7, 5, 2, 1);
  });

  // 6. SWAMP / MARSH (16-bit murky bog with outlined lily pads, mist & cattails)
  const marsh = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = '#253316';
    ctx.fillRect(0, 0, tileSize, tileSize);
    drawDitherPatch(ctx, 0, 0, tileSize, tileSize, '#1a2710', 2, 1);

    // Stagnant brackish pools with dark bank rim
    ctx.fillStyle = '#09170a';
    ctx.beginPath();
    ctx.ellipse(tileSize * 0.42, tileSize * 0.52, 14, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#13311a';
    ctx.beginPath();
    ctx.ellipse(tileSize * 0.42, tileSize * 0.52, 12.5, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1b4332';
    ctx.beginPath();
    ctx.ellipse(tileSize * 0.78, tileSize * 0.26, 9, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Water sheen & ripple highlights
    ctx.fillStyle = '#52b788';
    ctx.fillRect(tileSize * 0.38, tileSize * 0.49, 5, 1);
    ctx.fillStyle = '#95d5b2';
    ctx.fillRect(tileSize * 0.74, tileSize * 0.24, 4, 1);

    // Outlined water lily pads + pink lotus
    ctx.fillStyle = '#081c15';
    ctx.beginPath();
    ctx.arc(tileSize * 0.35, tileSize * 0.56, 4.8, 0, Math.PI * 1.85);
    ctx.fill();
    ctx.fillStyle = '#2d6a4f';
    ctx.beginPath();
    ctx.arc(tileSize * 0.35, tileSize * 0.56, 4, 0, Math.PI * 1.8);
    ctx.fill();
    ctx.fillStyle = '#52b788';
    ctx.fillRect(tileSize * 0.35 - 3, tileSize * 0.56 - 2, 3, 1);

    ctx.fillStyle = '#f472b6';
    ctx.fillRect(tileSize * 0.35 - 1, tileSize * 0.56 - 2, 2, 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(tileSize * 0.35, tileSize * 0.56 - 1, 1, 1);

    // Outlined reeds & cattails
    const drawReed = (rx: number, ry: number, h: number) => {
      ctx.fillStyle = '#09170a';
      ctx.fillRect(rx - 1, ry - 1, 4, h + 2);
      ctx.fillStyle = '#65a30d';
      ctx.fillRect(rx, ry + 2, 2, h - 2);
      ctx.fillStyle = '#451a03';
      ctx.fillRect(rx - 0.5, ry, 3, 5);
      ctx.fillStyle = '#ca8a04';
      ctx.fillRect(rx, ry - 1, 2, 1);
    };
    drawReed(Math.floor(tileSize * 0.18), Math.floor(tileSize * 0.26), 10);
    drawReed(Math.floor(tileSize * 0.62), Math.floor(tileSize * 0.54), 11);
  });

  // 7. BRIDGES (Horizontal & Vertical wooden plank bridges over water)
  const bridgeH = createTileCanvas(tileSize, (ctx) => {
    // Deep river water base
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(0, 0, tileSize, tileSize);
    ctx.fillStyle = '#1e40af';
    ctx.fillRect(0, 0, tileSize, 4);
    ctx.fillRect(0, tileSize - 4, tileSize, 4);

    // Submerged support pillars (shadows & water froth)
    ctx.fillStyle = '#172554';
    ctx.fillRect(2, 2, 6, tileSize - 4);
    ctx.fillRect(tileSize - 8, 2, 6, tileSize - 4);
    ctx.fillStyle = '#93c5fd';
    ctx.fillRect(0, 3, 2, 2);
    ctx.fillRect(tileSize - 2, tileSize - 5, 2, 2);

    // Main bridge deck bounds
    const deckY = Math.floor(tileSize * 0.12);
    const deckH = Math.floor(tileSize * 0.76);

    // Longitudinal heavy under-beams
    ctx.fillStyle = '#451a03';
    ctx.fillRect(0, deckY, tileSize, deckH);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(0, deckY + 2, tileSize, deckH - 4);

    // Horizontal bridge planks with individual wood tones & grain
    const plankColors = ['#92400e', '#b45309', '#a16207', '#78350f', '#b45309', '#92400e'];
    let pIdx = 0;
    for (let x = 0; x < tileSize; x += 5) {
      const pColor = plankColors[pIdx % plankColors.length];
      pIdx++;
      // Plank body
      ctx.fillStyle = pColor;
      ctx.fillRect(x + 1, deckY + 3, 3.5, deckH - 6);

      // Plank top highlight & shadow
      ctx.fillStyle = '#d97706';
      ctx.fillRect(x + 1, deckY + 3, 3.5, 1);
      ctx.fillStyle = '#451a03';
      ctx.fillRect(x + 1, deckY + deckH - 4, 3.5, 1);
      ctx.fillRect(x + 4.5, deckY + 2, 0.5, deckH - 4);

      // Iron nail studs
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x + 2, deckY + 4, 1.5, 1.5);
      ctx.fillRect(x + 2, deckY + deckH - 6, 1.5, 1.5);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(x + 2, deckY + 4, 1, 1);
      ctx.fillRect(x + 2, deckY + deckH - 6, 1, 1);
    }

    // Top & Bottom guide railings & post caps
    ctx.fillStyle = '#451a03';
    ctx.fillRect(0, deckY, tileSize, 2);
    ctx.fillRect(0, deckY + deckH - 2, tileSize, 2);

    ctx.fillStyle = '#b45309';
    ctx.fillRect(0, deckY - 1, tileSize, 1.5);
    ctx.fillRect(0, deckY + deckH + 0.5, tileSize, 1.5);

    // Railing posts
    for (let x = 2; x < tileSize; x += 10) {
      ctx.fillStyle = '#291001';
      ctx.fillRect(x - 1, deckY - 2, 3, 4);
      ctx.fillRect(x - 1, deckY + deckH - 2, 3, 4);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(x - 1, deckY - 2, 3, 1);
      ctx.fillRect(x - 1, deckY + deckH + 1, 3, 1);
    }
  });

  const bridgeV = createTileCanvas(tileSize, (ctx) => {
    // Deep river water base
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(0, 0, tileSize, tileSize);
    ctx.fillStyle = '#1e40af';
    ctx.fillRect(0, 0, 4, tileSize);
    ctx.fillRect(tileSize - 4, 0, 4, tileSize);

    // Submerged support pillars
    ctx.fillStyle = '#172554';
    ctx.fillRect(2, 2, tileSize - 4, 6);
    ctx.fillRect(2, tileSize - 8, tileSize - 4, 6);
    ctx.fillStyle = '#93c5fd';
    ctx.fillRect(3, 0, 2, 2);
    ctx.fillRect(tileSize - 5, tileSize - 2, 2, 2);

    // Main bridge deck bounds
    const deckX = Math.floor(tileSize * 0.12);
    const deckW = Math.floor(tileSize * 0.76);

    ctx.fillStyle = '#451a03';
    ctx.fillRect(deckX, 0, deckW, tileSize);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(deckX + 2, 0, deckW - 4, tileSize);

    // Vertical bridge planks with wood tones & grain
    const plankColors = ['#92400e', '#b45309', '#a16207', '#78350f', '#b45309', '#92400e'];
    let pIdx = 0;
    for (let y = 0; y < tileSize; y += 5) {
      const pColor = plankColors[pIdx % plankColors.length];
      pIdx++;
      ctx.fillStyle = pColor;
      ctx.fillRect(deckX + 3, y + 1, deckW - 6, 3.5);

      ctx.fillStyle = '#d97706';
      ctx.fillRect(deckX + 3, y + 1, deckW - 6, 1);
      ctx.fillStyle = '#451a03';
      ctx.fillRect(deckX + deckW - 4, y + 1, 1, 3.5);
      ctx.fillRect(deckX + 2, y + 4.5, deckW - 4, 0.5);

      // Iron nail studs
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(deckX + 4, y + 2, 1.5, 1.5);
      ctx.fillRect(deckX + deckW - 6, y + 2, 1.5, 1.5);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(deckX + 4, y + 2, 1, 1);
      ctx.fillRect(deckX + deckW - 6, y + 2, 1, 1);
    }

    // Left & Right handrails & posts
    ctx.fillStyle = '#451a03';
    ctx.fillRect(deckX, 0, 2, tileSize);
    ctx.fillRect(deckX + deckW - 2, 0, 2, tileSize);

    ctx.fillStyle = '#b45309';
    ctx.fillRect(deckX - 1, 0, 1.5, tileSize);
    ctx.fillRect(deckX + deckW + 0.5, 0, 1.5, tileSize);

    for (let y = 2; y < tileSize; y += 10) {
      ctx.fillStyle = '#291001';
      ctx.fillRect(deckX - 2, y - 1, 4, 3);
      ctx.fillRect(deckX + deckW - 2, y - 1, 4, 3);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(deckX - 2, y - 1, 1, 3);
      ctx.fillRect(deckX + deckW + 1, y - 1, 1, 3);
    }
  });

  // 8. TOWN / CASTLE (16-bit SNES fortified kingdom citadel)
  const town = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = '#256c2b';
    ctx.fillRect(0, 0, tileSize, tileSize);
    drawDitherPatch(ctx, 0, 0, tileSize, tileSize, '#1c5422', 1, 1);

    // Stone perimeter courtyard with dark outline
    drawBeveledBlock(ctx, 2, 10, tileSize - 4, tileSize - 11, '#475569', '#64748b', '#1e293b', '#090d16');

    // Left and right fortified towers with beveled masonry
    drawBeveledBlock(ctx, 2, 6, 9, tileSize - 8, '#64748b', '#94a3b8', '#334155', '#090d16');
    drawBeveledBlock(ctx, tileSize - 11, 6, 9, tileSize - 8, '#64748b', '#94a3b8', '#334155', '#090d16');

    // Outlined battlements
    drawPixelOutlineRect(ctx, 3, 3, 3, 3, '#cbd5e1', '#090d16');
    drawPixelOutlineRect(ctx, 7, 3, 3, 3, '#cbd5e1', '#090d16');
    drawPixelOutlineRect(ctx, tileSize - 10, 3, 3, 3, '#cbd5e1', '#090d16');
    drawPixelOutlineRect(ctx, tileSize - 6, 3, 3, 3, '#cbd5e1', '#090d16');

    // Central fortress wall
    drawBeveledBlock(ctx, 9, 12, tileSize - 18, tileSize - 13, '#64748b', '#cbd5e1', '#334155', '#090d16');

    // Conical royal roof with dark pixel silhouette
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.moveTo(tileSize * 0.5, 1);
    ctx.lineTo(tileSize - 7, 14);
    ctx.lineTo(7, 14);
    ctx.fill();

    ctx.fillStyle = '#b91c1c';
    ctx.beginPath();
    ctx.moveTo(tileSize * 0.5, 2);
    ctx.lineTo(tileSize - 9, 13);
    ctx.lineTo(9, 13);
    ctx.fill();

    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.moveTo(tileSize * 0.5, 2);
    ctx.lineTo(tileSize * 0.5, 13);
    ctx.lineTo(9, 13);
    ctx.fill();

    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(10, 9, tileSize - 20, 1);
    ctx.fillRect(9, 12, tileSize - 18, 1);

    // Arched portcullis gate
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.arc(tileSize * 0.5, tileSize - 2, 6, Math.PI, 0);
    ctx.fill();

    // Portcullis iron bars
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(tileSize * 0.5 - 3, tileSize - 7, 1, 5);
    ctx.fillRect(tileSize * 0.5, tileSize - 8, 1, 6);
    ctx.fillRect(tileSize * 0.5 + 2, tileSize - 7, 1, 5);

    // Twin warm lanterns flanking gate
    drawPixelOutlineRect(ctx, tileSize * 0.5 - 7, tileSize - 8, 2, 3, '#f59e0b', '#090d16');
    drawPixelOutlineRect(ctx, tileSize * 0.5 + 5, tileSize - 8, 2, 3, '#f59e0b', '#090d16');
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(tileSize * 0.5 - 7, tileSize - 7, 1, 2);
    ctx.fillRect(tileSize * 0.5 + 5, tileSize - 7, 1, 2);

    // Royal crest pennant flag
    ctx.fillStyle = '#090d16';
    ctx.fillRect(tileSize * 0.5 - 1, 0, 2, 3);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(tileSize * 0.5, 0, 1, 3);
    ctx.fillStyle = '#e11d48';
    ctx.fillRect(tileSize * 0.5 + 1, 0, 4, 2);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(tileSize * 0.5 + 1, 0, 1, 1);
  });

  // 9. DUNGEON 1: MT. GULG (16-bit SNES Stepped Volcanic Summit & Caldera Mouth)
  const dungeonFogo = createTileCanvas(tileSize, (ctx) => {
    const mid = Math.floor(tileSize * 0.5);

    // Contact shadow hugging the volcanic crest
    ctx.fillStyle = 'rgba(9, 9, 11, 0.55)';
    ctx.fillRect(3, 6, tileSize - 6, tileSize - 7);

    // Rugged volcanic summit mound (transparent outside so dark basalt 'S' ground shows around it)
    ctx.fillStyle = '#09090b';
    ctx.beginPath();
    ctx.moveTo(mid - 11, 4);
    ctx.lineTo(mid + 11, 4);
    ctx.lineTo(tileSize - 1, tileSize - 3);
    ctx.lineTo(1, tileSize - 3);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#292524';
    ctx.beginPath();
    ctx.moveTo(mid - 10, 5);
    ctx.lineTo(mid + 10, 5);
    ctx.lineTo(tileSize - 3, tileSize - 4);
    ctx.lineTo(3, tileSize - 4);
    ctx.closePath();
    ctx.fill();

    // Sunlit upper-left volcanic slope & blocky basalt ribs
    ctx.fillStyle = '#44403c';
    ctx.beginPath();
    ctx.moveTo(mid - 10, 5);
    ctx.lineTo(mid, 5);
    ctx.lineTo(mid - 1, tileSize - 4);
    ctx.lineTo(3, tileSize - 4);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#57534e';
    ctx.fillRect(6, 13, 4, 2);
    ctx.fillRect(4, 20, 5, 2);
    ctx.fillStyle = '#78716c';
    ctx.fillRect(7, 13, 2, 1);

    // Molten lava fissures running down both volcano flanks
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(mid - 10, 12, 3, 4);
    ctx.fillRect(mid - 12, 16, 3, 6);
    ctx.fillRect(mid + 8, 13, 3, 5);
    ctx.fillRect(mid + 10, 18, 3, 6);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(mid - 9, 12, 2, 4);
    ctx.fillRect(mid - 11, 16, 1, 5);
    ctx.fillRect(mid + 9, 13, 1, 5);
    ctx.fillRect(mid + 11, 18, 1, 5);

    // Wide glowing caldera crater on the volcano crown
    ctx.fillStyle = '#09090b';
    ctx.fillRect(mid - 11, 3, 22, 10);
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(mid - 10, 4, 20, 8);
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(mid - 8, 5, 16, 6);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(mid - 5, 6, 10, 3);

    // Carved dark descent archway & stepped basalt ramp leading into the volcano
    const stepBaseW = 14;
    const stepX = mid - Math.floor(stepBaseW / 2);
    // Archway opening into the crater
    ctx.fillStyle = '#09090b';
    ctx.fillRect(mid - 6, 11, 12, 11);
    ctx.fillStyle = '#450a0a';
    ctx.fillRect(mid - 5, 12, 10, 9);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(mid - 3, 13, 6, 3);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(mid - 2, 13, 4, 2);

    // Stepped stone stairs climbing up the front of the volcano into the crater mouth
    for (let s = 0; s < 3; s++) {
      const sy = tileSize - 13 + s * 4;
      ctx.fillStyle = '#09090b';
      ctx.fillRect(stepX - 1, sy - 1, stepBaseW + 2, 4);
      ctx.fillStyle = '#44403c';
      ctx.fillRect(stepX, sy, stepBaseW, 3);
      ctx.fillStyle = '#78716c';
      ctx.fillRect(stepX + 1, sy, stepBaseW - 2, 1);
    }
  });

  // 10. DUNGEON 2: SUNKEN SHRINE (16-bit SNES Aqua Temple)
  const dungeonAgua = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = '#0c4a6e';
    ctx.fillRect(0, 0, tileSize, tileSize);
    drawDitherPatch(ctx, 0, 0, tileSize, tileSize, '#075985', 2, 1);

    // Submerged reef platform
    drawBeveledBlock(ctx, 4, 7, tileSize - 8, tileSize - 10, '#0f766e', '#2dd4bf', '#042f2e', '#090d16');

    // Ornate fluted sea-green pillars
    drawBeveledBlock(ctx, 5, 9, 6, tileSize - 14, '#14b8a6', '#99f6e4', '#0d9488', '#090d16');
    drawBeveledBlock(ctx, tileSize - 11, 9, 6, tileSize - 14, '#14b8a6', '#99f6e4', '#0d9488', '#090d16');

    // Temple pediment roof with dark outline
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.moveTo(tileSize * 0.5, 2);
    ctx.lineTo(tileSize - 3, 13);
    ctx.lineTo(3, 13);
    ctx.fill();

    ctx.fillStyle = '#2dd4bf';
    ctx.beginPath();
    ctx.moveTo(tileSize * 0.5, 3);
    ctx.lineTo(tileSize - 5, 12);
    ctx.lineTo(5, 12);
    ctx.fill();
    ctx.fillStyle = '#0f766e';
    ctx.fillRect(7, 10, tileSize - 14, 2);

    // Undersea sapphire portal
    drawPixelOutlineRect(ctx, 13, 14, tileSize - 26, tileSize - 18, '#042f2e', '#090d16');

    // Faceted pixel water crystal orb
    drawPixelOutlineRect(ctx, tileSize * 0.5 - 4, tileSize * 0.62 - 4, 8, 8, '#0284c7', '#090d16');
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(tileSize * 0.5 - 3, tileSize * 0.62 - 3, 6, 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(tileSize * 0.5 - 2, tileSize * 0.62 - 2, 2, 2);
  });

  // 11. DUNGEON 3: MIRAGE TOWER (16-bit SNES Celestial Marble Spire)
  const dungeonAr = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = '#0369a1';
    ctx.fillRect(0, 0, tileSize, tileSize);
    drawDitherPatch(ctx, 0, 0, tileSize, Math.floor(tileSize * 0.55), '#0284c7', 2, 1);

    drawBeveledBlock(ctx, 6, tileSize - 7, tileSize - 12, 5, '#cbd5e1', '#ffffff', '#64748b', '#090d16');

    // Outlined marble spire
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.moveTo(tileSize * 0.5, 1);
    ctx.lineTo(tileSize - 9, tileSize - 6);
    ctx.lineTo(9, tileSize - 6);
    ctx.fill();

    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(tileSize * 0.5, 2);
    ctx.lineTo(tileSize - 10, tileSize - 7);
    ctx.lineTo(10, tileSize - 7);
    ctx.fill();

    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.moveTo(tileSize * 0.5, 2);
    ctx.lineTo(tileSize - 10, tileSize - 7);
    ctx.lineTo(tileSize * 0.5, tileSize - 7);
    ctx.fill();

    // Golden dome and pinnacle
    drawPixelOutlineRect(ctx, tileSize * 0.5 - 2, 2, 4, 4, '#f59e0b', '#090d16');
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(tileSize * 0.5 - 1, 0, 2, 3);

    // Golden windows
    drawPixelOutlineRect(ctx, tileSize * 0.5 - 2, 10, 4, 3, '#eab308', '#090d16');
    drawPixelOutlineRect(ctx, tileSize * 0.5 - 2, 16, 4, 4, '#eab308', '#090d16');

    // Outlined pixel clouds wrapping spire base
    drawPixelOutlineRect(ctx, 4, tileSize - 14, 9, 5, '#ffffff', '#090d16');
    drawPixelOutlineRect(ctx, tileSize - 13, tileSize - 15, 9, 5, '#e2e8f0', '#090d16');

    // Arched celestial portal
    ctx.fillStyle = '#090d16';
    ctx.fillRect(tileSize * 0.5 - 4, tileSize - 7, 8, 5);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(tileSize * 0.5 - 3, tileSize - 6, 6, 4);
  });

  // 12. DUNGEON 4: TERRA CAVERN (16-bit SNES Moss & Emerald Cavern)
  const dungeonTerra = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = '#256c2b';
    ctx.fillRect(0, 0, tileSize, tileSize);
    drawDitherPatch(ctx, 0, 0, tileSize, tileSize, '#1c5422', 1, 1);

    // Outlined megalithic cavern rock mound
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.moveTo(tileSize * 0.5, 2);
    ctx.lineTo(tileSize - 1, tileSize - 1);
    ctx.lineTo(1, tileSize - 1);
    ctx.fill();

    ctx.fillStyle = '#57534e';
    ctx.beginPath();
    ctx.moveTo(tileSize * 0.5, 3);
    ctx.lineTo(tileSize - 2, tileSize - 2);
    ctx.lineTo(2, tileSize - 2);
    ctx.fill();
    drawDitherPatch(ctx, tileSize * 0.5, 8, tileSize * 0.4, tileSize - 11, '#292524', 2, 1);

    // Moss canopy
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.moveTo(tileSize * 0.5, 3);
    ctx.lineTo(tileSize * 0.78, 15);
    ctx.lineTo(tileSize * 0.22, 15);
    ctx.fill();

    // Deep subterranean entrance
    ctx.fillStyle = '#090807';
    ctx.beginPath();
    ctx.arc(tileSize * 0.5, tileSize - 2, 9, Math.PI, 0);
    ctx.fill();

    // Outlined glowing emerald crystals flanking entrance
    drawPixelOutlineRect(ctx, 7, tileSize - 12, 4, 8, '#10b981', '#090d16');
    ctx.fillStyle = '#6ee7b7';
    ctx.fillRect(8, tileSize - 11, 2, 5);

    drawPixelOutlineRect(ctx, tileSize - 11, tileSize - 11, 4, 7, '#10b981', '#090d16');
    ctx.fillStyle = '#6ee7b7';
    ctx.fillRect(tileSize - 10, tileSize - 10, 2, 4);

    // Carved runic lintel
    drawBeveledBlock(ctx, tileSize * 0.5 - 8, tileSize - 14, 16, 4, '#78716c', '#a8a29e', '#44403c', '#090d16');
    ctx.fillStyle = '#34d399';
    ctx.fillRect(tileSize * 0.5 - 5, tileSize - 13, 10, 1);
  });

  // 13. TEMPLE OF CHAOS (16-bit SNES Abyssal Portal)
  const portalChaos = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, 0, tileSize, tileSize);
    drawDitherPatch(ctx, 0, 0, tileSize, tileSize, '#1e112a', 1, 1);

    // Beveled obsidian monolith pillars
    drawBeveledBlock(ctx, 3, 5, 7, tileSize - 7, '#27272a', '#52525b', '#09090b', '#090d16');
    drawBeveledBlock(ctx, tileSize - 10, 5, 7, tileSize - 7, '#27272a', '#52525b', '#09090b', '#090d16');

    // Outlined gothic pediment
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.moveTo(tileSize * 0.5, 1);
    ctx.lineTo(tileSize - 1, 9);
    ctx.lineTo(1, 9);
    ctx.fill();
    ctx.fillStyle = '#3f3f46';
    ctx.beginPath();
    ctx.moveTo(tileSize * 0.5, 2);
    ctx.lineTo(tileSize - 3, 8);
    ctx.lineTo(3, 8);
    ctx.fill();

    // Eldritch abyssal portal vortex
    ctx.fillStyle = '#3b0764';
    ctx.beginPath();
    ctx.ellipse(tileSize * 0.5, tileSize * 0.58, 10, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7e22ce';
    ctx.beginPath();
    ctx.ellipse(tileSize * 0.5, tileSize * 0.58, 7, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.ellipse(tileSize * 0.5, tileSize * 0.58, 4, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Reality tear fracture
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(tileSize * 0.5 - 1, tileSize * 0.58 - 5, 2, 10);
    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(tileSize * 0.5 - 3, tileSize * 0.58 - 1, 6, 2);
  });

  // 13b. SECRET POST-GAME DIMENSIONAL RIFT (Fenda Esquecida)
  const portalRift = createTileCanvas(tileSize, (ctx) => {
    ctx.clearRect(0, 0, tileSize, tileSize);
    const cx = tileSize * 0.5;
    const cy = tileSize * 0.52;

    // Outer reality shadow tear
    ctx.fillStyle = '#090414';
    ctx.beginPath();
    ctx.moveTo(cx, 3);
    ctx.lineTo(cx + 9, cy - 4);
    ctx.lineTo(cx + 6, tileSize - 5);
    ctx.lineTo(cx, tileSize - 2);
    ctx.lineTo(cx - 7, tileSize - 6);
    ctx.lineTo(cx - 10, cy - 3);
    ctx.closePath();
    ctx.fill();

    // Violet void rim
    ctx.fillStyle = '#6d28d9';
    ctx.beginPath();
    ctx.moveTo(cx, 5);
    ctx.lineTo(cx + 7, cy - 2);
    ctx.lineTo(cx + 4, tileSize - 6);
    ctx.lineTo(cx - 5, tileSize - 7);
    ctx.lineTo(cx - 8, cy - 2);
    ctx.closePath();
    ctx.fill();

    // Crimson energy core
    ctx.fillStyle = '#e11d48';
    ctx.beginPath();
    ctx.moveTo(cx, 8);
    ctx.lineTo(cx + 4, cy);
    ctx.lineTo(cx + 2, tileSize - 9);
    ctx.lineTo(cx - 3, tileSize - 9);
    ctx.lineTo(cx - 4, cy);
    ctx.closePath();
    ctx.fill();

    // Crisp white dimensional fracture line & floating shards
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 1, 10, 2, tileSize - 20);
    ctx.fillStyle = '#f472b6';
    ctx.fillRect(cx - 11, cy - 7, 2, 2);
    ctx.fillRect(cx + 9, cy + 4, 2, 2);
    ctx.fillStyle = '#c084fc';
    ctx.fillRect(cx + 8, 9, 2, 2);
    ctx.fillRect(cx - 10, tileSize - 10, 2, 2);
  });

  // 14. STAIRS DOWN (>)
  const stairsDown = createTileCanvas(tileSize, (ctx) => {
    drawBeveledBlock(ctx, 0, 0, tileSize, tileSize, '#1e293b', '#475569', '#0f172a', '#090d16');

    // Stone border arch
    ctx.fillStyle = '#090d16';
    ctx.fillRect(4, 4, tileSize - 8, tileSize - 8);
    ctx.fillStyle = '#334155';
    ctx.fillRect(3, 3, tileSize - 6, 2);
    ctx.fillRect(3, 3, 2, tileSize - 6);

    // Dark descending stairway with step AO & lit lips
    const stepCount = 5;
    for (let i = 0; i < stepCount; i++) {
      const y = 6 + i * 5;
      const shade = Math.floor(78 - i * 13);
      ctx.fillStyle = `rgb(${shade}, ${shade + 8}, ${shade + 20})`;
      ctx.fillRect(6, y, tileSize - 12, 4);
      ctx.fillStyle = `rgba(226, 232, 240, ${0.28 - i * 0.04})`;
      ctx.fillRect(6, y, tileSize - 12, 1);
      ctx.fillStyle = '#020617';
      ctx.fillRect(6, y + 4, tileSize - 12, 1);
    }

    // Outlined golden downward arrow
    ctx.fillStyle = '#090d16';
    ctx.fillRect(tileSize * 0.5 - 4, tileSize - 12, 8, 6);
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(tileSize * 0.5, tileSize - 6);
    ctx.lineTo(tileSize * 0.5 - 4, tileSize - 11);
    ctx.lineTo(tileSize * 0.5 + 4, tileSize - 11);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(tileSize * 0.5 - 1, tileSize - 10, 2, 2);
  });

  // 15. STAIRS UP (<)
  const stairsUp = createTileCanvas(tileSize, (ctx) => {
    drawBeveledBlock(ctx, 0, 0, tileSize, tileSize, '#1e293b', '#64748b', '#0f172a', '#090d16');

    ctx.fillStyle = '#090d16';
    ctx.fillRect(4, 4, tileSize - 8, tileSize - 8);

    const stepCount = 5;
    for (let i = 0; i < stepCount; i++) {
      const y = tileSize - 10 - i * 5;
      const shade = Math.floor(42 + i * 18);
      ctx.fillStyle = `rgb(${shade}, ${shade + 12}, ${shade + 26})`;
      ctx.fillRect(6, y, tileSize - 12, 4);
      ctx.fillStyle = `rgba(255, 255, 255, ${0.15 + i * 0.06})`;
      ctx.fillRect(6, y, tileSize - 12, 1);
      ctx.fillStyle = '#020617';
      ctx.fillRect(6, y + 4, tileSize - 12, 1);
    }

    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(tileSize * 0.5, 5);
    ctx.lineTo(tileSize * 0.5 - 4, 10);
    ctx.lineTo(tileSize * 0.5 + 4, 10);
    ctx.fill();
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(tileSize * 0.5 - 1, 7, 2, 2);
  });

  // 16. TREASURE CHEST CLOSED (16-bit outlined beveled RPG chest)
  const chest = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.beginPath();
    ctx.ellipse(tileSize * 0.5, tileSize - 5, 11, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    const cx = 7;
    const cy = 9;
    const cw = tileSize - 14;
    const ch = tileSize - 17;

    drawPixelOutlineRect(ctx, cx, cy, cw, ch, '#6b2e0c', '#090d16');

    // Lid crown & lower wood paneling
    ctx.fillStyle = '#b45309';
    ctx.fillRect(cx + 1, cy + 1, cw - 2, 3);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(cx + 1, cy + 4, cw - 2, 3);
    ctx.fillStyle = '#522208';
    ctx.fillRect(cx + 1, cy + 9, cw - 2, ch - 10);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(cx + 2, cy + 10, cw - 4, ch - 12);

    // Beveled gold/brass ironwork straps
    ctx.fillStyle = '#ca8a04';
    ctx.fillRect(cx, cy, cw, 2);
    ctx.fillRect(cx, cy + 7, cw, 2);
    ctx.fillRect(cx, cy + ch - 2, cw, 2);
    ctx.fillRect(cx + 2, cy, 3, ch);
    ctx.fillRect(cx + cw - 5, cy, 3, ch);

    ctx.fillStyle = '#fef08a';
    ctx.fillRect(cx + 2, cy, 3, 2);
    ctx.fillRect(cx + cw - 5, cy, 3, 2);
    ctx.fillRect(cx + 5, cy + 1, cw - 10, 1);

    // Ornate lock plate
    ctx.fillStyle = '#090d16';
    ctx.fillRect(tileSize * 0.5 - 3, cy + 5, 6, 6);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(tileSize * 0.5 - 2, cy + 6, 4, 4);
    ctx.fillStyle = '#fef9c3';
    ctx.fillRect(tileSize * 0.5 - 2, cy + 6, 2, 1);
    ctx.fillStyle = '#090d16';
    ctx.fillRect(tileSize * 0.5 - 0.5, cy + 7, 1, 2);

    // Golden specular glint cross above chest
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(cx + cw - 3, cy - 3, 1, 3);
    ctx.fillRect(cx + cw - 4, cy - 2, 3, 1);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx + cw - 3, cy - 2, 1, 1);
  });

  // 17. TREASURE CHEST OPEN (X when opened)
  const chestOpen = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(tileSize * 0.5, tileSize - 5, 11, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    const cx = 7;
    const cy = 13;
    const cw = tileSize - 14;
    const ch = tileSize - 19;

    // Open lid behind
    drawPixelOutlineRect(ctx, cx - 1, cy - 6, cw + 2, 6, '#92400e', '#090d16');
    ctx.fillStyle = '#ca8a04';
    ctx.fillRect(cx - 1, cy - 6, cw + 2, 1);
    ctx.fillRect(cx + 2, cy - 6, 2, 6);
    ctx.fillRect(cx + cw - 4, cy - 6, 2, 6);

    // Chest base + empty dark cavity
    drawPixelOutlineRect(ctx, cx, cy, cw, ch, '#6b2e0c', '#090d16');
    ctx.fillStyle = '#090d16';
    ctx.fillRect(cx + 2, cy + 1, cw - 4, 4);
    ctx.fillStyle = '#ca8a04';
    ctx.fillRect(cx, cy + 5, cw, 1);
    ctx.fillRect(cx + 2, cy + 4, 3, ch - 4);
    ctx.fillRect(cx + cw - 5, cy + 4, 3, ch - 4);
  });

  // 18. DUNGEON PRELUDIO (16-bit SNES Cave Arch)
  const dungeonPreludio = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = '#256c2b';
    ctx.fillRect(0, 0, tileSize, tileSize);
    drawDitherPatch(ctx, 0, 0, tileSize, tileSize, '#1c5422', 1, 1);

    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.moveTo(tileSize * 0.5, 3);
    ctx.lineTo(tileSize - 2, tileSize - 1);
    ctx.lineTo(2, tileSize - 1);
    ctx.fill();

    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.moveTo(tileSize * 0.5, 4);
    ctx.lineTo(tileSize - 3, tileSize - 2);
    ctx.lineTo(3, tileSize - 2);
    ctx.fill();
    drawDitherPatch(ctx, 5, 11, tileSize * 0.45, tileSize - 14, '#64748b', 2, 1);

    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.arc(tileSize * 0.5, tileSize - 2, 8, Math.PI, 0);
    ctx.fill();

    drawPixelOutlineRect(ctx, tileSize * 0.5 - 9, tileSize - 11, 2, 4, '#f59e0b', '#090d16');
    drawPixelOutlineRect(ctx, tileSize * 0.5 + 7, tileSize - 11, 2, 4, '#f59e0b', '#090d16');
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(tileSize * 0.5 - 9, tileSize - 11, 1, 2);
    ctx.fillRect(tileSize * 0.5 + 7, tileSize - 11, 1, 2);
  });

  // 18b. DUNGEON PASSAGEM / CAVERNA DOS RENEGADOS (Rugged Mountain Cave Entrance with Timber Beams)
  const dungeonPassagem = createTileCanvas(tileSize, (ctx) => {
    // Blending grassland terrain base
    ctx.fillStyle = '#256c2b';
    ctx.fillRect(0, 0, tileSize, tileSize);
    drawDitherPatch(ctx, 0, 0, tileSize, tileSize, '#1c5422', 1, 1);

    // Rocky brown-amber mountain mound silhouette with dark 1px SNES pixel outline
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.moveTo(2, tileSize - 1);
    ctx.lineTo(5, 11);
    ctx.lineTo(12, 4);
    ctx.lineTo(tileSize - 12, 4);
    ctx.lineTo(tileSize - 5, 11);
    ctx.lineTo(tileSize - 2, tileSize - 1);
    ctx.closePath();
    ctx.fill();

    // Inner craggy cliff face (earthy reddish-brown rock strata)
    ctx.fillStyle = '#5c4033';
    ctx.beginPath();
    ctx.moveTo(3, tileSize - 2);
    ctx.lineTo(6, 12);
    ctx.lineTo(13, 5);
    ctx.lineTo(tileSize - 13, 5);
    ctx.lineTo(tileSize - 6, 12);
    ctx.lineTo(tileSize - 3, tileSize - 2);
    ctx.closePath();
    ctx.fill();

    // Lit upper crags & stratified rock highlights
    ctx.fillStyle = '#856556';
    ctx.fillRect(12, 6, tileSize - 24, 3);
    ctx.fillRect(8, 10, 6, 3);
    ctx.fillRect(tileSize - 14, 10, 6, 3);
    ctx.fillStyle = '#a18070';
    ctx.fillRect(13, 6, 7, 1);
    ctx.fillRect(9, 10, 3, 1);
    drawDitherPatch(ctx, 6, 14, 5, 10, '#3e2723', 1, 1);
    drawDitherPatch(ctx, tileSize - 11, 14, 5, 10, '#3e2723', 1, 1);

    // Deep pitch-black arched cave tunnel mouth
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.arc(tileSize * 0.5, tileSize - 5, 9, Math.PI, 0);
    ctx.lineTo(tileSize * 0.5 + 9, tileSize - 1);
    ctx.lineTo(tileSize * 0.5 - 9, tileSize - 1);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#181210';
    ctx.fillRect(tileSize * 0.5 - 6, tileSize - 10, 12, 8);
    ctx.fillStyle = '#05070c';
    ctx.fillRect(tileSize * 0.5 - 4, tileSize - 12, 8, 10);

    // Timber framing lintel & vertical mine-tunnel posts
    drawPixelOutlineRect(ctx, tileSize * 0.5 - 10, tileSize - 13, 3, 12, '#78350f', '#090d16');
    drawPixelOutlineRect(ctx, tileSize * 0.5 + 7, tileSize - 13, 3, 12, '#78350f', '#090d16');
    drawPixelOutlineRect(ctx, tileSize * 0.5 - 11, tileSize - 15, 22, 3, '#92400e', '#090d16');
    ctx.fillStyle = '#b45309';
    ctx.fillRect(tileSize * 0.5 - 9, tileSize - 14, 18, 1);

    // Warm bandit iron lantern by the entrance + crimson outlaw marker
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(tileSize * 0.5 + 9, 9, 3, 4);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(tileSize * 0.5 - 10, tileSize - 11, 2, 3);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(tileSize * 0.5 - 10, tileSize - 10, 1, 1);

    // Grass tufts at mountain base
    ctx.fillStyle = '#166534';
    ctx.fillRect(3, tileSize - 4, 4, 2);
    ctx.fillRect(tileSize - 7, tileSize - 4, 4, 2);
  });

  // 19. DUNGEON DESAFIO (16-bit SNES Ancestral Citadel)
  const dungeonDesafio = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = '#256c2b';
    ctx.fillRect(0, 0, tileSize, tileSize);
    drawDitherPatch(ctx, 0, 0, tileSize, tileSize, '#1c5422', 1, 1);

    drawBeveledBlock(ctx, 4, 8, tileSize - 8, tileSize - 10, '#334155', '#64748b', '#0f172a', '#090d16');
    drawBeveledBlock(ctx, 7, 3, tileSize - 14, 7, '#64748b', '#cbd5e1', '#334155', '#090d16');

    drawPixelOutlineRect(ctx, 5, 4, 3, 7, '#dc2626', '#090d16');
    drawPixelOutlineRect(ctx, tileSize - 8, 4, 3, 7, '#dc2626', '#090d16');

    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.arc(tileSize * 0.5, tileSize - 2, 7, Math.PI, 0);
    ctx.fill();

    drawPixelOutlineRect(ctx, tileSize * 0.5 - 2, 9, 4, 3, '#fbbf24', '#090d16');
  });

  // 20. TOWN HOUSE (16-bit SNES Cottage - transparent exterior)
  const house = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.38)';
    ctx.fillRect(3, tileSize - 4, tileSize - 6, 3);

    drawBeveledBlock(ctx, 4, tileSize - 10, tileSize - 8, 8, '#64748b', '#94a3b8', '#334155', '#090d16');
    drawPixelOutlineRect(ctx, 4, 13, tileSize - 8, tileSize - 21, '#fed7aa', '#090d16');

    ctx.fillStyle = '#78350f';
    ctx.fillRect(5, 14, 3, tileSize - 23);
    ctx.fillRect(tileSize - 8, 14, 3, tileSize - 23);
    ctx.fillRect(5, 14, tileSize - 10, 2);

    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.moveTo(tileSize * 0.5, 1);
    ctx.lineTo(tileSize - 1, 15);
    ctx.lineTo(1, 15);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#991b1b';
    ctx.beginPath();
    ctx.moveTo(tileSize * 0.5, 2);
    ctx.lineTo(tileSize - 3, 14);
    ctx.lineTo(3, 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(tileSize * 0.5, 2);
    ctx.lineTo(tileSize * 0.5, 14);
    ctx.lineTo(3, 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(8, 8, tileSize - 16, 1);
    ctx.fillRect(5, 12, tileSize - 10, 1);

    drawBeveledBlock(ctx, tileSize * 0.5 - 4, tileSize - 13, 8, 11, '#78350f', '#92400e', '#451a03', '#090d16');
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(tileSize * 0.5 + 1, tileSize - 8, 1, 2);

    drawPixelOutlineRect(ctx, 8, 18, 7, 7, '#fef08a', '#090d16');
    ctx.fillStyle = '#451a03';
    ctx.fillRect(11, 18, 1, 7);
    ctx.fillRect(8, 21, 7, 1);
  });

  // 21. TOWN ITEM SHOP (16-bit SNES Potion Guild - transparent exterior)
  const itemShop = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.38)';
    ctx.fillRect(3, tileSize - 4, tileSize - 6, 3);
    drawBeveledBlock(ctx, 4, tileSize - 9, tileSize - 8, 7, '#334155', '#64748b', '#0f172a', '#090d16');
    drawPixelOutlineRect(ctx, 4, 13, tileSize - 8, tileSize - 21, '#f1f5f9', '#090d16');

    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.moveTo(tileSize * 0.5, 1);
    ctx.lineTo(tileSize - 1, 15);
    ctx.lineTo(1, 15);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#1e40af';
    ctx.beginPath();
    ctx.moveTo(tileSize * 0.5, 2);
    ctx.lineTo(tileSize - 3, 14);
    ctx.lineTo(3, 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2563eb';
    ctx.beginPath();
    ctx.moveTo(tileSize * 0.5, 2);
    ctx.lineTo(tileSize * 0.5, 14);
    ctx.lineTo(3, 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#60a5fa';
    ctx.fillRect(7, 9, tileSize - 14, 1);

    drawBeveledBlock(ctx, tileSize * 0.5 - 4, tileSize - 13, 8, 11, '#2563eb', '#60a5fa', '#1e3a8a', '#090d16');
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(tileSize * 0.5 + 1, tileSize - 8, 1, 2);

    drawPixelOutlineRect(ctx, 7, 17, 8, 7, '#0284c7', '#090d16');
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(8, 20, 2, 3);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(12, 20, 2, 3);

    ctx.fillStyle = '#78350f';
    ctx.fillRect(tileSize - 12, 16, 6, 2);
    drawPixelOutlineRect(ctx, tileSize - 11, 19, 4, 4, '#38bdf8', '#090d16');
  });

  // 22. TOWN TOOLSMITH (16-bit SNES Blacksmith Forge - transparent exterior)
  const toolsmith = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.38)';
    ctx.fillRect(3, tileSize - 4, tileSize - 6, 3);
    drawBeveledBlock(ctx, 4, 13, tileSize - 8, tileSize - 15, '#334155', '#64748b', '#1e293b', '#090d16');

    drawBeveledBlock(ctx, tileSize - 11, 2, 6, 12, '#7f1d1d', '#dc2626', '#450a0a', '#090d16');
    drawPixelOutlineRect(ctx, tileSize - 10, 0, 4, 2, '#e2e8f0', '#090d16');

    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.moveTo(tileSize * 0.5 - 2, 2);
    ctx.lineTo(tileSize - 1, 15);
    ctx.lineTo(1, 15);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(tileSize * 0.5 - 2, 3);
    ctx.lineTo(tileSize - 3, 14);
    ctx.lineTo(3, 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.moveTo(tileSize * 0.5 - 2, 3);
    ctx.lineTo(tileSize * 0.5 - 2, 14);
    ctx.lineTo(3, 14);
    ctx.closePath();
    ctx.fill();

    drawPixelOutlineRect(ctx, tileSize * 0.5 - 4, tileSize - 13, 8, 11, '#090d16', '#090d16');
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(tileSize * 0.5 - 3, tileSize - 8, 6, 5);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(tileSize * 0.5 - 1, tileSize - 6, 2, 2);

    drawPixelOutlineRect(ctx, 7, 18, 6, 3, '#cbd5e1', '#090d16');
    ctx.fillStyle = '#64748b';
    ctx.fillRect(9, 21, 2, 2);
  });

  // 23. TOWN INN (16-bit SNES Timber Lodge - transparent exterior)
  const inn = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.38)';
    ctx.fillRect(3, tileSize - 4, tileSize - 6, 3);
    drawBeveledBlock(ctx, 4, 13, tileSize - 8, tileSize - 15, '#b45309', '#d97706', '#78350f', '#090d16');

    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.moveTo(tileSize * 0.5, 1);
    ctx.lineTo(tileSize - 1, 15);
    ctx.lineTo(1, 15);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#14532d';
    ctx.beginPath();
    ctx.moveTo(tileSize * 0.5, 2);
    ctx.lineTo(tileSize - 3, 14);
    ctx.lineTo(3, 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#16a34a';
    ctx.beginPath();
    ctx.moveTo(tileSize * 0.5, 2);
    ctx.lineTo(tileSize * 0.5, 14);
    ctx.lineTo(3, 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(7, 9, tileSize - 14, 1);

    drawBeveledBlock(ctx, tileSize * 0.5 - 5, tileSize - 13, 10, 11, '#92400e', '#b45309', '#451a03', '#090d16');
    ctx.fillStyle = '#090d16';
    ctx.fillRect(tileSize * 0.5, tileSize - 12, 1, 9);

    drawPixelOutlineRect(ctx, tileSize * 0.5 - 5, 17, 10, 4, '#fbbf24', '#090d16');
    ctx.fillStyle = '#451a03';
    ctx.fillRect(tileSize * 0.5 - 3, 18, 6, 2);
  });

  // CONNECTED TOWN BUILDINGS (Transparent sky/eave edges, flush y=33..40 upper wall fascia)
  // Helper to draw pitched roof + lower wall fascia cleanly
  const drawRoofWallL = (
    ctx: CanvasRenderingContext2D,
    roofDark: string,
    roofMid: string,
    roofLight: string,
    trimColor: string,
    wallBase: string,
    wallHi: string,
    cornerPost: string
  ) => {
    // Upper wall fascia underneath roof eaves (x=2..40, y=31..40) connecting flush to WallL
    ctx.fillStyle = '#090d16';
    ctx.fillRect(2, 31, tileSize - 2, 9);
    ctx.fillStyle = wallBase;
    ctx.fillRect(3, 32, tileSize - 3, 8);
    ctx.fillStyle = cornerPost;
    ctx.fillRect(3, 32, 4, 8);
    // Drop shadow under eaves
    ctx.fillStyle = 'rgba(9, 13, 22, 0.55)';
    ctx.fillRect(3, 32, tileSize - 3, 3);

    // Pitched roof outline
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.moveTo(tileSize, 4);
    ctx.lineTo(tileSize, 32);
    ctx.lineTo(0, 32);
    ctx.lineTo(14, 4);
    ctx.closePath();
    ctx.fill();

    // Lit roof slope
    ctx.fillStyle = roofMid;
    ctx.beginPath();
    ctx.moveTo(tileSize, 6);
    ctx.lineTo(tileSize, 29);
    ctx.lineTo(2, 29);
    ctx.lineTo(15, 6);
    ctx.closePath();
    ctx.fill();

    // Ridge & horizontal shingle highlights
    ctx.fillStyle = roofDark;
    ctx.fillRect(15, 6, tileSize - 15, 3);
    ctx.fillStyle = roofLight;
    ctx.fillRect(12, 11, tileSize - 12, 2);
    ctx.fillRect(8, 17, tileSize - 8, 2);
    ctx.fillRect(4, 23, tileSize - 4, 2);
    ctx.fillStyle = wallHi;
    ctx.fillRect(14, 6, 1, 2);

    // Eave fascia trim beam
    ctx.fillStyle = trimColor;
    ctx.fillRect(1, 29, tileSize - 1, 3);
  };

  const drawRoofWallM = (
    ctx: CanvasRenderingContext2D,
    roofDark: string,
    roofMid: string,
    roofLight: string,
    roofShade: string,
    trimColor: string,
    wallBase: string,
    centerStud?: string
  ) => {
    // Upper wall fascia connecting flush to WallM/Door/Display
    ctx.fillStyle = wallBase;
    ctx.fillRect(0, 32, tileSize, 8);
    if (centerStud) {
      ctx.fillStyle = centerStud;
      ctx.fillRect(tileSize * 0.5 - 2, 32, 4, 8);
    }
    ctx.fillStyle = 'rgba(9, 13, 22, 0.55)';
    ctx.fillRect(0, 32, tileSize, 3);

    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 4, tileSize, 28);
    ctx.fillStyle = roofMid;
    ctx.fillRect(0, 6, tileSize, 23);
    ctx.fillStyle = roofDark;
    ctx.fillRect(0, 6, tileSize, 3);

    // Shingle courses
    ctx.fillStyle = roofLight;
    ctx.fillRect(0, 11, tileSize, 2);
    ctx.fillRect(0, 17, tileSize, 2);
    ctx.fillRect(0, 23, tileSize, 2);
    ctx.fillStyle = roofShade;
    for (let x = 2; x < tileSize; x += 8) {
      ctx.fillRect(x, 10, 1, 5);
      ctx.fillRect((x + 4) % tileSize, 16, 1, 5);
      ctx.fillRect(x, 22, 1, 5);
    }

    ctx.fillStyle = trimColor;
    ctx.fillRect(0, 29, tileSize, 3);
  };

  const drawRoofWallR = (
    ctx: CanvasRenderingContext2D,
    roofDark: string,
    roofMid: string,
    roofLight: string,
    trimColor: string,
    wallBase: string,
    cornerPost: string
  ) => {
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 31, tileSize - 2, 9);
    ctx.fillStyle = wallBase;
    ctx.fillRect(0, 32, tileSize - 3, 8);
    ctx.fillStyle = cornerPost;
    ctx.fillRect(tileSize - 7, 32, 4, 8);
    ctx.fillStyle = 'rgba(9, 13, 22, 0.55)';
    ctx.fillRect(0, 32, tileSize - 3, 3);

    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.lineTo(tileSize - 14, 4);
    ctx.lineTo(tileSize, 32);
    ctx.lineTo(0, 32);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = roofMid;
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.lineTo(tileSize - 15, 6);
    ctx.lineTo(tileSize - 2, 29);
    ctx.lineTo(0, 29);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = roofDark;
    ctx.fillRect(0, 6, tileSize - 15, 3);
    ctx.fillStyle = roofLight;
    ctx.fillRect(0, 11, tileSize - 12, 2);
    ctx.fillRect(0, 17, tileSize - 8, 2);
    ctx.fillRect(0, 23, tileSize - 4, 2);

    ctx.fillStyle = trimColor;
    ctx.fillRect(0, 29, tileSize - 1, 3);
  };

  // 1. HOUSE CONNECTED TILES
  const houseRoofL = createTileCanvas(tileSize, (ctx) => {
    drawRoofWallL(ctx, '#7f1d1d', '#991b1b', '#dc2626', '#78350f', '#fed7aa', '#fca5a5', '#78350f');
  });

  const houseRoofM = createTileCanvas(tileSize, (ctx) => {
    drawRoofWallM(ctx, '#7f1d1d', '#991b1b', '#dc2626', '#7f1d1d', '#78350f', '#fed7aa', '#78350f');
  });

  const houseRoofR = createTileCanvas(tileSize, (ctx) => {
    drawRoofWallR(ctx, '#7f1d1d', '#991b1b', '#dc2626', '#78350f', '#fed7aa', '#78350f');
  });

  const houseDormer = createTileCanvas(tileSize, (ctx) => {
    drawRoofWallM(ctx, '#7f1d1d', '#991b1b', '#dc2626', '#7f1d1d', '#78350f', '#fed7aa', '#78350f');
    // Dormer gable sitting nicely on the roof
    drawPixelOutlineRect(ctx, tileSize * 0.5 - 8, 9, 16, 19, '#fed7aa', '#090d16');
    ctx.fillStyle = '#78350f';
    ctx.fillRect(tileSize * 0.5 - 7, 10, 2, 17);
    ctx.fillRect(tileSize * 0.5 + 5, 10, 2, 17);
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.moveTo(tileSize * 0.5, 2);
    ctx.lineTo(tileSize * 0.5 + 11, 11);
    ctx.lineTo(tileSize * 0.5 - 11, 11);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(tileSize * 0.5, 4);
    ctx.lineTo(tileSize * 0.5 + 9, 10);
    ctx.lineTo(tileSize * 0.5 - 9, 10);
    ctx.closePath();
    ctx.fill();
    drawPixelOutlineRect(ctx, tileSize * 0.5 - 4, 13, 8, 9, '#fef08a', '#090d16');
    ctx.fillStyle = '#451a03';
    ctx.fillRect(tileSize * 0.5 - 0.5, 13, 1, 9);
    ctx.fillRect(tileSize * 0.5 - 4, 17, 8, 1);
  });

  const houseWallL = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.35)';
    ctx.fillRect(2, tileSize - 2, tileSize - 2, 2);
    // Outer left outline + plaster body
    ctx.fillStyle = '#090d16';
    ctx.fillRect(2, 0, tileSize - 2, tileSize);
    ctx.fillStyle = '#fed7aa';
    ctx.fillRect(3, 0, tileSize - 3, tileSize - 10);
    // Stone foundation plinth
    drawBeveledBlock(ctx, 3, tileSize - 10, tileSize - 3, 9, '#64748b', '#94a3b8', '#334155', '#090d16');
    // Timber post & beam
    ctx.fillStyle = '#78350f';
    ctx.fillRect(3, 0, 5, tileSize - 10);
    ctx.fillRect(3, 0, tileSize - 3, 2);
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(8, 2);
    ctx.lineTo(tileSize - 3, tileSize - 11);
    ctx.stroke();
    // Window + flower planter
    drawPixelOutlineRect(ctx, 13, 7, 13, 13, '#fef08a', '#090d16');
    ctx.fillStyle = '#451a03';
    ctx.fillRect(19, 7, 1, 13);
    ctx.fillRect(13, 13, 13, 1);
    drawPixelOutlineRect(ctx, 11, 20, 17, 4, '#78350f', '#090d16');
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(13, 18, 3, 2);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(21, 18, 3, 2);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(17, 19, 3, 2);
  });

  const houseWallM = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.35)';
    ctx.fillRect(0, tileSize - 2, tileSize, 2);
    ctx.fillStyle = '#fed7aa';
    ctx.fillRect(0, 0, tileSize, tileSize - 10);
    drawBeveledBlock(ctx, 0, tileSize - 10, tileSize, 9, '#64748b', '#94a3b8', '#334155', '#090d16');
    ctx.fillStyle = '#78350f';
    ctx.fillRect(0, 0, tileSize, 2);
    ctx.fillRect(tileSize * 0.5 - 2, 0, 4, tileSize - 10);
    drawPixelOutlineRect(ctx, 5, 8, 10, 11, '#fef08a', '#090d16');
    drawPixelOutlineRect(ctx, tileSize - 15, 8, 10, 11, '#fef08a', '#090d16');
    ctx.fillStyle = '#451a03';
    ctx.fillRect(9, 8, 1, 11);
    ctx.fillRect(tileSize - 10, 8, 1, 11);
  });

  const houseWallR = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.35)';
    ctx.fillRect(0, tileSize - 2, tileSize - 2, 2);
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, tileSize - 2, tileSize);
    ctx.fillStyle = '#fed7aa';
    ctx.fillRect(0, 0, tileSize - 3, tileSize - 10);
    drawBeveledBlock(ctx, 0, tileSize - 10, tileSize - 3, 9, '#64748b', '#94a3b8', '#334155', '#090d16');
    ctx.fillStyle = '#78350f';
    ctx.fillRect(tileSize - 8, 0, 5, tileSize - 10);
    ctx.fillRect(0, 0, tileSize - 3, 2);
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tileSize - 8, 2);
    ctx.lineTo(3, tileSize - 11);
    ctx.stroke();
    drawPixelOutlineRect(ctx, 14, 7, 13, 13, '#fef08a', '#090d16');
    ctx.fillStyle = '#451a03';
    ctx.fillRect(20, 7, 1, 13);
    ctx.fillRect(14, 13, 13, 1);
    drawPixelOutlineRect(ctx, 12, 20, 17, 4, '#78350f', '#090d16');
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(14, 18, 3, 2);
    ctx.fillStyle = '#ec4899';
    ctx.fillRect(22, 18, 3, 2);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(18, 19, 3, 2);
  });

  const houseDoor = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.35)';
    ctx.fillRect(0, tileSize - 2, tileSize, 2);
    ctx.fillStyle = '#fed7aa';
    ctx.fillRect(0, 0, tileSize, tileSize - 10);
    drawBeveledBlock(ctx, 0, tileSize - 10, tileSize, 9, '#64748b', '#94a3b8', '#334155', '#090d16');
    ctx.fillStyle = '#78350f';
    ctx.fillRect(0, 0, tileSize, 2);

    drawBeveledBlock(ctx, tileSize * 0.5 - 10, 7, 20, tileSize - 9, '#78350f', '#92400e', '#451a03', '#090d16');
    ctx.fillStyle = '#451a03';
    ctx.fillRect(tileSize * 0.5 - 8, 10, 16, tileSize - 14);
    drawBeveledBlock(ctx, tileSize * 0.5 - 7, 11, 6, tileSize - 16, '#92400e', '#b45309', '#5c2306', '#090d16');
    drawBeveledBlock(ctx, tileSize * 0.5 + 1, 11, 6, tileSize - 16, '#92400e', '#b45309', '#5c2306', '#090d16');
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(tileSize * 0.5 - 2, tileSize * 0.5 + 4, 1, 3);
    ctx.fillRect(tileSize * 0.5 + 1, tileSize * 0.5 + 4, 1, 3);
    drawBeveledBlock(ctx, tileSize * 0.5 - 11, tileSize - 4, 22, 4, '#94a3b8', '#e2e8f0', '#475569', '#090d16');
  });

  // 2. SHOP (MAGIC & POTIONS) CONNECTED TILES
  const shopRoofL = createTileCanvas(tileSize, (ctx) => {
    drawRoofWallL(ctx, '#1e3a8a', '#1e40af', '#3b82f6', '#f59e0b', '#f1f5f9', '#93c5fd', '#1e40af');
  });

  const shopRoofM = createTileCanvas(tileSize, (ctx) => {
    drawRoofWallM(ctx, '#1e3a8a', '#1e40af', '#3b82f6', '#1d4ed8', '#f59e0b', '#f1f5f9');
  });

  const shopRoofR = createTileCanvas(tileSize, (ctx) => {
    drawRoofWallR(ctx, '#1e3a8a', '#1e40af', '#3b82f6', '#f59e0b', '#f1f5f9', '#1e40af');
  });

  const shopDisplay = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.35)';
    ctx.fillRect(0, tileSize - 2, tileSize, 2);
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(0, 0, tileSize, tileSize - 9);
    drawBeveledBlock(ctx, 0, tileSize - 9, tileSize, 8, '#334155', '#64748b', '#0f172a', '#090d16');

    drawPixelOutlineRect(ctx, 3, 4, tileSize - 6, tileSize - 15, '#1e293b', '#090d16');
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(5, 6, tileSize - 10, tileSize - 19);
    // Shelf 1
    ctx.fillStyle = '#78350f';
    ctx.fillRect(5, 14, tileSize - 10, 2);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(7, 9, 4, 5);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(14, 8, 4, 6);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(21, 9, 4, 5);
    ctx.fillStyle = '#eab308';
    ctx.fillRect(28, 8, 4, 6);
    // Shelf 2
    ctx.fillStyle = '#78350f';
    ctx.fillRect(5, 24, tileSize - 10, 2);
    ctx.fillStyle = '#a855f7';
    ctx.fillRect(8, 18, 4, 6);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(16, 19, 4, 5);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(25, 18, 5, 6);
  });

  const shopWallL = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.35)';
    ctx.fillRect(2, tileSize - 2, tileSize - 2, 2);
    ctx.fillStyle = '#090d16';
    ctx.fillRect(2, 0, tileSize - 2, tileSize);
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(3, 0, tileSize - 3, tileSize - 9);
    drawBeveledBlock(ctx, 3, tileSize - 9, tileSize - 3, 8, '#334155', '#64748b', '#0f172a', '#090d16');

    for (let y = 2; y < tileSize - 12; y += 8) {
      drawBeveledBlock(ctx, 3, y, 6, 7, '#1e40af', '#60a5fa', '#1e3a8a', '#090d16');
    }
    ctx.fillStyle = '#78350f';
    ctx.fillRect(12, 7, 16, 2);
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.arc(20, 16, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(20, 16, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(18, 13, 2, 2);
  });

  const shopWallM = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.35)';
    ctx.fillRect(0, tileSize - 2, tileSize, 2);
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(0, 0, tileSize, tileSize - 9);
    drawBeveledBlock(ctx, 0, tileSize - 9, tileSize, 8, '#334155', '#64748b', '#0f172a', '#090d16');
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 10); ctx.lineTo(tileSize, 10);
    ctx.moveTo(0, 20); ctx.lineTo(tileSize, 20);
    ctx.stroke();
    drawPixelOutlineRect(ctx, tileSize * 0.5 - 7, 5, 14, 18, '#1e40af', '#090d16');
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(tileSize * 0.5 - 4, 8, 8, 12);
  });

  const shopWallR = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.35)';
    ctx.fillRect(0, tileSize - 2, tileSize - 2, 2);
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, tileSize - 2, tileSize);
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(0, 0, tileSize - 3, tileSize - 9);
    drawBeveledBlock(ctx, 0, tileSize - 9, tileSize - 3, 8, '#334155', '#64748b', '#0f172a', '#090d16');

    for (let y = 2; y < tileSize - 12; y += 8) {
      drawBeveledBlock(ctx, tileSize - 9, y, 6, 7, '#1e40af', '#60a5fa', '#1e3a8a', '#090d16');
    }
    drawPixelOutlineRect(ctx, 9, 8, 16, 15, '#fef08a', '#090d16');
    ctx.fillStyle = '#78350f';
    ctx.fillRect(12, 12, 10, 2);
    ctx.fillRect(12, 16, 8, 2);
  });

  const shopDoor = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.35)';
    ctx.fillRect(0, tileSize - 2, tileSize, 2);
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(0, 0, tileSize, tileSize - 9);
    drawBeveledBlock(ctx, 0, tileSize - 9, tileSize, 8, '#334155', '#64748b', '#0f172a', '#090d16');
    drawBeveledBlock(ctx, tileSize * 0.5 - 10, 7, 20, tileSize - 9, '#1e3a8a', '#3b82f6', '#0f172a', '#090d16');
    drawBeveledBlock(ctx, tileSize * 0.5 - 7, 11, 6, tileSize - 15, '#2563eb', '#60a5fa', '#1e3a8a', '#090d16');
    drawBeveledBlock(ctx, tileSize * 0.5 + 1, 11, 6, tileSize - 15, '#2563eb', '#60a5fa', '#1e3a8a', '#090d16');
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(tileSize * 0.5 - 2, 19, 4, 3);
    drawBeveledBlock(ctx, tileSize * 0.5 - 11, tileSize - 4, 22, 4, '#94a3b8', '#e2e8f0', '#475569', '#090d16');
  });

  // 3. FORGE / BLACKSMITH CONNECTED TILES
  const forgeRoofL = createTileCanvas(tileSize, (ctx) => {
    drawRoofWallL(ctx, '#0f172a', '#1e293b', '#475569', '#0f172a', '#334155', '#94a3b8', '#1e293b');
  });

  const forgeRoofM = createTileCanvas(tileSize, (ctx) => {
    drawRoofWallM(ctx, '#0f172a', '#1e293b', '#475569', '#334155', '#0f172a', '#334155');
  });

  const forgeRoofR = createTileCanvas(tileSize, (ctx) => {
    drawRoofWallR(ctx, '#0f172a', '#1e293b', '#475569', '#0f172a', '#334155', '#1e293b');
  });

  const forgeChimney = createTileCanvas(tileSize, (ctx) => {
    drawRoofWallM(ctx, '#0f172a', '#1e293b', '#475569', '#334155', '#0f172a', '#334155');
    drawBeveledBlock(ctx, tileSize * 0.5 - 7, 4, 14, 22, '#7f1d1d', '#dc2626', '#450a0a', '#090d16');
    drawBeveledBlock(ctx, tileSize * 0.5 - 9, 2, 18, 5, '#991b1b', '#ef4444', '#450a0a', '#090d16');
    ctx.fillStyle = 'rgba(241, 245, 249, 0.85)';
    ctx.beginPath();
    ctx.arc(tileSize * 0.5 - 3, 1, 3, 0, Math.PI * 2);
    ctx.arc(tileSize * 0.5 + 3, 0, 3, 0, Math.PI * 2);
    ctx.fill();
  });

  const forgeWallL = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.38)';
    ctx.fillRect(2, tileSize - 2, tileSize - 2, 2);
    ctx.fillStyle = '#090d16';
    ctx.fillRect(2, 0, tileSize - 2, tileSize);
    drawBeveledBlock(ctx, 3, 0, tileSize - 3, tileSize - 8, '#334155', '#475569', '#1e293b', '#090d16');
    drawBeveledBlock(ctx, 3, tileSize - 8, tileSize - 3, 7, '#1e293b', '#475569', '#0f172a', '#090d16');
    // Quench tub & iron tongs
    drawPixelOutlineRect(ctx, 7, 16, 14, 14, '#78350f', '#090d16');
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(9, 18, 10, 4);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(tileSize - 10, 7, 4, 14);
  });

  const forgeWallM = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.38)';
    ctx.fillRect(0, tileSize - 2, tileSize, 2);
    drawBeveledBlock(ctx, 0, 0, tileSize, tileSize - 8, '#334155', '#475569', '#1e293b', '#090d16');
    drawBeveledBlock(ctx, 0, tileSize - 8, tileSize, 7, '#1e293b', '#475569', '#0f172a', '#090d16');
    drawPixelOutlineRect(ctx, 5, 10, tileSize - 10, 4, '#78350f', '#090d16');
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(10, 14, 4, 12);
    ctx.fillRect(8, 14, 8, 4);
    ctx.fillRect(24, 14, 4, 12);
  });

  const forgeWallR = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.38)';
    ctx.fillRect(0, tileSize - 2, tileSize - 2, 2);
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, tileSize - 2, tileSize);
    drawBeveledBlock(ctx, 0, 0, tileSize - 3, tileSize - 8, '#334155', '#475569', '#1e293b', '#090d16');
    drawBeveledBlock(ctx, 0, tileSize - 8, tileSize - 3, 7, '#1e293b', '#475569', '#0f172a', '#090d16');
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.arc(tileSize - 15, 16, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.arc(tileSize - 15, 16, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(tileSize - 17, 14, 4, 4);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(8, 7, 3, 18);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(5, 10, 9, 3);
  });

  const forgeDoor = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.38)';
    ctx.fillRect(0, tileSize - 2, tileSize, 2);
    drawBeveledBlock(ctx, 0, 0, tileSize, tileSize - 8, '#334155', '#475569', '#1e293b', '#090d16');
    drawBeveledBlock(ctx, 0, tileSize - 8, tileSize, 7, '#1e293b', '#475569', '#0f172a', '#090d16');
    drawBeveledBlock(ctx, tileSize * 0.5 - 10, 7, 20, tileSize - 9, '#0f172a', '#475569', '#020617', '#090d16');
    ctx.fillStyle = '#451a03';
    ctx.fillRect(tileSize * 0.5 - 8, 10, 16, tileSize - 13);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(tileSize * 0.5 - 8, 15, 16, 3);
    ctx.fillRect(tileSize * 0.5 - 8, 25, 16, 3);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(tileSize * 0.5 - 7, tileSize - 5, 14, 3);
  });

  // 4. INN CONNECTED TILES
  const innRoofL = createTileCanvas(tileSize, (ctx) => {
    drawRoofWallL(ctx, '#064e3b', '#14532d', '#22c55e', '#78350f', '#b45309', '#86efac', '#451a03');
  });

  const innRoofM = createTileCanvas(tileSize, (ctx) => {
    drawRoofWallM(ctx, '#064e3b', '#14532d', '#22c55e', '#16a34a', '#78350f', '#b45309');
  });

  const innRoofR = createTileCanvas(tileSize, (ctx) => {
    drawRoofWallR(ctx, '#064e3b', '#14532d', '#22c55e', '#78350f', '#b45309', '#451a03');
  });

  const innBalcony = createTileCanvas(tileSize, (ctx) => {
    drawRoofWallM(ctx, '#064e3b', '#14532d', '#22c55e', '#16a34a', '#78350f', '#b45309');
    drawPixelOutlineRect(ctx, 4, 14, tileSize - 8, 14, '#78350f', '#090d16');
    ctx.fillStyle = '#92400e';
    ctx.fillRect(6, 16, tileSize - 12, 10);
    ctx.fillStyle = '#451a03';
    for (let x = 8; x < tileSize - 8; x += 5) {
      ctx.fillRect(x, 17, 2, 9);
    }
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(7, 12, 5, 3);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(17, 12, 5, 3);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(27, 12, 5, 3);
  });

  const innWallL = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.35)';
    ctx.fillRect(2, tileSize - 2, tileSize - 2, 2);
    ctx.fillStyle = '#090d16';
    ctx.fillRect(2, 0, tileSize - 2, tileSize);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(3, 0, tileSize - 3, tileSize - 8);
    drawBeveledBlock(ctx, 3, tileSize - 8, tileSize - 3, 7, '#78350f', '#92400e', '#451a03', '#090d16');
    ctx.fillStyle = '#451a03';
    ctx.fillRect(3, 0, 5, tileSize - 8);
    drawPixelOutlineRect(ctx, 13, 8, 14, 13, '#fef08a', '#090d16');
    ctx.fillStyle = '#451a03';
    ctx.fillRect(19, 8, 2, 13);
    ctx.fillRect(13, 14, 14, 1);
  });

  const innWallM = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.35)';
    ctx.fillRect(0, tileSize - 2, tileSize, 2);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(0, 0, tileSize, tileSize - 8);
    drawBeveledBlock(ctx, 0, tileSize - 8, tileSize, 7, '#78350f', '#92400e', '#451a03', '#090d16');
    ctx.fillStyle = '#78350f';
    ctx.fillRect(0, 8, tileSize, 1);
    ctx.fillRect(0, 18, tileSize, 1);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(tileSize * 0.5 - 1, 6, 2, 5);
    drawPixelOutlineRect(ctx, tileSize * 0.5 - 4, 11, 8, 9, '#fef08a', '#090d16');
  });

  const innWallR = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.35)';
    ctx.fillRect(0, tileSize - 2, tileSize - 2, 2);
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, tileSize - 2, tileSize);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(0, 0, tileSize - 3, tileSize - 8);
    drawBeveledBlock(ctx, 0, tileSize - 8, tileSize - 3, 7, '#78350f', '#92400e', '#451a03', '#090d16');
    ctx.fillStyle = '#451a03';
    ctx.fillRect(tileSize - 8, 0, 5, tileSize - 8);
    drawPixelOutlineRect(ctx, 13, 8, 14, 13, '#fef08a', '#090d16');
    ctx.fillStyle = '#451a03';
    ctx.fillRect(19, 8, 2, 13);
    ctx.fillRect(13, 14, 14, 1);
  });

  const innDoor = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.35)';
    ctx.fillRect(0, tileSize - 2, tileSize, 2);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(0, 0, tileSize, tileSize - 8);
    drawBeveledBlock(ctx, 0, tileSize - 8, tileSize, 7, '#78350f', '#92400e', '#451a03', '#090d16');
    drawBeveledBlock(ctx, tileSize * 0.5 - 11, 7, 22, tileSize - 9, '#451a03', '#78350f', '#291001', '#090d16');
    drawBeveledBlock(ctx, tileSize * 0.5 - 8, 10, 7, tileSize - 14, '#92400e', '#b45309', '#5c2306', '#090d16');
    drawBeveledBlock(ctx, tileSize * 0.5 + 1, 10, 7, tileSize - 14, '#92400e', '#b45309', '#5c2306', '#090d16');
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(tileSize * 0.5 - 6, 13, 3, 4);
    ctx.fillRect(tileSize * 0.5 + 3, 13, 3, 4);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(tileSize * 0.5 - 1, 21, 2, 3);
    drawBeveledBlock(ctx, tileSize * 0.5 - 12, tileSize - 4, 24, 4, '#94a3b8', '#e2e8f0', '#475569', '#090d16');
  });

  // 5. ROYAL CASTLE CONNECTED TILES (Grand stone battlements, royal azure spires, golden crest & palace gate)
  const castleRoofL = createTileCanvas(tileSize, (ctx) => {
    drawRoofWallL(ctx, '#1e3a8a', '#1d4ed8', '#3b82f6', '#fbbf24', '#cbd5e1', '#93c5fd', '#475569');
    drawBeveledBlock(ctx, 4, 2, 10, 7, '#64748b', '#94a3b8', '#334155', '#090d16');
  });

  const castleRoofM = createTileCanvas(tileSize, (ctx) => {
    drawRoofWallM(ctx, '#1e3a8a', '#1d4ed8', '#3b82f6', '#1e40af', '#fbbf24', '#cbd5e1');
    drawBeveledBlock(ctx, 2, 2, 12, 6, '#64748b', '#94a3b8', '#334155', '#090d16');
    drawBeveledBlock(ctx, tileSize - 14, 2, 12, 6, '#64748b', '#94a3b8', '#334155', '#090d16');
  });

  const castleRoofR = createTileCanvas(tileSize, (ctx) => {
    drawRoofWallR(ctx, '#1e3a8a', '#1d4ed8', '#3b82f6', '#fbbf24', '#cbd5e1', '#475569');
    drawBeveledBlock(ctx, tileSize - 14, 2, 10, 7, '#64748b', '#94a3b8', '#334155', '#090d16');
  });

  const castleCrest = createTileCanvas(tileSize, (ctx) => {
    drawRoofWallM(ctx, '#1e3a8a', '#1d4ed8', '#3b82f6', '#1e40af', '#fbbf24', '#cbd5e1');
    drawPixelOutlineRect(ctx, tileSize * 0.5 - 9, 4, 18, 22, '#f59e0b', '#090d16');
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(tileSize * 0.5 - 7, 6, 14, 18);
    // Golden crown emblem
    ctx.fillStyle = '#fde047';
    ctx.fillRect(tileSize * 0.5 - 5, 16, 10, 4);
    ctx.fillRect(tileSize * 0.5 - 5, 12, 2, 4);
    ctx.fillRect(tileSize * 0.5 - 1, 10, 2, 6);
    ctx.fillRect(tileSize * 0.5 + 3, 12, 2, 4);
  });

  const castleWallL = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.4)';
    ctx.fillRect(2, tileSize - 2, tileSize - 2, 2);
    ctx.fillStyle = '#090d16';
    ctx.fillRect(2, 0, tileSize - 2, tileSize);
    drawBeveledBlock(ctx, 3, 0, tileSize - 3, tileSize - 8, '#64748b', '#94a3b8', '#334155', '#090d16');
    drawBeveledBlock(ctx, 3, tileSize - 8, tileSize - 3, 7, '#475569', '#64748b', '#1e293b', '#090d16');
    // Royal blue banner + arrow slit window
    drawPixelOutlineRect(ctx, 8, 5, 8, 18, '#1d4ed8', '#090d16');
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(11, 8, 2, 10);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(tileSize - 11, 8, 4, 14);
  });

  const castleWallM = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.4)';
    ctx.fillRect(0, tileSize - 2, tileSize, 2);
    drawBeveledBlock(ctx, 0, 0, tileSize, tileSize - 8, '#64748b', '#94a3b8', '#334155', '#090d16');
    drawBeveledBlock(ctx, 0, tileSize - 8, tileSize, 7, '#475569', '#64748b', '#1e293b', '#090d16');
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, 10, tileSize, 1);
    ctx.fillRect(0, 21, tileSize, 1);
    drawPixelOutlineRect(ctx, tileSize * 0.5 - 5, 7, 10, 14, '#fef08a', '#090d16');
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(tileSize * 0.5 - 1, 7, 2, 14);
  });

  const castleWallR = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.4)';
    ctx.fillRect(0, tileSize - 2, tileSize - 2, 2);
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, tileSize - 2, tileSize);
    drawBeveledBlock(ctx, 0, 0, tileSize - 3, tileSize - 8, '#64748b', '#94a3b8', '#334155', '#090d16');
    drawBeveledBlock(ctx, 0, tileSize - 8, tileSize - 3, 7, '#475569', '#64748b', '#1e293b', '#090d16');
    drawPixelOutlineRect(ctx, tileSize - 16, 5, 8, 18, '#1d4ed8', '#090d16');
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(tileSize - 13, 8, 2, 10);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(7, 8, 4, 14);
  });

  const castleDoor = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.4)';
    ctx.fillRect(0, tileSize - 2, tileSize, 2);
    drawBeveledBlock(ctx, 0, 0, tileSize, tileSize - 8, '#64748b', '#94a3b8', '#334155', '#090d16');
    drawBeveledBlock(ctx, 0, tileSize - 8, tileSize, 7, '#475569', '#64748b', '#1e293b', '#090d16');
    drawBeveledBlock(ctx, tileSize * 0.5 - 12, 4, 24, tileSize - 6, '#b45309', '#f59e0b', '#78350f', '#090d16');
    drawBeveledBlock(ctx, tileSize * 0.5 - 9, 8, 8, tileSize - 12, '#78350f', '#92400e', '#451a03', '#090d16');
    drawBeveledBlock(ctx, tileSize * 0.5 + 1, 8, 8, tileSize - 12, '#78350f', '#92400e', '#451a03', '#090d16');
    ctx.fillStyle = '#fde047';
    ctx.fillRect(tileSize * 0.5 - 3, 18, 2, 4);
    ctx.fillRect(tileSize * 0.5 + 1, 18, 2, 4);
    drawBeveledBlock(ctx, tileSize * 0.5 - 13, tileSize - 4, 26, 4, '#cbd5e1', '#f8fafc', '#64748b', '#090d16');
  });

  // 24. TOWN COBBLESTONE (Authentic 16-bit beveled pavers with mortar & Bayer stone wear)
  const cobble = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, tileSize, tileSize);

    const stoneRows = [
      { y: 0, h: 7, xs: [0, 12, 26, 38] },
      { y: 8, h: 7, xs: [0, 8, 20, 32] },
      { y: 16, h: 7, xs: [0, 14, 28] },
      { y: 24, h: 7, xs: [0, 6, 18, 30] },
      { y: 32, h: 7, xs: [0, 12, 24, 36] },
    ];

    const stoneColors = ['#64748b', '#475569', '#6b7280', '#52525b'];
    const highlightColors = ['#94a3b8', '#64748b', '#cbd5e1', '#71717a'];
    const shadowColors = ['#334155', '#1e293b', '#3f3f46', '#27272a'];

    stoneRows.forEach((row, rIdx) => {
      for (let i = 0; i < row.xs.length; i++) {
        const x = row.xs[i];
        const nextX = i + 1 < row.xs.length ? row.xs[i + 1] : tileSize;
        const w = nextX - x - 1;
        if (w <= 2) continue;

        const colorIdx = (rIdx * 3 + i * 2) % stoneColors.length;
        drawBeveledBlock(
          ctx,
          x,
          row.y,
          w,
          row.h,
          stoneColors[colorIdx],
          highlightColors[colorIdx],
          shadowColors[colorIdx],
          '#0f172a'
        );

        // Micro pixel dither wear on stone face
        if ((rIdx + i) % 2 === 0 && w > 5) {
          drawDitherPatch(ctx, x + 2, row.y + 2, w - 4, row.h - 4, highlightColors[colorIdx], 1, 1);
        }
      }
    });

    // Tiny moss tufts in crevices with dark root
    ctx.fillStyle = '#064e3b';
    ctx.fillRect(8, 7, 3, 2);
    ctx.fillRect(22, 23, 3, 2);
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(9, 7, 2, 1);
    ctx.fillRect(23, 23, 2, 1);
  });

  // 24b. PRAVOCA BASALT & OCHRE MINING COBBLESTONE
  const cobblePravoca = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(0, 0, tileSize, tileSize);

    const rows = [
      { y: 0, h: 9, xs: [0, 14, 28] },
      { y: 10, h: 9, xs: [0, 9, 22, 33] },
      { y: 20, h: 9, xs: [0, 16, 30] },
      { y: 30, h: 9, xs: [0, 11, 24] },
    ];
    const baseColors = ['#44403c', '#57534e', '#451a03', '#3f3f46'];
    const hiColors = ['#78716c', '#a8a29e', '#92400e', '#71717a'];
    const shColors = ['#292524', '#1c1917', '#271204', '#18181b'];

    rows.forEach((row, rIdx) => {
      for (let i = 0; i < row.xs.length; i++) {
        const x = row.xs[i];
        const nextX = i + 1 < row.xs.length ? row.xs[i + 1] : tileSize;
        const w = nextX - x - 1;
        if (w <= 2) continue;
        const ci = (rIdx * 3 + i) % baseColors.length;
        drawBeveledBlock(ctx, x, row.y, w, row.h, baseColors[ci], hiColors[ci], shColors[ci], '#0c0a09');
        if ((rIdx + i) % 2 === 0 && w > 6) {
          drawDitherPatch(ctx, x + 2, row.y + 2, w - 4, row.h - 4, shColors[ci], 1, 1);
        }
      }
    });

    // Warm forge soot & ochre mineral flecks
    ctx.fillStyle = '#d97706';
    ctx.fillRect(6, 9, 2, 1);
    ctx.fillRect(26, 29, 2, 1);
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(18, 19, 2, 1);
  });

  // 24c. GAIA ELVEN TERRACE FLAGSTONE (Pale ivory-silver pavers with moss & starlight seams)
  const cobbleGaia = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = '#64748b';
    ctx.fillRect(0, 0, tileSize, tileSize);

    const rows = [
      { y: 0, h: 9, xs: [0, 20] },
      { y: 10, h: 9, xs: [0, 10, 30] },
      { y: 20, h: 9, xs: [0, 20] },
      { y: 30, h: 9, xs: [0, 12, 26] },
    ];
    const baseColors = ['#cbd5e1', '#e2e8f0', '#cbd5e1', '#d1fae5'];
    const hiColors = ['#f8fafc', '#ffffff', '#f1f5f9', '#ecfdf5'];
    const shColors = ['#94a3b8', '#94a3b8', '#64748b', '#6ee7b7'];

    rows.forEach((row, rIdx) => {
      for (let i = 0; i < row.xs.length; i++) {
        const x = row.xs[i];
        const nextX = i + 1 < row.xs.length ? row.xs[i + 1] : tileSize;
        const w = nextX - x - 1;
        if (w <= 2) continue;
        const ci = (rIdx * 2 + i) % baseColors.length;
        drawBeveledBlock(ctx, x, row.y, w, row.h, baseColors[ci], hiColors[ci], shColors[ci], '#475569');
      }
    });

    // Soft jade moss & starlight gold accent dots
    ctx.fillStyle = '#10b981';
    ctx.fillRect(9, 9, 3, 2);
    ctx.fillRect(29, 29, 3, 2);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(19, 19, 2, 2);
  });

  // 25. TOWN FOUNTAIN (Transparent-margin 1x1 fallback + 80x80 2x2 Plaza Fountain)
  const fountainFrames = [0, 1, 2, 3].map((frame) => {
    return createTileCanvas(tileSize, (ctx) => {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
      ctx.beginPath();
      ctx.arc(tileSize * 0.5, tileSize * 0.5 + 2, 17, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#090d16';
      ctx.beginPath();
      ctx.arc(tileSize * 0.5, tileSize * 0.5, 16.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#64748b';
      ctx.beginPath();
      ctx.arc(tileSize * 0.5, tileSize * 0.5, 15.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.arc(tileSize * 0.5, tileSize * 0.5 - 1, 14, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0369a1';
      ctx.beginPath();
      ctx.arc(tileSize * 0.5, tileSize * 0.5, 11.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.arc(tileSize * 0.5, tileSize * 0.5, 10, 0, Math.PI * 2);
      ctx.fill();

      const r1 = 4 + ((frame * 2.5) % 7);
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(tileSize * 0.5, tileSize * 0.5, r1, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(tileSize * 0.5, tileSize * 0.5 + 1, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.arc(tileSize * 0.5, tileSize * 0.5 - 1, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(tileSize * 0.5 - 1, tileSize * 0.5 - 7 - (frame % 2), 2, 6 + (frame % 2));
    });
  });

  const fountain = fountainFrames[0];

  // 25b. SEAMLESS 2x2 CORNELIA PLAZA FOUNTAIN (80x80 animated 4-frame canvas, transparent exterior)
  const fountain2x2Frames = [0, 1, 2, 3].map((frame) => {
    const size2x2 = tileSize * 2;
    return createTileCanvas(size2x2, (ctx) => {
      const cx = size2x2 * 0.5;
      const cy = size2x2 * 0.5;

      // Ground contact shadow + wet stone sheen
      ctx.fillStyle = 'rgba(9, 13, 22, 0.45)';
      ctx.beginPath();
      ctx.arc(cx, cy + 3, 35, 0, Math.PI * 2);
      ctx.fill();

      // Stepped carved limestone basin outer ring
      ctx.fillStyle = '#090d16';
      ctx.beginPath();
      ctx.arc(cx, cy, 34, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.arc(cx, cy, 32.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.arc(cx, cy - 1, 30.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.arc(cx, cy - 1.5, 29, 0, Math.PI * 2);
      ctx.fill();

      // Radial stone masonry joints around basin rim
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.2;
      for (let a = 0; a < 8; a++) {
        const ang = (a * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * 25, cy + Math.sin(ang) * 25);
        ctx.lineTo(cx + Math.cos(ang) * 32.5, cy + Math.sin(ang) * 32.5);
        ctx.stroke();
      }

      // Inner pool bezel & deep azure water
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(cx, cy, 25, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0369a1';
      ctx.beginPath();
      ctx.arc(cx, cy, 24, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.arc(cx, cy, 21, 0, Math.PI * 2);
      ctx.fill();

      // Animated concentric ripples
      const r1 = 10 + ((frame * 3.5) % 13);
      const r2 = 10 + (((frame + 2) * 3.5) % 13);
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, r1, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(224, 242, 254, 0.72)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, r2, 0, Math.PI * 2);
      ctx.stroke();

      // Lower marble pedestal bowl
      ctx.fillStyle = 'rgba(9, 13, 22, 0.45)';
      ctx.beginPath();
      ctx.arc(cx, cy + 2, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#090d16';
      ctx.beginPath();
      ctx.arc(cx, cy, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.arc(cx, cy - 1, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(cx, cy - 1, 7.5, 0, Math.PI * 2);
      ctx.fill();

      // Upper spire & crystal jewel
      ctx.fillStyle = '#090d16';
      ctx.beginPath();
      ctx.arc(cx, cy - 2, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.arc(cx, cy - 3, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(cx - 1.5, cy - 5, 3, 3);

      // 4 cardinal cascading water jets + center plume
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(cx - 2, cy - 14 - (frame % 2), 4, 11 + (frame % 2));
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx - 1, cy - 13 - (frame % 2), 2, 9);

      const jetReach = 14 + (frame % 2) * 2;
      const dirs = [
        [0, -1],
        [1, 0],
        [0, 1],
        [-1, 0],
      ];
      dirs.forEach(([dx, dy]) => {
        ctx.fillStyle = '#bae6fd';
        ctx.fillRect(cx + dx * 8 - 1, cy + dy * 8 - 1, dx === 0 ? 2 : 6 * Math.sign(dx), dy === 0 ? 2 : 6 * Math.sign(dy));
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(cx + dx * jetReach - 1, cy + dy * jetReach - 1, 2, 2);
      });
    });
  });

  // 25c. TOWN BRIDGES (Transparent sides so animated canal water flows underneath)
  const townBridgeH = createTileCanvas(tileSize, (ctx) => {
    const deckY = 4;
    const deckH = tileSize - 8;
    ctx.fillStyle = 'rgba(9, 13, 22, 0.35)';
    ctx.fillRect(0, deckY + deckH, tileSize, 3);

    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, deckY, tileSize, deckH);
    const plankColors = ['#92400e', '#b45309', '#a16207', '#78350f', '#b45309'];
    for (let x = 0; x < tileSize; x += 5) {
      ctx.fillStyle = plankColors[(x / 5) % plankColors.length];
      ctx.fillRect(x, deckY + 3, 4, deckH - 6);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(x, deckY + 4, 4, 1);
      ctx.fillStyle = '#451a03';
      ctx.fillRect(x + 4, deckY + 3, 1, deckH - 6);
    }
    // Stone/timber bridge rails top & bottom
    drawBeveledBlock(ctx, 0, deckY, tileSize, 4, '#78350f', '#d97706', '#451a03', '#090d16');
    drawBeveledBlock(ctx, 0, deckY + deckH - 4, tileSize, 4, '#78350f', '#d97706', '#451a03', '#090d16');
    drawBeveledBlock(ctx, 2, deckY - 1, 5, 6, '#94a3b8', '#e2e8f0', '#475569', '#090d16');
    drawBeveledBlock(ctx, tileSize - 7, deckY - 1, 5, 6, '#94a3b8', '#e2e8f0', '#475569', '#090d16');
    drawBeveledBlock(ctx, 2, deckY + deckH - 5, 5, 6, '#94a3b8', '#e2e8f0', '#475569', '#090d16');
    drawBeveledBlock(ctx, tileSize - 7, deckY + deckH - 5, 5, 6, '#94a3b8', '#e2e8f0', '#475569', '#090d16');
  });

  const townBridgeV = createTileCanvas(tileSize, (ctx) => {
    const deckX = 4;
    const deckW = tileSize - 8;
    ctx.fillStyle = 'rgba(9, 13, 22, 0.32)';
    ctx.fillRect(deckX + deckW, 0, 3, tileSize);

    ctx.fillStyle = '#090d16';
    ctx.fillRect(deckX, 0, deckW, tileSize);
    const plankColors = ['#92400e', '#b45309', '#a16207', '#78350f', '#b45309'];
    for (let y = 0; y < tileSize; y += 5) {
      ctx.fillStyle = plankColors[(y / 5) % plankColors.length];
      ctx.fillRect(deckX + 3, y, deckW - 6, 4);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(deckX + 4, y, deckW - 8, 1);
      ctx.fillStyle = '#451a03';
      ctx.fillRect(deckX + 3, y + 4, deckW - 6, 1);
    }
    drawBeveledBlock(ctx, deckX, 0, 4, tileSize, '#78350f', '#d97706', '#451a03', '#090d16');
    drawBeveledBlock(ctx, deckX + deckW - 4, 0, 4, tileSize, '#78350f', '#d97706', '#451a03', '#090d16');
    drawBeveledBlock(ctx, deckX - 1, 2, 6, 5, '#94a3b8', '#e2e8f0', '#475569', '#090d16');
    drawBeveledBlock(ctx, deckX + deckW - 5, 2, 6, 5, '#94a3b8', '#e2e8f0', '#475569', '#090d16');
    drawBeveledBlock(ctx, deckX - 1, tileSize - 7, 6, 5, '#94a3b8', '#e2e8f0', '#475569', '#090d16');
    drawBeveledBlock(ctx, deckX + deckW - 5, tileSize - 7, 6, 5, '#94a3b8', '#e2e8f0', '#475569', '#090d16');
  });

  // 25d. TOWN TREES (Transparent background over city pavement/grass)
  const createTownTree = (
    barkDark: string,
    barkMid: string,
    leafDark: string,
    leafMid: string,
    leafLit: string,
    blossomColor?: string
  ) =>
    createTileCanvas(tileSize, (ctx) => {
      const cx = tileSize * 0.5;
      // Soft ground shadow
      ctx.fillStyle = 'rgba(9, 13, 22, 0.42)';
      ctx.beginPath();
      ctx.ellipse(cx + 1, tileSize - 5, 12, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      // Trunk + stone planter ring
      ctx.fillStyle = '#090d16';
      ctx.fillRect(cx - 4, 21, 8, 15);
      ctx.fillStyle = barkDark;
      ctx.fillRect(cx - 3, 21, 6, 13);
      ctx.fillStyle = barkMid;
      ctx.fillRect(cx - 2, 22, 3, 11);

      // Outlined layered canopy
      const lobes = [
        { x: cx - 7, y: 18, r: 9 },
        { x: cx + 7, y: 18, r: 9 },
        { x: cx, y: 12, r: 11 },
        { x: cx - 4, y: 21, r: 7 },
        { x: cx + 5, y: 21, r: 7 },
      ];
      ctx.fillStyle = '#041f0e';
      lobes.forEach((l) => {
        ctx.beginPath();
        ctx.arc(l.x, l.y, l.r + 1.5, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.fillStyle = leafDark;
      lobes.forEach((l) => {
        ctx.beginPath();
        ctx.arc(l.x, l.y, l.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.fillStyle = leafMid;
      [
        { x: cx - 6, y: 16, r: 7 },
        { x: cx + 5, y: 16, r: 6.5 },
        { x: cx - 1, y: 10.5, r: 9 },
      ].forEach((l) => {
        ctx.beginPath();
        ctx.arc(l.x, l.y, l.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.fillStyle = leafLit;
      ctx.beginPath();
      ctx.arc(cx - 3, 8, 5, 0, Math.PI * 2);
      ctx.arc(cx - 8, 14, 3.5, 0, Math.PI * 2);
      ctx.fill();

      if (blossomColor) {
        ctx.fillStyle = blossomColor;
        ctx.fillRect(cx - 7, 11, 2, 2);
        ctx.fillRect(cx + 4, 9, 2, 2);
        ctx.fillRect(cx + 1, 16, 2, 2);
        ctx.fillRect(cx - 4, 18, 2, 2);
      }
    });

  const townTree = createTownTree('#451a03', '#92400e', '#064e3b', '#15803d', '#4ade80');
  const townTreeGaia = createTownTree('#94a3b8', '#e2e8f0', '#047857', '#10b981', '#6ee7b7', '#fde047');

  // 26. NPC TOWNSFOLK (16-bit outlined SNES citizen matching Exploration.tsx)
  const npcCitizen = createTileCanvas(tileSize, (ctx) => {
    ctx.drawImage(cobble, 0, 0);
    const cx = tileSize * 0.5;

    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    ctx.beginPath();
    ctx.ellipse(cx, tileSize - 4, 8, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Boots & tunic with 1px dark contour
    drawPixelOutlineRect(ctx, cx - 4, 25, 3, 5, '#334155');
    drawPixelOutlineRect(ctx, cx + 1, 25, 3, 5, '#334155');
    drawPixelOutlineRect(ctx, cx - 5, 14, 10, 12, '#d97706');
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(cx - 4, 14, 3, 7);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(cx + 2, 14, 3, 12);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(cx - 5, 21, 10, 2);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(cx - 1, 21, 2, 2);

    // Outlined head + hair + anime eyes
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.arc(cx, 10, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fed7aa';
    ctx.beginPath();
    ctx.arc(cx, 10, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.arc(cx, 8.2, 4.8, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(cx - 4.5, 8, 2, 3);
    ctx.fillRect(cx + 2.5, 8, 2, 3);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(cx - 2, 4.5, 4, 1.5);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 3, 9.5, 2, 2);
    ctx.fillRect(cx + 1, 9.5, 2, 2);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(cx - 2, 9.5, 1.5, 2);
    ctx.fillRect(cx + 1, 9.5, 1.5, 2);
  });

  // 27. SEAMLESS TOWN FLOWERBED / JARDIM CONTINUO (G - No per-tile grid box!)
  const createSeamlessFlowerbed = (
    turfBase: string,
    turfDither: string,
    leafHi: string,
    palette: Array<{ c: string; hi: string }>
  ) =>
    createTileCanvas(tileSize, (ctx) => {
      ctx.fillStyle = turfBase;
      ctx.fillRect(0, 0, tileSize, tileSize);
      drawDitherPatch(ctx, 0, 0, tileSize, tileSize, turfDither, 2, 1);

      // Soft grass blades & lush foliage tufts across tile edges (seamless!)
      const tufts = [
        [4, 6], [17, 4], [31, 8], [10, 19], [26, 17], [6, 32], [20, 34], [34, 29],
      ];
      tufts.forEach(([tx, ty]) => {
        ctx.fillStyle = '#052e16';
        ctx.fillRect(tx - 1, ty + 1, 4, 2);
        ctx.fillStyle = leafHi;
        ctx.fillRect(tx, ty, 1, 2);
        ctx.fillRect(tx + 2, ty - 1, 1, 3);
      });

      // Natural organic blossom clusters (varied sizes, no square grid repetition)
      const blooms = [
        { x: 8, y: 10, p: 0 },
        { x: 12, y: 13, p: 0 },
        { x: 27, y: 11, p: 1 },
        { x: 18, y: 23, p: 2 },
        { x: 22, y: 25, p: 2 },
        { x: 9, y: 31, p: 3 },
        { x: 31, y: 30, p: 4 },
      ];
      blooms.forEach((b) => {
        const pal = palette[b.p % palette.length];
        ctx.fillStyle = '#052e16';
        ctx.fillRect(b.x - 3, b.y - 1, 6, 4);
        ctx.fillRect(b.x - 2, b.y - 2, 4, 5);
        ctx.fillStyle = pal.c;
        ctx.fillRect(b.x - 2, b.y - 2, 4, 4);
        ctx.fillRect(b.x - 3, b.y - 1, 6, 2);
        ctx.fillStyle = pal.hi;
        ctx.fillRect(b.x - 2, b.y - 2, 2, 1);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(b.x - 1, b.y - 1, 2, 2);
      });
    });

  const flowerbed = createSeamlessFlowerbed('#14532d', '#166534', '#22c55e', [
    { c: '#ef4444', hi: '#fca5a5' },
    { c: '#facc15', hi: '#fef9c3' },
    { c: '#38bdf8', hi: '#e0f2fe' },
    { c: '#f43f5e', hi: '#fecdd3' },
    { c: '#f8fafc', hi: '#ffffff' },
  ]);

  const flowerbedGaia = createSeamlessFlowerbed('#065f46', '#047857', '#6ee7b7', [
    { c: '#38bdf8', hi: '#e0f2fe' },
    { c: '#fde047', hi: '#fef9c3' },
    { c: '#a855f7', hi: '#e9d5ff' },
    { c: '#f8fafc', hi: '#ffffff' },
    { c: '#2dd4bf', hi: '#ccfbf1' },
  ]);

  // 28. TOWN STREET LANTERN / POSTE DE LUZ (L) - Transparent background over real town floor!
  const lantern = createTileCanvas(tileSize, (ctx) => {
    const cx = tileSize * 0.5;
    // Soft ground shadow under octagonal pedestal
    ctx.fillStyle = 'rgba(9, 13, 22, 0.45)';
    ctx.beginPath();
    ctx.ellipse(cx, tileSize - 4, 7, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle warm radial glow around lamp head
    const grad = ctx.createRadialGradient(cx, 10, 2, cx, 10, 15);
    grad.addColorStop(0, 'rgba(254, 240, 138, 0.55)');
    grad.addColorStop(0.55, 'rgba(251, 191, 36, 0.22)');
    grad.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, 10, 15, 0, Math.PI * 2);
    ctx.fill();

    // Octagonal beveled stone pedestal base
    drawBeveledBlock(ctx, cx - 5, tileSize - 9, 10, 6, '#475569', '#94a3b8', '#1e293b', '#090d16');
    drawBeveledBlock(ctx, cx - 3, tileSize - 12, 6, 4, '#334155', '#64748b', '#0f172a', '#090d16');

    // Wrought-iron fluted post
    ctx.fillStyle = '#090d16';
    ctx.fillRect(cx - 2, 13, 4, tileSize - 24);
    ctx.fillStyle = '#334155';
    ctx.fillRect(cx - 1, 13, 1.5, tileSize - 24);

    // Ornate curved iron crossbar brackets
    ctx.fillStyle = '#090d16';
    ctx.fillRect(cx - 5, 14, 10, 2);
    ctx.fillRect(cx - 6, 16, 2, 2);
    ctx.fillRect(cx + 4, 16, 2, 2);

    // Brass lantern cage
    drawPixelOutlineRect(ctx, cx - 5, 5, 10, 9, '#ca8a04', '#090d16');

    // Top metal hood cap & pointed finial spire
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.moveTo(cx, 1);
    ctx.lineTo(cx + 6, 6);
    ctx.lineTo(cx - 6, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.moveTo(cx, 2);
    ctx.lineTo(cx + 4, 5);
    ctx.lineTo(cx - 4, 5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#eab308';
    ctx.fillRect(cx - 0.5, 0, 1, 2);

    // Glowing multi-layer incandescent flame core
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(cx - 3, 7, 6, 6);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(cx - 2, 7.5, 4, 5);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(cx - 1.5, 8, 3, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 0.5, 9, 1, 2);
  });

  // 29. TOWN CARVED STONE WALLS & SCULPTED PILLARS (Cornelia, Pravoca, Gaia)
  const createTownWall = (
    mortar: string,
    blockA: string,
    blockB: string,
    hiA: string,
    hiB: string,
    shade: string,
    cornice: string,
    trimAccent?: string
  ) =>
    createTileCanvas(tileSize, (ctx) => {
      ctx.fillStyle = mortar;
      ctx.fillRect(0, 0, tileSize, tileSize);
      for (let y = 0; y < tileSize; y += 8) {
        const offset = y % 16 === 0 ? 0 : 8;
        for (let x = offset - 8; x < tileSize; x += 16) {
          const bx = Math.max(0, x);
          const bw = Math.min(16, tileSize - bx);
          if (bw <= 2) continue;
          const alt = ((x + y) / 8) % 2 === 0;
          drawBeveledBlock(
            ctx,
            bx,
            y,
            bw,
            8,
            alt ? blockA : blockB,
            alt ? hiA : hiB,
            shade,
            mortar
          );
        }
      }
      ctx.fillStyle = cornice;
      ctx.fillRect(0, 0, tileSize, 2);
      if (trimAccent) {
        ctx.fillStyle = trimAccent;
        ctx.fillRect(0, 2, tileSize, 1);
        ctx.fillStyle = '#090d16';
        ctx.fillRect(0, 3, tileSize, 1);
      } else {
        ctx.fillStyle = '#090d16';
        ctx.fillRect(0, 2, tileSize, 1);
      }
    });

  const wallStone = createTownWall('#090d16', '#475569', '#334155', '#94a3b8', '#64748b', '#1e293b', '#cbd5e1');
  const townWallPravoca = createTownWall('#0c0a09', '#44403c', '#292524', '#78716c', '#57534e', '#1c1917', '#a8a29e', '#b45309');
  const townWallGaia = createTownWall('#334155', '#cbd5e1', '#e2e8f0', '#f8fafc', '#ffffff', '#64748b', '#ffffff', '#10b981');

  const createCarvedPillar = (
    capBase: string,
    capHi: string,
    capShade: string,
    shaftBase: string,
    shaftMid: string,
    shaftHi: string,
    shaftShade: string,
    trimColor: string,
    gemColor: string,
    mortar = '#090d16'
  ) =>
    createTileCanvas(tileSize, (ctx) => {
      // Soft ground contact shadow on transparent background so real floor shows on sides
      ctx.fillStyle = 'rgba(9, 13, 22, 0.45)';
      ctx.beginPath();
      ctx.ellipse(tileSize * 0.5, tileSize - 2, 16, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      // Stepped base plinth & carved capital crown
      drawBeveledBlock(ctx, 4, tileSize - 8, tileSize - 8, 6, capBase, capHi, capShade, mortar);
      drawBeveledBlock(ctx, 4, 2, tileSize - 8, 7, capBase, capHi, capShade, mortar);

      // Trim band beneath capital
      ctx.fillStyle = trimColor;
      ctx.fillRect(6, 9, tileSize - 12, 2);

      // Fluted cylindrical shaft
      drawBeveledBlock(ctx, 7, 11, tileSize - 14, tileSize - 19, shaftBase, shaftMid, shaftShade, mortar);
      ctx.fillStyle = shaftMid;
      ctx.fillRect(11, 12, tileSize - 22, tileSize - 21);
      ctx.fillStyle = shaftHi;
      ctx.fillRect(13, 12, 3, tileSize - 21);

      // Vertical fluting grooves
      ctx.fillStyle = shaftShade;
      ctx.fillRect(10, 12, 1, tileSize - 21);
      ctx.fillRect(tileSize - 11, 12, 1, tileSize - 21);

      // Inlaid medallion / crest
      drawPixelOutlineRect(ctx, tileSize * 0.5 - 3, tileSize * 0.5 - 3, 6, 7, trimColor, mortar);
      ctx.fillStyle = gemColor;
      ctx.fillRect(tileSize * 0.5 - 2, tileSize * 0.5 - 2, 4, 5);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(tileSize * 0.5 - 1, tileSize * 0.5 - 1, 1, 2);
    });

  const townPillarCornelia = createCarvedPillar('#64748b', '#cbd5e1', '#334155', '#475569', '#64748b', '#94a3b8', '#1e293b', '#f59e0b', '#38bdf8');
  const townPillarPravoca = createCarvedPillar('#57534e', '#a8a29e', '#292524', '#44403c', '#57534e', '#78716c', '#1c1917', '#b45309', '#f97316', '#0c0a09');
  const townPillarGaia = createCarvedPillar('#cbd5e1', '#ffffff', '#64748b', '#94a3b8', '#e2e8f0', '#ffffff', '#475569', '#10b981', '#fde047', '#334155');

  // 30. INTERIOR WOOD FLOOR (.)
  const interiorWoodFloor = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = '#451a03';
    ctx.fillRect(0, 0, tileSize, tileSize);

    for (let y = 0; y < tileSize; y += 8) {
      const offset = y % 16 === 0 ? 0 : 8;
      for (let x = offset - 8; x < tileSize; x += 16) {
        const bx = Math.max(0, x);
        const bw = Math.min(16, tileSize - bx);
        if (bw <= 2) continue;
        const alt = ((x + y) / 8) % 2 === 0;
        drawBeveledBlock(
          ctx,
          bx,
          y,
          bw,
          8,
          alt ? '#92400e' : '#a1520c',
          alt ? '#b45309' : '#d97706',
          '#5c2306',
          '#291001'
        );
        // Subtle wood grain line
        if (bw > 6) {
          ctx.fillStyle = '#78350f';
          ctx.fillRect(bx + 3, y + 4, bw - 6, 1);
        }
      }
    }

    // Iron floor pegs
    ctx.fillStyle = '#1f0b01';
    for (let y = 3; y < tileSize; y += 8) {
      for (let x = 3; x < tileSize; x += 8) {
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  // 31. INTERIOR WALLS & SCONCES + CARVED ROOM PILLARS (W)
  const interiorWall = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, tileSize, tileSize);
    // Upper ashlar stone courses
    drawBeveledBlock(ctx, 0, 0, 19, 10, '#475569', '#64748b', '#1e293b', '#090d16');
    drawBeveledBlock(ctx, 20, 0, 20, 10, '#334155', '#64748b', '#1e293b', '#090d16');
    drawBeveledBlock(ctx, 0, 11, 12, 10, '#334155', '#475569', '#1e293b', '#090d16');
    drawBeveledBlock(ctx, 13, 11, 27, 10, '#475569', '#64748b', '#1e293b', '#090d16');
    // Stately wood wainscoting lower band
    ctx.fillStyle = '#78350f';
    ctx.fillRect(0, 22, tileSize, tileSize - 22);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(0, 22, tileSize, 2);
    ctx.fillStyle = '#291001';
    ctx.fillRect(0, 24, tileSize, 1);
    drawBeveledBlock(ctx, 3, 27, 15, 11, '#5c2306', '#92400e', '#291001', '#1f0b01');
    drawBeveledBlock(ctx, 22, 27, 15, 11, '#5c2306', '#92400e', '#291001', '#1f0b01');
  });

  const interiorWallSconce = createTileCanvas(tileSize, (ctx) => {
    ctx.drawImage(interiorWall, 0, 0);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(tileSize * 0.5 - 2, 11, 4, 5);
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(tileSize * 0.5, 9, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(tileSize * 0.5 - 1.5, 7.5, 3, 3);
  });

  // 30b. INTERIOR FLOOR PRAVOCA (Smoked dark oak planks with iron rivets)
  const interiorFloorPravoca = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(0, 0, tileSize, tileSize);
    for (let y = 0; y < tileSize; y += 8) {
      const offset = y % 16 === 0 ? 0 : 10;
      for (let x = offset - 10; x < tileSize; x += 20) {
        const bx = Math.max(0, x);
        const bw = Math.min(20, tileSize - bx);
        if (bw <= 2) continue;
        const alt = ((x + y) / 8) % 2 === 0;
        drawBeveledBlock(ctx, bx, y, bw, 8, alt ? '#57361c' : '#664023', '#855832', '#331c0d', '#140a04');
        if (bw > 6) {
          ctx.fillStyle = '#422510';
          ctx.fillRect(bx + 3, y + 4, bw - 6, 1);
        }
      }
    }
    ctx.fillStyle = '#78716c';
    for (let y = 2; y < tileSize; y += 8) {
      for (let x = 2; x < tileSize; x += 10) {
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  // 30c. INTERIOR FLOOR GAIA (Pale elven silver-birch & marble inlays)
  const interiorFloorGaia = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, 0, tileSize, tileSize);
    const half = Math.floor(tileSize * 0.5);
    drawBeveledBlock(ctx, 0, 0, half - 1, half - 1, '#e2e8f0', '#ffffff', '#94a3b8', '#64748b');
    drawBeveledBlock(ctx, half, 0, tileSize - half, half - 1, '#f1f5f9', '#ffffff', '#cbd5e1', '#64748b');
    drawBeveledBlock(ctx, 0, half, half - 1, tileSize - half, '#f1f5f9', '#ffffff', '#cbd5e1', '#64748b');
    drawBeveledBlock(ctx, half, half, tileSize - half, tileSize - half, '#e2e8f0', '#ffffff', '#94a3b8', '#64748b');
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(half - 1, half - 1, 2, 2);
  });

  // 30d. INTERIOR STONE FLOOR FOR FORGES (Slate-iron flagstones)
  const interiorStoneFloor = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, tileSize, tileSize);
    const half = Math.floor(tileSize * 0.5);
    drawBeveledBlock(ctx, 1, 1, half - 2, half - 2, '#334155', '#475569', '#1e293b', '#090d16');
    drawBeveledBlock(ctx, half, 1, tileSize - half - 1, half - 2, '#3f3f46', '#52525b', '#27272a', '#090d16');
    drawBeveledBlock(ctx, 1, half, half - 2, tileSize - half - 1, '#3f3f46', '#52525b', '#27272a', '#090d16');
    drawBeveledBlock(ctx, half, half, tileSize - half - 1, tileSize - half - 1, '#334155', '#475569', '#1e293b', '#090d16');
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(half - 1, 6, 2, 1);
    ctx.fillRect(6, half - 1, 1, 2);
  });

  // 31b. INTERIOR WALL PRAVOCA (Basalt stone masonry + charred timber wainscoting)
  const interiorWallPravoca = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = '#0c0a09';
    ctx.fillRect(0, 0, tileSize, tileSize);
    drawBeveledBlock(ctx, 0, 0, 19, 10, '#44403c', '#57534e', '#1c1917', '#0c0a09');
    drawBeveledBlock(ctx, 20, 0, 20, 10, '#3f3f46', '#52525b', '#1c1917', '#0c0a09');
    drawBeveledBlock(ctx, 0, 11, 12, 10, '#44403c', '#57534e', '#1c1917', '#0c0a09');
    drawBeveledBlock(ctx, 13, 11, 27, 10, '#3f3f46', '#52525b', '#1c1917', '#0c0a09');
    ctx.fillStyle = '#451a03';
    ctx.fillRect(0, 22, tileSize, tileSize - 22);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(0, 22, tileSize, 2);
    drawBeveledBlock(ctx, 3, 27, 15, 11, '#291001', '#5c2306', '#140a04', '#0c0a09');
    drawBeveledBlock(ctx, 22, 27, 15, 11, '#291001', '#5c2306', '#140a04', '#0c0a09');
  });

  const interiorWallPravocaSconce = createTileCanvas(tileSize, (ctx) => {
    ctx.drawImage(interiorWallPravoca, 0, 0);
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(tileSize * 0.5 - 2, 7, 4, 5);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(tileSize * 0.5 - 1, 8, 2, 2);
  });

  // 31c. INTERIOR WALL GAIA (Ivory elven marble masonry + emerald & gold trim)
  const interiorWallGaia = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = '#64748b';
    ctx.fillRect(0, 0, tileSize, tileSize);
    drawBeveledBlock(ctx, 0, 0, 20, 10, '#e2e8f0', '#ffffff', '#94a3b8', '#475569');
    drawBeveledBlock(ctx, 21, 0, 19, 10, '#f1f5f9', '#ffffff', '#cbd5e1', '#475569');
    drawBeveledBlock(ctx, 0, 11, 13, 10, '#f1f5f9', '#ffffff', '#cbd5e1', '#475569');
    drawBeveledBlock(ctx, 14, 11, 26, 10, '#e2e8f0', '#ffffff', '#94a3b8', '#475569');
    ctx.fillStyle = '#065f46';
    ctx.fillRect(0, 22, tileSize, tileSize - 22);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(0, 22, tileSize, 2);
    drawBeveledBlock(ctx, 4, 27, 14, 10, '#047857', '#10b981', '#064e3b', '#022c22');
    drawBeveledBlock(ctx, 22, 27, 14, 10, '#047857', '#10b981', '#064e3b', '#022c22');
  });

  const interiorWallGaiaSconce = createTileCanvas(tileSize, (ctx) => {
    ctx.drawImage(interiorWallGaia, 0, 0);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(tileSize * 0.5 - 2, 6, 4, 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(tileSize * 0.5 - 1, 7, 2, 3);
  });

  const interiorPillarCornelia = townPillarCornelia;
  const interiorPillarPravoca = townPillarPravoca;
  const interiorPillarGaia = townPillarGaia;

  // 31d. CITY-THEMED WOVEN CARPETS ('N' inside interiors - transparent edges over floor)
  const createCarpetTile = (rugBody: string, rugTrim: string, emblem: string) =>
    createTileCanvas(tileSize, (ctx) => {
      ctx.fillStyle = 'rgba(9, 13, 22, 0.32)';
      ctx.fillRect(2, 2, tileSize - 4, tileSize - 4);
      ctx.fillStyle = rugBody;
      ctx.fillRect(3, 3, tileSize - 6, tileSize - 6);
      ctx.strokeStyle = rugTrim;
      ctx.lineWidth = 2;
      ctx.strokeRect(5, 5, tileSize - 10, tileSize - 10);
      ctx.fillStyle = emblem;
      ctx.fillRect(tileSize * 0.5 - 4, tileSize * 0.5 - 1, 8, 2);
      ctx.fillRect(tileSize * 0.5 - 1, tileSize * 0.5 - 4, 2, 8);
    });

  const carpetCornelia = createCarpetTile('#991b1b', '#fbbf24', '#fde047');
  const carpetPravoca = createCarpetTile('#b45309', '#f97316', '#fef08a');
  const carpetGaia = createCarpetTile('#1d4ed8', '#38bdf8', '#fde047');

  // 32. INTERIOR COUNTER (T) - Transparent floor margin!
  const interiorCounter = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.4)';
    ctx.fillRect(2, tileSize - 8, tileSize - 4, 6);
    drawBeveledBlock(ctx, 2, 4, tileSize - 4, tileSize - 10, '#92400e', '#d97706', '#451a03', '#090d16');
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(4, 9, tileSize - 8, 2);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(4, 14, tileSize - 8, tileSize - 22);
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1;
    ctx.strokeRect(5, 15, tileSize - 10, tileSize - 24);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(tileSize * 0.5 - 3, 2, 6, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(tileSize * 0.5 - 1, 1, 2, 2);
  });

  // 33. INTERIOR BED (I) - Transparent floor margin!
  const interiorBed = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.45)';
    ctx.fillRect(4, 5, tileSize - 8, tileSize - 7);
    drawBeveledBlock(ctx, 5, 3, tileSize - 10, 7, '#451a03', '#92400e', '#291001', '#090d16');
    drawBeveledBlock(ctx, 6, 9, tileSize - 12, tileSize - 12, '#b91c1c', '#ef4444', '#7f1d1d', '#090d16');
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(7, 15, tileSize - 14, 2);
    drawPixelOutlineRect(ctx, tileSize * 0.5 - 8, 6, 16, 6, '#f8fafc', '#451a03');
  });

  // 34. INTERIOR BOOKSHELF (B) - Transparent outer margin!
  const interiorBookshelf = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.4)';
    ctx.fillRect(2, tileSize - 4, tileSize - 4, 3);
    drawBeveledBlock(ctx, 2, 2, tileSize - 4, tileSize - 4, '#451a03', '#78350f', '#291001', '#090d16');
    ctx.fillStyle = '#78350f';
    ctx.fillRect(5, 5, tileSize - 10, tileSize - 9);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(5, 16, tileSize - 10, 2);
    ctx.fillRect(5, 28, tileSize - 10, 2);

    const bookColors = ['#dc2626', '#2563eb', '#16a34a', '#ca8a04', '#9333ea', '#0891b2', '#ea580c'];
    let curX = 7;
    while (curX < tileSize - 9) {
      const color = bookColors[(curX * 3) % bookColors.length];
      const width = Math.min(3, tileSize - 9 - curX);
      ctx.fillStyle = color;
      ctx.fillRect(curX, 6, width, 10);
      curX += width + 1;
    }
    curX = 7;
    while (curX < tileSize - 9) {
      const color = bookColors[(curX * 5) % bookColors.length];
      const width = Math.min(3, tileSize - 9 - curX);
      ctx.fillStyle = color;
      ctx.fillRect(curX, 18, width, 10);
      curX += width + 1;
    }
  });

  // 35. INTERIOR FIREPLACE (H) - Transparent outer margin!
  const interiorFireplace = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.45)';
    ctx.fillRect(3, tileSize - 3, tileSize - 6, 3);
    drawBeveledBlock(ctx, 4, 2, tileSize - 8, tileSize - 4, '#991b1b', '#dc2626', '#450a0a', '#090d16');
    ctx.strokeStyle = '#450a0a';
    ctx.lineWidth = 1;
    for (let y = 4; y < tileSize - 4; y += 5) {
      ctx.strokeRect(5, y, tileSize - 10, 5);
    }
    ctx.fillStyle = '#0c0a09';
    ctx.fillRect(9, 12, tileSize - 18, tileSize - 15);
    ctx.fillStyle = '#ea580c';
    ctx.beginPath();
    ctx.arc(tileSize * 0.5, tileSize - 9, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(tileSize * 0.5, tileSize - 8, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(tileSize * 0.5 - 1, tileSize - 9, 2, 2);
  });

  // 36. INTERIOR FORGE / ANVIL (E) - Transparent background!
  const interiorForge = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.45)';
    ctx.fillRect(4, tileSize - 5, tileSize - 8, 4);
    drawBeveledBlock(ctx, 5, 10, tileSize - 10, tileSize - 13, '#475569', '#64748b', '#1e293b', '#090d16');
    drawBeveledBlock(ctx, tileSize * 0.5 - 7, 15, 14, 13, '#334155', '#475569', '#0f172a', '#090d16');
    drawBeveledBlock(ctx, tileSize * 0.5 - 11, 9, 22, 7, '#94a3b8', '#e2e8f0', '#475569', '#090d16');
    ctx.fillStyle = '#f97316';
    ctx.fillRect(tileSize * 0.5 - 5, 11, 10, 3);
  });

  // CONNECTED INTERIOR FURNITURE (All transparent outer edges over real floor!)
  // 1. CONNECTED BEDS (2x2, 1x2)
  const bedTL = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.45)';
    ctx.fillRect(3, 5, tileSize - 3, tileSize - 5);
    drawBeveledBlock(ctx, 3, 2, 8, tileSize - 2, '#451a03', '#78350f', '#291001', '#090d16');
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(4, 0, 6, 4);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(10, 3, tileSize - 10, 9);
    drawPixelOutlineRect(ctx, 12, 8, tileSize - 14, 9, '#f8fafc', '#fbbf24');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(10, 18, tileSize - 10, 5);
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(10, 23, tileSize - 10, tileSize - 23);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(10, 18, 2, tileSize - 18);
  });

  const bedTR = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.45)';
    ctx.fillRect(0, 5, tileSize - 3, tileSize - 5);
    drawBeveledBlock(ctx, tileSize - 11, 2, 8, tileSize - 2, '#451a03', '#78350f', '#291001', '#090d16');
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(tileSize - 10, 0, 6, 4);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(0, 3, tileSize - 10, 9);
    drawPixelOutlineRect(ctx, 2, 8, tileSize - 14, 9, '#f8fafc', '#fbbf24');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 18, tileSize - 10, 5);
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(0, 23, tileSize - 10, tileSize - 23);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(tileSize - 12, 18, 2, tileSize - 18);
  });

  const bedBL = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.48)';
    ctx.fillRect(3, 0, tileSize - 3, tileSize - 3);
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(10, 0, tileSize - 10, tileSize - 8);
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(12, 2, tileSize - 14, tileSize - 12);
    ctx.fillStyle = '#dc2626';
    for (let y = 4; y < tileSize - 10; y += 7) {
      for (let x = 14; x < tileSize; x += 7) {
        ctx.fillRect(x, y, 2, 2);
      }
    }
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(10, 0, 2, tileSize - 8);
    ctx.fillRect(10, tileSize - 10, tileSize - 10, 2);
    drawBeveledBlock(ctx, 3, 0, 8, tileSize - 5, '#451a03', '#78350f', '#291001', '#090d16');
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(4, tileSize - 7, 6, 2);
  });

  const bedBR = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.48)';
    ctx.fillRect(0, 0, tileSize - 3, tileSize - 3);
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(0, 0, tileSize - 10, tileSize - 8);
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(2, 2, tileSize - 14, tileSize - 12);
    ctx.fillStyle = '#dc2626';
    for (let y = 4; y < tileSize - 10; y += 7) {
      for (let x = 4; x < tileSize - 10; x += 7) {
        ctx.fillRect(x, y, 2, 2);
      }
    }
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(tileSize - 12, 0, 2, tileSize - 8);
    ctx.fillRect(0, tileSize - 10, tileSize - 10, 2);
    drawBeveledBlock(ctx, tileSize - 11, 0, 8, tileSize - 5, '#451a03', '#78350f', '#291001', '#090d16');
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(tileSize - 10, tileSize - 7, 6, 2);
  });

  const bedTop = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.45)';
    ctx.fillRect(5, 5, tileSize - 10, tileSize - 5);
    drawBeveledBlock(ctx, 5, 2, tileSize - 10, 9, '#451a03', '#78350f', '#291001', '#090d16');
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(5, 0, 4, 3);
    ctx.fillRect(tileSize - 9, 0, 4, 3);
    drawPixelOutlineRect(ctx, tileSize * 0.5 - 8, 8, 16, 8, '#f8fafc', '#fbbf24');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(7, 17, tileSize - 14, 4);
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(7, 21, tileSize - 14, tileSize - 21);
  });

  const bedBottom = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.48)';
    ctx.fillRect(5, 0, tileSize - 10, tileSize - 4);
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(7, 0, tileSize - 14, tileSize - 9);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(7, tileSize - 11, tileSize - 14, 2);
    drawBeveledBlock(ctx, 5, tileSize - 9, tileSize - 10, 6, '#451a03', '#78350f', '#291001', '#090d16');
  });

  // 2. CONNECTED COUNTERS & TABLES (Transparent floor margins + vertical & L-corner pieces)
  const counterL = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.42)';
    ctx.fillRect(3, tileSize - 8, tileSize - 3, 5);
    ctx.fillStyle = '#090d16';
    ctx.fillRect(2, 4, tileSize - 2, tileSize - 10);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(3, 5, tileSize - 3, tileSize - 12);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(3, 5, tileSize - 3, 4);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(4, 9, tileSize - 4, 2);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(5, 13, tileSize - 5, tileSize - 21);
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1;
    ctx.strokeRect(6, 14, tileSize - 6, tileSize - 23);
  });

  const counterM = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.42)';
    ctx.fillRect(0, tileSize - 8, tileSize, 5);
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 4, tileSize, tileSize - 10);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(0, 5, tileSize, tileSize - 12);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(0, 5, tileSize, 4);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(0, 9, tileSize, 2);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(1, 13, tileSize - 2, tileSize - 21);
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1;
    ctx.strokeRect(2, 14, tileSize - 4, tileSize - 23);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(tileSize * 0.5 - 5, 2, 10, 5);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(tileSize * 0.5 - 4, 3, 8, 3);
  });

  const counterR = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.42)';
    ctx.fillRect(0, tileSize - 8, tileSize - 3, 5);
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 4, tileSize - 2, tileSize - 10);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(0, 5, tileSize - 3, tileSize - 12);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(0, 5, tileSize - 3, 4);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(0, 9, tileSize - 4, 2);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(0, 13, tileSize - 5, tileSize - 21);
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1;
    ctx.strokeRect(0, 14, tileSize - 6, tileSize - 23);
  });

  const counterTop = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.42)';
    ctx.fillRect(5, 4, tileSize - 10, tileSize - 4);
    ctx.fillStyle = '#090d16';
    ctx.fillRect(4, 2, tileSize - 8, tileSize - 2);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(5, 3, tileSize - 10, tileSize - 3);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(5, 3, tileSize - 10, 4);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(6, 7, tileSize - 12, 2);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(7, 11, tileSize - 14, tileSize - 11);
  });

  const counterMidV = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.42)';
    ctx.fillRect(5, 0, tileSize - 10, tileSize);
    ctx.fillStyle = '#090d16';
    ctx.fillRect(4, 0, tileSize - 8, tileSize);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(5, 0, tileSize - 10, tileSize);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(5, 0, 3, tileSize);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(8, 0, 2, tileSize);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(11, 2, tileSize - 17, tileSize - 4);
  });

  const counterCornerBL = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.42)';
    ctx.fillRect(5, tileSize - 8, tileSize - 5, 5);
    ctx.fillStyle = '#090d16';
    ctx.fillRect(4, 0, tileSize - 4, tileSize - 6);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(5, 0, tileSize - 5, tileSize - 7);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(5, 0, 3, tileSize - 11);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(8, 0, 2, tileSize - 11);
    ctx.fillRect(8, 9, tileSize - 8, 2);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(8, 13, tileSize - 8, tileSize - 21);
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1;
    ctx.strokeRect(9, 14, tileSize - 9, tileSize - 23);
  });

  const counterCornerBR = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.42)';
    ctx.fillRect(0, tileSize - 8, tileSize - 5, 5);
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, tileSize - 4, tileSize - 6);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(0, 0, tileSize - 5, tileSize - 7);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(tileSize - 8, 0, 3, tileSize - 11);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(tileSize - 10, 0, 2, tileSize - 11);
    ctx.fillRect(0, 9, tileSize - 8, 2);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(0, 13, tileSize - 8, tileSize - 21);
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1;
    ctx.strokeRect(0, 14, tileSize - 9, tileSize - 23);
  });

  // Tavern 2x2 Tables (Transparent floor margin!)
  const tableTL = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.4)';
    ctx.fillRect(4, 5, tileSize - 4, tileSize - 5);
    ctx.fillStyle = '#090d16';
    ctx.fillRect(4, 4, tileSize - 4, tileSize - 4);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(5, 5, tileSize - 5, tileSize - 5);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(5, 5, tileSize - 5, 4);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(13, 14, 8, 8);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(14, 11, 6, 4);
  });

  const tableTR = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.4)';
    ctx.fillRect(0, 5, tileSize - 4, tileSize - 5);
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 4, tileSize - 4, tileSize - 4);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(0, 5, tileSize - 5, tileSize - 5);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(0, 5, tileSize - 5, 4);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(14, 15, 10, 6);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(18, 10, 2, 5);
  });

  const tableBL = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.45)';
    ctx.fillRect(4, 0, tileSize - 4, tileSize - 6);
    ctx.fillStyle = '#090d16';
    ctx.fillRect(4, 0, tileSize - 4, tileSize - 10);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(5, 0, tileSize - 5, tileSize - 11);
    drawBeveledBlock(ctx, 7, tileSize - 11, 7, 9, '#451a03', '#78350f', '#291001', '#090d16');
    drawBeveledBlock(ctx, 18, tileSize - 10, 10, 8, '#78350f', '#b45309', '#451a03', '#090d16');
  });

  const tableBR = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.45)';
    ctx.fillRect(0, 0, tileSize - 4, tileSize - 6);
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, tileSize - 4, tileSize - 10);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(0, 0, tileSize - 5, tileSize - 11);
    drawBeveledBlock(ctx, tileSize - 14, tileSize - 11, 7, 9, '#451a03', '#78350f', '#291001', '#090d16');
    drawBeveledBlock(ctx, 10, tileSize - 10, 10, 8, '#78350f', '#b45309', '#451a03', '#090d16');
  });

  // 3. CONNECTED GRAND FIREPLACE / HEARTH (Transparent edges!)
  const fireplaceL = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.45)';
    ctx.fillRect(2, tileSize - 3, tileSize - 2, 3);
    drawBeveledBlock(ctx, 2, 0, tileSize - 2, tileSize - 1, '#475569', '#64748b', '#1e293b', '#090d16');
    drawBeveledBlock(ctx, 4, 2, tileSize - 6, 7, '#64748b', '#94a3b8', '#334155', '#090d16');
    drawBeveledBlock(ctx, 5, 13, tileSize - 7, 9, '#64748b', '#94a3b8', '#334155', '#090d16');
    ctx.fillStyle = '#78350f';
    ctx.fillRect(2, 10, tileSize - 2, 3);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(10, 3, 2, 7);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(10, 1, 2, 2);
    drawBeveledBlock(ctx, 5, tileSize - 11, tileSize - 7, 9, '#78350f', '#92400e', '#451a03', '#090d16');
  });

  const fireplaceML = createTileCanvas(tileSize, (ctx) => {
    drawBeveledBlock(ctx, 0, 0, tileSize, 12, '#475569', '#64748b', '#1e293b', '#090d16');
    ctx.fillStyle = '#78350f';
    ctx.fillRect(0, 10, tileSize, 3);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 13, tileSize, tileSize - 14);
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, tileSize - 5, tileSize, 4);
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(2, tileSize - 10, tileSize - 2, 6);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(5, 20, tileSize - 8, 10);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(10, 17, tileSize - 14, 10);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(15, 19, 8, 6);
  });

  const fireplaceMR = createTileCanvas(tileSize, (ctx) => {
    drawBeveledBlock(ctx, 0, 0, tileSize, 12, '#475569', '#64748b', '#1e293b', '#090d16');
    ctx.fillStyle = '#78350f';
    ctx.fillRect(0, 10, tileSize, 3);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 13, tileSize, tileSize - 14);
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, tileSize - 5, tileSize, 4);
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(14, 22, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(13, 13, 2, 5);
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(0, tileSize - 10, tileSize - 2, 6);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(5, 23, tileSize - 10, 7);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(10, 24, tileSize - 14, 5);
  });

  const fireplaceR = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.45)';
    ctx.fillRect(0, tileSize - 3, tileSize - 2, 3);
    drawBeveledBlock(ctx, 0, 0, tileSize - 2, tileSize - 1, '#475569', '#64748b', '#1e293b', '#090d16');
    drawBeveledBlock(ctx, 2, 2, tileSize - 6, 7, '#64748b', '#94a3b8', '#334155', '#090d16');
    drawBeveledBlock(ctx, 2, 13, tileSize - 7, 9, '#64748b', '#94a3b8', '#334155', '#090d16');
    ctx.fillStyle = '#78350f';
    ctx.fillRect(0, 10, tileSize - 2, 3);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(tileSize - 15, 3, 6, 6);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(tileSize - 13, 17, 2, 15);
    ctx.fillRect(tileSize - 8, 18, 2, 13);
  });

  // 4. CONNECTED BOOKSHELVES (Transparent outer margin!)
  const bookshelfL = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.4)';
    ctx.fillRect(2, tileSize - 4, tileSize - 2, 3);
    ctx.fillStyle = '#090d16';
    ctx.fillRect(2, 2, tileSize - 2, tileSize - 4);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(3, 3, tileSize - 3, tileSize - 6);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(7, 5, tileSize - 7, 13);
    ctx.fillRect(7, 21, tileSize - 7, 13);
    ctx.fillStyle = '#ef4444'; ctx.fillRect(9, 6, 4, 11);
    ctx.fillStyle = '#3b82f6'; ctx.fillRect(14, 7, 4, 10);
    ctx.fillStyle = '#10b981'; ctx.fillRect(19, 5, 5, 12);
    ctx.fillStyle = '#f59e0b'; ctx.fillRect(25, 6, 4, 11);
    ctx.fillStyle = '#8b5cf6'; ctx.fillRect(30, 5, 4, 12);
    ctx.fillStyle = '#fef08a'; ctx.fillRect(9, 22, 6, 11);
    ctx.fillStyle = '#ec4899'; ctx.fillRect(16, 23, 4, 10);
    ctx.fillStyle = '#06b6d4'; ctx.fillRect(21, 21, 5, 12);
    ctx.fillStyle = '#e2e8f0'; ctx.fillRect(27, 22, 6, 11);
  });

  const bookshelfM = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.4)';
    ctx.fillRect(0, tileSize - 4, tileSize, 3);
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 2, tileSize, tileSize - 4);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(0, 3, tileSize, tileSize - 6);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(0, 5, tileSize, 13);
    ctx.fillRect(0, 21, tileSize, 13);
    ctx.fillStyle = '#dc2626'; ctx.fillRect(2, 5, 4, 12);
    ctx.fillStyle = '#2563eb'; ctx.fillRect(7, 6, 4, 11);
    ctx.fillStyle = '#d97706'; ctx.fillRect(12, 5, 5, 12);
    ctx.fillStyle = '#059669'; ctx.fillRect(18, 7, 4, 10);
    ctx.fillStyle = '#7c3aed'; ctx.fillRect(23, 5, 4, 12);
    ctx.fillStyle = '#db2777'; ctx.fillRect(28, 6, 4, 11);
    ctx.fillStyle = '#0891b2'; ctx.fillRect(33, 5, 5, 12);
    ctx.fillStyle = '#fef08a'; ctx.fillRect(2, 21, 5, 12);
    ctx.fillStyle = '#b45309'; ctx.fillRect(8, 22, 5, 11);
    ctx.fillStyle = '#475569'; ctx.fillRect(14, 21, 4, 12);
    ctx.fillStyle = '#dc2626'; ctx.fillRect(19, 23, 4, 10);
    ctx.fillStyle = '#16a34a'; ctx.fillRect(24, 22, 5, 11);
    ctx.fillStyle = '#2563eb'; ctx.fillRect(30, 21, 6, 12);
  });

  const bookshelfR = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.4)';
    ctx.fillRect(0, tileSize - 4, tileSize - 2, 3);
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 2, tileSize - 2, tileSize - 4);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(0, 3, tileSize - 3, tileSize - 6);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(0, 5, tileSize - 7, 13);
    ctx.fillRect(0, 21, tileSize - 7, 13);
    ctx.fillStyle = '#2563eb'; ctx.fillRect(2, 5, 5, 12);
    ctx.fillStyle = '#dc2626'; ctx.fillRect(8, 6, 4, 11);
    ctx.fillStyle = '#16a34a'; ctx.fillRect(13, 5, 4, 12);
    ctx.fillStyle = '#d97706'; ctx.fillRect(18, 7, 4, 10);
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(28, 12, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(26, 10, 2, 2);
    ctx.fillStyle = '#7c3aed'; ctx.fillRect(2, 22, 5, 11);
    ctx.fillStyle = '#db2777'; ctx.fillRect(8, 21, 4, 12);
    ctx.fillStyle = '#fef08a'; ctx.fillRect(13, 22, 6, 11);
    ctx.fillStyle = '#059669'; ctx.fillRect(20, 21, 6, 12);
  });

  // 5. CONNECTED INTERIOR FORGE STATIONS (Transparent background over slate stone floor!)
  const interiorForgeAnvil = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.45)';
    ctx.fillRect(3, tileSize - 6, tileSize - 6, 4);
    drawBeveledBlock(ctx, 3, 6, tileSize - 6, tileSize - 9, '#475569', '#64748b', '#1e293b', '#090d16');
    drawBeveledBlock(ctx, 6, 15, 16, 15, '#334155', '#475569', '#0f172a', '#090d16');
    drawBeveledBlock(ctx, 4, 9, 20, 7, '#94a3b8', '#e2e8f0', '#475569', '#090d16');
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(9, 6, 7, 3);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(12, 9, 2, 6);
    drawBeveledBlock(ctx, 26, 12, 10, 18, '#78350f', '#92400e', '#451a03', '#090d16');
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(27, 14, 8, 4);
  });

  const interiorForgeFurnace = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.48)';
    ctx.fillRect(3, tileSize - 5, tileSize - 6, 4);
    drawBeveledBlock(ctx, 3, 3, tileSize - 6, tileSize - 6, '#334155', '#64748b', '#1e293b', '#090d16');
    ctx.fillStyle = '#090d16';
    ctx.fillRect(6, 7, tileSize - 12, tileSize - 14);
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(8, 12, tileSize - 16, tileSize - 21);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(13, 16, tileSize - 26, 7);
    drawBeveledBlock(ctx, 6, tileSize - 10, 10, 6, '#78350f', '#92400e', '#451a03', '#090d16');
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(16, tileSize - 8, 4, 2);
  });

  const interiorForgeRacks = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.45)';
    ctx.fillRect(3, tileSize - 5, tileSize - 6, 4);
    drawBeveledBlock(ctx, 3, 3, tileSize - 6, tileSize - 6, '#451a03', '#78350f', '#291001', '#090d16');
    ctx.fillStyle = '#78350f';
    ctx.fillRect(6, 6, tileSize - 12, tileSize - 12);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(9, 8, 3, 20);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(7, 11, 7, 3);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(18, 8, 3, 20);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(16, 11, 7, 3);
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.arc(29, 20, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.arc(29, 20, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f97316';
    ctx.fillRect(28, 19, 2, 2);
  });

  // 37. INTERIOR DOORMAT / EXIT (<) - Transparent floor border!
  const interiorDoormat = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.35)';
    ctx.fillRect(4, 5, tileSize - 8, tileSize - 8);
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(5, 5, tileSize - 10, tileSize - 10);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(6, 6, tileSize - 12, tileSize - 12);
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(tileSize * 0.5, tileSize - 9);
    ctx.lineTo(tileSize * 0.5 - 5, tileSize - 15);
    ctx.lineTo(tileSize * 0.5 + 5, tileSize - 15);
    ctx.closePath();
    ctx.fill();
  });

  // 38-41+ STATIC 16-BIT OUTLINED SNES NPC SPRITES (Consistent with Exploration.tsx)
  const drawStaticHead = (ctx: CanvasRenderingContext2D, cx: number, cy: number, skin = '#fed7aa') => {
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.arc(cx, cy, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f59e0b';
    ctx.globalAlpha = 0.14;
    ctx.fillRect(cx - 3.5, cy + 1, 2, 1);
    ctx.fillRect(cx + 1.5, cy + 1, 2, 1);
    ctx.globalAlpha = 1;
  };

  const drawStaticEyes = (ctx: CanvasRenderingContext2D, cx: number, cy: number) => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 3, cy - 0.5, 2, 2);
    ctx.fillRect(cx + 1, cy - 0.5, 2, 2);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(cx - 2, cy - 0.5, 1.5, 2);
    ctx.fillRect(cx + 1, cy - 0.5, 1.5, 2);
  };

  // 38. NPC MERCHANT
  const npcMerchant = createTileCanvas(tileSize, (ctx) => {
    ctx.drawImage(interiorWoodFloor, 0, 0);
    const cx = tileSize * 0.5;
    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    ctx.beginPath();
    ctx.ellipse(cx, tileSize - 4, 8, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    drawPixelOutlineRect(ctx, cx - 4, 26, 3, 4, '#1e1b4b');
    drawPixelOutlineRect(ctx, cx + 1, 26, 3, 4, '#1e1b4b');
    drawPixelOutlineRect(ctx, cx - 5, 14, 10, 12, '#1d4ed8');
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(cx - 4, 14, 3, 8);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(cx - 0.5, 14, 1, 12);
    ctx.fillRect(cx - 5, 20, 10, 2);

    drawStaticHead(ctx, cx, 9.5);
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.arc(cx, 7.2, 6, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#1e3a8a';
    ctx.beginPath();
    ctx.arc(cx, 7.5, 5, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(cx + 3, 2, 2, 6);
    ctx.fillStyle = '#fca5a5';
    ctx.fillRect(cx + 4, 1, 1, 3);
    drawStaticEyes(ctx, cx, 10);
  });

  // 39. NPC BLACKSMITH
  const npcBlacksmith = createTileCanvas(tileSize, (ctx) => {
    ctx.drawImage(interiorWoodFloor, 0, 0);
    const cx = tileSize * 0.5;
    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    ctx.beginPath();
    ctx.ellipse(cx, tileSize - 4, 9, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    drawPixelOutlineRect(ctx, cx - 5, 25, 4, 5, '#1c1917');
    drawPixelOutlineRect(ctx, cx + 1, 25, 4, 5, '#1c1917');
    drawPixelOutlineRect(ctx, cx - 6, 14, 12, 12, '#ea580c');
    ctx.fillStyle = '#78350f';
    ctx.fillRect(cx - 5, 15, 10, 11);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(cx - 4, 14, 1.5, 5);
    ctx.fillRect(cx + 2.5, 14, 1.5, 5);

    drawStaticHead(ctx, cx, 9);
    ctx.fillStyle = '#090d16';
    ctx.fillRect(cx - 6, 5.5, 12, 3.5);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(cx - 5, 6, 10, 2.5);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(cx - 3.5, 11.5, 7, 3.5);
    drawStaticEyes(ctx, cx, 9.5);
  });

  // 40. NPC INNKEEPER
  const npcInnkeeper = createTileCanvas(tileSize, (ctx) => {
    ctx.drawImage(interiorWoodFloor, 0, 0);
    const cx = tileSize * 0.5;
    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    ctx.beginPath();
    ctx.ellipse(cx, tileSize - 4, 8, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    drawPixelOutlineRect(ctx, cx - 4, 25, 3, 5, '#475569');
    drawPixelOutlineRect(ctx, cx + 1, 25, 3, 5, '#475569');
    drawPixelOutlineRect(ctx, cx - 5, 14, 10, 12, '#f8fafc');
    ctx.fillStyle = '#15803d';
    ctx.fillRect(cx - 5, 14, 3, 8);
    ctx.fillRect(cx + 2, 14, 3, 8);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(cx - 4, 19, 8, 7);

    drawStaticHead(ctx, cx, 9.5);
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.arc(cx, 7.5, 4.8, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(cx - 3, 11, 6, 1.5);
    drawStaticEyes(ctx, cx, 9.5);
  });

  // 41. NPC RESIDENT
  const npcResident = createTileCanvas(tileSize, (ctx) => {
    ctx.drawImage(interiorWoodFloor, 0, 0);
    const cx = tileSize * 0.5;
    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    ctx.beginPath();
    ctx.ellipse(cx, tileSize - 4, 8, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    drawPixelOutlineRect(ctx, cx - 3.5, 26, 3, 4, '#881337');
    drawPixelOutlineRect(ctx, cx + 0.5, 26, 3, 4, '#881337');
    drawPixelOutlineRect(ctx, cx - 5, 14, 10, 13, '#0d9488');
    ctx.fillStyle = '#2dd4bf';
    ctx.fillRect(cx - 4, 15, 3, 11);
    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(cx - 5, 19, 10, 1.5);

    drawStaticHead(ctx, cx, 9.5);
    ctx.fillStyle = '#713f12';
    ctx.beginPath();
    ctx.arc(cx, 7.5, 5, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(cx - 5, 7.5, 2, 4);
    ctx.fillRect(cx + 3, 7.5, 2, 4);
    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(cx + 3, 5, 2.5, 2);
    drawStaticEyes(ctx, cx, 9.5);
  });

  // NPC GUARD
  const npcGuard = createTileCanvas(tileSize, (ctx) => {
    ctx.drawImage(cobble, 0, 0);
    const cx = tileSize * 0.5;
    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    ctx.beginPath();
    ctx.ellipse(cx, tileSize - 4, 8, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Halberd spear on left
    ctx.fillStyle = '#090d16';
    ctx.fillRect(cx - 9, 4, 3, 24);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(cx - 8, 8, 1.5, 19);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(cx - 9, 3, 3, 5);

    drawPixelOutlineRect(ctx, cx - 4, 25, 3, 5, '#334155');
    drawPixelOutlineRect(ctx, cx + 1, 25, 3, 5, '#334155');
    drawPixelOutlineRect(ctx, cx - 6, 13, 12, 13, '#64748b');
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(cx - 3, 13, 6, 13);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(cx - 7, 12, 3, 4);
    ctx.fillRect(cx + 4, 12, 3, 4);

    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.arc(cx, 8.5, 5.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.arc(cx, 8.5, 4.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(cx - 3, 5, 3, 2);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(cx - 1, 1, 2, 4);
    ctx.fillStyle = '#090d16';
    ctx.fillRect(cx - 3, 8.5, 6, 2);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(cx - 2, 9, 1, 1);
    ctx.fillRect(cx + 1, 9, 1, 1);
  });

  // NPC SCHOLAR
  const npcScholar = createTileCanvas(tileSize, (ctx) => {
    ctx.drawImage(cobble, 0, 0);
    const cx = tileSize * 0.5;
    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    ctx.beginPath();
    ctx.ellipse(cx, tileSize - 4, 8, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    drawPixelOutlineRect(ctx, cx - 5, 14, 10, 14, '#581c87');
    ctx.fillStyle = '#7e22ce';
    ctx.fillRect(cx - 3, 14, 6, 14);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(cx - 1, 15, 2, 2);

    drawStaticHead(ctx, cx, 9.5);
    ctx.fillStyle = '#3b0764';
    ctx.beginPath();
    ctx.arc(cx, 7.5, 5.2, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(cx - 3, 9, 2.5, 1.5);
    ctx.fillRect(cx + 0.5, 9, 2.5, 1.5);
  });

  // NPC ELDER
  const npcElder = createTileCanvas(tileSize, (ctx) => {
    ctx.drawImage(cobble, 0, 0);
    const cx = tileSize * 0.5;
    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    ctx.beginPath();
    ctx.ellipse(cx, tileSize - 4, 8, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    drawPixelOutlineRect(ctx, cx - 5, 14, 10, 14, '#312e81');
    ctx.fillStyle = '#4338ca';
    ctx.fillRect(cx - 4, 15, 3, 12);

    drawStaticHead(ctx, cx, 9);
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.arc(cx, 7, 4.8, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(cx - 3, 11, 6, 8);
    drawStaticEyes(ctx, cx, 9);

    ctx.fillStyle = '#090d16';
    ctx.fillRect(cx + 4.5, 4, 3, 24);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(cx + 5, 6, 2, 21);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(cx + 4.5, 3.5, 3, 3);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(cx + 5, 4, 1.5, 1.5);
  });

  // NPC PIRATE
  const npcPirate = createTileCanvas(tileSize, (ctx) => {
    ctx.drawImage(cobble, 0, 0);
    const cx = tileSize * 0.5;
    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    ctx.beginPath();
    ctx.ellipse(cx, tileSize - 4, 8, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    drawPixelOutlineRect(ctx, cx - 5, 14, 10, 13, '#dc2626');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 5, 16, 10, 2);
    ctx.fillRect(cx - 5, 20, 10, 2);

    drawStaticHead(ctx, cx, 9.5);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(cx - 6.5, 5, 13, 3);
    ctx.fillRect(cx - 4.5, 3, 9, 3);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(cx - 0.5, 4.5, 1.5, 2);
    ctx.fillStyle = '#090d16';
    ctx.fillRect(cx - 3, 9, 2.5, 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx + 1, 9, 2, 2);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(cx + 1, 9, 1.5, 2);
  });

  // NPC KID
  const npcKid = createTileCanvas(tileSize, (ctx) => {
    ctx.drawImage(cobble, 0, 0);
    const cx = tileSize * 0.5;
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.ellipse(cx, tileSize - 4, 6, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    drawPixelOutlineRect(ctx, cx - 4, 17, 8, 9, '#16a34a');
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(cx - 3, 17, 6, 8);
    drawStaticHead(ctx, cx, 12);
    ctx.fillStyle = '#ea580c';
    ctx.beginPath();
    ctx.arc(cx, 10, 4.5, Math.PI, 0);
    ctx.fill();
    drawStaticEyes(ctx, cx, 12);
  });

  // NPC ELF
  const npcElf = createTileCanvas(tileSize, (ctx) => {
    ctx.drawImage(cobble, 0, 0);
    const cx = tileSize * 0.5;
    ctx.fillStyle = 'rgba(0,0,0,0.48)';
    ctx.beginPath();
    ctx.ellipse(cx, tileSize - 4, 8, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    drawPixelOutlineRect(ctx, cx - 5, 14, 10, 13, '#047857');
    ctx.fillStyle = '#10b981';
    ctx.fillRect(cx - 4, 15, 3, 11);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(cx - 5, 20, 10, 1.5);

    drawStaticHead(ctx, cx, 9.5);
    ctx.fillStyle = '#fed7aa';
    ctx.fillRect(cx - 6.5, 9, 2.5, 2);
    ctx.fillRect(cx + 4, 9, 2.5, 2);
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(cx, 7.5, 4.8, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(cx - 4.5, 7.5, 1.5, 5);
    ctx.fillRect(cx + 3, 7.5, 1.5, 5);
    drawStaticEyes(ctx, cx, 9.5);
  });

  // 42. DUNGEON PRELUDIO (Ancient Ruin Flagstones, Rugged Cavern Rock, Moss Cliffs & Carved Rune Pillars)
  const floorPreludio = createTileCanvas(tileSize, (ctx) => {
    // Deep recessed slate mortar base
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, tileSize, tileSize);

    const half = Math.floor(tileSize * 0.5);
    // 2x2 weathered ancient ruin flagstones (kept low-contrast so walkability stays unmistakable)
    drawBeveledBlock(ctx, 1, 1, half - 1, half - 1, '#2d3b4e', '#475569', '#1e293b', '#090d16');
    drawBeveledBlock(ctx, half, 1, tileSize - half - 1, half - 1, '#263344', '#3f4f63', '#192333', '#090d16');
    drawBeveledBlock(ctx, 1, half, half - 1, tileSize - half - 1, '#263344', '#3f4f63', '#192333', '#090d16');
    drawBeveledBlock(ctx, half, half, tileSize - half - 1, tileSize - half - 1, '#2d3b4e', '#475569', '#1e293b', '#090d16');

    // Subtle Bayer dithering across slab faces
    drawDitherPatch(ctx, 3, 3, half - 5, half - 5, '#334155', 1, 1);
    drawDitherPatch(ctx, half + 2, half + 2, tileSize - half - 5, tileSize - half - 5, '#334155', 1, 1);

    // Hairline stone cracks & ancient chisel seam
    ctx.fillStyle = '#141e2e';
    ctx.fillRect(5, 6, 4, 1);
    ctx.fillRect(8, 7, 2, 2);
    ctx.fillRect(tileSize - 10, tileSize - 7, 4, 1);

    // Subtle damp moss & moisture glints strictly tucked along outer joints
    ctx.fillStyle = '#14532d';
    ctx.fillRect(2, 11, 4, 2);
    ctx.fillRect(tileSize - 8, 3, 4, 2);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(3, 11, 2, 1);
    ctx.fillRect(tileSize - 7, 3, 2, 1);

    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(half - 4, half + 3, 2, 1);
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(half - 4, half + 3, 1, 1);
  });

  const wallPreludio = createTileCanvas(tileSize, (ctx) => {
    // Deep cavern chasm shadow
    ctx.fillStyle = '#060911';
    ctx.fillRect(0, 0, tileSize, tileSize);

    // Rugged tiered limestone cliff strata (distinct from carved ruin pillars)
    drawBeveledBlock(ctx, 1, 1, tileSize - 2, 10, '#364559', '#64748b', '#1e293b', '#060911');
    drawBeveledBlock(ctx, 1, 12, 11, 9, '#2a374a', '#475569', '#162030', '#060911');
    drawBeveledBlock(ctx, 13, 12, tileSize - 14, 9, '#334155', '#5b6b80', '#1b2638', '#060911');
    drawBeveledBlock(ctx, 1, 22, 17, tileSize - 23, '#283446', '#475569', '#131c2b', '#060911');
    drawBeveledBlock(ctx, 19, 22, tileSize - 20, tileSize - 23, '#313f52', '#526277', '#182233', '#060911');

    // Craggy upper rock lip highlights & deep vertical clefts
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(3, 2, 6, 1);
    ctx.fillRect(16, 2, 8, 1);
    ctx.fillStyle = '#090d16';
    ctx.fillRect(11, 2, 2, 7);
    ctx.fillRect(tileSize - 8, 13, 2, 6);

    // Subtle damp moss in mortar joints
    ctx.fillStyle = '#14532d';
    ctx.fillRect(12, 10, 3, 3);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(13, 10, 1, 2);
  });

  const wallPreludioMoss = createTileCanvas(tileSize, (ctx) => {
    ctx.drawImage(wallPreludio, 0, 0);

    // Cascading cavern vines & glowing subterranean lichen
    ctx.fillStyle = '#052e16';
    ctx.fillRect(4, 3, 6, 11);
    ctx.fillRect(tileSize - 11, 12, 6, 10);

    ctx.fillStyle = '#15803d';
    ctx.fillRect(5, 3, 4, 9);
    ctx.fillRect(tileSize - 10, 12, 4, 8);

    ctx.fillStyle = '#4ade80';
    ctx.fillRect(5, 4, 2, 4);
    ctx.fillRect(tileSize - 9, 13, 2, 3);

    // Small sky-blue mineral crystal tucked into rock fissure
    ctx.fillStyle = '#0c4a6e';
    ctx.fillRect(tileSize * 0.5 - 2, tileSize * 0.5 - 2, 5, 6);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(tileSize * 0.5 - 1, tileSize * 0.5 - 1, 3, 4);
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(tileSize * 0.5 - 1, tileSize * 0.5 - 1, 1, 2);
  });

  const pillarPreludio = createTileCanvas(tileSize, (ctx) => {
    // Deep recessed ruin floor shadow behind ancient carved monolith
    ctx.fillStyle = '#070b12';
    ctx.fillRect(0, 0, tileSize, tileSize);

    // Stepped ancient plinth base & carved capital crown
    drawBeveledBlock(ctx, 2, tileSize - 7, tileSize - 4, 6, '#475569', '#94a3b8', '#1e293b', '#090d16');
    drawBeveledBlock(ctx, 2, 1, tileSize - 4, 6, '#475569', '#cbd5e1', '#1e293b', '#090d16');

    // Gold-trim accent band under capital
    ctx.fillStyle = '#92400e';
    ctx.fillRect(4, 6, tileSize - 8, 2);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(6, 6, tileSize - 12, 1);

    // Central octagonal fluted column shaft
    drawBeveledBlock(ctx, 5, 8, tileSize - 10, tileSize - 15, '#334155', '#64748b', '#1e293b', '#090d16');
    ctx.fillStyle = '#475569';
    ctx.fillRect(9, 9, tileSize - 18, tileSize - 17);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(10, 9, 3, tileSize - 17);

    // Vertical fluting grooves
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(8, 9, 1, tileSize - 17);
    ctx.fillRect(tileSize - 9, 9, 1, tileSize - 17);

    // Ancient moss creeping at base & top corner
    ctx.fillStyle = '#15803d';
    ctx.fillRect(3, 2, 5, 3);
    ctx.fillRect(tileSize - 9, tileSize - 7, 6, 4);
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(4, 2, 3, 1);

    // Glowing azure-gold sanctuary seal inlaid in column core
    ctx.fillStyle = '#78350f';
    ctx.fillRect(tileSize * 0.5 - 3, tileSize * 0.5 - 4, 6, 8);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(tileSize * 0.5 - 2, tileSize * 0.5 - 3, 4, 6);
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(tileSize * 0.5 - 1, tileSize * 0.5 - 2, 2, 3);
  });

  // Multi-frame animated torch for Preludio Dungeon walls
  const createPreludioTorchFrame = (flickerOffset: number, sparkOffset: number) => {
    return createTileCanvas(tileSize, (ctx) => {
      ctx.drawImage(wallPreludio, 0, 0);

      const radGrad = ctx.createRadialGradient(tileSize * 0.5, 9, 2, tileSize * 0.5, 9, 14);
      radGrad.addColorStop(0, 'rgba(251, 191, 36, 0.42)');
      radGrad.addColorStop(0.6, 'rgba(234, 88, 12, 0.18)');
      radGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = radGrad;
      ctx.beginPath();
      ctx.arc(tileSize * 0.5, 9, 14, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#020617';
      ctx.fillRect(tileSize * 0.5 - 2, 11, 4, 8);
      ctx.fillStyle = '#475569';
      ctx.fillRect(tileSize * 0.5 - 1, 12, 2, 6);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(tileSize * 0.5 - 1, 17, 2, 1);

      ctx.fillStyle = '#78350f';
      ctx.fillRect(tileSize * 0.5 - 1, 8, 2, 5);

      ctx.fillStyle = '#ea580c';
      ctx.beginPath();
      ctx.arc(tileSize * 0.5 + flickerOffset * 0.5, 7, 3.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(tileSize * 0.5 + flickerOffset, 6, 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(tileSize * 0.5 + flickerOffset * 0.7, 5, 1.2, 0, Math.PI * 2);
      ctx.fill();

      if (sparkOffset !== 0) {
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(tileSize * 0.5 + sparkOffset, 2, 1, 1);
      }
    });
  };

  const wallPreludioTorchFrames = [
    createPreludioTorchFrame(0, 0),
    createPreludioTorchFrame(-0.8, -2),
    createPreludioTorchFrame(0.8, 2),
    createPreludioTorchFrame(-0.4, 1)
  ];
  const wallPreludioTorch = wallPreludioTorchFrames[0];

  // 42b. CAVERNA DOS RENEGADOS (Warm Packed Earth, Umber Stone, Craggy Reddish Cliffs & Timber Beams)
  const floorPassagem = createTileCanvas(tileSize, (ctx) => {
    // Dark umber soil mortar base
    ctx.fillStyle = '#16100d';
    ctx.fillRect(0, 0, tileSize, tileSize);

    const half = Math.floor(tileSize * 0.5);
    // Warm rugged packed-earth & rough claystone slabs
    drawBeveledBlock(ctx, 1, 1, half - 1, half - 1, '#3d2e26', '#594439', '#241a15', '#120d0a');
    drawBeveledBlock(ctx, half, 1, tileSize - half - 1, half - 1, '#362821', '#4f3c32', '#1f1612', '#120d0a');
    drawBeveledBlock(ctx, 1, half, half - 1, tileSize - half - 1, '#362821', '#4f3c32', '#1f1612', '#120d0a');
    drawBeveledBlock(ctx, half, half, tileSize - half - 1, tileSize - half - 1, '#3d2e26', '#594439', '#241a15', '#120d0a');

    // Earthy pebble dithering & gravel patches
    drawDitherPatch(ctx, 3, 3, half - 5, half - 5, '#4b382f', 1, 1);
    drawDitherPatch(ctx, half + 2, half + 2, tileSize - half - 5, tileSize - half - 5, '#2b1f19', 1, 1);

    // Worn cart ruts & dry earth cracks
    ctx.fillStyle = '#241a15';
    ctx.fillRect(6, 5, 5, 1);
    ctx.fillRect(10, 6, 2, 2);
    ctx.fillRect(tileSize - 12, tileSize - 8, 5, 1);

    // Small scattered pebbles & faint amber mineral flecks
    ctx.fillStyle = '#735a4c';
    ctx.fillRect(4, 11, 2, 2);
    ctx.fillRect(tileSize - 9, 4, 3, 2);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(half - 4, half + 4, 2, 1);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(half - 4, half + 4, 1, 1);
  });

  const wallPassagem = createTileCanvas(tileSize, (ctx) => {
    // Deep reddish-brown cavern cliff base
    ctx.fillStyle = '#120b09';
    ctx.fillRect(0, 0, tileSize, tileSize);

    // Jagged warm brown/terracotta granite boulders & stratified cliff layers
    drawBeveledBlock(ctx, 1, 1, tileSize - 2, 10, '#593d33', '#855f51', '#2e1e18', '#120b09');
    drawBeveledBlock(ctx, 1, 12, 14, 9, '#483028', '#6e4d41', '#241712', '#120b09');
    drawBeveledBlock(ctx, 16, 12, tileSize - 17, 9, '#52382e', '#7c584a', '#291a15', '#120b09');
    drawBeveledBlock(ctx, 1, 22, 12, tileSize - 23, '#442d25', '#68483c', '#211510', '#120b09');
    drawBeveledBlock(ctx, 14, 22, tileSize - 15, tileSize - 23, '#4f352c', '#755346', '#261813', '#120b09');

    // Craggy rock ridge highlights & vertical fractures
    ctx.fillStyle = '#a17a6b';
    ctx.fillRect(4, 2, 7, 1);
    ctx.fillRect(17, 2, 6, 1);
    ctx.fillStyle = '#120b09';
    ctx.fillRect(9, 3, 2, 7);
    ctx.fillRect(tileSize - 7, 13, 2, 6);
  });

  const wallPassagemOre = createTileCanvas(tileSize, (ctx) => {
    ctx.drawImage(wallPassagem, 0, 0);

    // Copper & iron ore veins embedded in bandit tunnel cliff
    ctx.fillStyle = '#78350f';
    ctx.fillRect(5, 4, 5, 4);
    ctx.fillRect(tileSize - 11, 15, 6, 5);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(6, 5, 3, 2);
    ctx.fillRect(tileSize - 10, 16, 4, 3);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(6, 5, 1, 1);
    ctx.fillRect(tileSize - 9, 16, 2, 1);

    // Dangling dry tunnel roots & red outlaw cloth knot
    ctx.fillStyle = '#451a03';
    ctx.fillRect(13, 2, 2, 9);
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(12, 7, 4, 2);
  });

  const pillarPassagem = createTileCanvas(tileSize, (ctx) => {
    // Dark umber floor shadow behind smuggler mine-shaft timber column
    ctx.fillStyle = '#140d0a';
    ctx.fillRect(0, 0, tileSize, tileSize);

    // Heavy stone base & top bracing crossbeam
    drawBeveledBlock(ctx, 2, tileSize - 7, tileSize - 4, 6, '#573f36', '#856556', '#291c17', '#0e0806');
    drawBeveledBlock(ctx, 1, 1, tileSize - 2, 6, '#78350f', '#b45309', '#451a03', '#0e0806');

    // Sturdy vertical oak support post with iron reinforcement bands
    drawBeveledBlock(ctx, 6, 7, tileSize - 12, tileSize - 13, '#6b2f0e', '#9a4919', '#3b1806', '#0e0806');
    ctx.fillStyle = '#92400e';
    ctx.fillRect(10, 8, 4, tileSize - 15);

    // Iron bracket straps & rivets
    ctx.fillStyle = '#334155';
    ctx.fillRect(6, 11, tileSize - 12, 3);
    ctx.fillRect(6, tileSize - 12, tileSize - 12, 3);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(7, 11, 2, 1);
    ctx.fillRect(tileSize - 9, 11, 2, 1);
    ctx.fillRect(7, tileSize - 12, 2, 1);
    ctx.fillRect(tileSize - 9, tileSize - 12, 2, 1);

    // Crimson outlaw banner / bandit lantern hook
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(tileSize * 0.5 - 3, tileSize * 0.5 - 3, 6, 7);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(tileSize * 0.5 - 2, tileSize * 0.5 - 2, 4, 4);
  });

  const createPassagemTorchFrame = (flickerOffset: number, sparkOffset: number) => {
    return createTileCanvas(tileSize, (ctx) => {
      ctx.drawImage(wallPassagem, 0, 0);

      const radGrad = ctx.createRadialGradient(tileSize * 0.5, 11, 2, tileSize * 0.5, 11, 14);
      radGrad.addColorStop(0, 'rgba(249, 115, 22, 0.45)');
      radGrad.addColorStop(0.6, 'rgba(220, 38, 38, 0.18)');
      radGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = radGrad;
      ctx.beginPath();
      ctx.arc(tileSize * 0.5, 11, 14, 0, Math.PI * 2);
      ctx.fill();

      // Iron wall lantern bracket
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(tileSize * 0.5 - 3, 7, 6, 10);
      ctx.fillStyle = '#334155';
      ctx.fillRect(tileSize * 0.5 - 3, 7, 6, 2);
      ctx.fillRect(tileSize * 0.5 - 3, 15, 6, 2);

      // Flame inside iron cage
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(tileSize * 0.5 + flickerOffset * 0.5, 11.5, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(tileSize * 0.5 + flickerOffset, 11, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(tileSize * 0.5 + flickerOffset * 0.6, 10.5, 1.1, 0, Math.PI * 2);
      ctx.fill();

      if (sparkOffset !== 0) {
        ctx.fillStyle = '#fb923c';
        ctx.fillRect(tileSize * 0.5 + sparkOffset, 5, 1, 1);
      }
    });
  };

  const wallPassagemTorchFrames = [
    createPassagemTorchFrame(0, 0),
    createPassagemTorchFrame(-0.7, -2),
    createPassagemTorchFrame(0.7, 2),
    createPassagemTorchFrame(-0.3, 1)
  ];
  const wallPassagemTorch = wallPassagemTorchFrames[0];

  // 43. CIDADELA DOS DESAFIOS (Imperial white & gold beveled marble)
  const floorDesafio = createTileCanvas(tileSize, (ctx) => {
    drawBeveledBlock(ctx, 0, 0, tileSize, tileSize, '#e2e8f0', '#ffffff', '#94a3b8', '#475569');
    drawDitherPatch(ctx, 3, 3, tileSize - 6, tileSize - 6, '#f8fafc', 2, 1);

    ctx.strokeStyle = '#ca8a04';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(3, 3, tileSize - 6, tileSize - 6);

    ctx.fillStyle = '#eab308';
    ctx.fillRect(tileSize * 0.5 - 1, 6, 2, tileSize - 12);
    ctx.fillRect(6, tileSize * 0.5 - 1, tileSize - 12, 2);

    drawBeveledBlock(ctx, tileSize * 0.5 - 3, tileSize * 0.5 - 3, 6, 6, '#fbbf24', '#fef08a', '#b45309', '#451a03');
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(tileSize * 0.5 - 1, tileSize * 0.5 - 1, 2, 2);
  });

  const wallDesafio = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, tileSize, tileSize);

    drawBeveledBlock(ctx, 1, 1, tileSize - 2, 13, '#cbd5e1', '#ffffff', '#64748b', '#1e293b');
    drawBeveledBlock(ctx, 1, 15, tileSize - 2, tileSize - 16, '#cbd5e1', '#ffffff', '#64748b', '#1e293b');

    ctx.fillStyle = '#ca8a04';
    ctx.fillRect(1, 1, tileSize - 2, 3);
    ctx.fillRect(1, tileSize - 4, tileSize - 2, 3);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(2, 1, tileSize - 4, 1);
  });

  const wallDesafioBanner = createTileCanvas(tileSize, (ctx) => {
    ctx.drawImage(wallDesafio, 0, 0);

    ctx.fillStyle = '#450a0a';
    ctx.beginPath();
    ctx.moveTo(7, 4);
    ctx.lineTo(tileSize - 7, 4);
    ctx.lineTo(tileSize - 7, 23);
    ctx.lineTo(tileSize * 0.5, 28);
    ctx.lineTo(7, 23);
    ctx.fill();

    ctx.fillStyle = '#991b1b';
    ctx.beginPath();
    ctx.moveTo(8, 5);
    ctx.lineTo(tileSize - 8, 5);
    ctx.lineTo(tileSize - 8, 22);
    ctx.lineTo(tileSize * 0.5, 27);
    ctx.lineTo(8, 22);
    ctx.fill();

    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(tileSize * 0.5 - 3, 10, 6, 8);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(tileSize * 0.5 - 3, 10, 6, 1);
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(tileSize * 0.5 - 1, 12, 2, 4);
  });

  // 43b. COLISEU DOS DESAFIOS (Arena Sand, Ceremonial Gate) & PRISAO SECRETA (Prison Cells, Bars & Traps)
  const floorArenaDesafio = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = '#b47b3a';
    ctx.fillRect(0, 0, tileSize, tileSize);
    drawDitherPatch(ctx, 0, 0, tileSize, tileSize, '#d49b54', 1, 1);
    drawDitherPatch(ctx, 2, 2, tileSize - 4, tileSize - 4, '#925b24', 2, 2);
    // Scattered battle pebbles & sand ripples
    ctx.fillStyle = '#eab676';
    ctx.fillRect(5, 8, 6, 1);
    ctx.fillRect(19, 21, 7, 1);
    ctx.fillRect(10, 27, 4, 1);
    ctx.fillStyle = '#784418';
    ctx.fillRect(8, 14, 2, 2);
    ctx.fillRect(24, 6, 2, 2);
    ctx.fillRect(14, 24, 3, 1);
  });

  const gateDesafioClosed = createTileCanvas(tileSize, (ctx) => {
    ctx.drawImage(wallDesafio, 0, 0);
    // Stone arch frame
    ctx.fillStyle = '#090d16';
    ctx.fillRect(3, 3, tileSize - 6, tileSize - 3);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(4, 4, tileSize - 8, 3);
    ctx.fillRect(4, 4, 3, tileSize - 4);
    ctx.fillRect(tileSize - 7, 4, 3, tileSize - 4);
    // Heavy wrought-iron gate bars with golden emblem
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(7, 7, tileSize - 14, tileSize - 7);
    for (let gx = 8; gx <= tileSize - 10; gx += 4) {
      ctx.fillStyle = '#64748b';
      ctx.fillRect(gx, 7, 2, tileSize - 7);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(gx, 7, 1, tileSize - 7);
    }
    ctx.fillStyle = '#475569';
    ctx.fillRect(7, 14, tileSize - 14, 3);
    ctx.fillRect(7, 24, tileSize - 14, 2);
    // Imperial golden crest lock
    drawBeveledBlock(ctx, tileSize * 0.5 - 4, 12, 8, 8, '#eab308', '#fef08a', '#a16207', '#451a03');
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(tileSize * 0.5 - 1, 15, 2, 2);
  });

  const gateDesafioOpen = createTileCanvas(tileSize, (ctx) => {
    ctx.drawImage(floorDesafio, 0, 0);
    // Dark stone pillars on left & right edge showing open archway
    drawBeveledBlock(ctx, 0, 0, 5, tileSize, '#cbd5e1', '#ffffff', '#64748b', '#1e293b');
    drawBeveledBlock(ctx, tileSize - 5, 0, 5, tileSize, '#cbd5e1', '#ffffff', '#64748b', '#1e293b');
    ctx.fillStyle = '#ca8a04';
    ctx.fillRect(0, 0, tileSize, 3);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
    ctx.fillRect(5, 3, tileSize - 10, 4);
  });

  const floorPrisonDesafio = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, tileSize, tileSize);
    const half = Math.floor(tileSize * 0.5);
    drawBeveledBlock(ctx, 1, 1, half - 1, half - 1, '#263042', '#3a475e', '#172030', '#090d16');
    drawBeveledBlock(ctx, half, 1, tileSize - half - 1, half - 1, '#1e2838', '#334155', '#131b29', '#090d16');
    drawBeveledBlock(ctx, 1, half, half - 1, tileSize - half - 1, '#1e2838', '#334155', '#131b29', '#090d16');
    drawBeveledBlock(ctx, half, half, tileSize - half - 1, tileSize - half - 1, '#263042', '#3a475e', '#172030', '#090d16');
    drawDitherPatch(ctx, 3, 3, tileSize - 6, tileSize - 6, '#141c2b', 1, 2);
    // Subtle moss & crack accents
    ctx.fillStyle = '#1e3a2f';
    ctx.fillRect(4, 24, 3, 2);
    ctx.fillRect(22, 6, 4, 2);
  });

  const wallPrisonDesafio = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = '#050810';
    ctx.fillRect(0, 0, tileSize, tileSize);
    for (let y = 0; y < tileSize; y += 11) {
      const off = (Math.floor(y / 11) % 2) * 8;
      drawBeveledBlock(ctx, 1, y + 1, 14 + off, 9, '#2b3447', '#475569', '#161e2e', '#090d16');
      if (16 + off < tileSize - 1) {
        drawBeveledBlock(ctx, 16 + off, y + 1, tileSize - 17 - off, 9, '#242d3d', '#3e4c63', '#121824', '#090d16');
      }
    }
    // Top iron trim rivets
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, tileSize, 3);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(4, 1, 2, 1);
    ctx.fillRect(15, 1, 2, 1);
    ctx.fillRect(26, 1, 2, 1);
  });

  const wallPrisonChainDesafio = createTileCanvas(tileSize, (ctx) => {
    ctx.drawImage(wallPrisonDesafio, 0, 0);
    // Iron bracket & hanging prison shackles
    ctx.fillStyle = '#090d16';
    ctx.fillRect(7, 7, tileSize - 14, 4);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(8, 8, tileSize - 16, 2);
    // Left & right hanging chains
    for (const cx of [10, tileSize - 12]) {
      for (let cy = 11; cy < 23; cy += 3) {
        ctx.fillStyle = '#090d16';
        ctx.fillRect(cx - 1, cy, 4, 3);
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(cx, cy, 2, 2);
      }
      // Shackle cuff
      ctx.fillStyle = '#475569';
      ctx.fillRect(cx - 2, 23, 6, 4);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(cx - 1, 23, 4, 1);
      ctx.fillStyle = '#090d16';
      ctx.fillRect(cx, 25, 2, 2);
    }
  });

  const prisonBarsDesafio = createTileCanvas(tileSize, (ctx) => {
    // Transparent gaps so prison stone floor shows behind iron bars
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 3, tileSize, 4);
    ctx.fillRect(0, tileSize - 6, tileSize, 4);
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, 4, tileSize, 2);
    ctx.fillRect(0, tileSize - 5, tileSize, 2);

    for (let bx = 3; bx < tileSize - 2; bx += 6) {
      ctx.fillStyle = '#090d16';
      ctx.fillRect(bx - 1, 0, 4, tileSize);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(bx, 0, 2, tileSize);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(bx, 0, 1, tileSize);
    }
  });

  const prisonGateClosedDesafio = createTileCanvas(tileSize, (ctx) => {
    ctx.drawImage(prisonBarsDesafio, 0, 0);
    // Center iron crossbar & heavy padlock
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, tileSize * 0.5 - 3, tileSize, 6);
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, tileSize * 0.5 - 2, tileSize, 4);
    drawBeveledBlock(ctx, tileSize * 0.5 - 4, tileSize * 0.5 - 4, 8, 9, '#d97706', '#fde047', '#92400e', '#451a03');
    ctx.fillStyle = '#090d16';
    ctx.fillRect(tileSize * 0.5 - 1, tileSize * 0.5 - 1, 2, 4);
  });

  const prisonGateOpenDesafio = createTileCanvas(tileSize, (ctx) => {
    // Side iron hinges indicating opened cell doorway
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, 5, tileSize);
    ctx.fillRect(tileSize - 5, 0, 5, tileSize);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(1, 0, 3, tileSize);
    ctx.fillRect(tileSize - 4, 0, 3, tileSize);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(1, 0, 1, tileSize);
    ctx.fillRect(tileSize - 4, 0, 1, tileSize);
  });

  const prisonTrapDesafio = createTileCanvas(tileSize, (ctx) => {
    ctx.drawImage(floorPrisonDesafio, 0, 0);
    // Recessed iron trap plate with metallic spike holes
    drawBeveledBlock(ctx, 5, 5, tileSize - 10, tileSize - 10, '#334155', '#475569', '#1e293b', '#090d16');
    const pts = [
      [9, 9],
      [tileSize - 11, 9],
      [9, tileSize - 11],
      [tileSize - 11, tileSize - 11],
      [tileSize * 0.5 - 1, tileSize * 0.5 - 1],
    ];
    for (const [sx, sy] of pts) {
      ctx.fillStyle = '#090d16';
      ctx.fillRect(sx - 1, sy - 1, 5, 5);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(sx, sy, 3, 3);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(sx + 1, sy, 1, 2);
    }
  });

  const prisonTrapDisarmedDesafio = createTileCanvas(tileSize, (ctx) => {
    ctx.drawImage(floorPrisonDesafio, 0, 0);
    // Flat disarmed plate with safe brass pin
    drawBeveledBlock(ctx, 6, 6, tileSize - 12, tileSize - 12, '#1e293b', '#334155', '#0f172a', '#090d16');
    ctx.fillStyle = '#a16207';
    ctx.fillRect(tileSize * 0.5 - 2, tileSize * 0.5 - 2, 4, 4);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(tileSize * 0.5 - 1, tileSize * 0.5 - 1, 2, 2);
  });

  // 44. SANTUARIO DA TERRA (Ancient granite crypt with roots & emerald crystals)
  const floorTerra = createTileCanvas(tileSize, (ctx) => {
    drawBeveledBlock(ctx, 0, 0, tileSize, tileSize, '#3b3733', '#57534e', '#1c1917', '#090d16');
    drawDitherPatch(ctx, 3, 3, tileSize - 6, tileSize - 6, '#292524', 1, 1);

    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, tileSize * 0.3);
    ctx.lineTo(tileSize * 0.45, tileSize * 0.5);
    ctx.lineTo(tileSize, tileSize * 0.8);
    ctx.stroke();

    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, tileSize * 0.3);
    ctx.lineTo(tileSize * 0.45, tileSize * 0.5);
    ctx.lineTo(tileSize, tileSize * 0.8);
    ctx.stroke();

    ctx.fillStyle = '#15803d';
    ctx.fillRect(3, 3, 8, 5);
    ctx.fillRect(tileSize - 12, tileSize - 10, 9, 6);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(4, 3, 4, 2);

    ctx.fillStyle = '#052e16';
    ctx.fillRect(tileSize * 0.5 - 3, tileSize * 0.5 - 3, 5, 5);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(tileSize * 0.5 - 2, tileSize * 0.5 - 2, 3, 3);
    ctx.fillStyle = '#bbf7d0';
    ctx.fillRect(tileSize * 0.5 - 2, tileSize * 0.5 - 2, 1, 1);
  });

  const wallTerra = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = '#0c0a09';
    ctx.fillRect(0, 0, tileSize, tileSize);
    const half = Math.floor(tileSize * 0.5);
    drawBeveledBlock(ctx, 1, 1, half - 1, half - 1, '#57534e', '#78716c', '#292524', '#090d16');
    drawBeveledBlock(ctx, half, 1, tileSize - half - 1, half - 1, '#44403c', '#78716c', '#292524', '#090d16');
    drawBeveledBlock(ctx, 1, half, half - 1, tileSize - half - 1, '#44403c', '#78716c', '#292524', '#090d16');
    drawBeveledBlock(ctx, half, half, tileSize - half - 1, tileSize - half - 1, '#57534e', '#78716c', '#292524', '#090d16');

    ctx.fillStyle = '#15803d';
    ctx.fillRect(3, 3, 5, 3);
    ctx.fillRect(tileSize - 9, tileSize - 7, 6, 4);
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(3, 3, 3, 1);
  });

  const wallTerraCrystal = createTileCanvas(tileSize, (ctx) => {
    ctx.drawImage(wallTerra, 0, 0);

    ctx.strokeStyle = '#291001';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.lineTo(14, tileSize);
    ctx.moveTo(tileSize - 6, 0);
    ctx.lineTo(tileSize - 12, tileSize);
    ctx.stroke();

    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.lineTo(14, tileSize);
    ctx.moveTo(tileSize - 6, 0);
    ctx.lineTo(tileSize - 12, tileSize);
    ctx.stroke();

    // Glowing emerald crystal cluster with dark rim & specular facet
    ctx.fillStyle = '#052e16';
    ctx.beginPath();
    ctx.moveTo(tileSize * 0.5, 6.5);
    ctx.lineTo(tileSize * 0.5 + 5.5, 13);
    ctx.lineTo(tileSize * 0.5, 19.5);
    ctx.lineTo(tileSize * 0.5 - 5.5, 13);
    ctx.fill();

    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.moveTo(tileSize * 0.5, 8);
    ctx.lineTo(tileSize * 0.5 + 4, 13);
    ctx.lineTo(tileSize * 0.5, 18);
    ctx.lineTo(tileSize * 0.5 - 4, 13);
    ctx.fill();

    ctx.fillStyle = '#a7f3d0';
    ctx.fillRect(tileSize * 0.5 - 2, 10, 2, 4);
  });

  const pillarTerra = createTileCanvas(tileSize, (ctx) => {
    // Deep recessed crypt shadow behind the carved earth-temple monolith
    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, 0, tileSize, tileSize);

    // Carved stone base plinth
    drawBeveledBlock(ctx, 2, tileSize - 7, tileSize - 4, 6, '#57534e', '#78716c', '#292524', '#090d16');
    // Carved stone capital top
    drawBeveledBlock(ctx, 2, 1, tileSize - 4, 6, '#57534e', '#a8a29e', '#292524', '#090d16');

    // Central cylindrical/octagonal carved column shaft
    drawBeveledBlock(ctx, 5, 7, tileSize - 10, tileSize - 14, '#44403c', '#78716c', '#1c1917', '#090d16');
    ctx.fillStyle = '#57534e';
    ctx.fillRect(9, 8, tileSize - 18, tileSize - 16);
    ctx.fillStyle = '#78716c';
    ctx.fillRect(10, 8, 3, tileSize - 16);

    // Fluting grooves & ancient creeping moss
    ctx.fillStyle = '#292524';
    ctx.fillRect(8, 8, 1, tileSize - 16);
    ctx.fillRect(tileSize - 9, 8, 1, tileSize - 16);

    ctx.fillStyle = '#15803d';
    ctx.fillRect(3, 2, 6, 3);
    ctx.fillRect(tileSize - 10, tileSize - 7, 7, 4);
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(4, 2, 3, 1);

    // Glowing amber earth rune inlaid at column center
    ctx.fillStyle = '#78350f';
    ctx.fillRect(tileSize * 0.5 - 3, tileSize * 0.5 - 4, 6, 8);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(tileSize * 0.5 - 2, tileSize * 0.5 - 3, 4, 6);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(tileSize * 0.5 - 1, tileSize * 0.5 - 2, 2, 3);
  });

  // 45. MONTE GULG / VULCAO DE FOGO (Crisp dark volcanic basalt floor vs rugged obsidian cliffs & magma veins)
  const floorFogo = createTileCanvas(tileSize, (ctx) => {
    // Deep charcoal volcanic slate base with crisp border separation
    ctx.fillStyle = '#0c0a09';
    ctx.fillRect(0, 0, tileSize, tileSize);

    // 2x2 dark basalt flagstones with clear bevels & calm walkable center
    const half = Math.floor(tileSize * 0.5);
    drawBeveledBlock(ctx, 1, 1, half - 1, half - 1, '#312c2b', '#4b4340', '#1c1918', '#09090b');
    drawBeveledBlock(ctx, half, 1, tileSize - half - 1, half - 1, '#292524', '#443d3a', '#171413', '#09090b');
    drawBeveledBlock(ctx, 1, half, half - 1, tileSize - half - 1, '#292524', '#443d3a', '#171413', '#09090b');
    drawBeveledBlock(ctx, half, half, tileSize - half - 1, tileSize - half - 1, '#312c2b', '#4b4340', '#1c1918', '#09090b');

    // Subtle volcanic ash dithering (kept low-contrast so floor stays unmistakably walkable)
    drawDitherPatch(ctx, 4, 4, tileSize - 8, tileSize - 8, '#1f1c1b', 1, 1);

    // Hairline dark stone fracture (non-glowing)
    ctx.fillStyle = '#141110';
    ctx.fillRect(7, 8, 5, 1);
    ctx.fillRect(11, 9, 3, 1);
    ctx.fillRect(tileSize - 11, tileSize - 8, 4, 1);

    // Tiny subtle warm ember specks strictly at outer stone seams
    ctx.fillStyle = '#9a3412';
    ctx.fillRect(4, tileSize - 5, 2, 2);
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(4, tileSize - 5, 1, 1);
    ctx.fillStyle = '#7c2d12';
    ctx.fillRect(tileSize - 6, 4, 2, 2);
  });

  const wallFogo = createTileCanvas(tileSize, (ctx) => {
    // Deep volcanic obsidian recess
    ctx.fillStyle = '#070404';
    ctx.fillRect(0, 0, tileSize, tileSize);

    // Rugged tiered volcanic rock cliff blocks (warm rust-obsidian palette distinct from cool slate floor)
    drawBeveledBlock(ctx, 1, 1, tileSize - 2, 11, '#5c2d20', '#8c4430', '#2b130e', '#070404');
    drawBeveledBlock(ctx, 1, 13, Math.floor(tileSize * 0.55) - 1, 10, '#472118', '#703526', '#210e0a', '#070404');
    drawBeveledBlock(ctx, Math.floor(tileSize * 0.55) + 1, 13, tileSize - Math.floor(tileSize * 0.55) - 2, 10, '#3d1c15', '#683022', '#1c0b08', '#070404');
    drawBeveledBlock(ctx, 1, 24, tileSize - 2, tileSize - 25, '#331712', '#57271c', '#140806', '#070404');

    // Craggy obsidian ridge highlights along top lip
    ctx.fillStyle = '#a14f38';
    ctx.fillRect(3, 2, 7, 2);
    ctx.fillRect(15, 2, 9, 2);
    ctx.fillStyle = '#1a0b09';
    ctx.fillRect(11, 2, 2, 8);
    ctx.fillRect(tileSize - 8, 14, 2, 7);
  });

  const wallFogoFissure = createTileCanvas(tileSize, (ctx) => {
    ctx.drawImage(wallFogo, 0, 0);

    // Dark scorched border around magma vein
    ctx.strokeStyle = '#450a0a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(tileSize * 0.52, 2);
    ctx.lineTo(tileSize * 0.40, tileSize * 0.38);
    ctx.lineTo(tileSize * 0.60, tileSize * 0.68);
    ctx.lineTo(tileSize * 0.48, tileSize - 1);
    ctx.stroke();

    // Glowing magma fissure core
    ctx.strokeStyle = '#ea580c';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Molten seep at base
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(tileSize * 0.48 - 4, tileSize - 4, 8, 4);
    ctx.fillStyle = '#fb923c';
    ctx.fillRect(tileSize * 0.48 - 2, tileSize - 3, 4, 3);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(tileSize * 0.48 - 1, tileSize - 2, 2, 2);
  });

  const pillarFogo = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, 0, tileSize, tileSize);

    // Scorched dark basalt floor corners around spire base
    ctx.fillStyle = '#292524';
    ctx.fillRect(1, 1, tileSize - 2, tileSize - 2);
    ctx.fillStyle = '#171413';
    ctx.fillRect(3, 3, tileSize - 6, tileSize - 6);

    // Glowing magma ember ring at base of pillar
    ctx.fillStyle = '#9a3412';
    ctx.beginPath();
    ctx.ellipse(tileSize * 0.5, tileSize - 6, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.ellipse(tileSize * 0.5, tileSize - 6, 9, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    // Jagged obsidian monolith spire
    ctx.fillStyle = '#09050a';
    ctx.beginPath();
    ctx.moveTo(tileSize * 0.5, 2);
    ctx.lineTo(tileSize - 6, 12);
    ctx.lineTo(tileSize - 5, tileSize - 6);
    ctx.lineTo(5, tileSize - 6);
    ctx.lineTo(6, 12);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#2a1622';
    ctx.beginPath();
    ctx.moveTo(tileSize * 0.5, 4);
    ctx.lineTo(tileSize - 8, 13);
    ctx.lineTo(tileSize - 7, tileSize - 7);
    ctx.lineTo(7, tileSize - 7);
    ctx.lineTo(8, 13);
    ctx.closePath();
    ctx.fill();

    // Specular crimson-obsidian left facet
    ctx.fillStyle = '#5c2838';
    ctx.beginPath();
    ctx.moveTo(tileSize * 0.5, 4);
    ctx.lineTo(tileSize * 0.5, tileSize - 7);
    ctx.lineTo(7, tileSize - 7);
    ctx.lineTo(8, 13);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#9d435a';
    ctx.fillRect(9, 12, 2, tileSize - 20);

    // Glowing fiery rune core in obsidian spire
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(tileSize * 0.5 - 2, tileSize * 0.5 - 2, 4, 6);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(tileSize * 0.5 - 1, tileSize * 0.5 - 1, 2, 3);
  });

  // 46. SANTUARIO SUBMERSO (Deep Abyssal Monument Stone + Moss & Caustics)
  const floorAgua = createTileCanvas(tileSize, (ctx) => {
    drawBeveledBlock(ctx, 0, 0, tileSize, tileSize, '#083344', '#0e7490', '#021e24', '#01161a');
    drawDitherPatch(ctx, 2, 2, tileSize - 4, tileSize - 4, '#062633', 2, 1);

    // Carved stone concentric water ripple reliefs
    ctx.strokeStyle = '#155e75';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(tileSize * 0.5, tileSize * 0.5, 9, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(tileSize * 0.5, tileSize * 0.5, 4, 0, Math.PI * 2);
    ctx.stroke();

    // Luminescent sea moss clusters
    ctx.fillStyle = '#0d9488';
    ctx.fillRect(4, 4, 4, 3);
    ctx.fillStyle = '#2dd4bf';
    ctx.fillRect(5, 5, 2, 1);

    ctx.fillStyle = '#14b8a6';
    ctx.fillRect(tileSize - 8, tileSize - 8, 4, 4);
    ctx.fillStyle = '#5eead4';
    ctx.fillRect(tileSize - 7, tileSize - 7, 2, 2);

    // Caustic light glints
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(tileSize * 0.5 - 1, 3, 2, 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(tileSize * 0.5, 3, 1, 1);
  });

  const wallAgua = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = '#01161a';
    ctx.fillRect(0, 0, tileSize, tileSize);

    drawBeveledBlock(ctx, 1, 1, 14, 12, '#083344', '#0e7490', '#021e24', '#01161a');
    drawBeveledBlock(ctx, 16, 1, tileSize - 17, 12, '#062633', '#0e7490', '#021e24', '#01161a');
    drawBeveledBlock(ctx, 1, 14, 10, tileSize - 15, '#062633', '#0e7490', '#021e24', '#01161a');
    drawBeveledBlock(ctx, 12, 14, tileSize - 13, tileSize - 15, '#083344', '#0e7490', '#021e24', '#01161a');

    // Carved bas-relief wave rune on wall block
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(6, 7);
    ctx.lineTo(10, 5);
    ctx.lineTo(14, 7);
    ctx.stroke();

    ctx.fillStyle = '#14b8a6';
    ctx.fillRect(tileSize - 6, tileSize - 7, 3, 4);
  });

  const wallAguaCoral = createTileCanvas(tileSize, (ctx) => {
    ctx.drawImage(wallAgua, 0, 0);

    // Bioluminescent coral formations
    ctx.fillStyle = '#0891b2';
    ctx.fillRect(4, tileSize - 10, 6, 8);
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(5, tileSize - 9, 4, 5);
    ctx.fillStyle = '#67e8f9';
    ctx.fillRect(6, tileSize - 8, 2, 2);

    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(tileSize - 10, 4, 5, 5);
    ctx.fillStyle = '#fda4af';
    ctx.fillRect(tileSize - 9, 5, 3, 3);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(tileSize - 8, 6, 1, 1);
  });

  const pillarAgua = createTileCanvas(tileSize, (ctx) => {
    // Deep abyssal recess behind carved sea-stone monolith
    ctx.fillStyle = '#01161a';
    ctx.fillRect(0, 0, tileSize, tileSize);

    // Stepped ocean-stone base plinth & carved capital crown
    drawBeveledBlock(ctx, 2, tileSize - 7, tileSize - 4, 6, '#0e7490', '#22d3ee', '#083344', '#01161a');
    drawBeveledBlock(ctx, 2, 1, tileSize - 4, 6, '#0e7490', '#67e8f9', '#083344', '#01161a');

    // Teal-gold trim band under capital
    ctx.fillStyle = '#155e75';
    ctx.fillRect(4, 6, tileSize - 8, 2);
    ctx.fillStyle = '#2dd4bf';
    ctx.fillRect(6, 6, tileSize - 12, 1);

    // Fluted sea-stone cylindrical shaft
    drawBeveledBlock(ctx, 5, 8, tileSize - 10, tileSize - 15, '#083344', '#0e7490', '#021e24', '#01161a');
    ctx.fillStyle = '#0e7490';
    ctx.fillRect(9, 9, tileSize - 18, tileSize - 17);
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(10, 9, 2, tileSize - 17);

    // Vertical fluting grooves & luminous sea moss
    ctx.fillStyle = '#021e24';
    ctx.fillRect(8, 9, 1, tileSize - 17);
    ctx.fillRect(tileSize - 9, 9, 1, tileSize - 17);

    ctx.fillStyle = '#0d9488';
    ctx.fillRect(3, 2, 5, 3);
    ctx.fillRect(tileSize - 9, tileSize - 7, 6, 4);
    ctx.fillStyle = '#5eead4';
    ctx.fillRect(4, 2, 3, 1);

    // Glowing aqua pearl rune inlaid in column core
    ctx.fillStyle = '#083344';
    ctx.fillRect(tileSize * 0.5 - 3, tileSize * 0.5 - 4, 6, 8);
    ctx.fillStyle = '#06b6d4';
    ctx.fillRect(tileSize * 0.5 - 2, tileSize * 0.5 - 3, 4, 6);
    ctx.fillStyle = '#cffafe';
    ctx.fillRect(tileSize * 0.5 - 1, tileSize * 0.5 - 2, 2, 3);
  });

  // 47. TORRE DA MIRAGEM (16-bit Celestial Slate-Alabaster Temple Masonry & Gilded Wind Trim)
  const floorAr = createTileCanvas(tileSize, (ctx) => {
    // Grounded slate-indigo mortar base so flagstones pop calmly without glare
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, tileSize, tileSize);

    const half = Math.floor(tileSize * 0.5);
    drawBeveledBlock(ctx, 1, 1, half - 1, half - 1, '#c2cedd', '#e2e8f0', '#64748b', '#1e293b');
    drawBeveledBlock(ctx, half, 1, tileSize - half - 1, half - 1, '#b2c0d2', '#dce4ef', '#5b6c84', '#1e293b');
    drawBeveledBlock(ctx, 1, half, half - 1, tileSize - half - 1, '#b2c0d2', '#dce4ef', '#5b6c84', '#1e293b');
    drawBeveledBlock(ctx, half, half, tileSize - half - 1, tileSize - half - 1, '#c2cedd', '#e2e8f0', '#64748b', '#1e293b');

    // Subtle weathered marble Bayer grain
    drawDitherPatch(ctx, 3, 3, tileSize - 6, tileSize - 6, '#a5b5c9', 1, 1);

    // Recessed cerulean wind-cross inlay at central mortar intersection
    ctx.fillStyle = '#334155';
    ctx.fillRect(half - 3, half - 3, 6, 6);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(half - 2, half - 2, 4, 4);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(half - 1, half - 1, 2, 2);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(half - 1, half - 1, 1, 1);
  });

  const wallAr = createTileCanvas(tileSize, (ctx) => {
    // Full edge-to-edge celestial citadel masonry (zero side gaps)
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, tileSize, tileSize);

    // Top sculpted marble cornice & antique gold wind-frieze band
    drawBeveledBlock(ctx, 0, 0, tileSize, 6, '#e2e8f0', '#ffffff', '#64748b', '#0f172a');
    ctx.fillStyle = '#92400e';
    ctx.fillRect(0, 6, tileSize, 3);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(0, 6, tileSize, 2);
    ctx.fillStyle = '#fde047';
    for (let gx = 2; gx < tileSize; gx += 6) {
      ctx.fillRect(gx, 6, 3, 1);
    }

    // Staggered carved alabaster-slate ashlar blocks
    const midY = 9;
    const row1H = 11;
    const row2Y = midY + row1H;
    const row2H = tileSize - row2Y;
    const split1 = Math.floor(tileSize * 0.52);
    const split2 = Math.floor(tileSize * 0.34);

    drawBeveledBlock(ctx, 0, midY, split1, row1H, '#cbd5e1', '#f1f5f9', '#475569', '#0f172a');
    drawBeveledBlock(ctx, split1, midY, tileSize - split1, row1H, '#b8c5d6', '#e2e8f0', '#475569', '#0f172a');

    drawBeveledBlock(ctx, 0, row2Y, split2, row2H, '#b8c5d6', '#e2e8f0', '#334155', '#0f172a');
    drawBeveledBlock(ctx, split2, row2Y, tileSize - split2, row2H, '#cbd5e1', '#f1f5f9', '#334155', '#0f172a');

    // Subtle fluted stone grooves & bottom shadow lip
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(5, midY + 3, 1, row1H - 5);
    ctx.fillRect(split1 + 6, midY + 3, 1, row1H - 5);
    ctx.fillRect(split2 + 7, row2Y + 3, 1, row2H - 5);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, tileSize - 1, tileSize, 1);
  });

  const wallArGlyph = createTileCanvas(tileSize, (ctx) => {
    ctx.drawImage(wallAr, 0, 0);

    const cx = Math.floor(tileSize * 0.5);
    const cy = Math.floor(tileSize * 0.62);

    // Carved bronze & sapphire Wind Crest Medallion
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(cx, cy, 6.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.arc(cx, cy, 5.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fde047';
    ctx.fillRect(cx - 5, cy - 1, 2, 2);
    ctx.fillRect(cx + 3, cy - 1, 2, 2);
    ctx.fillRect(cx - 1, cy - 5, 2, 2);
    ctx.fillRect(cx - 1, cy + 3, 2, 2);

    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.arc(cx, cy, 3.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(cx - 2, cy - 2, 4, 4);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(cx - 1, cy - 1, 2, 2);
  });

  // 48. TEMPLO DO CAOS (Cohesive 16-bit Twilight-Amethyst Flagstones, Obsidian Citadel Walls & Astral Gold Trim)
  const floorFinal = createTileCanvas(tileSize, (ctx) => {
    // Calm dark slate-indigo mortar base so walkable flagstones read cleanly without barrier confusion
    ctx.fillStyle = '#1b1429';
    ctx.fillRect(0, 0, tileSize, tileSize);

    const half = Math.floor(tileSize * 0.5);
    drawBeveledBlock(ctx, 1, 1, half - 1, half - 1, '#3b2e54', '#524273', '#271e3a', '#150f22');
    drawBeveledBlock(ctx, half, 1, tileSize - half - 1, half - 1, '#34284b', '#4a3b69', '#221a33', '#150f22');
    drawBeveledBlock(ctx, 1, half, half - 1, tileSize - half - 1, '#34284b', '#4a3b69', '#221a33', '#150f22');
    drawBeveledBlock(ctx, half, half, tileSize - half - 1, tileSize - half - 1, '#3b2e54', '#524273', '#271e3a', '#150f22');

    // Subtle weathered slate Bayer grain
    drawDitherPatch(ctx, 3, 3, tileSize - 6, tileSize - 6, '#302446', 1, 1);

    // Quiet inlaid astral bronze-violet medallion at center mortar cross
    ctx.fillStyle = '#241a36';
    ctx.fillRect(half - 2, half - 2, 4, 4);
    ctx.fillStyle = '#7c3aed';
    ctx.fillRect(half - 1, half - 1, 2, 2);
  });

  // Royal Crimson-Plum Ceremonial Dais & Carpet Runner (D) for Chaos Temple
  const floorCarpetFinal = createTileCanvas(tileSize, (ctx) => {
    ctx.drawImage(floorFinal, 0, 0);
    // Recessed gilded bronze frame + deep royal crimson-plum stone inlay
    drawBeveledBlock(ctx, 2, 2, tileSize - 4, tileSize - 4, '#5e1d4a', '#8c2f6f', '#380f2c', '#180714');
    ctx.strokeStyle = '#ca8a04';
    ctx.lineWidth = 1;
    ctx.strokeRect(4.5, 4.5, tileSize - 9, tileSize - 9);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(5, 5, tileSize - 10, 1);
    // Subtle diamond weave at center
    const mid = Math.floor(tileSize * 0.5);
    ctx.fillStyle = '#a16207';
    ctx.fillRect(mid - 2, mid - 2, 4, 4);
    ctx.fillStyle = '#eab308';
    ctx.fillRect(mid - 1, mid - 1, 2, 2);
  });

  const wallFinal = createTileCanvas(tileSize, (ctx) => {
    // Full edge-to-edge 2.5D Dark Obsidian Citadel Wall (strong value contrast vs walkable floorFinal)
    ctx.fillStyle = '#07040d';
    ctx.fillRect(0, 0, tileSize, tileSize);

    // Top sculpted obsidian cornice & burnished antique gold frieze
    drawBeveledBlock(ctx, 0, 0, tileSize, 6, '#281c3d', '#6d5599', '#140c21', '#07040d');
    ctx.fillStyle = '#78350f';
    ctx.fillRect(0, 6, tileSize, 3);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(0, 6, tileSize, 2);
    ctx.fillStyle = '#facc15';
    for (let gx = 2; gx < tileSize; gx += 6) {
      ctx.fillRect(gx, 6, 3, 1);
    }

    // Staggered dark obsidian ashlar blocks on vertical wall face
    const midY = 9;
    const row1H = 11;
    const row2Y = midY + row1H;
    const row2H = tileSize - row2Y;
    const split1 = Math.floor(tileSize * 0.52);
    const split2 = Math.floor(tileSize * 0.34);

    drawBeveledBlock(ctx, 0, midY, split1, row1H, '#191026', '#33234d', '#0d0716', '#06030a');
    drawBeveledBlock(ctx, split1, midY, tileSize - split1, row1H, '#140c20', '#2d1e45', '#0b0512', '#06030a');

    drawBeveledBlock(ctx, 0, row2Y, split2, row2H, '#140c20', '#2d1e45', '#0b0512', '#06030a');
    drawBeveledBlock(ctx, split2, row2Y, tileSize - split2, row2H, '#191026', '#33234d', '#0d0716', '#06030a');

    // Vertical chiseled masonry seams & bottom base shadow lip
    ctx.fillStyle = '#251938';
    ctx.fillRect(5, midY + 3, 1, row1H - 5);
    ctx.fillRect(split1 + 6, midY + 3, 1, row1H - 5);
    ctx.fillRect(split2 + 7, row2Y + 3, 1, row2H - 5);
    ctx.fillStyle = '#050208';
    ctx.fillRect(0, tileSize - 1, tileSize, 1);
  });

  // Carved Gilded-Ruby Chaos Crest Medallion Wall (replaces skull circle on wallFinal)
  const wallFinalSkull = createTileCanvas(tileSize, (ctx) => {
    ctx.drawImage(wallFinal, 0, 0);
    const cx = Math.floor(tileSize * 0.5);
    const cy = Math.floor(tileSize * 0.62);

    ctx.fillStyle = '#07040d';
    ctx.beginPath();
    ctx.arc(cx, cy, 6.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.arc(cx, cy, 5.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#facc15';
    ctx.fillRect(cx - 5, cy - 1, 2, 2);
    ctx.fillRect(cx + 3, cy - 1, 2, 2);
    ctx.fillRect(cx - 1, cy - 5, 2, 2);
    ctx.fillRect(cx - 1, cy + 3, 2, 2);

    ctx.fillStyle = '#991b1b';
    ctx.beginPath();
    ctx.arc(cx, cy, 3.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ef4444';
    ctx.fillRect(cx - 2, cy - 2, 4, 4);
    ctx.fillStyle = '#fecaca';
    ctx.fillRect(cx - 1, cy - 1, 2, 2);
  });

  // Transparent-backed Carved Obsidian & Gold Chaos Pillar (M) drawn over floorFinal
  const pillarFinal = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(7, 4, 13, 0.55)';
    ctx.beginPath();
    ctx.ellipse(tileSize * 0.5, tileSize - 4, 12, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    drawBeveledBlock(ctx, 3, tileSize - 8, tileSize - 6, 6, '#231736', '#523c78', '#10091c', '#06030a');
    drawBeveledBlock(ctx, 3, 1, tileSize - 6, 6, '#2b1c42', '#6d5599', '#140c21', '#06030a');

    ctx.fillStyle = '#78350f';
    ctx.fillRect(5, 6, tileSize - 10, 2);
    ctx.fillRect(5, tileSize - 10, tileSize - 10, 2);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(6, 6, tileSize - 12, 1);
    ctx.fillRect(6, tileSize - 10, tileSize - 12, 1);

    drawBeveledBlock(ctx, 6, 8, tileSize - 12, tileSize - 17, '#1d132e', '#463266', '#0e0818', '#06030a');
    ctx.fillStyle = '#33234d';
    ctx.fillRect(8, 9, 4, tileSize - 19);
    ctx.fillStyle = '#6d5599';
    ctx.fillRect(9, 9, 2, tileSize - 19);
    ctx.fillStyle = '#0e0818';
    ctx.fillRect(tileSize - 10, 9, 3, tileSize - 19);
    ctx.fillRect(12, 9, 1, tileSize - 19);
    ctx.fillRect(tileSize - 13, 9, 1, tileSize - 19);

    const cx = Math.floor(tileSize * 0.5);
    const cy = Math.floor(tileSize * 0.5);
    ctx.fillStyle = '#07040d';
    ctx.fillRect(cx - 3, cy - 4, 6, 8);
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(cx - 2, cy - 3, 4, 6);
    ctx.fillStyle = '#e879f9';
    ctx.fillRect(cx - 1, cy - 2, 2, 4);
    ctx.fillStyle = '#fae8ff';
    ctx.fillRect(cx - 1, cy - 2, 1, 2);
  });

  // Obsidian & Gold Chaos Elemental Seal Gates (G)
  const gateFinalClosed = createTileCanvas(tileSize, (ctx) => {
    ctx.drawImage(wallFinal, 0, 0);
    ctx.fillStyle = '#07040d';
    ctx.fillRect(3, 3, tileSize - 6, tileSize - 3);
    ctx.fillStyle = '#524273';
    ctx.fillRect(4, 4, tileSize - 8, 3);
    ctx.fillRect(4, 4, 3, tileSize - 4);
    ctx.fillRect(tileSize - 7, 4, 3, tileSize - 4);
    ctx.fillStyle = '#140c21';
    ctx.fillRect(7, 7, tileSize - 14, tileSize - 7);
    for (let gx = 8; gx <= tileSize - 10; gx += 4) {
      ctx.fillStyle = '#4c3a69';
      ctx.fillRect(gx, 7, 2, tileSize - 7);
      ctx.fillStyle = '#a78bfa';
      ctx.fillRect(gx, 7, 1, tileSize - 7);
    }
    ctx.fillStyle = '#78350f';
    ctx.fillRect(7, 14, tileSize - 14, 3);
    ctx.fillRect(7, 24, tileSize - 14, 2);
    drawBeveledBlock(ctx, tileSize * 0.5 - 4, 12, 8, 8, '#b45309', '#fef08a', '#78350f', '#451a03');
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(tileSize * 0.5 - 1, 15, 2, 2);
  });

  const gateFinalOpen = createTileCanvas(tileSize, (ctx) => {
    ctx.drawImage(floorFinal, 0, 0);
    drawBeveledBlock(ctx, 0, 0, 5, tileSize, '#281c3d', '#6d5599', '#140c21', '#07040d');
    drawBeveledBlock(ctx, tileSize - 5, 0, 5, tileSize, '#281c3d', '#6d5599', '#140c21', '#07040d');
    ctx.fillStyle = '#b45309';
    ctx.fillRect(0, 0, tileSize, 3);
    ctx.fillStyle = 'rgba(7, 4, 13, 0.45)';
    ctx.fillRect(5, 3, tileSize - 10, 4);
  });

  // Animated Gothic Chaos Flame Brazier (L) drawn over floorFinal
  const brazierFinalFrames = [0, 1, 2, 3].map((f) =>
    createTileCanvas(tileSize, (ctx) => {
      const cx = Math.floor(tileSize * 0.5);
      const sway = f === 1 ? -1 : f === 3 ? 1 : 0;
      const glow = ctx.createRadialGradient(cx, 12, 2, cx, 12, 14);
      glow.addColorStop(0, 'rgba(232, 121, 249, 0.36)');
      glow.addColorStop(0.6, 'rgba(245, 158, 11, 0.16)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, 12, 14, 0, Math.PI * 2);
      ctx.fill();

      // Obsidian & gold tripod pedestal + basin
      drawBeveledBlock(ctx, cx - 5, tileSize - 8, 10, 5, '#281c3d', '#524273', '#140c21', '#07040d');
      drawBeveledBlock(ctx, cx - 3, 18, 6, 7, '#1d132e', '#463266', '#0e0818', '#07040d');
      drawBeveledBlock(ctx, cx - 6, 14, 12, 5, '#b45309', '#fde047', '#78350f', '#07040d');

      // Animated astral violet-crimson flame
      ctx.fillStyle = '#9333ea';
      ctx.beginPath();
      ctx.moveTo(cx - 4, 14);
      ctx.lineTo(cx + sway, 4);
      ctx.lineTo(cx + 4, 14);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.moveTo(cx - 2.5, 14);
      ctx.lineTo(cx + sway * 0.5, 7);
      ctx.lineTo(cx + 2.5, 14);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#fef9c3';
      ctx.fillRect(cx - 1, 10, 2, 3);
    })
  );

  // 49. HAZARD TILES (Animated 3-frame magma + volcanic stone-over-lava bridges + 16-bit depth)
  const lavaFrames = [0, 1, 2].map((f) =>
    createTileCanvas(tileSize, (ctx) => {
      const shift = f * 4;
      ctx.fillStyle = '#7c1d0a';
      ctx.fillRect(0, 0, tileSize, tileSize);
      drawDitherPatch(ctx, 0, 0, tileSize, tileSize, '#9a2b0d', 2, 1);

      // Swirling molten magma rivers
      ctx.fillStyle = '#ea580c';
      ctx.beginPath();
      ctx.ellipse((tileSize * 0.35 + shift) % tileSize, tileSize * 0.35, 11, 6, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse((tileSize * 0.75 + shift) % tileSize, tileSize * 0.75, 10, 5, -0.25, 0, Math.PI * 2);
      ctx.fill();

      // Glowing yellow-orange bubbling cores
      ctx.fillStyle = '#f97316';
      ctx.fillRect((4 + shift) % (tileSize - 8), 5, 9, 4);
      ctx.fillRect((14 + shift) % (tileSize - 8), tileSize - 11, 10, 4);

      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc((tileSize * 0.35 + shift) % tileSize, tileSize * 0.35, 4.5, 0, Math.PI * 2);
      ctx.arc((tileSize * 0.75 + shift) % tileSize, tileSize * 0.75, 3.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fef9c3';
      ctx.fillRect(((tileSize * 0.35 + shift) % tileSize) - 1, tileSize * 0.35 - 1, 2, 2);
      ctx.fillRect(((tileSize * 0.75 + shift) % tileSize) - 1, tileSize * 0.75 - 1, 2, 2);

      // Cooled floating dark volcanic scoria flecks
      ctx.fillStyle = '#29120c';
      ctx.fillRect((9 + f * 3) % (tileSize - 4), 15, 4, 2);
      ctx.fillRect((22 + f * 2) % (tileSize - 4), 10, 3, 2);
      ctx.fillRect((6 + f * 5) % (tileSize - 4), tileSize - 6, 5, 2);
    })
  );
  const lavaFloor = lavaFrames[0];

  // Volcanic Basalt & Iron Bridges suspended over molten lava
  const bridgeFogoH = createTileCanvas(tileSize, (ctx) => {
    ctx.drawImage(lavaFloor, 0, 0);

    const deckY = Math.floor(tileSize * 0.14);
    const deckH = Math.floor(tileSize * 0.72);

    // Shadow & molten rim reflection along bridge edges
    ctx.fillStyle = '#450a0a';
    ctx.fillRect(0, deckY - 2, tileSize, deckH + 4);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(0, deckY - 1, tileSize, 1);
    ctx.fillRect(0, deckY + deckH, tileSize, 1);

    // Dark iron-rimmed basalt stone slabs
    ctx.fillStyle = '#0c0a09';
    ctx.fillRect(0, deckY, tileSize, deckH);
    const slabW = Math.floor(tileSize / 3);
    for (let i = 0; i < 3; i++) {
      const sx = i * slabW;
      const w = i === 2 ? tileSize - sx : slabW;
      drawBeveledBlock(ctx, sx + 1, deckY + 2, w - 2, deckH - 4, '#44403c', '#78716c', '#1c1917', '#09090b');
      // Iron rivets
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(sx + 2, deckY + 4, 2, 2);
      ctx.fillRect(sx + 2, deckY + deckH - 6, 2, 2);
    }
    // Top & bottom basalt guardrails
    ctx.fillStyle = '#292524';
    ctx.fillRect(0, deckY, tileSize, 2);
    ctx.fillRect(0, deckY + deckH - 2, tileSize, 2);
    ctx.fillStyle = '#a8a29e';
    ctx.fillRect(0, deckY, tileSize, 1);
  });

  const bridgeFogoV = createTileCanvas(tileSize, (ctx) => {
    ctx.drawImage(lavaFloor, 0, 0);

    const deckX = Math.floor(tileSize * 0.14);
    const deckW = Math.floor(tileSize * 0.72);

    ctx.fillStyle = '#450a0a';
    ctx.fillRect(deckX - 2, 0, deckW + 4, tileSize);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(deckX - 1, 0, 1, tileSize);
    ctx.fillRect(deckX + deckW, 0, 1, tileSize);

    ctx.fillStyle = '#0c0a09';
    ctx.fillRect(deckX, 0, deckW, tileSize);
    const slabH = Math.floor(tileSize / 3);
    for (let i = 0; i < 3; i++) {
      const sy = i * slabH;
      const h = i === 2 ? tileSize - sy : slabH;
      drawBeveledBlock(ctx, deckX + 2, sy + 1, deckW - 4, h - 2, '#44403c', '#78716c', '#1c1917', '#09090b');
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(deckX + 4, sy + 2, 2, 2);
      ctx.fillRect(deckX + deckW - 6, sy + 2, 2, 2);
    }
    ctx.fillStyle = '#292524';
    ctx.fillRect(deckX, 0, 2, tileSize);
    ctx.fillRect(deckX + deckW - 2, 0, 2, tileSize);
    ctx.fillStyle = '#a8a29e';
    ctx.fillRect(deckX, 0, 1, tileSize);
  });

  const waterDeepFrames = [0, 1, 2].map((f) =>
    createTileCanvas(tileSize, (ctx) => {
      const shift = f * 4;
      ctx.fillStyle = '#04222e';
      ctx.fillRect(0, 0, tileSize, tileSize);
      drawDitherPatch(ctx, 0, 0, tileSize, tileSize, '#031822', 2, 1);

      // Deep oceanic abyssal swells
      ctx.fillStyle = '#083344';
      ctx.beginPath();
      ctx.ellipse((tileSize * 0.35 + shift) % tileSize, tileSize * 0.35, 13, 7, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse((tileSize * 0.72 + shift) % tileSize, tileSize * 0.72, 12, 6, -0.15, 0, Math.PI * 2);
      ctx.fill();

      // Bioluminescent abyssal ripple arcs
      ctx.fillStyle = '#0e7490';
      ctx.fillRect((5 + shift) % (tileSize - 8), 6, 8, 2);
      ctx.fillRect((16 + shift) % (tileSize - 10), tileSize - 10, 9, 2);

      // Crisp cyan caustic crest glints
      ctx.fillStyle = '#22d3ee';
      ctx.fillRect((tileSize * 0.5 - 4 + shift) % (tileSize - 6), tileSize * 0.45, 5, 1);
      ctx.fillStyle = '#cffafe';
      ctx.fillRect((tileSize * 0.5 - 2 + shift) % (tileSize - 4), tileSize * 0.45, 2, 1);
    })
  );
  const waterDeep = waterDeepFrames[0];

  // Submerged Abyssal Stone Tunnels / Causeways passing through deep ocean water
  const bridgeAguaH = createTileCanvas(tileSize, (ctx) => {
    ctx.drawImage(waterDeep, 0, 0);

    const deckY = Math.floor(tileSize * 0.12);
    const deckH = Math.floor(tileSize * 0.76);

    // Outer underwater glow & deep shadow framing tunnel wall
    ctx.fillStyle = '#01161a';
    ctx.fillRect(0, deckY - 2, tileSize, deckH + 4);
    ctx.fillStyle = '#0891b2';
    ctx.fillRect(0, deckY - 1, tileSize, 1);
    ctx.fillRect(0, deckY + deckH, tileSize, 1);

    // Thick reinforced stone tunnel side parapets + glowing crystal porthole studs
    ctx.fillStyle = '#062633';
    ctx.fillRect(0, deckY, tileSize, deckH);
    const slabW = Math.floor(tileSize / 2);
    for (let i = 0; i < 2; i++) {
      const sx = i * slabW;
      const w = i === 1 ? tileSize - sx : slabW;
      drawBeveledBlock(ctx, sx + 1, deckY + 3, w - 2, deckH - 6, '#083344', '#0e7490', '#021e24', '#01161a');
      // Subtle center stone seam & caustic glint
      ctx.fillStyle = '#155e75';
      ctx.fillRect(sx + 4, deckY + Math.floor(deckH * 0.5), w - 8, 1);
    }

    // Carved upper & lower stone tunnel rim with aqua rune lanterns
    drawBeveledBlock(ctx, 0, deckY, tileSize, 3, '#0e7490', '#67e8f9', '#083344', '#01161a');
    drawBeveledBlock(ctx, 0, deckY + deckH - 3, tileSize, 3, '#0e7490', '#22d3ee', '#083344', '#01161a');
    for (const lx of [6, tileSize - 9]) {
      ctx.fillStyle = '#22d3ee';
      ctx.fillRect(lx, deckY + 1, 3, 2);
      ctx.fillRect(lx, deckY + deckH - 3, 3, 2);
      ctx.fillStyle = '#ecfeff';
      ctx.fillRect(lx + 1, deckY + 1, 1, 1);
      ctx.fillRect(lx + 1, deckY + deckH - 2, 1, 1);
    }
  });

  const bridgeAguaV = createTileCanvas(tileSize, (ctx) => {
    ctx.drawImage(waterDeep, 0, 0);

    const deckX = Math.floor(tileSize * 0.12);
    const deckW = Math.floor(tileSize * 0.76);

    ctx.fillStyle = '#01161a';
    ctx.fillRect(deckX - 2, 0, deckW + 4, tileSize);
    ctx.fillStyle = '#0891b2';
    ctx.fillRect(deckX - 1, 0, 1, tileSize);
    ctx.fillRect(deckX + deckW, 0, 1, tileSize);

    ctx.fillStyle = '#062633';
    ctx.fillRect(deckX, 0, deckW, tileSize);
    const slabH = Math.floor(tileSize / 2);
    for (let i = 0; i < 2; i++) {
      const sy = i * slabH;
      const h = i === 1 ? tileSize - sy : slabH;
      drawBeveledBlock(ctx, deckX + 3, sy + 1, deckW - 6, h - 2, '#083344', '#0e7490', '#021e24', '#01161a');
      ctx.fillStyle = '#155e75';
      ctx.fillRect(deckX + Math.floor(deckW * 0.5), sy + 4, 1, h - 8);
    }

    drawBeveledBlock(ctx, deckX, 0, 3, tileSize, '#0e7490', '#67e8f9', '#083344', '#01161a');
    drawBeveledBlock(ctx, deckX + deckW - 3, 0, 3, tileSize, '#0e7490', '#22d3ee', '#083344', '#01161a');
    for (const ly of [6, tileSize - 9]) {
      ctx.fillStyle = '#22d3ee';
      ctx.fillRect(deckX + 1, ly, 2, 3);
      ctx.fillRect(deckX + deckW - 3, ly, 2, 3);
      ctx.fillStyle = '#ecfeff';
      ctx.fillRect(deckX + 1, ly + 1, 1, 1);
      ctx.fillRect(deckX + deckW - 2, ly + 1, 1, 1);
    }
  });

  // Seamless 4-frame deep astral void abyss (~) for Templo do Caos (no noisy repeated circles)
  const voidFrames = [0, 1, 2, 3].map((f) =>
    createTileCanvas(tileSize, (ctx) => {
      const shift = f * Math.floor(tileSize / 4);
      ctx.fillStyle = '#05030d';
      ctx.fillRect(0, 0, tileSize, tileSize);
      drawDitherPatch(ctx, 0, 0, tileSize, tileSize, '#0d071e', 2, 1);
      drawDitherPatch(ctx, 0, Math.floor(tileSize * 0.3), tileSize, Math.floor(tileSize * 0.45), '#150b2e', 2, 2);

      // Subtle wrapped astral nebula wisp
      ctx.fillStyle = '#24124a';
      const wx = ((4 + shift) % tileSize + tileSize) % tileSize;
      ctx.fillRect(wx, 11, 9, 1);
      if (wx + 9 > tileSize) ctx.fillRect(wx - tileSize, 11, 9, 1);
      const wx2 = ((17 + shift) % tileSize + tileSize) % tileSize;
      ctx.fillRect(wx2, tileSize - 9, 8, 1);
      if (wx2 + 8 > tileSize) ctx.fillRect(wx2 - tileSize, tileSize - 9, 8, 1);

      // Quiet distant pinpoint stars
      ctx.fillStyle = '#475569';
      ctx.fillRect(6, 5, 1, 1);
      ctx.fillRect(tileSize - 7, tileSize - 6, 1, 1);
      ctx.fillStyle = '#818cf8';
      ctx.fillRect((14 + f) % tileSize, 20, 1, 1);
      ctx.fillStyle = f % 2 === 0 ? '#e9d5ff' : '#94a3b8';
      ctx.fillRect(tileSize - 11, 8, 1, 1);
    })
  );
  const voidFloor = voidFrames[0];

  // Seamless 4-frame scrolling sky & cumulus clouds for Torre da Miragem (~)
  const cloudsArFrames = [0, 1, 2, 3].map((f) =>
    createTileCanvas(tileSize, (ctx) => {
      const shift = f * Math.floor(tileSize / 4);
      const wrapDrawCircle = (cx: number, cy: number, r: number) => {
        for (const ox of [-tileSize, 0, tileSize]) {
          for (const oy of [-tileSize, 0, tileSize]) {
            ctx.beginPath();
            ctx.arc(cx + ox, cy + oy, r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      };
      const wrapRect = (rx: number, ry: number, rw: number, rh: number) => {
        const nx = ((rx % tileSize) + tileSize) % tileSize;
        ctx.fillRect(nx, ry, rw, rh);
        if (nx + rw > tileSize) {
          ctx.fillRect(nx - tileSize, ry, rw, rh);
        }
      };

      // Deep cerulean zenith gradient with ordered Bayer dither bands
      ctx.fillStyle = '#075985';
      ctx.fillRect(0, 0, tileSize, tileSize);
      drawDitherPatch(ctx, 0, 0, tileSize, tileSize, '#0369a1', 2, 1);
      drawDitherPatch(ctx, 0, Math.floor(tileSize * 0.35), tileSize, Math.floor(tileSize * 0.65), '#0284c7', 2, 1);

      // Soft distant cloud mist shadows
      ctx.fillStyle = '#38bdf8';
      wrapDrawCircle((tileSize * 0.25 + shift) % tileSize, tileSize * 0.68, 9);
      wrapDrawCircle((tileSize * 0.75 + shift) % tileSize, tileSize * 0.42, 10);

      // Midtone cloud bodies
      ctx.fillStyle = '#bae6fd';
      wrapDrawCircle((tileSize * 0.25 + shift) % tileSize, tileSize * 0.62, 8);
      wrapDrawCircle((tileSize * 0.52 + shift) % tileSize, tileSize * 0.66, 6);
      wrapDrawCircle((tileSize * 0.75 + shift) % tileSize, tileSize * 0.36, 9);
      wrapDrawCircle((tileSize * 0.02 + shift) % tileSize, tileSize * 0.40, 6);

      // Sunlit pearl cloud crests
      ctx.fillStyle = '#f0f9ff';
      wrapDrawCircle((tileSize * 0.25 + shift) % tileSize, tileSize * 0.56, 6);
      wrapDrawCircle((tileSize * 0.75 + shift) % tileSize, tileSize * 0.30, 7);

      // Crisp pixel wind-stream wisps
      ctx.fillStyle = '#e0f2fe';
      wrapRect(4 + shift, 5, 7, 1);
      wrapRect(16 + shift, tileSize - 6, 8, 1);
      ctx.fillStyle = '#7dd3fc';
      wrapRect(10 + shift * 2, Math.floor(tileSize * 0.5), 6, 1);
    })
  );
  const cloudsFloor = cloudsArFrames[0];

  // Sunlit Open-Air Sky Terrace / Balcony Floor (D)
  const floorBalconyAr = createTileCanvas(tileSize, (ctx) => {
    drawBeveledBlock(ctx, 0, 0, tileSize, tileSize, '#dfd6c3', '#f7f2e7', '#8f826a', '#334155');
    drawDitherPatch(ctx, 3, 3, tileSize - 6, tileSize - 6, '#d1c6af', 1, 1);

    // Delicate gilded terrace trim inset
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 1;
    ctx.strokeRect(4.5, 4.5, tileSize - 9, tileSize - 9);
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(5, 5, tileSize - 10, 1);

    // Subtle cerulean wind-diamond stud at center
    const mid = Math.floor(tileSize * 0.5);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(mid - 2, mid - 2, 4, 4);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(mid - 1, mid - 1, 2, 2);
  });

  // Transparent-backed Fluted Celestial Marble Pillar (M) composited over floorAr
  const pillarAr = createTileCanvas(tileSize, (ctx) => {
    // Soft ambient floor shadow around base
    ctx.fillStyle = 'rgba(15, 23, 42, 0.44)';
    ctx.beginPath();
    ctx.ellipse(tileSize * 0.5, tileSize - 4, 12, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Stepped carved marble base plinth
    drawBeveledBlock(ctx, 3, tileSize - 8, tileSize - 6, 6, '#cbd5e1', '#f8fafc', '#475569', '#0f172a');
    // Carved capital crown
    drawBeveledBlock(ctx, 3, 1, tileSize - 6, 6, '#e2e8f0', '#ffffff', '#64748b', '#0f172a');

    // Gilded bronze neck & base collars
    ctx.fillStyle = '#92400e';
    ctx.fillRect(5, 6, tileSize - 10, 2);
    ctx.fillRect(5, tileSize - 10, tileSize - 10, 2);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(6, 6, tileSize - 12, 1);
    ctx.fillRect(6, tileSize - 10, tileSize - 12, 1);

    // 3D Fluted cylindrical marble shaft
    drawBeveledBlock(ctx, 6, 8, tileSize - 12, tileSize - 17, '#cbd5e1', '#f8fafc', '#475569', '#0f172a');
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(8, 9, 4, tileSize - 19);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(9, 9, 2, tileSize - 19);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(tileSize - 10, 9, 3, tileSize - 19);
    // Fluting grooves
    ctx.fillStyle = '#475569';
    ctx.fillRect(12, 9, 1, tileSize - 19);
    ctx.fillRect(tileSize - 13, 9, 1, tileSize - 19);

    // Glowing sky-crystal inlay at column center
    const cx = Math.floor(tileSize * 0.5);
    const cy = Math.floor(tileSize * 0.5);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(cx - 3, cy - 4, 6, 8);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(cx - 2, cy - 3, 4, 6);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(cx - 1, cy - 2, 2, 4);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(cx - 1, cy - 2, 1, 2);
  });

  // Transparent-backed Open-Air Marble Balustrade Railings (H) rendered over live animated clouds
  const balconyRailAr = createTileCanvas(tileSize, (ctx) => {
    // Stone terrace curb base
    drawBeveledBlock(ctx, 0, tileSize - 9, tileSize, 6, '#94a3b8', '#e2e8f0', '#334155', '#0f172a');
    // Sculpted stone balusters showing live clouds behind
    for (const bx of [3, 10, 17, 24]) {
      if (bx + 4 < tileSize) {
        drawBeveledBlock(ctx, bx, 9, 4, tileSize - 17, '#cbd5e1', '#f8fafc', '#475569', '#0f172a');
      }
    }
    // Gilded-marble top handrail
    drawBeveledBlock(ctx, 0, 5, tileSize, 5, '#e2e8f0', '#ffffff', '#64748b', '#0f172a');
    ctx.fillStyle = '#d97706';
    ctx.fillRect(0, 7, tileSize, 2);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(0, 7, tileSize, 1);
  });

  // Vertical side balustrade (H) for left/right platform edges
  const balconyRailArV = createTileCanvas(tileSize, (ctx) => {
    const railX = Math.floor(tileSize * 0.31);
    const railW = Math.floor(tileSize * 0.38);
    // Continuous marble parapet curb
    drawBeveledBlock(ctx, railX, 0, railW, tileSize, '#cbd5e1', '#f8fafc', '#475569', '#0f172a');
    // Carved baluster notches on outer parapet wall
    ctx.fillStyle = '#334155';
    for (let by = 4; by < tileSize - 3; by += 8) {
      ctx.fillRect(railX + 2, by, 2, 3);
      ctx.fillRect(railX + railW - 4, by, 2, 3);
    }
    // Continuous gilded handrail ridge
    ctx.fillStyle = '#92400e';
    ctx.fillRect(railX + 4, 0, railW - 8, tileSize);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(railX + 4, 0, railW - 9, tileSize);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(railX + 4, 0, 1, tileSize);
  });

  // Sculpted corner & T-junction marble finial post (H)
  const balconyPostAr = createTileCanvas(tileSize, (ctx) => {
    const px = Math.floor(tileSize * 0.25);
    const pw = Math.floor(tileSize * 0.5);
    // Corner marble pillar spanning full rail-to-curb height
    drawBeveledBlock(ctx, px, 4, pw, tileSize - 7, '#cbd5e1', '#ffffff', '#475569', '#0f172a');
    // Gilded finial cap & central sapphire emblem
    drawBeveledBlock(ctx, px + 3, 6, pw - 6, pw - 4, '#d97706', '#fef08a', '#92400e', '#0f172a');
    const mid = Math.floor(tileSize * 0.5);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(mid - 2, 10, 4, 4);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(mid - 1, 11, 2, 2);
  });

  // Transparent-backed Celestial Sky-Bridges (B) rendered over live animated clouds
  const bridgeArH = createTileCanvas(tileSize, (ctx) => {
    const deckY = Math.floor(tileSize * 0.14);
    const deckH = Math.floor(tileSize * 0.72);
    // Soft underside sky shadow
    ctx.fillStyle = 'rgba(3, 105, 161, 0.48)';
    ctx.fillRect(0, deckY + 2, tileSize, deckH + 3);
    // Dark ink bridge frame
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, deckY, tileSize, deckH);
    // 3 beveled celestial alabaster slabs
    const slabW = Math.floor(tileSize / 3);
    for (let i = 0; i < 3; i++) {
      const sx = i * slabW;
      const w = i === 2 ? tileSize - sx : slabW;
      drawBeveledBlock(ctx, sx, deckY + 3, w, deckH - 6, '#cbd5e1', '#f1f5f9', '#64748b', '#1e293b');
    }
    // Gilded side safety curbs + sapphire wind rivets
    drawBeveledBlock(ctx, 0, deckY, tileSize, 3, '#d97706', '#fef08a', '#92400e', '#0f172a');
    drawBeveledBlock(ctx, 0, deckY + deckH - 3, tileSize, 3, '#d97706', '#fde047', '#92400e', '#0f172a');
    for (const rx of [5, tileSize - 8]) {
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(rx, deckY + 1, 3, 1);
      ctx.fillRect(rx, deckY + deckH - 2, 3, 1);
    }
  });

  const bridgeArV = createTileCanvas(tileSize, (ctx) => {
    const deckX = Math.floor(tileSize * 0.14);
    const deckW = Math.floor(tileSize * 0.72);
    ctx.fillStyle = 'rgba(3, 105, 161, 0.48)';
    ctx.fillRect(deckX + 2, 0, deckW + 3, tileSize);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(deckX, 0, deckW, tileSize);
    const slabH = Math.floor(tileSize / 3);
    for (let i = 0; i < 3; i++) {
      const sy = i * slabH;
      const h = i === 2 ? tileSize - sy : slabH;
      drawBeveledBlock(ctx, deckX + 3, sy, deckW - 6, h, '#cbd5e1', '#f1f5f9', '#64748b', '#1e293b');
    }
    drawBeveledBlock(ctx, deckX, 0, 3, tileSize, '#d97706', '#fef08a', '#92400e', '#0f172a');
    drawBeveledBlock(ctx, deckX + deckW - 3, 0, 3, tileSize, '#d97706', '#fde047', '#92400e', '#0f172a');
    for (const ry of [5, tileSize - 8]) {
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(deckX + 1, ry, 1, 3);
      ctx.fillRect(deckX + deckW - 2, ry, 1, 3);
    }
  });

  // Obsidian & Antique Gold Balustrades (H) & Astral Bridges (B) for Templo do Caos
  const balconyRailFinal = createTileCanvas(tileSize, (ctx) => {
    drawBeveledBlock(ctx, 0, tileSize - 9, tileSize, 6, '#281c3d', '#524273', '#140c21', '#07040d');
    for (const bx of [3, 10, 17, 24]) {
      if (bx + 4 < tileSize) {
        drawBeveledBlock(ctx, bx, 9, 4, tileSize - 17, '#33234d', '#6d5599', '#191026', '#07040d');
      }
    }
    drawBeveledBlock(ctx, 0, 5, tileSize, 5, '#3b2e54', '#7c65a8', '#191026', '#07040d');
    ctx.fillStyle = '#b45309';
    ctx.fillRect(0, 7, tileSize, 2);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 7, tileSize, 1);
  });

  const balconyRailFinalV = createTileCanvas(tileSize, (ctx) => {
    const railX = Math.floor(tileSize * 0.31);
    const railW = Math.floor(tileSize * 0.38);
    drawBeveledBlock(ctx, railX, 0, railW, tileSize, '#33234d', '#6d5599', '#191026', '#07040d');
    ctx.fillStyle = '#140c21';
    for (let by = 4; by < tileSize - 3; by += 8) {
      ctx.fillRect(railX + 2, by, 2, 3);
      ctx.fillRect(railX + railW - 4, by, 2, 3);
    }
    ctx.fillStyle = '#78350f';
    ctx.fillRect(railX + 4, 0, railW - 8, tileSize);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(railX + 4, 0, railW - 9, tileSize);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(railX + 4, 0, 1, tileSize);
  });

  const balconyPostFinal = createTileCanvas(tileSize, (ctx) => {
    const px = Math.floor(tileSize * 0.25);
    const pw = Math.floor(tileSize * 0.5);
    drawBeveledBlock(ctx, px, 4, pw, tileSize - 7, '#33234d', '#6d5599', '#191026', '#07040d');
    drawBeveledBlock(ctx, px + 3, 6, pw - 6, pw - 4, '#b45309', '#fde047', '#78350f', '#07040d');
    const mid = Math.floor(tileSize * 0.5);
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(mid - 2, 10, 4, 4);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(mid - 1, 11, 2, 2);
  });

  const bridgeFinalH = createTileCanvas(tileSize, (ctx) => {
    const deckY = Math.floor(tileSize * 0.14);
    const deckH = Math.floor(tileSize * 0.72);
    ctx.fillStyle = 'rgba(5, 3, 13, 0.65)';
    ctx.fillRect(0, deckY + 2, tileSize, deckH + 3);
    ctx.fillStyle = '#07040d';
    ctx.fillRect(0, deckY, tileSize, deckH);
    const slabW = Math.floor(tileSize / 3);
    for (let i = 0; i < 3; i++) {
      const sx = i * slabW;
      const w = i === 2 ? tileSize - sx : slabW;
      drawBeveledBlock(ctx, sx, deckY + 3, w, deckH - 6, '#3b2e54', '#524273', '#221a33', '#150f22');
    }
    drawBeveledBlock(ctx, 0, deckY, tileSize, 3, '#b45309', '#fef08a', '#78350f', '#07040d');
    drawBeveledBlock(ctx, 0, deckY + deckH - 3, tileSize, 3, '#b45309', '#fde047', '#78350f', '#07040d');
    for (const rx of [5, tileSize - 8]) {
      ctx.fillStyle = '#9333ea';
      ctx.fillRect(rx, deckY + 1, 3, 1);
      ctx.fillRect(rx, deckY + deckH - 2, 3, 1);
    }
  });

  const bridgeFinalV = createTileCanvas(tileSize, (ctx) => {
    const deckX = Math.floor(tileSize * 0.14);
    const deckW = Math.floor(tileSize * 0.72);
    ctx.fillStyle = 'rgba(5, 3, 13, 0.65)';
    ctx.fillRect(deckX + 2, 0, deckW + 3, tileSize);
    ctx.fillStyle = '#07040d';
    ctx.fillRect(deckX, 0, deckW, tileSize);
    const slabH = Math.floor(tileSize / 3);
    for (let i = 0; i < 3; i++) {
      const sy = i * slabH;
      const h = i === 2 ? tileSize - sy : slabH;
      drawBeveledBlock(ctx, deckX + 3, sy, deckW - 6, h, '#3b2e54', '#524273', '#221a33', '#150f22');
    }
    drawBeveledBlock(ctx, deckX, 0, 3, tileSize, '#b45309', '#fef08a', '#78350f', '#07040d');
    drawBeveledBlock(ctx, deckX + deckW - 3, 0, 3, tileSize, '#b45309', '#fde047', '#78350f', '#07040d');
    for (const ry of [5, tileSize - 8]) {
      ctx.fillStyle = '#9333ea';
      ctx.fillRect(deckX + 1, ry, 1, 3);
      ctx.fillRect(deckX + deckW - 2, ry, 1, 3);
    }
  });

  // Sacred Healing Crystal (N) for Final Dungeon checkpoints
  const healingCrystalFinal = createTileCanvas(tileSize, (ctx) => {
    ctx.drawImage(floorFinal, 0, 0);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.28)';
    ctx.beginPath();
    ctx.arc(tileSize * 0.5, tileSize * 0.54, 13, 0, Math.PI * 2);
    ctx.fill();
    // Pedestal
    drawBeveledBlock(ctx, 6, tileSize - 10, tileSize - 12, 8, '#334155', '#94a3b8', '#0f172a', '#020005');
    // Glowing diamond crystal
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.moveTo(tileSize * 0.5, 3);
    ctx.lineTo(tileSize * 0.78, tileSize * 0.48);
    ctx.lineTo(tileSize * 0.5, tileSize - 9);
    ctx.lineTo(tileSize * 0.22, tileSize * 0.48);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(tileSize * 0.5, 5);
    ctx.lineTo(tileSize * 0.68, tileSize * 0.48);
    ctx.lineTo(tileSize * 0.5, tileSize - 11);
    ctx.lineTo(tileSize * 0.32, tileSize * 0.48);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(tileSize * 0.5 - 2, 9, 3, 9);
  });

  // 48B. FENDA DIMENSIONAL (Anomalia, Materia Bizonha & Geometria Impossivel)
  const voidRiftFrames = [0, 1, 2, 3].map((f) =>
    createTileCanvas(tileSize, (ctx) => {
      ctx.fillStyle = '#030109';
      ctx.fillRect(0, 0, tileSize, tileSize);
      const shift = f * 6;
      ctx.fillStyle = '#120624';
      ctx.fillRect(0, (shift + 2) % tileSize, tileSize, 5);
      ctx.fillRect(0, (shift + 18) % tileSize, tileSize, 3);
      ctx.fillStyle = '#0c1c2e';
      ctx.fillRect((shift * 2) % tileSize, 8, 9, 2);
      ctx.fillRect((tileSize - shift) % tileSize, 22, 7, 2);

      ctx.fillStyle = f % 2 === 0 ? '#22d3ee' : '#e879f9';
      ctx.fillRect((5 + f * 7) % (tileSize - 3), (7 + f * 3) % (tileSize - 3), 2, 1);
      ctx.fillStyle = f % 2 === 0 ? '#f472b6' : '#67e8f9';
      ctx.fillRect((21 - f * 4 + tileSize) % (tileSize - 3), (19 + f * 5) % (tileSize - 3), 2, 1);
      ctx.fillStyle = '#a78bfa';
      ctx.fillRect((13 + f * 5) % (tileSize - 2), (25 - f * 4 + tileSize) % (tileSize - 2), 1, 1);
    })
  );

  const floorRift = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = '#090612';
    ctx.fillRect(0, 0, tileSize, tileSize);

    drawBeveledBlock(ctx, 1, 1, 18, 13, '#1e1633', '#3c2d63', '#120d21', '#07040e');
    drawBeveledBlock(ctx, 20, 1, tileSize - 21, 19, '#19132b', '#332657', '#0f0b1c', '#07040e');
    drawBeveledBlock(ctx, 1, 15, 18, tileSize - 16, '#171129', '#2f2352', '#0d0919', '#07040e');
    drawBeveledBlock(ctx, 20, 21, tileSize - 21, tileSize - 22, '#211838', '#443270', '#130e24', '#07040e');

    drawDitherPatch(ctx, 3, 3, tileSize - 6, tileSize - 6, '#151026', 1, 1);

    ctx.fillStyle = '#0e7490';
    ctx.fillRect(19, 3, 1, 14);
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(19, 7, 1, 4);
    ctx.fillStyle = '#a21caf';
    ctx.fillRect(4, 14, 12, 1);
    ctx.fillStyle = '#e879f9';
    ctx.fillRect(8, 14, 3, 1);
    ctx.fillStyle = '#67e8f9';
    ctx.fillRect(24, 24, 2, 2);
  });

  const floorRiftDais = createTileCanvas(tileSize, (ctx) => {
    ctx.drawImage(floorRift, 0, 0);
    drawBeveledBlock(ctx, 2, 2, tileSize - 4, tileSize - 4, '#24143d', '#6d28d9', '#120822', '#070310');
    ctx.strokeStyle = '#06b6d4';
    ctx.lineWidth = 1;
    ctx.strokeRect(4.5, 4.5, tileSize - 9, tileSize - 9);
    ctx.fillStyle = '#a5f3fc';
    ctx.fillRect(5, 5, tileSize - 10, 1);

    const mid = Math.floor(tileSize * 0.5);
    ctx.fillStyle = '#d946ef';
    ctx.fillRect(mid - 3, mid - 3, 6, 6);
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(mid - 2, mid - 2, 4, 4);
    ctx.fillStyle = '#fdf4ff';
    ctx.fillRect(mid - 1, mid - 1, 2, 2);
  });

  const wallRift = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = '#030108';
    ctx.fillRect(0, 0, tileSize, tileSize);

    drawBeveledBlock(ctx, 0, 0, tileSize, 7, '#191030', '#5b3fa3', '#0d071a', '#04020a');
    ctx.fillStyle = '#0891b2';
    ctx.fillRect(0, 6, tileSize, 2);
    ctx.fillStyle = '#22d3ee';
    for (let gx = 1; gx < tileSize; gx += 7) {
      ctx.fillRect(gx, 6, 3, 1);
    }

    drawBeveledBlock(ctx, 1, 9, 14, 12, '#130b24', '#382561', '#090414', '#030108');
    drawBeveledBlock(ctx, 15, 9, tileSize - 16, 15, '#170d2b', '#432b73', '#0b0518', '#030108');
    drawBeveledBlock(ctx, 1, 21, 19, tileSize - 22, '#0f081c', '#2e1e52', '#070310', '#030108');
    drawBeveledBlock(ctx, 20, 24, tileSize - 21, tileSize - 25, '#150c26', '#3d2769', '#090414', '#030108');

    ctx.fillStyle = '#c026d3';
    ctx.fillRect(5, 13, 6, 2);
    ctx.fillStyle = '#f0abfc';
    ctx.fillRect(7, 13, 2, 1);
    ctx.fillStyle = '#06b6d4';
    ctx.fillRect(19, 14, 4, 2);
    ctx.fillRect(22, 16, 2, 4);
    ctx.fillStyle = '#67e8f9';
    ctx.fillRect(20, 14, 2, 1);
  });

  const wallRiftAnomaly = createTileCanvas(tileSize, (ctx) => {
    ctx.drawImage(wallRift, 0, 0);
    const cx = Math.floor(tileSize * 0.5);
    const cy = Math.floor(tileSize * 0.6);
    ctx.fillStyle = '#030108';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 8);
    ctx.lineTo(cx + 7, cy);
    ctx.lineTo(cx, cy + 8);
    ctx.lineTo(cx - 7, cy);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#c026d3';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 6);
    ctx.lineTo(cx + 5, cy);
    ctx.lineTo(cx, cy + 6);
    ctx.lineTo(cx - 5, cy);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(cx - 1, cy - 4, 2, 8);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 1, cy - 1, 2, 2);
  });

  const pillarRift = createTileCanvas(tileSize, (ctx) => {
    ctx.fillStyle = 'rgba(34, 211, 238, 0.22)';
    ctx.beginPath();
    ctx.ellipse(tileSize * 0.5, tileSize - 4, 11, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(4, 1, 10, 0.72)';
    ctx.beginPath();
    ctx.ellipse(tileSize * 0.5, tileSize - 4, 8, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    drawBeveledBlock(ctx, 9, 3, tileSize - 18, tileSize - 11, '#1a1033', '#6d28d9', '#0d061c', '#030108');
    ctx.fillStyle = '#06b6d4';
    ctx.fillRect(7, 8, tileSize - 14, 2);
    ctx.fillStyle = '#e879f9';
    ctx.fillRect(8, 17, tileSize - 16, 2);
    ctx.fillStyle = '#cffafe';
    ctx.fillRect(Math.floor(tileSize * 0.5) - 1, 6, 2, tileSize - 17);
    ctx.fillStyle = '#f0abfc';
    ctx.fillRect(4, 11, 3, 3);
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(tileSize - 7, 15, 3, 3);
  });

  const balconyRailRift = createTileCanvas(tileSize, (ctx) => {
    drawBeveledBlock(ctx, 0, tileSize - 8, tileSize, 5, '#191030', '#4c1d95', '#0b0518', '#030108');
    for (const bx of [4, 14, 24]) {
      if (bx + 4 < tileSize) {
        drawBeveledBlock(ctx, bx, 8, 4, tileSize - 15, '#1e1638', '#6d28d9', '#0e071c', '#030108');
      }
    }
    drawBeveledBlock(ctx, 0, 5, tileSize, 4, '#0e7490', '#67e8f9', '#164e63', '#030108');
    ctx.fillStyle = '#e879f9';
    ctx.fillRect(0, 12, tileSize, 1);
  });

  const balconyRailRiftV = createTileCanvas(tileSize, (ctx) => {
    const railX = Math.floor(tileSize * 0.31);
    const railW = Math.floor(tileSize * 0.38);
    drawBeveledBlock(ctx, railX, 0, railW, tileSize, '#191030', '#4c1d95', '#0b0518', '#030108');
    ctx.fillStyle = '#06b6d4';
    ctx.fillRect(railX + 4, 0, 2, tileSize);
    ctx.fillStyle = '#e879f9';
    ctx.fillRect(railX + railW - 5, 0, 1, tileSize);
  });

  const balconyPostRift = createTileCanvas(tileSize, (ctx) => {
    const px = Math.floor(tileSize * 0.25);
    const pw = Math.floor(tileSize * 0.5);
    drawBeveledBlock(ctx, px, 4, pw, tileSize - 7, '#1e1638', '#6d28d9', '#0e071c', '#030108');
    drawBeveledBlock(ctx, px + 3, 6, pw - 6, pw - 4, '#0891b2', '#a5f3fc', '#164e63', '#030108');
    const mid = Math.floor(tileSize * 0.5);
    ctx.fillStyle = '#d946ef';
    ctx.fillRect(mid - 2, 10, 4, 4);
    ctx.fillStyle = '#fdf4ff';
    ctx.fillRect(mid - 1, 11, 2, 2);
  });

  const bridgeRiftH = createTileCanvas(tileSize, (ctx) => {
    const deckY = Math.floor(tileSize * 0.14);
    const deckH = Math.floor(tileSize * 0.72);
    ctx.fillStyle = 'rgba(34, 211, 238, 0.22)';
    ctx.fillRect(0, deckY + 2, tileSize, deckH + 4);
    ctx.fillStyle = '#060312';
    ctx.fillRect(0, deckY, tileSize, deckH);
    const slabW = Math.floor(tileSize / 3);
    for (let i = 0; i < 3; i++) {
      const sx = i * slabW;
      const w = i === 2 ? tileSize - sx : slabW;
      drawBeveledBlock(ctx, sx, deckY + 3, w, deckH - 6, '#1f1638', '#4c1d95', '#100921', '#060312');
    }
    drawBeveledBlock(ctx, 0, deckY, tileSize, 3, '#0891b2', '#67e8f9', '#164e63', '#030108');
    drawBeveledBlock(ctx, 0, deckY + deckH - 3, tileSize, 3, '#a21caf', '#f0abfc', '#4a044e', '#030108');
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(6, Math.floor(tileSize * 0.5) - 1, tileSize - 12, 2);
  });

  const bridgeRiftV = createTileCanvas(tileSize, (ctx) => {
    const deckX = Math.floor(tileSize * 0.14);
    const deckW = Math.floor(tileSize * 0.72);
    ctx.fillStyle = 'rgba(34, 211, 238, 0.22)';
    ctx.fillRect(deckX + 2, 0, deckW + 4, tileSize);
    ctx.fillStyle = '#060312';
    ctx.fillRect(deckX, 0, deckW, tileSize);
    const slabH = Math.floor(tileSize / 3);
    for (let i = 0; i < 3; i++) {
      const sy = i * slabH;
      const h = i === 2 ? tileSize - sy : slabH;
      drawBeveledBlock(ctx, deckX + 3, sy, deckW - 6, h, '#1f1638', '#4c1d95', '#100921', '#060312');
    }
    drawBeveledBlock(ctx, deckX, 0, 3, tileSize, '#0891b2', '#67e8f9', '#164e63', '#030108');
    drawBeveledBlock(ctx, deckX + deckW - 3, 0, 3, tileSize, '#a21caf', '#f0abfc', '#4a044e', '#030108');
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(Math.floor(tileSize * 0.5) - 1, 5, 2, tileSize - 10);
  });

  const brazierRiftFrames = [0, 1, 2, 3].map((f) =>
    createTileCanvas(tileSize, (ctx) => {
      const cx = Math.floor(tileSize * 0.5);
      const cy = Math.floor(tileSize * 0.45);
      const pulse = f === 1 ? 1.5 : f === 3 ? -1 : 0;

      const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 14);
      glow.addColorStop(0, 'rgba(34, 211, 238, 0.45)');
      glow.addColorStop(0.55, 'rgba(217, 70, 239, 0.22)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, 14, 0, Math.PI * 2);
      ctx.fill();

      drawBeveledBlock(ctx, cx - 5, tileSize - 7, 10, 4, '#1a1033', '#5b21b6', '#0b0518', '#030108');

      const offX = f === 0 ? -7 : f === 1 ? 0 : f === 2 ? 7 : 0;
      const offY = f === 1 ? -5 : f === 3 ? 5 : 0;
      ctx.fillStyle = '#22d3ee';
      ctx.fillRect(cx + offX - 1, cy + offY - 1, 3, 3);
      ctx.fillStyle = '#e879f9';
      ctx.fillRect(cx - offX - 1, cy - offY - 1, 3, 3);

      ctx.fillStyle = '#701a75';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 7 - pulse);
      ctx.lineTo(cx + 6 + pulse, cy);
      ctx.lineTo(cx, cy + 7 + pulse);
      ctx.lineTo(cx - 6 - pulse, cy);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#06b6d4';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 4);
      ctx.lineTo(cx + 4, cy);
      ctx.lineTo(cx, cy + 4);
      ctx.lineTo(cx - 4, cy);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cx - 1, cy - 1, 2, 2);
    })
  );

  // 50. BOSS ALTAR TILES (@) - Clean floor without numbered markers
  const bossAltarPreludio = floorPreludio;
  const bossAltarDesafio = floorDesafio;
  const bossAltarTerra = floorTerra;
  const bossAltarFogo = floorFogo;
  const bossAltarAgua = floorAgua;
  const bossAltarAr = floorAr;
  const bossAltarFinal = floorFinal;
  const bossAltar = bossAltarPreludio;

  // 19. DUNGEON FINAL (5)
  const dungeonFinal = portalChaos;

  // Generic fallback dungeon
  const dungeon = dungeonTerra;

  const result: ExplorationTextures = {
    waterFrames,
    foamFrames,
    water: waterFrames[0],
    grass,
    forest,
    mountain,
    desert,
    marsh,
    bridgeH,
    bridgeV,
    town,
    dungeon,
    dungeonFogo,
    dungeonAgua,
    dungeonAr,
    dungeonTerra,
    portalChaos,
    portalRift,
    stairsDown,
    stairsUp,
    chest,
    chestOpen,
    dungeonPreludio,
    dungeonPassagem,
    dungeonDesafio,
    dungeonFinal,
    house,
    itemShop,
    toolsmith,
    inn,
    // Connected Town Buildings
    houseRoofL,
    houseRoofM,
    houseRoofR,
    houseDormer,
    houseWallL,
    houseWallM,
    houseWallR,
    houseDoor,
    shopRoofL,
    shopRoofM,
    shopRoofR,
    shopDisplay,
    shopWallL,
    shopWallM,
    shopWallR,
    shopDoor,
    forgeRoofL,
    forgeRoofM,
    forgeRoofR,
    forgeChimney,
    forgeWallL,
    forgeWallM,
    forgeWallR,
    forgeDoor,
    innRoofL,
    innRoofM,
    innRoofR,
    innBalcony,
    innWallL,
    innWallM,
    innWallR,
    innDoor,
    castleRoofL,
    castleRoofM,
    castleRoofR,
    castleCrest,
    castleWallL,
    castleWallM,
    castleWallR,
    castleDoor,
    cobble,
    cobblePravoca,
    cobbleGaia,
    fountain,
    fountainFrames,
    fountain2x2Frames,
    townBridgeH,
    townBridgeV,
    townTree,
    townTreeGaia,
    npcCitizen,
    flowerbed,
    flowerbedGaia,
    lantern,
    wallStone,
    townWallPravoca,
    townWallGaia,
    townPillarCornelia,
    townPillarPravoca,
    townPillarGaia,
    interiorWoodFloor,
    interiorFloorPravoca,
    interiorFloorGaia,
    interiorStoneFloor,
    interiorWall,
    interiorWallPravoca,
    interiorWallGaia,
    interiorWallSconce,
    interiorWallPravocaSconce,
    interiorWallGaiaSconce,
    interiorPillarCornelia,
    interiorPillarPravoca,
    interiorPillarGaia,
    carpetCornelia,
    carpetPravoca,
    carpetGaia,
    interiorCounter,
    interiorBed,
    interiorBookshelf,
    interiorFireplace,
    interiorForge,
    interiorDoormat,
    // Connected Interior Furniture
    bedTL,
    bedTR,
    bedBL,
    bedBR,
    bedTop,
    bedBottom,
    counterL,
    counterM,
    counterR,
    counterTop,
    counterMidV,
    counterCornerBL,
    counterCornerBR,
    tableTL,
    tableTR,
    tableBL,
    tableBR,
    fireplaceL,
    fireplaceML,
    fireplaceMR,
    fireplaceR,
    bookshelfL,
    bookshelfM,
    bookshelfR,
    interiorForgeAnvil,
    interiorForgeFurnace,
    interiorForgeRacks,
    npcMerchant,
    npcBlacksmith,
    npcInnkeeper,
    npcResident,
    npcGuard,
    npcScholar,
    npcElder,
    npcPirate,
    npcKid,
    npcElf,
    // Dungeons Distinct Floors & Walls
    floorPreludio,
    wallPreludio,
    wallPreludioMoss,
    pillarPreludio,
    wallPreludioTorch,
    wallPreludioTorchFrames,
    floorPassagem,
    wallPassagem,
    wallPassagemOre,
    pillarPassagem,
    wallPassagemTorch,
    wallPassagemTorchFrames,
    floorDesafio,
    wallDesafio,
    wallDesafioBanner,
    floorArenaDesafio,
    gateDesafioClosed,
    gateDesafioOpen,
    floorPrisonDesafio,
    wallPrisonDesafio,
    wallPrisonChainDesafio,
    prisonBarsDesafio,
    prisonGateClosedDesafio,
    prisonGateOpenDesafio,
    prisonTrapDesafio,
    prisonTrapDisarmedDesafio,
    floorTerra,
    wallTerra,
    wallTerraCrystal,
    pillarTerra,
    floorFogo,
    wallFogo,
    wallFogoFissure,
    pillarFogo,
    bridgeFogoH,
    bridgeFogoV,
    floorAgua,
    wallAgua,
    wallAguaCoral,
    pillarAgua,
    bridgeAguaH,
    bridgeAguaV,
    floorAr,
    wallAr,
    wallArGlyph,
    cloudsArFrames,
    floorBalconyAr,
    pillarAr,
    balconyRailAr,
    balconyRailArV,
    balconyPostAr,
    bridgeArH,
    bridgeArV,
    floorFinal,
    floorCarpetFinal,
    wallFinal,
    wallFinalSkull,
    pillarFinal,
    balconyRailFinal,
    balconyRailFinalV,
    balconyPostFinal,
    bridgeFinalH,
    bridgeFinalV,
    gateFinalClosed,
    gateFinalOpen,
    brazierFinalFrames,
    healingCrystalFinal,
    // Secret Rift
    floorRift,
    floorRiftDais,
    wallRift,
    wallRiftAnomaly,
    pillarRift,
    bridgeRiftH,
    bridgeRiftV,
    balconyRailRift,
    balconyRailRiftV,
    balconyPostRift,
    brazierRiftFrames,
    voidRiftFrames,
    // Hazards & Altars
    lavaFloor,
    lavaFrames,
    waterDeep,
    waterDeepFrames,
    voidFloor,
    voidFrames,
    cloudsFloor,
    bossAltar,
    bossAltarPreludio,
    bossAltarDesafio,
    bossAltarTerra,
    bossAltarFogo,
    bossAltarAgua,
    bossAltarAr,
    bossAltarFinal,
  };
  cachedExplorationTexturesBySize.set(tileSize, result);
  return result;
};

// Generate high-resolution pixel art textures for combat arenas (OVERWORLD and ALL 7 DUNGEONS)
let cachedCombatTextures: Record<MapId, CombatEnvironmentTextures> | null = null;

export const generateCombatTextures = (): Record<MapId, CombatEnvironmentTextures> => {
  if (cachedCombatTextures) return cachedCombatTextures;
  const size = 64;

  const createCombatSet = (
    drawTile: (ctx: CanvasRenderingContext2D) => void,
    drawWall: (ctx: CanvasRenderingContext2D) => void,
    accentColor: string
  ): CombatEnvironmentTextures => {
    const tileCanvas = createTileCanvas(size, drawTile);
    const wallCanvas = createTileCanvas(size, drawWall);
    return {
      tileDataUrl: tileCanvas.toDataURL('image/png'),
      wallDataUrl: wallCanvas.toDataURL('image/png'),
      accentColor,
    };
  };

  // 1. OVERWORLD: Lush tactical 16-bit cobblestone & meadow pavers
  const overworld = createCombatSet(
    (ctx) => {
      drawBeveledBlock(ctx, 0, 0, size, size, '#2d5a27', '#4c8c43', '#143316', '#0d220e');
      drawDitherPatch(ctx, 4, 4, size - 8, size - 8, '#3a6f33', 2, 2);
      ctx.strokeStyle = '#143316';
      ctx.lineWidth = 2;
      ctx.strokeRect(5, 5, size - 10, size - 10);
      ctx.fillStyle = '#86efac';
      ctx.fillRect(6, 6, 12, 2);
      ctx.fillRect(6, 6, 2, 12);
      ctx.fillStyle = '#56a74b';
      ctx.fillRect(10, 14, 3, 2);
      ctx.fillRect(size - 16, 42, 3, 2);
    },
    (ctx) => {
      ctx.fillStyle = '#0d220e';
      ctx.fillRect(0, 0, size, size);
      for (let y = 0; y < size; y += 16) {
        const off = y % 32 === 0 ? 0 : 16;
        for (let x = off - 16; x < size; x += 32) {
          const bx = Math.max(0, x);
          const bw = Math.min(32, size - bx);
          drawBeveledBlock(ctx, bx, y, bw, 16, '#234420', '#386e33', '#142912', '#0b180a');
        }
      }
    },
    '#22c55e'
  );

  // 2. DUNGEON PRELUDIO: Damp slate limestone cavern with torchlit stone walls
  const dungeonPreludio = createCombatSet(
    (ctx) => {
      drawBeveledBlock(ctx, 0, 0, size, size, '#334155', '#64748b', '#1e293b', '#090d16');
      drawDitherPatch(ctx, 6, 6, size - 12, size - 12, '#475569', 1, 2);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(10, 10);
      ctx.lineTo(32, 26);
      ctx.lineTo(54, 18);
      ctx.stroke();
      ctx.fillStyle = '#166534';
      ctx.fillRect(6, 6, 8, 4);
      ctx.fillRect(size - 14, size - 10, 8, 4);
      ctx.fillStyle = '#7dd3fc';
      ctx.fillRect(28, 40, 4, 2);
    },
    (ctx) => {
      ctx.fillStyle = '#090d16';
      ctx.fillRect(0, 0, size, size);
      for (let y = 0; y < size; y += 16) {
        const off = y % 32 === 0 ? 0 : 16;
        for (let x = off - 16; x < size; x += 32) {
          const bx = Math.max(0, x);
          const bw = Math.min(32, size - bx);
          drawBeveledBlock(ctx, bx, y, bw, 16, '#2a374a', '#475569', '#0f172a', '#090d16');
        }
      }
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(size * 0.5 - 2, 12, 4, 6);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(size * 0.5 - 1, 13, 2, 3);
    },
    '#38bdf8'
  );

  // 2b. DUNGEON PASSAGEM: Warm earthy bandit cavern floor & craggy iron-lantern cliff wall
  const dungeonPassagemCombat = createCombatSet(
    (ctx) => {
      drawBeveledBlock(ctx, 0, 0, size, size, '#3d2e26', '#6b5143', '#241a15', '#120d0a');
      drawDitherPatch(ctx, 6, 6, size - 12, size - 12, '#4f3c32', 1, 2);
      ctx.strokeStyle = '#1c120d';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(8, 16);
      ctx.lineTo(30, 28);
      ctx.lineTo(54, 22);
      ctx.stroke();
      ctx.fillStyle = '#78350f';
      ctx.fillRect(8, 44, 14, 4);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(42, 12, 4, 3);
    },
    (ctx) => {
      ctx.fillStyle = '#120b09';
      ctx.fillRect(0, 0, size, size);
      for (let y = 0; y < size; y += 16) {
        const off = y % 32 === 0 ? 0 : 16;
        for (let x = off - 16; x < size; x += 32) {
          const bx = Math.max(0, x);
          const bw = Math.min(32, size - bx);
          drawBeveledBlock(ctx, bx, y, bw, 16, '#4f352c', '#7c584a', '#241712', '#120b09');
        }
      }
      ctx.fillStyle = '#ea580c';
      ctx.fillRect(size * 0.5 - 3, 12, 6, 6);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(size * 0.5 - 1, 13, 2, 3);
    },
    '#f97316'
  );

  // 3. DUNGEON DESAFIO: Regal imperial white and gold trial arena
  const dungeonDesafio = createCombatSet(
    (ctx) => {
      drawBeveledBlock(ctx, 0, 0, size, size, '#f1f5f9', '#ffffff', '#94a3b8', '#475569');
      drawDitherPatch(ctx, 6, 6, size - 12, size - 12, '#e2e8f0', 1, 2);
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 2;
      ctx.strokeRect(6, 6, size - 12, size - 12);
      ctx.fillStyle = '#ca8a04';
      ctx.fillRect(size * 0.5 - 2, 8, 4, size - 16);
      ctx.fillRect(8, size * 0.5 - 2, size - 16, 4);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(size * 0.5 - 3, size * 0.5 - 3, 6, 6);
    },
    (ctx) => {
      drawBeveledBlock(ctx, 0, 0, size, size, '#cbd5e1', '#ffffff', '#64748b', '#1e293b');
      ctx.fillStyle = '#ca8a04';
      ctx.fillRect(0, 0, size, 4);
      ctx.fillRect(0, size - 4, size, 4);
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(size * 0.5 - 8, 8, 16, 24);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(size * 0.5 - 3, 14, 6, 8);
    },
    '#fbbf24'
  );

  // 4. DUNGEON TERRA: Heavy weathered granite flagstone with glowing emerald crystal veins
  const dungeonTerra = createCombatSet(
    (ctx) => {
      drawBeveledBlock(ctx, 0, 0, size, size, '#44403c', '#78716c', '#1c1917', '#0c0a09');
      drawDitherPatch(ctx, 6, 6, size - 12, size - 12, '#57534e', 2, 2);
      ctx.strokeStyle = '#1c1917';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(10, 14);
      ctx.lineTo(30, 24);
      ctx.lineTo(44, 18);
      ctx.lineTo(54, 38);
      ctx.stroke();
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(18, 40, 4, 4);
      ctx.fillStyle = '#bbf7d0';
      ctx.fillRect(19, 41, 2, 2);
      ctx.fillStyle = '#15803d';
      ctx.fillRect(4, 4, 8, 3);
    },
    (ctx) => {
      ctx.fillStyle = '#0c0a09';
      ctx.fillRect(0, 0, size, size);
      for (let y = 0; y < size; y += 16) {
        const off = y % 32 === 0 ? 0 : 16;
        for (let x = off - 16; x < size; x += 32) {
          const bx = Math.max(0, x);
          const bw = Math.min(32, size - bx);
          drawBeveledBlock(ctx, bx, y, bw, 16, '#44403c', '#57534e', '#1c1917', '#0c0a09');
        }
      }
      ctx.fillStyle = '#10b981';
      ctx.fillRect(size * 0.5 - 3, 14, 6, 12);
      ctx.fillStyle = '#a7f3d0';
      ctx.fillRect(size * 0.5 - 2, 16, 2, 6);
    },
    '#22c55e'
  );

  // 5. DUNGEON FOGO: Crisp dark volcanic basalt flagstones & rugged magma-veined obsidian walls
  const dungeonFogo = createCombatSet(
    (ctx) => {
      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 0, size, size);
      const half = Math.floor(size * 0.5);
      drawBeveledBlock(ctx, 1, 1, half - 1, half - 1, '#312c2b', '#4b4340', '#1c1918', '#09090b');
      drawBeveledBlock(ctx, half, 1, size - half - 1, half - 1, '#292524', '#443d3a', '#171413', '#09090b');
      drawBeveledBlock(ctx, 1, half, half - 1, size - half - 1, '#292524', '#443d3a', '#171413', '#09090b');
      drawBeveledBlock(ctx, half, half, size - half - 1, size - half - 1, '#312c2b', '#4b4340', '#1c1918', '#09090b');
      drawDitherPatch(ctx, 6, 6, size - 12, size - 12, '#1c1917', 1, 2);
      ctx.fillStyle = '#ea580c';
      ctx.fillRect(7, size - 9, 3, 3);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(8, size - 8, 1, 1);
      ctx.fillStyle = '#9a3412';
      ctx.fillRect(size - 10, 7, 3, 3);
    },
    (ctx) => {
      ctx.fillStyle = '#070404';
      ctx.fillRect(0, 0, size, size);
      drawBeveledBlock(ctx, 1, 1, size - 2, 18, '#5c2d20', '#8c4430', '#2b130e', '#070404');
      drawBeveledBlock(ctx, 1, 21, size - 2, 20, '#472118', '#703526', '#210e0a', '#070404');
      drawBeveledBlock(ctx, 1, 43, size - 2, size - 44, '#331712', '#57271c', '#140806', '#070404');
      ctx.fillStyle = '#ea580c';
      ctx.fillRect(size * 0.5 - 2, 0, 4, size);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(size * 0.5 - 1, 0, 2, size);
    },
    '#f97316'
  );

  // 6. DUNGEON AGUA: Sunken aquamarine flagstones with rippling tide sheen
  const dungeonAgua = createCombatSet(
    (ctx) => {
      drawBeveledBlock(ctx, 0, 0, size, size, '#0f766e', '#2dd4bf', '#042f2e', '#022c22');
      drawDitherPatch(ctx, 6, 6, size - 12, size - 12, '#115e59', 2, 2);
      ctx.strokeStyle = '#2dd4bf';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(size * 0.5, size * 0.5, 18, 0, Math.PI * 0.6);
      ctx.stroke();
      ctx.strokeStyle = '#99f6e4';
      ctx.beginPath();
      ctx.arc(size * 0.5, size * 0.5, 12, Math.PI, Math.PI * 1.5);
      ctx.stroke();
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(8, 8, 3, 3);
      ctx.fillRect(size - 11, 8, 3, 3);
    },
    (ctx) => {
      ctx.fillStyle = '#022c22';
      ctx.fillRect(0, 0, size, size);
      for (let y = 0; y < size; y += 16) {
        drawBeveledBlock(ctx, 0, y, size, 16, '#0f766e', '#14b8a6', '#042f2e', '#022c22');
      }
      ctx.fillStyle = '#2dd4bf';
      ctx.fillRect(10, 20, 6, 20);
      ctx.fillStyle = '#ccfbf1';
      ctx.fillRect(11, 22, 2, 12);
    },
    '#06b6d4'
  );

  // 7. DUNGEON AR: Celestial alabaster-slate sanctuary flagstones & gilded marble walls
  const dungeonAr = createCombatSet(
    (ctx) => {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 0, size, size);
      const half = Math.floor(size * 0.5);
      drawBeveledBlock(ctx, 1, 1, half - 1, half - 1, '#c2cedd', '#e2e8f0', '#64748b', '#1e293b');
      drawBeveledBlock(ctx, half, 1, size - half - 1, half - 1, '#b2c0d2', '#dce4ef', '#5b6c84', '#1e293b');
      drawBeveledBlock(ctx, 1, half, half - 1, size - half - 1, '#b2c0d2', '#dce4ef', '#5b6c84', '#1e293b');
      drawBeveledBlock(ctx, half, half, size - half - 1, size - half - 1, '#c2cedd', '#e2e8f0', '#64748b', '#1e293b');
      drawDitherPatch(ctx, 6, 6, size - 12, size - 12, '#a5b5c9', 1, 2);
      ctx.fillStyle = '#334155';
      ctx.fillRect(half - 5, half - 5, 10, 10);
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(half - 4, half - 4, 8, 8);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(half - 2, half - 2, 4, 4);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(half - 1, half - 1, 2, 2);
    },
    (ctx) => {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, size, size);
      drawBeveledBlock(ctx, 0, 0, size, 12, '#e2e8f0', '#ffffff', '#64748b', '#0f172a');
      ctx.fillStyle = '#d97706';
      ctx.fillRect(0, 12, size, 5);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(0, 13, size, 2);
      drawBeveledBlock(ctx, 0, 17, 32, 22, '#cbd5e1', '#f1f5f9', '#475569', '#0f172a');
      drawBeveledBlock(ctx, 32, 17, 32, 22, '#b8c5d6', '#e2e8f0', '#475569', '#0f172a');
      drawBeveledBlock(ctx, 0, 39, 22, size - 39, '#b8c5d6', '#e2e8f0', '#334155', '#0f172a');
      drawBeveledBlock(ctx, 22, 39, size - 22, size - 39, '#cbd5e1', '#f1f5f9', '#334155', '#0f172a');
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.arc(size * 0.5, 42, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(size * 0.5 - 2, 40, 4, 4);
    },
    '#38bdf8'
  );

  // 8. DUNGEON FINAL / TEMPLO DO CAOS: Twilight-amethyst flagstones & obsidian citadel walls
  const dungeonFinal = createCombatSet(
    (ctx) => {
      ctx.fillStyle = '#1b1429';
      ctx.fillRect(0, 0, size, size);
      const half = Math.floor(size * 0.5);
      drawBeveledBlock(ctx, 2, 2, half - 2, half - 2, '#3b2e54', '#524273', '#271e3a', '#150f22');
      drawBeveledBlock(ctx, half, 2, size - half - 2, half - 2, '#34284b', '#4a3b69', '#221a33', '#150f22');
      drawBeveledBlock(ctx, 2, half, half - 2, size - half - 2, '#34284b', '#4a3b69', '#221a33', '#150f22');
      drawBeveledBlock(ctx, half, half, size - half - 2, size - half - 2, '#3b2e54', '#524273', '#271e3a', '#150f22');
      drawDitherPatch(ctx, 6, 6, size - 12, size - 12, '#302446', 2, 2);
      ctx.fillStyle = '#7c3aed';
      ctx.fillRect(half - 2, half - 2, 4, 4);
    },
    (ctx) => {
      ctx.fillStyle = '#07040d';
      ctx.fillRect(0, 0, size, size);
      drawBeveledBlock(ctx, 0, 0, size, 12, '#281c3d', '#6d5599', '#140c21', '#07040d');
      ctx.fillStyle = '#b45309';
      ctx.fillRect(0, 12, size, 4);
      drawBeveledBlock(ctx, 0, 16, size, size - 16, '#191026', '#33234d', '#0d0716', '#06030a');
      ctx.fillStyle = '#b45309';
      ctx.fillRect(size * 0.5 - 6, 30, 12, 12);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(size * 0.5 - 3, 33, 6, 6);
    },
    '#c084fc'
  );

  cachedCombatTextures = {
    FOREST_PROLOGUE: overworld,
    OVERWORLD: overworld,
    DUNGEON_PRELUDIO_1: dungeonPreludio,
    DUNGEON_PRELUDIO_2: dungeonPreludio,
    DUNGEON_PRELUDIO_3: dungeonPreludio,
    DUNGEON_PASSAGEM_1: dungeonPassagemCombat,
    DUNGEON_PASSAGEM_2: dungeonPassagemCombat,
    DUNGEON_DESAFIO_1: dungeonDesafio,
    DUNGEON_DESAFIO_2: dungeonDesafio,
    DUNGEON_DESAFIO_3: dungeonDesafio,
    TOWN_CORNELIA: overworld,
    TOWN_PRAVOCA: overworld,
    TOWN_GAIA: overworld,
    INTERIOR_CORNELIA_CASTLE: overworld,
    INTERIOR_CORNELIA_HOUSE: overworld,
    INTERIOR_CORNELIA_SHOP: overworld,
    INTERIOR_CORNELIA_TOOLSMITH: overworld,
    INTERIOR_CORNELIA_INN: overworld,
    INTERIOR_PRAVOCA_HOUSE: overworld,
    INTERIOR_PRAVOCA_SHOP: overworld,
    INTERIOR_PRAVOCA_TOOLSMITH: overworld,
    INTERIOR_PRAVOCA_INN: overworld,
    INTERIOR_GAIA_HOUSE: overworld,
    INTERIOR_GAIA_SHOP: overworld,
    INTERIOR_GAIA_TOOLSMITH: overworld,
    INTERIOR_GAIA_INN: overworld,
    DUNGEON_TERRA_1: dungeonTerra,
    DUNGEON_TERRA_2: dungeonTerra,
    DUNGEON_TERRA_3: dungeonTerra,
    DUNGEON_FOGO_1: dungeonFogo,
    DUNGEON_FOGO_2: dungeonFogo,
    DUNGEON_FOGO_3: dungeonFogo,
    DUNGEON_FOGO_4: dungeonFogo,
    DUNGEON_AGUA_1: dungeonAgua,
    DUNGEON_AGUA_2: dungeonAgua,
    DUNGEON_AGUA_3: dungeonAgua,
    DUNGEON_AGUA_4: dungeonAgua,
    DUNGEON_AGUA_5: dungeonAgua,
    DUNGEON_AGUA_6: dungeonAgua,
    DUNGEON_AR_1: dungeonAr,
    DUNGEON_AR_2: dungeonAr,
    DUNGEON_AR_3: dungeonAr,
    DUNGEON_AR_4: dungeonAr,
    DUNGEON_AR_5: dungeonAr,
    DUNGEON_AR_6: dungeonAr,
    DUNGEON_FINAL_1: dungeonFinal,
    DUNGEON_FINAL_2: dungeonFinal,
    DUNGEON_FINAL_3: dungeonFinal,
    DUNGEON_FINAL_4: dungeonFinal,
    DUNGEON_FINAL_5: dungeonFinal,
    SECRET_RIFT: dungeonFinal,
    DUNGEON_FOGO: dungeonFogo,
    DUNGEON_AGUA: dungeonAgua,
    DUNGEON_AR: dungeonAr,
    DUNGEON_TERRA: dungeonTerra,
  };
  return cachedCombatTextures;
};

let cachedCombatSceneTextures: Record<CombatSceneId, CombatEnvironmentTextures> | null = null;

export const generateCombatSceneTextures = (): Record<CombatSceneId, CombatEnvironmentTextures> => {
  if (cachedCombatSceneTextures) return cachedCombatSceneTextures;
  const baseByMap = generateCombatTextures();
  const size = 64;

  const createCombatSet = (
    drawTile: (ctx: CanvasRenderingContext2D) => void,
    drawWall: (ctx: CanvasRenderingContext2D) => void,
    accentColor: string
  ): CombatEnvironmentTextures => {
    const tileCanvas = createTileCanvas(size, drawTile);
    const wallCanvas = createTileCanvas(size, drawWall);
    return {
      tileDataUrl: tileCanvas.toDataURL('image/png'),
      wallDataUrl: wallCanvas.toDataURL('image/png'),
      accentColor,
    };
  };

  // Grass Plain: Sunlit meadow pavers
  const grassPlain = createCombatSet(
    (ctx) => {
      drawBeveledBlock(ctx, 0, 0, size, size, '#357a30', '#5eb854', '#1d4d1b', '#10300f');
      drawDitherPatch(ctx, 4, 4, size - 8, size - 8, '#46963e', 2, 2);
      ctx.strokeStyle = '#1e501c';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(5, 5, size - 10, size - 10);
      ctx.fillStyle = '#a7f3d0';
      ctx.fillRect(10, 12, 3, 2);
      ctx.fillRect(42, 46, 3, 2);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(22, 48, 2, 2);
      ctx.fillRect(48, 18, 2, 2);
    },
    (ctx) => {
      ctx.fillStyle = '#183518';
      ctx.fillRect(0, 0, size, size);
      for (let y = 0; y < size; y += 16) {
        const off = y % 32 === 0 ? 0 : 16;
        for (let x = off - 16; x < size; x += 32) {
          const bx = Math.max(0, x);
          const bw = Math.min(32, size - bx);
          drawBeveledBlock(ctx, bx, y, bw, 16, '#3f6212', '#65a30d', '#1a2e05', '#0f1b03');
        }
      }
    },
    '#4ade80'
  );

  // Dense Forest: Mossy woodland earth, fallen leaves & rootwork
  const denseForest = createCombatSet(
    (ctx) => {
      drawBeveledBlock(ctx, 0, 0, size, size, '#1d4423', '#316e38', '#0d2612', '#061509');
      drawDitherPatch(ctx, 4, 4, size - 8, size - 8, '#143319', 2, 2);
      ctx.strokeStyle = '#0c2310';
      ctx.lineWidth = 2;
      ctx.strokeRect(4, 4, size - 8, size - 8);
      ctx.fillStyle = '#15803d';
      ctx.fillRect(8, 10, 10, 4);
      ctx.fillRect(40, 44, 12, 5);
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(12, 11, 4, 2);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(26, 28, 8, 3);
      ctx.fillRect(46, 16, 5, 2);
    },
    (ctx) => {
      ctx.fillStyle = '#140c06';
      ctx.fillRect(0, 0, size, size);
      for (let x = 0; x < size; x += 16) {
        drawBeveledBlock(ctx, x, 0, 16, size, '#451a03', '#78350f', '#271002', '#140801');
      }
      ctx.fillStyle = '#166534';
      ctx.fillRect(0, 0, size, 10);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(4, 2, 12, 3);
      ctx.fillRect(36, 3, 14, 3);
    },
    '#10b981'
  );

  // Desert Sand: Golden wind-swept desert sandstone pavers & dunes
  const desertSand = createCombatSet(
    (ctx) => {
      drawBeveledBlock(ctx, 0, 0, size, size, '#d99b43', '#f5cb78', '#9c621c', '#5e380a');
      drawDitherPatch(ctx, 4, 4, size - 8, size - 8, '#e3ac56', 2, 2);
      ctx.fillStyle = '#f3d085';
      ctx.fillRect(8, 16, 24, 2);
      ctx.fillRect(28, 38, 26, 2);
      ctx.fillStyle = '#b77729';
      ctx.fillRect(10, 18, 22, 1);
      ctx.fillRect(30, 40, 24, 1);
      ctx.strokeStyle = '#925c1a';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(4, 4, size - 8, size - 8);
    },
    (ctx) => {
      ctx.fillStyle = '#5e380a';
      ctx.fillRect(0, 0, size, size);
      for (let y = 0; y < size; y += 16) {
        const off = y % 32 === 0 ? 0 : 16;
        for (let x = off - 16; x < size; x += 32) {
          const bx = Math.max(0, x);
          const bw = Math.min(32, size - bx);
          drawBeveledBlock(ctx, bx, y, bw, 16, '#b47427', '#dca04d', '#6e4210', '#402405');
        }
      }
    },
    '#fbbf24'
  );

  // Rocky Plain: Craggy grey slate & stony boulder flagstones
  const rockyPlain = createCombatSet(
    (ctx) => {
      drawBeveledBlock(ctx, 0, 0, size, size, '#57534e', '#87837e', '#292524', '#161413');
      drawDitherPatch(ctx, 5, 5, size - 10, size - 10, '#6b6762', 2, 2);
      ctx.strokeStyle = '#1c1917';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(8, 12);
      ctx.lineTo(28, 24);
      ctx.lineTo(22, 46);
      ctx.moveTo(28, 24);
      ctx.lineTo(52, 34);
      ctx.stroke();
      ctx.fillStyle = '#a8a29e';
      ctx.fillRect(12, 44, 6, 4);
      ctx.fillRect(42, 14, 7, 5);
    },
    (ctx) => {
      ctx.fillStyle = '#141211';
      ctx.fillRect(0, 0, size, size);
      for (let y = 0; y < size; y += 16) {
        const off = y % 32 === 0 ? 0 : 16;
        for (let x = off - 16; x < size; x += 32) {
          const bx = Math.max(0, x);
          const bw = Math.min(32, size - bx);
          drawBeveledBlock(ctx, bx, y, bw, 16, '#44403c', '#78716c', '#1c1917', '#0c0a09');
        }
      }
    },
    '#94a3b8'
  );

  // Bridge & Coast: Weathered timber planks & coastal masonry
  const bridgeCoast = createCombatSet(
    (ctx) => {
      ctx.fillStyle = '#451a03';
      ctx.fillRect(0, 0, size, size);
      for (let y = 0; y < size; y += 16) {
        drawBeveledBlock(ctx, 1, y + 1, size - 2, 14, '#92400e', '#b45309', '#451a03', '#271002');
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(6, y + 6, 3, 3);
        ctx.fillRect(size - 9, y + 6, 3, 3);
      }
    },
    (ctx) => {
      ctx.fillStyle = '#0c4a6e';
      ctx.fillRect(0, 0, size, size);
      drawBeveledBlock(ctx, 0, 0, size, 24, '#78350f', '#92400e', '#451a03', '#1e0b02');
      drawDitherPatch(ctx, 0, 24, size, size - 24, '#0284c7', 2, 2);
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(6, 34, 18, 2);
      ctx.fillRect(34, 48, 20, 2);
    },
    '#38bdf8'
  );

  // Town Courtyard: Royal cobblestone paving
  const townCourtyard = createCombatSet(
    (ctx) => {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 0, size, size);
      const half = Math.floor(size * 0.5);
      drawBeveledBlock(ctx, 1, 1, half - 1, half - 1, '#64748b', '#94a3b8', '#334155', '#1e293b');
      drawBeveledBlock(ctx, half, 1, size - half - 1, half - 1, '#58677d', '#8697ad', '#334155', '#1e293b');
      drawBeveledBlock(ctx, 1, half, half - 1, size - half - 1, '#58677d', '#8697ad', '#334155', '#1e293b');
      drawBeveledBlock(ctx, half, half, size - half - 1, size - half - 1, '#64748b', '#94a3b8', '#334155', '#1e293b');
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(8, 8, 6, 2);
      ctx.fillRect(40, 40, 6, 2);
    },
    (ctx) => {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, size, size);
      for (let y = 0; y < size; y += 16) {
        const off = y % 32 === 0 ? 0 : 16;
        for (let x = off - 16; x < size; x += 32) {
          const bx = Math.max(0, x);
          const bw = Math.min(32, size - bx);
          drawBeveledBlock(ctx, bx, y, bw, 16, '#475569', '#64748b', '#1e293b', '#0f172a');
        }
      }
    },
    '#60a5fa'
  );

  // Castle / Interior: Polished warm stonework and crimson/gold trim
  const castleInterior = createCombatSet(
    (ctx) => {
      drawBeveledBlock(ctx, 0, 0, size, size, '#78350f', '#b45309', '#451a03', '#271002');
      drawDitherPatch(ctx, 5, 5, size - 10, size - 10, '#92400e', 1, 2);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(5, 5, size - 10, size - 10);
    },
    (ctx) => {
      ctx.fillStyle = '#1c1917';
      ctx.fillRect(0, 0, size, size);
      drawBeveledBlock(ctx, 0, 0, size, 16, '#7f1d1d', '#b91c1c', '#450a0a', '#1c0505');
      drawBeveledBlock(ctx, 0, 16, size, size - 16, '#44403c', '#57534e', '#1c1917', '#0c0a09');
      ctx.fillStyle = '#facc15';
      ctx.fillRect(0, 14, size, 2);
    },
    '#f59e0b'
  );

  // Secret Rift: Cosmic fractured obsidian & magenta/cyan crystal cracks
  const secretRift = createCombatSet(
    (ctx) => {
      ctx.fillStyle = '#090314';
      ctx.fillRect(0, 0, size, size);
      drawBeveledBlock(ctx, 2, 2, size - 4, size - 4, '#24113d', '#4c1d95', '#110621', '#070210');
      ctx.strokeStyle = '#e879f9';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(8, 52);
      ctx.lineTo(28, 30);
      ctx.lineTo(54, 10);
      ctx.stroke();
      ctx.fillStyle = '#22d3ee';
      ctx.fillRect(30, 32, 4, 4);
    },
    (ctx) => {
      ctx.fillStyle = '#05010a';
      ctx.fillRect(0, 0, size, size);
      drawBeveledBlock(ctx, 0, 0, size, size, '#1e0b36', '#581c87', '#0e041d', '#05010a');
      ctx.fillStyle = '#f0abfc';
      ctx.fillRect(size * 0.5 - 2, 8, 4, size - 16);
    },
    '#e879f9'
  );

  cachedCombatSceneTextures = {
    grass_plain: grassPlain,
    dense_forest: denseForest,
    desert_sand: desertSand,
    rocky_plain: rockyPlain,
    bridge_coast: bridgeCoast,
    town_courtyard: townCourtyard,
    castle_interior: castleInterior,
    dungeon_preludio: baseByMap.DUNGEON_PRELUDIO_1,
    dungeon_passagem: baseByMap.DUNGEON_PASSAGEM_1,
    dungeon_desafio: baseByMap.DUNGEON_DESAFIO_1,
    dungeon_terra: baseByMap.DUNGEON_TERRA_1,
    dungeon_fogo: baseByMap.DUNGEON_FOGO_1,
    dungeon_agua: baseByMap.DUNGEON_AGUA_1,
    dungeon_ar: baseByMap.DUNGEON_AR_1,
    dungeon_final: baseByMap.DUNGEON_FINAL_1,
    secret_rift: secretRift,
  };
  return cachedCombatSceneTextures;
};

