import React from 'react';
import { motion } from 'motion/react';
import { MagicCategory } from '../utils/magicData';

// ==========================================
// 1. FF6 MAGIC CATEGORY & ELEMENT ICONS
// ==========================================

export type MagicElement = 'fire' | 'ice' | 'lightning' | 'holy' | 'poison' | 'earth' | 'wind' | 'neutral';

interface FF6MagicIconProps {
  category?: MagicCategory;
  element?: MagicElement;
  size?: number;
  className?: string;
}

export const FF6MagicIcon: React.FC<FF6MagicIconProps> = ({
  category,
  element,
  size = 18,
  className = ''
}) => {
  // 1. ELEMENT ICONS (Pixel-art SVG rendering)
  if (element === 'fire') {
    return (
      <span className={`inline-flex items-center justify-center flex-shrink-0 ${className}`} style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className="drop-shadow-[1px_1px_0_#000]">
          {/* Outer red flame */}
          <path d="M8 1 C7 4 4 6 4 9 C4 12 6 15 8 15 C10 15 12 12 12 9 C12 6 9 4 8 1 Z" fill="#ef4444" />
          {/* Inner orange flame */}
          <path d="M8 5 C7 7 6 8 6 10 C6 12 7 14 8 14 C9 14 10 12 10 10 C10 8 9 7 8 5 Z" fill="#f97316" />
          {/* Core yellow spark */}
          <path d="M8 8 C7.5 9.5 7 10.5 7 12 C7 13 7.5 13.5 8 13.5 C8.5 13.5 9 13 9 12 C9 10.5 8.5 9.5 8 8 Z" fill="#fef08a" />
        </svg>
      </span>
    );
  }

  if (element === 'ice') {
    return (
      <span className={`inline-flex items-center justify-center flex-shrink-0 ${className}`} style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className="drop-shadow-[1px_1px_0_#000]">
          {/* Crystal Snowflake */}
          <path d="M8 1 L8 15 M1 8 L15 8 M3 3 L13 13 M3 13 L13 3" stroke="#38bdf8" strokeWidth="2" strokeLinecap="square" />
          <path d="M6 3 L8 1 L10 3 M6 13 L8 15 L10 13 M3 6 L1 8 L3 10 M13 6 L15 8 L13 10" stroke="#bae6fd" strokeWidth="1.2" />
          <rect x="7" y="7" width="2" height="2" fill="#ffffff" />
        </svg>
      </span>
    );
  }

  if (element === 'lightning') {
    return (
      <span className={`inline-flex items-center justify-center flex-shrink-0 ${className}`} style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className="drop-shadow-[1px_1px_0_#000]">
          {/* Golden Lightning Bolt */}
          <polygon points="9,1 3,9 8,9 6,15 13,7 8,7" fill="#fbbf24" stroke="#d97706" strokeWidth="1" strokeLinejoin="miter" />
          <polygon points="8.5,3 4.5,8.5 7.5,8.5 6.5,13 11.5,7.5 8,7.5" fill="#fef08a" />
        </svg>
      </span>
    );
  }

  if (element === 'holy') {
    return (
      <span className={`inline-flex items-center justify-center flex-shrink-0 ${className}`} style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className="drop-shadow-[1px_1px_0_#000]">
          {/* Radiant Holy Sun / Diamond */}
          <polygon points="8,1 10,6 15,8 10,10 8,15 6,10 1,8 6,6" fill="#fef08a" stroke="#ca8a04" strokeWidth="0.8" />
          <polygon points="8,3 9.5,6.5 13,8 9.5,9.5 8,13 6.5,9.5 3,8 6.5,6.5" fill="#ffffff" />
          <circle cx="8" cy="8" r="2" fill="#ffffff" />
        </svg>
      </span>
    );
  }

  if (element === 'earth') {
    return (
      <span className={`inline-flex items-center justify-center flex-shrink-0 ${className}`} style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className="drop-shadow-[1px_1px_0_#000]">
          {/* Earth Boulder / Tectonic Monolith */}
          <polygon points="8,2 14,7 12,14 4,14 2,7" fill="#78350f" stroke="#451a03" strokeWidth="1" />
          <polygon points="8,4 12,8 10,12 5,12 4,8" fill="#b45309" />
          <polygon points="8,4 10,8 7,12 5,8" fill="#d97706" />
        </svg>
      </span>
    );
  }

  if (element === 'poison') {
    return (
      <span className={`inline-flex items-center justify-center flex-shrink-0 ${className}`} style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className="drop-shadow-[1px_1px_0_#000]">
          {/* Toxic Poison Droplet / Vial */}
          <path d="M8 2 C8 2 3 8 3 11 C3 13.8 5.2 15 8 15 C10.8 15 13 13.8 13 11 C13 8 8 2 8 2 Z" fill="#9333ea" stroke="#581c87" strokeWidth="1" />
          <circle cx="6.5" cy="11.5" r="1.5" fill="#e9d5ff" />
          <circle cx="9.5" cy="9.5" r="1" fill="#c084fc" />
        </svg>
      </span>
    );
  }

  // 2. CATEGORY ICONS (FF6 White Pearl, Black Ruby Orb, Gray Swirl Orb)
  if (category === 'Cura') {
    return (
      <span className={`inline-flex items-center justify-center flex-shrink-0 ${className}`} style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className="drop-shadow-[1px_1px_0_#000]">
          {/* FF6 White Magic Orb (Luminous Pearl with specular gleam) */}
          <circle cx="8" cy="8" r="6" fill="url(#ff6WhiteMagicGrad)" stroke="#1e293b" strokeWidth="1" />
          <ellipse cx="6" cy="5.5" rx="2" ry="1.2" fill="#ffffff" />
          <circle cx="10" cy="10" r="0.8" fill="#e2e8f0" />
          <defs>
            <radialGradient id="ff6WhiteMagicGrad" cx="35%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="50%" stopColor="#cbd5e1" />
              <stop offset="100%" stopColor="#64748b" />
            </radialGradient>
          </defs>
        </svg>
      </span>
    );
  }

  if (category === 'Ataque') {
    return (
      <span className={`inline-flex items-center justify-center flex-shrink-0 ${className}`} style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className="drop-shadow-[1px_1px_0_#000]">
          {/* FF6 Black Magic Orb (Dark Obsidian with crimson inner flame) */}
          <circle cx="8" cy="8" r="6" fill="url(#ff6BlackMagicGrad)" stroke="#09090b" strokeWidth="1" />
          <ellipse cx="6" cy="5.5" rx="2" ry="1.2" fill="#f87171" opacity="0.8" />
          <circle cx="7" cy="7" r="1" fill="#fef08a" />
          <defs>
            <radialGradient id="ff6BlackMagicGrad" cx="35%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="45%" stopColor="#7f1d1d" />
              <stop offset="100%" stopColor="#09090b" />
            </radialGradient>
          </defs>
        </svg>
      </span>
    );
  }

  // Efeito / Gray Status Magic
  return (
    <span className={`inline-flex items-center justify-center flex-shrink-0 ${className}`} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className="drop-shadow-[1px_1px_0_#000]">
        {/* FF6 Gray / Effect Magic Orb (Mystic Slate Swirl) */}
        <circle cx="8" cy="8" r="6" fill="url(#ff6GrayMagicGrad)" stroke="#0f172a" strokeWidth="1" />
        <path d="M5 8 C5 6.3 6.3 5 8 5 C9.7 5 11 6.3 11 8 C11 9.7 9.7 11 8 11" stroke="#cbd5e1" strokeWidth="1.2" strokeLinecap="round" />
        <defs>
          <radialGradient id="ff6GrayMagicGrad" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#94a3b8" />
            <stop offset="60%" stopColor="#475569" />
            <stop offset="100%" stopColor="#1e293b" />
          </radialGradient>
        </defs>
      </svg>
    </span>
  );
};

