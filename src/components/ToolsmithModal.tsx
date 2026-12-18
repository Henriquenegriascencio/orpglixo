import React, { useState, useEffect } from 'react';
import { Weapon, Hero } from '../types';
import { soundFX } from '../utils/audio';
import { FF6ActionIcon } from './FF6Icons';
import { NPCPortrait } from './HeroPortrait';
import { useDeviceMode } from '../context/DeviceModeContext';
import { getWeaponShopPrice } from '../utils/equipmentData';
import { formatHeroClassLabel } from '../utils/textFormat';

interface ToolsmithModalProps {
  party: Hero[];
  gold: number;
  availableWeapons: Weapon[];
  onBuyWeapon: (weapon: Weapon, targetHeroIndex: number, equipImmediately?: boolean) => boolean;
  onClose: () => void;
}

// Iconic FF6 Blue Box Component
const FF6Box: React.FC<{
  children: React.ReactNode;
  className?: string;
  id?: string;
  onClick?: () => void;
}> = ({ children, className = '', id, onClick }) => (
  <div
    id={id}
    onClick={onClick}
    className={`relative rounded-xl border-[3px] border-[#cbd5e1] p-3 md:p-4 flex shadow-[inset_0_0_0_2px_#050518,0_6px_12px_rgba(0,0,0,0.7)] font-mono uppercase font-black ${className}`}
    style={{
      background: 'linear-gradient(to bottom, #4354c7 0%, #28348a 35%, #121856 70%, #030424 100%)',
    }}
  >
    {children}
  </div>
);

// Classic FF6 Pointer Cursor (Authentic SNES Glove)
const FF6Cursor: React.FC<{ active?: boolean; className?: string }> = ({ active = true, className = '' }) => {
  if (!active) return null;
  return (
    <span className={`inline-flex items-center mr-1 text-white animate-[pulse_1.2s_infinite] select-none ${className}`}>
      <svg width="24" height="19" viewBox="0 0 26 20" fill="none" className="drop-shadow-[2px_2px_0_#000000]">
        <path
          d="M2 9 C2 7.5 3.5 6.5 5 6.5 L12 6.5 L12 3 C12 1.5 14 1 15 2 C16 3 16 4.5 16 6 L16 8 L22 8 C24.5 8 25.5 9.5 24.5 11.5 C23.5 13 22 13 20 13 L 22 14.5 C23.5 15.5 23 17 21.5 17.5 L 17 17.5 L 19 19 C19.8 19.8 19 21 17.5 21 L 11 21 C6 21 2 17 2 11 Z"
          fill="#f8fafc"
          stroke="#050510"
          strokeWidth="1.5"
        />
        <path d="M2 9 L2 14 C3 17 6 20 10 21" stroke="#64748b" strokeWidth="1.2" fill="none" />
        <path d="M15 10.5 L22 10.5" stroke="#94a3b8" strokeWidth="1" />
        <path d="M14 15 L20 15" stroke="#94a3b8" strokeWidth="1" />
      </svg>
    </span>
  );
};

