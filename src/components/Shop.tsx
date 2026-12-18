import React, { useState, useEffect } from 'react';
import { Player, Hero, Item, EquipmentItem, EquipmentSlot } from '../types';
import { ITEMS } from '../constants';
import { soundFX } from '../utils/audio';
import { SPELLS_CATALOG, getMagicDotBadge, SpellDefinition, MagicCategory, canHeroLearnSpell, heroHasSpell } from '../utils/magicData';
import { FF6MagicIcon, FF6ActionIcon } from './FF6Icons';
import { NPCPortrait } from './HeroPortrait';
import { useDeviceMode } from '../context/DeviceModeContext';
import { formatHeroClassLabel } from '../utils/textFormat';

type ShopProps = {
  player: Player;
  onBuyItem: (itemId: string) => void;
  onBuyWeapon: (weaponId: string, price: number) => void;
  onTeachSpell: (spellId: string, heroId: string, price: number) => void;
  onExit: () => void;
  onSellItem?: (itemId: string, sellPrice: number) => void;
  onSellEquipment?: (equipId: string, sellPrice: number) => void;
};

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
    className={`relative rounded-xl border-[3px] border-[#cbd5e1] p-2.5 sm:p-3 md:p-4 flex shadow-[inset_0_0_0_2px_#050518,0_6px_12px_rgba(0,0,0,0.7)] font-mono uppercase font-black ${className}`}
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

