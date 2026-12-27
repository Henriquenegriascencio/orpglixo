import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Hero, MapId, MapTile, NPCSpriteType } from '../types';
import { MAPS, TILE_SIZE } from '../constants';
import { getTownBuildingAt } from '../data/townData';
import { ExplorationTextures, generateTextures } from '../utils/textures';
import { drawOverworldTile } from '../utils/overworldTerrain';
import { DynamicNPC, FacingDir, drawTownNPC } from './Exploration';
import { soundFX } from '../utils/audio';
import { formatSaveTime } from '../utils/saveSystem';
import { useDeviceMode } from '../context/DeviceModeContext';
import { useLanguage } from '../utils/languageSettings';

export interface CreditsScreenProps {
  party: Hero[];
  activeSlotId: number;
  playTimeSeconds: number;
  totalSteps: number;
  gold: number;
  onSaveAndExploreEmpty: () => void;
  onNewGamePlus: () => void;
  onSaveAndExitToTitle: () => void;
}

interface CreditEntry {
  role: string;
  credit: string;
  note?: string;
}

const UNSERIOUS_CREDITS: CreditEntry[] = [
  {
    role: 'CRIAÇÃO E IDEIAS GENIAIS',
    credit: 'BOP',
    note: 'Deu todas as ideias mas fez literalmente zero linhas de código',
  },
  {
    role: 'MOTOR DO JOGO E ARQUITETURA',
    credit: 'Google Gemini Hydrogen',
    note: 'Carregou o projeto inteiro nas costas enquanto BOP assistia',
  },
  {
    role: 'SISTEMA DE COMBATE TÁTICO',
    credit: 'Google Gemini Hydrogen',
    note: 'Calculou dano, magia, turnos e animações sem pedir férias',
  },
  {
    role: 'ROTEIRO E DIÁLOGOS NADA SÉRIOS',
    credit: 'Google Gemini Pro e Google Gemini Flash',
    note: 'Escreveram as piadas enquanto BOP dizia faz ficar mais engraçado',
  },
  {
    role: 'PIXEL ART E TEXTURAS 16-BIT',
    credit: 'Google Gemini Hydrogen e Google Gemini Pro',
    note: 'Pintaram cada pixel na mão via código sem nem usar pincel',
  },
  {
    role: 'CORREÇÃO DE TEXTURAS EMBARALHADAS',
    credit: 'Google Gemini Hydrogen',
    note: 'Depois de BOP reclamar que tudo parecia bloqueado e feio',
  },
  {
    role: 'FONTE FINAL FANTASY 3/6 COM ACENTOS',
    credit: 'BOP e Google Gemini Hydrogen',
    note: 'Bop finalmente achou uma fonte competente e foi dormir mas quem colocou foi o hydrogen',
  },
  {
    role: 'CONTROLE DE QUALIDADE E BUG DE WEBSOCKET',
    credit: 'BOP - Print da Tela e Google Gemini Flash',
    note: 'BOP mandou o print do erro e foi tomar água',
  },
  {
    role: 'DESIGN DE MAPAS E MASMORRAS',
    credit: 'Google Gemini Pro e Google Gemini Hydrogen',
    note: 'Construíram seis dungeons inteiras incluindo uma ponte impossível de barco',
  },
  {
    role: 'NERF EMERGENCIAL DA ÁGUA E DO VENTO',
    credit: 'Google Gemini Flash',
    note: 'Pedido urgente de BOP após sofrer nos chefes',
  },
  {
    role: 'DISCURSO DO VILÃO AOS 45 DO SEGUNDO TEMPO',
    credit: 'Google Gemini Pro',
    note: 'Nenhum chefe final explica o plano com bom senso aqui',
  },
  {
    role: 'OTIMIZAÇÃO SILENCIOSA EM SEGUNDO PLANO',
    credit: 'Google Gemini Lite',
    note: 'Trabalhou duro nas sombras e quase nunca recebe aplausos',
  },
  {
    role: 'DIREÇÃO MUSICAL E ÁUDIO RETRÔ',
    credit: 'Google Gemini Flash e Google Gemini Lite',
    note: 'Trilha 16-bit SNES e fanfarra de vitória',
  },
  {
    role: 'LIDERANÇA E SUPERVISÃO MORAL',
    credit: 'BOP',
    note: 'Contribuição real em código: 0%. Contribuição em palpites: 100%',
  },
  {
    role: 'DESIGN DOS MENUS CLÁSSICOS',
    credit: 'Google Gemini Pro',
    note: 'Janelas azuis com luvinha branca inspiradas em 1994',
  },
  {
    role: 'ELIMINAÇÃO DO SUB-CHEFE DO CAOS',
    credit: 'Google Gemini Flash',
    note: 'Apagado da história porque Chaos não precisava de babá',
  },
  {
    role: 'ENGENHARIA DUVIDOSA DA DUNGEON DO CAOS',
    credit: 'Empreiteira Sombria de Eldoria',
    note: 'Economizou num único pilar de sustentação e deu no que deu',
  },
  {
    role: 'SUPORTE TÉCNICO E COMPILAÇÃO INFINITA',
    credit: 'Google Gemini Hydrogen, Pro, Flash e Lite',
    note: 'A família Gemini inteira trabalhando em turno dobrado',
  },
  {
    role: 'AGRADECIMENTO ESPECIAL A VOCÊ',
    credit: 'JOGADOR DE ELDORIA',
    note: 'Obrigado por chegar até o fim dessa aventura maluca!',
  },
  {
    role: 'STATUS FINAL DA CAMPANHA',
    credit: 'WIN CONDITION ATINGIDA - ELDORIA EM PAZ',
    note: 'Agora veja como cada região ficou depois da derrota de Chaos!',
  },
];

const UNSERIOUS_CREDITS_EN: CreditEntry[] = [
  {
    role: 'CREATION AND GENIUS IDEAS',
    credit: 'BOP',
    note: 'Supplied every idea while writing literally zero lines of code',
  },
  {
    role: 'GAME ENGINE AND ARCHITECTURE',
    credit: 'Google Gemini Hydrogen',
    note: 'Carried the entire project on its back while BOP watched',
  },
  {
    role: 'TACTICAL COMBAT SYSTEM',
    credit: 'Google Gemini Hydrogen',
    note: 'Crunched damage, spells, turns, and animations without asking for PTO',
  },
  {
    role: 'UNSERIOUS SCRIPT AND DIALOGUE',
    credit: 'Google Gemini Pro and Google Gemini Flash',
    note: 'Wrote all the jokes while BOP kept saying make it funnier',
  },
  {
    role: 'PIXEL ART AND 16-BIT TEXTURES',
    credit: 'Google Gemini Hydrogen and Google Gemini Pro',
    note: 'Hand-painted every pixel in code without touching a brush',
  },
  {
    role: 'FIXING SCRAMBLED TEXTURES',
    credit: 'Google Gemini Hydrogen',
    note: 'Right after BOP complained everything looked chunky and ugly',
  },
  {
    role: 'FINAL FANTASY 3/6 PIXEL FONT',
    credit: 'BOP and Google Gemini Hydrogen',
    note: 'BOP finally found a decent font then went to sleep while Hydrogen wired it up',
  },
  {
    role: 'QA AND WEBSOCKET BUG REPORTS',
    credit: 'BOP - Screenshot and Google Gemini Flash',
    note: 'BOP sent a screenshot of the error and went to grab water',
  },
  {
    role: 'MAP AND DUNGEON DESIGN',
    credit: 'Google Gemini Pro and Google Gemini Hydrogen',
    note: 'Built six full dungeons plus a boat path straight through solid mountains',
  },
  {
    role: 'EMERGENCY WATER AND WIND NERF',
    credit: 'Google Gemini Flash',
    note: 'Urgent request from BOP after getting cooked by the bosses',
  },
  {
    role: 'STOPPAGE-TIME VILLAIN MONOLOGUE',
    credit: 'Google Gemini Pro',
    note: 'No final boss here explains their plan using common sense',
  },
  {
    role: 'SILENT BACKGROUND OPTIMIZATION',
    credit: 'Google Gemini Lite',
    note: 'Worked hard in the shadows and barely gets applause',
  },
  {
    role: 'MUSIC DIRECTION AND RETRO AUDIO',
    credit: 'Google Gemini Flash and Google Gemini Lite',
    note: '16-bit SNES vibes and victory fanfare',
  },
  {
    role: 'LEADERSHIP AND MORAL SUPERVISION',
    credit: 'BOP',
    note: 'Actual code written: 0 percent. Hot takes delivered: 100 percent',
  },
  {
    role: 'CLASSIC MENU DESIGN',
    credit: 'Google Gemini Pro',
    note: 'Blue windows and white glove cursor straight out of 1994',
  },
  {
    role: 'REMOVAL OF CHAOS MINI-BOSS',
    credit: 'Google Gemini Flash',
    note: 'Deleted from history because Chaos did not need a babysitter',
  },
  {
    role: 'QUESTIONABLE CHAOS DUNGEON ENGINEERING',
    credit: 'Eldoria Shady Contractors LLC',
    note: 'Cheaped out on one support pillar and the whole place came down',
  },
  {
    role: 'TECH SUPPORT AND ENDLESS COMPILING',
    credit: 'Google Gemini Hydrogen, Pro, Flash, and Lite',
    note: 'The entire Gemini family pulling double shifts',
  },
  {
    role: 'SPECIAL THANKS TO YOU',
    credit: 'PLAYER OF ELDORIA',
    note: 'Thanks for sticking through this unhinged adventure to the very end!',
  },
  {
    role: 'FINAL CAMPAIGN STATUS',
    credit: 'WIN CONDITION REACHED - ELDORIA AT PEACE',
    note: 'Now watch how every region turned out after Chaos fell!',
  },
];

