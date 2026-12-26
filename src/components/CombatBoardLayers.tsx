import React from 'react';
import { motion } from 'motion/react';
import { CombatUnit } from '../types';
import { UnitAvatar } from './HeroPortrait';
import { FF6EnemyCornerBadges } from './FF6Icons';
import { CombatSceneryPropSvg, CombatSceneryPropType } from './CombatScenery';
import type { DebuffVisualInfo, EnemyWeaknessInfo } from './Combat';
import type { EnemyTacticalTraits } from '../utils/enemyDrops';
import { formatHeroClassLabel } from '../utils/textFormat';
import { isEnglish } from '../utils/languageSettings';
import { Battle3DSprite } from './Battle3DSprite';
import type { BattleSpriteAnimState } from '../utils/battle3dSprites';

const formatShortMagicElem = (el: string, en: boolean): string => {
  const norm = el.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  if (norm === 'fire' || norm === 'fogo') return en ? 'Fire' : 'Fogo';
  if (norm === 'ice' || norm === 'gelo') return en ? 'Ice' : 'Gelo';
  if (norm === 'lightning' || norm === 'trovao' || norm === 'raio') return en ? 'Bolt' : 'Raio';
  if (norm === 'earth' || norm === 'terra' || norm === 'pedra') return en ? 'Earth' : 'Terra';
  if (norm === 'holy' || norm === 'luz') return en ? 'Holy' : 'Luz';
  if (norm === 'poison' || norm === 'veneno') return en ? 'Poison' : 'Veneno';
  return el;
};

const AMBIENT_MOTE_COORDS = [
  { x: 40, y: 50, z: 45 },
  { x: 120, y: 80, z: 70 },
  { x: 220, y: 30, z: 30 },
  { x: 340, y: 90, z: 85 },
  { x: 80, y: 200, z: 60 },
  { x: 180, y: 240, z: 95 },
  { x: 300, y: 180, z: 40 },
  { x: 400, y: 220, z: 75 },
  { x: 60, y: 340, z: 50 },
  { x: 160, y: 380, z: 80 },
  { x: 280, y: 350, z: 35 },
  { x: 390, y: 370, z: 90 },
];

export const CombatAmbientParticles: React.FC<{ particleColors: string[] }> = React.memo(({ particleColors }) => {
  return (
    <div className="absolute inset-0 pointer-events-none" style={{ transformStyle: 'preserve-3d' }}>
      {AMBIENT_MOTE_COORDS.map((pt, pIdx) => {
        const pColor = particleColors[pIdx % particleColors.length];
        const dur = 3.2 + (pIdx % 3) * 0.7;
        return (
          <div
            key={`ambient_p_${pIdx}`}
            className={`absolute pointer-events-none rounded-full ${
              pIdx % 2 === 0 ? 'combat-ambient-mote-even' : 'combat-ambient-mote-odd'
            }`}
            style={{
              left: `${pt.x}px`,
              top: `${pt.y}px`,
              width: '3px',
              height: '3px',
              backgroundColor: pColor,
              boxShadow: `0 0 6px ${pColor}`,
              transformStyle: 'preserve-3d',
              ['--mote-z' as string]: `${pt.z}px`,
              animationDuration: `${dur}s`,
              animationDelay: `${pIdx * 0.25}s`,
            }}
          />
        );
      })}
    </div>
  );
});

CombatAmbientParticles.displayName = 'CombatAmbientParticles';

export interface SceneryPropItem {
  x: number;
  y: number;
  propType: CombatSceneryPropType;
}

interface CombatSceneryLayerProps {
  sceneryItems: SceneryPropItem[];
  envScenery: SceneryPropItem[];
  elevations: number[][];
  is3D: boolean;
}

export const CombatSceneryLayer: React.FC<CombatSceneryLayerProps> = React.memo(({
  sceneryItems,
  envScenery,
  elevations,
  is3D,
}) => {
  const allScenery = is3D ? [...sceneryItems, ...envScenery] : sceneryItems;
  return (
    <>
      {allScenery.map((item, idx) => {
        const isEnv = idx >= sceneryItems.length;
        const elev = isEnv ? 0 : (elevations[item.y]?.[item.x] || 0);
        return (
          <div
            key={`scenery-${idx}`}
            className="absolute w-[56px] h-[56px] pointer-events-none flex items-center justify-center"
            style={{
              left: 8 + item.x * 56,
              top: 8 + item.y * 56,
              transformStyle: is3D ? 'preserve-3d' : 'flat',
              transform: is3D ? `translateZ(${elev * 16 + 2}px)` : 'none',
            }}
          >
            {is3D && (
              <div
                className="absolute w-8 h-3 rounded-full -bottom-1 pointer-events-none"
                style={{
                  background: 'radial-gradient(closest-side, rgba(0,0,0,0.48) 0%, rgba(0,0,0,0) 100%)',
                }}
              />
            )}
            <div
              className={`${isEnv ? 'w-10 h-10 opacity-85' : 'w-8 h-8'} select-none flex items-center justify-center`}
              style={{
                transformStyle: is3D ? 'preserve-3d' : 'flat',
                transform: is3D ? 'var(--combat-scenery-billboard, none)' : 'none',
                transformOrigin: 'center bottom',
                transition: 'var(--combat-bb-transition, none)',
                willChange: is3D ? 'transform' : 'auto',
              }}
            >
              <CombatSceneryPropSvg propType={item.propType} />
            </div>
          </div>
        );
      })}
    </>
  );
});

CombatSceneryLayer.displayName = 'CombatSceneryLayer';

export type GridHighlightMode =
  | 'MOVE'
  | 'ITEM'
  | 'HEAL_MAGIC'
  | 'OFFENSE_MAGIC'
  | 'ATTACK'
  | 'SUPPORT_SKILL'
  | 'OFFENSE_SKILL'
  | null;

interface CombatGridLayerProps {
  gridSize: number;
  elevations: number[][];
  unitByCoordMap: Map<string, CombatUnit>;
  activeUnitX: number | null;
  activeUnitY: number | null;
  nextUpcomingX: number | null;
  nextUpcomingY: number | null;
  highlightMode: GridHighlightMode;
  highlightRange: number;
  highlightSupportAllAllies: boolean;
  itemReviveOnly: boolean;
  tileBgClass: string;
  tileBorderClass: string;
  tileDataUrl: string;
  wallDataUrl: string;
  is3D: boolean;
  enemyTooltipsById: Map<string, string>;
  onCellClick: (x: number, y: number) => void;
}

