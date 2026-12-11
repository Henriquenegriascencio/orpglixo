import React, { useEffect, useRef, useState } from 'react';
import { HeroClass, Hero, Weapon } from '../types';
import { HeroPortrait } from './HeroPortrait';
import { applyEquipmentToHero } from '../utils/equipmentData';

type CharacterCreationProps = {
  onComplete: (party: Hero[], options?: { lifyeMode?: boolean }) => void;
  lifyeUnlocked?: boolean;
};

const CLASS_INFO: Record<string, { emoji: string, weapon: Weapon, stats: any, desc: string, role: string, startingMagics: string[] }> = {
  'Guerreiro': {
    emoji: '',
    desc: 'O tanque do grupo. Possui altissima defesa, usa armaduras pesadas e armas de combate com alto dano fisico.',
    role: 'Tanque e Dano Fisico',
    weapon: { id: 'w_sword_warr', name: 'Espada de Ferro', type: 'espada', range: 1, damage: 24 },
    stats: { hp: 140, maxHp: 140, mp: 10, maxMp: 10, sp: 0, maxSp: 100, batPwr: 32, def: 24, magDef: 12, mBlock: 8, vel: 8, vigor: 26, magPwr: 6, mov: 3, for: 26, int: 6 },
    startingMagics: []
  },
  'Ladrao': {
    emoji: '',
    desc: 'Extremamente rapido e com a mais alta taxa de fuga em batalhas. Torna-se peca-chave estrategica.',
    role: 'Agilidade e Alta Fuga',
    weapon: { id: 'w_dagger_thief', name: 'Adaga de Cobre', type: 'espada', range: 1, damage: 18 },
    stats: { hp: 85, maxHp: 85, mp: 25, maxMp: 25, sp: 0, maxSp: 100, batPwr: 22, def: 12, magDef: 14, mBlock: 16, vel: 18, vigor: 16, magPwr: 10, mov: 4, for: 16, int: 10 },
    startingMagics: []
  },
  'Monge': {
    emoji: '',
    desc: 'Lutador desarmado. Causa dano com os punhos e ganha agilidade sem armaduras pesadas.',
    role: 'Artes Marciais e Dano Desarmado',
    weapon: { id: 'w_fist_monk', name: 'Punhos Vazios', type: 'punho', range: 1, damage: 18 },
    stats: { hp: 100, maxHp: 100, mp: 20, maxMp: 20, sp: 0, maxSp: 100, batPwr: 22, def: 13, magDef: 10, mBlock: 10, vel: 13, vigor: 20, magPwr: 8, mov: 4, for: 20, int: 8 },
    startingMagics: []
  },
  'Mago Branco': {
    emoji: '',
    desc: 'O curador do grupo. Especialista em magias de restauracao de HP, cura de condicoes e barreiras protetoras.',
    role: 'Cura e Suporte Sagrado',
    weapon: { id: 'w_staff_white', name: 'Maca de Carvalho', type: 'cajado', range: 2, damage: 12 },
    stats: { hp: 70, maxHp: 70, mp: 50, maxMp: 50, sp: 0, maxSp: 100, batPwr: 12, def: 8, magDef: 24, mBlock: 22, vel: 9, vigor: 8, magPwr: 26, mov: 3, for: 8, int: 26 },
    startingMagics: ['cura', 'antidoto_magico']
  },
  'Mago Negro': {
    emoji: '',
    desc: 'O especialista em dano magico elemental - Brasa, Gelo e Trovoada - e maleficios arcanos para debilitar inimigos.',
    role: 'Dano Magico Elemental',
    weapon: { id: 'w_staff_black', name: 'Cajado Arcano', type: 'cajado', range: 3, damage: 10, aoe: true },
    stats: { hp: 60, maxHp: 60, mp: 60, maxMp: 60, sp: 0, maxSp: 100, batPwr: 10, def: 6, magDef: 26, mBlock: 24, vel: 10, vigor: 6, magPwr: 30, mov: 3, for: 6, int: 30 },
    startingMagics: ['fogo', 'gelo', 'trovoada']
  },
  'Mago Vermelho': {
    emoji: '',
    desc: 'Pau para toda obra. Consegue usar armas razoaveis, armaduras intermediarias e aprende tanto magias brancas quanto negras.',
    role: 'Versatil Hibrido',
    weapon: { id: 'w_rapier_red', name: 'Florete de Aco', type: 'espada', range: 1, damage: 20 },
    stats: { hp: 90, maxHp: 90, mp: 36, maxMp: 36, sp: 0, maxSp: 100, batPwr: 22, def: 15, magDef: 18, mBlock: 16, vel: 11, vigor: 18, magPwr: 20, mov: 3, for: 18, int: 20 },
    startingMagics: ['fogo', 'cura']
  }
};

