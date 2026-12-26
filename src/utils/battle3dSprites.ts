import type { CombatUnit, HeroClass } from '../types';
import { normalizeEnemyType } from '../components/HeroPortrait';
import { getBossMapSpriteCanvas } from './bossMapSprites';

export type BattleSpriteDirView = 'S' | 'SE' | 'E' | 'NE' | 'N';
export type BattleSpriteDir8 = 'S' | 'SE' | 'E' | 'NE' | 'N' | 'NW' | 'W' | 'SW';

export type BattleHeroAnimState =
  | 'idle'
  | 'move'
  | 'prep_attack'
  | 'attack'
  | 'prep_magic'
  | 'magic'
  | 'use_item'
  | 'hurt_debuff_low'
  | 'dead';

export type BattleEnemyAnimState =
  | 'idle'
  | 'prep_attack'
  | 'attack'
  | 'special'
  | 'use_item';

export type BattleSpriteAnimState = BattleHeroAnimState | BattleEnemyAnimState;

export interface ResolvedFacing {
  dir8: BattleSpriteDir8;
  view: BattleSpriteDirView;
  flipX: boolean;
}

export const NEGATIVE_DEBUFF_TYPES = new Set([
  'poison',
  'burn',
  'freeze',
  'sleep',
  'blind',
  'silence',
  'slow',
  'break_def',
]);

export function unitHasNegativeDebuff(unit: CombatUnit): boolean {
  return Boolean(unit.debuffs?.some(d => d.duration > 0 && NEGATIVE_DEBUFF_TYPES.has(d.type)));
}

export function computeScreenFacing(
  dx: number,
  dy: number,
  cameraRotZDeg: number
): ResolvedFacing {
  const len = Math.hypot(dx, dy);
  const ndx = len > 0.001 ? dx / len : 1;
  const ndy = len > 0.001 ? dy / len : 0;

  // Match Combat.tsx exact CSS rotateZ(rotZ) projection
  const rad = (cameraRotZDeg * Math.PI) / 180;
  const screenX = ndx * Math.cos(rad) - ndy * Math.sin(rad);
  const screenY = ndx * Math.sin(rad) + ndy * Math.cos(rad);

  const angleDeg = (Math.atan2(screenY, screenX) * 180) / Math.PI;
  const norm = ((angleDeg % 360) + 360) % 360;

  if (norm >= 67.5 && norm < 112.5) return { dir8: 'S', view: 'S', flipX: false };
  if (norm >= 22.5 && norm < 67.5) return { dir8: 'SE', view: 'SE', flipX: false };
  if (norm < 22.5 || norm >= 337.5) return { dir8: 'E', view: 'E', flipX: false };
  if (norm >= 292.5 && norm < 337.5) return { dir8: 'NE', view: 'NE', flipX: false };
  if (norm >= 247.5 && norm < 292.5) return { dir8: 'N', view: 'N', flipX: false };
  if (norm >= 202.5 && norm < 247.5) return { dir8: 'NW', view: 'NE', flipX: true };
  if (norm >= 157.5 && norm < 202.5) return { dir8: 'W', view: 'E', flipX: true };
  return { dir8: 'SW', view: 'SE', flipX: true };
}

export function getAnimFrameCount(state: BattleSpriteAnimState, isPlayer: boolean): number {
  if (isPlayer) {
    switch (state as BattleHeroAnimState) {
      case 'move': return 4;
      case 'attack': return 3;
      case 'magic': return 3;
      case 'dead': return 2;
      default: return 2;
    }
  }
  switch (state as BattleEnemyAnimState) {
    case 'attack': return 3;
    case 'special': return 3;
    default: return 2;
  }
}

export function getAnimFrameIntervalMs(state: BattleSpriteAnimState): number {
  switch (state) {
    case 'move': return 140;
    case 'attack': return 115;
    case 'magic': return 130;
    case 'special': return 135;
    case 'prep_attack': return 240;
    case 'prep_magic': return 200;
    case 'use_item': return 230;
    case 'hurt_debuff_low': return 320;
    case 'dead': return 900;
    default: return 450;
  }
}

// =========================================================================
// CACHE & CANVAS HELPERS
// =========================================================================

const spriteCache = new Map<string, string>();
let sharedCanvas: HTMLCanvasElement | null = null;

function renderSprite(cacheKey: string, size: number, draw: (ctx: CanvasRenderingContext2D, size: number) => void): string {
  const cached = spriteCache.get(cacheKey);
  if (cached) return cached;
  if (typeof document === 'undefined') return '';

  if (!sharedCanvas) sharedCanvas = document.createElement('canvas');
  sharedCanvas.width = size;
  sharedCanvas.height = size;
  const ctx = sharedCanvas.getContext('2d');
  if (!ctx) return '';

  ctx.clearRect(0, 0, size, size);
  ctx.imageSmoothingEnabled = false;
  ctx.save();
  draw(ctx, size);
  ctx.restore();

  const url = sharedCanvas.toDataURL('image/png');
  spriteCache.set(cacheKey, url);
  return url;
}

// =========================================================================
// SHARED WORLD-MAP STYLE VFX PROPS (POTION, MAGIC AURA, SLASH ARC)
// =========================================================================