export const CombatGridLayer: React.FC<CombatGridLayerProps> = React.memo(({
  gridSize,
  elevations,
  unitByCoordMap,
  activeUnitX,
  activeUnitY,
  nextUpcomingX,
  nextUpcomingY,
  highlightMode,
  highlightRange,
  highlightSupportAllAllies,
  itemReviveOnly,
  tileBgClass,
  tileBorderClass,
  tileDataUrl,
  wallDataUrl,
  is3D,
  enemyTooltipsById,
  onCellClick,
}) => {
  const cells: React.ReactNode[] = [];
  const baseClass = `relative w-[56px] h-[56px] min-w-[56px] min-h-[56px] flex-shrink-0 border ${tileBorderClass} ${tileBgClass} flex items-center justify-center text-3xl cursor-pointer transition-colors duration-150`;

  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < gridSize; x++) {
      const elev = elevations[y]?.[x] || 0;
      const unit = unitByCoordMap.get(`${x},${y}`);
      const isActiveUnitTile = activeUnitX === x && activeUnitY === y;
      const isNextUpcomingTile = nextUpcomingX === x && nextUpcomingY === y;

      let cellClass = baseClass;

      if (isNextUpcomingTile) {
        cellClass += ' ring-4 ring-cyan-300 bg-cyan-400/30 shadow-[inset_0_0_16px_rgba(6,182,212,0.75)] animate-pulse';
      } else if (isActiveUnitTile) {
        cellClass += ' ring-2 ring-cyan-400/80 shadow-[inset_0_0_8px_rgba(6,182,212,0.4)]';
      }

      if (highlightMode === 'MOVE' && activeUnitX !== null && activeUnitY !== null) {
        const dist = Math.abs(activeUnitX - x) + Math.abs(activeUnitY - y);
        if (!isActiveUnitTile && dist <= highlightRange && !unit) {
          cellClass += ' bg-blue-500/40 hover:bg-blue-400/60 shadow-[inset_0_0_12px_rgba(59,130,246,0.8)] ring-2 ring-blue-300';
        } else {
          cellClass += ' hover:brightness-125';
        }
      } else if (highlightMode === 'ITEM') {
        if (unit && unit.isPlayer) {
          const isValid = itemReviveOnly ? unit.stats.hp <= 0 : unit.stats.hp > 0;
          if (isValid) {
            cellClass += ' bg-emerald-500/40 hover:bg-emerald-400/60 shadow-[inset_0_0_12px_rgba(16,185,129,0.8)] ring-2 ring-emerald-400 animate-pulse cursor-pointer';
          } else {
            cellClass += ' opacity-60';
          }
        } else {
          cellClass += ' hover:brightness-125';
        }
      } else if (highlightMode === 'HEAL_MAGIC' && activeUnitX !== null && activeUnitY !== null) {
        const dist = Math.abs(activeUnitX - x) + Math.abs(activeUnitY - y);
        if (dist <= 3 && unit && unit.isPlayer) {
          cellClass += ' bg-emerald-500/40 hover:bg-emerald-400/60 shadow-[inset_0_0_12px_rgba(16,185,129,0.8)] ring-2 ring-emerald-400 animate-pulse';
        } else {
          cellClass += ' hover:brightness-125';
        }
      } else if ((highlightMode === 'ATTACK' || highlightMode === 'OFFENSE_MAGIC') && activeUnitX !== null && activeUnitY !== null) {
        const dist = Math.abs(activeUnitX - x) + Math.abs(activeUnitY - y);
        if (dist > 0 && dist <= highlightRange && unit && !unit.isPlayer) {
          cellClass += ' bg-red-500/40 hover:bg-red-400/60 shadow-[inset_0_0_12px_rgba(239,68,68,0.8)] ring-2 ring-red-400 animate-pulse';
        } else {
          cellClass += ' hover:brightness-125';
        }
      } else if (highlightMode === 'SUPPORT_SKILL' && activeUnitX !== null && activeUnitY !== null) {
        const dist = Math.abs(activeUnitX - x) + Math.abs(activeUnitY - y);
        const inRange = highlightSupportAllAllies ? true : dist <= highlightRange;
        if (inRange && unit && unit.isPlayer) {
          cellClass += ' bg-emerald-500/40 hover:bg-emerald-400/60 shadow-[inset_0_0_12px_rgba(16,185,129,0.8)] ring-2 ring-emerald-400 animate-pulse';
        } else {
          cellClass += ' hover:brightness-125';
        }
      } else if (highlightMode === 'OFFENSE_SKILL' && activeUnitX !== null && activeUnitY !== null) {
        const dist = Math.abs(activeUnitX - x) + Math.abs(activeUnitY - y);
        if (dist > 0 && dist <= highlightRange && unit && !unit.isPlayer) {
          cellClass += ' bg-amber-500/40 hover:bg-amber-400/60 shadow-[inset_0_0_12px_rgba(245,158,11,0.8)] ring-2 ring-amber-400 animate-pulse';
        } else {
          cellClass += ' hover:brightness-125';
        }
      } else {
        cellClass += ' hover:brightness-125';
      }

      const tileEnemyTooltip = unit && !unit.isPlayer ? enemyTooltipsById.get(unit.id) : undefined;

      cells.push(
        <div
          key={`${x}-${y}`}
          className={cellClass}
          title={tileEnemyTooltip}
          onClick={() => onCellClick(x, y)}
          style={{
            transformStyle: is3D ? 'preserve-3d' : 'flat',
            transform: is3D ? `translateZ(${elev * 16}px)` : 'none',
            backgroundImage: `url(${tileDataUrl})`,
            backgroundSize: 'cover',
            imageRendering: 'pixelated',
          }}
        >
          {is3D && elev > 0 && (
            <>
              <div
                className="absolute top-full left-0 w-full border-x border-b border-black/80 origin-top shadow-md"
                style={{
                  height: `${elev * 16}px`,
                  transform: 'rotateX(-90deg)',
                  backgroundImage: `url(${wallDataUrl})`,
                  backgroundSize: '56px 16px',
                  imageRendering: 'pixelated',
                }}
              />
              <div
                className="absolute top-0 right-full h-full border-y border-l border-black/80 origin-right shadow-md"
                style={{
                  width: `${elev * 16}px`,
                  transform: 'rotateY(-90deg)',
                  backgroundImage: `url(${wallDataUrl})`,
                  backgroundSize: '16px 56px',
                  imageRendering: 'pixelated',
                }}
              />
            </>
          )}

          {elev >= 2 && (
            <div
              className="absolute top-0.5 left-0.5 pointer-events-none px-1 rounded bg-black/80 border border-cyan-400 text-[8px] font-mono font-black text-cyan-300 uppercase tracking-tighter z-10 shadow"
              style={{ transform: is3D ? 'translateZ(1px)' : 'none' }}
            >
              ▲ ALTO
            </div>
          )}

          {is3D && elev >= 2 && (
            <div
              className="absolute inset-0 border border-cyan-400/50 pointer-events-none rounded-sm shadow-[inset_0_0_6px_rgba(6,182,212,0.25)]"
              style={{ transform: 'translateZ(1px)' }}
            />
          )}

          {!is3D && elev > 0 && (
            <span className="absolute bottom-0.5 right-1 text-[9px] font-bold text-slate-100 bg-black/60 px-1 rounded select-none pointer-events-none">
              +{elev}
            </span>
          )}
        </div>
      );
    }
  }

  return <>{cells}</>;
});

CombatGridLayer.displayName = 'CombatGridLayer';

interface CombatUnitTokenProps {
  unit: CombatUnit;
  elev: number;
  isHit: boolean;
  hitKey: number;
  isBuff: boolean;
  isActive: boolean;
  isNextUpcoming: boolean;
  isUnitBoss: boolean;
  weaknessInfo?: EnemyWeaknessInfo;
  tacticalTraits?: EnemyTacticalTraits;
  is3D: boolean;
  isMobile: boolean;
  isVictoryCelebration: boolean;
  celebrationDelay: number;
  isSpeakingInIntro: boolean;
  isBattleEntranceActive?: boolean;
  entranceBoardX?: number;
  entranceBoardY?: number;
  entranceDelayMs?: number;
  entranceDurMs?: number;
  deathEffect?: 'normal' | 'boss' | 'hold' | null;
  cameraRotZ?: number;
  spriteAnimState?: BattleSpriteAnimState;
  facingDx?: number;
  facingDy?: number;
  getDebuffVisual: (type: string) => DebuffVisualInfo;
}

