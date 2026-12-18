import React, { useMemo } from 'react';
import { HeroClass, EnemyType, NPCSpriteType } from '../types';
import { getHeroPortraitUrl, getNpcPortraitUrl, getEnemyPortraitUrl } from '../utils/pixelPortraits';
import { normKey } from '../utils/textFormat';

const PROMOTED_CLASSES = new Set<string>([
  'Cavaleiro',
  'Ninja',
  'Mestre',
  'Mago Branco Superior',
  'Mago Negro Superior',
  'Mago Vermelho Superior',
  'Lifye Despertada',
]);

export interface HeroPortraitProps {
  heroClass?: HeroClass;
  emoji?: string;
  name?: string;
  className?: string;
  hideBadge?: boolean;
}

export const HeroPortrait: React.FC<HeroPortraitProps> = ({
  heroClass = 'Cavalheiro',
  emoji = '',
  name = '',
  className = '',
  hideBadge = false,
}) => {
  const pixelPortraitUrl = useMemo(() => getHeroPortraitUrl(heroClass), [heroClass]);
  const isPromoted = PROMOTED_CLASSES.has(heroClass);

  // Fallback high-detail SVG bust portrait if canvas generation is unavailable
  const renderClassArt = () => {
    switch (heroClass) {
      case 'Guerreiro':
      case 'Cavalheiro':
        // Guerreiro: Tanque com armadura pesada de aco e ombreiras robustas
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#0f172a" />
            <path d="M 18 16 Q 10 32 14 50 Q 22 54 26 44" fill="#991b1b" />
            <path d="M 20 18 Q 14 30 18 48" fill="#dc2626" />
            <path d="M 6 64 L 6 50 Q 18 40 34 44 L 58 50 L 58 64 Z" fill="#334155" />
            <path d="M 12 48 Q 24 42 40 45 L 44 64 L 20 64 Z" fill="#475569" />
            <path d="M 24 44 Q 32 48 40 44 L 42 50 Q 32 54 22 50 Z" fill="#94a3b8" />
            <path d="M 28 34 L 28 44 L 38 44 L 38 34 Z" fill="#fbcfe8" />
            <path d="M 22 18 Q 20 34 26 38 Q 36 42 42 36 Q 46 28 42 18 Q 34 14 22 18 Z" fill="#fed7aa" />
            <path d="M 38 24 L 43 25 L 39 27" stroke="#7c2d12" strokeWidth="1.5" fill="none" />
            <path d="M 34 22 Q 38 21 40 23" stroke="#451a03" strokeWidth="1.5" fill="none" />
            <circle cx="37" cy="24" r="1.5" fill="#0284c7" />
            <path d="M 36 32 Q 40 33 42 31" stroke="#9a3412" strokeWidth="1.5" fill="none" />
            <path d="M 24 10 Q 34 6 44 12 Q 34 14 28 18 Q 22 14 24 10 Z" fill="#b91c1c" />
            <path d="M 22 16 Q 30 14 36 20 Q 28 20 22 16 Z" fill="#ef4444" />
          </svg>
        );

      case 'Cavaleiro':
        // Cavaleiro (Guerreiro Promovido): Armadura real prateada com elmo e guarnicao de ouro
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#020617" />
            <path d="M 6 64 L 6 48 Q 18 38 34 42 L 58 48 L 58 64 Z" fill="#1e3a8a" />
            <path d="M 10 46 Q 24 40 42 43 L 46 64 L 18 64 Z" fill="#2563eb" />
            <path d="M 22 42 Q 32 46 42 42 L 44 48 Q 32 52 20 48 Z" fill="#facc15" />
            <path d="M 18 20 Q 16 38 24 42 Q 36 44 42 38 Q 46 28 44 18 Q 34 12 20 18 Z" fill="#cbd5e1" />
            <path d="M 24 8 Q 32 2 40 8 L 44 24 Q 32 18 20 24 Z" fill="#64748b" />
            <path d="M 28 4 Q 32 0 36 4 L 38 12 L 26 12 Z" fill="#eab308" />
            <path d="M 26 22 L 38 22 L 36 26 L 28 26 Z" fill="#0f172a" />
            <circle cx="29" cy="24" r="1.5" fill="#38bdf8" />
            <circle cx="35" cy="24" r="1.5" fill="#38bdf8" />
          </svg>
        );

      case 'Ladrao':
        // Ladrao: Capuz agil de ladino verde/cinza com adaga e olhar perspicaz
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#064e3b" />
            <path d="M 6 64 L 10 50 Q 32 44 54 50 L 58 64 Z" fill="#065f46" />
            <path d="M 16 52 Q 32 46 48 52 L 52 64 L 12 64 Z" fill="#047857" />
            <path d="M 16 38 Q 12 14 32 8 Q 52 14 48 38 Q 32 44 16 38 Z" fill="#0284c7" />
            <path d="M 20 18 Q 32 12 44 18 L 44 24 Q 32 20 20 24 Z" fill="#0369a1" />
            <path d="M 22 20 Q 20 34 26 38 Q 34 42 38 38 Q 44 32 42 20 Z" fill="#ffedd5" />
            <path d="M 26 25 Q 29 23 32 25" stroke="#0369a1" strokeWidth="1.5" fill="none" />
            <circle cx="29" cy="26" r="1.5" fill="#38bdf8" />
            <path d="M 34 25 Q 37 23 40 25" stroke="#0369a1" strokeWidth="1.5" fill="none" />
            <circle cx="37" cy="26" r="1.5" fill="#38bdf8" />
            <path d="M 32 30 L 34 32 L 31 33" stroke="#9a3412" strokeWidth="1" fill="none" />
            <path d="M 28 35 Q 33 37 38 34" stroke="#78350f" strokeWidth="1.5" fill="none" />
          </svg>
        );

      case 'Ninja':
      case 'Arqueiro':
        // Ninja (Ladrao Promovido): Mascara ninja oriental com faixa vermelha e olhos afiados
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#18181b" />
            <path d="M 6 64 L 12 48 Q 32 42 52 48 L 58 64 Z" fill="#27272a" />
            <path d="M 18 48 Q 32 44 46 48 L 50 64 L 14 64 Z" fill="#3f3f46" />
            <path d="M 16 38 Q 12 12 32 8 Q 52 12 48 38 Q 32 42 16 38 Z" fill="#18181b" />
            <path d="M 18 16 Q 32 12 46 16 L 46 22 Q 32 18 18 22 Z" fill="#dc2626" />
            <path d="M 44 18 L 56 24 L 54 28 L 44 20 Z" fill="#b91c1c" />
            <rect x="22" y="22" width="20" height="8" fill="#fed7aa" />
            <circle cx="27" cy="26" r="1.5" fill="#ef4444" />
            <circle cx="37" cy="26" r="1.5" fill="#ef4444" />
            <path d="M 18 30 Q 32 28 46 30 L 44 42 Q 32 46 20 42 Z" fill="#27272a" />
          </svg>
        );

      case 'Monge':
      case 'Lutador':
        // Monge: Artista marcial desarmado com faixa na testa e peito aberto
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#451a03" />
            <path d="M 6 64 L 12 48 Q 32 42 52 48 L 58 64 Z" fill="#b45309" />
            <path d="M 22 48 Q 32 44 42 48 L 38 64 L 26 64 Z" fill="#fed7aa" />
            <path d="M 18 20 Q 14 8 26 6 Q 38 4 48 10 Q 52 24 48 30" fill="#78350f" />
            <path d="M 18 18 Q 32 14 46 18 L 46 22 Q 32 18 18 22 Z" fill="#f59e0b" />
            <path d="M 44 20 L 56 26 L 54 30 L 44 22 Z" fill="#d97706" />
            <path d="M 22 22 Q 20 36 26 42 Q 34 44 38 40 Q 44 34 42 22 Z" fill="#fdba74" />
            <path d="M 24 24 L 30 25" stroke="#18181b" strokeWidth="2" />
            <path d="M 34 25 L 40 24" stroke="#18181b" strokeWidth="2" />
            <circle cx="28" cy="27" r="1.5" fill="#18181b" />
            <circle cx="36" cy="27" r="1.5" fill="#18181b" />
            <path d="M 30 36 Q 34 38 38 36" stroke="#78350f" strokeWidth="1.5" fill="none" />
          </svg>
        );

      case 'Mestre':
        // Mestre (Monge Promovido): Grande mestre de artes marciais lendario com postura imponente
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#7f1d1d" />
            <path d="M 6 64 L 12 48 Q 32 42 52 48 L 58 64 Z" fill="#991b1b" />
            <path d="M 22 48 Q 32 44 42 48 L 38 64 L 26 64 Z" fill="#fef08a" />
            <path d="M 16 18 Q 12 4 28 2 Q 44 2 48 10 Q 52 24 48 30" fill="#ffffff" />
            <path d="M 18 16 Q 32 12 46 16 L 46 20 Q 32 16 18 20 Z" fill="#fbbf24" />
            <path d="M 22 20 Q 20 36 26 42 Q 34 44 38 40 Q 44 34 42 20 Z" fill="#fdba74" />
            <path d="M 26 34 Q 32 30 38 34 Q 38 44 32 46 Q 26 44 26 34 Z" fill="#ffffff" />
            <path d="M 24 22 L 30 23" stroke="#451a03" strokeWidth="2" />
            <path d="M 34 23 L 40 22" stroke="#451a03" strokeWidth="2" />
            <circle cx="28" cy="25" r="1.5" fill="#eab308" />
            <circle cx="36" cy="25" r="1.5" fill="#eab308" />
          </svg>
        );

      case 'Mago Branco':
        // Mago Branco: Manto branco puro com triangulos vermelhos caracteristicos
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#0f172a" />
            <circle cx="32" cy="32" r="28" fill="#38bdf8" opacity="0.25" />
            <path d="M 4 64 L 10 48 Q 32 40 54 48 L 60 64 Z" fill="#f8fafc" />
            <path d="M 18 48 Q 32 44 46 48 L 50 64 L 14 64 Z" fill="#e2e8f0" />
            {/* Triangulos vermelhos de Mago Branco */}
            <polygon points="12,50 16,56 20,50" fill="#dc2626" />
            <polygon points="24,48 28,54 32,48" fill="#dc2626" />
            <polygon points="36,48 40,54 44,48" fill="#dc2626" />
            <polygon points="48,50 52,56 56,50" fill="#dc2626" />
            <path d="M 14 42 Q 10 16 32 8 Q 54 16 50 42 Q 32 46 14 42 Z" fill="#ffffff" />
            <path d="M 18 40 Q 14 22 32 14 Q 50 22 46 40 Q 32 44 18 40 Z" fill="#cbd5e1" />
            <ellipse cx="32" cy="30" rx="10" ry="10" fill="#fed7aa" />
            <circle cx="28" cy="28" r="1.5" fill="#0284c7" />
            <circle cx="36" cy="28" r="1.5" fill="#0284c7" />
            <path d="M 30 35 Q 32 37 34 35" stroke="#be123c" strokeWidth="1.5" fill="none" />
          </svg>
        );

      case 'Mago Branco Superior':
        // Mago Branco Superior: Vestes divinas com tiara sagrada e aura curativa resplandecente
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#1e1b4b" />
            <circle cx="32" cy="32" r="30" fill="#fef08a" opacity="0.3" />
            <path d="M 4 64 L 8 46 Q 32 38 56 46 L 60 64 Z" fill="#ffffff" />
            <path d="M 16 46 Q 32 42 48 46 L 52 64 L 12 64 Z" fill="#f1f5f9" />
            <polygon points="10,48 15,55 20,48" fill="#b91c1c" />
            <polygon points="22,46 27,53 32,46" fill="#b91c1c" />
            <polygon points="34,46 39,53 44,46" fill="#b91c1c" />
            <polygon points="46,48 51,55 56,48" fill="#b91c1c" />
            <path d="M 12 40 Q 8 12 32 6 Q 56 12 52 40 Q 32 44 12 40 Z" fill="#ffffff" />
            <path d="M 22 10 Q 32 4 42 10 L 44 16 Q 32 12 20 16 Z" fill="#facc15" />
            <circle cx="32" cy="11" r="2.5" fill="#38bdf8" />
            <ellipse cx="32" cy="28" rx="11" ry="11" fill="#fed7aa" />
            <circle cx="28" cy="27" r="1.5" fill="#38bdf8" />
            <circle cx="36" cy="27" r="1.5" fill="#38bdf8" />
            <path d="M 30 33 Q 32 35 34 33" stroke="#be123c" strokeWidth="1.5" fill="none" />
          </svg>
        );

      case 'Mago Negro':
      case 'Mago':
        // Mago Negro: Chapeu pontudo classico azul/amarelo com rosto na sombra e olhos amarelos brilhantes
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#020617" />
            <circle cx="32" cy="32" r="28" fill="#4338ca" opacity="0.3" />
            <path d="M 4 64 L 10 48 Q 32 40 54 48 L 60 64 Z" fill="#1e3a8a" />
            <path d="M 18 48 Q 32 44 46 48 L 50 64 L 14 64 Z" fill="#2563eb" />
            {/* Chapeu pontudo de Mago Negro */}
            <path d="M 6 36 Q 32 26 58 36 L 50 32 L 36 4 L 32 2 L 28 4 L 14 32 Z" fill="#d97706" />
            <path d="M 10 36 Q 32 30 54 36 L 46 33 L 34 8 L 30 8 L 18 33 Z" fill="#f59e0b" />
            <ellipse cx="32" cy="38" rx="14" ry="10" fill="#020617" />
            <ellipse cx="27" cy="37" rx="3.5" ry="2" fill="#fef08a" />
            <circle cx="27" cy="37" r="1" fill="#ffffff" />
            <ellipse cx="37" cy="37" rx="3.5" ry="2" fill="#fef08a" />
            <circle cx="37" cy="37" r="1" fill="#ffffff" />
          </svg>
        );

      case 'Mago Negro Superior':
        // Mago Negro Superior: Mago Negro supremo com runas arcanas roxas e olhos incandescentes
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#3b0764" />
            <circle cx="32" cy="32" r="30" fill="#9333ea" opacity="0.4" />
            <path d="M 4 64 L 10 46 Q 32 38 54 46 L 60 64 Z" fill="#581c87" />
            <path d="M 18 46 Q 32 42 46 46 L 50 64 L 14 64 Z" fill="#6b21a8" />
            <path d="M 6 34 Q 32 24 58 34 L 50 30 L 36 2 L 32 0 L 28 2 L 14 30 Z" fill="#3b0764" />
            <path d="M 10 34 Q 32 28 54 34 L 46 31 L 34 6 L 30 6 L 18 31 Z" fill="#4c1d95" />
            <path d="M 28 12 L 32 8 L 36 12" stroke="#c084fc" strokeWidth="2" fill="none" />
            <ellipse cx="32" cy="36" rx="14" ry="10" fill="#020617" />
            <ellipse cx="26" cy="35" rx="4" ry="2.5" fill="#f43f5e" />
            <circle cx="26" cy="35" r="1.5" fill="#fef08a" />
            <ellipse cx="38" cy="35" rx="4" ry="2.5" fill="#f43f5e" />
            <circle cx="38" cy="35" r="1.5" fill="#fef08a" />
          </svg>
        );

      case 'Mago Vermelho':
        // Mago Vermelho: Chapeu vermelho elegante com pena branca e capa estilosa
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#450a0a" />
            <path d="M 4 64 L 10 48 Q 32 42 54 48 L 60 64 Z" fill="#991b1b" />
            <path d="M 18 48 Q 32 44 46 48 L 50 64 L 14 64 Z" fill="#b91c1c" />
            <path d="M 40 28 Q 54 12 58 8 Q 52 20 44 32 Z" fill="#ffffff" />
            <path d="M 10 34 Q 32 24 54 34 L 48 26 L 34 8 L 30 8 L 16 26 Z" fill="#b91c1c" />
            <path d="M 14 32 Q 32 26 50 32 L 46 28 L 34 12 L 30 12 L 18 28 Z" fill="#dc2626" />
            <path d="M 22 22 Q 20 36 26 40 Q 34 44 38 40 Q 44 34 42 22 Z" fill="#fed7aa" />
            <path d="M 26 26 Q 29 24 32 26" stroke="#451a03" strokeWidth="1.5" fill="none" />
            <circle cx="29" cy="27" r="1.5" fill="#1e3a8a" />
            <path d="M 34 26 Q 37 24 40 26" stroke="#451a03" strokeWidth="1.5" fill="none" />
            <circle cx="37" cy="27" r="1.5" fill="#1e3a8a" />
            <path d="M 32 34 Q 36 36 39 34" stroke="#7f1d1d" strokeWidth="1.5" fill="none" />
          </svg>
        );

      case 'Lifye':
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#090d16" />
            <path d="M 10 64 L 14 26 Q 32 16 50 26 L 54 64 Z" fill="#cbd5e1" />
            <path d="M 8 64 L 12 46 Q 32 40 52 46 L 56 64 Z" fill="#090d16" />
            <path d="M 18 46 L 26 60 L 38 60 L 46 46 Q 32 42 18 46 Z" fill="#f8fafc" />
            <rect x="24" y="40" width="16" height="5" fill="#090d16" />
            <rect x="30" y="40" width="4" height="5" fill="#94a3b8" />
            <ellipse cx="32" cy="27" rx="11" ry="12" fill="#fde2d2" />
            <circle cx="27" cy="27" r="2" fill="#facc15" />
            <circle cx="37" cy="27" r="2" fill="#facc15" />
            <path d="M 16 28 Q 14 10 32 6 Q 50 10 48 28 Q 38 14 22 24 Z" fill="#e2e8f0" />
            <rect x="17" y="13" width="3" height="6" fill="#090d16" />
            <rect x="17" y="18" width="3" height="2" fill="#facc15" />
            <rect x="44" y="13" width="3" height="6" fill="#090d16" />
            <rect x="44" y="18" width="3" height="2" fill="#facc15" />
          </svg>
        );

      case 'Mago Vermelho Superior':
      case 'Alquimista':
      case 'Inventor':
      default:
        // Mago Vermelho Superior: Traje nobre escarlate com detalhes de ouro e pena dourada
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#581c87" />
            <path d="M 4 64 L 10 46 Q 32 40 54 46 L 60 64 Z" fill="#7f1d1d" />
            <path d="M 18 46 Q 32 42 46 46 L 50 64 L 14 64 Z" fill="#991b1b" />
            <path d="M 24 44 Q 32 48 40 44 L 42 50 Q 32 54 22 50 Z" fill="#facc15" />
            <path d="M 42 26 Q 56 8 62 4 Q 54 18 46 30 Z" fill="#fef08a" />
            <path d="M 8 32 Q 32 22 56 32 L 48 24 L 34 6 L 30 6 L 16 24 Z" fill="#991b1b" />
            <path d="M 12 30 Q 32 24 52 30 L 46 26 L 34 10 L 30 10 L 18 26 Z" fill="#dc2626" />
            <path d="M 22 20 Q 20 36 26 40 Q 34 44 38 40 Q 44 34 42 20 Z" fill="#fed7aa" />
            <circle cx="29" cy="26" r="1.5" fill="#facc15" />
            <circle cx="37" cy="26" r="1.5" fill="#facc15" />
            <path d="M 32 33 Q 36 35 39 33" stroke="#7f1d1d" strokeWidth="1.5" fill="none" />
          </svg>
        );
    }
  };

  const hasSize = className && (className.includes('w-') || className.includes('size-'));
  const sizeClass = hasSize ? '' : 'w-16 h-16 md:w-20 md:h-20';
  const frameBorder = heroClass === 'Lifye' ? 'border-[#60a5fa]' : isPromoted ? 'border-[#fbbf24]' : 'border-[#d1d5db]';

  return (
    <div
      className={`relative shrink-0 rounded-lg overflow-hidden border-[2px] ${frameBorder} shadow-[inset_0_0_0_1px_#000,0_2px_6px_rgba(0,0,0,0.85)] bg-[#020617] ${sizeClass} ${className}`}
    >
      {pixelPortraitUrl ? (
        <img
          src={pixelPortraitUrl}
          alt={name || heroClass}
          draggable={false}
          className="w-full h-full object-cover select-none"
          style={{ imageRendering: 'pixelated' }}
        />
      ) : (
        renderClassArt()
      )}
      {isPromoted && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 shadow-[inset_0_0_8px_rgba(250,204,21,0.35)]"
        />
      )}
      {/* Mini class badge */}
      {!hideBadge && emoji && (
        <span className="absolute bottom-0 right-0 text-xs md:text-sm bg-black/75 px-1 rounded-tl leading-none">
          {emoji}
        </span>
      )}
    </div>
  );
};

