import React, { useEffect, useState } from 'react';
import { soundFX, bgm } from '../utils/audio';
import type { MusicStyle } from '../utils/music';
import { useDeviceMode } from '../context/DeviceModeContext';
import { useInstantTextSetting } from '../utils/textSettings';
import { useLanguage } from '../utils/languageSettings';
import { getAllSaveSlots, SaveSlotData } from '../utils/saveSystem';

export type FF6ConfigMode = 'title' | 'pause';

interface FF6ConfigPanelProps {
  mode: FF6ConfigMode;
  onClose: () => void;
  randomEncountersEnabled?: boolean;
  onToggleRandomEncounters?: (enabled: boolean) => void;
  // Title-screen save management
  onDeleteSave?: (slotId?: number) => void;
  hasSave?: boolean;
  suspendKeyboard?: boolean;
}

const VOLUME_STEPS = [0, 25, 50, 75, 100] as const;

const nearestVolumeStep = (vol: number, enabled: boolean): number => {
  if (!enabled) return 0;
  const pct = Math.round(vol * 100);
  let best = 100;
  let bestDiff = Infinity;
  for (const s of VOLUME_STEPS) {
    const diff = Math.abs(pct - s);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = s;
    }
  }
  return best;
};

// Classic SNES white glove pointer matching WorldMenu
const GloveCursor: React.FC<{ visible: boolean }> = ({ visible }) => {
  if (!visible) return <span className="inline-block w-6 sm:w-7 shrink-0" />;
  return (
    <span className="inline-flex items-center justify-center w-6 sm:w-7 shrink-0 animate-[pulse_1.2s_infinite] select-none">
      <svg width="24" height="18" viewBox="0 0 26 20" fill="none" className="drop-shadow-[2px_2px_0_#000000]">
        <path
          d="M22 7H14V4C14 2.5 13 1.5 11.5 1.5C10.5 1.5 9.5 2 9 3L5 8.5C4.5 9 4 10 4 11.5C4 14 6 16.5 9 17.5C11 18 14 18 16 17.5C17.5 17 18.5 16 19 14.5L22 11C23 10.5 23.5 9.5 23.5 8.5C23.5 7.5 23 7 22 7Z"
          fill="#ffffff"
          stroke="#0f172a"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M9 10H14M9 13H13" stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    </span>
  );
};

