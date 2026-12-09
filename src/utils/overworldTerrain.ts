import { MapTile } from '../types';

export interface OverworldTerrainCache {
  tileSize: number;
  grassVariants: HTMLCanvasElement[];
  desertVariants: HTMLCanvasElement[];
  marshVariants: HTMLCanvasElement[];
  forestTrunks: HTMLCanvasElement[][]; // [mask 0..15][variant 0..1]
  forestLeavesFrames: HTMLCanvasElement[][][]; // [swayIdx 0..4][mask 0..15][variant 0..1]
  desertEdgeN: HTMLCanvasElement;
  desertEdgeE: HTMLCanvasElement;
  desertEdgeS: HTMLCanvasElement;
  desertEdgeW: HTMLCanvasElement;
  desertCornerNW: HTMLCanvasElement;
  desertCornerNE: HTMLCanvasElement;
  desertCornerSW: HTMLCanvasElement;
  desertCornerSE: HTMLCanvasElement;
  marshEdgeN: HTMLCanvasElement;
  marshEdgeE: HTMLCanvasElement;
  marshEdgeS: HTMLCanvasElement;
  marshEdgeW: HTMLCanvasElement;
  marshCornerNW: HTMLCanvasElement;
  marshCornerNE: HTMLCanvasElement;
  marshCornerSW: HTMLCanvasElement;
  marshCornerSE: HTMLCanvasElement;
  shoreEdgeN: HTMLCanvasElement;
  shoreEdgeE: HTMLCanvasElement;
  shoreEdgeS: HTMLCanvasElement;
  shoreEdgeW: HTMLCanvasElement;
  shoreRockN: HTMLCanvasElement;
  shoreRockE: HTMLCanvasElement;
  shoreRockS: HTMLCanvasElement;
  shoreRockW: HTMLCanvasElement;
  shoreOuterNW: HTMLCanvasElement;
  shoreOuterNE: HTMLCanvasElement;
  shoreOuterSW: HTMLCanvasElement;
  shoreOuterSE: HTMLCanvasElement;
  shoreRockOuterNW: HTMLCanvasElement;
  shoreRockOuterNE: HTMLCanvasElement;
  shoreRockOuterSW: HTMLCanvasElement;
  shoreRockOuterSE: HTMLCanvasElement;
  landRoundNW: HTMLCanvasElement;
  landRoundNE: HTMLCanvasElement;
  landRoundSW: HTMLCanvasElement;
  landRoundSE: HTMLCanvasElement;
  rockRoundNW: HTMLCanvasElement;
  rockRoundNE: HTMLCanvasElement;
  rockRoundSW: HTMLCanvasElement;
  rockRoundSE: HTMLCanvasElement;
}

const BAYER_2X2 = [
  [0, 2],
  [3, 1],
];

const createTile = (size: number, draw: (ctx: CanvasRenderingContext2D) => void): HTMLCanvasElement => {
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

const drawDither = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  threshold: 1 | 2 | 3 = 2
) => {
  ctx.fillStyle = color;
  const sx = Math.floor(x);
  const sy = Math.floor(y);
  const ex = Math.floor(x + w);
  const ey = Math.floor(y + h);
  for (let py = sy; py < ey; py++) {
    const by = py & 1;
    for (let px = sx; px < ex; px++) {
      const bx = px & 1;
      if (BAYER_2X2[by][bx] < threshold) {
        ctx.fillRect(px, py, 1, 1);
      }
    }
  }
};

export function hashOverworldTile(x: number, y: number): number {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return (h ^ (h >> 16)) >>> 0;
}

const drawGrassCluster = (ctx: CanvasRenderingContext2D, cx: number, cy: number, h: number) => {
  ctx.fillStyle = '#144219';
  ctx.fillRect(cx - 2, cy + h - 1, 6, 2);

  ctx.fillStyle = '#33993d';
  ctx.fillRect(cx, cy, 2, h);
  ctx.fillRect(cx + 2, cy + 1, 2, h - 1);
  ctx.fillRect(cx - 2, cy + 2, 2, h - 2);

  ctx.fillStyle = '#86efac';
  ctx.fillRect(cx, cy - 1, 1, 2);
  ctx.fillRect(cx + 2, cy, 1, 1);
};

