import React, { useEffect, useRef } from 'react';
import { Hero } from '../types';
import { drawPartyHero } from './Exploration';

interface SaveSlotPartyCanvasProps {
  party: Hero[];
  scale?: number;
}

export const SaveSlotPartyCanvas: React.FC<SaveSlotPartyCanvasProps> = ({ party, scale = 1 }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const partyMembers = (party || []).slice(0, 4);
    if (partyMembers.length === 0) return;

    // Spacing between party members
    const spacing = 32;
    const startX = 20;
    const baseY = 40;

    partyMembers.forEach((hero, index) => {
      if (!hero) return;
      const x = startX + index * spacing;
      drawPartyHero(
        ctx,
        hero,
        x,
        baseY,
        0, // facing Down
        0, // walkPhase
        false, // isMoving
        index
      );
    });
  }, [party, scale]);

  const count = Math.max(1, (party || []).length);
  const width = Math.max(50, count * 36 + 10);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={48}
      className="shrink-0 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]"
      style={{ imageRendering: 'pixelated' }}
    />
  );
};
