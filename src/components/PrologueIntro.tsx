import React, { useEffect, useMemo, useRef, useState } from 'react';
import { EnemyType, Hero, MapTile } from '../types';
import { MAPS, TILE_SIZE } from '../constants';
import { ExplorationTextures, generateTextures } from '../utils/textures';
import { drawOverworldTile } from '../utils/overworldTerrain';
import { DynamicNPC, FacingDir, drawMapEnemy, drawPartyHero, drawTownNPC } from './Exploration';
import { soundFX } from '../utils/audio';
import { isEnglish, useLanguage } from '../utils/languageSettings';

interface PrologueIntroProps {
  party: Hero[];
  onComplete: () => void;
  onSkip?: () => void;
}

type SceneId =
  | 'OVERWORLD'
  | 'DUNGEON_TERRA_3'
  | 'DUNGEON_FINAL_5'
  | 'INTERIOR_CORNELIA_CASTLE'
  | 'DUNGEON_PRELUDIO_3'
  | 'FOREST_PROLOGUE';

interface StoryBeat {
  id: string;
  scene: SceneId;
  locationLabel: string;
  heading: string;
  text: string;
  start: number;
  span: number;
}

interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

const CRAWL_DURATION_MS = 86000;
const FINALE_DURATION_MS = 4350;

// Textos com acentos suportados pela fonte Final Fantasy VI SNESb e sem colchetes, parenteses, porcentagem ou aspas
const STORY_BEATS: StoryBeat[] = [
  {
    id: 'dev_trash_story',
    scene: 'OVERWORLD',
    locationLabel: 'PLANÍCIES DE CORNÉLIA',
    heading: 'CAPÍTULO ZERO - A HISTÓRIA LIXO',
    text: 'Em algum ano esquecido, um desenvolvedor sem criatividade decidiu fazer um RPG. Sem o menor pudor, copiou Final Fantasy inteiro e chamou esse roteiro lixo de lenda épica de Eldoria.',
    start: 0.0,
    span: 0.25,
  },
  {
    id: 'crystals_purpose',
    scene: 'DUNGEON_TERRA_3',
    locationLabel: 'SANTUÁRIO DOS CRISTAIS',
    heading: 'A FUNÇÃO DOS QUATRO CRISTAIS',
    text: 'O mundo só funcionava porque quatro pedras brilhantes chamadas Cristais seguravam tudo no lugar - Terra firmava o chão, Fogo movia as forjas, Água guiava os rios e Ar soprava os ventos. Eram os geradores mantendo o servidor de Eldoria no ar.',
    start: 0.155,
    span: 0.25,
  },
  {
    id: 'chaos_sabotage',
    scene: 'DUNGEON_FINAL_5',
    locationLabel: 'TEMPLO DO CAOS',
    heading: 'POR QUE CHAOS DESATIVOU TUDO',
    text: 'Revoltado com salário mínimo para ser o vilão genérico do script, Chaos invadiu os templos com seus quatro monstros e desligou os disjuntores dos Cristais. Sem energia, o reino apagou e as poções triplicaram de preço.',
    start: 0.31,
    span: 0.25,
  },
  {
    id: 'king_outsourcing',
    scene: 'INTERIOR_CORNELIA_CASTLE',
    locationLabel: 'CASTELO DE CORNÉLIA',
    heading: 'TERCEIRIZAÇÃO REAL DA CRISE',
    text: 'Diante do apagão total, o Rei de Cornélia olhou para seu caro exército de guardas parados feitos estátuas e resolveu terceirizar a crise inteira para quatro desconhecidos sem seguro de vida.',
    start: 0.465,
    span: 0.25,
  },
  {
    id: 'bureaucracy_dungeons',
    scene: 'DUNGEON_PRELUDIO_3',
    locationLabel: 'CAVERNA DO PRELÚDIO',
    heading: 'RECHEIO DE GAMEPLAY OBRIGATÓRIO',
    text: 'Antes de deixar alguém religar os Cristais, o desenvolvedor ainda trancou o continente atrás de masmorras burocráticas com uma gárgula de pedra e uma prisão só para esticar as horas de jogo.',
    start: 0.62,
    span: 0.25,
  },
  {
    id: 'sky_drop_intro',
    scene: 'FOREST_PROLOGUE',
    locationLabel: 'FLORESTA DO PRELÚDIO',
    heading: 'ENTREGA POR PARAQUEDAS INVISÍVEL',
    text: 'Sem orçamento para cena de invocação decente, quatro heróis aleatórios foram arremessados direto das nuvens rumo à uma floresta suspeitamente simétrica...',
    start: 0.75,
    span: 0.25,
  },
];

const STORY_BEATS_EN: Record<string, { locationLabel: string; heading: string; text: string }> = {
  dev_trash_story: {
    locationLabel: 'CORNELIA PLAINS',
    heading: 'CHAPTER ZERO - THE TRASH PLOT',
    text: 'In some forgotten year, a developer with zero originality decided to make an RPG. With zero shame, he shamelessly copied Final Fantasy and called this trash script the epic legend of Eldoria.',
  },
  crystals_purpose: {
    locationLabel: 'CRYSTAL SANCTUARY',
    heading: 'WHAT THE FOUR CRYSTALS DO',
    text: 'The world only ran because four shiny rocks called Crystals held everything together - Earth kept the floor solid, Fire ran the forges, Water steered the rivers, and Wind blew the breeze. Basically the servers keeping Eldoria online.',
  },
  chaos_sabotage: {
    locationLabel: 'TEMPLE OF CHAOS',
    heading: 'WHY CHAOS UNPLUGGED EVERYTHING',
    text: 'Sick of making minimum wage as the generic script villain, Chaos stormed the temples with his four monsters and flipped every Crystal breaker off. The power went out and potion prices tripled.',
  },
  king_outsourcing: {
    locationLabel: 'CORNELIA CASTLE',
    heading: 'ROYAL OUTSOURCING OF THE CRISIS',
    text: 'Facing a total blackout, the King of Cornelia looked at his expensive army of guards standing frozen like statues and outsourced the whole crisis to four strangers with no health insurance.',
  },
  bureaucracy_dungeons: {
    locationLabel: 'PRELUDE CAVE',
    heading: 'MANDATORY GAMEPLAY PADDING',
    text: 'Before letting anyone flip the Crystals back on, the developer locked the continent behind bureaucratic dungeons featuring a stone gargoyle and a secret prison just to pad the runtime.',
  },
  sky_drop_intro: {
    locationLabel: 'PRELUDE FOREST',
    heading: 'INVISIBLE PARACHUTE DELIVERY',
    text: 'With no budget for a real summoning cutscene, four random heroes were hurled straight out of the clouds toward a suspiciously symmetrical forest...',
  },
};

const LANDING_BUBBLES_EN = ['OW!', 'OOF!', 'HELP!', 'MY SPINE!'];