const OFFICIAL_CREDITS: CreditEntry[] = [
  {
    role: 'TRILHA SONORA PRINCIPAL - FINAL FANTASY VI',
    credit: 'Nobuo Uematsu - Square Enix',
    note: 'Terras Theme, Lockes Theme, Kids Run Through the City, The Mines of Narshe, The Gestahl Empire, From That Day On, Catastrophe, Dark World, Metamorphosis, Battle, The Decisive Battle, Kefkas Tower, Dancing Mad, Searching for Friends, Balance Is Restored e Victory Fanfare',
  },
  {
    role: 'ARRANJOS E TRILHA DE PROLOGO',
    credit: 'Final Fantasy VI Pixel Remaster e TubePull',
    note: 'Versoes orquestradas modernas, tema classico de 16 bits e trilha de abertura',
  },
  {
    role: 'EFEITOS SONOROS E AUDIOS CLASSICOS',
    credit: 'Square Enix - Final Fantasy VI SFX',
    note: 'Sons de cursor, confirmacao, cancelamento, porta, salvamento, golpes, magias, invocacoes, cura, derrota e vitoria',
  },
  {
    role: 'SOM DE CONQUISTA',
    credit: 'Microsoft - Xbox 360',
    note: 'Efeito sonoro classico de desbloqueio de conquistas',
  },
  {
    role: 'TIPOGRAFIA PIXELADA',
    credit: 'Final Fantasy 3 e 6 Pixel Font',
    note: 'Fonte retro inspirada na era 16 bits do SNES',
  },
  {
    role: 'INSPIRACAO PRINCIPAL DE HISTORIA E MUNDO',
    credit: 'Final Fantasy I e Final Fantasy VI - Square Enix',
    note: 'Quatro cristais e masmorras elementais, Chaos, reinos de Cornelia, Pravoca e Gaia, janelas azuis com cursor de luva branca e classes classicas',
  },
  {
    role: 'INSPIRACAO DE COMBATE TATICO E EXPLORACAO',
    credit: 'Final Fantasy Tactics, Chrono Trigger e Dragon Quest',
    note: 'Grade tatica por turnos, camera 3D em batalha, sprites chibi em 8 direcoes e mapa mundi classico',
  },
  {
    role: 'DESIGN DE PODERES, MAGIAS E CLASSES',
    credit: 'Tradicao JRPG 16-Bit - Square Enix',
    note: 'Guerreiro, Ladrao, Monge, Mago Branco, Mago Negro, Mago Vermelho, promocoes de classe, magias de Fogo, Gelo, Trovao, Terra, Luz, Veneno, Cura e debuffs taticos',
  },
  {
    role: 'CRIACAO, CONCEITO E DIRECAO',
    credit: 'BOP',
    note: 'Visao geral, universo, humor, direcao criativa e decisoes de design do jogo',
  },
  {
    role: 'TECNOLOGIAS E DESENVOLVIMENTO',
    credit: 'React, TypeScript, Vite, Tailwind CSS e Three.js',
    note: 'Construido com renderizacao Canvas 2D, efeitos 3D e Web Audio',
  },
  {
    role: 'SUPORTE DE CONTROLES E ACESSIBILIDADE',
    credit: 'Teclado, Mouse, Toque, Gamepad e Controle de TV',
    note: 'Compativel com controles de Xbox, PlayStation, Switch, genericos e controles remotos de Smart TV',
  },
];

const OFFICIAL_CREDITS_EN: CreditEntry[] = [
  {
    role: 'MAIN SOUNDTRACK - FINAL FANTASY VI',
    credit: 'Nobuo Uematsu - Square Enix',
    note: 'Terras Theme, Lockes Theme, Kids Run Through the City, The Mines of Narshe, The Gestahl Empire, From That Day On, Catastrophe, Dark World, Metamorphosis, Battle, The Decisive Battle, Kefkas Tower, Dancing Mad, Searching for Friends, Balance Is Restored and Victory Fanfare',
  },
  {
    role: 'ARRANGEMENTS AND PROLOGUE TRACK',
    credit: 'Final Fantasy VI Pixel Remaster and TubePull',
    note: 'Modern orchestral arrangements, classic 16-bit soundtrack, and prologue theme',
  },
  {
    role: 'CLASSIC SOUND EFFECTS AND AUDIO',
    credit: 'Square Enix - Final Fantasy VI SFX',
    note: 'Cursor, select, cancel, door, save chime, strikes, spells, summons, healing, defeat, and victory audio',
  },
  {
    role: 'ACHIEVEMENT SOUND',
    credit: 'Microsoft - Xbox 360',
    note: 'Classic achievement unlock sound effect',
  },
  {
    role: 'PIXEL TYPOGRAPHY',
    credit: 'Final Fantasy 3 and 6 Pixel Font',
    note: 'Retro font inspired by the 16-bit SNES era',
  },
  {
    role: 'MAIN STORY AND WORLD INSPIRATION',
    credit: 'Final Fantasy I and Final Fantasy VI - Square Enix',
    note: 'Four elemental crystals and dungeons, Chaos, Cornelia, Pravoca and Gaia, classic blue windows, white glove cursor, and iconic jobs',
  },
  {
    role: 'TACTICAL COMBAT AND EXPLORATION INSPIRATION',
    credit: 'Final Fantasy Tactics, Chrono Trigger and Dragon Quest',
    note: 'Turn-based tactical grid, 3D battle camera, 8-direction chibi sprites, and classic overworld exploration',
  },
  {
    role: 'POWERS, MAGIC AND CLASS DESIGN',
    credit: '16-Bit JRPG Tradition - Square Enix',
    note: 'Warrior, Thief, Monk, White Mage, Black Mage, Red Mage, class promotions, Fire, Ice, Lightning, Earth, Holy, Poison, Cure, and tactical debuffs',
  },
  {
    role: 'CREATION, CONCEPT AND DIRECTION',
    credit: 'BOP',
    note: 'Overall vision, world ideas, humor, creative direction, and game design decisions',
  },
  {
    role: 'TECHNOLOGY AND DEVELOPMENT',
    credit: 'React, TypeScript, Vite, Tailwind CSS and Three.js',
    note: 'Built with Canvas 2D rendering, 3D battle visuals, and Web Audio',
  },
  {
    role: 'CONTROL SUPPORT AND ACCESSIBILITY',
    credit: 'Keyboard, Mouse, Touch, Gamepad and TV Remote',
    note: 'Compatible with Xbox, PlayStation, Switch, generic controllers, and Smart TV remotes',
  },
];

type PeaceSceneId =
  | 'CORNELIA_HAPPY'
  | 'PRAVOCA_HAPPY'
  | 'GAIA_HAPPY'
  | 'MONSTERS_DISPOSSESSED'
  | 'PRELUDIO_HABITED'
  | 'DESAFIO_HABITED'
  | 'ELEMENTALS_HABITED'
  | 'CHAOS_DEMOLISHED';

interface PeaceRegionBeat {
  id: PeaceSceneId;
  category: string;
  regionName: string;
  caption: string;
  mapId: MapId;
  start: number;
  end: number;
}

const PEACE_REGIONS: PeaceRegionBeat[] = [
  {
    id: 'CORNELIA_HAPPY',
    category: 'CIDADES FELIZES',
    regionName: 'REINO DE CORNÉLIA',
    caption: 'A praça da fonte virou festa diária! O Rei liberou feriado eterno e ninguém mais cobra imposto de ponte.',
    mapId: 'TOWN_CORNELIA',
    start: 0.0,
    end: 0.125,
  },
  {
    id: 'PRAVOCA_HAPPY',
    category: 'CIDADES FELIZES',
    regionName: 'PORTO DE PRAVOCA',
    caption: 'Os marinheiros e mineradores descansam em paz nos canais. Até os barcos agora fazem passeio turístico!',
    mapId: 'TOWN_PRAVOCA',
    start: 0.125,
    end: 0.25,
  },
  {
    id: 'GAIA_HAPPY',
    category: 'CIDADES FELIZES',
    regionName: 'VILA SAGRADA DE GAIA',
    caption: 'Os lagos celestiais voltaram a brilhar e os sábios finalmente tiraram férias sem fim do mundo marcado.',
    mapId: 'TOWN_GAIA',
    start: 0.25,
    end: 0.375,
  },
  {
    id: 'MONSTERS_DISPOSSESSED',
    category: 'MONSTROS DESPOSSUÍDOS',
    regionName: 'PLANÍCIES E FLORESTA',
    caption: 'Sem a influência de Chaos, os monstros foram despossuídos! Slimes, lobos e goblins agora convivem em paz.',
    mapId: 'OVERWORLD',
    start: 0.375,
    end: 0.52,
  },
  {
    id: 'PRELUDIO_HABITED',
    category: 'DUNGEONS HABITADAS',
    regionName: 'CAVERNA DO PRELÚDIO',
    caption: 'A antiga caverna ganhou iluminação e moradias! Esqueletos aposentados agora trabalham como guias locais.',
    mapId: 'DUNGEON_PRELUDIO_1',
    start: 0.52,
    end: 0.64,
  },
  {
    id: 'DESAFIO_HABITED',
    category: 'DUNGEONS HABITADAS',
    regionName: 'COLISEU DOS DESAFIOS',
    caption: 'As armadilhas foram desativadas e a arena virou feira de artes, música e lazer para as famílias.',
    mapId: 'DUNGEON_DESAFIO_1',
    start: 0.64,
    end: 0.76,
  },
  {
    id: 'ELEMENTALS_HABITED',
    category: 'DUNGEONS HABITADAS',
    regionName: 'SANTUÁRIOS ELEMENTAIS',
    caption: 'Terra, Fogo, Água e Ar agora são parques naturais habitados, com churrasco vulcânico e golens jardineiros!',
    mapId: 'DUNGEON_TERRA_1',
    start: 0.76,
    end: 0.875,
  },
  {
    id: 'CHAOS_DEMOLISHED',
    category: 'ESTRUTURA INTERDITADA',
    regionName: 'DUNGEON DO CAOS',
    caption: 'E por fim, a dungeon do Caos foi demolida por causa de um apoio mal feito na estrutura da dungeon!',
    mapId: 'DUNGEON_FINAL_5',
    start: 0.875,
    end: 1.0,
  },
];

