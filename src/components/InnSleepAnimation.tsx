import React, { useEffect, useRef, useState } from 'react';
import { Hero } from '../types';
import { drawPartyHero, FacingDir } from './Exploration';
import { useDeviceMode } from '../context/DeviceModeContext';
import { soundFX } from '../utils/audio';
import { isEnglish, useLanguage } from '../utils/languageSettings';

interface InnSleepAnimationProps {
  party: Hero[];
  townName?: string;
  onFinish?: () => void;
}

const CANVAS_W = 480;
const CANVAS_H = 240;

function drawPixelBubble(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  label: string,
  accentColor = '#fef08a'
) {
  ctx.save();
  const w = Math.max(18, label.length * 7 + 8);
  const h = 16;
  const rx = Math.round(x - w / 2);
  const ry = Math.round(y - h);

  ctx.fillStyle = '#090d16';
  ctx.fillRect(rx - 1, ry - 1, w + 2, h + 2);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(rx, ry, w, h);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(rx + 1, ry + 1, w - 2, h - 2);

  // Small tail
  ctx.fillStyle = '#090d16';
  ctx.fillRect(Math.round(x - 2), ry + h, 5, 4);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(Math.round(x - 1), ry + h, 3, 2);

  ctx.fillStyle = accentColor;
  ctx.font = 'bold 10px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, Math.round(x), ry + Math.floor(h / 2) + 1);
  ctx.restore();
}

