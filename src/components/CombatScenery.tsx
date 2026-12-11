import React from 'react';
import { CombatSceneId, CombatTerrainContext, MapId } from '../types';

export type CombatSceneryPropType =
  | 'tree'
  | 'pineTree'
  | 'rock'
  | 'boulder'
  | 'cactus'
  | 'crystal'
  | 'spire'
  | 'basaltRock'
  | 'magmaPool'
  | 'coral'
  | 'stalagmite'
  | 'skyPillar'
  | 'cloudCluster'
  | 'voidMonolith'
  | 'torchBrazier';

export type CombatSkyPalette = {
  zenith: string;
  midSky: string;
  horizon: string;
  groundNear: string;
  groundFar: string;
  accent: string;
  fogHex: number;
  fogDensity: number;
  isOutdoorClearSky?: boolean;
};

export type CombatBiomeProfile = {
  sceneId: CombatSceneId;
  borderProps: CombatSceneryPropType[];
  envProps: CombatSceneryPropType[];
  backdropGradient: string;
  boardBorderClass: string;
  wrapperBgClass: string;
  tileBgClass: string;
  tileBorderClass: string;
  particleColors: string[];
  skyPalette: CombatSkyPalette;
};

export const resolveCombatSceneId = (
  mapId: MapId,
  terrainContext?: CombatTerrainContext
): CombatSceneId => {
  if (mapId === 'SECRET_RIFT') return 'secret_rift';
  if (mapId.startsWith('DUNGEON_FINAL')) return 'dungeon_final';
  if (mapId.startsWith('DUNGEON_FOGO')) return 'dungeon_fogo';
  if (mapId.startsWith('DUNGEON_AGUA')) return 'dungeon_agua';
  if (mapId.startsWith('DUNGEON_AR')) return 'dungeon_ar';
  if (mapId.startsWith('DUNGEON_TERRA')) return 'dungeon_terra';
  if (mapId.startsWith('DUNGEON_DESAFIO')) return 'dungeon_desafio';
  if (mapId.startsWith('DUNGEON_PASSAGEM')) return 'dungeon_passagem';
  if (mapId.startsWith('DUNGEON_PRELUDIO')) return 'dungeon_preludio';
  if (mapId.startsWith('INTERIOR_')) return 'castle_interior';
  if (mapId.startsWith('TOWN_')) return 'town_courtyard';
  if (mapId === 'FOREST_PROLOGUE') return 'dense_forest';

  const tile = terrainContext?.tileType;
  if (tile === 'T' || tile === 'W') return 'dense_forest';
  if (tile === 'D' || tile === '4') return 'desert_sand';
  if (tile === 'S' || tile === 'M' || tile === '2') return 'rocky_plain';
  if (tile === 'B' || tile === '~') return 'bridge_coast';

  if (terrainContext) {
    const trees = terrainContext.nearTrees || 0;
    const rocky = (terrainContext.nearMountains || 0) + (terrainContext.nearRocks || 0);
    const sand = terrainContext.nearSand || 0;
    if (trees >= 9) return 'dense_forest';
    if (rocky >= 9) return 'rocky_plain';
    if (sand >= 10) return 'desert_sand';
  }

  return 'grass_plain';
};