export interface NPCPortraitProps {
  spriteType?: NPCSpriteType | string;
  name?: string;
  className?: string;
}

export const NPCPortrait: React.FC<NPCPortraitProps> = ({
  spriteType = 'CITIZEN',
  name = 'Habitante',
  className = '',
}) => {
  const portraitUrl = useMemo(() => getNpcPortraitUrl(spriteType, name), [spriteType, name]);
  const hasSize = className && (className.includes('w-') || className.includes('size-'));
  const sizeClass = hasSize ? '' : 'w-14 h-14 md:w-16 md:h-16';

  return (
    <div
      className={`relative shrink-0 rounded-lg overflow-hidden border-[2px] border-[#eab308] shadow-[inset_0_0_0_1px_#000,0_3px_8px_rgba(0,0,0,0.85)] bg-[#0f172a] ${sizeClass} ${className}`}
    >
      {portraitUrl ? (
        <img
          src={portraitUrl}
          alt={name}
          draggable={false}
          className="w-full h-full object-cover select-none"
          style={{ imageRendering: 'pixelated' }}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center font-mono font-black text-yellow-300 text-lg">
          {name.charAt(0)}
        </div>
      )}
    </div>
  );
};

export interface EnemyPortraitProps {
  enemyType?: EnemyType | string;
  emoji?: string;
  className?: string;
}