const FFWindow = ({ children, className = '' }: { children: React.ReactNode, className?: string }) => (
  <div 
    className={`rounded-lg border-[4px] border-slate-200 p-3 flex flex-col shadow-[inset_0_0_0_2px_#000,0_4px_6px_rgba(0,0,0,0.5)] ${className}`}
    style={{ background: 'linear-gradient(to bottom, #1e3a8a 0%, #000000 100%)' }}
  >
    <div className="h-full w-full flex flex-col items-center justify-between">
      {children}
    </div>
  </div>
);

// Sanitiza texto para manter estritamente caracteres ASCII sem acento
const cleanAscii = (str: string): string => {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9 ]/g, '')
    .toUpperCase();
};

export const CharacterCreation: React.FC<CharacterCreationProps> = ({ onComplete, lifyeUnlocked = false }) => {
  const [party, setParty] = useState<(Hero | null)[]>([null, null, null, null]);
  const [editingSlot, setEditingSlot] = useState<number | null>(null);
  
  const [currentName, setCurrentName] = useState('');
  const [currentClass, setCurrentClass] = useState<HeroClass>('Guerreiro');
  const [lifyeSoloSlot, setLifyeSoloSlot] = useState<number | null>(null);
  const soloLaunchTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (soloLaunchTimerRef.current !== null) {
        window.clearTimeout(soloLaunchTimerRef.current);
      }
    };
  }, []);

  const isClassTaken = (cls: HeroClass) => {
    return party.some((h, i) => h && h.heroClass === cls && i !== editingSlot);
  };
  
  const getFirstAvailableClass = (): HeroClass => {
    const all = Object.keys(CLASS_INFO) as HeroClass[];
    for (const c of all) {
      if (!isClassTaken(c)) return c;
    }
    return 'Guerreiro';
  };

  const handleSlotClick = (index: number) => {
    if (lifyeSoloSlot !== null) return;
    setEditingSlot(index);
    const existing = party[index];
    if (existing) {
      setCurrentName(existing.name);
      setCurrentClass(existing.heroClass);
    } else {
      const autoClass = getFirstAvailableClass();
      setCurrentName('');
      setCurrentClass(autoClass);
    }
  };

  const handleClassChange = (cls: HeroClass) => {
    setCurrentClass(cls);
  };

  const handleSaveHero = () => {
    if (editingSlot === null) return;
    const cleanName = currentName.trim() || `Heroi ${editingSlot + 1}`;

    const info = CLASS_INFO[currentClass] || CLASS_INFO['Guerreiro'];
    const baseHero: Hero = {
      id: party[editingSlot]?.id || `hero_${Date.now()}_${editingSlot}`,
      name: cleanName,
      heroClass: currentClass,
      level: 1,
      exp: 0,
      baseStats: { ...info.stats },
      stats: { ...info.stats },
      weapon: { ...info.weapon },
      emoji: info.emoji,
      skills: [...(info.startingMagics || [])],
      magics: [...(info.startingMagics || [])]
    };
    const newHero = applyEquipmentToHero(baseHero);

    const newParty = [...party];
    newParty[editingSlot] = newHero;
    setParty(newParty);
    setEditingSlot(null);
  };

  const handleStart = () => {
    const finalParty = party.filter(h => h !== null) as Hero[];
    if (finalParty.length === 4) {
      onComplete(finalParty);
    }
  };

  const handleSelectLifyeClass = () => {
    if (lifyeSoloSlot !== null) return;
    const chosenSlot = editingSlot ?? 0;
    const baseHero: Hero = {
      id: `hero_lifye_${Date.now()}`,
      name: 'Lifye',
      heroClass: 'Lifye',
      level: 1,
      exp: 0,
      baseStats: {
        hp: 145,
        maxHp: 145,
        mp: 0,
        maxMp: 0,
        sp: 0,
        maxSp: 100,
        batPwr: 32,
        def: 14,
        magDef: 14,
        mBlock: 18,
        vel: 18,
        vigor: 19,
        magPwr: 0,
        mov: 4,
        evasion: 15,
        for: 19,
        int: 0,
      },
      stats: {
        hp: 145,
        maxHp: 145,
        mp: 0,
        maxMp: 0,
        sp: 0,
        maxSp: 100,
        batPwr: 32,
        def: 14,
        magDef: 14,
        mBlock: 18,
        vel: 18,
        vigor: 19,
        magPwr: 0,
        mov: 4,
        evasion: 15,
        for: 19,
        int: 0,
      },
      weapon: {
        id: 'w_rifle_lifye',
        name: 'Rifle Tatico',
        type: 'ranged',
        range: 5,
        damage: 28,
      },
      emoji: '',
      skills: [],
      magics: [],
    };
    const lifyeHero = applyEquipmentToHero(baseHero);
    const lockedParty: (Hero | null)[] = [null, null, null, null];
    lockedParty[chosenSlot] = lifyeHero;
    setParty(lockedParty);
    setLifyeSoloSlot(chosenSlot);
    setEditingSlot(null);

    soloLaunchTimerRef.current = window.setTimeout(() => {
      onComplete([lifyeHero], { lifyeMode: true });
    }, 650);
  };

  const allFilled = party.every(h => h !== null);
  const filledCount = party.filter(h => h !== null).length;
  const previewName = currentName.trim() || (editingSlot !== null ? `Heroi ${editingSlot + 1}` : 'Heroi');

  return (
    <div className="fixed inset-0 bg-black flex flex-col items-center justify-center p-3 md:p-6 font-mono select-none z-50 overflow-y-auto">

      {/* 4-Column Horizontal Layout for Widescreen */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 md:gap-5 mb-4 w-full max-w-5xl px-2 sm:px-4">
        {party.map((hero, idx) => {
          const isSlotBlocked = lifyeSoloSlot !== null && lifyeSoloSlot !== idx;
          const isSoloLocked = lifyeSoloSlot !== null;
          return (
            <div 
              key={idx} 
              className={isSoloLocked ? 'cursor-not-allowed' : 'cursor-pointer transform hover:scale-105 transition-transform'}
              onClick={() => handleSlotClick(idx)}
            >
              <FFWindow className={`aspect-[4/5] sm:aspect-[3/4] w-full max-h-48 sm:max-h-64 md:max-h-72 mx-auto p-2 sm:p-2.5 md:p-3 flex flex-col justify-between ${isSlotBlocked ? 'opacity-45 grayscale' : ''}`}>
                {hero ? (
                  <>
                    <div className="text-cyan-300 text-[20px] leading-[16px] sm:text-sm uppercase font-black tracking-wider text-center mt-0.5">
                      {hero.heroClass}
                    </div>
                    
                    {/* High-detail character bust */}
                    <div className="my-auto relative flex items-center justify-center py-2">
                      <HeroPortrait
                        heroClass={hero.heroClass}
                        emoji={hero.emoji}
                        name={hero.name}
                        hideBadge={true}
                        className="w-20 h-20 md:w-28 md:h-28 rounded-xl border-[3px] border-slate-100 shadow-[inset_0_0_0_2px_#000,0_8px_16px_rgba(0,0,0,0.8)]"
                      />
                    </div>

                    <div className="flex flex-col items-center justify-center mb-1">
                      <div className="text-white text-[26px] leading-[20px] sm:text-xl font-black tracking-wider uppercase drop-shadow-md text-center">
                        {hero.name}
                      </div>
                    </div>
                  </>
                ) : isSlotBlocked ? (
                  <div className="h-full w-full flex flex-col items-center justify-center gap-2 border-2 border-dashed border-slate-600/70 rounded-lg p-3 bg-black/40">
                    <div className="text-slate-400 text-[24px] leading-[20px] md:text-lg tracking-widest font-black uppercase text-center">
                      Bloqueado
                      <span className="block text-[20px] leading-[16px] sm:text-xs text-slate-500 font-bold mt-2">Modo Solo</span>
                    </div>
                  </div>
                ) : (
                  <div className="h-full w-full flex flex-col items-center justify-center gap-2 border-2 border-dashed border-slate-500/70 rounded-lg p-3 group hover:border-cyan-400 transition-colors">
                    <div className="text-slate-300 group-hover:text-white text-[26px] leading-[22px] md:text-xl tracking-widest font-black uppercase text-center transition-colors">
                      Heroi {idx + 1}
                      <span className="block text-[22px] leading-[18px] sm:text-sm text-cyan-300 font-bold mt-2">+ Criar</span>
                    </div>
                  </div>
                )}
              </FFWindow>
            </div>
          );
        })}
      </div>

      {/* Start Button or Progress Indicator */}
      {editingSlot === null && (
        lifyeSoloSlot !== null ? (
          <div className="text-cyan-300 text-[22px] leading-[18px] md:text-sm font-black uppercase tracking-widest py-2 px-5 border-2 border-cyan-400/70 bg-slate-900/90 rounded-lg text-center animate-pulse">
            Modo Solo Lifye Ativado - Entrando no jogo...
          </div>
        ) : allFilled ? (
          <button 
            onClick={handleStart}
            className="min-h-[48px] px-8 py-2.5 border-4 border-slate-200 text-white font-mono font-black text-[30px] leading-[24px] md:text-2xl uppercase tracking-widest hover:bg-white/20 hover:text-cyan-200 transition-colors rounded-lg shadow-[inset_0_0_0_2px_#000,0_4px_6px_rgba(0,0,0,0.5)] flex items-center gap-2 animate-pulse mt-1 md:mt-2 cursor-pointer"
            style={{ background: 'linear-gradient(to bottom, #1e3a8a 0%, #000000 100%)' }}
          >
            Comecar
          </button>
        ) : (
          <div className="text-slate-400 text-[22px] leading-[18px] md:text-sm font-bold uppercase tracking-wider py-2 px-4 border border-slate-700 bg-slate-900/80 rounded-lg text-center">
            Crie os 4 herois da equipe - {filledCount} de 4 para iniciar
          </div>
        )
      )}

      {/* Editor Modal */}
      {editingSlot !== null && (
        <div className="fixed inset-0 bg-black/85 z-50 flex items-center justify-center p-2 md:p-6 overflow-hidden">
          <div 
            className="w-full max-w-4xl max-h-full my-auto rounded-lg border-[4px] border-slate-200 p-4 md:p-6 flex flex-col shadow-[inset_0_0_0_2px_#000,0_4px_6px_rgba(0,0,0,0.5)] font-mono uppercase font-black overflow-hidden"
            style={{ background: 'linear-gradient(to bottom, #1e3a8a 0%, #000000 100%)' }}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b-2 border-slate-400/60 pb-2 mb-3 shrink-0">
              <div className="text-white text-[28px] leading-[22px] md:text-3xl tracking-widest flex items-center gap-2">
                <span>Personalizar Heroi {editingSlot + 1}</span>
              </div>
            </div>
            
            {/* Content: 2-column layout */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-stretch min-h-0 overflow-y-auto custom-scrollbar pb-1">
              {/* Left Box: Portrait & Name Input */}
              <div 
                className="rounded-lg border-[3px] border-slate-300 p-3 flex flex-col items-center justify-center gap-2 shadow-[inset_0_0_0_1px_#000] bg-black/40"
              >
                <HeroPortrait
                  heroClass={currentClass}
                  hideBadge={true}
                  name={previewName}
                  className="w-20 h-20 md:w-28 md:h-28 rounded-xl border-[3px] border-slate-200 shadow-[inset_0_0_0_2px_#000,0_8px_16px_rgba(0,0,0,0.8)]"
                />

                <div className="text-center">
                  <div className="text-white text-[26px] leading-[20px] md:text-xl font-black tracking-widest uppercase">
                    {previewName}
                  </div>
                  <div className="text-cyan-300 text-[22px] leading-[18px] md:text-sm font-bold uppercase mt-1">
                    - {currentClass}
                  </div>
                </div>

                {/* Name Input */}
                <div className="w-full mt-2">
                  <div className="flex items-center bg-black/70 border-2 border-slate-300 rounded px-2 py-1.5 focus-within:border-cyan-400 shadow-[inset_0_0_0_1px_#000]">
                    <span className="text-cyan-300 text-[24px] leading-[18px] sm:text-base mr-2 font-black select-none">►</span>
                    <input 
                      type="text" 
                      value={currentName}
                      onChange={e => setCurrentName(cleanAscii(e.target.value).slice(0, 12))}
                      maxLength={12}
                      className="bg-transparent text-white text-[24px] leading-[20px] md:text-lg outline-none font-mono font-black tracking-widest uppercase w-full placeholder:text-slate-600"
                      placeholder={`EX: HEROI ${editingSlot + 1}`}
                      autoFocus
                    />
                  </div>
                </div>
              </div>

              {/* Right Box: Class Menu */}
              <div 
                className="rounded-lg border-[3px] border-slate-300 p-2 md:p-3 flex flex-col justify-between shadow-[inset_0_0_0_1px_#000] bg-black/40 min-h-0"
              >
                <div className="flex flex-col gap-1 overflow-y-auto custom-scrollbar flex-1 pr-1">
                  {(Object.keys(CLASS_INFO) as HeroClass[]).map(cls => {
                    const isSelected = currentClass === cls;
                    const taken = isClassTaken(cls);
                    return (
                      <button
                        key={cls}
                        onClick={() => handleClassChange(cls)}
                        className={`flex items-center text-left hover:bg-white/20 px-2 py-2 min-h-[44px] rounded transition-all font-mono uppercase font-black text-[24px] leading-[18px] md:text-base cursor-pointer ${
                          isSelected 
                            ? 'text-cyan-300 bg-white/10 ring-1 ring-cyan-400/50' 
                            : 'text-white'
                        }`}
                      >
                        <span className="w-4 shrink-0 text-cyan-300 font-black text-[24px] leading-[18px] sm:text-base select-none">
                          {isSelected ? '►' : ''}
                        </span>
                        <HeroPortrait
                          heroClass={cls}
                          hideBadge={true}
                          className="w-6 h-6 rounded border border-slate-300 shadow shrink-0 mr-2 overflow-hidden"
                        />
                        <div className="flex-1 truncate">
                          <span>{cls}</span>
                        </div>
                        {taken && (
                          <span className="text-[18px] leading-[14px] sm:text-[9px] text-slate-400 font-normal ml-1 shrink-0">
                            - JA USADO
                          </span>
                        )}
                      </button>
                    );
                  })}
                  {lifyeUnlocked && (
                    <button
                      id="select_class_lifye_btn"
                      onClick={handleSelectLifyeClass}
                      className="flex items-center text-left hover:bg-white/20 px-2 py-2 min-h-[44px] rounded transition-all font-mono uppercase font-black text-[24px] leading-[18px] md:text-base cursor-pointer text-white"
                    >
                      <span className="w-4 shrink-0 text-cyan-300 font-black text-base select-none" />
                      <HeroPortrait
                        heroClass="Lifye"
                        hideBadge={true}
                        className="w-6 h-6 rounded border border-slate-300 shadow shrink-0 mr-2 overflow-hidden"
                      />
                      <div className="flex-1 truncate">
                        <span>Lifye</span>
                      </div>
                      <span className="text-[18px] leading-[14px] sm:text-[9px] text-slate-400 font-normal ml-1 shrink-0">
                        - SOLO
                      </span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Bottom Controls */}
            <div className="flex justify-between items-center border-t-2 border-slate-400/60 pt-3 mt-3 w-full shrink-0">
              <button 
                onClick={() => setEditingSlot(null)}
                className="min-h-[44px] flex items-center gap-1.5 hover:bg-white/20 px-4 py-1.5 rounded text-slate-300 hover:text-white uppercase font-black text-[26px] leading-[20px] md:text-lg transition-colors cursor-pointer"
              >
                Voltar
              </button>
              <button 
                onClick={handleSaveHero}
                className="min-h-[44px] flex items-center gap-1.5 hover:bg-white/20 px-5 py-1.5 rounded text-cyan-300 hover:text-white uppercase font-black text-[26px] leading-[20px] md:text-lg transition-colors cursor-pointer"
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