export const InnSleepAnimation: React.FC<InnSleepAnimationProps> = ({
  party,
  townName = 'Eldoria',
  onFinish,
}) => {
  const { isMobile } = useDeviceMode();
  const [language] = useLanguage();
  const en = language === 'en';
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phaseIndex, setPhaseIndex] = useState<0 | 1 | 2>(0);
  const partyRef = useRef<Hero[]>(party);
  partyRef.current = party;

  useEffect(() => {
    let rafId = 0;
    const startTime = performance.now();
    let lastPhase: 0 | 1 | 2 = 0;

    const renderFrame = (now: number) => {
      const canvas = canvasRef.current;
      if (!canvas) {
        rafId = requestAnimationFrame(renderFrame);
        return;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.imageSmoothingEnabled = false;

      const elapsed = now - startTime;
      const t = elapsed / 1000;

      const nextPhase: 0 | 1 | 2 = t < 1.15 ? 0 : t < 2.55 ? 1 : 2;
      if (nextPhase !== lastPhase) {
        lastPhase = nextPhase;
        setPhaseIndex(nextPhase);
      }

      // Compute comedic bed bounce when Hero 3 piles on (~1.85s) & gentle snore pulse in Phase 2
      let bedBounceY = 0;
      if (t >= 1.82 && t < 2.4) {
        const bt = (t - 1.82) / 0.58;
        bedBounceY = Math.sin(bt * Math.PI * 3) * (1 - bt) * 5;
      } else if (t >= 2.55) {
        bedBounceY = Math.sin((t - 2.55) * 4.5) * 1.1;
      }

      // Night dimming progresses smoothly during Phase 2
      const nightAlpha = t < 2.4 ? 0 : Math.min(0.42, ((t - 2.4) / 0.9) * 0.42);

      // 1. INN BEDROOM BACKGROUND (16-bit wooden inn room)
      ctx.fillStyle = '#1b1410';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Upper wallpaper (warm cream/plum wood panel)
      ctx.fillStyle = '#3b2621';
      ctx.fillRect(0, 0, CANVAS_W, 74);
      ctx.fillStyle = '#4c322b';
      for (let x = 0; x < CANVAS_W; x += 24) {
        ctx.fillRect(x, 0, 2, 74);
      }
      // Chair rail molding
      ctx.fillStyle = '#241612';
      ctx.fillRect(0, 68, CANVAS_W, 6);
      ctx.fillStyle = '#785038';
      ctx.fillRect(0, 70, CANVAS_W, 2);

      // Wooden floorboards
      ctx.fillStyle = '#5c3a24';
      ctx.fillRect(0, 74, CANVAS_W, CANVAS_H - 74);
      for (let y = 74; y < CANVAS_H; y += 18) {
        ctx.fillStyle = '#472c1b';
        ctx.fillRect(0, y, CANVAS_W, 2);
        const offset = ((y / 18) % 2) * 28;
        for (let x = offset; x < CANVAS_W; x += 56) {
          ctx.fillRect(x, y, 2, 18);
        }
      }

      // Moonlit Window (left wall)
      const winX = 48;
      const winY = 16;
      ctx.fillStyle = '#1a100c';
      ctx.fillRect(winX - 3, winY - 3, 62, 46);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(winX, winY, 56, 40);
      // Crescent moon & stars
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(winX + 38, winY + 7, 8, 8);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(winX + 36, winY + 6, 5, 6);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(winX + 10, winY + 9, 2, 2);
      ctx.fillRect(winX + 22, winY + 18, 2, 2);
      ctx.fillRect(winX + 14, winY + 29, 2, 2);
      ctx.fillRect(winX + 44, winY + 27, 2, 2);
      // Window frame crossbars
      ctx.fillStyle = '#785038';
      ctx.fillRect(winX + 27, winY, 2, 40);
      ctx.fillRect(winX, winY + 19, 56, 2);
      // Soft moonlight trapezoid on floor
      ctx.fillStyle = 'rgba(147, 197, 253, 0.11)';
      ctx.beginPath();
      ctx.moveTo(winX, 74);
      ctx.lineTo(winX + 56, 74);
      ctx.lineTo(winX + 82, 145);
      ctx.lineTo(winX - 18, 145);
      ctx.closePath();
      ctx.fill();

      // Wall Lantern (right wall)
      const lanX = 412;
      const lanY = 26;
      const flicker = 0.85 + Math.sin(t * 11) * 0.15;
      const glowRadius = nightAlpha > 0.15 ? 48 : 66;
      const lanternGrad = ctx.createRadialGradient(lanX + 5, lanY + 8, 2, lanX + 5, lanY + 8, glowRadius);
      lanternGrad.addColorStop(0, `rgba(251, 191, 36, ${0.42 * flicker * (1 - nightAlpha * 0.7)})`);
      lanternGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = lanternGrad;
      ctx.beginPath();
      ctx.arc(lanX + 5, lanY + 8, glowRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(lanX, lanY, 10, 14);
      ctx.fillStyle = nightAlpha > 0.2 ? '#b45309' : '#fde047';
      ctx.fillRect(lanX + 2, lanY + 3, 6, 8);

      // Ornate Floor Rug under the double bed
      const bedCenterX = CANVAS_W / 2;
      const bedX = bedCenterX - 78; // 156px wide double bed
      const bedY = Math.round(78 + bedBounceY);
      const bedW = 156;
      const bedH = 112;

      ctx.fillStyle = '#1e3a8a';
      ctx.fillRect(bedX - 24, 92, bedW + 48, 118);
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 2;
      ctx.strokeRect(bedX - 20, 96, bedW + 40, 110);

      // Nightstand beside the bed
      const standX = bedX + bedW + 14;
      const standY = 82;
      ctx.fillStyle = '#1b100b';
      ctx.fillRect(standX - 1, standY - 1, 28, 30);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(standX, standY, 26, 28);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(standX + 2, standY + 2, 22, 6);
      // Tiny candle on nightstand
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(standX + 11, standY - 5, 4, 6);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(standX + 12, standY - 8 + Math.round(Math.sin(t * 14) * 0.6), 2, 3);

      // 2. ONE SINGLE DOUBLE BED (CAMA DE CASAL - clearly built for 2, NOT 4!)
      // Bed drop shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.fillRect(bedX - 4, bedY + 12, bedW + 8, bedH);

      // Carved Wooden Headboard
      ctx.fillStyle = '#1b100b';
      ctx.fillRect(bedX - 4, bedY - 22, bedW + 8, 28);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(bedX - 2, bedY - 20, bedW + 4, 24);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(bedX + 4, bedY - 16, bedW - 8, 16);
      // Golden corner posts
      ctx.fillStyle = '#eab308';
      ctx.fillRect(bedX - 4, bedY - 24, 8, 5);
      ctx.fillRect(bedX + bedW - 4, bedY - 24, 8, 5);

      // Bed frame & Mattress (white sheets)
      ctx.fillStyle = '#1b100b';
      ctx.fillRect(bedX - 2, bedY, bedW + 4, bedH);
      ctx.fillStyle = '#451a03';
      ctx.fillRect(bedX, bedY + 2, bedW, bedH - 4);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(bedX + 5, bedY + 4, bedW - 10, bedH - 12);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(bedX + 7, bedY + 6, bedW - 14, bedH - 16);

      // Only TWO Pillows at the top (highlighting that it is a cama de casal!)
      const drawPillow = (px: number, py: number, squished = false) => {
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(px - 1, py - 1, 52, squished ? 20 : 22);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(px, py, 50, squished ? 18 : 20);
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(px + 2, py + (squished ? 12 : 14), 46, 5);
      };
      drawPillow(bedX + 14, bedY + 8, t >= 1.4);
      drawPillow(bedX + bedW - 64, bedY + 8, t >= 1.55);

      // Footboard
      ctx.fillStyle = '#1b100b';
      ctx.fillRect(bedX - 3, bedY + bedH - 8, bedW + 6, 12);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(bedX - 1, bedY + bedH - 6, bedW + 2, 8);

      // Helper to render any Hero lying/rotating/bouncing using their exact in-game sprite
      const heroes = (partyRef.current && partyRef.current.length > 0
        ? partyRef.current.slice(0, 4)
        : [
            { id: 'h0', name: 'Guerreiro', heroClass: 'Guerreiro' },
            { id: 'h1', name: 'Ladrao', heroClass: 'Ladrao' },
            { id: 'h2', name: 'Mago Branco', heroClass: 'Mago Branco' },
            { id: 'h3', name: 'Mago Negro', heroClass: 'Mago Negro' },
          ]) as Hero[];

      const drawScaledHeroAt = (
        hero: Hero,
        hx: number,
        hy: number,
        dir: FacingDir,
        rotRad: number,
        walkPhase: number,
        isMoving: boolean,
        slotIdx: number,
        scale = 1.42
      ) => {
        ctx.save();
        ctx.translate(Math.round(hx), Math.round(hy));
        ctx.rotate(rotRad);
        ctx.scale(scale, scale);
        drawPartyHero(ctx, hero, 0, 0, dir, walkPhase, isMoving, slotIdx);
        ctx.restore();
      };

      const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
      const easeOut = (p: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, p)), 3);

      // Helper for awkward sleeping target poses on the single double bed
      const getBedTarget = (idx: number) => {
        switch (idx) {
          case 0:
            // Hero 0: Diagonal across left side hogging pillow 1
            return { x: bedX + 42, y: bedY + 46, dir: 3 as FacingDir, rot: -0.32 };
          case 1:
            // Hero 1: Upside-down on right side, feet on pillow 2, head hanging toward foot!
            return { x: bedX + bedW - 40, y: bedY + 52, dir: 0 as FacingDir, rot: Math.PI - 0.16 };
          case 2:
            // Hero 2: Sideways across the bottom edge, legs dangling outside the mattress!
            return { x: bedX + bedW - 30, y: bedY + bedH - 22, dir: 0 as FacingDir, rot: Math.PI / 2 - 0.1 };
          case 3:
          default:
            // Hero 3: Squeezed crookedly on top of the middle pile!
            return { x: bedX + bedW / 2 - 2, y: bedY + 62, dir: 2 as FacingDir, rot: 0.48 };
        }
      };

      const getStartStandPos = (idx: number) => {
        switch (idx) {
          case 0:
            return { startX: bedX - 95, standX: bedX - 28, standY: bedY + 34, dir: 3 as FacingDir };
          case 1:
            return { startX: bedX + bedW + 95, standX: bedX + bedW + 28, standY: bedY + 34, dir: 2 as FacingDir };
          case 2:
            return { startX: bedX - 105, standX: bedX - 28, standY: bedY + 86, dir: 3 as FacingDir };
          case 3:
          default:
            return { startX: bedX + bedW + 105, standX: bedX + bedW + 28, standY: bedY + 86, dir: 2 as FacingDir };
        }
      };

      // Draw quilt BEFORE or OVER bodies depending on beat (in Beat 1/2, quilt sits partially over torsos while heads/boots poke out!)
      const drawBlanketLayer = (progress: number) => {
        if (progress <= 0) return;
        ctx.save();
        const wobble = t < 2.6 ? Math.sin(t * 15) * 2.5 : Math.sin(t * 3.8) * 1.2;
        const qTop = bedY + 40 + wobble * 0.4;
        const qH = bedH - 52;
        ctx.globalAlpha = Math.min(0.95, progress);
        // Stretched, crooked FF6 crimson quilt
        ctx.fillStyle = '#090d16';
        ctx.fillRect(bedX + 6, qTop - 1, bedW - 10, qH + 2);
        ctx.fillStyle = '#b91c1c';
        ctx.fillRect(bedX + 7, qTop, bedW - 12, qH);
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(bedX + 9, qTop + 2, bedW - 16, qH - 10);
        // Folded white/gold top border
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(bedX + 7, qTop, bedW - 12, 5);
        ctx.fillStyle = '#eab308';
        ctx.fillRect(bedX + 7, qTop + 5, bedW - 12, 2);
        ctx.restore();
      };

      // Render heroes (if Beat 2, draw lower-layer twisted heroes -> crooked quilt -> poking feet/heads/Hero 3 partially on top!)
      const renderHeroes = () => {
        heroes.forEach((hero, idx) => {
          const sp = getStartStandPos(idx);
          const bp = getBedTarget(idx);

          if (t < 1.15) {
            // Walk up to the bed, stop and look confused
            const walkP = easeOut(t / 0.72);
            const curX = lerp(sp.startX, sp.standX, walkP);
            const curY = sp.standY;
            const isMoving = walkP < 0.99;
            drawScaledHeroAt(hero, curX, curY, sp.dir, 0, t * 3.5, isMoving, idx);

            if (t > 0.75 + idx * 0.08) {
              drawPixelBubble(ctx, curX, curY - 26, '?', '#fef08a');
            }
          } else {
            // Clumsily dive/hop onto the double bed one staggered fraction after another
            const hopDelay = idx * 0.22;
            const hopLocal = Math.min(1, Math.max(0, (t - (1.15 + hopDelay)) / 0.45));
            const arcLift = hopLocal < 1 ? Math.sin(hopLocal * Math.PI) * 28 : 0;

            const curX = lerp(sp.standX, bp.x, easeOut(hopLocal));
            const curY = lerp(sp.standY, bp.y + bedBounceY, easeOut(hopLocal)) - arcLift;
            const curRot = lerp(0, bp.rot, easeOut(hopLocal));

            // Wiggle/twitch while trying to fit in Beat 1, gentle snoring bob in Beat 2
            const squirm =
              t < 2.55 && hopLocal >= 1
                ? Math.sin(t * 14 + idx * 2.1) * 1.8
                : t >= 2.55
                ? Math.sin(t * 3.2 + idx * 1.3) * 0.8
                : 0;

            drawScaledHeroAt(
              hero,
              curX + squirm,
              curY,
              bp.dir,
              curRot,
              0,
              false,
              idx
            );
          }
        });
      };

      if (t < 1.35) {
        drawBlanketLayer(1);
        renderHeroes();
      } else {
        renderHeroes();
        const blanketPop = Math.min(1, (t - 1.35) / 0.45);
        drawBlanketLayer(blanketPop * 0.82);

        // Redraw Hero 3 poking partly above the pulled blanket + Hero 1's boots sticking out at pillow!
        if (heroes[1] && t > 1.7) {
          // Boots sticking out on right pillow (since Hero 1 is upside-down!)
          const bootWiggle = Math.sin(t * 5) * 1.4;
          ctx.fillStyle = '#090d16';
          ctx.fillRect(bedX + bedW - 49, bedY + 11 + bootWiggle, 8, 9);
          ctx.fillRect(bedX + bedW - 39, bedY + 11 - bootWiggle, 8, 9);
          ctx.fillStyle = '#78350f';
          ctx.fillRect(bedX + bedW - 48, bedY + 12 + bootWiggle, 6, 7);
          ctx.fillRect(bedX + bedW - 38, bedY + 12 - bootWiggle, 6, 7);
        }

        if (heroes[2] && t > 1.85) {
          // Legs dangling right off the wooden edge!
          const legSwing = Math.sin(t * 4.2) * 1.6;
          ctx.fillStyle = '#090d16';
          ctx.fillRect(bedX + bedW - 2, bedY + bedH - 31 + legSwing, 12, 7);
          ctx.fillRect(bedX + bedW - 2, bedY + bedH - 22 - legSwing, 12, 7);
          ctx.fillStyle = '#334155';
          ctx.fillRect(bedX + bedW - 1, bedY + bedH - 30 + legSwing, 10, 5);
          ctx.fillRect(bedX + bedW - 1, bedY + bedH - 21 - legSwing, 10, 5);
        }

        if (heroes[3] && t > 1.95) {
          // Hero 3 squished partially on top of the blanket
          const bp3 = getBedTarget(3);
          const snoreSquirm = t < 2.55 ? Math.sin(t * 14 + 6.3) * 1.8 : Math.sin(t * 3.2 + 3.9) * 0.8;
          drawScaledHeroAt(
            heroes[3],
            bp3.x + snoreSquirm,
            bp3.y + bedBounceY - 3,
            bp3.dir,
            bp3.rot,
            0,
            false,
            3
          );
        }
      }

      // Comedic struggle emotes in Beat 1 ("!" / "...")
      if (t >= 1.75 && t < 2.55) {
        drawPixelBubble(ctx, bedX + 34, bedY + 14, '!', '#f87171');
        drawPixelBubble(ctx, bedX + bedW - 22, bedY + bedH - 38, isEnglish() ? 'OW!' : 'AI!', '#fbbf24');
      }

      // 3. Nighttime cozy room dim & rising "Zzz" + healing sparkles in Beat 2
      if (nightAlpha > 0) {
        ctx.fillStyle = `rgba(5, 10, 36, ${nightAlpha})`;
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      }

      if (t >= 2.55) {
        // Floating Zzz from each awkwardly angled hero
        heroes.forEach((_, idx) => {
          const bp = getBedTarget(idx);
          const cycle = ((t - 2.55 + idx * 0.45) % 1.4) / 1.4;
          const zx = bp.x + Math.sin(cycle * Math.PI * 2) * 5;
          const zy = bp.y - 14 - cycle * 28;
          ctx.save();
          ctx.globalAlpha = Math.sin(cycle * Math.PI);
          ctx.fillStyle = '#090d16';
          ctx.font = 'bold 12px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(idx % 2 === 0 ? 'Zzz' : 'zz', zx + 1, zy + 1);
          ctx.fillStyle = idx % 2 === 0 ? '#fef08a' : '#7dd3fc';
          ctx.fillText(idx % 2 === 0 ? 'Zzz' : 'zz', zx, zy);
          ctx.restore();
        });

        // Healing sparkles rising softly
        for (let s = 0; s < 6; s++) {
          const spCycle = ((t - 2.55 + s * 0.28) % 1.2) / 1.2;
          const sx = bedX + 18 + s * 24 + Math.sin(t * 4 + s) * 4;
          const sy = bedY + 80 - spCycle * 74;
          ctx.fillStyle = s % 2 === 0 ? '#34d399' : '#38bdf8';
          ctx.fillRect(Math.round(sx), Math.round(sy), 3, 3);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(Math.round(sx + 1), Math.round(sy + 1), 1, 1);
        }
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const captionText =
    phaseIndex === 0
      ? (en
          ? `Four adventurers in ${townName} staring at one single double bed...`
          : `Quatro aventureiros em ${townName} encarando uma única cama de casal...`)
      : phaseIndex === 1
      ? (en
          ? 'Clueless as ever, nobody knows where their feet go and everyone dives in at once!'
          : 'Meio leigos, ninguém sabe onde botar os pés e todo mundo pula junto!')
      : (en
          ? 'Zzz... They slept crooked and squished, but HP and MP are full!'
          : 'Zzz... Dormiram todos tortos e apertados, mas com HP e MP restaurados!');

  return (
    <div className="absolute inset-0 z-30 bg-[#040720]/95 flex flex-col items-center justify-between p-3 md:p-5 select-none font-mono">
      <div className="w-full flex items-center justify-between gap-2 pb-1.5 border-b border-blue-400/30">
        <span
          className={`text-[#00f0ff] font-black tracking-wider uppercase drop-shadow-[1px_1px_0_#000] ${
            isMobile ? 'text-[22px] leading-[18px]' : 'text-sm md:text-base'
          }`}
        >
          {en ? 'BEDTIME - ONE DOUBLE BED FOR FOUR' : 'HORA DO DESCANSO - CAMA DE CASAL PARA QUATRO'}
        </span>
        {onFinish && (
          <button
            id="inn_sleep_wake_btn"
            onClick={() => {
              soundFX.playSelect();
              onFinish();
            }}
            className={`min-h-[38px] px-3 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-400/60 font-black uppercase cursor-pointer transition-colors ${
              isMobile ? 'text-[20px] leading-[16px]' : 'text-xs'
            }`}
          >
            {en ? 'WAKE UP' : 'ACORDAR'}
          </button>
        )}
      </div>

      <div className="flex-1 w-full flex items-center justify-center min-h-0 py-2">
        <div className="relative w-full max-w-2xl h-full max-h-[280px] aspect-[2/1] rounded-lg border-2 border-[#cbd5e1] overflow-hidden shadow-[inset_0_0_0_2px_#050518,0_6px_18px_rgba(0,0,0,0.85)] bg-[#0f172a]">
          <canvas
            ref={canvasRef}
            width={CANVAS_W}
            height={CANVAS_H}
            className="w-full h-full object-contain"
            style={{ imageRendering: 'pixelated' }}
          />
        </div>
      </div>

      <div
        className={`w-full text-center font-bold tracking-wide drop-shadow-[1px_1px_0_#000] ${
          phaseIndex === 2 ? 'text-yellow-300' : 'text-white'
        } ${isMobile ? 'text-[22px] leading-[20px]' : 'text-sm md:text-base'}`}
      >
        {captionText}
      </div>
    </div>
  );
};
