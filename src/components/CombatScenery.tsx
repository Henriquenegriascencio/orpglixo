import React from 'react';
import { MapId } from '../types';

export type CombatSceneryPropType =
  | 'tree'
  | 'rock'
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

export type CombatBiomeProfile = {
  borderProps: CombatSceneryPropType[];
  envProps: CombatSceneryPropType[];
  backdropGradient: string;
  boardBorderClass: string;
  particleColors: string[];
};

export const getCombatBiomeProfile = (mapId: MapId): CombatBiomeProfile => {
  if (mapId.startsWith('DUNGEON_FOGO')) {
    return {
      borderProps: ['spire', 'basaltRock', 'magmaPool'],
      envProps: ['spire', 'basaltRock', 'magmaPool', 'spire'],
      backdropGradient:
        'radial-gradient(circle at 50% 62%, rgba(234, 88, 12, 0.34) 0%, rgba(127, 29, 29, 0.38) 38%, rgba(14, 6, 6, 0.96) 78%, #070303 100%)',
      boardBorderClass: 'border-orange-900/90',
      particleColors: ['#fb923c', '#ef4444', '#fde047', '#f97316']
    };
  }

  if (mapId.startsWith('DUNGEON_AGUA')) {
    return {
      borderProps: ['crystal', 'coral', 'rock'],
      envProps: ['coral', 'crystal', 'rock'],
      backdropGradient:
        'radial-gradient(circle at 50% 52%, rgba(6, 182, 212, 0.30) 0%, rgba(12, 74, 110, 0.44) 42%, rgba(3, 12, 26, 0.96) 80%, #020814 100%)',
      boardBorderClass: 'border-cyan-800/80',
      particleColors: ['#38bdf8', '#22d3ee', '#bae6fd', '#67e8f9']
    };
  }

  if (mapId.startsWith('DUNGEON_TERRA')) {
    return {
      borderProps: ['stalagmite', 'rock', 'crystal'],
      envProps: ['stalagmite', 'rock', 'crystal'],
      backdropGradient:
        'radial-gradient(circle at 50% 55%, rgba(180, 120, 48, 0.26) 0%, rgba(68, 48, 28, 0.42) 42%, rgba(14, 10, 8, 0.97) 80%, #080605 100%)',
      boardBorderClass: 'border-amber-900/80',
      particleColors: ['#fbbf24', '#d97706', '#a3e635', '#fde68a']
    };
  }

  if (mapId.startsWith('DUNGEON_AR')) {
    return {
      borderProps: ['skyPillar', 'cloudCluster', 'crystal'],
      envProps: ['cloudCluster', 'skyPillar', 'crystal'],
      backdropGradient:
        'radial-gradient(circle at 50% 45%, rgba(125, 211, 252, 0.32) 0%, rgba(30, 58, 138, 0.40) 44%, rgba(11, 18, 36, 0.96) 82%, #060b18 100%)',
      boardBorderClass: 'border-sky-300/60',
      particleColors: ['#e0f2fe', '#7dd3fc', '#f8fafc', '#bae6fd']
    };
  }

  if (mapId.startsWith('DUNGEON_PRELUDIO')) {
    return {
      borderProps: ['torchBrazier', 'stalagmite', 'rock'],
      envProps: ['stalagmite', 'torchBrazier', 'rock'],
      backdropGradient:
        'radial-gradient(circle at 50% 54%, rgba(217, 119, 6, 0.24) 0%, rgba(68, 64, 60, 0.38) 40%, rgba(15, 13, 12, 0.96) 80%, #090807 100%)',
      boardBorderClass: 'border-stone-600/90',
      particleColors: ['#fbbf24', '#f59e0b', '#d6d3d1', '#fde68a']
    };
  }

  if (mapId.startsWith('DUNGEON_DESAFIO')) {
    return {
      borderProps: ['skyPillar', 'torchBrazier', 'crystal'],
      envProps: ['skyPillar', 'crystal', 'torchBrazier'],
      backdropGradient:
        'radial-gradient(circle at 50% 52%, rgba(99, 102, 241, 0.28) 0%, rgba(49, 46, 129, 0.42) 42%, rgba(10, 12, 32, 0.96) 80%, #050614 100%)',
      boardBorderClass: 'border-indigo-700/90',
      particleColors: ['#818cf8', '#38bdf8', '#fde047', '#c7d2fe']
    };
  }

  if (mapId.startsWith('DUNGEON_FINAL') || mapId === 'SECRET_RIFT') {
    return {
      borderProps: ['voidMonolith', 'spire', 'crystal'],
      envProps: ['voidMonolith', 'spire', 'basaltRock'],
      backdropGradient:
        'radial-gradient(circle at 50% 52%, rgba(168, 85, 247, 0.32) 0%, rgba(88, 28, 135, 0.42) 42%, rgba(12, 4, 24, 0.97) 80%, #05020c 100%)',
      boardBorderClass: 'border-purple-800/80',
      particleColors: ['#c084fc', '#f43f5e', '#a78bfa', '#e879f9']
    };
  }

  if (mapId.startsWith('INTERIOR_')) {
    return {
      borderProps: ['torchBrazier', 'rock'],
      envProps: ['torchBrazier', 'rock'],
      backdropGradient:
        'radial-gradient(circle at 50% 55%, rgba(217, 119, 6, 0.24) 0%, rgba(92, 54, 20, 0.38) 42%, rgba(18, 11, 6, 0.96) 80%, #0a0603 100%)',
      boardBorderClass: 'border-amber-800/80',
      particleColors: ['#fbbf24', '#fed7aa', '#f59e0b', '#fef08a']
    };
  }

  if (mapId.startsWith('TOWN_')) {
    return {
      borderProps: ['torchBrazier', 'tree', 'rock'],
      envProps: ['torchBrazier', 'tree', 'rock'],
      backdropGradient:
        'radial-gradient(circle at 50% 52%, rgba(16, 185, 129, 0.22) 0%, rgba(17, 68, 56, 0.38) 42%, rgba(6, 18, 20, 0.96) 80%, #030a0c 100%)',
      boardBorderClass: 'border-emerald-800/80',
      particleColors: ['#fde047', '#34d399', '#93c5fd', '#fef08a']
    };
  }

  if (mapId === 'FOREST_PROLOGUE') {
    return {
      borderProps: ['tree', 'rock'],
      envProps: ['tree', 'tree', 'rock'],
      backdropGradient:
        'radial-gradient(circle at 50% 52%, rgba(16, 185, 129, 0.26) 0%, rgba(6, 78, 59, 0.42) 42%, rgba(4, 18, 12, 0.96) 80%, #020a06 100%)',
      boardBorderClass: 'border-emerald-900/90',
      particleColors: ['#34d399', '#bef264', '#fef08a', '#6ee7b7']
    };
  }

  // OVERWORLD default
  return {
    borderProps: ['tree', 'rock'],
    envProps: ['tree', 'rock'],
    backdropGradient:
      'radial-gradient(circle at 50% 52%, rgba(34, 197, 94, 0.22) 0%, rgba(20, 83, 45, 0.38) 42%, rgba(6, 16, 14, 0.96) 80%, #030807 100%)',
    boardBorderClass: 'border-emerald-800/80',
    particleColors: ['#fef08a', '#34d399', '#7dd3fc', '#fde047']
  };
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