const SCENE_WINDOWS: Array<{ scene: SceneId; start: number; end: number; label: string }> = [
  { scene: 'OVERWORLD', start: 0.0, end: 0.175, label: 'PLANÍCIES DE CORNÉLIA' },
  { scene: 'DUNGEON_TERRA_3', start: 0.175, end: 0.345, label: 'SANTUÁRIO DOS CRISTAIS' },
  { scene: 'DUNGEON_FINAL_5', start: 0.345, end: 0.515, label: 'TEMPLO DO CAOS' },
  { scene: 'INTERIOR_CORNELIA_CASTLE', start: 0.515, end: 0.685, label: 'CASTELO DE CORNÉLIA' },
  { scene: 'DUNGEON_PRELUDIO_3', start: 0.685, end: 0.84, label: 'CAVERNA DO PRELÚDIO' },
  { scene: 'FOREST_PROLOGUE', start: 0.84, end: 1.0, label: 'FLORESTA DO PRELÚDIO' },
];

const FALLBACK_HEROES: Hero[] = [
  {
    id: 'fallback_1',
    name: 'Caelen',
    heroClass: 'Guerreiro',
    level: 1,
    exp: 0,
    stats: {} as any,
    weapon: {} as any,
    emoji: '',
    magics: [],
  },
  {
    id: 'fallback_2',
    name: 'Lyra',
    heroClass: 'Mago Negro',
    level: 1,
    exp: 0,
    stats: {} as any,
    weapon: {} as any,
    emoji: '',
    magics: [],
  },
  {
    id: 'fallback_3',
    name: 'Rowan',
    heroClass: 'Ladrao',
    level: 1,
    exp: 0,
    stats: {} as any,
    weapon: {} as any,
    emoji: '',
    magics: [],
  },
  {
    id: 'fallback_4',
    name: 'Elira',
    heroClass: 'Mago Branco',
    level: 1,
    exp: 0,
    stats: {} as any,
    weapon: {} as any,
    emoji: '',
    magics: [],
  },
];

// Destinos exatos dos 4 herois em FOREST_PROLOGUE
const HERO_LANDING_TARGETS: Array<{ x: number; y: number; delayMs: number; bubble: string }> = [
  { x: 12, y: 19, delayMs: 850, bubble: 'AI!' },
  { x: 4, y: 16, delayMs: 1030, bubble: 'OOF!' },
  { x: 19, y: 12, delayMs: 1210, bubble: 'SOCORRO!' },
  { x: 5, y: 6, delayMs: 1390, bubble: 'MINHA COLUNA!' },
];

function createStaticNPC(
  id: string,
  name: string,
  spriteType: DynamicNPC['spriteType'],
  x: number,
  y: number,
  facingDir: FacingDir,
  isMoving = false
): DynamicNPC {
  return {
    id,
    name,
    role: '',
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
    isMoving,
    moveStartTime: 0,
    moveDuration: 300,
    nextActionTime: 0,
    patrolDir: 0,
    minX: x,
    maxX: x,
    minY: y,
    maxY: y,
    patrolRange: 0,
  };
}

function drawComicBubble(
  ctx: CanvasRenderingContext2D,
  screenX: number,
  screenY: number,
  text: string,
  accentColor = '#0284c7'
) {
  ctx.save();
  ctx.font = 'bold 10px monospace';
  const w = Math.max(22, ctx.measureText(text).width + 12);
  const h = 16;
  const bx = Math.round(screenX - w / 2);
  const by = Math.round(screenY - 34);

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(bx, by, w, h);
  ctx.strokeStyle = '#090d16';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(bx, by, w, h);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(screenX - 3, by + h);
  ctx.lineTo(screenX, by + h + 4);
  ctx.lineTo(screenX + 3, by + h);
  ctx.fill();

  ctx.fillStyle = accentColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, screenX, by + h / 2 + 0.5);
  ctx.restore();
}

function drawElementalCrystal(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  color: string,
  highlight: string,
  dark: string,
  powerLevel: number, // 1 = ativo brilhando, 0 = desligado apagado
  timestamp: number,
  label?: string
) {
  ctx.save();
  const bob = powerLevel > 0.15 ? Math.sin(timestamp * 0.004 + cx * 0.1) * 2.5 * powerLevel : 0;

  // Pedestal de pedra
  ctx.fillStyle = '#090d16';
  ctx.fillRect(cx - 10, cy + 4, 20, 10);
  ctx.fillStyle = '#475569';
  ctx.fillRect(cx - 9, cy + 5, 18, 8);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(cx - 8, cy + 5, 16, 2);

  // Halo energetico quando ativo
  if (powerLevel > 0.08) {
    const r = 18 + Math.sin(timestamp * 0.006) * 3;
    const grad = ctx.createRadialGradient(cx, cy - 8 + bob, 2, cx, cy - 8 + bob, r);
    grad.addColorStop(0, `${color}aa`);
    grad.addColorStop(0.55, `${color}44`);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy - 8 + bob, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const crystalCy = cy - 9 + bob;
  const fillCol = powerLevel > 0.35 ? color : '#334155';
  const hiCol = powerLevel > 0.35 ? highlight : '#64748b';
  const shCol = powerLevel > 0.35 ? dark : '#1e293b';

  // Contorno do cristal losango
  ctx.fillStyle = '#090d16';
  ctx.beginPath();
  ctx.moveTo(cx, crystalCy - 14);
  ctx.lineTo(cx + 8, crystalCy);
  ctx.lineTo(cx, crystalCy + 13);
  ctx.lineTo(cx - 8, crystalCy);
  ctx.closePath();
  ctx.fill();

  // Face esquerda iluminada
  ctx.fillStyle = hiCol;
  ctx.beginPath();
  ctx.moveTo(cx, crystalCy - 12);
  ctx.lineTo(cx, crystalCy + 11);
  ctx.lineTo(cx - 6.5, crystalCy);
  ctx.closePath();
  ctx.fill();

  // Face direita base
  ctx.fillStyle = fillCol;
  ctx.beginPath();
  ctx.moveTo(cx, crystalCy - 12);
  ctx.lineTo(cx + 6.5, crystalCy);
  ctx.lineTo(cx, crystalCy + 11);
  ctx.closePath();
  ctx.fill();

  // Sombra inferior
  ctx.fillStyle = shCol;
  ctx.beginPath();
  ctx.moveTo(cx, crystalCy);
  ctx.lineTo(cx + 6.5, crystalCy);
  ctx.lineTo(cx, crystalCy + 11);
  ctx.closePath();
  ctx.fill();

  // Rachadura quando apagado
  if (powerLevel < 0.25) {
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx - 2, crystalCy - 5);
    ctx.lineTo(cx + 2, crystalCy - 1);
    ctx.lineTo(cx - 1, crystalCy + 4);
    ctx.stroke();
  } else {
    // Particulas orbitando
    for (let i = 0; i < 3; i++) {
      const ang = timestamp * 0.003 + (i * Math.PI * 2) / 3;
      const sx = cx + Math.cos(ang) * 11;
      const sy = crystalCy + Math.sin(ang) * 5;
      ctx.fillStyle = highlight;
      ctx.fillRect(Math.round(sx), Math.round(sy), 2, 2);
    }
  }

  if (label) {
    ctx.font = 'bold 8px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#090d16';
    ctx.fillText(label, cx + 1, cy + 21);
    ctx.fillStyle = powerLevel > 0.35 ? highlight : '#94a3b8';
    ctx.fillText(label, cx, cy + 20);
  }
  ctx.restore();
}

