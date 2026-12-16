import React from 'react';
import { motion, AnimatePresence } from 'motion/react';

export const MAP_TITLES: Record<string, { label: string; subtitle?: string }> = {
  FOREST_PROLOGUE: { label: 'FLORESTA DENSA', subtitle: 'Prologo Cinematico' },
  OVERWORLD: { label: 'CONTINENTE DE ELDORIA', subtitle: 'Mapa do Mundo' },
  TOWN_CORNELIA: { label: 'CIDADE DE CORNELIA', subtitle: 'Area Urbana Fortificada' },
  TOWN_PRAVOCA: { label: 'CIDADE DE PRAVOCA', subtitle: 'Area Portuaria do Leste' },
  TOWN_GAIA: { label: 'CIDADE DE GAIA', subtitle: 'Area Sagrada dos Sabios' },
  INTERIOR_CORNELIA_CASTLE: { label: 'CASTELO DE CORNELIA', subtitle: 'Sala do Trono Real' },
  INTERIOR_CORNELIA_HOUSE: { label: 'RESIDENCIA DE CORNELIA', subtitle: 'Area Residencial' },
  INTERIOR_CORNELIA_SHOP: { label: 'LOJA DE ITENS E MAGIAS', subtitle: 'Area Comercial' },
  INTERIOR_CORNELIA_TOOLSMITH: { label: 'FORJA E FERRAMENTEIRO', subtitle: 'Area Artesanal' },
  INTERIOR_CORNELIA_INN: { label: 'ESTALAGEM DE CORNELIA', subtitle: 'Area de Repouso' },
  INTERIOR_PRAVOCA_HOUSE: { label: 'RESIDENCIA DE PRAVOCA', subtitle: 'Area Residencial' },
  INTERIOR_PRAVOCA_SHOP: { label: 'LOJA DE ITENS DO PORTO', subtitle: 'Area Comercial' },
  INTERIOR_PRAVOCA_TOOLSMITH: { label: 'FORJA DOS MARES', subtitle: 'Area Artesanal' },
  INTERIOR_PRAVOCA_INN: { label: 'ESTALAGEM DO MARINHEIRO', subtitle: 'Area de Repouso' },
  INTERIOR_GAIA_HOUSE: { label: 'RETIRO DA MONTANHA', subtitle: 'Area Residencial' },
  INTERIOR_GAIA_SHOP: { label: 'LOJA CELESTIAL DE GAIA', subtitle: 'Area Comercial' },
  INTERIOR_GAIA_TOOLSMITH: { label: 'FORJA LENDARIA DE GAIA', subtitle: 'Area Artesanal' },
  INTERIOR_GAIA_INN: { label: 'ESTALAGEM DAS ALTURAS', subtitle: 'Area de Repouso' },
  DUNGEON_PRELUDIO_1: { label: 'CAVERNA DO PRELUDIO', subtitle: 'Andar Inferior B1 - Rio Subterraneo' },
  DUNGEON_PRELUDIO_2: { label: 'CAVERNA DO PRELUDIO', subtitle: 'Andar Inferior B2 - Camara do Sentinela' },
  DUNGEON_PRELUDIO_3: { label: 'CAVERNA DO PRELUDIO', subtitle: 'Andar Inferior B3 - Covil da Gargula' },
  DUNGEON_PASSAGEM_1: { label: 'CAVERNA DOS RENEGADOS', subtitle: 'Trecho 1 - Passagem Subterranea' },
  DUNGEON_PASSAGEM_2: { label: 'CAVERNA DOS RENEGADOS', subtitle: 'Trecho 2 - Galeria da Passagem' },
  DUNGEON_DESAFIO_1: { label: 'COLISEU DOS DESAFIOS', subtitle: 'Nivel 1 - Arena Central de Batalhas' },
  DUNGEON_DESAFIO_2: { label: 'PRISAO SECRETA DO COLISEU', subtitle: 'Nivel 2 - Ala Oculta das Celas' },
  DUNGEON_DESAFIO_3: { label: 'PRISAO PROFUNDA', subtitle: 'Nivel 3 - Camara do Carcereiro' },
  DUNGEON_TERRA_1: { label: 'SANTUARIO DA TERRA', subtitle: 'Andar Superior 1F - Ruinas da Montanha' },
  DUNGEON_TERRA_2: { label: 'SANTUARIO DA TERRA', subtitle: 'Andar Inferior B1 - Minas Subterraneas' },
  DUNGEON_TERRA_3: { label: 'SANTUARIO DA TERRA', subtitle: 'Andar Inferior B2 - Altar de Lich' },
  DUNGEON_FOGO_1: { label: 'MONTE GULG', subtitle: 'Andar Inferior B1 - Rios de Lava' },
  DUNGEON_FOGO_2: { label: 'MONTE GULG', subtitle: 'Andar Inferior B2 - Fendas Vulcanicas' },
  DUNGEON_FOGO_3: { label: 'MONTE GULG', subtitle: 'Andar Inferior B3 - Caldeira de Enxofre' },
  DUNGEON_FOGO_4: { label: 'MONTE GULG', subtitle: 'Andar Inferior B4 - Camara de Marilith' },
  DUNGEON_AGUA_1: { label: 'SANTUARIO SUBMERSO', subtitle: 'Andar Inferior B1 - Superficie Aquatica' },
  DUNGEON_AGUA_2: { label: 'SANTUARIO SUBMERSO', subtitle: 'Andar Inferior B2 - Canais Marinhos' },
  DUNGEON_AGUA_3: { label: 'SANTUARIO SUBMERSO', subtitle: 'Andar Inferior B3 - Aquedutos Inundados' },
  DUNGEON_AGUA_4: { label: 'SANTUARIO SUBMERSO', subtitle: 'Andar Inferior B4 - Reservatorios' },
  DUNGEON_AGUA_5: { label: 'SANTUARIO SUBMERSO', subtitle: 'Andar Inferior B5 - Fosso Abissal' },
  DUNGEON_AGUA_6: { label: 'SANTUARIO SUBMERSO', subtitle: 'Andar Inferior B6 - Abismo de Kraken' },
  DUNGEON_AR_1: { label: 'TORRE DA MIRAGEM', subtitle: 'Andar 1F - Atrium Aberto e Sacadas do Sul' },
  DUNGEON_AR_2: { label: 'TORRE DA MIRAGEM', subtitle: 'Andar 2F - Galeria das Nuvens e Sacadas Laterais' },
  DUNGEON_AR_3: { label: 'TORRE DA MIRAGEM', subtitle: 'Andar 3F - Passarelas Suspensas sobre o Ceu' },
  DUNGEON_AR_4: { label: 'TORRE DA MIRAGEM', subtitle: 'Andar 4F - Terracos Aereos e Jardins das Nuvens' },
  DUNGEON_AR_5: { label: 'TORRE DA MIRAGEM', subtitle: 'Andar 5F - Observatorio Aberto dos Ventos' },
  DUNGEON_AR_6: { label: 'TORRE DA MIRAGEM', subtitle: 'Andar 6F - Pinaculo Celeste de Tiamat' },
  DUNGEON_FINAL_1: { label: 'TEMPLO DO CAOS', subtitle: 'Area 1 - Vestibulo das Memorias' },
  DUNGEON_FINAL_2: { label: 'TEMPLO DO CAOS', subtitle: 'Area 2 - Camara de Terra e Fogo' },
  DUNGEON_FINAL_3: { label: 'TEMPLO DO CAOS', subtitle: 'Area 3 - Abismo de Agua e Torre do Ar' },
  DUNGEON_FINAL_4: { label: 'TEMPLO DO CAOS', subtitle: 'Area 4 - Ponte dos Seis Ecos' },
  DUNGEON_FINAL_5: { label: 'TEMPLO DO CAOS', subtitle: 'Area 5 - Trono Primordial de Chaos' },
  SECRET_RIFT: { label: 'FENDA DIMENSIONAL', subtitle: 'Anomalia do Que Nunca Existira' }
};

