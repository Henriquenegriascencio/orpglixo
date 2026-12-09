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
  isMenuOpen?: boolean;
  position?: 'top-right' | 'bottom-right';
  className?: string;
}

export const MinimapOverlay: React.FC<MinimapOverlayProps> = ({
  mapId,
  playerPos,
  isMenuOpen = false,
  position = 'bottom-right',
  className = '',
}) => {
  const { isMobile } = useDeviceMode();
  const isOverworld = mapId === 'OVERWORLD';
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // 1. Pre-calculate all enterable landmark coordinates on the Overworld (Towns, Dungeons, Caves, Shrines, Castle)
  const enterablePoints = useMemo(() => {
    if (!isOverworld) return [];
    const map = MAPS['OVERWORLD'] || [];
    const points: { x: number; y: number }[] = [];
    const seen = new Set<string>();

    const addPoint = (x: number, y: number) => {
      const key = `${x},${y}`;
      if (!seen.has(key)) {
        seen.add(key);
        points.push({ x, y });
      }
    };

    // Tiles that represent enterable structures on the Overworld grid
    const ENTERABLE_TILES = new Set(['C', '0', '1', '2', '3', '4', '5', '6', 'F', '<', '>']);
    for (let y = 0; y < map.length; y++) {
      const row = map[y];
      if (!row) continue;
      for (let x = 0; x < row.length; x++) {
        if (ENTERABLE_TILES.has(row[x])) {
          addPoint(x, y);
        }
      }
    }

    // Also include all key canonical landmarks from WORLD_LANDMARKS
    for (const lm of WORLD_LANDMARKS) {
      if (lm.x >= 0 && lm.y >= 0 && lm.y < map.length && lm.x < (map[0]?.length || 0)) {
        addPoint(lm.x, lm.y);
      }
    }

    return points;
  }, [isOverworld]);

  // 2. Pre-render the translucent yellowish / amber parchment terrain onto an offscreen canvas
  const terrainCanvas = useMemo(() => {
    if (!isOverworld) return null;
    const map = MAPS['OVERWORLD'];
    if (!map || map.length === 0) return null;

    const mapHeight = map.length;
    const mapWidth = map[0].length;
    const offscreen = document.createElement('canvas');
    offscreen.width = mapWidth;
    offscreen.height = mapHeight;
    const ctx = offscreen.getContext('2d');
    if (!ctx) return null;

    // Draw authentic 16-bit parchment terrain with warm amber and translucent yellow hues
    for (let y = 0; y < mapHeight; y++) {
      for (let x = 0; x < mapWidth; x++) {
        const tile = map[y][x];

        if (tile === '~') {
          // Ocean / water: faint translucent amber-slate tint
          ctx.fillStyle = 'rgba(95, 80, 50, 0.14)';
          ctx.fillRect(x, y, 1, 1);
        } else if (tile === '.') {
          // Plains / grass: warm translucent yellowish parchment
          ctx.fillStyle = 'rgba(215, 185, 115, 0.45)';
          ctx.fillRect(x, y, 1, 1);
        } else if (tile === 'T') {
          // Forest: slightly deeper warm olive-amber
          ctx.fillStyle = 'rgba(170, 145, 85, 0.52)';
          ctx.fillRect(x, y, 1, 1);
        } else if (tile === 'D') {
          // Desert dunes: warm golden amber
          ctx.fillStyle = 'rgba(240, 205, 125, 0.52)';
          ctx.fillRect(x, y, 1, 1);
        } else if (tile === 'M') {
          // Mountains: deeper amber-stone tone
          ctx.fillStyle = 'rgba(145, 115, 75, 0.65)';
          ctx.fillRect(x, y, 1, 1);
        } else if (tile === 'S') {
          // Dark volcanic basalt rock island
          ctx.fillStyle = 'rgba(72, 62, 58, 0.72)';
          ctx.fillRect(x, y, 1, 1);
        } else if (tile === 'B') {
          // Bridges / roads: lighter amber
          ctx.fillStyle = 'rgba(235, 195, 135, 0.58)';
          ctx.fillRect(x, y, 1, 1);
        } else {
          // Default land
          ctx.fillStyle = 'rgba(210, 180, 110, 0.44)';
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }

    return offscreen;
  }, [isOverworld]);

  // 3. Animation loop: draw terrain, white landmark dots, and the red player dot
  useEffect(() => {
    if (!isOverworld || isMenuOpen || !terrainCanvas) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const render = (time: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 1. Draw static translucent yellowish parchment landmass
      ctx.drawImage(terrainCanvas, 0, 0);

      // 2. Draw all enterable locations as white dots
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < enterablePoints.length; i++) {
        const pt = enterablePoints[i];
        // Crisp 2x2 white dot
        ctx.fillRect(pt.x - 1, pt.y - 1, 2, 2);
      }

      // 3. Draw player position as a bright red dot
      const px = Math.round(playerPos.x);
      const py = Math.round(playerPos.y);

      // Subtle pulse between bright red and crimson
      const isPulse = Math.sin(time * 0.007) > 0;
      ctx.fillStyle = isPulse ? '#ff1e1e' : '#dc2626';
      ctx.fillRect(px - 1, py - 1, 3, 3);
      // Sharp bright red core pixel
      ctx.fillStyle = '#ff0000';
      ctx.fillRect(px, py, 1, 1);

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [isOverworld, isMenuOpen, terrainCanvas, enterablePoints, playerPos.x, playerPos.y]);

  if (!isOverworld || isMenuOpen) {
    return null;
  }

  const defaultPosClass =
    position === 'top-right'
      ? 'top-3 right-3 sm:top-4 sm:right-4'
      : isMobile
      ? 'bottom-20 right-3'
      : 'bottom-3 right-3 sm:bottom-4 sm:right-4';

  return (
    <div
      className={`absolute z-20 pointer-events-none select-none ${className || defaultPosClass}`}
      style={{ touchAction: 'none' }}
    >
      <canvas
        ref={canvasRef}
        width={160}
        height={120}
        className="w-[144px] h-[108px] sm:w-[176px] sm:h-[132px] md:w-[192px] md:h-[144px] object-contain drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]"
        style={{
          imageRendering: 'pixelated',
        }}
      />
    </div>
  );
};
