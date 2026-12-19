import { EnemyType } from '../types';
import { FacingDir } from '../components/Exploration';
import { FestivalStall, PeacefulBadgeType, TOWN_FESTIVALS } from '../data/peacefulWorld';

const drawPeaceBadge = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  badge: PeacefulBadgeType,
  timestamp: number,
  phaseOffset: number
) => {
  const floatY = y - 19 + Math.sin(timestamp * 0.0045 + phaseOffset) * 2.2;
  const bx = Math.round(x);
  const by = Math.round(floatY);

  if (badge === 'heart') {
    ctx.fillStyle = '#090d16';
    ctx.fillRect(bx - 4, by - 3, 8, 5);
    ctx.fillRect(bx - 2, by + 2, 4, 2);
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(bx - 3, by - 2, 2, 3);
    ctx.fillRect(bx + 1, by - 2, 2, 3);
    ctx.fillRect(bx - 2, by - 1, 4, 3);
    ctx.fillRect(bx - 1, by + 2, 2, 1);
    ctx.fillStyle = '#ffe4e6';
    ctx.fillRect(bx - 2, by - 2, 1, 1);
  } else if (badge === 'music') {
    ctx.fillStyle = '#090d16';
    ctx.fillRect(bx - 3, by + 1, 4, 3);
    ctx.fillRect(bx + 0, by - 4, 2, 7);
    ctx.fillRect(bx + 1, by - 4, 3, 2);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(bx - 2, by + 1, 3, 2);
    ctx.fillRect(bx + 0, by - 3, 1, 5);
    ctx.fillRect(bx + 1, by - 3, 2, 1);
  } else {
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(bx, by - 3, 1, 7);
    ctx.fillRect(bx - 3, by, 7, 1);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(bx, by, 1, 1);
  }
};