export const ToolsmithModal: React.FC<ToolsmithModalProps> = ({
  party,
  gold,
  availableWeapons,
  onBuyWeapon,
  onClose
}) => {
  const { isMobile } = useDeviceMode();
  const [selectedHeroIndex, setSelectedHeroIndex] = useState(0);
  const [selectedWeaponIndex, setSelectedWeaponIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<'FORGE' | 'EXIT'>('FORGE');
  const [hoveredCommand, setHoveredCommand] = useState<'FORGE' | 'EXIT'>('FORGE');
  const [dialogueText, setDialogueText] = useState<string>('Olá! Precisam de armas e ferramentas de forja?');

  // Global ESC key listener to exit forge smoothly
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        soundFX.playCancel();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const setFeedback = (msg: string) => {
    setDialogueText(msg);
    setTimeout(() => {
      setDialogueText('Olá! Precisam de armas e ferramentas de forja?');
    }, 3000);
  };

  const selectedWeapon = availableWeapons[selectedWeaponIndex] || availableWeapons[0];
  const currentHero = party[selectedHeroIndex] || party[0];

  const handlePurchase = (weapon: Weapon, equipImmediately: boolean = true) => {
    const price = getWeaponShopPrice(weapon);
    if (gold < price) {
      soundFX.playCancel();
      setFeedback('Ouro insuficiente para encomendar esta lâmina forjada!');
      return;
    }

    const success = onBuyWeapon(weapon, selectedHeroIndex, equipImmediately);
    if (success) {
      soundFX.playSelect();
      const heroName = party[selectedHeroIndex]?.name || 'Herói';
      if (equipImmediately) {
        setFeedback(`${weapon.name} forjada e equipada em ${heroName}! A arma anterior foi guardada na mochila.`);
      } else {
        setFeedback(`${weapon.name} forjada e guardada no inventário!`);
      }
    }
  };

  return (
    <div className={`fixed inset-0 z-50 flex ${isMobile ? 'items-end justify-center p-0' : 'items-center justify-center p-2 md:p-4'} bg-black/85 backdrop-blur-sm select-none font-mono`}>
      <div className={`w-full max-w-5xl flex flex-col ${isMobile ? 'gap-1.5 max-h-[92dvh] p-1.5' : 'gap-2.5'}`}>
        
        {/* ROW 1: Type / Category Left + Dialogue Message Right */}
        <div className={`flex ${isMobile ? 'gap-1.5' : 'gap-2.5'} w-full`}>
          {/* Top Left: Category Badge */}
          <FF6Box id="forge_category_box" className={`${isMobile ? 'w-28 h-13 px-2' : 'w-40 md:w-56 h-14 md:h-16'} items-center justify-center gap-1.5 shrink-0`}>
            <FF6ActionIcon type="forge" size={isMobile ? 16 : 20} />
            <span className={`text-[#00f0ff] ${isMobile ? 'text-[24px] leading-[18px]' : 'text-lg md:text-2xl'} font-black tracking-wider drop-shadow-[1px_1px_0_#000]`}>
              Forja
            </span>
          </FF6Box>

          {/* Top Right: Blacksmith Dialogue */}
          <FF6Box id="forge_dialogue_box" className={`flex-1 ${isMobile ? 'h-13 px-2.5' : 'h-14 md:h-16 px-3 md:px-4'} items-center gap-2.5 min-w-0`}>
            <NPCPortrait spriteType="BLACKSMITH" name="Ferreiro" className={`${isMobile ? 'w-8 h-8' : 'w-10 h-10 md:w-11 md:h-11'} shrink-0`} />
            <span className={`text-white ${isMobile ? 'text-[22px] leading-[18px]' : 'text-sm md:text-lg'} font-bold tracking-wide truncate drop-shadow-[1px_1px_0_#000]`}>
              {dialogueText}
            </span>
          </FF6Box>
        </div>

        {/* ROW 2: Command Actions Left + Gold Display Right */}
        <div className={`flex ${isMobile ? 'gap-1.5' : 'gap-2.5'} w-full`}>
          {/* Middle Left: Command Menu */}
          <FF6Box id="forge_commands_box" className={`flex-1 ${isMobile ? 'h-13 px-3' : 'h-14 md:h-16 px-4 md:px-6'} items-center min-w-0`}>
            <div className={`flex items-center w-full ${isMobile ? 'gap-4 text-[24px] leading-[18px]' : 'gap-8 md:gap-16 text-sm md:text-lg'} font-black overflow-x-auto flex-nowrap`}>
              
              {/* FORGE Command */}
              <button
                id="forge_cmd_buy"
                onClick={() => { soundFX.playSelect(); setActiveTab('FORGE'); }}
                onMouseEnter={() => setHoveredCommand('FORGE')}
                className="flex items-center gap-1.5 cursor-pointer text-white hover:text-cyan-200 transition-colors min-h-[44px] shrink-0 whitespace-nowrap"
              >
                <FF6Cursor active={activeTab === 'FORGE' || hoveredCommand === 'FORGE'} />
                <FF6ActionIcon type="forge" size={16} />
                <span className={activeTab === 'FORGE' ? 'text-white' : 'text-slate-300'}>FORJAR ARMAS</span>
              </button>

              {/* EXIT Command */}
              <button
                id="forge_cmd_exit"
                onClick={() => { soundFX.playCancel(); onClose(); }}
                onMouseEnter={() => setHoveredCommand('EXIT')}
                className="flex items-center gap-1.5 cursor-pointer text-white hover:text-cyan-200 transition-colors ml-auto min-h-[44px] shrink-0 whitespace-nowrap"
              >
                <FF6Cursor active={hoveredCommand === 'EXIT'} />
                <FF6ActionIcon type="escape" size={16} />
                <span className="text-slate-300">SAIR</span>
              </button>
            </div>
          </FF6Box>

          {/* Middle Right: Gold Display */}
          <FF6Box id="forge_gold_box" className={`${isMobile ? 'w-32 h-13 px-2.5' : 'w-40 md:w-56 h-14 md:h-16 px-4 md:px-5'} items-center justify-end shrink-0`}>
            <div className="flex items-center gap-1.5">
              <FF6ActionIcon type="gold" size={isMobile ? 16 : 20} />
              <span className={`text-white ${isMobile ? 'text-[24px] leading-[18px]' : 'text-base md:text-2xl'} font-mono font-black drop-shadow-[1px_1px_0_#000]`}>
                {gold}
              </span>
              <span className={`text-[#00f0ff] ${isMobile ? 'text-[20px] leading-[16px]' : 'text-sm md:text-lg'} font-black drop-shadow-[1px_1px_0_#000]`}>
                GP
              </span>
            </div>
          </FF6Box>
        </div>

        {/* ROW 3: Large Main Workspace Area */}
        <FF6Box id="forge_main_viewport" className={`w-full ${isMobile ? 'h-[60dvh] rounded-t-xl p-3' : 'h-[400px] md:h-[460px] p-4 md:p-6'} flex-col overflow-hidden`}>
          <div className={`flex-1 flex flex-col md:flex-row gap-4 md:gap-6 h-full ${isMobile ? 'overflow-y-auto custom-scrollbar' : 'overflow-hidden'}`}>
            
            {/* Left Column: Weapon Catalog */}
            <div className={`w-full md:w-3/5 flex flex-col ${isMobile ? 'max-h-[26dvh] shrink-0' : 'h-full'} overflow-y-auto pr-2 custom-scrollbar`}>
              <div className={`${isMobile ? 'text-[20px] leading-[16px]' : 'text-xs md:text-sm'} text-cyan-300 pb-2 mb-2 border-b border-white/20 flex justify-between tracking-wider font-bold`}>
                <span>ARMA / EQUIPAMENTO</span>
                <span>PREÇO</span>
              </div>

              <div className="space-y-1">
                {availableWeapons.map((weapon, idx) => {
                  const isSelected = selectedWeaponIndex === idx;
                  const price = getWeaponShopPrice(weapon);
                  const canAfford = gold >= price;

                  return (
                    <div
                      key={`forge_weapon_row_${weapon.id}_${idx}`}
                      onClick={() => {
                        soundFX.playCursor();
                        setSelectedWeaponIndex(idx);
                      }}
                      onDoubleClick={() => handlePurchase(weapon)}
                      className={`min-h-[44px] flex items-center justify-between py-1.5 px-2 rounded cursor-pointer transition-colors ${
                        isSelected ? 'bg-white/20 text-white' : 'text-slate-200 hover:bg-white/10'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 min-w-0 mr-3">
                        <FF6Cursor active={isSelected} />
                        <FF6ActionIcon type="sword" size={16} />
                        <span className={`${isMobile ? 'text-[24px] leading-[18px]' : 'text-sm md:text-lg'} font-black truncate`}>{weapon.name}</span>
                        <span className={`ml-2 ${isMobile ? 'text-[20px] leading-[16px]' : 'text-xs md:text-sm'} text-cyan-300 font-mono font-bold shrink-0`}>
                          {weapon.magPwr ? `ATQ ${weapon.damage} M+${weapon.magPwr}` : `ATQ ${weapon.damage}`}
                        </span>
                      </div>

                      <span className={`${isMobile ? 'text-[22px] leading-[18px]' : 'text-sm md:text-lg'} font-mono font-black shrink-0 ${canAfford ? 'text-yellow-300' : 'text-slate-400'}`}>
                        {price} GP
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Comparison & Target Hero Selection */}
            {selectedWeapon && (
              <div className="w-full md:w-2/5 flex flex-col justify-between h-full pl-0 md:pl-4 md:border-l md:border-white/20">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 pb-2 border-b border-white/20">
                    <FF6ActionIcon type="sword" size={20} />
                    <span className={`text-[#00f0ff] ${isMobile ? 'text-[26px] leading-[20px]' : 'text-base md:text-xl'} font-black`}>{selectedWeapon.name}</span>
                  </div>

                  <div className={`text-white ${isMobile ? 'text-[22px] leading-[18px]' : 'text-sm md:text-base'} font-bold`}>
                    TIPO: {selectedWeapon.type ? selectedWeapon.type.toUpperCase() : 'ESPADAS'} - ALCANCE: {selectedWeapon.range}
                  </div>

                  {/* Target Hero Selector */}
                  <div className="pt-2">
                    <div className={`${isMobile ? 'text-[20px] leading-[16px]' : 'text-xs md:text-sm'} text-cyan-300 mb-2 font-bold`}>EQUIPAR NO HERÓI:</div>
                    <div className="grid grid-cols-2 gap-2">
                      {party.map((hero, idx) => {
                        const isHeroSelected = selectedHeroIndex === idx;
                        return (
                          <button
                            key={`hero_select_${hero.id}_${idx}`}
                            onClick={() => {
                              soundFX.playCursor();
                              setSelectedHeroIndex(idx);
                            }}
                            className={`min-h-[46px] p-2 rounded-lg border text-left flex flex-col cursor-pointer transition-colors ${
                              isHeroSelected
                                ? 'bg-cyan-500 text-black border-cyan-200 font-black'
                                : 'bg-black/40 text-slate-200 border-white/20 hover:bg-white/10'
                            }`}
                          >
                            <span className={`${isMobile ? 'text-[22px] leading-[18px]' : 'text-sm md:text-base'} font-bold truncate`}>{hero.name}</span>
                            <span className={`${isMobile ? 'text-[18px] leading-[14px]' : 'text-xs'} opacity-90`}>{formatHeroClassLabel(hero.heroClass)}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Stat Difference Preview */}
                  {currentHero && (
                    <div className={`pt-2 space-y-1.5 ${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs md:text-sm'} font-bold`}>
                      <div className="flex justify-between text-slate-200">
                        <span>ARMA ATUAL:</span>
                        <span className="text-white font-mono">{currentHero.weapon?.name || 'Nenhuma'}</span>
                      </div>
                      <div className={`flex justify-between items-center ${isMobile ? 'text-[24px] leading-[18px]' : 'text-sm md:text-base'}`}>
                        <span className="text-slate-200">PODER DE ATAQUE:</span>
                        <div className="flex items-center gap-2 font-mono font-black">
                          <span className="text-white">{currentHero.weapon?.damage || 10}</span>
                          <span className="text-cyan-300">►</span>
                          <span className={selectedWeapon.damage >= (currentHero.weapon?.damage || 10) ? 'text-green-400' : 'text-red-400'}>
                            {selectedWeapon.damage}
                          </span>
                        </div>
                      </div>
                      {selectedWeapon.magPwr && (
                        <div className={`flex justify-between items-center ${isMobile ? 'text-[24px] leading-[18px]' : 'text-sm md:text-base'}`}>
                          <span className="text-slate-200">PODER MÁGICO:</span>
                          <div className="flex items-center gap-2 font-mono font-black">
                            <span className="text-white">{currentHero.equipment?.rHand?.magPwr || 0}</span>
                            <span className="text-cyan-300">►</span>
                            <span className={selectedWeapon.magPwr >= (currentHero.equipment?.rHand?.magPwr || 0) ? 'text-green-400' : 'text-red-400'}>
                              {selectedWeapon.magPwr}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Purchase Buttons */}
                <div className="pt-3 border-t border-white/20 flex flex-col gap-2">
                  <div className={`flex justify-between items-center ${isMobile ? 'text-[22px] leading-[18px]' : 'text-sm md:text-base'}`}>
                    <span className="text-slate-300 font-bold">CUSTO DE FORJA:</span>
                    <span className={`text-yellow-300 ${isMobile ? 'text-[26px] leading-[20px]' : 'text-base md:text-xl'} font-mono font-black`}>
                      {getWeaponShopPrice(selectedWeapon)} GP
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      id="forge_buy_to_inventory_btn"
                      onClick={() => handlePurchase(selectedWeapon, false)}
                      disabled={gold < getWeaponShopPrice(selectedWeapon)}
                      className={`min-h-[46px] py-2 px-2 rounded-lg font-black ${isMobile ? 'text-[20px] leading-[16px]' : 'text-xs md:text-sm'} uppercase tracking-wider border transition-all active:scale-95 shadow-[inset_0_0_0_1px_#000] cursor-pointer ${
                        gold >= getWeaponShopPrice(selectedWeapon)
                          ? 'bg-cyan-700 hover:bg-cyan-600 text-white border-cyan-300'
                          : 'bg-slate-800 text-slate-500 border-slate-700 cursor-not-allowed'
                      }`}
                      title="Guardar arma no inventário"
                    >
                      P/ INVENTÁRIO
                    </button>

                    <button
                      id="forge_buy_and_equip_btn"
                      onClick={() => handlePurchase(selectedWeapon, true)}
                      disabled={gold < getWeaponShopPrice(selectedWeapon)}
                      className={`min-h-[46px] py-2 px-2 rounded-lg font-black ${isMobile ? 'text-[20px] leading-[16px]' : 'text-xs md:text-sm'} uppercase tracking-wider border transition-all active:scale-95 shadow-[inset_0_0_0_1px_#000] cursor-pointer ${
                        gold >= getWeaponShopPrice(selectedWeapon)
                          ? 'bg-yellow-500 hover:bg-yellow-400 text-black border-yellow-200'
                          : 'bg-slate-800 text-slate-500 border-slate-700 cursor-not-allowed'
                      }`}
                      title="Equipar agora e guardar a arma anterior no inventário"
                    >
                      FORJAR E EQUIPAR
                    </button>
                  </div>
                </div>
              </div>
            )}

          </div>
        </FF6Box>

      </div>
    </div>
  );
};