const drawPineTrunk = (
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number
) => {
  const w = 14 * scale;
  const h = 20 * scale;

  // Soft forest floor contact shadow (stationary)
  ctx.fillStyle = 'rgba(5, 16, 8, 0.55)';
  ctx.beginPath();
  ctx.ellipse(cx + 1, cy + h * 0.46, w * 0.72, 3.8 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  // Bark trunk (stationary)
  ctx.fillStyle = '#1f0d04';
  ctx.fillRect(Math.floor(cx - 2.5 * scale), Math.floor(cy + h * 0.14), Math.ceil(5 * scale), Math.ceil(6.5 * scale));
  ctx.fillStyle = '#5c2b0e';
  ctx.fillRect(Math.floor(cx - 1.5 * scale), Math.floor(cy + h * 0.14), Math.ceil(3 * scale), Math.ceil(5.5 * scale));
  ctx.fillStyle = '#92400e';
  ctx.fillRect(Math.floor(cx - 1 * scale), Math.floor(cy + h * 0.14), Math.ceil(1.2 * scale), Math.ceil(4.5 * scale));
};

const drawPineLeaves = (
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  tint: 'emerald' | 'deep' | 'sunlit' = 'emerald',
  windLean = 0
) => {
  const w = 14 * scale;
  const h = 20 * scale;

  const palettes = {
    emerald: [
      ['#063d1e', '#15803d', '#22c55e'],
      ['#0b5328', '#16a34a', '#4ade80'],
      ['#146e36', '#22c55e', '#86efac'],
    ],
    deep: [
      ['#042c15', '#0f5e2c', '#16a34a'],
      ['#073d1d', '#15803d', '#22c55e'],
      ['#0f5329', '#16a34a', '#4ade80'],
    ],
    sunlit: [
      ['#0b4620', '#16a34a', '#4ade80'],
      ['#155e2c', '#22c55e', '#86efac'],
      ['#1e7a3a', '#4ade80', '#bbf7d0'],
    ],
  }[tint];

  const drawTier = (
    topY: number,
    botY: number,
    halfW: number,
    tipShift: number,
    baseShift: number,
    dark: string,
    mid: string,
    lit: string
  ) => {
    const tipX = cx + tipShift;
    const baseCx = cx + baseShift;

    ctx.fillStyle = '#041f0e';
    ctx.beginPath();
    ctx.moveTo(tipX, topY - 1);
    ctx.lineTo(baseCx + halfW + 1, botY + 1);
    ctx.lineTo(baseCx - halfW - 1, botY + 1);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.moveTo(tipX, topY);
    ctx.lineTo(baseCx + halfW, botY);
    ctx.lineTo(baseCx - halfW, botY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = mid;
    ctx.beginPath();
    ctx.moveTo(tipX, topY);
    ctx.lineTo(baseCx + halfW * 0.16, botY);
    ctx.lineTo(baseCx - halfW, botY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = lit;
    ctx.fillRect(
      Math.floor((tipX + baseCx) * 0.5 - halfW * 0.45),
      Math.floor(topY + (botY - topY) * 0.38),
      Math.max(2, Math.floor(halfW * 0.35)),
      2
    );
  };

  drawTier(cy - h * 0.15, cy + h * 0.28, w * 0.62, windLean * 0.5, windLean * 0.2, palettes[0][0], palettes[0][1], palettes[0][2]);
  drawTier(cy - h * 0.42, cy + h * 0.05, w * 0.52, windLean * 0.95, windLean * 0.45, palettes[1][0], palettes[1][1], palettes[1][2]);
  drawTier(cy - h * 0.66, cy - h * 0.18, w * 0.38, windLean * 1.35, windLean * 0.75, palettes[2][0], palettes[2][1], palettes[2][2]);

  ctx.fillStyle = '#dcfce7';
  ctx.fillRect(Math.floor(cx + windLean * 1.1 - 1.2 * scale), Math.floor(cy - h * 0.48), Math.max(2, Math.floor(2.2 * scale)), 2);
};

const drawGrassBase = (ctx: CanvasRenderingContext2D, tileSize: number) => {
  ctx.fillStyle = '#256c2b';
  ctx.fillRect(0, 0, tileSize, tileSize);
  drawDither(ctx, 0, 0, tileSize, tileSize, '#1c5422', 1);
  drawDither(ctx, 2, 2, tileSize * 0.45, tileSize * 0.42, '#2d7d34', 1);
  drawDither(ctx, tileSize * 0.48, tileSize * 0.52, tileSize * 0.45, tileSize * 0.42, '#2d7d34', 1);
};

const drawDesertBase = (ctx: CanvasRenderingContext2D, tileSize: number) => {
  ctx.fillStyle = '#d97706';
  ctx.fillRect(0, 0, tileSize, tileSize);
  drawDither(ctx, 0, 0, tileSize, tileSize, '#b45309', 1);

  // Seamless repeating dune wave across tile boundaries
  ctx.fillStyle = '#f59e0b';
  for (let x = 0; x < tileSize; x++) {
    const wave = Math.sin((x / tileSize) * Math.PI * 2) * 3;
    const bandTop = Math.floor(8 + wave);
    ctx.fillRect(x, bandTop, 1, 5);
    const band2Top = Math.floor(26 + wave);
    ctx.fillRect(x, band2Top, 1, 4);
  }
  drawDither(ctx, 0, 12, tileSize, 5, '#b45309', 1);
  drawDither(ctx, 0, 30, tileSize, 5, '#92400e', 1);
};

const drawMarshBase = (ctx: CanvasRenderingContext2D, tileSize: number) => {
  // Craggy dark volcanic basalt & obsidian rock bed
  ctx.fillStyle = '#1c1917';
  ctx.fillRect(0, 0, tileSize, tileSize);
  drawDither(ctx, 0, 0, tileSize, tileSize, '#141110', 1);
  drawDither(ctx, 2, 2, tileSize - 4, tileSize - 4, '#292524', 1);
};

const buildDirectionalFeather = (
  tileSize: number,
  dir: 'N' | 'E' | 'S' | 'W',
  mainColor: string,
  accentColor: string,
  darkRim: string
): HTMLCanvasElement =>
  createTile(tileSize, (ctx) => {
    const depth = 9;
    for (let i = 0; i < tileSize; i++) {
      const wave = Math.round(Math.sin(i * 0.32) * 1.8 + Math.cos(i * 0.55) * 1.1);
      const reach = Math.max(3, depth + wave);
      for (let d = 0; d < reach; d++) {
        const px = dir === 'W' ? d : dir === 'E' ? tileSize - 1 - d : i;
        const py = dir === 'N' ? d : dir === 'S' ? tileSize - 1 - d : i;
        const bayer = BAYER_2X2[py & 1][px & 1];
        if (d < 3) {
          ctx.fillStyle = d === 0 && (i % 3 === 0) ? darkRim : mainColor;
          ctx.fillRect(px, py, 1, 1);
        } else if (d < 6 && bayer < 3) {
          ctx.fillStyle = accentColor;
          ctx.fillRect(px, py, 1, 1);
        } else if (bayer < 1) {
          ctx.fillStyle = accentColor;
          ctx.fillRect(px, py, 1, 1);
        }
      }
    }
  });

const buildCornerFeather = (
  tileSize: number,
  corner: 'NW' | 'NE' | 'SW' | 'SE',
  mainColor: string,
  accentColor: string
): HTMLCanvasElement =>
  createTile(tileSize, (ctx) => {
    const r = 10;
    for (let dy = 0; dy < r; dy++) {
      for (let dx = 0; dx < r; dx++) {
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > r) continue;
        const px = corner === 'NW' || corner === 'SW' ? dx : tileSize - 1 - dx;
        const py = corner === 'NW' || corner === 'NE' ? dy : tileSize - 1 - dy;
        const bayer = BAYER_2X2[py & 1][px & 1];
        if (dist < 4.5 || (dist < 7.5 && bayer < 2) || (dist < 9.5 && bayer < 1)) {
          ctx.fillStyle = dist < 4.5 ? mainColor : accentColor;
          ctx.fillRect(px, py, 1, 1);
        }
      }
    }
  });

const buildShoreEdge = (
  tileSize: number,
  dir: 'N' | 'E' | 'S' | 'W',
  isRocky: boolean
): HTMLCanvasElement =>
  createTile(tileSize, (ctx) => {
    const lipColor = isRocky ? '#475569' : '#d6b87c';
    const lipDark = isRocky ? '#1e293b' : '#9c7f49';
    const shallow1 = '#38bdf8';
    const shallow2 = '#0ea5e9';
    for (let i = 0; i < tileSize; i++) {
      const wave = Math.round(Math.sin(i * 0.25) * 1.4);
      const sandReach = Math.max(2, 3 + Math.round(wave * 0.6));
      const shallowReach = 8 + wave;
      for (let d = 0; d < shallowReach; d++) {
        const px = dir === 'W' ? d : dir === 'E' ? tileSize - 1 - d : i;
        const py = dir === 'N' ? d : dir === 'S' ? tileSize - 1 - d : i;
        const bayer = BAYER_2X2[py & 1][px & 1];
        if (d < sandReach) {
          ctx.fillStyle = d === sandReach - 1 ? lipDark : lipColor;
          ctx.fillRect(px, py, 1, 1);
        } else if (d < sandReach + 3) {
          ctx.fillStyle = shallow1;
          ctx.fillRect(px, py, 1, 1);
        } else if (bayer < 2) {
          ctx.fillStyle = shallow2;
          ctx.fillRect(px, py, 1, 1);
        }
      }
    }
  });

const buildShoreOuterCorner = (
  tileSize: number,
  corner: 'NW' | 'NE' | 'SW' | 'SE',
  isRocky = false
): HTMLCanvasElement =>
  createTile(tileSize, (ctx) => {
    const maxR = 10;
    const lipMain = isRocky ? '#44403c' : '#d6b87c';
    const lipDark = isRocky ? '#1c1917' : '#9c7f49';
    for (let dy = 0; dy < maxR; dy++) {
      for (let dx = 0; dx < maxR; dx++) {
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > maxR) continue;
        const px = corner === 'NW' || corner === 'SW' ? dx : tileSize - 1 - dx;
        const py = corner === 'NW' || corner === 'NE' ? dy : tileSize - 1 - dy;
        const bayer = BAYER_2X2[py & 1][px & 1];
        if (dist < 3.2) {
          ctx.fillStyle = dist > 2.2 ? lipDark : lipMain;
          ctx.fillRect(px, py, 1, 1);
        } else if (dist < 6.2) {
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(px, py, 1, 1);
        } else if (bayer < 2) {
          ctx.fillStyle = '#0ea5e9';
          ctx.fillRect(px, py, 1, 1);
        }
      }
    }
  });

const buildLandRoundCorner = (
  tileSize: number,
  corner: 'NW' | 'NE' | 'SW' | 'SE',
  isRocky = false
): HTMLCanvasElement =>
  createTile(tileSize, (ctx) => {
    const r = 9;
    const lipColor = isRocky ? '#44403c' : '#d6b87c';
    for (let dy = 0; dy < r; dy++) {
      for (let dx = 0; dx < r; dx++) {
        // Round outside corner: pixels closer to outer vertex become water/shore
        const ix = r - 1 - dx;
        const iy = r - 1 - dy;
        const distFromArcCenter = Math.sqrt(ix * ix + iy * iy);
        if (distFromArcCenter <= r - 2) continue;

        const px = corner === 'NW' || corner === 'SW' ? dx : tileSize - 1 - dx;
        const py = corner === 'NW' || corner === 'NE' ? dy : tileSize - 1 - dy;
        if (distFromArcCenter > r + 0.6) {
          const bayer = BAYER_2X2[py & 1][px & 1];
          ctx.fillStyle = bayer === 0 ? '#1d4ba3' : '#153478';
          ctx.fillRect(px, py, 1, 1);
        } else if (distFromArcCenter > r - 0.5) {
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(px, py, 1, 1);
        } else {
          ctx.fillStyle = lipColor;
          ctx.fillRect(px, py, 1, 1);
        }
      }
    }
  });

interface MountainMapCache {
  rows: number;
  cols: number;
  distToNonM: Float32Array;
  tileCanvases: Map<number, HTMLCanvasElement>;
}

const mountainCacheByMapAndSize = new WeakMap<MapTile[][], Map<number, MountainMapCache>>();

const hash2D = (ix: number, iy: number): number => {
  let h = (Math.imul(ix, 374761393) + Math.imul(iy, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};

const smoothValueNoise = (x: number, y: number): number => {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2D(ix, iy);
  const b = hash2D(ix + 1, iy);
  const c = hash2D(ix, iy + 1);
  const d = hash2D(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
};

const ridgeNoise = (x: number, y: number): number => {
  const v = smoothValueNoise(x, y);
  return 1.0 - Math.abs(v * 2.0 - 1.0);
};

const getMountainMapCache = (map: MapTile[][], tileSize: number): MountainMapCache => {
  let bySize = mountainCacheByMapAndSize.get(map);
  if (!bySize) {
    bySize = new Map();
    mountainCacheByMapAndSize.set(map, bySize);
  }
  const existing = bySize.get(tileSize);
  const rows = map.length;
  const cols = map[0]?.length || 0;
  if (existing && existing.rows === rows && existing.cols === cols) {
    return existing;
  }

  // 2-pass Chamfer distance transform from non-'M' tiles to gauge mountain depth
  const distToNonM = new Float32Array(rows * cols);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      distToNonM[y * cols + x] = map[y][x] === 'M' ? 999 : 0;
    }
  }
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const idx = y * cols + x;
      let d = distToNonM[idx];
      if (d === 0) continue;
      if (x > 0) d = Math.min(d, distToNonM[idx - 1] + 1);
      if (y > 0) d = Math.min(d, distToNonM[idx - cols] + 1);
      if (x > 0 && y > 0) d = Math.min(d, distToNonM[idx - cols - 1] + 1.414);
      if (x < cols - 1 && y > 0) d = Math.min(d, distToNonM[idx - cols + 1] + 1.414);
      distToNonM[idx] = d;
    }
  }
  for (let y = rows - 1; y >= 0; y--) {
    for (let x = cols - 1; x >= 0; x--) {
      const idx = y * cols + x;
      let d = distToNonM[idx];
      if (d === 0) continue;
      if (x < cols - 1) d = Math.min(d, distToNonM[idx + 1] + 1);
      if (y < rows - 1) d = Math.min(d, distToNonM[idx + cols] + 1);
      if (x < cols - 1 && y < rows - 1) d = Math.min(d, distToNonM[idx + cols + 1] + 1.414);
      if (x > 0 && y < rows - 1) d = Math.min(d, distToNonM[idx + cols - 1] + 1.414);
      distToNonM[idx] = d;
    }
  }

  const created: MountainMapCache = {
    rows,
    cols,
    distToNonM,
    tileCanvases: new Map(),
  };
  bySize.set(tileSize, created);
  return created;
};