export function drawFriendlyMonster(
  ctx: CanvasRenderingContext2D,
  monsterType: EnemyType,
  screenX: number,
  screenY: number,
  _facingDir: FacingDir,
  walkPhase: number,
  isMoving: boolean,
  timestamp: number,
  badge: PeacefulBadgeType = 'heart',
  seed = 0
) {
  ctx.save();
  const x = Math.round(screenX);
  const hop = isMoving
    ? Math.abs(Math.sin(walkPhase * Math.PI * 2)) * 4.5
    : Math.max(0, Math.sin(timestamp * 0.004 + seed)) * 2;
  const y = Math.round(screenY - hop);

  // Soft ground shadow
  ctx.fillStyle = 'rgba(2, 6, 23, 0.38)';
  ctx.beginPath();
  ctx.ellipse(x, screenY + 11, isMoving ? 10 : 11, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();

  switch (monsterType) {
    case 'slime': {
      ctx.fillStyle = '#090d16';
      ctx.fillRect(x - 10, y - 3, 20, 12);
      ctx.fillRect(x - 8, y - 7, 16, 5);
      ctx.fillRect(x - 5, y - 9, 10, 3);
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(x - 9, y - 2, 18, 10);
      ctx.fillRect(x - 7, y - 6, 14, 5);
      ctx.fillRect(x - 4, y - 8, 8, 3);
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(x - 7, y - 5, 11, 5);
      ctx.fillRect(x - 3, y - 7, 5, 3);
      ctx.fillStyle = '#dcfce7';
      ctx.fillRect(x - 5, y - 6, 3, 2);
      // Cute happy eyes
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x - 4, y + 1, 2, 3);
      ctx.fillRect(x + 2, y + 1, 2, 3);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x - 4, y + 1, 1, 1);
      ctx.fillRect(x + 2, y + 1, 1, 1);
      // Rosy cheeks
      ctx.fillStyle = '#fda4af';
      ctx.fillRect(x - 6, y + 4, 2, 1);
      ctx.fillRect(x + 4, y + 4, 2, 1);
      break;
    }

    case 'goblin': {
      // Pointy ears + tunic + cheerful face
      ctx.fillStyle = '#090d16';
      ctx.fillRect(x - 7, y - 10, 14, 20);
      ctx.fillRect(x - 11, y - 8, 4, 4);
      ctx.fillRect(x + 7, y - 8, 4, 4);
      // Tunic
      ctx.fillStyle = '#92400e';
      ctx.fillRect(x - 6, y + 1, 12, 8);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(x - 5, y + 5, 10, 2);
      // Head
      ctx.fillStyle = '#65a30d';
      ctx.fillRect(x - 6, y - 9, 12, 10);
      ctx.fillRect(x - 10, y - 7, 4, 2);
      ctx.fillRect(x + 6, y - 7, 4, 2);
      ctx.fillStyle = '#84cc16';
      ctx.fillRect(x - 5, y - 8, 10, 5);
      // Happy scarf
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(x - 6, y, 12, 2);
      // Eyes & smile
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(x - 4, y - 5, 3, 2);
      ctx.fillRect(x + 1, y - 5, 3, 2);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x - 3, y - 5, 1, 2);
      ctx.fillRect(x + 2, y - 5, 1, 2);
      ctx.fillRect(x - 2, y - 2, 4, 1);
      // Feet
      ctx.fillStyle = '#451a03';
      ctx.fillRect(x - 5, y + 9, 3, 3);
      ctx.fillRect(x + 2, y + 9, 3, 3);
      break;
    }

    case 'lobo': {
      ctx.fillStyle = '#090d16';
      ctx.fillRect(x - 10, y - 4, 20, 13);
      ctx.fillRect(x - 7, y - 10, 13, 8);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(x - 9, y - 3, 18, 10);
      ctx.fillRect(x - 6, y - 9, 11, 7);
      // Ears
      ctx.fillRect(x - 6, y - 12, 3, 3);
      ctx.fillRect(x + 2, y - 12, 3, 3);
      // Fluffy white belly & muzzle
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(x - 5, y + 3, 10, 4);
      ctx.fillRect(x - 3, y - 5, 6, 3);
      // Red bandana
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(x - 6, y - 2, 11, 2);
      // Eyes & nose
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x - 4, y - 7, 2, 2);
      ctx.fillRect(x + 2, y - 7, 2, 2);
      ctx.fillRect(x - 1, y - 4, 2, 1);
      // Tail wag
      const wag = Math.round(Math.sin(timestamp * 0.015 + seed) * 2);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(x + 9, y - 4 + wag, 3, 5);
      // Paws
      ctx.fillStyle = '#475569';
      ctx.fillRect(x - 7, y + 7, 3, 4);
      ctx.fillRect(x + 4, y + 7, 3, 4);
      break;
    }

    case 'orc': {
      ctx.fillStyle = '#090d16';
      ctx.fillRect(x - 9, y - 11, 18, 22);
      // Straw hat brim (gardener vibe!)
      ctx.fillStyle = '#ca8a04';
      ctx.fillRect(x - 10, y - 12, 20, 3);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(x - 6, y - 15, 12, 4);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(x - 6, y - 13, 12, 1);
      // Body & overalls
      ctx.fillStyle = '#3f6212';
      ctx.fillRect(x - 8, y - 9, 16, 11);
      ctx.fillStyle = '#1d4ed8';
      ctx.fillRect(x - 7, y + 1, 14, 9);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(x - 5, y + 2, 2, 2);
      ctx.fillRect(x + 3, y + 2, 2, 2);
      // Cute tusks
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x - 4, y - 2, 2, 2);
      ctx.fillRect(x + 2, y - 2, 2, 2);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x - 4, y - 6, 2, 2);
      ctx.fillRect(x + 2, y - 6, 2, 2);
      break;
    }

    case 'golem_pedra': {
      ctx.fillStyle = '#090d16';
      ctx.fillRect(x - 12, y - 13, 24, 24);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(x - 11, y - 8, 22, 17);
      ctx.fillRect(x - 7, y - 12, 14, 6);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(x - 9, y - 7, 18, 6);
      // Moss + tiny flower on head
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(x - 5, y - 13, 10, 3);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(x + 2, y - 16, 3, 3);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(x + 3, y - 15, 1, 1);
      // Glowing warm friendly eyes
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(x - 4, y - 9, 2, 2);
      ctx.fillRect(x + 2, y - 9, 2, 2);
      // Feet
      ctx.fillStyle = '#475569';
      ctx.fillRect(x - 8, y + 9, 5, 3);
      ctx.fillRect(x + 3, y + 9, 5, 3);
      break;
    }

    case 'salamandra': {
      ctx.fillStyle = '#090d16';
      ctx.fillRect(x - 9, y - 8, 18, 18);
      ctx.fillStyle = '#ea580c';
      ctx.fillRect(x - 8, y - 7, 16, 15);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(x - 5, y + 1, 10, 6);
      ctx.fillStyle = '#fb923c';
      ctx.fillRect(x - 7, y - 6, 14, 7);
      // Little flame tuft on tail
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(x + 8, y + 1, 4, 4);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(x + 9, y + 1, 2, 2);
      // Happy eyes
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x - 4, y - 4, 2, 2);
      ctx.fillRect(x + 2, y - 4, 2, 2);
      break;
    }

    case 'escorpiao': {
      ctx.fillStyle = '#090d16';
      ctx.fillRect(x - 11, y - 5, 22, 14);
      ctx.fillStyle = '#b45309';
      ctx.fillRect(x - 9, y - 2, 18, 9);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(x - 7, y - 1, 14, 5);
      // Cute raised pincers
      ctx.fillRect(x - 11, y - 6, 4, 5);
      ctx.fillRect(x + 7, y - 6, 4, 5);
      // Curled tail
      ctx.fillStyle = '#d97706';
      ctx.fillRect(x - 2, y - 9, 4, 7);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(x - 2, y - 11, 4, 2);
      // Eyes
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x - 3, y, 2, 2);
      ctx.fillRect(x + 1, y, 2, 2);
      break;
    }

    case 'serpente_mar': {
      ctx.fillStyle = '#090d16';
      ctx.fillRect(x - 9, y - 9, 18, 18);
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(x - 7, y + 2, 14, 6);
      ctx.fillRect(x - 4, y - 8, 9, 12);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(x - 5, y + 3, 10, 4);
      ctx.fillRect(x - 3, y - 7, 7, 9);
      // Fin crest
      ctx.fillStyle = '#fde047';
      ctx.fillRect(x - 6, y - 10, 3, 5);
      ctx.fillRect(x + 4, y - 10, 3, 5);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x - 2, y - 5, 2, 2);
      ctx.fillRect(x + 2, y - 5, 2, 2);
      break;
    }

    case 'esqueleto': {
      ctx.fillStyle = '#090d16';
      ctx.fillRect(x - 7, y - 12, 14, 22);
      // Skull
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(x - 5, y - 11, 10, 9);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x - 4, y - 8, 2, 3);
      ctx.fillRect(x + 2, y - 8, 2, 3);
      ctx.fillRect(x - 2, y - 4, 4, 1);
      // Ribcage + festive bow tie
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(x - 4, y - 1, 8, 9);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(x - 3, y - 2, 6, 2);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x - 2, y + 1, 4, 1);
      ctx.fillRect(x - 2, y + 4, 4, 1);
      // Feet
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(x - 4, y + 8, 2, 3);
      ctx.fillRect(x + 2, y + 8, 2, 3);
      break;
    }

    case 'fantasma': {
      const sway = Math.sin(timestamp * 0.006 + seed) * 1.5;
      const fx = Math.round(x + sway);
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(fx - 7, y - 11, 14, 17);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(fx - 6, y - 10, 12, 15);
      // Wavy bottom
      ctx.fillRect(fx - 6, y + 5, 3, 3);
      ctx.fillRect(fx - 1, y + 5, 3, 4);
      ctx.fillRect(fx + 3, y + 5, 3, 3);
      // Cute cheeks + eyes
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(fx - 4, y - 5, 2, 3);
      ctx.fillRect(fx + 2, y - 5, 2, 3);
      ctx.fillStyle = '#f9a8d4';
      ctx.fillRect(fx - 5, y - 1, 2, 1);
      ctx.fillRect(fx + 3, y - 1, 2, 1);
      ctx.globalAlpha = 1;
      break;
    }

    case 'mago_arcano': {
      ctx.fillStyle = '#090d16';
      ctx.fillRect(x - 8, y - 12, 16, 23);
      // Wizard hat
      ctx.fillStyle = '#312e81';
      ctx.fillRect(x - 9, y - 9, 18, 3);
      ctx.fillRect(x - 6, y - 14, 12, 5);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(x - 2, y - 12, 4, 2);
      // Robe
      ctx.fillStyle = '#4338ca';
      ctx.fillRect(x - 7, y - 1, 14, 11);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(x - 1, y - 1, 2, 11);
      // Face shadow & glowing happy eyes
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x - 5, y - 6, 10, 5);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(x - 4, y - 5, 2, 2);
      ctx.fillRect(x + 2, y - 5, 2, 2);
      break;
    }

    case 'cactuar_fugitivo': {
      const wave = Math.sin(timestamp * 0.008 + seed) > 0 ? 1 : 0;
      ctx.fillStyle = '#090d16';
      ctx.fillRect(x - 4, y - 12, 8, 22);
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(x - 3, y - 11, 6, 19);
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(x - 2, y - 10, 3, 17);
      // Classic goofy dancing arms & legs
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(x - 8, y - (wave ? 8 : 5), 5, 3);
      ctx.fillRect(x + 3, y - (wave ? 5 : 8), 5, 3);
      ctx.fillRect(x - 7, y + (wave ? 6 : 8), 4, 3);
      ctx.fillRect(x + 3, y + (wave ? 8 : 6), 4, 3);
      // Cute flower on top
      ctx.fillStyle = '#fde047';
      ctx.fillRect(x - 1, y - 14, 3, 3);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x - 2, y - 8, 1, 2);
      ctx.fillRect(x + 1, y - 8, 1, 2);
      ctx.fillRect(x - 1, y - 5, 2, 2);
      break;
    }

    default: {
      ctx.fillStyle = '#090d16';
      ctx.fillRect(x - 8, y - 8, 16, 16);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(x - 7, y - 7, 14, 14);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(x - 4, y - 3, 2, 2);
      ctx.fillRect(x + 2, y - 3, 2, 2);
      break;
    }
  }

  drawPeaceBadge(ctx, x, y, badge, timestamp, seed);
  ctx.restore();
}