export const getCombatBiomeProfile = (
  mapId: MapId,
  terrainContext?: CombatTerrainContext
): CombatBiomeProfile => {
  const sceneId = resolveCombatSceneId(mapId, terrainContext);

  switch (sceneId) {
    case 'dungeon_fogo':
      return {
        sceneId,
        borderProps: ['spire', 'basaltRock', 'magmaPool'],
        envProps: ['spire', 'basaltRock', 'magmaPool', 'spire'],
        backdropGradient:
          'linear-gradient(180deg, #1b0604 0%, #5c130a 48%, #7f1d1d 72%, #140504 100%)',
        boardBorderClass: 'border-orange-800/90',
        wrapperBgClass: 'bg-red-900/60',
        tileBgClass: 'bg-orange-900/80',
        tileBorderClass: 'border-orange-950/80',
        particleColors: ['#fb923c', '#ef4444', '#fde047', '#f97316'],
        skyPalette: {
          zenith: '#140403',
          midSky: '#581209',
          horizon: '#b91c1c',
          groundNear: '#27120e',
          groundFar: '#450a0a',
          accent: '#f97316',
          fogHex: 0x6b140c,
          fogDensity: 0.00055,
        },
      };

    case 'dungeon_agua':
      return {
        sceneId,
        borderProps: ['crystal', 'coral', 'rock'],
        envProps: ['coral', 'crystal', 'rock'],
        backdropGradient:
          'linear-gradient(180deg, #062847 0%, #0b4a6f 42%, #073353 74%, #021121 100%)',
        boardBorderClass: 'border-cyan-700/80',
        wrapperBgClass: 'bg-blue-900/60',
        tileBgClass: 'bg-cyan-900/80',
        tileBorderClass: 'border-cyan-950/80',
        particleColors: ['#38bdf8', '#22d3ee', '#bae6fd', '#67e8f9'],
        skyPalette: {
          zenith: '#031d38',
          midSky: '#084c73',
          horizon: '#0e7490',
          groundNear: '#063344',
          groundFar: '#042538',
          accent: '#22d3ee',
          fogHex: 0x094563,
          fogDensity: 0.00062,
        },
      };

    case 'dungeon_terra':
      return {
        sceneId,
        borderProps: ['stalagmite', 'rock', 'crystal'],
        envProps: ['stalagmite', 'boulder', 'crystal'],
        backdropGradient:
          'linear-gradient(180deg, #0e0b08 0%, #2a2016 48%, #3c2c1a 74%, #100c08 100%)',
        boardBorderClass: 'border-amber-800/85',
        wrapperBgClass: 'bg-stone-900/65',
        tileBgClass: 'bg-amber-900/80',
        tileBorderClass: 'border-amber-950/80',
        particleColors: ['#fbbf24', '#34d399', '#a3e635', '#fde68a'],
        skyPalette: {
          zenith: '#0a0806',
          midSky: '#241b12',
          horizon: '#45321e',
          groundNear: '#29221a',
          groundFar: '#1a140e',
          accent: '#22c55e',
          fogHex: 0x261d14,
          fogDensity: 0.00058,
        },
      };

    case 'dungeon_ar':
      return {
        sceneId,
        borderProps: ['skyPillar', 'cloudCluster', 'crystal'],
        envProps: ['cloudCluster', 'skyPillar', 'crystal'],
        backdropGradient:
          'linear-gradient(180deg, #0ea5e9 0%, #38bdf8 46%, #bae6fd 74%, #1e3a8a 100%)',
        boardBorderClass: 'border-sky-200/80',
        wrapperBgClass: 'bg-slate-800/60',
        tileBgClass: 'bg-sky-200/80',
        tileBorderClass: 'border-white/50',
        particleColors: ['#e0f2fe', '#7dd3fc', '#ffffff', '#bae6fd'],
        skyPalette: {
          zenith: '#0369a1',
          midSky: '#38bdf8',
          horizon: '#e0f2fe',
          groundNear: '#cbd5e1',
          groundFar: '#93c5fd',
          accent: '#fef08a',
          fogHex: 0xcbeafe,
          fogDensity: 0.00038,
          isOutdoorClearSky: true,
        },
      };

    case 'dungeon_preludio':
      return {
        sceneId,
        borderProps: ['torchBrazier', 'stalagmite', 'rock'],
        envProps: ['stalagmite', 'torchBrazier', 'boulder'],
        backdropGradient:
          'linear-gradient(180deg, #0b0d14 0%, #1e293b 48%, #334155 75%, #090b10 100%)',
        boardBorderClass: 'border-stone-600/90',
        wrapperBgClass: 'bg-stone-900/65',
        tileBgClass: 'bg-slate-800/80',
        tileBorderClass: 'border-slate-950/85',
        particleColors: ['#fbbf24', '#f59e0b', '#d6d3d1', '#fde68a'],
        skyPalette: {
          zenith: '#080a10',
          midSky: '#1c2433',
          horizon: '#374151',
          groundNear: '#272c35',
          groundFar: '#161b24',
          accent: '#f59e0b',
          fogHex: 0x1f2837,
          fogDensity: 0.00056,
        },
      };

    case 'dungeon_passagem':
      return {
        sceneId,
        borderProps: ['torchBrazier', 'boulder', 'stalagmite'],
        envProps: ['boulder', 'torchBrazier', 'stalagmite'],
        backdropGradient:
          'linear-gradient(180deg, #140c09 0%, #2d1e18 48%, #472f25 75%, #0d0806 100%)',
        boardBorderClass: 'border-amber-900/90',
        wrapperBgClass: 'bg-stone-900/70',
        tileBgClass: 'bg-amber-950/80',
        tileBorderClass: 'border-stone-950/85',
        particleColors: ['#f97316', '#ef4444', '#fbbf24', '#d6d3d1'],
        skyPalette: {
          zenith: '#110907',
          midSky: '#291a14',
          horizon: '#4a3126',
          groundNear: '#31231c',
          groundFar: '#1b130f',
          accent: '#f97316',
          fogHex: 0x261812,
          fogDensity: 0.00058,
        },
      };

    case 'dungeon_desafio':
      return {
        sceneId,
        borderProps: ['skyPillar', 'torchBrazier', 'crystal'],
        envProps: ['skyPillar', 'torchBrazier', 'crystal'],
        backdropGradient:
          'linear-gradient(180deg, #080a24 0%, #1e1b4b 48%, #312e81 74%, #090a1e 100%)',
        boardBorderClass: 'border-indigo-500/80',
        wrapperBgClass: 'bg-indigo-900/65',
        tileBgClass: 'bg-slate-800/80',
        tileBorderClass: 'border-indigo-950/80',
        particleColors: ['#818cf8', '#38bdf8', '#fde047', '#c7d2fe'],
        skyPalette: {
          zenith: '#07091c',
          midSky: '#1a1847',
          horizon: '#3730a3',
          groundNear: '#1e293b',
          groundFar: '#0f172a',
          accent: '#fbbf24',
          fogHex: 0x22205a,
          fogDensity: 0.00048,
        },
      };

    case 'secret_rift':
      return {
        sceneId,
        borderProps: ['voidMonolith', 'crystal', 'spire'],
        envProps: ['voidMonolith', 'crystal', 'spire'],
        backdropGradient:
          'linear-gradient(180deg, #080212 0%, #3b0764 46%, #701a75 72%, #070312 100%)',
        boardBorderClass: 'border-fuchsia-500/80',
        wrapperBgClass: 'bg-fuchsia-950/55',
        tileBgClass: 'bg-purple-950/85',
        tileBorderClass: 'border-fuchsia-900/80',
        particleColors: ['#f0abfc', '#22d3ee', '#e879f9', '#f43f5e'],
        skyPalette: {
          zenith: '#06010f',
          midSky: '#2e0854',
          horizon: '#86198f',
          groundNear: '#1c0933',
          groundFar: '#0c0319',
          accent: '#22d3ee',
          fogHex: 0x3b0764,
          fogDensity: 0.00048,
        },
      };

    case 'dungeon_final':
      return {
        sceneId,
        borderProps: ['voidMonolith', 'spire', 'crystal'],
        envProps: ['voidMonolith', 'spire', 'basaltRock'],
        backdropGradient:
          'linear-gradient(180deg, #06020e 0%, #2a0a4a 48%, #4c1d95 74%, #090314 100%)',
        boardBorderClass: 'border-purple-700/85',
        wrapperBgClass: 'bg-purple-900/60',
        tileBgClass: 'bg-purple-900/80',
        tileBorderClass: 'border-purple-950/80',
        particleColors: ['#c084fc', '#f43f5e', '#a78bfa', '#e879f9'],
        skyPalette: {
          zenith: '#05010c',
          midSky: '#1f083b',
          horizon: '#4c1d95',
          groundNear: '#1b112c',
          groundFar: '#0d0618',
          accent: '#f43f5e',
          fogHex: 0x260c47,
          fogDensity: 0.0005,
        },
      };

    case 'castle_interior':
      return {
        sceneId,
        borderProps: ['torchBrazier', 'skyPillar'],
        envProps: ['torchBrazier', 'skyPillar'],
        backdropGradient:
          'linear-gradient(180deg, #1a0f08 0%, #452410 50%, #78350f 78%, #120904 100%)',
        boardBorderClass: 'border-amber-700/85',
        wrapperBgClass: 'bg-amber-950/65',
        tileBgClass: 'bg-amber-800/80',
        tileBorderClass: 'border-amber-950/80',
        particleColors: ['#fbbf24', '#fed7aa', '#f59e0b', '#fef08a'],
        skyPalette: {
          zenith: '#160d07',
          midSky: '#3b1f0d',
          horizon: '#78350f',
          groundNear: '#451a03',
          groundFar: '#271002',
          accent: '#fbbf24',
          fogHex: 0x3b1e0c,
          fogDensity: 0.00055,
        },
      };

    case 'town_courtyard':
      return {
        sceneId,
        borderProps: ['torchBrazier', 'tree', 'rock'],
        envProps: ['torchBrazier', 'tree', 'rock'],
        backdropGradient:
          'linear-gradient(180deg, #0284c7 0%, #38bdf8 46%, #bae6fd 70%, #334155 100%)',
        boardBorderClass: 'border-slate-400/80',
        wrapperBgClass: 'bg-slate-800/65',
        tileBgClass: 'bg-slate-700/80',
        tileBorderClass: 'border-slate-900/80',
        particleColors: ['#fde047', '#ffffff', '#93c5fd', '#fef08a'],
        skyPalette: {
          zenith: '#0284c7',
          midSky: '#38bdf8',
          horizon: '#bae6fd',
          groundNear: '#475569',
          groundFar: '#334155',
          accent: '#facc15',
          fogHex: 0xaad8f5,
          fogDensity: 0.00034,
          isOutdoorClearSky: true,
        },
      };

    case 'dense_forest':
      return {
        sceneId,
        borderProps: ['pineTree', 'tree', 'rock'],
        envProps: ['pineTree', 'tree', 'pineTree', 'rock'],
        backdropGradient:
          'linear-gradient(180deg, #0a2e1a 0%, #14532d 42%, #064e3b 72%, #041d12 100%)',
        boardBorderClass: 'border-emerald-800/90',
        wrapperBgClass: 'bg-emerald-950/75',
        tileBgClass: 'bg-emerald-900/80',
        tileBorderClass: 'border-emerald-950/90',
        particleColors: ['#34d399', '#bef264', '#fef08a', '#6ee7b7'],
        skyPalette: {
          zenith: '#0c3b22',
          midSky: '#1b6339',
          horizon: '#4ade80',
          groundNear: '#144223',
          groundFar: '#0a2915',
          accent: '#bef264',
          fogHex: 0x164a2c,
          fogDensity: 0.00052,
        },
      };

    case 'desert_sand':
      return {
        sceneId,
        borderProps: ['cactus', 'rock', 'cactus'],
        envProps: ['cactus', 'rock', 'cactus'],
        backdropGradient:
          'linear-gradient(180deg, #0284c7 0%, #38bdf8 46%, #e0f2fe 66%, #d97706 100%)',
        boardBorderClass: 'border-amber-600/90',
        wrapperBgClass: 'bg-amber-800/65',
        tileBgClass: 'bg-amber-600/75',
        tileBorderClass: 'border-amber-900/80',
        particleColors: ['#fde68a', '#f59e0b', '#fef3c7', '#fbbf24'],
        skyPalette: {
          zenith: '#0284c7',
          midSky: '#38bdf8',
          horizon: '#e0f2fe',
          groundNear: '#eab364',
          groundFar: '#c8832c',
          accent: '#fde047',
          fogHex: 0xdbeafe,
          fogDensity: 0.00032,
          isOutdoorClearSky: true,
        },
      };

    case 'rocky_plain':
      return {
        sceneId,
        borderProps: ['boulder', 'rock', 'boulder'],
        envProps: ['boulder', 'rock', 'boulder'],
        backdropGradient:
          'linear-gradient(180deg, #0369a1 0%, #38bdf8 44%, #cbd5e1 68%, #44403c 100%)',
        boardBorderClass: 'border-stone-500/90',
        wrapperBgClass: 'bg-stone-800/70',
        tileBgClass: 'bg-stone-700/80',
        tileBorderClass: 'border-stone-900/85',
        particleColors: ['#e7e5e4', '#a8a29e', '#cbd5e1', '#fde68a'],
        skyPalette: {
          zenith: '#0369a1',
          midSky: '#38bdf8',
          horizon: '#cbd5e1',
          groundNear: '#57534e',
          groundFar: '#44403c',
          accent: '#d6d3d1',
          fogHex: 0xc2cfd9,
          fogDensity: 0.00036,
          isOutdoorClearSky: true,
        },
      };

    case 'bridge_coast':
      return {
        sceneId,
        borderProps: ['rock', 'tree'],
        envProps: ['rock', 'tree'],
        backdropGradient:
          'linear-gradient(180deg, #0284c7 0%, #38bdf8 46%, #bae6fd 68%, #0369a1 100%)',
        boardBorderClass: 'border-amber-700/85',
        wrapperBgClass: 'bg-amber-900/65',
        tileBgClass: 'bg-amber-700/80',
        tileBorderClass: 'border-amber-950/80',
        particleColors: ['#e0f2fe', '#7dd3fc', '#fde047', '#ffffff'],
        skyPalette: {
          zenith: '#0284c7',
          midSky: '#38bdf8',
          horizon: '#bae6fd',
          groundNear: '#0284c7',
          groundFar: '#0369a1',
          accent: '#bae6fd',
          fogHex: 0xaadcf7,
          fogDensity: 0.00034,
          isOutdoorClearSky: true,
        },
      };

    case 'grass_plain':
    default:
      return {
        sceneId: 'grass_plain',
        borderProps: ['tree', 'rock'],
        envProps: ['tree', 'rock', 'tree'],
        backdropGradient:
          'linear-gradient(180deg, #0284c7 0%, #38bdf8 48%, #bae6fd 68%, #15803d 100%)',
        boardBorderClass: 'border-emerald-700/85',
        wrapperBgClass: 'bg-green-900/65',
        tileBgClass: 'bg-green-800/80',
        tileBorderClass: 'border-green-950/80',
        particleColors: ['#fef08a', '#4ade80', '#bae6fd', '#fde047'],
        skyPalette: {
          zenith: '#0284c7',
          midSky: '#38bdf8',
          horizon: '#cff0fe',
          groundNear: '#2d7a2d',
          groundFar: '#1f5e24',
          accent: '#86efac',
          fogHex: 0xbce6fa,
          fogDensity: 0.00032,
          isOutdoorClearSky: true,
        },
      };
  }
};

