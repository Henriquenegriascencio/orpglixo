// 16-bit SNES Pixel-Art Portrait Generator
// Renders crisp 40x40 pixel-grid bust portraits with ordered dithering,
// hue-shifted multi-tone shading ramps, expressive eyes, and automatic 1px pixel outlines.

import { HeroClass, NPCSpriteType } from '../types';

const PORTRAIT_SIZE = 40;
const portraitCache = new Map<string, string>();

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

function drawDitheredBackdrop(
  ctx: CanvasRenderingContext2D,
  topColor: string,
  midColor: string,
  bottomColor: string,
  glowColor: string,
  sparkColor?: string
) {
  const p = createPainter(ctx);
  for (let y = 0; y < PORTRAIT_SIZE; y++) {
    for (let x = 0; x < PORTRAIT_SIZE; x++) {
      const checker = (x + y) % 2 === 0;
      let col = midColor;
      if (y < 12) col = topColor;
      else if (y < 16) col = checker ? topColor : midColor;
      else if (y > 28) col = bottomColor;
      else if (y > 24) col = checker ? bottomColor : midColor;

      const dx = x - 20;
      const dy = y - 18;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 11) {
        col = glowColor;
      } else if (dist < 15 && checker) {
        col = glowColor;
      }
      p.px(x, y, col);
    }
  }
  if (sparkColor) {
    p.px(6, 7, sparkColor);
    p.px(33, 9, sparkColor);
    p.px(8, 25, sparkColor);
    p.px(34, 21, sparkColor);
  }
}

function renderPortraitComposite(
  cacheKey: string,
  drawBg: (ctx: CanvasRenderingContext2D) => void,
  drawFg: (p: PixelPainter) => void,
  outlineHex = '#090d16'
): string {
  const cached = portraitCache.get(cacheKey);
  if (cached) return cached;

  if (typeof document === 'undefined') return '';

  const bgCanvas = document.createElement('canvas');
  bgCanvas.width = PORTRAIT_SIZE;
  bgCanvas.height = PORTRAIT_SIZE;
  const bgCtx = bgCanvas.getContext('2d');

  const fgCanvas = document.createElement('canvas');
  fgCanvas.width = PORTRAIT_SIZE;
  fgCanvas.height = PORTRAIT_SIZE;
  const fgCtx = fgCanvas.getContext('2d');

  const outCanvas = document.createElement('canvas');
  outCanvas.width = PORTRAIT_SIZE;
  outCanvas.height = PORTRAIT_SIZE;
  const outCtx = outCanvas.getContext('2d');

  if (!bgCtx || !fgCtx || !outCtx) return '';

  bgCtx.imageSmoothingEnabled = false;
  fgCtx.imageSmoothingEnabled = false;
  outCtx.imageSmoothingEnabled = false;

  drawBg(bgCtx);
  drawFg(createPainter(fgCtx));

  outCtx.drawImage(bgCanvas, 0, 0);

  // Add crisp 1px dark SNES pixel outline around foreground silhouette
  const fgData = fgCtx.getImageData(0, 0, PORTRAIT_SIZE, PORTRAIT_SIZE).data;
  outCtx.fillStyle = outlineHex;
  const dirs = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];
  for (let y = 0; y < PORTRAIT_SIZE; y++) {
    for (let x = 0; x < PORTRAIT_SIZE; x++) {
      const idx = (y * PORTRAIT_SIZE + x) * 4;
      if (fgData[idx + 3] > 20) continue;
      let touches = false;
      for (const [dx, dy] of dirs) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx >= 0 && nx < PORTRAIT_SIZE && ny >= 0 && ny < PORTRAIT_SIZE) {
          if (fgData[(ny * PORTRAIT_SIZE + nx) * 4 + 3] > 20) {
            touches = true;
            break;
          }
        }
      }
      if (touches) {
        outCtx.fillRect(x, y, 1, 1);
      }
    }
  }

  outCtx.drawImage(fgCanvas, 0, 0);

  // Subtle vignette corner bevel inside frame
  outCtx.fillStyle = 'rgba(0,0,0,0.22)';
  outCtx.fillRect(0, 0, PORTRAIT_SIZE, 1);
  outCtx.fillRect(0, PORTRAIT_SIZE - 1, PORTRAIT_SIZE, 1);

  const url = outCanvas.toDataURL('image/png');
  portraitCache.set(cacheKey, url);
  return url;
}

// Reusable shaded face base for humanoids
function drawHeroFace(
  p: PixelPainter,
  opts: {
    skinDark?: string;
    skinMid?: string;
    skinLight?: string;
    eyeColor?: string;
    eyeDark?: string;
    browColor?: string;
    mouthColor?: string;
    smile?: boolean;
    blush?: boolean;
    scar?: boolean;
    cx?: number;
    cy?: number;
  } = {}
) {
  const cx = opts.cx ?? 20;
  const cy = opts.cy ?? 19;
  const skinDark = opts.skinDark ?? '#d99066';
  const skinMid = opts.skinMid ?? '#fbc69f';
  const skinLight = opts.skinLight ?? '#ffe1c6';
  const eyeColor = opts.eyeColor ?? '#1d4ed8';
  const eyeDark = opts.eyeDark ?? '#0f172a';
  const browColor = opts.browColor ?? '#5c2d16';
  const mouthColor = opts.mouthColor ?? '#a3563c';

  // Neck with chin shadow
  p.rect(cx - 3, cy + 7, 6, 5, skinMid);
  p.rect(cx - 3, cy + 7, 6, 2, skinDark);
  p.px(cx + 2, cy + 9, skinDark);

  // Jaw & Head
  p.ellipse(cx, cy, 7.2, 7.8, skinMid);
  // Highlight forehead & left cheek (NW key light)
  p.ellipse(cx - 2, cy - 2, 4, 4, skinLight);
  // Shadow along right jaw & chin
  p.vline(cx + 6, cy - 2, cy + 4, skinDark);
  p.hline(cx - 3, cx + 4, cy + 7, skinDark);
  p.px(cx + 5, cy + 5, skinDark);

  // Ears
  p.rect(cx - 8, cy, 1, 3, skinDark);
  p.rect(cx + 7, cy, 1, 3, skinDark);

  // Optional scar across right cheek
  if (opts.scar) {
    p.px(cx + 3, cy - 2, '#991b1b');
    p.px(cx + 4, cy - 1, '#b91c1c');
    p.px(cx + 4, cy + 1, '#991b1b');
  }

  // Optional warm cheek blush
  if (opts.blush) {
    p.rect(cx - 5, cy + 2, 2, 1, '#f48fb1');
    p.rect(cx + 3, cy + 2, 2, 1, '#f48fb1');
  }

  // Expressive JRPG Eyes (left & right)
  // Left eye
  p.rect(cx - 5, cy - 1, 3, 3, '#f8fafc');
  p.rect(cx - 4, cy - 1, 2, 3, eyeColor);
  p.px(cx - 4, cy + 1, eyeDark);
  p.px(cx - 5, cy - 1, '#ffffff'); // Specular glint
  // Right eye
  p.rect(cx + 2, cy - 1, 3, 3, '#f8fafc');
  p.rect(cx + 2, cy - 1, 2, 3, eyeColor);
  p.px(cx + 2, cy + 1, eyeDark);
  p.px(cx + 2, cy - 1, '#ffffff'); // Specular glint

  // Eyebrows
  p.hline(cx - 5, cx - 2, cy - 3, browColor);
  p.hline(cx + 2, cx + 5, cy - 3, browColor);

  // Nose dot & Mouth
  p.px(cx, cy + 2, skinDark);
  if (opts.smile) {
    p.hline(cx - 1, cx + 1, cy + 5, mouthColor);
    p.px(cx - 2, cy + 4, mouthColor);
    p.px(cx + 2, cy + 4, mouthColor);
  } else {
    p.hline(cx - 1, cx + 1, cy + 5, mouthColor);
  }
}

function drawLifyePortraitBody(p: PixelPainter) {
  // Unawakened Lifye (Photo 1 & 3): long continuous silver-blue hair, yellow eyes, grey collar, light blue poncho + pale side drape, tiny drone
  // Unified back hair curtain behind head, neck and poncho
  p.ellipse(20, 21, 11.5, 12.5, '#94a3b8');
  p.rect(9, 16, 22, 22, '#94a3b8');
  p.rect(10, 15, 20, 21, '#cbd5e1');
  p.rect(11, 20, 18, 12, '#dbeafe');

  // Pale ice-blue right-side cape / sleeve drape (viewer right)
  p.tri(25, 27, 34, 39, 25, 39, '#dbeafe');
  p.line(29, 29, 33, 39, '#bfdbfe');

  // Light ice-blue trapezoid poncho & small dark chest clasp
  p.tri(10, 29, 27, 29, 7, 39, '#93b5d9');
  p.tri(27, 29, 29, 39, 7, 39, '#93b5d9');
  p.rect(12, 31, 13, 7, '#a5c4e4');
  p.rect(17, 31, 3, 5, '#090d16');
  p.px(18, 31, '#1e293b');

  // Grey collar / scarf
  p.rect(11, 25, 17, 5, '#94a3b8');
  p.hline(12, 26, 26, '#cbd5e1');
  p.hline(12, 26, 29, '#64748b');

  // Soft face & simple golden-yellow dot eyes (chunky pixel style)
  p.ellipse(20, 18, 6.8, 6.5, '#e8d5cc');
  p.ellipse(19, 17, 4.5, 4, '#f3e5de');
  p.rect(15, 16, 2, 2, '#facc15');
  p.rect(22, 16, 2, 2, '#facc15');
  p.px(15, 16, '#fef08a');
  p.px(22, 16, '#fef08a');
  p.hline(18, 20, 22, '#9a7b72');

  // Silver-blue crown, bangs & slim face-framing strands (no twintail blocks)
  p.ellipse(20, 11, 8.8, 5.5, '#cbd5e1');
  p.ellipse(19, 9, 6.5, 3.6, '#dbeafe');
  p.rect(11, 12, 2, 13, '#cbd5e1');
  p.rect(27, 12, 2, 13, '#94a3b8');
  p.line(11, 17, 10, 27, '#dbeafe');
  p.line(28, 17, 29, 27, '#cbd5e1');
  p.tri(15, 9, 19, 9, 18, 15, '#cbd5e1');
  p.tri(20, 9, 24, 9, 23, 15, '#dbeafe');
  p.rect(11, 12, 2, 2, '#090d16');
  p.rect(27, 12, 2, 2, '#090d16');

  // Tiny floating support drone orb (top right)
  p.rect(31, 7, 6, 4, '#1e293b');
  p.hline(32, 35, 6, '#64748b');
  p.rect(33, 8, 2, 2, '#38bdf8');
  p.px(34, 8, '#ffffff');
}