// ==========================================
// 2. FF6 ACTION & MENU ICONS
// ==========================================

export type ActionIconType = 
  | 'sword' 
  | 'magic' 
  | 'wand'
  | 'sparkle'
  | 'item' 
  | 'skill' 
  | 'shield' 
  | 'helmet'
  | 'armor'
  | 'relic'
  | 'boot' 
  | 'escape' 
  | 'potion' 
  | 'inn' 
  | 'shop' 
  | 'forge' 
  | 'gold'
  | 'chest'
  | 'town'
  | 'map'
  | 'dungeon'
  | 'bestiary'
  | 'trophy';

export const FF6ActionIcon: React.FC<{ type: ActionIconType; size?: number; className?: string }> = ({
  type,
  size = 18,
  className = ''
}) => {
  if (type === 'sword') {
    return (
      <span className={`inline-flex items-center justify-center flex-shrink-0 ${className}`} style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className="drop-shadow-[1px_1px_0_#000]">
          {/* Classic FF6 Broadsword */}
          <path d="M14 2 L12 2 L6 8 L6 10 L8 10 L14 4 Z" fill="#e2e8f0" stroke="#0f172a" strokeWidth="0.8" />
          <path d="M13 3 L7 9" stroke="#ffffff" strokeWidth="0.8" />
          <path d="M5 9 L4 10 L6 12 L7 11 Z" fill="#fbbf24" stroke="#78350f" strokeWidth="0.8" />
          <path d="M4 11 L2 13 L3 14 L5 12 Z" fill="#78350f" stroke="#000" strokeWidth="0.8" />
          <circle cx="2" cy="14" r="1" fill="#fbbf24" />
        </svg>
      </span>
    );
  }

  if (type === 'helmet') {
    return (
      <span className={`inline-flex items-center justify-center flex-shrink-0 ${className}`} style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className="drop-shadow-[1px_1px_0_#000]">
          {/* FF6 Knight Helmet */}
          <path d="M4 11 C4 6 5.5 3 8 3 C10.5 3 12 6 12 11 Z" fill="#94a3b8" stroke="#0f172a" strokeWidth="0.8" />
          <path d="M2 11 L14 11 L13 13 L3 13 Z" fill="#64748b" stroke="#0f172a" strokeWidth="0.8" />
          <rect x="5" y="7" width="6" height="2" fill="#0f172a" />
          <circle cx="8" cy="4.5" r="1.2" fill="#fbbf24" />
        </svg>
      </span>
    );
  }

  if (type === 'armor') {
    return (
      <span className={`inline-flex items-center justify-center flex-shrink-0 ${className}`} style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className="drop-shadow-[1px_1px_0_#000]">
          {/* FF6 Body Armor / Mail */}
          <path d="M5 2 L8 5 L11 2 L14 5 L12 14 L4 14 L2 5 Z" fill="#64748b" stroke="#0f172a" strokeWidth="0.8" />
          <path d="M6 5 L10 5 L9 13 L7 13 Z" fill="#cbd5e1" />
          <line x1="4" y1="8" x2="12" y2="8" stroke="#fbbf24" strokeWidth="0.8" />
        </svg>
      </span>
    );
  }

  if (type === 'relic') {
    return (
      <span className={`inline-flex items-center justify-center flex-shrink-0 ${className}`} style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className="drop-shadow-[1px_1px_0_#000]">
          {/* FF6 Relic Ring / Gem */}
          <circle cx="8" cy="9" r="5" stroke="#fbbf24" strokeWidth="1.6" fill="none" />
          <polygon points="8,2 10,4 8,6 6,4" fill="#38bdf8" stroke="#0369a1" strokeWidth="0.6" />
          <circle cx="8" cy="4" r="0.8" fill="#ffffff" />
        </svg>
      </span>
    );
  }

  if (type === 'magic' || type === 'wand') {
    return (
      <span className={`inline-flex items-center justify-center flex-shrink-0 ${className}`} style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className="drop-shadow-[1px_1px_0_#000]">
          {/* FF6 Arcane Wand */}
          <line x1="3" y1="13" x2="11" y2="5" stroke="#a16207" strokeWidth="2" strokeLinecap="round" />
          <circle cx="12" cy="4" r="3" fill="#c084fc" stroke="#581c87" strokeWidth="0.8" />
          <polygon points="12,1 13,3 15,4 13,5 12,7 11,5 9,4 11,3" fill="#fef08a" />
        </svg>
      </span>
    );
  }

  if (type === 'sparkle') {
    return (
      <span className={`inline-flex items-center justify-center flex-shrink-0 ${className}`} style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className="drop-shadow-[1px_1px_0_#000]">
          <polygon points="8,1 10,5 15,8 10,11 8,15 6,11 1,8 6,5" fill="#f59e0b" stroke="#78350f" strokeWidth="0.8" />
          <polygon points="8,3 9.5,6.5 13,8 9.5,9.5 8,13 6.5,9.5 3,8 6.5,6.5" fill="#fef08a" />
          <circle cx="8" cy="8" r="1.5" fill="#ffffff" />
        </svg>
      </span>
    );
  }

  if (type === 'item' || type === 'potion') {
    return (
      <span className={`inline-flex items-center justify-center flex-shrink-0 ${className}`} style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className="drop-shadow-[1px_1px_0_#000]">
          {/* FF6 Potion Flask */}
          <rect x="6" y="2" width="4" height="2" fill="#78350f" stroke="#000" strokeWidth="0.6" />
          <rect x="7" y="4" width="2" height="2" fill="#94a3b8" />
          <path d="M5 6 L11 6 L13 13 L3 13 Z" fill="#38bdf8" stroke="#0369a1" strokeWidth="0.8" />
          <path d="M4.5 9 L11.5 9 L12.2 12 L3.8 12 Z" fill="#0284c7" />
          <circle cx="6" cy="10.5" r="1" fill="#ffffff" opacity="0.8" />
        </svg>
      </span>
    );
  }

  if (type === 'skill') {
    return (
      <span className={`inline-flex items-center justify-center flex-shrink-0 ${className}`} style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className="drop-shadow-[1px_1px_0_#000]">
          {/* FF6 Crossed Dual Daggers / Starburst */}
          <polygon points="8,1 10,5 15,8 10,11 8,15 6,11 1,8 6,5" fill="#f59e0b" stroke="#78350f" strokeWidth="0.8" />
          <polygon points="8,3 9.5,6.5 13,8 9.5,9.5 8,13 6.5,9.5 3,8 6.5,6.5" fill="#fef08a" />
          <circle cx="8" cy="8" r="1.5" fill="#ffffff" />
        </svg>
      </span>
    );
  }

  if (type === 'shield') {
    return (
      <span className={`inline-flex items-center justify-center flex-shrink-0 ${className}`} style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className="drop-shadow-[1px_1px_0_#000]">
          {/* FF6 Knight Shield */}
          <path d="M3 2 L13 2 L13 8 C13 12 8 15 8 15 C8 15 3 12 3 8 Z" fill="#3b82f6" stroke="#1e3a8a" strokeWidth="1" />
          <path d="M5 4 L11 4 L11 8 C11 10.5 8 12.5 8 12.5 C8 12.5 5 10.5 5 8 Z" fill="#60a5fa" />
          <path d="M8 4 L8 12.5" stroke="#fbbf24" strokeWidth="1" />
          <path d="M5 7 L11 7" stroke="#fbbf24" strokeWidth="1" />
        </svg>
      </span>
    );
  }

  if (type === 'boot') {
    return (
      <span className={`inline-flex items-center justify-center flex-shrink-0 ${className}`} style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className="drop-shadow-[1px_1px_0_#000]">
          {/* FF6 Winged Speed Boot */}
          <path d="M5 3 L9 3 L9 8 L13 10 L13 13 L4 13 L4 5 Z" fill="#a16207" stroke="#451a03" strokeWidth="0.8" />
          <path d="M5 11 L12 11" stroke="#fbbf24" strokeWidth="1" />
          {/* Wing attachment */}
          <path d="M3 3 C1 4 1 7 4 7 C2 7 2 9 5 9" stroke="#38bdf8" strokeWidth="1.2" fill="none" strokeLinecap="round" />
        </svg>
      </span>
    );
  }

  if (type === 'escape') {
    return (
      <span className={`inline-flex items-center justify-center flex-shrink-0 ${className}`} style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className="drop-shadow-[1px_1px_0_#000]">
          {/* Escape / Dash Wings */}
          <path d="M2 8 L8 3 L8 7 L14 7 L14 9 L8 9 L8 13 Z" fill="#ef4444" stroke="#991b1b" strokeWidth="0.8" />
          <path d="M4 8 L7 5.5 L7 7.5 L12 7.5 L12 8.5 L7 8.5 L7 10.5 Z" fill="#fca5a5" />
        </svg>
      </span>
    );
  }

  if (type === 'gold') {
    return (
      <span className={`inline-flex items-center justify-center flex-shrink-0 ${className}`} style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className="drop-shadow-[1px_1px_0_#000]">
          {/* FF6 Gold Coin */}
          <circle cx="8" cy="8" r="6" fill="#eab308" stroke="#713f12" strokeWidth="1" />
          <circle cx="8" cy="8" r="4.2" fill="#facc15" stroke="#ca8a04" strokeWidth="0.8" />
          <rect x="7" y="5" width="2" height="6" fill="#854d0e" />
          <rect x="6" y="6" width="4" height="1.5" fill="#854d0e" />
          <rect x="6" y="8.5" width="4" height="1.5" fill="#854d0e" />
        </svg>
      </span>
    );
  }

  if (type === 'inn') {
    return (
      <span className={`inline-flex items-center justify-center flex-shrink-0 ${className}`} style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className="drop-shadow-[1px_1px_0_#000]">
          {/* FF6 Inn Bed */}
          <rect x="2" y="8" width="12" height="5" rx="1" fill="#3b82f6" stroke="#1e3a8a" strokeWidth="0.8" />
          <rect x="2" y="5" width="4" height="4" rx="1" fill="#ffffff" stroke="#94a3b8" strokeWidth="0.8" />
          <rect x="1" y="4" width="2" height="10" fill="#78350f" stroke="#000" strokeWidth="0.6" />
          <rect x="13" y="6" width="2" height="8" fill="#78350f" stroke="#000" strokeWidth="0.6" />
        </svg>
      </span>
    );
  }

  if (type === 'forge') {
    return (
      <span className={`inline-flex items-center justify-center flex-shrink-0 ${className}`} style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className="drop-shadow-[1px_1px_0_#000]">
          {/* FF6 Forge Anvil & Hammer */}
          <path d="M2 9 L14 9 L13 11 L10 11 L11 14 L5 14 L6 11 L3 11 Z" fill="#64748b" stroke="#0f172a" strokeWidth="0.8" />
          <path d="M4 4 L8 2 L10 4 L6 6 Z" fill="#94a3b8" stroke="#0f172a" strokeWidth="0.6" />
          <path d="M7 4 L13 10" stroke="#78350f" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </span>
    );
  }

  if (type === 'chest') {
    return (
      <span className={`inline-flex items-center justify-center flex-shrink-0 ${className}`} style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className="drop-shadow-[1px_1px_0_#000]" style={{ imageRendering: 'pixelated' }}>
          <rect x="2" y="4" width="12" height="9" rx="1" fill="#78350f" stroke="#090d16" strokeWidth="1" />
          <rect x="2" y="4" width="12" height="4" fill="#b45309" stroke="#090d16" strokeWidth="0.8" />
          <rect x="2" y="7" width="12" height="1.5" fill="#facc15" />
          <rect x="4" y="4" width="1.5" height="9" fill="#eab308" />
          <rect x="10.5" y="4" width="1.5" height="9" fill="#eab308" />
          <rect x="6.5" y="6.5" width="3" height="3" fill="#fef08a" stroke="#090d16" strokeWidth="0.7" />
          <rect x="7.5" y="7.5" width="1" height="1.5" fill="#090d16" />
          <rect x="12" y="1" width="1" height="3" fill="#fef08a" />
          <rect x="11" y="2" width="3" height="1" fill="#fef08a" />
        </svg>
      </span>
    );
  }

  if (type === 'town') {
    return (
      <span className={`inline-flex items-center justify-center flex-shrink-0 ${className}`} style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className="drop-shadow-[1px_1px_0_#000]" style={{ imageRendering: 'pixelated' }}>
          <rect x="2" y="6" width="3" height="8" fill="#94a3b8" stroke="#090d16" strokeWidth="0.8" />
          <rect x="11" y="6" width="3" height="8" fill="#94a3b8" stroke="#090d16" strokeWidth="0.8" />
          <rect x="5" y="7" width="6" height="7" fill="#64748b" stroke="#090d16" strokeWidth="0.8" />
          <polygon points="8,2 12,7 4,7" fill="#ef4444" stroke="#090d16" strokeWidth="0.8" />
          <rect x="6.5" y="10" width="3" height="4" fill="#090d16" />
          <rect x="8" y="0" width="1" height="2" fill="#facc15" />
        </svg>
      </span>
    );
  }

  if (type === 'map') {
    return (
      <span className={`inline-flex items-center justify-center flex-shrink-0 ${className}`} style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className="drop-shadow-[1px_1px_0_#000]" style={{ imageRendering: 'pixelated' }}>
          <polygon points="2,4 6,2 10,4 14,2 14,12 10,14 6,12 2,14" fill="#fde68a" stroke="#090d16" strokeWidth="0.9" />
          <line x1="6" y1="2" x2="6" y2="12" stroke="#b45309" strokeWidth="0.8" />
          <line x1="10" y1="4" x2="10" y2="14" stroke="#b45309" strokeWidth="0.8" />
          <circle cx="4.2" cy="7.5" r="1.1" fill="#0284c7" />
          <path d="M10.5 6.5 L12.5 8.5 M12.5 6.5 L10.5 8.5" stroke="#dc2626" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </span>
    );
  }

  if (type === 'dungeon') {
    return (
      <span className={`inline-flex items-center justify-center flex-shrink-0 ${className}`} style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className="drop-shadow-[1px_1px_0_#000]" style={{ imageRendering: 'pixelated' }}>
          <polygon points="8,2 14,14 2,14" fill="#475569" stroke="#090d16" strokeWidth="0.9" />
          <path d="M5.5 14 L5.5 10 C5.5 8 10.5 8 10.5 10 L10.5 14 Z" fill="#090d16" />
          <circle cx="8" cy="11" r="1.4" fill="#a855f7" />
          <rect x="3" y="9" width="1.5" height="2" fill="#f59e0b" />
          <rect x="11.5" y="9" width="1.5" height="2" fill="#f59e0b" />
        </svg>
      </span>
    );
  }

  if (type === 'bestiary') {
    return (
      <span className={`inline-flex items-center justify-center flex-shrink-0 ${className}`} style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className="drop-shadow-[1px_1px_0_#000]" style={{ imageRendering: 'pixelated' }}>
          <rect x="3" y="2" width="10" height="12" rx="1" fill="#991b1b" stroke="#090d16" strokeWidth="0.9" />
          <rect x="3" y="2" width="2.2" height="12" fill="#450a0a" />
          <polygon points="9,5 10.5,7.5 9,10 7.5,7.5" fill="#facc15" stroke="#78350f" strokeWidth="0.5" />
          <line x1="6" y1="12" x2="11" y2="12" stroke="#fde047" strokeWidth="0.9" />
        </svg>
      </span>
    );
  }

  if (type === 'trophy') {
    return (
      <span className={`inline-flex items-center justify-center flex-shrink-0 ${className}`} style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className="drop-shadow-[1px_1px_0_#000]" style={{ imageRendering: 'pixelated' }}>
          <path d="M4 2 H12 V7 C12 9.5 10.2 11 8 11 C5.8 11 4 9.5 4 7 Z" fill="#facc15" stroke="#78350f" strokeWidth="0.9" />
          <path d="M4 3.5 H2 V6 C2 7.2 2.9 8 4 8" stroke="#fde047" strokeWidth="1" fill="none" />
          <path d="M12 3.5 H14 V6 C14 7.2 13.1 8 12 8" stroke="#fde047" strokeWidth="1" fill="none" />
          <rect x="7" y="11" width="2" height="2.5" fill="#eab308" />
          <rect x="5" y="13.5" width="6" height="1.5" fill="#ca8a04" stroke="#78350f" strokeWidth="0.6" />
          <rect x="6" y="4" width="1.5" height="3" fill="#fef9c3" />
        </svg>
      </span>
    );
  }

  // Shop / Bag
  return (
    <span className={`inline-flex items-center justify-center flex-shrink-0 ${className}`} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className="drop-shadow-[1px_1px_0_#000]">
        {/* Shop Item Bag */}
        <path d="M5 5 C5 3 6 2 8 2 C10 2 11 3 11 5" stroke="#fbbf24" strokeWidth="1.2" fill="none" />
        <path d="M3 5 L13 5 L14 14 L2 14 Z" fill="#b45309" stroke="#451a03" strokeWidth="0.8" />
        <rect x="2" y="5" width="12" height="2" fill="#d97706" />
        <circle cx="8" cy="9.5" r="1.5" fill="#fef08a" stroke="#78350f" strokeWidth="0.6" />
      </svg>
    </span>
  );
};

