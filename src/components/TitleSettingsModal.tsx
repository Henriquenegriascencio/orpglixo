import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { soundFX, bgm } from '../utils/audio';
import type { MusicStyle } from '../utils/music';
import { getAllSaveSlots, formatSaveTime, getLocationName, SaveSlotData } from '../utils/saveSystem';
import { useDeviceMode } from '../context/DeviceModeContext';
import { useInstantTextSetting } from '../utils/textSettings';

interface TitleSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  hasSave: boolean;
  onDeleteSave: (slotId?: number) => void;
  randomEncountersEnabled?: boolean;
  onToggleRandomEncounters?: (enabled: boolean) => void;
}

export const TitleSettingsModal: React.FC<TitleSettingsModalProps> = ({
  isOpen,
  onClose,
  hasSave,
  onDeleteSave,
  randomEncountersEnabled,
  onToggleRandomEncounters,
}) => {
  const { deviceMode, setDeviceMode, isMobile, suggestedMode } = useDeviceMode();
  const [activeOption, setActiveOption] = useState<'DELETE_SAVE' | 'DEVICE' | 'AUDIO' | 'TEXT' | 'ENCOUNTERS' | 'CONTROLS'>('DELETE_SAVE');
  const [confirmDeleteSlot, setConfirmDeleteSlot] = useState<number | null>(null);
  const [deletedSlotMessage, setDeletedSlotMessage] = useState<string | null>(null);
  const [sfxEnabled, setSfxEnabled] = useState(soundFX.enabled);
  const [bgmEnabled, setBgmEnabled] = useState(bgm.enabled);
  const [musicStyle, setMusicStyle] = useState<MusicStyle>(() => bgm.getStyle());
  const [bgmVolume, setBgmVolume] = useState<number>(() => bgm.getVolume());
  const [sfxVolume, setSfxVolume] = useState<number>(() => soundFX.getVolume());
  const [randomEncounters, setRandomEncounters] = useState<boolean>(() => {
    if (typeof randomEncountersEnabled === 'boolean') return randomEncountersEnabled;
    return localStorage.getItem('eldoria_random_encounters') !== 'false';
  });
  const [instantText, setInstantText] = useInstantTextSetting();

  const [saveSlots, setSaveSlots] = useState<(SaveSlotData | null)[]>(() => getAllSaveSlots());

  useEffect(() => {
    if (isOpen) {
      setActiveOption('DELETE_SAVE');
      setConfirmDeleteSlot(null);
      setDeletedSlotMessage(null);
      setMusicStyle(bgm.getStyle());
      setBgmEnabled(bgm.enabled);
      setSfxEnabled(soundFX.enabled);
      setBgmVolume(bgm.getVolume());
      setSfxVolume(soundFX.getVolume());
      setRandomEncounters(
        typeof randomEncountersEnabled === 'boolean'
          ? randomEncountersEnabled
          : localStorage.getItem('eldoria_random_encounters') !== 'false'
      );
      setSaveSlots(getAllSaveSlots());
    }
  }, [isOpen, hasSave, randomEncountersEnabled]);

  // Keyboard navigation inside modal
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        soundFX.playCancel();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleToggleSound = () => {
    soundFX.enabled = !sfxEnabled;
    setSfxEnabled(!sfxEnabled);
    if (!sfxEnabled) {
      soundFX.playSelect();
    }
  };

  const handleToggleBgm = () => {
    const next = bgm.toggle();
    setBgmEnabled(next);
    if (soundFX.enabled) soundFX.playSelect();
  };

  const handleSetMusicStyle = (style: MusicStyle) => {
    if (soundFX.enabled) soundFX.playSelect();
    bgm.setStyle(style);
    setMusicStyle(style);
  };

  const handleBgmVolumeChange = (newVol: number) => {
    const clamped = Math.max(0, Math.min(1, newVol));
    bgm.setVolume(clamped);
    setBgmVolume(clamped);
    if (!bgmEnabled && clamped > 0) {
      bgm.enabled = true;
      setBgmEnabled(true);
    }
  };

  const handleSfxVolumeChange = (newVol: number) => {
    const clamped = Math.max(0, Math.min(1, newVol));
    soundFX.setVolume(clamped);
    setSfxVolume(clamped);
    if (!sfxEnabled && clamped > 0) {
      soundFX.enabled = true;
      setSfxEnabled(true);
    }
    soundFX.playCursor();
  };

  const handleSetInstantText = (enabled: boolean) => {
    soundFX.playSelect();
    setInstantText(enabled);
  };

  const handleSetRandomEncounters = (enabled: boolean) => {
    soundFX.playSelect();
    setRandomEncounters(enabled);
    localStorage.setItem('eldoria_random_encounters', String(enabled));
    onToggleRandomEncounters?.(enabled);
  };

  const handleExecuteDelete = (slotId: number) => {
    soundFX.playCancel();
    onDeleteSave(slotId);
    setSaveSlots(getAllSaveSlots());
    setConfirmDeleteSlot(null);
    setDeletedSlotMessage(`SLOT ${slotId} APAGADO COM SUCESSO!`);
    setTimeout(() => {
      setDeletedSlotMessage(null);
    }, 3000);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div 
        id="title_settings_backdrop"
        className={`fixed inset-0 z-50 flex ${isMobile ? 'items-end justify-center p-0' : 'items-center justify-center p-2 sm:p-4'} bg-black/85 font-mono select-none`}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            soundFX.playCancel();
            onClose();
          }
        }}
      >
        <motion.div
          id="title_settings_window"
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          transition={{ duration: 0.15 }}
          className={`relative w-full max-w-3xl border-[4px] border-slate-200 p-3 md:p-5 shadow-[inset_0_0_0_2px_#000,0_8px_30px_rgba(0,0,0,0.9)] uppercase font-mono font-black flex flex-col gap-3 text-white overflow-hidden ${isMobile ? 'rounded-t-2xl max-h-[88dvh]' : 'rounded-lg'}`}
          style={{ background: 'linear-gradient(to bottom, #1e3a8a 0%, #000000 100%)' }}
        >
          {/* Header Bar identical to Combat HUD Style */}
          <div className="flex items-center justify-between border-b-2 border-slate-500/80 pb-2 shrink-0">
            <div className={`flex items-center gap-2 ${isMobile ? 'text-[30px] leading-[24px]' : 'text-lg sm:text-2xl md:text-3xl'} text-white font-mono font-black tracking-wider drop-shadow-[0_2px_2px_rgba(0,0,0,1)]`}>
              <span className="text-yellow-400"></span>
              <span>CONFIGURACOES</span>
            </div>
              <button
              id="title_settings_back_btn"
              onClick={() => {
                soundFX.playCancel();
                onClose();
              }}
              className={`text-yellow-400 hover:text-white ${isMobile ? 'text-[24px] leading-[18px]' : 'text-sm sm:text-lg md:text-xl'} font-mono font-black uppercase cursor-pointer transition-colors min-h-[44px] px-2 flex items-center`}
            >
               {isMobile ? 'VOLTAR' : 'VOLTAR - ESC'}
            </button>
          </div>

          {/* Body: Two Combat HUD Panels */}
          <div className={`flex flex-col md:flex-row gap-2 md:gap-3 flex-1 min-h-0 ${isMobile ? 'overflow-hidden' : 'min-h-[300px] md:min-h-[350px]'}`}>
            {/* Left Panel: Action Menu */}
            <div 
              id="combat_style_action_menu"
              className={`w-full md:w-5/12 rounded-lg border-[4px] border-slate-200 p-2 md:p-3 flex shadow-[inset_0_0_0_2px_#000,0_4px_6px_rgba(0,0,0,0.5)] gap-1 shrink-0 ${isMobile ? 'flex-row overflow-x-auto flex-nowrap text-[24px] leading-[18px]' : 'flex-col text-lg sm:text-xl md:text-2xl'}`}
              style={{ background: 'linear-gradient(to bottom, #1e3a8a 0%, #000000 100%)' }}
            >
              <button 
                id="cfg_btn_delete"
                className={`flex items-center text-left hover:bg-white/20 p-2 rounded text-white cursor-pointer transition-colors shrink-0 min-h-[44px] whitespace-nowrap ${
                  activeOption === 'DELETE_SAVE' ? 'text-yellow-300 bg-white/10' : ''
                }`}
                onClick={() => {
                  soundFX.playCursor();
                  setActiveOption('DELETE_SAVE');
                }}
              >
                <span className={`${isMobile ? 'w-5' : 'w-7'} text-yellow-400 font-mono font-black`}>
                  {activeOption === 'DELETE_SAVE' ? '►' : ''}
                </span> 
                Apagar Save
              </button>

              <button 
                id="cfg_btn_device"
                className={`flex items-center text-left hover:bg-white/20 p-2 rounded text-white cursor-pointer transition-colors shrink-0 min-h-[44px] whitespace-nowrap ${
                  activeOption === 'DEVICE' ? 'text-yellow-300 bg-white/10' : ''
                }`}
                onClick={() => {
                  soundFX.playCursor();
                  setActiveOption('DEVICE');
                }}
              >
                <span className={`${isMobile ? 'w-5' : 'w-7'} text-yellow-400 font-mono font-black`}>
                  {activeOption === 'DEVICE' ? '►' : ''}
                </span> 
                Modo de Tela
              </button>

              <button 
                id="cfg_btn_audio"
                className={`flex items-center text-left hover:bg-white/20 p-2 rounded text-white cursor-pointer transition-colors shrink-0 min-h-[44px] whitespace-nowrap ${
                  activeOption === 'AUDIO' ? 'text-yellow-300 bg-white/10' : ''
                }`}
                onClick={() => {
                  soundFX.playCursor();
                  setActiveOption('AUDIO');
                }}
              >
                <span className={`${isMobile ? 'w-5' : 'w-7'} text-yellow-400 font-mono font-black`}>
                  {activeOption === 'AUDIO' ? '►' : ''}
                </span> 
                Audio / Som
              </button>

              <button 
                id="cfg_btn_text"
                className={`flex items-center text-left hover:bg-white/20 p-2 rounded text-white cursor-pointer transition-colors shrink-0 min-h-[44px] whitespace-nowrap ${
                  activeOption === 'TEXT' ? 'text-yellow-300 bg-white/10' : ''
                }`}
                onClick={() => {
                  soundFX.playCursor();
                  setActiveOption('TEXT');
                }}
              >
                <span className={`${isMobile ? 'w-5' : 'w-7'} text-yellow-400 font-mono font-black`}>
                  {activeOption === 'TEXT' ? '►' : ''}
                </span> 
                Dialogos
              </button>

              <button 
                id="cfg_btn_encounters"
                className={`flex items-center text-left hover:bg-white/20 p-2 rounded text-white cursor-pointer transition-colors shrink-0 min-h-[44px] whitespace-nowrap ${
                  activeOption === 'ENCOUNTERS' ? 'text-yellow-300 bg-white/10' : ''
                }`}
                onClick={() => {
                  soundFX.playCursor();
                  setActiveOption('ENCOUNTERS');
                }}
              >
                <span className={`${isMobile ? 'w-5' : 'w-7'} text-yellow-400 font-mono font-black`}>
                  {activeOption === 'ENCOUNTERS' ? '►' : ''}
                </span> 
                Encontros
              </button>

              <button 
                id="cfg_btn_controls"
                className={`flex items-center text-left hover:bg-white/20 p-2 rounded text-white cursor-pointer transition-colors shrink-0 min-h-[44px] whitespace-nowrap ${
                  activeOption === 'CONTROLS' ? 'text-yellow-300 bg-white/10' : ''
                }`}
                onClick={() => {
                  soundFX.playCursor();
                  setActiveOption('CONTROLS');
                }}
              >
                <span className={`${isMobile ? 'w-5' : 'w-7'} text-yellow-400 font-mono font-black`}>
                  {activeOption === 'CONTROLS' ? '►' : ''}
                </span> 
                Controles
              </button>
            </div>

            {/* Right Panel: Battle Details & Sub-Actions Panel */}
            <div 
              id="combat_style_details_panel"
              className="flex-1 rounded-lg border-[4px] border-slate-200 p-3 md:p-4 flex flex-col justify-between shadow-[inset_0_0_0_2px_#000,0_4px_6px_rgba(0,0,0,0.5)] overflow-y-auto"
              style={{ background: 'linear-gradient(to bottom, #1e3a8a 0%, #000000 100%)' }}
            >
              {/* Option 1: APAGAR SAVE POR SLOT */}
              {activeOption === 'DELETE_SAVE' && (
                <div className="flex flex-col h-full justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between border-b border-slate-500 pb-1 mb-3 gap-2">
                      <span className={`text-yellow-400 ${isMobile ? 'text-[26px] leading-[20px]' : 'text-base md:text-xl'}`}>GERENCIAR SLOTS DE SAVE</span>
                      <span className={`${isMobile ? 'text-[20px] leading-[16px]' : 'text-xs md:text-sm'} px-2 py-0.5 rounded border shrink-0 ${
                        saveSlots.some(Boolean) ? 'bg-green-700 text-white border-green-400' : 'bg-slate-800 text-slate-400 border-slate-600'
                      }`}>
                        {saveSlots.some(Boolean) ? `${saveSlots.filter(Boolean).length} SAVE ATIVO` : 'SEM DADOS'}
                      </span>
                    </div>

                    <div className="flex flex-col gap-2">
                      {[1, 2, 3].map((slotId) => {
                        const slotData = saveSlots[slotId - 1];
                        const leader = slotData?.player?.party?.[0];
                        const leaderName = leader?.name || 'HEROI';
                        const leaderLevel = leader?.level || 1;
                        const gold = slotData?.player?.gold || 0;
                        const timeStr = slotData ? formatSaveTime(slotData.playTimeSeconds || 0) : '';
                        const locName = slotData ? getLocationName(slotData.mapId) : '';
                        const isConfirming = confirmDeleteSlot === slotId;

                        return (
                          <div
                            key={`title_cfg_slot_${slotId}`}
                            className={`rounded border-2 p-2.5 flex flex-col gap-2 ${
                              slotData
                                ? 'bg-black/50 border-slate-400/70'
                                : 'bg-black/25 border-slate-700/70 opacity-70'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <div className="flex flex-col min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className={`text-cyan-300 font-black ${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs sm:text-sm'}`}>SLOT {slotId}</span>
                                  {slotData ? (
                                    <span className={`text-white font-black truncate ${isMobile ? 'text-[24px] leading-[18px]' : 'text-sm sm:text-base'}`}>
                                      {leaderName} - NV {leaderLevel}
                                    </span>
                                  ) : (
                                    <span className={`text-slate-400 font-bold ${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs sm:text-sm'}`}>VAZIO</span>
                                  )}
                                </div>
                                {slotData && (
                                  <div className={`${isMobile ? 'text-[20px] leading-[16px] mt-1' : 'text-[11px] sm:text-xs'} text-slate-300 flex flex-wrap gap-x-3 gap-y-0.5 normal-case`}>
                                    <span className="text-amber-300">{locName}</span>
                                    <span>Tempo: {timeStr}</span>
                                    <span>GP: {gold}</span>
                                  </div>
                                )}
                              </div>

                              {slotData && !isConfirming && (
                                <button
                                  id={`title_delete_slot_${slotId}_btn`}
                                  onClick={() => {
                                    soundFX.playSelect();
                                    setConfirmDeleteSlot(slotId);
                                  }}
                                  className={`min-h-[44px] px-3 py-1 bg-red-950/90 hover:bg-red-800 text-red-200 hover:text-white border border-red-500 rounded font-mono uppercase font-black cursor-pointer transition-all shrink-0 ${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs sm:text-sm'}`}
                                >
                                  APAGAR SLOT {slotId}
                                </button>
                              )}
                            </div>

                            {slotData && isConfirming && (
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2 border border-red-500 bg-red-950/50 rounded">
                                <span className={`text-red-200 font-black ${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs'}`}>
                                  APAGAR PERMANENTEMENTE O SLOT {slotId}?
                                </span>
                                <div className="flex items-center gap-2 shrink-0">
                                  <button
                                    id={`title_confirm_delete_slot_${slotId}_btn`}
                                    onClick={() => handleExecuteDelete(slotId)}
                                    className={`min-h-[44px] px-3 py-1 bg-red-600 hover:bg-red-500 text-white font-black uppercase rounded border border-white cursor-pointer ${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs'}`}
                                  >
                                    SIM - APAGAR
                                  </button>
                                  <button
                                    onClick={() => {
                                      soundFX.playCancel();
                                      setConfirmDeleteSlot(null);
                                    }}
                                    className={`min-h-[44px] px-3 py-1 bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold uppercase rounded border border-slate-400 cursor-pointer ${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs'}`}
                                  >
                                    CANCELAR
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-700/80 flex items-center justify-between gap-2 flex-wrap">
                    <span className={`${isMobile ? 'text-[20px] leading-[16px]' : 'text-xs'} text-slate-400`}>
                      {saveSlots.some(Boolean) ? 'ESCOLHA QUAL SLOT DESEJA APAGAR' : 'NENHUM SAVE SALVO NO MOMENTO'}
                    </span>
                    {deletedSlotMessage && (
                      <div className={`text-green-400 font-black animate-pulse ${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs sm:text-sm'}`}>
                        {deletedSlotMessage}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Option 1B: MODO DE TELA / DISPOSITIVO */}
              {activeOption === 'DEVICE' && (
                <div className="flex flex-col h-full justify-between">
                  <div>
                    <div className={`border-b border-slate-500 pb-1 mb-3 text-yellow-400 ${isMobile ? 'text-[26px] leading-[20px]' : 'text-base md:text-xl'}`}>
                      MODO DE TELA E CONTROLES
                    </div>
                    <p className={`text-slate-300 mb-4 ${isMobile ? 'text-[22px] leading-[20px]' : 'text-xs sm:text-sm leading-snug'}`}>
                      Escolha entre o layout classico para computador ou interface responsiva com controles de toque para celular.
                    </p>
                    <div className="flex flex-col gap-2">
                      <button
                        id="title_cfg_device_pc"
                        onClick={() => {
                          soundFX.playSelect();
                          setDeviceMode('pc');
                        }}
                        className={`flex flex-col items-start text-left p-3 rounded border-2 cursor-pointer transition-all min-h-[48px] ${
                          deviceMode === 'pc'
                            ? 'bg-yellow-500/20 border-yellow-400 text-yellow-300'
                            : 'bg-black/40 border-slate-600 text-white hover:bg-white/10'
                        }`}
                      >
                        <div className={`flex items-center gap-2 font-black ${isMobile ? 'text-[24px] leading-[18px]' : 'text-sm sm:text-base md:text-lg'}`}>
                          <span className="text-yellow-400">{deviceMode === 'pc' ? '►' : ''}</span>
                          <span>PC - TECLADO E MOUSE</span>
                        </div>
                        <span className={`text-slate-300 font-normal normal-case mt-1 ${isMobile ? 'text-[20px] leading-[16px]' : 'text-xs'}`}>
                          Tela fixa 1280x720 e atalhos de teclado completos.
                        </span>
                      </button>
                      <button
                        id="title_cfg_device_mobile"
                        onClick={() => {
                          soundFX.playSelect();
                          setDeviceMode('mobile');
                        }}
                        className={`flex flex-col items-start text-left p-3 rounded border-2 cursor-pointer transition-all min-h-[48px] ${
                          deviceMode === 'mobile'
                            ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                            : 'bg-black/40 border-slate-600 text-white hover:bg-white/10'
                        }`}
                      >
                        <div className={`flex items-center gap-2 font-black ${isMobile ? 'text-[24px] leading-[18px]' : 'text-sm sm:text-base md:text-lg'}`}>
                          <span className="text-cyan-300">{deviceMode === 'mobile' ? '►' : ''}</span>
                          <span>CELULAR - TOUCH E D-PAD</span>
                        </div>
                        <span className={`text-slate-300 font-normal normal-case mt-1 ${isMobile ? 'text-[20px] leading-[16px]' : 'text-xs'}`}>
                          Tela cheia responsiva, D-Pad virtual, toque no mapa e gavetas compactas.
                        </span>
                      </button>
                    </div>
                  </div>
                  <div className={`${isMobile ? 'text-[20px] leading-[16px]' : 'text-xs'} text-slate-400 border-t border-slate-700 pt-2 mt-3`}>
                    MODO ATUAL: {deviceMode === 'mobile' ? 'CELULAR' : 'PC'} | SUGERIDO: {suggestedMode === 'mobile' ? 'CELULAR' : 'PC'}
                  </div>
                </div>
              )}

              {/* Option 2: AUDIO / SOM */}
              {activeOption === 'AUDIO' && (
                <div className="flex flex-col h-full justify-between overflow-y-auto custom-scrollbar">
                  <div className="flex flex-col gap-4">
                    {/* BGM section */}
                    <div className="bg-black/30 p-3 rounded-lg border border-slate-600/60">
                      <div className="flex items-center justify-between border-b border-slate-500 pb-1 mb-2">
                        <span className={`text-yellow-400 ${isMobile ? 'text-[24px] leading-[18px]' : 'text-base md:text-xl'}`}>TRILHA SONORA BGM</span>
                        <span className={`text-cyan-300 font-bold ${isMobile ? 'text-[22px] leading-[18px]' : 'text-sm md:text-base'}`}>
                          {bgmEnabled ? `VOLUME: ${Math.round(bgmVolume * 100)}` : 'MUDO'}
                        </span>
                      </div>
                      <p className={`text-slate-300 mb-3 ${isMobile ? 'text-[20px] leading-[18px]' : 'text-xs md:text-sm leading-snug'}`}>
                        Musicas originais de Prologo, Overworld, Batalha e Vitoria.
                      </p>
                      
                      {/* BGM Slider */}
                      <div className="flex items-center gap-3 mb-3">
                        <button
                          onClick={() => handleBgmVolumeChange(bgmVolume - 0.1)}
                          className={`min-h-[44px] min-w-[44px] px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-yellow-300 rounded border border-slate-600 font-bold cursor-pointer ${isMobile ? 'text-[24px] leading-[18px]' : 'text-sm'}`}
                        >
                          -
                        </button>
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.05"
                          value={bgmEnabled ? bgmVolume : 0}
                          onChange={(e) => handleBgmVolumeChange(parseFloat(e.target.value))}
                          className="w-full accent-yellow-400 cursor-pointer h-3 bg-slate-700 rounded-lg"
                        />
                        <button
                          onClick={() => handleBgmVolumeChange(bgmVolume + 0.1)}
                          className={`min-h-[44px] min-w-[44px] px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-yellow-300 rounded border border-slate-600 font-bold cursor-pointer ${isMobile ? 'text-[24px] leading-[18px]' : 'text-sm'}`}
                        >
                          +
                        </button>
                      </div>

                      {/* Presets and Toggle */}
                      <div className={`flex flex-wrap items-center gap-2 ${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs md:text-sm'}`}>
                        <button
                          onClick={handleToggleBgm}
                          className={`min-h-[44px] px-3 py-1 rounded border font-bold cursor-pointer transition-all ${
                            bgmEnabled 
                              ? 'bg-green-700 text-white border-green-400 shadow-[0_0_8px_rgba(34,197,94,0.5)]' 
                              : 'bg-red-800 text-slate-300 border-red-500'
                          }`}
                        >
                          {bgmEnabled ? 'MUSICA ATIVA' : 'MUSICA DESATIVADA'}
                        </button>
                        {[0.25, 0.50, 0.75, 1.0].map((preset) => (
                          <button
                            key={`bgm_preset_${preset}`}
                            onClick={() => handleBgmVolumeChange(preset)}
                            className={`min-h-[44px] px-3 py-1 rounded border cursor-pointer ${
                              bgmEnabled && Math.abs(bgmVolume - preset) < 0.04
                                ? 'bg-yellow-500 text-slate-950 font-black border-yellow-300'
                                : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-600'
                            }`}
                          >
                            {Math.round(preset * 100)}
                          </button>
                        ))}
                      </div>

                      {/* Music Style Selector: Original vs 16-bit SNES */}
                      <div className="mt-3 pt-3 border-t border-slate-700/80">
                        <div className="flex items-center justify-between mb-2">
                          <span className={`text-yellow-300 font-black ${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs md:text-sm'}`}>ESTILO DA TRILHA SONORA</span>
                          <span className={`text-cyan-300 font-bold ${isMobile ? 'text-[20px] leading-[16px]' : 'text-xs'}`}>
                            {musicStyle === '16bit' ? '16-BIT SNES' : 'ORIGINAL'}
                          </span>
                        </div>
                        <div className={`grid grid-cols-1 sm:grid-cols-2 gap-2 ${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs md:text-sm'}`}>
                          <button
                            id="title_cfg_music_original"
                            onClick={() => handleSetMusicStyle('original')}
                            className={`min-h-[44px] px-3 py-2 rounded border font-black uppercase text-left flex items-center gap-2 cursor-pointer transition-all ${
                              musicStyle === 'original'
                                ? 'bg-yellow-500 text-slate-950 border-yellow-200 shadow-[0_0_8px_rgba(234,179,8,0.5)]'
                                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-600'
                            }`}
                          >
                            <span>{musicStyle === 'original' ? '►' : ''}</span>
                            <span>ORIGINAL - PIXEL REMASTER</span>
                          </button>
                          <button
                            id="title_cfg_music_16bit"
                            onClick={() => handleSetMusicStyle('16bit')}
                            className={`min-h-[44px] px-3 py-2 rounded border font-black uppercase text-left flex items-center gap-2 cursor-pointer transition-all ${
                              musicStyle === '16bit'
                                ? 'bg-yellow-500 text-slate-950 border-yellow-200 shadow-[0_0_8px_rgba(234,179,8,0.5)]'
                                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-600'
                            }`}
                          >
                            <span>{musicStyle === '16bit' ? '►' : ''}</span>
                            <span>CLASSICO 16-BIT SNES</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* SFX section */}
                    <div className="bg-black/30 p-3 rounded-lg border border-slate-600/60">
                      <div className="flex items-center justify-between border-b border-slate-500 pb-1 mb-2">
                        <span className={`text-yellow-400 ${isMobile ? 'text-[24px] leading-[18px]' : 'text-base md:text-xl'}`}>EFEITOS SONOROS 16-BIT</span>
                        <span className={`text-cyan-300 font-bold ${isMobile ? 'text-[22px] leading-[18px]' : 'text-sm md:text-base'}`}>
                          {sfxEnabled ? `VOLUME: ${Math.round(sfxVolume * 100)}` : 'MUDO'}
                        </span>
                      </div>
                      <p className={`text-slate-300 mb-3 ${isMobile ? 'text-[20px] leading-[18px]' : 'text-xs md:text-sm leading-snug'}`}>
                        Sons de menus, ataques com espadas, golpes, magias e impactos.
                      </p>

                      {/* SFX Slider */}
                      <div className="flex items-center gap-3 mb-3">
                        <button
                          onClick={() => handleSfxVolumeChange(sfxVolume - 0.1)}
                          className={`min-h-[44px] min-w-[44px] px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-yellow-300 rounded border border-slate-600 font-bold cursor-pointer ${isMobile ? 'text-[24px] leading-[18px]' : 'text-sm'}`}
                        >
                          -
                        </button>
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.05"
                          value={sfxEnabled ? sfxVolume : 0}
                          onChange={(e) => handleSfxVolumeChange(parseFloat(e.target.value))}
                          className="w-full accent-yellow-400 cursor-pointer h-3 bg-slate-700 rounded-lg"
                        />
                        <button
                          onClick={() => handleSfxVolumeChange(sfxVolume + 0.1)}
                          className={`min-h-[44px] min-w-[44px] px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-yellow-300 rounded border border-slate-600 font-bold cursor-pointer ${isMobile ? 'text-[24px] leading-[18px]' : 'text-sm'}`}
                        >
                          +
                        </button>
                      </div>

                      {/* Presets and Toggle */}
                      <div className={`flex flex-wrap items-center gap-2 ${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs md:text-sm'}`}>
                        <button
                          onClick={handleToggleSound}
                          className={`min-h-[44px] px-3 py-1 rounded border font-bold cursor-pointer transition-all ${
                            sfxEnabled 
                              ? 'bg-green-700 text-white border-green-400 shadow-[0_0_8px_rgba(34,197,94,0.5)]' 
                              : 'bg-red-800 text-slate-300 border-red-500'
                          }`}
                        >
                          {sfxEnabled ? 'EFEITOS ATIVOS' : 'EFEITOS DESATIVADOS'}
                        </button>
                        {[0.25, 0.50, 0.75, 1.0].map((preset) => (
                          <button
                            key={`sfx_preset_${preset}`}
                            onClick={() => handleSfxVolumeChange(preset)}
                            className={`min-h-[44px] px-3 py-1 rounded border cursor-pointer ${
                              sfxEnabled && Math.abs(sfxVolume - preset) < 0.04
                                ? 'bg-yellow-500 text-slate-950 font-black border-yellow-300'
                                : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-600'
                            }`}
                          >
                            {Math.round(preset * 100)}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className={`${isMobile ? 'text-[20px] leading-[16px]' : 'text-xs'} text-slate-400 border-t border-slate-700 pt-2 mt-3`}>
                    STATUS ATUAL: BGM {bgmEnabled ? `${Math.round(bgmVolume * 100)}` : 'MUDO'} - TRILHA {musicStyle === '16bit' ? '16-BIT SNES' : 'ORIGINAL'} | SFX {sfxEnabled ? `${Math.round(sfxVolume * 100)}` : 'MUDO'}
                  </div>
                </div>
              )}

              {/* Option 4: TEXTOS INSTANTANEOS */}
              {activeOption === 'TEXT' && (
                <div className="flex flex-col h-full justify-between">
                  <div>
                    <div className={`border-b border-slate-500 pb-1 mb-3 text-yellow-400 ${isMobile ? 'text-[26px] leading-[20px]' : 'text-base md:text-xl'}`}>
                      TEXTOS INSTANTANEOS
                    </div>
                    <p className={`text-slate-300 mb-4 ${isMobile ? 'text-[22px] leading-[20px]' : 'text-xs sm:text-sm'}`}>
                      Define se as falas dos personagens aparecem aos poucos letra por letra ou de forma instantanea.
                    </p>
                    <div className={`flex flex-col gap-2 ${isMobile ? 'text-[24px] leading-[18px]' : 'text-lg sm:text-xl md:text-2xl'}`}>
                      <button
                        id="title_cfg_instant_text_off"
                        onClick={() => handleSetInstantText(false)}
                        className="min-h-[48px] flex items-center text-left hover:bg-white/20 p-2 rounded text-white cursor-pointer"
                      >
                        <span className="w-8 text-yellow-400">{!instantText ? '►' : ''}</span> DESLIGADO - TEXTO GRADUAL
                      </button>
                      <button
                        id="title_cfg_instant_text_on"
                        onClick={() => handleSetInstantText(true)}
                        className="min-h-[48px] flex items-center text-left hover:bg-white/20 p-2 rounded text-white cursor-pointer"
                      >
                        <span className="w-8 text-yellow-400">{instantText ? '►' : ''}</span> LIGADO - TEXTO INSTANTANEO
                      </button>
                    </div>
                  </div>
                  <div className={`${isMobile ? 'text-[20px] leading-[16px]' : 'text-xs'} text-slate-400 border-t border-slate-700 pt-2`}>
                    MODO ATUAL: {instantText ? 'TEXTO INSTANTANEO LIGADO' : 'TEXTO GRADUAL ATIVO'}
                  </div>
                </div>
              )}

              {/* Option 4B: ENCONTROS ALEATORIOS */}
              {activeOption === 'ENCOUNTERS' && (
                <div className="flex flex-col h-full justify-between">
                  <div>
                    <div className={`border-b border-slate-500 pb-1 mb-3 text-yellow-400 ${isMobile ? 'text-[26px] leading-[20px]' : 'text-base md:text-xl'}`}>
                      ENCONTROS ALEATORIOS
                    </div>
                    <p className={`text-slate-300 mb-4 ${isMobile ? 'text-[22px] leading-[20px]' : 'text-xs sm:text-sm'}`}>
                      Define se batalhas aleatorias ocorrem ao explorar o mapa mundi e masmorras. Sub-chefes e chefes continuam ativos.
                    </p>
                    <div className={`flex flex-col gap-2 ${isMobile ? 'text-[24px] leading-[18px]' : 'text-lg sm:text-xl md:text-2xl'}`}>
                      <button
                        id="title_cfg_encounters_on"
                        onClick={() => handleSetRandomEncounters(true)}
                        className="min-h-[48px] flex items-center text-left hover:bg-white/20 p-2 rounded text-white cursor-pointer"
                      >
                        <span className="w-8 text-yellow-400">{randomEncounters ? '►' : ''}</span> LIGADO - ENCONTROS ATIVOS
                      </button>
                      <button
                        id="title_cfg_encounters_off"
                        onClick={() => handleSetRandomEncounters(false)}
                        className="min-h-[48px] flex items-center text-left hover:bg-white/20 p-2 rounded text-white cursor-pointer"
                      >
                        <span className="w-8 text-yellow-400">{!randomEncounters ? '►' : ''}</span> DESLIGADO - SO CHEFES E SUB-CHEFES
                      </button>
                    </div>
                  </div>
                  <div className={`${isMobile ? 'text-[20px] leading-[16px]' : 'text-xs'} text-slate-400 border-t border-slate-700 pt-2`}>
                    MODO ATUAL: {randomEncounters ? 'ENCONTROS ATIVOS' : 'SO CHEFES E SUB-CHEFES'}
                  </div>
                </div>
              )}

              {/* Option 5: CONTROLES */}
              {activeOption === 'CONTROLS' && (
                <div className="flex flex-col h-full justify-between">
                  <div>
                    <div className={`border-b border-slate-500 pb-1 mb-3 text-yellow-400 ${isMobile ? 'text-[26px] leading-[20px]' : 'text-base md:text-xl'}`}>
                      GUIA DE COMANDOS
                    </div>
                    {isMobile ? (
                      <div className="flex flex-col gap-3 text-[22px] leading-[20px] text-slate-200">
                        <div className="flex items-start gap-2">
                          <span className="text-yellow-400 font-bold shrink-0">D-PAD:</span>
                          <span className="text-slate-300">Deslize ou toque para caminhar no mapa e na batalha</span>
                        </div>
                        <div className="flex items-start gap-2">
                          <span className="text-yellow-400 font-bold shrink-0">MAPA:</span>
                          <span className="text-slate-300">Toque para andar ou escolha alvos na luta</span>
                        </div>
                        <div className="flex items-start gap-2">
                          <span className="text-yellow-400 font-bold shrink-0">ACAO:</span>
                          <span className="text-slate-300">Falar com NPCs, abrir portas, baus e escadas</span>
                        </div>
                        <div className="flex items-start gap-2">
                          <span className="text-yellow-400 font-bold shrink-0">MENU:</span>
                          <span className="text-slate-300">Abre inventario, equipe, salvar e opcoes</span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-2.5 text-sm sm:text-base md:text-lg text-slate-200">
                        <div className="flex items-center gap-2">
                          <span className="text-yellow-400"></span>
                          <span className="text-white font-bold">WASD / SETAS:</span>
                          <span className="text-slate-300">Mover no mapa e menus</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-yellow-400"></span>
                          <span className="text-white font-bold">ENTER / ESPACO:</span>
                          <span className="text-slate-300">Confirmar e Interagir</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-yellow-400"></span>
                          <span className="text-white font-bold">ESC / TECLA M:</span>
                          <span className="text-slate-300">Menu Pause / Voltar</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-yellow-400"></span>
                          <span className="text-white font-bold">MOUSE:</span>
                          <span className="text-slate-300">Totalmente jogavel por cliques</span>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className={`${isMobile ? 'text-[20px] leading-[16px]' : 'text-xs'} text-slate-400 border-t border-slate-700 pt-2`}>
                    {isMobile ? 'OTIMIZADO PARA TOQUE NA TELA' : 'SUPORTE TOTAL A TECLADO E MOUSE'}
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
