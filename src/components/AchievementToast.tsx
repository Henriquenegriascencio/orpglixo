import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AchievementDefinition, AchievementIconKind } from '../utils/achievements';
import { useDeviceMode } from '../context/DeviceModeContext';
import { soundFX } from '../utils/audio';
import { useLanguage } from '../utils/languageSettings';
import { localizeAchievement } from '../i18n/translator';

export const AchievementPixelIcon: React.FC<{
  kind: AchievementIconKind;
  unlocked: boolean;
  size?: number;
}> = ({ kind, unlocked, size = 32 }) => {
  const dim = size;
  const muted = !unlocked;
  const primary = muted ? '#64748b' : '#facc15';
  const secondary = muted ? '#475569' : '#38bdf8';
  const accent = muted ? '#334155' : '#f8fafc';

  if (muted && kind !== 'platinum') {
    // Clean locked padlock SVG for locked items
    return (
      <svg width={dim} height={dim} viewBox="0 0 24 24" fill="none" className="shrink-0">
        <rect x="3" y="3" width="18" height="18" rx="3" fill="#0f172a" stroke="#475569" strokeWidth="1.5" />
        <path d="M8.5 11V8.5C8.5 6.57 10.07 5 12 5C13.93 5 15.5 6.57 15.5 8.5V11" stroke="#94a3b8" strokeWidth="1.8" />
        <rect x="7" y="11" width="10" height="7" rx="1.2" fill="#334155" stroke="#94a3b8" strokeWidth="1.4" />
        <circle cx="12" cy="14.5" r="1.1" fill="#e2e8f0" />
      </svg>
    );
  }

  switch (kind) {
    case 'platinum':
      return (
        <svg width={dim} height={dim} viewBox="0 0 24 24" fill="none" className="shrink-0 drop-shadow-[0_0_6px_rgba(56,189,248,0.65)]">
          <path d="M6 4H18V10C18 13.31 15.31 16 12 16C8.69 16 6 13.31 6 10V4Z" fill={unlocked ? '#38bdf8' : '#334155'} stroke="#e2e8f0" strokeWidth="1.5" />
          <path d="M6 6H3.5V9C3.5 10.66 4.6 11.8 6 12" stroke={unlocked ? '#bae6fd' : '#64748b'} strokeWidth="1.5" />
          <path d="M18 6H20.5V9C20.5 10.66 19.4 11.8 18 12" stroke={unlocked ? '#bae6fd' : '#64748b'} strokeWidth="1.5" />
          <path d="M12 16V19.5M8.5 20H15.5" stroke="#facc15" strokeWidth="1.8" />
          <path d="M12 6.5L13.1 8.8L15.6 9.1L13.8 10.8L14.2 13.3L12 12.1L9.8 13.3L10.2 10.8L8.4 9.1L10.9 8.8L12 6.5Z" fill="#fef08a" />
        </svg>
      );
    case 'sword':
    case 'arsenal':
      return (
        <svg width={dim} height={dim} viewBox="0 0 24 24" fill="none" className="shrink-0">
          <path d="M18.5 3.5L20.5 5.5L11 15L9 13L18.5 3.5Z" fill={accent} stroke="#0f172a" strokeWidth="1.2" />
          <path d="M6.5 11.5L12.5 17.5" stroke={primary} strokeWidth="2.2" />
          <path d="M8.5 15.5L5 19" stroke={primary} strokeWidth="2.4" />
          <circle cx="4.5" cy="19.5" r="1.5" fill={secondary} />
        </svg>
      );
    case 'escape':
      return (
        <svg width={dim} height={dim} viewBox="0 0 24 24" fill="none" className="shrink-0">
          <path d="M5 17L10 12L14 14L19 7" stroke={secondary} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M15 7H19V11" stroke={primary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M4 8H10M3 12H7" stroke={accent} strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'guard':
      return (
        <svg width={dim} height={dim} viewBox="0 0 24 24" fill="none" className="shrink-0">
          <path d="M12 3L19 6V12C19 16.5 15.9 20.1 12 21.5C8.1 20.1 5 16.5 5 12V6L12 3Z" fill="#1e3a8a" stroke={primary} strokeWidth="1.6" />
          <path d="M12 7V16M8.5 10.5H15.5" stroke={accent} strokeWidth="1.8" />
        </svg>
      );
    case 'gargoyle':
    case 'chaos':
      return (
        <svg width={dim} height={dim} viewBox="0 0 24 24" fill="none" className="shrink-0">
          <path d="M4 8L8 12L12 5L16 12L20 8L18 17H6L4 8Z" fill={kind === 'chaos' ? '#9333ea' : '#64748b'} stroke={primary} strokeWidth="1.5" />
          <circle cx="9.5" cy="13" r="1.3" fill="#ef4444" />
          <circle cx="14.5" cy="13" r="1.3" fill="#ef4444" />
        </svg>
      );
    case 'crystal_evo':
      return (
        <svg width={dim} height={dim} viewBox="0 0 24 24" fill="none" className="shrink-0">
          <polygon points="12,3 18,10 12,21 6,10" fill={secondary} stroke={accent} strokeWidth="1.5" />
          <polygon points="12,3 12,21 6,10" fill="#bae6fd" opacity="0.55" />
          <circle cx="12" cy="10" r="2" fill="#fef08a" />
        </svg>
      );
    case 'bag':
      return (
        <svg width={dim} height={dim} viewBox="0 0 24 24" fill="none" className="shrink-0">
          <path d="M8 8C8 5.8 9.8 4 12 4C14.2 4 16 5.8 16 8" stroke={primary} strokeWidth="1.8" />
          <rect x="5" y="8" width="14" height="12" rx="2" fill="#0f766e" stroke={accent} strokeWidth="1.5" />
          <circle cx="12" cy="14" r="2" fill={primary} />
        </svg>
      );
    case 'bomb':
      return (
        <svg width={dim} height={dim} viewBox="0 0 24 24" fill="none" className="shrink-0">
          <circle cx="11" cy="14" r="6.5" fill="#1e293b" stroke={accent} strokeWidth="1.5" />
          <path d="M15 9L17.5 6.5" stroke={primary} strokeWidth="1.8" />
          <path d="M18 4L19 5.5L20.5 5L19.5 6.5L20.5 8L18.5 7.5L17.5 8.5" stroke="#f97316" strokeWidth="1.4" />
          <circle cx="9" cy="12" r="1.4" fill="#94a3b8" />
        </svg>
      );
    case 'earth':
      return (
        <svg width={dim} height={dim} viewBox="0 0 24 24" fill="none" className="shrink-0">
          <polygon points="12,3 19,10 15,20 9,20 5,10" fill="#15803d" stroke="#86efac" strokeWidth="1.5" />
          <path d="M9 10L12 14L15 10" stroke="#dcfce7" strokeWidth="1.5" />
        </svg>
      );
    case 'fire':
      return (
        <svg width={dim} height={dim} viewBox="0 0 24 24" fill="none" className="shrink-0">
          <path d="M12 3C15 7 18 9.5 18 14C18 17.5 15.3 20 12 20C8.7 20 6 17.5 6 14C6 10.8 8.2 8.7 9.5 7C9.7 9.2 10.8 10 12 9C11.8 6.8 12 4.5 12 3Z" fill="#ef4444" stroke="#fde047" strokeWidth="1.4" />
        </svg>
      );
    case 'water':
      return (
        <svg width={dim} height={dim} viewBox="0 0 24 24" fill="none" className="shrink-0">
          <path d="M12 3C12 3 6.5 10 6.5 14.5C6.5 17.8 9 20.5 12 20.5C15 20.5 17.5 17.8 17.5 14.5C17.5 10 12 3 12 3Z" fill="#0284c7" stroke="#bae6fd" strokeWidth="1.5" />
        </svg>
      );
    case 'wind':
      return (
        <svg width={dim} height={dim} viewBox="0 0 24 24" fill="none" className="shrink-0">
          <path d="M4 9H15C16.7 9 18 7.7 18 6C18 4.6 16.9 3.5 15.5 3.5" stroke="#fde047" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M3 13H18.5C20 13 21 14 21 15.5C21 17 20 18 18.5 18" stroke="#fef08a" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M6 17H13" stroke="#bae6fd" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'tome':
    case 'book':
      return (
        <svg width={dim} height={dim} viewBox="0 0 24 24" fill="none" className="shrink-0">
          <rect x="5" y="4" width="14" height="16" rx="1.5" fill={kind === 'book' ? '#1d4ed8' : '#7c3aed'} stroke={accent} strokeWidth="1.5" />
          <path d="M8.5 4V20" stroke={primary} strokeWidth="1.6" />
          <path d="M11.5 9H16M11.5 12.5H16" stroke={accent} strokeWidth="1.5" />
        </svg>
      );
    case 'crown':
      return (
        <svg width={dim} height={dim} viewBox="0 0 24 24" fill="none" className="shrink-0">
          <path d="M4 17L5.5 7L10 12L12 5L14 12L18.5 7L20 17H4Z" fill={primary} stroke="#fef9c3" strokeWidth="1.4" />
          <rect x="4" y="17" width="16" height="3" fill="#ca8a04" stroke="#fef9c3" strokeWidth="1" />
        </svg>
      );
    case 'hourglass':
      return (
        <svg width={dim} height={dim} viewBox="0 0 24 24" fill="none" className="shrink-0">
          <path d="M7 4H17M7 20H17" stroke={primary} strokeWidth="2" />
          <path d="M8 4V8L12 12L16 8V4M8 20V16L12 12L16 16V20" stroke={accent} strokeWidth="1.5" fill="#1e293b" />
          <polygon points="9.5,18.5 14.5,18.5 12,15" fill={primary} />
        </svg>
      );
    case 'rift':
      return (
        <svg width={dim} height={dim} viewBox="0 0 24 24" fill="none" className="shrink-0">
          <ellipse cx="12" cy="12" rx="6" ry="9" fill="#4c1d95" stroke="#c084fc" strokeWidth="1.6" />
          <ellipse cx="12" cy="12" rx="2.5" ry="5.5" fill="#f5d0fe" />
        </svg>
      );
    case 'lifye':
    case 'heroes':
      return (
        <svg width={dim} height={dim} viewBox="0 0 24 24" fill="none" className="shrink-0">
          <circle cx="12" cy="8" r="3.5" fill={kind === 'lifye' ? '#38bdf8' : primary} stroke={accent} strokeWidth="1.4" />
          <path d="M6 19C6 15.5 8.7 13.5 12 13.5C15.3 13.5 18 15.5 18 19" fill={kind === 'lifye' ? '#0284c7' : '#4338ca'} stroke={accent} strokeWidth="1.4" />
        </svg>
      );
    case 'lightning':
      return (
        <svg width={dim} height={dim} viewBox="0 0 24 24" fill="none" className="shrink-0">
          <polygon points="13,3 5,13 11,13 9,21 19,10 13,10" fill={primary} stroke="#fef9c3" strokeWidth="1.4" />
        </svg>
      );
    default:
      return null;
  }
};

interface AchievementToastProps {
  queue: AchievementDefinition[];
  onConsumeCurrent: () => void;
}

export const AchievementToast: React.FC<AchievementToastProps> = ({
  queue,
  onConsumeCurrent,
}) => {
  const { isMobile } = useDeviceMode();
  const [language] = useLanguage();
  const en = language === 'en';
  const rawCurrent = queue[0] || null;
  const current = rawCurrent ? localizeAchievement(rawCurrent, language) : null;
  const onConsumeCurrentRef = useRef(onConsumeCurrent);
  onConsumeCurrentRef.current = onConsumeCurrent;

  useEffect(() => {
    if (!current) return;
    soundFX.playAchievement();
    const timer = window.setTimeout(() => {
      onConsumeCurrentRef.current();
    }, current.isPlatinum ? 4600 : 3400);
    return () => window.clearTimeout(timer);
  }, [current?.id]);

  return (
    <div className={`pointer-events-none fixed z-[150] flex flex-col items-start ${
      isMobile ? 'top-[62px] left-2 right-2' : 'top-3 left-3'
    }`}>
      <AnimatePresence mode="wait">
        {current && (
          <motion.div
            key={current.id}
            initial={{ opacity: 0, x: isMobile ? -28 : -44, y: 0, scale: 0.94 }}
            animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: isMobile ? -28 : -44, y: 0, scale: 0.94 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className={`pointer-events-none rounded-lg border-[3px] shadow-[inset_0_0_0_2px_#09090b,0_10px_28px_rgba(0,0,0,0.92)] font-mono flex items-center ${
              current.isPlatinum
                ? 'border-[#94a3b8]'
                : 'border-[#52525b]'
            } ${isMobile ? 'w-full max-w-[380px] px-3 py-2 gap-2.5' : 'w-[440px] px-4 py-3 gap-3.5'}`}
            style={{
              background: current.isPlatinum
                ? 'linear-gradient(to bottom, #272930 0%, #17181d 48%, #0b0c0f 100%)'
                : 'linear-gradient(to bottom, #242529 0%, #16171a 48%, #0b0b0d 100%)',
            }}
          >
            <div className={`p-1.5 sm:p-2 rounded border shrink-0 ${current.isPlatinum ? 'bg-[#101217] border-cyan-300/70' : 'bg-[#111215] border-[#52525b]'}`}>
              <AchievementPixelIcon kind={current.icon} unlocked size={isMobile ? 30 : 40} />
            </div>

            <div className="min-w-0 flex-1">
              <div className={`font-black uppercase tracking-wider drop-shadow-[1px_1px_0_#000] ${
                current.isPlatinum ? 'text-cyan-200' : 'text-yellow-300'
              } ${isMobile ? 'text-[18px] leading-[16px]' : 'text-base leading-none'}`}>
                {current.isPlatinum
                  ? (en ? 'PLATINUM UNLOCKED' : 'PLATINA CONQUISTADA')
                  : (en ? 'TROPHY UNLOCKED' : 'CONQUISTA DESBLOQUEADA')}
              </div>
              <div className={`text-white font-black uppercase tracking-wide line-clamp-2 drop-shadow-[1px_1px_0_#000] mt-0.5 ${
                isMobile ? 'text-[21px] leading-[20px]' : 'text-xl leading-tight'
              }`}>
                {current.title}
              </div>
              <div className={`text-zinc-200 line-clamp-2 drop-shadow-[1px_1px_0_#000] mt-0.5 ${
                isMobile ? 'text-[18px] leading-[18px]' : 'text-base leading-snug'
              }`}>
                {current.description}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