// ==========================================
// 3. FF6 STATUS & DEBUFF ICONS
// ==========================================

export type StatusEffectType = 'poison' | 'burn' | 'freeze' | 'sleep' | 'slow' | 'haste' | 'blind' | 'silence' | 'break_def' | 'shield';

export const FF6StatusIcon: React.FC<{ type: StatusEffectType; size?: number; className?: string }> = ({
  type,
  size = 14,
  className = ''
}) => {
  if (type === 'poison') {
    return (
      <span className={`inline-flex items-center justify-center flex-shrink-0 ${className}`} style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className="drop-shadow-[1px_1px_0_#000]">
          {/* Poison Skull */}
          <path d="M4 6 C4 3.8 5.8 2 8 2 C10.2 2 12 3.8 12 6 C12 8 10.5 9.5 10 10 L10 12 L6 12 L6 10 C5.5 9.5 4 8 4 6 Z" fill="#a855f7" stroke="#3b0764" strokeWidth="0.8" />
          <circle cx="6.5" cy="5.5" r="1" fill="#000" />
          <circle cx="9.5" cy="5.5" r="1" fill="#000" />
          <path d="M7 11 L7 12 M8 11 L8 12 M9 11 L9 12" stroke="#000" strokeWidth="0.8" />
        </svg>
      </span>
    );
  }

  if (type === 'burn') {
    return (
      <span className={`inline-flex items-center justify-center flex-shrink-0 ${className}`} style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className="drop-shadow-[1px_1px_0_#000]">
          <path d="M8 2 C7 5 4 7 4 10 C4 13 6 15 8 15 C10 15 12 13 12 10 C12 7 9 5 8 2 Z" fill="#ef4444" stroke="#7f1d1d" strokeWidth="0.8" />
          <path d="M8 6 C7 8 6 9 6 11 C6 12.5 7 14 8 14 C9 14 10 12.5 10 11 C10 9 9 8 8 6 Z" fill="#facc15" />
        </svg>
      </span>
    );
  }

  if (type === 'freeze') {
    return (
      <span className={`inline-flex items-center justify-center flex-shrink-0 ${className}`} style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className="drop-shadow-[1px_1px_0_#000]">
          <path d="M8 1 L8 15 M1 8 L15 8 M3 3 L13 13 M3 13 L13 3" stroke="#38bdf8" strokeWidth="1.6" />
          <circle cx="8" cy="8" r="1.5" fill="#ffffff" />
        </svg>
      </span>
    );
  }

  if (type === 'sleep') {
    return (
      <span className={`inline-flex items-center justify-center flex-shrink-0 ${className}`} style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className="drop-shadow-[1px_1px_0_#000]">
          <path d="M3 3 H8 L3 8 H8" stroke="#a5b4fc" strokeWidth="1.8" strokeLinecap="square" strokeLinejoin="miter" />
          <path d="M9 8 H13 L9 12 H13" stroke="#818cf8" strokeWidth="1.6" strokeLinecap="square" strokeLinejoin="miter" />
        </svg>
      </span>
    );
  }

  if (type === 'slow') {
    return (
      <span className={`inline-flex items-center justify-center flex-shrink-0 ${className}`} style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className="drop-shadow-[1px_1px_0_#000]">
          {/* Hourglass */}
          <path d="M4 2 L12 2 L8 8 L12 14 L4 14 L8 8 Z" fill="#0284c7" stroke="#082f49" strokeWidth="0.8" />
          <path d="M6 3 L10 3 L8 6 Z" fill="#bae6fd" />
          <path d="M6 13 L10 13 L8 10 Z" fill="#38bdf8" />
        </svg>
      </span>
    );
  }

  if (type === 'haste') {
    return (
      <span className={`inline-flex items-center justify-center flex-shrink-0 ${className}`} style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className="drop-shadow-[1px_1px_0_#000]">
          <path d="M2 8 L8 3 L8 7 L14 7 L14 9 L8 9 L8 13 Z" fill="#10b981" stroke="#064e3b" strokeWidth="0.8" />
          <path d="M4 8 L7 5.5 L7 7.5 L12 7.5 L12 8.5 L7 8.5 L7 10.5 Z" fill="#6ee7b7" />
        </svg>
      </span>
    );
  }

  if (type === 'blind') {
    return (
      <span className={`inline-flex items-center justify-center flex-shrink-0 ${className}`} style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className="drop-shadow-[1px_1px_0_#000]">
          {/* Shaded Closed Eye */}
          <path d="M2 8 C4 4 12 4 14 8 C12 12 4 12 2 8 Z" fill="#3f3f46" stroke="#18181b" strokeWidth="0.8" />
          <line x1="2" y1="14" x2="14" y2="2" stroke="#ef4444" strokeWidth="1.5" />
        </svg>
      </span>
    );
  }

  if (type === 'silence') {
    return (
      <span className={`inline-flex items-center justify-center flex-shrink-0 ${className}`} style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className="drop-shadow-[1px_1px_0_#000]">
          {/* Muted Speech Balloon */}
          <path d="M3 3 L13 3 C14 3 14 4 14 5 L14 10 C14 11 13 11 12 11 L7 11 L4 14 L4 11 L3 11 C2 11 2 10 2 9 L2 4 C2 3 3 3 3 3 Z" fill="#eab308" stroke="#713f12" strokeWidth="0.8" />
          <line x1="4" y1="11" x2="12" y2="3" stroke="#dc2626" strokeWidth="1.5" />
        </svg>
      </span>
    );
  }

  if (type === 'break_def') {
    return (
      <span className={`inline-flex items-center justify-center flex-shrink-0 ${className}`} style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className="drop-shadow-[1px_1px_0_#000]">
          {/* Cracked Shield */}
          <path d="M3 2 L13 2 L13 8 C13 12 8 15 8 15 C8 15 3 12 3 8 Z" fill="#ea580c" stroke="#7c2d12" strokeWidth="0.8" />
          <path d="M8 2 L6 6 L10 9 L7 14" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      </span>
    );
  }

  // Default Shield Buff
  return (
    <span className={`inline-flex items-center justify-center flex-shrink-0 ${className}`} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className="drop-shadow-[1px_1px_0_#000]">
        <path d="M3 2 L13 2 L13 8 C13 12 8 15 8 15 C8 15 3 12 3 8 Z" fill="#3b82f6" stroke="#1d4ed8" strokeWidth="0.8" />
        <circle cx="8" cy="7" r="2.5" fill="#fef08a" />
      </svg>
    </span>
  );
};