function drawLifyeAwakenedPortraitBody(p: PixelPainter) {
  // Awakened Lifye / Mulher Misteriosa (Photo 2): long flowing continuous silver-white hair, center forehead mark, choker, white-black-gold suit, blue shoulder fins, dark cape
  p.px(4, 14, '#38bdf8');
  p.px(35, 12, '#bae6fd');
  p.px(6, 5, '#fef08a');
  p.px(34, 6, '#38bdf8');

  // Split dark back cape peeking at lower shoulders
  p.tri(4, 39, 10, 31, 11, 39, '#1e293b');
  p.tri(36, 39, 30, 31, 29, 39, '#1e293b');
  p.px(5, 38, '#facc15');
  p.px(34, 38, '#facc15');

  // Unified long flowing silver-white back hair curtain (continuous behind neck & shoulders)
  p.ellipse(20, 20, 12.2, 12.8, '#94a3b8');
  p.rect(8, 16, 24, 23, '#94a3b8');
  p.rect(9, 14, 22, 24, '#cbd5e1');
  p.rect(11, 18, 18, 17, '#e2e8f0');
  p.hline(12, 27, 29, '#f1f5f9');

  // Cyan-blue shoulder armor fins & dark sleeves
  p.tri(5, 31, 11, 34, 6, 36, '#2563eb');
  p.hline(5, 9, 32, '#38bdf8');
  p.tri(35, 31, 29, 34, 34, 36, '#2563eb');
  p.hline(31, 35, 32, '#38bdf8');
  p.rect(7, 34, 5, 6, '#0f172a');
  p.rect(28, 34, 5, 6, '#0f172a');

  // Neck + black choker
  p.rect(17, 25, 6, 5, '#e8bfa8');
  p.rect(18, 26, 4, 3, '#fde2d2');
  p.rect(15, 28, 10, 2, '#090d16');
  p.px(19, 28, '#94a3b8');

  // White upper bodysuit tapering in V into black lower bodysuit with gold dots
  p.rect(11, 30, 18, 10, '#090d16');
  p.tri(11, 30, 29, 30, 20, 38, '#f8fafc');
  p.hline(14, 26, 31, '#ffffff');
  p.line(11, 34, 16, 39, '#2563eb');
  p.line(29, 34, 24, 39, '#2563eb');
  p.px(15, 37, '#facc15');
  p.px(25, 37, '#facc15');
  p.px(20, 39, '#facc15');

  // Porcelain face & golden eyes
  p.ellipse(20, 17, 7, 6.8, '#fde2d2');
  p.ellipse(18, 16, 4.5, 4, '#fff3eb');
  p.tri(13, 19, 27, 19, 20, 27, '#fde2d2');
  p.hline(13, 17, 17, '#090d16');
  p.rect(15, 18, 2, 2, '#facc15');
  p.px(15, 18, '#ffffff');
  p.hline(22, 26, 17, '#090d16');
  p.rect(23, 18, 2, 2, '#facc15');
  p.px(23, 18, '#ffffff');
  p.hline(19, 21, 23, '#9a5b52');

  // Silver-white hair crown, slim face-framing locks & CENTER forehead black diamond mark
  p.ellipse(20, 10, 9.5, 6, '#cbd5e1');
  p.ellipse(19, 8, 7, 4, '#f8fafc');
  p.tri(15, 9, 19, 9, 17, 18, '#e2e8f0');
  p.tri(21, 9, 25, 9, 23, 18, '#f8fafc');
  p.rect(11, 12, 2, 14, '#e2e8f0');
  p.rect(27, 12, 2, 14, '#cbd5e1');
  p.line(12, 24, 14, 29, '#e2e8f0');
  p.line(27, 24, 25, 29, '#cbd5e1');

  // Center forehead dark diamond/line mark (Photo 2 signature)
  p.vline(19, 8, 15, '#090d16');
  p.px(20, 11, '#090d16');
  p.px(18, 11, '#090d16');
  p.px(19, 12, '#38bdf8');
}

