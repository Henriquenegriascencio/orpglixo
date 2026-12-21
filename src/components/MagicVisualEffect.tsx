import React from 'react';
import { motion } from 'motion/react';
import { normKey } from '../utils/textFormat';

interface MagicVisualEffectProps {
  magicKind?: string;
  is3D: boolean;
  billboardTransform: string;
  durationSec?: number;
  startX?: number;
  startY?: number;
}

const Pixel4Star: React.FC<{ color?: string; size?: number; className?: string }> = ({
  color = '#4ade80',
  size = 18,
  className = '',
}) => (
  <svg
    viewBox="0 0 16 16"
    width={size}
    height={size}
    className={className}
    style={{ imageRendering: 'pixelated' }}
  >
    <polygon points="8,0 10,6 16,8 10,10 8,16 6,10 0,8 6,6" fill={color} stroke="#090d16" strokeWidth="0.9" />
    <rect x="7" y="7" width="2" height="2" fill="#ffffff" />
  </svg>
);

export const MagicVisualEffect: React.FC<MagicVisualEffectProps> = React.memo(({
  magicKind = '',
  is3D,
  billboardTransform,
  durationSec,
}) => {
  const k = normKey(magicKind);
  const dur = (fallback: number) => Math.max(0.5, durationSec ?? fallback);

  // 0A. ULTIMA / APOCALIPSE / SINGULARIDADE / SUPERNOVA / COSMOS / COLAPSO
  if (
    k.includes('ultima') ||
    k.includes('apocalipse') ||
    k.includes('singularidade') ||
    k.includes('supernova') ||
    k.includes('cosmos') ||
    k.includes('colapso')
  ) {
    const total = dur(4.2);
    const label = k.includes('apocalipse')
      ? 'APOCALIPSE'
      : k.includes('supernova')
        ? 'SUPERNOVA'
        : k.includes('singularidade')
          ? 'SINGULARIDADE'
          : k.includes('cosmos')
            ? 'COSMOS'
            : k.includes('colapso')
              ? 'COLAPSO'
              : 'ULTIMA';
    return (
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none overflow-visible">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 1, 0] }}
          transition={{ duration: total }}
          style={{ transform: billboardTransform }}
          className="relative w-32 h-32 flex items-center justify-center pointer-events-none z-30"
        >
          {/* Imploding cyan magic ring */}
          <motion.div
            initial={{ scale: 2.1, rotate: 0, opacity: 0 }}
            animate={{ scale: [2.1, 0.4, 2.6, 3.0], rotate: [0, 180, 360], opacity: [0, 1, 0.9, 0] }}
            transition={{ duration: total, times: [0, 0.35, 0.8, 1], ease: 'easeInOut' }}
            className="absolute w-20 h-20 rounded-full border-4 border-dashed border-cyan-300 shadow-[0_0_28px_rgba(34,211,238,0.95)]"
          />
          {/* Expanding teal-white Ultima energy dome */}
          <motion.div
            initial={{ scale: 0.15, opacity: 0 }}
            animate={{ scale: [0.15, 0.45, 2.4, 2.9], opacity: [0, 0.8, 1, 0] }}
            transition={{ duration: total, times: [0, 0.35, 0.72, 1], ease: 'easeOut' }}
            className="w-18 h-18 rounded-full bg-[radial-gradient(circle,#ffffff_0%,#a5f3fc_42%,#06b6d4_78%,transparent_100%)] border-2 border-white shadow-[0_0_36px_rgba(103,232,249,1)]"
          />
          <span className="absolute -bottom-2 text-[10px] font-black text-cyan-100 font-mono tracking-widest drop-shadow-[0_2px_4px_#000]">
            {label}
          </span>
        </motion.div>
      </div>
    );
  }

  // 0B. DISPARO DE RIFLE / RAIO LASER / RAIO DO JUIZO / CANHAO
  if (k.includes('laser') || k.includes('rifle') || k.includes('juizo') || k.includes('canhao')) {
    const total = dur(3.6);
    const isJuizo = k.includes('juizo');
    const coreColor = isJuizo ? 'from-amber-200 via-yellow-300 to-orange-500' : 'from-cyan-200 via-sky-400 to-blue-600';
    return (
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none overflow-visible">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 1, 0] }}
          transition={{ duration: total }}
          style={{ transform: billboardTransform }}
          className="relative w-28 h-32 flex items-center justify-center pointer-events-none z-30"
        >
          {/* Sustained vertical plasma beam */}
          <motion.div
            initial={{ scaleY: 0.1, scaleX: 0.4, opacity: 0 }}
            animate={{
              scaleY: [0.1, 1.35, 1.35, 0.6],
              scaleX: [0.4, 1.25, 0.85, 1.4, 0.3],
              opacity: [0, 1, 1, 0],
            }}
            transition={{ duration: total, times: [0, 0.16, 0.8, 1], ease: 'easeOut' }}
            className={`w-6 h-28 rounded-full bg-gradient-to-b ${coreColor} border border-white shadow-[0_0_26px_rgba(56,189,248,1)]`}
          />
          {/* Continuous impact shockwave rings */}
          <motion.div
            initial={{ scale: 0.3, opacity: 0 }}
            animate={{ scale: [0.3, 1.6, 0.5, 1.8, 0.2], opacity: [0, 1, 0.8, 1, 0] }}
            transition={{ duration: total, ease: 'easeInOut' }}
            className={`absolute bottom-4 w-16 h-8 rounded-full border-2 ${isJuizo ? 'border-yellow-200 bg-amber-400/35' : 'border-cyan-200 bg-sky-400/35'} shadow-[0_0_22px_rgba(56,189,248,0.95)]`}
          />
        </motion.div>
      </div>
    );
  }

  // 0C. VORTICE / EERIE / CANTO / VOZ ABISSAL / ESCURIDAO / CEIFADOR / PERDICAO / MORTE
  if (
    k.includes('vortice') ||
    k.includes('eerie') ||
    k.includes('canto') ||
    k.includes('voz abissal') ||
    k.includes('escuridao') ||
    k.includes('ceifador') ||
    k.includes('perdicao') ||
    k.includes('morte') ||
    k.includes('sombrio') ||
    k.includes('caotico')
  ) {
    const total = dur(4.8);
    return (
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none overflow-visible">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 1, 0] }}
          transition={{ duration: total }}
          style={{ transform: billboardTransform }}
          className="relative w-28 h-28 flex items-center justify-center pointer-events-none z-30"
        >
          <motion.div
            animate={{ rotate: 720, scale: [0.6, 1.4, 0.8, 1.5] }}
            transition={{ duration: total, ease: 'linear' }}
            className="w-20 h-20 rounded-full border-4 border-dashed border-purple-400 bg-purple-950/55 shadow-[0_0_26px_rgba(168,85,247,0.95)] flex items-center justify-center"
          >
            <motion.div
              animate={{ rotate: -720, scale: [1.1, 0.6, 1.2] }}
              transition={{ duration: total, ease: 'linear' }}
              className="w-11 h-11 rounded-full border-2 border-rose-400 bg-slate-950/80 shadow-[0_0_16px_rgba(244,63,94,0.9)]"
            />
          </motion.div>
          {[0, 90, 180, 270].map((deg, idx) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <motion.div
                key={`eerie_wisp_${idx}`}
                animate={{
                  x: [Math.cos(rad) * 28, Math.cos(rad + 3.14) * 10, Math.cos(rad + 6.28) * 28],
                  y: [Math.sin(rad) * 28, Math.sin(rad + 3.14) * 10, Math.sin(rad + 6.28) * 28],
                  opacity: [0.4, 1, 0.4, 1, 0],
                }}
                transition={{ duration: total, ease: 'easeInOut' }}
                className="absolute w-3.5 h-3.5 rounded-full bg-fuchsia-400 border border-white shadow-[0_0_10px_#e879f9]"
              />
            );
          })}
        </motion.div>
      </div>
    );
  }

  // 0D. GRITO / PRIMORDIAL (Dragon Roar)
  if (k.includes('grito') || k.includes('primordial')) {
    const total = dur(3.0);
    return (
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none overflow-visible">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 1, 0] }}
          transition={{ duration: total }}
          style={{ transform: billboardTransform }}
          className="relative w-28 h-28 flex items-center justify-center pointer-events-none z-30"
        >
          {[0, 1, 2].map(idx => (
            <motion.div
              key={`roar_ring_${idx}`}
              initial={{ scale: 0.25, opacity: 0 }}
              animate={{ scale: [0.25, 2.2], opacity: [0, 0.95, 0] }}
              transition={{ duration: total / 2.2, delay: idx * (total / 4), repeat: 1, ease: 'easeOut' }}
              className="absolute w-16 h-16 rounded-full border-4 border-amber-300 bg-red-600/25 shadow-[0_0_24px_rgba(245,158,11,0.95)]"
            />
          ))}
          <span className="text-[10px] font-black text-amber-200 font-mono tracking-widest drop-shadow-[0_2px_4px_#000]">
            DRAGAO
          </span>
        </motion.div>
      </div>
    );
  }

  // 0E. DRENO / SUGAR
  if (k.includes('dreno') || k.includes('sugar')) {
    const total = dur(2.6);
    return (
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none overflow-visible">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 1, 0] }}
          transition={{ duration: total }}
          style={{ transform: billboardTransform }}
          className="relative w-24 h-28 flex items-center justify-center pointer-events-none z-30"
        >
          {[-14, -4, 6, 14].map((ox, idx) => (
            <motion.div
              key={`drain_orb_${idx}`}
              initial={{ x: ox, y: 18, scale: 0.5, opacity: 0 }}
              animate={{ x: [ox, ox * 0.3, 0], y: [18, -12, -34], scale: [0.5, 1.2, 0.4], opacity: [0, 1, 0] }}
              transition={{ duration: total / 1.8, delay: idx * 0.14, repeat: 1, ease: 'easeInOut' }}
              className={`absolute w-4 h-4 rounded-full border border-white shadow-[0_0_12px_#f43f5e] ${idx % 2 === 0 ? 'bg-rose-500' : 'bg-emerald-400'}`}
            />
          ))}
        </motion.div>
      </div>
    );
  }

  // 1. FLARE (FF6 Flare: esferas solares orbitando + colisao nuclear + brilho intenso)
  if (k.includes('flare')) {
    const total = dur(3.5);
    return (
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none overflow-visible">
        {is3D && (
          <div
            className="absolute w-24 h-24 rounded-full border-4 border-amber-300 bg-red-600/45 animate-ping shadow-[0_0_32px_rgba(239,68,68,1)]"
            style={{ transform: 'translateZ(2px)' }}
          />
        )}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 1, 0] }}
          transition={{ duration: total }}
          style={{ transform: billboardTransform }}
          className="relative w-28 h-28 flex items-center justify-center pointer-events-none z-30"
        >
          {[0, 60, 120, 180, 240, 300].map((deg, idx) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <motion.div
                key={`fl_orb_${idx}`}
                initial={{ x: Math.cos(rad) * 38, y: Math.sin(rad) * 38, scale: 0.45, opacity: 0.95 }}
                animate={{
                  x: [Math.cos(rad) * 38, Math.cos(rad + 2.5) * 22, 0, Math.cos(rad + 4) * 32],
                  y: [Math.sin(rad) * 38, Math.sin(rad + 2.5) * 22, 0, Math.sin(rad + 4) * 32],
                  scale: [0.45, 1.0, 1.5, 0.2],
                  opacity: [0.95, 1, 1, 0],
                }}
                transition={{ duration: total, times: [0, 0.35, 0.62, 1], ease: 'easeInOut' }}
                className="absolute w-5 h-5 rounded-full bg-gradient-to-br from-white via-yellow-300 to-orange-500 border border-red-950 shadow-[0_0_16px_rgba(253,224,71,1)]"
              />
            );
          })}

          <motion.div
            initial={{ scale: 0.15, opacity: 0 }}
            animate={{ scale: [0.15, 0.55, 2.35, 2.6], opacity: [0, 0.85, 1, 0] }}
            transition={{ duration: total, times: [0, 0.48, 0.76, 1], ease: 'easeOut' }}
            className="flex flex-col items-center justify-center"
          >
            <svg viewBox="0 0 32 32" className="w-20 h-20" style={{ imageRendering: 'pixelated' }}>
              <polygon points="16,1 20,10 30,6 22,16 31,20 20,22 24,30 16,23 8,30 12,22 1,20 10,16 2,6 12,10" fill="#dc2626" stroke="#090d16" strokeWidth="1" />
              <circle cx="16" cy="16" r="8.5" fill="#facc15" />
              <circle cx="16" cy="16" r="5" fill="#ffffff" />
            </svg>
            <span className="text-xs font-black text-amber-200 font-mono tracking-widest drop-shadow-[0_2px_4px_#000] -mt-2">
              FLARE
            </span>
          </motion.div>
        </motion.div>
      </div>
    );
  }

  // 2. FOGO (Fire: anel giratorio de bolas de fogo | Fire 2/3 / Incendio / Inferno: pilar vertical dourado-laranja)
  if (k.includes('fogo') || k.includes('brasa') || k.includes('incendio') || k.includes('fusao') || k.includes('inferno')) {
    const isStrong = k.includes('2') || k.includes('3') || k.includes('incendio') || k.includes('fusao') || k.includes('inferno');
    const total = dur(isStrong ? 1.3 : 0.85);

    if (isStrong) {
      return (
        <div className="relative w-full h-full flex items-center justify-center pointer-events-none overflow-visible">
          {is3D && (
            <div
              className="absolute w-22 h-22 rounded-full border-2 border-amber-300 bg-orange-600/35 animate-ping shadow-[0_0_24px_rgba(251,146,60,0.95)]"
              style={{ transform: 'translateZ(2px)' }}
            />
          )}
          <motion.div
            initial={{ opacity: 0, scaleY: 0.2, scaleX: 0.7, y: 20 }}
            animate={{
              opacity: [0, 1, 0.85, 1, 0],
              scaleY: [0.2, 1.55, 1.35, 1.9, 1.1],
              scaleX: [0.7, 1.25, 1.0, 1.3, 0.5],
              y: [20, -14, -20, -26, -34],
            }}
            transition={{ duration: total, ease: 'easeOut' }}
            style={{ transform: billboardTransform, transformOrigin: 'bottom center' }}
            className="flex flex-col items-center justify-center pointer-events-none z-30"
          >
            <svg viewBox="0 0 36 52" className="w-16 h-24 drop-shadow-[0_0_16px_rgba(251,146,60,1)]" style={{ imageRendering: 'pixelated' }}>
              <path d="M18 2 L24 14 L29 10 L27 25 L32 32 L26 48 L10 48 L4 32 L9 25 L7 10 L12 14 Z" fill="#ea580c" stroke="#090d16" strokeWidth="1.2" />
              <path d="M18 6 L22 18 L26 16 L24 30 L27 46 L9 46 L12 30 L10 16 L14 18 Z" fill="#facc15" />
              <path d="M18 11 L21 24 L23 44 L13 44 L15 24 Z" fill="#ffffff" />
              <rect x="6" y="18" width="2" height="4" fill="#fde047" />
              <rect x="28" y="20" width="2" height="4" fill="#fb923c" />
              <rect x="17" y="1" width="2" height="3" fill="#ffffff" />
            </svg>
          </motion.div>
        </div>
      );
    }

    return (
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none overflow-visible">
        <motion.div
          initial={{ rotate: 0, opacity: 0.95 }}
          animate={{ rotate: 320, opacity: [0.95, 1, 0] }}
          transition={{ duration: total, ease: 'easeInOut' }}
          style={{ transform: billboardTransform }}
          className="relative w-20 h-20 flex items-center justify-center z-30"
        >
          {[0, 60, 120, 180, 240, 300].map((deg, idx) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <motion.div
                key={`fire_ring_${idx}`}
                initial={{ x: Math.cos(rad) * 26, y: Math.sin(rad) * 26, scale: 0.8 }}
                animate={{ x: [Math.cos(rad) * 26, Math.cos(rad) * 14, 0], y: [Math.sin(rad) * 26, Math.sin(rad) * 14, 0], scale: [0.8, 1.15, 0.3] }}
                transition={{ duration: total, ease: 'easeInOut' }}
                className="absolute w-5 h-5"
              >
                <svg viewBox="0 0 16 16" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
                  <circle cx="8" cy="8" r="6" fill="#dc2626" stroke="#090d16" strokeWidth="1" />
                  <circle cx="8" cy="8" r="3.8" fill="#f97316" />
                  <circle cx="7.5" cy="7.5" r="2" fill="#fef08a" />
                </svg>
              </motion.div>
            );
          })}
          <motion.div
            initial={{ scale: 0.2, opacity: 0 }}
            animate={{ scale: [0.2, 1.35, 1.6], opacity: [0, 1, 0] }}
            transition={{ duration: total * 0.52, delay: total * 0.45, ease: 'easeOut' }}
            className="w-10 h-10 rounded-full bg-orange-400/75 border-2 border-yellow-200 shadow-[0_0_20px_rgba(249,115,22,1)]"
          />
        </motion.div>
      </div>
    );
  }

  // 3. GEADA (Debuff Congelante)
  if (k.includes('geada')) {
    const total = dur(2.5);
    return (
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none overflow-visible">
        {is3D && (
          <div
            className="absolute w-18 h-18 rounded-lg border-2 border-cyan-300 bg-cyan-400/40 shadow-[0_0_24px_rgba(6,182,212,1)]"
            style={{ transform: 'translateZ(2px)' }}
          />
        )}
        <motion.div
          initial={{ opacity: 0, scale: 0.45 }}
          animate={{ opacity: [0, 1, 1, 0], scale: [0.45, 1.45, 1.3, 1.15] }}
          transition={{ duration: total, ease: 'easeOut' }}
          style={{ transform: billboardTransform }}
          className="flex flex-col items-center justify-center pointer-events-none z-30"
        >
          <div className="w-16 h-20 border-2 border-cyan-200 bg-cyan-500/40 rounded shadow-[0_0_22px_rgba(34,211,238,0.95)] flex flex-col items-center justify-center">
            <svg viewBox="0 0 24 24" className="w-11 h-11 drop-shadow-[0_0_8px_#fff]" style={{ imageRendering: 'pixelated' }}>
              <polygon points="12,1 19,8 16,22 8,22 5,8" fill="#0284c7" stroke="#090d16" strokeWidth="1.2" />
              <polygon points="12,3 16,8 13,20 9,8" fill="#7dd3fc" />
              <polygon points="12,4 14,9 11,16 10,9" fill="#ffffff" />
            </svg>
            <span className="text-[9px] font-black font-mono text-cyan-100 bg-cyan-950 px-1 rounded border border-cyan-300 mt-0.5">
              CONGELADO
            </span>
          </div>
        </motion.div>
      </div>
    );
  }

  // 3B. GELO / NEVASCA / BLIZZARD
  if (k.includes('gelo') || k.includes('nevasca') || k.includes('blizzard')) {
    const isStrong = k.includes('2') || k.includes('3') || k.includes('nevasca');
    const total = dur(isStrong ? 1.35 : 0.9);

    if (isStrong) {
      return (
        <div className="relative w-full h-full flex items-center justify-center pointer-events-none overflow-visible">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 1, 0] }}
            transition={{ duration: total }}
            style={{ transform: billboardTransform }}
            className="relative w-24 h-24 flex items-center justify-center z-30"
          >
            {[
              { sx: -24, sy: -36, ex: -8, ey: -2, delay: 0 },
              { sx: 22, sy: -42, ex: 8, ey: 0, delay: total * 0.1 },
              { sx: 0, sy: -48, ex: 0, ey: 4, delay: total * 0.2 },
            ].map((b, idx) => (
              <motion.div
                key={`ice_boulder_${idx}`}
                initial={{ x: b.sx, y: b.sy, scale: 0.5, opacity: 0 }}
                animate={{ x: [b.sx, b.ex, b.ex], y: [b.sy, b.ey, b.ey + 4], scale: [0.5, 1.35, 0.25], opacity: [0, 1, 0] }}
                transition={{ duration: total * 0.72, delay: b.delay, ease: 'easeInOut' }}
                className="absolute"
              >
                <svg viewBox="0 0 28 28" className="w-12 h-12 drop-shadow-[0_0_12px_rgba(56,189,248,0.95)]" style={{ imageRendering: 'pixelated' }}>
                  <polygon points="14,1 24,7 26,18 18,26 7,25 2,15 6,5" fill="#1d4ed8" stroke="#090d16" strokeWidth="1.2" />
                  <polygon points="14,3 22,8 17,17 9,15 6,7" fill="#38bdf8" />
                  <polygon points="14,4 18,8 13,13 9,8" fill="#e0f2fe" />
                </svg>
              </motion.div>
            ))}

            {[45, 135, 225, 315].map((deg, idx) => {
              const rad = (deg * Math.PI) / 180;
              return (
                <motion.div
                  key={`ice_orb_${idx}`}
                  initial={{ x: 0, y: 0, scale: 0, opacity: 0 }}
                  animate={{ x: Math.cos(rad) * 32, y: Math.sin(rad) * 32, scale: [0.3, 1.1, 0], opacity: [0, 1, 0] }}
                  transition={{ duration: total * 0.55, delay: total * 0.4, ease: 'easeOut' }}
                  className="absolute w-3.5 h-3.5 rounded-full bg-sky-300 border border-white shadow-[0_0_10px_#38bdf8]"
                />
              );
            })}
          </motion.div>
        </div>
      );
    }

    return (
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none overflow-visible">
        <motion.div
          initial={{ opacity: 0, scale: 0.45, y: -24 }}
          animate={{ opacity: [0, 1, 1, 0], scale: [0.45, 1.45, 1.25], y: [-24, 0, -4] }}
          transition={{ duration: total, ease: 'easeOut' }}
          style={{ transform: billboardTransform }}
          className="flex flex-col items-center justify-center pointer-events-none z-30"
        >
          <svg viewBox="0 0 32 32" className="w-16 h-16 drop-shadow-[0_0_10px_rgba(125,211,252,0.95)]" style={{ imageRendering: 'pixelated' }}>
            <polygon points="16,2 25,11 21,29 10,27 6,13" fill="#0284c7" stroke="#090d16" strokeWidth="1.2" />
            <polygon points="16,4 22,12 17,24 9,14" fill="#38bdf8" />
            <polygon points="15,6 19,12 15,18 11,12" fill="#e0f2fe" />
            <rect x="4" y="6" width="2.5" height="2.5" fill="#ffffff" />
            <rect x="25" y="18" width="2.5" height="2.5" fill="#bae6fd" />
          </svg>
        </motion.div>
      </div>
    );
  }

  // 4. TROVAO / TROVOADA / TEMPESTADE
  if (k.includes('trovao') || k.includes('trovoada') || k.includes('relampago') || k.includes('eletric') || k.includes('raio') || k.includes('descarga') || k.includes('tempestade')) {
    const isStrong = k.includes('2') || k.includes('3') || (k.includes('trovao') && !k.includes('trovoada')) || k.includes('tempestade');
    const total = dur(isStrong ? 1.25 : 0.82);
    return (
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none overflow-visible">
        <motion.div
          initial={{ opacity: 0, scale: 0.4, y: -48 }}
          animate={{ opacity: [0, 1, 0.45, 1, 0.5, 1, 0], scale: isStrong ? [0.4, 1.8, 1.4, 1.85, 1.5, 1.75, 1.1] : [0.4, 1.45, 1.2], y: [-48, -4, -10, -2, -8, -4, -8] }}
          transition={{ duration: total, ease: 'easeOut' }}
          style={{ transform: billboardTransform }}
          className="relative flex flex-col items-center justify-center pointer-events-none z-30"
        >
          <svg viewBox="0 0 40 48" className={isStrong ? 'w-20 h-24' : 'w-16 h-20'} style={{ imageRendering: 'pixelated' }}>
            <polygon points="22,1 10,20 18,20 13,46 31,19 22,19" fill="#facc15" stroke="#090d16" strokeWidth="1.2" />
            <polygon points="21,5 13,19 19,19 16,38 27,20 20,20" fill="#ffffff" />
            {isStrong && (
              <>
                <polygon points="9,4 3,18 8,18 5,32 14,16 9,16" fill="#38bdf8" stroke="#090d16" strokeWidth="0.9" />
                <polygon points="33,6 27,20 32,20 29,34 38,18 33,18" fill="#38bdf8" stroke="#090d16" strokeWidth="0.9" />
              </>
            )}
          </svg>
          {isStrong && (
            <>
              <motion.div
                initial={{ scale: 0.3, opacity: 0 }}
                animate={{ scale: [0.3, 1.35, 0.2], opacity: [0, 1, 0] }}
                transition={{ duration: total * 0.65, delay: total * 0.12 }}
                className="absolute -left-3 top-6 w-5 h-5 rounded-full bg-sky-300 border border-white shadow-[0_0_16px_#38bdf8]"
              />
              <motion.div
                initial={{ scale: 0.3, opacity: 0 }}
                animate={{ scale: [0.3, 1.4, 0.2], opacity: [0, 1, 0] }}
                transition={{ duration: total * 0.65, delay: total * 0.25 }}
                className="absolute -right-3 bottom-3 w-6 h-6 rounded-full bg-cyan-200 border border-white shadow-[0_0_18px_#67e8f9]"
              />
            </>
          )}
        </motion.div>
      </div>
    );
  }

  // 5. SISMO / TERRA & TSUNAMI / MAREMOTO
  if (k.includes('sismo') || k.includes('terra') || k.includes('tsunami') || k.includes('maremoto')) {
    const isWater = k.includes('tsunami') || k.includes('maremoto');
    const total = dur(isWater ? 4.0 : 8.0);
    return (
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none overflow-visible">
        <motion.div
          initial={{ opacity: 0.9, scaleX: 0.35 }}
          animate={{
            opacity: [0.95, 1, 1, 0],
            scaleX: [0.35, 1.5, 1.15, 1.65, 1.3, 1.8],
            y: [0, -6, 3, -8, 2, -4],
          }}
          transition={{ duration: total, ease: 'easeOut' }}
          style={{ transform: billboardTransform }}
          className="relative flex flex-col items-center justify-center z-30"
        >
          {isWater ? (
            <svg viewBox="0 0 48 36" className="w-20 h-16" style={{ imageRendering: 'pixelated' }}>
              <path d="M2,30 Q12,10 24,18 Q36,6 46,24 L44,34 L4,34 Z" fill="#0284c7" stroke="#090d16" strokeWidth="1.2" />
              <path d="M6,30 Q16,14 26,20 Q36,12 42,26" fill="none" stroke="#bae6fd" strokeWidth="2.5" />
              <circle cx="14" cy="14" r="2" fill="#ffffff" />
              <circle cx="34" cy="12" r="2" fill="#ffffff" />
            </svg>
          ) : (
            <svg viewBox="0 0 48 36" className="w-20 h-16" style={{ imageRendering: 'pixelated' }}>
              <polygon points="2,28 11,22 20,27 29,21 38,26 46,23 41,34 6,34" fill="#090d16" stroke="#b45309" strokeWidth="1.2" />
              <polygon points="7,26 12,8 19,25" fill="#78350f" stroke="#090d16" strokeWidth="1.1" />
              <polygon points="18,27 25,4 32,26" fill="#92400e" stroke="#090d16" strokeWidth="1.1" />
              <polygon points="29,26 36,11 42,27" fill="#78350f" stroke="#090d16" strokeWidth="1.1" />
              <polyline points="12,13 15,19 13,24" fill="none" stroke="#fbbf24" strokeWidth="1.8" />
              <polyline points="24,9 22,17 26,23" fill="none" stroke="#fde047" strokeWidth="2" />
            </svg>
          )}
          <span className={`text-[10px] font-black font-mono tracking-wider drop-shadow-[0_1px_4px_#000] -mt-1 ${isWater ? 'text-sky-200' : 'text-amber-300'}`}>
            {isWater ? 'TSUNAMI' : 'SISMO'}
          </span>
        </motion.div>
      </div>
    );
  }

  // 6. COMETA / METEORO (Multi-drop space bombardment across full sound duration)
  if (k.includes('cometa') || k.includes('meteoro')) {
    const isSplash = k.includes('splash');
    const total = dur(isSplash ? 0.85 : 4.2);
    const label = k.includes('meteoro') ? 'METEORO' : isSplash ? 'ONDA ASTRAL' : 'COMETA';
    return (
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none overflow-visible">
        {!isSplash && (
          <motion.div
            initial={{ scaleX: 0.2, opacity: 0, y: -48 }}
            animate={{ scaleX: [0.2, 1.35, 1.25, 0], opacity: [0, 0.95, 0.95, 0], y: -48 }}
            transition={{ duration: total, times: [0, 0.14, 0.88, 1] }}
            style={{ transform: billboardTransform }}
            className="absolute w-22 h-7 rounded-full bg-slate-950 border-2 border-purple-400/80 shadow-[0_0_18px_rgba(168,85,247,0.9)] flex items-center justify-around px-2 z-20"
          >
            <span className="w-1.5 h-1.5 bg-white rounded-full" />
            <span className="w-1.5 h-1.5 bg-purple-300 rounded-full" />
            <span className="w-1.5 h-1.5 bg-yellow-200 rounded-full" />
          </motion.div>
        )}

        <motion.div
          initial={isSplash ? { opacity: 0, scale: 0.4 } : { opacity: 0, scale: 0.4, x: 36, y: -56 }}
          animate={
            isSplash
              ? { opacity: [0, 1, 0], scale: [0.4, 1.65, 1.85] }
              : {
                  opacity: [0, 1, 1, 0, 1, 1, 0, 1, 1, 0],
                  scale: [0.4, 1.6, 0.6, 0.4, 1.65, 0.6, 0.4, 1.8, 0.2],
                  x: [36, 0, -4, -32, 0, 4, 24, 0, -4],
                  y: [-56, 0, 2, -56, 0, 2, -56, 0, -4],
                }
          }
          transition={{ duration: total, ease: 'easeInOut' }}
          style={{ transform: billboardTransform }}
          className="flex flex-col items-center justify-center pointer-events-none z-30"
        >
          <svg viewBox="0 0 32 32" className="w-16 h-16" style={{ imageRendering: 'pixelated' }}>
            <polygon points="30,2 14,12 20,18" fill="#a855f7" stroke="#090d16" strokeWidth="1" />
            <polygon points="27,4 15,13 19,17" fill="#fde047" />
            <polygon points="10,13 17,11 21,18 16,26 8,25 5,18" fill="#57534e" stroke="#090d16" strokeWidth="1.2" />
            <polygon points="11,15 16,14 18,19 14,22 9,20" fill="#a8a29e" />
            <circle cx="12" cy="19" r="3" fill="#e879f9" />
            <rect x="4" y="10" width="2" height="2" fill="#facc15" />
            <rect x="22" y="25" width="2" height="2" fill="#ffffff" />
          </svg>
          <span className="text-[10px] font-black text-purple-200 font-mono tracking-widest drop-shadow-[0_2px_4px_#000]">
            {label}
          </span>
        </motion.div>
      </div>
    );
  }

  // 7. FADE / LUZ SAGRADA / JULGAMENTO / DIVINA
  if (k.includes('fade') || k.includes('luz') || k.includes('julgamento') || k.includes('divina') || k.includes('aura') || k.includes('baluarte')) {
    const total = dur(k.includes('fade') ? 4.8 : 1.5);
    return (
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none overflow-visible">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 1, 0] }}
          transition={{ duration: total }}
          style={{ transform: billboardTransform }}
          className="relative w-28 h-28 flex items-center justify-center z-30"
        >
          <motion.div
            initial={{ scale: 0.2, opacity: 0.9 }}
            animate={{ scale: [0.2, 1.9, 1.1, 2.3], opacity: [0.9, 0.6, 0.85, 0] }}
            transition={{ duration: total, ease: 'easeOut' }}
            className="absolute w-16 h-16 rounded-full border-2 border-sky-200 bg-sky-300/35 shadow-[0_0_24px_rgba(186,230,253,1)]"
          />

          {[
            { sx: -20, sy: -42, delay: 0 },
            { sx: 18, sy: -48, delay: total * 0.1 },
            { sx: 0, sy: -36, delay: total * 0.18 },
          ].map((orb, idx) => (
            <motion.div
              key={`pearl_orb_${idx}`}
              initial={{ x: orb.sx, y: orb.sy, scale: 0.7, opacity: 0 }}
              animate={{ x: [orb.sx, orb.sx * 0.4, 0], y: [orb.sy, -10, 4], scale: [0.7, 1.15, 0.4], opacity: [0, 1, 0] }}
              transition={{ duration: total * 0.56, delay: orb.delay, ease: 'easeIn' }}
              className="absolute w-5 h-5 rounded-full bg-gradient-to-br from-white via-slate-200 to-sky-300 border border-slate-600 shadow-[0_0_12px_#fff]"
            />
          ))}

          <motion.div
            initial={{ scale: 0.1, opacity: 0 }}
            animate={{ scale: [0.1, 1.9, 2.3], opacity: [0, 1, 0] }}
            transition={{ duration: total * 0.45, delay: total * 0.52, ease: 'easeOut' }}
            className="w-14 h-14 rounded-full bg-[radial-gradient(circle,#ffffff_0%,#e0f2fe_55%,rgba(125,211,252,0.4)_100%)] border-2 border-white shadow-[0_0_32px_rgba(255,255,255,1)]"
          />
        </motion.div>
      </div>
    );
  }

  // 8. BUFFS: ESCUDO
  if (k.includes('escudo') || k.includes('protetor')) {
    const total = dur(2.0);
    return (
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none overflow-visible">
        <motion.div
          initial={{ opacity: 0, scale: 0.4 }}
          animate={{ opacity: [0, 1, 1, 0], scale: [0.4, 1.35, 1.25] }}
          transition={{ duration: total, ease: 'easeOut' }}
          style={{ transform: billboardTransform }}
          className="relative flex flex-col items-center justify-center pointer-events-none z-30"
        >
          <motion.div
            initial={{ scale: 1.5, opacity: 0.9 }}
            animate={{ scale: [1.5, 0.85, 1.2, 0.95, 1.25], opacity: [0.9, 1, 1, 0.9, 0] }}
            transition={{ duration: total }}
            className="w-16 h-16 rounded-full border-2 border-dashed border-yellow-300 bg-amber-300/20 shadow-[0_0_18px_rgba(250,204,21,0.9)] flex items-center justify-center"
          >
            <div className="w-11 h-11 rounded-full border-2 border-amber-200/90 flex items-center justify-center">
              <div className="w-6 h-6 rounded-full border border-white/80" />
            </div>
          </motion.div>
          <span className="text-[9px] font-black font-mono text-amber-100 bg-sky-950 px-1.5 py-0.5 rounded border border-amber-300 mt-0.5">
            ESCUDO 2T
          </span>
        </motion.div>
      </div>
    );
  }

  // 8B. PUNCH FLURRY / FURIA / KI / PUNHO / PALMA / SOCO / COMBO / CHUTE / MARTELO / TENTACULO / ESMAGAMENTO
  if (
    k.includes('furia') ||
    k.includes('soco') ||
    k.includes('punho') ||
    k.includes('chute') ||
    k.includes('palma') ||
    k.includes('combo') ||
    k.includes('tentaculo') ||
    k.includes('martelo') ||
    k.includes('esmagamento')
  ) {
    const isBuff = k.includes('furia');
    const total = dur(isBuff ? 1.5 : 4.2);
    return (
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none overflow-visible">
        <motion.div
          initial={{ opacity: 0, scale: 0.45 }}
          animate={{ opacity: [0, 1, 1, 0], scale: [0.45, 1.45, 1.35, 1.65] }}
          transition={{ duration: total, ease: 'easeOut' }}
          style={{ transform: billboardTransform }}
          className="relative flex flex-col items-center justify-center pointer-events-none z-30"
        >
          {!isBuff &&
            [
              { x: -16, y: -12, d: 0 },
              { x: 18, y: -8, d: total * 0.16 },
              { x: -12, y: 14, d: total * 0.34 },
              { x: 14, y: 12, d: total * 0.52 },
              { x: 0, y: 0, d: total * 0.72 },
            ].map((p, idx) => (
              <motion.div
                key={`punch_hit_${idx}`}
                initial={{ x: p.x, y: p.y, scale: 0.2, opacity: 0 }}
                animate={{ scale: [0.2, 1.5, 0.4], opacity: [0, 1, 0] }}
                transition={{ duration: Math.max(0.28, total * 0.26), delay: p.d, ease: 'easeOut' }}
                className="absolute w-10 h-10 rounded-full border-2 border-amber-200 bg-orange-500/45 shadow-[0_0_16px_rgba(251,146,60,0.95)] flex items-center justify-center"
              >
                <div className="w-4 h-4 rounded-full bg-white" />
              </motion.div>
            ))}
          <div className="w-16 h-16 rounded-full bg-rose-500/35 border-2 border-red-400 shadow-[0_0_24px_rgba(244,63,94,0.95)] flex items-center justify-center">
            <svg viewBox="0 0 32 32" className="w-12 h-12" style={{ imageRendering: 'pixelated' }}>
              <polygon points="16,1 20,10 30,10 22,16 26,27 16,21 6,27 10,16 2,10 12,10" fill="#e11d48" stroke="#090d16" strokeWidth="1.2" />
              <polygon points="16,6 19,12 25,12 20,16 22,22 16,18 10,22 12,16 7,12 13,12" fill="#fda4af" />
              <circle cx="16" cy="15" r="3" fill="#ffffff" />
            </svg>
          </div>
          {isBuff && (
            <span className="text-[9px] font-black font-mono text-red-100 bg-red-950 px-1.5 py-0.5 rounded border border-red-400 mt-0.5">
              25 ATK EXTRA
            </span>
          )}
        </motion.div>
      </div>
    );
  }

  // 8C. PRESSA / FURACAO
  if (k.includes('pressa') || k.includes('furacao') || k.includes('veloz')) {
    const total = dur(2.1);
    return (
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none overflow-visible">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 1, 0] }}
          transition={{ duration: total }}
          style={{ transform: billboardTransform }}
          className="relative flex flex-col items-center justify-center pointer-events-none z-30"
        >
          <svg viewBox="0 0 32 32" className="w-16 h-16 opacity-80 drop-shadow-[0_0_12px_rgba(249,115,22,0.9)]" style={{ imageRendering: 'pixelated' }}>
            <circle cx="16" cy="16" r="13" fill="rgba(220,38,38,0.22)" stroke="#fb923c" strokeWidth="1.8" strokeDasharray="3 2" />
            <line x1="16" y1="16" x2="16" y2="7" stroke="#fef08a" strokeWidth="2" />
            <line x1="16" y1="16" x2="23" y2="16" stroke="#fed7aa" strokeWidth="2" />
          </svg>
          {[-14, -5, 5, 14].map((ox, idx) => (
            <motion.div
              key={`haste_line_${idx}`}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: [20, -26], opacity: [0, 1, 0] }}
              transition={{ duration: total * 0.45, delay: idx * 0.08, repeat: 1 }}
              style={{ left: `calc(50% + ${ox}px)` }}
              className="absolute w-1 h-7 bg-gradient-to-t from-amber-300 via-white to-transparent rounded-full shadow-[0_0_8px_#fff]"
            />
          ))}
          {k.includes('pressa') && (
            <span className="text-[9px] font-black font-mono text-amber-100 bg-rose-950 px-1.5 py-0.5 rounded border border-orange-400 -mt-1">
              VEL E MOV
            </span>
          )}
        </motion.div>
      </div>
    );
  }

  // 9. DEBUFFS: LENTIDAO
  if (k.includes('lentidao')) {
    const total = dur(1.2);
    return (
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none overflow-visible">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 1, 0] }}
          transition={{ duration: total }}
          style={{ transform: billboardTransform }}
          className="relative flex flex-col items-center justify-center pointer-events-none z-30"
        >
          <svg viewBox="0 0 32 32" className="w-16 h-16 opacity-85 drop-shadow-[0_0_12px_rgba(56,189,248,0.9)]" style={{ imageRendering: 'pixelated' }}>
            <circle cx="16" cy="16" r="13" fill="rgba(30,58,138,0.28)" stroke="#60a5fa" strokeWidth="1.8" strokeDasharray="3 2" />
            <line x1="16" y1="16" x2="10" y2="11" stroke="#bae6fd" strokeWidth="2" />
            <line x1="16" y1="16" x2="16" y2="24" stroke="#93c5fd" strokeWidth="2" />
          </svg>
          {[-12, 0, 12].map((ox, idx) => (
            <motion.div
              key={`slow_orb_${idx}`}
              initial={{ y: -22, opacity: 0, scale: 0.7 }}
              animate={{ y: [-22, 10], opacity: [0, 1, 0.3], scale: [0.7, 1.05, 0.85] }}
              transition={{ duration: total * 0.72, delay: idx * 0.09, ease: 'easeIn' }}
              style={{ left: `calc(50% + ${ox - 5}px)` }}
              className="absolute w-3 h-3 rounded-full bg-cyan-300 border border-white shadow-[0_0_10px_#22d3ee]"
            />
          ))}
          <span className="text-[9px] font-black font-mono text-sky-200 bg-blue-950 px-1.5 py-0.5 rounded border border-blue-400 -mt-1">
            LENTIDAO
          </span>
        </motion.div>
      </div>
    );
  }

  // 9B. SONO
  if (k.includes('sono')) {
    const total = dur(1.2);
    return (
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none overflow-visible">
        <motion.div
          initial={{ opacity: 0, y: -26, scale: 0.7 }}
          animate={{ opacity: [0, 1, 1, 0], y: [-26, -6, 0, 4], scale: [0.7, 1.15, 1.1, 0.9] }}
          transition={{ duration: total, ease: 'easeOut' }}
          style={{ transform: billboardTransform }}
          className="flex flex-col items-center justify-center pointer-events-none z-30"
        >
          <svg viewBox="0 0 32 32" className="w-15 h-15 drop-shadow-[0_0_16px_rgba(199,210,254,0.95)]" style={{ imageRendering: 'pixelated' }}>
            <circle cx="16" cy="14" r="10" fill="#e2e8f0" stroke="#1e293b" strokeWidth="1.2" />
            <circle cx="13" cy="11" r="2" fill="#94a3b8" />
            <circle cx="19" cy="16" r="2.5" fill="#cbd5e1" />
            <circle cx="15" cy="18" r="1.5" fill="#94a3b8" />
            <circle cx="16" cy="14" r="10" fill="rgba(199,210,254,0.22)" />
          </svg>
          <span className="text-[9px] font-black font-mono text-indigo-200 bg-indigo-950 px-1.5 py-0.5 rounded border border-indigo-400 -mt-1">
            ADORMECIDO
          </span>
        </motion.div>
      </div>
    );
  }

  // 9C. VENENO / BIO
  if (k.includes('veneno') || k.includes('bio') || k.includes('poison')) {
    const total = dur(1.2);
    return (
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none overflow-visible">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 1, 0] }}
          transition={{ duration: total }}
          style={{ transform: billboardTransform }}
          className="relative flex flex-col items-center justify-center pointer-events-none z-30"
        >
          <motion.div
            initial={{ scale: 0.4, opacity: 0.7 }}
            animate={{ scale: [0.4, 1.5, 1.7], opacity: [0.7, 0.5, 0] }}
            transition={{ duration: total * 0.85 }}
            className="absolute w-14 h-14 rounded-full bg-purple-600/35 border border-purple-400/70"
          />
          {[
            { sx: -12, sy: 6, ex: -20, ey: -18, r: 9, delay: 0 },
            { sx: 10, sy: 8, ex: 18, ey: -14, r: 10, delay: 0.08 },
            { sx: -2, sy: 10, ex: 2, ey: -24, r: 11, delay: 0.14 },
          ].map((b, idx) => (
            <motion.div
              key={`bio_blob_${idx}`}
              initial={{ x: b.sx, y: b.sy, scale: 0.4, opacity: 0 }}
              animate={{ x: b.ex, y: b.ey, scale: [0.4, 1.15, 0.7], opacity: [0, 1, 0] }}
              transition={{ duration: total * 0.78, delay: b.delay, ease: 'easeOut' }}
              style={{ width: b.r * 1.4, height: b.r * 1.4 }}
              className="absolute rounded-full bg-gradient-to-br from-lime-300 via-green-500 to-emerald-900 border border-slate-950 shadow-[0_0_8px_rgba(74,222,128,0.9)]"
            />
          ))}
          <span className="text-[9px] font-black font-mono text-lime-200 bg-purple-950 px-1.5 py-0.5 rounded border border-lime-400 mt-10">
            ENVENENADO
          </span>
        </motion.div>
      </div>
    );
  }

  // 9D. CEGUEIRA
  if (k.includes('cegueira') || k.includes('blind')) {
    const total = dur(1.1);
    return (
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none overflow-visible">
        <motion.div
          initial={{ opacity: 0, scale: 0.45 }}
          animate={{ opacity: [0, 1, 1, 0], scale: [0.45, 1.5, 1.3] }}
          transition={{ duration: total, ease: 'easeOut' }}
          style={{ transform: billboardTransform }}
          className="flex flex-col items-center justify-center pointer-events-none z-30"
        >
          <svg viewBox="0 0 32 32" className="w-14 h-14 drop-shadow-[0_0_12px_#000]" style={{ imageRendering: 'pixelated' }}>
            <path d="M3 16 C8 8 24 8 29 16 C24 24 8 24 3 16 Z" fill="#3f3f46" stroke="#090d16" strokeWidth="1.4" />
            <circle cx="16" cy="16" r="4.5" fill="#090d16" />
            <line x1="4" y1="28" x2="28" y2="4" stroke="#ef4444" strokeWidth="3" />
          </svg>
          <span className="text-[9px] font-black font-mono text-zinc-300 bg-zinc-950 px-1.5 py-0.5 rounded border border-zinc-500 mt-0.5">
            CEGUEIRA
          </span>
        </motion.div>
      </div>
    );
  }

  // 9E. SILENCIO
  if (k.includes('silencio') || k.includes('silence')) {
    const total = dur(1.2);
    return (
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none overflow-visible">
        <motion.div
          initial={{ opacity: 0, scale: 0.35, y: -12 }}
          animate={{ opacity: [0, 1, 1, 0], scale: [0.35, 1.28, 1.15, 1.0], y: [-12, 0, 0, -4] }}
          transition={{ duration: total, ease: 'easeOut' }}
          style={{ transform: billboardTransform }}
          className="flex flex-col items-center justify-center pointer-events-none z-30"
        >
          <div className="px-2.5 py-1 rounded-full bg-emerald-900/95 border-2 border-emerald-200 shadow-[0_0_16px_rgba(110,231,183,0.85)]">
            <span className="text-[11px] font-black font-mono text-emerald-100 tracking-wider">
              SILENCIO
            </span>
          </div>
        </motion.div>
      </div>
    );
  }

  // 9F. DESARMAR
  if (k.includes('desarmar') || k.includes('break')) {
    const total = dur(1.9);
    return (
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none overflow-visible">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 1, 0] }}
          transition={{ duration: total }}
          style={{ transform: billboardTransform }}
          className="relative flex flex-col items-center justify-center pointer-events-none z-30"
        >
          {[0, 72, 144, 216, 288].map((deg, idx) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <motion.div
                key={`hex_break_${idx}`}
                initial={{ x: Math.cos(rad) * 16, y: Math.sin(rad) * 14, opacity: 0.9, scale: 0.75 }}
                animate={{ x: Math.cos(rad) * 26, y: Math.sin(rad) * 14 - 28, opacity: [0.9, 1, 0], scale: [0.75, 1.2, 0.4] }}
                transition={{ duration: total * 0.85, delay: idx * 0.05, ease: 'easeOut' }}
                className="absolute"
              >
                <svg viewBox="0 0 16 18" className="w-4 h-5" style={{ imageRendering: 'pixelated' }}>
                  <polygon points="8,1 15,5 15,13 8,17 1,13 1,5" fill="#fb923c" stroke="#090d16" strokeWidth="1.2" />
                  <polygon points="8,3 12,6 12,12 8,15 4,12 4,6" fill="#fef08a" />
                </svg>
              </motion.div>
            );
          })}
          <span className="text-[9px] font-black font-mono text-orange-200 bg-orange-950 px-1.5 py-0.5 rounded border border-orange-400 mt-8">
            DESARMADO -25 DEF
          </span>
        </motion.div>
      </div>
    );
  }

  // 10A. REMEDIO
  if (k.includes('remedio') || k.includes('antidoto')) {
    const total = dur(1.8);
    return (
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none overflow-visible">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 1, 0] }}
          transition={{ duration: total }}
          style={{ transform: billboardTransform }}
          className="relative w-20 h-28 flex items-center justify-center z-30"
        >
          <motion.div
            initial={{ scaleY: 0.2, opacity: 0 }}
            animate={{ scaleY: [0.2, 1.15, 1], opacity: [0, 0.85, 0] }}
            transition={{ duration: total * 0.9 }}
            className="absolute w-14 h-24 bg-gradient-to-b from-indigo-400/70 via-sky-300/60 to-transparent border-x border-indigo-200/70"
            style={{ transformOrigin: 'top center' }}
          />
          {[-14, -5, 5, 14].map((ox, idx) => (
            <motion.div
              key={`rem_drop_${idx}`}
              initial={{ y: -32, opacity: 0 }}
              animate={{ y: [-32, 14], opacity: [0, 1, 0] }}
              transition={{ duration: total * 0.45, delay: idx * 0.08, repeat: 1 }}
              style={{ left: `calc(50% + ${ox}px)` }}
              className="absolute w-1 h-5 bg-gradient-to-b from-white via-sky-200 to-indigo-400"
            />
          ))}
          <motion.div
            initial={{ scale: 0.4, opacity: 0.9 }}
            animate={{ scale: [0.4, 1.3, 0], opacity: [0.9, 0.8, 0] }}
            transition={{ duration: total * 0.65, delay: total * 0.2 }}
            className="w-5 h-5 rounded-full bg-purple-400 border border-white"
          />
        </motion.div>
      </div>
    );
  }

  // 10B. VIDA / REVIVER
  if (k.includes('vida') || k.includes('reviver') || k.includes('life')) {
    const total = dur(1.6);
    return (
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none overflow-visible">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 1, 0] }}
          transition={{ duration: total }}
          style={{ transform: billboardTransform }}
          className="relative w-20 h-24 flex items-center justify-center z-30"
        >
          {[-14, 0, 14].map((ox, idx) => (
            <motion.div
              key={`life_orb_${idx}`}
              initial={{ x: ox, y: 18, scale: 0.5, opacity: 0 }}
              animate={{ x: ox * 0.6, y: -28, scale: [0.5, 1.15, 0.6], opacity: [0, 1, 0] }}
              transition={{ duration: total * 0.85, delay: idx * 0.12 }}
              className="absolute"
            >
              <Pixel4Star color="#fde047" size={16} />
            </motion.div>
          ))}
          <motion.div
            initial={{ scale: 0.3, opacity: 0.9 }}
            animate={{ scale: [0.3, 1.6, 0], opacity: [0.9, 0.6, 0] }}
            transition={{ duration: total * 0.8 }}
            className="w-12 h-12 rounded-full border-2 border-yellow-200 bg-amber-300/30 shadow-[0_0_20px_#fde047]"
          />
        </motion.div>
      </div>
    );
  }

  // 10C. CURA / CURA 2 / CURAGA / MILAGRE / ELIXIR / PRECE
  if (k.includes('cura') || k.includes('curaga') || k.includes('milagre') || k.includes('prece') || k.includes('elixir')) {
    const isTier3 = k.includes('curaga') || k.includes('milagre') || k.includes('elixir');
    const isTier2 = k.includes('2');
    const total = dur(isTier3 ? 2.1 : 1.1);
    const starAngles = isTier3 ? [0, 45, 90, 135, 180, 225, 270, 315] : isTier2 ? [0, 60, 120, 180, 240, 300] : [0, 90, 180, 270];

    return (
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none overflow-visible">
        <motion.div
          initial={{ opacity: 0, rotate: 0 }}
          animate={{ opacity: [0, 1, 1, 0], rotate: isTier2 || isTier3 ? 240 : 140 }}
          transition={{ duration: total, ease: 'easeOut' }}
          style={{ transform: billboardTransform }}
          className="relative w-24 h-24 flex items-center justify-center z-30"
        >
          {isTier3 && (
            <>
              <motion.div
                initial={{ scale: 0.2, y: -16, opacity: 0 }}
                animate={{ scale: [0.2, 1.35, 0.8, 1.4, 0.4], y: -16, opacity: [0, 1, 0.9, 1, 0] }}
                transition={{ duration: total * 0.85 }}
                className="absolute"
              >
                <Pixel4Star color="#4ade80" size={34} />
              </motion.div>
              <motion.div
                initial={{ scale: 0.2, y: 16, opacity: 0 }}
                animate={{ scale: [0.2, 1.35, 0.8, 1.4, 0.4], y: 16, opacity: [0, 1, 0.9, 1, 0] }}
                transition={{ duration: total * 0.85, delay: 0.1 }}
                className="absolute"
              >
                <Pixel4Star color={k.includes('milagre') || k.includes('elixir') ? '#fde047' : '#86efac'} size={34} />
              </motion.div>
            </>
          )}

          {starAngles.map((deg, idx) => {
            const rad = (deg * Math.PI) / 180;
            const radius = isTier3 ? 24 : isTier2 ? 20 : 17;
            return (
              <motion.div
                key={`cure_star_${idx}`}
                initial={{ x: Math.cos(rad) * radius, y: Math.sin(rad) * radius + 8, scale: 0.4, opacity: 0 }}
                animate={{
                  x: Math.cos(rad) * radius,
                  y: [Math.sin(rad) * radius + 8, Math.sin(rad) * radius - 16],
                  scale: [0.4, 1.2, 0.5],
                  opacity: [0, 1, 0],
                }}
                transition={{ duration: total * 0.88, delay: idx * 0.04 }}
                className="absolute"
              >
                <Pixel4Star color={idx % 2 === 0 ? '#4ade80' : '#dcfce7'} size={isTier2 || isTier3 ? 16 : 14} />
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    );
  }

  // 10D. TIROS / RAJADA DE SUBMETRALHADORA / TIRO FATAL
  if (k.includes('tiro') || k.includes('rajada') || k.includes('bala') || k.includes('submetralhadora')) {
    const total = dur(k.includes('fatal') ? 3.8 : 1.5);
    const hits = total > 2.2 ? 4 : 2;
    return (
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none">
        {is3D && (
          <div
            className="absolute w-16 h-16 rounded-full border-2 border-sky-400 bg-amber-400/30 animate-ping shadow-[0_0_20px_rgba(56,189,248,0.95)]"
            style={{ transform: 'translateZ(2px)' }}
          />
        )}
        <motion.div
          initial={{ opacity: 0, scale: 0.4 }}
          animate={{ opacity: [0, 1, 1, 0], scale: [0.4, 1.5, 1.15, 1.6] }}
          transition={{ duration: total, ease: 'easeOut' }}
          style={{ transform: billboardTransform }}
          className="relative flex flex-col items-center justify-center pointer-events-none z-30"
        >
          <motion.div
            animate={{ scale: [0.85, 1.35, 0.9, 1.4], rotate: [0, 12, -12, 0] }}
            transition={{ duration: total / hits, repeat: hits - 1 }}
          >
            <svg viewBox="0 0 32 32" className="w-16 h-16 drop-shadow-[0_0_12px_rgba(56,189,248,0.95)]" style={{ imageRendering: 'pixelated' }}>
              <polygon points="8,4 12,11 20,7 15,14 25,16 15,19 19,27 12,21 6,25 9,17 2,13 9,12" fill="#facc15" stroke="#090d16" strokeWidth="1" />
              <polygon points="15,6 19,13 28,10 22,16 30,21 21,22 25,29 17,23 13,27 15,19 8,17 15,15" fill="#38bdf8" stroke="#090d16" strokeWidth="1" />
              <circle cx="13" cy="15" r="2.5" fill="#ffffff" />
              <circle cx="20" cy="18" r="2" fill="#fef08a" />
            </svg>
          </motion.div>
        </motion.div>
      </div>
    );
  }

  // 10E. SOBREVELOCIDADE (LIFYE)
  if (k.includes('sobrevelocidade') || k.includes('velocidade')) {
    const total = dur(2.1);
    return (
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none">
        {is3D && (
          <div
            className="absolute w-18 h-18 rounded-full border-2 border-cyan-300 bg-sky-400/30 animate-ping shadow-[0_0_24px_rgba(56,189,248,1)]"
            style={{ transform: 'translateZ(2px)' }}
          />
        )}
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: [0, 1, 1, 0], scale: [0.5, 1.55, 1.35] }}
          transition={{ duration: total, ease: 'easeOut' }}
          style={{ transform: billboardTransform }}
          className="flex flex-col items-center justify-center pointer-events-none z-30"
        >
          <svg viewBox="0 0 32 32" className="w-16 h-16 drop-shadow-[0_0_16px_rgba(56,189,248,0.95)]" style={{ imageRendering: 'pixelated' }}>
            <polygon points="18,2 8,16 15,16 12,30 24,13 17,13" fill="#38bdf8" stroke="#090d16" strokeWidth="1.2" />
            <circle cx="16" cy="16" r="11" fill="none" stroke="#facc15" strokeWidth="1.8" strokeDasharray="3 3" />
          </svg>
        </motion.div>
      </div>
    );
  }

  // 11. CORTES ESPECIAIS / TECNICAS MARCIAIS / SOMBRAS / ARCANO DEFAULT (multi-slash barrage for long SFX)
  const isShadow = k.includes('sombras') || k.includes('oculto') || k.includes('furtivo') || k.includes('shuriken');
  const primaryColor = isShadow ? '#c084fc' : k.includes('corte') || k.includes('golpe') || k.includes('lamina') ? '#fde047' : '#38bdf8';
  const secondaryColor = isShadow ? '#7e22ce' : k.includes('corte') || k.includes('golpe') || k.includes('lamina') ? '#f97316' : '#818cf8';
  const total = dur(k.includes('supremo') || k.includes('divina') || k.includes('oculto') || k.includes('ki') || k.includes('real') || k.includes('esmagador') ? 3.8 : 0.85);
  const isBarrage = total >= 1.4;

  return (
    <div className="relative w-full h-full flex items-center justify-center pointer-events-none">
      {is3D && (
        <div
          className="absolute w-16 h-16 rounded-full border-2 border-dashed border-cyan-400/90 animate-spin shadow-[0_0_20px_rgba(34,211,238,0.9)]"
          style={{ transform: 'translateZ(2px)' }}
        />
      )}
      <motion.div
        initial={{ opacity: 0, scale: 0.45, rotate: -20 }}
        animate={{
          opacity: [0, 1, 1, 0],
          scale: isBarrage ? [0.45, 1.5, 0.9, 1.65, 1.2, 1.85] : [0.45, 1.65, 1.4],
          rotate: isBarrage ? [-25, 25, -45, 55, -20, 40] : [-20, 12, 24],
        }}
        transition={{ duration: total, ease: 'easeOut' }}
        style={{ transform: billboardTransform }}
        className="flex flex-col items-center justify-center pointer-events-none z-30"
      >
        <svg viewBox="0 0 32 32" className="w-16 h-16 drop-shadow-[0_0_16px_rgba(56,189,248,0.95)]" style={{ imageRendering: 'pixelated' }}>
          <polygon points="16,1 19,12 31,16 19,20 16,31 13,20 1,16 13,12" fill={secondaryColor} stroke="#090d16" strokeWidth="1.2" />
          <polygon points="16,5 18,13 27,16 18,19 16,27 14,19 5,16 14,13" fill={primaryColor} />
          <circle cx="16" cy="16" r="3" fill="#ffffff" />
        </svg>
      </motion.div>
    </div>
  );
});

MagicVisualEffect.displayName = 'MagicVisualEffect';
