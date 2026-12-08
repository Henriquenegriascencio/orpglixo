// 16-bit SNES Full-Body Pixel-Art Sprite Generator for Dungeon Bosses & Mini-Bosses
// Renders crisp 40x40 transparent-background sprites with multi-tone shading and 1px #090d16 pixel outlines.

const SPRITE_SIZE = 40;
const bossSpriteCache = new Map<string, HTMLCanvasElement>();

interface PixelPainter {
  px: (x: number, y: number, color: string) => void;
  rect: (x: number, y: number, w: number, h: number, color: string) => void;
  hline: (x1: number, x2: number, y: number, color: string) => void;
  vline: (x: number, y1: number, y2: number, color: string) => void;
  disc: (cx: number, cy: number, r: number, color: string) => void;
  ellipse: (cx: number, cy: number, rx: number, ry: number, color: string) => void;
  tri: (x1: number, y1: number, x2: number, y2: number, x3: number, y3: number, color: string) => void;
  line: (x0: number, y0: number, x1: number, y1: number, color: string) => void;
}

function createPainter(ctx: CanvasRenderingContext2D): PixelPainter {
  const px = (x: number, y: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  };
  const rect = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  const hline = (x1: number, x2: number, y: number, color: string) => {
    const minX = Math.round(Math.min(x1, x2));
    const maxX = Math.round(Math.max(x1, x2));
    ctx.fillStyle = color;
    ctx.fillRect(minX, Math.round(y), maxX - minX + 1, 1);
  };
  const vline = (x: number, y1: number, y2: number, color: string) => {
    const minY = Math.round(Math.min(y1, y2));
    const maxY = Math.round(Math.max(y1, y2));
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), minY, 1, maxY - minY + 1);
  };
  const ellipse = (cx: number, cy: number, rx: number, ry: number, color: string) => {
    ctx.fillStyle = color;
    const x0 = Math.floor(cx - rx);
    const x1 = Math.ceil(cx + rx);
    const y0 = Math.floor(cy - ry);
    const y1 = Math.ceil(cy + ry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1.02) {
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  };
  const disc = (cx: number, cy: number, r: number, color: string) => {
    ellipse(cx, cy, r, r, color);
  };
  const tri = (x1: number, y1: number, x2: number, y2: number, x3: number, y3: number, color: string) => {
    ctx.fillStyle = color;
    const minX = Math.floor(Math.min(x1, x2, x3));
    const maxX = Math.ceil(Math.max(x1, x2, x3));
    const minY = Math.floor(Math.min(y1, y2, y3));
    const maxY = Math.ceil(Math.max(y1, y2, y3));
    const area = (x2 - x1) * (y3 - y1) - (y2 - y1) * (x3 - x1);
    if (area === 0) return;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const w1 = ((x2 - x1) * (y - y1) - (y2 - y1) * (x - x1)) / area;
        const w2 = ((x3 - x2) * (y - y2) - (y3 - y2) * (x - x2)) / area;
        const w3 = ((x1 - x3) * (y - y3) - (y1 - y3) * (x - x3)) / area;
        if (w1 >= -0.05 && w2 >= -0.05 && w3 >= -0.05) {
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  };
  const line = (x0: number, y0: number, x1: number, y1: number, color: string) => {
    let ix0 = Math.round(x0);
    let iy0 = Math.round(y0);
    const ix1 = Math.round(x1);
    const iy1 = Math.round(y1);
    const dx = Math.abs(ix1 - ix0);
    const dy = Math.abs(iy1 - iy0);
    const sx = ix0 < ix1 ? 1 : -1;
    const sy = iy0 < iy1 ? 1 : -1;
    let err = dx - dy;
    ctx.fillStyle = color;
    while (true) {
      ctx.fillRect(ix0, iy0, 1, 1);
      if (ix0 === ix1 && iy0 === iy1) break;
      const e2 = 2 * err;
      if (e2 > -dy) {
        err -= dy;
        ix0 += sx;
      }
      if (e2 < dx) {
        err += dx;
        iy0 += sy;
      }
    }
  };

  return { px, rect, hline, vline, disc, ellipse, tri, line };
}

function applyPixelOutline(ctx: CanvasRenderingContext2D, outlineHex = '#090d16') {
  const imgData = ctx.getImageData(0, 0, SPRITE_SIZE, SPRITE_SIZE);
  const data = imgData.data;
  const rOut = parseInt(outlineHex.slice(1, 3), 16);
  const gOut = parseInt(outlineHex.slice(3, 5), 16);
  const bOut = parseInt(outlineHex.slice(5, 7), 16);

  const toOutline: number[] = [];
  for (let y = 0; y < SPRITE_SIZE; y++) {
    for (let x = 0; x < SPRITE_SIZE; x++) {
      const idx = (y * SPRITE_SIZE + x) * 4;
      if (data[idx + 3] > 20) continue;
      let hasOpaqueNeighbor = false;
      if (x > 0 && data[(y * SPRITE_SIZE + (x - 1)) * 4 + 3] > 80) hasOpaqueNeighbor = true;
      else if (x < SPRITE_SIZE - 1 && data[(y * SPRITE_SIZE + (x + 1)) * 4 + 3] > 80) hasOpaqueNeighbor = true;
      else if (y > 0 && data[((y - 1) * SPRITE_SIZE + x) * 4 + 3] > 80) hasOpaqueNeighbor = true;
      else if (y < SPRITE_SIZE - 1 && data[((y + 1) * SPRITE_SIZE + x) * 4 + 3] > 80) hasOpaqueNeighbor = true;

      if (hasOpaqueNeighbor) {
        toOutline.push(idx);
      }
    }
  }

  for (const idx of toOutline) {
    data[idx] = rOut;
    data[idx + 1] = gOut;
    data[idx + 2] = bOut;
    data[idx + 3] = 255;
  }
  ctx.putImageData(imgData, 0, 0);
}

function resolveBossSpriteKey(enemyId: string, enemyType: string): string {
  if (enemyId === 'boss_chaos' || enemyType === 'boss_chaos') return 'boss_chaos';
  if (enemyId === 'boss_secret_rift' || enemyType === 'boss_secret_rift') return 'boss_secret_rift';
  if (enemyId === 'mini_boss_preludio' || enemyType === 'mini_boss_preludio') return 'mini_boss_preludio';
  if (enemyId === 'boss_preludio' || enemyType === 'boss_preludio') return 'boss_preludio';
  if (enemyId === 'mini_boss_desafio' || enemyType === 'mini_boss_desafio') return 'mini_boss_desafio';
  if (enemyId === 'boss_desafio' || enemyType === 'boss_desafio') return 'boss_desafio';
  if (enemyId === 'mini_boss_terra' || enemyType === 'mini_boss_terra') return 'mini_boss_terra';
  if (enemyId === 'boss_terra' || enemyId === 'rematch_boss_terra' || enemyType === 'boss_terra') return 'boss_terra';
  if (enemyId === 'mini_boss_fogo' || enemyType === 'mini_boss_fogo') return 'mini_boss_fogo';
  if (enemyId === 'boss_fogo' || enemyId === 'rematch_boss_fogo' || enemyType === 'boss_fogo') return 'boss_fogo';
  if (enemyId === 'mini_boss_agua' || enemyType === 'mini_boss_agua') return 'mini_boss_agua';
  if (enemyId === 'boss_agua' || enemyId === 'rematch_boss_agua' || enemyType === 'boss_agua') return 'boss_agua';
  if (enemyId === 'mini_boss_ar' || enemyType === 'mini_boss_ar') return 'mini_boss_ar';
  if (enemyId === 'boss_ar' || enemyId === 'rematch_boss_ar' || enemyType === 'boss_ar') return 'boss_ar';
  if (enemyId === 'mini_boss_final' || enemyType === 'mini_boss_final') return 'mini_boss_final';
  return 'boss_final';
}

export function getBossMapSpriteCanvas(enemyId: string, enemyType: string): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const key = resolveBossSpriteKey(enemyId, enemyType);
  const cached = bossSpriteCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = SPRITE_SIZE;
  canvas.height = SPRITE_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const p = createPainter(ctx);

  switch (key) {
    case 'mini_boss_preludio': {
      // Sentinela do Preludio: Blindado de pedra/aco com escudo e alabarda
      p.vline(32, 4, 35, '#78350f');
      p.tri(30, 7, 32, 2, 35, 8, '#cbd5e1');
      p.hline(30, 34, 8, '#94a3b8');
      // Legs & torso
      p.rect(14, 29, 4, 7, '#334155');
      p.rect(22, 29, 4, 7, '#334155');
      p.rect(12, 16, 16, 14, '#475569');
      p.rect(14, 17, 12, 10, '#64748b');
      p.hline(13, 26, 25, '#eab308');
      // Shield on left arm
      p.rect(5, 16, 8, 13, '#334155');
      p.rect(6, 17, 6, 11, '#94a3b8');
      p.rect(8, 20, 2, 5, '#eab308');
      // Helmet & visor
      p.ellipse(20, 11, 5.5, 5.5, '#64748b');
      p.tri(18, 6, 20, 2, 22, 6, '#94a3b8');
      p.rect(16, 10, 8, 3, '#0f172a');
      p.px(17, 11, '#f59e0b');
      p.px(22, 11, '#f59e0b');
      break;
    }

    case 'boss_preludio': {
      // Gargula do Preludio: Gargula alada de granito com olhos rubi
      // Bat-stone wings
      p.tri(14, 17, 2, 6, 6, 24, '#334155');
      p.tri(14, 19, 5, 10, 9, 25, '#475569');
      p.tri(26, 17, 38, 6, 34, 24, '#334155');
      p.tri(26, 19, 35, 10, 31, 25, '#475569');
      // Tail
      p.line(20, 28, 28, 34, '#334155');
      p.tri(27, 34, 31, 32, 30, 36, '#475569');
      // Legs & claws
      p.rect(13, 29, 4, 6, '#475569');
      p.rect(23, 29, 4, 6, '#475569');
      p.hline(12, 17, 35, '#94a3b8');
      p.hline(23, 28, 35, '#94a3b8');
      // Muscular stone chest
      p.ellipse(20, 22, 7.5, 8, '#64748b');
      p.ellipse(20, 20, 5, 4, '#94a3b8');
      // Horns & head
      p.tri(16, 12, 12, 3, 18, 9, '#334155');
      p.tri(24, 12, 28, 3, 22, 9, '#334155');
      p.ellipse(20, 12, 5.5, 5, '#64748b');
      p.rect(16, 11, 2, 2, '#ef4444');
      p.px(17, 11, '#fef08a');
      p.rect(22, 11, 2, 2, '#ef4444');
      p.px(23, 11, '#fef08a');
      p.px(18, 15, '#ffffff');
      p.px(22, 15, '#ffffff');
      break;
    }

    case 'mini_boss_desafio': {
      // Campeao dos Desafios: Gladiador blindado escuro com espada larga
      p.tri(13, 16, 8, 34, 17, 32, '#4c1d95');
      p.tri(27, 16, 32, 34, 23, 32, '#4c1d95');
      p.rect(14, 29, 4, 7, '#18181b');
      p.rect(22, 29, 4, 7, '#18181b');
      p.rect(12, 16, 16, 14, '#27272a');
      p.rect(10, 15, 5, 5, '#52525b');
      p.rect(25, 15, 5, 5, '#52525b');
      p.hline(13, 26, 24, '#eab308');
      // Broadsword
      p.vline(32, 6, 26, '#e2e8f0');
      p.vline(33, 7, 26, '#94a3b8');
      p.hline(29, 35, 25, '#eab308');
      p.rect(31, 26, 3, 4, '#78350f');
      // Helmet with crimson plume
      p.tri(17, 6, 20, 2, 23, 6, '#dc2626');
      p.ellipse(20, 11, 5.5, 5, '#3f3f46');
      p.rect(16, 10, 8, 2, '#090d16');
      p.px(17, 11, '#ef4444');
      p.px(22, 11, '#ef4444');
      break;
    }

    case 'boss_desafio': {
      // Cavaleiro Sombrio Ancestral: Armadura negra com coroa dourada, capa carmesim e lamina runica
      p.tri(12, 15, 5, 36, 20, 34, '#7f1d1d');
      p.tri(28, 15, 35, 36, 20, 34, '#7f1d1d');
      p.rect(14, 29, 4, 8, '#09090b');
      p.rect(22, 29, 4, 8, '#09090b');
      p.rect(11, 15, 18, 15, '#18181b');
      p.rect(14, 17, 12, 10, '#27272a');
      p.hline(12, 27, 24, '#eab308');
      p.vline(20, 17, 25, '#eab308');
      // Ornate horned crowned helm
      p.tri(14, 10, 8, 2, 17, 8, '#eab308');
      p.tri(26, 10, 32, 2, 23, 8, '#eab308');
      p.ellipse(20, 11, 6, 5.5, '#27272a');
      p.hline(16, 24, 7, '#facc15');
      p.rect(15, 10, 10, 3, '#090d16');
      p.rect(16, 11, 3, 1, '#ef4444');
      p.rect(21, 11, 3, 1, '#ef4444');
      // Runic greatsword
      p.rect(32, 4, 3, 24, '#cbd5e1');
      p.vline(33, 6, 24, '#a855f7');
      p.hline(29, 37, 26, '#facc15');
      p.rect(32, 27, 3, 5, '#451a03');
      break;
    }

    case 'mini_boss_terra': {
      // Golem Ancestral: Colosso de rocha e musgo com nucleo cristalino esmeralda
      // Heavy rock fists
      p.ellipse(8, 24, 4.5, 5.5, '#57534e');
      p.ellipse(32, 24, 4.5, 5.5, '#57534e');
      // Pillar legs
      p.rect(12, 29, 6, 8, '#44403c');
      p.rect(22, 29, 6, 8, '#44403c');
      // Massive boulder torso
      p.ellipse(20, 21, 10, 9.5, '#78350f');
      p.ellipse(19, 20, 8, 7.5, '#57534e');
      // Moss patches
      p.rect(11, 14, 5, 4, '#15803d');
      p.rect(24, 15, 5, 3, '#16a34a');
      p.rect(14, 25, 4, 3, '#15803d');
      // Glowing emerald core
      p.disc(20, 21, 3, '#22c55e');
      p.px(20, 20, '#bbf7d0');
      // Stone head
      p.rect(14, 7, 12, 9, '#44403c');
      p.rect(15, 8, 10, 6, '#57534e');
      p.rect(16, 10, 2, 2, '#4ade80');
      p.rect(22, 10, 2, 2, '#4ade80');
      break;
    }

    case 'boss_terra': {
      // Lich da Terra: Mago esqueleto flutuante em manto verde, coroa dourada e cajado esmeralda
      // Staff on left
      p.vline(8, 8, 35, '#78350f');
      p.disc(8, 7, 3.5, '#10b981');
      p.px(7, 6, '#d1fae5');
      // Floating tattered green robes
      p.tri(11, 16, 7, 36, 20, 35, '#064e3b');
      p.tri(29, 16, 33, 36, 20, 35, '#064e3b');
      p.rect(13, 16, 14, 18, '#065f46');
      p.hline(14, 26, 18, '#facc15');
      p.vline(20, 18, 33, '#10b981');
      // Skeletal hands
      p.rect(10, 22, 3, 3, '#e2e8f0');
      p.rect(27, 22, 3, 3, '#e2e8f0');
      // Golden Lich Crown & Skull
      p.rect(15, 4, 10, 4, '#facc15');
      p.px(16, 3, '#fde047');
      p.px(20, 3, '#10b981');
      p.px(23, 3, '#fde047');
      p.ellipse(20, 12, 5.5, 5, '#f1f5f9');
      p.rect(16, 10, 3, 3, '#090d16');
      p.px(17, 11, '#22c55e');
      p.rect(21, 10, 3, 3, '#090d16');
      p.px(22, 11, '#22c55e');
      p.hline(17, 23, 15, '#334155');
      break;
    }

    case 'mini_boss_fogo': {
      // Lorde do Magma: Tita vulcanico de obsidiana com nucleo de lava e machado flamejante
      // Flame battleaxe on right
      p.vline(32, 7, 34, '#44403c');
      p.tri(32, 8, 38, 6, 37, 16, '#ea580c');
      p.tri(33, 9, 37, 8, 36, 14, '#fde047');
      // Legs & magma boots
      p.rect(13, 29, 5, 7, '#450a0a');
      p.rect(22, 29, 5, 7, '#450a0a');
      // Obsidian & lava chestplate
      p.rect(10, 15, 20, 15, '#7f1d1d');
      p.rect(13, 17, 14, 11, '#991b1b');
      p.rect(16, 19, 8, 6, '#ea580c');
      p.rect(18, 20, 4, 3, '#fde047');
      // Spiked pauldrons
      p.tri(7, 18, 10, 11, 14, 17, '#292524');
      p.tri(33, 18, 30, 11, 26, 17, '#292524');
      // Horned helm
      p.tri(15, 9, 11, 3, 17, 7, '#f59e0b');
      p.tri(25, 9, 29, 3, 23, 7, '#f59e0b');
      p.ellipse(20, 11, 5.5, 5, '#b91c1c');
      p.px(17, 11, '#fde047');
      p.px(22, 11, '#fde047');
      break;
    }

    case 'boss_fogo': {
      // Marilith de Fogo: Demonia serpentina de seis bracos com 4 cimitarras douradas e coroa de chamas
      // Coiled serpentine fire tail
      p.ellipse(20, 33, 10, 4.5, '#991b1b');
      p.ellipse(18, 32, 7, 3, '#dc2626');
      p.ellipse(23, 29, 6, 3.5, '#ea580c');
      p.hline(14, 26, 34, '#f59e0b');
      // Armored crimson torso
      p.rect(15, 17, 10, 12, '#b91c1c');
      p.rect(17, 19, 6, 6, '#fca5a5');
      p.hline(16, 24, 24, '#facc15');
      // Four armed blades (two pairs of arms holding curved golden swords)
      p.line(15, 19, 8, 14, '#fca5a5');
      p.line(8, 14, 4, 6, '#fde047');
      p.line(15, 23, 7, 24, '#fca5a5');
      p.line(7, 24, 3, 17, '#facc15');
      p.line(25, 19, 32, 14, '#fca5a5');
      p.line(32, 14, 36, 6, '#fde047');
      p.line(25, 23, 33, 24, '#fca5a5');
      p.line(33, 24, 37, 17, '#facc15');
      // Flame hair crown & demonic visage
      p.tri(13, 11, 16, 2, 20, 9, '#f97316');
      p.tri(17, 9, 20, 1, 23, 9, '#fde047');
      p.tri(27, 11, 24, 2, 20, 9, '#f97316');
      p.ellipse(20, 12, 4.5, 4.5, '#fbcfe8');
      p.px(20, 9, '#ef4444'); // Third eye
      p.px(18, 12, '#dc2626');
      p.px(22, 12, '#dc2626');
      break;
    }

    case 'mini_boss_agua': {
      // Sirene do Abismo: Guardiao aquatica com cauda escamada, tiara e tridente
      // Trident on right
      p.vline(32, 8, 35, '#0284c7');
      p.hline(29, 35, 10, '#67e8f9');
      p.vline(29, 5, 10, '#bae6fd');
      p.vline(32, 4, 10, '#bae6fd');
      p.vline(35, 5, 10, '#bae6fd');
      // Flowing tail fin
      p.tri(17, 29, 10, 36, 20, 34, '#06b6d4');
      p.tri(23, 29, 30, 36, 20, 34, '#06b6d4');
      p.rect(16, 22, 8, 10, '#0284c7');
      // Upper torso & sea-fin collar
      p.tri(11, 19, 16, 15, 16, 22, '#38bdf8');
      p.tri(29, 19, 24, 15, 24, 22, '#38bdf8');
      p.rect(16, 15, 8, 8, '#38bdf8');
      // Head & pearl tiara
      p.ellipse(20, 10, 5, 5, '#bae6fd');
      p.hline(17, 23, 6, '#facc15');
      p.px(20, 5, '#22d3ee');
      p.px(18, 10, '#0369a1');
      p.px(22, 10, '#0369a1');
      break;
    }

    case 'boss_agua': {
      // Kraken das Profundezas: Enorme cefalopode abissal com tentaculos ondulantes e olhos dourados
      // Writhing tentacles across lower half
      p.line(12, 23, 5, 34, '#0369a1');
      p.line(15, 24, 11, 36, '#0284c7');
      p.line(18, 25, 17, 36, '#0ea5e9');
      p.line(22, 25, 23, 36, '#0ea5e9');
      p.line(25, 24, 29, 36, '#0284c7');
      p.line(28, 23, 35, 34, '#0369a1');
      // Suction highlights
      p.px(7, 31, '#67e8f9');
      p.px(12, 33, '#67e8f9');
      p.px(28, 33, '#67e8f9');
      p.px(33, 31, '#67e8f9');
      // Armored Kraken mantle & fin crests
      p.tri(11, 14, 5, 8, 15, 10, '#0284c7');
      p.tri(29, 14, 35, 8, 25, 10, '#0284c7');
      p.ellipse(20, 15, 10, 10, '#0369a1');
      p.ellipse(20, 13, 7, 7, '#0ea5e9');
      // Glowing yellow predator eyes
      p.rect(14, 16, 4, 3, '#facc15');
      p.px(15, 17, '#090d16');
      p.rect(22, 16, 4, 3, '#facc15');
      p.px(24, 17, '#090d16');
      break;
    }

    case 'mini_boss_ar': {
      // Vento Tempestuoso: Espirito eolico em redemoinho dourado e celeste
      // Cyclone funnel base
      p.ellipse(20, 33, 5, 2.5, '#7dd3fc');
      p.ellipse(20, 29, 8, 3, '#38bdf8');
      p.ellipse(20, 25, 10, 3.5, '#e0f2fe');
      // Armored wind torso & swirling shoulder ribbons
      p.ellipse(20, 17, 8, 7, '#ca8a04');
      p.ellipse(20, 16, 6, 5, '#eab308');
      p.line(11, 14, 5, 9, '#bae6fd');
      p.line(29, 14, 35, 9, '#bae6fd');
      // Glowing head & storm eyes
      p.ellipse(20, 9, 5, 4.5, '#fef08a');
      p.px(18, 9, '#2563eb');
      p.px(22, 9, '#2563eb');
      p.px(14, 6, '#38bdf8');
      p.px(26, 6, '#38bdf8');
      break;
    }

    case 'boss_ar': {
      // Tiamat: Dragao de tres cabecas (carmesim, platina e safira) com amplas asas
      // Wide dragon wings
      p.tri(15, 18, 1, 6, 6, 26, '#a16207');
      p.tri(15, 20, 4, 11, 10, 26, '#eab308');
      p.tri(25, 18, 39, 6, 34, 26, '#a16207');
      p.tri(25, 20, 36, 11, 30, 26, '#eab308');
      // Dragon tail & legs
      p.line(20, 30, 28, 36, '#a16207');
      p.rect(14, 29, 4, 7, '#ca8a04');
      p.rect(22, 29, 4, 7, '#ca8a04');
      // Draconic chest
      p.ellipse(20, 23, 7, 7.5, '#eab308');
      p.ellipse(20, 23, 4.5, 5, '#fef08a');
      // Left crimson head
      p.line(16, 17, 10, 13, '#dc2626');
      p.ellipse(8, 12, 3.5, 3, '#dc2626');
      p.px(7, 11, '#fef08a');
      // Right sapphire head
      p.line(24, 17, 30, 13, '#2563eb');
      p.ellipse(32, 12, 3.5, 3, '#2563eb');
      p.px(32, 11, '#fef08a');
      // Center platinum crowned head
      p.tri(17, 8, 15, 2, 19, 6, '#facc15');
      p.tri(23, 8, 25, 2, 21, 6, '#facc15');
      p.ellipse(20, 11, 4.5, 4.5, '#f8fafc');
      p.px(18, 11, '#f59e0b');
      p.px(22, 11, '#f59e0b');
      break;
    }

    case 'mini_boss_final': {
      // Arauto do Apocalipse: Guerreiro do vazio com manto violeta e foice carmesim
      // Crimson scythe on right
      p.vline(32, 5, 35, '#581c87');
      p.tri(32, 5, 23, 9, 34, 11, '#dc2626');
      p.tri(31, 6, 25, 9, 32, 9, '#fca5a5');
      // Cloak & legs
      p.tri(12, 16, 8, 36, 20, 35, '#3b0764');
      p.tri(28, 16, 32, 36, 20, 35, '#3b0764');
      p.rect(13, 16, 14, 15, '#581c87');
      p.rect(16, 18, 8, 8, '#7e22ce');
      // Horned skull helm
      p.tri(15, 10, 11, 3, 17, 7, '#a855f7');
      p.tri(25, 10, 29, 3, 23, 7, '#a855f7');
      p.ellipse(20, 11, 5, 5, '#6b21a8');
      p.px(18, 11, '#ef4444');
      p.px(22, 11, '#ef4444');
      break;
    }

    case 'boss_chaos': {
      // Chaos Supremo - Rei de Cornelia Possuido: Manto real carmesim rasgado, armadura negra do vazio, coroa dourada corrompida
      p.tri(11, 15, 3, 37, 20, 35, '#4c0519');
      p.tri(29, 15, 37, 37, 20, 35, '#4c0519');
      p.tri(13, 17, 6, 35, 20, 33, '#7f1d1d');
      p.tri(27, 17, 34, 35, 20, 33, '#7f1d1d');
      p.rect(13, 29, 5, 8, '#090d16');
      p.rect(22, 29, 5, 8, '#090d16');
      p.rect(11, 15, 18, 15, '#1e1b4b');
      p.rect(13, 17, 14, 11, '#3b0764');
      p.hline(12, 27, 24, '#facc15');
      p.disc(20, 21, 3.5, '#dc2626');
      p.px(20, 21, '#fef08a');
      // Royal golden crown with dark Chaos void horns
      p.tri(13, 9, 7, 1, 16, 7, '#a855f7');
      p.tri(27, 9, 33, 1, 24, 7, '#a855f7');
      p.rect(14, 6, 12, 3, '#facc15');
      p.px(16, 5, '#fef08a');
      p.px(20, 4, '#ef4444');
      p.px(23, 5, '#fef08a');
      p.ellipse(20, 12, 5.5, 4.5, '#312e81');
      p.px(18, 12, '#ef4444');
      p.px(22, 12, '#ef4444');
      // Runic cursed scepter/blade
      p.vline(34, 4, 34, '#e2e8f0');
      p.disc(34, 5, 2.5, '#ef4444');
      p.hline(31, 37, 26, '#facc15');
      break;
    }

    case 'boss_secret_rift': {
      // Mulher Misteriosa (Design oficial): Cabelos prateados com presilhas, gargantilha, casaco preto com gola branca, tiras azuis e submetralhadora
      // Long flowing back silver hair strands (viewer left & right)
      p.line(18, 8, 12, 24, '#cbd5e1');
      p.line(17, 10, 11, 23, '#e2e8f0');
      p.line(19, 10, 14, 22, '#94a3b8');
      p.line(26, 8, 33, 24, '#94a3b8');
      p.line(25, 10, 31, 25, '#cbd5e1');
      p.line(27, 9, 34, 22, '#e2e8f0');

      // Lower dark skirt, tactical boots & blue corner clasps
      p.rect(18, 29, 9, 7, '#111827');
      p.rect(20, 31, 5, 4, '#334155');
      p.disc(22, 33, 1.4, '#1e293b');
      p.rect(18, 29, 1, 2, '#2563eb');
      p.px(18, 29, '#60a5fa');
      p.rect(26, 29, 1, 2, '#2563eb');
      p.px(26, 29, '#60a5fa');
      p.rect(18, 36, 3, 2, '#0f172a');
      p.rect(24, 36, 3, 2, '#0f172a');
      p.px(19, 36, '#334155');
      p.px(25, 36, '#334155');

      // Flared A-line black coat / cloak
      p.tri(22, 13, 12, 30, 31, 30, '#090d16');
      p.tri(22, 14, 14, 29, 30, 29, '#111827');
      p.hline(14, 29, 29, '#1e293b');

      // Dark slate sleeve armor + blue shoulder straps & cuffs
      p.ellipse(16, 21, 1.8, 3.2, '#334155');
      p.px(15, 20, '#475569');
      p.vline(17, 15, 18, '#2563eb');
      p.px(17, 15, '#60a5fa');
      p.ellipse(28, 21, 1.8, 3.2, '#334155');
      p.px(27, 20, '#475569');
      p.vline(27, 15, 18, '#2563eb');
      p.px(27, 15, '#60a5fa');

      // Gloved blue hands (right hand holding SMG, left hand at coat hem)
      p.rect(12, 25, 3, 2, '#2563eb');
      p.px(13, 25, '#60a5fa');
      p.rect(28, 27, 2, 2, '#2563eb');
      p.px(29, 27, '#60a5fa');

      // Crisp white high-stand collar & chest jabot
      p.tri(18, 14, 26, 14, 22, 22, '#cbd5e1');
      p.tri(19, 14, 25, 14, 22, 21, '#f8fafc');
      p.rect(20, 14, 4, 4, '#ffffff');
      p.px(19, 15, '#e2e8f0');
      p.px(25, 15, '#e2e8f0');

      // Black choker with tiny silver clasp
      p.hline(20, 24, 13, '#090d16');
      p.px(22, 13, '#cbd5e1');

      // Pale face & sharp golden eyes
      p.ellipse(22, 9, 3.4, 3.3, '#fde2d2');
      p.ellipse(21, 9, 2.2, 2.2, '#fff3eb');
      p.px(20, 10, '#d97706');
      p.px(20, 9, '#facc15');
      p.px(24, 10, '#d97706');
      p.px(24, 9, '#facc15');
      p.px(22, 11, '#e8bfa8');

      // Silver-white hair crown, swept bangs & black clips with yellow accents
      p.ellipse(22, 6, 4.8, 3.3, '#cbd5e1');
      p.ellipse(21, 5, 3.6, 2.2, '#f1f5f9');
      p.hline(20, 23, 4, '#ffffff');
      p.tri(19, 6, 22, 6, 23, 9, '#e2e8f0');
      p.tri(21, 6, 25, 7, 26, 10, '#f8fafc');
      p.line(18, 7, 17, 14, '#e2e8f0');
      p.line(26, 7, 27, 14, '#cbd5e1');
      // Hair clips with tiny yellow accents
      p.rect(17, 6, 1, 2, '#090d16');
      p.px(17, 8, '#facc15');
      p.rect(26, 6, 1, 2, '#090d16');
      p.px(26, 8, '#facc15');

      // Black & blue submachine gun (Submetralhadora) in right hand
      p.rect(10, 25, 3, 2, '#475569');
      p.px(11, 24, '#94a3b8');
      p.line(12, 26, 6, 32, '#334155');
      p.line(12, 27, 7, 33, '#1e293b');
      p.line(11, 26, 5, 32, '#475569');
      p.px(5, 33, '#94a3b8');
      // Curved blue magazine & trigger loop
      p.px(12, 28, '#38bdf8');
      p.px(11, 29, '#2563eb');
      p.line(11, 30, 12, 33, '#2563eb');
      p.line(12, 33, 9, 36, '#38bdf8');
      p.px(10, 35, '#60a5fa');
      break;
    }

    case 'boss_final':
    default: {
      // Chaos: Deus da Destruicao com grandes asas sombrias, nucleo incandescente e coroa tripla
      // Colossal dark void wings
      p.tri(14, 18, 1, 4, 5, 28, '#3b0764');
      p.tri(14, 20, 5, 10, 10, 29, '#581c87');
      p.tri(26, 18, 39, 4, 35, 28, '#3b0764');
      p.tri(26, 20, 35, 10, 30, 29, '#581c87');
      // Armored legs & clawed feet
      p.rect(13, 29, 5, 8, '#0f172a');
      p.rect(22, 29, 5, 8, '#0f172a');
      // Chaos armored chest with glowing crimson core
      p.rect(11, 14, 18, 16, '#0f172a');
      p.rect(13, 16, 14, 12, '#1e1b4b');
      p.disc(20, 22, 4, '#dc2626');
      p.disc(20, 22, 2.5, '#f97316');
      p.px(20, 22, '#fef08a');
      // Triple crown horns & cosmic eyes
      p.tri(14, 10, 9, 2, 17, 7, '#facc15');
      p.tri(26, 10, 31, 2, 23, 7, '#facc15');
      p.tri(18, 7, 20, 1, 22, 7, '#ef4444');
      p.ellipse(20, 10, 5.5, 4.5, '#4c1d95');
      p.px(18, 10, '#f59e0b');
      p.px(22, 10, '#f59e0b');
      break;
    }
  }

  applyPixelOutline(ctx, '#090d16');
  bossSpriteCache.set(key, canvas);
  return canvas;
}