interface RubbleParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
}

function createStaticNPC(
  id: string,
  name: string,
  spriteType: NPCSpriteType,
  x: number,
  y: number,
  facingDir: FacingDir,
  isMoving: boolean
): DynamicNPC {
  return {
    id,
    name,
    role: 'Aldeão',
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
    moveDuration: 0,
    nextActionTime: 0,
    patrolDir: 1,
    minX: x,
    maxX: x,
    minY: y,
    maxY: y,
    patrolRange: 0,
  };
}

function drawSpeechTag(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  text: string,
  borderCol: string = '#facc15'
) {
  ctx.save();
  ctx.font = 'bold 8px monospace';
  const w = Math.max(24, ctx.measureText(text).width + 10);
  const bx = Math.round(sx - w / 2);
  const by = Math.round(sy - 33);
  ctx.fillStyle = '#05081d';
  ctx.fillRect(bx, by, w, 13);
  ctx.strokeStyle = borderCol;
  ctx.lineWidth = 1;
  ctx.strokeRect(bx + 0.5, by + 0.5, w - 1, 12);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, sx, by + 7);
  ctx.restore();
}

function drawPixelHeart(ctx: CanvasRenderingContext2D, sx: number, sy: number, color: string = '#f43f5e') {
  ctx.save();
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(sx - 3), Math.round(sy - 2), 2, 2);
  ctx.fillRect(Math.round(sx + 1), Math.round(sy - 2), 2, 2);
  ctx.fillRect(Math.round(sx - 4), Math.round(sy), 8, 2);
  ctx.fillRect(Math.round(sx - 3), Math.round(sy + 2), 6, 2);
  ctx.fillRect(Math.round(sx - 1), Math.round(sy + 4), 2, 1);
  ctx.restore();
}

function drawPixelMusicNote(ctx: CanvasRenderingContext2D, sx: number, sy: number, color: string = '#facc15') {
  ctx.save();
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(sx), Math.round(sy - 5), 2, 7);
  ctx.fillRect(Math.round(sx + 2), Math.round(sy - 5), 3, 2);
  ctx.fillRect(Math.round(sx - 2), Math.round(sy + 1), 3, 3);
  ctx.restore();
}

// Peaceful 16-bit pixel monsters (zero emojis)
function drawPeacefulSlime(ctx: CanvasRenderingContext2D, sx: number, sy: number, timestamp: number) {
  const bounce = Math.abs(Math.sin(timestamp * 0.005)) * 4;
  const x = Math.round(sx);
  const y = Math.round(sy - bounce);
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.beginPath();
  ctx.ellipse(x, sy + 9, 10, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#090d16';
  ctx.fillRect(x - 10, y - 7, 20, 16);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(x - 9, y - 6, 18, 14);
  ctx.fillStyle = '#7dd3fc';
  ctx.fillRect(x - 6, y - 5, 10, 4);
  // Happy curved eyes & flower on top
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(x - 5, y - 1, 2, 2);
  ctx.fillRect(x + 3, y - 1, 2, 2);
  ctx.fillRect(x - 2, y + 2, 4, 1);
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(x - 1, y - 10, 2, 4);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x - 2, y - 12, 4, 3);
  ctx.restore();
}

function drawPeacefulWolf(ctx: CanvasRenderingContext2D, sx: number, sy: number, timestamp: number) {
  const wag = Math.sin(timestamp * 0.01) * 2;
  const x = Math.round(sx);
  const y = Math.round(sy + 2);
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.38)';
  ctx.beginPath();
  ctx.ellipse(x, sy + 9, 12, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#090d16';
  ctx.fillRect(x - 11, y - 6, 22, 13);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(x - 10, y - 5, 18, 11);
  // Ears
  ctx.fillStyle = '#64748b';
  ctx.fillRect(x - 9, y - 9, 3, 4);
  ctx.fillRect(x - 4, y - 9, 3, 4);
  // Tail wagging
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(x + 8, Math.round(y - 4 + wag), 4, 4);
  // Peaceful closed eyes
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(x - 8, y - 2, 3, 1);
  ctx.fillRect(x - 3, y - 2, 3, 1);
  ctx.restore();
}

function drawPeacefulGoblin(ctx: CanvasRenderingContext2D, sx: number, sy: number, timestamp: number) {
  const sweep = Math.sin(timestamp * 0.006) * 2.5;
  const x = Math.round(sx);
  const y = Math.round(sy);
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(x, sy + 11, 10, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  // Goblin body + straw hat
  ctx.fillStyle = '#090d16';
  ctx.fillRect(x - 7, y - 10, 14, 21);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(x - 5, y - 1, 10, 11);
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(x - 5, y - 9, 10, 8);
  // Pointy ears
  ctx.fillRect(x - 9, y - 7, 4, 3);
  ctx.fillRect(x + 5, y - 7, 4, 3);
  // Straw hat
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x - 8, y - 12, 16, 3);
  ctx.fillRect(x - 5, y - 15, 10, 3);
  // Little broom in hand
  ctx.fillStyle = '#b45309';
  ctx.fillRect(Math.round(x + 6 + sweep), y - 5, 2, 14);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(Math.round(x + 4 + sweep), y + 7, 6, 4);
  ctx.restore();
}

function drawPeacefulSkeletonGuide(ctx: CanvasRenderingContext2D, sx: number, sy: number, timestamp: number) {
  const bob = Math.sin(timestamp * 0.004) * 1.2;
  const x = Math.round(sx);
  const y = Math.round(sy + bob);
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(x, sy + 11, 9, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#090d16';
  ctx.fillRect(x - 7, y - 12, 14, 22);
  // Friendly blue guide vest
  ctx.fillStyle = '#2563eb';
  ctx.fillRect(x - 5, y - 2, 10, 11);
  // Skull
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(x - 5, y - 11, 10, 9);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(x - 3, y - 8, 2, 2);
  ctx.fillRect(x + 1, y - 8, 2, 2);
  ctx.fillRect(x - 2, y - 4, 4, 1);
  // Guide cap
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x - 5, y - 13, 10, 2);
  ctx.restore();
}