function renderPrologueMap(
  ctx: CanvasRenderingContext2D,
  mapId: SceneId,
  textures: ExplorationTextures,
  cameraX: number,
  cameraY: number,
  viewW: number,
  viewH: number,
  timestamp: number
) {
  const currentMap = MAPS[mapId];
  if (!currentMap || currentMap.length === 0) return;

  const isInterior = mapId.startsWith('INTERIOR_');
  const isTownMap = false;
  const dungeonTheme = mapId.startsWith('DUNGEON_PRELUDIO')
    ? 'PRELUDIO'
    : mapId.startsWith('DUNGEON_TERRA')
    ? 'TERRA'
    : mapId.startsWith('DUNGEON_FINAL')
    ? 'FINAL'
    : null;

  const startX = Math.floor(cameraX);
  const startY = Math.floor(cameraY);
  const offsetX = (cameraX - startX) * TILE_SIZE;
  const offsetY = (cameraY - startY) * TILE_SIZE;

  const waterFrameIdx = Math.floor((timestamp / 110) % textures.waterFrames.length);
  const currentWaterFrame = textures.waterFrames[waterFrameIdx] || textures.water;
  const cloudFrame =
    textures.cloudsArFrames?.[Math.floor((timestamp / 220) % textures.cloudsArFrames.length)] || textures.cloudsFloor;
  const voidFrame =
    textures.voidFrames?.[Math.floor((timestamp / 260) % textures.voidFrames.length)] || textures.voidFloor;

  for (let y = -1; y <= viewH + 2; y++) {
    for (let x = -1; x <= viewW + 2; x++) {
      const mapX = startX + x;
      const mapY = startY + y;

      let tile: string | MapTile = isInterior ? 'W' : mapId.startsWith('DUNGEON_FINAL') ? '~' : 'M';
      if (mapY >= 0 && mapY < currentMap.length && mapX >= 0 && mapX < currentMap[0].length) {
        tile = currentMap[mapY][mapX];
      }

      const drawX = x * TILE_SIZE - offsetX;
      const drawY = y * TILE_SIZE - offsetY;

      if (mapId === 'OVERWORLD') {
        let specialOverlay: HTMLCanvasElement | undefined;
        if (tile === 'B') {
          const isWaterLeft = mapX > 0 && currentMap[mapY]?.[mapX - 1] === '~';
          const isWaterRight = mapX < currentMap[0].length - 1 && currentMap[mapY]?.[mapX + 1] === '~';
          const isV =
            isWaterLeft ||
            isWaterRight ||
            (mapY > 0 && currentMap[mapY - 1]?.[mapX] === 'B') ||
            (mapY < currentMap.length - 1 && currentMap[mapY + 1]?.[mapX] === 'B');
          specialOverlay = isV ? textures.bridgeV : textures.bridgeH;
        } else if (tile === 'C') {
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
        } else if (tile === 'X') {
          specialOverlay = textures.chest;
        }
        drawOverworldTile(ctx, currentMap, mapX, mapY, drawX, drawY, TILE_SIZE, timestamp, currentWaterFrame, specialOverlay);
        continue;
      }

      let floorTexture =
        dungeonTheme === 'PRELUDIO'
          ? textures.floorPreludio
          : dungeonTheme === 'TERRA'
          ? textures.floorTerra
          : dungeonTheme === 'FINAL'
          ? textures.floorFinal
          : isInterior
          ? textures.interiorWoodFloor
          : textures.grass;

      let texture = floorTexture;
      let drawFloorUnderneath = false;
      let customUnderlay: HTMLCanvasElement | null = null;

      if (isInterior) {
        if (tile === 'W') {
          const isLeft = mapX > 0 && currentMap[mapY]?.[mapX - 1] === 'W';
          const isRight = mapX < currentMap[0].length - 1 && currentMap[mapY]?.[mapX + 1] === 'W';
          const isDown = mapY < currentMap.length - 1 && currentMap[mapY + 1]?.[mapX] === 'W';
          const isInner = mapX > 0 && mapX < currentMap[0].length - 1 && mapY > 0 && mapY < currentMap.length - 1;
          const isPillar = isInner && !isLeft && !isRight && !isDown;
          const hasFloorBelow = mapY < currentMap.length - 1 && currentMap[mapY + 1]?.[mapX] !== 'W';
          if (isPillar) {
            drawFloorUnderneath = true;
            texture = textures.interiorPillarCornelia || textures.interiorWall;
          } else if (hasFloorBelow && mapX % 5 === 2) {
            texture = textures.interiorWallSconce || textures.interiorWall;
          } else {
            texture = textures.interiorWall;
          }
        } else if (tile === 'N') {
          drawFloorUnderneath = true;
          texture = textures.carpetCornelia || textures.interiorWoodFloor;
        } else if (tile === 'B') {
          drawFloorUnderneath = true;
          const isLeft = mapX > 0 && currentMap[mapY]?.[mapX - 1] === 'B';
          const isRight = mapX < currentMap[0].length - 1 && currentMap[mapY]?.[mapX + 1] === 'B';
          if (!isLeft && isRight) texture = textures.bookshelfL;
          else if (isLeft && isRight) texture = textures.bookshelfM;
          else if (isLeft && !isRight) texture = textures.bookshelfR;
          else texture = textures.interiorBookshelf;
        } else if (tile === 'T') {
          drawFloorUnderneath = true;
          const isUp = mapY > 0 && currentMap[mapY - 1]?.[mapX] === 'T';
          const isDown = mapY < currentMap.length - 1 && currentMap[mapY + 1]?.[mapX] === 'T';
          const isLeft = mapX > 0 && currentMap[mapY]?.[mapX - 1] === 'T';
          const isRight = mapX < currentMap[0].length - 1 && currentMap[mapY]?.[mapX + 1] === 'T';
          if (isDown && isRight && !isUp && !isLeft) texture = textures.tableTL;
          else if (isDown && isLeft && !isUp && !isRight) texture = textures.tableTR;
          else if (isUp && isRight && !isDown && !isLeft) texture = textures.tableBL;
          else if (isUp && isLeft && !isDown && !isRight) texture = textures.tableBR;
          else texture = textures.interiorCounter;
        } else if (tile === '<') {
          drawFloorUnderneath = true;
          texture = textures.interiorDoormat;
        } else if (tile === 'X') {
          drawFloorUnderneath = true;
          texture = textures.chest;
        }
      } else if (dungeonTheme) {
        if (tile === 'M' || tile === 'W') {
          const belowTile = mapY < currentMap.length - 1 ? currentMap[mapY + 1]?.[mapX] : undefined;
          const hasFloorBelow =
            belowTile === '.' || belowTile === 'X' || belowTile === '<' || belowTile === '>' || belowTile === '@' || belowTile === 'B' || belowTile === '~' || belowTile === 'D';

          if (dungeonTheme === 'PRELUDIO') {
            if (tile === 'W') {
              texture = textures.pillarPreludio || textures.wallPreludio;
            } else {
              const isTorchSpot = hasFloorBelow && (mapX % 4 === 2 || mapX === 10 || (mapX === 2 && mapY === 2));
              const torchFrames = textures.wallPreludioTorchFrames || [textures.wallPreludioTorch || textures.wallPreludio];
              const torchIdx = Math.floor((timestamp / 140 + mapX * 2) % torchFrames.length);
              texture = isTorchSpot ? torchFrames[torchIdx] : textures.wallPreludio;
            }
          } else if (dungeonTheme === 'TERRA') {
            if (tile === 'W') {
              texture = textures.pillarTerra || textures.wallTerra;
            } else {
              const isCrystalSpot = (mapX * 7 + mapY * 13) % 8 === 0;
              texture = isCrystalSpot ? textures.wallTerraCrystal || textures.wallTerra : textures.wallTerra;
            }
          } else {
            if (tile === 'M') {
              drawFloorUnderneath = true;
              texture = textures.pillarFinal || textures.wallFinal;
            } else {
              const isCrestSpot = hasFloorBelow && (mapX % 5 === 2 || mapX === 11);
              texture = isCrestSpot ? textures.wallFinalSkull || textures.wallFinal : textures.wallFinal;
            }
          }
        } else if (tile === '~') {
          texture = dungeonTheme === 'FINAL' ? voidFrame : currentWaterFrame;
        } else if (tile === 'B') {
          const isWaterLeft = mapX > 0 && currentMap[mapY]?.[mapX - 1] === '~';
          const isWaterRight = mapX < currentMap[0].length - 1 && currentMap[mapY]?.[mapX + 1] === '~';
          const isBUp = mapY > 0 && currentMap[mapY - 1]?.[mapX] === 'B';
          const isBDown = mapY < currentMap.length - 1 && currentMap[mapY + 1]?.[mapX] === 'B';
          const isV = isWaterLeft || isWaterRight ? true : isBUp || isBDown;
          if (dungeonTheme === 'FINAL') {
            customUnderlay = voidFrame;
            texture = isV ? textures.bridgeFinalV || textures.bridgeV : textures.bridgeFinalH || textures.bridgeH;
          } else {
            texture = isV ? textures.bridgeV : textures.bridgeH;
          }
        } else if (tile === 'D') {
          texture = textures.floorCarpetFinal || textures.floorFinal;
        } else if (tile === 'H') {
          customUnderlay = voidFrame;
          const hUp = mapY > 0 && currentMap[mapY - 1]?.[mapX] === 'H';
          const hDown = mapY < currentMap.length - 1 && currentMap[mapY + 1]?.[mapX] === 'H';
          const hLeft = mapX > 0 && currentMap[mapY]?.[mapX - 1] === 'H';
          const hRight = mapX < currentMap[0].length - 1 && currentMap[mapY]?.[mapX + 1] === 'H';
          if ((hLeft || hRight) && !(hUp || hDown)) {
            texture = textures.balconyRailFinal || textures.wallFinal;
          } else if ((hUp || hDown) && !(hLeft || hRight)) {
            texture = textures.balconyRailFinalV || textures.balconyRailFinal || textures.wallFinal;
          } else {
            texture = textures.balconyPostFinal || textures.balconyRailFinal || textures.wallFinal;
          }
        } else if (tile === 'L') {
          drawFloorUnderneath = true;
          const braziers = textures.brazierFinalFrames;
          texture =
            braziers && braziers.length > 0
              ? braziers[Math.floor((timestamp / 150 + mapX) % braziers.length)]
              : textures.lantern || textures.wallFinal;
        } else if (tile === 'N') {
          drawFloorUnderneath = true;
          texture = textures.healingCrystalFinal || textures.floorFinal;
        } else if (tile === '<') {
          texture = textures.stairsUp;
        } else if (tile === '>') {
          texture = textures.stairsDown;
        } else if (tile === 'X') {
          drawFloorUnderneath = true;
          texture = textures.chest;
        } else if (tile === '@') {
          texture =
            dungeonTheme === 'TERRA'
              ? textures.bossAltarTerra
              : dungeonTheme === 'PRELUDIO'
              ? textures.bossAltarPreludio
              : textures.bossAltarFinal;
        }
      } else {
        // FOREST_PROLOGUE
        if (tile === '~') {
          texture = currentWaterFrame;
        } else if (tile === 'W' || tile === 'T') {
          texture = textures.forest;
        } else if (tile === 'G') {
          texture = textures.flowerbed || textures.grass;
        } else if (tile === 'B') {
          const isWaterLeft = mapX > 0 && currentMap[mapY]?.[mapX - 1] === '~';
          const isWaterRight = mapX < currentMap[0].length - 1 && currentMap[mapY]?.[mapX + 1] === '~';
          const isBUp = mapY > 0 && currentMap[mapY - 1]?.[mapX] === 'B';
          const isBDown = mapY < currentMap.length - 1 && currentMap[mapY + 1]?.[mapX] === 'B';
          const isV = isWaterLeft || isWaterRight || isBUp || isBDown;
          texture = isV ? textures.bridgeV : textures.bridgeH;
        } else if (tile === 'X') {
          drawFloorUnderneath = true;
          texture = textures.chest;
        } else if (tile === '<') {
          texture = textures.grass;
        }
      }

      if (!isTownMap && customUnderlay) {
        ctx.drawImage(customUnderlay, drawX, drawY);
      }
      if (drawFloorUnderneath) {
        ctx.drawImage(floorTexture, drawX, drawY);
      }
      if (texture) {
        ctx.drawImage(texture, drawX, drawY);
      } else if (cloudFrame) {
        ctx.drawImage(cloudFrame, drawX, drawY);
      }

      // Curiosidade visual: contorno nas celas/portais da floresta
      if (mapId === 'FOREST_PROLOGUE' && tile === 'G') {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
        ctx.fillRect(drawX, drawY, TILE_SIZE, TILE_SIZE);
      }
    }
  }

  // Coroa / trono no Castelo de Cornelia para dar profundidade ao Rei
  if (mapId === 'INTERIOR_CORNELIA_CASTLE') {
    const throneX = (11.5 - cameraX) * TILE_SIZE;
    const throneY = (2.35 - cameraY) * TILE_SIZE;
    ctx.save();
    ctx.fillStyle = '#090d16';
    ctx.fillRect(throneX - 16, throneY - 14, 32, 26);
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(throneX - 14, throneY - 12, 28, 22);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(throneX - 14, throneY - 12, 28, 4);
    ctx.fillRect(throneX - 10, throneY - 16, 4, 4);
    ctx.fillRect(throneX - 2, throneY - 18, 4, 6);
    ctx.fillRect(throneX + 6, throneY - 16, 4, 4);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(throneX - 9, throneY - 4, 18, 12);
    ctx.restore();
  }
}

