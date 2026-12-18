import React from 'react';
import { motion } from 'motion/react';
import { normKey } from '../utils/textFormat';

interface MagicVisualEffectProps {
  magicKind?: string;
  is3D: boolean;
  billboardTransform: string;
}

export const MagicVisualEffect: React.FC<MagicVisualEffectProps> = React.memo(({
  magicKind = '',
  is3D,
  billboardTransform
}) => {
  const k = normKey(magicKind);

  // 1. FLARE / EXPLOSAO SOLAR
  if (k.includes('flare')) {
    return (
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none">
        {is3D && (
          <div
            className="absolute w-24 h-24 rounded-full border-4 border-amber-300 bg-red-600/40 animate-ping shadow-[0_0_30px_rgba(239,68,68,1)]"
            style={{ transform: 'translateZ(2px)' }}
          />
        )}
        <motion.div
          initial={{ scale: 0.2, opacity: 0 }}
          animate={{ scale: [0.2, 2.1, 2.3], opacity: [0, 1, 1, 0] }}
          transition={{ duration: 0.95, ease: 'easeOut' }}
          style={{ transform: billboardTransform }}
          className="flex flex-col items-center justify-center pointer-events-none z-30"
        >
          <svg viewBox="0 0 32 32" className="w-20 h-20" style={{ imageRendering: 'pixelated' }}>
            <polygon points="16,1 20,10 30,6 22,16 31,20 20,22 24,30 16,23 8,30 12,22 1,20 10,16 2,6 12,10" fill="#ea580c" stroke="#090d16" strokeWidth="1" />
            <circle cx="16" cy="16" r="8" fill="#facc15" />
            <circle cx="16" cy="16" r="4.5" fill="#ffffff" />
          </svg>
          <span className="text-sm font-black text-amber-200 font-mono tracking-widest drop-shadow-[0_2px_4px_#000] -mt-2">
            FLARE
          </span>
        </motion.div>
      </div>
    );
  }

  // 2. FOGO / FOGO 2 / CHAMAS
  if (k.includes('fogo') || k.includes('brasa') || k.includes('incendio') || k.includes('fusao')) {
    const isStrong = k.includes('2') || k.includes('fusao');
    return (
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none">
        {is3D && (
          <div
            className="absolute w-20 h-20 rounded-full border-2 border-dashed border-red-500 bg-orange-600/30 animate-spin shadow-[0_0_22px_rgba(239,68,68,0.9)]"
            style={{ transform: 'translateZ(2px)' }}
          />
        )}
        <motion.div
          initial={{ opacity: 0, scale: 0.45, y: 14 }}
          animate={{ opacity: [0, 1, 1, 0], scale: isStrong ? [0.5, 1.8, 2.0] : [0.5, 1.45, 1.6], y: [14, -20, -38] }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          style={{ transform: billboardTransform }}
          className="flex flex-col items-center justify-center pointer-events-none z-30"
        >
          <svg viewBox="0 0 32 32" className="w-16 h-16" style={{ imageRendering: 'pixelated' }}>
            <path d="M16 2 C13 9 7 12 7 20 C7 26 11 30 16 30 C21 30 25 26 25 20 C25 13 20 9 16 2 Z" fill="#dc2626" stroke="#090d16" strokeWidth="1.2" />
            <path d="M16 7 C14 12 10 15 10 21 C10 25 13 28 16 28 C19 28 22 25 22 21 C22 15 18 12 16 7 Z" fill="#f97316" />
            <path d="M16 13 C15 16 13 18 13 22 C13 24.5 14.5 26 16 26 C17.5 26 19 24.5 19 22 C19 18 17 16 16 13 Z" fill="#fef08a" />
            <rect x="6" y="7" width="2" height="2" fill="#fde047" />
            <rect x="24" y="9" width="2" height="2" fill="#fb923c" />
            <rect x="15" y="1" width="2" height="2" fill="#ffffff" />
          </svg>
        </motion.div>
      </div>
    );
  }

  // 3. GEADA / GELO / NEVASCA
  if (k.includes('geada')) {
    return (
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none">
        {is3D && (
          <div
            className="absolute w-18 h-18 rounded-lg border-2 border-cyan-300 bg-cyan-400/40 shadow-[0_0_24px_rgba(6,182,212,1)]"
            style={{ transform: 'translateZ(2px)' }}
          />
        )}
        <motion.div
          initial={{ opacity: 0, scale: 0.4 }}
          animate={{ opacity: [0, 1, 1, 0], scale: [0.4, 1.45, 1.3] }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          style={{ transform: billboardTransform }}
          className="flex flex-col items-center justify-center pointer-events-none z-30"
        >
          <div className="w-16 h-20 border-2 border-cyan-200 bg-cyan-500/35 rounded shadow-[0_0_20px_rgba(34,211,238,0.9)] flex flex-col items-center justify-center">
            <svg viewBox="0 0 24 24" className="w-11 h-11 drop-shadow-[0_0_8px_#fff]" style={{ imageRendering: 'pixelated' }}>
              <polygon points="12,1 18,8 15,22 9,22 6,8" fill="#38bdf8" stroke="#090d16" strokeWidth="1.2" />
              <polygon points="12,3 15,8 12,19 9,8" fill="#bae6fd" />
              <rect x="11" y="5" width="2" height="5" fill="#ffffff" />
            </svg>
            <span className="text-[9px] font-black font-mono text-cyan-100 bg-cyan-950 px-1 rounded border border-cyan-300 mt-0.5">
              CONGELADO
            </span>
          </div>
        </motion.div>
      </div>
    );
  }

  if (k.includes('gelo') || k.includes('nevasca') || k.includes('blizzard')) {
    const isStrong = k.includes('2') || k.includes('nevasca');
    return (
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none">
        {is3D && (
          <div
            className="absolute w-20 h-20 rounded-full border-2 border-dashed border-cyan-300 bg-cyan-500/30 animate-spin shadow-[0_0_22px_rgba(6,182,212,0.9)]"
            style={{ transform: 'translateZ(2px)' }}
          />
        )}
        <motion.div
          initial={{ opacity: 0, scale: 0.4, y: -35 }}
          animate={{ opacity: [0, 1, 1, 0], scale: isStrong ? [0.4, 1.75, 1.55] : [0.4, 1.45, 1.3], y: [-35, 0, -8] }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          style={{ transform: billboardTransform }}
          className="flex flex-col items-center justify-center pointer-events-none z-30"
        >
          <svg viewBox="0 0 32 32" className="w-16 h-16" style={{ imageRendering: 'pixelated' }}>
            <polygon points="16,2 21,12 16,30 11,12" fill="#0284c7" stroke="#090d16" strokeWidth="1.2" />
            <polygon points="16,4 19,12 16,26 13,12" fill="#7dd3fc" />
            <polygon points="6,10 11,16 6,24 3,16" fill="#38bdf8" stroke="#090d16" strokeWidth="1" />
            <polygon points="26,10 29,16 26,24 21,16" fill="#38bdf8" stroke="#090d16" strokeWidth="1" />
            <rect x="15" y="7" width="2" height="7" fill="#ffffff" />
            <rect x="5" y="4" width="2" height="2" fill="#ffffff" />
            <rect x="25" y="6" width="2" height="2" fill="#bae6fd" />
          </svg>
        </motion.div>
      </div>
    );
  }

  // 4. TROVAO / RELAMPAGO / RAIOS / DESCARGA ELETRICA
  if (k.includes('trovao') || k.includes('trovoada') || k.includes('relampago') || k.includes('eletric') || k.includes('raio') || k.includes('descarga') || k.includes('tempestade')) {
    const isStrong = k.includes('2') || k.includes('trovoada') || k.includes('tempestade');
    return (
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none">
        {is3D && (
          <div
            className="absolute w-20 h-20 rounded-full border-2 border-yellow-300 bg-yellow-400/25 animate-ping shadow-[0_0_26px_rgba(250,204,21,1)]"
            style={{ transform: 'translateZ(2px)' }}
          />
        )}
        <motion.div
          initial={{ opacity: 0, scale: 0.3, y: -55 }}
          animate={{ opacity: [0, 1, 0.75, 1, 0], scale: isStrong ? [0.3, 1.8, 1.5, 1.7, 1.2] : [0.35, 1.5, 1.3], y: [-55, 0, -8, 0, -12] }}
          transition={{ duration: 0.85, ease: 'easeOut' }}
          style={{ transform: billboardTransform }}
          className="flex flex-col items-center justify-center pointer-events-none z-30"
        >
          <svg viewBox="0 0 32 32" className="w-16 h-16" style={{ imageRendering: 'pixelated' }}>
            <polygon points="19,1 7,16 14,16 11,31 25,13 17,13" fill="#facc15" stroke="#090d16" strokeWidth="1.2" />
            <polygon points="18,4 11,15 15,15 13,26 22,14 16,14" fill="#fef08a" />
            <rect x="6" y="7" width="2" height="2" fill="#38bdf8" />
            <rect x="25" y="21" width="2" height="2" fill="#ffffff" />
            <rect x="8" y="24" width="2" height="2" fill="#fde047" />
          </svg>
        </motion.div>
      </div>
    );
  }

  // 5. SISMO / TERRA
  if (k.includes('sismo') || k.includes('terra')) {
    return (
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none">
        {is3D ? (
          <div
            className="absolute w-24 h-24 rounded-full border-4 border-amber-500 bg-amber-900/40 animate-ping shadow-[0_0_24px_rgba(245,158,11,0.9)]"
            style={{ transform: 'translateZ(2px)' }}
          />
        ) : (
          <motion.div
            initial={{ opacity: 0.9, scale: 0.35 }}
            animate={{ opacity: [0.95, 0.7, 0], scale: [0.35, 1.55, 1.9] }}
            transition={{ duration: 0.75, ease: 'easeOut' }}
            className="absolute w-16 h-16 rounded-full border-4 border-amber-500/90 bg-amber-950/35"
          />
        )}
        <motion.div
          initial={{ opacity: 0, scale: 0.4, y: 30 }}
          animate={{ opacity: [0, 1, 1, 0], scale: [0.4, 1.8, 1.5], y: [30, -14, -22] }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          style={{ transform: billboardTransform }}
          className="flex flex-col items-center justify-center pointer-events-none z-30"
        >
          <svg viewBox="0 0 32 32" className="w-16 h-16" style={{ imageRendering: 'pixelated' }}>
            <polygon points="5,27 11,5 20,7 27,27" fill="#78350f" stroke="#090d16" strokeWidth="1.3" />
            <polygon points="8,25 12,8 18,11 16,25" fill="#b45309" />
            <polygon points="1,28 6,13 11,28" fill="#57534e" stroke="#090d16" strokeWidth="1" />
            <polygon points="21,28 26,11 31,28" fill="#57534e" stroke="#090d16" strokeWidth="1" />
            <polyline points="11,11 15,16 12,21 16,26" fill="none" stroke="#fbbf24" strokeWidth="2" />
            <polyline points="20,14 17,19 21,24" fill="none" stroke="#f59e0b" strokeWidth="1.5" />
            <rect x="3" y="6" width="2" height="2" fill="#fbbf24" />
            <rect x="26" y="5" width="2" height="2" fill="#fbbf24" />
            <rect x="15" y="2" width="2" height="2" fill="#fde047" />
          </svg>
          <span className="text-[10px] font-black text-amber-300 font-mono tracking-wider drop-shadow-[0_1px_4px_#000]">
            SISMO
          </span>
        </motion.div>
      </div>
    );
  }

  // 6. COMETA / METEORO NEGRO / APOCALIPSE / SINGULARIDADE
  if (k.includes('cometa') || k.includes('meteoro') || k.includes('apocalipse') || k.includes('singularidade') || k.includes('caotico')) {
    const isSplash = k.includes('splash');
    const label = k.includes('apocalipse') ? 'APOCALIPSE' : k.includes('meteoro') ? 'METEORO' : k.includes('singularidade') ? 'VAZIO' : isSplash ? 'ONDA ASTRAL' : 'COMETA';
    return (
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none">
        {is3D ? (
          <div
            className="absolute w-24 h-24 rounded-full border-2 border-purple-300 bg-purple-900/40 animate-spin shadow-[0_0_28px_rgba(168,85,247,0.95)]"
            style={{ transform: 'translateZ(2px)' }}
          />
        ) : (
          <motion.div
            initial={{ opacity: 0.9, scale: 0.3 }}
            animate={{ opacity: [0.9, 0.7, 0], scale: [0.3, 1.7, 2.1] }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="absolute w-16 h-16 rounded-full border-2 border-purple-400 bg-purple-900/35 shadow-[0_0_18px_rgba(192,132,252,0.85)]"
          />
        )}
        <motion.div
          initial={isSplash ? { opacity: 0, scale: 0.4 } : { opacity: 0, scale: 0.35, x: 44, y: -64 }}
          animate={isSplash ? { opacity: [0, 1, 0], scale: [0.4, 1.65, 1.85] } : { opacity: [0, 1, 1, 0], scale: [0.35, 1.85, 1.55], x: [44, 0, -6], y: [-64, 0, -8] }}
          transition={{ duration: isSplash ? 0.65 : 0.78, ease: 'easeInOut' }}
          style={{ transform: billboardTransform }}
          className="flex flex-col items-center justify-center pointer-events-none z-30"
        >
          <svg viewBox="0 0 32 32" className="w-16 h-16" style={{ imageRendering: 'pixelated' }}>
            <polygon points="30,2 14,12 20,18" fill="#a855f7" stroke="#090d16" strokeWidth="1" />
            <polygon points="27,4 15,13 19,17" fill="#fde047" />
            <polygon points="22,2 11,9 14,12" fill="#e879f9" />
            <circle cx="13" cy="19" r="8" fill="#581c87" stroke="#090d16" strokeWidth="1.2" />
            <circle cx="13" cy="19" r="5" fill="#c084fc" />
            <circle cx="12" cy="18" r="2.5" fill="#fef08a" />
            <rect x="4" y="10" width="2" height="2" fill="#facc15" />
            <rect x="22" y="25" width="2" height="2" fill="#e879f9" />
            <rect x="5" y="24" width="2" height="2" fill="#ffffff" />
          </svg>
          <span className="text-[10px] font-black text-purple-200 font-mono tracking-widest drop-shadow-[0_2px_4px_#000]">
            {label}
          </span>
        </motion.div>
      </div>
    );
  }

  // 7. LUZ SAGRADA / FADE / JULGAMENTO / DIVINA / AURA
  if (k.includes('fade') || k.includes('luz') || k.includes('julgamento') || k.includes('divina') || k.includes('aura') || k.includes('baluarte')) {
    return (
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none">
        {is3D && (
          <div
            className="absolute w-24 h-24 rounded-full border-4 border-yellow-200 bg-amber-300/30 animate-pulse shadow-[0_0_30px_rgba(254,240,138,1)]"
            style={{ transform: 'translateZ(2px)' }}
          />
        )}
        <motion.div
          initial={{ opacity: 0, scaleY: 0.25, y: -55 }}
          animate={{ opacity: [0, 1, 1, 0], scaleY: [0.25, 1.9, 1.7], y: [-55, -14, -28] }}
          transition={{ duration: 0.95, ease: 'easeOut' }}
          style={{ transform: billboardTransform }}
          className="flex flex-col items-center justify-center pointer-events-none z-30"
        >
          <div className="w-14 h-28 bg-gradient-to-b from-white via-yellow-200 to-amber-400 rounded-full shadow-[0_0_32px_rgba(255,255,255,1)] flex items-center justify-center border-2 border-yellow-100">
            <svg viewBox="0 0 24 24" className="w-10 h-10" style={{ imageRendering: 'pixelated' }}>
              <rect x="10" y="2" width="4" height="20" fill="#f59e0b" stroke="#090d16" strokeWidth="1" />
              <rect x="4" y="8" width="16" height="4" fill="#f59e0b" stroke="#090d16" strokeWidth="1" />
              <rect x="11" y="4" width="2" height="16" fill="#ffffff" />
              <rect x="6" y="9" width="12" height="2" fill="#ffffff" />
            </svg>
          </div>
        </motion.div>
      </div>
    );
  }

  // 8. BUFFS (Escudo, Furia, Pressa)
  if (k.includes('escudo') || k.includes('protetor')) {
    return (
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none">
        <motion.div
          initial={{ opacity: 0, scale: 0.4 }}
          animate={{ opacity: [0, 1, 1, 0], scale: [0.4, 1.4, 1.3] }}
          transition={{ duration: 0.85, ease: 'easeOut' }}
          style={{ transform: billboardTransform }}
          className="flex flex-col items-center justify-center pointer-events-none z-30"
        >
          <svg viewBox="0 0 32 32" className="w-14 h-14 drop-shadow-[0_0_16px_rgba(250,204,21,1)]" style={{ imageRendering: 'pixelated' }}>
            <path d="M6 4 L26 4 L26 16 C26 24 16 29 16 29 C16 29 6 24 6 16 Z" fill="#2563eb" stroke="#090d16" strokeWidth="1.5" />
            <path d="M10 7 L22 7 L22 15 C22 20 16 24 16 24 C16 24 10 20 10 15 Z" fill="#60a5fa" />
            <rect x="15" y="7" width="2" height="17" fill="#facc15" />
            <rect x="10" y="13" width="12" height="2" fill="#facc15" />
          </svg>
          <span className="text-[9px] font-black font-mono text-cyan-100 bg-sky-950 px-1.5 py-0.5 rounded border border-cyan-400 mt-0.5">
            ESCUDO 2T
          </span>
        </motion.div>
      </div>
    );
  }

  if (k.includes('furia') || k.includes('ki') || k.includes('punho') || k.includes('palma') || k.includes('soco') || k.includes('combo')) {
    const isBuff = k.includes('furia');
    return (
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none">
        <motion.div
          initial={{ opacity: 0, scale: 0.4, y: 15 }}
          animate={{ opacity: [0, 1, 1, 0], scale: [0.4, 1.55, 1.35], y: [15, -20, -34] }}
          transition={{ duration: 0.85, ease: 'easeOut' }}
          style={{ transform: billboardTransform }}
          className="flex flex-col items-center justify-center pointer-events-none z-30"
        >
          <svg viewBox="0 0 32 32" className="w-15 h-15 drop-shadow-[0_0_16px_rgba(239,68,68,1)]" style={{ imageRendering: 'pixelated' }}>
            <polygon points="16,1 20,10 30,10 22,16 26,27 16,21 6,27 10,16 2,10 12,10" fill="#ef4444" stroke="#090d16" strokeWidth="1.2" />
            <polygon points="16,5 19,12 26,12 20,16 22,23 16,19 10,23 12,16 6,12 13,12" fill="#facc15" />
            <circle cx="16" cy="15" r="3.5" fill="#ffffff" />
          </svg>
          {isBuff && (
            <span className="text-[9px] font-black font-mono text-red-200 bg-red-950 px-1.5 py-0.5 rounded border border-red-500 mt-0.5">
              +10 ATK
            </span>
          )}
        </motion.div>
      </div>
    );
  }

  if (k.includes('pressa') || k.includes('furacao') || k.includes('veloz')) {
    return (
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none">
        <motion.div
          initial={{ opacity: 0, scale: 0.4, y: 20 }}
          animate={{ opacity: [0, 1, 1, 0], scale: [0.4, 1.5, 1.3], y: [20, -24, -40] }}
          transition={{ duration: 0.85, ease: 'easeOut' }}
          style={{ transform: billboardTransform }}
          className="flex flex-col items-center justify-center pointer-events-none z-30"
        >
          <svg viewBox="0 0 32 32" className="w-14 h-14 drop-shadow-[0_0_14px_rgba(34,211,238,1)]" style={{ imageRendering: 'pixelated' }}>
            <path d="M4 10 H22 C26 10 26 5 21 5 C18 5 18 8 20 8" fill="none" stroke="#38bdf8" strokeWidth="3" strokeLinecap="square" />
            <path d="M2 16 H27 C30 16 30 21 25 21 C22 21 22 18 24 18" fill="none" stroke="#bae6fd" strokeWidth="3" strokeLinecap="square" />
            <path d="M7 22 H20" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="square" />
          </svg>
          {k.includes('pressa') && (
            <span className="text-[9px] font-black font-mono text-cyan-200 bg-cyan-950 px-1.5 py-0.5 rounded border border-cyan-400 mt-0.5">
              +VEL / MOV
            </span>
          )}
        </motion.div>
      </div>
    );
  }

  // 9. STATUS DEBUFFS (Lentidao, Sono, Veneno, Cegueira, Silencio, Desarmar)
  if (k.includes('lentidao')) {
    return (
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none">
        <motion.div
          initial={{ opacity: 0, scale: 0.4, y: -18 }}
          animate={{ opacity: [0, 1, 1, 0], scale: [0.4, 1.4, 1.3], y: [-18, 8, 16] }}
          transition={{ duration: 0.85, ease: 'easeOut' }}
          style={{ transform: billboardTransform }}
          className="flex flex-col items-center justify-center pointer-events-none z-30"
        >
          <svg viewBox="0 0 32 32" className="w-14 h-14 drop-shadow-[0_0_14px_rgba(59,130,246,1)]" style={{ imageRendering: 'pixelated' }}>
            <rect x="7" y="3" width="18" height="3" fill="#eab308" stroke="#090d16" strokeWidth="1" />
            <rect x="7" y="26" width="18" height="3" fill="#eab308" stroke="#090d16" strokeWidth="1" />
            <polygon points="9,6 23,6 16,16" fill="#38bdf8" stroke="#090d16" strokeWidth="1" />
            <polygon points="9,26 23,26 16,16" fill="#0284c7" stroke="#090d16" strokeWidth="1" />
            <polygon points="12,25 20,25 16,19" fill="#bae6fd" />
          </svg>
          <span className="text-[9px] font-black font-mono text-sky-200 bg-blue-950 px-1.5 py-0.5 rounded border border-blue-400 mt-0.5">
            LENTIDÃO
          </span>
        </motion.div>
      </div>
    );
  }

  if (k.includes('sono')) {
    return (
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none">
        <motion.div
          initial={{ opacity: 0, scale: 0.5, y: 10 }}
          animate={{ opacity: [0, 1, 1, 0], scale: [0.5, 1.45, 1.35], y: [10, -24, -38] }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          style={{ transform: billboardTransform }}
          className="flex flex-col items-center justify-center pointer-events-none z-30"
        >
          <svg viewBox="0 0 32 32" className="w-14 h-14 drop-shadow-[0_0_14px_rgba(129,140,248,1)]" style={{ imageRendering: 'pixelated' }}>
            <path d="M5 6 H14 L5 15 H14" fill="none" stroke="#c7d2fe" strokeWidth="3" strokeLinecap="square" />
            <path d="M16 14 H24 L16 22 H24" fill="none" stroke="#818cf8" strokeWidth="2.8" strokeLinecap="square" />
            <circle cx="24" cy="7" r="2.5" fill="#e0e7ff" />
          </svg>
          <span className="text-[9px] font-black font-mono text-indigo-200 bg-indigo-950 px-1.5 py-0.5 rounded border border-indigo-400 mt-0.5">
            ADORMECIDO
          </span>
        </motion.div>
      </div>
    );
  }

  if (k.includes('veneno') || k.includes('bio') || k.includes('poison')) {
    return (
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none">
        <motion.div
          initial={{ opacity: 0, scale: 0.4, y: 14 }}
          animate={{ opacity: [0, 1, 1, 0], scale: [0.4, 1.5, 1.35], y: [14, -20, -34] }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          style={{ transform: billboardTransform }}
          className="flex flex-col items-center justify-center pointer-events-none z-30"
        >
          <svg viewBox="0 0 32 32" className="w-14 h-14 drop-shadow-[0_0_16px_rgba(168,85,247,1)]" style={{ imageRendering: 'pixelated' }}>
            <circle cx="16" cy="14" r="9" fill="#a855f7" stroke="#090d16" strokeWidth="1.2" />
            <rect x="11" y="21" width="10" height="5" fill="#9333ea" stroke="#090d16" strokeWidth="1" />
            <rect x="11" y="12" width="3" height="3" fill="#090d16" />
            <rect x="18" y="12" width="3" height="3" fill="#090d16" />
            <circle cx="6" cy="19" r="2.5" fill="#4ade80" stroke="#090d16" strokeWidth="0.8" />
            <circle cx="26" cy="9" r="3" fill="#4ade80" stroke="#090d16" strokeWidth="0.8" />
          </svg>
          <span className="text-[9px] font-black font-mono text-purple-200 bg-purple-950 px-1.5 py-0.5 rounded border border-purple-400 mt-0.5">
            ENVENENADO
          </span>
        </motion.div>
      </div>
    );
  }

  if (k.includes('cegueira') || k.includes('blind')) {
    return (
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none">
        <motion.div
          initial={{ opacity: 0, scale: 0.4 }}
          animate={{ opacity: [0, 1, 1, 0], scale: [0.4, 1.55, 1.35] }}
          transition={{ duration: 0.85, ease: 'easeOut' }}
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

  if (k.includes('silencio') || k.includes('silence')) {
    return (
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none">
        <motion.div
          initial={{ opacity: 0, scale: 0.4 }}
          animate={{ opacity: [0, 1, 1, 0], scale: [0.4, 1.5, 1.3] }}
          transition={{ duration: 0.85, ease: 'easeOut' }}
          style={{ transform: billboardTransform }}
          className="flex flex-col items-center justify-center pointer-events-none z-30"
        >
          <svg viewBox="0 0 32 32" className="w-14 h-14 drop-shadow-[0_0_14px_rgba(245,158,11,1)]" style={{ imageRendering: 'pixelated' }}>
            <rect x="6" y="6" width="20" height="16" rx="3" fill="#eab308" stroke="#090d16" strokeWidth="1.3" />
            <polygon points="10,22 7,28 15,22" fill="#eab308" stroke="#090d16" strokeWidth="1" />
            <line x1="9" y1="19" x2="23" y2="9" stroke="#dc2626" strokeWidth="3.2" />
          </svg>
          <span className="text-[9px] font-black font-mono text-amber-200 bg-amber-950 px-1.5 py-0.5 rounded border border-amber-400 mt-0.5">
            SILÊNCIO
          </span>
        </motion.div>
      </div>
    );
  }

  if (k.includes('desarmar') || k.includes('break')) {
    return (
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none">
        <motion.div
          initial={{ opacity: 0, scale: 0.4 }}
          animate={{ opacity: [0, 1, 1, 0], scale: [0.4, 1.5, 1.3] }}
          transition={{ duration: 0.85, ease: 'easeOut' }}
          style={{ transform: billboardTransform }}
          className="flex flex-col items-center justify-center pointer-events-none z-30"
        >
          <svg viewBox="0 0 32 32" className="w-14 h-14 drop-shadow-[0_0_16px_rgba(249,115,22,1)]" style={{ imageRendering: 'pixelated' }}>
            <path d="M6 4 L26 4 L26 16 C26 24 16 29 16 29 C16 29 6 24 6 16 Z" fill="#ea580c" stroke="#090d16" strokeWidth="1.4" />
            <polyline points="16,4 13,12 19,17 14,27" fill="none" stroke="#ffffff" strokeWidth="2.5" />
          </svg>
          <span className="text-[9px] font-black font-mono text-orange-200 bg-orange-950 px-1.5 py-0.5 rounded border border-orange-400 mt-0.5">
            DESARMADO -8 DEF
          </span>
        </motion.div>
      </div>
    );
  }

  // 10. CURA / MILAGRE / REMEDIO / PRECE
  if (k.includes('cura') || k.includes('milagre') || k.includes('remedio') || k.includes('prece')) {
    return (
      <div className="relative w-full h-full flex items-center justify-center pointer-events-none">
        <motion.div
          initial={{ opacity: 0, scale: 0.5, y: 20 }}
          animate={{ opacity: [0, 1, 1, 0], scale: [0.5, 1.55, 1.35], y: [20, -24, -40] }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          style={{ transform: billboardTransform }}
          className="flex flex-col items-center justify-center pointer-events-none z-30"
        >
          <div className="w-14 h-14 rounded-full bg-emerald-400/30 border-2 border-emerald-300 shadow-[0_0_24px_rgba(52,211,153,1)] flex items-center justify-center">
            <svg viewBox="0 0 24 24" className="w-9 h-9" style={{ imageRendering: 'pixelated' }}>
              <rect x="9" y="3" width="6" height="18" fill="#4ade80" stroke="#090d16" strokeWidth="1" />
              <rect x="3" y="9" width="18" height="6" fill="#4ade80" stroke="#090d16" strokeWidth="1" />
              <rect x="10.5" y="5" width="3" height="14" fill="#dcfce7" />
              <rect x="5" y="10.5" width="14" height="3" fill="#dcfce7" />
            </svg>
          </div>
        </motion.div>
      </div>
    );
  }

  // 10B. TIROS / RAJADA DE SUBMETRALHADORA / CHUVA DAS SUBMETRALHADORAS
  if (k.includes('tiro') || k.includes('rajada') || k.includes('bala') || k.includes('submetralhadora')) {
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
          animate={{ opacity: [0, 1, 1, 0], scale: [0.4, 1.5, 1.2] }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          style={{ transform: billboardTransform }}
          className="flex flex-col items-center justify-center pointer-events-none z-30"
        >
          <svg viewBox="0 0 32 32" className="w-16 h-16 drop-shadow-[0_0_12px_rgba(56,189,248,0.95)]" style={{ imageRendering: 'pixelated' }}>
            <polygon points="8,4 12,11 20,7 15,14 25,16 15,19 19,27 12,21 6,25 9,17 2,13 9,12" fill="#facc15" stroke="#090d16" strokeWidth="1" />
            <polygon points="15,6 19,13 28,10 22,16 30,21 21,22 25,29 17,23 13,27 15,19 8,17 15,15" fill="#38bdf8" stroke="#090d16" strokeWidth="1" />
            <circle cx="13" cy="15" r="2.5" fill="#ffffff" />
            <circle cx="20" cy="18" r="2" fill="#fef08a" />
          </svg>
        </motion.div>
      </div>
    );
  }

  // 10C. SOBREVELOCIDADE (LIFYE)
  if (k.includes('sobrevelocidade') || k.includes('velocidade')) {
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
          transition={{ duration: 0.75, ease: 'easeOut' }}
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

  // 11. TECNICAS MARCIAIS / CORTES / SOMBRAS / ARCANO DEFAULT
  const isShadow = k.includes('sombrio') || k.includes('sombras') || k.includes('oculto') || k.includes('furtivo') || k.includes('shuriken');
  const primaryColor = isShadow ? '#c084fc' : k.includes('corte') || k.includes('golpe') ? '#fde047' : '#38bdf8';
  const secondaryColor = isShadow ? '#7e22ce' : k.includes('corte') || k.includes('golpe') ? '#f97316' : '#818cf8';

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
        animate={{ opacity: [0, 1, 1, 0], scale: [0.45, 1.65, 1.4], rotate: [-20, 12, 24] }}
        transition={{ duration: 0.75, ease: 'easeOut' }}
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
