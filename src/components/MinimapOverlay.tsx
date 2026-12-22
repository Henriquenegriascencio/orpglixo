import React, { useEffect, useRef, useMemo } from 'react';
import { MapId, EnemyType } from '../types';
import { MAPS, WORLD_LANDMARKS } from '../constants';
import { useDeviceMode } from '../context/DeviceModeContext';

export type MinimapMode = 'corner';

export interface MinimapOverlayProps {
  mapId: MapId;
  playerPos: { x: number; y: number };
  enemies?: { id: string; x: number; y: number; type: EnemyType }[];
  artifacts?: { id: string; x: number; y: number }[];
  openedChests?: string[];
  extraMarkers?: { x: number; y: number; color?: string }[];
  isMenuOpen?: boolean;
  position?: 'top-right' | 'bottom-right';
  className?: string;
}

export const MinimapOverlay: React.FC<MinimapOverlayProps> = ({
  mapId,
  playerPos,
  openedChests = [],
  extraMarkers = [],
  isMenuOpen = false,
  position = 'bottom-right',
  className = '',
}) => {
  const { isMobile, isMobileLandscape } = useDeviceMode();
  const isOverworld = mapId === 'OVERWORLD';
  const isForest = mapId === 'FOREST_PROLOGUE';
  const isSupported = isOverworld || isForest;
  const pixelScale = isForest ? 4 : 1;
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const mapDimensions = useMemo(() => {
    const map = MAPS[mapId];
    if (!map || map.length === 0) return { width: 160, height: 120 };
    return {
      width: (map[0]?.length || 160) * pixelScale,
      height: map.length * pixelScale,
    };
  }, [mapId, pixelScale]);

  // 1. Pre-calculate all enterable / notable landmark coordinates
  const enterablePoints = useMemo(() => {
    if (!isSupported) return [];
    const map = MAPS[mapId] || [];
    const points: { x: number; y: number }[] = [];
    const seen = new Set<string>();

    const addPoint = (x: number, y: number) => {
      const key = `${x},${y}`;
      if (!seen.has(key)) {
        seen.add(key);
        points.push({ x, y });
      }
    };

    const ENTERABLE_TILES = isOverworld
      ? new Set(['C', '0', '1', '2', '3', '4', '5', '6', '7', 'F', '<', '>'])
      : new Set(['<', 'X']);

    for (let y = 0; y < map.length; y++) {
      const row = map[y];
      if (!row) continue;
      for (let x = 0; x < row.length; x++) {
        const tile = row[x];
        if (!ENTERABLE_TILES.has(tile)) continue;
        if (isForest && tile === 'X' && openedChests.includes(`${mapId}_${x}_${y}`)) continue;
        addPoint(x, y);
      }
    }

    if (isOverworld) {
      for (const lm of WORLD_LANDMARKS) {
        if (lm.x >= 0 && lm.y >= 0 && lm.y < map.length && lm.x < (map[0]?.length || 0)) {
          addPoint(lm.x, lm.y);
        }
      }
    }

    return points;
  }, [isSupported, isOverworld, isForest, mapId, openedChests]);

  // 2. Pre-render the translucent yellowish / amber parchment terrain onto an offscreen canvas
  const terrainCanvas = useMemo(() => {
    if (!isSupported) return null;
    const map = MAPS[mapId];
    if (!map || map.length === 0) return null;

    const mapHeight = map.length;
    const mapWidth = map[0].length;
    const offscreen = document.createElement('canvas');
    offscreen.width = mapWidth * pixelScale;
    offscreen.height = mapHeight * pixelScale;
    const ctx = offscreen.getContext('2d');
    if (!ctx) return null;

    for (let y = 0; y < mapHeight; y++) {
      for (let x = 0; x < mapWidth; x++) {
        const rawTile = map[y][x];
        const tile = isForest && rawTile === 'W' ? 'T' : rawTile;

        if (tile === '~') {
          ctx.fillStyle = 'rgba(95, 80, 50, 0.14)';
        } else if (tile === '.' || tile === 'G') {
          ctx.fillStyle = 'rgba(215, 185, 115, 0.45)';
        } else if (tile === 'T') {
          ctx.fillStyle = 'rgba(170, 145, 85, 0.56)';
        } else if (tile === 'D') {
          ctx.fillStyle = 'rgba(240, 205, 125, 0.52)';
        } else if (tile === 'M') {
          ctx.fillStyle = 'rgba(145, 115, 75, 0.65)';
        } else if (tile === 'S') {
          ctx.fillStyle = 'rgba(72, 62, 58, 0.72)';
        } else if (tile === 'B') {
          ctx.fillStyle = 'rgba(235, 195, 135, 0.62)';
        } else {
          ctx.fillStyle = 'rgba(210, 180, 110, 0.44)';
        }
        ctx.fillRect(x * pixelScale, y * pixelScale, pixelScale, pixelScale);
      }
    }

    return offscreen;
  }, [isSupported, isForest, mapId, pixelScale]);

  // 3. Animation loop: draw terrain, landmark dots, extra companion dots, and red player dot
  useEffect(() => {
    if (!isSupported || isMenuOpen || !terrainCanvas) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const render = (time: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 1. Draw static translucent yellowish parchment landmass
      ctx.drawImage(terrainCanvas, 0, 0);

      // 2. Draw all enterable / landmark locations as white dots
      ctx.fillStyle = '#ffffff';
      const dotSize = isForest ? 3 : 2;
      for (let i = 0; i < enterablePoints.length; i++) {
        const pt = enterablePoints[i];
        const cx = pt.x * pixelScale + Math.floor((pixelScale - dotSize) / 2);
        const cy = pt.y * pixelScale + Math.floor((pixelScale - dotSize) / 2);
        ctx.fillRect(cx - (isForest ? 0 : 1), cy - (isForest ? 0 : 1), dotSize, dotSize);
      }

      // 2b. Extra markers (e.g. scattered allies in FOREST_PROLOGUE)
      for (let i = 0; i < extraMarkers.length; i++) {
        const m = extraMarkers[i];
        ctx.fillStyle = m.color || '#38bdf8';
        ctx.fillRect(m.x * pixelScale, m.y * pixelScale, pixelScale, pixelScale);
      }

      // 3. Draw player position as a bright red dot
      const px = Math.round(playerPos.x) * pixelScale + Math.floor(pixelScale / 2);
      const py = Math.round(playerPos.y) * pixelScale + Math.floor(pixelScale / 2);

      const isPulse = Math.sin(time * 0.007) > 0;
      ctx.fillStyle = isPulse ? '#ff1e1e' : '#dc2626';
      ctx.fillRect(px - (isForest ? 2 : 1), py - (isForest ? 2 : 1), isForest ? 4 : 3, isForest ? 4 : 3);
      ctx.fillStyle = '#ff0000';
      ctx.fillRect(px - (isForest ? 1 : 0), py - (isForest ? 1 : 0), isForest ? 2 : 1, isForest ? 2 : 1);

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [isSupported, isForest, isMenuOpen, terrainCanvas, enterablePoints, extraMarkers, playerPos.x, playerPos.y, pixelScale]);

  if (!isSupported || isMenuOpen) {
    return null;
  }

  const defaultPosClass =
    position === 'top-right'
      ? 'top-3 right-3 sm:top-4 sm:right-4 safe-pt safe-pr'
      : isMobileLandscape
      ? 'top-2.5 left-2.5 safe-pt safe-pl'
      : isMobile
      ? 'bottom-24 right-3 safe-pr'
      : 'bottom-3 right-3 sm:bottom-4 sm:right-4';

  const canvasSizeClass = isMobileLandscape
    ? isForest
      ? 'w-[100px] h-[90px]'
      : 'w-[116px] h-[87px]'
    : isForest
      ? 'w-[120px] h-[110px] sm:w-[144px] sm:h-[132px] md:w-[160px] md:h-[146px]'
      : 'w-[144px] h-[108px] sm:w-[176px] sm:h-[132px] md:w-[192px] md:h-[144px]';

  return (
    <div
      className={`absolute z-20 pointer-events-none select-none ${className || defaultPosClass}`}
      style={{ touchAction: 'none' }}
    >
      <canvas
        ref={canvasRef}
        width={mapDimensions.width}
        height={mapDimensions.height}
        className={`${canvasSizeClass} object-contain drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]`}
        style={{
          imageRendering: 'pixelated',
        }}
      />
    </div>
  );
};