export function getHeroPortraitUrl(heroClass: HeroClass | string): string {
  const key = `hero_${heroClass}`;
  switch (heroClass) {
    case 'Lifye':
      return renderPortraitComposite(
        key,
        (ctx) => drawDitheredBackdrop(ctx, '#0f172a', '#1e293b', '#334155', '#64748b', '#bae6fd'),
        drawLifyePortraitBody
      );

    case 'Lifye Despertada':
      return renderPortraitComposite(
        key,
        (ctx) => drawDitheredBackdrop(ctx, '#090d16', '#141e30', '#1e293b', '#2563eb', '#38bdf8'),
        drawLifyeAwakenedPortraitBody
      );

    case 'Guerreiro':
    case 'Cavalheiro':
      return renderPortraitComposite(
        key,
        (ctx) => drawDitheredBackdrop(ctx, '#1e1b4b', '#31102f', '#450a0a', '#7f1d1d', '#fca5a5'),
        (p) => {
          // Crimson billowing cape behind shoulders
          p.tri(5, 39, 10, 22, 16, 39, '#7f1d1d');
          p.tri(35, 39, 30, 22, 24, 39, '#7f1d1d');
          p.tri(6, 39, 11, 24, 15, 39, '#dc2626');

          // Armored shoulders & steel breastplate
          p.rect(6, 28, 28, 12, '#334155');
          p.ellipse(10, 30, 5, 4, '#64748b'); // Left steel pauldron
          p.ellipse(9, 28, 3, 2, '#cbd5e1');
          p.ellipse(30, 30, 5, 4, '#475569'); // Right steel pauldron
          p.rect(14, 30, 12, 10, '#991b1b'); // Crimson inner tunic
          p.rect(16, 32, 8, 8, '#475569');
          p.hline(15, 24, 31, '#e2e8f0'); // Collar trim

          drawHeroFace(p, {
            eyeColor: '#0284c7',
            browColor: '#7f1d1d',
            scar: true,
          });

          // Spiky fiery-crimson hero hair
          p.ellipse(20, 11, 9, 4.5, '#b91c1c');
          p.tri(9, 13, 13, 4, 17, 12, '#dc2626');
          p.tri(15, 11, 20, 3, 25, 11, '#ef4444');
          p.tri(22, 11, 28, 4, 31, 13, '#dc2626');
          p.rect(11, 12, 3, 8, '#991b1b');
          p.rect(26, 12, 3, 7, '#7f1d1d');
          // Bangs
          p.tri(13, 12, 16, 17, 18, 13, '#ef4444');
          p.tri(19, 12, 21, 16, 24, 13, '#dc2626');
          // Steel Warrior Headband
          p.rect(12, 12, 16, 2, '#94a3b8');
          p.hline(13, 22, 12, '#f8fafc');
          p.px(20, 13, '#38bdf8');
        }
      );

    case 'Cavaleiro':
      return renderPortraitComposite(
        key,
        (ctx) => drawDitheredBackdrop(ctx, '#0f172a', '#1e3a8a', '#172554', '#2563eb', '#fef08a'),
        (p) => {
          // Royal azure cloak & golden pauldrons
          p.rect(5, 28, 30, 12, '#1e3a8a');
          p.ellipse(10, 30, 6, 4.5, '#ca8a04');
          p.ellipse(9, 28, 4, 2, '#fde047');
          p.ellipse(30, 30, 6, 4.5, '#a16207');
          p.ellipse(29, 28, 3, 1.5, '#facc15');
          // Silver & gold chest armor
          p.rect(14, 29, 12, 11, '#cbd5e1');
          p.rect(15, 29, 5, 11, '#f8fafc');
          p.tri(17, 31, 20, 37, 23, 31, '#eab308');
          p.px(20, 33, '#38bdf8');

          // Noble Paladin Helm & Visor
          p.rect(17, 26, 6, 4, '#94a3b8'); // Gorget
          p.ellipse(20, 18, 8.5, 9, '#94a3b8');
          p.ellipse(18, 15, 5, 5, '#e2e8f0');
          p.hline(15, 25, 13, '#f8fafc');
          // Radiant golden plume & wing crest
          p.tri(18, 9, 20, 2, 22, 9, '#facc15');
          p.tri(19, 8, 20, 3, 21, 8, '#fef08a');
          p.line(11, 16, 8, 9, '#facc15');
          p.line(12, 17, 9, 11, '#fde047');
          p.line(29, 16, 32, 9, '#ca8a04');
          p.line(28, 17, 31, 11, '#facc15');
          // Visor slit & determined glowing cyan eyes
          p.rect(14, 17, 12, 3, '#0f172a');
          p.rect(15, 18, 3, 1, '#38bdf8');
          p.px(16, 18, '#e0f2fe');
          p.rect(22, 18, 3, 1, '#38bdf8');
          p.px(23, 18, '#e0f2fe');
          // Chin plate vents
          p.rect(16, 21, 8, 5, '#64748b');
          p.rect(17, 21, 4, 4, '#cbd5e1');
          p.px(18, 23, '#1e293b');
          p.px(21, 23, '#1e293b');
        }
      );

    case 'Ladrao':
      return renderPortraitComposite(
        key,
        (ctx) => drawDitheredBackdrop(ctx, '#022c22', '#064e3b', '#065f46', '#047857', '#6ee7b7'),
        (p) => {
          // Forest tunic, leather cross-strap & scarf
          p.rect(7, 29, 26, 11, '#065f46');
          p.rect(11, 29, 18, 11, '#10b981');
          p.rect(12, 30, 16, 10, '#047857');
          // Leather diagonal strap + dagger hilt
          p.line(11, 29, 27, 39, '#78350f');
          p.line(12, 29, 28, 39, '#b45309');
          p.px(14, 32, '#facc15');
          // Agile neck scarf
          p.ellipse(20, 28, 8, 3, '#0284c7');
          p.hline(14, 24, 27, '#38bdf8');

          drawHeroFace(p, {
            eyeColor: '#059669',
            browColor: '#451a03',
            smile: true,
          });

          // Tousled chestnut hair peeking under blue bandana
          p.tri(12, 15, 14, 19, 16, 15, '#78350f');
          p.tri(23, 15, 25, 19, 27, 15, '#92400e');
          // Iconic Blue Bandana with flowing knot
          p.ellipse(20, 12, 8.5, 4.5, '#0369a1');
          p.ellipse(18, 11, 5, 2.5, '#0ea5e9');
          p.hline(12, 27, 14, '#0284c7');
          p.tri(28, 12, 35, 16, 29, 17, '#0284c7');
          p.tri(28, 14, 34, 20, 28, 18, '#38bdf8');
        }
      );

    case 'Ninja':
    case 'Arqueiro':
      return renderPortraitComposite(
        key,
        (ctx) => drawDitheredBackdrop(ctx, '#09090b', '#18181b', '#27272a', '#7f1d1d', '#f87171'),
        (p) => {
          // Dark shinobi armor & crimson scarf
          p.rect(7, 29, 26, 11, '#18181b');
          p.rect(12, 29, 16, 11, '#27272a');
          p.line(10, 30, 29, 39, '#3f3f46');
          // Red flowing scarf tail
          p.tri(25, 28, 36, 22, 34, 30, '#b91c1c');
          p.ellipse(20, 28, 8, 3, '#dc2626');
          p.hline(14, 24, 27, '#f87171');

          // Cowl & Masked face
          p.ellipse(20, 19, 8.2, 8.5, '#18181b');
          p.ellipse(18, 15, 5, 4, '#27272a');
          // Exposed eye slit
          p.rect(13, 17, 14, 4, '#fbc69f');
          p.hline(13, 26, 17, '#d99066');
          // Sharp determined crimson/amber eyes
          p.rect(14, 18, 3, 2, '#f8fafc');
          p.rect(15, 18, 2, 2, '#ef4444');
          p.px(15, 18, '#ffffff');
          p.rect(23, 18, 3, 2, '#f8fafc');
          p.rect(23, 18, 2, 2, '#ef4444');
          p.px(23, 18, '#ffffff');
          // Cloth face mask
          p.ellipse(20, 23, 6.5, 4, '#27272a');
          p.hline(15, 24, 22, '#3f3f46');

          // Crimson headband with steel shinobi plate
          p.rect(12, 13, 16, 3, '#dc2626');
          p.rect(15, 13, 10, 3, '#94a3b8');
          p.hline(16, 23, 13, '#e2e8f0');
          p.px(16, 14, '#0f172a');
          p.px(23, 14, '#0f172a');
        }
      );

    case 'Monge':
    case 'Lutador':
      return renderPortraitComposite(
        key,
        (ctx) => drawDitheredBackdrop(ctx, '#451a03', '#78350f', '#92400e', '#d97706', '#fde047'),
        (p) => {
          // Muscular open-chest monk gi & amber sash
          p.rect(7, 29, 26, 11, '#b45309');
          p.rect(15, 29, 10, 11, '#fbc69f'); // Chest
          p.rect(16, 30, 4, 4, '#ffe1c6');
          p.vline(20, 31, 38, '#d99066'); // Pectoral line
          p.rect(9, 29, 6, 11, '#d97706');
          p.rect(25, 29, 6, 11, '#92400e');
          p.hline(13, 14, 30, '#fbbf24');

          drawHeroFace(p, {
            skinMid: '#f4b384',
            skinLight: '#fdd3b0',
            skinDark: '#c97e52',
            eyeColor: '#451a03',
            browColor: '#1c1917',
          });

          // Fierce wild martial artist hair
          p.ellipse(20, 11, 8.5, 4.5, '#292524');
          p.tri(10, 13, 12, 5, 16, 11, '#44403c');
          p.tri(16, 10, 20, 3, 24, 10, '#57534e');
          p.tri(24, 11, 28, 5, 30, 13, '#292524');
          // Amber headband + tail
          p.rect(12, 13, 16, 2, '#f59e0b');
          p.hline(13, 23, 13, '#fef08a');
          p.tri(28, 13, 35, 18, 29, 16, '#d97706');
        }
      );

    case 'Mestre':
      return renderPortraitComposite(
        key,
        (ctx) => drawDitheredBackdrop(ctx, '#450a0a', '#7f1d1d', '#991b1b', '#eab308', '#fef08a'),
        (p) => {
          // Grandmaster crimson & gold dragon gi
          p.rect(6, 29, 28, 11, '#991b1b');
          p.rect(15, 29, 10, 11, '#f4b384');
          p.rect(9, 29, 6, 11, '#dc2626');
          p.rect(25, 29, 6, 11, '#7f1d1d');
          p.vline(14, 29, 39, '#facc15');
          p.vline(25, 29, 39, '#eab308');

          drawHeroFace(p, {
            skinMid: '#f4b384',
            skinLight: '#fdd3b0',
            skinDark: '#c97e52',
            eyeColor: '#eab308',
            browColor: '#f8fafc',
          });

          // Venerable white master brows & sweeping beard
          p.hline(14, 18, 15, '#ffffff');
          p.hline(22, 26, 15, '#ffffff');
          p.tri(15, 23, 25, 23, 20, 33, '#e2e8f0');
          p.tri(17, 23, 23, 23, 20, 31, '#ffffff');
          // Flowing white master mane + golden headband
          p.ellipse(20, 10, 9.5, 5, '#e2e8f0');
          p.tri(9, 13, 12, 4, 17, 10, '#ffffff');
          p.tri(16, 10, 20, 2, 24, 10, '#ffffff');
          p.tri(23, 10, 28, 4, 31, 13, '#cbd5e1');
          p.rect(11, 12, 18, 2, '#facc15');
          p.hline(13, 25, 12, '#fef9c3');
        }
      );

    case 'Mago Branco':
      return renderPortraitComposite(
        key,
        (ctx) => drawDitheredBackdrop(ctx, '#0c4a6e', '#075985', '#0f172a', '#38bdf8', '#e0f2fe'),
        (p) => {
          // Classic White Mage cowl & robe with signature red triangles
          p.rect(6, 28, 28, 12, '#e2e8f0');
          p.rect(8, 28, 24, 12, '#f8fafc');
          // Signature Red Triangles
          p.tri(8, 32, 11, 37, 14, 32, '#dc2626');
          p.tri(14, 32, 17, 37, 20, 32, '#dc2626');
          p.tri(20, 32, 23, 37, 26, 32, '#dc2626');
          p.tri(26, 32, 29, 37, 32, 32, '#dc2626');

          // Outer & inner hood
          p.ellipse(20, 18, 10.5, 11, '#f8fafc');
          p.ellipse(18, 14, 6, 5, '#ffffff');
          p.ellipse(20, 19, 8, 8.5, '#cbd5e1');
          p.hline(14, 26, 9, '#dc2626');

          drawHeroFace(p, {
            eyeColor: '#0284c7',
            browColor: '#ca8a04',
            smile: true,
            blush: true,
          });

          // Soft golden bangs inside white cowl
          p.tri(14, 12, 17, 16, 20, 12, '#fde047');
          p.tri(20, 12, 23, 16, 26, 12, '#facc15');
        }
      );

    case 'Mago Branco Superior':
      return renderPortraitComposite(
        key,
        (ctx) => drawDitheredBackdrop(ctx, '#1e1b4b', '#312e81', '#1e3a8a', '#fef08a', '#ffffff'),
        (p) => {
          // Seraphic white & gold robes
          p.rect(5, 28, 30, 12, '#f1f5f9');
          p.rect(8, 28, 24, 12, '#ffffff');
          p.hline(8, 31, 29, '#facc15');
          p.tri(9, 32, 12, 37, 15, 32, '#b91c1c');
          p.tri(17, 32, 20, 37, 23, 32, '#b91c1c');
          p.tri(25, 32, 28, 37, 31, 32, '#b91c1c');
          p.px(20, 30, '#38bdf8');

          // Radiant cowl + Holy Sapphire Tiara
          p.ellipse(20, 18, 11, 11.5, '#ffffff');
          p.ellipse(20, 19, 8, 8.5, '#e2e8f0');

          drawHeroFace(p, {
            eyeColor: '#38bdf8',
            browColor: '#94a3b8',
            smile: true,
            blush: true,
          });

          p.tri(13, 12, 17, 16, 20, 12, '#f8fafc');
          p.tri(20, 12, 23, 16, 27, 12, '#e2e8f0');
          // Golden tiara with cyan jewel
          p.rect(13, 9, 14, 3, '#eab308');
          p.hline(14, 25, 9, '#fef08a');
          p.rect(19, 8, 2, 3, '#38bdf8');
          p.px(19, 8, '#ffffff');
        }
      );

    case 'Mago Negro':
    case 'Mago':
      return renderPortraitComposite(
        key,
        (ctx) => drawDitheredBackdrop(ctx, '#020617', '#1e1b4b', '#312e81', '#4338ca', '#fef08a'),
        (p) => {
          // Classic Azure Wizard Robe & High Collar
          p.rect(7, 29, 26, 11, '#1e3a8a');
          p.rect(10, 29, 20, 11, '#2563eb');
          p.rect(17, 30, 6, 10, '#1d4ed8');
          p.tri(11, 29, 14, 34, 16, 29, '#60a5fa');
          p.tri(29, 29, 26, 34, 24, 29, '#60a5fa');
          p.rect(17, 31, 6, 2, '#facc15');

          // Deep Void Shadow Face
          p.ellipse(20, 23, 8, 6.5, '#020617');

          // Iconic Luminous Amber Eyes
          p.ellipse(16, 22, 2.2, 1.5, '#facc15');
          p.rect(15, 22, 2, 1, '#fef9c3');
          p.px(16, 22, '#ffffff');
          p.ellipse(24, 22, 2.2, 1.5, '#facc15');
          p.rect(23, 22, 2, 1, '#fef9c3');
          p.px(24, 22, '#ffffff');

          // Tall Bent Straw/Amber Pointed Wizard Hat
          p.tri(10, 18, 20, 3, 29, 18, '#d97706');
          p.tri(19, 3, 27, 5, 23, 11, '#b45309'); // Bent tip
          p.tri(12, 18, 19, 5, 23, 18, '#f59e0b'); // Sunlit cone flank
          p.rect(12, 16, 16, 2, '#92400e'); // Hat band
          // Wide undulating brim
          p.ellipse(20, 18, 14, 3.2, '#b45309');
          p.ellipse(19, 17.5, 12, 2.2, '#f59e0b');
          p.hline(9, 27, 17, '#fbbf24');
        }
      );

    case 'Mago Negro Superior':
      return renderPortraitComposite(
        key,
        (ctx) => drawDitheredBackdrop(ctx, '#09090b', '#3b0764', '#581c87', '#9333ea', '#f472b6'),
        (p) => {
          // Royal Violet Astral Cloak
          p.rect(6, 29, 28, 11, '#3b0764');
          p.rect(10, 29, 20, 11, '#581c87');
          p.rect(16, 29, 8, 11, '#6b21a8');
          p.px(20, 32, '#c084fc');
          p.px(20, 35, '#f43f5e');
          p.hline(12, 27, 29, '#facc15');

          // Shadowy Abyssal Face
          p.ellipse(20, 23, 8, 6.5, '#020617');
          // Piercing Crimson-Gold Eyes
          p.ellipse(16, 22, 2.4, 1.6, '#f43f5e');
          p.px(16, 22, '#fef08a');
          p.ellipse(24, 22, 2.4, 1.6, '#f43f5e');
          p.px(24, 22, '#fef08a');

          // Ornate Archmage Hat with Gold Rune
          p.tri(9, 18, 20, 2, 30, 18, '#4c1d95');
          p.tri(12, 18, 19, 4, 23, 18, '#7e22ce');
          p.tri(19, 2, 28, 4, 23, 10, '#3b0764');
          p.px(19, 10, '#facc15');
          p.px(20, 9, '#fef08a');
          p.px(20, 11, '#facc15');
          p.px(21, 10, '#facc15');
          p.ellipse(20, 18, 14.5, 3.2, '#3b0764');
          p.ellipse(19, 17.5, 12.5, 2.2, '#6b21a8');
          p.hline(9, 28, 17, '#c084fc');
        }
      );

    case 'Mago Vermelho':
      return renderPortraitComposite(
        key,
        (ctx) => drawDitheredBackdrop(ctx, '#1e0a0a', '#450a0a', '#7f1d1d', '#b91c1c', '#fde047'),
        (p) => {
          // Dashing Scarlet Duelist Coat & Noble White Cravat
          p.rect(7, 29, 26, 11, '#991b1b');
          p.rect(10, 29, 20, 11, '#dc2626');
          p.tri(16, 29, 24, 29, 20, 38, '#f8fafc');
          p.px(20, 31, '#facc15');

          drawHeroFace(p, {
            eyeColor: '#1d4ed8',
            browColor: '#7c2d12',
            smile: true,
          });

          // Dashing chestnut bangs
          p.rect(12, 14, 3, 7, '#7c2d12');
          p.rect(25, 14, 3, 7, '#5c1f0c');
          p.tri(14, 14, 17, 17, 20, 14, '#9a3412');

          // Sweeping White Plume
          p.line(25, 13, 35, 4, '#e2e8f0');
          p.line(26, 14, 36, 6, '#ffffff');
          p.tri(28, 10, 36, 4, 33, 12, '#ffffff');

          // Cavalier Hat
          p.tri(12, 14, 20, 6, 28, 14, '#b91c1c');
          p.tri(13, 14, 19, 7, 24, 14, '#ef4444');
          p.ellipse(20, 14, 13, 2.6, '#991b1b');
          p.hline(9, 29, 13, '#dc2626');
        }
      );

    case 'Mago Vermelho Superior':
    case 'Alquimista':
    case 'Inventor':
    default:
      return renderPortraitComposite(
        key,
        (ctx) => drawDitheredBackdrop(ctx, '#3b0764', '#581c87', '#7f1d1d', '#dc2626', '#fef08a'),
        (p) => {
          // Grandmaster Crimson Mantle with Gold Embroidery
          p.rect(6, 29, 28, 11, '#7f1d1d');
          p.rect(9, 29, 22, 11, '#b91c1c');
          p.hline(9, 30, 30, '#facc15');
          p.tri(16, 29, 24, 29, 20, 38, '#ffffff');
          p.px(20, 32, '#ef4444');

          drawHeroFace(p, {
            eyeColor: '#eab308',
            browColor: '#451a03',
            smile: true,
          });

          // Auburn side locks
          p.rect(12, 14, 3, 7, '#451a03');
          p.rect(25, 14, 3, 7, '#451a03');

          // Radiant Golden Plume
          p.line(25, 13, 36, 3, '#eab308');
          p.line(26, 14, 36, 6, '#fef08a');
          p.tri(27, 10, 36, 3, 33, 12, '#fef08a');

          // Gold-Trimmed Crimson Cavalier Hat
          p.tri(11, 14, 20, 5, 29, 14, '#991b1b');
          p.tri(13, 14, 19, 6, 24, 14, '#dc2626');
          p.hline(14, 26, 12, '#facc15');
          p.ellipse(20, 14, 13.5, 2.8, '#7f1d1d');
          p.hline(8, 30, 13, '#facc15');
        }
      );
  }
}

