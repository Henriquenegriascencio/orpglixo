import React, { useState, useEffect } from 'react';
import { Player, Hero, Item, EquipmentItem, EquipmentSlot } from '../types';
import { ITEMS } from '../constants';
import { soundFX } from '../utils/audio';
import { SPELLS_CATALOG, getMagicDotBadge, SpellDefinition, MagicCategory, canHeroLearnSpell, heroHasSpell } from '../utils/magicData';
import { FF6MagicIcon, FF6ActionIcon } from './FF6Icons';
import { useDeviceMode } from '../context/DeviceModeContext';
import { formatHeroClassLabel } from '../utils/textFormat';
import { useLanguage } from '../utils/languageSettings';
import { translateText } from '../i18n/translator';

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
  const [language] = useLanguage();
  const en = language === 'en';
  const defaultGreeting = en ? 'Hi! Can I help you?' : 'Olá! Posso ajudar?';
  const [activeTab, setActiveTab] = useState<'BUY' | 'SELL' | 'MAGIC' | 'EXIT'>('BUY');
  const [hoveredCommand, setHoveredCommand] = useState<'BUY' | 'SELL' | 'MAGIC' | 'EXIT'>('BUY');
  const [sellCategory, setSellCategory] = useState<'ITEMS' | 'EQUIPMENT'>('ITEMS');
  const [selectedItemIndex, setSelectedItemIndex] = useState<number>(0);
  const [selectedSellIndex, setSelectedSellIndex] = useState<number>(0);
  const [selectedSellEquipIndex, setSelectedSellEquipIndex] = useState<number>(0);
  const [selectedSpellIndex, setSelectedSpellIndex] = useState<number>(0);
  const [selectedHeroIndex, setSelectedHeroIndex] = useState<number>(0);
  const [magicFilter, setMagicFilter] = useState<'ALL' | MagicCategory>('ALL');
  const [dialogueText, setDialogueText] = useState<string>(defaultGreeting);

  useEffect(() => {
    setDialogueText(defaultGreeting);
  }, [defaultGreeting]);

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
      setDialogueText(defaultGreeting);
    }, 3000);
  };

  const handleBuyCurrentItem = (item: Item) => {
    if (player.gold < item.price) {
      soundFX.playCancel();
      setFeedback(en ? 'Not enough gold to buy this item!' : 'Ouro insuficiente para adquirir este item!');
      return;
    }
    soundFX.playSelect();
    onBuyItem(item.id);
    setFeedback(en
      ? `Bought 1x ${translateText(item.name, language)} for ${item.price} GP!`
      : `Comprou 1x ${item.name} por ${item.price} GP!`);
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
    setFeedback(en
      ? `Sold 1x ${translateText(item.name, language)} for +${sellPrice} GP!`
      : `Vendeu 1x ${item.name} por +${sellPrice} GP!`);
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
    setFeedback(en
      ? `Sold ${translateText(equip.name, language)} for +${sellPrice} GP!`
      : `Vendeu ${equip.name} por +${sellPrice} GP!`);
  };

  const getSlotName = (slot?: EquipmentSlot) => {
    if (slot === 'rHand') return en ? 'WEAPON' : 'ARMA';
    if (slot === 'lHand') return en ? 'SHIELD' : 'ESCUDO';
    if (slot === 'head') return en ? 'HELM' : 'ELMO';
    if (slot === 'body') return en ? 'ARMOR' : 'ARMADURA';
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
      setFeedback(en ? 'Not enough gold for this magic tome!' : 'Ouro insuficiente para adquirir este tomo mágico!');
      return;
    }
    const heroAlreadyKnows = heroHasSpell(hero.magics, spell.id);
    if (heroAlreadyKnows) {
      soundFX.playCancel();
      setFeedback(en
        ? `${hero.name} already knows ${translateText(spell.name, language)}!`
        : `${hero.name} já domina a magia ${spell.name}!`);
      return;
    }
    const learnCheck = canHeroLearnSpell(hero.heroClass, spell.id, hero.level);
    if (!learnCheck.allowed) {
      soundFX.playCancel();
      setFeedback(en
        ? `${hero.name} cannot learn ${translateText(spell.name, language)}!`
        : (learnCheck.reason || `${hero.name} não pode aprender ${spell.name}!`));
      return;
    }

    onTeachSpell(spell.id, hero.id, spell.price);
    soundFX.playLevelUp();
    setFeedback(en
      ? `${hero.name} learned ${translateText(spell.name, language)}!`
      : `Magia ${spell.name} aprendida com sucesso por ${hero.name}!`);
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
            <span className={`text-[#00f0ff] font-black tracking-wider drop-shadow-[1px_1px_0_#000] ${isMobile ? 'text-[24px] leading-[18px]' : 'text-xl sm:text-2xl md:text-3xl'}`}>
              {activeTab === 'BUY' ? (en ? 'Items' : 'Itens') : activeTab === 'SELL' ? (en ? 'Sell' : 'Vender') : activeTab === 'MAGIC' ? (en ? 'Magic' : 'Magias') : (en ? 'Shop' : 'Loja')}
            </span>
          </FF6Box>

          {/* Top Right: NPC Dialogue & Feedback */}
          <FF6Box id="shop_dialogue_box" className={`flex-1 min-w-0 ${isMobile ? 'h-12 px-2.5' : 'h-12 sm:h-14 md:h-16 px-2.5 sm:px-3 md:px-4'} items-center gap-2 sm:gap-3`}>
            <span className={`text-white font-bold tracking-wide truncate drop-shadow-[1px_1px_0_#000] ${isMobile ? 'text-[22px] leading-[18px]' : 'text-lg sm:text-xl md:text-2xl'}`}>
              {dialogueText}
            </span>
          </FF6Box>
        </div>

        {/* ROW 2: Command Actions + Gold Display */}
        <div className={`flex ${isMobile ? 'flex-row gap-1.5' : 'flex-col sm:flex-row gap-2'} w-full shrink-0`}>
          {/* Middle Left: Command Menu */}
          <FF6Box id="shop_commands_box" className="flex-1 min-w-0 min-h-[48px] sm:h-14 md:h-16 items-center px-2.5 sm:px-4 md:px-6 overflow-hidden">
            <div className={`flex items-center gap-2.5 sm:gap-4 md:gap-8 font-black w-full flex-nowrap overflow-x-auto custom-scrollbar ${isMobile ? 'text-[21px] leading-[18px]' : 'text-lg sm:text-xl md:text-2xl'}`}>
              
              {/* BUY Command */}
              <button
                id="shop_cmd_buy"
                onClick={() => { soundFX.playSelect(); setActiveTab('BUY'); }}
                onMouseEnter={() => setHoveredCommand('BUY')}
                className="min-h-[44px] flex items-center gap-1.5 cursor-pointer text-white hover:text-cyan-200 transition-colors shrink-0"
              >
                <FF6Cursor active={activeTab === 'BUY' || hoveredCommand === 'BUY'} />
                {!isMobile && <FF6ActionIcon type="potion" size={18} />}
                <span className={activeTab === 'BUY' ? 'text-white' : 'text-slate-300'}>{en ? 'BUY' : 'COMPRAR'}</span>
              </button>

              {/* SELL Command */}
              <button
                id="shop_cmd_sell"
                onClick={() => { soundFX.playSelect(); setActiveTab('SELL'); }}
                onMouseEnter={() => setHoveredCommand('SELL')}
                className="min-h-[44px] flex items-center gap-1.5 cursor-pointer text-white hover:text-cyan-200 transition-colors shrink-0"
              >
                <FF6Cursor active={activeTab === 'SELL' || hoveredCommand === 'SELL'} />
                {!isMobile && <FF6ActionIcon type="shop" size={18} />}
                <span className={activeTab === 'SELL' ? 'text-white' : 'text-slate-300'}>{en ? 'SELL' : 'VENDER'}</span>
              </button>

              {/* MAGIC Command */}
              <button
                id="shop_cmd_magic"
                onClick={() => { soundFX.playSelect(); setActiveTab('MAGIC'); }}
                onMouseEnter={() => setHoveredCommand('MAGIC')}
                className="min-h-[44px] flex items-center gap-1.5 cursor-pointer text-white hover:text-cyan-200 transition-colors shrink-0"
              >
                <FF6Cursor active={activeTab === 'MAGIC' || hoveredCommand === 'MAGIC'} />
                {!isMobile && <FF6MagicIcon category="Cura" size={18} />}
                <span className={activeTab === 'MAGIC' ? 'text-white' : 'text-slate-300'}>{en ? 'MAGIC' : 'MAGIAS'}</span>
              </button>

              {/* EXIT Command */}
              <button
                id="shop_cmd_exit"
                onClick={() => { soundFX.playCancel(); onExit(); }}
                onMouseEnter={() => setHoveredCommand('EXIT')}
                className="min-h-[44px] flex items-center gap-1.5 cursor-pointer text-white hover:text-cyan-200 transition-colors ml-auto shrink-0"
              >
                <FF6Cursor active={hoveredCommand === 'EXIT'} />
                {!isMobile && <FF6ActionIcon type="escape" size={18} />}
                <span className="text-slate-300">{en ? 'EXIT' : 'SAIR'}</span>
              </button>
            </div>
          </FF6Box>

          {/* Middle Right: Gold Counter */}
          <FF6Box id="shop_gold_box" className={`${isMobile ? 'w-auto min-w-[96px] max-w-[42vw] min-h-[48px] px-2.5' : 'w-full sm:w-44 md:w-56 h-11 sm:h-14 md:h-16 px-3 sm:px-4 md:px-5'} items-center justify-end shrink-0`}>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <FF6ActionIcon type="gold" size={isMobile ? 16 : 20} />
              <span className={`text-white font-mono font-black drop-shadow-[1px_1px_0_#000] ${isMobile ? 'text-[22px] leading-[18px]' : 'text-xl sm:text-2xl md:text-[26px]'}`}>
                {player.gold}
              </span>
              <span className={`text-[#00f0ff] font-black drop-shadow-[1px_1px_0_#000] ${isMobile ? 'text-[20px] leading-[16px]' : 'text-lg sm:text-xl md:text-2xl'}`}>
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
              <div className={`w-full md:w-3/5 flex flex-col overflow-y-auto pr-1 sm:pr-3 custom-scrollbar ${isMobile ? 'h-[40%] min-h-[110px] shrink-0 border-b border-white/20 pb-1.5' : 'h-full'}`}>
                <div className={`${isMobile ? 'text-[20px] leading-[18px]' : 'text-lg md:text-xl'} text-cyan-300 pb-1.5 mb-1.5 border-b border-white/20 flex justify-between tracking-wider font-bold shrink-0`}>
                  <span>ITEM</span>
                  <span>{en ? 'PRICE' : 'PRECO'}</span>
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
                        className={`${isMobile ? 'min-h-[44px]' : 'min-h-[42px]'} flex items-center justify-between py-1.5 px-2 rounded cursor-pointer transition-colors ${
                          isSelected ? 'bg-white/20 text-white' : 'text-slate-200 hover:bg-white/10'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 min-w-0 mr-2">
                          <FF6Cursor active={isSelected} />
                          <FF6ActionIcon type="potion" size={18} />
                          <span className={`${isMobile ? 'text-[22px] leading-[20px]' : 'text-xl sm:text-2xl leading-snug'} font-black truncate`}>{translateText(item.name, language)}</span>
                          {ownedCount > 0 && (
                            <span className={`ml-1.5 sm:ml-3 ${isMobile ? 'text-[19px] leading-[16px]' : 'text-base sm:text-lg leading-none'} text-cyan-300 font-mono font-bold shrink-0`}>x{ownedCount}</span>
                          )}
                        </div>

                        <span className={`${isMobile ? 'text-[22px] leading-[20px]' : 'text-xl sm:text-2xl leading-snug'} font-mono font-black shrink-0 ${canAfford ? 'text-yellow-300' : 'text-slate-400'}`}>
                          {item.price} GP
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Selected Item Details & Direct Buy */}
              {selectedItem && (
                <div className="w-full md:w-2/5 flex-1 min-h-0 md:h-full flex flex-col justify-between overflow-hidden pl-0 md:pl-4 md:border-l md:border-white/20 gap-2">
                  <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar pr-1 space-y-2 sm:space-y-3">
                    <div className={`text-[#00f0ff] ${isMobile ? 'text-[24px] leading-[22px]' : 'text-2xl sm:text-[26px] leading-snug'} font-black pb-1.5 border-b border-white/20`}>
                      {translateText(selectedItem.name, language)}
                    </div>

                    <div className={`text-white ${isMobile ? 'text-[21px] leading-[22px]' : 'text-lg md:text-xl leading-snug'} font-bold`}>
                      {selectedItem.desc ? translateText(selectedItem.desc, language) : (selectedItem.revive ? (en ? 'Revives a fallen ally in battle' : 'Revive aliado caido em batalha') : selectedItem.mpHeal ? (en ? `Restores ${selectedItem.mpHeal} MP` : `Restaura ${selectedItem.mpHeal} MP`) : (en ? `Restores ${selectedItem.heal} HP` : `Restaura ${selectedItem.heal} HP`))}
                    </div>

                    {selectedItem.cityOrigin && !isMobile && (
                      <div className="text-amber-300 text-base md:text-lg font-bold">
                        {en ? 'Origin' : 'Origem'}: {translateText(selectedItem.cityOrigin, language)}
                      </div>
                    )}

                    <div className={`pt-1 text-slate-200 ${isMobile ? 'text-[20px] leading-[18px]' : 'text-lg md:text-xl leading-snug'} flex justify-between font-bold`}>
                      <span>{en ? 'IN INVENTORY:' : 'NO INVENTARIO:'}</span>
                      <span className={`text-cyan-300 font-mono ${isMobile ? 'text-[20px] leading-[18px]' : 'text-lg md:text-xl'}`}>
                        {player?.inventory?.items?.find(i => i.id === selectedItem.id)?.count || 0} {en ? 'UNITS' : 'UNIDADES'}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 sm:pt-3 border-t border-white/20 flex flex-col gap-2 shrink-0">
                    <div className={`flex justify-between items-center ${isMobile ? 'text-[21px] leading-[18px]' : 'text-lg md:text-xl'}`}>
                      <span className="text-slate-300 font-bold">{en ? 'COST:' : 'VALOR:'}</span>
                      <span className={`text-yellow-300 ${isMobile ? 'text-[24px] leading-[20px]' : 'text-2xl md:text-[26px]'} font-mono font-black`}>
                        {selectedItem.price} GP
                      </span>
                    </div>

                    <button
                      onClick={() => handleBuyCurrentItem(selectedItem)}
                      disabled={player.gold < selectedItem.price}
                      className={`w-full ${isMobile ? 'min-h-[48px] text-[22px] leading-[18px]' : 'min-h-[48px] text-xl md:text-2xl'} py-2.5 px-4 rounded-lg font-black uppercase tracking-wider border transition-all active:scale-95 shadow-[inset_0_0_0_1px_#000] cursor-pointer ${
                        player.gold >= selectedItem.price
                          ? 'bg-yellow-500 hover:bg-yellow-400 text-black border-yellow-200'
                          : 'bg-slate-800 text-slate-500 border-slate-700 cursor-not-allowed'
                      }`}
                    >
                      {en ? 'BUY ITEM' : 'COMPRAR ITEM'}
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
              <div className={`flex items-center gap-2 sm:gap-3 pb-2 mb-2 border-b border-white/20 ${isMobile ? 'text-[22px] leading-[18px]' : 'text-lg md:text-xl'} font-black shrink-0 flex-nowrap overflow-x-auto custom-scrollbar`}>
                {!isMobile && <span className="text-slate-300 shrink-0">{en ? 'CATEGORY:' : 'CATEGORIA:'}</span>}
                <button
                  id="shop_sell_tab_items"
                  onClick={() => {
                    soundFX.playSelect();
                    setSellCategory('ITEMS');
                    setSelectedSellIndex(0);
                  }}
                  className={`${isMobile ? 'min-h-[44px] text-[22px] leading-[18px]' : 'min-h-[38px] text-lg md:text-xl leading-none'} px-3.5 py-1 rounded transition-colors cursor-pointer shrink-0 ${
                    sellCategory === 'ITEMS'
                      ? 'bg-cyan-500 text-black font-black border border-cyan-200 shadow-sm'
                      : 'bg-black/40 text-slate-300 border border-white/10 hover:bg-white/10'
                  }`}
                >
                  {en ? 'ITEMS' : 'ITENS'}
                </button>
                <button
                  id="shop_sell_tab_equip"
                  onClick={() => {
                    soundFX.playSelect();
                    setSellCategory('EQUIPMENT');
                    setSelectedSellEquipIndex(0);
                  }}
                  className={`${isMobile ? 'min-h-[44px] text-[22px] leading-[18px]' : 'min-h-[38px] text-lg md:text-xl leading-none'} px-3.5 py-1 rounded transition-colors cursor-pointer shrink-0 ${
                    sellCategory === 'EQUIPMENT'
                      ? 'bg-cyan-500 text-black font-black border border-cyan-200 shadow-sm'
                      : 'bg-black/40 text-slate-300 border border-white/10 hover:bg-white/10'
                  }`}
                >
                  {en ? 'EQUIPMENT' : 'EQUIPAMENTOS'}
                </button>
              </div>

              {/* Sub-view: Consumable Items */}
              {sellCategory === 'ITEMS' && (
                <div className="flex-1 flex flex-col md:flex-row gap-3 md:gap-6 h-full min-h-0 overflow-hidden">
                  
                  {/* Left Column: Inventory List */}
                  <div className={`w-full md:w-3/5 flex flex-col overflow-y-auto pr-1 sm:pr-3 custom-scrollbar ${isMobile ? 'h-[40%] min-h-[110px] shrink-0 border-b border-white/20 pb-1.5' : 'h-full'}`}>
                    <div className={`${isMobile ? 'text-[20px] leading-[18px]' : 'text-lg md:text-xl'} text-cyan-300 pb-1.5 mb-1.5 border-b border-white/20 flex justify-between tracking-wider font-bold shrink-0`}>
                      <span>{en ? 'INVENTORY ITEM' : 'ITEM NO INVENTARIO'}</span>
                      <span>{en ? 'SELL' : 'VENDA'}</span>
                    </div>

                    {playerInventoryItems.length === 0 ? (
                      <div className={`text-slate-300 ${isMobile ? 'text-[21px] leading-[22px]' : 'text-xl md:text-2xl'} py-8 text-center font-bold`}>
                        {en ? 'No items available to sell in inventory.' : 'Nenhum item disponivel para venda no inventario.'}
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
                              className={`${isMobile ? 'min-h-[44px]' : 'min-h-[42px]'} flex items-center justify-between py-1.5 px-2 rounded cursor-pointer transition-colors ${
                                isSelected ? 'bg-white/20 text-white' : 'text-slate-200 hover:bg-white/10'
                              }`}
                            >
                              <div className="flex items-center gap-1.5 min-w-0 mr-2">
                                <FF6Cursor active={isSelected} />
                                <FF6ActionIcon type="potion" size={18} />
                                <span className={`${isMobile ? 'text-[22px] leading-[20px]' : 'text-xl sm:text-2xl leading-snug'} font-black truncate`}>{translateText(item.name, language)}</span>
                                <span className={`ml-1.5 sm:ml-3 ${isMobile ? 'text-[19px] leading-[16px]' : 'text-base md:text-lg leading-none'} text-cyan-300 font-mono font-bold shrink-0`}>x{item.count}</span>
                              </div>

                              <span className={`${isMobile ? 'text-[22px] leading-[20px]' : 'text-xl sm:text-2xl leading-snug'} font-mono font-black text-yellow-300 shrink-0`}>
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
                    <div className="w-full md:w-2/5 flex-1 min-h-0 md:h-full flex flex-col justify-between overflow-hidden pl-0 md:pl-4 md:border-l md:border-white/20 gap-2">
                      <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar pr-1 space-y-2 sm:space-y-3">
                        <div className={`text-[#00f0ff] ${isMobile ? 'text-[24px] leading-[22px]' : 'text-2xl sm:text-[26px] leading-snug'} font-black pb-1.5 border-b border-white/20`}>
                          {translateText(selectedSellItem.name, language)}
                        </div>

                        <div className={`text-white ${isMobile ? 'text-[21px] leading-[22px]' : 'text-lg md:text-xl leading-snug'} font-bold`}>
                          {selectedSellItem.description || selectedSellItem.desc
                            ? translateText(selectedSellItem.description || selectedSellItem.desc || '', language)
                            : (en ? 'Useful inventory item' : 'Item util do inventario')}
                        </div>

                        <div className={`pt-1 text-slate-200 ${isMobile ? 'text-[20px] leading-[18px]' : 'text-lg md:text-xl leading-snug'} flex justify-between font-bold`}>
                          <span>{en ? 'QUANTITY:' : 'QUANTIDADE:'}</span>
                          <span className={`text-cyan-300 font-mono ${isMobile ? 'text-[20px] leading-[18px]' : 'text-lg md:text-xl'}`}>
                            {selectedSellItem.count} {en ? 'UNITS' : 'UNIDADES'}
                          </span>
                        </div>
                      </div>

                      <div className="pt-2 sm:pt-3 border-t border-white/20 flex flex-col gap-2 shrink-0">
                        <div className={`flex justify-between items-center ${isMobile ? 'text-[21px] leading-[18px]' : 'text-lg md:text-xl'}`}>
                          <span className="text-slate-300 font-bold">{en ? 'SELL VALUE:' : 'VALOR RECEBIDO:'}</span>
                          <span className={`text-yellow-300 ${isMobile ? 'text-[24px] leading-[20px]' : 'text-2xl md:text-[26px]'} font-mono font-black`}>
                            +{Math.max(5, Math.floor((selectedSellItem.price || 40) * 0.5))} GP
                          </span>
                        </div>

                        <button
                          onClick={() => handleSellCurrentItem(selectedSellItem)}
                          className={`w-full ${isMobile ? 'min-h-[48px] text-[22px] leading-[18px]' : 'min-h-[48px] text-xl md:text-2xl'} py-2.5 px-4 rounded-lg font-black uppercase tracking-wider bg-red-600 hover:bg-red-500 text-white border border-red-300 transition-all active:scale-95 shadow-[inset_0_0_0_1px_#000] cursor-pointer`}
                        >
                          {en ? 'SELL 1 UNIT' : 'VENDER 1 UNIDADE'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Sub-view: Unequipped Equipment */}
              {sellCategory === 'EQUIPMENT' && (
                unequippedEquipment.length === 0 ? (
                  <div className={`flex-1 flex items-center justify-center text-slate-300 ${isMobile ? 'text-[21px] leading-[22px]' : 'text-xl md:text-2xl'} font-bold text-center px-3`}>
                    {en ? 'No unequipped gear in bag to sell.' : 'Nenhum equipamento desequipado na mochila para vender.'}
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col md:flex-row gap-3 md:gap-6 h-full min-h-0 overflow-hidden">
                    
                    {/* Left Column: Equipment List */}
                    <div className={`w-full md:w-3/5 flex flex-col overflow-y-auto pr-1 sm:pr-3 custom-scrollbar ${isMobile ? 'h-[40%] min-h-[110px] shrink-0 border-b border-white/20 pb-1.5' : 'h-full'}`}>
                      <div className={`${isMobile ? 'text-[20px] leading-[18px]' : 'text-lg md:text-xl'} text-cyan-300 pb-1.5 mb-1.5 border-b border-white/20 flex justify-between tracking-wider font-bold shrink-0`}>
                        <span>{en ? 'UNEQUIPPED GEAR' : 'EQUIPAMENTO SEM USO'}</span>
                        <span>{en ? 'SELL' : 'VENDA'}</span>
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
                              className={`${isMobile ? 'min-h-[44px]' : 'min-h-[42px]'} flex items-center justify-between py-1.5 px-2 rounded cursor-pointer transition-colors ${
                                isSelected ? 'bg-white/20 text-white' : 'text-slate-200 hover:bg-white/10'
                              }`}
                            >
                              <div className="flex items-center gap-1.5 min-w-0 mr-2">
                                <FF6Cursor active={isSelected} />
                                <FF6ActionIcon type={iconType} size={18} />
                                <span className={`${isMobile ? 'text-[22px] leading-[20px]' : 'text-xl sm:text-2xl leading-snug'} font-black truncate`}>{translateText(eq.name, language)}</span>
                                {!isMobile && (
                                  <span className="ml-1 text-sm md:text-base text-cyan-300 font-mono font-bold px-1.5 py-0.5 rounded bg-blue-950 border border-slate-600 shrink-0 leading-none">
                                    {slotLabel}
                                  </span>
                                )}
                              </div>

                              <span className={`${isMobile ? 'text-[22px] leading-[20px]' : 'text-xl sm:text-2xl leading-snug'} font-mono font-black text-yellow-300 shrink-0`}>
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
                          <div className="w-full md:w-2/5 flex-1 min-h-0 md:h-full flex flex-col justify-between overflow-hidden pl-0 md:pl-4 md:border-l md:border-white/20 gap-2">
                            <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar pr-1 space-y-2 sm:space-y-3">
                              <div className={`text-[#00f0ff] ${isMobile ? 'text-[24px] leading-[22px]' : 'text-2xl sm:text-[26px] leading-snug'} font-black pb-1.5 border-b border-white/20 flex items-center justify-between`}>
                                <span className="truncate">{translateText(selectedSellEquip.name, language)}</span>
                                <span className={`${isMobile ? 'text-[18px] leading-[16px]' : 'text-base md:text-lg leading-none'} text-cyan-300 font-mono font-bold px-2 py-0.5 rounded bg-blue-950 border border-slate-600 shrink-0 ml-2`}>
                                  {slotLabel}
                                </span>
                              </div>

                              <div className={`text-white ${isMobile ? 'text-[21px] leading-[22px]' : 'text-lg md:text-xl leading-snug'} font-bold`}>
                                {selectedSellEquip.desc ? translateText(selectedSellEquip.desc, language) : (en ? 'Gear stored in your bag.' : 'Equipamento guardado na sua mochila.')}
                              </div>

                              <div className={`pt-1 ${isMobile ? 'text-[20px] leading-[18px]' : 'text-lg md:text-xl leading-snug'} text-slate-300 font-bold space-y-1`}>
                                {selectedSellEquip.batPwr && (
                                  <div className="flex justify-between">
                                    <span>{en ? 'ATTACK POWER:' : 'PODER ATAQUE:'}</span>
                                    <span className="text-cyan-300 font-mono font-black">{selectedSellEquip.batPwr}</span>
                                  </div>
                                )}
                                {selectedSellEquip.defense && (
                                  <div className="flex justify-between">
                                    <span>{en ? 'DEFENSE:' : 'DEFESA:'}</span>
                                    <span className="text-green-300 font-mono font-black">{selectedSellEquip.defense}</span>
                                  </div>
                                )}
                                {selectedSellEquip.magDef && (
                                  <div className="flex justify-between">
                                    <span>{en ? 'MAGIC DEF:' : 'DEFESA MAGICA:'}</span>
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
                                    <span>{en ? 'MAGIC POWER:' : 'PODER MAGICO:'}</span>
                                    <span className="text-purple-300 font-mono font-black">+{selectedSellEquip.magPwr}</span>
                                  </div>
                                )}
                                {selectedSellEquip.speed && (
                                  <div className="flex justify-between">
                                    <span>{en ? 'SPEED:' : 'VELOCIDADE:'}</span>
                                    <span className="text-cyan-300 font-mono font-black">+{selectedSellEquip.speed}</span>
                                  </div>
                                )}
                                {!isMobile && (
                                  <div className="flex justify-between pt-1 border-t border-white/10 text-slate-400">
                                    <span>STATUS:</span>
                                    <span className="text-emerald-400 font-bold">{en ? 'UNEQUIPPED' : 'DESEQUIPADO'}</span>
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="pt-2 sm:pt-3 border-t border-white/20 flex flex-col gap-2 shrink-0">
                              <div className={`flex justify-between items-center ${isMobile ? 'text-[21px] leading-[18px]' : 'text-lg md:text-xl'}`}>
                                <span className="text-slate-300 font-bold">{en ? 'SELL VALUE:' : 'VALOR RECEBIDO:'}</span>
                                <span className={`text-yellow-300 ${isMobile ? 'text-[24px] leading-[20px]' : 'text-2xl md:text-[26px]'} font-mono font-black`}>
                                  +{sellPrice} GP
                                </span>
                              </div>

                              <button
                                onClick={() => handleSellEquipClick(selectedSellEquip)}
                                className={`w-full ${isMobile ? 'min-h-[48px] text-[22px] leading-[18px]' : 'min-h-[48px] text-xl md:text-2xl'} py-2.5 px-4 rounded-lg font-black uppercase tracking-wider bg-red-600 hover:bg-red-500 text-white border border-red-300 transition-all active:scale-95 shadow-[inset_0_0_0_1px_#000] cursor-pointer`}
                              >
                                {en ? 'SELL GEAR' : 'VENDER EQUIPAMENTO'}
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
              <div className={`flex items-center gap-2 sm:gap-3 pb-2 mb-2 border-b border-white/20 ${isMobile ? 'text-[22px] leading-[18px]' : 'text-lg md:text-xl'} shrink-0 flex-nowrap overflow-x-auto custom-scrollbar`}>
                {!isMobile && <span className="text-cyan-300 font-bold shrink-0">{en ? 'FILTER:' : 'FILTRO:'}</span>}
                {(['ALL', 'Cura', 'Ataque', 'Efeito'] as const).map(cat => (
                  <button
                    key={`magic_filter_${cat}`}
                    onClick={() => { soundFX.playCursor(); setMagicFilter(cat); }}
                    className={`${isMobile ? 'min-h-[42px] text-[22px] leading-[18px]' : 'min-h-[38px] text-lg md:text-xl leading-none'} px-3.5 py-1 rounded font-bold border cursor-pointer transition-colors shrink-0 ${
                      magicFilter === cat ? 'bg-cyan-500 text-black border-cyan-200 font-black' : 'bg-black/30 text-slate-300 border-white/20 hover:bg-white/10'
                    }`}
                  >
                    {cat === 'ALL' ? (en ? 'ALL' : 'TODAS') : cat === 'Cura' ? (en ? 'HEAL' : 'CURA') : cat === 'Ataque' ? (en ? 'ATTACK' : 'ATAQUE') : (en ? 'EFFECT' : 'EFEITO')}
                  </button>
                ))}
              </div>

              {/* Spells Area */}
              <div className="flex-1 flex flex-col md:flex-row gap-3 md:gap-6 min-h-0 overflow-hidden">
                
                {/* Spells List */}
                <div className={`w-full md:w-3/5 flex flex-col overflow-y-auto pr-1 sm:pr-3 custom-scrollbar space-y-1 ${isMobile ? 'h-[36%] min-h-[105px] shrink-0 border-b border-white/20 pb-1.5' : 'h-full'}`}>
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
                        className={`${isMobile ? 'min-h-[44px]' : 'min-h-[42px]'} flex items-center justify-between py-1.5 px-2 rounded cursor-pointer transition-colors ${
                          isSelected ? 'bg-white/20 text-white' : 'text-slate-200 hover:bg-white/10'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 mr-2">
                          <FF6Cursor active={isSelected} />
                          <FF6MagicIcon category={spell.category} element={spell.element} size={isMobile ? 16 : 20} />
                          <span className={`${isMobile ? 'text-[22px] leading-[20px]' : 'text-xl sm:text-2xl leading-snug'} font-black truncate`}>{translateText(spell.name, language)}</span>
                          <span className={`${isMobile ? 'text-[18px] leading-[16px]' : 'text-base md:text-lg leading-none'} text-cyan-300 font-mono ml-1 font-bold shrink-0`}>{spell.cost} MP</span>
                          {!isMobile && (
                            <span className="text-sm md:text-base text-amber-300 font-mono px-1.5 py-0.5 rounded bg-amber-950/60 border border-amber-500/40 font-bold shrink-0 leading-none">
                              {en ? 'LV.' : 'NV.'} {spell.requiredLevel}
                            </span>
                          )}
                        </div>

                        <span className={`${isMobile ? 'text-[22px] leading-[20px]' : 'text-xl sm:text-2xl leading-snug'} font-mono font-black shrink-0 ${canAfford ? 'text-yellow-300' : 'text-slate-400'}`}>
                          {spell.price} GP
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Spell Details & Hero Selection */}
                {selectedSpell && (
                  <div className="w-full md:w-2/5 flex-1 min-h-0 md:h-full flex flex-col justify-between overflow-hidden pl-0 md:pl-4 md:border-l md:border-white/20 gap-2">
                    <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar pr-1 space-y-2 sm:space-y-3">
                      <div className="flex justify-between items-center border-b border-white/20 pb-1.5">
                        <div className="flex items-center gap-2 min-w-0">
                          <FF6MagicIcon category={selectedSpell.category} element={selectedSpell.element} size={isMobile ? 18 : 22} />
                          <span className={`text-[#00f0ff] ${isMobile ? 'text-[23px] leading-[20px]' : 'text-2xl leading-snug'} font-black truncate`}>{translateText(selectedSpell.name, language)}</span>
                        </div>
                        <span className={`text-yellow-300 ${isMobile ? 'text-[22px] leading-[20px]' : 'text-xl md:text-2xl leading-snug'} font-mono font-black shrink-0 ml-2`}>{selectedSpell.price} GP</span>
                      </div>

                      <div className={`text-white ${isMobile ? 'text-[21px] leading-[21px]' : 'text-lg md:text-xl leading-snug'} font-bold`}>
                        {translateText(selectedSpell.desc, language)}
                      </div>

                      <div className={`flex flex-wrap items-center gap-2 ${isMobile ? 'text-[19px] leading-[18px]' : 'text-base md:text-lg leading-snug'}`}>
                        <span className="text-slate-300 font-bold">{en ? 'MIN LEVEL:' : 'NIVEL MINIMO:'}</span>
                        <span className="text-amber-300 font-mono font-black">{en ? 'LV.' : 'NV.'} {selectedSpell.requiredLevel}</span>
                        <span className="text-slate-400">|</span>
                        <span className="text-slate-300 font-bold">{en ? 'MP COST:' : 'CUSTO MP:'}</span>
                        <span className="text-cyan-300 font-mono font-black">{selectedSpell.cost} MP</span>
                      </div>

                      <div className={`${isMobile ? 'text-[19px] leading-[18px]' : 'text-base md:text-lg leading-snug'} text-cyan-300 pt-1 font-bold`}>
                        {en ? 'TEACH TO HERO:' : 'ENSINAR A QUAL HEROI:'}
                      </div>

                      <div className="space-y-1.5 pr-1">
                        {player.party.map((hero, idx) => {
                          const isHeroSelected = selectedHeroIndex === idx;
                          const alreadyLearned = heroHasSpell(hero.magics, selectedSpell.id);
                          const heroLevel = hero.level || 1;
                          const isLevelBlocked = heroLevel < selectedSpell.requiredLevel;
                          const learnCheck = canHeroLearnSpell(hero.heroClass, selectedSpell.id, heroLevel);

                          let statusText = en ? 'READY' : 'APTO';
                          let statusColor = 'text-green-300';
                          if (alreadyLearned) {
                            statusText = en ? 'LEARNED' : 'APRENDIDA';
                            statusColor = 'text-cyan-300';
                          } else if (isLevelBlocked) {
                            statusText = en ? `REQ. LV. ${selectedSpell.requiredLevel}` : `REQ. NV. ${selectedSpell.requiredLevel}`;
                            statusColor = 'text-amber-400';
                          } else if (!learnCheck.allowed) {
                            statusText = en ? 'INCOMPATIBLE' : 'INCOMPATIVEL';
                            statusColor = 'text-slate-400';
                          }

                          return (
                            <button
                              key={`teach_hero_${hero.id}_${idx}`}
                              onClick={() => {
                                soundFX.playCursor();
                                setSelectedHeroIndex(idx);
                              }}
                              className={`w-full ${isMobile ? 'min-h-[44px] text-[20px] leading-[18px]' : 'min-h-[40px] text-base md:text-lg leading-snug'} py-1.5 px-2.5 rounded border text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                                isHeroSelected
                                  ? 'bg-cyan-500 text-black border-cyan-200 font-black'
                                  : 'bg-black/40 text-slate-200 border-white/20 hover:bg-white/10'
                              }`}
                            >
                              <span className="font-bold truncate">{hero.name} - {en ? 'Lv.' : 'Nv.'} {heroLevel} {isMobile ? '' : formatHeroClassLabel(hero.heroClass)}</span>
                              <span className={`font-mono ${isMobile ? 'text-[18px] leading-[16px]' : 'text-sm md:text-base'} shrink-0 ${isHeroSelected ? 'text-black' : statusColor} font-bold`}>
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
                            className={`w-full ${isMobile ? 'min-h-[48px] text-[20px] leading-[18px]' : 'min-h-[48px] text-lg md:text-xl leading-tight'} py-2.5 px-4 rounded-lg font-black uppercase tracking-wider border transition-all active:scale-95 shadow-[inset_0_0_0_1px_#000] ${
                              canBuy
                                ? 'bg-yellow-500 hover:bg-yellow-400 text-black border-yellow-200 cursor-pointer'
                                : 'bg-slate-800 text-slate-500 border-slate-700 cursor-not-allowed'
                            }`}
                          >
                            {alreadyLearned
                              ? (en ? 'SPELL ALREADY LEARNED' : 'MAGIA JA APRENDIDA')
                              : isLevelBlocked
                              ? (en ? `LOCKED - REQUIRES LEVEL ${selectedSpell.requiredLevel}` : `BLOQUEADA - REQUER NIVEL ${selectedSpell.requiredLevel}`)
                              : !learnCheck.allowed
                              ? (en ? 'INCOMPATIBLE CLASS' : 'CLASSE INCOMPATIVEL')
                              : player.gold < selectedSpell.price
                              ? (en ? 'NOT ENOUGH GOLD' : 'OURO INSUFICIENTE')
                              : (en ? 'TEACH SPELL TO HERO' : 'ENSINAR MAGIA AO HEROI')}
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