export const Shop: React.FC<ShopProps> = ({
  player,
  onBuyItem,
  onTeachSpell,
  onExit,
  onSellItem,
  onSellEquipment,
}) => {
  const { isMobile } = useDeviceMode();
  const [activeTab, setActiveTab] = useState<'BUY' | 'SELL' | 'MAGIC' | 'EXIT'>('BUY');
  const [hoveredCommand, setHoveredCommand] = useState<'BUY' | 'SELL' | 'MAGIC' | 'EXIT'>('BUY');
  const [sellCategory, setSellCategory] = useState<'ITEMS' | 'EQUIPMENT'>('ITEMS');
  const [selectedItemIndex, setSelectedItemIndex] = useState<number>(0);
  const [selectedSellIndex, setSelectedSellIndex] = useState<number>(0);
  const [selectedSellEquipIndex, setSelectedSellEquipIndex] = useState<number>(0);
  const [selectedSpellIndex, setSelectedSpellIndex] = useState<number>(0);
  const [selectedHeroIndex, setSelectedHeroIndex] = useState<number>(0);
  const [magicFilter, setMagicFilter] = useState<'ALL' | MagicCategory>('ALL');
  const [dialogueText, setDialogueText] = useState<string>('Olá! Posso ajudar?');

  // ESC key listener to exit shop smoothly
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        soundFX.playCancel();
        onExit();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onExit]);

  const itemsList = Object.values(ITEMS);
  const spellsList = Object.values(SPELLS_CATALOG);
  const filteredSpells = spellsList.filter(s => {
    if (magicFilter === 'ALL') return true;
    return s.category === magicFilter;
  });

  const playerInventoryItems = (player?.inventory?.items || []).filter(i => i.count > 0);

  // Equipamentos da mochila que nao estao equipados em nenhum membro do grupo
  const unequippedEquipment = (player?.inventory?.equipment || []).filter(item => {
    const isWorn = (player.party || []).some(hero => {
      const eq = hero.equipment;
      if (!eq) return false;
      return eq.rHand === item || eq.lHand === item || eq.head === item || eq.body === item;
    });
    return !isWorn;
  });

  const setFeedback = (msg: string) => {
    setDialogueText(msg);
    setTimeout(() => {
      setDialogueText('Olá! Posso ajudar?');
    }, 3000);
  };

  const handleBuyCurrentItem = (item: Item) => {
    if (player.gold < item.price) {
      soundFX.playCancel();
      setFeedback('Ouro insuficiente para adquirir este item!');
      return;
    }
    soundFX.playSelect();
    onBuyItem(item.id);
    setFeedback(`Comprou 1x ${item.name} por ${item.price} GP!`);
  };

  const handleSellCurrentItem = (item: Item) => {
    if (!item.count || item.count <= 0) {
      soundFX.playCancel();
      return;
    }
    const sellPrice = Math.max(5, Math.floor((item.price || 40) * 0.5));
    soundFX.playSelect();
    if (onSellItem) {
      onSellItem(item.id, sellPrice);
    }
    setFeedback(`Vendeu 1x ${item.name} por +${sellPrice} GP!`);
  };

  const handleSellEquipClick = (equip: EquipmentItem) => {
    const basePrice = equip.price || ((equip.batPwr || equip.defense || 10) * 14);
    const sellPrice = Math.max(10, Math.floor(basePrice * 0.5));
    soundFX.playSelect();
    if (onSellEquipment) {
      onSellEquipment(equip.id, sellPrice);
    } else {
      const currentEquip = player.inventory?.equipment || [];
      const idx = currentEquip.findIndex(e => e.id === equip.id);
      if (idx !== -1) {
        currentEquip.splice(idx, 1);
        player.gold += sellPrice;
      }
    }
    setFeedback(`Vendeu ${equip.name} por +${sellPrice} GP!`);
  };

  const getSlotName = (slot?: EquipmentSlot) => {
    if (slot === 'rHand') return 'ARMA';
    if (slot === 'lHand') return 'ESCUDO';
    if (slot === 'head') return 'ELMO';
    if (slot === 'body') return 'ARMADURA';
    return 'EQUIP';
  };

  const getSlotIconType = (slot?: EquipmentSlot): 'weapon' | 'shield' | 'magic' | 'potion' => {
    if (slot === 'rHand') return 'weapon';
    if (slot === 'lHand') return 'shield';
    if (slot === 'head') return 'magic';
    return 'potion';
  };

  const handleConfirmTeach = (hero: Hero, spell: SpellDefinition) => {
    if (player.gold < spell.price) {
      soundFX.playCancel();
      setFeedback('Ouro insuficiente para adquirir este tomo mágico!');
      return;
    }
    const heroAlreadyKnows = heroHasSpell(hero.magics, spell.id);
    if (heroAlreadyKnows) {
      soundFX.playCancel();
      setFeedback(`${hero.name} já domina a magia ${spell.name}!`);
      return;
    }
    const learnCheck = canHeroLearnSpell(hero.heroClass, spell.id, hero.level);
    if (!learnCheck.allowed) {
      soundFX.playCancel();
      setFeedback(learnCheck.reason || `${hero.name} não pode aprender ${spell.name}!`);
      return;
    }

    onTeachSpell(spell.id, hero.id, spell.price);
    soundFX.playLevelUp();
    setFeedback(`Magia ${spell.name} aprendida com sucesso por ${hero.name}!`);
  };

  const selectedItem = itemsList[selectedItemIndex] || itemsList[0];
  const selectedSellItem = playerInventoryItems[selectedSellIndex] || playerInventoryItems[0];
  const selectedSellEquip = unequippedEquipment[selectedSellEquipIndex] || unequippedEquipment[0];
  const selectedSpell = filteredSpells[selectedSpellIndex] || filteredSpells[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-1.5 sm:p-2 md:p-4 bg-black/85 backdrop-blur-sm select-none font-mono overflow-hidden">
      <div className={`w-full max-w-5xl flex flex-col gap-2 ${isMobile ? 'h-[95dvh] max-h-[95dvh]' : 'gap-2.5'}`}>
        
        {/* ROW 1: Type / Category + Dialogue Message */}
        <div className="flex gap-2 w-full shrink-0">
          {/* Top Left: Category Badge */}
          <FF6Box id="shop_category_box" className={`w-auto sm:w-40 md:w-56 ${isMobile ? 'h-12 px-2.5' : 'h-12 sm:h-14 md:h-16 px-2.5 sm:px-3'} items-center justify-center gap-1.5 sm:gap-2 shrink-0`}>
            {activeTab === 'BUY' && <FF6ActionIcon type="potion" size={isMobile ? 16 : 20} />}
            {activeTab === 'SELL' && <FF6ActionIcon type="shop" size={isMobile ? 16 : 20} />}
            {activeTab === 'MAGIC' && <FF6MagicIcon category="Cura" size={isMobile ? 16 : 20} />}
            <span className={`text-[#00f0ff] font-black tracking-wider drop-shadow-[1px_1px_0_#000] ${isMobile ? 'text-[24px] leading-[18px]' : 'text-sm sm:text-lg md:text-2xl'}`}>
              {activeTab === 'BUY' ? 'Itens' : activeTab === 'SELL' ? 'Vender' : activeTab === 'MAGIC' ? 'Magias' : 'Loja'}
            </span>
          </FF6Box>

          {/* Top Right: NPC Dialogue & Feedback */}
          <FF6Box id="shop_dialogue_box" className={`flex-1 min-w-0 ${isMobile ? 'h-12 px-2.5' : 'h-12 sm:h-14 md:h-16 px-2.5 sm:px-3 md:px-4'} items-center gap-2 sm:gap-3`}>
            <NPCPortrait spriteType="MERCHANT" name="Mercador" className="w-8 h-8 sm:w-10 sm:h-10 md:w-11 md:h-11 shrink-0" />
            <span className={`text-white font-bold tracking-wide truncate drop-shadow-[1px_1px_0_#000] ${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs sm:text-sm md:text-lg'}`}>
              {dialogueText}
            </span>
          </FF6Box>
        </div>

        {/* ROW 2: Command Actions + Gold Display */}
        <div className="flex flex-col sm:flex-row gap-2 w-full shrink-0">
          {/* Middle Left: Command Menu */}
          <FF6Box id="shop_commands_box" className="flex-1 min-w-0 min-h-[48px] sm:h-14 md:h-16 items-center px-2.5 sm:px-4 md:px-6 overflow-hidden">
            <div className={`flex items-center gap-3 sm:gap-4 md:gap-8 font-black w-full flex-nowrap overflow-x-auto custom-scrollbar ${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs sm:text-sm md:text-lg'}`}>
              
              {/* BUY Command */}
              <button
                id="shop_cmd_buy"
                onClick={() => { soundFX.playSelect(); setActiveTab('BUY'); }}
                onMouseEnter={() => setHoveredCommand('BUY')}
                className="min-h-[42px] flex items-center gap-1.5 cursor-pointer text-white hover:text-cyan-200 transition-colors shrink-0"
              >
                <FF6Cursor active={activeTab === 'BUY' || hoveredCommand === 'BUY'} />
                <FF6ActionIcon type="potion" size={16} />
                <span className={activeTab === 'BUY' ? 'text-white' : 'text-slate-300'}>COMPRAR</span>
              </button>

              {/* SELL Command */}
              <button
                id="shop_cmd_sell"
                onClick={() => { soundFX.playSelect(); setActiveTab('SELL'); }}
                onMouseEnter={() => setHoveredCommand('SELL')}
                className="min-h-[42px] flex items-center gap-1.5 cursor-pointer text-white hover:text-cyan-200 transition-colors shrink-0"
              >
                <FF6Cursor active={activeTab === 'SELL' || hoveredCommand === 'SELL'} />
                <FF6ActionIcon type="shop" size={16} />
                <span className={activeTab === 'SELL' ? 'text-white' : 'text-slate-300'}>VENDER</span>
              </button>

              {/* MAGIC Command */}
              <button
                id="shop_cmd_magic"
                onClick={() => { soundFX.playSelect(); setActiveTab('MAGIC'); }}
                onMouseEnter={() => setHoveredCommand('MAGIC')}
                className="min-h-[42px] flex items-center gap-1.5 cursor-pointer text-white hover:text-cyan-200 transition-colors shrink-0"
              >
                <FF6Cursor active={activeTab === 'MAGIC' || hoveredCommand === 'MAGIC'} />
                <FF6MagicIcon category="Cura" size={16} />
                <span className={activeTab === 'MAGIC' ? 'text-white' : 'text-slate-300'}>MAGIAS</span>
              </button>

              {/* EXIT Command */}
              <button
                id="shop_cmd_exit"
                onClick={() => { soundFX.playCancel(); onExit(); }}
                onMouseEnter={() => setHoveredCommand('EXIT')}
                className="min-h-[42px] flex items-center gap-1.5 cursor-pointer text-white hover:text-cyan-200 transition-colors ml-auto shrink-0"
              >
                <FF6Cursor active={hoveredCommand === 'EXIT'} />
                <FF6ActionIcon type="escape" size={16} />
                <span className="text-slate-300">SAIR</span>
              </button>
            </div>
          </FF6Box>

          {/* Middle Right: Gold Counter */}
          <FF6Box id="shop_gold_box" className="w-full sm:w-40 md:w-56 h-11 sm:h-14 md:h-16 items-center justify-between sm:justify-end px-3 sm:px-4 md:px-5 shrink-0">
            <span className={`sm:hidden text-cyan-300 font-bold ${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs'}`}>SEU OURO</span>
            <div className="flex items-center gap-2">
              <FF6ActionIcon type="gold" size={isMobile ? 16 : 20} />
              <span className={`text-white font-mono font-black drop-shadow-[1px_1px_0_#000] ${isMobile ? 'text-[24px] leading-[18px]' : 'text-sm sm:text-base md:text-2xl'}`}>
                {player.gold}
              </span>
              <span className={`text-[#00f0ff] font-black drop-shadow-[1px_1px_0_#000] ${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs sm:text-sm md:text-lg'}`}>
                GP
              </span>
            </div>
          </FF6Box>
        </div>

        {/* ROW 3: Main Workspace Area */}
        <FF6Box id="shop_main_viewport" className={`w-full flex-col p-3 sm:p-4 md:p-6 overflow-hidden ${isMobile ? 'flex-1 min-h-0' : 'h-[400px] md:h-[460px]'}`}>
          
          {/* VIEW 1: BUY ITEMS */}
          {activeTab === 'BUY' && (
            <div className="flex-1 flex flex-col md:flex-row gap-3 md:gap-6 h-full min-h-0 overflow-hidden">
              
              {/* Left Column: Item List */}
              <div className={`w-full md:w-3/5 flex flex-col overflow-y-auto pr-1 sm:pr-3 custom-scrollbar ${isMobile ? 'max-h-[26dvh] shrink-0 border-b border-white/20 pb-2' : 'h-full'}`}>
                <div className={`${isMobile ? 'text-[20px] leading-[16px]' : 'text-xs md:text-sm'} text-cyan-300 pb-1.5 mb-1.5 border-b border-white/20 flex justify-between tracking-wider font-bold shrink-0`}>
                  <span>ITEM</span>
                  <span>PREÇO</span>
                </div>

                <div className="space-y-1">
                  {itemsList.map((item, idx) => {
                    const isSelected = selectedItemIndex === idx;
                    const canAfford = player.gold >= item.price;
                    const ownedCount = player?.inventory?.items?.find(i => i.id === item.id)?.count || 0;

                    return (
                      <div
                        key={`shop_item_row_${item.id}_${idx}`}
                        onClick={() => {
                          soundFX.playCursor();
                          setSelectedItemIndex(idx);
                        }}
                        onDoubleClick={() => handleBuyCurrentItem(item)}
                        className={`${isMobile ? 'min-h-[44px]' : 'min-h-[40px]'} flex items-center justify-between py-1.5 px-2 rounded cursor-pointer transition-colors ${
                          isSelected ? 'bg-white/20 text-white' : 'text-slate-200 hover:bg-white/10'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 min-w-0 mr-2">
                          <FF6Cursor active={isSelected} />
                          <FF6ActionIcon type="potion" size={16} />
                          <span className={`${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs sm:text-sm md:text-lg'} font-black truncate`}>{item.name}</span>
                          {ownedCount > 0 && (
                            <span className={`ml-1.5 sm:ml-3 ${isMobile ? 'text-[20px] leading-[16px]' : 'text-[11px] sm:text-xs md:text-sm'} text-cyan-300 font-mono font-bold shrink-0`}>x{ownedCount}</span>
                          )}
                        </div>

                        <span className={`${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs sm:text-sm md:text-lg'} font-mono font-black shrink-0 ${canAfford ? 'text-yellow-300' : 'text-slate-400'}`}>
                          {item.price} GP
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Selected Item Details & Direct Buy */}
              {selectedItem && (
                <div className="w-full md:w-2/5 flex-1 min-h-0 flex flex-col justify-between overflow-y-auto custom-scrollbar pl-0 md:pl-4 md:border-l md:border-white/20 gap-2">
                  <div className="space-y-2 sm:space-y-3">
                    <div className={`text-[#00f0ff] ${isMobile ? 'text-[26px] leading-[20px]' : 'text-sm sm:text-base md:text-xl'} font-black pb-1.5 border-b border-white/20`}>
                      {selectedItem.name}
                    </div>

                    <div className={`text-white ${isMobile ? 'text-[22px] leading-[20px]' : 'text-xs sm:text-sm md:text-base leading-relaxed'} font-bold`}>
                      {selectedItem.desc || (selectedItem.revive ? 'Revive aliado caído em batalha' : selectedItem.mpHeal ? `Restaura ${selectedItem.mpHeal} MP` : `Restaura ${selectedItem.heal} HP`)}
                    </div>

                    {selectedItem.cityOrigin && !isMobile && (
                      <div className="text-amber-300 text-xs md:text-sm font-bold">
                        Origem: {selectedItem.cityOrigin}
                      </div>
                    )}

                    <div className={`pt-1 text-slate-200 ${isMobile ? 'text-[20px] leading-[16px]' : 'text-xs md:text-sm'} flex justify-between font-bold`}>
                      <span>NO INVENTÁRIO:</span>
                      <span className={`text-cyan-300 font-mono ${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs sm:text-sm md:text-base'}`}>
                        {player?.inventory?.items?.find(i => i.id === selectedItem.id)?.count || 0} UNIDADES
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 sm:pt-4 border-t border-white/20 flex flex-col gap-2 sm:gap-3 shrink-0">
                    <div className={`flex justify-between items-center ${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs sm:text-sm md:text-base'}`}>
                      <span className="text-slate-300 font-bold">VALOR:</span>
                      <span className={`text-yellow-300 ${isMobile ? 'text-[26px] leading-[20px]' : 'text-sm sm:text-base md:text-xl'} font-mono font-black`}>
                        {selectedItem.price} GP
                      </span>
                    </div>

                    <button
                      onClick={() => handleBuyCurrentItem(selectedItem)}
                      disabled={player.gold < selectedItem.price}
                      className={`w-full ${isMobile ? 'min-h-[48px] text-[24px] leading-[18px]' : 'min-h-[44px] text-xs sm:text-sm md:text-base'} py-2.5 px-4 rounded-lg font-black uppercase tracking-wider border transition-all active:scale-95 shadow-[inset_0_0_0_1px_#000] cursor-pointer ${
                        player.gold >= selectedItem.price
                          ? 'bg-yellow-500 hover:bg-yellow-400 text-black border-yellow-200'
                          : 'bg-slate-800 text-slate-500 border-slate-700 cursor-not-allowed'
                      }`}
                    >
                      COMPRAR ITEM
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* VIEW 2: SELL ITEMS & EQUIPMENT */}
          {activeTab === 'SELL' && (
            <div className="flex-1 flex flex-col h-full min-h-0 overflow-hidden">
              
              {/* Category Toggle: ITENS vs EQUIPAMENTOS */}
              <div className={`flex items-center gap-2 sm:gap-3 pb-2 mb-2 border-b border-white/20 ${isMobile ? 'text-[20px] leading-[16px]' : 'text-xs md:text-sm'} font-black shrink-0 flex-nowrap overflow-x-auto custom-scrollbar`}>
                {!isMobile && <span className="text-slate-400 shrink-0">CATEGORIA:</span>}
                <button
                  id="shop_sell_tab_items"
                  onClick={() => {
                    soundFX.playSelect();
                    setSellCategory('ITEMS');
                    setSelectedSellIndex(0);
                  }}
                  className={`${isMobile ? 'min-h-[44px] text-[22px] leading-[18px]' : 'min-h-[36px]'} px-3 py-1 rounded transition-colors cursor-pointer shrink-0 ${
                    sellCategory === 'ITEMS'
                      ? 'bg-cyan-500 text-black font-black border border-cyan-200 shadow-sm'
                      : 'bg-black/40 text-slate-300 border border-white/10 hover:bg-white/10'
                  }`}
                >
                  ITENS
                </button>
                <button
                  id="shop_sell_tab_equip"
                  onClick={() => {
                    soundFX.playSelect();
                    setSellCategory('EQUIPMENT');
                    setSelectedSellEquipIndex(0);
                  }}
                  className={`${isMobile ? 'min-h-[44px] text-[22px] leading-[18px]' : 'min-h-[36px]'} px-3 py-1 rounded transition-colors cursor-pointer shrink-0 ${
                    sellCategory === 'EQUIPMENT'
                      ? 'bg-cyan-500 text-black font-black border border-cyan-200 shadow-sm'
                      : 'bg-black/40 text-slate-300 border border-white/10 hover:bg-white/10'
                  }`}
                >
                  EQUIPAMENTOS
                </button>
              </div>

              {/* Sub-view: Consumable Items */}
              {sellCategory === 'ITEMS' && (
                <div className="flex-1 flex flex-col md:flex-row gap-3 md:gap-6 h-full min-h-0 overflow-hidden">
                  
                  {/* Left Column: Inventory List */}
                  <div className={`w-full md:w-3/5 flex flex-col overflow-y-auto pr-1 sm:pr-3 custom-scrollbar ${isMobile ? 'max-h-[25dvh] shrink-0 border-b border-white/20 pb-2' : 'h-full'}`}>
                    <div className={`${isMobile ? 'text-[20px] leading-[16px]' : 'text-xs md:text-sm'} text-cyan-300 pb-1.5 mb-1.5 border-b border-white/20 flex justify-between tracking-wider font-bold shrink-0`}>
                      <span>ITEM NO INVENTÁRIO</span>
                      <span>VENDA</span>
                    </div>

                    {playerInventoryItems.length === 0 ? (
                      <div className={`text-slate-400 ${isMobile ? 'text-[22px] leading-[20px]' : 'text-xs sm:text-sm md:text-base'} py-8 text-center font-bold`}>
                        Nenhum item disponível para venda no inventário.
                      </div>
                    ) : (
                      <div className="space-y-1">
                        {playerInventoryItems.map((item, idx) => {
                          const isSelected = selectedSellIndex === idx;
                          const sellPrice = Math.max(5, Math.floor((item.price || 40) * 0.5));

                          return (
                            <div
                              key={`sell_item_row_${item.id}_${idx}`}
                              onClick={() => {
                                soundFX.playCursor();
                                setSelectedSellIndex(idx);
                              }}
                              onDoubleClick={() => handleSellCurrentItem(item)}
                              className={`${isMobile ? 'min-h-[44px]' : 'min-h-[40px]'} flex items-center justify-between py-1.5 px-2 rounded cursor-pointer transition-colors ${
                                isSelected ? 'bg-white/20 text-white' : 'text-slate-200 hover:bg-white/10'
                              }`}
                            >
                              <div className="flex items-center gap-1.5 min-w-0 mr-2">
                                <FF6Cursor active={isSelected} />
                                <FF6ActionIcon type="potion" size={16} />
                                <span className={`${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs sm:text-sm md:text-lg'} font-black truncate`}>{item.name}</span>
                                <span className={`ml-1.5 sm:ml-3 ${isMobile ? 'text-[20px] leading-[16px]' : 'text-[11px] sm:text-xs md:text-sm'} text-cyan-300 font-mono font-bold shrink-0`}>x{item.count}</span>
                              </div>

                              <span className={`${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs sm:text-sm md:text-lg'} font-mono font-black text-yellow-300 shrink-0`}>
                                {sellPrice} GP
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Right Column: Selected Item Details & Sell Button */}
                  {selectedSellItem && (
                    <div className="w-full md:w-2/5 flex-1 min-h-0 flex flex-col justify-between overflow-y-auto custom-scrollbar pl-0 md:pl-4 md:border-l md:border-white/20 gap-2">
                      <div className="space-y-2 sm:space-y-3">
                        <div className={`text-[#00f0ff] ${isMobile ? 'text-[26px] leading-[20px]' : 'text-sm sm:text-base md:text-xl'} font-black pb-1.5 border-b border-white/20`}>
                          {selectedSellItem.name}
                        </div>

                        <div className={`text-white ${isMobile ? 'text-[22px] leading-[20px]' : 'text-xs sm:text-sm md:text-base leading-relaxed'} font-bold`}>
                          {selectedSellItem.description || selectedSellItem.desc || 'Item útil do inventário'}
                        </div>

                        <div className={`pt-1 text-slate-200 ${isMobile ? 'text-[20px] leading-[16px]' : 'text-xs md:text-sm'} flex justify-between font-bold`}>
                          <span>QUANTIDADE:</span>
                          <span className={`text-cyan-300 font-mono ${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs sm:text-sm md:text-base'}`}>
                            {selectedSellItem.count} UNIDADES
                          </span>
                        </div>
                      </div>

                      <div className="pt-2 sm:pt-4 border-t border-white/20 flex flex-col gap-2 sm:gap-3 shrink-0">
                        <div className={`flex justify-between items-center ${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs sm:text-sm md:text-base'}`}>
                          <span className="text-slate-300 font-bold">VALOR RECEBIDO:</span>
                          <span className={`text-yellow-300 ${isMobile ? 'text-[26px] leading-[20px]' : 'text-sm sm:text-base md:text-xl'} font-mono font-black`}>
                            +{Math.max(5, Math.floor((selectedSellItem.price || 40) * 0.5))} GP
                          </span>
                        </div>

                        <button
                          onClick={() => handleSellCurrentItem(selectedSellItem)}
                          className={`w-full ${isMobile ? 'min-h-[48px] text-[24px] leading-[18px]' : 'min-h-[44px] text-xs sm:text-sm md:text-base'} py-2.5 px-4 rounded-lg font-black uppercase tracking-wider bg-red-600 hover:bg-red-500 text-white border border-red-300 transition-all active:scale-95 shadow-[inset_0_0_0_1px_#000] cursor-pointer`}
                        >
                          VENDER 1 UNIDADE
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Sub-view: Unequipped Equipment */}
              {sellCategory === 'EQUIPMENT' && (
                unequippedEquipment.length === 0 ? (
                  <div className={`flex-1 flex items-center justify-center text-slate-400 ${isMobile ? 'text-[22px] leading-[20px]' : 'text-xs sm:text-sm md:text-base'} font-bold text-center px-3`}>
                    Nenhum equipamento desequipado na mochila para vender.
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col md:flex-row gap-3 md:gap-6 h-full min-h-0 overflow-hidden">
                    
                    {/* Left Column: Equipment List */}
                    <div className={`w-full md:w-3/5 flex flex-col overflow-y-auto pr-1 sm:pr-3 custom-scrollbar ${isMobile ? 'max-h-[25dvh] shrink-0 border-b border-white/20 pb-2' : 'h-full'}`}>
                      <div className={`${isMobile ? 'text-[20px] leading-[16px]' : 'text-xs md:text-sm'} text-cyan-300 pb-1.5 mb-1.5 border-b border-white/20 flex justify-between tracking-wider font-bold shrink-0`}>
                        <span>EQUIPAMENTO SEM USO</span>
                        <span>VENDA</span>
                      </div>

                      <div className="space-y-1">
                        {unequippedEquipment.map((eq, idx) => {
                          const isSelected = selectedSellEquipIndex === idx;
                          const basePrice = eq.price || ((eq.batPwr || eq.defense || 10) * 14);
                          const sellPrice = Math.max(10, Math.floor(basePrice * 0.5));
                          const slotLabel = getSlotName(eq.slot);
                          const iconType = getSlotIconType(eq.slot);

                          return (
                            <div
                              key={`sell_eq_row_${eq.id}_${idx}`}
                              onClick={() => {
                                soundFX.playCursor();
                                setSelectedSellEquipIndex(idx);
                              }}
                              onDoubleClick={() => handleSellEquipClick(eq)}
                              className={`${isMobile ? 'min-h-[44px]' : 'min-h-[40px]'} flex items-center justify-between py-1.5 px-2 rounded cursor-pointer transition-colors ${
                                isSelected ? 'bg-white/20 text-white' : 'text-slate-200 hover:bg-white/10'
                              }`}
                            >
                              <div className="flex items-center gap-1.5 min-w-0 mr-2">
                                <FF6Cursor active={isSelected} />
                                <FF6ActionIcon type={iconType} size={16} />
                                <span className={`${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs sm:text-sm md:text-lg'} font-black truncate`}>{eq.name}</span>
                                {!isMobile && (
                                  <span className="ml-1 text-[10px] sm:text-xs text-cyan-300 font-mono font-bold px-1.5 py-0.5 rounded bg-blue-950 border border-slate-600 shrink-0">
                                    {slotLabel}
                                  </span>
                                )}
                              </div>

                              <span className={`${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs sm:text-sm md:text-lg'} font-mono font-black text-yellow-300 shrink-0`}>
                                +{sellPrice} GP
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Right Column: Selected Equipment Details & Sell Button */}
                    {selectedSellEquip && (
                      (() => {
                        const basePrice = selectedSellEquip.price || ((selectedSellEquip.batPwr || selectedSellEquip.defense || 10) * 14);
                        const sellPrice = Math.max(10, Math.floor(basePrice * 0.5));
                        const slotLabel = getSlotName(selectedSellEquip.slot);

                        return (
                          <div className="w-full md:w-2/5 flex-1 min-h-0 flex flex-col justify-between overflow-y-auto custom-scrollbar pl-0 md:pl-4 md:border-l md:border-white/20 gap-2">
                            <div className="space-y-2 sm:space-y-3">
                              <div className={`text-[#00f0ff] ${isMobile ? 'text-[26px] leading-[20px]' : 'text-sm sm:text-base md:text-xl'} font-black pb-1.5 border-b border-white/20 flex items-center justify-between`}>
                                <span className="truncate">{selectedSellEquip.name}</span>
                                <span className={`${isMobile ? 'text-[18px] leading-[14px]' : 'text-[10px] sm:text-xs'} text-cyan-300 font-mono font-bold px-2 py-0.5 rounded bg-blue-950 border border-slate-600 shrink-0 ml-2`}>
                                  {slotLabel}
                                </span>
                              </div>

                              <div className={`text-white ${isMobile ? 'text-[22px] leading-[20px]' : 'text-xs sm:text-sm md:text-base leading-relaxed'} font-bold`}>
                                {selectedSellEquip.desc || 'Equipamento guardado na sua mochila.'}
                              </div>

                              <div className={`pt-1 ${isMobile ? 'text-[20px] leading-[18px]' : 'text-xs md:text-sm'} text-slate-300 font-bold space-y-1`}>
                                {selectedSellEquip.batPwr && (
                                  <div className="flex justify-between">
                                    <span>PODER ATAQUE:</span>
                                    <span className="text-cyan-300 font-mono font-black">{selectedSellEquip.batPwr}</span>
                                  </div>
                                )}
                                {selectedSellEquip.defense && (
                                  <div className="flex justify-between">
                                    <span>DEFESA:</span>
                                    <span className="text-green-300 font-mono font-black">{selectedSellEquip.defense}</span>
                                  </div>
                                )}
                                {selectedSellEquip.magDef && (
                                  <div className="flex justify-between">
                                    <span>DEFESA MÁGICA:</span>
                                    <span className="text-cyan-300 font-mono font-black">{selectedSellEquip.magDef}</span>
                                  </div>
                                )}
                                {selectedSellEquip.vigor && (
                                  <div className="flex justify-between">
                                    <span>VIGOR:</span>
                                    <span className="text-yellow-300 font-mono font-black">+{selectedSellEquip.vigor}</span>
                                  </div>
                                )}
                                {selectedSellEquip.magPwr && (
                                  <div className="flex justify-between">
                                    <span>PODER MÁGICO:</span>
                                    <span className="text-purple-300 font-mono font-black">+{selectedSellEquip.magPwr}</span>
                                  </div>
                                )}
                                {selectedSellEquip.speed && (
                                  <div className="flex justify-between">
                                    <span>VELOCIDADE:</span>
                                    <span className="text-cyan-300 font-mono font-black">+{selectedSellEquip.speed}</span>
                                  </div>
                                )}
                                {!isMobile && (
                                  <div className="flex justify-between pt-1 border-t border-white/10 text-slate-400">
                                    <span>STATUS:</span>
                                    <span className="text-emerald-400 font-bold">DESEQUIPADO</span>
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="pt-2 sm:pt-4 border-t border-white/20 flex flex-col gap-2 sm:gap-3 shrink-0">
                              <div className={`flex justify-between items-center ${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs sm:text-sm md:text-base'}`}>
                                <span className="text-slate-300 font-bold">VALOR RECEBIDO:</span>
                                <span className={`text-yellow-300 ${isMobile ? 'text-[26px] leading-[20px]' : 'text-sm sm:text-base md:text-xl'} font-mono font-black`}>
                                  +{sellPrice} GP
                                </span>
                              </div>

                              <button
                                onClick={() => handleSellEquipClick(selectedSellEquip)}
                                className={`w-full ${isMobile ? 'min-h-[48px] text-[24px] leading-[18px]' : 'min-h-[44px] text-xs sm:text-sm md:text-base'} py-2.5 px-4 rounded-lg font-black uppercase tracking-wider bg-red-600 hover:bg-red-500 text-white border border-red-300 transition-all active:scale-95 shadow-[inset_0_0_0_1px_#000] cursor-pointer`}
                              >
                                VENDER EQUIPAMENTO
                              </button>
                            </div>
                          </div>
                        );
                      })()
                    )}
                  </div>
                )
              )}
            </div>
          )}

          {/* VIEW 3: TEACH SPELLS */}
          {activeTab === 'MAGIC' && (
            <div className="flex-1 flex flex-col h-full min-h-0 overflow-hidden">
              
              {/* Category Filter */}
              <div className={`flex items-center gap-2 sm:gap-3 pb-2 mb-2 border-b border-white/20 ${isMobile ? 'text-[20px] leading-[16px]' : 'text-xs md:text-sm'} shrink-0 flex-nowrap overflow-x-auto custom-scrollbar`}>
                {!isMobile && <span className="text-cyan-300 font-bold shrink-0">FILTRO:</span>}
                {(['ALL', 'Cura', 'Ataque', 'Efeito'] as const).map(cat => (
                  <button
                    key={`magic_filter_${cat}`}
                    onClick={() => { soundFX.playCursor(); setMagicFilter(cat); }}
                    className={`${isMobile ? 'min-h-[42px] text-[20px] leading-[16px]' : 'min-h-[36px] text-xs md:text-sm'} px-3 py-1 rounded font-bold border cursor-pointer transition-colors shrink-0 ${
                      magicFilter === cat ? 'bg-cyan-500 text-black border-cyan-200 font-black' : 'bg-black/30 text-slate-300 border-white/20 hover:bg-white/10'
                    }`}
                  >
                    {cat === 'ALL' ? 'TODAS' : cat.toUpperCase()}
                  </button>
                ))}
              </div>

              {/* Spells Area */}
              <div className="flex-1 flex flex-col md:flex-row gap-3 md:gap-6 min-h-0 overflow-hidden">
                
                {/* Spells List */}
                <div className={`w-full md:w-3/5 flex flex-col overflow-y-auto pr-1 sm:pr-3 custom-scrollbar space-y-1 ${isMobile ? 'max-h-[24dvh] shrink-0 border-b border-white/20 pb-2' : 'h-full'}`}>
                  {filteredSpells.map((spell, idx) => {
                    const isSelected = selectedSpellIndex === idx;
                    const canAfford = player.gold >= spell.price;

                    return (
                      <div
                        key={`shop_spell_row_${spell.id}_${idx}`}
                        onClick={() => {
                          soundFX.playCursor();
                          setSelectedSpellIndex(idx);
                        }}
                        className={`${isMobile ? 'min-h-[44px]' : 'min-h-[40px]'} flex items-center justify-between py-1.5 px-2 rounded cursor-pointer transition-colors ${
                          isSelected ? 'bg-white/20 text-white' : 'text-slate-200 hover:bg-white/10'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 mr-2">
                          <FF6Cursor active={isSelected} />
                          <FF6MagicIcon category={spell.category} element={spell.element} size={18} />
                          <span className={`${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs sm:text-sm md:text-lg'} font-black truncate`}>{spell.name}</span>
                          <span className={`${isMobile ? 'text-[18px] leading-[14px]' : 'text-[11px] sm:text-xs md:text-sm'} text-cyan-300 font-mono ml-1 font-bold shrink-0`}>{spell.cost} MP</span>
                          {!isMobile && (
                            <span className="text-[10px] md:text-xs text-amber-300 font-mono px-1.5 py-0.5 rounded bg-amber-950/60 border border-amber-500/40 font-bold shrink-0">
                              NV. {spell.requiredLevel}
                            </span>
                          )}
                        </div>

                        <span className={`${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs sm:text-sm md:text-lg'} font-mono font-black shrink-0 ${canAfford ? 'text-yellow-300' : 'text-slate-400'}`}>
                          {spell.price} GP
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Spell Details & Hero Selection */}
                {selectedSpell && (
                  <div className="w-full md:w-2/5 flex-1 min-h-0 flex flex-col justify-between overflow-y-auto custom-scrollbar pl-0 md:pl-4 md:border-l md:border-white/20 gap-2">
                    <div className="space-y-2 sm:space-y-3">
                      <div className="flex justify-between items-center border-b border-white/20 pb-1.5">
                        <div className="flex items-center gap-2 min-w-0">
                          <FF6MagicIcon category={selectedSpell.category} element={selectedSpell.element} size={20} />
                          <span className={`text-[#00f0ff] ${isMobile ? 'text-[26px] leading-[20px]' : 'text-sm sm:text-base md:text-xl'} font-black truncate`}>{selectedSpell.name}</span>
                        </div>
                        <span className={`text-yellow-300 ${isMobile ? 'text-[24px] leading-[18px]' : 'text-sm sm:text-base md:text-xl'} font-mono font-black shrink-0 ml-2`}>{selectedSpell.price} GP</span>
                      </div>

                      <div className={`text-white ${isMobile ? 'text-[22px] leading-[20px]' : 'text-xs sm:text-sm md:text-base leading-relaxed'} font-bold`}>
                        {selectedSpell.desc}
                      </div>

                      <div className={`flex flex-wrap items-center gap-2 ${isMobile ? 'text-[20px] leading-[16px]' : 'text-xs md:text-sm'}`}>
                        <span className="text-slate-300 font-bold">NÍVEL MÍNIMO:</span>
                        <span className={`text-amber-300 font-mono font-black ${isMobile ? 'text-[20px]' : 'text-xs sm:text-sm'}`}>NV. {selectedSpell.requiredLevel}</span>
                        <span className="text-slate-400">|</span>
                        <span className="text-slate-300 font-bold">CUSTO MP:</span>
                        <span className={`text-cyan-300 font-mono font-black ${isMobile ? 'text-[20px]' : 'text-xs sm:text-sm'}`}>{selectedSpell.cost} MP</span>
                      </div>

                      <div className={`${isMobile ? 'text-[20px] leading-[16px]' : 'text-xs md:text-sm'} text-cyan-300 pt-1 font-bold`}>
                        ENSINAR A QUAL HERÓI:
                      </div>

                      <div className="space-y-1.5 max-h-36 sm:max-h-40 overflow-y-auto custom-scrollbar pr-1">
                        {player.party.map((hero, idx) => {
                          const isHeroSelected = selectedHeroIndex === idx;
                          const alreadyLearned = heroHasSpell(hero.magics, selectedSpell.id);
                          const heroLevel = hero.level || 1;
                          const isLevelBlocked = heroLevel < selectedSpell.requiredLevel;
                          const learnCheck = canHeroLearnSpell(hero.heroClass, selectedSpell.id, heroLevel);

                          let statusText = 'APTO';
                          let statusColor = 'text-green-300';
                          if (alreadyLearned) {
                            statusText = 'APRENDIDA';
                            statusColor = 'text-cyan-300';
                          } else if (isLevelBlocked) {
                            statusText = `REQ. NV. ${selectedSpell.requiredLevel}`;
                            statusColor = 'text-amber-400';
                          } else if (!learnCheck.allowed) {
                            statusText = 'INCOMPATÍVEL';
                            statusColor = 'text-slate-400';
                          }

                          return (
                            <button
                              key={`teach_hero_${hero.id}_${idx}`}
                              onClick={() => {
                                soundFX.playCursor();
                                setSelectedHeroIndex(idx);
                              }}
                              className={`w-full ${isMobile ? 'min-h-[44px] text-[20px] leading-[16px]' : 'min-h-[38px] text-xs md:text-sm'} py-1.5 px-2.5 rounded border text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                                isHeroSelected
                                  ? 'bg-cyan-500 text-black border-cyan-200 font-black'
                                  : 'bg-black/40 text-slate-200 border-white/20 hover:bg-white/10'
                              }`}
                            >
                              <span className="font-bold truncate">{hero.name} - Nv. {heroLevel} {isMobile ? '' : formatHeroClassLabel(hero.heroClass)}</span>
                              <span className={`font-mono ${isMobile ? 'text-[18px] leading-[14px]' : 'text-[11px] sm:text-xs'} shrink-0 ${isHeroSelected ? 'text-black' : statusColor} font-bold`}>
                                {statusText}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="pt-2 sm:pt-3 border-t border-white/20 shrink-0">
                      {(() => {
                        const targetHero = player.party[selectedHeroIndex] || player.party[0];
                        const alreadyLearned = heroHasSpell(targetHero?.magics, selectedSpell.id);
                        const heroLevel = targetHero?.level || 1;
                        const isLevelBlocked = heroLevel < selectedSpell.requiredLevel;
                        const learnCheck = targetHero ? canHeroLearnSpell(targetHero.heroClass, selectedSpell.id, heroLevel) : { allowed: false };
                        const canBuy = targetHero && !alreadyLearned && !isLevelBlocked && learnCheck.allowed && player.gold >= selectedSpell.price;

                        return (
                          <button
                            onClick={() => {
                              if (targetHero && canBuy) {
                                handleConfirmTeach(targetHero, selectedSpell);
                              }
                            }}
                            disabled={!canBuy}
                            className={`w-full ${isMobile ? 'min-h-[48px] text-[22px] leading-[18px]' : 'min-h-[44px] text-xs sm:text-sm md:text-base'} py-2.5 px-4 rounded-lg font-black uppercase tracking-wider border transition-all active:scale-95 shadow-[inset_0_0_0_1px_#000] ${
                              canBuy
                                ? 'bg-yellow-500 hover:bg-yellow-400 text-black border-yellow-200 cursor-pointer'
                                : 'bg-slate-800 text-slate-500 border-slate-700 cursor-not-allowed'
                            }`}
                          >
                            {alreadyLearned
                              ? 'MAGIA JÁ APRENDIDA'
                              : isLevelBlocked
                              ? `BLOQUEADA - REQUER NÍVEL ${selectedSpell.requiredLevel}`
                              : !learnCheck.allowed
                              ? 'CLASSE INCOMPATÍVEL'
                              : player.gold < selectedSpell.price
                              ? 'OURO INSUFICIENTE'
                              : 'ENSINAR MAGIA AO HERÓI'}
                          </button>
                        );
                      })()}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

        </FF6Box>

      </div>
    </div>
  );
};
