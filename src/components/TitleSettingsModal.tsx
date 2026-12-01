import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { soundFX, bgm } from '../utils/audio';
import type { MusicStyle } from '../utils/music';
import { getAllSaveSlots } from '../utils/saveSystem';
import { useDeviceMode } from '../context/DeviceModeContext';

interface TitleSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  hasSave: boolean;
  onDeleteSave: () => void;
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
  const [activeOption, setActiveOption] = useState<'DELETE_SAVE' | 'DEVICE' | 'AUDIO' | 'ENCOUNTERS' | 'TEXT_SPEED' | 'DIFFICULTY' | 'CONTROLS'>('DELETE_SAVE');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteSuccess, setDeleteSuccess] = useState(false);
  const [sfxEnabled, setSfxEnabled] = useState(soundFX.enabled);
  const [bgmEnabled, setBgmEnabled] = useState(bgm.enabled);
  const [musicStyle, setMusicStyle] = useState<MusicStyle>(() => bgm.getStyle());
  const [bgmVolume, setBgmVolume] = useState<number>(() => bgm.getVolume());
  const [sfxVolume, setSfxVolume] = useState<number>(() => soundFX.getVolume());
  const [randomEncounters, setRandomEncounters] = useState<boolean>(() => {
    if (typeof randomEncountersEnabled === 'boolean') return randomEncountersEnabled;
    return localStorage.getItem('eldoria_random_encounters') !== 'false';
  });
  const [textSpeed, setTextSpeed] = useState<'normal' | 'fast' | 'instant'>(() => {
    return (localStorage.getItem('eldoria_text_speed') as any) || 'normal';
  });
  const [difficulty, setDifficulty] = useState<'normal' | 'hard'>(() => {
    return (localStorage.getItem('eldoria_difficulty') as any) || 'normal';
  });

  // Extract saved game metadata if exists
  const [saveDetails, setSaveDetails] = useState<{
    heroesCount?: number;
    gold?: number;
    steps?: number;
    time?: string;
  } | null>(null);

  useEffect(() => {
    if (isOpen) {
      setActiveOption('DELETE_SAVE');
      setConfirmDelete(false);
      setDeleteSuccess(false);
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
      const slots = getAllSaveSlots();
      const activeSlots = slots.filter((s): s is NonNullable<typeof s> => s !== null && !!s.player);
      if (activeSlots.length > 0) {
        const first = activeSlots[0];
        const timeSec = first.playTimeSeconds || 0;
        const hours = Math.floor(timeSec / 3600);
        const mins = Math.floor((timeSec % 3600) / 60);
        const timeStr = `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
        setSaveDetails({
          heroesCount: first.player?.party?.length || 4,
          gold: first.player?.gold || 0,
          steps: first.totalSteps || 0,
          time: timeStr,
        });
      } else {
        setSaveDetails(null);
      }
    }
  }, [isOpen, hasSave]);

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

  const handleSetSpeed = (spd: 'normal' | 'fast' | 'instant') => {
    soundFX.playSelect();
    setTextSpeed(spd);
    localStorage.setItem('eldoria_text_speed', spd);
  };

  const handleSetDifficulty = (diff: 'normal' | 'hard') => {
    soundFX.playSelect();
    setDifficulty(diff);
    localStorage.setItem('eldoria_difficulty', diff);
  };

  const handleSetRandomEncounters = (enabled: boolean) => {
    soundFX.playSelect();
    setRandomEncounters(enabled);
    localStorage.setItem('eldoria_random_encounters', String(enabled));
    onToggleRandomEncounters?.(enabled);
  };

  const handleExecuteDelete = () => {
    soundFX.playCancel();
    onDeleteSave();
    setSaveDetails(null);
    setConfirmDelete(false);
    setDeleteSuccess(true);
    setTimeout(() => {
      setDeleteSuccess(false);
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
            <div className="flex items-center gap-2 text-lg sm:text-2xl md:text-3xl text-white font-mono font-black tracking-wider drop-shadow-[0_2px_2px_rgba(0,0,0,1)]">
              <span className="text-yellow-400"></span>
              <span>CONFIGURACOES</span>
            </div>
              <button
              id="title_settings_back_btn"
              onClick={() => {
                soundFX.playCancel();
                onClose();
              }}
              className="text-yellow-400 hover:text-white text-sm sm:text-lg md:text-xl font-mono font-black uppercase cursor-pointer transition-colors min-h-[44px] px-2 flex items-center"
            >
               {isMobile ? 'VOLTAR' : 'VOLTAR - ESC'}
            </button>
          </div>

          {/* Body: Two Combat HUD Panels */}
          <div className={`flex flex-col md:flex-row gap-2 md:gap-3 flex-1 min-h-0 ${isMobile ? 'overflow-hidden' : 'min-h-[300px] md:min-h-[350px]'}`}>
            {/* Left Panel: Action Menu */}
            <div 
              id="combat_style_action_menu"
              className={`w-full md:w-5/12 rounded-lg border-[4px] border-slate-200 p-2 md:p-3 flex shadow-[inset_0_0_0_2px_#000,0_4px_6px_rgba(0,0,0,0.5)] gap-1 shrink-0 ${isMobile ? 'flex-row overflow-x-auto flex-nowrap text-xs sm:text-sm' : 'flex-col text-lg sm:text-xl md:text-2xl'}`}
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
                id="cfg_btn_speed"
                className={`flex items-center text-left hover:bg-white/20 p-2 rounded text-white cursor-pointer transition-colors shrink-0 min-h-[44px] whitespace-nowrap ${
                  activeOption === 'TEXT_SPEED' ? 'text-yellow-300 bg-white/10' : ''
                }`}
                onClick={() => {
                  soundFX.playCursor();
                  setActiveOption('TEXT_SPEED');
                }}
              >
                <span className={`${isMobile ? 'w-5' : 'w-7'} text-yellow-400 font-mono font-black`}>
                  {activeOption === 'TEXT_SPEED' ? '►' : ''}
                </span> 
                Velocidade
              </button>

              <button 
                id="cfg_btn_diff"
                className={`flex items-center text-left hover:bg-white/20 p-2 rounded text-white cursor-pointer transition-colors shrink-0 min-h-[44px] whitespace-nowrap ${
                  activeOption === 'DIFFICULTY' ? 'text-yellow-300 bg-white/10' : ''
                }`}
                onClick={() => {
                  soundFX.playCursor();
                  setActiveOption('DIFFICULTY');
                }}
              >
                <span className={`${isMobile ? 'w-5' : 'w-7'} text-yellow-400 font-mono font-black`}>
                  {activeOption === 'DIFFICULTY' ? '►' : ''}
                </span> 
                Dificuldade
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
              {/* Option 1: APAGAR SAVE */}
              {activeOption === 'DELETE_SAVE' && (
                <div className="flex flex-col h-full justify-between">
                  <div>
                    <div className="flex items-center justify-between border-b border-slate-500 pb-1 mb-3">
                      <span className="text-yellow-400 text-base md:text-xl">GERENCIAR ARQUIVO DE SAVE</span>
                      <span className={`text-xs md:text-sm px-2 py-0.5 rounded border ${
                        hasSave ? 'bg-green-700 text-white border-green-400' : 'bg-slate-800 text-slate-400 border-slate-600'
                      }`}>
                        {hasSave ? 'SAVE ATIVO' : 'SEM DADOS'}
                      </span>
                    </div>

                    {hasSave && saveDetails ? (
                      <div className="flex flex-col gap-1.5 text-sm md:text-lg text-slate-200 border-b border-slate-700/80 pb-3">
                        <div className="flex justify-between">
                          <span className="text-slate-300">EQUIPE:</span>
                          <span className="text-yellow-400 font-bold">{saveDetails.heroesCount} HEROIS</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-300">OURO ACUMULADO:</span>
                          <span className="text-yellow-400 font-bold">{saveDetails.gold} GP</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-300">PASSOS TOTAIS:</span>
                          <span className="text-cyan-300 font-bold">{saveDetails.steps}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-300">TEMPO DE JOGO:</span>
                          <span className="text-cyan-300 font-bold">{saveDetails.time}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="text-slate-300 text-sm md:text-base py-2">
                        Nenhum arquivo de progresso salvo encontrado. Inicie um Novo Jogo para criar um save.
                      </div>
                    )}
                  </div>

                  {/* Commands / Sub-Actions */}
                  <div className="mt-4 pt-2 border-t border-slate-700/80">
                    {hasSave ? (
                      !confirmDelete ? (
                        <button
                          id="title_delete_save_btn"
                          onClick={() => {
                            soundFX.playSelect();
                            setConfirmDelete(true);
                          }}
                          className="w-full flex items-center text-left hover:bg-white/20 p-2 rounded text-red-400 hover:text-white font-mono uppercase font-black text-base sm:text-lg md:text-xl cursor-pointer"
                        >
                          <span className="w-8 text-yellow-400"></span> APAGAR DADOS - DELETAR SAVE
                        </button>
                      ) : (
                        <div className="flex flex-col gap-2 p-2 border-2 border-red-500 bg-black/70 rounded">
                          <div className="text-red-300 text-xs sm:text-sm font-black">
                            CONFIRMA APAGAR DEFINITIVAMENTE O SAVE?
                          </div>
                          <button
                            id="title_confirm_delete_save_btn"
                            onClick={handleExecuteDelete}
                            className="flex items-center text-left hover:bg-red-800/50 p-2 rounded text-red-400 hover:text-white font-mono uppercase font-black text-base sm:text-lg cursor-pointer"
                          >
                            <span className="w-8 text-yellow-400"></span> SIM - APAGAR PERMANENTEMENTE
                          </button>
                          <button
                            onClick={() => {
                              soundFX.playCancel();
                              setConfirmDelete(false);
                            }}
                            className="flex items-center text-left hover:bg-white/20 p-2 rounded text-slate-300 hover:text-white font-mono uppercase font-black text-base sm:text-lg cursor-pointer"
                          >
                            <span className="w-8"></span> NAO - CANCELAR
                          </button>
                        </div>
                      )
                    ) : (
                      <span className="text-xs text-slate-400">STATUS: PRONTO</span>
                    )}

                    {deleteSuccess && (
                      <div className="mt-2 text-green-400 text-sm md:text-base font-black animate-pulse">
                        SAVE APAGADO COM SUCESSO!
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Option 1B: MODO DE TELA / DISPOSITIVO */}
              {activeOption === 'DEVICE' && (
                <div className="flex flex-col h-full justify-between">
                  <div>
                    <div className="border-b border-slate-500 pb-1 mb-3 text-yellow-400 text-base md:text-xl">
                      MODO DE TELA E CONTROLES
                    </div>
                    <p className="text-slate-300 text-xs sm:text-sm mb-4 leading-snug">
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
                        <div className="flex items-center gap-2 text-sm sm:text-base md:text-lg font-black">
                          <span className="text-yellow-400">{deviceMode === 'pc' ? '►' : ''}</span>
                          <span>PC - TECLADO E MOUSE</span>
                        </div>
                        <span className="text-xs text-slate-300 font-normal normal-case mt-0.5">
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
                        <div className="flex items-center gap-2 text-sm sm:text-base md:text-lg font-black">
                          <span className="text-cyan-300">{deviceMode === 'mobile' ? '►' : ''}</span>
                          <span>CELULAR - TOUCH E D-PAD</span>
                        </div>
                        <span className="text-xs text-slate-300 font-normal normal-case mt-0.5">
                          Tela cheia responsiva, D-Pad virtual, toque no mapa e gavetas compactas.
                        </span>
                      </button>
                    </div>
                  </div>
                  <div className="text-xs text-slate-400 border-t border-slate-700 pt-2 mt-3">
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
                        <span className="text-yellow-400 text-base md:text-xl">TRILHA SONORA BGM</span>
                        <span className="text-cyan-300 font-bold text-sm md:text-base">
                          {bgmEnabled ? `VOLUME: ${Math.round(bgmVolume * 100)}` : 'MUDO'}
                        </span>
                      </div>
                      <p className="text-slate-300 text-xs md:text-sm leading-snug mb-3">
                        Musicas originais de Prologo, Overworld, Batalha e Vitoria.
                      </p>
                      
                      {/* BGM Slider */}
                      <div className="flex items-center gap-3 mb-3">
                        <button
                          onClick={() => handleBgmVolumeChange(bgmVolume - 0.1)}
                          className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-yellow-300 rounded border border-slate-600 font-bold cursor-pointer text-sm"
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
                          className="w-full accent-yellow-400 cursor-pointer h-2 bg-slate-700 rounded-lg"
                        />
                        <button
                          onClick={() => handleBgmVolumeChange(bgmVolume + 0.1)}
                          className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-yellow-300 rounded border border-slate-600 font-bold cursor-pointer text-sm"
                        >
                          +
                        </button>
                      </div>

                      {/* Presets and Toggle */}
                      <div className="flex flex-wrap items-center gap-2 text-xs md:text-sm">
                        <button
                          onClick={handleToggleBgm}
                          className={`px-3 py-1 rounded border font-bold cursor-pointer transition-all ${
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
                            className={`px-2.5 py-1 rounded border cursor-pointer ${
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
                          <span className="text-yellow-300 text-xs md:text-sm font-black">ESTILO DA TRILHA SONORA</span>
                          <span className="text-cyan-300 text-xs font-bold">
                            {musicStyle === '16bit' ? '16-BIT SNES' : 'ORIGINAL'}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs md:text-sm">
                          <button
                            id="title_cfg_music_original"
                            onClick={() => handleSetMusicStyle('original')}
                            className={`px-3 py-2 rounded border font-black uppercase text-left flex items-center gap-2 cursor-pointer transition-all ${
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
                            className={`px-3 py-2 rounded border font-black uppercase text-left flex items-center gap-2 cursor-pointer transition-all ${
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
                        <span className="text-yellow-400 text-base md:text-xl">EFEITOS SONOROS 16-BIT</span>
                        <span className="text-cyan-300 font-bold text-sm md:text-base">
                          {sfxEnabled ? `VOLUME: ${Math.round(sfxVolume * 100)}` : 'MUDO'}
                        </span>
                      </div>
                      <p className="text-slate-300 text-xs md:text-sm leading-snug mb-3">
                        Sons de menus, ataques com espadas, golpes, magias e impactos.
                      </p>

                      {/* SFX Slider */}
                      <div className="flex items-center gap-3 mb-3">
                        <button
                          onClick={() => handleSfxVolumeChange(sfxVolume - 0.1)}
                          className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-yellow-300 rounded border border-slate-600 font-bold cursor-pointer text-sm"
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
                          className="w-full accent-yellow-400 cursor-pointer h-2 bg-slate-700 rounded-lg"
                        />
                        <button
                          onClick={() => handleSfxVolumeChange(sfxVolume + 0.1)}
                          className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-yellow-300 rounded border border-slate-600 font-bold cursor-pointer text-sm"
                        >
                          +
                        </button>
                      </div>

                      {/* Presets and Toggle */}
                      <div className="flex flex-wrap items-center gap-2 text-xs md:text-sm">
                        <button
                          onClick={handleToggleSound}
                          className={`px-3 py-1 rounded border font-bold cursor-pointer transition-all ${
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
                            className={`px-2.5 py-1 rounded border cursor-pointer ${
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
                  <div className="text-xs text-slate-400 border-t border-slate-700 pt-2 mt-3">
                    STATUS ATUAL: BGM {bgmEnabled ? `${Math.round(bgmVolume * 100)}` : 'MUDO'} - TRILHA {musicStyle === '16bit' ? '16-BIT SNES' : 'ORIGINAL'} | SFX {sfxEnabled ? `${Math.round(sfxVolume * 100)}` : 'MUDO'}
                  </div>
                </div>
              )}

              {/* Option 3: VELOCIDADE */}
              {activeOption === 'TEXT_SPEED' && (
                <div className="flex flex-col h-full justify-between">
                  <div>
                    <div className="border-b border-slate-500 pb-1 mb-3 text-yellow-400 text-base md:text-xl">
                      VELOCIDADE DE TEXTO E BATALHA
                    </div>
                    <p className="text-slate-300 text-xs sm:text-sm mb-4">
                      Define a cadencia das mensagens de combate e dialogos no mundo.
                    </p>
                    <div className="flex flex-col gap-1 text-lg sm:text-xl md:text-2xl">
                      <button
                        onClick={() => handleSetSpeed('normal')}
                        className="flex items-center text-left hover:bg-white/20 p-2 rounded text-white cursor-pointer"
                      >
                        <span className="w-8 text-yellow-400">{textSpeed === 'normal' ? '►' : ''}</span> 1: VELOCIDADE NORMAL
                      </button>
                      <button
                        onClick={() => handleSetSpeed('fast')}
                        className="flex items-center text-left hover:bg-white/20 p-2 rounded text-white cursor-pointer"
                      >
                        <span className="w-8 text-yellow-400">{textSpeed === 'fast' ? '►' : ''}</span> 2: VELOCIDADE RAPIDA
                      </button>
                      <button
                        onClick={() => handleSetSpeed('instant')}
                        className="flex items-center text-left hover:bg-white/20 p-2 rounded text-white cursor-pointer"
                      >
                        <span className="w-8 text-yellow-400">{textSpeed === 'instant' ? '►' : ''}</span> 3: TEXTO INSTANTANEO
                      </button>
                    </div>
                  </div>
                  <div className="text-xs text-slate-400 border-t border-slate-700 pt-2">
                    CONFIGURACAO ATUAL: {textSpeed.toUpperCase()}
                  </div>
                </div>
              )}

              {/* Option 4: DIFICULDADE */}
              {activeOption === 'DIFFICULTY' && (
                <div className="flex flex-col h-full justify-between">
                  <div>
                    <div className="border-b border-slate-500 pb-1 mb-3 text-yellow-400 text-base md:text-xl">
                      DIFICULDADE DO COMBATE
                    </div>
                    <p className="text-slate-300 text-xs sm:text-sm mb-4">
                      Ajusta os atributos e dano causado pelos monstros nas batalhas.
                    </p>
                    <div className="flex flex-col gap-1 text-lg sm:text-xl md:text-2xl">
                      <button
                        onClick={() => handleSetDifficulty('normal')}
                        className="flex items-center text-left hover:bg-white/20 p-2 rounded text-white cursor-pointer"
                      >
                        <span className="w-8 text-yellow-400">{difficulty === 'normal' ? '►' : ''}</span> CLASSICO - BALANCEADO
                      </button>
                      <button
                        onClick={() => handleSetDifficulty('hard')}
                        className="flex items-center text-left hover:bg-white/20 p-2 rounded text-white cursor-pointer"
                      >
                        <span className="w-8 text-yellow-400">{difficulty === 'hard' ? '►' : ''}</span> DESAFIO - MONSTROS FORTES
                      </button>
                    </div>
                  </div>
                  <div className="text-xs text-slate-400 border-t border-slate-700 pt-2">
                    MODO ATUAL: {difficulty === 'normal' ? 'CLASSICO' : 'DESAFIO - HARD'}
                  </div>
                </div>
              )}

              {/* Option 4B: ENCONTROS ALEATORIOS */}
              {activeOption === 'ENCOUNTERS' && (
                <div className="flex flex-col h-full justify-between">
                  <div>
                    <div className="border-b border-slate-500 pb-1 mb-3 text-yellow-400 text-base md:text-xl">
                      ENCONTROS ALEATORIOS
                    </div>
                    <p className="text-slate-300 text-xs sm:text-sm mb-4">
                      Define se batalhas aleatorias ocorrem ao explorar o mapa mundi e masmorras. Sub-chefes e chefes continuam ativos.
                    </p>
                    <div className="flex flex-col gap-1 text-lg sm:text-xl md:text-2xl">
                      <button
                        id="title_cfg_encounters_on"
                        onClick={() => handleSetRandomEncounters(true)}
                        className="flex items-center text-left hover:bg-white/20 p-2 rounded text-white cursor-pointer"
                      >
                        <span className="w-8 text-yellow-400">{randomEncounters ? '►' : ''}</span> LIGADO - ENCONTROS ATIVOS
                      </button>
                      <button
                        id="title_cfg_encounters_off"
                        onClick={() => handleSetRandomEncounters(false)}
                        className="flex items-center text-left hover:bg-white/20 p-2 rounded text-white cursor-pointer"
                      >
                        <span className="w-8 text-yellow-400">{!randomEncounters ? '►' : ''}</span> DESLIGADO - SO CHEFES E SUB-CHEFES
                      </button>
                    </div>
                  </div>
                  <div className="text-xs text-slate-400 border-t border-slate-700 pt-2">
                    MODO ATUAL: {randomEncounters ? 'ENCONTROS ATIVOS' : 'SO CHEFES E SUB-CHEFES'}
                  </div>
                </div>
              )}

              {/* Option 5: CONTROLES */}
              {activeOption === 'CONTROLS' && (
                <div className="flex flex-col h-full justify-between">
                  <div>
                    <div className="border-b border-slate-500 pb-1 mb-3 text-yellow-400 text-base md:text-xl">
                      GUIA DE COMANDOS
                    </div>
                    {isMobile ? (
                      <div className="flex flex-col gap-2.5 text-xs sm:text-sm text-slate-200">
                        <div className="flex items-center gap-2">
                          <span className="text-yellow-400 font-bold">D-PAD VIRTUAL:</span>
                          <span className="text-slate-300">Deslize ou toque para caminhar no mapa</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-yellow-400 font-bold">TOQUE NO MAPA:</span>
                          <span className="text-slate-300">Caminha automaticamente ate o ponto</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-yellow-400 font-bold">BOTAO ACAO:</span>
                          <span className="text-slate-300">Interage com NPCs, portas, baus e escadas</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-yellow-400 font-bold">MENU SUPERIOR:</span>
                          <span className="text-slate-300">Abre inventario, equipe, mapa e opcoes</span>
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
                  <div className="text-xs text-slate-400 border-t border-slate-700 pt-2">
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