const drawMarketStall = (
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  tileSize: number,
  stall: FestivalStall,
  timestamp: number
) => {
  const x = Math.round(sx);
  const y = Math.round(sy);
  const w = tileSize;
  const h = tileSize;

  // Ground shadow
  ctx.fillStyle = 'rgba(2, 6, 23, 0.35)';
  ctx.fillRect(x + 1, y + h - 4, w - 2, 5);

  // Wooden frame posts
  ctx.fillStyle = '#451a03';
  ctx.fillRect(x + 2, y + 6, 3, h - 8);
  ctx.fillRect(x + w - 5, y + 6, 3, h - 8);

  // Wooden counter front
  ctx.fillStyle = '#78350f';
  ctx.fillRect(x + 2, y + h - 14, w - 4, 12);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(x + 3, y + h - 12, w - 6, 4);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x + 1, y + h - 15, w - 2, 3);

  // Goods on the counter
  if (stall.kind === 'stall_food') {
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(x + 6, y + h - 18, 6, 3);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(x + 15, y + h - 19, 4, 4);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(x + 22, y + h - 18, 4, 3);
  } else if (stall.kind === 'stall_craft') {
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(x + 6, y + h - 19, 5, 4);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(x + 14, y + h - 19, 5, 4);
    ctx.fillStyle = '#f472b6';
    ctx.fillRect(x + 22, y + h - 19, 5, 4);
  } else if (stall.kind === 'stall_music') {
    ctx.fillStyle = '#fde047';
    ctx.fillRect(x + 7, y + h - 20, 4, 5);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(x + 16, y + h - 19, 8, 4);
  } else {
    const glow = 0.7 + Math.sin(timestamp * 0.005) * 0.25;
    ctx.fillStyle = `rgba(192, 132, 252, ${glow})`;
    ctx.fillRect(x + 7, y + h - 20, 4, 5);
    ctx.fillStyle = '#67e8f9';
    ctx.fillRect(x + 15, y + h - 20, 4, 5);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(x + 22, y + h - 19, 4, 4);
  }

  // Striped canopy awning
  ctx.fillStyle = '#090d16';
  ctx.fillRect(x, y - 4, w, 14);
  const stripeW = 4;
  for (let i = 0; i < w - 2; i += stripeW) {
    const idx = Math.floor(i / stripeW);
    ctx.fillStyle = idx % 2 === 0 ? stall.awningA : stall.awningB;
    ctx.fillRect(x + 1 + i, y - 3, Math.min(stripeW, w - 2 - i), 11);
  }
  // Scalloped trim
  ctx.fillStyle = stall.trim;
  for (let i = 2; i < w - 2; i += 6) {
    ctx.fillRect(x + i, y + 8, 4, 2);
  }
};

