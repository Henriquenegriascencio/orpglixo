import React, { useEffect } from 'react';
import { soundFX } from '../utils/audio';
import { useDeviceMode } from '../context/DeviceModeContext';

export type BoatPortId = 'CAIS_CHAOS' | 'CAIS_CONTINENTE' | 'CAIS_VULCAO' | 'PORTO_PRAVOCA';

export interface Destination {
  id: BoatPortId;
  name: string;
  subtitle: string;
  x: number;
  y: number;
  mapId: string;
}

const ALL_DESTINATIONS: Destination[] = [
  {
    id: 'CAIS_CHAOS',
    name: 'Ilha do Templo do Caos',
    subtitle: 'Santuario ancestral do portal final no noroeste',
    x: 18,
    y: 14,
    mapId: 'OVERWORLD'
  },
  {
    id: 'CAIS_CONTINENTE',
    name: 'Cais Noroeste do Continente',
    subtitle: 'Extremo norte proximo as dunas e miragem',
    x: 33,
    y: 14,
    mapId: 'OVERWORLD'
  },
  {
    id: 'CAIS_VULCAO',
    name: 'Costa do Vulcao de Gulg',
    subtitle: 'Ancoradouro sul das cinzas vulcanicas',
    x: 145,
    y: 107,
    mapId: 'OVERWORLD'
  },
  {
    id: 'PORTO_PRAVOCA',
    name: 'Porto de Pravoca',
    subtitle: 'Cidade leste dos marinheiros e piratas',
    x: 110,
    y: 78,
    mapId: 'OVERWORLD'
  }
];

interface BoatModalProps {
  currentPort: BoatPortId;
  captainName?: string;
  chaosUnlocked?: boolean;
  onSelectDestination: (dest: Destination) => void;
  onClose: () => void;
}

export const BoatModal: React.FC<BoatModalProps> = ({
  currentPort,
  captainName = 'Barco Ancestral',
  chaosUnlocked = false,
  onSelectDestination,
  onClose
}) => {
  const { isMobile } = useDeviceMode();
  const availableDestinations = ALL_DESTINATIONS.filter(d => d.id !== currentPort);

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

  const handleChoose = (dest: Destination) => {
    if (dest.id === 'CAIS_CHAOS' && !chaosUnlocked) {
      soundFX.playCancel();
      return;
    }
    soundFX.playDoor();
    onSelectDestination(dest);
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex ${isMobile ? 'items-end justify-center p-0' : 'items-center justify-center p-4'} bg-black/60 backdrop-blur-sm select-none`}
      onClick={onClose}
    >
      <div
        id="boat_travel_modal"
        className={`w-full max-w-xl bg-gradient-to-b from-[#1d2794] via-[#151b70] to-[#060930] border-4 border-[#d8d8d8] ${isMobile ? 'rounded-t-2xl max-h-[85dvh] overflow-y-auto p-4' : 'rounded-2xl p-6'} shadow-[0_16px_50px_rgba(0,0,0,0.9),inset_0_0_0_2px_#000028] text-white relative font-mono`}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-blue-400/40 mb-4 gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className={`w-10 h-10 rounded-xl bg-blue-900/90 border border-yellow-400/60 flex items-center justify-center font-black text-yellow-300 shadow-inner shrink-0 ${isMobile ? 'text-[20px] leading-[16px]' : 'text-sm'}`}>
              NAU
            </div>
            <div className="min-w-0">
              <div className={`text-yellow-300 font-black tracking-wider font-mono uppercase drop-shadow-[0_1px_2px_#000] truncate ${isMobile ? 'text-[26px] leading-[20px]' : 'text-base sm:text-lg'}`}>
                {captainName}
              </div>
              <div className={`text-blue-200 font-mono font-bold tracking-wide mt-0.5 ${isMobile ? 'text-[20px] leading-[16px]' : 'text-xs'}`}>
                Travessia Maritima dos Mares de Eldoria
              </div>
            </div>
          </div>
          <button
            onClick={() => {
              soundFX.playCancel();
              onClose();
            }}
            className={`min-h-[44px] px-3 py-1 bg-black/40 hover:bg-black/60 rounded text-slate-300 hover:text-white border border-slate-600 transition-all uppercase shrink-0 ${isMobile ? 'text-[22px] leading-[18px]' : 'text-xs'}`}
          >
            Fechar
          </button>
        </div>

        {/* Message */}
        <p className={`text-slate-200 mb-4 font-bold ${isMobile ? 'text-[22px] leading-[20px]' : 'text-xs sm:text-sm leading-relaxed'}`}>
          As velas estao pandas e o leme firme! Escolha seu destino para navegar pelos oceanos:
        </p>

        {/* Destinations List */}
        <div className="space-y-2.5 mb-5">
          {availableDestinations.map(dest => {
            const isLocked = dest.id === 'CAIS_CHAOS' && !chaosUnlocked;
            return (
              <button
                key={dest.id}
                onClick={() => handleChoose(dest)}
                disabled={isLocked}
                className={`min-h-[52px] w-full text-left p-3.5 rounded-xl border transition-all flex items-center justify-between group shadow-md gap-2 ${
                  isLocked
                    ? 'bg-slate-900/70 border-slate-700/70 opacity-65 cursor-not-allowed'
                    : 'bg-blue-950/70 hover:bg-blue-800/80 border-blue-400/30 hover:border-yellow-400/80'
                }`}
              >
                <div>
                  <div className={`font-black tracking-wide flex items-center gap-2 ${isMobile ? 'text-[24px] leading-[20px]' : 'text-sm'} ${isLocked ? 'text-slate-400' : 'text-yellow-300 group-hover:text-yellow-200'}`}>
                    <span className={`inline-block w-2 h-2 rotate-45 shrink-0 ${isLocked ? 'bg-slate-500' : 'bg-yellow-400'}`} />
                    <span>{dest.name}</span>
                  </div>
                  <div className={`mt-1 ${isMobile ? 'text-[20px] leading-[18px]' : 'text-xs'} ${isLocked ? 'text-slate-400' : 'text-blue-200'}`}>
                    {isLocked
                      ? 'Reuna os 4 cristais e reencontre o Velho Sabio em Gaia primeiro'
                      : dest.subtitle}
                  </div>
                </div>
                {isLocked ? (
                  <div className={`${isMobile ? 'text-[20px] leading-[16px]' : 'text-xs'} text-red-400 font-bold uppercase shrink-0`}>
                    Bloqueado
                  </div>
                ) : (
                  <div className={`${isMobile ? 'text-[22px] leading-[18px] opacity-100' : 'text-xs opacity-0 group-hover:opacity-100'} text-yellow-400 transition-opacity font-bold shrink-0`}>
                    Zarpar &gt;
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Footer */}
        <div className={`flex items-center justify-between pt-3 border-t border-blue-900/80 text-blue-300 ${isMobile ? 'text-[20px] leading-[16px]' : 'text-xs'}`}>
          <span>{isMobile ? 'Toque em um porto' : 'ESC para cancelar'}</span>
          <button
            onClick={() => {
              soundFX.playCancel();
              onClose();
            }}
            className={`min-h-[44px] px-2 text-slate-300 hover:text-white underline ${isMobile ? 'text-[20px] leading-[16px]' : 'text-xs'}`}
          >
            Permanecer em terra firme
          </button>
        </div>
      </div>
    </div>
  );
};
