import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../utils/languageSettings';
import { translateText } from '../i18n/translator';

export const MAP_TITLES: Record<string, { label: string; subtitle?: string }> = {
  FOREST_PROLOGUE: { label: 'FLORESTA DENSA', subtitle: 'Prólogo Cinemático' },
  OVERWORLD: { label: 'CONTINENTE DE ELDORIA', subtitle: 'Mapa do Mundo' },
  TOWN_CORNELIA: { label: 'CIDADE DE CORNÉLIA', subtitle: 'Área Urbana Fortificada' },
  TOWN_PRAVOCA: { label: 'CIDADE DE PRAVOCA', subtitle: 'Área Portuária do Leste' },
  TOWN_GAIA: { label: 'CIDADE DE GAIA', subtitle: 'Área Sagrada dos Sábios' },
  INTERIOR_CORNELIA_CASTLE: { label: 'CASTELO DE CORNÉLIA', subtitle: 'Sala do Trono Real' },
  INTERIOR_CORNELIA_HOUSE: { label: 'RESIDÊNCIA DE CORNÉLIA', subtitle: 'Área Residencial' },
  INTERIOR_CORNELIA_SHOP: { label: 'LOJA DE ITENS E MAGIAS', subtitle: 'Área Comercial' },
  INTERIOR_CORNELIA_TOOLSMITH: { label: 'FORJA E FERRAMENTEIRO', subtitle: 'Área Artesanal' },
  INTERIOR_CORNELIA_INN: { label: 'ESTALAGEM DE CORNÉLIA', subtitle: 'Área de Repouso' },
  INTERIOR_PRAVOCA_HOUSE: { label: 'RESIDÊNCIA DE PRAVOCA', subtitle: 'Área Residencial' },
  INTERIOR_PRAVOCA_SHOP: { label: 'LOJA DE ITENS DO PORTO', subtitle: 'Área Comercial' },
  INTERIOR_PRAVOCA_TOOLSMITH: { label: 'FORJA DOS MARES', subtitle: 'Área Artesanal' },
  INTERIOR_PRAVOCA_INN: { label: 'ESTALAGEM DO MARINHEIRO', subtitle: 'Área de Repouso' },
  INTERIOR_GAIA_HOUSE: { label: 'RETIRO DA MONTANHA', subtitle: 'Área Residencial' },
  INTERIOR_GAIA_SHOP: { label: 'LOJA CELESTIAL DE GAIA', subtitle: 'Área Comercial' },
  INTERIOR_GAIA_TOOLSMITH: { label: 'FORJA LENDÁRIA DE GAIA', subtitle: 'Área Artesanal' },
  INTERIOR_GAIA_INN: { label: 'ESTALAGEM DAS ALTURAS', subtitle: 'Área de Repouso' },
  DUNGEON_PRELUDIO_1: { label: 'CAVERNA DO PRELÚDIO', subtitle: 'Andar Inferior B1 - Rio Subterrâneo' },
  DUNGEON_PRELUDIO_2: { label: 'CAVERNA DO PRELÚDIO', subtitle: 'Andar Inferior B2 - Câmara do Sentinela' },
  DUNGEON_PRELUDIO_3: { label: 'CAVERNA DO PRELÚDIO', subtitle: 'Andar Inferior B3 - Covil da Gárgula' },
  DUNGEON_PASSAGEM_1: { label: 'CAVERNA DOS RENEGADOS', subtitle: 'Trecho 1 - Passagem Subterrânea' },
  DUNGEON_PASSAGEM_2: { label: 'CAVERNA DOS RENEGADOS', subtitle: 'Trecho 2 - Galeria da Passagem' },
  DUNGEON_DESAFIO_1: { label: 'COLISEU DOS DESAFIOS', subtitle: 'Nível 1 - Arena Central de Batalhas' },
  DUNGEON_DESAFIO_2: { label: 'PRISÃO SECRETA DO COLISEU', subtitle: 'Nível 2 - Ala Oculta das Celas' },
  DUNGEON_DESAFIO_3: { label: 'PRISÃO PROFUNDA', subtitle: 'Nível 3 - Câmara do Carcereiro' },
  DUNGEON_TERRA_1: { label: 'SANTUÁRIO DA TERRA', subtitle: 'Andar Superior 1F - Ruínas da Montanha' },
  DUNGEON_TERRA_2: { label: 'SANTUÁRIO DA TERRA', subtitle: 'Andar Inferior B1 - Minas Subterrâneas' },
  DUNGEON_TERRA_3: { label: 'SANTUÁRIO DA TERRA', subtitle: 'Andar Inferior B2 - Altar de Lich' },
  DUNGEON_FOGO_1: { label: 'MONTE GULG', subtitle: 'Andar Inferior B1 - Rios de Lava' },
  DUNGEON_FOGO_2: { label: 'MONTE GULG', subtitle: 'Andar Inferior B2 - Fendas Vulcânicas' },
  DUNGEON_FOGO_3: { label: 'MONTE GULG', subtitle: 'Andar Inferior B3 - Caldeira de Enxofre' },
  DUNGEON_FOGO_4: { label: 'MONTE GULG', subtitle: 'Andar Inferior B4 - Câmara de Marilith' },
  DUNGEON_AGUA_1: { label: 'SANTUÁRIO SUBMERSO', subtitle: 'Andar Inferior B1 - Superfície Aquática' },
  DUNGEON_AGUA_2: { label: 'SANTUÁRIO SUBMERSO', subtitle: 'Andar Inferior B2 - Canais Marinhos' },
  DUNGEON_AGUA_3: { label: 'SANTUÁRIO SUBMERSO', subtitle: 'Andar Inferior B3 - Aquedutos Inundados' },
  DUNGEON_AGUA_4: { label: 'SANTUÁRIO SUBMERSO', subtitle: 'Andar Inferior B4 - Reservatórios' },
  DUNGEON_AGUA_5: { label: 'SANTUÁRIO SUBMERSO', subtitle: 'Andar Inferior B5 - Fosso Abissal' },
  DUNGEON_AGUA_6: { label: 'SANTUÁRIO SUBMERSO', subtitle: 'Andar Inferior B6 - Abismo de Kraken' },
  DUNGEON_AR_1: { label: 'TORRE DA MIRAGEM', subtitle: 'Andar 1F - Átrio Aberto e Sacadas do Sul' },
  DUNGEON_AR_2: { label: 'TORRE DA MIRAGEM', subtitle: 'Andar 2F - Galeria das Nuvens e Sacadas Laterais' },
  DUNGEON_AR_3: { label: 'TORRE DA MIRAGEM', subtitle: 'Andar 3F - Passarelas Suspensas sobre o Céu' },
  DUNGEON_AR_4: { label: 'TORRE DA MIRAGEM', subtitle: 'Andar 4F - Terraços Aéreos e Jardins das Nuvens' },
  DUNGEON_AR_5: { label: 'TORRE DA MIRAGEM', subtitle: 'Andar 5F - Observatório Aberto dos Ventos' },
  DUNGEON_AR_6: { label: 'TORRE DA MIRAGEM', subtitle: 'Andar 6F - Pináculo Celeste de Tiamat' },
  DUNGEON_FINAL_1: { label: 'TEMPLO DO CAOS', subtitle: 'Área 1 - Vestíbulo das Memórias' },
  DUNGEON_FINAL_2: { label: 'TEMPLO DO CAOS', subtitle: 'Área 2 - Câmara de Terra e Fogo' },
  DUNGEON_FINAL_3: { label: 'TEMPLO DO CAOS', subtitle: 'Área 3 - Abismo de Água e Torre do Ar' },
  DUNGEON_FINAL_4: { label: 'TEMPLO DO CAOS', subtitle: 'Área 4 - Ponte dos Seis Ecos' },
  DUNGEON_FINAL_5: { label: 'TEMPLO DO CAOS', subtitle: 'Área 5 - Trono Primordial de Chaos' },
  SECRET_RIFT: { label: 'FENDA DIMENSIONAL', subtitle: 'Anomalia do Que Nunca Existirá' }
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
  const [language] = useLanguage();
  const displayLabel = label ? translateText(label, language) : undefined;
  const displaySubtitle = subtitle ? translateText(subtitle, language) : undefined;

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
          {displayLabel && (
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 1.03, y: -6 }}
              transition={{ duration: 0.28, delay: 0.05 }}
              className="text-center max-w-[92vw] sm:max-w-xl px-5 py-3.5 sm:px-7 sm:py-4 rounded-xl border-2 border-yellow-500/80 bg-gradient-to-b from-[#0a1140] to-[#02051e] shadow-[0_0_35px_rgba(234,179,8,0.35)]"
            >
              <div className="text-yellow-400 font-mono font-black text-[28px] leading-[24px] sm:text-2xl md:text-3xl tracking-widest uppercase drop-shadow-[0_2px_4px_#000]">
                {displayLabel}
              </div>
              {displaySubtitle && (
                <div className="text-slate-300 font-mono font-bold text-[20px] leading-[18px] sm:text-sm tracking-wider mt-1.5 drop-shadow-[0_1px_2px_#000]">
                  {displaySubtitle}
                </div>
              )}
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