export const normalizeEnemyType = (type?: string): string => {
  if (!type) return 'goblin';
  const t = normKey(type);

  // 1. MINI-CHEFES E CHEFES - Prioridade maxima (mini_boss_* deve ser verificado ANTES de boss_*)
  if (t === 'mini_boss_final' || t.startsWith('mini_boss_final') || t.includes('arauto do apocalipse')) return 'mini_boss_final';
  if (t === 'mini_boss_ar' || t.includes('mini_boss_ar') || t.includes('vento tempestuoso')) return 'mini_boss_ar';
  if (t === 'mini_boss_agua' || t.includes('mini_boss_agua') || t.includes('sirene do abismo')) return 'mini_boss_agua';
  if (t === 'mini_boss_fogo' || t.includes('mini_boss_fogo') || t.includes('lorde do magma')) return 'mini_boss_fogo';
  if (t === 'mini_boss_terra' || t.includes('mini_boss_terra') || t.includes('golem ancestral')) return 'mini_boss_terra';
  if (t === 'mini_boss_desafio' || t.includes('mini_boss_desafio') || t.includes('campeao do coliseu')) return 'mini_boss_desafio';
  if (t === 'mini_boss_preludio' || t.includes('mini_boss_preludio') || t.includes('sentinela do preludio')) return 'mini_boss_preludio';

  if (t === 'boss_secret_rift' || t.includes('secret_rift')) return 'boss_secret_rift';
  if (t === 'boss_chaos' || t.includes('boss_chaos')) return 'boss_chaos';
  if (t === 'boss_final' || t.startsWith('boss_final') || t === 'chaos') return 'boss_final';
  if (t === 'boss_ar' || t.includes('boss_ar') || t === 'tiamat') return 'boss_ar';
  if (t === 'boss_agua' || t.includes('boss_agua') || t === 'kraken') return 'boss_agua';
  if (t === 'boss_fogo' || t.includes('boss_fogo') || t === 'marilith') return 'boss_fogo';
  if (t === 'boss_terra' || t.includes('boss_terra') || t === 'lich') return 'boss_terra';
  if (t === 'boss_desafio' || t.includes('boss_desafio')) return 'boss_desafio';
  if (t === 'boss_preludio' || t.includes('boss_preludio')) return 'boss_preludio';
  if (t === 'boss') return 'boss_final';

  // 2. INIMIGOS ESPECIAIS E RAROS
  if (t.includes('cactuar') || t.includes('cacto')) return 'cactuar_fugitivo';
  if (t.includes('tonberry') || t.includes('cozinha')) return 'tonberry_cozinha';
  if (t.includes('mimic') || t.includes('bau')) return 'mimico_bau';

  // 3. INIMIGOS REGULARES
  if (t.includes('slime')) return 'slime';
  if (t.includes('goblin')) return 'goblin';
  if (t.includes('lobo') || t.includes('wolf')) return 'lobo';
  if (t.includes('morcego')) return 'morcego_sombrio';
  if (t.includes('escorpiao')) return 'escorpiao';
  if (t.includes('zumbi')) return 'zumbi_antigo';
  if (t.includes('esqueleto') || t.includes('osso')) return 'esqueleto';
  if (t.includes('fantasma') || t.includes('espectro') || t.includes('afogado')) return 'fantasma';
  if (t.includes('apocalipse')) return 'cavaleiro_apocalipse';
  if (t.includes('renegado')) return 'cavaleiro_renegado';
  if (t.includes('bandido')) return 'bandido';
  if (t.includes('minotauro')) return 'minotauro_cavernas';
  if (t.includes('golem')) return 'golem_pedra';
  if (t.includes('gigante_magma') || t.includes('gigante')) return 'gigante_magma';
  if (t.includes('verme')) return 'verme_subterraneo';
  if (t.includes('salamandra')) return 'salamandra';
  if (t.includes('demonio_chamas')) return 'demonio_chamas';
  if (t.includes('dragao')) return 'dragao_lava';
  if (t.includes('serpente')) return 'serpente_mar';
  if (t.includes('sahuagin')) return 'sahuagin';
  if (t.includes('mago_afogado') || t.includes('afogado')) return 'mago_afogado';
  if (t.includes('pirata')) return 'pirata_fantasma';
  if (t.includes('medusa')) return 'medusa';
  if (t.includes('harpa') || t.includes('harpia')) return 'harpa';
  if (t.includes('grifo')) return 'grifo_celes';
  if (t.includes('tempestade')) return 'elemental_tempestade';
  if (t.includes('mago_arcano') || t.includes('feiticeiro')) return 'mago_arcano';
  if (t.includes('quimera')) return 'quimera';
  if (t.includes('demonio') || t.includes('vazio')) return 'demonio_vazio';
  if (t.includes('orc')) return 'orc';
  if (t.includes('elemental')) return 'elemental';
  return t;
};