export const CombatSceneryPropSvg: React.FC<{ propType: CombatSceneryPropType }> = ({ propType }) => {
  switch (propType) {
    case 'tree':
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full">
          <polygon points="16,2 6,16 11,16 4,24 28,24 21,16 26,16" fill="#15803d" stroke="#14532d" strokeWidth="1.5" />
          <polygon points="16,4 11,14 14,14 9,21 20,21 17,14 20,14" fill="#22c55e" opacity="0.45" />
          <rect x="13" y="24" width="6" height="7" fill="#78350f" stroke="#451a03" strokeWidth="1" />
        </svg>
      );

    case 'pineTree':
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full">
          <polygon points="16,1 8,12 12,12 6,19 10,19 4,26 28,26 22,19 26,19 20,12 24,12" fill="#065f46" stroke="#022c22" strokeWidth="1.4" />
          <polygon points="16,3 11,11 14,11 9,18 19,18 16,11 19,11" fill="#10b981" opacity="0.45" />
          <rect x="13.5" y="25.5" width="5" height="5.5" fill="#451a03" stroke="#271002" strokeWidth="1" />
        </svg>
      );

    case 'cactus':
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full">
          <rect x="13" y="6" width="6" height="22" rx="3" fill="#15803d" stroke="#052e16" strokeWidth="1.3" />
          <path d="M13,18 L8,18 C6.5,18 6,16.5 6,15 L6,11 C6,9.8 7,9 8,9 C9,9 10,9.8 10,11 L10,14 L13,14 Z" fill="#16a34a" stroke="#052e16" strokeWidth="1.2" />
          <path d="M19,16 L24,16 C25.5,16 26,14.5 26,13 L26,9 C26,7.8 25,7 24,7 C23,7 22,7.8 22,9 L22,12 L19,12 Z" fill="#16a34a" stroke="#052e16" strokeWidth="1.2" />
          <line x1="15" y1="8" x2="15" y2="26" stroke="#4ade80" strokeWidth="1" opacity="0.6" />
        </svg>
      );

    case 'boulder':
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full">
          <polygon points="4,26 3,17 9,9 19,7 27,13 29,25" fill="#57534e" stroke="#1c1917" strokeWidth="1.6" />
          <polygon points="9,9 19,7 20,17 12,24 4,26 3,17" fill="#78716c" opacity="0.7" />
          <polygon points="19,19 24,15 28,22 25,26 17,26" fill="#44403c" stroke="#1c1917" strokeWidth="1.1" />
          <line x1="10" y1="14" x2="15" y2="18" stroke="#d6d3d1" strokeWidth="1.2" opacity="0.6" />
        </svg>
      );

    case 'crystal':
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full">
          <polygon points="16,2 26,12 22,28 10,28 6,12" fill="#38bdf8" stroke="#0284c7" strokeWidth="1.5" />
          <polygon points="16,2 20,12 16,28 12,12" fill="#bae6fd" opacity="0.7" />
          <polygon points="7,17 11,14 12,28 8,28" fill="#0ea5e9" stroke="#0369a1" strokeWidth="1" />
        </svg>
      );

    case 'spire':
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full">
          <polygon points="16,2 25,28 7,28" fill="#450a0a" stroke="#1c0808" strokeWidth="1.5" />
          <polygon points="16,2 21,28 11,28" fill="#991b1b" />
          <polygon points="16,8 19,27 13,27" fill="#f97316" opacity="0.75" />
          <polygon points="16,14 17.5,27 14.5,27" fill="#fde047" opacity="0.85" />
        </svg>
      );

    case 'basaltRock':
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full">
          <polygon points="6,26 4,17 10,9 21,8 28,16 26,26" fill="#292524" stroke="#0c0a09" strokeWidth="1.6" />
          <polygon points="10,9 19,14 15,24 6,26 4,17" fill="#44403c" opacity="0.7" />
          <polyline points="14,13 17,18 14,23" fill="none" stroke="#f97316" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    case 'magmaPool':
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full">
          <ellipse cx="16" cy="21" rx="13" ry="7" fill="#292524" stroke="#0c0a09" strokeWidth="1.5" />
          <ellipse cx="16" cy="21" rx="10" ry="5" fill="#ea580c" />
          <ellipse cx="16" cy="21" rx="6.5" ry="3" fill="#facc15" opacity="0.9" />
          <circle cx="11" cy="19" r="1.4" fill="#fef08a" />
          <circle cx="21" cy="22" r="1.1" fill="#fef08a" />
        </svg>
      );

    case 'coral':
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full">
          <path
            d="M14,28 L14,18 L9,12 L11,9 L15,15 L15,6 L18,6 L18,14 L23,9 L25,11 L19,18 L19,28 Z"
            fill="#fb7185"
            stroke="#9f1239"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <circle cx="10" cy="10" r="1.5" fill="#fda4af" />
          <circle cx="16.5" cy="5.5" r="1.5" fill="#fda4af" />
          <circle cx="24" cy="10" r="1.5" fill="#fda4af" />
        </svg>
      );

    case 'stalagmite':
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full">
          <polygon points="12,5 18,28 6,28" fill="#57534e" stroke="#292524" strokeWidth="1.5" />
          <polygon points="12,5 15,28 9,28" fill="#a8a29e" opacity="0.45" />
          <polygon points="21,11 27,28 15,28" fill="#44403c" stroke="#1c1917" strokeWidth="1.4" />
          <polygon points="21,11 23,28 19,28" fill="#d97706" opacity="0.45" />
        </svg>
      );

    case 'skyPillar':
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full">
          <rect x="8" y="25" width="16" height="4" rx="1" fill="#94a3b8" stroke="#334155" strokeWidth="1.3" />
          <rect x="10" y="7" width="12" height="18" fill="#e2e8f0" stroke="#475569" strokeWidth="1.3" />
          <line x1="14" y1="8" x2="14" y2="24" stroke="#94a3b8" strokeWidth="1.2" />
          <line x1="18" y1="8" x2="18" y2="24" stroke="#94a3b8" strokeWidth="1.2" />
          <rect x="7" y="4" width="18" height="4" rx="1" fill="#cbd5e1" stroke="#334155" strokeWidth="1.3" />
          <rect x="11" y="5" width="10" height="1.5" fill="#facc15" />
        </svg>
      );

    case 'cloudCluster':
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full">
          <path
            d="M7,24 C4,24 3,20 5,18 C5,14 9,11 13,12 C15,8 21,8 23,13 C27,13 29,17 28,21 C27,24 25,24 22,24 Z"
            fill="#f1f5f9"
            stroke="#64748b"
            strokeWidth="1.4"
          />
          <path
            d="M8,22 C11,19 20,19 25,22 Z"
            fill="#bae6fd"
            opacity="0.7"
          />
        </svg>
      );

    case 'voidMonolith':
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full">
          <polygon points="16,2 23,9 21,28 11,28 9,9" fill="#1e1b4b" stroke="#09071a" strokeWidth="1.6" />
          <polygon points="16,2 20,9 18,28 14,28 12,9" fill="#4c1d95" opacity="0.7" />
          <polygon points="16,9 18.5,14 16,21 13.5,14" fill="#e879f9" stroke="#f0abfc" strokeWidth="0.8" />
        </svg>
      );

    case 'torchBrazier':
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full">
          <polygon points="11,28 21,28 19,20 13,20" fill="#44403c" stroke="#1c1917" strokeWidth="1.3" />
          <polygon points="9,16 23,16 20,21 12,21" fill="#57534e" stroke="#1c1917" strokeWidth="1.3" />
          <path d="M16,5 C20,10 21,14 16,16 C11,14 12,10 16,5 Z" fill="#f97316" stroke="#c2410c" strokeWidth="1" />
          <path d="M16,8 C18,11 18.5,14 16,15.5 C13.5,14 14,11 16,8 Z" fill="#fde047" />
        </svg>
      );

    case 'rock':
    default:
      return (
        <svg viewBox="0 0 32 32" className="w-full h-full">
          <polygon points="8,24 5,16 12,8 22,9 28,18 24,25" fill="#64748b" stroke="#334155" strokeWidth="1.5" />
          <polygon points="12,8 20,14 15,22 8,24 5,16" fill="#94a3b8" opacity="0.5" />
        </svg>
      );
  }
};
