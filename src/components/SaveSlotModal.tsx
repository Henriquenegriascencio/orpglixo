import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { soundFX } from '../utils/audio';
import { getAllSaveSlots, deleteSaveSlot, SaveSlotData, formatSaveTime, getLocationName } from '../utils/saveSystem';
import { SaveSlotPartyCanvas } from './SaveSlotPartyCanvas';
import { useDeviceMode } from '../context/DeviceModeContext';
import { useLanguage } from '../utils/languageSettings';
import { translateText } from '../i18n/translator';

export interface SaveSlotModalProps {
  mode: 'LOAD' | 'SAVE' | 'NEW_GAME';
  currentSaveData?: Partial<SaveSlotData>;
  onSelectSlot: (slotId: number) => void;
  onClose: () => void;
}

export const SaveSlotModal: React.FC<SaveSlotModalProps> = ({
  mode,
  currentSaveData,
  onSelectSlot,
  onClose,
}) => {
  const { isMobile } = useDeviceMode();
  const [language] = useLanguage();
  const en = language === 'en';
  const [slots, setSlots] = useState<(SaveSlotData | null)[]>(() => getAllSaveSlots());
  const [selectedSlotIndex, setSelectedSlotIndex] = useState<number>(0);
  const [slotToDelete, setSlotToDelete] = useState<number | null>(null);
  const [overwriteConfirmSlot, setOverwriteConfirmSlot] = useState<number | null>(null);

  // Refresh slots
  const refreshSlots = () => {
    setSlots(getAllSaveSlots());
  };

  const handleSelectSlot = (slotId: number) => {
    const slotData = slots[slotId - 1];

    if (mode === 'LOAD') {
      if (!slotData) {
        soundFX.playCancel();
        return;
      }
      soundFX.playSelect();
      onSelectSlot(slotId);
    } else if (mode === 'SAVE') {
      if (slotData) {
        // Confirmation for overwriting existing save
        soundFX.playCursor();
        setOverwriteConfirmSlot(slotId);
      } else {
        soundFX.playSave();
        onSelectSlot(slotId);
      }
    } else if (mode === 'NEW_GAME') {
      if (slotData) {
        soundFX.playCursor();
        setOverwriteConfirmSlot(slotId);
      } else {
        soundFX.playSelect();
        onSelectSlot(slotId);
      }
    }
  };

  const handleConfirmOverwrite = () => {
    if (overwriteConfirmSlot !== null) {
      if (mode === 'SAVE') {
        soundFX.playSave();
      } else {
        soundFX.playSelect();
      }
      const chosen = overwriteConfirmSlot;
      setOverwriteConfirmSlot(null);
      onSelectSlot(chosen);
    }
  };

  const handleConfirmDelete = () => {
    if (slotToDelete !== null) {
      soundFX.playCancel();
      deleteSaveSlot(slotToDelete);
      refreshSlots();
      setSlotToDelete(null);
    }
  };

  // Keyboard navigation (Arrow keys, WASD, Enter, ESC, D for Delete)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (slotToDelete !== null || overwriteConfirmSlot !== null) {
        if (e.key === 'Escape') {
          soundFX.playCancel();
          setSlotToDelete(null);
          setOverwriteConfirmSlot(null);
        } else if (e.key === 'Enter') {
          if (slotToDelete !== null) handleConfirmDelete();
          else if (overwriteConfirmSlot !== null) handleConfirmOverwrite();
        }
        return;
      }

      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        soundFX.playCursor();
        setSelectedSlotIndex((prev) => (prev > 0 ? prev - 1 : 2));
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        soundFX.playCursor();
        setSelectedSlotIndex((prev) => (prev < 2 ? prev + 1 : 0));
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleSelectSlot(selectedSlotIndex + 1);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        soundFX.playCancel();
        onClose();
      } else if (e.key === 'd' || e.key === 'D') {
        const slotData = slots[selectedSlotIndex];
        if (slotData) {
          e.preventDefault();
          soundFX.playCursor();
          setSlotToDelete(selectedSlotIndex + 1);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedSlotIndex, slots, slotToDelete, overwriteConfirmSlot, mode]);

  // Window title depending on mode
  const titleText =
    mode === 'LOAD' ? (en ? 'Load Game' : 'Carregar Jogo') :
    mode === 'SAVE' ? (en ? 'Save Game' : 'Salvar Jogo') : (en ? 'New Game' : 'Novo Jogo');

  return (
    <div
      id="save_slot_screen"
      className={`fixed inset-0 z-50 flex justify-center overflow-y-auto custom-scrollbar p-2 sm:p-4 md:p-6 safe-px safe-pt safe-pb select-none ${
        isMobile ? 'items-start py-3' : 'items-center'
      }`}
      style={{
        background: 'rgba(0, 0, 0, 0.88)',
        backdropFilter: 'blur(3px)',
      }}
    >
      <div className="w-full max-w-5xl md:max-w-6xl flex flex-col gap-2.5 sm:gap-3 md:gap-4 font-mono my-auto">
        
        {/* TOP TITLE WINDOW - Classic FF6 Blue Gradient & Silver Double Border */}
        <div
          id="save_slot_header"
          className="relative rounded-lg border-[3px] border-[#cbd5e1] p-2 sm:p-3 shadow-[inset_0_0_0_2px_#050518,0_6px_16px_rgba(0,0,0,0.8)] text-center font-black shrink-0"
          style={{
            background: 'linear-gradient(to bottom, #4354c7 0%, #28348a 35%, #121856 70%, #030424 100%)',
          }}
        >
          <div
            className={`text-white tracking-widest uppercase drop-shadow-[2px_2px_0_#000000] ${isMobile ? 'text-[30px] leading-[24px]' : 'text-lg sm:text-2xl leading-tight'}`}
            style={isMobile ? undefined : { fontSize: '32px', lineHeight: '24px' }}
          >
            {titleText}
          </div>
        </div>

        {/* 3 SAVE SLOTS STACKED HORIZONTALLY */}
        <div className="flex flex-col gap-2.5 sm:gap-3 md:gap-3.5">
          {[1, 2, 3].map((slotNumber) => {
            const slotData = slots[slotNumber - 1];
            const isSelected = selectedSlotIndex === slotNumber - 1;
            const party = slotData?.player?.party || [];
            const leader = party[0];

            // Primary stats
            const leaderName = leader?.name || (en ? 'HERO' : 'HERÓI');
            const leaderLevel = leader?.level || 1;
            const currentHp = leader?.stats?.hp || 70;
            const maxHp = leader?.stats?.maxHp || 70;
            const gold = slotData?.player?.gold || 0;
            const totalSteps = slotData?.totalSteps || 0;
            const playtimeStr = formatSaveTime(slotData?.playTimeSeconds || 0);
            const locationName = slotData ? translateText(getLocationName(slotData.mapId), language) : '';
            const isClearedSave = Boolean(
              slotData?.winCondition ||
              slotData?.player?.winCondition ||
              slotData?.player?.storyFlags?.['win_condition'] ||
              slotData?.player?.storyFlags?.['game_cleared'] ||
              slotData?.player?.storyFlags?.['boss_chaos_defeated'] ||
              slotData?.player?.storyFlags?.['chaos_defeated']
            );

            return (
              <div
                key={slotNumber}
                id={`save_slot_box_${slotNumber}`}
                onClick={() => {
                  if (selectedSlotIndex !== slotNumber - 1) {
                    soundFX.playCursor();
                    setSelectedSlotIndex(slotNumber - 1);
                  }
                }}
                className={`relative rounded-lg border-[3px] p-2.5 sm:p-4 min-h-[76px] sm:min-h-[105px] flex items-center cursor-pointer transition-all duration-150 ${
                  isSelected
                    ? isClearedSave
                      ? 'border-yellow-300 shadow-[inset_0_0_0_2px_#050518,0_0_20px_rgba(250,204,21,0.65)] sm:scale-[1.01]'
                      : 'border-white shadow-[inset_0_0_0_2px_#050518,0_0_18px_rgba(96,165,250,0.65)] sm:scale-[1.01]'
                    : isClearedSave
                    ? 'border-amber-400/80 shadow-[inset_0_0_0_2px_#050518,0_4px_10px_rgba(0,0,0,0.6)] opacity-95 hover:opacity-100'
                    : 'border-[#94a3b8] shadow-[inset_0_0_0_2px_#050518,0_4px_10px_rgba(0,0,0,0.6)] opacity-90 hover:opacity-100'
                }`}
                style={{
                  background: isSelected
                    ? 'linear-gradient(to bottom, #4f63e6 0%, #303fa8 35%, #151d66 70%, #04052c 100%)'
                    : 'linear-gradient(to bottom, #4354c7 0%, #28348a 35%, #121856 70%, #030424 100%)',
                }}
              >
                {/* Authentic FF6 Pointing White Glove Cursor */}
                <div className="w-7 sm:w-10 shrink-0 flex items-center justify-center">
                  {isSelected ? (
                    <span className="inline-flex items-center text-white animate-[pulse_1.2s_infinite]">
                      <svg width={isMobile ? 22 : 28} height={isMobile ? 18 : 22} viewBox="0 0 26 20" fill="none" className="drop-shadow-[2px_2px_0_#000000]">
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
                  ) : (
                    <span className={`${isMobile ? 'text-[24px] leading-[18px]' : 'text-sm'} font-bold text-slate-400/80 drop-shadow-[1px_1px_0_#000]`}>
                      {slotNumber}
                    </span>
                  )}
                </div>

                {/* SLOT CONTENT */}
                {slotData ? (
                  <div className="flex-1 flex flex-col md:flex-row md:items-center justify-between gap-2 overflow-hidden pl-1 pr-1 sm:pr-2">
                    
                    {/* LEFT COLUMN: Leader Name + Play Time */}
                    <div className="flex flex-col shrink-0 min-w-0 sm:min-w-[170px]">
                      {/* Character Leader Name */}
                      <div
                        className={`text-white font-black tracking-wider uppercase drop-shadow-[2px_2px_0_#000000] truncate flex items-center gap-2 ${isMobile ? 'text-[28px] leading-[22px]' : 'text-base sm:text-xl leading-tight'}`}
                        style={isMobile ? undefined : { fontSize: '32px', lineHeight: '22px' }}
                      >
                        <span className="truncate">{leaderName}</span>
                      </div>

                      {isClearedSave && (
                        <div className={`flex items-center gap-1.5 mt-1 font-black text-yellow-300 tracking-wider uppercase drop-shadow-[1px_1px_0_#000] ${isMobile ? 'text-[20px] leading-[16px]' : 'text-[11px] sm:text-xs'}`}>
                          <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                            <path d="M8 1L10.2 5.6L15.2 6.3L11.6 9.8L12.5 14.8L8 12.4L3.5 14.8L4.4 9.8L0.8 6.3L5.8 5.6L8 1Z" fill="#facc15" stroke="#000" strokeWidth="1.2" />
                          </svg>
                          <span>{en ? 'WIN CONDITION - CLEARED' : 'WIN CONDITION - ZERADO'}</span>
                        </div>
                      )}

                      {/* Play Time */}
                      <div className="flex items-baseline gap-2 mt-1 sm:mt-1.5 font-bold">
                        <span
                          className={`text-[#00ffff] font-black drop-shadow-[2px_2px_0_#000000] ${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs sm:text-base leading-tight'}`}
                          style={isMobile ? undefined : { fontSize: '26px', lineHeight: '18px' }}
                        >
                          Time
                        </span>
                        <span
                          className={`text-white font-black drop-shadow-[2px_2px_0_#000000] ${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs sm:text-base leading-tight'}`}
                          style={isMobile ? undefined : { fontSize: '26px', lineHeight: '18px' }}
                        >
                          {playtimeStr}
                        </span>
                      </div>

                      {/* Location Name */}
                      <div className={`${isMobile ? 'text-[20px] leading-[16px]' : 'text-[11px] sm:text-xs'} text-amber-300 truncate mt-1 drop-shadow-[1px_1px_0_#000]`}>
                        {locationName}
                      </div>
                    </div>

                    {/* CENTER COLUMN: Party Characters Sprites */}
                    <div className="flex items-center justify-start md:justify-center py-0.5 overflow-x-auto">
                      <SaveSlotPartyCanvas party={party} />
                    </div>

                    {/* RIGHT COLUMN: Level, HP, Gold & Steps */}
                    <div className="flex flex-col items-start md:items-end shrink-0 min-w-0 sm:min-w-[190px]">
                      
                      {/* Top Row: LV + HP */}
                      <div className="flex items-baseline justify-between md:justify-end gap-3 sm:gap-5 w-full">
                        {/* Level */}
                        <div className="flex items-baseline gap-1.5">
                          <span
                            className={`text-[#00ffff] font-black drop-shadow-[2px_2px_0_#000000] ${isMobile ? 'text-[24px] leading-[18px]' : 'text-xs sm:text-base leading-tight'}`}
                            style={isMobile ? undefined : { fontSize: '26px', lineHeight: '18px' }}
                          >
                            LV
                          </span>
                          <span
                            className={`text-white font-black drop-shadow-[2px_2px_0_#000000] ${isMobile ? 'text-[24px] leading-[18px]' : 'text-xs sm:text-base leading-tight'}`}
                            style={isMobile ? undefined : { fontSize: '26px', lineHeight: '18px' }}
                          >
                            {leaderLevel}
                          </span>
                        </div>

                        {/* Health / HP */}
                        <div className="flex items-baseline gap-1">
                          <span
                            className={`text-white font-black drop-shadow-[2px_2px_0_#000000] ${isMobile ? 'text-[24px] leading-[18px]' : 'text-xs sm:text-base leading-tight'}`}
                            style={isMobile ? undefined : { fontSize: '26px', lineHeight: '18px' }}
                          >
                            {currentHp} / {maxHp}
                          </span>
                        </div>
                      </div>

                      {/* Bottom Row: Steps + Gold */}
                      <div className="flex items-baseline justify-between md:justify-end gap-3 mt-1 sm:mt-1.5 w-full">
                        {/* Steps */}
                        {!isMobile && (
                          <div className="flex items-baseline gap-1 text-[11px] sm:text-sm font-bold text-slate-200 drop-shadow-[1px_1px_0_#000]">
                            <span className="text-slate-300">{en ? 'Steps:' : 'Passos:'}</span>
                            <span className="text-white">{totalSteps}</span>
                          </div>
                        )}

                        {/* Money / Ouro */}
                        <div className={`flex items-baseline gap-1 font-bold text-amber-300 drop-shadow-[1px_1px_0_#000] ${isMobile ? 'text-[22px] leading-[18px]' : 'text-[11px] sm:text-sm'}`}>
                          <span className="text-amber-200">{en ? 'Gold:' : 'Ouro:'}</span>
                          <span className="text-yellow-300">{gold}</span>
                        </div>
                      </div>

                      {/* Date Stamp & Direct Delete Button */}
                      <div className="flex items-center justify-between md:justify-end gap-2 mt-1.5 w-full">
                        {slotData.savedAt && !isMobile && (
                          <div className="text-[10px] sm:text-[11px] text-slate-300 font-mono drop-shadow-[1px_1px_0_#000]">
                            {slotData.savedAt}
                          </div>
                        )}
                        <button
                          id={`save_slot_delete_inline_${slotNumber}`}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            soundFX.playCursor();
                            setSelectedSlotIndex(slotNumber - 1);
                            setSlotToDelete(slotNumber);
                          }}
                          className={`px-3 py-1 bg-red-950/90 hover:bg-red-800 text-red-200 hover:text-white font-black rounded border border-red-400/80 shadow cursor-pointer transition-all uppercase shrink-0 ${isMobile ? 'min-h-[44px] text-[20px] leading-[16px]' : 'min-h-[32px] text-[10px] sm:text-xs'}`}
                          title={en ? `Delete Slot ${slotNumber}` : `Apagar Slot ${slotNumber}`}
                        >
                          {en ? 'DELETE' : 'APAGAR'}
                        </button>
                      </div>
                    </div>

                  </div>
                ) : (
                  /* EMPTY SLOT VIEW */
                  <div className="flex-1 flex items-center pl-2 sm:pl-8">
                    <span
                      className={`text-white font-black tracking-wider uppercase drop-shadow-[2px_2px_0_#000000] ${isMobile ? 'text-[28px] leading-[22px]' : 'text-base sm:text-xl leading-tight'}`}
                      style={isMobile ? undefined : { fontSize: '32px', lineHeight: '22px' }}
                    >
                      {en ? 'Empty' : 'Vazio'}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* BOTTOM ACTION BAR / CONTROLS */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 shrink-0">
          {/* Back Button */}
          <button
            id="save_slot_back_btn"
            onClick={() => {
              soundFX.playCancel();
              onClose();
            }}
            className={`min-h-[44px] px-4 sm:px-5 py-2 bg-gradient-to-b from-slate-700 to-slate-900 hover:from-slate-600 hover:to-slate-800 text-white font-black rounded border-2 border-slate-300 shadow-[inset_0_0_0_1px_#000,0_4px_8px_rgba(0,0,0,0.6)] cursor-pointer transition-all active:scale-95 uppercase tracking-wider ${isMobile ? 'text-[24px] leading-[18px]' : 'text-xs sm:text-sm md:text-base'}`}
          >
            ← {en ? 'BACK' : 'VOLTAR'}{isMobile ? '' : ' - ESC'}
          </button>

          {/* Helper instructions */}
          {!isMobile && (
            <div className="hidden sm:flex items-center gap-4 text-xs text-slate-300">
              <span>{en ? 'ARROWS OR WASD: Move' : 'SETAS OU WASD: Mover'}</span>
              <span>{en ? 'ENTER: Confirm' : 'ENTER: Confirmar'}</span>
              <span>{en ? 'KEY D: Delete Slot' : 'TECLA D: Apagar Slot'}</span>
            </div>
          )}

          {/* Delete Slot Button & Main Action */}
          <div className="flex items-center gap-2 ml-auto">
            {slots[selectedSlotIndex] && (
              <button
                id="save_slot_delete_btn"
                onClick={() => {
                  soundFX.playCursor();
                  setSlotToDelete(selectedSlotIndex + 1);
                }}
                className={`min-h-[44px] px-3 sm:px-3.5 py-2 bg-red-950/80 hover:bg-red-900 text-red-200 hover:text-white font-bold rounded border border-red-500 shadow cursor-pointer transition-all uppercase ${isMobile ? 'text-[20px] leading-[16px]' : 'text-xs md:text-sm'}`}
                title={en ? 'Delete data in this slot' : 'Apagar dados deste slot'}
              >
                {en
                  ? (isMobile ? `DELETE ${selectedSlotIndex + 1}` : `DELETE SLOT ${selectedSlotIndex + 1}`)
                  : (isMobile ? `APAGAR ${selectedSlotIndex + 1}` : `APAGAR SLOT ${selectedSlotIndex + 1}`)}
              </button>
            )}

            {/* Main Action Button */}
            <button
              id="save_slot_confirm_btn"
              onClick={() => handleSelectSlot(selectedSlotIndex + 1)}
              className={`min-h-[44px] px-5 sm:px-6 py-2 bg-gradient-to-b from-blue-600 to-blue-900 hover:from-blue-500 hover:to-blue-800 text-yellow-300 hover:text-white font-black rounded border-2 border-slate-200 shadow-[inset_0_0_0_1px_#000,0_4px_8px_rgba(0,0,0,0.6)] cursor-pointer transition-all active:scale-95 uppercase tracking-wider ${isMobile ? 'text-[24px] leading-[18px]' : 'text-xs sm:text-sm md:text-base'}`}
            >
              {mode === 'LOAD'
                ? (en ? 'LOAD' : 'CARREGAR')
                : mode === 'SAVE'
                ? (en ? 'SAVE' : 'SALVAR')
                : (en ? 'START' : 'INICIAR')}
            </button>
          </div>
        </div>

      </div>

      {/* CONFIRM OVERWRITE MODAL */}
      <AnimatePresence>
        {overwriteConfirmSlot !== null && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-md rounded-lg border-[3px] border-[#cbd5e1] p-4 sm:p-5 shadow-[inset_0_0_0_2px_#050518,0_8px_20px_rgba(0,0,0,0.9)] text-white text-center font-mono flex flex-col gap-3 sm:gap-4"
              style={{
                background: 'linear-gradient(to bottom, #4354c7 0%, #28348a 35%, #121856 70%, #030424 100%)',
              }}
            >
              <div
                className={`font-black text-yellow-300 drop-shadow-[2px_2px_0_#000] ${isMobile ? 'text-[28px] leading-[22px]' : 'text-lg sm:text-xl leading-tight'}`}
                style={isMobile ? undefined : { fontSize: '28px', lineHeight: '22px' }}
              >
                {en ? `OVERWRITE SLOT ${overwriteConfirmSlot}` : `SOBRESCREVER SLOT ${overwriteConfirmSlot}`}
              </div>
              <p className={`text-slate-200 ${isMobile ? 'text-[22px] leading-[20px]' : 'text-xs sm:text-sm md:text-base leading-relaxed'}`}>
                {en
                  ? 'This slot already has a saved adventure. Overwrite the existing data?'
                  : 'Este slot já contém uma aventura salva. Deseja sobrescrever os dados existentes?'}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <button
                  onClick={handleConfirmOverwrite}
                  className={`min-h-[44px] px-5 sm:px-6 py-2 bg-amber-600 hover:bg-amber-500 text-white font-black uppercase rounded border-2 border-white cursor-pointer transition-all ${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs sm:text-sm'}`}
                >
                  {en ? 'YES, OVERWRITE' : 'SIM, SOBRESCREVER'}
                </button>
                <button
                  onClick={() => {
                    soundFX.playCancel();
                    setOverwriteConfirmSlot(null);
                  }}
                  className={`min-h-[44px] px-5 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold uppercase rounded border border-slate-400 cursor-pointer transition-all ${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs sm:text-sm'}`}
                >
                  {en ? 'CANCEL' : 'CANCELAR'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CONFIRM DELETE MODAL */}
      <AnimatePresence>
        {slotToDelete !== null && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-md rounded-lg border-[3px] border-red-400 p-4 sm:p-5 shadow-[inset_0_0_0_2px_#050518,0_8px_20px_rgba(0,0,0,0.9)] text-white text-center font-mono flex flex-col gap-3 sm:gap-4"
              style={{
                background: 'linear-gradient(to bottom, #7f1d1d 0%, #450a0a 60%, #050510 100%)',
              }}
            >
              <div
                className={`font-black text-red-300 drop-shadow-[2px_2px_0_#000] ${isMobile ? 'text-[28px] leading-[22px]' : 'text-lg sm:text-xl leading-tight'}`}
                style={isMobile ? undefined : { fontSize: '28px', lineHeight: '22px' }}
              >
                {en ? `DELETE SLOT ${slotToDelete}` : `APAGAR SLOT ${slotToDelete}`}
              </div>
              <p className={`text-slate-200 ${isMobile ? 'text-[22px] leading-[20px]' : 'text-xs sm:text-sm md:text-base leading-relaxed'}`}>
                {en
                  ? `Are you sure you want to permanently delete the save in Slot ${slotToDelete}?`
                  : `Tem certeza que deseja apagar permanentemente os dados salvos no Slot ${slotToDelete}?`}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <button
                  onClick={handleConfirmDelete}
                  className={`min-h-[44px] px-5 sm:px-6 py-2 bg-red-600 hover:bg-red-500 text-white font-black uppercase rounded border-2 border-white cursor-pointer transition-all ${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs sm:text-sm'}`}
                >
                  {en ? 'YES, DELETE' : 'SIM, APAGAR'}
                </button>
                <button
                  onClick={() => {
                    soundFX.playCancel();
                    setSlotToDelete(null);
                  }}
                  className={`min-h-[44px] px-5 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold uppercase rounded border border-slate-400 cursor-pointer transition-all ${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs sm:text-sm'}`}
                >
                  {en ? 'CANCEL' : 'CANCELAR'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