function drawOutlinedPotion(ctx: CanvasRenderingContext2D, x: number, y: number, frame: number) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  // Cork & neck
  ctx.fillStyle = '#090d16';
  ctx.fillRect(-3, -6, 6, 4);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(-2, -5, 4, 2);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(-2, -3, 4, 2);
  // Bulbous flask
  ctx.fillStyle = '#090d16';
  ctx.beginPath();
  ctx.arc(0, 2, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.arc(0, 2, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#86efac';
  ctx.fillRect(-2, -1, 3, 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-2, -1, 1.5, 1.5);
  // Sparkles
  const sy = frame % 2 === 0 ? -1 : 1;
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(-7, -3 + sy, 2, 2);
  ctx.fillRect(6, -1 - sy, 2, 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(1, -9 + sy, 2, 2);
  ctx.restore();
}

function drawWorldMagicAura(ctx: CanvasRenderingContext2D, cx: number, cy: number, rx: number, primary: string, bright: string, frame: number) {
  ctx.save();
  // Ground ring
  ctx.strokeStyle = primary;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 16, rx + (frame % 2) * 2, 5.5, 0, 0, Math.PI * 2);
  ctx.stroke();

  if (frame >= 1) {
    ctx.strokeStyle = bright;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 16, Math.max(4, rx - 4), 3.2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Orbiting pixel sparks
  const sy = frame % 2 === 0 ? -2 : 2;
  ctx.fillStyle = bright;
  ctx.fillRect(cx - rx - 1, cy - 2 + sy, 3, 3);
  ctx.fillRect(cx + rx - 2, cy - 6 - sy, 3, 3);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(cx - 5, cy - 22 - sy, 2, 2);
  ctx.fillRect(cx + 6, cy - 18 + sy, 2, 2);
  if (frame >= 2) {
    ctx.fillStyle = primary;
    ctx.globalAlpha = 0.25;
    ctx.beginPath();
    ctx.arc(cx, cy - 2, rx, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawWorldSlashArc(ctx: CanvasRenderingContext2D, cx: number, cy: number, color: string, hi: string, isFront: boolean, isBack: boolean, frame: number) {
  if (frame === 0) return;
  ctx.save();
  ctx.lineCap = 'round';
  if (isFront) {
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, cy, 18, frame === 1 ? -0.9 : 0.2, frame === 1 ? 1.1 : 2.3);
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.strokeStyle = hi;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  } else if (isBack) {
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy - 6, 15, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.stroke();
  } else {
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx + 2, cy, 18, frame === 1 ? -1.2 : -0.4, frame === 1 ? 0.5 : 1.3);
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.strokeStyle = hi;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.restore();
}

// =========================================================================
// WORLD-MAP CHIBI HERO RENDERER (EXACT MATCH TO Exploration.tsx drawPartyHero)
// =========================================================================

interface WorldHeroArmColors {
  sleeve: string;
  cuff: string;
  hand: string;
}

function getWorldArmColors(hc: HeroClass | string): WorldHeroArmColors {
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
}

function getHeroMagicColors(hc: HeroClass | string): { primary: string; bright: string } {
  switch (hc) {
    case 'Mago Branco': return { primary: '#38bdf8', bright: '#fef08a' };
    case 'Mago Branco Superior': return { primary: '#facc15', bright: '#ffffff' };
    case 'Mago Negro':
    case 'Mago': return { primary: '#a855f7', bright: '#fef08a' };
    case 'Mago Negro Superior': return { primary: '#9333ea', bright: '#f472b6' };
    case 'Mago Vermelho':
    case 'Mago Vermelho Superior': return { primary: '#ef4444', bright: '#fde047' };
    case 'Lifye':
    case 'Lifye Despertada': return { primary: '#2563eb', bright: '#38bdf8' };
    case 'Ladrao': return { primary: '#10b981', bright: '#6ee7b7' };
    case 'Ninja':
    case 'Arqueiro': return { primary: '#dc2626', bright: '#fca5a5' };
    case 'Monge':
    case 'Lutador':
    case 'Mestre': return { primary: '#f59e0b', bright: '#fef08a' };
    case 'Cavaleiro':
    case 'Cavalheiro': return { primary: '#eab308', bright: '#fef08a' };
    default: return { primary: '#ef4444', bright: '#fde047' };
  }
}

function drawWorldBoot(
  ctx: CanvasRenderingContext2D,
  bx: number,
  by: number,
  bw: number,
  bh: number,
  heroClass: HeroClass | string,
  withCyanStrap = false,
  isBackLeg = false,
  sideDir = 0
) {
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
}

function drawWorldCape(
  ctx: CanvasRenderingContext2D,
  heroClass: HeroClass | string,
  x: number,
  y: number,
  isBack: boolean,
  isSide: boolean,
  sway: number
) {
  const drawOutlinedCloak = (fill: string, shade: string, trim?: string, extraH = 0) => {
    if (isSide) {
      const backFlare = 11 + Math.abs(sway) * 1.1;
      ctx.beginPath();
      ctx.moveTo(x - 1, y + 1);
      ctx.lineTo(x - 6, y + 1);
      ctx.lineTo(x - backFlare, y + 18 + extraH);
      ctx.lineTo(x - 3, y + 18 + extraH);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = shade;
      ctx.fillRect(x - 8, y + 4, 3, 12 + extraH);
      if (trim) {
        ctx.fillStyle = trim;
        ctx.fillRect(x - backFlare + 1, y + 16 + extraH, Math.max(4, backFlare - 4), 2);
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
      const tailLen = isSide ? 15 + Math.abs(sway) * 2.2 : 14 + sway * 2.2;
      ctx.beginPath();
      ctx.moveTo(x - 3, y - 4);
      ctx.lineTo(x - tailLen, y + 5);
      ctx.lineTo(x - tailLen + 3, y + 10);
      ctx.lineTo(x + 1, y + 1);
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
      const tailLen = isSide ? 12 + Math.abs(sway) * 1.8 : 11 + sway * 1.8;
      ctx.beginPath();
      ctx.moveTo(x - 3, y - 4);
      ctx.lineTo(x - tailLen, y + 4);
      ctx.lineTo(x - tailLen + 3, y + 8);
      ctx.lineTo(x + 1, y);
      ctx.closePath();
      ctx.fillStyle = '#f59e0b';
      ctx.fill();
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 1.3;
      ctx.stroke();
      break;
    }
    case 'Mestre':
      drawOutlinedCloak('#991b1b', '#7f1d1d', '#facc15');
      break;
    case 'Mago Branco':
      drawOutlinedCloak('#f8fafc', '#cbd5e1', '#dc2626');
      break;
    case 'Mago Branco Superior':
      drawOutlinedCloak('#ffffff', '#e2e8f0', '#facc15', 1);
      break;
    case 'Mago Negro':
    case 'Mago':
      drawOutlinedCloak('#1e3a8a', '#0f172a', '#d97706');
      break;
    case 'Mago Negro Superior':
      drawOutlinedCloak('#3b0764', '#1e1b4b', '#facc15', 1);
      break;
    case 'Mago Vermelho':
      drawOutlinedCloak('#b91c1c', '#7f1d1d', '#f8fafc');
      break;
    case 'Lifye Despertada': {
      // Split dark slate cape with gold tips
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 1.4;
      if (isSide) {
        ctx.beginPath();
        ctx.moveTo(x - 2, y + 4);
        ctx.lineTo(x - 10 - Math.abs(sway), y + 18);
        ctx.lineTo(x - 3, y + 18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#facc15';
        ctx.fillRect(x - 9 - Math.abs(sway), y + 16, 2, 2);
      } else {
        ctx.beginPath();
        ctx.moveTo(x - 5, y + 4);
        ctx.lineTo(x - 11 + sway, y + 18);
        ctx.lineTo(x - 4 + sway * 0.5, y + 18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x + 5, y + 4);
        ctx.lineTo(x + 11 + sway, y + 18);
        ctx.lineTo(x + 4 + sway * 0.5, y + 18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#facc15';
        ctx.fillRect(x - 10 + sway, y + 16, 2, 2);
        ctx.fillRect(x + 8 + sway, y + 16, 2, 2);
      }
      break;
    }
    case 'Lifye':
      if (isBack) {
        // Pale back poncho drape
        drawOutlinedCloak('#dbeafe', '#bfdbfe', '#94a3b8', -1);
      }
      break;
    default:
      drawOutlinedCloak('#7f1d1d', '#450a0a', '#facc15', 1);
      break;
  }
}

function drawWorldLifyeBackHair(
  ctx: CanvasRenderingContext2D,
  heroClass: HeroClass | string,
  x: number,
  headY: number,
  isBack: boolean,
  isSide: boolean,
  sway: number
) {
  if (heroClass !== 'Lifye' && heroClass !== 'Lifye Despertada') return;
  const isAwakened = heroClass === 'Lifye Despertada';

  ctx.save();
  if (isSide) {
    const backSway = -Math.abs(sway * 1.2);
    const topY = headY - 3;
    const botY = headY + (isAwakened ? 24 : 21);
    ctx.beginPath();
    ctx.moveTo(x - 1, topY);
    ctx.lineTo(x - 7, topY + 2);
    ctx.lineTo(x - 11 + backSway, botY);
    ctx.lineTo(x - 3 + backSway * 0.5, botY);
    ctx.closePath();
    ctx.fillStyle = isAwakened ? '#cbd5e1' : '#bfd0e4';
    ctx.fill();
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = isAwakened ? '#e2e8f0' : '#dbeafe';
    ctx.fillRect(x - 7 + backSway * 0.4, topY + 4, 3, botY - topY - 7);
    ctx.restore();
    return;
  }

  const topY = isBack ? headY - 6 : headY - 2;
  const botY = headY + (isAwakened ? 26 : 23);
  const topHalfW = isBack ? 8.8 : 8.5;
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
  ctx.restore();
}

function drawWorldTorso(
  ctx: CanvasRenderingContext2D,
  heroClass: HeroClass | string,
  x: number,
  y: number,
  isSide: boolean,
  isDiag: boolean,
  armSwing: number,
  armPose: 'idle' | 'back' | 'strike' | 'up' | 'slump'
) {
  const { sleeve, cuff, hand } = getWorldArmColors(heroClass);
  const tw = isSide ? 12 : isDiag ? 14 : 16;
  const tx = Math.round(x - tw / 2);

  // Outer torso dark ink outline
  ctx.fillStyle = '#090d16';
  ctx.fillRect(tx - 1, y - 1, tw + 2, 18);

  const drawArmBox = (ax: number, ay: number, horiz = false, reach = 7) => {
    if (horiz) {
      ctx.fillStyle = '#090d16';
      ctx.fillRect(Math.round(ax - 1), Math.round(ay - 1), reach + 4, 6);
      ctx.fillStyle = sleeve;
      ctx.fillRect(Math.round(ax), Math.round(ay), reach, 4);
      ctx.fillStyle = cuff;
      ctx.fillRect(Math.round(ax + reach - 2), Math.round(ay), 2, 4);
      ctx.fillStyle = hand;
      ctx.fillRect(Math.round(ax + reach), Math.round(ay + 0.5), 2.5, 3);
      return;
    }
    ctx.fillStyle = '#090d16';
    ctx.fillRect(Math.round(ax - 1), Math.round(ay - 1), 6, 11);
    ctx.fillStyle = sleeve;
    ctx.fillRect(Math.round(ax), Math.round(ay), 4, 7);
    ctx.fillStyle = cuff;
    ctx.fillRect(Math.round(ax), Math.round(ay + 6), 4, 2);
    ctx.fillStyle = hand;
    ctx.fillRect(Math.round(ax + 0.5), Math.round(ay + 8), 3, 2);
  };

  // Class torso fill (exact Exploration.tsx palettes!)
  switch (heroClass) {
    case 'Guerreiro':
      ctx.fillStyle = '#475569';
      ctx.fillRect(tx, y, tw, 16);
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(tx + (isSide ? 6 : 3), y + 4, isSide ? 4 : tw - 6, 8);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(tx, y + 12, tw, 3);
      // Pauldrons
      ctx.fillStyle = '#090d16';
      ctx.fillRect(tx - 2, y - 3, 7, 7);
      if (!isSide) ctx.fillRect(tx + tw - 5, y - 3, 7, 7);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(tx - 1, y - 2, 5, 5);
      if (!isSide) ctx.fillRect(tx + tw - 4, y - 2, 5, 5);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(tx - 1, y - 2, 4, 2);
      break;

    case 'Cavaleiro':
    case 'Cavalheiro':
      ctx.fillStyle = '#1d4ed8';
      ctx.fillRect(tx, y, tw, 16);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(tx + (isSide ? 6 : 3), y + 2, isSide ? 4 : tw - 6, 9);
      ctx.fillStyle = '#ca8a04';
      ctx.fillRect(tx, y + 12, tw, 3);
      // Gold pauldrons
      ctx.fillStyle = '#090d16';
      ctx.fillRect(tx - 2, y - 3, 7, 7);
      if (!isSide) ctx.fillRect(tx + tw - 5, y - 3, 7, 7);
      ctx.fillStyle = '#eab308';
      ctx.fillRect(tx - 1, y - 2, 5, 5);
      if (!isSide) ctx.fillRect(tx + tw - 4, y - 2, 5, 5);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(tx - 1, y - 2, 4, 2);
      break;

    case 'Ladrao':
      ctx.fillStyle = '#065f46';
      ctx.fillRect(tx, y, tw, 16);
      ctx.fillStyle = '#10b981';
      ctx.fillRect(tx + 2, y + 1, tw - 4, 6);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(tx, y + 11, tw, 3);
      ctx.fillRect(tx + 3, y, 2, 12);
      break;

    case 'Ninja':
    case 'Arqueiro':
      ctx.fillStyle = '#18181b';
      ctx.fillRect(tx, y, tw, 16);
      ctx.fillStyle = '#3f3f46';
      ctx.fillRect(tx + 2, y + 1, tw - 4, 5);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(tx, y + 10, tw, 4);
      break;

    case 'Monge':
    case 'Lutador':
      ctx.fillStyle = '#f4b384';
      ctx.fillRect(tx + 1, y, tw - 2, 15);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(tx, y, Math.round(tw * 0.45), 15);
      if (!isSide) ctx.fillRect(tx + Math.round(tw * 0.65), y, Math.round(tw * 0.35), 15);
      ctx.fillStyle = '#18181b';
      ctx.fillRect(tx, y + 11, tw, 3);
      break;

    case 'Mestre':
      ctx.fillStyle = '#f4b384';
      ctx.fillRect(tx + 1, y, tw - 2, 15);
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(tx, y, Math.round(tw * 0.45), 15);
      if (!isSide) ctx.fillRect(tx + Math.round(tw * 0.65), y, Math.round(tw * 0.35), 15);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(tx, y + 11, tw, 3);
      break;

    case 'Mago Branco':
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(tx, y, tw, 16);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(tx + 2, y + 1, Math.max(4, tw - 8), 14);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(tx + 1, y + 12, 3, 3);
      ctx.fillRect(tx + tw - 5, y + 12, 3, 3);
      if (!isSide) ctx.fillRect(x - 1.5, y + 12, 3, 3);
      break;

    case 'Mago Branco Superior':
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(tx, y, tw, 16);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(tx, y + 12, tw, 3);
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(tx + 1, y + 4, tw - 2, 2);
      break;

    case 'Mago Negro':
    case 'Mago':
      ctx.fillStyle = '#1e3a8a';
      ctx.fillRect(tx, y, tw, 16);
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(tx + 2, y + 1, tw - 4, 12);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(tx, y + 11, tw, 3);
      break;

    case 'Mago Negro Superior':
      ctx.fillStyle = '#4c1d95';
      ctx.fillRect(tx, y, tw, 16);
      ctx.fillStyle = '#7e22ce';
      ctx.fillRect(tx + 2, y + 1, tw - 4, 12);
      ctx.fillStyle = '#18181b';
      ctx.fillRect(tx, y + 11, tw, 3);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(x - 1, y + 4, 2, 2);
      break;

    case 'Mago Vermelho':
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(tx, y, tw, 16);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(tx + (isSide ? 6 : 5), y, 4, 5);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(tx, y + 11, tw, 3);
      break;

    case 'Lifye':
      ctx.fillStyle = '#475569';
      ctx.fillRect(tx + 1, y + 13, tw - 2, 3);
      ctx.beginPath();
      ctx.moveTo(x - 6, y + 1);
      ctx.lineTo(x + 6, y + 1);
      ctx.lineTo(x + 9, y + 15);
      ctx.lineTo(x - 9, y + 15);
      ctx.closePath();
      ctx.fillStyle = '#93b5d9';
      ctx.fill();
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = '#090d16';
      ctx.fillRect(x + (isSide ? 2 : -1), y + 3, 2, 5);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(tx + 1, y - 2, tw - 2, 4);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(tx + 2, y - 2, tw - 4, 2);
      break;

    case 'Lifye Despertada':
      ctx.fillStyle = '#090d16';
      ctx.fillRect(tx, y, tw, 16);
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(tx + 1, y);
      ctx.lineTo(tx + tw - 1, y);
      ctx.lineTo(x, y + 11);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(tx + 1, y + 6, 2, 3);
      if (!isSide) ctx.fillRect(tx + tw - 3, y + 6, 2, 3);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(x - 2, y + 12, 1.5, 1.5);
      ctx.fillRect(x + 1, y + 12, 1.5, 1.5);
      // Blue shoulder fins
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(tx - 2, y - 1, 5, 2.5);
      if (!isSide) ctx.fillRect(tx + tw - 3, y - 1, 5, 2.5);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(tx - 1, y - 1, 3, 1.2);
      break;

    default: // Mago Vermelho Superior, Alquimista, Inventor
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(tx, y, tw, 16);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(tx, y, tw, 2);
      ctx.fillRect(tx, y + 11, tw, 3);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(tx + (isSide ? 6 : 5), y + 2, 4, 4);
      break;
  }

  // Arms matching Exploration.tsx outlines & poses
  if (armPose === 'up') {
    if (isSide) {
      drawArmBox(x + 1, y - 7);
    } else {
      drawArmBox(tx - 5, y - 6);
      drawArmBox(tx + tw + 1, y - 6);
    }
  } else if (armPose === 'strike') {
    drawArmBox(x + 4, y + 4, true, 9);
  } else if (armPose === 'back') {
    if (isSide) {
      drawArmBox(x - 7, y + 3);
    } else {
      drawArmBox(tx - 6, y + 2);
      drawArmBox(tx + tw + 1, y + 5);
    }
  } else if (armPose === 'slump') {
    drawArmBox(tx - (isSide ? 1 : 4), y + 6);
    if (!isSide) drawArmBox(tx + tw, y + 6);
  } else {
    if (isSide) {
      drawArmBox(x - 2 - armSwing, y + 3 - armSwing * 0.6);
    } else {
      drawArmBox(tx - 4, y + 3 + armSwing * 0.5);
      drawArmBox(tx + tw, y + 3 - armSwing * 0.5);
    }
  }
}

function drawWorldHead(
  ctx: CanvasRenderingContext2D,
  heroClass: HeroClass | string,
  x: number,
  y: number,
  view: BattleSpriteDirView,
  opts: { isLowHp?: boolean; eyesClosed?: boolean; glanceX?: number } = {}
) {
  const isBack = view === 'N';
  const isBackDiag = view === 'NE';
  const isSide = view === 'E';
  const isFrontDiag = view === 'SE';
  const isLowHp = Boolean(opts.isLowHp);
  const gx = opts.glanceX ?? (isFrontDiag ? 1.5 : 0);

  // Base round chibi head with thick #090d16 outline (exact Exploration.tsx radius 8.2!)
  ctx.fillStyle = '#090d16';
  ctx.beginPath();
  ctx.arc(x, y, 8.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fbc69f';
  ctx.beginPath();
  ctx.arc(x, y, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe1c6';
  ctx.beginPath();
  ctx.arc(x - (isSide ? -1.5 : 1.5), y - 1.5, 4, 0, Math.PI * 2);
  ctx.fill();

  // Eyes (exact Exploration.tsx anime eyes!)
  if (!isBack && !isBackDiag && !heroClass.includes('Mago Negro') && heroClass !== 'Cavaleiro') {
    const drawEye = (ex: number) => {
      if (opts.eyesClosed) {
        ctx.fillStyle = '#090d16';
        ctx.fillRect(ex + gx, y + 0.5, 2.8, 1.2);
        return;
      }
      if (heroClass === 'Lifye' || heroClass === 'Lifye Despertada') {
        ctx.fillStyle = '#090d16';
        ctx.fillRect(ex + gx - 0.5, y - 1.5, 3, 1.2);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(ex + gx, y - 0.5, 2.2, isLowHp ? 1.5 : 2.4);
        if (!isLowHp) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(ex + gx, y - 0.5, 1, 1);
        }
      } else {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(ex + gx, y - 1, 2.5, 3);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(ex + gx + 0.5, y, 2, 2);
        if (!isLowHp) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(ex + gx, y - 1, 1, 1);
        }
      }
      if (isLowHp) {
        ctx.fillStyle = '#e5a375';
        ctx.fillRect(ex + gx - 0.3, y - 1.6, 3, 1.8);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(ex + gx, y + 0.1, 2.4, 0.9);
      }
    };
    if (isSide) {
      drawEye(x + 2.7);
    } else {
      drawEye(x - 4.2);
      drawEye(x + 1.8);
    }

    if (isLowHp && heroClass !== 'Ninja' && heroClass !== 'Arqueiro') {
      ctx.fillStyle = '#7f1d1d';
      ctx.fillRect(isSide ? x + 2.5 : x - 1.5, y + 3.2, isSide ? 2 : 3, 1.2);
    }
  }

  // Class headwear / hair / helmets (EXACT match to Exploration.tsx!)
  ctx.strokeStyle = '#090d16';
  ctx.lineWidth = 1.4;

  switch (heroClass) {
    case 'Guerreiro':
      ctx.fillStyle = '#b91c1c';
      ctx.beginPath();
      ctx.arc(x, y - 2, 7.8, isBack || isBackDiag ? 0 : Math.PI * 0.9, isBack || isBackDiag ? Math.PI * 2 : Math.PI * 2.1);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(x - 4, y - 9, 5, 4);
      if (isSide) {
        ctx.fillStyle = '#b91c1c';
        ctx.fillRect(x - 8, y - 2, 6, 7);
      } else if (!isBack && !isBackDiag) {
        ctx.fillStyle = '#b91c1c';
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
      if (!isBack && !isBackDiag) {
        ctx.fillStyle = '#0f172a';
        if (isSide) {
          ctx.fillRect(x, y - 2, 7, 3);
          ctx.fillStyle = isLowHp ? '#f87171' : '#38bdf8';
          ctx.fillRect(x + 3, y - 1, 2.5, isLowHp ? 1 : 1.5);
        } else {
          ctx.fillRect(x - 5, y - 2, 10, 3);
          ctx.fillStyle = isLowHp ? '#f87171' : '#38bdf8';
          ctx.fillRect(x - 3.5 + gx * 0.5, y - 1, 2, isLowHp ? 1 : 1.5);
          ctx.fillRect(x + 1.5 + gx * 0.5, y - 1, 2, isLowHp ? 1 : 1.5);
        }
      }
      ctx.fillStyle = '#eab308';
      ctx.beginPath();
      ctx.moveTo(x - 2.5, y - 7);
      ctx.lineTo(x + 2.5, y - 7);
      ctx.lineTo(x - (isSide ? 2 : 0), y - 15);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;

    case 'Cavalheiro':
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(x, y - 2, 8, isBack || isBackDiag ? 0 : Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (isSide) {
        ctx.fillRect(x - 8, y - 2, 7, 7);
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
      ctx.arc(x, y - 2, 8, isBack || isBackDiag ? 0 : Math.PI * 0.9, isBack || isBackDiag ? Math.PI * 2 : Math.PI * 2.1);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(x - 6, y - 5, 8, 2);
      ctx.fillStyle = '#0369a1';
      ctx.fillRect(isSide ? x - 9 : x - 10, y - 2, 3, 5);
      break;

    case 'Ninja':
    case 'Arqueiro':
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.arc(x, y - 2, 8, isBack || isBackDiag ? 0 : Math.PI * 0.8, isBack || isBackDiag ? Math.PI * 2 : Math.PI * 2.2);
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(isSide ? x - 3 : x - 6, y + 1, isSide ? 9 : 12, 6);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(x - 7, y - 4, 14, 2.5);
      if (!isBack && !isBackDiag) {
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(isSide ? x + 2 : x - 3 + gx * 0.5, y - 4, isSide ? 4 : 6, 2.5);
      }
      break;

    case 'Monge':
    case 'Lutador':
      ctx.fillStyle = '#292524';
      ctx.beginPath();
      ctx.arc(x, y - 2, 7.8, isBack || isBackDiag ? 0 : Math.PI, isBack || isBackDiag ? Math.PI * 2 : Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (isSide) {
        ctx.fillRect(x - 7, y - 2, 5, 5);
      } else if (!isBack && !isBackDiag) {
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
      ctx.arc(x, y - 2, 8.2, isBack || isBackDiag ? 0 : Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (isSide) {
        ctx.fillRect(x - 8, y - 2, 6, 7);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(x + 2, y + 3, 4, 5);
      } else {
        ctx.fillRect(x - 8, y - 2, 3, 7);
        ctx.fillRect(x + 5, y - 2, 3, 7);
        if (!isBack && !isBackDiag) {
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
      ctx.arc(x, y - 2, 8.4, isBack || isBackDiag ? 0 : Math.PI * 0.8, isBack || isBackDiag ? Math.PI * 2 : Math.PI * 2.2);
      ctx.fill();
      ctx.stroke();
      if (isSide) {
        ctx.fillRect(x - 8, y - 3, 7, 8);
      } else if (!isBack && !isBackDiag) {
        ctx.fillRect(x - 8, y - 3, 3, 7);
        ctx.fillRect(x + 5, y - 3, 3, 7);
      }
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(x - 6, y - 6, 12, 2);
      break;

    case 'Mago Branco Superior':
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x, y - 2, 8.8, isBack || isBackDiag ? 0 : Math.PI * 0.8, isBack || isBackDiag ? Math.PI * 2 : Math.PI * 2.2);
      ctx.fill();
      ctx.stroke();
      if (isSide) {
        ctx.fillRect(x - 8, y - 3, 7, 9);
      } else if (!isBack && !isBackDiag) {
        ctx.fillRect(x - 8.5, y - 3, 3.5, 8);
        ctx.fillRect(x + 5, y - 3, 3.5, 8);
      }
      ctx.fillStyle = '#facc15';
      ctx.fillRect(x - 6, y - 6, 12, 2.5);
      if (!isBack && !isBackDiag) {
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(isSide ? x + 2 : x - 1, y - 7, 2, 2.5);
      }
      break;

    case 'Mago Negro':
    case 'Mago':
      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.moveTo(x - 12, y - 2);
      ctx.lineTo(x + 12, y - 2);
      ctx.lineTo(x + (isSide ? -4 : 3), y - 19);
      ctx.lineTo(x + (isSide ? -8 : -2), y - 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.moveTo(x - 7, y - 2);
      ctx.lineTo(x + 5, y - 2);
      ctx.lineTo(x - (isSide ? 3 : 0), y - 16);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#020617';
      ctx.fillRect(x - 6, y - 2, 12, 7);
      if (!isBack && !isBackDiag) {
        if (opts.eyesClosed) {
          ctx.fillStyle = '#78350f';
          ctx.fillRect(x - 4, y + 1, 2.5, 1);
          ctx.fillRect(x + 1.5, y + 1, 2.5, 1);
        } else {
          ctx.fillStyle = '#fef08a';
          const eyeH = isLowHp ? 1.1 : 2;
          if (isSide) {
            ctx.fillRect(x + 2.2, y + (isLowHp ? 0.6 : 0), 2.5, eyeH);
          } else {
            ctx.fillRect(x - 4 + gx * 0.5, y + (isLowHp ? 0.6 : 0), 2.5, eyeH);
            ctx.fillRect(x + 1.5 + gx * 0.5, y + (isLowHp ? 0.6 : 0), 2.5, eyeH);
          }
        }
      }
      break;

    case 'Mago Negro Superior':
      ctx.fillStyle = '#3b0764';
      ctx.beginPath();
      ctx.moveTo(x - 12, y - 2);
      ctx.lineTo(x + 12, y - 2);
      ctx.lineTo(x + (isSide ? -4 : 3), y - 20);
      ctx.lineTo(x + (isSide ? -8 : -2), y - 19);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#6b21a8';
      ctx.beginPath();
      ctx.moveTo(x - 7, y - 2);
      ctx.lineTo(x + 5, y - 2);
      ctx.lineTo(x - (isSide ? 3 : 0), y - 17);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.fillRect(x - 1.5, y - 11, 3, 3);
      ctx.fillStyle = '#020617';
      ctx.fillRect(x - 6, y - 2, 12, 7);
      if (!isBack && !isBackDiag) {
        ctx.fillStyle = '#f43f5e';
        const eyeH = isLowHp ? 1.1 : 2;
        if (isSide) {
          ctx.fillRect(x + 2.2, y + (isLowHp ? 0.6 : 0), 2.5, eyeH);
        } else {
          ctx.fillRect(x - 4 + gx * 0.5, y + (isLowHp ? 0.6 : 0), 2.5, eyeH);
          ctx.fillRect(x + 1.5 + gx * 0.5, y + (isLowHp ? 0.6 : 0), 2.5, eyeH);
        }
      }
      break;

    case 'Mago Vermelho':
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      if (isSide) {
        ctx.moveTo(x - 2, y - 4);
        ctx.lineTo(x - 12, y - 15);
        ctx.lineTo(x - 6, y - 7);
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
      ctx.arc(x, y - 2, 8.6, isBack || isBackDiag ? 0 : Math.PI * 0.85, isBack || isBackDiag ? Math.PI * 2 : Math.PI * 2.15);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#dbeafe';
      if (isSide) {
        ctx.fillRect(x - 8, y - 2, 6, 8);
        ctx.fillRect(x + 4, y - 2, 2, 7.5);
        ctx.fillRect(x - 4, y - 9, 8, 4);
        ctx.fillStyle = '#090d16';
        ctx.fillRect(x - 1, y - 5, 2.2, 3);
      } else if (isBack || isBackDiag) {
        ctx.fillRect(x - 7, y - 2, 14, 8);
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
      ctx.arc(x, y - 2, 8.6, isBack || isBackDiag ? 0 : Math.PI * 0.85, isBack || isBackDiag ? Math.PI * 2 : Math.PI * 2.15);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e2e8f0';
      if (isSide) {
        ctx.fillRect(x - 8, y - 2, 6, 8.5);
        ctx.fillRect(x + 4, y - 2, 2, 7.5);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(x - 4, y - 9, 8, 4);
        ctx.fillStyle = '#090d16';
        ctx.fillRect(x + 3, y - 7, 2, 5);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(x + 3.5, y - 5, 1, 1.5);
      } else if (isBack || isBackDiag) {
        ctx.fillRect(x - 7, y - 2, 14, 9);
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

    default: // Mago Vermelho Superior, Alquimista, Inventor
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      if (isSide) {
        ctx.moveTo(x - 2, y - 4);
        ctx.lineTo(x - 13, y - 16);
        ctx.lineTo(x - 6, y - 8);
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

  // Animated temple sweat drop when low HP / debuffed
  if (isLowHp && !isBack) {
    const sweatX = isSide ? x - 2 : x + 6;
    const sweatY = y - 2;
    ctx.fillStyle = '#090d16';
    ctx.fillRect(sweatX - 0.5, sweatY - 0.5, 3, 4);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(sweatX, sweatY, 2, 3);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(sweatX, sweatY, 1, 1);
  }
}

function drawWorldHeroWeapon(
  ctx: CanvasRenderingContext2D,
  heroClass: HeroClass | string,
  x: number,
  y: number,
  pose: 'idle' | 'back' | 'strike' | 'up',
  isSide: boolean
) {
  ctx.save();
  ctx.lineCap = 'square';

  const isStaff = heroClass === 'Mago Branco' || heroClass === 'Mago Branco Superior' || heroClass === 'Mago Negro' || heroClass === 'Mago' || heroClass === 'Mago Negro Superior';
  const isFist = heroClass === 'Monge' || heroClass === 'Lutador' || heroClass === 'Mestre';
  const isRifle = heroClass === 'Lifye';
  const isSmg = heroClass === 'Lifye Despertada';
  const isDagger = heroClass === 'Ladrao' || heroClass === 'Ninja' || heroClass === 'Arqueiro';

  const hx = pose === 'strike' ? x + 12 : pose === 'back' ? x - 11 : pose === 'up' ? x + 10 : x + (isSide ? 6 : 10);
  const hy = pose === 'up' ? y - 14 : pose === 'strike' ? y - 4 : pose === 'back' ? y - 6 : y - 4;

  if (isFist) {
    if (pose === 'strike') {
      ctx.fillStyle = '#090d16';
      ctx.beginPath();
      ctx.arc(hx + 2, hy, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = heroClass === 'Mestre' ? '#facc15' : '#fef08a';
      ctx.beginPath();
      ctx.arc(hx + 2, hy, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(hx + 2, hy - 1, 2, 2);
    }
    ctx.restore();
    return;
  }

  if (isRifle || isSmg) {
    const len = isRifle ? 14 : 10;
    const gx = pose === 'strike' ? x + 6 : x + 4;
    const gy = pose === 'up' ? y - 12 : y - 4;
    ctx.fillStyle = '#090d16';
    ctx.fillRect(gx - 2, gy - 2, len + 4, 6);
    ctx.fillStyle = isSmg ? '#1e293b' : '#475569';
    ctx.fillRect(gx - 1, gy - 1, len + 2, 4);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(gx + len - 2, gy - 1, 3, 2);
    if (pose === 'strike') {
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(gx + len + 4, gy + 1, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(gx + len + 4, gy, 10, 2);
    }
    ctx.restore();
    return;
  }

  if (isStaff) {
    const gemColor = heroClass.includes('Negro') ? (heroClass.includes('Superior') ? '#f43f5e' : '#facc15') : '#38bdf8';
    ctx.translate(hx, hy);
    ctx.rotate(pose === 'strike' ? 1.1 : pose === 'back' ? -0.45 : pose === 'up' ? -0.1 : 0.15);
    ctx.fillStyle = '#090d16';
    ctx.fillRect(-2, -14, 4, 24);
    ctx.fillStyle = heroClass === 'Mago Branco Superior' ? '#eab308' : '#78350f';
    ctx.fillRect(-1, -13, 2, 22);
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.arc(0, -14, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = gemColor;
    ctx.beginPath();
    ctx.arc(0, -14, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-1, -15, 1.5, 1.5);
    ctx.restore();
    return;
  }

  // Swords, Greatsword, Rapier, Dagger
  const bladeH = heroClass === 'Cavaleiro' ? 18 : heroClass.includes('Vermelho') ? 16 : isDagger ? 9 : 14;
  const bladeW = heroClass === 'Cavaleiro' ? 4 : 3;
  ctx.translate(hx, hy);
  ctx.rotate(pose === 'strike' ? 1.35 : pose === 'back' ? -0.7 : pose === 'up' ? 0 : 0.25);
  ctx.fillStyle = '#090d16';
  ctx.fillRect(-bladeW / 2 - 1, -bladeH - 1, bladeW + 2, bladeH + 2);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(-bladeW / 2, -bladeH, bladeW, bladeH);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-bladeW / 2, -bladeH, 1, bladeH - 1);
  // Crossguard
  ctx.fillStyle = '#090d16';
  ctx.fillRect(-4, -1, 8, 4);
  ctx.fillStyle = heroClass === 'Cavaleiro' || heroClass === 'Mago Vermelho Superior' ? '#facc15' : '#94a3b8';
  ctx.fillRect(-3, 0, 6, 2);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(-1, 2, 2, 4);
  ctx.restore();
}

function drawWorldHeroSprite(
  ctx: CanvasRenderingContext2D,
  heroClass: HeroClass | string,
  view: BattleSpriteDirView,
  anim: BattleHeroAnimState,
  frame: number
) {
  const cx = 28;

  // DEAD: World-map hero lying flat on the ground!
  if (anim === 'dead') {
    ctx.save();
    ctx.fillStyle = 'rgba(2, 6, 23, 0.48)';
    ctx.beginPath();
    ctx.ellipse(28, 43, 21, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rotate the authentic standing hero 90deg onto the ground!
    ctx.translate(29, 39);
    ctx.rotate(-Math.PI / 2);
    ctx.translate(-28, -28);

    const feetY = 47;
    const x = 28;
    const torsoY = feetY - 26;
    const headY = feetY - 38;
    drawWorldCape(ctx, heroClass, x, torsoY, false, false, 0);
    drawWorldBoot(ctx, x - 8, feetY - 10, 6, 10, heroClass, heroClass === 'Lifye');
    drawWorldBoot(ctx, x + 2, feetY - 10, 6, 10, heroClass, false);
    drawWorldTorso(ctx, heroClass, x, torsoY, false, false, 0, 'slump');
    drawWorldHead(ctx, heroClass, x, headY, view === 'N' ? 'N' : 'S', { eyesClosed: true });
    ctx.restore();

    // Fallen weapon resting beside hero
    if (heroClass !== 'Monge' && heroClass !== 'Lutador' && heroClass !== 'Mestre') {
      ctx.save();
      ctx.translate(32, 45);
      ctx.rotate(1.45);
      drawWorldHeroWeapon(ctx, heroClass, 0, 0, 'idle', false);
      ctx.restore();
    }
    return;
  }

  const isBack = view === 'N';
  const isBackDiag = view === 'NE';
  const isSide = view === 'E';
  const isDiag = view === 'SE' || view === 'NE';

  let offX = 0;
  let bob = 0;
  let legSwing = 0;
  let armSwing = 0;
  let tiredSlump = 0;
  let armPose: 'idle' | 'back' | 'strike' | 'up' | 'slump' = 'idle';
  let weaponPose: 'idle' | 'back' | 'strike' | 'up' = 'idle';
  let isLowHp = false;

  switch (anim) {
    case 'idle':
      bob = frame === 1 ? -1 : 0;
      break;
    case 'move': {
      const step = frame % 4;
      bob = step % 2 === 1 ? 2.5 : 0;
      legSwing = step === 0 ? 5 : step === 2 ? -5 : 0;
      armSwing = step === 0 ? -3 : step === 2 ? 3 : 0;
      break;
    }
    case 'prep_attack':
      offX = isSide || isDiag ? -2 : 0;
      bob = frame === 1 ? -1 : 0;
      tiredSlump = 1;
      legSwing = 3;
      armPose = 'back';
      weaponPose = 'back';
      break;
    case 'attack':
      offX = frame === 0 ? -2 : frame === 1 ? 5 : 2;
      bob = frame === 1 ? 1 : 0;
      legSwing = frame === 1 ? 5 : 2;
      armPose = frame === 0 ? 'back' : 'strike';
      weaponPose = frame === 0 ? 'back' : 'strike';
      break;
    case 'prep_magic':
      bob = frame === 1 ? 1 : 0;
      armPose = 'up';
      weaponPose = 'up';
      break;
    case 'magic':
      bob = frame === 1 ? 2 : 1;
      armPose = 'up';
      weaponPose = 'up';
      break;
    case 'use_item':
      bob = frame === 1 ? 1 : 0;
      armPose = 'up';
      weaponPose = 'idle';
      break;
    case 'hurt_debuff_low':
      bob = frame === 1 ? -1 : 0;
      tiredSlump = frame === 1 ? 3 : 2;
      armPose = 'slump';
      isLowHp = true;
      break;
  }

  const x = Math.round(cx + offX);
  const feetY = Math.round(49 - bob);
  const torsoY = feetY - 26 + tiredSlump;
  const headY = feetY - 38 + tiredSlump * 2;
  const sway = anim === 'move' ? (frame % 2 === 0 ? -2.2 : 2.2) : anim === 'magic' ? 2.8 : 0.4;
  const magicColors = getHeroMagicColors(heroClass);

  // Subtle grounded shadow matching Exploration.tsx
  ctx.fillStyle = 'rgba(2, 6, 23, 0.48)';
  ctx.beginPath();
  ctx.ellipse(x, 50, 14.5, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Magic aura ring
  if (anim === 'prep_magic') {
    drawWorldMagicAura(ctx, x, torsoY + 6, 15, magicColors.primary, magicColors.bright, frame);
  } else if (anim === 'magic') {
    drawWorldMagicAura(ctx, x, torsoY + 4, 19, magicColors.primary, magicColors.bright, frame + 1);
  }

  // Lifye floating mini drone
  if (heroClass === 'Lifye') {
    const dy = frame % 2 === 0 ? 0 : -1.5;
    ctx.fillStyle = '#090d16';
    ctx.fillRect(x - 19, headY - 8 + dy, 8, 6);
    ctx.fillStyle = '#475569';
    ctx.fillRect(x - 18, headY - 7 + dy, 6, 4);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(x - 16, headY - 6 + dy, 3, 2);
  }

  // 1. Boots (exact Exploration.tsx 6x10 style!)
  if (isSide) {
    drawWorldBoot(ctx, Math.round(x - 3 - legSwing), Math.round(feetY - 10), 6, 10, heroClass, false, true, 1);
    drawWorldBoot(ctx, Math.round(x - 3 + legSwing), Math.round(feetY - 10), 7, 10, heroClass, heroClass === 'Lifye', false, 1);
  } else {
    drawWorldBoot(ctx, x - 8, Math.round(feetY - 10 + legSwing * 0.35), 6, 10, heroClass, heroClass === 'Lifye');
    drawWorldBoot(ctx, x + 2, Math.round(feetY - 10 - legSwing * 0.35), 6, 10, heroClass, false);
  }

  // 2. Cape & Back Hair behind torso when NOT facing Up
  if (!isBack && !isBackDiag) {
    drawWorldCape(ctx, heroClass, x, torsoY, false, isSide, sway);
    drawWorldLifyeBackHair(ctx, heroClass, x, headY, false, isSide, sway);
  }

  // 3. Torso & Arms
  drawWorldTorso(ctx, heroClass, x, torsoY, isSide, isDiag, armSwing, armPose);

  // 4. Cape & Back Hair OVER torso when facing Up (N / NE)
  if (isBack || isBackDiag) {
    drawWorldCape(ctx, heroClass, x, torsoY, true, false, sway);
  }

  // 5. Big cute chibi head + hair/hat/helmet
  drawWorldHead(ctx, heroClass, x, headY, view, { isLowHp });
  if (isBack || isBackDiag) {
    drawWorldLifyeBackHair(ctx, heroClass, x, headY, true, false, sway);
  }

  // 6. Held Weapon
  if (anim !== 'use_item' && anim !== 'hurt_debuff_low') {
    drawWorldHeroWeapon(ctx, heroClass, x, feetY - 19 + tiredSlump, weaponPose, isSide);
  }

  // 7. Slash Arc VFX on attack
  if (anim === 'attack' && frame >= 1 && heroClass !== 'Lifye' && heroClass !== 'Lifye Despertada') {
    drawWorldSlashArc(ctx, x + (isSide ? 6 : 2), torsoY + 6, magicColors.primary, '#ffffff', view === 'S', isBack, frame);
  }

  // 8. Raised potion bottle on use_item
  if (anim === 'use_item') {
    drawOutlinedPotion(ctx, x - 9, headY - 3, frame);
  }

  // 9. Prep attack glint
  if (anim === 'prep_attack' && frame === 1) {
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(x + 8, headY - 10, 2, 6);
    ctx.fillRect(x + 6, headY - 8, 6, 2);
  }
}

// =========================================================================
// WORLD-MAP STYLE ENEMY / MINI-BOSS / BOSS RENDERER (56x56 / 64x64)
// =========================================================================

type EnemyShape =
  | 'humanoid'
  | 'slime'
  | 'quadruped'
  | 'winged'
  | 'golem'
  | 'serpent'
  | 'ghost'
  | 'cactuar'
  | 'mimic';

interface EnemyPalette {
  shape: EnemyShape;
  primary: string;
  hi: string;
  dark: string;
  accent: string;
  cape?: string;
  eye: string;
  horns?: string;
  wings?: string;
  weapon?: 'sword' | 'axe' | 'trident' | 'staff' | 'dagger' | 'none';
}

function getEnemyPalette(rawKey: string): EnemyPalette {
  switch (rawKey) {
    case 'slime': return { shape: 'slime', primary: '#22c55e', hi: '#86efac', dark: '#15803d', accent: '#bbf7d0', eye: '#090d16' };
    case 'goblin': return { shape: 'humanoid', primary: '#16a34a', hi: '#4ade80', dark: '#14532d', accent: '#78350f', eye: '#facc15', weapon: 'dagger' };
    case 'orc': return { shape: 'humanoid', primary: '#15803d', hi: '#22c55e', dark: '#052e16', accent: '#7f1d1d', eye: '#ef4444', weapon: 'axe' };
    case 'elemental': return { shape: 'ghost', primary: '#38bdf8', hi: '#bae6fd', dark: '#0284c7', accent: '#facc15', eye: '#ffffff' };
    case 'lobo': return { shape: 'quadruped', primary: '#64748b', hi: '#cbd5e1', dark: '#334155', accent: '#f8fafc', eye: '#ef4444' };
    case 'morcego_sombrio': return { shape: 'winged', primary: '#581c87', hi: '#9333ea', dark: '#1e0a3c', accent: '#c084fc', eye: '#ef4444', wings: '#3b0764' };
    case 'escorpiao': return { shape: 'quadruped', primary: '#b45309', hi: '#f59e0b', dark: '#451a03', accent: '#dc2626', eye: '#fef08a' };
    case 'esqueleto': return { shape: 'humanoid', primary: '#e2e8f0', hi: '#ffffff', dark: '#475569', accent: '#1e293b', eye: '#ef4444', weapon: 'sword' };
    case 'zumbi_antigo': return { shape: 'humanoid', primary: '#65a30d', hi: '#a3e635', dark: '#365314', accent: '#78350f', eye: '#fef08a' };
    case 'fantasma': return { shape: 'ghost', primary: '#cbd5e1', hi: '#f8fafc', dark: '#475569', accent: '#38bdf8', eye: '#090d16' };
    case 'bandido': return { shape: 'humanoid', primary: '#7c2d12', hi: '#f1c27d', dark: '#1e293b', accent: '#b91c1c', cape: '#1e293b', eye: '#facc15', weapon: 'dagger' };
    case 'cavaleiro_renegado': return { shape: 'humanoid', primary: '#334155', hi: '#64748b', dark: '#0f172a', accent: '#dc2626', cape: '#991b1b', eye: '#ef4444', weapon: 'sword' };
    case 'cavaleiro_apocalipse': return { shape: 'humanoid', primary: '#1e293b', hi: '#dc2626', dark: '#090d16', accent: '#facc15', cape: '#450a0a', eye: '#fef08a', horns: '#facc15', weapon: 'sword' };
    case 'golem_pedra': return { shape: 'golem', primary: '#78716c', hi: '#a8a29e', dark: '#44403c', accent: '#22c55e', eye: '#38bdf8' };
    case 'gigante_magma': return { shape: 'golem', primary: '#7f1d1d', hi: '#ea580c', dark: '#292524', accent: '#fde047', eye: '#fde047' };
    case 'minotauro_cavernas': return { shape: 'golem', primary: '#78350f', hi: '#b45309', dark: '#451a03', accent: '#e2e8f0', eye: '#ef4444', horns: '#f8fafc', weapon: 'axe' };
    case 'verme_subterraneo': return { shape: 'serpent', primary: '#92400e', hi: '#d97706', dark: '#451a03', accent: '#fde047', eye: '#ef4444' };
    case 'salamandra': return { shape: 'quadruped', primary: '#dc2626', hi: '#f97316', dark: '#7f1d1d', accent: '#fde047', eye: '#fef08a' };
    case 'demonio_chamas': return { shape: 'winged', primary: '#b91c1c', hi: '#f97316', dark: '#450a0a', accent: '#fde047', eye: '#fef08a', horns: '#facc15', wings: '#7f1d1d' };
    case 'dragao_lava': return { shape: 'serpent', primary: '#dc2626', hi: '#f97316', dark: '#7f1d1d', accent: '#fde047', eye: '#fef08a', wings: '#991b1b', horns: '#facc15' };
    case 'serpente_mar':
    case 'serpente_marinha': return { shape: 'serpent', primary: '#0284c7', hi: '#38bdf8', dark: '#0c4a6e', accent: '#67e8f9', eye: '#fef08a' };
    case 'pirata_fantasma': return { shape: 'humanoid', primary: '#0e7490', hi: '#22d3ee', dark: '#083344', accent: '#facc15', cape: '#0c4a6e', eye: '#a5f3fc', weapon: 'sword' };
    case 'sahuagin': return { shape: 'humanoid', primary: '#0284c7', hi: '#22d3ee', dark: '#0c4a6e', accent: '#10b981', eye: '#fef08a', weapon: 'trident' };
    case 'mago_afogado': return { shape: 'ghost', primary: '#0e7490', hi: '#67e8f9', dark: '#082f49', accent: '#38bdf8', eye: '#e0f2fe', weapon: 'staff' };
    case 'medusa': return { shape: 'ghost', primary: '#059669', hi: '#34d399', dark: '#064e3b', accent: '#facc15', eye: '#ef4444' };
    case 'harpa':
    case 'harpa_vento': return { shape: 'winged', primary: '#38bdf8', hi: '#e0f2fe', dark: '#0369a1', accent: '#fde047', eye: '#0284c7', wings: '#bae6fd' };
    case 'grifo_celes': return { shape: 'winged', primary: '#eab308', hi: '#fef08a', dark: '#854d0e', accent: '#f8fafc', eye: '#38bdf8', wings: '#f8fafc' };
    case 'elemental_tempestade': return { shape: 'ghost', primary: '#6366f1', hi: '#a5b4fc', dark: '#1e1b4b', accent: '#fde047', eye: '#ffffff' };
    case 'mago_arcano': return { shape: 'ghost', primary: '#6b21a8', hi: '#c084fc', dark: '#2e1065', accent: '#facc15', eye: '#fef08a', weapon: 'staff' };
    case 'quimera': return { shape: 'quadruped', primary: '#b45309', hi: '#eab308', dark: '#451a03', accent: '#dc2626', eye: '#fef08a', wings: '#991b1b', horns: '#e2e8f0' };
    case 'demonio_vazio': return { shape: 'winged', primary: '#4c1d95', hi: '#a855f7', dark: '#18052e', accent: '#f43f5e', eye: '#fef08a', horns: '#e2e8f0', wings: '#3b0764' };
    case 'cactuar_fugitivo': return { shape: 'cactuar', primary: '#16a34a', hi: '#4ade80', dark: '#14532d', accent: '#fde047', eye: '#090d16' };
    case 'tonberry_cozinha': return { shape: 'humanoid', primary: '#78350f', hi: '#4ade80', dark: '#451a03', accent: '#fef08a', eye: '#090d16', weapon: 'dagger' };
    case 'mimico_bau': return { shape: 'mimic', primary: '#92400e', hi: '#facc15', dark: '#451a03', accent: '#ef4444', eye: '#fef08a' };
    default: return { shape: 'humanoid', primary: '#475569', hi: '#94a3b8', dark: '#1e293b', accent: '#dc2626', cape: '#7f1d1d', eye: '#ef4444', weapon: 'sword' };
  }
}

function drawWorldBossSprite(
  ctx: CanvasRenderingContext2D,
  unitId: string,
  enemyKey: string,
  view: BattleSpriteDirView,
  anim: BattleEnemyAnimState,
  frame: number
) {
  // Secret Rift Boss uses the EXACT world-map Awakened Lifye chibi sprite!
  if (enemyKey === 'boss_secret_rift' || unitId === 'boss_secret_rift') {
    const mapped: BattleHeroAnimState =
      anim === 'prep_attack' ? 'prep_attack'
      : anim === 'attack' ? 'attack'
      : anim === 'special' ? 'magic'
      : anim === 'use_item' ? 'use_item'
      : 'idle';
    ctx.save();
    ctx.translate(4, 6);
    drawWorldHeroSprite(ctx, 'Lifye Despertada', view, mapped, frame);
    ctx.restore();
    if (anim === 'special') {
      drawWorldMagicAura(ctx, 32, 34, 24, '#2563eb', '#38bdf8', frame);
    }
    return;
  }

  const bossCvs = getBossMapSpriteCanvas(unitId, enemyKey);
  const cx = 32;
  const isBack = view === 'N' || view === 'NE';
  const isSide = view === 'E';

  let offX = 0;
  let offY = frame === 1 ? -1.5 : 0;
  let scaleX = isSide ? 0.86 : view === 'SE' ? 0.94 : 1.0;
  let scaleY = 1.0;
  let tilt = 0;

  if (anim === 'prep_attack') {
    offX = -3;
    offY = 2;
    scaleY = 0.92;
    scaleX *= 1.08;
  } else if (anim === 'attack') {
    offX = frame === 0 ? -3 : frame === 1 ? 7 : 3;
    tilt = frame === 1 ? 0.14 : frame === 0 ? -0.08 : 0.05;
  } else if (anim === 'special') {
    offY = frame === 1 ? -4 : -2;
    scaleX *= frame === 1 ? 1.08 : 1.03;
    scaleY = frame === 1 ? 1.08 : 1.03;
  }

  // Ground shadow
  ctx.fillStyle = 'rgba(2, 6, 23, 0.5)';
  ctx.beginPath();
  ctx.ellipse(cx, 56, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  if (anim === 'special') {
    drawWorldMagicAura(ctx, cx, 36, 24, '#ef4444', '#fde047', frame);
  }

  if (bossCvs) {
    ctx.save();
    ctx.translate(cx + offX, 54 + offY);
    ctx.rotate(tilt);
    ctx.scale(scaleX, scaleY);
    ctx.imageSmoothingEnabled = false;
    // Slight shadow tint when viewed from behind (N/NE) so 8-direction rotation reads unmistakably!
    if (isBack) {
      ctx.filter = 'brightness(0.72) contrast(1.08)';
    }
    ctx.drawImage(bossCvs, -27, -54, 54, 54);
    ctx.restore();
  }

  if (anim === 'prep_attack' && frame === 1) {
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(cx + 12, 8, 3, 9);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(cx + 9, 11, 9, 3);
  }

  if (anim === 'attack' && frame >= 1) {
    drawWorldSlashArc(ctx, cx + 6, 32, '#ef4444', '#fef08a', view === 'S', isBack, frame);
  }

  if (anim === 'use_item') {
    drawOutlinedPotion(ctx, cx - 15, 16, frame);
  }
}

function drawWorldRegularEnemySprite(
  ctx: CanvasRenderingContext2D,
  pal: EnemyPalette,
  view: BattleSpriteDirView,
  anim: BattleEnemyAnimState,
  frame: number
) {
  const cx = 28;
  const isBack = view === 'N' || view === 'NE';
  const isSide = view === 'E';

  let offX = 0;
  let bob = frame === 1 ? -1.5 : 0;
  let squish = 0;
  if (anim === 'prep_attack') { offX = -3; bob = 2; squish = 2; }
  else if (anim === 'attack') { offX = frame === 0 ? -2 : frame === 1 ? 6 : 2; bob = frame === 1 ? 1 : 0; }
  else if (anim === 'special') { bob = frame === 1 ? -4 : -2; }

  const x = Math.round(cx + offX);
  const footY = Math.round(49 + bob);

  // Ground shadow
  ctx.fillStyle = 'rgba(2, 6, 23, 0.48)';
  ctx.beginPath();
  ctx.ellipse(x, 50, 14, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  if (anim === 'special') {
    drawWorldMagicAura(ctx, x, footY - 16, 17, pal.accent, '#fef08a', frame);
  }

  ctx.strokeStyle = '#090d16';
  ctx.lineWidth = 1.6;

  switch (pal.shape) {
    case 'slime': {
      const rx = 14 + squish;
      const ry = Math.max(8, 12 - squish);
      const cy = footY - ry + 1;
      ctx.fillStyle = pal.dark;
      ctx.beginPath();
      ctx.ellipse(x, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = pal.primary;
      ctx.beginPath();
      ctx.ellipse(x, cy - 1.5, rx - 2, ry - 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pal.hi;
      ctx.beginPath();
      ctx.ellipse(x - 4, cy - 5, 4.5, 2.5, -0.3, 0, Math.PI * 2);
      ctx.fill();
      if (!isBack) {
        ctx.fillStyle = pal.eye;
        const ex = isSide ? x + 5 : x;
        ctx.fillRect(ex - (isSide ? 0 : 4.5), cy - 1, 3, 3.5);
        if (!isSide) ctx.fillRect(ex + 2, cy - 1, 3, 3.5);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(ex - (isSide ? -0.5 : 4), cy - 0.5, 1.2, 1.2);
      }
      break;
    }

    case 'cactuar': {
      const cy = footY - 17;
      ctx.fillStyle = pal.primary;
      ctx.fillRect(x - 5, cy - 8, 10, 20);
      ctx.strokeRect(x - 5, cy - 8, 10, 20);
      const up = frame % 2 === 0;
      ctx.fillRect(x - 13, cy - 2 + (up ? 0 : 4), 8, 4);
      ctx.fillRect(x - 13, cy - 9 + (up ? 0 : 4), 4, 8);
      ctx.fillRect(x + 5, cy - 2 + (up ? 4 : 0), 8, 4);
      ctx.fillRect(x + 9, cy - 2 + (up ? 4 : 0), 4, 8);
      ctx.fillRect(x - 8, cy + 12, 5, 6);
      ctx.fillRect(x + 3, cy + 10, 5, 7);
      if (!isBack) {
        ctx.fillStyle = pal.eye;
        ctx.fillRect(x - 2, cy - 3, 2, 2);
        ctx.fillRect(x + 2, cy - 3, 2, 2);
        ctx.fillRect(x - 1, cy + 1, 3, 3);
      }
      break;
    }

    case 'mimic': {
      const open = anim === 'attack' || anim === 'special' || anim === 'prep_attack' || frame === 1;
      const cy = footY - 13;
      ctx.fillStyle = pal.primary;
      ctx.fillRect(x - 13, cy, 26, 13);
      ctx.strokeRect(x - 13, cy, 26, 13);
      ctx.fillStyle = pal.hi;
      ctx.fillRect(x - 13, cy, 26, 2.5);
      if (open) {
        ctx.fillStyle = pal.primary;
        ctx.fillRect(x - 13, cy - 11, 26, 8);
        ctx.strokeRect(x - 13, cy - 11, 26, 8);
        ctx.fillStyle = '#090d16';
        ctx.fillRect(x - 11, cy - 4, 22, 5);
        for (let tx = -9; tx <= 9; tx += 4) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(x + tx, cy - 4, 2, 3);
        }
        ctx.fillStyle = pal.accent;
        ctx.beginPath();
        ctx.moveTo(x - 3, cy - 1);
        ctx.lineTo(x + 3, cy - 1);
        ctx.lineTo(x + 7, cy + 9);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        if (!isBack) {
          ctx.fillStyle = pal.eye;
          ctx.fillRect(x - 5, cy - 2, 3, 2.5);
          ctx.fillRect(x + 2, cy - 2, 3, 2.5);
        }
      } else {
        ctx.fillStyle = pal.primary;
        ctx.fillRect(x - 13, cy - 7, 26, 7);
        ctx.strokeRect(x - 13, cy - 7, 26, 7);
        ctx.fillStyle = pal.hi;
        ctx.fillRect(x - 2, cy - 2, 4, 5);
      }
      break;
    }

    case 'winged': {
      const cy = footY - 21;
      const flap = anim === 'special' ? -7 : frame % 2 === 0 ? -3 : 3;
      ctx.fillStyle = pal.wings || pal.dark;
      ctx.beginPath();
      ctx.moveTo(x - 6, cy);
      ctx.lineTo(x - 22, cy - 11 + flap);
      ctx.lineTo(x - 17, cy + 9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (!isSide) {
        ctx.beginPath();
        ctx.moveTo(x + 6, cy);
        ctx.lineTo(x + 22, cy - 11 + flap);
        ctx.lineTo(x + 17, cy + 9);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = pal.primary;
      ctx.beginPath();
      ctx.ellipse(x, cy, 9, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = pal.hi;
      ctx.beginPath();
      ctx.arc(x, cy - 8, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (!isBack) {
        ctx.fillStyle = pal.eye;
        ctx.fillRect(isSide ? x + 2 : x - 4, cy - 9, 2.5, 2.5);
        if (!isSide) ctx.fillRect(x + 1.5, cy - 9, 2.5, 2.5);
      }
      break;
    }

    case 'quadruped': {
      const by = footY - 11;
      const stride = anim === 'attack' && frame === 1 ? 4 : frame % 2 === 0 ? 1.5 : -1.5;
      ctx.fillStyle = pal.dark;
      ctx.fillRect(x - 10, by + 3, 4, 8);
      ctx.fillRect(x - 4 + stride, by + 3, 4, 8);
      ctx.fillRect(x + 4 - stride, by + 3, 4, 8);
      ctx.fillRect(x + 8, by + 3, 4, 8);
      ctx.fillStyle = pal.primary;
      ctx.beginPath();
      ctx.ellipse(x, by + 1, isSide ? 13 : 11, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      const hx = isSide ? x + 10 : x;
      const hy = by - 5;
      ctx.fillStyle = pal.hi;
      ctx.beginPath();
      ctx.arc(hx, hy, 7.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (!isBack) {
        ctx.fillStyle = pal.eye;
        ctx.fillRect(hx + (isSide ? 2 : -3.5), hy - 1, 2.5, 2.5);
        if (!isSide) ctx.fillRect(hx + 1.5, hy - 1, 2.5, 2.5);
      }
      break;
    }

    case 'serpent': {
      const sway = frame % 2 === 0 ? 3 : -3;
      ctx.fillStyle = pal.dark;
      ctx.beginPath();
      ctx.ellipse(x, footY - 5, 13, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = pal.primary;
      ctx.beginPath();
      ctx.ellipse(x + sway, footY - 13, 10, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = pal.hi;
      ctx.beginPath();
      ctx.arc(x - sway * 0.5, footY - 24, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (!isBack) {
        ctx.fillStyle = pal.eye;
        ctx.fillRect(x - sway * 0.5 - 3, footY - 25, 2.5, 2.5);
        ctx.fillRect(x - sway * 0.5 + 1.5, footY - 25, 2.5, 2.5);
      }
      break;
    }

    case 'ghost': {
      const cy = footY - 20;
      ctx.fillStyle = pal.dark;
      ctx.beginPath();
      ctx.moveTo(x - 11, cy);
      ctx.lineTo(x + 11, cy);
      ctx.lineTo(x + (frame % 2 === 0 ? -3 : 3), footY - 1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = pal.primary;
      ctx.beginPath();
      ctx.arc(x, cy - 4, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = pal.hi;
      ctx.beginPath();
      ctx.arc(x - 2, cy - 7, 5, 0, Math.PI * 2);
      ctx.fill();
      if (!isBack) {
        ctx.fillStyle = pal.eye;
        ctx.fillRect(isSide ? x + 2 : x - 4, cy - 5, 2.5, 3);
        if (!isSide) ctx.fillRect(x + 2, cy - 5, 2.5, 3);
      }
      break;
    }

    case 'golem': {
      const torsoY = footY - 29;
      ctx.fillStyle = pal.dark;
      ctx.fillRect(x - 9, footY - 10, 7, 10);
      ctx.fillRect(x + 2, footY - 10, 7, 10);
      ctx.fillStyle = pal.primary;
      ctx.fillRect(x - 12, torsoY + 6, 24, 16);
      ctx.strokeRect(x - 12, torsoY + 6, 24, 16);
      ctx.fillStyle = pal.accent;
      ctx.beginPath();
      ctx.arc(x, torsoY + 14, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pal.hi;
      ctx.fillRect(x - 8, torsoY - 5, 16, 11);
      ctx.strokeRect(x - 8, torsoY - 5, 16, 11);
      if (!isBack) {
        ctx.fillStyle = pal.eye;
        ctx.fillRect(x - 4, torsoY, 2.5, 2.5);
        ctx.fillRect(x + 2, torsoY, 2.5, 2.5);
      }
      break;
    }

    case 'humanoid':
    default: {
      // Chunky world-map humanoid matching bandido/cavaleiro_renegado & hero proportions!
      const torsoY = footY - 26 + squish;
      const headY = footY - 38 + squish;
      // Legs / boots
      ctx.fillStyle = '#090d16';
      ctx.fillRect(x - 9, footY - 11, 8, 12);
      ctx.fillRect(x + 1, footY - 11, 8, 12);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(x - 8, footY - 10, 6, 10);
      ctx.fillRect(x + 2, footY - 10, 6, 10);
      // Optional cape
      if (pal.cape && !isBack) {
        ctx.fillStyle = pal.cape;
        ctx.fillRect(x - 10, torsoY, 20, 17);
        ctx.strokeRect(x - 10, torsoY, 20, 17);
      }
      // Chunky torso
      const tw = isSide ? 12 : 16;
      ctx.fillStyle = pal.primary;
      ctx.fillRect(x - tw / 2, torsoY, tw, 16);
      ctx.strokeRect(x - tw / 2, torsoY, tw, 16);
      ctx.fillStyle = pal.accent;
      ctx.fillRect(x - tw / 2, torsoY + 11, tw, 3);
      // Big round world-map head!
      ctx.fillStyle = pal.hi;
      ctx.beginPath();
      ctx.arc(x, headY, 8.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (pal.horns) {
        ctx.fillStyle = pal.horns;
        ctx.beginPath();
        ctx.moveTo(x - 6, headY - 5);
        ctx.lineTo(x - 11, headY - 14);
        ctx.lineTo(x - 2, headY - 7);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x + 6, headY - 5);
        ctx.lineTo(x + 11, headY - 14);
        ctx.lineTo(x + 2, headY - 7);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      if (!isBack) {
        ctx.fillStyle = pal.eye;
        ctx.fillRect(isSide ? x + 2.5 : x - 4, headY - 1, 2.5, 2.5);
        if (!isSide) ctx.fillRect(x + 1.5, headY - 1, 2.5, 2.5);
      }
      if (pal.weapon && pal.weapon !== 'none') {
        const wPose = anim === 'prep_attack' ? 'back' : anim === 'attack' && frame >= 1 ? 'strike' : anim === 'special' ? 'up' : 'idle';
        drawWorldHeroWeapon(ctx, pal.weapon === 'dagger' ? 'Ladrao' : pal.weapon === 'staff' ? 'Mago Branco' : 'Guerreiro', x, footY - 19, wPose, isSide);
      }
      break;
    }
  }

  if (anim === 'prep_attack' && frame === 1) {
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(x + 10, 6, 3, 8);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(x + 7, 9, 9, 3);
  }
  if (anim === 'attack' && frame >= 1) {
    drawWorldSlashArc(ctx, x + 4, footY - 18, pal.accent, '#ffffff', view === 'S', isBack, frame);
  }
  if (anim === 'use_item') {
    drawOutlinedPotion(ctx, x - 11, footY - 38, frame);
  }
}

// =========================================================================
// PUBLIC CACHED SPRITE URL API
// =========================================================================

export function getBattleUnitSpriteUrl(
  unit: Pick<CombatUnit, 'id' | 'isPlayer' | 'heroClass' | 'enemyType' | 'name'>,
  view: BattleSpriteDirView,
  animState: BattleSpriteAnimState,
  frame: number,
  isBossUnit = false
): string {
  const frameCount = getAnimFrameCount(animState, unit.isPlayer);
  const f = ((frame % frameCount) + frameCount) % frameCount;

  if (unit.isPlayer) {
    const heroKey = String(unit.heroClass || 'Guerreiro');
    const cacheKey = `wm3d_h2_${heroKey}_${view}_${animState}_${f}`;
    return renderSprite(cacheKey, 84, (ctx) => {
      ctx.translate(14, 20);
      drawWorldHeroSprite(ctx, heroKey, view, animState as BattleHeroAnimState, f);
    });
  }

  const enemyKey = normalizeEnemyType(unit.enemyType || unit.name);
  const isBossLike = isBossUnit || enemyKey.startsWith('boss') || enemyKey.startsWith('mini_boss');
  if (isBossLike) {
    const cacheKey = `wm3d_b2_${unit.id}_${enemyKey}_${view}_${animState}_${f}`;
    return renderSprite(cacheKey, 96, (ctx) => {
      ctx.translate(16, 22);
      drawWorldBossSprite(ctx, unit.id, enemyKey, view, animState as BattleEnemyAnimState, f);
    });
  }

  const pal = getEnemyPalette(enemyKey);
  const cacheKey = `wm3d_e2_${enemyKey}_${view}_${animState}_${f}`;
  return renderSprite(cacheKey, 84, (ctx) => {
    ctx.translate(14, 20);
    drawWorldRegularEnemySprite(ctx, pal, view, animState as BattleEnemyAnimState, f);
  });
}