function drawPeacefulGolem(ctx: CanvasRenderingContext2D, sx: number, sy: number, timestamp: number) {
  const breathe = Math.sin(timestamp * 0.003) * 1;
  const x = Math.round(sx);
  const y = Math.round(sy + breathe);
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(x, sy + 12, 14, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#090d16';
  ctx.fillRect(x - 11, y - 14, 22, 26);
  ctx.fillStyle = '#78716c';
  ctx.fillRect(x - 10, y - 13, 20, 24);
  ctx.fillStyle = '#a8a29e';
  ctx.fillRect(x - 8, y - 11, 16, 10);
  // Happy glowing green eyes
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(x - 5, y - 7, 3, 2);
  ctx.fillRect(x + 2, y - 7, 3, 2);
  // Sprout & flower on stone head
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(x - 1, y - 18, 2, 5);
  ctx.fillStyle = '#fb7185';
  ctx.fillRect(x - 3, y - 20, 6, 3);
  ctx.restore();
}

function drawPeacefulCampTable(ctx: CanvasRenderingContext2D, sx: number, sy: number) {
  const x = Math.round(sx);
  const y = Math.round(sy);
  ctx.save();
  ctx.fillStyle = '#090d16';
  ctx.fillRect(x - 14, y - 4, 28, 12);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(x - 13, y - 3, 26, 9);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(x - 11, y - 2, 22, 5);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(x - 7, y - 3, 4, 3);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(x + 3, y - 3, 4, 3);
  ctx.restore();
}

function renderPeaceMapRegion(
  ctx: CanvasRenderingContext2D,
  mapId: MapId,
  textures: ExplorationTextures,
  cameraX: number,
  cameraY: number,
  viewW: number,
  viewH: number,
  timestamp: number,
  chaosCollapseProgress: number
) {
  const currentMap = MAPS[mapId];
  if (!currentMap || currentMap.length === 0) return;

  const isTownMap = mapId.startsWith('TOWN_');
  const dungeonTheme = mapId.startsWith('DUNGEON_PRELUDIO')
    ? 'PRELUDIO'
    : mapId.startsWith('DUNGEON_DESAFIO')
    ? 'DESAFIO'
    : mapId.startsWith('DUNGEON_TERRA')
    ? 'TERRA'
    : mapId.startsWith('DUNGEON_FOGO')
    ? 'FOGO'
    : mapId.startsWith('DUNGEON_FINAL')
    ? 'FINAL'
    : null;

  const startX = Math.floor(cameraX);
  const startY = Math.floor(cameraY);
  const offsetX = (cameraX - startX) * TILE_SIZE;
  const offsetY = (cameraY - startY) * TILE_SIZE;

  const waterFrame = textures.waterFrames[Math.floor((timestamp / 110) % textures.waterFrames.length)] || textures.water;
  const voidFrame = textures.voidFrames?.[Math.floor((timestamp / 260) % textures.voidFrames.length)] || textures.voidFloor;
  const preludioTorchFrames = textures.wallPreludioTorchFrames || [textures.wallPreludioTorch || textures.wallPreludio];
  const preludioTorchIdx = Math.floor(timestamp / 140);

  for (let y = -1; y <= viewH + 2; y++) {
    for (let x = -1; x <= viewW + 2; x++) {
      const mapX = startX + x;
      const mapY = startY + y;

      let tile: string | MapTile = mapId.startsWith('DUNGEON_FINAL') ? '~' : 'M';
      if (mapY >= 0 && mapY < currentMap.length && mapX >= 0 && mapX < currentMap[0].length) {
        tile = currentMap[mapY][mapX];
      }

      const drawX = x * TILE_SIZE - offsetX;
      const drawY = y * TILE_SIZE - offsetY;

      if (mapId === 'OVERWORLD') {
        let specialOverlay: HTMLCanvasElement | undefined;
        if (tile === 'B') specialOverlay = textures.bridgeH;
        else if (tile === 'C') specialOverlay = textures.town;
        else if (tile === '0') specialOverlay = textures.dungeonPreludio;
        drawOverworldTile(ctx, currentMap, mapX, mapY, drawX, drawY, TILE_SIZE, timestamp, waterFrame, specialOverlay);
        continue;
      }

      let baseFloor = textures.grass;
      if (isTownMap) {
        baseFloor = mapId === 'TOWN_PRAVOCA'
          ? (textures.cobblePravoca || textures.cobble)
          : mapId === 'TOWN_GAIA'
          ? (textures.cobbleGaia || textures.cobble)
          : textures.cobble;
      } else if (dungeonTheme === 'PRELUDIO') {
        baseFloor = textures.floorPreludio;
      } else if (dungeonTheme === 'DESAFIO') {
        baseFloor = textures.floorDesafio;
      } else if (dungeonTheme === 'TERRA') {
        baseFloor = textures.floorTerra;
      } else if (dungeonTheme === 'FOGO') {
        baseFloor = textures.floorFogo;
      } else if (dungeonTheme === 'FINAL') {
        baseFloor = textures.floorFinal;
      }

      let texture: HTMLCanvasElement | undefined = baseFloor;
      let drawFloorUnderneath = false;
      let customUnderlay: HTMLCanvasElement | null = null;
      let custom2x2FountainQuad: { frame: HTMLCanvasElement; sx: number; sy: number } | null = null;

      if (isTownMap) {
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
            }
          } else {
            texture = waterFrame;
          }
        } else if (tile === 'M' || tile === 'W') {
          const isWallLeft = mapX > 0 && (currentMap[mapY]?.[mapX - 1] === 'M' || currentMap[mapY]?.[mapX - 1] === 'W');
          const isWallRight = mapX < currentMap[0].length - 1 && (currentMap[mapY]?.[mapX + 1] === 'M' || currentMap[mapY]?.[mapX + 1] === 'W');
          const isInner = mapX > 0 && mapX < currentMap[0].length - 1 && mapY > 0 && mapY < currentMap.length - 1;
          if (isInner && !isWallLeft && !isWallRight) {
            drawFloorUnderneath = true;
            texture = mapId === 'TOWN_PRAVOCA'
              ? (textures.townPillarPravoca || textures.wallStone)
              : mapId === 'TOWN_GAIA'
              ? (textures.townPillarGaia || textures.wallStone)
              : (textures.townPillarCornelia || textures.wallStone);
          } else {
            texture = mapId === 'TOWN_PRAVOCA'
              ? (textures.townWallPravoca || textures.wallStone)
              : mapId === 'TOWN_GAIA'
              ? (textures.townWallGaia || textures.wallStone)
              : textures.wallStone;
          }
        } else if (tile === 'G') {
          texture = mapId === 'TOWN_GAIA' ? (textures.flowerbedGaia || textures.flowerbed) : textures.flowerbed;
        } else if (tile === 'L') {
          drawFloorUnderneath = true;
          texture = textures.lantern;
        } else if (tile === 'T') {
          drawFloorUnderneath = true;
          texture = mapId === 'TOWN_GAIA' ? (textures.townTreeGaia || textures.forest) : (textures.townTree || textures.forest);
        } else if (tile === 'B') {
          customUnderlay = waterFrame;
          const isWaterLeft = mapX > 0 && currentMap[mapY]?.[mapX - 1] === '~';
          const isWaterRight = mapX < currentMap[0].length - 1 && currentMap[mapY]?.[mapX + 1] === '~';
          const isV = isWaterLeft || isWaterRight;
          texture = isV ? (textures.townBridgeV || textures.bridgeV) : (textures.townBridgeH || textures.bridgeH);
        } else if (tile === 'H' || tile === 'P' || tile === 'E' || tile === 'I') {
          drawFloorUnderneath = true;
          const bldg = getTownBuildingAt(mapId, mapX, mapY);
          if (bldg) {
            const isTop = mapY === bldg.minY;
            const isBottom = mapY === bldg.maxY;
            const isLeft = mapX === bldg.minX;
            const isRight = mapX === bldg.maxX;
            const isDoor = mapX === bldg.doorstepX && isBottom;
            if (tile === 'H') {
              if (bldg.type === 'CASTLE') {
                texture = isTop
                  ? (isLeft ? textures.castleRoofL : isRight ? textures.castleRoofR : textures.castleRoofM)
                  : (isDoor ? textures.castleDoor : isLeft ? textures.castleWallL : isRight ? textures.castleWallR : textures.castleWallM);
              } else {
                texture = isTop
                  ? (isLeft ? textures.houseRoofL : isRight ? textures.houseRoofR : textures.houseRoofM)
                  : (isDoor ? textures.houseDoor : isLeft ? textures.houseWallL : isRight ? textures.houseWallR : textures.houseWallM);
              }
            } else if (tile === 'P') {
              texture = isTop
                ? (isLeft ? textures.shopRoofL : isRight ? textures.shopRoofR : textures.shopRoofM)
                : (isDoor ? textures.shopDoor : isLeft ? textures.shopWallL : isRight ? textures.shopWallR : textures.shopWallM);
            } else if (tile === 'E') {
              texture = isTop
                ? (isLeft ? textures.forgeRoofL : isRight ? textures.forgeRoofR : textures.forgeRoofM)
                : (isDoor ? textures.forgeDoor : isLeft ? textures.forgeWallL : isRight ? textures.forgeWallR : textures.forgeWallM);
            } else if (tile === 'I') {
              texture = isTop
                ? (isLeft ? textures.innRoofL : isRight ? textures.innRoofR : textures.innRoofM)
                : (isDoor ? textures.innDoor : isLeft ? textures.innWallL : isRight ? textures.innWallR : textures.innWallM);
            }
          }
        }
      } else if (dungeonTheme) {
        if (tile === 'M' || tile === 'W') {
          const belowTile = mapY < currentMap.length - 1 ? currentMap[mapY + 1]?.[mapX] : undefined;
          const hasFloorBelow = belowTile === '.' || belowTile === 'D' || belowTile === '<' || belowTile === '>';
          if (dungeonTheme === 'PRELUDIO') {
            if (tile === 'W') texture = textures.pillarPreludio || textures.wallPreludio;
            else if (hasFloorBelow && mapX % 4 === 2) texture = preludioTorchFrames[(preludioTorchIdx + mapX) % preludioTorchFrames.length];
            else texture = textures.wallPreludio;
          } else if (dungeonTheme === 'DESAFIO') {
            texture = (tile === 'M' || (hasFloorBelow && mapX % 5 === 2))
              ? (textures.wallDesafioBanner || textures.wallDesafio)
              : textures.wallDesafio;
          } else if (dungeonTheme === 'TERRA') {
            texture = tile === 'W'
              ? (textures.pillarTerra || textures.wallTerra)
              : ((mapX * 7 + mapY * 13) % 8 === 0 ? (textures.wallTerraCrystal || textures.wallTerra) : textures.wallTerra);
          } else if (dungeonTheme === 'FOGO') {
            texture = tile === 'W' ? (textures.pillarFogo || textures.wallFogo) : textures.wallFogo;
          } else if (dungeonTheme === 'FINAL') {
            if (chaosCollapseProgress > 0.65) {
              // Rubble replaces walls/pillars after demolition!
              customUnderlay = voidFrame;
              texture = textures.floorFinal;
            } else if (tile === 'M') {
              drawFloorUnderneath = true;
              texture = textures.pillarFinal || textures.wallFinal;
            } else {
              texture = textures.wallFinal;
            }
          }
        } else if (tile === '~') {
          texture = dungeonTheme === 'FINAL' ? voidFrame : waterFrame;
        } else if (tile === 'B') {
          customUnderlay = dungeonTheme === 'FINAL' ? voidFrame : waterFrame;
          texture = textures.bridgeV;
        } else if (tile === 'D') {
          texture = dungeonTheme === 'DESAFIO'
            ? (textures.floorArenaDesafio || textures.floorDesafio)
            : (textures.floorCarpetFinal || textures.floorFinal);
        } else if (tile === 'H') {
          customUnderlay = voidFrame;
          texture = chaosCollapseProgress > 0.65 ? textures.floorFinal : (textures.balconyRailFinal || textures.wallFinal);
        } else if (tile === 'L') {
          drawFloorUnderneath = true;
          const braziers = textures.brazierFinalFrames;
          texture = braziers && braziers.length > 0 ? braziers[Math.floor((timestamp / 150 + mapX) % braziers.length)] : textures.lantern;
        } else if (tile === 'N') {
          drawFloorUnderneath = true;
          texture = textures.healingCrystalFinal || baseFloor;
        } else if (tile === '<') {
          texture = textures.stairsUp;
        } else if (tile === '>') {
          texture = textures.stairsDown;
        } else if (tile === 'X') {
          drawFloorUnderneath = true;
          texture = textures.chestOpen || textures.chest;
        }
      }

      if (customUnderlay) ctx.drawImage(customUnderlay, drawX, drawY);
      if (drawFloorUnderneath) ctx.drawImage(baseFloor, drawX, drawY);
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
      } else if (texture) {
        ctx.drawImage(texture, drawX, drawY);
      }
    }
  }
}

