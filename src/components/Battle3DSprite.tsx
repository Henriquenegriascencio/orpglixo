import React, { useEffect, useMemo, useState } from 'react';
import type { CombatUnit } from '../types';
import {
  computeScreenFacing,
  getAnimFrameCount,
  getAnimFrameIntervalMs,
  getBattleUnitSpriteUrl,
  type BattleSpriteAnimState,
} from '../utils/battle3dSprites';

interface Battle3DSpriteProps {
  unit: CombatUnit;
  facingDx: number;
  facingDy: number;
  cameraRotZ: number;
  animState: BattleSpriteAnimState;
  isBoss?: boolean;
  isHit?: boolean;
  hitKey?: number;
  deathEffect?: 'normal' | 'boss' | 'hold' | null;
  className?: string;
}

export const Battle3DSprite: React.FC<Battle3DSpriteProps> = React.memo(({
  unit,
  facingDx,
  facingDy,
  cameraRotZ,
  animState,
  isBoss = false,
  isHit = false,
  hitKey = 0,
  deathEffect = null,
  className = '',
}) => {
  const [frame, setFrame] = useState(0);

  const frameCount = getAnimFrameCount(animState, unit.isPlayer);
  const intervalMs = getAnimFrameIntervalMs(animState);

  useEffect(() => {
    setFrame(0);
    if (frameCount <= 1) return;
    const timer = window.setInterval(() => {
      setFrame(prev => (prev + 1) % frameCount);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [animState, frameCount, intervalMs]);

  const facing = useMemo(
    () => computeScreenFacing(facingDx, facingDy, cameraRotZ),
    [facingDx, facingDy, cameraRotZ]
  );

  const src = useMemo(
    () => getBattleUnitSpriteUrl(unit, facing.view, animState, frame, isBoss),
    [unit.id, unit.isPlayer, unit.heroClass, unit.enemyType, unit.name, facing.view, animState, frame, isBoss]
  );

  const transformStyle = facing.flipX ? 'scaleX(-1)' : undefined;
  const imgFilter =
    animState === 'dead'
      ? 'grayscale(0.45) brightness(0.75)'
      : isHit && !deathEffect
        ? 'drop-shadow(1px 0 0 #ef4444) drop-shadow(-1px 0 0 #ef4444) drop-shadow(0 1px 0 #ef4444) drop-shadow(0 -1px 0 #ef4444) drop-shadow(0 0 6px rgba(239,68,68,0.95)) brightness(1.18)'
        : undefined;

  const isAnimatingDeath = deathEffect === 'normal' || deathEffect === 'boss';
  const showHitMask = isHit && !isAnimatingDeath && animState !== 'dead';
  const showBossDeathMask = deathEffect === 'boss';
  const showNormalDeathMask = deathEffect === 'normal';

  const maskStyle: React.CSSProperties | undefined =
    src && (showHitMask || showBossDeathMask || showNormalDeathMask)
      ? {
          WebkitMaskImage: `url(${src})`,
          maskImage: `url(${src})`,
          WebkitMaskSize: 'contain',
          maskSize: 'contain',
          WebkitMaskRepeat: 'no-repeat',
          maskRepeat: 'no-repeat',
          WebkitMaskPosition: 'center',
          maskPosition: 'center',
          imageRendering: 'pixelated',
          transform: transformStyle,
        }
      : undefined;

  const positionClass = className.includes('absolute') ? '' : 'relative';

  return (
    <div className={`${positionClass} select-none pointer-events-none ${className}`}>
      <img
        src={src}
        alt={unit.name || unit.heroClass || 'sprite'}
        draggable={false}
        className="w-full h-full object-contain select-none pointer-events-none"
        style={{
          imageRendering: 'pixelated',
          transform: transformStyle,
          filter: imgFilter,
        }}
      />
      {showHitMask && maskStyle && (
        <div
          key={`sprite_hit_mask_${hitKey}`}
          className="absolute inset-0 pointer-events-none combat-sprite-hit-red-mask"
          style={maskStyle}
        />
      )}
      {showBossDeathMask && maskStyle && (
        <div
          className="absolute inset-0 pointer-events-none combat-sprite-boss-death-mask"
          style={maskStyle}
        />
      )}
      {showNormalDeathMask && maskStyle && (
        <div
          className="absolute inset-0 pointer-events-none combat-sprite-death-red-mask"
          style={maskStyle}
        />
      )}
    </div>
  );
});

Battle3DSprite.displayName = 'Battle3DSprite';