export const EnemyPortrait: React.FC<EnemyPortraitProps> = ({
  enemyType = 'slime',
  emoji = '',
  className = '',
}) => {
  const normalizedKey = normalizeEnemyType(enemyType);
  const pixelPortraitUrl = useMemo(() => getEnemyPortraitUrl(normalizedKey), [normalizedKey]);
  const isBossPortrait = normalizedKey.startsWith('boss') || normalizedKey.startsWith('mini_boss');
  const isRarePortrait =
    normalizedKey === 'cactuar_fugitivo' ||
    normalizedKey === 'tonberry_cozinha' ||
    normalizedKey === 'mimico_bau';

  const renderEnemyArt = () => {
    switch (normalizedKey) {
      case 'cactuar_fugitivo':
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#064e3b" />
            <rect x="26" y="16" width="12" height="34" fill="#22c55e" stroke="#15803d" strokeWidth="1.5" />
            <rect x="14" y="24" width="12" height="8" fill="#22c55e" stroke="#15803d" strokeWidth="1.5" />
            <rect x="14" y="16" width="8" height="12" fill="#22c55e" stroke="#15803d" strokeWidth="1.5" />
            <rect x="38" y="32" width="12" height="8" fill="#22c55e" stroke="#15803d" strokeWidth="1.5" />
            <rect x="42" y="36" width="8" height="12" fill="#22c55e" stroke="#15803d" strokeWidth="1.5" />
            <circle cx="29" cy="24" r="2" fill="#000" />
            <circle cx="35" cy="24" r="2" fill="#000" />
            <ellipse cx="32" cy="34" rx="2.5" ry="4" fill="#000" />
            {/* Agulhas */}
            <line x1="30" y1="12" x2="30" y2="16" stroke="#facc15" strokeWidth="2" />
            <line x1="34" y1="10" x2="34" y2="16" stroke="#facc15" strokeWidth="2" />
          </svg>
        );

      case 'tonberry_cozinha':
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#1c1917" />
            {/* Roupao */}
            <path d="M 18 24 Q 32 16 46 24 L 52 56 L 12 56 Z" fill="#78350f" stroke="#451a03" strokeWidth="1.5" />
            {/* Cabeca verde */}
            <circle cx="32" cy="24" r="12" fill="#86efac" stroke="#16a34a" strokeWidth="1.5" />
            <circle cx="28" cy="22" r="2.5" fill="#facc15" />
            <circle cx="36" cy="22" r="2.5" fill="#facc15" />
            {/* Faca de cozinha */}
            <rect x="44" y="36" width="12" height="3" fill="#cbd5e1" stroke="#475569" strokeWidth="1" />
            <rect x="40" y="37" width="5" height="4" fill="#451a03" />
            {/* Lanterna */}
            <rect x="14" y="36" width="8" height="10" fill="#fde047" stroke="#ca8a04" strokeWidth="1" />
            <circle cx="18" cy="41" r="2.5" fill="#ffffff" />
          </svg>
        );

      case 'mimico_bau':
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#450a0a" />
            {/* Bau aberto com dentes */}
            <path d="M 12 24 L 52 16 L 48 8 L 8 16 Z" fill="#b45309" stroke="#78350f" strokeWidth="1.5" />
            <rect x="10" y="28" width="44" height="24" fill="#d97706" stroke="#78350f" strokeWidth="1.5" />
            <rect x="28" y="34" width="8" height="12" fill="#facc15" stroke="#78350f" strokeWidth="1.5" />
            {/* Dentes */}
            <polygon points="14,28 18,36 22,28" fill="#fff" />
            <polygon points="24,28 28,36 32,28" fill="#fff" />
            <polygon points="34,28 38,36 42,28" fill="#fff" />
            <polygon points="44,28 48,36 52,28" fill="#fff" />
            {/* Olhos de monstro */}
            <circle cx="22" cy="22" r="3" fill="#ef4444" />
            <circle cx="42" cy="22" r="3" fill="#ef4444" />
            {/* Lingua */}
            <path d="M 26 38 Q 32 48 38 38" fill="#dc2626" stroke="#991b1b" strokeWidth="1.5" />
          </svg>
        );

      case 'lobo':
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#0f172a" />
            {/* Orelhas erguidas de lobo */}
            <polygon points="14,24 8,6 24,18" fill="#475569" stroke="#334155" strokeWidth="1.5" />
            <polygon points="12,20 10,10 18,18" fill="#f43f5e" />
            <polygon points="50,24 56,6 40,18" fill="#475569" stroke="#334155" strokeWidth="1.5" />
            <polygon points="52,20 54,10 46,18" fill="#f43f5e" />
            {/* Cabeca e pelagem */}
            <path d="M 16 24 Q 32 16 48 24 L 54 44 L 44 46 L 32 58 L 20 46 L 10 44 Z" fill="#64748b" stroke="#334155" strokeWidth="1.5" />
            {/* Pelagem branca/cinza no focinho */}
            <path d="M 22 36 Q 32 30 42 36 L 38 52 L 32 56 L 26 52 Z" fill="#cbd5e1" />
            {/* Olhos dourados ferozes */}
            <ellipse cx="23" cy="28" rx="4" ry="2.5" fill="#facc15" />
            <circle cx="24" cy="28" r="1.2" fill="#000" />
            <ellipse cx="41" cy="28" rx="4" ry="2.5" fill="#facc15" />
            <circle cx="40" cy="28" r="1.2" fill="#000" />
            {/* Focinho preto e presas afiadas */}
            <polygon points="32,42 27,37 37,37" fill="#0f172a" />
            <polygon points="26,45 28,51 30,45" fill="#fff" />
            <polygon points="34,45 36,51 38,45" fill="#fff" />
            <line x1="28" y1="46" x2="36" y2="46" stroke="#0f172a" strokeWidth="1.5" />
          </svg>
        );

      case 'morcego_sombrio':
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#1e1b4b" />
            {/* Asas membranosas abertas */}
            <path d="M 4 28 Q 12 12 24 20 L 26 36 Q 16 42 4 28 Z" fill="#312e81" stroke="#1e1b4b" strokeWidth="1.5" />
            <path d="M 60 28 Q 52 12 40 20 L 38 36 Q 48 42 60 28 Z" fill="#312e81" stroke="#1e1b4b" strokeWidth="1.5" />
            {/* Orelhas pontudas de ecolocalizacao */}
            <polygon points="24,20 20,6 28,14" fill="#4338ca" stroke="#312e81" strokeWidth="1" />
            <polygon points="40,20 44,6 36,14" fill="#4338ca" stroke="#312e81" strokeWidth="1" />
            {/* Corpo peludo escuro */}
            <circle cx="32" cy="28" r="12" fill="#18181b" stroke="#3f3f46" strokeWidth="1.5" />
            {/* Olhos vermelhos brilhantes */}
            <circle cx="27" cy="26" r="2.5" fill="#ef4444" />
            <circle cx="37" cy="26" r="2.5" fill="#ef4444" />
            <circle cx="27" cy="26" r="1" fill="#fff" />
            <circle cx="37" cy="26" r="1" fill="#fff" />
            {/* Presas vampiricas */}
            <polygon points="28,34 29,38 30,34" fill="#fff" />
            <polygon points="34,34 35,38 36,34" fill="#fff" />
            <path d="M 28 34 Q 32 37 36 34" stroke="#7f1d1d" strokeWidth="1" fill="none" />
          </svg>
        );

      case 'escorpiao':
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#292524" />
            {/* Cauda em arco com ferrao venenoso */}
            <path d="M 32 46 Q 32 60 16 52 Q 6 42 14 26 Q 18 16 26 12 Q 34 10 32 18" stroke="#78350f" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M 28 14 Q 38 8 36 22" fill="#b45309" stroke="#78350f" strokeWidth="1" />
            {/* Gota de veneno verde no ferrao */}
            <circle cx="37" cy="20" r="3" fill="#22c55e" />
            <circle cx="37" cy="20" r="1.5" fill="#86efac" />
            {/* Carapaca e corpo segmentado */}
            <ellipse cx="38" cy="38" rx="14" ry="12" fill="#9a3412" stroke="#431407" strokeWidth="1.5" />
            <ellipse cx="38" cy="38" rx="9" ry="8" fill="#c2410c" />
            {/* Pincas dianteiras */}
            <path d="M 28 32 Q 20 22 18 28 L 22 34" stroke="#78350f" strokeWidth="3" fill="none" />
            <circle cx="18" cy="26" r="4" fill="#ea580c" stroke="#78350f" strokeWidth="1" />
            <path d="M 46 32 Q 54 22 56 28 L 52 34" stroke="#78350f" strokeWidth="3" fill="none" />
            <circle cx="56" cy="26" r="4" fill="#ea580c" stroke="#78350f" strokeWidth="1" />
            {/* Olhos diminutos */}
            <circle cx="34" cy="34" r="1.5" fill="#facc15" />
            <circle cx="42" cy="34" r="1.5" fill="#facc15" />
          </svg>
        );

      case 'esqueleto':
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#18181b" />
            {/* Elmo de ferro gasto */}
            <path d="M 16 24 Q 32 10 48 24 L 50 30 L 14 30 Z" fill="#475569" stroke="#1e293b" strokeWidth="1.5" />
            <rect x="22" y="16" width="20" height="3" fill="#94a3b8" />
            {/* Cranio osseo */}
            <path d="M 18 28 Q 16 46 22 48 L 42 48 Q 48 46 46 28 Z" fill="#f1f5f9" stroke="#94a3b8" strokeWidth="1.5" />
            {/* Orbitas oculares com chama azul/ciano */}
            <ellipse cx="25" cy="35" rx="4" ry="5" fill="#020617" />
            <circle cx="25" cy="35" r="2" fill="#06b6d4" />
            <circle cx="25" cy="35" r="1" fill="#ecfeff" />
            <ellipse cx="39" cy="35" rx="4" ry="5" fill="#020617" />
            <circle cx="39" cy="35" r="2" fill="#06b6d4" />
            <circle cx="39" cy="35" r="1" fill="#ecfeff" />
            {/* Cavidade nasal */}
            <polygon points="32,40 30,44 34,44" fill="#020617" />
            {/* Mandibula e dentes */}
            <rect x="24" y="47" width="16" height="7" fill="#e2e8f0" stroke="#64748b" strokeWidth="1" />
            <line x1="28" y1="47" x2="28" y2="54" stroke="#020617" strokeWidth="1.5" />
            <line x1="32" y1="47" x2="32" y2="54" stroke="#020617" strokeWidth="1.5" />
            <line x1="36" y1="47" x2="36" y2="54" stroke="#020617" strokeWidth="1.5" />
          </svg>
        );

      case 'zumbi_antigo':
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#052e16" />
            {/* Cabeca putrefata esverdeada */}
            <path d="M 18 20 Q 32 10 46 20 L 48 46 Q 32 58 16 46 Z" fill="#3f6212" stroke="#1a2e05" strokeWidth="1.5" />
            {/* Faixas de mumia rasgadas */}
            <path d="M 14 22 L 50 18" stroke="#d6d3d1" strokeWidth="3" strokeOpacity="0.7" />
            <path d="M 16 36 L 46 32" stroke="#d6d3d1" strokeWidth="2.5" strokeOpacity="0.7" />
            {/* Olhos mortos vazios */}
            <ellipse cx="26" cy="28" rx="4" ry="4" fill="#14532d" />
            <circle cx="26" cy="28" r="1.5" fill="#fef08a" />
            <ellipse cx="38" cy="28" rx="3.5" ry="3.5" fill="#14532d" />
            <circle cx="38" cy="28" r="1.5" fill="#000" />
            {/* Mandibula descarnada com dentes expostos */}
            <rect x="24" y="42" width="16" height="8" fill="#1e293b" />
            <polygon points="26,42 27,46 28,42" fill="#fef08a" />
            <polygon points="30,42 31,46 32,42" fill="#fef08a" />
            <polygon points="34,42 35,46 36,42" fill="#fef08a" />
          </svg>
        );

      case 'fantasma':
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#082f49" />
            <circle cx="32" cy="32" r="28" fill="#0284c7" opacity="0.25" />
            {/* Corpo espectral flutuante */}
            <path d="M 18 30 Q 18 12 32 12 Q 46 12 46 30 L 48 50 Q 42 46 38 52 Q 34 46 30 52 Q 26 46 22 52 Q 18 46 16 50 Z" fill="#38bdf8" fillOpacity="0.8" stroke="#0284c7" strokeWidth="1.5" />
            {/* Olhos espectrais ocos */}
            <ellipse cx="26" cy="26" rx="3.5" ry="5" fill="#082f49" />
            <circle cx="26" cy="26" r="1.5" fill="#e0f2fe" />
            <ellipse cx="38" cy="26" rx="3.5" ry="5" fill="#082f49" />
            <circle cx="38" cy="26" r="1.5" fill="#e0f2fe" />
            {/* Boca de lamento */}
            <ellipse cx="32" cy="38" rx="3" ry="5" fill="#082f49" />
            {/* Chamas de ectoplasma laterais */}
            <circle cx="12" cy="28" r="3" fill="#bae6fd" opacity="0.6" />
            <circle cx="52" cy="32" r="3" fill="#bae6fd" opacity="0.6" />
          </svg>
        );

      case 'bandido':
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#1c1917" />
            <path d="M 14 24 Q 32 6 50 24 L 54 56 L 10 56 Z" fill="#292524" stroke="#090d16" strokeWidth="2" />
            <ellipse cx="32" cy="28" rx="12" ry="13" fill="#fed7aa" stroke="#78350f" strokeWidth="1.5" />
            <rect x="20" y="29" width="24" height="14" rx="2" fill="#991b1b" stroke="#450a0a" strokeWidth="1.5" />
            <rect x="24" y="22" width="4" height="4" fill="#090d16" />
            <rect x="36" y="22" width="4" height="4" fill="#090d16" />
            <rect x="25" y="23" width="2" height="2" fill="#facc15" />
            <rect x="37" y="23" width="2" height="2" fill="#facc15" />
          </svg>
        );

      case 'cavaleiro_renegado':
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#450a0a" />
            {/* Pluma vermelha desgastada */}
            <path d="M 28 8 Q 20 2 34 2 Q 38 6 36 14" fill="#dc2626" stroke="#991b1b" strokeWidth="1.5" />
            {/* Elmo completo de ferro escuro */}
            <path d="M 18 16 Q 32 10 46 16 L 48 46 Q 32 58 16 46 Z" fill="#1e293b" stroke="#0f172a" strokeWidth="2" />
            {/* Placas frontais */}
            <line x1="32" y1="16" x2="32" y2="48" stroke="#475569" strokeWidth="1.5" />
            {/* Fenda do visor carmesim */}
            <rect x="22" y="26" width="20" height="5" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1" />
            <rect x="26" y="27" width="12" height="3" fill="#fef2f2" />
            {/* Respiradouros do elmo */}
            <circle cx="26" cy="38" r="1" fill="#0f172a" />
            <circle cx="30" cy="38" r="1" fill="#0f172a" />
            <circle cx="34" cy="38" r="1" fill="#0f172a" />
            <circle cx="38" cy="38" r="1" fill="#0f172a" />
          </svg>
        );

      case 'golem_pedra':
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#1c1917" />
            {/* Bloco de cabeca de pedra bruta */}
            <polygon points="14,18 32,8 50,18 52,48 44,56 20,56 12,48" fill="#78716c" stroke="#44403c" strokeWidth="2" />
            {/* Fendas e texturas rochosas */}
            <path d="M 20 18 L 30 26 L 24 34" stroke="#292524" strokeWidth="1.5" fill="none" />
            <path d="M 44 20 L 38 28 L 42 36" stroke="#292524" strokeWidth="1.5" fill="none" />
            {/* Runas de energia amarela */}
            <rect x="28" y="14" width="8" height="3" fill="#f59e0b" />
            <line x1="32" y1="14" x2="32" y2="24" stroke="#f59e0b" strokeWidth="2" />
            {/* Olhos de magma */}
            <rect x="20" y="28" width="8" height="4" fill="#ea580c" stroke="#9a3412" strokeWidth="1" />
            <rect x="22" y="29" width="4" height="2" fill="#fef08a" />
            <rect x="36" y="28" width="8" height="4" fill="#ea580c" stroke="#9a3412" strokeWidth="1" />
            <rect x="38" y="29" width="4" height="2" fill="#fef08a" />
            {/* Boca de fenda solida */}
            <rect x="24" y="44" width="16" height="4" fill="#292524" />
          </svg>
        );

      case 'minotauro_cavernas':
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#3f1a04" />
            {/* Grandes chifres curvos dourados */}
            <path d="M 18 20 Q 6 12 4 2 Q 14 6 22 14" fill="#facc15" stroke="#a16207" strokeWidth="1.5" />
            <path d="M 46 20 Q 58 12 60 2 Q 50 6 42 14" fill="#facc15" stroke="#a16207" strokeWidth="1.5" />
            {/* Cabeca de touro */}
            <path d="M 18 16 Q 32 12 46 16 L 48 48 Q 32 58 16 48 Z" fill="#78350f" stroke="#451a03" strokeWidth="2" />
            {/* Focinho largo */}
            <rect x="22" y="34" width="20" height="16" rx="4" fill="#9a3412" stroke="#451a03" strokeWidth="1.5" />
            {/* Olhos furiosos */}
            <ellipse cx="23" cy="24" rx="3.5" ry="2" fill="#dc2626" />
            <circle cx="23" cy="24" r="1" fill="#fff" />
            <ellipse cx="41" cy="24" rx="3.5" ry="2" fill="#dc2626" />
            <circle cx="41" cy="24" r="1" fill="#fff" />
            {/* Narinas e Argola no focinho */}
            <circle cx="27" cy="40" r="2" fill="#000" />
            <circle cx="37" cy="40" r="2" fill="#000" />
            <circle cx="32" cy="48" r="4.5" stroke="#facc15" strokeWidth="2" fill="none" />
          </svg>
        );

      case 'verme_subterraneo':
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#18181b" />
            {/* Corpo anelado segmentado */}
            <ellipse cx="32" cy="34" rx="24" ry="22" fill="#581c87" stroke="#3b0764" strokeWidth="2" />
            <ellipse cx="32" cy="34" rx="18" ry="16" fill="#701a75" stroke="#4a044e" strokeWidth="1.5" />
            {/* Boca circular concentrica */}
            <circle cx="32" cy="34" r="12" fill="#09090b" />
            {/* Dentes afiados em circulo */}
            <polygon points="32,22 30,26 34,26" fill="#f1f5f9" />
            <polygon points="32,46 30,42 34,42" fill="#f1f5f9" />
            <polygon points="20,34 24,32 24,36" fill="#f1f5f9" />
            <polygon points="44,34 40,32 40,36" fill="#f1f5f9" />
            <polygon points="24,25 27,28 25,30" fill="#f1f5f9" />
            <polygon points="40,25 37,28 39,30" fill="#f1f5f9" />
            <polygon points="24,43 27,40 25,38" fill="#f1f5f9" />
            <polygon points="40,43 37,40 39,38" fill="#f1f5f9" />
            {/* Faringe escura */}
            <circle cx="32" cy="34" r="4" fill="#a855f7" />
          </svg>
        );

      case 'salamandra':
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#450a0a" />
            {/* Espinhos dorsais de fogo */}
            <polygon points="24,14 26,4 28,14" fill="#f97316" />
            <polygon points="32,12 34,2 36,12" fill="#f97316" />
            <polygon points="40,14 42,4 44,14" fill="#f97316" />
            {/* Corpo reptiliano carmesim */}
            <ellipse cx="32" cy="36" rx="20" ry="16" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2" />
            {/* Cabeca de lagarto de fogo */}
            <path d="M 16 34 Q 32 16 48 34 L 40 48 L 24 48 Z" fill="#ea580c" />
            {/* Olhos amarelados de reptil */}
            <ellipse cx="25" cy="30" rx="3.5" ry="2.5" fill="#fde047" />
            <line x1="25" y1="28" x2="25" y2="32" stroke="#000" strokeWidth="1.5" />
            <ellipse cx="39" cy="30" rx="3.5" ry="2.5" fill="#fde047" />
            <line x1="39" y1="28" x2="39" y2="32" stroke="#000" strokeWidth="1.5" />
            {/* Boca com brasa viva */}
            <path d="M 26 40 Q 32 44 38 40" stroke="#fef08a" strokeWidth="2" fill="none" />
          </svg>
        );

      case 'dragao_lava':
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#3b0764" />
            {/* Chifres de dragao escuros */}
            <path d="M 20 18 Q 8 6 10 0 Q 18 8 26 14" fill="#18181b" stroke="#09090b" strokeWidth="1.5" />
            <path d="M 44 18 Q 56 6 54 0 Q 46 8 38 14" fill="#18181b" stroke="#09090b" strokeWidth="1.5" />
            {/* Cabeca draconiana imponente */}
            <path d="M 18 18 Q 32 10 46 18 L 52 38 Q 32 54 12 38 Z" fill="#b91c1c" stroke="#450a0a" strokeWidth="2" />
            {/* Escamas de magma */}
            <polygon points="32,22 28,30 36,30" fill="#f97316" />
            <polygon points="24,32 20,38 28,38" fill="#f97316" />
            <polygon points="40,32 36,38 44,38" fill="#f97316" />
            {/* Olhos de ouro brilhante */}
            <ellipse cx="23" cy="24" rx="4" ry="2.5" fill="#facc15" />
            <line x1="23" y1="22" x2="23" y2="26" stroke="#000" strokeWidth="1.5" />
            <ellipse cx="41" cy="24" rx="4" ry="2.5" fill="#facc15" />
            <line x1="41" y1="22" x2="41" y2="26" stroke="#000" strokeWidth="1.5" />
            {/* Labaredas nas narinas */}
            <ellipse cx="28" cy="42" rx="2" ry="1.5" fill="#000" />
            <ellipse cx="36" cy="42" rx="2" ry="1.5" fill="#000" />
            <circle cx="28" cy="42" r="1" fill="#f97316" />
            <circle cx="36" cy="42" r="1" fill="#f97316" />
            {/* Presas inferiores */}
            <polygon points="26,44 28,38 30,44" fill="#fff" />
            <polygon points="34,44 36,38 38,44" fill="#fff" />
          </svg>
        );

      case 'serpente_mar':
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#0369a1" />
            {/* Barbatanas aquaticas dorsais */}
            <polygon points="12,24 2,14 16,18" fill="#38bdf8" stroke="#0284c7" strokeWidth="1" />
            <polygon points="52,24 62,14 48,18" fill="#38bdf8" stroke="#0284c7" strokeWidth="1" />
            {/* Cabeca de serpente marinha */}
            <path d="M 20 18 Q 32 8 44 18 L 48 46 Q 32 58 16 46 Z" fill="#0e7490" stroke="#164e63" strokeWidth="2" />
            <path d="M 24 30 Q 32 20 40 30 L 36 48 L 28 48 Z" fill="#22d3ee" opacity="0.6" />
            {/* Olhos esmeralda aquatica */}
            <ellipse cx="25" cy="24" rx="3.5" ry="2.5" fill="#34d399" />
            <circle cx="25" cy="24" r="1.2" fill="#000" />
            <ellipse cx="39" cy="24" rx="3.5" ry="2.5" fill="#34d399" />
            <circle cx="39" cy="24" r="1.2" fill="#000" />
            {/* Presas aquaticas afiadas */}
            <polygon points="26,42 28,48 30,42" fill="#fff" />
            <polygon points="34,42 36,48 38,42" fill="#fff" />
          </svg>
        );

      case 'pirata_fantasma':
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#064e3b" />
            {/* Chapeu de corsario tricorne */}
            <polygon points="8,26 32,8 56,26 44,22 20,22" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
            <polygon points="28,18 32,14 36,18 34,22 30,22" fill="#f1f5f9" />
            {/* Cranio de pirata */}
            <circle cx="32" cy="34" r="12" fill="#ecfdf5" stroke="#059669" strokeWidth="1.5" />
            {/* Tapa olho dourado */}
            <line x1="20" y1="24" x2="32" y2="34" stroke="#0f172a" strokeWidth="1.5" />
            <circle cx="26" cy="32" r="3.5" fill="#0f172a" />
            {/* Olho espectral verde */}
            <circle cx="38" cy="32" r="3" fill="#10b981" />
            <circle cx="38" cy="32" r="1.5" fill="#a7f3d0" />
            {/* Dente de ouro */}
            <rect x="28" y="42" width="8" height="4" fill="#064e3b" />
            <rect x="30" y="42" width="2" height="3" fill="#facc15" />
            {/* Brinco de argola dourada */}
            <circle cx="18" cy="38" r="3" stroke="#facc15" strokeWidth="1.5" fill="none" />
          </svg>
        );

      case 'medusa':
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#14532d" />
            {/* Serpentes no cabelo */}
            <path d="M 12 18 Q 4 10 14 6 Q 20 12 24 16" fill="none" stroke="#22c55e" strokeWidth="2.5" />
            <circle cx="14" cy="6" r="2" fill="#ef4444" />
            <path d="M 52 18 Q 60 10 50 6 Q 44 12 40 16" fill="none" stroke="#22c55e" strokeWidth="2.5" />
            <circle cx="50" cy="6" r="2" fill="#ef4444" />
            <path d="M 28 14 Q 32 4 36 14" fill="none" stroke="#22c55e" strokeWidth="2.5" />
            <circle cx="32" cy="4" r="2" fill="#ef4444" />
            {/* Rosto palido de gorgona */}
            <path d="M 20 20 Q 32 14 44 20 L 44 42 Q 32 54 20 42 Z" fill="#dcfce7" stroke="#15803d" strokeWidth="1.5" />
            {/* Olhos hipnoticos de petrificacao */}
            <ellipse cx="27" cy="28" rx="4" ry="2.5" fill="#eab308" />
            <circle cx="27" cy="28" r="1" fill="#713f12" />
            <ellipse cx="37" cy="28" rx="4" ry="2.5" fill="#eab308" />
            <circle cx="37" cy="28" r="1" fill="#713f12" />
            {/* Labios arroxeados */}
            <path d="M 28 38 Q 32 42 36 38" stroke="#7e22ce" strokeWidth="2" fill="none" />
          </svg>
        );

      case 'harpa':
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#312e81" />
            {/* Penas e asas laterais abertas */}
            <polygon points="6,28 18,12 22,24" fill="#818cf8" stroke="#3730a3" strokeWidth="1" />
            <polygon points="58,28 46,12 42,24" fill="#818cf8" stroke="#3730a3" strokeWidth="1" />
            {/* Rosto e plumagem de harpia */}
            <path d="M 20 18 Q 32 10 44 18 L 44 42 Q 32 52 20 42 Z" fill="#fed7aa" stroke="#c2410c" strokeWidth="1.5" />
            {/* Crista de penas azuladas */}
            <polygon points="26,14 32,4 38,14" fill="#6366f1" />
            {/* Olhos ferozes de ave de rapina */}
            <ellipse cx="27" cy="26" rx="3.5" ry="2" fill="#ef4444" />
            <circle cx="27" cy="26" r="1" fill="#000" />
            <ellipse cx="37" cy="26" rx="3.5" ry="2" fill="#ef4444" />
            <circle cx="37" cy="26" r="1" fill="#000" />
            {/* Bico cor ambar */}
            <polygon points="32,32 29,38 35,38" fill="#f59e0b" stroke="#b45309" strokeWidth="1" />
          </svg>
        );

      case 'grifo_celes':
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#0369a1" />
            {/* Penas de aguia dourada e asas */}
            <polygon points="12,18 20,4 28,14" fill="#facc15" stroke="#a16207" strokeWidth="1" />
            <polygon points="52,18 44,4 36,14" fill="#facc15" stroke="#a16207" strokeWidth="1" />
            {/* Cabeca de aguia celestial */}
            <path d="M 20 20 Q 32 12 44 20 L 46 44 L 32 50 L 18 44 Z" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.5" />
            {/* Olho de aguia penetrante */}
            <circle cx="26" cy="26" r="3.5" fill="#f59e0b" />
            <circle cx="26" cy="26" r="1.5" fill="#000" />
            <circle cx="38" cy="26" r="3.5" fill="#f59e0b" />
            <circle cx="38" cy="26" r="1.5" fill="#000" />
            {/* Bico curvo de aguia */}
            <path d="M 28 32 Q 32 30 36 32 L 32 46 Z" fill="#eab308" stroke="#a16207" strokeWidth="1.5" />
          </svg>
        );

      case 'elemental_tempestade':
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#1e1b4b" />
            {/* Faiscas e raios circundantes */}
            <polygon points="10,14 16,6 18,18 24,10 20,24" fill="#fde047" />
            <polygon points="54,14 48,6 46,18 40,10 44,24" fill="#fde047" />
            <polygon points="14,48 20,40 22,54 28,46 24,60" fill="#fde047" />
            <polygon points="50,48 44,40 42,54 36,46 40,60" fill="#fde047" />
            {/* Orbe tempestuoso */}
            <circle cx="32" cy="32" r="18" fill="#0284c7" stroke="#38bdf8" strokeWidth="2" />
            <circle cx="32" cy="32" r="12" fill="#38bdf8" />
            <circle cx="32" cy="32" r="6" fill="#fef08a" />
            {/* Olhos eletricos */}
            <circle cx="26" cy="30" r="2" fill="#ffffff" />
            <circle cx="38" cy="30" r="2" fill="#ffffff" />
          </svg>
        );

      case 'mago_arcano':
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#09090b" />
            {/* Capuz pontudo sombrio */}
            <path d="M 8 36 Q 32 4 56 36 L 46 26 L 34 6 L 30 6 L 18 26 Z" fill="#581c87" stroke="#3b0764" strokeWidth="1.5" />
            {/* Interior sombrio do capuz */}
            <path d="M 18 30 Q 32 20 46 30 L 44 48 Q 32 54 20 48 Z" fill="#020617" />
            {/* Olhos brilhantes violeta na escuridao */}
            <ellipse cx="27" cy="36" rx="3.5" ry="2" fill="#a855f7" />
            <circle cx="27" cy="36" r="1" fill="#ffffff" />
            <ellipse cx="37" cy="36" rx="3.5" ry="2" fill="#a855f7" />
            <circle cx="37" cy="36" r="1" fill="#ffffff" />
            {/* Runa mistica bordada no capuz */}
            <polygon points="32,16 30,22 34,22" fill="#facc15" />
          </svg>
        );

      case 'quimera':
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#451a03" />
            {/* Chifre de cabra lateral */}
            <path d="M 16 16 Q 8 6 12 0 Q 20 6 22 14" fill="#eab308" stroke="#a16207" strokeWidth="1.5" />
            {/* Cabeca de serpente saindo por cima */}
            <path d="M 44 14 Q 52 4 48 0 Q 40 4 38 12" fill="#22c55e" stroke="#15803d" strokeWidth="1.5" />
            <circle cx="48" cy="3" r="1.5" fill="#ef4444" />
            {/* Juba de leao dourado */}
            <circle cx="32" cy="34" r="18" fill="#d97706" stroke="#b45309" strokeWidth="1.5" />
            {/* Rosto felino feroz */}
            <circle cx="32" cy="34" r="12" fill="#f59e0b" stroke="#78350f" strokeWidth="1" />
            {/* Olhos de fera carmesim */}
            <circle cx="26" cy="30" r="2.5" fill="#dc2626" />
            <circle cx="38" cy="30" r="2.5" fill="#dc2626" />
            {/* Focinho felino e presas */}
            <polygon points="32,38 29,34 35,34" fill="#000" />
            <polygon points="28,40 29,44 30,40" fill="#fff" />
            <polygon points="34,40 35,44 36,40" fill="#fff" />
          </svg>
        );

      case 'demonio_vazio':
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#09090b" />
            <circle cx="32" cy="32" r="26" fill="#4a044e" opacity="0.4" />
            {/* Chifres do vazio retorcidos */}
            <path d="M 18 20 Q 6 12 8 2 Q 18 8 24 16" fill="#3b0764" stroke="#581c87" strokeWidth="1.5" />
            <path d="M 46 20 Q 58 12 56 2 Q 46 8 40 16" fill="#3b0764" stroke="#581c87" strokeWidth="1.5" />
            {/* Face informe de trevas */}
            <path d="M 16 20 Q 32 12 48 20 L 52 46 Q 32 58 12 46 Z" fill="#18181b" stroke="#701a75" strokeWidth="2" />
            {/* Multiplos olhos brilhantes magenta */}
            <circle cx="24" cy="26" r="3" fill="#ec4899" />
            <circle cx="24" cy="26" r="1" fill="#fff" />
            <circle cx="40" cy="26" r="3" fill="#ec4899" />
            <circle cx="40" cy="26" r="1" fill="#fff" />
            <circle cx="32" cy="20" r="2" fill="#d946ef" />
            <circle cx="32" cy="34" r="3.5" fill="#f43f5e" />
            <circle cx="32" cy="34" r="1.5" fill="#fef08a" />
          </svg>
        );

      case 'cavaleiro_apocalipse':
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#020617" />
            {/* Chamas fantasmagoricas verdes ao redor */}
            <circle cx="32" cy="32" r="28" fill="#14532d" opacity="0.4" />
            {/* Chifres pontiagudos no elmo apocaliptico */}
            <polygon points="18,16 10,4 22,12" fill="#0f172a" stroke="#22c55e" strokeWidth="1" />
            <polygon points="46,16 54,4 42,12" fill="#0f172a" stroke="#22c55e" strokeWidth="1" />
            {/* Elmo da destruicao */}
            <path d="M 16 18 Q 32 10 48 18 L 50 48 Q 32 60 14 48 Z" fill="#09090b" stroke="#16a34a" strokeWidth="2" />
            {/* Olhos com labaredas espectrais verdes */}
            <rect x="22" y="28" width="8" height="4" fill="#22c55e" stroke="#15803d" strokeWidth="1" />
            <circle cx="26" cy="30" r="1.5" fill="#ecfdf5" />
            <rect x="34" y="28" width="8" height="4" fill="#22c55e" stroke="#15803d" strokeWidth="1" />
            <circle cx="38" cy="30" r="1.5" fill="#ecfdf5" />
            {/* Grade dentada de ferro */}
            <line x1="24" y1="42" x2="40" y2="42" stroke="#22c55e" strokeWidth="2" />
            <line x1="28" y1="38" x2="28" y2="46" stroke="#22c55e" strokeWidth="1.5" />
            <line x1="32" y1="38" x2="32" y2="46" stroke="#22c55e" strokeWidth="1.5" />
            <line x1="36" y1="38" x2="36" y2="46" stroke="#22c55e" strokeWidth="1.5" />
          </svg>
        );

      case 'boss_terra':
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#14532d" />
            {/* Caveira Lich */}
            <path d="M 14 64 L 20 28 Q 32 10 44 28 L 50 64 Z" fill="#1e293b" stroke="#0f172a" strokeWidth="1.5" />
            <circle cx="32" cy="26" r="12" fill="#f1f5f9" stroke="#94a3b8" strokeWidth="1.5" />
            <ellipse cx="27" cy="24" rx="3.5" ry="4" fill="#000" />
            <ellipse cx="37" cy="24" rx="3.5" ry="4" fill="#000" />
            <circle cx="27" cy="24" r="1" fill="#4ade80" />
            <circle cx="37" cy="24" r="1" fill="#4ade80" />
            <rect x="28" y="32" width="8" height="4" fill="#000" />
            <path d="M 22 14 L 32 8 L 42 14 L 38 18 L 26 18 Z" fill="#eab308" stroke="#a16207" strokeWidth="1" />
          </svg>
        );

      case 'boss_fogo':
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#7c2d12" />
            <path d="M 12 64 Q 32 48 52 64" fill="#ea580c" />
            <circle cx="32" cy="24" r="10" fill="#fbcfe8" stroke="#e11d48" strokeWidth="1.5" />
            <path d="M 22 14 Q 32 4 42 14 L 40 28 L 24 28 Z" fill="#dc2626" />
            <ellipse cx="28" cy="22" rx="2" ry="2" fill="#e11d48" />
            <ellipse cx="36" cy="22" rx="2" ry="2" fill="#e11d48" />
            {/* Espadas em multiplos bracos */}
            <line x1="8" y1="28" x2="20" y2="38" stroke="#facc15" strokeWidth="2.5" />
            <line x1="56" y1="28" x2="44" y2="38" stroke="#facc15" strokeWidth="2.5" />
            <line x1="6" y1="44" x2="22" y2="46" stroke="#facc15" strokeWidth="2.5" />
            <line x1="58" y1="44" x2="42" y2="46" stroke="#facc15" strokeWidth="2.5" />
          </svg>
        );

      case 'boss_agua':
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#0c4a6e" />
            {/* Kraken */}
            <circle cx="32" cy="26" r="16" fill="#0284c7" stroke="#0369a1" strokeWidth="1.5" />
            <ellipse cx="26" cy="24" rx="4" ry="5" fill="#facc15" />
            <circle cx="26" cy="24" r="2" fill="#000" />
            <ellipse cx="38" cy="24" rx="4" ry="5" fill="#facc15" />
            <circle cx="38" cy="24" r="2" fill="#000" />
            {/* Tentaculos */}
            <path d="M 12 58 Q 18 36 26 42" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" fill="none" />
            <path d="M 22 62 Q 28 42 32 42" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" fill="none" />
            <path d="M 42 62 Q 36 42 32 42" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" fill="none" />
            <path d="M 52 58 Q 46 36 38 42" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" fill="none" />
          </svg>
        );

      case 'boss_ar':
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#0c4a6e" />
            <circle cx="32" cy="32" r="26" fill="#38bdf8" opacity="0.25" />
            <path d="M 20 20 Q 8 6 10 2 Q 18 8 26 14" fill="#eab308" stroke="#a16207" strokeWidth="1.5" />
            <path d="M 44 20 Q 56 6 54 2 Q 46 8 38 14" fill="#eab308" stroke="#a16207" strokeWidth="1.5" />
            <path d="M 18 16 Q 32 10 46 16 L 50 36 Q 44 56 32 60 Q 20 56 14 36 Z" fill="#f8fafc" stroke="#0284c7" strokeWidth="2" />
            <circle cx="28" cy="32" r="3" fill="#f59e0b" />
            <circle cx="36" cy="32" r="3" fill="#f59e0b" />
            <path d="M 26 44 Q 32 50 38 44" stroke="#0284c7" strokeWidth="2" fill="none" />
          </svg>
        );

      case 'boss_chaos':
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#1b072e" />
            <circle cx="32" cy="32" r="28" fill="#dc2626" opacity="0.25" />
            <path d="M 10 64 L 18 28 L 46 28 L 54 64 Z" fill="#7f1d1d" stroke="#450a0a" strokeWidth="1.5" />
            <circle cx="32" cy="28" r="11" fill="#312e81" stroke="#a855f7" strokeWidth="1.5" />
            <path d="M 18 18 L 23 8 L 28 16 L 32 6 L 36 16 L 41 8 L 46 18 Z" fill="#facc15" stroke="#a16207" strokeWidth="1" />
            <circle cx="27" cy="28" r="2.5" fill="#ef4444" />
            <circle cx="37" cy="28" r="2.5" fill="#ef4444" />
            <circle cx="32" cy="46" r="4" fill="#ef4444" stroke="#facc15" strokeWidth="1.5" />
          </svg>
        );

      case 'slime':
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#064e3b" />
            <ellipse cx="32" cy="54" rx="26" ry="7" fill="#047857" />
            <path d="M 12 48 Q 10 26 28 14 Q 32 10 36 14 Q 54 26 52 48 Q 44 56 32 56 Q 20 56 12 48 Z" fill="#10b981" />
            <path d="M 16 48 Q 20 30 32 20 Q 44 30 48 48 Q 40 53 32 53 Q 24 53 16 48 Z" fill="#34d399" />
            <ellipse cx="24" cy="24" rx="5" ry="3" fill="#ecfdf5" transform="rotate(-30 24 24)" />
            <circle cx="21" cy="32" r="2" fill="#ecfdf5" />
            <ellipse cx="26" cy="38" rx="4" ry="4" fill="#0f172a" />
            <circle cx="25" cy="37" r="1.5" fill="#ffffff" />
            <ellipse cx="38" cy="38" rx="4" ry="4" fill="#0f172a" />
            <circle cx="37" cy="37" r="1.5" fill="#ffffff" />
            <path d="M 30 46 Q 32 48 34 46" stroke="#064e3b" strokeWidth="2" fill="none" />
          </svg>
        );

      case 'goblin':
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#14532d" />
            <polygon points="6,30 20,24 18,38" fill="#4ade80" stroke="#15803d" strokeWidth="1" />
            <polygon points="58,30 44,24 46,38" fill="#4ade80" stroke="#15803d" strokeWidth="1" />
            <polygon points="10,31 19,27 18,35" fill="#f43f5e" />
            <polygon points="54,31 45,27 46,35" fill="#f43f5e" />
            <ellipse cx="32" cy="34" rx="16" ry="18" fill="#22c55e" stroke="#15803d" strokeWidth="1.5" />
            <path d="M 16 26 Q 32 10 48 26 L 46 20 Q 32 4 18 20 Z" fill="#78350f" />
            <polygon points="32,4 40,2 48,16" fill="#78350f" />
            <ellipse cx="25" cy="32" rx="3.5" ry="3" fill="#facc15" />
            <circle cx="26" cy="32" r="1.5" fill="#78350f" />
            <ellipse cx="39" cy="32" rx="3.5" ry="3" fill="#facc15" />
            <circle cx="38" cy="32" r="1.5" fill="#78350f" />
            <polygon points="32,30 29,40 33,40" fill="#16a34a" />
            <path d="M 24 46 Q 32 52 40 46" stroke="#0f172a" strokeWidth="2" fill="#7f1d1d" />
            <polygon points="26,45 28,48 30,45" fill="#ffffff" />
            <polygon points="34,45 36,48 38,45" fill="#ffffff" />
          </svg>
        );

      case 'orc':
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#3b0764" />
            <path d="M 12 28 Q 16 8 32 8 Q 48 8 52 28 L 52 34 L 12 34 Z" fill="#475569" stroke="#0f172a" strokeWidth="1.5" />
            <path d="M 14 26 Q 4 20 6 12 Q 12 18 16 22" fill="#cbd5e1" stroke="#334155" strokeWidth="1" />
            <path d="M 50 26 Q 60 20 58 12 Q 52 18 48 22" fill="#cbd5e1" stroke="#334155" strokeWidth="1" />
            <rect x="22" y="16" width="20" height="4" fill="#94a3b8" />
            <path d="M 16 32 Q 14 50 32 54 Q 50 50 48 32 Z" fill="#65a30d" stroke="#365314" strokeWidth="1.5" />
            <ellipse cx="24" cy="36" rx="3.5" ry="2" fill="#ef4444" />
            <circle cx="24" cy="36" r="1" fill="#fee2e2" />
            <ellipse cx="40" cy="36" rx="3.5" ry="2" fill="#ef4444" />
            <circle cx="40" cy="36" r="1" fill="#fee2e2" />
            <path d="M 21 33 L 28 34" stroke="#1c1917" strokeWidth="2" />
            <path d="M 36 34 L 43 33" stroke="#1c1917" strokeWidth="2" />
            <path d="M 22 50 L 25 40 L 28 50" fill="#f8fafc" stroke="#365314" strokeWidth="1" />
            <path d="M 42 50 L 39 40 L 36 50" fill="#f8fafc" stroke="#365314" strokeWidth="1" />
            <path d="M 26 48 Q 32 50 38 48" stroke="#1c1917" strokeWidth="2" fill="#450a0a" />
          </svg>
        );

      case 'elemental':
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#450a0a" />
            <circle cx="32" cy="32" r="28" fill="#f97316" opacity="0.3" />
            <circle cx="32" cy="32" r="22" fill="#ea580c" opacity="0.4" />
            <polygon points="12,18 16,10 20,20" fill="#fde047" />
            <polygon points="46,14 52,8 50,22" fill="#fde047" />
            <polygon points="10,44 18,52 14,38" fill="#fde047" />
            <polygon points="50,46 54,38 46,52" fill="#fde047" />
            <circle cx="32" cy="32" r="16" fill="#fbbf24" stroke="#f59e0b" strokeWidth="2" />
            <circle cx="32" cy="32" r="10" fill="#ffffff" />
            <ellipse cx="26" cy="30" rx="3" ry="2" fill="#7f1d1d" />
            <circle cx="26" cy="30" r="1" fill="#ffffff" />
            <ellipse cx="38" cy="30" rx="3" ry="2" fill="#7f1d1d" />
            <circle cx="38" cy="30" r="1" fill="#ffffff" />
            <path d="M 28 38 Q 32 40 36 38" stroke="#7f1d1d" strokeWidth="2" fill="none" />
          </svg>
        );

      case 'mini_boss_preludio':
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#1e293b" />
            <rect x="52" y="8" width="4" height="50" fill="#78350f" />
            <polygon points="50,16 54,4 60,18" fill="#cbd5e1" />
            <rect x="4" y="34" width="12" height="26" fill="#334155" stroke="#94a3b8" strokeWidth="2" />
            <rect x="8" y="42" width="4" height="10" fill="#eab308" />
            <rect x="16" y="44" width="32" height="20" fill="#475569" stroke="#eab308" strokeWidth="1.5" />
            <ellipse cx="32" cy="30" rx="14" ry="15" fill="#64748b" stroke="#334155" strokeWidth="2" />
            <polygon points="28,16 32,6 36,16" fill="#94a3b8" />
            <rect x="22" y="26" width="20" height="7" fill="#0f172a" />
            <rect x="24" y="28" width="5" height="3" fill="#f59e0b" />
            <rect x="35" y="28" width="5" height="3" fill="#f59e0b" />
          </svg>
        );

      case 'mini_boss_desafio':
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#18181b" />
            <polygon points="14,38 6,62 24,62" fill="#4c1d95" />
            <polygon points="50,38 58,62 40,62" fill="#4c1d95" />
            <rect x="52" y="10" width="5" height="40" fill="#e2e8f0" />
            <rect x="48" y="48" width="12" height="3" fill="#eab308" />
            <rect x="14" y="42" width="36" height="22" fill="#27272a" stroke="#eab308" strokeWidth="1.5" />
            <polygon points="26,18 32,6 38,18" fill="#dc2626" />
            <ellipse cx="32" cy="30" rx="13" ry="14" fill="#3f3f46" stroke="#52525b" strokeWidth="2" />
            <rect x="22" y="26" width="20" height="6" fill="#090d16" />
            <rect x="24" y="28" width="5" height="2" fill="#ef4444" />
            <rect x="35" y="28" width="5" height="2" fill="#ef4444" />
          </svg>
        );

      case 'mini_boss_terra':
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#1c1917" />
            <rect x="10" y="40" width="44" height="24" fill="#57534e" stroke="#78350f" strokeWidth="2" />
            <rect x="10" y="40" width="12" height="8" fill="#15803d" />
            <rect x="42" y="42" width="12" height="7" fill="#16a34a" />
            <circle cx="32" cy="52" r="6" fill="#22c55e" stroke="#15803d" strokeWidth="2" />
            <rect x="18" y="16" width="28" height="24" fill="#44403c" stroke="#57534e" strokeWidth="2" />
            <rect x="22" y="14" width="10" height="5" fill="#16a34a" />
            <rect x="23" y="26" width="5" height="5" fill="#22c55e" />
            <rect x="36" y="26" width="5" height="5" fill="#22c55e" />
          </svg>
        );

      case 'mini_boss_fogo':
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#290707" />
            <rect x="52" y="12" width="4" height="48" fill="#44403c" />
            <polygon points="54,14 62,10 62,32" fill="#ea580c" />
            <rect x="14" y="42" width="36" height="22" fill="#7f1d1d" stroke="#292524" strokeWidth="2" />
            <rect x="24" y="48" width="16" height="10" fill="#ea580c" />
            <rect x="28" y="50" width="8" height="6" fill="#fde047" />
            <polygon points="20,24 10,8 25,18" fill="#f59e0b" />
            <polygon points="44,24 54,8 39,18" fill="#f59e0b" />
            <ellipse cx="32" cy="29" rx="14" ry="14" fill="#b91c1c" stroke="#450a0a" strokeWidth="2" />
            <rect x="22" y="26" width="6" height="4" fill="#fde047" />
            <rect x="36" y="26" width="6" height="4" fill="#fde047" />
          </svg>
        );

      case 'mini_boss_agua':
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#082f49" />
            <rect x="52" y="20" width="4" height="42" fill="#0284c7" />
            <rect x="46" y="20" width="16" height="3" fill="#67e8f9" />
            <rect x="46" y="10" width="3" height="10" fill="#bae6fd" />
            <rect x="52" y="7" width="4" height="13" fill="#bae6fd" />
            <rect x="59" y="10" width="3" height="10" fill="#bae6fd" />
            <ellipse cx="32" cy="34" rx="18" ry="18" fill="#0284c7" />
            <rect x="20" y="44" width="24" height="20" fill="#06b6d4" />
            <ellipse cx="32" cy="29" rx="12" ry="13" fill="#bae6fd" />
            <rect x="22" y="17" width="20" height="3" fill="#facc15" />
            <circle cx="32" cy="16" r="3" fill="#22d3ee" />
            <rect x="24" y="27" width="5" height="4" fill="#0369a1" />
            <rect x="35" y="27" width="5" height="4" fill="#0369a1" />
          </svg>
        );

      case 'mini_boss_ar':
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#0369a1" />
            <ellipse cx="32" cy="54" rx="22" ry="6" fill="#38bdf8" />
            <ellipse cx="32" cy="48" rx="18" ry="5" fill="#bae6fd" />
            <ellipse cx="32" cy="48" rx="16" ry="12" fill="#ca8a04" />
            <ellipse cx="32" cy="27" rx="12" ry="12" fill="#fef08a" stroke="#eab308" strokeWidth="2" />
            <rect x="24" y="25" width="5" height="4" fill="#2563eb" />
            <rect x="35" y="25" width="5" height="4" fill="#2563eb" />
          </svg>
        );

      case 'mini_boss_final':
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#090d16" />
            <rect x="52" y="10" width="4" height="52" fill="#581c87" />
            <polygon points="54,10 34,20 58,24" fill="#dc2626" />
            <polygon points="14,42 6,64 26,64" fill="#3b0764" />
            <polygon points="50,42 58,64 38,64" fill="#3b0764" />
            <rect x="18" y="42" width="28" height="22" fill="#581c87" />
            <polygon points="22,24 14,6 27,18" fill="#a855f7" />
            <polygon points="42,24 50,6 37,18" fill="#a855f7" />
            <ellipse cx="32" cy="30" rx="13" ry="13" fill="#6b21a8" />
            <rect x="24" y="28" width="5" height="3" fill="#ef4444" />
            <rect x="35" y="28" width="5" height="3" fill="#ef4444" />
          </svg>
        );

      case 'boss_preludio':
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#1e293b" />
            {/* Asas de Gargula */}
            <path d="M 6 36 L 2 16 L 24 24 Z" fill="#475569" stroke="#334155" strokeWidth="1.5" />
            <path d="M 58 36 L 62 16 L 40 24 Z" fill="#475569" stroke="#334155" strokeWidth="1.5" />
            {/* Corpo de Pedra */}
            <path d="M 20 20 Q 32 14 44 20 L 48 48 Q 32 58 16 48 Z" fill="#64748b" stroke="#334155" strokeWidth="1.5" />
            {/* Chifres */}
            <polygon points="22,20 18,8 26,16" fill="#334155" />
            <polygon points="42,20 46,8 38,16" fill="#334155" />
            {/* Olhos de Rubi */}
            <circle cx="26" cy="28" r="3" fill="#ef4444" />
            <circle cx="38" cy="28" r="3" fill="#ef4444" />
            <circle cx="26" cy="28" r="1" fill="#fecaca" />
            <circle cx="38" cy="28" r="1" fill="#fecaca" />
            {/* Boca pontiaguda de pedra */}
            <path d="M 26 40 Q 32 44 38 40" stroke="#0f172a" strokeWidth="2" fill="none" />
          </svg>
        );

      case 'boss_desafio':
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#09090b" />
            <circle cx="32" cy="32" r="28" fill="#7e22ce" opacity="0.3" />
            {/* Elmo de Cavaleiro Negro */}
            <path d="M 18 18 Q 32 10 46 18 L 48 50 Q 32 60 16 50 Z" fill="#18181b" stroke="#3f3f46" strokeWidth="2" />
            {/* Coroa Dourada do Elmo */}
            <polygon points="22,18 25,10 28,16 32,8 36,16 39,10 42,18" fill="#eab308" stroke="#ca8a04" strokeWidth="1" />
            {/* Visor carmesim brilhante */}
            <rect x="20" y="28" width="24" height="5" rx="1" fill="#ef4444" stroke="#991b1b" strokeWidth="1" />
            <rect x="26" y="29" width="12" height="3" fill="#fef2f2" />
            {/* Detalhes de armadura */}
            <line x1="32" y1="36" x2="32" y2="48" stroke="#eab308" strokeWidth="2" />
            <line x1="24" y1="44" x2="40" y2="44" stroke="#eab308" strokeWidth="1.5" />
          </svg>
        );

      case 'boss_final':
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#1e1b4b" />
            {/* Vazio e Chamas Negras */}
            <circle cx="32" cy="32" r="28" fill="#581c87" opacity="0.4" />
            <path d="M 8 20 Q 2 4 16 8 Q 24 16 28 22" fill="#7e22ce" stroke="#581c87" strokeWidth="1.5" />
            <path d="M 56 20 Q 62 4 48 8 Q 40 16 36 22" fill="#7e22ce" stroke="#581c87" strokeWidth="1.5" />
            {/* Capa e Forma de Chaos */}
            <path d="M 14 18 Q 32 6 50 18 L 54 48 Q 32 62 10 48 Z" fill="#0f172a" stroke="#dc2626" strokeWidth="2" />
            {/* Nucleo Flamejante */}
            <circle cx="32" cy="36" r="8" fill="#dc2626" />
            <circle cx="32" cy="36" r="5" fill="#f97316" />
            <circle cx="32" cy="36" r="2" fill="#fef08a" />
            {/* Olhos Cosmicos */}
            <circle cx="26" cy="24" r="3" fill="#f59e0b" />
            <circle cx="38" cy="24" r="3" fill="#f59e0b" />
            <circle cx="26" cy="24" r="1.5" fill="#ffffff" />
            <circle cx="38" cy="24" r="1.5" fill="#ffffff" />
          </svg>
        );

      case 'boss':
      default:
        if (emoji) {
          return (
            <div className="w-full h-full flex items-center justify-center bg-slate-900/90 text-3xl select-none">
              <span>{emoji}</span>
            </div>
          );
        }
        return (
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ imageRendering: 'pixelated' }}>
            <rect width="64" height="64" fill="#18181b" />
            <circle cx="32" cy="32" r="28" fill="#dc2626" opacity="0.25" />
            <path d="M 20 20 Q 8 6 10 2 Q 18 8 26 14" fill="#ca8a04" stroke="#78350f" strokeWidth="1.5" />
            <path d="M 44 20 Q 56 6 54 2 Q 46 8 38 14" fill="#ca8a04" stroke="#78350f" strokeWidth="1.5" />
            <path d="M 18 16 Q 32 10 46 16 L 50 36 Q 44 56 32 60 Q 20 56 14 36 Z" fill="#991b1b" stroke="#450a0a" strokeWidth="2" />
            <path d="M 32 12 L 32 44" stroke="#facc15" strokeWidth="2" strokeDasharray="3 2" />
            <polygon points="20,28 28,30 22,34" fill="#facc15" stroke="#78350f" strokeWidth="1" />
            <line x1="24" y1="28" x2="24" y2="34" stroke="#000" strokeWidth="1.5" />
            <polygon points="44,28 36,30 42,34" fill="#facc15" stroke="#78350f" strokeWidth="1" />
            <line x1="40" y1="28" x2="40" y2="34" stroke="#000" strokeWidth="1.5" />
            <circle cx="28" cy="48" r="2" fill="#450a0a" />
            <circle cx="36" cy="48" r="2" fill="#450a0a" />
            <path d="M 22 52 Q 32 56 42 52" stroke="#450a0a" strokeWidth="2" fill="none" />
            <polygon points="26,52 28,56 30,52" fill="#fff" />
            <polygon points="34,52 36,56 38,52" fill="#fff" />
          </svg>
        );
    }
  };

  const hasSize = className && (className.includes('w-') || className.includes('size-'));
  const sizeClass = hasSize ? '' : 'w-16 h-16 md:w-20 md:h-20';
  const frameClass = isBossPortrait
    ? 'border-[#facc15] shadow-[inset_0_0_0_1px_#000,0_0_12px_rgba(250,204,21,0.45)]'
    : isRarePortrait
      ? 'border-emerald-400 shadow-[inset_0_0_0_1px_#000,0_0_10px_rgba(52,211,153,0.4)]'
      : 'border-red-400 shadow-[inset_0_0_0_1px_#000,0_2px_6px_rgba(0,0,0,0.85)]';

  return (
    <div
      className={`relative shrink-0 rounded-lg overflow-hidden border-[2px] ${frameClass} bg-[#020617] ${sizeClass} ${className}`}
    >
      {pixelPortraitUrl ? (
        <img
          src={pixelPortraitUrl}
          alt={normalizedKey}
          draggable={false}
          className="w-full h-full object-cover select-none"
          style={{ imageRendering: 'pixelated' }}
        />
      ) : (
        renderEnemyArt()
      )}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 ${
          isBossPortrait
            ? 'shadow-[inset_0_0_10px_rgba(250,204,21,0.28)]'
            : 'shadow-[inset_0_0_10px_rgba(0,0,0,0.5)]'
        }`}
      />
    </div>
  );
};

export interface UnitAvatarProps {
  unit?: {
    id?: string;
    isPlayer?: boolean;
    heroClass?: HeroClass;
    enemyType?: EnemyType | string;
    type?: EnemyType | string;
    isBoss?: boolean;
    isMiniBoss?: boolean;
    emoji?: string;
    name?: string;
  };
  heroClass?: HeroClass;
  enemyType?: EnemyType | string;
  emoji?: string;
  isPlayer?: boolean;
  className?: string;
  hideBadge?: boolean;
}

export const UnitAvatar: React.FC<UnitAvatarProps> = React.memo(({
  unit,
  heroClass,
  enemyType,
  emoji,
  isPlayer,
  className = '',
  hideBadge = true,
}) => {
  const actualIsPlayer = isPlayer ?? unit?.isPlayer ?? (!!heroClass || !!unit?.heroClass);
  const actualClass = heroClass ?? unit?.heroClass;
  const unitIdLower = (unit?.id || '').toLowerCase();
  const isMiniBossUnit = Boolean(unit?.isMiniBoss) || unitIdLower.startsWith('mini_boss_') || String(unit?.type || '').toLowerCase().startsWith('mini_boss_') || String(unit?.enemyType || '').toLowerCase().startsWith('mini_boss_');
  const isBossUnit = unit?.isBoss || isMiniBossUnit || String(unit?.type || '').startsWith('boss') || String(unit?.enemyType || '').startsWith('boss') || unitIdLower.includes('boss');
  const rawUnitEnemyType = unit?.enemyType || unit?.type || '';
  const resolvedUnitEnemyType = isMiniBossUnit
    ? (String(rawUnitEnemyType).toLowerCase().startsWith('mini_boss_')
        ? rawUnitEnemyType
        : (unitIdLower.startsWith('mini_boss_') ? unit?.id : rawUnitEnemyType || unit?.name))
    : (rawUnitEnemyType || unit?.name);
  const actualEnemyType = enemyType ?? (isBossUnit ? resolvedUnitEnemyType : (unit?.enemyType ?? unit?.type ?? unit?.name));
  const actualEmoji = emoji ?? unit?.emoji ?? '';

  if (actualClass) {
    return (
      <HeroPortrait
        heroClass={actualClass}
        emoji={actualEmoji}
        hideBadge={hideBadge}
        className={className}
      />
    );
  }

  if (!actualIsPlayer) {
    return (
      <EnemyPortrait
        enemyType={actualEnemyType || 'slime'}
        emoji={actualEmoji}
        className={className}
      />
    );
  }

  return (
    <div className={`flex items-center justify-center shrink-0 bg-slate-900 border border-slate-700 ${className}`}>
      <span className="text-xs font-mono font-bold text-yellow-400 select-none">
        {unit?.name?.slice(0, 3)?.toUpperCase() || 'UNT'}
      </span>
    </div>
  );
}, (prev, next) => (
  prev.heroClass === next.heroClass &&
  prev.enemyType === next.enemyType &&
  prev.emoji === next.emoji &&
  prev.isPlayer === next.isPlayer &&
  prev.className === next.className &&
  prev.hideBadge === next.hideBadge &&
  prev.unit?.id === next.unit?.id &&
  prev.unit?.isPlayer === next.unit?.isPlayer &&
  prev.unit?.heroClass === next.unit?.heroClass &&
  prev.unit?.enemyType === next.unit?.enemyType &&
  prev.unit?.type === next.unit?.type &&
  prev.unit?.isMiniBoss === next.unit?.isMiniBoss &&
  prev.unit?.emoji === next.unit?.emoji &&
  prev.unit?.name === next.unit?.name
));