const CombatUnitToken: React.FC<CombatUnitTokenProps> = React.memo(({
  unit,
  elev,
  isHit,
  hitKey,
  isBuff,
  isActive,
  isNextUpcoming,
  isUnitBoss,
  weaknessInfo,
  tacticalTraits,
  is3D,
  isMobile,
  isVictoryCelebration,
  celebrationDelay,
  isSpeakingInIntro,
  isBattleEntranceActive = false,
  entranceBoardX = 0,
  entranceBoardY = 0,
  entranceDelayMs = 0,
  entranceDurMs = 780,
  deathEffect = null,
  cameraRotZ = 35,
  spriteAnimState = 'idle' as BattleSpriteAnimState,
  facingDx = 1,
  facingDy = 0,
  getDebuffVisual,
}) => {
  const isHeroDead = unit.isPlayer && unit.stats.hp <= 0;
  const isDeadOrDying = Boolean(deathEffect) || isHeroDead;
  const isAnimatingDeath = deathEffect === 'normal' || deathEffect === 'boss';
  const showActiveRing = isActive && !isBattleEntranceActive && !isHeroDead;
  const showNextUpcoming = isNextUpcoming && !isBattleEntranceActive && !isHeroDead;
  const hpPercent = Math.max(0, Math.min(100, (unit.stats.hp / unit.stats.maxHp) * 100));
  const isSos = !unit.isPlayer && !isUnitBoss && hpPercent <= 25 && unit.stats.hp > 0;
  const isPlayerLowHp = unit.isPlayer && hpPercent <= 25 && unit.stats.hp > 0;
  const effectiveSpriteAnim: BattleSpriteAnimState = isHeroDead ? 'dead' : spriteAnimState;

  const entranceStyleVars = isBattleEntranceActive
    ? ({
        '--enter-board-x': `${entranceBoardX}px`,
        '--enter-board-y': `${entranceBoardY}px`,
        '--entrance-delay': `${entranceDelayMs}ms`,
        '--entrance-dur': `${entranceDurMs}ms`,
      } as React.CSSProperties)
    : undefined;

  return (
    <div
      className="absolute w-[56px] h-[56px] pointer-events-none flex items-center justify-center transition-all duration-300 ease-out z-30"
      style={{
        left: 8 + unit.x * 56,
        top: 8 + unit.y * 56,
        transformStyle: is3D ? 'preserve-3d' : 'flat',
        transform: is3D ? `translateZ(${elev * 16 + 2}px)` : 'none',
        ...entranceStyleVars,
      }}
    >
      {/* Ground Footprint & Tactical Base Ring */}
      <div
        className={`absolute inset-0 flex items-center justify-center pointer-events-none ${
          isBattleEntranceActive
            ? unit.isPlayer
              ? 'combat-hero-ring-reveal'
              : 'combat-enemy-ring-approach'
            : ''
        }`}
        style={{
          transformStyle: is3D ? 'preserve-3d' : 'flat',
        }}
      >
        <div
          className={`rounded-full border-2 transition-all duration-500 flex items-center justify-center shadow-[inset_0_0_0_1px_#000] ${
            isAnimatingDeath ? 'opacity-0' : isHeroDead ? 'opacity-40 border-slate-600' : ''
          } ${
            isUnitBoss
              ? 'w-12 h-12 border-amber-300 ring-2 ring-red-600 shadow-[inset_0_0_0_1px_#000,0_0_14px_rgba(239,68,68,0.85)] scale-110'
              : isSos
                ? 'w-9 h-9 border-red-500 ring-2 ring-amber-400 shadow-[inset_0_0_0_1px_#000,0_0_12px_rgba(239,68,68,0.9)] animate-pulse'
                : isPlayerLowHp
                  ? 'w-9 h-9 border-red-400 ring-1 ring-amber-400 shadow-[inset_0_0_0_1px_#000,0_0_10px_rgba(239,68,68,0.8)] animate-pulse'
                  : showNextUpcoming
                    ? 'w-9 h-9 border-slate-100 ring-2 ring-cyan-400 shadow-[inset_0_0_0_1px_#000,0_0_14px_rgba(6,182,212,0.9)] scale-105'
                    : showActiveRing
                      ? 'w-9 h-9 border-slate-200 ring-1 ring-cyan-400 shadow-[inset_0_0_10px_rgba(6,182,212,0.8)] animate-pulse'
                      : unit.isPlayer
                        ? 'w-9 h-9 border-slate-300 shadow-[inset_0_0_0_1px_#000,0_0_6px_rgba(59,130,246,0.8)]'
                        : 'w-9 h-9 border-red-400 shadow-[inset_0_0_0_1px_#000,0_0_6px_rgba(239,68,68,0.8)]'
          }`}
          style={{
            background: isUnitBoss
              ? 'linear-gradient(to bottom, #991b1b 0%, #450a0a 60%, #000000 100%)'
              : isSos
                ? 'linear-gradient(to bottom, #991b1b 0%, #000000 100%)'
                : isPlayerLowHp
                  ? 'linear-gradient(to bottom, #7f1d1d 0%, #1e3a8a 70%, #000000 100%)'
                  : unit.isPlayer || showNextUpcoming || showActiveRing
                    ? 'linear-gradient(to bottom, #1e3a8a 0%, #000000 100%)'
                    : 'linear-gradient(to bottom, #7f1d1d 0%, #000000 100%)',
            transformStyle: is3D ? 'preserve-3d' : 'flat',
            transform: is3D ? 'translateZ(1px)' : 'none',
          }}
        />
      </div>

      {!isBattleEntranceActive && isUnitBoss && !isDeadOrDying && (
        <>
          <div
            className="absolute -inset-6 rounded-full bg-red-600/35 animate-ping pointer-events-none"
            style={{
              transformStyle: is3D ? 'preserve-3d' : 'flat',
              transform: is3D ? 'translateZ(1px)' : 'none',
            }}
          />
          <div
            className="absolute -inset-4 rounded-full bg-gradient-to-r from-red-600/60 via-amber-500/60 to-purple-600/60 animate-pulse pointer-events-none shadow-[0_0_14px_rgba(239,68,68,0.85)]"
            style={{
              transformStyle: is3D ? 'preserve-3d' : 'flat',
              transform: is3D ? 'translateZ(1.5px)' : 'none',
            }}
          />
        </>
      )}

      {showNextUpcoming && !isUnitBoss && !isDeadOrDying && (
        <>
          <div
            className="absolute -inset-6 rounded-full bg-cyan-400/40 animate-ping pointer-events-none"
            style={{
              transformStyle: is3D ? 'preserve-3d' : 'flat',
              transform: is3D ? 'translateZ(1px)' : 'none',
            }}
          />
          <div
            className="absolute -inset-4 rounded-full bg-gradient-to-r from-cyan-400/60 via-blue-300/80 to-indigo-500/60 animate-pulse pointer-events-none"
            style={{
              transformStyle: is3D ? 'preserve-3d' : 'flat',
              transform: is3D ? 'translateZ(1.5px)' : 'none',
            }}
          />
        </>
      )}

      {/* Board-plane entrance travel wrapper (preserves 3D billboard axes for Upright Assembly) */}
      <div
        className={`absolute inset-0 flex items-center justify-center pointer-events-none ${
          isBattleEntranceActive
            ? unit.isPlayer
              ? 'combat-hero-board-jump-slide'
              : 'combat-enemy-board-approach-slide'
            : ''
        }`}
        style={{
          transformStyle: is3D ? 'preserve-3d' : 'flat',
        }}
      >
        {is3D && (
          <div
            className={`absolute rounded-full -bottom-1 pointer-events-none ${isUnitBoss ? 'w-12 h-4' : 'w-8 h-3'}`}
            style={{
              background: 'radial-gradient(closest-side, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0) 100%)',
              transform: 'translateZ(1.5px)',
            }}
          />
        )}

      {/* Upright Standing Miniature Assembly driven by CSS variables */}
      <div
        className="absolute bottom-[16px] w-full flex flex-col items-center justify-end select-none pointer-events-none z-20"
        style={{
          transformStyle: is3D ? 'preserve-3d' : 'flat',
          transform: is3D ? 'var(--combat-unit-billboard, none)' : 'none',
          transformOrigin: 'center bottom',
          transition: 'var(--combat-bb-transition, none)',
          willChange: is3D ? 'transform' : 'auto',
        }}
      >
        {!unit.isPlayer && !isDeadOrDying && weaknessInfo && (() => {
          const en = isEnglish();
          const hasAbsorbs = Boolean(weaknessInfo.absorbs && weaknessInfo.absorbs.length > 0);
          return (
            <div className={`flex flex-col items-center gap-0.5 mb-0.5 ${isBattleEntranceActive ? 'combat-entrance-hud-reveal' : ''}`}>
              <div
                className={`font-mono font-bold uppercase rounded border flex items-center gap-0.5 shadow-[inset_0_0_0_1px_#000] ${
                  isMobile ? 'text-[13px] leading-[12px] px-1.5 py-0.5' : 'text-[8px] px-1 py-0.2'
                } ${weaknessInfo.badgeBg} ${weaknessInfo.badgeBorder} ${weaknessInfo.badgeText}`}
              >
                {!isMobile && <span className="text-[7px] text-slate-300">{en ? 'WEAK:' : 'FRAQ:'}</span>}
                <span>{formatShortMagicElem(weaknessInfo.element, en)}</span>
              </div>
              {hasAbsorbs && (
                <div className="flex flex-wrap items-center justify-center gap-0.5">
                  {weaknessInfo.absorbs?.map(el => (
                    <div
                      key={`abs-${el}`}
                      className={`font-mono font-bold uppercase rounded border bg-emerald-950/95 border-emerald-400 text-emerald-200 flex items-center gap-0.5 shadow-[inset_0_0_0_1px_#000] whitespace-nowrap ${
                        isMobile ? 'text-[11px] leading-[11px] px-1 py-0.5' : 'text-[7px] leading-[8px] px-1 py-[1px]'
                      }`}
                    >
                      <span>ABS:</span>
                      <span>{formatShortMagicElem(el, en)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })()}

        {!isDeadOrDying && unit.debuffs && unit.debuffs.length > 0 && (
          <div className="flex flex-col gap-0.5 mb-1 items-center z-30">
            {unit.debuffs.map((d, i) => {
              const debInfo = getDebuffVisual(d.type);
              return (
                <div
                  key={i}
                  className={`flex items-center gap-1 font-mono font-black uppercase px-1.5 py-0.5 rounded border shadow-lg tracking-wider whitespace-nowrap leading-none ${
                    isMobile ? 'text-[13px] leading-[12px]' : 'text-[8px] md:text-[9px]'
                  } ${debInfo.badgeClass}`}
                >
                  <span>{isMobile ? debInfo.icon : debInfo.label}</span>
                  <span className={`${isMobile ? 'text-[12px]' : 'text-[7px]'} text-slate-300 font-bold`}>
                    {isMobile ? `${d.duration}t` : ` - ${d.duration}t`}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {isSos && !isUnitBoss && !isDeadOrDying && (
          <div className={`font-mono font-black uppercase px-1.5 py-0.5 rounded border border-red-500 bg-red-950 text-amber-300 mb-0.5 animate-bounce shadow-[0_2px_4px_rgba(0,0,0,0.9)] ${
            isMobile ? 'text-[14px] leading-[12px]' : 'text-[9px]'
          }`}>
            SOS
          </div>
        )}

        {!isDeadOrDying && (
          <div
            className={`relative mb-1 select-none ${isBattleEntranceActive ? 'combat-entrance-hud-reveal' : ''} ${isUnitBoss ? 'w-14 md:w-16 h-[9px]' : 'w-11 md:w-12 h-[8px]'} bg-[#140808] border-[2px] border-black shadow-[0_2px_0_rgba(0,0,0,0.9),inset_0_0_0_1px_#334155] rounded-none p-[1px] flex items-stretch`}
            style={{ imageRendering: 'pixelated' }}
          >
            <div className="absolute inset-0 bg-[#160a0a] pointer-events-none" />
            <div
              className="relative h-full transition-[width] duration-150 ease-linear overflow-hidden"
              style={{
                width: `${Math.max(0, Math.min(100, Math.round(hpPercent / 2) * 2))}%`,
                imageRendering: 'pixelated',
              }}
            >
              <div
                className="w-full h-full"
                style={{
                  background:
                    hpPercent > 50
                      ? 'linear-gradient(to bottom, #86efac 0%, #86efac 33%, #22c55e 33%, #22c55e 67%, #15803d 67%, #15803d 100%)'
                      : hpPercent > 25
                        ? 'linear-gradient(to bottom, #fef08a 0%, #fef08a 33%, #eab308 33%, #eab308 67%, #854d0e 67%, #854d0e 100%)'
                        : 'linear-gradient(to bottom, #fca5a5 0%, #fca5a5 33%, #ef4444 33%, #ef4444 67%, #991b1b 67%, #991b1b 100%)',
                  imageRendering: 'pixelated',
                }}
              />
            </div>
            <div
              className="absolute inset-0 pointer-events-none opacity-40"
              style={{
                backgroundImage: 'repeating-linear-gradient(90deg, transparent 0px, transparent 3px, #000000 3px, #000000 4px)',
                imageRendering: 'pixelated',
              }}
            />
          </div>
        )}

        {isVictoryCelebration && unit.isPlayer && !isHeroDead ? (
          <motion.div
            animate={{
              y: [0, -14, 0, -8, 0],
              scale: [1, 1.15, 1, 1.08, 1],
              rotate: [0, -6, 6, -3, 0],
            }}
            transition={{
              duration: 0.8,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: celebrationDelay,
            }}
            className={`relative flex items-center justify-center ${
              is3D ? 'drop-shadow-[0_6px_8px_rgba(250,204,21,0.9)]' : 'shadow-[0_6px_10px_rgba(250,204,21,0.9)]'
            }`}
          >
            {is3D ? (
              <div className="relative w-16 h-16 md:w-[70px] md:h-[70px] overflow-visible">
                <Battle3DSprite
                  unit={unit}
                  facingDx={facingDx}
                  facingDy={facingDy}
                  cameraRotZ={cameraRotZ}
                  animState="use_item"
                  isBoss={false}
                  className="absolute left-1/2 -translate-x-1/2 -bottom-[14.29%] w-[150%] h-[150%] max-w-none"
                />
              </div>
            ) : (
              <UnitAvatar
                unit={unit}
                className="w-8 h-8 md:w-9 md:h-9 rounded shadow-md border-2 border-cyan-300 overflow-hidden pointer-events-none"
                hideBadge={true}
              />
            )}
          </motion.div>
        ) : (
          <div
            className={`relative flex items-center justify-center transition-transform ${
              isBattleEntranceActive && !isAnimatingDeath
                ? unit.isPlayer
                  ? 'combat-hero-entrance-jump z-40'
                  : 'combat-enemy-entrance-approach z-30'
                : isHit && !isAnimatingDeath
                  ? hitKey % 2 === 0
                    ? 'combat-unit-hit-wobble-a z-40'
                    : 'combat-unit-hit-wobble-b z-40'
                  : isSpeakingInIntro
                    ? 'animate-bounce scale-125 z-40'
                    : showNextUpcoming && !isDeadOrDying
                      ? 'scale-110'
                      : ''
            }`}
          >
            {isSpeakingInIntro && (
              <div className="absolute -top-7 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center pointer-events-none animate-pulse">
                <div
                  className={`px-1.5 py-0.5 rounded font-black uppercase font-mono shadow-lg border whitespace-nowrap ${
                    isMobile ? 'text-[14px] leading-[12px]' : 'text-[8px] md:text-[9px]'
                  } ${
                    unit.isPlayer
                      ? 'bg-blue-600 text-cyan-200 border-cyan-300 shadow-[0_0_8px_rgba(6,182,212,0.8)]'
                      : 'bg-red-900 text-yellow-300 border-yellow-400 shadow-[0_0_8px_rgba(239,68,68,0.8)]'
                  }`}
                >
                  FALANDO
                </div>
                <div
                  className={`w-0 h-0 border-x-4 border-x-transparent border-t-4 ${
                    unit.isPlayer ? 'border-t-blue-600' : 'border-t-red-900'
                  }`}
                />
              </div>
            )}

            {/* PRESSA (haste): Aura de velocidade envolta do personagem */}
            {!isHeroDead && unit.debuffs?.some(d => d.type === 'haste') && (
              <div className="absolute -inset-2 pointer-events-none z-20 overflow-visible">
                <div className="absolute inset-0 rounded-full border border-yellow-300/80 bg-cyan-300/10 shadow-[0_0_12px_rgba(250,204,21,0.7)] animate-pulse" />
                <div
                  className="absolute -left-0.5 bottom-1 w-0.5 h-4 bg-gradient-to-t from-cyan-300 via-yellow-200 to-transparent status-speed-streak"
                  style={{ animationDelay: '0s' }}
                />
                <div
                  className="absolute left-1.5 bottom-0 w-0.5 h-3.5 bg-gradient-to-t from-yellow-300 via-white to-transparent status-speed-streak"
                  style={{ animationDelay: '0.22s' }}
                />
                <div
                  className="absolute -right-0.5 bottom-1 w-0.5 h-4 bg-gradient-to-t from-cyan-300 via-yellow-200 to-transparent status-speed-streak"
                  style={{ animationDelay: '0.12s' }}
                />
                <div
                  className="absolute right-1.5 bottom-0 w-0.5 h-3.5 bg-gradient-to-t from-yellow-300 via-white to-transparent status-speed-streak"
                  style={{ animationDelay: '0.35s' }}
                />
              </div>
            )}

            {/* FURIA (buff_atk): Efeito especial de raiva */}
            {!isHeroDead && unit.debuffs?.some(d => d.type === 'buff_atk') && (
              <div className="absolute -inset-1.5 pointer-events-none z-30 overflow-visible">
                <div className="absolute inset-0 rounded-lg border border-rose-500/85 bg-red-600/15 shadow-[0_0_12px_rgba(244,63,94,0.85)] animate-pulse" />
                <svg
                  viewBox="0 0 16 16"
                  className="absolute -top-2 -right-2 w-3.5 h-3.5 status-rage-pulse drop-shadow-[0_1px_2px_#000]"
                  style={{ imageRendering: 'pixelated' }}
                >
                  <path d="M5 1 L7 5 L3 7" fill="none" stroke="#090d16" strokeWidth="2.4" strokeLinecap="square" />
                  <path d="M11 1 L9 5 L13 7" fill="none" stroke="#090d16" strokeWidth="2.4" strokeLinecap="square" />
                  <path d="M5 15 L7 11 L3 9" fill="none" stroke="#090d16" strokeWidth="2.4" strokeLinecap="square" />
                  <path d="M11 15 L9 11 L13 9" fill="none" stroke="#090d16" strokeWidth="2.4" strokeLinecap="square" />
                  <path d="M5 1 L7 5 L3 7" fill="none" stroke="#ef4444" strokeWidth="1.3" strokeLinecap="square" />
                  <path d="M11 1 L9 5 L13 7" fill="none" stroke="#fca5a5" strokeWidth="1.3" strokeLinecap="square" />
                  <path d="M5 15 L7 11 L3 9" fill="none" stroke="#fca5a5" strokeWidth="1.3" strokeLinecap="square" />
                  <path d="M11 15 L9 11 L13 9" fill="none" stroke="#ef4444" strokeWidth="1.3" strokeLinecap="square" />
                </svg>
              </div>
            )}

            {/* QUEIMADURA (burn): Fogo envolta */}
            {!isHeroDead && unit.debuffs?.some(d => d.type === 'burn') && (
              <div className="absolute -inset-2 pointer-events-none z-30 overflow-visible">
                <div className="absolute inset-1 rounded-full bg-orange-500/20 shadow-[0_0_10px_rgba(249,115,22,0.7)]" />
                {[
                  { cls: '-bottom-0.5 -left-1.5 w-3.5 h-4', delay: '0s' },
                  { cls: '-bottom-0.5 -right-1.5 w-3.5 h-4', delay: '0.18s' },
                  { cls: 'top-1 -left-2 w-3 h-3.5', delay: '0.28s' },
                  { cls: 'top-1 -right-2 w-3 h-3.5', delay: '0.09s' },
                ].map((fl, fIdx) => (
                  <svg
                    key={`burn_fl_${fIdx}`}
                    viewBox="0 0 12 14"
                    className={`absolute ${fl.cls} status-flame-flicker`}
                    style={{ animationDelay: fl.delay, imageRendering: 'pixelated' }}
                  >
                    <polygon points="6,0 11,7 9,13 3,13 1,7" fill="#090d16" />
                    <polygon points="6,1 10,7 8,12 4,12 2,7" fill="#ef4444" />
                    <polygon points="6,4 8.5,8 7.5,12 4.5,12 3.5,8" fill="#f97316" />
                    <polygon points="6,7 7.5,10 6,12 4.5,10" fill="#fde047" />
                  </svg>
                ))}
              </div>
            )}

            {/* ENVENENADO (poison): Bolhas verdes saindo dele */}
            {!isHeroDead && unit.debuffs?.some(d => d.type === 'poison') && (
              <div className="absolute -inset-2 pointer-events-none z-30 overflow-visible">
                {[
                  { cls: 'bottom-1 -left-1 w-2.5 h-2.5', delay: '0s' },
                  { cls: 'bottom-2 right-0 w-3 h-3', delay: '0.45s' },
                  { cls: 'top-2 -right-1.5 w-2.5 h-2.5', delay: '0.85s' },
                  { cls: 'top-3 left-0.5 w-2 h-2', delay: '0.25s' },
                ].map((bb, bIdx) => (
                  <svg
                    key={`poison_bb_${bIdx}`}
                    viewBox="0 0 10 10"
                    className={`absolute ${bb.cls} status-bubble-rise`}
                    style={{ animationDelay: bb.delay, imageRendering: 'pixelated' }}
                  >
                    <circle cx="5" cy="5" r="4.2" fill="#22c55e" stroke="#052e16" strokeWidth="1.1" />
                    <circle cx="3.8" cy="3.6" r="1.3" fill="#bbf7d0" />
                  </svg>
                ))}
              </div>
            )}

            {/* CONGELADO (freeze): Uma pedra de gelo */}
            {!isHeroDead && unit.debuffs?.some(d => d.type === 'freeze') && (
              <svg
                viewBox="0 0 36 38"
                className="absolute -inset-1 w-[calc(100%+8px)] h-[calc(100%+8px)] pointer-events-none z-30 drop-shadow-[0_0_8px_rgba(56,189,248,0.85)]"
                style={{ imageRendering: 'pixelated' }}
              >
                <polygon
                  points="6,36 2,21 8,6 18,1 28,6 34,21 30,36"
                  fill="rgba(56, 189, 248, 0.44)"
                  stroke="#e0f2fe"
                  strokeWidth="1.6"
                />
                <polygon
                  points="9,8 18,3 21,15 11,31 5,20"
                  fill="rgba(224, 242, 254, 0.36)"
                />
                <polygon
                  points="22,12 28,9 31,20 26,31 20,24"
                  fill="rgba(14, 165, 233, 0.30)"
                />
                <rect x="24" y="10" width="2" height="7" fill="#ffffff" opacity="0.8" />
                <rect x="10" y="25" width="5" height="2" fill="#ffffff" opacity="0.75" />
              </svg>
            )}

            {/* SONO (sleep): Pequeno balaozinho de fala com onomatopeia do sono zzz */}
            {!isHeroDead && unit.debuffs?.some(d => d.type === 'sleep') && (
              <div className="absolute -top-5 -left-4 pointer-events-none z-40 status-speech-bob">
                <svg viewBox="0 0 28 22" className="w-7 h-5.5 drop-shadow-[0_2px_3px_rgba(0,0,0,0.85)]" style={{ imageRendering: 'pixelated' }}>
                  <path
                    d="M3 1 H25 Q27 1 27 3 V14 Q27 16 25 16 H21 L22 21 L16 16 H3 Q1 16 1 14 V3 Q1 1 3 1 Z"
                    fill="#eef2ff"
                    stroke="#090d16"
                    strokeWidth="1.6"
                  />
                  {/* Pixel zzz */}
                  <path d="M5 10 H9 L5 13.5 H9" fill="none" stroke="#4338ca" strokeWidth="1.3" strokeLinecap="square" />
                  <path d="M11 7 H15.5 L11 11 H15.5" fill="none" stroke="#3730a3" strokeWidth="1.4" strokeLinecap="square" />
                  <path d="M17.5 4.5 H22.5 L17.5 9 H22.5" fill="none" stroke="#312e81" strokeWidth="1.5" strokeLinecap="square" />
                </svg>
              </div>
            )}

            {/* CEGUEIRA (blind): Pequeno balaozinho de fala com um olho e um X nele */}
            {!isHeroDead && unit.debuffs?.some(d => d.type === 'blind') && (
              <div className="absolute -top-5 -right-4 pointer-events-none z-40 status-speech-bob">
                <svg viewBox="0 0 28 22" className="w-7 h-5.5 drop-shadow-[0_2px_3px_rgba(0,0,0,0.85)]" style={{ imageRendering: 'pixelated' }}>
                  <path
                    d="M3 1 H25 Q27 1 27 3 V14 Q27 16 25 16 H12 L6 21 L7 16 H3 Q1 16 1 14 V3 Q1 1 3 1 Z"
                    fill="#f8fafc"
                    stroke="#090d16"
                    strokeWidth="1.6"
                  />
                  {/* Eye inside speech bubble */}
                  <path d="M5.5 8.5 Q14 3.5 22.5 8.5 Q14 13.5 5.5 8.5 Z" fill="#e2e8f0" stroke="#0f172a" strokeWidth="1.3" />
                  <circle cx="14" cy="8.5" r="2.3" fill="#1e293b" />
                  {/* Red X over the eye */}
                  <line x1="8.5" y1="4.5" x2="19.5" y2="12.5" stroke="#dc2626" strokeWidth="1.8" strokeLinecap="square" />
                  <line x1="19.5" y1="4.5" x2="8.5" y2="12.5" stroke="#dc2626" strokeWidth="1.8" strokeLinecap="square" />
                </svg>
              </div>
            )}

            {/* SILENCIO (silence): Uma fita adesiva em X pequeno */}
            {!isHeroDead && unit.debuffs?.some(d => d.type === 'silence') && (
              <svg
                viewBox="0 0 16 14"
                className="absolute bottom-1 left-1/2 -translate-x-1/2 w-3.5 h-3 pointer-events-none z-30 drop-shadow-[0_1px_2px_#000]"
                style={{ imageRendering: 'pixelated' }}
              >
                <line x1="3" y1="2.5" x2="13" y2="11.5" stroke="#090d16" strokeWidth="4.2" strokeLinecap="butt" />
                <line x1="13" y1="2.5" x2="3" y2="11.5" stroke="#090d16" strokeWidth="4.2" strokeLinecap="butt" />
                <line x1="3" y1="2.5" x2="13" y2="11.5" stroke="#f1f5f9" strokeWidth="2.4" strokeLinecap="butt" />
                <line x1="13" y1="2.5" x2="3" y2="11.5" stroke="#e2e8f0" strokeWidth="2.4" strokeLinecap="butt" />
              </svg>
            )}

            {/* LENTIDAO (slow): Uma bola de ferro ao lado dele */}
            {!isHeroDead && unit.debuffs?.some(d => d.type === 'slow') && (
              <svg
                viewBox="0 0 18 14"
                className="absolute -bottom-1 -right-3.5 w-4.5 h-3.5 pointer-events-none z-30 drop-shadow-[0_1px_2px_#000]"
                style={{ imageRendering: 'pixelated' }}
              >
                {/* Chain links to character */}
                <rect x="1" y="8" width="3" height="2" fill="#94a3b8" stroke="#090d16" strokeWidth="0.7" />
                <rect x="4" y="9" width="3" height="2" fill="#cbd5e1" stroke="#090d16" strokeWidth="0.7" />
                {/* Heavy iron ball */}
                <circle cx="11.5" cy="8.5" r="4.8" fill="#334155" stroke="#090d16" strokeWidth="1.2" />
                <circle cx="10" cy="6.8" r="1.4" fill="#94a3b8" />
                <rect x="9.5" y="5.8" width="1" height="1" fill="#e2e8f0" />
              </svg>
            )}

            {/* DESARMAR (break_def): Nenhum efeito especial */}

            {!isHeroDead && unit.debuffs?.some(d => d.type === 'shield') && (
              <div className="absolute -inset-1.5 rounded-lg border-2 border-cyan-400 bg-sky-500/15 pointer-events-none z-20 shadow-[0_0_8px_rgba(56,189,248,0.8)]" />
            )}

            <div
              className={`relative ${is3D ? 'overflow-visible' : 'rounded overflow-hidden'} ${
                deathEffect === 'boss'
                  ? 'combat-boss-death-red-fade'
                  : deathEffect === 'normal'
                    ? 'combat-enemy-death-red-fade'
                    : ''
              }`}
            >
              {is3D ? (
                <div
                  className={`relative flex items-end justify-center transition-all ${
                    isUnitBoss && !isDeadOrDying
                      ? 'drop-shadow-[0_0_10px_rgba(239,68,68,0.75)]'
                      : isSpeakingInIntro
                        ? unit.isPlayer
                          ? 'drop-shadow-[0_0_10px_rgba(6,182,212,0.95)]'
                          : 'drop-shadow-[0_0_10px_rgba(239,68,68,0.95)]'
                        : isHeroDead
                          ? 'translate-y-2'
                          : isHit
                            ? ''
                            : 'drop-shadow-[0_3px_3px_rgba(0,0,0,0.85)]'
                  }`}
                >
                  <div
                    className={`relative overflow-visible ${
                      isUnitBoss
                        ? 'w-20 h-20 md:w-24 md:h-24 -mb-1'
                        : isHeroDead
                          ? 'w-16 h-16 md:w-[70px] md:h-[70px] -mb-2'
                          : 'w-16 h-16 md:w-[70px] md:h-[70px] -mb-1'
                    }`}
                  >
                    <Battle3DSprite
                      unit={unit}
                      facingDx={facingDx}
                      facingDy={facingDy}
                      cameraRotZ={cameraRotZ}
                      animState={effectiveSpriteAnim}
                      isBoss={isUnitBoss}
                      isHit={isHit && !isHeroDead}
                      hitKey={hitKey}
                      deathEffect={deathEffect}
                      className={
                        isUnitBoss
                          ? 'absolute left-1/2 -translate-x-1/2 -bottom-[15.625%] w-[150%] h-[150%] max-w-none'
                          : 'absolute left-1/2 -translate-x-1/2 -bottom-[14.29%] w-[150%] h-[150%] max-w-none'
                      }
                    />
                  </div>
                </div>
              ) : (
                <UnitAvatar
                  unit={unit}
                  className={`${
                    isUnitBoss
                      ? 'w-12 h-12 md:w-14 md:h-14'
                      : 'w-8 h-8 md:w-9 md:h-9'
                  } rounded shadow-md border-2 overflow-hidden pointer-events-none transition-colors ${
                    deathEffect === 'boss'
                      ? 'border-slate-100 shadow-[0_0_14px_rgba(255,255,255,0.65)]'
                      : deathEffect === 'normal'
                        ? 'border-red-500 ring-2 ring-red-500/80 shadow-[0_0_16px_rgba(239,68,68,0.95)]'
                        : isHit
                        ? 'border-red-500 ring-2 ring-red-400 shadow-[0_0_12px_rgba(239,68,68,0.95)] brightness-110 saturate-150'
                        : isUnitBoss
                          ? 'border-amber-300 ring-2 ring-red-500 shadow-[0_0_12px_rgba(239,68,68,0.85)]'
                          : isSpeakingInIntro
                            ? unit.isPlayer
                              ? 'border-yellow-300 ring-2 ring-cyan-300 shadow-[0_0_12px_rgba(6,182,212,1)]'
                              : 'border-yellow-300 ring-2 ring-red-500 shadow-[0_0_12px_rgba(239,68,68,1)]'
                            : isSos
                              ? 'border-red-500 ring-2 ring-amber-400'
                              : isNextUpcoming
                                ? 'border-yellow-300 ring-1 ring-cyan-300'
                                : unit.isPlayer
                                  ? 'border-slate-100'
                                  : 'border-red-400'
                  }`}
                  hideBadge={true}
                />
              )}
              {!is3D && isHit && !isAnimatingDeath && !isHeroDead && (
                <div
                  key={`hit_red_${hitKey}`}
                  className="absolute inset-0 rounded pointer-events-none z-10 combat-unit-hit-red-tint"
                />
              )}
              {!is3D && deathEffect === 'boss' && (
                <div className="absolute inset-0 rounded pointer-events-none z-20 combat-boss-death-tint-overlay" />
              )}
              {!is3D && deathEffect === 'normal' && (
                <div className="absolute inset-0 rounded pointer-events-none z-20 combat-death-red-overlay" />
              )}
            </div>

            {!unit.isPlayer && !isDeadOrDying && tacticalTraits && (
              <div className={isBattleEntranceActive ? 'combat-entrance-hud-reveal' : undefined}>
                <FF6EnemyCornerBadges
                  hasWeapon={tacticalTraits.hasWeapon}
                  hasItem={tacticalTraits.hasItem}
                  hasElementalBlock={tacticalTraits.hasElementalBlock}
                  isBoss={isUnitBoss}
                />
              </div>
            )}
            {isBuff && !isDeadOrDying && <div className="absolute inset-0 bg-yellow-400/40 rounded-full animate-ping pointer-events-none z-30" />}
            {showNextUpcoming && !isDeadOrDying && (
              <span className="absolute text-lg -top-1.5 -right-1.5 animate-spin text-yellow-200 pointer-events-none z-20">✦</span>
            )}
          </div>
        )}
      </div>
      </div>
    </div>
  );
});

CombatUnitToken.displayName = 'CombatUnitToken';

interface CombatUnitsLayerProps {
  livingUnits: CombatUnit[];
  elevations: number[][];
  effectsByUnitId: Map<string, { isHit: boolean; isBuff: boolean; hitKey?: number }>;
  activeUnitId: string;
  nextUpcomingUnitId: string | null;
  bossFlagsById: Map<string, boolean>;
  weaknessById: Map<string, EnemyWeaknessInfo>;
  traitsById: Map<string, EnemyTacticalTraits>;
  is3D: boolean;
  isMobile: boolean;
  isVictoryCelebration: boolean;
  speakingUnitId: string | null;
  isBattleEntranceActive?: boolean;
  entranceSpeedScale?: number;
  dyingUnitStates?: Record<string, 'normal' | 'boss' | 'hold'>;
  cameraRotZ?: number;
  unitAnimStates?: Record<string, BattleSpriteAnimState>;
  unitFacingVectors?: Record<string, { dx: number; dy: number }>;
  getDebuffVisual: (type: string) => DebuffVisualInfo;
}

export const CombatUnitsLayer: React.FC<CombatUnitsLayerProps> = React.memo(({
  livingUnits,
  elevations,
  effectsByUnitId,
  activeUnitId,
  nextUpcomingUnitId,
  bossFlagsById,
  weaknessById,
  traitsById,
  is3D,
  isMobile,
  isVictoryCelebration,
  speakingUnitId,
  isBattleEntranceActive = false,
  entranceSpeedScale = 1,
  dyingUnitStates,
  cameraRotZ = 35,
  unitAnimStates,
  unitFacingVectors,
  getDebuffVisual,
}) => {
  const heroUnits = livingUnits.filter(u => u.isPlayer && u.stats.hp > 0);
  const enemyUnits = livingUnits.filter(u => !u.isPlayer && u.stats.hp > 0);
  const heroAvg = heroUnits.length > 0
    ? {
        x: heroUnits.reduce((sum, u) => sum + u.x, 0) / heroUnits.length,
        y: heroUnits.reduce((sum, u) => sum + u.y, 0) / heroUnits.length,
      }
    : { x: 1.5, y: 3.5 };
  const enemyAvg = enemyUnits.length > 0
    ? {
        x: enemyUnits.reduce((sum, u) => sum + u.x, 0) / enemyUnits.length,
        y: enemyUnits.reduce((sum, u) => sum + u.y, 0) / enemyUnits.length,
      }
    : { x: 5.5, y: 3.5 };

  let playerCelebrationIdx = 0;
  let playerEntranceIdx = 0;
  let enemyEntranceIdx = 0;
  return (
    <>
      {livingUnits.map(unit => {
        const elev = elevations[unit.y]?.[unit.x] || 0;
        const fx = effectsByUnitId.get(unit.id);
        const isBoss = bossFlagsById.get(unit.id) ?? false;
        const delay = unit.isPlayer ? playerCelebrationIdx++ * 0.15 : 0;

        let entranceBoardX = 0;
        let entranceBoardY = 0;
        let entranceDelayMs = 0;
        let entranceDurMs = 780;

        if (isBattleEntranceActive) {
          if (unit.isPlayer) {
            const dx = unit.x - enemyAvg.x;
            const dy = unit.y - enemyAvg.y;
            const len = Math.hypot(dx, dy) || 1;
            const distFromEnemy = Math.hypot(dx, dy);
            const jumpTravel = distFromEnemy < 1.8 ? 44 : 76;
            entranceBoardX = Math.round((dx / len) * jumpTravel);
            entranceBoardY = Math.round((dy / len) * jumpTravel);
            entranceDelayMs = Math.round((playerEntranceIdx++ * 68) * entranceSpeedScale);
            entranceDurMs = Math.round(760 * entranceSpeedScale);
          } else {
            const dx = unit.x - heroAvg.x;
            const dy = unit.y - heroAvg.y;
            const len = Math.hypot(dx, dy) || 1;
            const approachTravel = isBoss ? 122 : 108;
            entranceBoardX = Math.round((dx / len) * approachTravel);
            entranceBoardY = Math.round((dy / len) * approachTravel);
            const idx = Math.min(enemyEntranceIdx++, 5);
            entranceDelayMs = Math.round((80 + idx * 55 + (isBoss ? 40 : 0)) * entranceSpeedScale);
            entranceDurMs = Math.round((isBoss ? 840 : 790) * entranceSpeedScale);
          }
        }

        const defaultFacing = unit.isPlayer
          ? { dx: enemyAvg.x - unit.x, dy: enemyAvg.y - unit.y }
          : { dx: heroAvg.x - unit.x, dy: heroAvg.y - unit.y };
        const facing = unitFacingVectors?.[unit.id] ?? defaultFacing;
        const resolvedAnim = unitAnimStates?.[unit.id] ?? 'idle';

        return (
          <CombatUnitToken
            key={unit.id}
            unit={unit}
            elev={elev}
            isHit={fx?.isHit ?? false}
            hitKey={fx?.hitKey ?? 0}
            isBuff={fx?.isBuff ?? false}
            isActive={unit.id === activeUnitId}
            isNextUpcoming={unit.id === nextUpcomingUnitId}
            isUnitBoss={isBoss}
            weaknessInfo={weaknessById.get(unit.id)}
            tacticalTraits={traitsById.get(unit.id)}
            is3D={is3D}
            isMobile={isMobile}
            isVictoryCelebration={isVictoryCelebration}
            celebrationDelay={delay}
            isSpeakingInIntro={speakingUnitId === unit.id}
            isBattleEntranceActive={isBattleEntranceActive}
            entranceBoardX={entranceBoardX}
            entranceBoardY={entranceBoardY}
            entranceDelayMs={entranceDelayMs}
            entranceDurMs={entranceDurMs}
            deathEffect={dyingUnitStates?.[unit.id] ?? null}
            cameraRotZ={cameraRotZ}
            spriteAnimState={resolvedAnim}
            facingDx={facing.dx}
            facingDy={facing.dy}
            getDebuffVisual={getDebuffVisual}
          />
        );
      })}
    </>
  );
});

CombatUnitsLayer.displayName = 'CombatUnitsLayer';

interface CombatTurnQueueProps {
  turnQueue: string[];
  unitByIdMap: Map<string, CombatUnit>;
  bossFlagsById: Map<string, boolean>;
  isMainBossFn: (u: CombatUnit) => boolean;
  activeTurnToken: string;
  activeUnitId: string;
  nextUpcomingUnitId: string | null;
  isMobile: boolean;
}

export const CombatTurnQueue: React.FC<CombatTurnQueueProps> = React.memo(({
  turnQueue,
  unitByIdMap,
  bossFlagsById,
  isMainBossFn,
  activeTurnToken,
  activeUnitId,
  nextUpcomingUnitId,
  isMobile,
}) => {
  return (
    <div
      className={`absolute z-30 flex items-center rounded-lg border-2 md:border-[3px] border-slate-200 shadow-[inset_0_0_0_1px_#000,0_3px_5px_rgba(0,0,0,0.5)] overflow-x-auto custom-scrollbar font-mono uppercase font-black select-none pointer-events-auto ${
        isMobile ? 'top-2 left-2 gap-1.5 px-2 py-1.5 max-w-[48vw]' : 'top-3 left-3 gap-1.5 p-1 md:p-1.5 max-w-[42vw] md:max-w-[48vw]'
      }`}
      style={{ background: 'linear-gradient(to bottom, #1e3a8a 0%, #000000 100%)' }}
    >
      {!isMobile && (
        <div className="flex items-center gap-1 text-[10px] sm:text-[11px] md:text-xs text-cyan-300 mr-1 tracking-wider whitespace-nowrap">
          <span style={{ fontSize: '23px', lineHeight: '29.6667px' }}>ORDEM:</span>
        </div>
      )}
      {turnQueue.slice(0, isMobile ? 5 : 7).map((token, index) => {
        const baseId = token.split('__')[0];
        const isSecondAct = token.includes('__act2');
        const u = unitByIdMap.get(baseId);
        if (!u || u.stats.hp <= 0) return null;
        const isCurrent = token === activeTurnToken || (index === 0 && u.id === activeUnitId);
        const isNext = u.id === nextUpcomingUnitId;
        const isBossInQueue = bossFlagsById.get(u.id) ?? false;

        return (
          <div
            key={`queue-${token}-${index}`}
            className={`relative flex items-center justify-center rounded transition-transform duration-300 flex-shrink-0 shadow-[inset_0_0_0_1px_#000] overflow-visible ${
              isMobile
                ? isBossInQueue
                  ? 'w-9 h-9 border-[2px] border-amber-300 bg-red-950/80 ring-2 ring-red-600 shadow-[0_0_10px_rgba(239,68,68,0.85)] z-10'
                  : isNext
                    ? 'w-9 h-9 border-[2px] border-cyan-300 bg-blue-700/60 ring-1 ring-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.8)] z-10'
                    : isCurrent
                      ? 'w-9 h-9 border-[2px] border-white bg-blue-500/50 shadow-[0_0_6px_rgba(255,255,255,0.8)]'
                      : 'w-8 h-8 border border-blue-900 bg-black/60 opacity-75'
                : isBossInQueue
                  ? 'w-7 h-7 md:w-8 md:h-8 border-[2px] border-amber-300 bg-red-950/80 ring-2 ring-red-600 shadow-[0_0_10px_rgba(239,68,68,0.85)] scale-105 z-10'
                  : isNext
                    ? 'w-7 h-7 md:w-8 md:h-8 border-[2px] border-cyan-300 bg-blue-700/60 ring-1 ring-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.8)] scale-105 z-10'
                    : isCurrent
                      ? 'w-6 h-6 md:w-7 md:h-7 border-[1.5px] border-white bg-blue-500/50 shadow-[0_0_6px_rgba(255,255,255,0.8)]'
                      : 'w-5 h-5 md:w-6 md:h-6 border border-blue-900 bg-black/60 opacity-60 hover:opacity-100'
            }`}
            title={`${u.name || formatHeroClassLabel(u.heroClass) || (isEnglish() ? 'Unit' : 'Unidade')} - HP: ${u.stats.hp}/${u.stats.maxHp}`}
          >
            <UnitAvatar
              unit={u}
              className="w-full h-full rounded overflow-hidden pointer-events-none"
              hideBadge={true}
            />
            {isBossInQueue && (
              <span className={`absolute -top-2 font-black bg-gradient-to-r from-red-600 to-amber-500 text-yellow-200 px-1 rounded-[2px] border border-amber-300 shadow whitespace-nowrap z-20 leading-none py-0.5 ${
                isMobile ? 'text-[13px] leading-[11px]' : 'text-[7px]'
              }`}>
                {isSecondAct ? (isEnglish() ? 'BOSS 2' : 'CHEFE 2') : (isMainBossFn(u) ? (isEnglish() ? 'BOSS' : 'CHEFE') : 'MINI')}
              </span>
            )}
            {isNext && (
              <span className={`absolute -bottom-2 font-black bg-cyan-300 text-black px-0.5 rounded-[2px] border border-black shadow whitespace-nowrap z-20 leading-none py-0.5 ${
                isMobile ? 'text-[13px] leading-[11px]' : 'text-[7px]'
              }`}>
                {isEnglish() ? 'NEXT' : 'PRÓX'}
              </span>
            )}
            {isCurrent && !isNext && (
              <span className={`absolute -bottom-2 font-black bg-white text-black px-0.5 rounded-[2px] border border-black shadow whitespace-nowrap z-20 leading-none py-0.5 ${
                isMobile ? 'text-[13px] leading-[11px]' : 'text-[7px]'
              }`}>
                AGORA
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
});

CombatTurnQueue.displayName = 'CombatTurnQueue';