// Original slate-blue & icy-white mountain palette matching the game's style
const MOUNTAIN_PALETTE: ReadonlyArray<readonly [number, number, number]> = [
  [15, 23, 42],    // 0: deepest valley cleft / shadow base (#0f172a)
  [30, 41, 59],    // 1: dark SE navy slope (#1e293b)
  [51, 65, 85],    // 2: mid-dark slate foothill (#334155)
  [71, 85, 105],   // 3: medium slate stone (#475569)
  [100, 116, 139], // 4: sunlit blue-grey slope (#64748b)
  [148, 163, 184], // 5: bright cool slate shoulder (#94a3b8)
  [147, 197, 253], // 6: icy light-blue ridge edge (#93c5fd)
  [255, 255, 255], // 7: snowy white ridge crest (#ffffff)
];

// Dark volcanic obsidian & ember-rim palette for Monte Gulg Island
const VOLCANO_MOUNTAIN_PALETTE: ReadonlyArray<readonly [number, number, number]> = [
  [12, 10, 9],     // 0: obsidian base shadow (#0c0a09)
  [28, 25, 23],    // 1: dark volcanic slope (#1c1917)
  [41, 37, 36],    // 2: mid-dark basalt (#292524)
  [68, 64, 60],    // 3: rugged charcoal rock (#44403c)
  [87, 83, 78],    // 4: lit ash-stone slope (#57534e)
  [120, 113, 108], // 5: upper volcanic crag (#78716c)
  [180, 68, 20],   // 6: heated magma-lit caldera rim (#b44414)
  [249, 115, 22],  // 7: glowing volcanic ridge crest (#f97316)
];