export const CreditsScreen: React.FC<CreditsScreenProps> = ({
  party: _party,
  activeSlotId,
  playTimeSeconds,
  totalSteps,
  gold,
  onSaveAndExploreEmpty,
  onNewGamePlus,
  onSaveAndExitToTitle,
}) => {
  const [language] = useLanguage();
  const en = language === 'en';
  const { isMobile } = useDeviceMode();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const innerScrollRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const canvasBoxRef = useRef<HTMLDivElement | null>(null);
  const textures = useMemo(() => generateTextures(TILE_SIZE), []);

  const [viewMode, setViewMode] = useState<'CREDITS' | 'POST_GAME_MENU'>('CREDITS');
  const [showPeaceBox, setShowPeaceBox] = useState<boolean>(false);
  const [showMobileSkipBtn, setShowMobileSkipBtn] = useState<boolean>(false);
  const [activeRegionIdx, setActiveRegionIdx] = useState<number>(0);
  const [displayedRegionIdx, setDisplayedRegionIdx] = useState<number>(0);
  const [videoVisible, setVideoVisible] = useState<boolean>(false);
  const [selectedChoiceIdx, setSelectedChoiceIdx] = useState<number>(0);

  const showPeaceBoxRef = useRef<boolean>(false);
  const scrollYRef = useRef<number>(0);
  const scrollProgressRef = useRef<number>(0);
  const activeRegionIdxRef = useRef<number>(0);
  const displayedRegionIdxRef = useRef<number>(0);
  const rubbleRef = useRef<RubbleParticle[]>([]);
  const rubbleSpawnedRef = useRef<boolean>(false);
  const hideSkipTimerRef = useRef<number | null>(null);
  const endDelayTimerRef = useRef<number | null>(null);

  const goToPostGameMenu = () => {
    if (endDelayTimerRef.current !== null) {
      window.clearTimeout(endDelayTimerRef.current);
      endDelayTimerRef.current = null;
    }
    setViewMode('POST_GAME_MENU');
  };

  // ESC key skips credits on desktop; arrow/enter keys navigate post-game menu
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (viewMode === 'CREDITS') {
        if (e.key === 'Escape') {
          e.preventDefault();
          soundFX.playSelect();
          goToPostGameMenu();
        }
      } else {
        if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
          e.preventDefault();
          soundFX.playCursor();
          setSelectedChoiceIdx(prev => (prev > 0 ? prev - 1 : 2));
        } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
          e.preventDefault();
          soundFX.playCursor();
          setSelectedChoiceIdx(prev => (prev < 2 ? prev + 1 : 0));
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (selectedChoiceIdx === 0) {
            soundFX.playSave();
            onSaveAndExploreEmpty();
          } else if (selectedChoiceIdx === 1) {
            soundFX.playSelect();
            onNewGamePlus();
          } else {
            soundFX.playSave();
            onSaveAndExitToTitle();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [viewMode, selectedChoiceIdx, onSaveAndExploreEmpty, onNewGamePlus, onSaveAndExitToTitle]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (hideSkipTimerRef.current !== null) window.clearTimeout(hideSkipTimerRef.current);
      if (endDelayTimerRef.current !== null) window.clearTimeout(endDelayTimerRef.current);
    };
  }, []);

  // Slow movie credits scroll + transition into Peace Showcase Box after opening credits
  useEffect(() => {
    if (viewMode !== 'CREDITS') return;
    const container = scrollRef.current;
    const inner = innerScrollRef.current;
    if (!container || !inner) return;

    scrollYRef.current = 0;
    const initialStartY = (container.clientHeight || 600) + 32;
    inner.style.transform = `translate3d(0, ${initialStartY.toFixed(2)}px, 0)`;

    let rafId = 0;
    let lastTime: number | null = null;
    let startTime: number | null = null;
    let reachedBottom = false;

    const stepScroll = (now: number) => {
      if (lastTime === null) lastTime = now;
      if (startTime === null) startTime = now;

      const dt = Math.max(0, Math.min(64, now - lastTime));
      lastTime = now;
      const elapsed = Math.max(0, now - startTime);

      if (!showPeaceBoxRef.current && elapsed >= 4200) {
        showPeaceBoxRef.current = true;
        setShowPeaceBox(true);
      }

      const startY = (container.clientHeight || 600) + 32;
      const totalTravel = Math.max(1, startY + inner.offsetHeight + 48);
      if (scrollYRef.current < totalTravel) {
        // Sub-pixel floating-point scroll driven via transform so 60-144Hz never truncates
        scrollYRef.current = Math.min(totalTravel, scrollYRef.current + (dt / 1000) * 32);
      }
      const yPx = startY - scrollYRef.current;
      inner.style.transform = `translate3d(0, ${yPx.toFixed(2)}px, 0)`;

      const prog = Math.min(1, scrollYRef.current / totalTravel);
      scrollProgressRef.current = prog;

      if (showPeaceBoxRef.current) {
        const showcaseT = Math.min(1, Math.max(0, (prog - 0.05) / 0.85));
        let idx = PEACE_REGIONS.findIndex(r => showcaseT >= r.start && showcaseT < r.end);
        if (idx === -1) idx = PEACE_REGIONS.length - 1;
        if (idx !== activeRegionIdxRef.current) {
          activeRegionIdxRef.current = idx;
          setActiveRegionIdx(idx);
        }
      }

      if (scrollYRef.current >= totalTravel - 2 && !reachedBottom) {
        reachedBottom = true;
        endDelayTimerRef.current = window.setTimeout(() => {
          setViewMode('POST_GAME_MENU');
        }, 1200);
      }

      rafId = requestAnimationFrame(stepScroll);
    };

    rafId = requestAnimationFrame(stepScroll);
    return () => cancelAnimationFrame(rafId);
  }, [viewMode]);

  // Smooth fade-out -> switch side -> fade-in transition whenever the peace showcase scene changes
  useEffect(() => {
    if (viewMode !== 'CREDITS' || !showPeaceBox) {
      setVideoVisible(false);
      return;
    }

    if (activeRegionIdx === displayedRegionIdxRef.current) {
      const enterTimer = window.setTimeout(() => {
        setVideoVisible(true);
      }, 140);
      return () => window.clearTimeout(enterTimer);
    }

    setVideoVisible(false);
    let fadeInTimer: number | null = null;
    const swapTimer = window.setTimeout(() => {
      displayedRegionIdxRef.current = activeRegionIdx;
      setDisplayedRegionIdx(activeRegionIdx);
      fadeInTimer = window.setTimeout(() => {
        setVideoVisible(true);
      }, 220);
    }, 480);

    return () => {
      window.clearTimeout(swapTimer);
      if (fadeInTimer !== null) window.clearTimeout(fadeInTimer);
    };
  }, [viewMode, showPeaceBox, activeRegionIdx]);

  // Live animated pixel-art canvas for the Eldoria em Paz video
  useEffect(() => {
    if (viewMode !== 'CREDITS' || !showPeaceBox) return;

    let rafId = 0;
    let lastTime = performance.now();

    const drawSceneFrame = (now: number) => {
      const dtMs = Math.min(64, Math.max(0, now - lastTime));
      lastTime = now;

      const canvas = canvasRef.current;
      const box = canvasBoxRef.current;
      if (!canvas || !box) {
        rafId = requestAnimationFrame(drawSceneFrame);
        return;
      }

      const cw = Math.max(240, box.clientWidth);
      const ch = Math.max(150, box.clientHeight);
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        rafId = requestAnimationFrame(drawSceneFrame);
        return;
      }

      const prog = scrollProgressRef.current;
      const showcaseT = Math.min(1, Math.max(0, (prog - 0.05) / 0.85));
      const region = PEACE_REGIONS[displayedRegionIdxRef.current] || PEACE_REGIONS[0];
      const localT = Math.min(
        1,
        Math.max(0, (showcaseT - region.start) / Math.max(0.001, region.end - region.start))
      );

      let chaosCollapseProgress = 0;
      if (region.id === 'CHAOS_DEMOLISHED') {
        chaosCollapseProgress = localT;
      }

      const zoom = Math.max(1.25, Math.min(1.8, Math.min(cw / 310, ch / 195)));
      const viewW = cw / (TILE_SIZE * zoom);
      const viewH = ch / (TILE_SIZE * zoom);

      let camCenterX = 16;
      let camCenterY = 12;
      if (region.id === 'CORNELIA_HAPPY') {
        camCenterX = 16.5 + Math.sin(now * 0.0005) * 0.8;
        camCenterY = 11.8;
      } else if (region.id === 'PRAVOCA_HAPPY') {
        camCenterX = 17.0 + Math.sin(now * 0.0005) * 1.2;
        camCenterY = 17.5;
      } else if (region.id === 'GAIA_HAPPY') {
        camCenterX = 16.5 + Math.sin(now * 0.00045) * 1.0;
        camCenterY = 19.5;
      } else if (region.id === 'MONSTERS_DISPOSSESSED') {
        camCenterX = 43.0 + localT * 5.0;
        camCenterY = 85.0;
      } else if (region.id === 'PRELUDIO_HABITED') {
        camCenterX = 13.5;
        camCenterY = 18.5;
      } else if (region.id === 'DESAFIO_HABITED') {
        camCenterX = 15.5;
        camCenterY = 20.5;
      } else if (region.id === 'ELEMENTALS_HABITED') {
        camCenterX = 11.5;
        camCenterY = 17.5;
      } else if (region.id === 'CHAOS_DEMOLISHED') {
        camCenterX = 15.5;
        camCenterY = 8.2;
      }

      // Camera rumble during Chaos collapse!
      let shakeX = 0;
      let shakeY = 0;
      if (region.id === 'CHAOS_DEMOLISHED' && localT >= 0.3 && localT <= 0.66) {
        const intensity = (1 - Math.abs((localT - 0.48) / 0.18)) * 5;
        shakeX = (Math.random() - 0.5) * Math.max(1, intensity) * 2;
        shakeY = (Math.random() - 0.5) * Math.max(1, intensity) * 2;

        if (!rubbleSpawnedRef.current) {
          rubbleSpawnedRef.current = true;
          rubbleRef.current = [];
          for (let k = 0; k < 36; k++) {
            const ang = Math.random() * Math.PI * 2;
            const spd = 0.03 + Math.random() * 0.09;
            rubbleRef.current.push({
              x: cw * 0.5 + (Math.random() - 0.5) * 110,
              y: ch * 0.42 + (Math.random() - 0.5) * 60,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd - 0.05,
              size: 4 + Math.random() * 5,
              color: k % 3 === 0 ? '#64748b' : k % 3 === 1 ? '#475569' : '#94a3b8',
              life: 0,
              maxLife: 900 + Math.random() * 600,
            });
          }
        }
      } else if (region.id !== 'CHAOS_DEMOLISHED') {
        rubbleSpawnedRef.current = false;
        rubbleRef.current = [];
      }

      const cameraX = camCenterX - viewW / 2;
      const cameraY = camCenterY - viewH / 2;

      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = '#030616';
      ctx.fillRect(0, 0, cw, ch);

      ctx.save();
      ctx.translate(shakeX, shakeY);
      ctx.scale(zoom, zoom);

      renderPeaceMapRegion(ctx, region.mapId, textures, cameraX, cameraY, viewW, viewH, now, chaosCollapseProgress);

      const toScreen = (wx: number, wy: number) => ({
        sx: (wx - cameraX + 0.5) * TILE_SIZE,
        sy: (wy - cameraY + 0.5) * TILE_SIZE,
      });

      if (region.id === 'CORNELIA_HAPPY') {
        const kingPos = toScreen(16.5, 9.1);
        drawTownNPC(ctx, createStaticNPC('c_king', 'Rei', 'NOBLE', 16.5, 9.1, 0, false), kingPos.sx, kingPos.sy, 0, false, now);
        drawPixelHeart(ctx, kingPos.sx, kingPos.sy - 24 + Math.sin(now * 0.005) * 3, '#facc15');

        const wCycle = (now * 0.0005) % 2;
        const c1x = wCycle < 1 ? 13.5 + wCycle * 6 : 19.5 - (wCycle - 1) * 6;
        const c1p = toScreen(c1x, 13.2);
        drawTownNPC(ctx, createStaticNPC('c_cit1', 'Cidadão', 'CITIZEN', c1x, 13.2, wCycle < 1 ? 3 : 2, true), c1p.sx, c1p.sy, (now * 0.003) % 1, false, now);
        drawPixelMusicNote(ctx, c1p.sx + 8, c1p.sy - 20 + Math.cos(now * 0.006) * 2);

        const c2p = toScreen(14.5, 10.6);
        drawTownNPC(ctx, createStaticNPC('c_cit2', 'Clara', 'CHILD', 14.5, 10.6, 3, false), c2p.sx, c2p.sy, 0, false, now);
        drawPixelHeart(ctx, c2p.sx, c2p.sy - 22);

        const c3p = toScreen(18.6, 10.6);
        drawTownNPC(ctx, createStaticNPC('c_cit3', 'Guarda', 'GUARD', 18.6, 10.6, 2, false), c3p.sx, c3p.sy, 0, false, now);
        drawSpeechTag(ctx, c3p.sx, c3p.sy, language === 'en' ? 'HOLIDAY!' : 'FERIADO!', '#22c55e');
      } else if (region.id === 'PRAVOCA_HAPPY') {
        const bCycle = (now * 0.00045) % 2;
        const bx = bCycle < 1 ? 15.0 + bCycle * 4.0 : 19.0 - (bCycle - 1) * 4.0;
        const bp = toScreen(bx, 16.5);
        drawTownNPC(ctx, createStaticNPC('p_pirate', 'Capitão', 'pirate', bx, 16.5, bCycle < 1 ? 3 : 2, true), bp.sx, bp.sy, (now * 0.003) % 1, false, now);
        drawSpeechTag(ctx, bp.sx, bp.sy, language === 'en' ? 'HOORAY!' : 'VIVA!', '#38bdf8');

        const m1 = toScreen(14.2, 20.2);
        drawTownNPC(ctx, createStaticNPC('p_sm', 'Ferreiro', 'BLACKSMITH', 14.2, 20.2, 1, false), m1.sx, m1.sy, 0, false, now);
        drawPixelMusicNote(ctx, m1.sx - 6, m1.sy - 22);

        const m2 = toScreen(18.8, 20.2);
        drawTownNPC(ctx, createStaticNPC('p_c2', 'Aldeã', 'citizen_f', 18.8, 20.2, 1, false), m2.sx, m2.sy, 0, false, now);
        drawPixelHeart(ctx, m2.sx, m2.sy - 22);
      } else if (region.id === 'GAIA_HAPPY') {
        const sageP = toScreen(16.0, 20.6);
        drawTownNPC(ctx, createStaticNPC('g_sage', 'Sábio', 'ELDER', 16.0, 20.6, 0, false), sageP.sx, sageP.sy, 0, false, now);
        drawSpeechTag(ctx, sageP.sx, sageP.sy, language === 'en' ? 'PURE PEACE' : 'PAZ TOTAL', '#4ade80');

        const eCycle = (now * 0.0004) % 2;
        const ex = eCycle < 1 ? 12.0 + eCycle * 7 : 19.0 - (eCycle - 1) * 7;
        const ep = toScreen(ex, 21.0);
        drawTownNPC(ctx, createStaticNPC('g_elf', 'Elfo', 'elf', ex, 21.0, eCycle < 1 ? 3 : 2, true), ep.sx, ep.sy, (now * 0.003) % 1, false, now);

        const catP = toScreen(18.0, 21.2);
        drawTownNPC(ctx, createStaticNPC('g_cat', 'Gato', 'CAT', 18.0, 21.2, 2, false), catP.sx, catP.sy, 0, false, now);
        drawPixelHeart(ctx, catP.sx, catP.sy - 16);
      } else if (region.id === 'MONSTERS_DISPOSSESSED') {
        const kidP = toScreen(42.5, 85.2);
        drawTownNPC(ctx, createStaticNPC('m_kid', 'Criança', 'CHILD', 42.5, 85.2, 3, false), kidP.sx, kidP.sy, 0, false, now);

        const slimeP = toScreen(44.2, 85.2);
        drawPeacefulSlime(ctx, slimeP.sx, slimeP.sy, now);
        drawSpeechTag(ctx, slimeP.sx, slimeP.sy, language === 'en' ? 'FRIEND!' : 'AMIGO!', '#38bdf8');

        const wolfP = toScreen(46.8, 86.2);
        drawPeacefulWolf(ctx, wolfP.sx, wolfP.sy, now);
        drawSpeechTag(ctx, wolfP.sx, wolfP.sy, 'ZZZ', '#cbd5e1');

        const gobP = toScreen(48.8, 84.8);
        drawPeacefulGoblin(ctx, gobP.sx, gobP.sy, now);
        drawSpeechTag(ctx, gobP.sx, gobP.sy, language === 'en' ? 'SWEEPING' : 'VARRENDO', '#4ade80');
      } else if (region.id === 'PRELUDIO_HABITED') {
        const tableP = toScreen(13.2, 19.5);
        drawPeacefulCampTable(ctx, tableP.sx, tableP.sy);

        const skelP = toScreen(11.4, 19.2);
        drawPeacefulSkeletonGuide(ctx, skelP.sx, skelP.sy, now);
        drawSpeechTag(ctx, skelP.sx, skelP.sy, language === 'en' ? 'WELCOME!' : 'BEM-VINDOS!', '#38bdf8');

        const schP = toScreen(15.2, 19.2);
        drawTownNPC(ctx, createStaticNPC('pr_sch', 'Morador', 'scholar', 15.2, 19.2, 2, false), schP.sx, schP.sy, 0, false, now);
        drawPixelHeart(ctx, schP.sx, schP.sy - 22);
      } else if (region.id === 'DESAFIO_HABITED') {
        const tableP = toScreen(15.5, 20.5);
        drawPeacefulCampTable(ctx, tableP.sx, tableP.sy);

        const c1 = toScreen(13.5, 20.5);
        drawTownNPC(ctx, createStaticNPC('d_c1', 'Bardo', 'CITIZEN', 13.5, 20.5, 3, false), c1.sx, c1.sy, 0, false, now);
        drawPixelMusicNote(ctx, c1.sx + 6, c1.sy - 22);

        const c2 = toScreen(17.5, 20.5);
        drawTownNPC(ctx, createStaticNPC('d_c2', 'Aldeã', 'citizen_f', 17.5, 20.5, 2, false), c2.sx, c2.sy, 0, false, now);
        drawSpeechTag(ctx, c2.sx, c2.sy, language === 'en' ? 'NO TRAPS' : 'SEM ARMADILHA', '#facc15');

        const dogP = toScreen(15.5, 22.2);
        drawTownNPC(ctx, createStaticNPC('d_dog', 'Cachorro', 'DOG', 15.5, 22.2, 1, false), dogP.sx, dogP.sy, 0, false, now);
      } else if (region.id === 'ELEMENTALS_HABITED') {
        const golemP = toScreen(10.0, 17.2);
        drawPeacefulGolem(ctx, golemP.sx, golemP.sy, now);
        drawSpeechTag(ctx, golemP.sx, golemP.sy, language === 'en' ? 'FLOWER!' : 'FLOR!', '#4ade80');

        const schP = toScreen(12.6, 17.4);
        drawTownNPC(ctx, createStaticNPC('el_sch', 'Turista', 'scholar', 12.6, 17.4, 2, false), schP.sx, schP.sy, 0, false, now);
        drawPixelHeart(ctx, schP.sx, schP.sy - 22);

        const citP = toScreen(13.8, 19.0);
        drawTownNPC(ctx, createStaticNPC('el_cit', 'Viajante', 'CITIZEN', 13.8, 19.0, 1, false), citP.sx, citP.sy, 0, false, now);
      } else if (region.id === 'CHAOS_DEMOLISHED') {
        // Crooked poorly-built structural support pillar!
        const supP = toScreen(13.2, 7.6);
        if (localT < 0.34) {
          // Intact but visibly tilted/cracked wooden/stone pillar
          ctx.save();
          ctx.translate(supP.sx, supP.sy);
          ctx.rotate(Math.sin(now * 0.012) * 0.09 + 0.14);
          ctx.fillStyle = '#090d16';
          ctx.fillRect(-7, -26, 14, 34);
          ctx.fillStyle = '#92400e';
          ctx.fillRect(-5, -24, 10, 30);
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(-4, -12, 8, 2);
          ctx.fillRect(-2, -6, 6, 2);
          ctx.restore();
          drawSpeechTag(ctx, supP.sx, supP.sy - 14, language === 'en' ? 'SHADY PILLAR' : 'APOIO MAL FEITO', '#ef4444');
        } else if (localT < 0.65) {
          // Snapping support!
          ctx.save();
          ctx.fillStyle = '#78350f';
          ctx.fillRect(supP.sx - 9, supP.sy - 10, 8, 12);
          ctx.fillRect(supP.sx + 2, supP.sy - 3, 9, 10);
          ctx.restore();
          drawSpeechTag(ctx, supP.sx, supP.sy - 12, 'CREAK CRASH!', '#f97316');
        } else {
          // Rubble piles across the floor & demolition notice!
          const rubbleCoords = [
            { x: 12.2, y: 6.8 },
            { x: 14.0, y: 7.4 },
            { x: 15.8, y: 6.6 },
            { x: 17.6, y: 7.5 },
            { x: 13.0, y: 8.6 },
            { x: 16.5, y: 8.8 },
          ];
          rubbleCoords.forEach(rc => {
            const rp = toScreen(rc.x, rc.y);
            ctx.fillStyle = '#090d16';
            ctx.fillRect(rp.sx - 10, rp.sy - 3, 20, 9);
            ctx.fillStyle = '#475569';
            ctx.fillRect(rp.sx - 9, rp.sy - 2, 18, 7);
            ctx.fillStyle = '#64748b';
            ctx.fillRect(rp.sx - 5, rp.sy - 5, 10, 4);
            ctx.fillStyle = '#94a3b8';
            ctx.fillRect(rp.sx - 2, rp.sy - 4, 4, 2);
          });
          drawSpeechTag(ctx, supP.sx + 24, supP.sy - 4, language === 'en' ? 'DEMOLISHED' : 'DEMOLIDA', '#facc15');
        }

        const inspP = toScreen(15.5, 9.6);
        drawTownNPC(ctx, createStaticNPC('ch_insp', 'Engenheiro', 'scholar', 15.5, 9.6, 1, false), inspP.sx, inspP.sy, 0, false, now);
        if (localT >= 0.65) {
          drawSpeechTag(ctx, inspP.sx, inspP.sy, language === 'en' ? 'WHOOPS...' : 'EITA...', '#facc15');
        } else if (localT < 0.34) {
          drawSpeechTag(ctx, inspP.sx, inspP.sy, language === 'en' ? 'SURE ABOUT THIS?' : 'TEM CERTEZA DISSO?', '#facc15');
        }
      }

      ctx.restore();

      // Screen-space falling stone dust & rubble particles during collapse
      if (rubbleRef.current.length > 0) {
        for (let i = rubbleRef.current.length - 1; i >= 0; i--) {
          const pt = rubbleRef.current[i];
          pt.life += dtMs;
          if (pt.life >= pt.maxLife) {
            rubbleRef.current.splice(i, 1);
            continue;
          }
          pt.x += pt.vx * dtMs;
          pt.y += pt.vy * dtMs;
          pt.vy += 0.00025 * dtMs;
          const alpha = Math.max(0, 1 - pt.life / pt.maxLife);
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = pt.color;
          ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(drawSceneFrame);
    };

    rafId = requestAnimationFrame(drawSceneFrame);
    return () => cancelAnimationFrame(rafId);
  }, [viewMode, showPeaceBox, textures, language]);

  const handleScreenTap = () => {
    if (viewMode !== 'CREDITS') return;
    if (isMobile) {
      setShowMobileSkipBtn(true);
      if (hideSkipTimerRef.current !== null) {
        window.clearTimeout(hideSkipTimerRef.current);
      }
      hideSkipTimerRef.current = window.setTimeout(() => {
        setShowMobileSkipBtn(false);
        hideSkipTimerRef.current = null;
      }, 5000);
    }
  };

  if (viewMode === 'POST_GAME_MENU') {
    const options = [
      {
        id: 'empty_world',
        title: en ? 'SAVE AND EXPLORE EMPTY WORLD' : 'SALVAR E CONTINUAR NO MAPA VAZIO',
        desc: en
          ? `Save the cleared campaign in Slot ${activeSlotId} and explore Eldoria at peace with friendly monsters and town fairs`
          : `Salva a campanha zerada no Slot ${activeSlotId} e explora Eldória em paz com monstros amigáveis e feiras nas cidades`,
        action: () => {
          soundFX.playSave();
          onSaveAndExploreEmpty();
        },
      },
      {
        id: 'new_game_plus',
        title: 'NEW GAME +',
        desc: en
          ? 'Restart the story from the forest keeping your levels, gear, spells, items, and gold'
          : 'Recomeça a história desde a floresta mantendo níveis, equipamentos, magias, itens e ouro',
        action: () => {
          soundFX.playSelect();
          onNewGamePlus();
        },
      },
      {
        id: 'save_and_exit',
        title: en ? 'SAVE AND EXIT TO TITLE' : 'SALVAR E SAIR DO JOGO',
        desc: en
          ? `Save your cleared game in Slot ${activeSlotId} and return to the title screen`
          : `Salva o jogo concluído no Slot ${activeSlotId} e retorna para a tela inicial`,
        action: () => {
          soundFX.playSave();
          onSaveAndExitToTitle();
        },
      },
    ];

    return (
      <div
        id="post_credits_choice_screen"
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-3 sm:p-6 font-mono select-none overflow-y-auto"
      >
        <div
          className="w-full max-w-3xl rounded-lg border-[3px] border-[#cbd5e1] p-4 sm:p-7 shadow-[inset_0_0_0_2px_#050518,0_12px_32px_rgba(0,0,0,0.95)] flex flex-col gap-4 sm:gap-5 text-white my-auto"
          style={{
            background: 'linear-gradient(to bottom, #4354c7 0%, #28348a 35%, #121856 70%, #030424 100%)',
          }}
        >
          <div className="text-center border-b-2 border-white/25 pb-3 space-y-2">
            <div className={`${isMobile ? 'text-[34px] leading-[30px]' : 'text-3xl sm:text-4xl leading-tight'} font-black uppercase tracking-widest text-yellow-300 drop-shadow-[2px_2px_0_#000]`}>
              {en ? 'ELDORIA IS AT PEACE' : 'ELDORIA ESTÁ EM PAZ'}
            </div>
            <div className={`${isMobile ? 'text-[24px] leading-[22px]' : 'text-xl sm:text-2xl leading-snug'} text-slate-200 uppercase tracking-wider`}>
              {en ? 'What do you want to do now that Chaos is defeated?' : 'O que você deseja fazer agora que Chaos foi derrotado?'}
            </div>
            <div className={`${isMobile ? 'text-[22px] leading-[20px]' : 'text-lg sm:text-xl leading-snug'} text-[#7dd3fc] uppercase tracking-wider pt-1`}>
              {en
                ? `SLOT ${activeSlotId} - TIME ${formatSaveTime(playTimeSeconds)} - STEPS ${totalSteps} - GP ${gold}`
                : `SLOT ${activeSlotId} - TEMPO ${formatSaveTime(playTimeSeconds)} - PASSOS ${totalSteps} - GP ${gold}`}
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {options.map((opt, idx) => {
              const isSelected = selectedChoiceIdx === idx;
              return (
                <button
                  key={opt.id}
                  id={`post_credits_opt_${opt.id}`}
                  type="button"
                  onMouseEnter={() => {
                    if (selectedChoiceIdx !== idx) {
                      soundFX.playCursor();
                      setSelectedChoiceIdx(idx);
                    }
                  }}
                  onClick={opt.action}
                  className={`w-full text-left rounded-lg border-2 p-3.5 sm:p-4 flex items-center gap-3 cursor-pointer transition-all active:scale-[0.99] ${
                    isSelected
                      ? 'border-yellow-300 bg-blue-950/75 shadow-[inset_0_0_0_1px_#050518,0_0_18px_rgba(250,204,21,0.4)]'
                      : 'border-[#94a3b8]/80 bg-[#070b2e]/70 hover:border-white'
                  }`}
                >
                  <div className="w-7 shrink-0 flex items-center justify-center">
                    {isSelected && (
                      <svg width="24" height="18" viewBox="0 0 26 20" fill="none" className="drop-shadow-[2px_2px_0_#000000]">
                        <path
                          d="M2 9 C2 7.5 3.5 6.5 5 6.5 L12 6.5 L12 3 C12 1.5 14 1 15 2 C16 3 16 4.5 16 6 L16 8 L22 8 C24.5 8 25.5 9.5 24.5 11.5 C23.5 13 22 13 20 13 L 22 14.5 C23.5 15.5 23 17 21.5 17.5 L 17 17.5 L 19 19 C19.8 19.8 19 21 17.5 21 L 11 21 C6 21 2 17 2 11 Z"
                          fill="#f8fafc"
                          stroke="#050510"
                          strokeWidth="1.5"
                        />
                        <path d="M2 9 L2 14 C3 17 6 20 10 21" stroke="#64748b" strokeWidth="1.2" fill="none" />
                        <path d="M15 10.5 L22 10.5" stroke="#94a3b8" strokeWidth="1" />
                        <path d="M14 15 L20 15" stroke="#94a3b8" strokeWidth="1" />
                      </svg>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className={`${isMobile ? 'text-[26px] leading-[24px]' : 'text-xl sm:text-2xl leading-tight'} font-black uppercase tracking-wider drop-shadow-[2px_2px_0_#000] ${isSelected ? 'text-yellow-300' : 'text-white'}`}>
                      {opt.title}
                    </div>
                    <div className={`${isMobile ? 'text-[22px] leading-[20px]' : 'text-lg sm:text-xl leading-snug'} text-slate-300 mt-1`}>
                      {opt.desc}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {!isMobile && (
            <div className="text-center text-base sm:text-lg text-slate-300 uppercase tracking-wider pt-1">
              {en ? 'ARROWS OR WASD: Choose - ENTER: Confirm' : 'SETAS OU WASD: Escolher - ENTER: Confirmar'}
            </div>
          )}
        </div>
      </div>
    );
  }

  const videoSide: 'right' | 'left' = displayedRegionIdx % 2 === 0 ? 'right' : 'left';

  return (
    <div
      id="ending_credits_screen"
      onClick={handleScreenTap}
      className="fixed inset-0 z-50 flex flex-col bg-black text-white font-mono select-none overflow-hidden"
    >
      <div className={`relative flex-1 min-h-0 w-full overflow-hidden bg-black ${isMobile ? 'flex flex-col' : ''}`}>
        {/* Mobile Bare Showcase Video (alternates top/bottom with smooth fade in and out) */}
        {showPeaceBox && isMobile && (
          <div
            className={`w-full shrink-0 px-3 py-2 z-20 transition-opacity duration-500 ease-in-out ${
              videoVisible ? 'opacity-100' : 'opacity-0'
            } ${videoSide === 'left' ? 'order-3' : 'order-1'}`}
          >
            <div
              id="credits_eldoria_peace_box"
              ref={canvasBoxRef}
              className="relative w-full h-[28dvh] min-h-[160px] bg-black overflow-hidden"
            >
              <canvas ref={canvasRef} className="block w-full h-full" />
              <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_24px_8px_#000000]" />
            </div>
          </div>
        )}

        {/* Slow Scrolling Credits Column (stays constant 48% width on desktop so side swaps never reflow lines) */}
        <div
          className={`${
            isMobile
              ? 'relative flex-1 min-h-0 w-full flex justify-center overflow-hidden bg-black order-2'
              : `absolute top-0 bottom-0 w-[48%] flex justify-center overflow-hidden bg-black transition-[left] duration-700 ease-in-out ${
                  !showPeaceBox
                    ? 'left-[26%]'
                    : videoSide === 'right'
                    ? 'left-0'
                    : 'left-[52%]'
                }`
          }`}
        >
          <div className="pointer-events-none absolute top-0 left-0 right-0 h-12 bg-gradient-to-b from-black to-transparent z-10" />
          <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-black to-transparent z-10" />

          <div
            ref={scrollRef}
            className="w-full h-full overflow-hidden px-5 sm:px-8 bg-black"
          >
            <div
              ref={innerScrollRef}
              style={{ transform: 'translate3d(0, 100vh, 0)' }}
              className="max-w-2xl mx-auto py-8 flex flex-col items-center text-center gap-14 will-change-transform"
            >
              <div className="space-y-4 pb-10 w-full">
                <div className={`${isMobile ? 'text-[26px] leading-[24px]' : 'text-xl sm:text-2xl leading-snug'} text-yellow-300 font-bold tracking-[0.2em] uppercase`}>
                  {en ? 'CAMPAIGN COMPLETE - ELDORIA SAVED' : 'FIM DA CAMPANHA - ELDORIA SALVA'}
                </div>
                <h1 className={`${isMobile ? 'text-[42px] leading-[36px]' : 'text-4xl sm:text-5xl leading-tight'} font-black text-white uppercase tracking-[0.14em]`}>
                  {en ? 'UNTITLED RPG' : 'RPG SEM TÍTULO'}
                </h1>
                <div className={`${isMobile ? 'text-[26px] leading-[24px]' : 'text-xl sm:text-2xl leading-snug'} text-slate-200 max-w-lg mx-auto`}>
                  {en
                    ? 'Built almost entirely by the Google Gemini family under BOP questionable supervision'
                    : 'Produção feita quase inteira pela família Google Gemini com supervisão duvidosa de BOP'}
                </div>
                <div className={`${isMobile ? 'text-[24px] leading-[22px]' : 'text-lg sm:text-xl leading-snug'} text-[#7dd3fc] tracking-wider uppercase pt-2`}>
                  {en
                    ? `SLOT ${activeSlotId} - TIME ${formatSaveTime(playTimeSeconds)} - STEPS ${totalSteps} - GP ${gold}`
                    : `SLOT ${activeSlotId} - TEMPO ${formatSaveTime(playTimeSeconds)} - PASSOS ${totalSteps} - GP ${gold}`}
                </div>
              </div>

              {(en ? UNSERIOUS_CREDITS_EN : UNSERIOUS_CREDITS).map((entry, idx) => (
                <div
                  key={`credit_row_${idx}`}
                  className="w-full flex flex-col items-center gap-2 py-2"
                >
                  <div className={`${isMobile ? 'text-[24px] leading-[22px]' : 'text-lg sm:text-xl leading-snug'} font-bold tracking-[0.16em] text-[#7dd3fc] uppercase`}>
                    {entry.role}
                  </div>
                  <div className={`${isMobile ? 'text-[34px] leading-[30px]' : 'text-2xl sm:text-3xl leading-tight'} font-black uppercase tracking-wider text-white`}>
                    {entry.credit}
                  </div>
                  {entry.note && (
                    <div className={`${isMobile ? 'text-[25px] leading-[23px]' : 'text-xl sm:text-2xl leading-snug'} text-slate-300 max-w-lg`}>
                      {entry.note}
                    </div>
                  )}
                </div>
              ))}

              <div className="pt-14 pb-6 w-full flex flex-col items-center gap-3 border-t-2 border-slate-700">
                <div className={`${isMobile ? 'text-[34px] leading-[30px]' : 'text-2xl sm:text-3xl leading-tight'} font-black text-yellow-300 uppercase tracking-[0.16em]`}>
                  {en ? 'MUSIC, AUDIO AND INSPIRATIONS' : 'MUSICAS, AUDIOS E INSPIRACOES'}
                </div>
                <div className={`${isMobile ? 'text-[23px] leading-[21px]' : 'text-base sm:text-lg leading-snug'} text-slate-300 max-w-lg`}>
                  {en
                    ? 'Respectful credits to the creators, composers, games, and tools that inspired this project'
                    : 'Creditos aos criadores, compositores, jogos e ferramentas que inspiraram este projeto'}
                </div>
              </div>

              {(en ? OFFICIAL_CREDITS_EN : OFFICIAL_CREDITS).map((entry, idx) => (
                <div
                  key={`official_credit_row_${idx}`}
                  className="w-full flex flex-col items-center gap-2 py-2"
                >
                  <div className={`${isMobile ? 'text-[24px] leading-[22px]' : 'text-lg sm:text-xl leading-snug'} font-bold tracking-[0.16em] text-yellow-300 uppercase`}>
                    {entry.role}
                  </div>
                  <div className={`${isMobile ? 'text-[32px] leading-[28px]' : 'text-2xl sm:text-3xl leading-tight'} font-black uppercase tracking-wider text-white`}>
                    {entry.credit}
                  </div>
                  {entry.note && (
                    <div className={`${isMobile ? 'text-[23px] leading-[22px]' : 'text-lg sm:text-xl leading-snug'} text-slate-300 max-w-xl`}>
                      {entry.note}
                    </div>
                  )}
                </div>
              ))}

              <div className="pt-10 pb-8 space-y-4">
                <div className={`text-yellow-300 font-black ${isMobile ? 'text-[38px] leading-[34px]' : 'text-3xl sm:text-4xl leading-tight'} tracking-[0.18em] uppercase`}>
                  {en ? 'ELDORIA AT PEACE' : 'ELDORIA EM PAZ'}
                </div>
                <div className={`${isMobile ? 'text-[25px] leading-[23px]' : 'text-xl sm:text-2xl leading-snug'} text-slate-200 max-w-lg mx-auto`}>
                  {en
                    ? 'Happy towns, un-possessed monsters, cozy dungeons, and zero shady Chaos buildings left standing.'
                    : 'Cidades felizes, monstros despossuídos, dungeons habitadas e nenhuma estrutura suspeita de Chaos de pé.'}
                </div>
              </div>

              <div className="pt-20 pb-8 flex flex-col items-center gap-3">
                <div className={`${isMobile ? 'text-[40px] leading-[36px]' : 'text-3xl sm:text-4xl leading-tight'} font-black tracking-[0.3em] text-white`}>
                  ???
                </div>
                <div className={`${isMobile ? 'text-[26px] leading-[24px]' : 'text-xl sm:text-2xl leading-snug'} font-bold tracking-[0.18em] text-slate-300`}>
                  {en ? 'created by bop' : 'criado por bop'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Desktop Bare Showcase Video (no box styling, alternates left/right with fade in and out) */}
        {showPeaceBox && !isMobile && (
          <div
            className={`absolute top-0 bottom-0 w-[52%] flex items-center justify-center p-6 sm:p-10 bg-black transition-opacity duration-500 ease-in-out ${
              videoSide === 'right' ? 'left-[48%]' : 'left-0'
            } ${videoVisible ? 'opacity-100' : 'opacity-0'}`}
          >
            <div
              id="credits_eldoria_peace_box"
              ref={canvasBoxRef}
              className="relative w-full max-w-2xl h-[min(380px,62vh)] bg-black overflow-hidden"
            >
              <canvas ref={canvasRef} className="block w-full h-full" />
              <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_28px_10px_#000000]" />
            </div>
          </div>
        )}
      </div>

      {/* Desktop subtle ESC skip hint */}
      {!isMobile && (
        <div className="pointer-events-none fixed bottom-4 right-5 z-30 text-lg sm:text-xl text-slate-300 uppercase tracking-widest">
          {en ? 'ESC - SKIP CREDITS' : 'ESC - PULAR CRÉDITOS'}
        </div>
      )}

      {/* Mobile tap-to-reveal Skip Credits button */}
      {isMobile && showMobileSkipBtn && (
        <div className="fixed bottom-5 inset-x-0 z-30 flex justify-center px-4">
          <button
            id="credits_mobile_skip_btn"
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              soundFX.playSelect();
              goToPostGameMenu();
            }}
            className="min-h-[52px] px-6 py-2.5 rounded-lg border-[3px] border-[#cbd5e1] text-yellow-300 font-black text-[26px] leading-[22px] uppercase tracking-wider shadow-[inset_0_0_0_2px_#050518,0_6px_18px_rgba(0,0,0,0.9)] cursor-pointer active:scale-95"
            style={{
              background: 'linear-gradient(to bottom, #4354c7 0%, #28348a 35%, #121856 70%, #030424 100%)',
            }}
          >
            {en ? 'SKIP CREDITS' : 'PULAR CRÉDITOS'}
          </button>
        </div>
      )}
    </div>
  );
};