// ==========================================
// 4. FF6 PIXEL DAMAGE POPUP COMPONENT
// ==========================================

interface FF6DamagePopupProps {
  value: string;
  is3D?: boolean;
  billboardTransform?: string;
  onComplete?: () => void;
}

export const FF6DamagePopup: React.FC<FF6DamagePopupProps> = React.memo(({
  value,
  is3D = false,
  billboardTransform = 'none',
}) => {
  const valStr = String(value || '');
  const en = typeof window !== 'undefined' && (() => {
    try { return window.localStorage.getItem('eldoria_language') === 'en'; } catch { return false; }
  })();
  const upperVal = valStr.toUpperCase();
  const isCritical = upperVal.includes('CRIT') || upperVal.includes('CRÍT');
  const isWeakness = upperVal.includes('FRAQ') || upperVal.includes('WEAK');
  const isBlocked = upperVal.includes('BLOQ') || upperVal.includes('BLOCK');
  const isImmune = upperVal.includes('IMUNE') || upperVal.includes('IMMUNE');
  const isAbsorb = upperVal.includes('ABSORVE') || upperVal.includes('ABSORB');
  const isMiss = upperVal.includes('MISS') || upperVal.includes('ERROU') || upperVal.includes('ESQUIVOU') || upperVal.includes('EVADE');
  const isHeal = valStr.startsWith('+') || upperVal.includes('CURA') || upperVal.includes('CURE');
  const isMp = upperVal.includes('MP');
  const isPoisonTick = upperVal.includes('VENENO') || upperVal.includes('POISON');
  const isBurnTick = upperVal.includes('FOGO') || upperVal.includes('BURN');

  // Strip text markers to get clean number
  const cleanNumber = valStr
    .replace(/ABSORVE!|ABSORB!|ABSORVE|ABSORB|IMUNE!|IMMUNE!|IMUNE|IMMUNE|BLOQ 100!|BLOCK 100!|BLOQ!|BLOCK!|FRAQ!|WEAK!|CRIT FRAQ!|CRIT WEAK!|CRIT ÁREA!|CRIT AREA!|CRIT AOE!|CRÍTICO!|CRITICO!|CRIT!|CURA|CURE|MP|VENENO|POISON|FOGO|BURN|!|\+/gi, '')
    .trim() || valStr;

  // Determine Palette Style
  let mainColor = '#ffffff';
  let shadowColor = '#111827';
  let glowColor = 'rgba(255,255,255,0.7)';

  if (isImmune) {
    mainColor = '#a5b4fc';
    shadowColor = '#1e1b4b';
    glowColor = 'rgba(165,180,252,0.85)';
  } else if (isMiss) {
    mainColor = '#94a3b8';
    shadowColor = '#0f172a';
    glowColor = 'rgba(148,163,184,0.5)';
  } else if (isHeal) {
    mainColor = '#4ade80';
    shadowColor = '#14532d';
    glowColor = 'rgba(74,222,128,0.9)';
  } else if (isMp) {
    mainColor = '#c084fc';
    shadowColor = '#581c87';
    glowColor = 'rgba(192,132,252,0.9)';
  } else if (isCritical) {
    mainColor = '#fde047';
    shadowColor = '#78350f';
    glowColor = 'rgba(253,224,71,1)';
  } else if (isWeakness) {
    mainColor = '#fb923c';
    shadowColor = '#7c2d12';
    glowColor = 'rgba(251,146,60,1)';
  } else if (isBurnTick) {
    mainColor = '#f87171';
    shadowColor = '#7f1d1d';
    glowColor = 'rgba(248,113,113,0.9)';
  } else if (isPoisonTick) {
    mainColor = '#c084fc';
    shadowColor = '#4c1d95';
    glowColor = 'rgba(192,132,252,0.9)';
  } else if (isBlocked) {
    mainColor = '#cbd5e1';
    shadowColor = '#334155';
    glowColor = 'rgba(203,213,225,0.5)';
  } else {
    // Standard Physical Damage
    mainColor = '#ffffff';
    shadowColor = '#000000';
    glowColor = 'rgba(255,255,255,0.8)';
  }

  return (
    <motion.div
      initial={{ y: 8, opacity: 0, scale: 0.4 }}
      animate={{
        y: [-8, -45, -55],
        opacity: [0, 1, 1, 0],
        scale: [0.4, 1.3, 1.1]
      }}
      transition={{ duration: 0.95, ease: 'easeOut' }}
      className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none select-none z-[9999]"
      style={{
        transformStyle: is3D ? 'preserve-3d' : 'flat',
        transform: is3D ? billboardTransform : 'none',
        fontFamily: "'Final Fantasy VI SNESb', monospace",
        imageRendering: 'pixelated',
      }}
    >
      {/* 1. Header Banner Badge for Critical / Weakness / Absorb / Block / Immune / Miss */}
      {isCritical && (
        <div 
          className="text-[11px] md:text-xs font-black uppercase px-2 py-0.5 rounded border border-amber-300 bg-amber-950 text-yellow-300 mb-0.5 shadow-lg tracking-wider whitespace-nowrap flex items-center gap-1"
          style={{ fontFamily: "'Final Fantasy VI SNESb', monospace" }}
        >
          <span>✦</span>
          <span>{en ? 'CRITICAL' : 'CRÍTICO'}</span>
          <span>✦</span>
        </div>
      )}

      {isWeakness && (
        <div 
          className="text-[11px] md:text-xs font-black uppercase px-2 py-0.5 rounded border border-orange-400 bg-orange-950 text-orange-200 mb-0.5 shadow-lg tracking-wider whitespace-nowrap flex items-center gap-1"
          style={{ fontFamily: "'Final Fantasy VI SNESb', monospace" }}
        >
          <span>{en ? 'WEAKNESS' : 'FRAQUEZA'}</span>
        </div>
      )}

      {isAbsorb && (
        <div 
          className="text-[11px] md:text-xs font-black uppercase px-2 py-0.5 rounded border border-emerald-300 bg-emerald-950 text-emerald-200 mb-0.5 shadow-lg tracking-wider whitespace-nowrap flex items-center gap-1"
          style={{ fontFamily: "'Final Fantasy VI SNESb', monospace" }}
        >
          <span>{en ? 'ABSORB' : 'ABSORVE'}</span>
        </div>
      )}

      {isBlocked && !isImmune && (
        <div 
          className="text-[11px] md:text-xs font-black uppercase px-2 py-0.5 rounded border border-slate-400 bg-slate-900 text-slate-200 mb-0.5 shadow-lg tracking-wider whitespace-nowrap flex items-center gap-1"
          style={{ fontFamily: "'Final Fantasy VI SNESb', monospace" }}
        >
          <span>{en ? 'BLOCKED' : 'BLOQUEADO'}</span>
        </div>
      )}

      {isImmune && (
        <div
          className="text-xl md:text-2xl font-black uppercase px-2.5 py-0.5 rounded border-2 border-indigo-300 bg-indigo-950/95 text-indigo-100 tracking-widest drop-shadow-[0_2px_4px_#000]"
          style={{ fontFamily: "'Final Fantasy VI SNESb', monospace" }}
        >
          {en ? 'IMMUNE' : 'IMUNE'}
        </div>
      )}

      {isMiss && !isImmune && (
        <div 
          className="text-2xl md:text-3xl font-black uppercase text-slate-300 tracking-widest drop-shadow-[0_2px_4px_#000]"
          style={{ fontFamily: "'Final Fantasy VI SNESb', monospace" }}
        >
          {upperVal.includes('ESQUIVOU') || upperVal.includes('EVADE') ? (en ? 'EVADE' : 'ESQUIVA') : 'MISS'}
        </div>
      )}

      {/* 2. Authentic FF6 Pixel Extruded Damage Digits */}
      {!isMiss && !isImmune && (
        <div
          className="font-black tracking-wider text-4xl md:text-5xl flex items-center justify-center select-none"
          style={{
            fontFamily: "'Final Fantasy VI SNESb', monospace",
            color: mainColor,
            WebkitTextStroke: '4px #000000',
            paintOrder: 'stroke fill',
            textShadow: `
              -3px -3px 0 #000000,
               0px -3px 0 #000000,
               3px -3px 0 #000000,
              -3px  0px 0 #000000,
               3px  0px 0 #000000,
              -3px  3px 0 #000000,
               0px  3px 0 #000000,
               3px  3px 0 #000000,
              -2px -2px 0 #000000,
               2px -2px 0 #000000,
              -2px  2px 0 #000000,
               2px  2px 0 #000000,
               0px  5px 0 ${shadowColor},
               0px  7px 0 #000000,
               0px  0px 12px #000000
            `,
            imageRendering: 'pixelated',
            WebkitFontSmoothing: 'none'
          }}
        >
          {isHeal && <span className="mr-0.5 text-3xl md:text-4xl">+</span>}
          {cleanNumber}
        </div>
      )}

      {/* 3. Radial Particle Bursts */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
        {[
          { x: -28, y: -24, delay: 0.05, char: '✦', color: isHeal ? 'text-green-300' : 'text-yellow-300' },
          { x: 28, y: -26, delay: 0.08, char: '✦', color: isHeal ? 'text-emerald-300' : 'text-amber-400' },
          { x: -22, y: 22, delay: 0.1, char: '★', color: isCritical ? 'text-yellow-200' : 'text-orange-400' },
          { x: 24, y: 20, delay: 0.12, char: '✦', color: isHeal ? 'text-green-200' : 'text-yellow-100' }
        ].map((p, idx) => (
          <motion.span
            key={idx}
            initial={{ x: 0, y: 0, opacity: 1, scale: 0.4 }}
            animate={{ x: p.x, y: p.y, opacity: 0, scale: 1.3 }}
            transition={{ duration: 0.65, delay: p.delay, ease: 'easeOut' }}
            className={`absolute font-black select-none pointer-events-none text-base ${p.color}`}
            style={{ textShadow: '1px 1px 0 #000, -1px -1px 0 #000' }}
          >
            {p.char}
          </motion.span>
        ))}
      </div>
    </motion.div>
  );
});

FF6DamagePopup.displayName = 'FF6DamagePopup';

// ==========================================
// 5. FF6 TURN POINTER & TARGET RETICLE
// ==========================================

export const FF6TurnPointer: React.FC<{ active?: boolean; className?: string }> = ({
  active = true,
  className = ''
}) => {
  if (!active) return null;
  return (
    <motion.div
      animate={{ y: [0, -8, 0] }}
      transition={{ duration: 0.7, repeat: Infinity, ease: 'easeInOut' }}
      className={`absolute -top-10 left-1/2 -translate-x-1/2 pointer-events-none flex flex-col items-center select-none z-40 ${className}`}
    >
      {/* Downward pointing golden chevron */}
      <svg width="22" height="18" viewBox="0 0 22 18" fill="none" className="drop-shadow-[0_2px_4px_rgba(0,0,0,1)]">
        <polygon points="11,17 1,2 21,2" fill="#fbbf24" stroke="#78350f" strokeWidth="1.5" />
        <polygon points="11,14 4,4 18,4" fill="#fef08a" />
      </svg>
    </motion.div>
  );
};

// ==========================================
// 6. FF6 ENEMY CORNER QOL TRAIT BADGES
// ==========================================

export interface FF6EnemyCornerBadgesProps {
  hasWeapon?: boolean;
  hasItem?: boolean;
  hasElementalBlock?: boolean;
  isBoss?: boolean;
  className?: string;
}

export const FF6EnemyCornerBadges: React.FC<FF6EnemyCornerBadgesProps> = ({
  hasWeapon = false,
  hasItem = false,
  hasElementalBlock = false,
  isBoss = false,
  className = ''
}) => {
  if (!hasWeapon && !hasItem && !hasElementalBlock) return null;

  const badgeBoxSize = isBoss ? 'w-4 h-4' : 'w-3.5 h-3.5';
  const svgSize = isBoss ? 13 : 11;

  return (
    <div
      className={`absolute -bottom-1.5 -right-1.5 flex items-center gap-[1px] pointer-events-none select-none z-40 ${className}`}
      style={{ imageRendering: 'pixelated' }}
    >
      {hasWeapon && (
        <span
          className={`${badgeBoxSize} inline-flex items-center justify-center rounded-[2px] bg-[#141926] border border-amber-300 shadow-[1px_1px_0_#000]`}
        >
          <svg width={svgSize} height={svgSize} viewBox="0 0 12 12" fill="none" style={{ imageRendering: 'pixelated' }}>
            {/* 16-bit Mini Pixel Sword */}
            <rect x="8" y="1" width="3" height="3" fill="#f8fafc" />
            <rect x="6" y="3" width="3" height="3" fill="#e2e8f0" />
            <rect x="4" y="5" width="3" height="3" fill="#94a3b8" />
            <rect x="2" y="6" width="2" height="2" fill="#facc15" />
            <rect x="4" y="8" width="2" height="2" fill="#facc15" />
            <rect x="1" y="9" width="2" height="2" fill="#a16207" />
          </svg>
        </span>
      )}

      {hasItem && (
        <span
          className={`${badgeBoxSize} inline-flex items-center justify-center rounded-[2px] bg-[#08241d] border border-emerald-300 shadow-[1px_1px_0_#000]`}
        >
          <svg width={svgSize} height={svgSize} viewBox="0 0 12 12" fill="none" style={{ imageRendering: 'pixelated' }}>
            {/* 16-bit Mini Pixel Potion / Loot Pouch */}
            <rect x="4" y="1" width="4" height="2" fill="#fbbf24" />
            <rect x="5" y="3" width="2" height="1" fill="#cbd5e1" />
            <rect x="3" y="4" width="6" height="2" fill="#34d399" />
            <rect x="2" y="6" width="8" height="4" fill="#10b981" />
            <rect x="3" y="10" width="6" height="1" fill="#047857" />
            <rect x="4" y="6" width="2" height="2" fill="#ffffff" />
          </svg>
        </span>
      )}

      {hasElementalBlock && (
        <span
          className={`${badgeBoxSize} inline-flex items-center justify-center rounded-[2px] bg-[#0d1f3a] border border-cyan-300 shadow-[1px_1px_0_#000]`}
        >
          <svg width={svgSize} height={svgSize} viewBox="0 0 12 12" fill="none" style={{ imageRendering: 'pixelated' }}>
            {/* 16-bit Mini Pixel Elemental Ward Shield */}
            <polygon points="2,1 10,1 10,7 6,11 2,7" fill="#0284c7" stroke="#bae6fd" strokeWidth="1" />
            <polygon points="6,3 8,5.5 6,8.5 4,5.5" fill="#e0f2fe" />
          </svg>
        </span>
      )}
    </div>
  );
};