export const FF6ConfigPanel: React.FC<FF6ConfigPanelProps> = ({
  mode,
  onClose,
  randomEncountersEnabled,
  onToggleRandomEncounters,
  onDeleteSave,
  hasSave,
  suspendKeyboard = false,
}) => {
  const { deviceMode, setDeviceMode, isMobile } = useDeviceMode();

  const [bgmEnabled, setBgmEnabled] = useState<boolean>(() => bgm.enabled);
  const [bgmVolume, setBgmVolume] = useState<number>(() => bgm.getVolume());
  const [musicStyle, setMusicStyle] = useState<MusicStyle>(() => bgm.getStyle());
  const [sfxEnabled, setSfxEnabled] = useState<boolean>(() => soundFX.enabled);
  const [sfxVolume, setSfxVolume] = useState<number>(() => soundFX.getVolume());
  const [instantText, setInstantText] = useInstantTextSetting();
  const [language, setLanguage] = useLanguage();
  const en = language === 'en';
  const [randomEncounters, setRandomEncounters] = useState<boolean>(() => {
    if (typeof randomEncountersEnabled === 'boolean') return randomEncountersEnabled;
    if (typeof window !== 'undefined') return localStorage.getItem('eldoria_random_encounters') !== 'false';
    return true;
  });

  const [saveSlots, setSaveSlots] = useState<(SaveSlotData | null)[]>(() => getAllSaveSlots());
  const [selectedSaveSlotFocus, setSelectedSaveSlotFocus] = useState<number>(1);
  const [confirmDeleteSlot, setConfirmDeleteSlot] = useState<number | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const rowIds = mode === 'title'
    ? ['device', 'language', 'bgm_toggle', 'bgm_vol', 'music_style', 'sfx_toggle', 'sfx_vol', 'text_speed', 'encounters', 'delete_save'] as const
    : ['device', 'language', 'bgm_toggle', 'bgm_vol', 'music_style', 'sfx_toggle', 'sfx_vol', 'text_speed', 'encounters'] as const;

  type RowId = typeof rowIds[number];
  const [focusedRow, setFocusedRow] = useState<RowId>('device');

  useEffect(() => {
    setBgmEnabled(bgm.enabled);
    setBgmVolume(bgm.getVolume());
    setMusicStyle(bgm.getStyle());
    setSfxEnabled(soundFX.enabled);
    setSfxVolume(soundFX.getVolume());
    setSaveSlots(getAllSaveSlots());
  }, [hasSave]);

  useEffect(() => {
    if (typeof randomEncountersEnabled === 'boolean') {
      setRandomEncounters(randomEncountersEnabled);
    }
  }, [randomEncountersEnabled]);

  const applyBgmToggle = (enable: boolean) => {
    if (bgm.enabled !== enable) {
      const next = bgm.toggle();
      setBgmEnabled(next);
    } else {
      bgm.enabled = enable;
      setBgmEnabled(enable);
    }
    if (enable && bgmVolume <= 0) {
      bgm.setVolume(0.75);
      setBgmVolume(0.75);
    }
    if (soundFX.enabled) soundFX.playSelect();
  };

  const applyBgmStep = (stepPct: number) => {
    if (stepPct <= 0) {
      if (bgm.enabled) bgm.toggle();
      bgm.setVolume(0);
      setBgmEnabled(false);
      setBgmVolume(0);
    } else {
      const vol = stepPct / 100;
      if (!bgm.enabled) bgm.toggle();
      bgm.setVolume(vol);
      setBgmEnabled(true);
      setBgmVolume(vol);
    }
    if (soundFX.enabled) soundFX.playCursor();
  };

  const applyMusicStyle = (style: MusicStyle) => {
    if (soundFX.enabled) soundFX.playSelect();
    bgm.setStyle(style);
    setMusicStyle(style);
  };

  const applySfxToggle = (enable: boolean) => {
    soundFX.enabled = enable;
    setSfxEnabled(enable);
    if (enable) {
      if (sfxVolume <= 0) {
        soundFX.setVolume(0.75);
        setSfxVolume(0.75);
      }
      soundFX.playSelect();
    }
  };

  const applySfxStep = (stepPct: number) => {
    if (stepPct <= 0) {
      soundFX.enabled = false;
      soundFX.setVolume(0);
      setSfxEnabled(false);
      setSfxVolume(0);
    } else {
      const vol = stepPct / 100;
      soundFX.enabled = true;
      soundFX.setVolume(vol);
      setSfxEnabled(true);
      setSfxVolume(vol);
      soundFX.playCursor();
    }
  };

  const applyInstantText = (enabled: boolean) => {
    setInstantText(enabled);
    if (soundFX.enabled) soundFX.playSelect();
  };

  const applyRandomEncounters = (enabled: boolean) => {
    setRandomEncounters(enabled);
    if (typeof window !== 'undefined') {
      localStorage.setItem('eldoria_random_encounters', String(enabled));
    }
    onToggleRandomEncounters?.(enabled);
    if (soundFX.enabled) soundFX.playSelect();
  };

  const handleConfirmDeleteSlot = (slotId: number) => {
    soundFX.playCancel();
    onDeleteSave?.(slotId);
    setSaveSlots(getAllSaveSlots());
    setConfirmDeleteSlot(null);
    setStatusNotice(en ? `Slot ${slotId} deleted` : `Slot ${slotId} apagado com sucesso`);
    window.setTimeout(() => setStatusNotice(null), 2600);
  };

  const activeBgmStep = nearestVolumeStep(bgmVolume, bgmEnabled);
  const activeSfxStep = nearestVolumeStep(sfxVolume, sfxEnabled);

  useEffect(() => {
    if (suspendKeyboard) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (confirmDeleteSlot !== null) {
        if (e.key === 'Escape' || e.key === 'n' || e.key === 'N') {
          e.preventDefault();
          e.stopPropagation();
          soundFX.playCancel();
          setConfirmDeleteSlot(null);
          return;
        }
        if (e.key === 'Enter' || e.key === ' ' || e.key === 's' || e.key === 'S' || e.key === 'y' || e.key === 'Y') {
          e.preventDefault();
          e.stopPropagation();
          handleConfirmDeleteSlot(confirmDeleteSlot);
          return;
        }
        return;
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        soundFX.playCancel();
        onClose();
        return;
      }

      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        soundFX.playCursor();
        setFocusedRow(prev => {
          const idx = rowIds.indexOf(prev);
          return rowIds[(idx - 1 + rowIds.length) % rowIds.length];
        });
        return;
      }

      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        soundFX.playCursor();
        setFocusedRow(prev => {
          const idx = rowIds.indexOf(prev);
          return rowIds[(idx + 1) % rowIds.length];
        });
        return;
      }

      const isLeft = e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A';
      const isRight = e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D';
      const isEnter = e.key === 'Enter' || e.key === ' ';
      if (!isLeft && !isRight && !isEnter) return;

      e.preventDefault();
      const dir = isLeft ? -1 : 1;

      switch (focusedRow) {
        case 'device': {
          soundFX.playSelect();
          setDeviceMode(deviceMode === 'pc' ? 'mobile' : 'pc');
          break;
        }
        case 'language': {
          soundFX.playSelect();
          setLanguage(language === 'pt' ? 'en' : 'pt');
          break;
        }
        case 'bgm_toggle': {
          applyBgmToggle(!bgmEnabled);
          break;
        }
        case 'bgm_vol': {
          const idx = VOLUME_STEPS.indexOf(activeBgmStep as typeof VOLUME_STEPS[number]);
          const nextIdx = isEnter
            ? (idx + 1) % VOLUME_STEPS.length
            : Math.max(0, Math.min(VOLUME_STEPS.length - 1, idx + dir));
          applyBgmStep(VOLUME_STEPS[nextIdx]);
          break;
        }
        case 'music_style': {
          applyMusicStyle(musicStyle === 'original' ? '16bit' : 'original');
          break;
        }
        case 'sfx_toggle': {
          applySfxToggle(!sfxEnabled);
          break;
        }
        case 'sfx_vol': {
          const idx = VOLUME_STEPS.indexOf(activeSfxStep as typeof VOLUME_STEPS[number]);
          const nextIdx = isEnter
            ? (idx + 1) % VOLUME_STEPS.length
            : Math.max(0, Math.min(VOLUME_STEPS.length - 1, idx + dir));
          applySfxStep(VOLUME_STEPS[nextIdx]);
          break;
        }
        case 'text_speed': {
          applyInstantText(!instantText);
          break;
        }
        case 'encounters': {
          applyRandomEncounters(!randomEncounters);
          break;
        }
        case 'delete_save': {
          if (isLeft || isRight) {
            soundFX.playCursor();
            setSelectedSaveSlotFocus(prev => {
              const next = prev + dir;
              if (next < 1) return 3;
              if (next > 3) return 1;
              return next;
            });
          } else if (isEnter) {
            if (saveSlots[selectedSaveSlotFocus - 1]) {
              soundFX.playSelect();
              setConfirmDeleteSlot(selectedSaveSlotFocus);
            } else {
              soundFX.playCancel();
            }
          }
          break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    suspendKeyboard,
    confirmDeleteSlot,
    focusedRow,
    deviceMode,
    language,
    setLanguage,
    bgmEnabled,
    activeBgmStep,
    musicStyle,
    sfxEnabled,
    activeSfxStep,
    instantText,
    randomEncounters,
    selectedSaveSlotFocus,
    saveSlots,
    onClose,
  ]);

  const labelCls = `text-[#00f0ff] font-black uppercase tracking-wider drop-shadow-[2px_2px_0_#000] shrink-0 ${
    isMobile ? 'text-[20px] leading-[18px] w-[88px]' : 'text-lg sm:text-2xl md:text-[26px] leading-[22px] w-[118px] sm:w-[190px] md:w-[210px]'
  }`;

  const optionCls = (selected: boolean, disabled: boolean = false) =>
    `${isMobile ? 'min-h-[44px] px-2 py-1 text-[20px] leading-[18px] rounded' : 'min-h-[44px] sm:min-h-[38px] px-2 sm:px-1.5 py-1 text-lg sm:text-2xl md:text-[26px] leading-[22px] rounded'} font-black uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap drop-shadow-[2px_2px_0_#000] ${
      disabled
        ? 'text-slate-600 cursor-not-allowed'
        : selected
        ? isMobile
          ? 'text-white bg-white/15 border border-cyan-300/60'
          : 'text-white'
        : 'text-slate-400/80 hover:text-slate-200 border border-transparent'
    }`;

  return (
    <div className={`relative w-full max-w-3xl mx-auto select-none font-mono ${isMobile ? 'mt-4' : 'mt-3 sm:mt-4'}`}>
      {/* Floating top-right FF6 Config title window matching classic SNES Config */}
      <div
        className={`absolute right-3 sm:right-6 z-10 rounded-lg border-[3px] border-[#cbd5e1] shadow-[inset_0_0_0_2px_#050518,0_4px_12px_rgba(0,0,0,0.85)] ${
          isMobile ? '-top-4 px-4 py-1' : '-top-5 px-5 sm:px-7 py-1.5'
        }`}
        style={{
          background: 'linear-gradient(to bottom, #4b5bd4 0%, #27328a 55%, #121856 100%)',
        }}
      >
        <span
          className={`text-[#00f0ff] font-black uppercase tracking-widest drop-shadow-[2px_2px_0_#000] ${
            isMobile ? 'text-[23px] leading-[18px]' : 'text-2xl sm:text-3xl leading-none'
          }`}
        >
          Config
        </span>
      </div>

      {/* Main Single FF6 Blue Gradient Panel */}
      <div
        id="ff6_classic_config_window"
        className={`relative rounded-lg border-[3px] border-[#cbd5e1] shadow-[inset_0_0_0_2px_#050518,0_10px_30px_rgba(0,0,0,0.9)] flex flex-col justify-between ${
          isMobile ? 'px-2.5 pt-4 pb-2.5 gap-1 max-h-[82dvh] overflow-y-auto custom-scrollbar' : 'px-4 sm:px-8 pt-6 pb-4 gap-1.5 max-h-[88dvh] overflow-y-auto custom-scrollbar'
        }`}
        style={{
          background: 'linear-gradient(to bottom, #4354c7 0%, #28348a 35%, #121856 70%, #030424 100%)',
        }}
      >
        {/* Top subtle back action */}
        <div className="flex items-center justify-between gap-2 pb-1">
          <button
            id="ff6_config_back_btn"
            type="button"
            onClick={() => {
              soundFX.playCancel();
              onClose();
            }}
            className={`text-yellow-300 hover:text-white font-black uppercase tracking-wider drop-shadow-[2px_2px_0_#000] cursor-pointer min-h-[44px] px-2 flex items-center ${
              isMobile ? 'text-[22px] leading-[18px]' : 'text-lg sm:text-xl leading-none'
            }`}
          >
            {isMobile ? (en ? 'Back' : 'Voltar') : (en ? 'Back - ESC' : 'Voltar - ESC')}
          </button>

          {statusNotice && (
            <span className={`text-green-300 font-black uppercase drop-shadow-[1px_1px_0_#000] text-right ${
              isMobile ? 'text-[19px] leading-[17px]' : 'text-base sm:text-lg'
            }`}>
              {statusNotice}
            </span>
          )}
        </div>

        {/* Classic Tabular Rows */}
        <div className="flex flex-col gap-0.5 sm:gap-1">
          {/* 1. Tela / Display */}
          <div
            onMouseEnter={() => setFocusedRow('device')}
            className="flex items-center py-0.5 min-h-[44px]"
          >
            <span className={labelCls}>{en ? 'Display' : 'Tela'}</span>
            {!isMobile && <GloveCursor visible={focusedRow === 'device'} />}
            <div className={`flex items-center flex-wrap ${isMobile ? 'gap-2.5 flex-1' : 'gap-4 sm:gap-10'}`}>
              <button
                id="cfg_opt_device_pc"
                type="button"
                onClick={() => {
                  setFocusedRow('device');
                  soundFX.playSelect();
                  setDeviceMode('pc');
                }}
                className={optionCls(deviceMode === 'pc')}
              >
                PC
              </button>
              <button
                id="cfg_opt_device_mobile"
                type="button"
                onClick={() => {
                  setFocusedRow('device');
                  soundFX.playSelect();
                  setDeviceMode('mobile');
                }}
                className={optionCls(deviceMode === 'mobile')}
              >
                {en ? 'Mobile' : 'Celular'}
              </button>
            </div>
          </div>

          {/* 1b. Idioma / Language */}
          <div
            onMouseEnter={() => setFocusedRow('language')}
            className="flex items-center py-0.5 min-h-[44px]"
          >
            <span className={labelCls}>{en ? 'Language' : 'Idioma'}</span>
            {!isMobile && <GloveCursor visible={focusedRow === 'language'} />}
            <div className={`flex items-center flex-wrap ${isMobile ? 'gap-2.5 flex-1' : 'gap-4 sm:gap-10'}`}>
              <button
                id="cfg_opt_lang_pt"
                type="button"
                onClick={() => {
                  setFocusedRow('language');
                  soundFX.playSelect();
                  setLanguage('pt');
                }}
                className={optionCls(language === 'pt')}
              >
                Portugues
              </button>
              <button
                id="cfg_opt_lang_en"
                type="button"
                onClick={() => {
                  setFocusedRow('language');
                  soundFX.playSelect();
                  setLanguage('en');
                }}
                className={optionCls(language === 'en')}
              >
                English
              </button>
            </div>
          </div>

          {/* 2. Música / Music */}
          <div
            onMouseEnter={() => setFocusedRow('bgm_toggle')}
            className="flex items-center py-0.5 min-h-[44px]"
          >
            <span className={labelCls}>{en ? 'Music' : 'Música'}</span>
            {!isMobile && <GloveCursor visible={focusedRow === 'bgm_toggle'} />}
            <div className={`flex items-center flex-wrap ${isMobile ? 'gap-2.5 flex-1' : 'gap-4 sm:gap-10'}`}>
              <button
                id="cfg_opt_bgm_on"
                type="button"
                onClick={() => {
                  setFocusedRow('bgm_toggle');
                  applyBgmToggle(true);
                }}
                className={optionCls(bgmEnabled)}
              >
                {en ? 'On' : 'Ligada'}
              </button>
              <button
                id="cfg_opt_bgm_off"
                type="button"
                onClick={() => {
                  setFocusedRow('bgm_toggle');
                  applyBgmToggle(false);
                }}
                className={optionCls(!bgmEnabled)}
              >
                {en ? 'Off' : 'Mudo'}
              </button>
            </div>
          </div>

          {/* 3. Vol. BGM */}
          <div
            onMouseEnter={() => setFocusedRow('bgm_vol')}
            className="flex items-center py-0.5 min-h-[44px]"
          >
            <span className={labelCls}>{en ? 'BGM Vol' : 'Vol. BGM'}</span>
            {!isMobile && <GloveCursor visible={focusedRow === 'bgm_vol'} />}
            <div className={`flex items-center flex-wrap tabular-nums ${isMobile ? 'gap-1 flex-1' : 'gap-2 sm:gap-6'}`}>
              {VOLUME_STEPS.map(step => (
                <button
                  key={`cfg_bgm_step_${step}`}
                  id={`cfg_opt_bgm_vol_${step}`}
                  type="button"
                  onClick={() => {
                    setFocusedRow('bgm_vol');
                    applyBgmStep(step);
                  }}
                  className={optionCls(activeBgmStep === step)}
                >
                  {step}
                </button>
              ))}
            </div>
          </div>

          {/* 4. Trilha / OST */}
          <div
            onMouseEnter={() => setFocusedRow('music_style')}
            className="flex items-center py-0.5 min-h-[44px]"
          >
            <span className={labelCls}>{en ? 'OST' : 'Trilha'}</span>
            {!isMobile && <GloveCursor visible={focusedRow === 'music_style'} />}
            <div className={`flex items-center flex-wrap ${isMobile ? 'gap-2.5 flex-1' : 'gap-4 sm:gap-10'}`}>
              <button
                id="cfg_opt_style_original"
                type="button"
                onClick={() => {
                  setFocusedRow('music_style');
                  applyMusicStyle('original');
                }}
                className={optionCls(musicStyle === 'original')}
              >
                Original
              </button>
              <button
                id="cfg_opt_style_16bit"
                type="button"
                onClick={() => {
                  setFocusedRow('music_style');
                  applyMusicStyle('16bit');
                }}
                className={optionCls(musicStyle === '16bit')}
              >
                16-Bit
              </button>
            </div>
          </div>

          {/* 5. Sons / SFX */}
          <div
            onMouseEnter={() => setFocusedRow('sfx_toggle')}
            className="flex items-center py-0.5 min-h-[44px]"
          >
            <span className={labelCls}>{en ? 'SFX' : 'Sons'}</span>
            {!isMobile && <GloveCursor visible={focusedRow === 'sfx_toggle'} />}
            <div className={`flex items-center flex-wrap ${isMobile ? 'gap-2.5 flex-1' : 'gap-4 sm:gap-10'}`}>
              <button
                id="cfg_opt_sfx_on"
                type="button"
                onClick={() => {
                  setFocusedRow('sfx_toggle');
                  applySfxToggle(true);
                }}
                className={optionCls(sfxEnabled)}
              >
                {en ? 'On' : 'Ligado'}
              </button>
              <button
                id="cfg_opt_sfx_off"
                type="button"
                onClick={() => {
                  setFocusedRow('sfx_toggle');
                  applySfxToggle(false);
                }}
                className={optionCls(!sfxEnabled)}
              >
                {en ? 'Off' : 'Mudo'}
              </button>
            </div>
          </div>

          {/* 6. Vol. SFX */}
          <div
            onMouseEnter={() => setFocusedRow('sfx_vol')}
            className="flex items-center py-0.5 min-h-[44px]"
          >
            <span className={labelCls}>{en ? 'SFX Vol' : 'Vol. SFX'}</span>
            {!isMobile && <GloveCursor visible={focusedRow === 'sfx_vol'} />}
            <div className={`flex items-center flex-wrap tabular-nums ${isMobile ? 'gap-1 flex-1' : 'gap-2 sm:gap-6'}`}>
              {VOLUME_STEPS.map(step => (
                <button
                  key={`cfg_sfx_step_${step}`}
                  id={`cfg_opt_sfx_vol_${step}`}
                  type="button"
                  onClick={() => {
                    setFocusedRow('sfx_vol');
                    applySfxStep(step);
                  }}
                  className={optionCls(activeSfxStep === step)}
                >
                  {step}
                </button>
              ))}
            </div>
          </div>

          {/* 7. Diálogo / Dialog */}
          <div
            onMouseEnter={() => setFocusedRow('text_speed')}
            className="flex items-center py-0.5 min-h-[44px]"
          >
            <span className={labelCls}>{en ? 'Dialog' : 'Diálogo'}</span>
            {!isMobile && <GloveCursor visible={focusedRow === 'text_speed'} />}
            <div className={`flex items-center flex-wrap ${isMobile ? 'gap-2 flex-1' : 'gap-4 sm:gap-10'}`}>
              <button
                id="cfg_opt_text_gradual"
                type="button"
                onClick={() => {
                  setFocusedRow('text_speed');
                  applyInstantText(false);
                }}
                className={optionCls(!instantText)}
              >
                {en ? 'Normal' : 'Gradual'}
              </button>
              <button
                id="cfg_opt_text_instant"
                type="button"
                onClick={() => {
                  setFocusedRow('text_speed');
                  applyInstantText(true);
                }}
                className={optionCls(instantText)}
              >
                {en ? 'Instant' : 'Instantaneo'}
              </button>
            </div>
          </div>

          {/* 8. Encontros / Battles */}
          <div
            onMouseEnter={() => setFocusedRow('encounters')}
            className="flex items-center py-0.5 min-h-[44px]"
          >
            <span className={labelCls}>{en ? 'Battles' : 'Encontros'}</span>
            {!isMobile && <GloveCursor visible={focusedRow === 'encounters'} />}
            <div className={`flex items-center flex-wrap ${isMobile ? 'gap-2 flex-1' : 'gap-4 sm:gap-10'}`}>
              <button
                id="cfg_opt_encounters_on"
                type="button"
                onClick={() => {
                  setFocusedRow('encounters');
                  applyRandomEncounters(true);
                }}
                className={optionCls(randomEncounters)}
              >
                {en ? 'Active' : 'Ativos'}
              </button>
              <button
                id="cfg_opt_encounters_off"
                type="button"
                onClick={() => {
                  setFocusedRow('encounters');
                  applyRandomEncounters(false);
                }}
                className={optionCls(!randomEncounters)}
              >
                {en ? 'Boss Only' : 'So Chefes'}
              </button>
            </div>
          </div>

          {/* 9A. Title mode: Apagar Save */}
          {mode === 'title' && (
            <div
              onMouseEnter={() => setFocusedRow('delete_save')}
              className="flex items-center py-0.5 min-h-[44px]"
            >
              <span className={labelCls}>{en ? 'Erase Save' : 'Apagar Save'}</span>
              {!isMobile && <GloveCursor visible={focusedRow === 'delete_save'} />}
              <div className={`flex items-center flex-wrap ${isMobile ? 'gap-1.5 flex-1' : 'gap-3 sm:gap-7'}`}>
                {[1, 2, 3].map(slotId => {
                  const slotData = saveSlots[slotId - 1];
                  const occupied = Boolean(slotData);
                  const isSlotSelected = focusedRow === 'delete_save' && selectedSaveSlotFocus === slotId;
                  return (
                    <button
                      key={`cfg_del_slot_${slotId}`}
                      id={`cfg_opt_delete_slot_${slotId}`}
                      type="button"
                      disabled={!occupied}
                      onClick={() => {
                        setFocusedRow('delete_save');
                        setSelectedSaveSlotFocus(slotId);
                        if (!occupied) {
                          soundFX.playCancel();
                          return;
                        }
                        soundFX.playSelect();
                        setConfirmDeleteSlot(slotId);
                      }}
                      className={optionCls(occupied && (confirmDeleteSlot === slotId || isSlotSelected), !occupied)}
                    >
                      Slot {slotId}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

        </div>

        {/* Inline confirmation line when deleting a save slot */}
        {mode === 'title' && confirmDeleteSlot !== null && (
          <div className="mt-2 pt-2 border-t border-white/25 flex flex-wrap items-center justify-between gap-2">
            <span className={`text-red-300 font-black uppercase drop-shadow-[1px_1px_0_#000] ${
              isMobile ? 'text-[20px] leading-[18px]' : 'text-lg sm:text-xl'
            }`}>
              {en ? `Erase Slot ${confirmDeleteSlot}?` : `Apagar Slot ${confirmDeleteSlot}?`}
            </span>
            <div className="flex items-center gap-3 sm:gap-6">
              <button
                id={`cfg_confirm_delete_slot_${confirmDeleteSlot}`}
                type="button"
                onClick={() => handleConfirmDeleteSlot(confirmDeleteSlot)}
                className={`text-red-300 hover:text-white font-black uppercase cursor-pointer drop-shadow-[1px_1px_0_#000] min-h-[44px] px-3 ${
                  isMobile ? 'text-[21px] leading-[18px]' : 'text-xl sm:text-2xl'
                }`}
              >
                {en ? 'Yes' : 'Sim'}
              </button>
              <button
                id="cfg_cancel_delete_slot"
                type="button"
                onClick={() => {
                  soundFX.playCancel();
                  setConfirmDeleteSlot(null);
                }}
                className={`text-slate-200 hover:text-white font-black uppercase cursor-pointer drop-shadow-[1px_1px_0_#000] min-h-[44px] px-3 ${
                  isMobile ? 'text-[21px] leading-[18px]' : 'text-xl sm:text-2xl'
                }`}
              >
                {en ? 'No' : 'Nao'}
              </button>
            </div>
          </div>
        )}

        {/* Single quiet controls footer line */}
        <div className={`mt-1.5 pt-2 border-t border-white/20 text-slate-300 font-bold uppercase tracking-wide flex flex-wrap items-center justify-between gap-2 ${
          isMobile ? 'text-[17px] leading-[17px]' : 'text-sm sm:text-base'
        }`}>
          <span>
            {isMobile
              ? (en ? 'Tap D-Pad and Map to explore and battle' : 'Toque no D-Pad e Mapa para explorar e lutar')
              : mode === 'pause'
              ? (en ? 'Arrows or WASD: Move | Enter: Confirm | M or ESC: Back' : 'Setas ou WASD: Mover | Enter: Confirmar | M ou ESC: Voltar')
              : (en ? 'Arrows or WASD: Move | Enter: Confirm | ESC: Back' : 'Setas ou WASD: Mover | Enter: Confirmar | ESC: Voltar')}
          </span>
        </div>
      </div>
    </div>
  );
};
