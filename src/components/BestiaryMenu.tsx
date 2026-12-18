import React, { useState, useEffect, useMemo } from 'react';
import { BESTIARY_CATALOG, BestiaryEntry } from '../utils/bestiaryData';
import { EnemyPortrait } from './HeroPortrait';
import { soundFX } from '../utils/audio';
import { useDeviceMode } from '../context/DeviceModeContext';

interface BestiaryMenuProps {
  onBack: () => void;
  defeatedEnemies?: string[];
}

type BestiaryCategory = 'TODOS' | 'COMUNS' | 'CHEFES' | 'LENDARIOS';

export const BestiaryMenu: React.FC<BestiaryMenuProps> = ({ onBack }) => {
  const { isMobile } = useDeviceMode();
  const [activeCategory, setActiveCategory] = useState<BestiaryCategory>('TODOS');
  const [selectedIndex, setSelectedIndex] = useState<number>(0);

  const categories: BestiaryCategory[] = ['TODOS', 'COMUNS', 'CHEFES', 'LENDARIOS'];

  // Filter entries based on active category
  const filteredCatalog: BestiaryEntry[] = useMemo(() => {
    if (activeCategory === 'TODOS') return BESTIARY_CATALOG;
    if (activeCategory === 'COMUNS') return BESTIARY_CATALOG.filter(e => e.category === 'COMUM');
    if (activeCategory === 'CHEFES') return BESTIARY_CATALOG.filter(e => e.category === 'CHEFE');
    if (activeCategory === 'LENDARIOS') return BESTIARY_CATALOG.filter(e => e.category === 'LENDARIO');
    return BESTIARY_CATALOG;
  }, [activeCategory]);

  const selectedEnemy: BestiaryEntry | undefined = filteredCatalog[selectedIndex] || filteredCatalog[0];

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'm' || e.key === 'M') {
        soundFX.playCancel();
        onBack();
        return;
      }

      // Cycle category with Q / E
      if (e.key === 'q' || e.key === 'Q') {
        soundFX.playCursor();
        setActiveCategory(prev => {
          const idx = categories.indexOf(prev);
          const nextIdx = (idx - 1 + categories.length) % categories.length;
          return categories[nextIdx];
        });
        setSelectedIndex(0);
        return;
      }

      if (e.key === 'e' || e.key === 'E') {
        soundFX.playCursor();
        setActiveCategory(prev => {
          const idx = categories.indexOf(prev);
          const nextIdx = (idx + 1) % categories.length;
          return categories[nextIdx];
        });
        setSelectedIndex(0);
        return;
      }

      // Vertical list navigation
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        soundFX.playCursor();
        setSelectedIndex(prev => (prev - 1 + filteredCatalog.length) % filteredCatalog.length);
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        soundFX.playCursor();
        setSelectedIndex(prev => (prev + 1) % filteredCatalog.length);
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        soundFX.playCursor();
        setActiveCategory(prev => {
          const idx = categories.indexOf(prev);
          const nextIdx = (idx - 1 + categories.length) % categories.length;
          return categories[nextIdx];
        });
        setSelectedIndex(0);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        soundFX.playCursor();
        setActiveCategory(prev => {
          const idx = categories.indexOf(prev);
          const nextIdx = (idx + 1) % categories.length;
          return categories[nextIdx];
        });
        setSelectedIndex(0);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [filteredCatalog.length, categories, onBack]);

  return (
    <div
      id="ff6_bestiary_screen"
      className="absolute inset-0 rounded-lg border-2 border-slate-300 p-2.5 sm:p-3 md:p-5 z-40 flex flex-col font-mono uppercase font-black overflow-hidden shadow-2xl"
      style={{
        background: 'linear-gradient(to bottom, #1d2b7a 0%, #0d1645 50%, #050824 100%)',
      }}
    >
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-blue-400/40 pb-2 mb-2 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <button
            id="ff6_bestiary_back_btn"
            onClick={() => {
              soundFX.playCancel();
              onBack();
            }}
            className={`${isMobile ? 'min-h-[44px] text-[24px] leading-[18px]' : 'min-h-[38px] text-base sm:text-lg md:text-xl'} text-yellow-400 hover:text-white font-mono font-black flex items-center gap-2 cursor-pointer transition-colors px-1`}
          >
            <span>◄</span>
            <span>VOLTAR</span>
          </button>

          <div className={`text-white font-black uppercase tracking-wider ${isMobile ? 'text-[28px] leading-[22px]' : 'text-base sm:text-xl md:text-2xl'}`}>
            BESTIÁRIO
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-1.5 flex-nowrap overflow-x-auto custom-scrollbar pb-0.5 sm:pb-0">
          {categories.map(cat => {
            const isCatActive = activeCategory === cat;
            return (
              <button
                key={cat}
                id={`ff6_bestiary_tab_${cat.toLowerCase()}`}
                onClick={() => {
                  soundFX.playCursor();
                  setActiveCategory(cat);
                  setSelectedIndex(0);
                }}
                className={`${isMobile ? 'min-h-[44px] px-3 py-1.5 text-[22px] leading-[18px]' : 'min-h-[38px] px-2.5 sm:px-3 py-1 text-xs sm:text-sm md:text-base'} rounded font-black transition-colors cursor-pointer shrink-0 ${
                  isCatActive
                    ? 'bg-blue-600 text-yellow-300 border border-yellow-400'
                    : 'text-slate-300 hover:text-white hover:bg-blue-900/50 border border-transparent'
                }`}
              >
                {cat === 'LENDARIOS' ? 'LENDÁRIOS' : cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Area */}
      <div
        className={`flex-1 min-h-0 ${
          isMobile
            ? 'flex flex-col gap-2 overflow-hidden'
            : 'flex flex-col md:grid md:grid-cols-12 gap-3 overflow-hidden'
        }`}
      >
        {/* Left Column: Simple Enemy List */}
        <div
          id="ff6_bestiary_enemy_list"
          className={`${
            isMobile
              ? 'max-h-[25dvh] shrink-0'
              : 'max-h-[26dvh] md:max-h-none md:col-span-4 shrink-0 md:shrink'
          } rounded border border-blue-500/40 p-1.5 sm:p-2 bg-black/40 flex flex-col gap-1 sm:gap-1.5 overflow-y-auto custom-scrollbar`}
        >
          {filteredCatalog.map((enemy, idx) => {
            const isSelected = selectedIndex === idx;

            return (
              <button
                key={`bestiary_enemy_${enemy.id}_${idx}`}
                id={`ff6_bestiary_item_${enemy.id}`}
                onClick={() => {
                  soundFX.playCursor();
                  setSelectedIndex(idx);
                }}
                className={`w-full ${isMobile ? 'min-h-[46px] px-3 py-2 text-[22px] leading-[18px]' : 'min-h-[38px] px-2.5 py-1.5 sm:py-2 text-xs sm:text-sm md:text-base'} flex items-center gap-2 rounded text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-blue-600 text-white font-black'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                <span className={`w-4 shrink-0 text-yellow-400 ${isMobile ? 'text-[22px]' : 'text-sm sm:text-base'}`}>
                  {isSelected ? '►' : ' '}
                </span>
                <span className="truncate flex-1 font-bold">
                  {enemy.name}
                </span>
                <span className={`${isMobile ? 'text-[20px] leading-[16px]' : 'text-[11px] sm:text-xs md:text-sm'} text-cyan-300 shrink-0 font-normal`}>
                  HP {enemy.hp}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right Column: Clean Dossier */}
        {selectedEnemy && (
          <div
            id="ff6_bestiary_dossier"
            className={`${
              isMobile ? 'flex-1 min-h-0 text-[22px] leading-[20px]' : 'flex-1 min-h-0 md:col-span-8 text-xs sm:text-sm md:text-base'
            } rounded border border-blue-500/40 p-2.5 sm:p-3.5 bg-black/40 flex flex-col justify-between overflow-y-auto custom-scrollbar gap-2.5 sm:gap-3`}
          >
            {/* Header: Portrait + Basic Identity */}
            <div className="flex items-center gap-2.5 sm:gap-3.5 pb-2 sm:pb-2.5 border-b border-blue-400/30">
              <div className="w-14 h-14 sm:w-20 sm:h-20 md:w-24 md:h-24 shrink-0 rounded border border-slate-400 bg-slate-950 p-1">
                <EnemyPortrait enemyType={selectedEnemy.id} emoji={selectedEnemy.emoji} className="w-full h-full" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`${isMobile ? 'text-[26px] leading-[20px]' : 'text-base sm:text-xl md:text-2xl'} font-black text-white truncate`}>
                    {selectedEnemy.name}
                  </span>
                  <span className={`${isMobile ? 'text-[18px] leading-[14px]' : 'text-[10px] sm:text-xs'} px-2 py-0.5 rounded bg-blue-950 border border-blue-400 text-yellow-300 shrink-0`}>
                    {selectedEnemy.category === 'LENDARIO' ? 'LENDÁRIO' : selectedEnemy.category}
                  </span>
                </div>

                <div className={`text-yellow-400 ${isMobile ? 'text-[20px] leading-[18px]' : 'text-xs sm:text-sm md:text-base'} mt-0.5 sm:mt-1 font-normal truncate`}>
                  * {selectedEnemy.subtitle} *
                </div>

                <div className={`flex items-center gap-4 sm:gap-5 ${isMobile ? 'text-[20px] leading-[16px]' : 'text-xs sm:text-sm md:text-base'} text-cyan-300 mt-1 font-normal`}>
                  <span>EXP: {selectedEnemy.exp}</span>
                  <span>OURO: {selectedEnemy.gold} GP</span>
                </div>
              </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-black/50 p-2 sm:p-2.5 rounded border border-slate-700 text-center">
              <div>
                <div className={`text-slate-400 ${isMobile ? 'text-[18px] leading-[14px]' : 'text-[11px] sm:text-xs md:text-sm'}`}>HP</div>
                <div className={`text-green-400 font-bold ${isMobile ? 'text-[24px] leading-[18px]' : 'text-sm sm:text-base md:text-lg'}`}>{selectedEnemy.hp}</div>
              </div>
              <div>
                <div className={`text-slate-400 ${isMobile ? 'text-[18px] leading-[14px]' : 'text-[11px] sm:text-xs md:text-sm'}`}>POD BAT</div>
                <div className={`text-yellow-400 font-bold ${isMobile ? 'text-[24px] leading-[18px]' : 'text-sm sm:text-base md:text-lg'}`}>{selectedEnemy.attack}</div>
              </div>
              <div>
                <div className={`text-slate-400 ${isMobile ? 'text-[18px] leading-[14px]' : 'text-[11px] sm:text-xs md:text-sm'}`}>DEFESA</div>
                <div className={`text-white font-bold ${isMobile ? 'text-[24px] leading-[18px]' : 'text-sm sm:text-base md:text-lg'}`}>{selectedEnemy.defense}</div>
              </div>
              <div>
                <div className={`text-slate-400 ${isMobile ? 'text-[18px] leading-[14px]' : 'text-[11px] sm:text-xs md:text-sm'}`}>VELOC</div>
                <div className={`text-orange-400 font-bold ${isMobile ? 'text-[24px] leading-[18px]' : 'text-sm sm:text-base md:text-lg'}`}>{selectedEnemy.speed}</div>
              </div>
              <div>
                <div className={`text-slate-400 ${isMobile ? 'text-[18px] leading-[14px]' : 'text-[11px] sm:text-xs md:text-sm'}`}>VIGOR</div>
                <div className={`text-rose-300 font-bold ${isMobile ? 'text-[24px] leading-[18px]' : 'text-sm sm:text-base md:text-lg'}`}>{selectedEnemy.vigor}</div>
              </div>
              <div>
                <div className={`text-slate-400 ${isMobile ? 'text-[18px] leading-[14px]' : 'text-[11px] sm:text-xs md:text-sm'}`}>POD MAG</div>
                <div className={`text-fuchsia-300 font-bold ${isMobile ? 'text-[24px] leading-[18px]' : 'text-sm sm:text-base md:text-lg'}`}>{selectedEnemy.magPwr}</div>
              </div>
              <div>
                <div className={`text-slate-400 ${isMobile ? 'text-[18px] leading-[14px]' : 'text-[11px] sm:text-xs md:text-sm'}`}>DEF MAG</div>
                <div className={`text-purple-300 font-bold ${isMobile ? 'text-[24px] leading-[18px]' : 'text-sm sm:text-base md:text-lg'}`}>{selectedEnemy.magDef}</div>
              </div>
              <div>
                <div className={`text-slate-400 ${isMobile ? 'text-[18px] leading-[14px]' : 'text-[11px] sm:text-xs md:text-sm'}`}>MP</div>
                <div className={`text-cyan-400 font-bold ${isMobile ? 'text-[24px] leading-[18px]' : 'text-sm sm:text-base md:text-lg'}`}>{selectedEnemy.mp}</div>
              </div>
            </div>

            {/* Info Lines */}
            <div className={`flex flex-col gap-1 sm:gap-1.5 ${isMobile ? 'text-[22px] leading-[20px]' : 'text-xs sm:text-sm md:text-base'}`}>
              <div>
                <span className="text-yellow-400 font-black">HABITAT: </span>
                <span className="text-slate-200 font-normal">{selectedEnemy.habitat}</span>
              </div>
              <div>
                <span className="text-red-400 font-black">FRAQUEZA: </span>
                <span className="text-slate-200 font-normal">{selectedEnemy.weakness}</span>
              </div>
              <div>
                <span className="text-emerald-400 font-black">DROPS: </span>
                <span className="text-slate-200 font-normal">{selectedEnemy.drops}</span>
              </div>
            </div>

            {/* Sarcastic Lore Description */}
            <div className="bg-blue-950/60 p-2.5 sm:p-3 rounded border border-blue-500/30 flex flex-col gap-1 sm:gap-1.5">
              <div className={`text-yellow-400 ${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs sm:text-sm md:text-base'} font-bold`}>
                ► RELATÓRIO DE BATALHA:
              </div>
              <p className={`text-slate-100 ${isMobile ? 'text-[22px] leading-[20px]' : 'text-xs sm:text-sm md:text-base leading-relaxed'} font-normal`}>
                {selectedEnemy.sarcasticLore}
              </p>
            </div>

            {/* Parody Battle Tip */}
            <div className={`bg-black/40 p-2 sm:p-2.5 rounded border border-amber-600/40 flex items-start gap-2 ${isMobile ? 'text-[22px] leading-[20px]' : 'text-xs sm:text-sm md:text-base'}`}>
              <span className="text-yellow-400 font-bold shrink-0">DICA:</span>
              <p className={`text-amber-200/95 font-normal ${isMobile ? 'leading-[20px]' : 'leading-snug'}`}>
                {selectedEnemy.parodyTip}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