export const PrologueIntro: React.FC<PrologueIntroProps> = ({ party, onComplete, onSkip }) => {
  const [language] = useLanguage();
  const en = language === 'en';
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const crawlViewportRef = useRef<HTMLDivElement | null>(null);
  const crawlColumnRef = useRef<HTMLDivElement | null>(null);
  const textures = useMemo(() => generateTextures(TILE_SIZE), []);

  const displayHeroes = useMemo(() => {
    const list: Hero[] = [];
    for (let i = 0; i < 4; i++) {
      list.push(party[i] || FALLBACK_HEROES[i]);
    }
    return list;
  }, [party]);

  const [phase, setPhase] = useState<'CRAWL' | 'FINALE'>('CRAWL');
  const [finaleFadeOut, setFinaleFadeOut] = useState(0);

  const phaseRef = useRef<'CRAWL' | 'FINALE'>('CRAWL');
  const progressRef = useRef(0);
  const finaleElapsedRef = useRef(0);
  const landedFlagsRef = useRef<boolean[]>([false, false, false, false]);
  const dustRef = useRef<DustParticle[]>([]);
  const shakeRef = useRef(0);
  const completedRef = useRef(false);
  const onSkipRef = useRef(onSkip);
  onSkipRef.current = onSkip;

  const finishPrologue = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete();
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        soundFX.playSelect();
        if (!completedRef.current) {
          onSkipRef.current?.();
        }
        finishPrologue();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const frame = (now: number) => {
      const dtMs = Math.min(64, Math.max(0, now - lastTime));
      lastTime = now;

      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) {
        rafId = requestAnimationFrame(frame);
        return;
      }

      const cw = Math.max(320, container.clientWidth);
      const ch = Math.max(240, container.clientHeight);
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        rafId = requestAnimationFrame(frame);
        return;
      }

      // Avancar linha do tempo lentamente e mover o texto de baixo para cima
      if (phaseRef.current === 'CRAWL') {
        const nextProg = Math.min(1, progressRef.current + dtMs / CRAWL_DURATION_MS);
        progressRef.current = nextProg;

        if (crawlViewportRef.current && crawlColumnRef.current) {
          const vpH = crawlViewportRef.current.clientHeight || ch;
          const colH = crawlColumnRef.current.scrollHeight || ch * 2;
          const startY = vpH + 36;
          const endY = -colH - 36;
          const yPx = startY + (endY - startY) * nextProg;
          crawlColumnRef.current.style.transform = `translate3d(0, ${yPx.toFixed(2)}px, 0)`;
        }

        if (nextProg >= 1) {
          phaseRef.current = 'FINALE';
          finaleElapsedRef.current = 0;
          setPhase('FINALE');
        }
      } else {
        finaleElapsedRef.current += dtMs;
        const fe = finaleElapsedRef.current;
        if (fe > FINALE_DURATION_MS - 450) {
          setFinaleFadeOut(Math.min(1, (fe - (FINALE_DURATION_MS - 450)) / 450));
        }
        if (fe >= FINALE_DURATION_MS) {
          finishPrologue();
          return;
        }
      }

      // Determinar cena e progresso local
      const prog = progressRef.current;
      const activeWin =
        phaseRef.current === 'FINALE'
          ? SCENE_WINDOWS[SCENE_WINDOWS.length - 1]
          : SCENE_WINDOWS.find(s => prog >= s.start && prog < s.end) || SCENE_WINDOWS[SCENE_WINDOWS.length - 1];

      const sceneLocal =
        phaseRef.current === 'FINALE'
          ? 1
          : Math.min(1, Math.max(0, (prog - activeWin.start) / Math.max(0.001, activeWin.end - activeWin.start)));

      // Zoom especifico por fase para enquadramento perfeito
      const cinematicZoom = Math.max(1.75, Math.min(2.55, Math.min(cw / 540, ch / 310)));
      const forestZoom = Math.max(0.95, Math.min(1.65, Math.min(cw / (20 * TILE_SIZE), ch / (16.5 * TILE_SIZE))));
      const zoom = activeWin.scene === 'FOREST_PROLOGUE' ? forestZoom : cinematicZoom;

      const viewW = cw / (TILE_SIZE * zoom);
      const viewH = ch / (TILE_SIZE * zoom);

      let camCenterX = 12;
      let camCenterY = 12;
      if (activeWin.scene === 'OVERWORLD') {
        camCenterX = 35.5 + sceneLocal * 22.0;
        camCenterY = 85.0 - Math.sin(sceneLocal * Math.PI) * 2.0;
      } else if (activeWin.scene === 'DUNGEON_TERRA_3') {
        camCenterX = 9.0 + sceneLocal * 4.5;
        camCenterY = 8.2 + Math.sin(sceneLocal * Math.PI) * 0.8;
      } else if (activeWin.scene === 'DUNGEON_FINAL_5') {
        camCenterX = 15.5;
        camCenterY = 12.2 - sceneLocal * 5.2;
      } else if (activeWin.scene === 'INTERIOR_CORNELIA_CASTLE') {
        camCenterX = 11.5;
        camCenterY = 10.6 - sceneLocal * 4.8;
      } else if (activeWin.scene === 'DUNGEON_PRELUDIO_3') {
        camCenterX = 11.0 + sceneLocal * 16.5;
        camCenterY = 10.8;
      } else if (activeWin.scene === 'FOREST_PROLOGUE') {
        if (phaseRef.current === 'CRAWL') {
          camCenterX = 11.5;
          camCenterY = 8.8 + sceneLocal * 4.2;
        } else {
          camCenterX = 11.5;
          camCenterY = 13.0;
        }
      }

      // Atualizar shake e particulas de poeira
      if (shakeRef.current > 0) {
        shakeRef.current = Math.max(0, shakeRef.current - dtMs * 0.018);
      }
      const shakeX = shakeRef.current > 0 ? (Math.random() - 0.5) * shakeRef.current * 2 : 0;
      const shakeY = shakeRef.current > 0 ? (Math.random() - 0.5) * shakeRef.current * 2 : 0;

      const cameraX = camCenterX - viewW / 2;
      const cameraY = camCenterY - viewH / 2;

      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = '#020412';
      ctx.fillRect(0, 0, cw, ch);

      ctx.save();
      ctx.translate(shakeX, shakeY);
      ctx.scale(zoom, zoom);

      renderPrologueMap(ctx, activeWin.scene, textures, cameraX, cameraY, viewW, viewH, now);

      const toScreen = (wx: number, wy: number) => ({
        sx: (wx - cameraX + 0.5) * TILE_SIZE,
        sy: (wy - cameraY + 0.5) * TILE_SIZE,
      });

      // ATORES & CENOGRAFIA ANIMADA POR CENA (todos restritos a blocos caminhaveis)
      if (activeWin.scene === 'OVERWORLD') {
        // Guardas em frente ao portao de Cornelia (grama aberta ao redor de 36,84)
        const g1 = toScreen(35, 85);
        const g2 = toScreen(37, 85);
        drawTownNPC(ctx, createStaticNPC('ow_g1', 'Guarda', 'GUARD', 35, 85, 0, false), g1.sx, g1.sy, 0, false, now);
        drawTownNPC(ctx, createStaticNPC('ow_g2', 'Guarda', 'GUARD', 37, 85, 0, false), g2.sx, g2.sy, 0, false, now);

        // Aldeoes caminhando pela planicie aberta x: 40.5..47.5, y: 85
        const cCycle = ((now * 0.00045) % 2);
        const cX = cCycle < 1 ? 40.5 + cCycle * 7 : 47.5 - (cCycle - 1) * 7;
        const cDir: FacingDir = cCycle < 1 ? 3 : 2;
        const cit = toScreen(cX, 85);
        drawTownNPC(ctx, createStaticNPC('ow_c1', 'Viajante', 'CITIZEN', cX, 85, cDir, true), cit.sx, cit.sy, (now * 0.003) % 1, false, now);

        const c2Cycle = ((now * 0.0004) % 2);
        const c2Y = c2Cycle < 1 ? 82.5 + c2Cycle * 4 : 86.5 - (c2Cycle - 1) * 4;
        const c2Pos = toScreen(49.5, c2Y);
        drawTownNPC(
          ctx,
          createStaticNPC('ow_c2', 'Aldeã', 'citizen_f', 49.5, c2Y, c2Cycle < 1 ? 0 : 1, true),
          c2Pos.sx,
          c2Pos.sy,
          (now * 0.0028) % 1,
          false,
          now
        );

        // Monstros vagando exclusivamente em grama limpa fora de rios e arvores
        const sX = 53.5 + Math.sin(now * 0.0018) * 1.4;
        const sPos = toScreen(sX, 86);
        drawMapEnemy(ctx, { id: 'p_slime', name: 'Slime', x: sX, y: 86, emoji: '', type: 'slime' }, sPos.sx, sPos.sy, now);

        const lX = 62.0 + Math.cos(now * 0.0016) * 1.2;
        const lPos = toScreen(lX, 89);
        drawMapEnemy(ctx, { id: 'p_lobo', name: 'Lobo', x: lX, y: 89, emoji: '', type: 'lobo' }, lPos.sx, lPos.sy, now);

        // Passaros voando pelo ceu aberto
        for (let b = 0; b < 3; b++) {
          const bx = 36 + ((now * 0.0022 + b * 9) % 28);
          const by = 80 + b * 2.2 + Math.sin(now * 0.004 + b) * 0.7;
          const bp = toScreen(bx, by);
          drawTownNPC(ctx, createStaticNPC(`bird_${b}`, 'Pássaro', 'BIRD', bx, by, 3, true), bp.sx, bp.sy, 0, false, now);
        }
      } else if (activeWin.scene === 'DUNGEON_TERRA_3') {
        // Os 4 Cristais Elementais posicionados sobre chao limpo longe de pilares
        const crystalSpecs = [
          { x: 6.2, y: 6.2, col: '#22c55e', hi: '#86efac', dk: '#166534', label: 'TERRA' },
          { x: 11.0, y: 6.2, col: '#ef4444', hi: '#fca5a5', dk: '#991b1b', label: 'FOGO' },
          { x: 11.2, y: 8.2, col: '#38bdf8', hi: '#bae6fd', dk: '#0369a1', label: 'ÁGUA' },
          { x: 16.0, y: 7.2, col: '#facc15', hi: '#fef08a', dk: '#a16207', label: 'AR' },
        ];
        crystalSpecs.forEach(c => {
          const p = toScreen(c.x, c.y);
          drawElementalCrystal(ctx, p.sx, p.sy, c.col, c.hi, c.dk, 1.0, now, c.label);
        });

        // Sabio caminhando entre x=6.2 e x=7.6 em y=9.0 (100% piso livre)
        const s1Cycle = (now * 0.00045) % 2;
        const s1x = s1Cycle < 1 ? 6.2 + s1Cycle * 1.4 : 7.6 - (s1Cycle - 1) * 1.4;
        const s1Dir: FacingDir = s1Cycle < 1 ? 3 : 2;
        const s1 = toScreen(s1x, 9.0);
        drawTownNPC(
          ctx,
          createStaticNPC('sch_1', 'Sábio', 'ELDER', s1x, 9.0, s1Dir, true),
          s1.sx,
          s1.sy,
          (now * 0.0025) % 1,
          false,
          now
        );
        if (Math.sin(now * 0.003) > 0.25) {
          drawComicBubble(ctx, s1.sx, s1.sy, isEnglish() ? 'ALL GOOD' : 'TUDO OK', '#16a34a');
        }

        // Tecnica caminhando entre x=14.5 e x=17.5 em y=8.2 (100% piso livre)
        const s2Cycle = (now * 0.0005) % 2;
        const s2x = s2Cycle < 1 ? 14.5 + s2Cycle * 3.0 : 17.5 - (s2Cycle - 1) * 3.0;
        const s2Dir: FacingDir = s2Cycle < 1 ? 3 : 2;
        const s2 = toScreen(s2x, 8.2);
        drawTownNPC(
          ctx,
          createStaticNPC('sch_2', 'Técnica', 'scholar', s2x, 8.2, s2Dir, true),
          s2.sx,
          s2.sy,
          (now * 0.0025) % 1,
          false,
          now
        );
      } else if (activeWin.scene === 'DUNGEON_FINAL_5') {
        // Apos sceneLocal > 0.42 Chaos dispara onda roxa e desliga os 4 cristais
        const power = sceneLocal < 0.38 ? 1.0 : Math.max(0, 1 - (sceneLocal - 0.38) / 0.28);

        const crystalOrbs = [
          { x: 11.5, y: 4.4, col: '#22c55e', hi: '#86efac', dk: '#166534', label: isEnglish() ? 'EARTH' : 'TERRA' },
          { x: 13.0, y: 4.1, col: '#ef4444', hi: '#fca5a5', dk: '#991b1b', label: isEnglish() ? 'FIRE' : 'FOGO' },
          { x: 18.0, y: 4.1, col: '#38bdf8', hi: '#bae6fd', dk: '#0369a1', label: isEnglish() ? 'WATER' : 'ÁGUA' },
          { x: 19.5, y: 4.4, col: '#facc15', hi: '#fef08a', dk: '#a16207', label: isEnglish() ? 'WIND' : 'AR' },
        ];
        crystalOrbs.forEach(c => {
          const cp = toScreen(c.x, c.y);
          drawElementalCrystal(ctx, cp.sx, cp.sy, c.col, c.hi, c.dk, power, now, c.label);
        });

        // Chaos e seus 4 Guardioes Elementais no centro livre do salao
        const chaosPos = toScreen(15.5, 5.2);
        drawMapEnemy(ctx, { id: 'boss_final', name: 'Chaos', x: 15.5, y: 5.2, emoji: '', type: 'boss_final' }, chaosPos.sx, chaosPos.sy, now);

        const fiends: Array<{ id: string; type: EnemyType; name: string; x: number; y: number }> = [
          { id: 'boss_terra', type: 'boss_terra', name: 'Lich', x: 11.5, y: 7.6 },
          { id: 'boss_fogo', type: 'boss_fogo', name: 'Marilith', x: 13.8, y: 8.2 },
          { id: 'boss_agua', type: 'boss_agua', name: 'Kraken', x: 17.2, y: 8.2 },
          { id: 'boss_ar', type: 'boss_ar', name: 'Tiamat', x: 19.5, y: 7.6 },
        ];
        fiends.forEach((f, idx) => {
          const fy = f.y + Math.sin(now * 0.002 + idx) * 0.14;
          const fp = toScreen(f.x, fy);
          drawMapEnemy(ctx, { id: f.id, name: f.name, x: f.x, y: fy, emoji: '', type: f.type }, fp.sx, fp.sy, now);
        });

        // Onda de choque de Chaos desligando os cristais
        if (sceneLocal >= 0.34 && sceneLocal <= 0.72) {
          const waveT = (sceneLocal - 0.34) / 0.38;
          ctx.save();
          ctx.strokeStyle = `rgba(192, 132, 252, ${Math.max(0, 1 - waveT)})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(chaosPos.sx, chaosPos.sy, waveT * 190, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();

          if (sceneLocal > 0.45) {
            drawComicBubble(ctx, chaosPos.sx, chaosPos.sy - 14, isEnglish() ? 'UNPLUGGED!' : 'DESLIGADO!', '#9333ea');
          }
        }
      } else if (activeWin.scene === 'INTERIOR_CORNELIA_CASTLE') {
        // Guardas totalmente parados feitos estatuas no salao aberto
        const guards = [
          { x: 9, y: 4.5, dir: 0 as FacingDir },
          { x: 14, y: 4.5, dir: 0 as FacingDir },
          { x: 9, y: 8.5, dir: 3 as FacingDir },
          { x: 14, y: 8.5, dir: 2 as FacingDir },
        ];
        guards.forEach((g, idx) => {
          const gp = toScreen(g.x, g.y);
          drawTownNPC(ctx, createStaticNPC(`cg_${idx}`, 'Guarda', 'GUARD', g.x, g.y, g.dir, false), gp.sx, gp.sy, 0, false, now);
          if (idx === 0 && Math.sin(now * 0.0022) > 0.3) {
            drawComicBubble(ctx, gp.sx, gp.sy, 'ZZZ', '#475569');
          }
        });

        // Rei andando de um lado para o outro em frente ao trono (x: 9.5..13.5, y: 3.6)
        const kingPhase = (now * 0.00095) % 2;
        const kingX = kingPhase < 1 ? 9.5 + kingPhase * 4.0 : 13.5 - (kingPhase - 1) * 4.0;
        const kingDir: FacingDir = kingPhase < 1 ? 3 : 2;
        const kp = toScreen(kingX, 3.6);
        drawTownNPC(
          ctx,
          createStaticNPC('king_pro', 'Rei', 'NOBLE', kingX, 3.6, kingDir, true),
          kp.sx,
          kp.sy,
          (now * 0.004) % 1,
          false,
          now
        );
        drawComicBubble(
          ctx,
          kp.sx,
          kp.sy,
          Math.floor(now / 1100) % 2 === 0
            ? (isEnglish() ? 'HELP!' : 'SOCORRO!')
            : (isEnglish() ? 'OUTSOURCE!' : 'TERCEIRIZA!'),
          '#dc2626'
        );

        // Conselheiro observando em piso livre
        const chPos = toScreen(7.5, 10.2);
        drawTownNPC(ctx, createStaticNPC('chanc_p', 'Genildo', 'ELDER', 7.5, 10.2, 3, false), chPos.sx, chPos.sy, 0, false, now);
      } else if (activeWin.scene === 'DUNGEON_PRELUDIO_3') {
        // Gargula do Preludio no altar (28.5, 10.5) + monstros patrulhando exclusivamente piso aberto
        const gargPos = toScreen(28.5, 10.5);
        drawMapEnemy(
          ctx,
          { id: 'boss_preludio', name: isEnglish() ? 'Gargoyle' : 'Gárgula', x: 28.5, y: 10.5, emoji: '', type: 'boss_preludio' },
          gargPos.sx,
          gargPos.sy,
          now
        );
        if (Math.sin(now * 0.003) > 0) {
          drawComicBubble(ctx, gargPos.sx, gargPos.sy - 14, isEnglish() ? 'GUIDE ONLY!' : 'SÓ COM GUIA!', '#475569');
        }

        const gX = 15.0 + Math.sin(now * 0.0016) * 2.2;
        const mob1 = toScreen(gX, 10.2);
        drawMapEnemy(ctx, { id: 'pre_gob', name: 'Goblin', x: gX, y: 10.2, emoji: '', type: 'goblin' }, mob1.sx, mob1.sy, now);

        const eX = 17.5 + Math.cos(now * 0.0014) * 2.2;
        const mob2 = toScreen(eX, 11.5);
        drawMapEnemy(ctx, { id: 'pre_esq', name: 'Esqueleto', x: eX, y: 11.5, emoji: '', type: 'esqueleto' }, mob2.sx, mob2.sy, now);
      } else if (activeWin.scene === 'FOREST_PROLOGUE') {
        // Slime assustado foge pela faixa aberta de grama y=18.3 sem encostar em arvores
        if (phaseRef.current === 'CRAWL' || finaleElapsedRef.current < 1300) {
          const fleeX =
            phaseRef.current === 'FINALE'
              ? Math.min(17.5, 9.5 + (finaleElapsedRef.current / 1300) * 7.5)
              : 8.6 + Math.sin(now * 0.0018) * 1.5;
          const sp = toScreen(fleeX, 18.3);
          drawMapEnemy(ctx, { id: 'for_slime', name: 'Slime', x: fleeX, y: 18.3, emoji: '', type: 'slime' }, sp.sx, sp.sy, now);
        }

        // Sequencia dos 4 herois caindo do ceu apos o texto acabar e a tela clarear
        if (phaseRef.current === 'FINALE') {
          const fe = finaleElapsedRef.current;

          HERO_LANDING_TARGETS.forEach((target, idx) => {
            const hero = displayHeroes[idx];
            if (!hero) return;
            const tSinceStart = fe - target.delayMs;
            if (tSinceStart < -350) return;

            const ground = toScreen(target.x, target.y);
            const fallDuration = 540;

            if (tSinceStart < 0) {
              // Sombra pequena surgindo no mato pouco antes da queda
              const preAlpha = Math.max(0, 1 + tSinceStart / 350) * 0.35;
              ctx.fillStyle = `rgba(0, 0, 0, ${preAlpha})`;
              ctx.beginPath();
              ctx.ellipse(ground.sx, ground.sy + 10, 6, 2.5, 0, 0, Math.PI * 2);
              ctx.fill();
              return;
            }

            if (tSinceStart < fallDuration) {
              const p = tSinceStart / fallDuration;
              const dropHeight = (1 - p * p) * 320;
              const shadowScale = 0.35 + p * 0.75;

              ctx.fillStyle = `rgba(0, 0, 0, ${0.22 + p * 0.32})`;
              ctx.beginPath();
              ctx.ellipse(ground.sx, ground.sy + 11, 13 * shadowScale, 5 * shadowScale, 0, 0, Math.PI * 2);
              ctx.fill();

              // Rastro de vento caindo
              ctx.save();
              ctx.strokeStyle = 'rgba(224, 242, 254, 0.72)';
              ctx.lineWidth = 1.6;
              for (let s = -1; s <= 1; s++) {
                ctx.beginPath();
                ctx.moveTo(ground.sx + s * 6, ground.sy - dropHeight - 16);
                ctx.lineTo(ground.sx + s * 6, ground.sy - dropHeight - 44);
                ctx.stroke();
              }
              ctx.restore();

              const spinDir = (Math.floor(tSinceStart / 85) % 4) as FacingDir;
              drawPartyHero(ctx, hero, ground.sx, ground.sy - dropHeight + 10, spinDir, 0.5, true, idx);
            } else {
              // Impacto!
              if (!landedFlagsRef.current[idx]) {
                landedFlagsRef.current[idx] = true;
                shakeRef.current = 5.5;
                soundFX.playAttack();
                for (let k = 0; k < 12; k++) {
                  const ang = (Math.PI * 2 * k) / 12 + Math.random() * 0.3;
                  const spd = 0.04 + Math.random() * 0.05;
                  dustRef.current.push({
                    x: ground.sx,
                    y: ground.sy + 8,
                    vx: Math.cos(ang) * spd,
                    vy: Math.sin(ang) * spd * 0.55 - 0.02,
                    life: 0,
                    maxLife: 480 + Math.random() * 180,
                    color: k % 3 === 0 ? '#86efac' : '#e2e8f0',
                    size: 2.5 + Math.random() * 2,
                  });
                }
              }

              const postT = tSinceStart - fallDuration;
              const bounce = postT < 260 ? Math.sin((postT / 260) * Math.PI) * 13 : 0;
              drawPartyHero(ctx, hero, ground.sx, ground.sy - bounce + 10, 0, 0, false, idx);

              if (postT >= 180) {
                const bubbleText = isEnglish() ? (LANDING_BUBBLES_EN[idx] || target.bubble) : target.bubble;
                drawComicBubble(ctx, ground.sx, ground.sy - bounce, bubbleText, '#dc2626');
              }
            }
          });

          // Particulas de poeira e folhas do impacto
          for (let i = dustRef.current.length - 1; i >= 0; i--) {
            const pt = dustRef.current[i];
            pt.life += dtMs;
            if (pt.life >= pt.maxLife) {
              dustRef.current.splice(i, 1);
              continue;
            }
            pt.x += pt.vx * dtMs;
            pt.y += pt.vy * dtMs;
            const alpha = Math.max(0, 1 - pt.life / pt.maxLife);
            ctx.fillStyle = pt.color;
            ctx.globalAlpha = alpha;
            ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
            ctx.globalAlpha = 1;
          }
        }
      }

      ctx.restore();

      // Overlay levemente escurecido durante o texto e clareando antes dos herois cairem
      let dimAlpha = 0.56;
      if (phaseRef.current === 'FINALE') {
        const brightenProgress = Math.min(1, finaleElapsedRef.current / 820);
        dimAlpha = 0.56 * (1 - brightenProgress);
      }

      if (dimAlpha > 0.005) {
        ctx.fillStyle = `rgba(3, 7, 18, ${dimAlpha.toFixed(3)})`;
        ctx.fillRect(0, 0, cw, ch);
      }

      // Crossfade suave nas trocas de cena durante a descida do texto
      if (phaseRef.current === 'CRAWL') {
        const distStart = prog - activeWin.start;
        const distEnd = activeWin.end - prog;
        let cutFade = 0;
        if (activeWin.start > 0 && distStart < 0.015) {
          cutFade = 1 - distStart / 0.015;
        } else if (activeWin.end < 1 && distEnd < 0.015) {
          cutFade = 1 - distEnd / 0.015;
        }
        if (cutFade > 0.01) {
          ctx.fillStyle = `rgba(2, 4, 16, ${(cutFade * 0.72).toFixed(3)})`;
          ctx.fillRect(0, 0, cw, ch);
        }
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [displayHeroes, textures]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 bg-slate-950 text-white font-mono select-none overflow-hidden"
    >
      <canvas ref={canvasRef} className="block w-full h-full" />

      {/* Texto limpo subindo lentamente de baixo para cima sobre a tela levemente escurecida */}
      {phase === 'CRAWL' && (
        <div
          ref={crawlViewportRef}
          className="pointer-events-none absolute inset-x-0 top-6 bottom-6 overflow-hidden flex justify-center px-5 sm:px-12"
          style={{
            maskImage: 'linear-gradient(to bottom, transparent 0%, black 14%, black 86%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 14%, black 86%, transparent 100%)',
          }}
        >
          <div
            ref={crawlColumnRef}
            style={{ transform: 'translate3d(0, 100vh, 0)' }}
            className="w-full max-w-4xl h-fit self-start flex flex-col gap-20 sm:gap-28 text-center will-change-transform"
          >
            {STORY_BEATS.map((beat) => (
              <p
                key={beat.id}
                className="mx-auto max-w-4xl text-2xl sm:text-3xl md:text-4xl text-slate-50 leading-relaxed tracking-wide [text-shadow:0_2px_0_#000,0_-1px_0_#000,2px_0_0_#000,-2px_0_0_#000,0_4px_14px_rgba(0,0,0,1)]"
              >
                {en ? (STORY_BEATS_EN[beat.id]?.text || beat.text) : beat.text}
              </p>
            ))}
          </div>
        </div>
      )}

      {/* Fade final suave apos os 4 herois cairem na floresta */}
      {finaleFadeOut > 0 && (
        <div
          className="pointer-events-none absolute inset-0 bg-black"
          style={{ opacity: finaleFadeOut }}
        />
      )}
    </div>
  );
};
