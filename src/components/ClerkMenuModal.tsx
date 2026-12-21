import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Player, Item, Weapon, TownNPC, EquipmentItem, HeroEquipment, Hero } from '../types';
import { soundFX } from '../utils/audio';
import { getDefaultHeroEquipment, calculateHeroFF6Stats, getWeaponShopPrice } from '../utils/equipmentData';
import { SPELLS_CATALOG, SpellDefinition, MagicCategory, canHeroLearnSpell, getMagicDotBadge, canHeroUseMagic, heroHasSpell } from '../utils/magicData';
import { FF6MagicIcon } from './FF6Icons';
import { useDeviceMode } from '../context/DeviceModeContext';
import { formatHeroClassLabel } from '../utils/textFormat';
import { InnSleepAnimation } from './InnSleepAnimation';
import { useLanguage } from '../utils/languageSettings';
import { translateText, localizeNpc } from '../i18n/translator';

export type ClerkEstablishmentType = 'SHOP' | 'TOOLSMITH' | 'INN' | 'HOUSE';

export type ForgeCategory = 'TODOS' | 'ARMAS' | 'ESCUDOS' | 'ARMADURAS' | 'ELMOS';

interface ClerkMenuModalProps {
  player: Player;
  establishmentType: ClerkEstablishmentType;
  townName: string;
  establishmentName: string;
  clerk: TownNPC;
  shopItems?: Item[];
  toolsmithWeapons?: Weapon[];
  toolsmithEquipment?: EquipmentItem[];
  innCost?: number;
  onBuyItem: (itemId: string) => void;
  onSellItem: (itemId: string, sellPrice: number) => void;
  onBuyWeapon: (weapon: Weapon, targetHeroIndex: number, equipImmediately?: boolean) => boolean;
  onBuyEquipment?: (equip: EquipmentItem, targetHeroIndex: number, equipImmediately?: boolean) => boolean;
  onSellEquipment?: (equipId: string, sellPrice: number) => void;
  onTeachSpell?: (spellId: string, heroId: string, price: number) => boolean;
  onRest: () => void;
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

export type ForgeCatalogEntry = 
  | { kind: 'WEAPON'; data: Weapon; price: number; name: string; slotLabel: string; statSummary: string }
  | { kind: 'EQUIPMENT'; data: EquipmentItem; price: number; name: string; slotLabel: string; statSummary: string };

export const ClerkMenuModal: React.FC<ClerkMenuModalProps> = ({
  player,
  establishmentType,
  townName,
  clerk,
  shopItems = [],
  toolsmithWeapons = [],
  toolsmithEquipment = [],
  innCost = 0,
  onBuyItem,
  onSellItem,
  onBuyWeapon,
  onBuyEquipment,
  onSellEquipment,
  onTeachSpell,
  onRest,
  onClose
}) => {
  const { isMobile } = useDeviceMode();
  const [language] = useLanguage();
  const en = language === 'en';
  const locClerk = useMemo(() => (clerk ? localizeNpc(clerk, language) : clerk), [clerk, language]);
  const defaultGreeting = en ? 'Hi! Can I help you?' : 'Olá! Posso ajudar?';
  const isLifyeMode = Boolean(
    player?.lifyeMode ||
    player?.storyFlags?.['lifye_mode'] ||
    (player?.party?.length === 1 && player?.party?.[0]?.heroClass === 'Lifye')
  );
  const initialTab = establishmentType === 'HOUSE' && !isLifyeMode ? 'TALK' : 'BUY';
  const [activeTab, setActiveTab] = useState<'BUY' | 'SELL' | 'TALK' | 'EXIT'>(initialTab);
  const [hoveredCommand, setHoveredCommand] = useState<'BUY' | 'SELL' | 'TALK' | 'EXIT'>(initialTab);
  const [selectedItemIndex, setSelectedItemIndex] = useState(0);
  const [selectedSellIndex, setSelectedSellIndex] = useState(0);
  const [sellCategory, setSellCategory] = useState<'ITEMS' | 'EQUIPMENT'>('ITEMS');
  const [selectedSellEquipIndex, setSelectedSellEquipIndex] = useState(0);
  
  // Shop Sub-category & Spells state
  const [shopSubCategory, setShopSubCategory] = useState<'ITENS' | 'MAGIAS'>('ITENS');
  const [magicFilter, setMagicFilter] = useState<'TODAS' | MagicCategory>('TODAS');
  const [selectedSpellIndex, setSelectedSpellIndex] = useState(0);

  // Forge states
  const [forgeCategory, setForgeCategory] = useState<ForgeCategory>('TODOS');
  const [selectedForgeIndex, setSelectedForgeIndex] = useState(0);
  const [selectedHeroIndex, setSelectedHeroIndex] = useState(0);
  const [dialogueIndex, setDialogueIndex] = useState(0);
  const [dialogueText, setDialogueText] = useState<string>(
    isLifyeMode ? '' : (locClerk?.dialogue?.[0] || defaultGreeting)
  );

  useEffect(() => {
    setDialogueText(isLifyeMode ? '' : (locClerk?.dialogue?.[dialogueIndex] || defaultGreeting));
  }, [language, locClerk, isLifyeMode, defaultGreeting, dialogueIndex]);
  const [isResting, setIsResting] = useState(false);
  const restTimerRef = useRef<number | null>(null);

  const finishResting = useCallback(() => {
    if (restTimerRef.current !== null) {
      window.clearTimeout(restTimerRef.current);
      restTimerRef.current = null;
    }
    setIsResting(false);
  }, []);

  useEffect(() => {
    return () => {
      if (restTimerRef.current !== null) {
        window.clearTimeout(restTimerRef.current);
      }
    };
  }, []);

  // Global ESC key listener to exit cleanly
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
      setDialogueText(isLifyeMode ? '' : (locClerk?.dialogue?.[dialogueIndex] || defaultGreeting));
    }, 3000);
  };

  const handleBuyItemClick = (item: Item) => {
    const price = item.price || 50;
    if (player.gold < price) {
      soundFX.playCancel();
      setFeedback(en ? 'Not enough gold to buy this item!' : 'Ouro insuficiente para comprar este item!');
      return;
    }
    soundFX.playSelect();
    onBuyItem(item.id);
    setFeedback(en
      ? `Bought 1x ${translateText(item.name, language)} for ${price} GP!`
      : `Comprou 1x ${item.name} por ${price} GP!`);
  };

  const handleSellItemClick = (item: Item) => {
    if (!item.count || item.count <= 0) {
      soundFX.playCancel();
      return;
    }
    const basePrice = item.price || 40;
    const sellPrice = Math.max(5, Math.floor(basePrice * 0.5));
    soundFX.playSelect();
    onSellItem(item.id, sellPrice);
    setFeedback(en
      ? `Sold 1x ${translateText(item.name, language)} for +${sellPrice} GP!`
      : `Vendeu 1x ${item.name} por +${sellPrice} GP!`);
  };

  const handleBuyWeaponClick = (weapon: Weapon, equipImmediately: boolean = true) => {
    const price = getWeaponShopPrice(weapon);
    if (player.gold < price) {
      soundFX.playCancel();
      setFeedback(en ? 'Not enough gold to forge this weapon!' : 'Ouro insuficiente para forjar esta lâmina!');
      return;
    }
    const success = onBuyWeapon(weapon, selectedHeroIndex, equipImmediately);
    if (success) {
      soundFX.playLevelUp();
      const heroName = player.party[selectedHeroIndex]?.name || (en ? 'Hero' : 'Herói');
      const wName = translateText(weapon.name, language);
      if (equipImmediately) {
        setFeedback(en
          ? `${wName} forged and equipped on ${heroName}! Previous weapon moved to bag.`
          : `${weapon.name} forjada e equipada em ${heroName}! A arma anterior foi guardada na mochila.`);
      } else {
        setFeedback(en
          ? `${wName} forged and stored in inventory!`
          : `${weapon.name} forjada e guardada no inventário!`);
      }
    }
  };

  const handleBuyEquipmentClick = (equip: EquipmentItem, equipImmediately: boolean = true) => {
    const price = equip.price || Math.max(80, Math.round(((equip.batPwr || 0) + (equip.defense || 0) + (equip.magDef || 0) * 1.5 + (equip.vigor || 0) * 8) * 12));
    if (player.gold < price) {
      soundFX.playCancel();
      setFeedback(en ? 'Not enough gold to forge this gear!' : 'Ouro insuficiente para forjar esta peça!');
      return;
    }
    if (onBuyEquipment) {
      const success = onBuyEquipment(equip, selectedHeroIndex, equipImmediately);
      if (success) {
        soundFX.playLevelUp();
        const heroName = player.party[selectedHeroIndex]?.name || (en ? 'Hero' : 'Herói');
        const eqName = translateText(equip.name, language);
        if (equipImmediately) {
          setFeedback(en
            ? `${eqName} forged and equipped on ${heroName}! Previous gear moved to bag.`
            : `${equip.name} forjado e equipado em ${heroName}! O equipamento anterior foi para a mochila.`);
        } else {
          setFeedback(en
            ? `${eqName} forged and stored in inventory!`
            : `${equip.name} forjado e guardado no inventário!`);
        }
      }
    }
  };

  const handleSellEquipClick = (equip: EquipmentItem) => {
    if (!onSellEquipment) return;
    const basePrice = (equip.batPwr || equip.defense || 10) * 14;
    const sellPrice = Math.max(10, Math.floor(basePrice * 0.5));
    soundFX.playSelect();
    onSellEquipment(equip.id, sellPrice);
    setFeedback(en
      ? `Sold ${translateText(equip.name, language)} for +${sellPrice} GP!`
      : `Vendeu ${equip.name} por +${sellPrice} GP!`);
  };

  const handleTeachSpellClick = (spell: SpellDefinition) => {
    const targetHero = player.party[selectedHeroIndex] || player.party[0];
    if (!targetHero) return;
    const spName = translateText(spell.name, language);
    if (player.gold < spell.price) {
      soundFX.playCancel();
      setFeedback(en ? 'Not enough gold for this magic tome!' : 'Ouro insuficiente para adquirir este tomo mágico!');
      return;
    }
    const currentHeroSkills = targetHero.skills && targetHero.skills.length > 0 ? targetHero.skills : (targetHero.magics || []);
    const alreadyLearned = heroHasSpell(currentHeroSkills, spell.id);
    if (alreadyLearned) {
      soundFX.playCancel();
      setFeedback(en
        ? `${targetHero.name} already has ${spName} learned!`
        : `${targetHero.name} já possui ${spell.name} no inventário de skills!`);
      return;
    }
    const heroLevel = targetHero.level || 1;
    if (heroLevel < (spell.requiredLevel || 1)) {
      soundFX.playCancel();
      setFeedback(en
        ? `${targetHero.name} needs Level ${spell.requiredLevel} to learn ${spName}!`
        : `${targetHero.name} precisa atingir o Nível ${spell.requiredLevel} para aprender ${spell.name}!`);
      return;
    }
    const learnCheck = canHeroLearnSpell(targetHero.heroClass, spell.id, heroLevel);
    if (!learnCheck.allowed) {
      soundFX.playCancel();
      setFeedback(en
        ? `${targetHero.name} cannot learn ${spName}!`
        : (learnCheck.reason || `${targetHero.name} não pode aprender ${spell.name}!`));
      return;
    }
    if (onTeachSpell) {
      const success = onTeachSpell(spell.id, targetHero.id, spell.price);
      if (success) {
        soundFX.playLevelUp();
        setFeedback(en
          ? `${spName} tome purchased and added to ${targetHero.name}!`
          : `Tomo de ${spell.name} adquirido! Adicionado ao inventário de skills de ${targetHero.name}!`);
      }
    }
  };

  const handleRestClick = () => {
    if (isResting) return;
    if (player.gold < innCost) {
      soundFX.playCancel();
      setFeedback(en ? 'Not enough gold to stay the night!' : 'Ouro insuficiente para pagar a hospedagem!');
      return;
    }
    if (restTimerRef.current !== null) {
      window.clearTimeout(restTimerRef.current);
    }
    setIsResting(true);
    soundFX.playHeal();
    onRest();
    setFeedback(en ? 'Party rested! HP and MP fully restored!' : 'Toda a trupe descansou! HP e MP totalmente recuperados!');
    restTimerRef.current = window.setTimeout(() => {
      restTimerRef.current = null;
      setIsResting(false);
    }, 4600);
  };

  const dialogues = locClerk?.dialogue && locClerk.dialogue.length > 0 
    ? locClerk.dialogue 
    : [en ? `Welcome to our shop in ${translateText(townName, language)}!` : ('Sejam muito bem-vindos ao nosso estabelecimento em ' + townName + '!')];

  const playerInventoryItems = (player?.inventory?.items || []).filter(i => i.count > 0);

  // Category Tag Label
  const categoryLabel = establishmentType === 'INN' 
    ? (en ? 'Inn' : 'Pousada')
    : establishmentType === 'TOOLSMITH' 
    ? (en ? 'Forge' : 'Forja')
    : establishmentType === 'HOUSE'
    ? (en ? 'House' : 'Residência')
    : (en ? 'Shop' : 'Loja');

  // Primary Action Label
  const buyActionLabel = establishmentType === 'INN' 
    ? (en ? 'SLEEP' : 'DORMIR')
    : establishmentType === 'TOOLSMITH' 
    ? (en ? 'FORGE' : 'FORJAR')
    : (en ? 'BUY' : 'COMPRAR');

  // Build Forge Catalog Entries
  const allForgeEntries: ForgeCatalogEntry[] = useMemo(() => {
    const weaponEntries: ForgeCatalogEntry[] = toolsmithWeapons.map(w => ({
      kind: 'WEAPON' as const,
      data: w,
      price: getWeaponShopPrice(w),
      name: translateText(w.name, language),
      slotLabel: en ? 'WEAPON' : 'ARMA',
      statSummary: w.magPwr ? `${en ? 'DMG' : 'DANO'} ${w.damage} | MAG +${w.magPwr}` : `${en ? 'DMG' : 'DANO'} ${w.damage}`
    }));

    const equipEntries: ForgeCatalogEntry[] = toolsmithEquipment.map(eq => {
      const price = eq.price || Math.max(80, Math.round(((eq.batPwr || 0) + (eq.defense || 0) + (eq.magDef || 0) * 1.5 + (eq.vigor || 0) * 8) * 12));
      const slotLabel = eq.slot === 'lHand' ? (en ? 'SHIELD' : 'ESCUDO') : eq.slot === 'body' ? (en ? 'ARMOR' : 'ARMADURA') : eq.slot === 'head' ? (en ? 'HELM' : 'ELMO') : (en ? 'WEAPON' : 'ARMA');
      const statsList: string[] = [];
      if (eq.magPwr) statsList.push(`MAG +${eq.magPwr}`);
      if (eq.defense) statsList.push(`DEF ${eq.defense}`);
      if (eq.magDef) statsList.push(`MAG DEF ${eq.magDef}`);
      if (eq.batPwr) statsList.push(`${en ? 'ATK' : 'ATQ'} ${eq.batPwr}`);
      if (eq.vigor) statsList.push(`VIGOR +${eq.vigor}`);
      if (eq.evade) statsList.push(`EVA +${eq.evade}`);
      if (eq.mBlock) statsList.push(`${en ? 'MBLK' : 'BLOQ'} +${eq.mBlock}`);
      return {
        kind: 'EQUIPMENT' as const,
        data: eq,
        price,
        name: translateText(eq.name, language),
        slotLabel,
        statSummary: statsList.slice(0, 2).join(' | ') || `DEF ${eq.defense || 10}`
      };
    });

    return [...weaponEntries, ...equipEntries];
  }, [toolsmithWeapons, toolsmithEquipment, language, en]);

  const filteredForgeEntries = useMemo(() => {
    return allForgeEntries.filter(entry => {
      if (forgeCategory === 'TODOS') return true;
      if (forgeCategory === 'ARMAS') return entry.kind === 'WEAPON' || (entry.kind === 'EQUIPMENT' && entry.data.slot === 'rHand');
      if (forgeCategory === 'ESCUDOS') return entry.kind === 'EQUIPMENT' && entry.data.slot === 'lHand';
      if (forgeCategory === 'ARMADURAS') return entry.kind === 'EQUIPMENT' && entry.data.slot === 'body';
      if (forgeCategory === 'ELMOS') return entry.kind === 'EQUIPMENT' && entry.data.slot === 'head';
      return true;
    });
  }, [allForgeEntries, forgeCategory]);

  const allSpells = useMemo(() => Object.values(SPELLS_CATALOG), []);
  const filteredSpells = useMemo(() => {
    if (magicFilter === 'TODAS') return allSpells;
    return allSpells.filter(s => s.category === magicFilter);
  }, [allSpells, magicFilter]);

  const selectedItem = shopItems[selectedItemIndex] || shopItems[0];
  const selectedSellItem = playerInventoryItems[selectedSellIndex] || playerInventoryItems[0];
  const selectedForgeEntry = filteredForgeEntries[selectedForgeIndex] || filteredForgeEntries[0];
  const selectedSpell = filteredSpells[selectedSpellIndex] || filteredSpells[0];
  const currentHero = player.party[selectedHeroIndex] || player.party[0];

  const isDialogueView = establishmentType === 'HOUSE' || activeTab === 'TALK';

  return (
    <div className={`fixed inset-0 z-50 flex ${isMobile || establishmentType === 'HOUSE' ? 'items-end justify-center p-0 sm:pb-4 sm:px-4' : 'items-center justify-center p-2 md:p-4'} ${isDialogueView ? 'bg-transparent' : 'bg-black/85 backdrop-blur-sm'} select-none font-mono`}>
      <div className={`w-full max-w-5xl flex flex-col ${isMobile ? (isDialogueView ? 'gap-1.5 max-h-[64dvh] p-1.5' : 'gap-1.5 h-[96dvh] max-h-[96dvh] p-1.5') : 'gap-2.5'}`}>
        
        {/* ROW 1: Type / Category Left + Dialogue Message Right */}
        <div className={`flex ${isMobile ? 'gap-1.5' : 'gap-2.5'} w-full shrink-0`}>
          <FF6Box id="clerk_category_box" className={`${isMobile ? 'w-auto min-w-[88px] h-12 px-2.5' : 'w-36 md:w-52 h-14 md:h-16'} items-center justify-center shrink-0`}>
            <span
              className={`text-[#00f0ff] ${isMobile ? 'text-[22px] leading-[18px]' : 'text-lg md:text-2xl'} font-black tracking-wider drop-shadow-[1px_1px_0_#000] whitespace-nowrap`}
              style={isMobile ? undefined : { fontSize: '31px' }}
            >
              {categoryLabel}
            </span>
          </FF6Box>

          <FF6Box id="clerk_dialogue_box" className={`flex-1 ${isMobile ? 'h-12 px-2.5' : 'h-14 md:h-16 px-4 md:px-5'} items-center min-w-0`}>
            <span
              className={`text-white ${isMobile ? 'text-[20px] leading-[18px]' : 'text-sm md:text-lg'} font-bold tracking-wide truncate drop-shadow-[1px_1px_0_#000]`}
              style={isMobile ? undefined : { fontSize: '31px' }}
            >
              {dialogueText}
            </span>
          </FF6Box>
        </div>

        {/* ROW 2: Command Actions Left + Gold Display Right */}
        <div className={`flex ${isMobile ? 'gap-1.5' : 'gap-2.5'} w-full shrink-0`}>
          <FF6Box id="clerk_commands_box" className={`flex-1 ${isMobile ? 'min-h-[48px] px-2.5 py-1' : 'h-14 md:h-16 px-4 md:px-6'} items-center min-w-0`}>
            <div className={`flex items-center w-full ${isMobile ? 'gap-2.5 text-[21px] leading-[18px] overflow-x-auto flex-nowrap custom-scrollbar' : 'gap-6 md:gap-12 text-sm md:text-lg'} font-black`}>
              {establishmentType !== 'HOUSE' && (
                <button
                  id="clerk_cmd_buy"
                  onClick={() => { soundFX.playSelect(); setActiveTab('BUY'); }}
                  onMouseEnter={() => setHoveredCommand('BUY')}
                  className="flex items-center cursor-pointer text-white hover:text-cyan-200 transition-colors min-h-[44px] shrink-0 whitespace-nowrap"
                >
                  <FF6Cursor active={activeTab === 'BUY' || hoveredCommand === 'BUY'} />
                  <span className={activeTab === 'BUY' ? 'text-white' : 'text-slate-300'} style={isMobile ? undefined : { fontSize: '31px' }}>
                    {buyActionLabel}
                  </span>
                </button>
              )}

              {establishmentType !== 'INN' && establishmentType !== 'HOUSE' && (
                <button
                  id="clerk_cmd_sell"
                  onClick={() => { soundFX.playSelect(); setActiveTab('SELL'); }}
                  onMouseEnter={() => setHoveredCommand('SELL')}
                  className="flex items-center cursor-pointer text-white hover:text-cyan-200 transition-colors min-h-[44px] shrink-0 whitespace-nowrap"
                >
                  <FF6Cursor active={activeTab === 'SELL' || hoveredCommand === 'SELL'} />
                  <span className={activeTab === 'SELL' ? 'text-white' : 'text-slate-300'} style={isMobile ? undefined : { fontSize: '31px', lineHeight: '15px' }}>
                    {en ? 'SELL' : 'VENDER'}
                  </span>
                </button>
              )}

              {!isLifyeMode && (
                <button
                  id="clerk_cmd_talk"
                  onClick={() => {
                    soundFX.playSelect();
                    finishResting();
                    setActiveTab('TALK');
                    const nextIdx = (dialogueIndex + 1) % dialogues.length;
                    setDialogueIndex(nextIdx);
                    setDialogueText(dialogues[nextIdx]);
                  }}
                  onMouseEnter={() => setHoveredCommand('TALK')}
                  className="flex items-center cursor-pointer text-white hover:text-cyan-200 transition-colors min-h-[44px] shrink-0 whitespace-nowrap"
                >
                  <FF6Cursor active={activeTab === 'TALK' || hoveredCommand === 'TALK'} />
                  <span className={activeTab === 'TALK' ? 'text-white' : 'text-slate-300'} style={isMobile ? undefined : { fontSize: '31px' }}>
                    {en ? 'TALK' : 'CONVERSAR'}
                  </span>
                </button>
              )}

              <button
                id="clerk_cmd_exit"
                onClick={() => { finishResting(); soundFX.playCancel(); onClose(); }}
                onMouseEnter={() => setHoveredCommand('EXIT')}
                className="flex items-center cursor-pointer text-white hover:text-red-300 transition-colors min-h-[44px] shrink-0 whitespace-nowrap ml-auto"
              >
                <FF6Cursor active={activeTab === 'EXIT' || hoveredCommand === 'EXIT'} />
                <span className={activeTab === 'EXIT' ? 'text-white' : 'text-slate-300'} style={isMobile ? undefined : { fontSize: '31px' }}>
                  {en ? 'EXIT' : 'SAIR'}
                </span>
              </button>
            </div>
          </FF6Box>

          <FF6Box id="clerk_gold_box" className={`${isMobile ? 'w-auto min-w-[96px] max-w-[42vw] min-h-[48px] px-2.5 gap-1.5' : 'w-48 md:w-64 h-14 md:h-16 px-4 md:px-6'} items-center justify-between shrink-0`}>
            <span className={`text-slate-300 ${isMobile ? 'text-[18px] leading-[16px]' : 'text-xs md:text-sm'} font-bold`} style={isMobile ? undefined : { fontSize: '31px' }}>GP:</span>
            <span
              className={`text-yellow-300 ${isMobile ? 'text-[22px] leading-[18px]' : 'text-base md:text-2xl'} font-mono font-black drop-shadow-[1px_1px_0_#000] truncate`}
              style={isMobile ? undefined : { fontSize: '31px', lineHeight: '15px' }}
            >
              {player.gold}
            </span>
          </FF6Box>
        </div>

        {/* ROW 3: Main Active Viewport Box */}
        <FF6Box id="clerk_main_content_box" className={`w-full ${isMobile ? (isDialogueView ? 'min-h-[200px] max-h-[44dvh] rounded-t-xl p-2.5' : 'flex-1 min-h-0 rounded-t-xl p-2.5') : 'h-96 md:h-[420px] p-4 md:p-6'} overflow-hidden flex flex-col`}>
          {isResting && establishmentType === 'INN' && (
            <InnSleepAnimation
              party={player.party}
              townName={townName}
              onFinish={finishResting}
            />
          )}
          {activeTab === 'BUY' && establishmentType === 'SHOP' && (
            <div className="flex-1 flex flex-col h-full min-h-0 overflow-hidden">
              <div className={`flex ${isMobile ? 'flex-col gap-1.5' : 'items-center gap-2 md:gap-3'} pb-2 mb-2 border-b border-white/20 shrink-0 font-black`}>
                <div className={`flex items-center gap-2 md:gap-3 overflow-x-auto flex-nowrap custom-scrollbar ${isMobile ? 'text-[21px] leading-[18px]' : 'text-lg md:text-xl'}`}>
                  <span className="text-slate-300 mr-1 hidden sm:inline">{en ? 'SECTION:' : 'SECAO:'}</span>
                  <button
                    id="clerk_shop_sub_itens"
                    onClick={() => {
                      soundFX.playSelect();
                      setShopSubCategory('ITENS');
                    }}
                    className={`${isMobile ? 'min-h-[44px] text-[21px] leading-[18px]' : 'min-h-[38px] text-lg md:text-xl'} px-3.5 py-1 rounded transition-colors uppercase cursor-pointer shrink-0 ${
                      shopSubCategory === 'ITENS'
                        ? 'bg-cyan-500 text-black font-black border border-cyan-200 shadow-sm'
                        : 'bg-black/40 text-slate-300 border border-white/10 hover:bg-white/10'
                    }`}
                  >
                    {en ? 'ITEMS' : 'ITENS'}
                  </button>
                  <button
                    id="clerk_shop_sub_magias"
                    onClick={() => {
                      soundFX.playSelect();
                      setShopSubCategory('MAGIAS');
                    }}
                    className={`${isMobile ? 'min-h-[44px] text-[21px] leading-[18px]' : 'min-h-[38px] text-lg md:text-xl'} px-3.5 py-1 rounded transition-colors uppercase cursor-pointer shrink-0 ${
                      shopSubCategory === 'MAGIAS'
                        ? 'bg-cyan-500 text-black font-black border border-cyan-200 shadow-sm'
                        : 'bg-black/40 text-slate-300 border border-white/10 hover:bg-white/10'
                    }`}
                  >
                    {isMobile ? (en ? 'MAGIC' : 'MAGIAS') : (en ? 'MAGIC TOMES' : 'TOMOS MAGICOS')}
                  </button>
                </div>

                {shopSubCategory === 'MAGIAS' && (
                  <div className={`flex items-center gap-1.5 overflow-x-auto custom-scrollbar shrink-0 ${isMobile ? '' : 'ml-auto'}`}>
                    {(['TODAS', 'Cura', 'Ataque', 'Efeito'] as const).map(cat => {
                      const isCatActive = magicFilter === cat;
                      const catLabel = en
                        ? (cat === 'TODAS' ? 'ALL' : cat === 'Cura' ? 'HEAL' : cat === 'Ataque' ? 'ATTACK' : 'EFFECT')
                        : (cat === 'TODAS' ? 'TODAS' : cat === 'Cura' ? 'CURA' : cat === 'Ataque' ? 'ATAQUE' : 'EFEITO');
                      return (
                        <button
                          key={`clerk_magic_cat_${cat}`}
                          onClick={() => {
                            soundFX.playCursor();
                            setMagicFilter(cat);
                            setSelectedSpellIndex(0);
                          }}
                          className={`${isMobile ? 'min-h-[42px] px-2.5 text-[19px] leading-[16px]' : 'min-h-[36px] px-3 py-0.5 text-base md:text-lg'} rounded font-bold transition-colors cursor-pointer border shrink-0 ${
                            isCatActive
                              ? 'bg-cyan-600 text-white border-cyan-300 font-black'
                              : 'bg-black/30 text-slate-300 border-white/10 hover:bg-white/10'
                          }`}
                        >
                          {catLabel}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Sub-View 1: ITENS */}
              {shopSubCategory === 'ITENS' && (
                <div className="flex-1 flex flex-col md:flex-row gap-2.5 md:gap-6 h-full min-h-0 overflow-hidden">
                  <div className={`w-full md:w-3/5 flex flex-col ${isMobile ? 'h-[40%] min-h-[110px] shrink-0 border-b border-white/20 pb-1.5' : 'h-full'} overflow-y-auto pr-1.5 md:pr-3 custom-scrollbar`}>
                    <div className={`${isMobile ? 'text-[20px] leading-[18px]' : 'text-lg md:text-xl'} text-cyan-300 pb-1.5 mb-1.5 border-b border-white/20 flex justify-between tracking-wider font-bold shrink-0`}>
                      <span>ITEM</span>
                      <span>{en ? 'PRICE' : 'PRECO'}</span>
                    </div>

                    <div className="space-y-1">
                      {shopItems.map((item, idx) => {
                        const isSelected = selectedItemIndex === idx;
                        const canAfford = player.gold >= (item.price || 50);

                        return (
                          <div
                            key={`clerk_item_${item.id}_${idx}`}
                            onClick={() => {
                              soundFX.playCursor();
                              setSelectedItemIndex(idx);
                            }}
                            onDoubleClick={() => handleBuyItemClick(item)}
                            className={`flex items-center justify-between py-2 md:py-1.5 px-2 rounded cursor-pointer transition-colors ${isMobile ? 'min-h-[44px]' : 'min-h-[42px]'} ${
                              isSelected ? 'bg-white/20 text-white' : 'text-slate-200 hover:bg-white/10'
                            }`}
                          >
                            <div className="flex items-center min-w-0 mr-2">
                              <FF6Cursor active={isSelected} />
                              <span className={`${isMobile ? 'text-[22px] leading-[20px]' : 'text-xl sm:text-2xl leading-snug'} font-black truncate`}>{translateText(item.name, language)}</span>
                            </div>

                            <span className={`${isMobile ? 'text-[22px] leading-[20px]' : 'text-xl sm:text-2xl leading-snug'} font-mono font-black shrink-0 ${canAfford ? 'text-yellow-300' : 'text-slate-400'}`}>
                              {item.price || 50} GP
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {selectedItem && (
                    <div className="w-full md:w-2/5 flex-1 min-h-0 md:h-full flex flex-col justify-between overflow-hidden pl-0 md:pl-4 md:border-l md:border-white/20">
                      <div className="flex-1 min-h-0 space-y-2 md:space-y-3 overflow-y-auto custom-scrollbar pr-1">
                        <div className={`text-[#00f0ff] ${isMobile ? 'text-[24px] leading-[22px]' : 'text-2xl sm:text-[26px] leading-snug'} font-black pb-1.5 md:pb-2 border-b border-white/20`}>
                          {translateText(selectedItem.name, language)}
                        </div>

                        <div className={`text-white ${isMobile ? 'text-[21px] leading-[22px]' : 'text-lg md:text-xl leading-snug'} font-bold`}>
                          {(selectedItem as Item & { description?: string }).desc || (selectedItem as Item & { description?: string }).description
                            ? translateText((selectedItem as Item & { description?: string }).desc || (selectedItem as Item & { description?: string }).description || '', language)
                            : (en ? 'Useful item for the journey.' : 'Item util para sobrevivencia nas jornadas.')}
                        </div>

                        <div className={`pt-1 md:pt-2 ${isMobile ? 'text-[20px] leading-[18px]' : 'text-lg md:text-xl leading-snug'} text-slate-300 font-bold space-y-1`}>
                          <div className="flex justify-between">
                            <span>{en ? 'OWNED IN INVENTORY:' : 'POSSUI NO INVENTARIO:'}</span>
                            <span className="text-white font-mono font-black">
                              {player.inventory?.items?.find(i => i.id === selectedItem.id)?.count || 0}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="pt-2 md:pt-3 border-t border-white/20 flex flex-col gap-1.5 shrink-0 mt-1.5 md:mt-0">
                        <div className={`flex justify-between items-center ${isMobile ? 'text-[21px] leading-[18px]' : 'text-lg md:text-xl'}`}>
                          <span className="text-slate-300 font-bold">{en ? 'PRICE:' : 'PRECO:'}</span>
                          <span className={`text-yellow-300 ${isMobile ? 'text-[24px] leading-[20px]' : 'text-2xl md:text-[26px]'} font-mono font-black`}>
                            {selectedItem.price || 50} GP
                          </span>
                        </div>

                        <button
                          id="clerk_buy_item_btn"
                          onClick={() => handleBuyItemClick(selectedItem)}
                          disabled={player.gold < (selectedItem.price || 50)}
                          className={`w-full ${isMobile ? 'min-h-[48px] text-[22px] leading-[18px]' : 'min-h-[48px] text-xl md:text-2xl'} py-2.5 px-4 rounded-lg font-black uppercase tracking-wider border transition-all active:scale-95 shadow-[inset_0_0_0_1px_#000] cursor-pointer ${
                            player.gold >= (selectedItem.price || 50)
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

              {/* Sub-View 2: TOMOS MAGICOS */}
              {shopSubCategory === 'MAGIAS' && (
                <div className="flex-1 flex flex-col md:flex-row gap-2.5 md:gap-6 h-full min-h-0 overflow-hidden">
                  {/* Left Column: Magic List */}
                  <div className={`w-full md:w-3/5 flex flex-col ${isMobile ? 'h-[36%] min-h-[105px] shrink-0 border-b border-white/20 pb-1.5' : 'h-full'} overflow-y-auto pr-1.5 md:pr-2 custom-scrollbar`}>
                    <div className={`${isMobile ? 'text-[20px] leading-[18px]' : 'text-lg md:text-xl'} text-cyan-300 pb-1.5 mb-1.5 border-b border-white/20 flex justify-between tracking-wider font-bold shrink-0`}>
                      <span>{en ? 'MAGIC TOME' : 'TOMO MAGICO'}</span>
                      <span>{en ? 'PRICE' : 'PRECO'}</span>
                    </div>

                    <div className="space-y-1">
                      {filteredSpells.map((spell, idx) => {
                        const isSelected = selectedSpellIndex === idx;
                        const canAfford = player.gold >= spell.price;

                        return (
                          <div
                            key={`clerk_spell_${spell.id}_${idx}`}
                            onClick={() => {
                              soundFX.playCursor();
                              setSelectedSpellIndex(idx);
                            }}
                            className={`flex items-center justify-between py-2 md:py-1.5 px-2 rounded cursor-pointer transition-colors ${isMobile ? 'min-h-[44px]' : 'min-h-[42px]'} ${
                              isSelected ? 'bg-white/20 text-white' : 'text-slate-200 hover:bg-white/10'
                            }`}
                          >
                            <div className="flex items-center gap-1.5 md:gap-2 min-w-0 mr-2">
                              <FF6Cursor active={isSelected} />
                              <FF6MagicIcon category={spell.category} element={spell.element} size={isMobile ? 16 : 20} />
                              <span className={`${isMobile ? 'text-[22px] leading-[20px]' : 'text-xl sm:text-2xl leading-snug'} font-black truncate`}>
                                {translateText(spell.name, language)}
                              </span>
                              <span className={`${isMobile ? 'text-[18px] leading-[16px]' : 'text-base md:text-lg leading-none'} text-cyan-300 font-mono font-bold shrink-0`}>
                                {spell.cost} MP
                              </span>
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
                  </div>

                  {/* Right Column: Spell Inspection & Hero Learning */}
                  {selectedSpell && (
                    <div className="w-full md:w-2/5 flex-1 min-h-0 md:h-full flex flex-col justify-between overflow-hidden pl-0 md:pl-4 md:border-l md:border-white/20">
                      <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar pr-1 space-y-2">
                        <div className="flex justify-between items-center border-b border-white/20 pb-1.5">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <FF6MagicIcon category={selectedSpell.category} element={selectedSpell.element} size={isMobile ? 18 : 22} />
                            <span className={`text-[#00f0ff] ${isMobile ? 'text-[23px] leading-[20px]' : 'text-2xl leading-snug'} font-black truncate`}>
                              {translateText(selectedSpell.name, language)}
                            </span>
                          </div>
                          <span className={`text-yellow-300 ${isMobile ? 'text-[22px] leading-[20px]' : 'text-xl md:text-2xl leading-snug'} font-mono font-black shrink-0 ml-1`}>
                            {selectedSpell.price} GP
                          </span>
                        </div>

                        <div className={`text-white ${isMobile ? 'text-[21px] leading-[21px]' : 'text-lg md:text-xl leading-snug'} font-bold`}>
                          {translateText(selectedSpell.desc, language)}
                        </div>

                        <div className={`flex items-center gap-2 ${isMobile ? 'text-[19px] leading-[18px]' : 'text-base md:text-lg leading-snug'} flex-wrap`}>
                          <span className="text-slate-300 font-bold">{en ? 'MIN LEVEL:' : 'NIVEL MINIMO:'}</span>
                          <span className="text-amber-300 font-mono font-black">
                            {en ? 'LV.' : 'NV.'} {selectedSpell.requiredLevel}
                          </span>
                          <span className="text-slate-400">|</span>
                          <span className="text-slate-300 font-bold">{en ? 'MP COST:' : 'CUSTO MP:'}</span>
                          <span className="text-cyan-300 font-mono font-black">
                            {selectedSpell.cost} MP
                          </span>
                        </div>

                        <div className={`text-cyan-300 ${isMobile ? 'text-[19px] leading-[18px]' : 'text-base md:text-lg leading-snug'} font-bold pt-0.5`}>
                          {en ? 'TEACH TO HERO:' : 'ENSINAR AO HEROI:'}
                        </div>

                        <div className="space-y-1.5 pr-1">
                          {player.party.map((hero, idx) => {
                            const isHeroSelected = selectedHeroIndex === idx;
                            const heroSkills = hero.skills && hero.skills.length > 0 ? hero.skills : (hero.magics || []);
                            const alreadyLearned = heroHasSpell(heroSkills, selectedSpell.id);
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
                                key={`clerk_teach_hero_${hero.id}_${idx}`}
                                onClick={() => {
                                  soundFX.playCursor();
                                  setSelectedHeroIndex(idx);
                                }}
                                className={`w-full ${isMobile ? 'min-h-[44px] text-[20px] leading-[18px]' : 'min-h-[40px] text-base md:text-lg leading-snug'} py-1.5 px-2.5 rounded border text-left flex items-center justify-between transition-colors cursor-pointer ${
                                  isHeroSelected
                                    ? 'bg-cyan-500 text-black border-cyan-200 font-black'
                                    : 'bg-black/40 text-slate-200 border-white/20 hover:bg-white/10'
                                }`}
                              >
                                <span className="font-bold truncate">{hero.name} - {en ? 'Lv.' : 'Nv.'} {heroLevel} {isMobile ? '' : formatHeroClassLabel(hero.heroClass)}</span>
                                <span className={`font-mono ${isHeroSelected && !alreadyLearned && !isLevelBlocked && learnCheck.allowed ? 'text-green-900' : statusColor} font-bold shrink-0 ml-1`}>
                                  {statusText}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="pt-2 border-t border-white/20 shrink-0 mt-1.5">
                        {(() => {
                          const targetHero = player.party[selectedHeroIndex] || player.party[0];
                          const targetSkills = targetHero?.skills && targetHero.skills.length > 0 ? targetHero.skills : (targetHero?.magics || []);
                          const alreadyLearned = heroHasSpell(targetSkills, selectedSpell.id);
                          const heroLevel = targetHero?.level || 1;
                          const isLevelBlocked = heroLevel < selectedSpell.requiredLevel;
                          const learnCheck = targetHero ? canHeroLearnSpell(targetHero.heroClass, selectedSpell.id, heroLevel) : { allowed: false };
                          const canBuy = targetHero && !alreadyLearned && !isLevelBlocked && learnCheck.allowed && player.gold >= selectedSpell.price;

                          return (
                            <button
                              id="clerk_buy_spell_btn"
                              onClick={() => {
                                if (canBuy) {
                                  handleTeachSpellClick(selectedSpell);
                                }
                              }}
                              disabled={!canBuy}
                              className={`w-full ${isMobile ? 'min-h-[48px] text-[20px] leading-[18px]' : 'min-h-[48px] text-lg md:text-xl leading-tight'} py-2 px-3 rounded-lg font-black uppercase tracking-wider border transition-all active:scale-95 shadow-[inset_0_0_0_1px_#000] cursor-pointer ${
                                canBuy
                                  ? 'bg-yellow-500 hover:bg-yellow-400 text-black border-yellow-200 shadow-md'
                                  : 'bg-slate-800 text-slate-500 border-slate-700 cursor-not-allowed'
                              }`}
                            >
                              {alreadyLearned
                                ? (en ? 'SPELL ALREADY LEARNED' : 'MAGIA JA POSSUIDA NO INVENTARIO')
                                : isLevelBlocked
                                ? (en ? `LOCKED - REQUIRES LEVEL ${selectedSpell.requiredLevel}` : `BLOQUEADA - REQUER NIVEL ${selectedSpell.requiredLevel}`)
                                : !learnCheck.allowed
                                ? (en ? 'INCOMPATIBLE CLASS' : 'CLASSE INCOMPATIVEL')
                                : player.gold < selectedSpell.price
                                ? (en ? 'NOT ENOUGH GOLD' : 'OURO INSUFICIENTE')
                                : (en ? 'BUY AND LEARN TOME' : 'COMPRAR E APRENDER TOMO')}
                            </button>
                          );
                        })()}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* VIEW: FORGE TOOLSMITH - ARMAS, ESCUDOS, ARMADURAS E ELMOS */}
          {activeTab === 'BUY' && establishmentType === 'TOOLSMITH' && (
            <div className="flex-1 flex flex-col h-full min-h-0 overflow-hidden">
              
              {/* Category Filter Bar */}
              <div className={`flex items-center flex-nowrap gap-1.5 md:gap-3 pb-2 mb-2 border-b border-white/20 overflow-x-auto ${isMobile ? 'text-[21px] leading-[18px]' : 'text-lg md:text-xl'} font-black shrink-0 custom-scrollbar`}>
                <span className="text-slate-300 mr-1 hidden sm:inline shrink-0">{en ? 'CATEGORY:' : 'CATEGORIA:'}</span>
                {(['TODOS', 'ARMAS', 'ESCUDOS', 'ARMADURAS', 'ELMOS'] as ForgeCategory[]).map(cat => {
                  const isCatSelected = forgeCategory === cat;
                  const catLabel = en
                    ? (cat === 'TODOS' ? 'ALL' : cat === 'ARMAS' ? 'WEAPONS' : cat === 'ESCUDOS' ? 'SHIELDS' : cat === 'ARMADURAS' ? 'ARMOR' : 'HELMS')
                    : cat;
                  return (
                    <button
                      key={`forge_cat_${cat}`}
                      onClick={() => {
                        soundFX.playSelect();
                        setForgeCategory(cat);
                        setSelectedForgeIndex(0);
                      }}
                      className={`px-3 py-1 ${isMobile ? 'min-h-[44px] text-[21px] leading-[18px]' : 'min-h-[38px] text-lg md:text-xl leading-none'} rounded transition-colors uppercase cursor-pointer shrink-0 whitespace-nowrap ${
                        isCatSelected
                          ? 'bg-cyan-500 text-black font-black border border-cyan-200 shadow-sm'
                          : 'bg-black/40 text-slate-300 border border-white/10 hover:bg-white/10'
                      }`}
                    >
                      {catLabel}
                    </button>
                  );
                })}
              </div>

              {/* Two-Column List & Inspection Panel */}
              <div className="flex-1 flex flex-col md:flex-row gap-2.5 md:gap-6 h-full min-h-0 overflow-hidden">
                
                {/* Left Column: Forge Catalog */}
                <div className={`w-full md:w-3/5 flex flex-col ${isMobile ? 'h-[36%] min-h-[105px] shrink-0 border-b border-white/20 pb-1.5' : 'h-full'} overflow-y-auto pr-1.5 md:pr-2 custom-scrollbar`}>
                  <div className={`${isMobile ? 'text-[20px] leading-[18px]' : 'text-lg md:text-xl'} text-cyan-300 pb-1.5 mb-1.5 border-b border-white/20 flex justify-between tracking-wider font-bold shrink-0`}>
                    <span>{en ? 'FORGE GEAR' : 'EQUIPAMENTO DA FORJA'}</span>
                    <span>{en ? 'PRICE' : 'PRECO'}</span>
                  </div>

                  {filteredForgeEntries.length === 0 ? (
                    <div className={`py-8 text-center text-slate-300 ${isMobile ? 'text-[21px] leading-[22px]' : 'text-xl md:text-2xl'} font-bold`}>
                      {en ? 'No items found in this category.' : 'Nenhum item encontrado nesta categoria.'}
                    </div>
                  ) : (
                    <div className="space-y-1">
                      {filteredForgeEntries.map((entry, idx) => {
                        const isSelected = selectedForgeIndex === idx;
                        const canAfford = player.gold >= entry.price;

                        return (
                          <div
                            key={`forge_entry_${entry.name}_${idx}`}
                            onClick={() => {
                              soundFX.playCursor();
                              setSelectedForgeIndex(idx);
                            }}
                            onDoubleClick={() => {
                              if (entry.kind === 'WEAPON') {
                                handleBuyWeaponClick(entry.data, true);
                              } else {
                                handleBuyEquipmentClick(entry.data, true);
                              }
                            }}
                            className={`flex items-center justify-between py-2 md:py-1.5 px-2 rounded cursor-pointer transition-colors ${isMobile ? 'min-h-[44px]' : 'min-h-[42px]'} ${
                              isSelected ? 'bg-white/20 text-white' : 'text-slate-200 hover:bg-white/10'
                            }`}
                          >
                            <div className="flex items-center min-w-0 mr-2 gap-1.5">
                              <FF6Cursor active={isSelected} />
                              {!isMobile && (
                                <span className="text-sm md:text-base text-cyan-300 font-bold px-1.5 py-0.5 bg-black/40 rounded border border-cyan-500/30 shrink-0 leading-none">
                                  {entry.slotLabel}
                                </span>
                              )}
                              <span className={`${isMobile ? 'text-[22px] leading-[20px]' : 'text-xl sm:text-2xl leading-snug'} font-black truncate`}>{entry.name}</span>
                              <span className="ml-1.5 text-base md:text-lg text-slate-300 font-mono font-bold hidden sm:inline shrink-0 leading-none">
                                {entry.statSummary}
                              </span>
                            </div>

                            <span className={`${isMobile ? 'text-[22px] leading-[20px]' : 'text-xl sm:text-2xl leading-snug'} font-mono font-black shrink-0 ${canAfford ? 'text-yellow-300' : 'text-slate-400'}`}>
                              {entry.price} GP
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Right Column: Hero Destination & Live Stat Fitting Comparison */}
                {selectedForgeEntry && (
                  <div className="w-full md:w-2/5 flex-1 min-h-0 md:h-full flex flex-col justify-between overflow-hidden pl-0 md:pl-4 md:border-l md:border-white/20">
                    <div className="flex-1 min-h-0 space-y-2 md:space-y-2.5 overflow-y-auto custom-scrollbar pr-1">
                      <div className="flex items-center justify-between pb-1.5 border-b border-white/20 gap-2">
                        <span className={`text-[#00f0ff] ${isMobile ? 'text-[23px] leading-[20px]' : 'text-2xl leading-snug'} font-black truncate`}>
                          {selectedForgeEntry.name}
                        </span>
                        <span className={`${isMobile ? 'text-[20px] leading-[16px]' : 'text-base md:text-lg leading-none'} text-yellow-400 font-black px-2 py-0.5 bg-black/50 rounded border border-yellow-400/40 shrink-0`}>
                          {selectedForgeEntry.slotLabel}
                        </span>
                      </div>

                      {/* Item Details */}
                      {selectedForgeEntry.kind === 'WEAPON' ? (
                        <div className={`text-white ${isMobile ? 'text-[22px] leading-[20px]' : 'text-lg md:text-xl leading-snug'} font-bold`}>
                          {en ? 'RANGE' : 'ALCANCE'}: {selectedForgeEntry.data.range} | {en ? 'TYPE' : 'TIPO'}: {translateText(selectedForgeEntry.data.type || 'Lâmina', language)}
                        </div>
                      ) : (
                        <div className={`text-slate-100 ${isMobile ? 'text-[22px] leading-[22px]' : 'text-lg md:text-xl leading-snug'} font-bold`}>
                          {selectedForgeEntry.data.desc ? translateText(selectedForgeEntry.data.desc, language) : (en ? 'High-protection forged gear.' : 'Equipamento forjado de alta proteção.')}
                        </div>
                      )}

                      {/* Hero Destination Selector */}
                      <div className="pt-1">
                        <div className={`${isMobile ? 'text-[20px] leading-[18px]' : 'text-base md:text-lg leading-snug'} text-cyan-300 mb-1.5 font-bold`}>{en ? 'TARGET HERO:' : 'HERÓI DESTINO:'}</div>
                        <div className="grid grid-cols-2 gap-1.5">
                          {player.party.map((hero, idx) => {
                            const isHeroSelected = selectedHeroIndex === idx;
                            return (
                              <button
                                key={`clerk_forge_hero_${hero.id}_${idx}`}
                                onClick={() => {
                                  soundFX.playCursor();
                                  setSelectedHeroIndex(idx);
                                }}
                                className={`p-2 ${isMobile ? 'min-h-[46px]' : 'min-h-[44px]'} rounded border text-left flex flex-col justify-center cursor-pointer transition-colors ${
                                  isHeroSelected
                                    ? 'bg-cyan-500 text-black border-cyan-200 font-black'
                                    : 'bg-black/40 text-slate-200 border-white/20 hover:bg-white/10'
                                }`}
                              >
                                <span className={`${isMobile ? 'text-[22px] leading-[20px]' : 'text-lg md:text-xl leading-tight'} font-bold truncate`}>{hero.name}</span>
                                {!isMobile && (
                                  <span className="text-sm opacity-90 truncate leading-tight">{formatHeroClassLabel(hero.heroClass)}</span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Stat Comparison */}
                      {currentHero && (
                        <div className={`pt-2 space-y-1.5 ${isMobile ? 'text-[22px] leading-[20px]' : 'text-lg md:text-xl leading-snug'} font-bold border-t border-white/10`}>
                          {selectedForgeEntry.kind === 'WEAPON' ? (
                            <>
                              <div className="flex justify-between text-slate-300 items-center gap-2">
                                <span>{en ? 'CURRENT WEAPON:' : 'ARMA ATUAL:'}</span>
                                <span className="text-white font-mono truncate max-w-[180px]">
                                  {currentHero.weapon?.name ? translateText(currentHero.weapon.name, language) : (en ? 'None' : 'Nenhuma')}
                                </span>
                              </div>
                              <div className="flex justify-between items-center">
                                <span className="text-slate-300">{en ? 'DAMAGE POWER:' : 'PODER DANO:'}</span>
                                <div className="flex items-center gap-1.5 font-mono font-black">
                                  <span className="text-white">{currentHero.weapon?.damage || 10}</span>
                                  <span className="text-cyan-300">►</span>
                                  <span className={selectedForgeEntry.data.damage >= (currentHero.weapon?.damage || 10) ? 'text-green-400' : 'text-red-400'}>
                                    {selectedForgeEntry.data.damage}
                                  </span>
                                </div>
                              </div>
                              {selectedForgeEntry.data.magPwr && (
                                <div className="flex justify-between items-center">
                                  <span className="text-slate-300">{en ? 'WEAPON MAG:' : 'MAG ARMA:'}</span>
                                  <div className="flex items-center gap-1.5 font-mono font-black">
                                    <span className="text-white">{currentHero.equipment?.rHand?.magPwr || 0}</span>
                                    <span className="text-cyan-300">►</span>
                                    <span className={selectedForgeEntry.data.magPwr >= (currentHero.equipment?.rHand?.magPwr || 0) ? 'text-green-400' : 'text-red-400'}>
                                      {selectedForgeEntry.data.magPwr}
                                    </span>
                                  </div>
                                </div>
                              )}
                            </>
                          ) : (
                            (() => {
                              const heroEquip = currentHero.equipment || getDefaultHeroEquipment(currentHero);
                              const targetSlot = selectedForgeEntry.data.slot;
                              const currentInSlot = heroEquip[targetSlot];
                              const simEquip: HeroEquipment = { ...heroEquip, [targetSlot]: selectedForgeEntry.data };
                              const curStats = calculateHeroFF6Stats(currentHero, heroEquip);
                              const newStats = calculateHeroFF6Stats(currentHero, simEquip);

                              return (
                                <div className="space-y-1.5">
                                  <div className="flex justify-between text-slate-300 items-center gap-2">
                                    <span>{en ? 'EQUIPPED:' : 'EQUIPADO:'}</span>
                                    <span className="text-white font-mono truncate max-w-[180px]">
                                      {currentInSlot?.name ? translateText(currentInSlot.name, language) : (en ? 'None' : 'Nenhum')}
                                    </span>
                                  </div>
                                  
                                  {/* Defesa */}
                                  <div className="flex justify-between items-center">
                                    <span className="text-slate-300">{en ? 'DEFENSE:' : 'DEFESA:'}</span>
                                    <div className="flex items-center gap-1.5 font-mono font-black">
                                      <span className="text-white">{curStats.defense}</span>
                                      <span className="text-cyan-300">►</span>
                                      <span className={newStats.defense >= curStats.defense ? 'text-green-400' : 'text-red-400'}>
                                        {newStats.defense}
                                      </span>
                                    </div>
                                  </div>

                                  {/* Defesa Magica */}
                                  <div className="flex justify-between items-center">
                                    <span className="text-slate-300">{en ? 'MAG DEF:' : 'DEF MAG:'}</span>
                                    <div className="flex items-center gap-1.5 font-mono font-black">
                                      <span className="text-white">{curStats.magDef}</span>
                                      <span className="text-cyan-300">►</span>
                                      <span className={newStats.magDef >= curStats.magDef ? 'text-green-400' : 'text-red-400'}>
                                        {newStats.magDef}
                                      </span>
                                    </div>
                                  </div>

                                  {/* Vigor / Poder */}
                                  {(selectedForgeEntry.data.vigor || selectedForgeEntry.data.batPwr) && (
                                    <div className="flex justify-between items-center">
                                      <span className="text-slate-300">{en ? 'VIGOR / ATK:' : 'VIGOR / ATQ:'}</span>
                                      <div className="flex items-center gap-1.5 font-mono font-black">
                                        <span className="text-white">{curStats.vigor}</span>
                                        <span className="text-cyan-300">►</span>
                                        <span className={newStats.vigor >= curStats.vigor ? 'text-green-400' : 'text-red-400'}>
                                          {newStats.vigor}
                                        </span>
                                      </div>
                                    </div>
                                  )}

                                  {/* Magia */}
                                  {selectedForgeEntry.data.magPwr && (
                                    <div className="flex justify-between items-center">
                                      <span className="text-slate-300">{en ? 'MAG POWER:' : 'PODER MAG:'}</span>
                                      <div className="flex items-center gap-1.5 font-mono font-black">
                                        <span className="text-white">{curStats.magPwr}</span>
                                        <span className="text-cyan-300">►</span>
                                        <span className={newStats.magPwr >= curStats.magPwr ? 'text-green-400' : 'text-red-400'}>
                                          {newStats.magPwr}
                                        </span>
                                      </div>
                                    </div>
                                  )}

                                  {/* Bloqueio Magico / Evasao */}
                                  {(selectedForgeEntry.data.mBlock || selectedForgeEntry.data.evade) && (
                                    <div className="flex justify-between items-center">
                                      <span className="text-slate-300">{en ? 'MAG BLOCK:' : 'BLOQ MÁG:'}</span>
                                      <div className="flex items-center gap-1.5 font-mono font-black">
                                        <span className="text-white">{curStats.mBlock}</span>
                                        <span className="text-cyan-300">►</span>
                                        <span className={newStats.mBlock >= curStats.mBlock ? 'text-green-400' : 'text-red-400'}>
                                          {newStats.mBlock}
                                        </span>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              );
                            })()
                          )}
                        </div>
                      )}
                    </div>

                    {/* Bottom Action Buttons */}
                    <div className="pt-2 border-t border-white/20 flex flex-col gap-1.5 shrink-0 mt-2 md:mt-0">
                      <div className={`flex justify-between items-center ${isMobile ? 'text-[22px] leading-[18px]' : 'text-lg md:text-xl'}`}>
                        <span className="text-slate-300 font-bold">{en ? 'FORGE COST:' : 'PREÇO FORJA:'}</span>
                        <span className={`text-yellow-300 ${isMobile ? 'text-[26px] leading-[22px]' : 'text-2xl md:text-[26px]'} font-mono font-black`}>
                          {selectedForgeEntry.price} GP
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          id="clerk_buy_to_inventory_btn"
                          onClick={() => {
                            if (selectedForgeEntry.kind === 'WEAPON') {
                              handleBuyWeaponClick(selectedForgeEntry.data, false);
                            } else {
                              handleBuyEquipmentClick(selectedForgeEntry.data, false);
                            }
                          }}
                          disabled={player.gold < selectedForgeEntry.price}
                          className={`${isMobile ? 'min-h-[48px] text-[22px] leading-[18px]' : 'min-h-[46px] text-lg md:text-xl leading-none'} py-2 px-2 rounded font-black uppercase tracking-wider border transition-all active:scale-95 shadow-[inset_0_0_0_1px_#000] cursor-pointer ${
                            player.gold >= selectedForgeEntry.price
                              ? 'bg-cyan-700 hover:bg-cyan-600 text-white border-cyan-300'
                              : 'bg-slate-800 text-slate-500 border-slate-700 cursor-not-allowed'
                          }`}
                          title={en ? 'Store forged item in inventory' : 'Guardar item forjado no inventário'}
                        >
                          {isMobile ? (en ? 'STORE' : 'GUARDAR') : (en ? 'TO INVENTORY' : 'P/ INVENTÁRIO')}
                        </button>

                        <button
                          id="clerk_buy_and_equip_btn"
                          onClick={() => {
                            if (selectedForgeEntry.kind === 'WEAPON') {
                              handleBuyWeaponClick(selectedForgeEntry.data, true);
                            } else {
                              handleBuyEquipmentClick(selectedForgeEntry.data, true);
                            }
                          }}
                          disabled={player.gold < selectedForgeEntry.price}
                          className={`${isMobile ? 'min-h-[48px] text-[22px] leading-[18px]' : 'min-h-[46px] text-lg md:text-xl leading-none'} py-2 px-2 rounded font-black uppercase tracking-wider border transition-all active:scale-95 shadow-[inset_0_0_0_1px_#000] cursor-pointer ${
                            player.gold >= selectedForgeEntry.price
                              ? 'bg-yellow-500 hover:bg-yellow-400 text-black border-yellow-200'
                              : 'bg-slate-800 text-slate-500 border-slate-700 cursor-not-allowed'
                          }`}
                          title={en ? 'Equip now and store previous item in inventory' : 'Equipar agora e guardar item anterior no inventário'}
                        >
                          {isMobile ? (en ? 'FORGE' : 'FORJAR') : (en ? 'FORGE AND EQUIP' : 'FORJAR E EQUIPAR')}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* VIEW: INN REST - DORMIR */}
          {activeTab === 'BUY' && establishmentType === 'INN' && (
            <div className="flex-1 flex flex-col justify-between overflow-y-auto custom-scrollbar pr-1 md:pr-2 gap-3">
              <div>
                <div className={`${isMobile ? 'text-[22px] leading-[18px]' : 'text-lg md:text-xl'} text-cyan-300 pb-2 mb-3 border-b border-white/20 flex justify-between tracking-wider font-bold`}>
                  <span>{en ? 'PARTY MEMBERS' : 'MEMBROS DA EQUIPE'}</span>
                  <span>STATUS</span>
                </div>

                <div className="space-y-2 md:space-y-3">
                  {player.party.map((hero, idx) => (
                    <div
                      key={`inn_party_${hero.id}_${idx}`}
                      className="flex items-center justify-between p-2.5 md:p-3 rounded-lg bg-black/40 border border-white/10"
                    >
                      <div className="min-w-0 pr-2">
                        <div className={`${isMobile ? 'text-[24px] leading-[20px]' : 'text-xl md:text-2xl leading-snug'} text-white font-black truncate`}>
                          {hero.name}
                        </div>
                        <div className={`${isMobile ? 'text-[20px] leading-[18px]' : 'text-base md:text-lg leading-snug'} text-slate-300`}>
                          {formatHeroClassLabel(hero.heroClass)} - {en ? 'LEVEL' : 'NÍVEL'} {hero.level}
                        </div>
                      </div>

                      <div className={`text-right ${isMobile ? 'text-[22px] leading-[18px]' : 'text-lg md:text-xl leading-snug'} font-mono font-bold space-y-0.5 shrink-0`}>
                        <div className="text-green-300">
                          HP {hero.stats.hp} {en ? 'of' : 'de'} {hero.stats.maxHp}
                        </div>
                        {canHeroUseMagic(hero) && (
                          <div className="text-cyan-300">
                            MP {hero.stats.mp} {en ? 'of' : 'de'} {hero.stats.maxMp}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-white/20 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-2 sm:gap-3">
                  <span className={`text-slate-300 ${isMobile ? 'text-[22px] leading-[18px]' : 'text-lg md:text-xl'} font-bold`}>
                    {en ? 'ROOM FEE:' : 'TAXA DA HOSPEDAGEM:'}
                  </span>
                  <span className={`text-yellow-300 ${isMobile ? 'text-[26px] leading-[20px]' : 'text-2xl md:text-[26px]'} font-mono font-black`}>
                    {innCost} GP
                  </span>
                </div>

                <button
                  id="clerk_inn_rest_btn"
                  onClick={handleRestClick}
                  disabled={player.gold < innCost || isResting}
                  className={`w-full sm:w-auto ${isMobile ? 'min-h-[48px] text-[24px] leading-[18px]' : 'min-h-[48px] text-xl md:text-2xl'} py-2.5 px-6 sm:px-8 rounded-lg font-black uppercase tracking-wider border transition-all active:scale-95 shadow-[inset_0_0_0_1px_#000] cursor-pointer ${
                    player.gold >= innCost && !isResting
                      ? 'bg-yellow-500 hover:bg-yellow-400 text-black border-yellow-200'
                      : 'bg-slate-800 text-slate-500 border-slate-700 cursor-not-allowed'
                  }`}
                >
                  {isResting ? (en ? 'RESTING...' : 'DESCANSANDO...') : (en ? 'STAY AT INN' : 'DESCANSAR NA ESTALAGEM')}
                </button>
              </div>
            </div>
          )}

          {/* VIEW: SELL - VENDER ITEMS OU EQUIPAMENTOS */}
          {activeTab === 'SELL' && (
            <div className="flex-1 flex flex-col h-full min-h-0 overflow-hidden">
              
              {/* Category Toggle: Consumiveis vs Equipamentos */}
              <div className={`flex items-center flex-nowrap gap-2 md:gap-3 pb-2 mb-2 border-b border-white/20 ${isMobile ? 'text-[21px] leading-[18px]' : 'text-lg md:text-xl'} font-black shrink-0 overflow-x-auto custom-scrollbar`}>
                <span className="text-slate-300 mr-1 hidden sm:inline shrink-0">{en ? 'CATEGORY:' : 'CATEGORIA:'}</span>
                <button
                  id="clerk_sell_tab_items"
                  onClick={() => {
                    soundFX.playSelect();
                    setSellCategory('ITEMS');
                    setSelectedSellIndex(0);
                  }}
                  className={`px-3.5 py-1 ${isMobile ? 'min-h-[44px] text-[21px] leading-[18px]' : 'min-h-[38px] text-lg md:text-xl leading-none'} rounded transition-colors cursor-pointer shrink-0 whitespace-nowrap ${
                    sellCategory === 'ITEMS'
                      ? 'bg-cyan-500 text-black font-black border border-cyan-200 shadow-sm'
                      : 'bg-black/40 text-slate-300 border border-white/10 hover:bg-white/10'
                  }`}
                >
                  {en ? 'ITEMS' : 'ITENS'}
                </button>
                <button
                  id="clerk_sell_tab_equip"
                  onClick={() => {
                    soundFX.playSelect();
                    setSellCategory('EQUIPMENT');
                    setSelectedSellEquipIndex(0);
                  }}
                  className={`px-3.5 py-1 ${isMobile ? 'min-h-[44px] text-[21px] leading-[18px]' : 'min-h-[38px] text-lg md:text-xl leading-none'} rounded transition-colors cursor-pointer shrink-0 whitespace-nowrap ${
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
                playerInventoryItems.length === 0 ? (
                  <div className={`flex-1 flex items-center justify-center text-slate-300 ${isMobile ? 'text-[21px] leading-[22px]' : 'text-xl md:text-2xl'} font-bold text-center px-3`}>
                    {en ? 'No consumables in bag to sell right now.' : 'Mochila sem consumiveis para venda no momento.'}
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col md:flex-row gap-2.5 md:gap-6 h-full min-h-0 overflow-hidden">
                    <div className={`w-full md:w-3/5 flex flex-col ${isMobile ? 'h-[40%] min-h-[110px] shrink-0 border-b border-white/20 pb-1.5' : 'h-full'} overflow-y-auto pr-1.5 md:pr-3 custom-scrollbar`}>
                      <div className={`${isMobile ? 'text-[20px] leading-[18px]' : 'text-lg md:text-xl'} text-cyan-300 pb-1.5 mb-1.5 border-b border-white/20 flex justify-between tracking-wider font-bold shrink-0`}>
                        <span>{en ? 'BAG ITEM' : 'ITEM DA MOCHILA'}</span>
                        <span>{en ? 'SELL VALUE' : 'VALOR VENDA'}</span>
                      </div>

                      <div className="space-y-1">
                        {playerInventoryItems.map((item, idx) => {
                          const isSelected = selectedSellIndex === idx;
                          const basePrice = item.price || 40;
                          const sellPrice = Math.max(5, Math.floor(basePrice * 0.5));

                          return (
                            <div
                              key={`clerk_sell_item_${item.id}_${idx}`}
                              onClick={() => {
                                soundFX.playCursor();
                                setSelectedSellIndex(idx);
                              }}
                              onDoubleClick={() => handleSellItemClick(item)}
                              className={`flex items-center justify-between py-2 md:py-1.5 px-2 rounded cursor-pointer transition-colors ${isMobile ? 'min-h-[44px]' : 'min-h-[42px]'} ${
                                isSelected ? 'bg-white/20 text-white' : 'text-slate-200 hover:bg-white/10'
                              }`}
                            >
                              <div className="flex items-center min-w-0 mr-2">
                                <FF6Cursor active={isSelected} />
                                <span className={`${isMobile ? 'text-[22px] leading-[20px]' : 'text-xl sm:text-2xl leading-snug'} font-black truncate`}>{translateText(item.name, language)}</span>
                                <span className={`ml-2 ${isMobile ? 'text-[20px] leading-[18px]' : 'text-lg md:text-xl leading-none'} text-cyan-300 font-mono font-bold shrink-0`}>x{item.count}</span>
                              </div>

                              <span className={`${isMobile ? 'text-[22px] leading-[20px]' : 'text-xl sm:text-2xl leading-snug'} font-mono font-black text-yellow-300 shrink-0`}>
                                +{sellPrice} GP
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {selectedSellItem && (
                      <div className="w-full md:w-2/5 flex-1 min-h-0 md:h-full flex flex-col justify-between overflow-hidden pl-0 md:pl-4 md:border-l md:border-white/20">
                        <div className="flex-1 min-h-0 space-y-2 md:space-y-3 overflow-y-auto custom-scrollbar pr-1">
                          <div className={`text-[#00f0ff] ${isMobile ? 'text-[24px] leading-[22px]' : 'text-2xl sm:text-[26px] leading-snug'} font-black pb-1.5 md:pb-2 border-b border-white/20`}>
                            {translateText(selectedSellItem.name, language)}
                          </div>

                          <div className={`text-white ${isMobile ? 'text-[21px] leading-[22px]' : 'text-lg md:text-xl leading-snug'} font-bold`}>
                            {selectedSellItem.description ? translateText(selectedSellItem.description, language) : (en ? 'Item from your adventure bag.' : 'Item da sua mochila de aventuras.')}
                          </div>

                          <div className={`pt-1 md:pt-2 ${isMobile ? 'text-[20px] leading-[18px]' : 'text-lg md:text-xl leading-snug'} text-slate-300 font-bold space-y-1`}>
                            <div className="flex justify-between">
                              <span>{en ? 'QUANTITY:' : 'QUANTIDADE ATUAL:'}</span>
                              <span className="text-white font-mono font-black">{selectedSellItem.count}</span>
                            </div>
                          </div>
                        </div>

                        <div className="pt-2 md:pt-3 border-t border-white/20 flex flex-col gap-1.5 shrink-0 mt-1.5 md:mt-0">
                          <div className={`flex justify-between items-center ${isMobile ? 'text-[21px] leading-[18px]' : 'text-lg md:text-xl'}`}>
                            <span className="text-slate-300 font-bold">{en ? 'RECEIVE:' : 'RECEBERA:'}</span>
                            <span className={`text-yellow-300 ${isMobile ? 'text-[24px] leading-[20px]' : 'text-2xl md:text-[26px]'} font-mono font-black`}>
                              +{Math.max(5, Math.floor((selectedSellItem.price || 40) * 0.5))} GP
                            </span>
                          </div>

                          <button
                            id="clerk_sell_item_btn"
                            onClick={() => handleSellItemClick(selectedSellItem)}
                            className={`w-full ${isMobile ? 'min-h-[48px] text-[22px] leading-[18px]' : 'min-h-[48px] text-xl md:text-2xl'} py-2.5 px-4 rounded-lg font-black uppercase tracking-wider bg-cyan-700 hover:bg-cyan-600 text-white border border-cyan-300 shadow-[inset_0_0_0_1px_#000] cursor-pointer active:scale-95 transition-all`}
                          >
                            {en ? 'SELL 1 UNIT' : 'VENDER 1 UNIDADE'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )
              )}

              {/* Sub-view: Equipment Items in Inventory */}
              {sellCategory === 'EQUIPMENT' && (
                (() => {
                  const allEquipList = player?.inventory?.equipment || [];
                  const playerEquipList = allEquipList.filter(item => {
                    const isWorn = (player.party || []).some(hero => {
                      const eq = hero.equipment;
                      if (!eq) return false;
                      return eq.rHand === item || eq.lHand === item || eq.head === item || eq.body === item;
                    });
                    return !isWorn;
                  });
                  const selectedEquip = playerEquipList[selectedSellEquipIndex] || playerEquipList[0];

                  if (playerEquipList.length === 0) {
                    return (
                      <div className={`flex-1 flex items-center justify-center text-slate-300 ${isMobile ? 'text-[21px] leading-[22px]' : 'text-xl md:text-2xl'} font-bold text-center px-3`}>
                        {en ? 'No unequipped gear in bag right now.' : 'Nenhum equipamento desequipado na mochila no momento.'}
                      </div>
                    );
                  }

                  const basePrice = (selectedEquip?.batPwr || selectedEquip?.defense || 10) * 14;
                  const sellPrice = Math.max(10, Math.floor(basePrice * 0.5));

                  return (
                    <div className="flex-1 flex flex-col md:flex-row gap-2.5 md:gap-6 h-full min-h-0 overflow-hidden">
                      <div className={`w-full md:w-3/5 flex flex-col ${isMobile ? 'h-[40%] min-h-[110px] shrink-0 border-b border-white/20 pb-1.5' : 'h-full'} overflow-y-auto pr-1.5 md:pr-3 custom-scrollbar`}>
                        <div className={`${isMobile ? 'text-[20px] leading-[18px]' : 'text-lg md:text-xl'} text-cyan-300 pb-1.5 mb-1.5 border-b border-white/20 flex justify-between tracking-wider font-bold shrink-0`}>
                          <span>{en ? 'UNEQUIPPED GEAR' : 'EQUIPAMENTO SEM USO'}</span>
                          <span>{en ? 'SELL VALUE' : 'VALOR VENDA'}</span>
                        </div>

                        <div className="space-y-1">
                          {playerEquipList.map((eq, idx) => {
                            const isSelected = selectedSellEquipIndex === idx;
                            const itemBase = (eq.batPwr || eq.defense || 10) * 14;
                            const itemSell = Math.max(10, Math.floor(itemBase * 0.5));

                            return (
                              <div
                                key={`clerk_sell_eq_${eq.id}_${idx}`}
                                onClick={() => {
                                  soundFX.playCursor();
                                  setSelectedSellEquipIndex(idx);
                                }}
                                onDoubleClick={() => handleSellEquipClick(eq)}
                                className={`flex items-center justify-between py-2 md:py-1.5 px-2 rounded cursor-pointer transition-colors ${isMobile ? 'min-h-[44px]' : 'min-h-[42px]'} ${
                                  isSelected ? 'bg-white/20 text-white' : 'text-slate-200 hover:bg-white/10'
                                }`}
                              >
                                <div className="flex items-center min-w-0 mr-2">
                                  <FF6Cursor active={isSelected} />
                                  <span className={`${isMobile ? 'text-[22px] leading-[20px]' : 'text-xl sm:text-2xl leading-snug'} font-black truncate`}>{translateText(eq.name, language)}</span>
                                </div>

                                <span className={`${isMobile ? 'text-[22px] leading-[20px]' : 'text-xl sm:text-2xl leading-snug'} font-mono font-black text-yellow-300 shrink-0`}>
                                  +{itemSell} GP
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {selectedEquip && (
                        <div className="w-full md:w-2/5 flex-1 min-h-0 md:h-full flex flex-col justify-between overflow-hidden pl-0 md:pl-4 md:border-l md:border-white/20">
                          <div className="flex-1 min-h-0 space-y-2 md:space-y-3 overflow-y-auto custom-scrollbar pr-1">
                            <div className={`text-[#00f0ff] ${isMobile ? 'text-[24px] leading-[22px]' : 'text-2xl sm:text-[26px] leading-snug'} font-black pb-1.5 md:pb-2 border-b border-white/20`}>
                              {translateText(selectedEquip.name, language)}
                            </div>

                            <div className={`text-white ${isMobile ? 'text-[21px] leading-[22px]' : 'text-lg md:text-xl leading-snug'} font-bold`}>
                              {selectedEquip.desc ? translateText(selectedEquip.desc, language) : (en ? 'Gear stored in your bag.' : 'Equipamento guardado na sua mochila.')}
                            </div>

                            <div className={`pt-1 md:pt-2 ${isMobile ? 'text-[20px] leading-[18px]' : 'text-lg md:text-xl leading-snug'} text-slate-300 font-bold space-y-1`}>
                              {selectedEquip.batPwr && (
                                <div className="flex justify-between">
                                  <span>{en ? 'ATTACK POWER:' : 'PODER ATAQUE:'}</span>
                                  <span className="text-cyan-300 font-mono font-black">{selectedEquip.batPwr}</span>
                                </div>
                              )}
                              {selectedEquip.defense && (
                                <div className="flex justify-between">
                                  <span>{en ? 'DEFENSE:' : 'DEFESA:'}</span>
                                  <span className="text-green-300 font-mono font-black">{selectedEquip.defense}</span>
                                </div>
                              )}
                              {selectedEquip.magDef && (
                                <div className="flex justify-between">
                                  <span>{en ? 'MAGIC DEF:' : 'DEFESA MAGICA:'}</span>
                                  <span className="text-cyan-300 font-mono font-black">{selectedEquip.magDef}</span>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="pt-2 md:pt-3 border-t border-white/20 flex flex-col gap-1.5 shrink-0 mt-1.5 md:mt-0">
                            <div className={`flex justify-between items-center ${isMobile ? 'text-[21px] leading-[18px]' : 'text-lg md:text-xl'}`}>
                              <span className="text-slate-300 font-bold">{en ? 'RECEIVE:' : 'RECEBERA:'}</span>
                              <span className={`text-yellow-300 ${isMobile ? 'text-[24px] leading-[20px]' : 'text-2xl md:text-[26px]'} font-mono font-black`}>
                                +{sellPrice} GP
                              </span>
                            </div>

                            <button
                              id="clerk_sell_equip_btn"
                              onClick={() => handleSellEquipClick(selectedEquip)}
                              className={`w-full ${isMobile ? 'min-h-[48px] text-[22px] leading-[18px]' : 'min-h-[48px] text-xl md:text-2xl'} py-2.5 px-4 rounded-lg font-black uppercase tracking-wider bg-cyan-700 hover:bg-cyan-600 text-white border border-cyan-300 shadow-[inset_0_0_0_1px_#000] cursor-pointer active:scale-95 transition-all`}
                            >
                              {en ? 'SELL GEAR' : 'VENDER EQUIPAMENTO'}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()
              )}
            </div>
          )}

          {/* VIEW: TALK - CONVERSAR */}
          {activeTab === 'TALK' && (
            <div className="flex-1 flex flex-col justify-between p-1 md:p-2 overflow-y-auto custom-scrollbar gap-3">
              <div className="space-y-3 md:space-y-4">
                <div className={`text-white ${isMobile ? 'text-[26px] leading-[22px]' : 'text-2xl md:text-3xl leading-snug'} font-black pb-1 flex items-center gap-2 flex-wrap`}>
                  <span>{locClerk?.name || (en ? 'Clerk' : 'Balconista')}</span>
                  {locClerk?.role && <span className={`${isMobile ? 'text-[22px] leading-[18px]' : 'text-lg md:text-xl'} text-slate-300 font-normal`}>- {locClerk.role}</span>}
                </div>

                <div className={`text-white ${isMobile ? 'text-[24px] leading-[24px]' : 'text-xl md:text-2xl leading-relaxed'} font-bold tracking-wide bg-black/30 p-3 md:p-6 rounded-lg border border-white/10`}>
                  {dialogues[dialogueIndex]}
                </div>
              </div>

              <div className="flex justify-end pt-3 border-t border-white/20 shrink-0">
                <button
                  id="clerk_next_dialogue_btn"
                  onClick={() => {
                    soundFX.playSelect();
                    const nextIdx = (dialogueIndex + 1) % dialogues.length;
                    setDialogueIndex(nextIdx);
                    setDialogueText(dialogues[nextIdx]);
                  }}
                  className={`w-full sm:w-auto ${isMobile ? 'min-h-[48px] text-[22px] leading-[18px]' : 'min-h-[48px] text-lg md:text-xl'} py-2.5 px-6 rounded-lg font-black uppercase tracking-wider bg-cyan-700 hover:bg-cyan-600 text-white border border-cyan-300 shadow-[inset_0_0_0_1px_#000] cursor-pointer active:scale-95 transition-all`}
                >
                  {en ? `NEXT LINE - ${dialogueIndex + 1} of ${dialogues.length}` : `PRÓXIMA FALA - ${dialogueIndex + 1} de ${dialogues.length}`}
                </button>
              </div>
            </div>
          )}
        </FF6Box>
      </div>
    </div>
  );
};