const drawFeastTable = (
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  tileSize: number,
  clothColor: string,
  accentColor: string
) => {
  const x = Math.round(sx);
  const y = Math.round(sy);
  ctx.fillStyle = 'rgba(2, 6, 23, 0.35)';
  ctx.fillRect(x + 2, y + tileSize - 6, tileSize - 4, 4);
  // Legs
  ctx.fillStyle = '#451a03';
  ctx.fillRect(x + 4, y + tileSize - 10, 3, 6);
  ctx.fillRect(x + tileSize - 7, y + tileSize - 10, 3, 6);
  // Tablecloth
  ctx.fillStyle = '#090d16';
  ctx.fillRect(x + 1, y + 6, tileSize - 2, tileSize - 15);
  ctx.fillStyle = clothColor;
  ctx.fillRect(x + 2, y + 7, tileSize - 4, tileSize - 17);
  ctx.fillStyle = accentColor;
  ctx.fillRect(x + 2, y + tileSize - 13, tileSize - 4, 3);
  // Cake, fruit & mugs
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(x + 11, y + 9, 10, 7);
  ctx.fillStyle = '#f43f5e';
  ctx.fillRect(x + 13, y + 10, 6, 2);
  ctx.fillRect(x + 15, y + 8, 2, 2);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 5, y + 11, 3, 3);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(x + 23, y + 10, 3, 4);
};