export function getNpcPortraitUrl(spriteType?: NPCSpriteType | string, name = ''): string {
  const raw = String(spriteType || 'CITIZEN').toUpperCase();
  const normalized =
    raw === 'CITIZEN_F' ? 'CITIZEN_F' :
    raw === 'KID' ? 'CHILD' :
    raw;
  const key = `npc_${normalized}_${name.toLowerCase().includes('rainha') || name.toLowerCase().includes('dona') || name.toLowerCase().includes('lunaria') || name.toLowerCase().includes('melissa') ? 'f' : 'm'}`;

  const isFemale =
    normalized === 'CITIZEN_F' ||
    name.toLowerCase().includes('marta') ||
    name.toLowerCase().includes('lunaria') ||
    name.toLowerCase().includes('melissa') ||
    name.toLowerCase().includes('sacerdotisa') ||
    name.toLowerCase().includes('driade');

  switch (normalized) {
    case 'MERCHANT':
      return renderPortraitComposite(
        key,
        (ctx) => drawDitheredBackdrop(ctx, '#064e3b', '#065f46', '#047857', '#10b981', '#fef08a'),
        (p) => {
          p.rect(6, 29, 28, 11, '#1e3a8a');
          p.rect(10, 29, 20, 11, '#1d4ed8');
          p.vline(20, 29, 39, '#fbbf24');
          p.rect(16, 31, 8, 3, '#f8fafc');
          p.px(20, 32, '#facc15'); // Gold coin clasp
          drawHeroFace(p, { eyeColor: '#1e293b', browColor: '#78350f', smile: true });
          // Friendly mustache
          p.hline(17, 23, 23, '#78350f');
          // Merchant velvet beret + crimson feather
          p.ellipse(20, 12, 9.5, 4.5, '#1e3a8a');
          p.ellipse(18, 11, 6, 2.5, '#2563eb');
          p.line(25, 10, 32, 4, '#ef4444');
          p.tri(26, 9, 32, 4, 30, 10, '#f87171');
        }
      );

    case 'BLACKSMITH':
      return renderPortraitComposite(
        key,
        (ctx) => drawDitheredBackdrop(ctx, '#450a0a', '#7c2d12', '#9a3412', '#ea580c', '#fef08a'),
        (p) => {
          p.rect(6, 29, 28, 11, '#c2410c');
          p.rect(10, 29, 20, 11, '#78350f'); // Thick leather apron
          p.vline(12, 29, 39, '#451a03');
          p.vline(27, 29, 39, '#451a03');
          p.rect(16, 31, 8, 2, '#94a3b8');
          drawHeroFace(p, {
            skinMid: '#f4b384',
            skinLight: '#fdd3b0',
            skinDark: '#b46a3f',
            eyeColor: '#1c1917',
            browColor: '#292524',
            smile: true,
          });
          // Rugged dark beard & red bandana
          p.ellipse(20, 25, 6.2, 4, '#451a03');
          p.ellipse(19, 24, 4, 2, '#5c2306');
          p.hline(18, 22, 24, '#fbc69f');
          p.ellipse(20, 12, 8, 4, '#dc2626');
          p.hline(13, 25, 12, '#ef4444');
          p.tri(28, 12, 34, 16, 28, 16, '#b91c1c');
        }
      );

    case 'INNKEEPER':
      return renderPortraitComposite(
        key,
        (ctx) => drawDitheredBackdrop(ctx, '#451a03', '#78350f', '#92400e', '#f59e0b', '#fef08a'),
        (p) => {
          p.rect(7, 29, 26, 11, '#f8fafc');
          p.rect(9, 29, 6, 11, '#15803d'); // Green tavern vest
          p.rect(25, 29, 6, 11, '#15803d');
          p.rect(14, 33, 12, 7, '#e2e8f0'); // Crisp apron
          drawHeroFace(p, { eyeColor: '#1e293b', browColor: '#78350f', smile: true, blush: true });
          // Groomed hair & cheerful handlebar mustache
          p.ellipse(20, 12, 8, 4, '#78350f');
          p.ellipse(18, 11, 5, 2, '#b45309');
          p.hline(16, 24, 23, '#78350f');
          p.px(16, 22, '#92400e');
          p.px(24, 22, '#92400e');
        }
      );

    case 'GUARD':
      return renderPortraitComposite(
        key,
        (ctx) => drawDitheredBackdrop(ctx, '#0f172a', '#1e293b', '#334155', '#3b82f6', '#93c5fd'),
        (p) => {
          p.rect(6, 29, 28, 11, '#64748b');
          p.rect(14, 29, 12, 11, '#1d4ed8'); // Royal blue tabard
          p.ellipse(10, 30, 5, 3.5, '#94a3b8');
          p.ellipse(30, 30, 5, 3.5, '#475569');
          p.px(20, 33, '#facc15');
          // Steel helmet & red crest plume
          p.rect(17, 26, 6, 4, '#94a3b8');
          p.ellipse(20, 18, 8.2, 8.5, '#94a3b8');
          p.ellipse(18, 15, 5, 4.5, '#cbd5e1');
          p.rect(18, 4, 4, 7, '#dc2626');
          p.rect(19, 4, 2, 6, '#f87171');
          p.rect(14, 18, 12, 3, '#0f172a');
          p.px(16, 19, '#38bdf8');
          p.px(23, 19, '#38bdf8');
          p.rect(16, 21, 8, 5, '#64748b');
        }
      );

    case 'ELDER':
      return renderPortraitComposite(
        key,
        (ctx) => drawDitheredBackdrop(ctx, '#1e1b4b', '#312e81', '#1e293b', '#6366f1', '#fef08a'),
        (p) => {
          p.rect(6, 29, 28, 11, '#312e81');
          p.rect(12, 29, 16, 11, '#4338ca');
          p.hline(14, 25, 29, '#f59e0b');
          drawHeroFace(p, { eyeColor: '#0284c7', browColor: '#e2e8f0', smile: true });
          // Bushy silver brows & venerable flowing beard
          p.hline(14, 18, 15, '#ffffff');
          p.hline(22, 26, 15, '#ffffff');
          p.tri(13, 23, 27, 23, 20, 37, '#cbd5e1');
          p.tri(15, 23, 25, 23, 20, 35, '#f8fafc');
          // Silver elder crown of hair + amber crystal staff top beside shoulder
          p.ellipse(20, 11, 8.5, 4.5, '#e2e8f0');
          p.rect(11, 13, 2, 9, '#cbd5e1');
          p.rect(27, 13, 2, 9, '#cbd5e1');
          p.vline(34, 16, 39, '#78350f');
          p.disc(34, 14, 2.5, '#f59e0b');
          p.px(33, 13, '#fef08a');
        }
      );

    case 'SCHOLAR':
      return renderPortraitComposite(
        key,
        (ctx) => drawDitheredBackdrop(ctx, '#1e1b4b', '#3b0764', '#4c1d95', '#8b5cf6', '#ddd6fe'),
        (p) => {
          p.rect(7, 29, 26, 11, '#581c87');
          p.rect(13, 29, 14, 11, '#7e22ce');
          p.rect(19, 30, 2, 2, '#facc15');
          // Scholar hood
          p.ellipse(20, 18, 9.5, 10, '#4c1d95');
          p.ellipse(20, 19, 7.5, 8, '#3b0764');
          drawHeroFace(p, { eyeColor: '#4c1d95', browColor: '#451a03' });
          // Round glinting spectacles
          p.rect(14, 17, 5, 4, '#38bdf8');
          p.rect(15, 18, 3, 2, '#f8fafc');
          p.px(16, 18, '#0284c7');
          p.rect(21, 17, 5, 4, '#38bdf8');
          p.rect(22, 18, 3, 2, '#f8fafc');
          p.px(23, 18, '#0284c7');
          p.hline(19, 21, 18, '#facc15');
        }
      );

    case 'PIRATE':
      return renderPortraitComposite(
        key,
        (ctx) => drawDitheredBackdrop(ctx, '#042f2e', '#064e3b', '#0f172a', '#0d9488', '#fef08a'),
        (p) => {
          p.rect(6, 29, 28, 11, '#7f1d1d');
          p.rect(14, 29, 12, 11, '#f8fafc');
          p.rect(13, 29, 14, 4, '#b91c1c');
          drawHeroFace(p, { eyeColor: '#0f172a', browColor: '#1c1917', smile: true, scar: true });
          // Eyepatch over left eye + gold earring
          p.line(12, 14, 24, 21, '#0f172a');
          p.rect(14, 17, 4, 3, '#0f172a');
          p.rect(11, 21, 2, 2, '#facc15');
          // Captain tricorn hat
          p.tri(6, 15, 20, 5, 34, 15, '#1e293b');
          p.hline(8, 31, 14, '#eab308');
          p.rect(19, 9, 2, 2, '#f8fafc'); // Mini skull emblem
        }
      );

    case 'CHILD':
      return renderPortraitComposite(
        key,
        (ctx) => drawDitheredBackdrop(ctx, '#1e3a8a', '#0284c7', '#0369a1', '#38bdf8', '#fef08a'),
        (p) => {
          p.rect(9, 30, 22, 10, '#e11d48');
          p.ellipse(20, 29, 7, 3, '#fb7185');
          drawHeroFace(p, { eyeColor: '#0284c7', browColor: '#c2410c', smile: true, blush: true, cy: 20 });
          // Playful tousled ginger hair
          p.ellipse(20, 13, 8, 4.5, '#ea580c');
          p.tri(12, 13, 15, 7, 19, 12, '#f97316');
          p.tri(18, 12, 22, 6, 26, 13, '#fb923c');
          p.tri(14, 14, 16, 17, 18, 14, '#f97316');
        }
      );

    case 'ELF':
      return renderPortraitComposite(
        key,
        (ctx) => drawDitheredBackdrop(ctx, '#052e16', '#14532d', '#065f46', '#22c55e', '#bef264'),
        (p) => {
          p.rect(7, 29, 26, 11, '#047857');
          p.rect(14, 29, 12, 11, '#10b981');
          p.hline(14, 25, 29, '#facc15');
          drawHeroFace(p, {
            skinMid: '#ffead5',
            skinLight: '#fff7ed',
            skinDark: '#e2b99b',
            eyeColor: '#16a34a',
            browColor: '#ca8a04',
            smile: true,
          });
          // Pointed Elven Ears
          p.tri(12, 18, 6, 15, 12, 21, '#ffead5');
          p.tri(28, 18, 34, 15, 28, 21, '#e2b99b');
          // Silvery-blonde hair & emerald leaf circlet
          p.ellipse(20, 12, 8.5, 4.5, '#fef08a');
          p.rect(12, 13, 2, 10, '#facc15');
          p.rect(26, 13, 2, 10, '#eab308');
          p.hline(13, 26, 12, '#16a34a');
          p.px(20, 12, '#4ade80');
        }
      );

    case 'NOBLE':
      return renderPortraitComposite(
        key,
        (ctx) => drawDitheredBackdrop(ctx, '#3b0764', '#581c87', '#7f1d1d', '#eab308', '#fef08a'),
        (p) => {
          p.rect(5, 29, 30, 11, '#6b21a8');
          p.rect(12, 29, 16, 11, '#dc2626');
          p.hline(11, 28, 29, '#f8fafc'); // Ermine trim
          p.px(14, 30, '#0f172a');
          p.px(20, 30, '#0f172a');
          p.px(25, 30, '#0f172a');
          drawHeroFace(p, {
            eyeColor: '#4338ca',
            browColor: isFemale ? '#78350f' : '#451a03',
            smile: true,
            blush: isFemale,
          });
          // Royal hair & golden crown with ruby
          p.ellipse(20, 12, 8, 4, isFemale ? '#92400e' : '#451a03');
          if (isFemale) {
            p.rect(11, 14, 3, 12, '#78350f');
            p.rect(26, 14, 3, 12, '#78350f');
          }
          p.rect(14, 8, 12, 4, '#eab308');
          p.px(14, 6, '#facc15');
          p.px(20, 6, '#fef08a');
          p.px(25, 6, '#facc15');
          p.rect(19, 9, 2, 2, '#ef4444');
        }
      );

    case 'CAT':
      return renderPortraitComposite(
        key,
        (ctx) => drawDitheredBackdrop(ctx, '#451a03', '#7c2d12', '#9a3412', '#f59e0b', '#fef08a'),
        (p) => {
          p.ellipse(20, 34, 9, 6, '#f97316');
          p.ellipse(20, 34, 4, 4, '#ffedd5');
          p.tri(11, 16, 11, 7, 17, 12, '#ea580c');
          p.tri(29, 16, 29, 7, 23, 12, '#ea580c');
          p.px(13, 11, '#fda4af');
          p.px(27, 11, '#fda4af');
          p.ellipse(20, 21, 9, 7.5, '#f97316');
          p.ellipse(20, 23, 5, 4, '#ffedd5');
          p.rect(19, 14, 2, 3, '#c2410c');
          // Emerald cat eyes
          p.rect(14, 18, 3, 3, '#22c55e');
          p.px(15, 19, '#0f172a');
          p.px(14, 18, '#ffffff');
          p.rect(23, 18, 3, 3, '#22c55e');
          p.px(24, 19, '#0f172a');
          p.px(23, 18, '#ffffff');
          p.px(20, 22, '#f43f5e');
          p.hline(9, 13, 21, '#fed7aa');
          p.hline(27, 31, 21, '#fed7aa');
        }
      );

    case 'DOG':
      return renderPortraitComposite(
        key,
        (ctx) => drawDitheredBackdrop(ctx, '#14532d', '#166534', '#15803d', '#22c55e', '#fef08a'),
        (p) => {
          p.ellipse(20, 34, 9, 6, '#92400e');
          p.rect(14, 29, 12, 3, '#dc2626'); // Red collar
          p.px(20, 32, '#facc15');
          p.ellipse(20, 20, 8.5, 8, '#b45309');
          p.ellipse(11, 20, 3, 6, '#78350f'); // Floppy ears
          p.ellipse(29, 20, 3, 6, '#78350f');
          p.ellipse(20, 23, 5.5, 4, '#fde68a');
          p.rect(15, 17, 2, 3, '#0f172a');
          p.px(15, 17, '#ffffff');
          p.rect(23, 17, 2, 3, '#0f172a');
          p.px(23, 17, '#ffffff');
          p.rect(19, 21, 3, 2, '#0f172a');
          p.rect(19, 25, 2, 2, '#f43f5e'); // Happy tongue
        }
      );

    case 'BIRD':
      return renderPortraitComposite(
        key,
        (ctx) => drawDitheredBackdrop(ctx, '#0c4a6e', '#0369a1', '#0284c7', '#38bdf8', '#ffffff'),
        (p) => {
          p.ellipse(20, 33, 9, 7, '#64748b');
          p.ellipse(20, 34, 5, 5, '#cbd5e1');
          p.ellipse(20, 20, 7, 7, '#64748b');
          p.ellipse(18, 17, 4, 4, '#94a3b8');
          p.rect(15, 18, 2, 2, '#0f172a');
          p.px(15, 18, '#ffffff');
          p.rect(23, 18, 2, 2, '#0f172a');
          p.px(23, 18, '#ffffff');
          p.tri(18, 21, 22, 21, 20, 24, '#f59e0b');
        }
      );

    case 'CITIZEN':
    case 'CITIZEN_F':
    default:
      return renderPortraitComposite(
        key,
        (ctx) => drawDitheredBackdrop(ctx, '#0f172a', '#134e4a', '#115e59', '#14b8a6', '#99f6e4'),
        (p) => {
          if (isFemale) {
            p.rect(7, 29, 26, 11, '#0d9488');
            p.rect(13, 29, 14, 11, '#14b8a6');
            p.hline(14, 25, 31, '#f43f5e');
            drawHeroFace(p, { eyeColor: '#0d9488', browColor: '#713f12', smile: true, blush: true });
            p.ellipse(20, 12, 8.5, 4.5, '#713f12');
            p.rect(11, 14, 3, 11, '#713f12');
            p.rect(26, 14, 3, 11, '#713f12');
            p.rect(25, 10, 3, 2, '#f43f5e'); // Rose hairpin
          } else {
            p.rect(7, 29, 26, 11, '#0369a1');
            p.rect(13, 29, 14, 11, '#0284c7');
            p.hline(15, 24, 29, '#f8fafc');
            drawHeroFace(p, { eyeColor: '#1e3a8a', browColor: '#78350f', smile: true });
            p.ellipse(20, 12, 8, 4.2, '#78350f');
            p.tri(14, 12, 17, 16, 20, 12, '#92400e');
          }
        }
      );
  }
}

