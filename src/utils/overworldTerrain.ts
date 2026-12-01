import { MapTile } from '../types';

export interface OverworldTerrainCache {
  tileSize: number;
  grassVariants: HTMLCanvasElement[];
  desertVariants: HTMLCanvasElement[];
  marshVariants: HTMLCanvasElement[];
  forestCanopies: HTMLCanvasElement[][]; // [mask 0..15][variant 0..1]
  mountainRanges: HTMLCanvasElement[][]; // [mask 0..15][variant 0..1]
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
  landRoundNW: HTMLCanvasElement;
  landRoundNE: HTMLCanvasElement;
  landRoundSW: HTMLCanvasElement;
  landRoundSE: HTMLCanvasElement;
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

const drawPineTree = (
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  tint: 'emerald' | 'deep' | 'sunlit' = 'emerald'
) => {
  const w = 14 * scale;
  const h = 20 * scale;

  // Soft forest floor contact shadow
  ctx.fillStyle = 'rgba(5, 16, 8, 0.55)';
  ctx.beginPath();
  ctx.ellipse(cx + 1, cy + h * 0.46, w * 0.72, 3.8 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  // Bark trunk
  ctx.fillStyle = '#1f0d04';
  ctx.fillRect(Math.floor(cx - 2.5 * scale), Math.floor(cy + h * 0.14), Math.ceil(5 * scale), Math.ceil(6.5 * scale));
  ctx.fillStyle = '#5c2b0e';
  ctx.fillRect(Math.floor(cx - 1.5 * scale), Math.floor(cy + h * 0.14), Math.ceil(3 * scale), Math.ceil(5.5 * scale));
  ctx.fillStyle = '#92400e';
  ctx.fillRect(Math.floor(cx - 1 * scale), Math.floor(cy + h * 0.14), Math.ceil(1.2 * scale), Math.ceil(4.5 * scale));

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

  const drawTier = (topY: number, botY: number, halfW: number, dark: string, mid: string, lit: string) => {
    ctx.fillStyle = '#041f0e';
    ctx.beginPath();
    ctx.moveTo(cx, topY - 1);
    ctx.lineTo(cx + halfW + 1, botY + 1);
    ctx.lineTo(cx - halfW - 1, botY + 1);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.moveTo(cx, topY);
    ctx.lineTo(cx + halfW, botY);
    ctx.lineTo(cx - halfW, botY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = mid;
    ctx.beginPath();
    ctx.moveTo(cx, topY);
    ctx.lineTo(cx + halfW * 0.16, botY);
    ctx.lineTo(cx - halfW, botY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = lit;
    ctx.fillRect(
      Math.floor(cx - halfW * 0.45),
      Math.floor(topY + (botY - topY) * 0.38),
      Math.max(2, Math.floor(halfW * 0.35)),
      2
    );
  };

  drawTier(cy - h * 0.15, cy + h * 0.28, w * 0.62, palettes[0][0], palettes[0][1], palettes[0][2]);
  drawTier(cy - h * 0.42, cy + h * 0.05, w * 0.52, palettes[1][0], palettes[1][1], palettes[1][2]);
  drawTier(cy - h * 0.66, cy - h * 0.18, w * 0.38, palettes[2][0], palettes[2][1], palettes[2][2]);

  ctx.fillStyle = '#dcfce7';
  ctx.fillRect(Math.floor(cx - 1.2 * scale), Math.floor(cy - h * 0.48), Math.max(2, Math.floor(2.2 * scale)), 2);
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
  ctx.fillStyle = '#253316';
  ctx.fillRect(0, 0, tileSize, tileSize);
  drawDither(ctx, 0, 0, tileSize, tileSize, '#1a2710', 2);
  drawDither(ctx, 4, 4, tileSize - 8, tileSize - 8, '#2d3f1b', 1);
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
  corner: 'NW' | 'NE' | 'SW' | 'SE'
): HTMLCanvasElement =>
  createTile(tileSize, (ctx) => {
    const maxR = 10;
    for (let dy = 0; dy < maxR; dy++) {
      for (let dx = 0; dx < maxR; dx++) {
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > maxR) continue;
        const px = corner === 'NW' || corner === 'SW' ? dx : tileSize - 1 - dx;
        const py = corner === 'NW' || corner === 'NE' ? dy : tileSize - 1 - dy;
        const bayer = BAYER_2X2[py & 1][px & 1];
        if (dist < 3.2) {
          ctx.fillStyle = dist > 2.2 ? '#9c7f49' : '#d6b87c';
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
  corner: 'NW' | 'NE' | 'SW' | 'SE'
): HTMLCanvasElement =>
  createTile(tileSize, (ctx) => {
    const r = 9;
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
          ctx.fillStyle = '#d6b87c';
          ctx.fillRect(px, py, 1, 1);
        }
      }
    }
  });

const buildMountainTile = (tileSize: number, mask: number, variant: number): HTMLCanvasElement =>
  createTile(tileSize, (ctx) => {
    const hasN = (mask & 1) !== 0;
    const hasE = (mask & 2) !== 0;
    const hasS = (mask & 4) !== 0;
    const hasW = (mask & 8) !== 0;

    // 1. Organic stone foothill skirt (recedes cleanly on open sides, flush on connected sides)
    const padN = hasN ? 0 : 4;
    const padE = hasE ? 0 : 4;
    const padS = hasS ? 0 : 3;
    const padW = hasW ? 0 : 4;

    // Rock skirt silhouette & base
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.roundRect(
      padW - 1,
      padN - 1,
      tileSize - padW - padE + 2,
      tileSize - padN - padS + 2,
      [
        !hasN && !hasW ? 12 : 0,
        !hasN && !hasE ? 12 : 0,
        !hasS && !hasE ? 10 : 0,
        !hasS && !hasW ? 10 : 0,
      ]
    );
    ctx.fill();

    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.roundRect(
      padW,
      padN,
      tileSize - padW - padE,
      tileSize - padN - padS,
      [
        !hasN && !hasW ? 11 : 0,
        !hasN && !hasE ? 11 : 0,
        !hasS && !hasE ? 9 : 0,
        !hasS && !hasW ? 9 : 0,
      ]
    );
    ctx.fill();

    // West-lit vs East-shaded ambient slope on base skirt
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(tileSize * 0.52, padN + 1, tileSize - tileSize * 0.52 - padE, tileSize - padN - padS - 2);
    drawDither(ctx, tileSize * 0.42, padN + 2, 6, tileSize - padN - padS - 4, '#1e293b', 2);

    // 2. Interlocking Horizontal & Vertical Mountain Ridges
    const midX = Math.round(tileSize * (variant === 0 ? 0.5 : 0.46));
    const midY = Math.round(tileSize * (variant === 0 ? 0.48 : 0.52));

    if (hasW) {
      // Ridge flowing from left neighbor into center
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.moveTo(0, 11);
      ctx.lineTo(midX + 4, 8);
      ctx.lineTo(midX + 4, tileSize - padS);
      ctx.lineTo(0, tileSize - padS);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#64748b';
      ctx.beginPath();
      ctx.moveTo(0, 12);
      ctx.lineTo(midX, 9);
      ctx.lineTo(midX - 2, midY + 4);
      ctx.lineTo(0, midY + 6);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, midY + 6, midX, 6);
    }

    if (hasE) {
      // Ridge flowing from center out to right neighbor
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.moveTo(midX - 2, 9);
      ctx.lineTo(tileSize, 11);
      ctx.lineTo(tileSize, tileSize - padS);
      ctx.lineTo(midX - 2, tileSize - padS);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.moveTo(midX - 2, 10);
      ctx.lineTo(tileSize, 12);
      ctx.lineTo(tileSize, midY + 2);
      ctx.lineTo(midX, midY + 3);
      ctx.closePath();
      ctx.fill();
    }

    if (hasN) {
      // Vertical saddle ridge extending upward into north neighbor
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.moveTo(9, 0);
      ctx.lineTo(midX + 2, 0);
      ctx.lineTo(midX + 4, midY + 4);
      ctx.lineTo(7, midY + 4);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.moveTo(midX, 0);
      ctx.lineTo(tileSize - 8, 0);
      ctx.lineTo(tileSize - 6, midY + 4);
      ctx.lineTo(midX, midY + 4);
      ctx.closePath();
      ctx.fill();
    }

    if (hasS) {
      // Southern slope extending seamlessly into southern neighbor
      ctx.fillStyle = '#475569';
      ctx.fillRect(8, midY, midX - 8, tileSize - midY);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(midX, midY, tileSize - 8 - midX, tileSize - midY);
    }

    // 3. Chiseled Main Peak (and optional secondary spire on variant 1)
    const isInterior = hasN && hasS && hasE && hasW;
    const peakX = variant === 0 ? tileSize * 0.5 : tileSize * 0.54;
    const peakY = hasN ? 2 : 5;
    const baseLeft = hasW ? 2 : 5;
    const baseRight = hasE ? tileSize - 2 : tileSize - 5;
    const baseY = hasS ? tileSize - 2 : tileSize - 4;

    // Dark top silhouette only along crest
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.moveTo(peakX, peakY - 1.5);
    ctx.lineTo(baseRight + 1, baseY);
    ctx.lineTo(baseLeft - 1, baseY);
    ctx.closePath();
    ctx.fill();

    // East shadow flank
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(peakX, peakY);
    ctx.lineTo(baseRight, baseY);
    ctx.lineTo(peakX - 1, baseY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(peakX + 2, peakY + 7);
    ctx.lineTo(baseRight - 3, baseY);
    ctx.lineTo(peakX + 3, baseY);
    ctx.closePath();
    ctx.fill();

    // West lit granite flank
    ctx.fillStyle = '#64748b';
    ctx.beginPath();
    ctx.moveTo(peakX, peakY);
    ctx.lineTo(baseLeft, baseY);
    ctx.lineTo(peakX, baseY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.moveTo(peakX, peakY);
    ctx.lineTo(peakX - 8, baseY * 0.56);
    ctx.lineTo(peakX, baseY * 0.65);
    ctx.closePath();
    ctx.fill();

    // Chiseled ridge spine
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(peakX, peakY);
    ctx.lineTo(peakX + 2.5, baseY * 0.48);
    ctx.lineTo(peakX + 0.5, baseY - 2);
    ctx.stroke();

    // Rock strata cracks
    ctx.fillStyle = '#334155';
    ctx.fillRect(Math.floor(peakX - 8), Math.floor(baseY * 0.62), 5, 1);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(Math.floor(peakX - 7), Math.floor(baseY * 0.62) - 1, 4, 1);

    // Snow-capped summit (richer on taller / interior or main peaks)
    const snowScale = isInterior || variant === 0 ? 1.0 : 0.72;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(peakX, peakY);
    ctx.lineTo(peakX + 7 * snowScale, peakY + 10 * snowScale);
    ctx.lineTo(peakX + 2 * snowScale, peakY + 8 * snowScale);
    ctx.lineTo(peakX - 2 * snowScale, peakY + 11 * snowScale);
    ctx.lineTo(peakX - 7 * snowScale, peakY + 9 * snowScale);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#93c5fd';
    ctx.beginPath();
    ctx.moveTo(peakX, peakY);
    ctx.lineTo(peakX + 7 * snowScale, peakY + 10 * snowScale);
    ctx.lineTo(peakX + 1.5 * snowScale, peakY + 8 * snowScale);
    ctx.lineTo(peakX, peakY + 8 * snowScale);
    ctx.closePath();
    ctx.fill();

    // Secondary foothill crag on variant 1 or open edges
    if (variant === 1 || !hasW) {
      const subX = hasW ? tileSize * 0.24 : tileSize * 0.28;
      const subY = tileSize * 0.52;
      ctx.fillStyle = '#090d16';
      ctx.beginPath();
      ctx.moveTo(subX, subY - 1);
      ctx.lineTo(subX + 10, baseY);
      ctx.lineTo(Math.max(2, subX - 9), baseY);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.moveTo(subX, subY);
      ctx.lineTo(subX, baseY);
      ctx.lineTo(Math.max(3, subX - 8), baseY);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.moveTo(subX, subY);
      ctx.lineTo(subX + 9, baseY);
      ctx.lineTo(subX, baseY);
      ctx.closePath();
      ctx.fill();
    }

    // Small scree boulders at open bottom corners
    if (!hasS) {
      ctx.fillStyle = '#64748b';
      ctx.fillRect(baseLeft + 2, baseY - 3, 3, 2);
      ctx.fillStyle = '#475569';
      ctx.fillRect(baseRight - 6, baseY - 3, 3, 2);
    }
  });

const buildForestTile = (tileSize: number, mask: number, variant: number): HTMLCanvasElement =>
  createTile(tileSize, (ctx) => {
    const hasN = (mask & 1) !== 0;
    const hasE = (mask & 2) !== 0;
    const hasS = (mask & 4) !== 0;
    const hasW = (mask & 8) !== 0;

    // Soft organic forest floor moss shadow (connects seamlessly across T neighbors, tapers on open sides)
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

    // Soft dithered edge into surrounding meadow
    if (!hasN) drawDither(ctx, padW + 3, 2, tileSize - padW - padE - 6, 5, '#123915', 1);
    if (!hasS) drawDither(ctx, padW + 3, tileSize - 6, tileSize - padW - padE - 6, 4, '#123915', 1);

    // Subtle woodland mushroom on rare variant
    if (variant === 1 && !hasS) {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(10, tileSize - 7, 2, 2);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(9, tileSize - 9, 4, 2);
    }

    // Bridge trees along connected seams so canopy flows naturally across tiles
    if (hasN) {
      drawPineTree(ctx, tileSize * (variant === 0 ? 0.34 : 0.62), tileSize * 0.14, 0.85, 'deep');
    }
    if (hasW) {
      drawPineTree(ctx, tileSize * 0.14, tileSize * (variant === 0 ? 0.56 : 0.42), 0.9, 'deep');
    }
    if (hasE) {
      drawPineTree(ctx, tileSize * 0.86, tileSize * (variant === 0 ? 0.44 : 0.58), 0.9, 'emerald');
    }

    // Core trees inside tile (varied scale, offset, and tint)
    if (variant === 0) {
      drawPineTree(ctx, tileSize * 0.32, tileSize * 0.36, 0.92, 'emerald');
      drawPineTree(ctx, tileSize * 0.72, tileSize * 0.42, 0.88, 'sunlit');
      drawPineTree(ctx, tileSize * 0.50, tileSize * 0.72, 1.05, 'emerald');
    } else {
      drawPineTree(ctx, tileSize * 0.28, tileSize * 0.46, 0.95, 'deep');
      drawPineTree(ctx, tileSize * 0.66, tileSize * 0.34, 0.96, 'sunlit');
      drawPineTree(ctx, tileSize * 0.54, tileSize * 0.74, 1.0, 'emerald');
    }

    if (hasS) {
      drawPineTree(ctx, tileSize * (variant === 0 ? 0.24 : 0.76), tileSize * 0.88, 0.88, 'deep');
    }
  });

const terrainCacheBySize = new Map<number, OverworldTerrainCache>();

export function getOverworldTerrainCache(tileSize: number): OverworldTerrainCache {
  const existing = terrainCacheBySize.get(tileSize);
  if (existing) return existing;

  // 1. 4 Grass Variants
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
        // Mossy soil spot
        ctx.fillStyle = '#144219';
        ctx.fillRect(21, 27, 4, 2);
        ctx.fillStyle = '#33993d';
        ctx.fillRect(22, 26, 2, 1);
      } else if (variant === 2) {
        drawGrassCluster(ctx, 6, 14, 4);
        drawGrassCluster(ctx, 27, 27, 4);
        // Small white/gold wildflower
        ctx.fillStyle = '#0f3814';
        ctx.fillRect(19, 14, 4, 3);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(20, 15, 1, 1);
        ctx.fillRect(22, 13, 1, 1);
        ctx.fillRect(18, 13, 1, 1);
        ctx.fillRect(20, 11, 1, 1);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(20, 13, 2, 2);
      } else {
        drawGrassCluster(ctx, 23, 8, 4);
        drawGrassCluster(ctx, 9, 25, 5);
        // Tiny rose & buttercup buds
        ctx.fillStyle = '#0f3814';
        ctx.fillRect(14, 20, 3, 2);
        ctx.fillStyle = '#f43f5e';
        ctx.fillRect(15, 19, 2, 2);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(29, 28, 2, 2);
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

  // 3. 4 Marsh Variants
  const marshVariants = [0, 1, 2, 3].map((variant) =>
    createTile(tileSize, (ctx) => {
      drawMarshBase(ctx, tileSize);

      // Shallow brackish pool
      const px = variant % 2 === 0 ? tileSize * 0.42 : tileSize * 0.58;
      const py = variant < 2 ? tileSize * 0.52 : tileSize * 0.44;
      ctx.fillStyle = '#09170a';
      ctx.beginPath();
      ctx.ellipse(px, py, 12, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#13311a';
      ctx.beginPath();
      ctx.ellipse(px, py, 10.5, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#52b788';
      ctx.fillRect(Math.floor(px - 3), Math.floor(py - 2), 4, 1);

      if (variant === 0 || variant === 2) {
        // Outlined reeds
        const rx = variant === 0 ? 9 : 28;
        const ry = variant === 0 ? 11 : 15;
        ctx.fillStyle = '#09170a';
        ctx.fillRect(rx - 1, ry - 1, 4, 10);
        ctx.fillStyle = '#65a30d';
        ctx.fillRect(rx, ry + 2, 2, 6);
        ctx.fillStyle = '#451a03';
        ctx.fillRect(rx, ry, 2, 4);
      }
      if (variant === 1 || variant === 3) {
        // Lily pad + pink lotus
        const lx = Math.floor(px - 2);
        const ly = Math.floor(py + 1);
        ctx.fillStyle = '#2d6a4f';
        ctx.beginPath();
        ctx.arc(lx, ly, 3.6, 0, Math.PI * 1.8);
        ctx.fill();
        ctx.fillStyle = '#f472b6';
        ctx.fillRect(lx - 1, ly - 1, 2, 2);
      }
    })
  );

  // 4. Connected Forest & Mountain caches (16 masks x 2 variants)
  const forestCanopies: HTMLCanvasElement[][] = [];
  const mountainRanges: HTMLCanvasElement[][] = [];
  for (let mask = 0; mask < 16; mask++) {
    forestCanopies.push([
      buildForestTile(tileSize, mask, 0),
      buildForestTile(tileSize, mask, 1),
    ]);
    mountainRanges.push([
      buildMountainTile(tileSize, mask, 0),
      buildMountainTile(tileSize, mask, 1),
    ]);
  }

  const cache: OverworldTerrainCache = {
    tileSize,
    grassVariants,
    desertVariants,
    marshVariants,
    forestCanopies,
    mountainRanges,
    desertEdgeN: buildDirectionalFeather(tileSize, 'N', '#d97706', '#f59e0b', '#b45309'),
    desertEdgeE: buildDirectionalFeather(tileSize, 'E', '#d97706', '#f59e0b', '#b45309'),
    desertEdgeS: buildDirectionalFeather(tileSize, 'S', '#d97706', '#f59e0b', '#b45309'),
    desertEdgeW: buildDirectionalFeather(tileSize, 'W', '#d97706', '#f59e0b', '#b45309'),
    desertCornerNW: buildCornerFeather(tileSize, 'NW', '#d97706', '#f59e0b'),
    desertCornerNE: buildCornerFeather(tileSize, 'NE', '#d97706', '#f59e0b'),
    desertCornerSW: buildCornerFeather(tileSize, 'SW', '#d97706', '#f59e0b'),
    desertCornerSE: buildCornerFeather(tileSize, 'SE', '#d97706', '#f59e0b'),
    marshEdgeN: buildDirectionalFeather(tileSize, 'N', '#253316', '#2d3f1b', '#1a2710'),
    marshEdgeE: buildDirectionalFeather(tileSize, 'E', '#253316', '#2d3f1b', '#1a2710'),
    marshEdgeS: buildDirectionalFeather(tileSize, 'S', '#253316', '#2d3f1b', '#1a2710'),
    marshEdgeW: buildDirectionalFeather(tileSize, 'W', '#253316', '#2d3f1b', '#1a2710'),
    marshCornerNW: buildCornerFeather(tileSize, 'NW', '#253316', '#2d3f1b'),
    marshCornerNE: buildCornerFeather(tileSize, 'NE', '#253316', '#2d3f1b'),
    marshCornerSW: buildCornerFeather(tileSize, 'SW', '#253316', '#2d3f1b'),
    marshCornerSE: buildCornerFeather(tileSize, 'SE', '#253316', '#2d3f1b'),
    shoreEdgeN: buildShoreEdge(tileSize, 'N', false),
    shoreEdgeE: buildShoreEdge(tileSize, 'E', false),
    shoreEdgeS: buildShoreEdge(tileSize, 'S', false),
    shoreEdgeW: buildShoreEdge(tileSize, 'W', false),
    shoreRockN: buildShoreEdge(tileSize, 'N', true),
    shoreRockE: buildShoreEdge(tileSize, 'E', true),
    shoreRockS: buildShoreEdge(tileSize, 'S', true),
    shoreRockW: buildShoreEdge(tileSize, 'W', true),
    shoreOuterNW: buildShoreOuterCorner(tileSize, 'NW'),
    shoreOuterNE: buildShoreOuterCorner(tileSize, 'NE'),
    shoreOuterSW: buildShoreOuterCorner(tileSize, 'SW'),
    shoreOuterSE: buildShoreOuterCorner(tileSize, 'SE'),
    landRoundNW: buildLandRoundCorner(tileSize, 'NW'),
    landRoundNE: buildLandRoundCorner(tileSize, 'NE'),
    landRoundSW: buildLandRoundCorner(tileSize, 'SW'),
    landRoundSE: buildLandRoundCorner(tileSize, 'SE'),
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

    if (landN) ctx.drawImage(n === 'M' ? cache.shoreRockN : cache.shoreEdgeN, drawX, drawY);
    if (landE) ctx.drawImage(e === 'M' ? cache.shoreRockE : cache.shoreEdgeE, drawX, drawY);
    if (landS) ctx.drawImage(s === 'M' ? cache.shoreRockS : cache.shoreEdgeS, drawX, drawY);
    if (landW) ctx.drawImage(w === 'M' ? cache.shoreRockW : cache.shoreEdgeW, drawX, drawY);

    // Rounded outer corner shoals when water touches land only diagonally
    if (!landN && !landW && isLandTile(get(mapX - 1, mapY - 1))) ctx.drawImage(cache.shoreOuterNW, drawX, drawY);
    if (!landN && !landE && isLandTile(get(mapX + 1, mapY - 1))) ctx.drawImage(cache.shoreOuterNE, drawX, drawY);
    if (!landS && !landW && isLandTile(get(mapX - 1, mapY + 1))) ctx.drawImage(cache.shoreOuterSW, drawX, drawY);
    if (!landS && !landE && isLandTile(get(mapX + 1, mapY + 1))) ctx.drawImage(cache.shoreOuterSE, drawX, drawY);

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
      ctx.drawImage(cache.grassVariants[grassIdx], drawX, drawY);
    }
    ctx.drawImage(specialOverlayTexture, drawX, drawY);
    return;
  }

  // Determine ground base underneath tile
  if (tile === 'D') {
    ctx.drawImage(cache.desertVariants[h % 4], drawX, drawY);
  } else if (tile === 'S') {
    ctx.drawImage(cache.marshVariants[h % 4], drawX, drawY);
  } else if (tile === 'M') {
    // Base underneath mountain matches neighboring biome (desert/marsh/grass)
    const nearbyDesert = (n === 'D' ? 1 : 0) + (e === 'D' ? 1 : 0) + (s === 'D' ? 1 : 0) + (w === 'D' ? 1 : 0);
    const nearbyMarsh = (n === 'S' ? 1 : 0) + (e === 'S' ? 1 : 0) + (s === 'S' ? 1 : 0) + (w === 'S' ? 1 : 0);
    if (nearbyDesert >= 2) ctx.drawImage(cache.desertVariants[h % 4], drawX, drawY);
    else if (nearbyMarsh >= 2) ctx.drawImage(cache.marshVariants[h % 4], drawX, drawY);
    else ctx.drawImage(cache.grassVariants[grassIdx], drawX, drawY);
  } else {
    ctx.drawImage(cache.grassVariants[grassIdx], drawX, drawY);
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
    if (n === '~' && w === '~') ctx.drawImage(cache.landRoundNW, drawX, drawY);
    if (n === '~' && e === '~') ctx.drawImage(cache.landRoundNE, drawX, drawY);
    if (s === '~' && w === '~') ctx.drawImage(cache.landRoundSW, drawX, drawY);
    if (s === '~' && e === '~') ctx.drawImage(cache.landRoundSE, drawX, drawY);
  }

  // Connected Forest canopies
  if (tile === 'T') {
    const fMask = (n === 'T' ? 1 : 0) | (e === 'T' ? 2 : 0) | (s === 'T' ? 4 : 0) | (w === 'T' ? 8 : 0);
    ctx.drawImage(cache.forestCanopies[fMask][h & 1], drawX, drawY);
  }

  // Connected Mountain ranges
  if (tile === 'M') {
    const mMask = (n === 'M' ? 1 : 0) | (e === 'M' ? 2 : 0) | (s === 'M' ? 4 : 0) | (w === 'M' ? 8 : 0);
    ctx.drawImage(cache.mountainRanges[mMask][h & 1], drawX, drawY);
  }
}