const getMountainTileCanvas = (
  map: MapTile[][],
  mapX: number,
  mapY: number,
  tileSize: number
): HTMLCanvasElement => {
  const mCache = getMountainMapCache(map, tileSize);
  const key = (mapY << 12) | mapX;
  const cached = mCache.tileCanvases.get(key);
  if (cached) return cached;
  const isVolcanoIsland = mapX >= 126 && mapY >= 85;
  const activePalette = isVolcanoIsland ? VOLCANO_MOUNTAIN_PALETTE : MOUNTAIN_PALETTE;

  const { rows, cols, distToNonM } = mCache;

  const isTileM = (tx: number, ty: number): boolean => {
    if (ty < 0 || ty >= rows || tx < 0 || tx >= cols) return false;
    return map[ty][tx] === 'M';
  };
  const sampleTileDist = (tx: number, ty: number): number => {
    if (ty < 0 || ty >= rows || tx < 0 || tx >= cols) return 0;
    return distToNonM[ty * cols + tx];
  };

  // Chunky 16x16 SNES-style texel grid (2x2 px blocks at tileSize=32) to match the game's retro sprites
  const G = Math.max(12, Math.round(tileSize / 2));

  // Blocky square-beveled occupancy inside any 'M' tile (connects flush on shared edges, chunky stepped corners on open edges)
  const isPointSolid = (wx: number, wy: number): boolean => {
    const tx = Math.floor(wx);
    const ty = Math.floor(wy);
    if (!isTileM(tx, ty)) return false;

    const fx = wx - tx; // [0..1)
    const fy = wy - ty; // [0..1)

    const hasN = isTileM(tx, ty - 1);
    const hasE = isTileM(tx + 1, ty);
    const hasS = isTileM(tx, ty + 1);
    const hasW = isTileM(tx - 1, ty);

    // Slight chunky 1-texel jaggedness only on open borders (keeps shape noticeably square/blocky)
    const edgeJitter = (smoothValueNoise(wx * 4.5, wy * 4.5) - 0.5) * 0.08;
    const margin = 0.11 + edgeJitter;

    if (!hasN && fy < margin) return false;
    if (!hasS && fy > 1 - margin * 0.85) return false;
    if (!hasW && fx < margin) return false;
    if (!hasE && fx > 1 - margin) return false;

    // Crisp square-beveled outer corners (chamfered slightly, not overly rounded)
    const cornerCut = 0.25 + edgeJitter * 0.6;
    if (!hasN && !hasW && fx + fy < cornerCut) return false;
    if (!hasN && !hasE && (1 - fx) + fy < cornerCut) return false;
    if (!hasS && !hasW && fx + (1 - fy) < cornerCut) return false;
    if (!hasS && !hasE && (1 - fx) + (1 - fy) < cornerCut) return false;

    return true;
  };

  // Smooth elevation & continuous ridge/valley fields across tile boundaries
  const sampleSmoothDepth = (wx: number, wy: number) => {
    const tx0 = Math.floor(wx - 0.5);
    const ty0 = Math.floor(wy - 0.5);
    const fx = wx - 0.5 - tx0;
    const fy = wy - 0.5 - ty0;

    const o00 = isTileM(tx0, ty0) ? 1 : 0;
    const o10 = isTileM(tx0 + 1, ty0) ? 1 : 0;
    const o01 = isTileM(tx0, ty0 + 1) ? 1 : 0;
    const o11 = isTileM(tx0 + 1, ty0 + 1) ? 1 : 0;
    const rawOcc =
      o00 * (1 - fx) * (1 - fy) +
      o10 * fx * (1 - fy) +
      o01 * (1 - fx) * fy +
      o11 * fx * fy;

    const d00 = sampleTileDist(tx0, ty0);
    const d10 = sampleTileDist(tx0 + 1, ty0);
    const d01 = sampleTileDist(tx0, ty0 + 1);
    const d11 = sampleTileDist(tx0 + 1, ty0 + 1);
    const smoothDist =
      d00 * (1 - fx) * (1 - fy) +
      d10 * fx * (1 - fy) +
      d01 * (1 - fx) * fy +
      d11 * fx * fy;

    return { rawOcc, smoothDist };
  };

  const evalElev = (wx: number, wy: number) => {
    const { rawOcc, smoothDist } = sampleSmoothDepth(wx, wy);
    const edgeFade = Math.max(0, Math.min(1, (rawOcc - 0.44) / 0.46));
    const interiorBoost = 0.62 + 0.38 * Math.min(1, Math.max(0, smoothDist - 0.35) / 1.65);
    const envelope = Math.pow(edgeFade, 0.68) * interiorBoost;

    const w1 = smoothValueNoise(wx * 0.48 + 3.1, wy * 0.48 - 1.7) - 0.5;
    const w2 = smoothValueNoise(wx * 0.48 - 5.4, wy * 0.48 + 2.9) - 0.5;
    const ux = wx + w1 * 0.55;
    const vy = wy + w2 * 0.55;
    const u = ux * 0.85 + vy * 0.52;
    const v = -ux * 0.42 + vy * 0.90;

    const r1 = ridgeNoise(u * 0.85 + 11.3, v * 0.80 + 5.7);
    const r2 = ridgeNoise(u * 1.55 - 3.9, v * 1.62 + 17.1);
    const rockChunk = smoothValueNoise(wx * 3.2 + 1.2, wy * 3.2 - 2.3) - 0.5;

    const ridgeShape = 0.26 + 0.52 * Math.pow(r1, 1.25) + 0.22 * Math.pow(r2, 1.15) * (0.35 + 0.65 * r1);
    const elev = envelope * ridgeShape + edgeFade * rockChunk * 0.065;
    return { elev, edgeFade, r1 };
  };

  const pad = 2;
  const gridW = G + pad * 2;
  const solid = new Uint8Array(gridW * gridW);
  const elevBuf = new Float32Array(gridW * gridW);
  const edgeFadeBuf = new Float32Array(gridW * gridW);
  const ridgeBuf = new Float32Array(gridW * gridW);

  for (let ty = -pad; ty < G + pad; ty++) {
    const wy = mapY + (ty + 0.5) / G;
    const rowOff = (ty + pad) * gridW;
    for (let tx = -pad; tx < G + pad; tx++) {
      const wx = mapX + (tx + 0.5) / G;
      const bufIdx = rowOff + (tx + pad);
      if (isPointSolid(wx, wy)) {
        solid[bufIdx] = 1;
      }
      const { elev, edgeFade, r1 } = evalElev(wx, wy);
      elevBuf[bufIdx] = elev;
      edgeFadeBuf[bufIdx] = edgeFade;
      ridgeBuf[bufIdx] = r1;
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = tileSize;
  canvas.height = tileSize;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = false;
    const eps2 = 2 / G;

    for (let ty = 0; ty < G; ty++) {
      const py0 = Math.floor((ty * tileSize) / G);
      const py1 = Math.floor(((ty + 1) * tileSize) / G);
      const ph = Math.max(1, py1 - py0);

      for (let tx = 0; tx < G; tx++) {
        const px0 = Math.floor((tx * tileSize) / G);
        const px1 = Math.floor(((tx + 1) * tileSize) / G);
        const pw = Math.max(1, px1 - px0);

        const sIdx = (ty + pad) * gridW + (tx + pad);

        if (!solid[sIdx]) {
          // Subtle chunky shadow beneath southern edge
          if (solid[sIdx - gridW]) {
            ctx.fillStyle = 'rgba(9, 13, 22, 0.28)';
            ctx.fillRect(px0, py0, pw, Math.max(1, Math.floor(ph * 0.6)));
          }
          continue;
        }

        const nSolid = solid[sIdx - gridW];
        const sSolid = solid[sIdx + gridW];
        const wSolid = solid[sIdx - 1];
        const eSolid = solid[sIdx + 1];

        // Crisp dark outline matching original #090d16
        if (!nSolid || !sSolid || !wSolid || !eSolid) {
          ctx.fillStyle = '#090d16';
          ctx.fillRect(px0, py0, pw, ph);
          continue;
        }

        const eC = elevBuf[sIdx];
        const edgeFade = edgeFadeBuf[sIdx];
        const r1 = ridgeBuf[sIdx];

        const eL = elevBuf[sIdx - 1];
        const eR = elevBuf[sIdx + 1];
        const eU = elevBuf[sIdx - gridW];
        const eD = elevBuf[sIdx + gridW];
        const gx = (eR - eL) / eps2;
        const gy = (eD - eU) / eps2;

        // Upper-left sunlight -> East/SE deep slate shadow
        const slopeDot = gx * 0.75 + gy * 0.65;
        const slopeLight = Math.tanh(slopeDot * 0.78) * 0.30;

        // Curvature detects sharp ridge spines vs valleys
        const eAvg = 0.25 * (eL + eR + eU + eD);
        const curvature = eC - eAvg;

        const crestBoost = Math.max(0, curvature * 14.5) * (0.45 + 0.55 * edgeFade);
        const valleyShadow = Math.max(0, -curvature * 10.5);

        // Anchor southern foothills darker into the base
        const nearBottom = ty + pad + 2 < gridW && !solid[sIdx + gridW * 2];
        const baseShadow = (nearBottom ? 0.14 : 0) + (1 - edgeFade) * 0.14;

        // Subtle ridge crown on high spines (icy on regular mountains, subtle ember glow on volcano rim)
        const crestGlow = isVolcanoIsland
          ? (eC > 0.46 && r1 > 0.72 && curvature > 0.008 ? 0.22 : 0)
          : (eC > 0.54 && r1 > 0.72 && curvature > 0.008 ? 0.18 : 0);

        const dither = (BAYER_2X2[ty & 1][tx & 1] - 1.5) * 0.03;

        let tone =
          0.38 +
          slopeLight +
          (eC - 0.34) * 0.22 +
          crestBoost +
          crestGlow -
          valleyShadow -
          baseShadow +
          dither;

        tone = Math.max(0, Math.min(0.999, tone));
        const band = Math.min(7, Math.floor(tone * 8));
        const rgb = activePalette[band];
        ctx.fillStyle = `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
        ctx.fillRect(px0, py0, pw, ph);
      }
    }
  }

  mCache.tileCanvases.set(key, canvas);
  return canvas;
};

const buildForestTrunkTile = (tileSize: number, mask: number, variant: number): HTMLCanvasElement =>
  createTile(tileSize, (ctx) => {
    const hasN = (mask & 1) !== 0;
    const hasE = (mask & 2) !== 0;
    const hasS = (mask & 4) !== 0;
    const hasW = (mask & 8) !== 0;

    // Soft organic forest floor moss shadow (stationary)
    const padN = hasN ? 0 : 6;
    const padE = hasE ? 0 : 6;
    const padS = hasS ? 0 : 4;
    const padW = hasW ? 0 : 6;

    ctx.fillStyle = 'rgba(13, 44, 17, 0.72)';
    ctx.beginPath();
    ctx.roundRect(
      padW,
      padN,
      tileSize - padW - padE,
      tileSize - padN - padS,
      [
        !hasN && !hasW ? 14 : 0,
        !hasN && !hasE ? 14 : 0,
        !hasS && !hasE ? 12 : 0,
        !hasS && !hasW ? 12 : 0,
      ]
    );
    ctx.fill();

    if (!hasN) drawDither(ctx, padW + 3, 2, tileSize - padW - padE - 6, 5, '#123915', 1);
    if (!hasS) drawDither(ctx, padW + 3, tileSize - 6, tileSize - padW - padE - 6, 4, '#123915', 1);

    if (variant === 1 && !hasS) {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(10, tileSize - 7, 2, 2);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(9, tileSize - 9, 4, 2);
    }

    if (hasN) drawPineTrunk(ctx, tileSize * (variant === 0 ? 0.34 : 0.62), tileSize * 0.14, 0.85);
    if (hasW) drawPineTrunk(ctx, tileSize * 0.14, tileSize * (variant === 0 ? 0.56 : 0.42), 0.9);
    if (hasE) drawPineTrunk(ctx, tileSize * 0.86, tileSize * (variant === 0 ? 0.44 : 0.58), 0.9);

    if (variant === 0) {
      drawPineTrunk(ctx, tileSize * 0.32, tileSize * 0.36, 0.92);
      drawPineTrunk(ctx, tileSize * 0.72, tileSize * 0.42, 0.88);
      drawPineTrunk(ctx, tileSize * 0.50, tileSize * 0.72, 1.05);
    } else {
      drawPineTrunk(ctx, tileSize * 0.28, tileSize * 0.46, 0.95);
      drawPineTrunk(ctx, tileSize * 0.66, tileSize * 0.34, 0.96);
      drawPineTrunk(ctx, tileSize * 0.54, tileSize * 0.74, 1.0);
    }

    if (hasS) drawPineTrunk(ctx, tileSize * (variant === 0 ? 0.24 : 0.76), tileSize * 0.88, 0.88);
  });

const buildForestLeavesTile = (tileSize: number, mask: number, variant: number, windLean: number): HTMLCanvasElement =>
  createTile(tileSize, (ctx) => {
    const hasN = (mask & 1) !== 0;
    const hasE = (mask & 2) !== 0;
    const hasS = (mask & 4) !== 0;
    const hasW = (mask & 8) !== 0;

    if (hasN) {
      drawPineLeaves(ctx, tileSize * (variant === 0 ? 0.34 : 0.62), tileSize * 0.14, 0.85, 'deep', windLean);
    }
    if (hasW) {
      drawPineLeaves(ctx, tileSize * 0.14, tileSize * (variant === 0 ? 0.56 : 0.42), 0.9, 'deep', windLean * 0.9);
    }
    if (hasE) {
      drawPineLeaves(ctx, tileSize * 0.86, tileSize * (variant === 0 ? 0.44 : 0.58), 0.9, 'emerald', windLean * 1.05);
    }

    if (variant === 0) {
      drawPineLeaves(ctx, tileSize * 0.32, tileSize * 0.36, 0.92, 'emerald', windLean);
      drawPineLeaves(ctx, tileSize * 0.72, tileSize * 0.42, 0.88, 'sunlit', windLean * 1.1);
      drawPineLeaves(ctx, tileSize * 0.50, tileSize * 0.72, 1.05, 'emerald', windLean * 0.95);
    } else {
      drawPineLeaves(ctx, tileSize * 0.28, tileSize * 0.46, 0.95, 'deep', windLean * 0.9);
      drawPineLeaves(ctx, tileSize * 0.66, tileSize * 0.34, 0.96, 'sunlit', windLean * 1.1);
      drawPineLeaves(ctx, tileSize * 0.54, tileSize * 0.74, 1.0, 'emerald', windLean);
    }

    if (hasS) {
      drawPineLeaves(ctx, tileSize * (variant === 0 ? 0.24 : 0.76), tileSize * 0.88, 0.88, 'deep', windLean);
    }
  });

const terrainCacheBySize = new Map<number, OverworldTerrainCache>();

export function getOverworldTerrainCache(tileSize: number): OverworldTerrainCache {
  const existing = terrainCacheBySize.get(tileSize);
  if (existing) return existing;

  // 1. 4 Grass Variants (variants 2 & 3 hold real flower base anchors; petals sway dynamically in drawOverworldTile)
  const grassVariants = [0, 1, 2, 3].map((variant) =>
    createTile(tileSize, (ctx) => {
      drawGrassBase(ctx, tileSize);

      if (variant === 0) {
        drawGrassCluster(ctx, 8, 10, 4);
        drawGrassCluster(ctx, 26, 22, 4);
        drawGrassCluster(ctx, 16, 30, 3);
      } else if (variant === 1) {
        drawGrassCluster(ctx, 14, 8, 5);
        drawGrassCluster(ctx, 29, 14, 4);
        drawGrassCluster(ctx, 6, 26, 4);
        // Mossy soil spot (no flowers on this tile)
        ctx.fillStyle = '#144219';
        ctx.fillRect(21, 27, 4, 2);
        ctx.fillStyle = '#33993d';
        ctx.fillRect(22, 26, 2, 1);
      } else if (variant === 2) {
        drawGrassCluster(ctx, 6, 14, 4);
        drawGrassCluster(ctx, 27, 27, 4);
        // Soil anchor for real wildflower rendered animated on top
        ctx.fillStyle = '#0f3814';
        ctx.fillRect(19, 15, 4, 2);
      } else {
        drawGrassCluster(ctx, 23, 8, 4);
        drawGrassCluster(ctx, 9, 25, 5);
        // Soil anchors for real rose & buttercup flowers rendered animated on top
        ctx.fillStyle = '#0f3814';
        ctx.fillRect(14, 21, 3, 2);
        ctx.fillRect(28, 29, 3, 2);
      }
    })
  );

  // 2. 4 Desert Variants
  const desertVariants = [0, 1, 2, 3].map((variant) =>
    createTile(tileSize, (ctx) => {
      drawDesertBase(ctx, tileSize);

      // Subtle wind ripples
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(6 + variant * 3, 9, 4, 1);
      ctx.fillRect(20 - variant * 2, 27, 4, 1);

      if (variant === 1) {
        ctx.fillStyle = '#78350f';
        ctx.fillRect(11, 19, 3, 2);
        ctx.fillStyle = '#b45309';
        ctx.fillRect(11, 19, 2, 1);
      } else if (variant === 2) {
        // Tiny dry desert shrub
        ctx.fillStyle = '#451a03';
        ctx.fillRect(24, 17, 4, 3);
        ctx.fillStyle = '#a16207';
        ctx.fillRect(24, 16, 4, 2);
        ctx.fillStyle = '#ca8a04';
        ctx.fillRect(25, 15, 2, 1);
      } else if (variant === 3) {
        // Tiny 16-bit saguaro cactus with outline
        ctx.fillStyle = '#090d16';
        ctx.fillRect(16, 13, 5, 11);
        ctx.fillRect(13, 16, 3, 4);
        ctx.fillRect(21, 15, 3, 4);
        ctx.fillStyle = '#15803d';
        ctx.fillRect(17, 14, 3, 9);
        ctx.fillRect(14, 17, 2, 2);
        ctx.fillRect(21, 16, 2, 2);
        ctx.fillStyle = '#4ade80';
        ctx.fillRect(17, 14, 1, 7);
      }
    })
  );

  // 3. 4 Dark Volcanic Basalt Variants ('S' terrain around Monte Gulg)
  const marshVariants = [0, 1, 2, 3].map((variant) =>
    createTile(tileSize, (ctx) => {
      drawMarshBase(ctx, tileSize);

      // Blocky basalt rock slabs with crisp retro pixel bevels (matches game style)
      const drawBasaltSlab = (x: number, y: number, w: number, h: number, lit = '#57534e') => {
        ctx.fillStyle = '#09090b';
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#292524';
        ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
        ctx.fillStyle = '#44403c';
        ctx.fillRect(x + 1, y + 1, w - 3, Math.max(1, h - 4));
        ctx.fillStyle = lit;
        ctx.fillRect(x + 2, y + 1, Math.max(2, Math.floor(w * 0.55)), 1);
      };

      if (variant === 0) {
        drawBasaltSlab(4, 6, 12, 8);
        drawBasaltSlab(20, 18, 10, 7);
        ctx.fillStyle = '#0c0a09';
        ctx.fillRect(7, 22, 6, 2);
        ctx.fillStyle = '#57534e';
        ctx.fillRect(8, 21, 3, 2);
      } else if (variant === 1) {
        drawBasaltSlab(16, 6, 13, 9, '#78716c');
        drawBasaltSlab(5, 20, 9, 6);
        // Subtle cooled volcanic fissure vein
        ctx.fillStyle = '#7c2d12';
        ctx.fillRect(10, 14, 5, 1);
        ctx.fillRect(14, 15, 3, 1);
        ctx.fillStyle = '#ea580c';
        ctx.fillRect(12, 14, 2, 1);
      } else if (variant === 2) {
        drawBasaltSlab(5, 8, 10, 7);
        drawBasaltSlab(18, 10, 11, 8, '#78716c');
        drawBasaltSlab(11, 22, 12, 7);
      } else {
        drawBasaltSlab(7, 13, 15, 10);
        // Jagged obsidian rock cluster
        ctx.fillStyle = '#09090b';
        ctx.fillRect(24, 7, 6, 6);
        ctx.fillStyle = '#3f3a36';
        ctx.fillRect(25, 8, 4, 4);
        ctx.fillStyle = '#78716c';
        ctx.fillRect(25, 8, 2, 2);
      }

      // Scattered dark scree & volcanic gravel pixels
      ctx.fillStyle = '#44403c';
      ctx.fillRect(4 + variant * 5, 29, 2, 1);
      ctx.fillRect(28 - variant * 3, 4, 2, 1);
      ctx.fillStyle = '#0c0a09';
      ctx.fillRect(15, 3 + variant * 4, 2, 1);
    })
  );

  // 4. Connected Forest (stationary trunks + 5 wind-swaying leaf frames)
  const swayAngles = [-1.5, -0.75, 0, 0.75, 1.5];
  const forestTrunks: HTMLCanvasElement[][] = [];
  const forestLeavesFrames: HTMLCanvasElement[][][] = swayAngles.map(() => []);
  for (let mask = 0; mask < 16; mask++) {
    forestTrunks.push([
      buildForestTrunkTile(tileSize, mask, 0),
      buildForestTrunkTile(tileSize, mask, 1),
    ]);
    swayAngles.forEach((lean, sIdx) => {
      forestLeavesFrames[sIdx].push([
        buildForestLeavesTile(tileSize, mask, 0, lean),
        buildForestLeavesTile(tileSize, mask, 1, lean),
      ]);
    });
  }

  const cache: OverworldTerrainCache = {
    tileSize,
    grassVariants,
    desertVariants,
    marshVariants,
    forestTrunks,
    forestLeavesFrames,
    desertEdgeN: buildDirectionalFeather(tileSize, 'N', '#d97706', '#f59e0b', '#b45309'),
    desertEdgeE: buildDirectionalFeather(tileSize, 'E', '#d97706', '#f59e0b', '#b45309'),
    desertEdgeS: buildDirectionalFeather(tileSize, 'S', '#d97706', '#f59e0b', '#b45309'),
    desertEdgeW: buildDirectionalFeather(tileSize, 'W', '#d97706', '#f59e0b', '#b45309'),
    desertCornerNW: buildCornerFeather(tileSize, 'NW', '#d97706', '#f59e0b'),
    desertCornerNE: buildCornerFeather(tileSize, 'NE', '#d97706', '#f59e0b'),
    desertCornerSW: buildCornerFeather(tileSize, 'SW', '#d97706', '#f59e0b'),
    desertCornerSE: buildCornerFeather(tileSize, 'SE', '#d97706', '#f59e0b'),
    marshEdgeN: buildDirectionalFeather(tileSize, 'N', '#1c1917', '#292524', '#0c0a09'),
    marshEdgeE: buildDirectionalFeather(tileSize, 'E', '#1c1917', '#292524', '#0c0a09'),
    marshEdgeS: buildDirectionalFeather(tileSize, 'S', '#1c1917', '#292524', '#0c0a09'),
    marshEdgeW: buildDirectionalFeather(tileSize, 'W', '#1c1917', '#292524', '#0c0a09'),
    marshCornerNW: buildCornerFeather(tileSize, 'NW', '#1c1917', '#292524'),
    marshCornerNE: buildCornerFeather(tileSize, 'NE', '#1c1917', '#292524'),
    marshCornerSW: buildCornerFeather(tileSize, 'SW', '#1c1917', '#292524'),
    marshCornerSE: buildCornerFeather(tileSize, 'SE', '#1c1917', '#292524'),
    shoreEdgeN: buildShoreEdge(tileSize, 'N', false),
    shoreEdgeE: buildShoreEdge(tileSize, 'E', false),
    shoreEdgeS: buildShoreEdge(tileSize, 'S', false),
    shoreEdgeW: buildShoreEdge(tileSize, 'W', false),
    shoreRockN: buildShoreEdge(tileSize, 'N', true),
    shoreRockE: buildShoreEdge(tileSize, 'E', true),
    shoreRockS: buildShoreEdge(tileSize, 'S', true),
    shoreRockW: buildShoreEdge(tileSize, 'W', true),
    shoreOuterNW: buildShoreOuterCorner(tileSize, 'NW', false),
    shoreOuterNE: buildShoreOuterCorner(tileSize, 'NE', false),
    shoreOuterSW: buildShoreOuterCorner(tileSize, 'SW', false),
    shoreOuterSE: buildShoreOuterCorner(tileSize, 'SE', false),
    shoreRockOuterNW: buildShoreOuterCorner(tileSize, 'NW', true),
    shoreRockOuterNE: buildShoreOuterCorner(tileSize, 'NE', true),
    shoreRockOuterSW: buildShoreOuterCorner(tileSize, 'SW', true),
    shoreRockOuterSE: buildShoreOuterCorner(tileSize, 'SE', true),
    landRoundNW: buildLandRoundCorner(tileSize, 'NW', false),
    landRoundNE: buildLandRoundCorner(tileSize, 'NE', false),
    landRoundSW: buildLandRoundCorner(tileSize, 'SW', false),
    landRoundSE: buildLandRoundCorner(tileSize, 'SE', false),
    rockRoundNW: buildLandRoundCorner(tileSize, 'NW', true),
    rockRoundNE: buildLandRoundCorner(tileSize, 'NE', true),
    rockRoundSW: buildLandRoundCorner(tileSize, 'SW', true),
    rockRoundSE: buildLandRoundCorner(tileSize, 'SE', true),
  };

  terrainCacheBySize.set(tileSize, cache);
  return cache;
}

const isLandTile = (t?: MapTile): boolean => t !== undefined && t !== '~' && t !== 'B';

export function drawOverworldTile(
  ctx: CanvasRenderingContext2D,
  map: MapTile[][],
  mapX: number,
  mapY: number,
  drawX: number,
  drawY: number,
  tileSize: number,
  timestamp: number,
  waterFrame: HTMLCanvasElement,
  specialOverlayTexture?: HTMLCanvasElement
) {
  const cache = getOverworldTerrainCache(tileSize);
  const rows = map.length;
  const cols = map[0]?.length || 0;

  const get = (x: number, y: number): MapTile => {
    if (y < 0 || y >= rows || x < 0 || x >= cols) return '~';
    return map[y][x];
  };

  const tile = get(mapX, mapY);
  const n = get(mapX, mapY - 1);
  const e = get(mapX + 1, mapY);
  const s = get(mapX, mapY + 1);
  const w = get(mapX - 1, mapY);

  const h = hashOverworldTile(mapX, mapY);
  // Weighted grass pick (favor clean/clover grass over dense flowers)
  const grassRoll = h % 100;
  const grassIdx = grassRoll < 42 ? 0 : grassRoll < 68 ? 1 : grassRoll < 86 ? 2 : 3;

  if (tile === '~') {
    ctx.drawImage(waterFrame, drawX, drawY);

    const landN = isLandTile(n);
    const landE = isLandTile(e);
    const landS = isLandTile(s);
    const landW = isLandTile(w);

    const isRockyLand = (t: MapTile) => t === 'M' || t === 'S';
    if (landN) ctx.drawImage(isRockyLand(n) ? cache.shoreRockN : cache.shoreEdgeN, drawX, drawY);
    if (landE) ctx.drawImage(isRockyLand(e) ? cache.shoreRockE : cache.shoreEdgeE, drawX, drawY);
    if (landS) ctx.drawImage(isRockyLand(s) ? cache.shoreRockS : cache.shoreEdgeS, drawX, drawY);
    if (landW) ctx.drawImage(isRockyLand(w) ? cache.shoreRockW : cache.shoreEdgeW, drawX, drawY);

    // Rounded outer corner shoals when water touches land only diagonally
    const nw = get(mapX - 1, mapY - 1);
    const ne = get(mapX + 1, mapY - 1);
    const sw = get(mapX - 1, mapY + 1);
    const se = get(mapX + 1, mapY + 1);
    if (!landN && !landW && isLandTile(nw)) ctx.drawImage(isRockyLand(nw) ? cache.shoreRockOuterNW : cache.shoreOuterNW, drawX, drawY);
    if (!landN && !landE && isLandTile(ne)) ctx.drawImage(isRockyLand(ne) ? cache.shoreRockOuterNE : cache.shoreOuterNE, drawX, drawY);
    if (!landS && !landW && isLandTile(sw)) ctx.drawImage(isRockyLand(sw) ? cache.shoreRockOuterSW : cache.shoreOuterSW, drawX, drawY);
    if (!landS && !landE && isLandTile(se)) ctx.drawImage(isRockyLand(se) ? cache.shoreRockOuterSE : cache.shoreOuterSE, drawX, drawY);

    // Soft animated wave foam along land edges
    if (landN || landE || landS || landW) {
      const waveShift = Math.sin(timestamp * 0.0055 + mapX * 0.7 + mapY * 0.9) * 1.2;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
      if (landN) ctx.fillRect(drawX + 2, Math.round(drawY + 3 + waveShift), tileSize - 4, 2);
      if (landS) ctx.fillRect(drawX + 2, Math.round(drawY + tileSize - 5 - waveShift), tileSize - 4, 2);
      if (landW) ctx.fillRect(Math.round(drawX + 3 + waveShift), drawY + 2, 2, tileSize - 4);
      if (landE) ctx.fillRect(Math.round(drawX + tileSize - 5 - waveShift), drawY + 2, 2, tileSize - 4);
    }
    return;
  }

  if (specialOverlayTexture) {
    // Bridges, towns, dungeon entrances stay sharp on top of blended ground
    if (tile !== 'B') {
      const useVolcanicBase =
        tile === '2' ||
        (tile === 'X' && (n === 'S' || e === 'S' || s === 'S' || w === 'S'));
      ctx.drawImage(useVolcanicBase ? cache.marshVariants[h % 4] : cache.grassVariants[grassIdx], drawX, drawY);
    }
    ctx.drawImage(specialOverlayTexture, drawX, drawY);

    // Animated magma glow & rising embers over Monte Gulg volcanic crater ('2')
    if (tile === '2') {
      const magmaPulse = 0.25 + 0.16 * Math.sin(timestamp * 0.005);
      ctx.fillStyle = `rgba(249, 115, 22, ${magmaPulse})`;
      ctx.fillRect(drawX + Math.floor(tileSize * 0.3), drawY + Math.floor(tileSize * 0.18), Math.floor(tileSize * 0.4), 5);
      for (let ei = 0; ei < 3; ei++) {
        const cyc = ((timestamp * 0.018 + ei * 11) % 16) / 16;
        const ex = drawX + Math.round(tileSize * (0.36 + ei * 0.14) + Math.sin(timestamp * 0.006 + ei * 2) * 2);
        const ey = drawY + Math.round(tileSize * 0.34 - cyc * 14);
        ctx.fillStyle = cyc < 0.5 ? '#fde047' : '#f97316';
        ctx.fillRect(ex, ey, 2, 2);
      }
    }
    return;
  }

  // Determine ground base underneath tile
  if (tile === 'D') {
    ctx.drawImage(cache.desertVariants[h % 4], drawX, drawY);
  } else if (tile === 'S') {
    ctx.drawImage(cache.marshVariants[h % 4], drawX, drawY);

    const isVolcanoIsland = mapX >= 127 && mapY >= 85;
    if (isVolcanoIsland) {
      // Mountain contact shadow cast on basalt path
      if (n === 'M') {
        ctx.fillStyle = 'rgba(9, 9, 11, 0.45)';
        ctx.fillRect(drawX, drawY, tileSize, 4);
      }
      if (w === 'M') {
        ctx.fillStyle = 'rgba(9, 9, 11, 0.35)';
        ctx.fillRect(drawX, drawY, 3, tileSize);
      }

      // 1. East Ridge Ascending Terrace Stairs (mapX >= 145, climbing North)
      if (mapX >= 145 && mapY >= 91 && mapY <= 103) {
        for (let st = 0; st < 3; st++) {
          const sy = drawY + 3 + st * 10;
          ctx.fillStyle = '#09090b';
          ctx.fillRect(drawX + 3, sy - 1, tileSize - 6, 4);
          ctx.fillStyle = '#44403c';
          ctx.fillRect(drawX + 4, sy, tileSize - 8, 3);
          ctx.fillStyle = '#78716c';
          ctx.fillRect(drawX + 5, sy, tileSize - 10, 1);
        }
      }
      // 2. North High Crest Ridge (mapY <= 91, walking West along high volcanic crest)
      else if (mapY <= 91 && mapX >= 133 && mapX <= 145) {
        for (let st = 0; st < 2; st++) {
          const sx = drawX + 5 + st * 15;
          ctx.fillStyle = '#09090b';
          ctx.fillRect(sx - 1, drawY + 4, 4, tileSize - 8);
          ctx.fillStyle = '#57534e';
          ctx.fillRect(sx, drawY + 5, 2, tileSize - 10);
          ctx.fillStyle = '#a8a29e';
          ctx.fillRect(sx, drawY + 5, 1, tileSize - 10);
        }
        // Drifting volcanic ash specs
        const ashShift = Math.sin(timestamp * 0.003 + mapX) * 2;
        ctx.fillStyle = 'rgba(168, 162, 158, 0.45)';
        ctx.fillRect(drawX + 8 + ashShift, drawY + 6, 2, 2);
        ctx.fillRect(drawX + 22 - ashShift, drawY + 22, 2, 2);
      }
      // 3. Inner Bowl Descent / Approach (mapX = 133..134, mapY = 91..100)
      else if (mapX >= 133 && mapX <= 134 && mapY >= 91 && mapY <= 100) {
        const sy = drawY + Math.floor(tileSize * 0.45);
        ctx.fillStyle = '#09090b';
        ctx.fillRect(drawX + 4, sy - 1, tileSize - 8, 5);
        ctx.fillStyle = '#44403c';
        ctx.fillRect(drawX + 5, sy, tileSize - 10, 3);
        ctx.fillStyle = '#78716c';
        ctx.fillRect(drawX + 6, sy, tileSize - 12, 1);
      }
      // 4. Grand Stepped Basalt Staircase leading directly into Summit Crater ('2')
      const isDirectClimb1 = n === '2';
      const isDirectClimb2 = get(mapX, mapY - 2) === '2';
      const isShoulderClimb = (n === 'S' && (get(mapX - 1, mapY - 1) === '2' || get(mapX + 1, mapY - 1) === '2'));
      if (isDirectClimb1 || isDirectClimb2 || isShoulderClimb) {
        const stepCount = isDirectClimb1 ? 3 : 2;
        const stepW = isDirectClimb1 ? tileSize - 6 : tileSize - 12;
        const stepX = drawX + Math.floor((tileSize - stepW) / 2);
        for (let st = 0; st < stepCount; st++) {
          const sy = drawY + 4 + st * 10;
          ctx.fillStyle = '#09090b';
          ctx.fillRect(stepX - 1, sy - 1, stepW + 2, 7);
          ctx.fillStyle = '#292524';
          ctx.fillRect(stepX, sy, stepW, 5);
          ctx.fillStyle = '#57534e';
          ctx.fillRect(stepX, sy, stepW, 2);
          ctx.fillStyle = isDirectClimb1 && st === 0 ? '#f97316' : '#ea580c';
          ctx.fillRect(stepX + 2, sy, stepW - 4, 1);
        }
      }
    }
  } else if (tile === 'M') {
    // Base underneath mountain matches neighboring biome (desert/marsh/grass)
    const nearbyDesert = (n === 'D' ? 1 : 0) + (e === 'D' ? 1 : 0) + (s === 'D' ? 1 : 0) + (w === 'D' ? 1 : 0);
    const nearbyMarsh = (n === 'S' ? 1 : 0) + (e === 'S' ? 1 : 0) + (s === 'S' ? 1 : 0) + (w === 'S' ? 1 : 0);
    if (nearbyDesert >= 2) ctx.drawImage(cache.desertVariants[h % 4], drawX, drawY);
    else if (nearbyMarsh >= 2) ctx.drawImage(cache.marshVariants[h % 4], drawX, drawY);
    else ctx.drawImage(cache.grassVariants[grassIdx], drawX, drawY);
  } else {
    ctx.drawImage(cache.grassVariants[grassIdx], drawX, drawY);

    // Swaying flowers ONLY on grass tiles that actually contain flowers (variants 2 & 3)
    if (tile === '.' && (grassIdx === 2 || grassIdx === 3)) {
      const windWave = Math.sin(timestamp * 0.0036 + mapX * 0.55 + mapY * 0.35);
      const lean = windWave > 0.35 ? 1 : windWave < -0.35 ? -1 : 0;

      if (grassIdx === 2) {
        // White & gold wildflower at (19..22, 11..15) leaning gently in breeze
        ctx.fillStyle = '#15803d';
        ctx.fillRect(drawX + 20, drawY + 14, 1, 2);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(drawX + 20 + lean, drawY + 15, 1, 1);
        ctx.fillRect(drawX + 22 + lean, drawY + 13, 1, 1);
        ctx.fillRect(drawX + 18 + lean, drawY + 13, 1, 1);
        ctx.fillRect(drawX + 20 + lean, drawY + 11, 1, 1);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(drawX + 20 + lean, drawY + 13, 2, 2);
      } else {
        // Rose bud at (15, 19) & buttercup bud at (29, 28) leaning in breeze
        const leanAlt = windWave > 0.25 ? 1 : windWave < -0.45 ? -1 : 0;
        ctx.fillStyle = '#15803d';
        ctx.fillRect(drawX + 15, drawY + 20, 1, 2);
        ctx.fillRect(drawX + 29, drawY + 29, 1, 1);

        ctx.fillStyle = '#f43f5e';
        ctx.fillRect(drawX + 15 + lean, drawY + 19, 2, 2);
        ctx.fillStyle = '#fda4af';
        ctx.fillRect(drawX + 15 + lean, drawY + 18, 1, 1);

        ctx.fillStyle = '#fde047';
        ctx.fillRect(drawX + 29 + leanAlt, drawY + 28, 2, 2);
      }
    }
  }

  // Smooth dithered biome transitions on grass/forest/foothill/desert borders
  if (tile === '.' || tile === 'T' || tile === 'M') {
    if (n === 'D') ctx.drawImage(cache.desertEdgeN, drawX, drawY);
    if (e === 'D') ctx.drawImage(cache.desertEdgeE, drawX, drawY);
    if (s === 'D') ctx.drawImage(cache.desertEdgeS, drawX, drawY);
    if (w === 'D') ctx.drawImage(cache.desertEdgeW, drawX, drawY);
    if (n !== 'D' && w !== 'D' && get(mapX - 1, mapY - 1) === 'D') ctx.drawImage(cache.desertCornerNW, drawX, drawY);
    if (n !== 'D' && e !== 'D' && get(mapX + 1, mapY - 1) === 'D') ctx.drawImage(cache.desertCornerNE, drawX, drawY);
    if (s !== 'D' && w !== 'D' && get(mapX - 1, mapY + 1) === 'D') ctx.drawImage(cache.desertCornerSW, drawX, drawY);
    if (s !== 'D' && e !== 'D' && get(mapX + 1, mapY + 1) === 'D') ctx.drawImage(cache.desertCornerSE, drawX, drawY);
  }
  if (tile === '.' || tile === 'T' || tile === 'M' || tile === 'D') {
    if (n === 'S') ctx.drawImage(cache.marshEdgeN, drawX, drawY);
    if (e === 'S') ctx.drawImage(cache.marshEdgeE, drawX, drawY);
    if (s === 'S') ctx.drawImage(cache.marshEdgeS, drawX, drawY);
    if (w === 'S') ctx.drawImage(cache.marshEdgeW, drawX, drawY);
    if (n !== 'S' && w !== 'S' && get(mapX - 1, mapY - 1) === 'S') ctx.drawImage(cache.marshCornerNW, drawX, drawY);
    if (n !== 'S' && e !== 'S' && get(mapX + 1, mapY - 1) === 'S') ctx.drawImage(cache.marshCornerNE, drawX, drawY);
    if (s !== 'S' && w !== 'S' && get(mapX - 1, mapY + 1) === 'S') ctx.drawImage(cache.marshCornerSW, drawX, drawY);
    if (s !== 'S' && e !== 'S' && get(mapX + 1, mapY + 1) === 'S') ctx.drawImage(cache.marshCornerSE, drawX, drawY);
  }

  // Round convex land corners jutting into open ocean/river water
  if (tile === '.' || tile === 'D' || tile === 'S' || tile === 'T') {
    const isRockyTile = tile === 'S';
    if (n === '~' && w === '~') ctx.drawImage(isRockyTile ? cache.rockRoundNW : cache.landRoundNW, drawX, drawY);
    if (n === '~' && e === '~') ctx.drawImage(isRockyTile ? cache.rockRoundNE : cache.landRoundNE, drawX, drawY);
    if (s === '~' && w === '~') ctx.drawImage(isRockyTile ? cache.rockRoundSW : cache.landRoundSW, drawX, drawY);
    if (s === '~' && e === '~') ctx.drawImage(isRockyTile ? cache.rockRoundSE : cache.landRoundSE, drawX, drawY);
  }

  // Connected Forest canopies: stationary trunks + wind-swaying pine leaves only
  if (tile === 'T') {
    const fMask = (n === 'T' ? 1 : 0) | (e === 'T' ? 2 : 0) | (s === 'T' ? 4 : 0) | (w === 'T' ? 8 : 0);
    const variantIdx = h & 1;
    const leafWind = Math.sin(timestamp * 0.003 + mapX * 0.6 + mapY * 0.35);
    const swayIdx = Math.min(4, Math.max(0, Math.round((leafWind + 1) * 2)));
    ctx.drawImage(cache.forestTrunks[fMask][variantIdx], drawX, drawY);
    ctx.drawImage(cache.forestLeavesFrames[swayIdx][fMask][variantIdx], drawX, drawY);
  }

  // Continuous Blocky Slate-Blue & White Mountain Ranges
  if (tile === 'M') {
    ctx.drawImage(getMountainTileCanvas(map, mapX, mapY, tileSize), drawX, drawY);
  }
}