export function drawFestivalGroundDecor(
  ctx: CanvasRenderingContext2D,
  mapId: string,
  cameraX: number,
  cameraY: number,
  viewW: number,
  viewH: number,
  tileSize: number,
  timestamp: number
) {
  const fest = TOWN_FESTIVALS[mapId];
  if (!fest) return;

  ctx.save();
  // Banners
  for (const b of fest.banners) {
    if (b.x < cameraX - 1 || b.x > cameraX + viewW + 1 || b.y < cameraY - 1 || b.y > cameraY + viewH + 1) continue;
    const bx = Math.round((b.x - cameraX) * tileSize + tileSize / 2);
    const by = Math.round((b.y - cameraY) * tileSize + tileSize / 2);
    const flutter = Math.round(Math.sin(timestamp * 0.005 + b.x) * 1.5);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(bx - 1, by - 16, 2, 28);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(bx - 2, by - 18, 4, 2);
    ctx.fillStyle = b.color;
    ctx.fillRect(bx + 1, by - 14, 9 + flutter, 10);
    ctx.fillStyle = b.trim;
    ctx.fillRect(bx + 1, by - 14, 9 + flutter, 2);
    ctx.fillRect(bx + 1, by - 6, 9 + flutter, 2);
  }

  // Feast tables
  for (const t of fest.feastTables) {
    if (t.x < cameraX - 1 || t.x > cameraX + viewW + 1 || t.y < cameraY - 1 || t.y > cameraY + viewH + 1) continue;
    drawFeastTable(ctx, (t.x - cameraX) * tileSize, (t.y - cameraY) * tileSize, tileSize, t.clothColor, t.accentColor);
  }

  // Stalls
  for (const s of fest.stalls) {
    if (s.x < cameraX - 1 || s.x > cameraX + viewW + 1 || s.y < cameraY - 1 || s.y > cameraY + viewH + 1) continue;
    drawMarketStall(ctx, (s.x - cameraX) * tileSize, (s.y - cameraY) * tileSize, tileSize, s, timestamp);
  }
  ctx.restore();
}

export function drawFestivalOverhead(
  ctx: CanvasRenderingContext2D,
  mapId: string,
  cameraX: number,
  cameraY: number,
  viewW: number,
  viewH: number,
  tileSize: number,
  timestamp: number
) {
  const fest = TOWN_FESTIVALS[mapId];
  if (!fest) return;

  ctx.save();
  // Overhead string bunting flags
  for (const line of fest.buntings) {
    const x1 = (line.x1 - cameraX) * tileSize + tileSize / 2;
    const y1 = (line.y1 - cameraY) * tileSize - 10;
    const x2 = (line.x2 - cameraX) * tileSize + tileSize / 2;
    const y2 = (line.y2 - cameraY) * tileSize - 10;
    const dist = Math.hypot(x2 - x1, y2 - y1);
    const steps = Math.max(4, Math.floor(dist / 12));

    ctx.strokeStyle = 'rgba(254, 243, 199, 0.85)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const sag = Math.sin(t * Math.PI) * 10 + Math.sin(timestamp * 0.002 + i * 0.35) * 1.4;
      const px = x1 + (x2 - x1) * t;
      const py = y1 + (y2 - y1) * t + sag;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const sag = Math.sin(t * Math.PI) * 10 + Math.sin(timestamp * 0.002 + i * 0.35) * 1.4;
      const px = Math.round(x1 + (x2 - x1) * t);
      const py = Math.round(y1 + (y2 - y1) * t + sag);
      const color = line.colors[i % line.colors.length];
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(px - 4, py);
      ctx.lineTo(px + 4, py);
      ctx.lineTo(px, py + 7);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Gentle drifting celebratory confetti petals
  const cw = viewW * tileSize;
  const ch = viewH * tileSize;
  const count = 28;
  for (let i = 0; i < count; i++) {
    const speed = 0.018 + (i % 5) * 0.006;
    const rawX = (i * 97.3 + timestamp * (0.01 + (i % 3) * 0.004) + Math.sin(timestamp * 0.0015 + i) * 18) % cw;
    const rawY = (i * 61.7 + timestamp * speed) % ch;
    const color = fest.confettiColors[i % fest.confettiColors.length];
    ctx.globalAlpha = 0.72;
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(rawX), Math.round(rawY), i % 3 === 0 ? 3 : 2, i % 2 === 0 ? 2 : 3);
  }
  ctx.restore();
}