export function getEnemyPortraitUrl(enemyType: string): string {
  const key = (enemyType || 'slime').toLowerCase().trim();
  const cacheKey = `ENEMY_${key}`;

  switch (key) {
    case 'slime':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#064e3b', '#065f46', '#047857', '#10b981', '#a7f3d0'),
        (p) => {
          p.ellipse(20, 32, 12, 5, '#065f46');
          p.ellipse(20, 26, 11, 10, '#16a34a');
          p.ellipse(20, 24, 9, 8, '#22c55e');
          p.ellipse(16, 19, 3.5, 2.5, '#86efac');
          p.px(14, 18, '#ffffff');
          p.px(15, 18, '#ffffff');
          p.rect(15, 23, 2, 4, '#0f172a');
          p.px(15, 23, '#ffffff');
          p.rect(23, 23, 2, 4, '#0f172a');
          p.px(23, 23, '#ffffff');
          p.hline(17, 23, 30, '#86efac');
        }
      );

    case 'goblin':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#14532d', '#166534', '#3f6212', '#65a30d', '#fef08a'),
        (p) => {
          p.rect(8, 30, 24, 10, '#78350f');
          p.rect(14, 31, 12, 9, '#92400e');
          p.tri(12, 18, 4, 13, 12, 24, '#4d7c0f');
          p.tri(28, 18, 36, 13, 28, 24, '#4d7c0f');
          p.px(5, 21, '#facc15'); // Gold ear ring
          p.ellipse(20, 21, 8, 8.5, '#65a30d');
          p.ellipse(20, 17, 7, 4, '#84cc16');
          p.rect(15, 19, 3, 2, '#facc15');
          p.px(16, 20, '#991b1b');
          p.rect(22, 19, 3, 2, '#facc15');
          p.px(23, 20, '#991b1b');
          p.rect(15, 25, 10, 2, '#090d16');
          p.px(16, 24, '#ffffff');
          p.px(23, 24, '#ffffff');
        }
      );

    case 'orc':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#450a0a', '#7f1d1d', '#991b1b', '#ef4444', '#fde047'),
        (p) => {
          p.rect(6, 28, 28, 12, '#475569');
          p.rect(7, 29, 7, 5, '#64748b');
          p.tri(9, 28, 11, 23, 13, 28, '#cbd5e1');
          p.ellipse(20, 20, 9.5, 9.5, '#3f6212');
          p.hline(14, 26, 15, '#1a2e05');
          p.rect(14, 17, 4, 2, '#ef4444');
          p.px(15, 17, '#fef08a');
          p.rect(22, 17, 4, 2, '#ef4444');
          p.px(23, 17, '#fef08a');
          p.rect(18, 20, 4, 3, '#365314');
          p.hline(14, 26, 26, '#1a2e05');
          p.rect(15, 23, 2, 4, '#fef9c3');
          p.rect(23, 23, 2, 4, '#fef9c3');
        }
      );

    case 'elemental':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#0c4a6e', '#0369a1', '#0284c7', '#38bdf8', '#e0f2fe'),
        (p) => {
          p.tri(10, 14, 14, 7, 16, 16, '#7dd3fc');
          p.tri(30, 14, 26, 7, 24, 16, '#7dd3fc');
          p.ellipse(20, 22, 10, 12, '#0284c7');
          p.ellipse(20, 21, 7.5, 9, '#38bdf8');
          p.ellipse(20, 20, 5, 6, '#bae6fd');
          p.rect(15, 18, 3, 3, '#ffffff');
          p.rect(22, 18, 3, 3, '#ffffff');
          p.px(11, 29, '#7dd3fc');
          p.px(29, 28, '#7dd3fc');
        }
      );

    case 'lobo':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#0f172a', '#1e293b', '#334155', '#64748b', '#e2e8f0'),
        (p) => {
          p.ellipse(20, 32, 12, 8, '#475569');
          p.ellipse(20, 33, 7, 6, '#cbd5e1');
          p.tri(11, 16, 12, 6, 17, 13, '#334155');
          p.tri(29, 16, 28, 6, 23, 13, '#334155');
          p.ellipse(20, 21, 9, 8.5, '#64748b');
          p.ellipse(20, 24, 5, 4.5, '#cbd5e1');
          p.rect(15, 17, 3, 2, '#facc15');
          p.px(16, 17, '#ffffff');
          p.rect(22, 17, 3, 2, '#facc15');
          p.px(23, 17, '#ffffff');
          p.rect(18, 22, 4, 2, '#090d16');
          p.px(17, 26, '#ffffff');
          p.px(22, 26, '#ffffff');
        }
      );

    case 'morcego_sombrio':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#1e1b4b', '#312e81', '#4c1d95', '#7c3aed', '#f43f5e'),
        (p) => {
          p.tri(4, 16, 15, 22, 7, 32, '#4c1d95');
          p.tri(36, 16, 25, 22, 33, 32, '#4c1d95');
          p.tri(14, 15, 13, 6, 18, 13, '#581c87');
          p.tri(26, 15, 27, 6, 22, 13, '#581c87');
          p.ellipse(20, 23, 7, 8, '#3b0764');
          p.ellipse(20, 21, 5.5, 6, '#581c87');
          p.rect(16, 19, 2, 2, '#f43f5e');
          p.px(16, 19, '#ffffff');
          p.rect(22, 19, 2, 2, '#f43f5e');
          p.px(22, 19, '#ffffff');
          p.px(18, 24, '#ffffff');
          p.px(22, 24, '#ffffff');
        }
      );

    case 'escorpiao':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#451a03', '#78350f', '#92400e', '#d97706', '#fef08a'),
        (p) => {
          p.ellipse(20, 12, 4, 5, '#b45309'); // Arched tail stinger
          p.tri(19, 8, 22, 5, 21, 11, '#fde047');
          p.ellipse(10, 23, 4.5, 5.5, '#d97706');
          p.ellipse(30, 23, 4.5, 5.5, '#d97706');
          p.rect(9, 18, 2, 3, '#451a03');
          p.rect(29, 18, 2, 3, '#451a03');
          p.ellipse(20, 26, 8, 7, '#92400e');
          p.ellipse(20, 25, 6, 5, '#b45309');
          p.px(17, 24, '#ef4444');
          p.px(23, 24, '#ef4444');
          p.px(18, 29, '#fef08a');
          p.px(22, 29, '#fef08a');
        }
      );

    case 'esqueleto':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#090d16', '#1e293b', '#334155', '#64748b', '#e2e8f0'),
        (p) => {
          p.rect(9, 30, 22, 10, '#334155');
          p.rect(18, 28, 4, 5, '#cbd5e1');
          p.ellipse(20, 19, 8.5, 8.5, '#e2e8f0');
          p.rect(16, 25, 8, 5, '#cbd5e1');
          p.rect(14, 17, 4, 4, '#090d16');
          p.px(15, 18, '#ef4444');
          p.rect(22, 17, 4, 4, '#090d16');
          p.px(23, 18, '#ef4444');
          p.tri(19, 23, 21, 23, 20, 21, '#090d16');
          p.hline(16, 23, 27, '#090d16');
          p.px(17, 27, '#f8fafc');
          p.px(19, 27, '#f8fafc');
          p.px(21, 27, '#f8fafc');
          p.px(23, 27, '#f8fafc');
        }
      );

    case 'zumbi_antigo':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#1a2e05', '#365314', '#3f6212', '#65a30d', '#bef264'),
        (p) => {
          p.rect(8, 29, 24, 11, '#4d7c0f');
          p.hline(10, 29, 32, '#a3e635');
          p.ellipse(20, 19, 8.5, 9, '#65a30d');
          p.rect(13, 12, 14, 4, '#d9f99d'); // Funeral wrap
          p.rect(14, 18, 4, 3, '#1a2e05');
          p.px(15, 19, '#facc15');
          p.rect(22, 18, 4, 3, '#1a2e05');
          p.px(24, 19, '#facc15');
          p.rect(16, 24, 8, 3, '#365314');
          p.px(17, 25, '#fef9c3');
          p.px(21, 25, '#fef9c3');
        }
      );

    case 'fantasma':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#0f172a', '#1e1b4b', '#312e81', '#38bdf8', '#e0f2fe'),
        (p) => {
          p.ellipse(20, 23, 10, 13, '#bae6fd');
          p.ellipse(20, 21, 8, 10, '#e0f2fe');
          p.ellipse(20, 22, 6, 7, '#0f172a');
          p.rect(16, 19, 2, 3, '#38bdf8');
          p.px(16, 19, '#ffffff');
          p.rect(22, 19, 2, 3, '#38bdf8');
          p.px(22, 19, '#ffffff');
          p.px(12, 35, '#7dd3fc');
          p.px(27, 34, '#7dd3fc');
        }
      );

    case 'bandido':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#1c1917', '#292524', '#44403c', '#b45309', '#f59e0b'),
        (p) => {
          p.rect(8, 28, 24, 12, '#3f2e21'); // Dark leather cloak
          p.tri(15, 28, 20, 35, 25, 28, '#92400e');
          p.ellipse(20, 17, 9.5, 9, '#1c1917'); // Hood
          p.rect(14, 15, 12, 8, '#f5d0a9'); // Face
          p.rect(14, 21, 12, 6, '#7f1d1d'); // Crimson bandana mask
          p.rect(16, 17, 2, 2, '#090d16'); // Eyes
          p.rect(22, 17, 2, 2, '#090d16');
          p.px(16, 17, '#fef08a');
          p.px(22, 17, '#fef08a');
        }
      );

    case 'cavaleiro_renegado':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#090d16', '#1e293b', '#3f3f46', '#991b1b', '#f87171'),
        (p) => {
          p.rect(7, 28, 26, 12, '#334155');
          p.tri(15, 29, 20, 35, 25, 29, '#991b1b');
          p.ellipse(20, 11, 5, 5, '#dc2626'); // Crimson plume
          p.ellipse(20, 20, 8.5, 9, '#475569');
          p.rect(13, 17, 14, 5, '#090d16');
          p.rect(15, 19, 3, 2, '#ef4444');
          p.rect(22, 19, 3, 2, '#ef4444');
          p.vline(20, 12, 28, '#94a3b8');
        }
      );

    case 'cavaleiro_apocalipse':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#1e112a', '#3b0764', '#581c87', '#dc2626', '#facc15'),
        (p) => {
          p.rect(6, 28, 28, 12, '#18181b');
          p.hline(10, 29, 30, '#facc15');
          p.tri(13, 16, 8, 5, 17, 13, '#fbbf24');
          p.tri(27, 16, 32, 5, 23, 13, '#fbbf24');
          p.ellipse(20, 20, 9, 9.5, '#27272a');
          p.rect(13, 17, 14, 5, '#090d16');
          p.rect(15, 19, 3, 2, '#a855f7');
          p.rect(22, 19, 3, 2, '#a855f7');
          p.px(20, 14, '#ef4444');
        }
      );

    case 'golem_pedra':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#1c1917', '#292524', '#44403c', '#78716c', '#a7f3d0'),
        (p) => {
          p.rect(6, 26, 28, 14, '#57534e');
          p.rect(10, 10, 20, 20, '#78716c');
          p.rect(12, 11, 16, 4, '#a8a29e');
          p.hline(11, 28, 16, '#44403c');
          p.rect(14, 17, 4, 3, '#10b981');
          p.px(15, 18, '#a7f3d0');
          p.rect(22, 17, 4, 3, '#10b981');
          p.px(23, 18, '#a7f3d0');
          p.rect(15, 24, 10, 3, '#292524');
        }
      );

    case 'gigante_magma':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#450a0a', '#7c2d12', '#9a3412', '#ea580c', '#fef08a'),
        (p) => {
          p.rect(6, 26, 28, 14, '#292524');
          p.rect(10, 10, 20, 20, '#44403c');
          p.hline(12, 26, 14, '#f97316');
          p.vline(20, 11, 18, '#fb923c');
          p.rect(14, 17, 4, 3, '#fef08a');
          p.rect(22, 17, 4, 3, '#fef08a');
          p.rect(15, 24, 10, 3, '#ea580c');
          p.px(17, 25, '#fef08a');
          p.px(22, 25, '#fef08a');
        }
      );

    case 'minotauro_cavernas':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#451a03', '#78350f', '#92400e', '#b45309', '#fde047'),
        (p) => {
          p.rect(6, 29, 28, 11, '#451a03');
          p.tri(12, 16, 4, 7, 13, 12, '#fef9c3');
          p.tri(28, 16, 36, 7, 27, 12, '#fef9c3');
          p.ellipse(20, 21, 9, 9.5, '#78350f');
          p.ellipse(20, 25, 6, 4.5, '#92400e');
          p.rect(14, 17, 3, 2, '#ef4444');
          p.px(15, 17, '#fef08a');
          p.rect(23, 17, 3, 2, '#ef4444');
          p.px(24, 17, '#fef08a');
          p.rect(18, 25, 4, 3, '#facc15'); // Gold nose ring
          p.px(20, 26, '#78350f');
        }
      );

    case 'verme_subterraneo':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#292524', '#44403c', '#713f12', '#a16207', '#fde047'),
        (p) => {
          p.ellipse(20, 24, 12, 13, '#7c2d12');
          p.ellipse(20, 22, 10, 10, '#9a3412');
          p.ellipse(20, 20, 7, 7, '#1c1917');
          p.px(15, 17, '#fef9c3');
          p.px(25, 17, '#fef9c3');
          p.px(20, 14, '#fef9c3');
          p.px(20, 26, '#fef9c3');
          p.px(15, 23, '#fef9c3');
          p.px(25, 23, '#fef9c3');
          p.ellipse(20, 20, 3, 3, '#dc2626');
        }
      );

    case 'salamandra':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#450a0a', '#991b1b', '#c2410c', '#f97316', '#fef08a'),
        (p) => {
          p.ellipse(20, 32, 10, 7, '#c2410c');
          p.tri(16, 12, 20, 5, 24, 12, '#facc15');
          p.ellipse(20, 20, 9, 8, '#ea580c');
          p.ellipse(20, 22, 6, 5, '#fb923c');
          p.rect(14, 17, 3, 3, '#fef08a');
          p.px(15, 18, '#991b1b');
          p.rect(23, 17, 3, 3, '#fef08a');
          p.px(24, 18, '#991b1b');
          p.hline(16, 24, 25, '#7c2d12');
          p.px(17, 25, '#ffffff');
          p.px(23, 25, '#ffffff');
        }
      );

    case 'demonio_chamas':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#450a0a', '#7f1d1d', '#b91c1c', '#f97316', '#fef08a'),
        (p) => {
          p.tri(13, 15, 9, 4, 17, 13, '#1c1917');
          p.tri(27, 15, 31, 4, 23, 13, '#1c1917');
          p.tri(16, 13, 20, 5, 24, 13, '#f97316'); // Flame crown
          p.ellipse(20, 22, 8.5, 9, '#dc2626');
          p.rect(15, 19, 3, 2, '#fef08a');
          p.rect(22, 19, 3, 2, '#fef08a');
          p.rect(16, 26, 8, 2, '#450a0a');
          p.px(17, 25, '#ffffff');
          p.px(22, 25, '#ffffff');
        }
      );

    case 'dragao_lava':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#450a0a', '#7f1d1d', '#b91c1c', '#ef4444', '#fde047'),
        (p) => {
          p.ellipse(20, 33, 10, 7, '#7f1d1d');
          p.tri(13, 15, 7, 5, 16, 12, '#f59e0b');
          p.tri(27, 15, 33, 5, 24, 12, '#f59e0b');
          p.ellipse(20, 20, 9.5, 9, '#b91c1c');
          p.ellipse(20, 24, 6, 5, '#dc2626');
          p.rect(14, 17, 3, 3, '#fde047');
          p.px(15, 18, '#7f1d1d');
          p.rect(23, 17, 3, 3, '#fde047');
          p.px(24, 18, '#7f1d1d');
          p.px(18, 23, '#fef08a');
          p.px(22, 23, '#fef08a');
          p.px(16, 27, '#ffffff');
          p.px(24, 27, '#ffffff');
        }
      );

    case 'serpente_mar':
    case 'serpente_marinha':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#0c4a6e', '#0369a1', '#0d9488', '#2dd4bf', '#ccfbf1'),
        (p) => {
          p.tri(15, 14, 20, 5, 25, 14, '#5eead4');
          p.ellipse(20, 29, 9, 9, '#0f766e');
          p.ellipse(20, 20, 8, 8.5, '#0284c7');
          p.ellipse(20, 22, 5, 5, '#38bdf8');
          p.rect(15, 18, 3, 2, '#facc15');
          p.rect(22, 18, 3, 2, '#facc15');
          p.px(17, 25, '#ffffff');
          p.px(23, 25, '#ffffff');
        }
      );

    case 'pirata_fantasma':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#0f172a', '#1e293b', '#134e4a', '#14b8a6', '#99f6e4'),
        (p) => {
          p.rect(8, 29, 24, 11, '#1e293b');
          p.hline(14, 26, 30, '#f59e0b');
          p.ellipse(20, 21, 7.5, 7.5, '#cbd5e1');
          p.ellipse(20, 12, 12, 4, '#0f172a'); // Tricorne brim
          p.rect(14, 7, 12, 5, '#1e293b');
          p.px(20, 9, '#f8fafc');
          p.rect(14, 19, 4, 3, '#090d16'); // Eyepatch
          p.hline(13, 25, 18, '#090d16');
          p.rect(22, 19, 3, 3, '#2dd4bf');
        }
      );

    case 'sahuagin':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#083344', '#0e7490', '#0f766e', '#2dd4bf', '#fef08a'),
        (p) => {
          p.tri(16, 13, 20, 4, 24, 13, '#14b8a6');
          p.tri(11, 20, 5, 16, 11, 25, '#2dd4bf');
          p.tri(29, 20, 35, 16, 29, 25, '#2dd4bf');
          p.ellipse(20, 22, 8.5, 9, '#0d9488');
          p.rect(14, 18, 3, 3, '#facc15');
          p.px(15, 19, '#090d16');
          p.rect(23, 18, 3, 3, '#facc15');
          p.px(24, 19, '#090d16');
          p.rect(16, 25, 8, 2, '#042f2e');
          p.px(17, 25, '#ffffff');
          p.px(22, 25, '#ffffff');
        }
      );

    case 'mago_afogado':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#042f2e', '#0c4a6e', '#0369a1', '#22d3ee', '#cffafe'),
        (p) => {
          p.ellipse(20, 32, 12, 8, '#0e7490');
          p.ellipse(20, 19, 10, 11, '#155e75');
          p.ellipse(20, 21, 7, 8, '#090d16');
          p.rect(15, 19, 3, 2, '#22d3ee');
          p.px(16, 19, '#ffffff');
          p.rect(22, 19, 3, 2, '#22d3ee');
          p.px(23, 19, '#ffffff');
          p.px(12, 14, '#67e8f9');
          p.px(28, 12, '#67e8f9');
        }
      );

    case 'medusa':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#064e3b', '#14532d', '#15803d', '#4ade80', '#fef08a'),
        (p) => {
          p.ellipse(11, 14, 4, 5, '#16a34a');
          p.ellipse(29, 14, 4, 5, '#16a34a');
          p.ellipse(20, 9, 6, 4, '#22c55e');
          p.px(9, 11, '#f43f5e');
          p.px(31, 11, '#f43f5e');
          p.ellipse(20, 22, 7.5, 8.5, '#a7f3d0');
          p.rect(15, 19, 3, 2, '#eab308');
          p.px(16, 19, '#090d16');
          p.rect(22, 19, 3, 2, '#eab308');
          p.px(23, 19, '#090d16');
          p.hline(17, 23, 26, '#15803d');
        }
      );

    case 'harpa':
    case 'harpa_vento':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#0c4a6e', '#0284c7', '#38bdf8', '#bae6fd', '#ffffff'),
        (p) => {
          p.tri(12, 18, 5, 9, 14, 24, '#e0f2fe');
          p.tri(28, 18, 35, 9, 26, 24, '#e0f2fe');
          p.ellipse(20, 32, 9, 7, '#0ea5e9');
          p.ellipse(20, 20, 7.5, 8, '#fde68a');
          p.ellipse(20, 12, 8.5, 4, '#f8fafc');
          p.rect(15, 18, 2, 3, '#0284c7');
          p.rect(23, 18, 2, 3, '#0284c7');
          p.px(20, 23, '#f43f5e');
        }
      );

    case 'grifo_celes':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#0369a1', '#0ea5e9', '#38bdf8', '#fde047', '#ffffff'),
        (p) => {
          p.ellipse(20, 32, 12, 8, '#b45309');
          p.tri(12, 16, 10, 6, 17, 13, '#f8fafc');
          p.tri(28, 16, 30, 6, 23, 13, '#f8fafc');
          p.ellipse(20, 20, 8.5, 8.5, '#f8fafc');
          p.rect(15, 17, 3, 2, '#0284c7');
          p.px(15, 17, '#ffffff');
          p.rect(22, 17, 3, 2, '#0284c7');
          p.px(22, 17, '#ffffff');
          p.tri(18, 21, 22, 21, 20, 27, '#f59e0b');
        }
      );

    case 'elemental_tempestade':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#1e1b4b', '#312e81', '#1d4ed8', '#facc15', '#ffffff'),
        (p) => {
          p.ellipse(20, 22, 10, 11, '#3b82f6');
          p.ellipse(20, 21, 7.5, 8.5, '#60a5fa');
          p.rect(15, 18, 3, 3, '#fef08a');
          p.rect(22, 18, 3, 3, '#fef08a');
          p.line(9, 10, 14, 17, '#fde047');
          p.line(31, 11, 26, 17, '#fde047');
          p.line(12, 29, 8, 35, '#fef08a');
          p.line(28, 29, 32, 35, '#fef08a');
        }
      );

    case 'mago_arcano':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#1e1b4b', '#312e81', '#4c1d95', '#8b5cf6', '#fde047'),
        (p) => {
          p.rect(7, 29, 26, 11, '#4c1d95');
          p.hline(14, 26, 30, '#facc15');
          p.ellipse(20, 22, 7.5, 7, '#090d16');
          p.rect(15, 20, 3, 3, '#facc15');
          p.px(16, 20, '#ffffff');
          p.rect(22, 20, 3, 3, '#facc15');
          p.px(23, 20, '#ffffff');
          p.ellipse(20, 15, 13, 3.5, '#5b21b6');
          p.tri(11, 14, 20, 3, 29, 14, '#4c1d95');
          p.hline(14, 26, 14, '#facc15');
        }
      );

    case 'quimera':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#450a0a', '#7c2d12', '#701a75', '#f59e0b', '#fef08a'),
        (p) => {
          p.ellipse(10, 22, 5, 6, '#334155'); // Goat head
          p.px(8, 20, '#facc15');
          p.ellipse(30, 22, 5, 6, '#15803d'); // Serpent head
          p.px(32, 20, '#ef4444');
          p.ellipse(20, 20, 8.5, 8.5, '#b45309'); // Lion head
          p.ellipse(20, 23, 5.5, 5, '#d97706');
          p.rect(15, 17, 3, 2, '#fef08a');
          p.rect(22, 17, 3, 2, '#fef08a');
          p.px(17, 26, '#ffffff');
          p.px(23, 26, '#ffffff');
        }
      );

    case 'demonio_vazio':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#090d16', '#3b0764', '#581c87', '#c026d3', '#f43f5e'),
        (p) => {
          p.tri(12, 16, 6, 4, 16, 13, '#c084fc');
          p.tri(28, 16, 34, 4, 24, 13, '#c084fc');
          p.ellipse(20, 22, 9, 10, '#4c1d95');
          p.px(20, 15, '#f43f5e'); // Third eye
          p.rect(14, 19, 3, 2, '#f43f5e');
          p.rect(23, 19, 3, 2, '#f43f5e');
          p.rect(16, 26, 8, 2, '#090d16');
          p.px(17, 25, '#ffffff');
          p.px(22, 25, '#ffffff');
        }
      );

    case 'cactuar_fugitivo':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#713f12', '#a16207', '#065f46', '#10b981', '#fef08a'),
        (p) => {
          p.vline(20, 5, 10, '#16a34a');
          p.vline(17, 6, 10, '#22c55e');
          p.vline(23, 6, 10, '#22c55e');
          p.rect(15, 10, 10, 24, '#22c55e');
          p.rect(8, 17, 7, 5, '#22c55e');
          p.rect(8, 12, 4, 6, '#22c55e');
          p.rect(25, 22, 7, 5, '#22c55e');
          p.rect(28, 22, 4, 8, '#22c55e');
          p.rect(17, 15, 2, 3, '#090d16');
          p.rect(21, 15, 2, 3, '#090d16');
          p.ellipse(20, 22, 2, 3, '#090d16');
        }
      );

    case 'tonberry_cozinha':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#090d16', '#1e293b', '#451a03', '#ca8a04', '#fef08a'),
        (p) => {
          p.ellipse(20, 24, 11, 13, '#78350f'); // Brown cloak
          p.ellipse(20, 19, 7, 6.5, '#86efac'); // Green face
          p.rect(16, 17, 2, 2, '#facc15');
          p.rect(22, 17, 2, 2, '#facc15');
          // Glowing Lantern
          p.rect(6, 22, 5, 7, '#facc15');
          p.rect(7, 24, 3, 4, '#fef9c3');
          // Gleaming Knife
          p.tri(29, 17, 34, 10, 34, 24, '#e2e8f0');
          p.rect(30, 24, 3, 5, '#92400e');
        }
      );

    case 'mimico_bau':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#2e1065', '#581c87', '#78350f', '#d97706', '#fef08a'),
        (p) => {
          p.rect(8, 10, 24, 10, '#92400e'); // Upper chest lid
          p.hline(8, 31, 10, '#facc15');
          p.rect(8, 24, 24, 12, '#78350f'); // Chest bottom
          p.hline(8, 31, 34, '#facc15');
          p.rect(10, 18, 20, 7, '#090d16');
          p.rect(14, 15, 3, 2, '#ef4444');
          p.rect(23, 15, 3, 2, '#ef4444');
          // Fangs & Tongue
          p.px(12, 19, '#ffffff');
          p.px(16, 19, '#ffffff');
          p.px(20, 19, '#ffffff');
          p.px(24, 19, '#ffffff');
          p.px(28, 19, '#ffffff');
          p.ellipse(20, 26, 4, 5, '#ec4899');
        }
      );

    case 'mini_boss_preludio':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#1e293b', '#334155', '#475569', '#eab308', '#fef08a'),
        (p) => {
          // Halberd behind right shoulder
          p.vline(34, 4, 38, '#78350f');
          p.tri(32, 9, 34, 3, 37, 10, '#cbd5e1');
          p.hline(31, 36, 11, '#94a3b8');
          // Steel armor & gold trim
          p.rect(10, 28, 22, 12, '#475569');
          p.rect(13, 29, 16, 10, '#64748b');
          p.hline(12, 29, 31, '#eab308');
          // Heavy shield rim on left
          p.rect(3, 21, 8, 17, '#334155');
          p.rect(4, 22, 6, 15, '#94a3b8');
          p.rect(6, 26, 2, 7, '#eab308');
          // Helmet with crest spike & amber visor eyes
          p.tri(18, 10, 20, 4, 22, 10, '#94a3b8');
          p.ellipse(20, 19, 8.5, 9, '#64748b');
          p.ellipse(20, 15, 6.5, 4, '#94a3b8');
          p.rect(14, 17, 12, 4, '#0f172a');
          p.rect(15, 18, 3, 2, '#f59e0b');
          p.px(16, 18, '#fef08a');
          p.rect(22, 18, 3, 2, '#f59e0b');
          p.px(23, 18, '#fef08a');
          p.vline(20, 22, 27, '#334155');
        }
      );

    case 'mini_boss_desafio':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#18181b', '#27272a', '#4c1d95', '#9333ea', '#f87171'),
        (p) => {
          // Violet cape & gladiator broadsword
          p.tri(9, 24, 4, 40, 16, 39, '#4c1d95');
          p.tri(31, 24, 36, 40, 24, 39, '#4c1d95');
          p.vline(34, 6, 32, '#e2e8f0');
          p.vline(35, 7, 32, '#94a3b8');
          p.hline(31, 37, 31, '#eab308');
          p.rect(33, 32, 3, 6, '#78350f');
          // Dark steel cuirass & pauldrons
          p.rect(9, 28, 22, 12, '#27272a');
          p.rect(7, 26, 7, 7, '#52525b');
          p.rect(26, 26, 7, 7, '#52525b');
          p.hline(12, 28, 33, '#eab308');
          // Crimson crest plume & visor helm
          p.tri(16, 11, 20, 3, 24, 11, '#dc2626');
          p.tri(18, 10, 20, 5, 22, 10, '#f87171');
          p.ellipse(20, 19, 8, 8.5, '#3f3f46');
          p.rect(14, 17, 12, 3, '#090d16');
          p.rect(15, 18, 3, 2, '#ef4444');
          p.px(16, 18, '#fef08a');
          p.rect(22, 18, 3, 2, '#ef4444');
          p.px(23, 18, '#fef08a');
          p.rect(16, 22, 8, 4, '#52525b');
        }
      );

    case 'mini_boss_terra':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#1c1917', '#292524', '#14532d', '#22c55e', '#bbf7d0'),
        (p) => {
          // Boulder shoulders & torso
          p.ellipse(10, 33, 8, 8, '#57534e');
          p.ellipse(30, 33, 8, 8, '#57534e');
          p.rect(10, 27, 20, 13, '#78350f');
          p.rect(12, 28, 16, 11, '#57534e');
          // Moss patches
          p.rect(7, 26, 6, 4, '#15803d');
          p.rect(26, 27, 6, 4, '#16a34a');
          // Glowing emerald chest crystal core
          p.disc(20, 34, 4, '#15803d');
          p.disc(20, 34, 3, '#22c55e');
          p.px(19, 33, '#bbf7d0');
          p.px(20, 33, '#ffffff');
          // Blocky stone head & emerald eyes
          p.rect(12, 11, 16, 15, '#44403c');
          p.rect(13, 12, 14, 12, '#57534e');
          p.rect(14, 10, 5, 3, '#16a34a');
          p.hline(14, 25, 13, '#78716c');
          p.rect(15, 17, 3, 3, '#22c55e');
          p.px(16, 18, '#bbf7d0');
          p.rect(22, 17, 3, 3, '#22c55e');
          p.px(23, 18, '#bbf7d0');
          p.hline(16, 24, 23, '#292524');
        }
      );

    case 'mini_boss_fogo':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#290707', '#7f1d1d', '#ea580c', '#f59e0b', '#fde047'),
        (p) => {
          // Flame battleaxe on right
          p.vline(34, 8, 38, '#44403c');
          p.tri(34, 9, 39, 6, 39, 20, '#ea580c');
          p.tri(35, 11, 38, 9, 38, 17, '#fde047');
          // Spiked obsidian pauldrons & magma chest core
          p.tri(4, 32, 9, 21, 14, 31, '#292524');
          p.tri(36, 32, 31, 21, 26, 31, '#292524');
          p.rect(9, 27, 22, 13, '#7f1d1d');
          p.rect(12, 28, 16, 11, '#991b1b');
          p.rect(15, 31, 10, 7, '#ea580c');
          p.rect(17, 32, 6, 4, '#fde047');
          // Amber horns & crimson-obsidian helm
          p.tri(13, 15, 7, 5, 16, 11, '#f59e0b');
          p.tri(27, 15, 33, 5, 24, 11, '#f59e0b');
          p.ellipse(20, 18, 8.5, 8.5, '#b91c1c');
          p.ellipse(20, 16, 6.5, 5, '#dc2626');
          p.rect(14, 17, 4, 2, '#fde047');
          p.px(15, 17, '#ffffff');
          p.rect(22, 17, 4, 2, '#fde047');
          p.px(23, 17, '#ffffff');
          p.hline(16, 24, 23, '#450a0a');
        }
      );

    case 'mini_boss_agua':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#082f49', '#0e7490', '#06b6d4', '#67e8f9', '#e0f2fe'),
        (p) => {
          // Trident prongs on right
          p.vline(34, 12, 39, '#0284c7');
          p.hline(30, 38, 13, '#67e8f9');
          p.vline(30, 6, 13, '#bae6fd');
          p.vline(34, 4, 13, '#bae6fd');
          p.vline(38, 6, 13, '#bae6fd');
          // Aquatic hair & fin collar
          p.ellipse(20, 21, 12, 12, '#0284c7');
          p.tri(7, 28, 13, 22, 14, 34, '#38bdf8');
          p.tri(33, 28, 27, 22, 26, 34, '#38bdf8');
          p.rect(13, 28, 14, 12, '#06b6d4');
          p.hline(14, 26, 31, '#67e8f9');
          // Siren face & pearl tiara
          p.ellipse(20, 18, 7.5, 8, '#bae6fd');
          p.ellipse(20, 15, 6, 4.5, '#e0f2fe');
          p.hline(14, 26, 11, '#facc15');
          p.disc(20, 10, 2, '#22d3ee');
          p.px(20, 9, '#ffffff');
          p.rect(15, 17, 3, 2, '#0369a1');
          p.px(16, 17, '#ffffff');
          p.rect(22, 17, 3, 2, '#0369a1');
          p.px(23, 17, '#ffffff');
          p.hline(18, 22, 22, '#0284c7');
        }
      );

    case 'mini_boss_ar':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#0369a1', '#0ea5e9', '#38bdf8', '#fde047', '#ffffff'),
        (p) => {
          // Cyclone wind ribbons
          p.ellipse(20, 34, 14, 4, '#38bdf8');
          p.ellipse(20, 30, 12, 3.5, '#bae6fd');
          p.line(9, 22, 3, 12, '#e0f2fe');
          p.line(31, 22, 37, 12, '#e0f2fe');
          p.px(6, 9, '#bae6fd');
          p.px(34, 9, '#bae6fd');
          // Golden wind-spirit armor chestplate
          p.ellipse(20, 31, 11, 8, '#ca8a04');
          p.ellipse(20, 30, 8.5, 6, '#eab308');
          p.px(20, 30, '#38bdf8');
          // Luminous pale-yellow visage & electric-blue eyes
          p.ellipse(20, 17, 7.5, 7.5, '#fef08a');
          p.ellipse(20, 15, 5.5, 4.5, '#fef9c3');
          p.rect(15, 16, 3, 2, '#2563eb');
          p.px(16, 16, '#ffffff');
          p.rect(22, 16, 3, 2, '#2563eb');
          p.px(23, 16, '#ffffff');
          p.px(13, 11, '#38bdf8');
          p.px(27, 11, '#38bdf8');
        }
      );

    case 'mini_boss_final':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#090d16', '#3b0764', '#6b21a8', '#dc2626', '#fca5a5'),
        (p) => {
          // Crimson scythe on right
          p.vline(34, 6, 39, '#581c87');
          p.tri(34, 6, 22, 12, 37, 15, '#dc2626');
          p.tri(33, 8, 25, 12, 34, 12, '#fca5a5');
          // Violet void cloak & cuirass
          p.tri(9, 26, 4, 40, 17, 39, '#3b0764');
          p.tri(31, 26, 36, 40, 23, 39, '#3b0764');
          p.rect(11, 27, 18, 13, '#581c87');
          p.rect(15, 29, 10, 9, '#7e22ce');
          // Horned violet skull helm & crimson eyes
          p.tri(14, 15, 9, 4, 17, 12, '#a855f7');
          p.tri(26, 15, 31, 4, 23, 12, '#a855f7');
          p.ellipse(20, 19, 8, 8, '#6b21a8');
          p.rect(14, 17, 4, 2, '#090d16');
          p.px(15, 18, '#ef4444');
          p.px(16, 18, '#fca5a5');
          p.rect(22, 17, 4, 2, '#090d16');
          p.px(23, 18, '#ef4444');
          p.px(24, 18, '#fca5a5');
          p.hline(17, 23, 24, '#3b0764');
        }
      );

    case 'boss_preludio':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#1e293b', '#334155', '#475569', '#0284c7', '#bae6fd'),
        (p) => {
          p.tri(8, 18, 4, 6, 14, 16, '#475569');
          p.tri(32, 18, 36, 6, 26, 16, '#475569');
          p.rect(8, 28, 24, 12, '#334155');
          p.ellipse(20, 20, 9, 9, '#64748b');
          p.rect(14, 17, 3, 3, '#ef4444');
          p.px(15, 18, '#fef08a');
          p.rect(23, 17, 3, 3, '#ef4444');
          p.px(24, 18, '#fef08a');
          p.px(16, 25, '#ffffff');
          p.px(24, 25, '#ffffff');
        }
      );

    case 'boss_desafio':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#18181b', '#3f3f46', '#7f1d1d', '#dc2626', '#facc15'),
        (p) => {
          p.rect(6, 28, 28, 12, '#1e293b');
          p.hline(12, 28, 29, '#dc2626');
          p.tri(13, 15, 7, 4, 17, 12, '#facc15');
          p.tri(27, 15, 33, 4, 23, 12, '#facc15');
          p.ellipse(20, 20, 9, 9.5, '#334155');
          p.rect(13, 17, 14, 5, '#090d16');
          p.rect(15, 19, 3, 2, '#ef4444');
          p.rect(22, 19, 3, 2, '#ef4444');
          p.px(20, 12, '#dc2626');
        }
      );

    case 'boss_terra':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#052e16', '#064e3b', '#14532d', '#10b981', '#fde047'),
        (p) => {
          p.rect(7, 29, 26, 11, '#065f46');
          p.hline(12, 28, 29, '#facc15');
          p.ellipse(20, 20, 8.5, 9, '#d1fae5');
          p.rect(13, 8, 14, 4, '#facc15'); // Lich crown
          p.px(20, 9, '#10b981');
          p.rect(14, 17, 4, 4, '#090d16');
          p.px(15, 18, '#22c55e');
          p.rect(22, 17, 4, 4, '#090d16');
          p.px(23, 18, '#22c55e');
          p.hline(16, 24, 27, '#064e3b');
        }
      );

    case 'boss_fogo':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#450a0a', '#991b1b', '#ea580c', '#facc15', '#ffffff'),
        (p) => {
          p.rect(7, 30, 26, 10, '#991b1b');
          p.tri(12, 14, 20, 4, 28, 14, '#f97316'); // Flame hair crown
          p.ellipse(20, 21, 8, 8.5, '#fca5a5');
          p.px(20, 15, '#ef4444'); // Third eye jewel
          p.rect(14, 19, 3, 2, '#dc2626');
          p.px(15, 19, '#fef08a');
          p.rect(23, 19, 3, 2, '#dc2626');
          p.px(24, 19, '#fef08a');
          p.hline(18, 22, 25, '#991b1b');
        }
      );

    case 'boss_agua':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#042f2e', '#0c4a6e', '#0369a1', '#22d3ee', '#e0f2fe'),
        (p) => {
          p.ellipse(20, 18, 11, 10, '#0284c7');
          p.ellipse(20, 16, 8, 7, '#0ea5e9');
          p.rect(13, 19, 4, 3, '#facc15');
          p.px(14, 20, '#090d16');
          p.rect(23, 19, 4, 3, '#facc15');
          p.px(24, 20, '#090d16');
          // Tentacles
          p.rect(6, 27, 5, 11, '#0369a1');
          p.rect(13, 28, 5, 11, '#0284c7');
          p.rect(22, 28, 5, 11, '#0284c7');
          p.rect(29, 27, 5, 11, '#0369a1');
          p.px(8, 33, '#67e8f9');
          p.px(31, 33, '#67e8f9');
        }
      );

    case 'boss_ar':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#0c4a6e', '#0284c7', '#38bdf8', '#fde047', '#ffffff'),
        (p) => {
          // Left crimson dragon head
          p.ellipse(9, 20, 5, 6, '#dc2626');
          p.px(8, 19, '#fef08a');
          // Right sapphire dragon head
          p.ellipse(31, 20, 5, 6, '#2563eb');
          p.px(31, 19, '#fef08a');
          // Center golden-platinum Tiamat head
          p.tri(14, 13, 11, 4, 18, 10, '#facc15');
          p.tri(26, 13, 29, 4, 22, 10, '#facc15');
          p.ellipse(20, 22, 8.5, 9, '#f8fafc');
          p.rect(15, 19, 3, 2, '#f59e0b');
          p.rect(22, 19, 3, 2, '#f59e0b');
          p.px(18, 26, '#cbd5e1');
          p.px(22, 26, '#cbd5e1');
        }
      );

    case 'boss_chaos':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#1b072e', '#450a0a', '#7f1d1d', '#a855f7', '#facc15'),
        (p) => {
          p.rect(6, 29, 28, 11, '#7f1d1d');
          p.hline(10, 29, 30, '#facc15');
          p.tri(10, 12, 7, 2, 16, 10, '#a855f7');
          p.tri(30, 12, 33, 2, 24, 10, '#a855f7');
          p.rect(12, 8, 16, 4, '#facc15');
          p.px(20, 7, '#ef4444');
          p.ellipse(20, 21, 9, 9.5, '#312e81');
          p.rect(14, 18, 4, 2, '#ef4444');
          p.px(15, 18, '#fef08a');
          p.rect(22, 18, 4, 2, '#ef4444');
          p.px(23, 18, '#fef08a');
          p.disc(20, 34, 3, '#ef4444');
        }
      );

    case 'boss_secret_rift':
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#090d16', '#141e30', '#1e293b', '#2563eb', '#38bdf8'),
        drawLifyeAwakenedPortraitBody
      );

    case 'boss_final':
    case 'boss':
    default:
      return renderPortraitComposite(
        cacheKey,
        (ctx) => drawDitheredBackdrop(ctx, '#090d16', '#3b0764', '#581c87', '#dc2626', '#facc15'),
        (p) => {
          p.rect(6, 28, 28, 12, '#3b0764');
          p.hline(10, 29, 30, '#facc15');
          p.tri(10, 14, 7, 3, 16, 11, '#facc15');
          p.tri(30, 14, 33, 3, 24, 11, '#facc15');
          p.tri(16, 11, 20, 3, 24, 11, '#ef4444');
          p.ellipse(20, 21, 9, 9.5, '#6b21a8');
          p.rect(14, 18, 4, 2, '#fef08a');
          p.px(15, 18, '#dc2626');
          p.rect(22, 18, 4, 2, '#fef08a');
          p.px(23, 18, '#dc2626');
          p.px(18, 26, '#ffffff');
          p.px(22, 26, '#ffffff');
        }
      );
  }
}