interface MapTransitionOverlayProps {
  isVisible: boolean;
  label?: string;
  subtitle?: string;
}

export const MapTransitionOverlay: React.FC<MapTransitionOverlayProps> = ({
  isVisible,
  label,
  subtitle,
}) => {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          id="map_transition_overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24, ease: 'easeInOut' }}
          className="fixed inset-0 z-[999] bg-black flex flex-col items-center justify-center px-4 select-none pointer-events-auto"
        >
          {label && (
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 1.03, y: -6 }}
              transition={{ duration: 0.28, delay: 0.05 }}
              className="text-center max-w-[92vw] sm:max-w-xl px-5 py-3.5 sm:px-7 sm:py-4 rounded-xl border-2 border-yellow-500/80 bg-gradient-to-b from-[#0a1140] to-[#02051e] shadow-[0_0_35px_rgba(234,179,8,0.35)]"
            >
              <div className="text-yellow-400 font-mono font-black text-[28px] leading-[24px] sm:text-2xl md:text-3xl tracking-widest uppercase drop-shadow-[0_2px_4px_#000]">
                {label}
              </div>
              {subtitle && (
                <div className="text-slate-300 font-mono font-bold text-[20px] leading-[18px] sm:text-sm tracking-wider mt-1.5 drop-shadow-[0_1px_2px_#000]">
                  {subtitle}
                </div>
              )}
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
