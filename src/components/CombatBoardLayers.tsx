import React from 'react';
import { motion } from 'motion/react';
import { CombatUnit } from '../types';
import { UnitAvatar } from './HeroPortrait';
import { FF6EnemyCornerBadges } from './FF6Icons';
import { CombatSceneryPropSvg, CombatSceneryPropType } from './CombatScenery';
import type { DebuffVisualInfo, EnemyWeaknessInfo } from './Combat';
import type { EnemyTacticalTraits } from '../utils/enemyDrops';
import { formatHeroClassLabel } from '../utils/textFormat';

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
  getDebuffVisual,
}) => {
  const hpPercent = Math.max(0, Math.min(100, (unit.stats.hp / unit.stats.maxHp) * 100));
  const isSos = !unit.isPlayer && !isUnitBoss && hpPercent <= 25 && unit.stats.hp > 0;
  const isPlayerLowHp = unit.isPlayer && hpPercent <= 25 && unit.stats.hp > 0;

  return (
    <div
      className="absolute w-[56px] h-[56px] pointer-events-none flex items-center justify-center transition-all duration-300 ease-out z-30"
      style={{
        left: 8 + unit.x * 56,
        top: 8 + unit.y * 56,
        transformStyle: is3D ? 'preserve-3d' : 'flat',
        transform: is3D ? `translateZ(${elev * 16 + 2}px)` : 'none',
      }}
    >
      {/* Ground Footprint & Tactical Base Ring */}
      <div
        className={`absolute rounded-full border-2 transition-colors flex items-center justify-center shadow-[inset_0_0_0_1px_#000] ${
          isUnitBoss
            ? 'w-12 h-12 border-amber-300 ring-2 ring-red-600 shadow-[inset_0_0_0_1px_#000,0_0_14px_rgba(239,68,68,0.85)] scale-110'
            : isSos
              ? 'w-9 h-9 border-red-500 ring-2 ring-amber-400 shadow-[inset_0_0_0_1px_#000,0_0_12px_rgba(239,68,68,0.9)] animate-pulse'
              : isPlayerLowHp
                ? 'w-9 h-9 border-red-400 ring-1 ring-amber-400 shadow-[inset_0_0_0_1px_#000,0_0_10px_rgba(239,68,68,0.8)] animate-pulse'
                : isNextUpcoming
                  ? 'w-9 h-9 border-slate-100 ring-2 ring-cyan-400 shadow-[inset_0_0_0_1px_#000,0_0_14px_rgba(6,182,212,0.9)] scale-105'
                  : isActive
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
                : unit.isPlayer || isNextUpcoming || isActive
                  ? 'linear-gradient(to bottom, #1e3a8a 0%, #000000 100%)'
                  : 'linear-gradient(to bottom, #7f1d1d 0%, #000000 100%)',
          transformStyle: is3D ? 'preserve-3d' : 'flat',
          transform: is3D ? 'translateZ(1px)' : 'none',
        }}
      />

      {is3D && (
        <div
          className={`absolute rounded-full -bottom-1 pointer-events-none ${isUnitBoss ? 'w-12 h-4' : 'w-8 h-3'}`}
          style={{
            background: 'radial-gradient(closest-side, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0) 100%)',
            transform: 'translateZ(1.5px)',
          }}
        />
      )}

      {isUnitBoss && (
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

      {isNextUpcoming && !isUnitBoss && (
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
        {!unit.isPlayer && weaknessInfo && (
          <div
            className={`font-mono font-bold uppercase rounded border mb-0.5 flex items-center gap-0.5 shadow-[inset_0_0_0_1px_#000] ${
              isMobile ? 'text-[14px] leading-[12px] px-1.5 py-0.5' : 'text-[8px] px-1 py-0.2'
            } ${weaknessInfo.badgeBg} ${weaknessInfo.badgeBorder} ${weaknessInfo.badgeText}`}
          >
            {!isMobile && <span className="text-[7px] text-slate-300">FRAQ:</span>}
            <span>{weaknessInfo.element}</span>
          </div>
        )}

        {unit.debuffs && unit.debuffs.length > 0 && (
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
                  <span>{debInfo.icon}</span>
                  {!isMobile && <span>{debInfo.label}</span>}
                  <span className={`${isMobile ? 'text-[12px]' : 'text-[7px]'} text-slate-300 font-bold`}>
                    {isMobile ? `${d.duration}t` : ` - ${d.duration}t`}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        {isSos && !isUnitBoss && (
          <div className={`font-mono font-black uppercase px-1.5 py-0.5 rounded border border-red-500 bg-red-950 text-amber-300 mb-0.5 animate-bounce shadow-[0_2px_4px_rgba(0,0,0,0.9)] ${
            isMobile ? 'text-[14px] leading-[12px]' : 'text-[9px]'
          }`}>
            SOS
          </div>
        )}

        <div
          className={`relative mb-1 select-none ${isUnitBoss ? 'w-14 md:w-16 h-[9px]' : 'w-11 md:w-12 h-[8px]'} bg-[#140808] border-[2px] border-black shadow-[0_2px_0_rgba(0,0,0,0.9),inset_0_0_0_1px_#334155] rounded-none p-[1px] flex items-stretch`}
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

        {isVictoryCelebration && unit.isPlayer ? (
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
            className="relative flex items-center justify-center shadow-[0_6px_10px_rgba(250,204,21,0.9)]"
          >
            <UnitAvatar
              unit={unit}
              className="w-8 h-8 md:w-9 md:h-9 rounded shadow-md border-2 border-cyan-300 overflow-hidden pointer-events-none"
              hideBadge={true}
            />
          </motion.div>
        ) : (
          <div
            className={`relative flex items-center justify-center transition-transform ${
              isHit
                ? hitKey % 2 === 0
                  ? 'combat-unit-hit-wobble-a z-40'
                  : 'combat-unit-hit-wobble-b z-40'
                : isSpeakingInIntro
                  ? 'animate-bounce scale-125 z-40'
                  : isNextUpcoming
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

            {unit.debuffs?.some(d => d.type === 'burn') && (
              <>
                <div className="absolute -inset-1.5 rounded-lg border border-red-500 bg-red-600/25 pointer-events-none z-20 shadow-[0_0_8px_rgba(239,68,68,0.75)]" />
                <div className="absolute -inset-3 pointer-events-none z-20 flex justify-between items-end px-0.5">
                  <span className="text-[8px] font-mono font-black text-amber-300">FOGO</span>
                  <span className="text-[8px] font-mono font-black text-amber-300">FOGO</span>
                </div>
              </>
            )}
            {unit.debuffs?.some(d => d.type === 'poison') && (
              <>
                <div className="absolute -inset-1.5 rounded-lg border border-purple-500 bg-purple-700/25 pointer-events-none z-20 shadow-[0_0_8px_rgba(168,85,247,0.75)]" />
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 pointer-events-none z-20 flex items-center justify-center">
                  <span className="text-[8px] font-mono font-black text-purple-300">VEN</span>
                </div>
              </>
            )}
            {unit.debuffs?.some(d => d.type === 'freeze') && (
              <>
                <div className="absolute -inset-1.5 rounded-lg border-2 border-cyan-300 bg-cyan-400/25 shadow-[0_0_10px_rgba(6,182,212,0.75)] pointer-events-none z-20" />
                <div className="absolute -top-2.5 -left-1 pointer-events-none z-20">
                  <span className="text-[8px] font-mono font-black text-cyan-200">GEL</span>
                </div>
                <div className="absolute -bottom-1 -left-1 pointer-events-none z-20">
                  <span className="text-[8px] font-mono font-black text-blue-300">GEL</span>
                </div>
              </>
            )}
            {unit.debuffs?.some(d => d.type === 'sleep') && (
              <>
                <div className="absolute -inset-1.5 rounded-lg border border-indigo-400 bg-indigo-900/30 pointer-events-none z-20 shadow-[0_0_8px_rgba(129,140,248,0.75)]" />
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 pointer-events-none z-20 flex items-center justify-center animate-pulse">
                  <span className="text-[8px] font-mono font-black text-indigo-300">ZZZ</span>
                </div>
              </>
            )}
            {unit.debuffs?.some(d => d.type === 'slow') && (
              <>
                <div className="absolute -inset-1.5 rounded-lg border border-blue-400 bg-blue-900/25 pointer-events-none z-20 shadow-[0_0_8px_rgba(56,189,248,0.75)]" />
                <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 pointer-events-none z-20">
                  <span className="text-[8px] font-mono font-black text-sky-300">LENT</span>
                </div>
              </>
            )}
            {unit.debuffs?.some(d => d.type === 'blind') && (
              <>
                <div className="absolute -inset-1.5 rounded-lg border border-zinc-500 bg-black/40 pointer-events-none z-20 shadow-[0_0_8px_rgba(0,0,0,0.9)]" />
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 pointer-events-none z-20">
                  <span className="text-[8px] font-mono font-black text-zinc-300">CEGO</span>
                </div>
              </>
            )}
            {unit.debuffs?.some(d => d.type === 'silence') && (
              <>
                <div className="absolute -inset-1.5 rounded-lg border border-amber-400 bg-amber-950/30 pointer-events-none z-20 shadow-[0_0_8px_rgba(245,158,11,0.75)]" />
                <div className="absolute -top-3 right-0 pointer-events-none z-20">
                  <span className="text-[8px] font-mono font-black text-amber-300">SIL</span>
                </div>
              </>
            )}
            {unit.debuffs?.some(d => d.type === 'break_def') && (
              <>
                <div className="absolute -inset-1.5 rounded-lg border border-orange-500 bg-orange-950/30 pointer-events-none z-20 shadow-[0_0_8px_rgba(249,115,22,0.75)]" />
                <div className="absolute -bottom-2 -left-1 pointer-events-none z-20">
                  <span className="text-[8px] font-mono font-black text-orange-400">DES</span>
                </div>
              </>
            )}
            {unit.debuffs?.some(d => d.type === 'shield') && (
              <div className="absolute -inset-1.5 rounded-lg border-2 border-cyan-400 bg-sky-500/15 pointer-events-none z-20 shadow-[0_0_8px_rgba(56,189,248,0.8)]" />
            )}

            <div className="relative rounded overflow-hidden">
              <UnitAvatar
                unit={unit}
                className={`${
                  isUnitBoss
                    ? 'w-12 h-12 md:w-14 md:h-14'
                    : 'w-8 h-8 md:w-9 md:h-9'
                } rounded shadow-md border-2 overflow-hidden pointer-events-none transition-colors ${
                  isHit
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
              {isHit && (
                <div
                  key={`hit_red_${hitKey}`}
                  className="absolute inset-0 rounded pointer-events-none z-10 combat-unit-hit-red-tint"
                />
              )}
            </div>

            {!unit.isPlayer && tacticalTraits && (
              <FF6EnemyCornerBadges
                hasWeapon={tacticalTraits.hasWeapon}
                hasItem={tacticalTraits.hasItem}
                hasElementalBlock={tacticalTraits.hasElementalBlock}
                isBoss={isUnitBoss}
              />
            )}
            {isBuff && <div className="absolute inset-0 bg-yellow-400/40 rounded-full animate-ping pointer-events-none z-30" />}
            {isNextUpcoming && (
              <span className="absolute text-lg -top-1.5 -right-1.5 animate-spin text-yellow-200 pointer-events-none z-20">✦</span>
            )}
          </div>
        )}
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
  getDebuffVisual,
}) => {
  let playerCelebrationIdx = 0;
  return (
    <>
      {livingUnits.map(unit => {
        const elev = elevations[unit.y]?.[unit.x] || 0;
        const fx = effectsByUnitId.get(unit.id);
        const delay = unit.isPlayer ? playerCelebrationIdx++ * 0.15 : 0;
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
            isUnitBoss={bossFlagsById.get(unit.id) ?? false}
            weaknessInfo={weaknessById.get(unit.id)}
            tacticalTraits={traitsById.get(unit.id)}
            is3D={is3D}
            isMobile={isMobile}
            isVictoryCelebration={isVictoryCelebration}
            celebrationDelay={delay}
            isSpeakingInIntro={speakingUnitId === unit.id}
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
            title={`${u.name || formatHeroClassLabel(u.heroClass) || 'Unidade'} (HP: ${u.stats.hp}/${u.stats.maxHp})`}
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
                {isSecondAct ? 'CHEFE 2' : (isMainBossFn(u) ? 'CHEFE' : 'MINI')}
              </span>
            )}
            {isNext && (
              <span className={`absolute -bottom-2 font-black bg-cyan-300 text-black px-0.5 rounded-[2px] border border-black shadow whitespace-nowrap z-20 leading-none py-0.5 ${
                isMobile ? 'text-[13px] leading-[11px]' : 'text-[7px]'
              }`}>
                PRÓX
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
