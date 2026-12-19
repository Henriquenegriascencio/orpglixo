import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { MapId } from '../types';
import { CUTSCENES_DATA } from '../constants';
import { FF6_SOUND_KEYS, soundFX, bgm } from '../utils/audio';
import type { MusicStyle, MusicTrack } from '../utils/music';
import { clearAllGameSaves, formatSaveTime, getAllSaveSlots, getLocationName, SaveSlotData } from '../utils/saveSystem';
import { SaveEditorPanel } from './SaveEditorPanel';

export type DevPartyPreset = 'lv1' | 'lv25' | 'lv50' | 'lifye';

export interface DevTestRoomProps {
  isOpen: boolean;
  onClose: () => void;
  partyPreset: DevPartyPreset;
  onChangePartyPreset: (preset: DevPartyPreset) => void;
  onTestCutscene: (cutsceneId: string) => void;
  onTestPrologue: () => void;
  onTestCredits: () => void;
  onTestCharCreation: () => void;
  onTestGameOver: () => void;
  onWarpToMap: (mapId: MapId) => void;
  onLaunchBossCombat: (bossKey: string) => void;
  onLaunchRandomCombat: (mapId: MapId) => void;
  onTestTreasureModal: () => void;
  onTestToast: () => void;
  randomEncountersEnabled: boolean;
  onToggleRandomEncounters: (enabled: boolean) => void;
  lifyeUnlocked: boolean;
  onToggleLifyeUnlocked: (unlocked: boolean) => void;
  onSavesCleared?: () => void;
  suspendEscape?: boolean;
}

type DevTab = 'MUSIC' | 'SFX' | 'CUTSCENES' | 'MAPS' | 'COMBAT' | 'SAVES' | 'TOOLS';
type SfxCategory = 'ALL' | 'SYSTEM' | 'ATTACK' | 'MAGIC' | 'STATUS' | 'BOSS';
type CutsceneCategory = 'ALL' | 'PROLOGUE' | 'TOWNS' | 'ELEMENTALS' | 'CHAOS' | 'SECRET';

interface TrackEntry {
  id: Exclude<MusicTrack, null>;
  label: string;
  context: string;
}

const TRACK_ENTRIES: TrackEntry[] = [
  { id: 'prologue', label: 'PRÓLOGO - OMEN', context: 'Texto inicial e história' },
  { id: 'overworld', label: 'MAPA MUNDI - TERRA THEME', context: 'Exploração do continente' },
  { id: 'town', label: 'CIDADE - KIDS RUN THROUGH THE CITY', context: 'Cornélia, Pravoca e Gaia' },
  { id: 'lockes_theme', label: 'TEMA DE LOCKE', context: 'Reencontros e evolução' },
  { id: 'searching_for_friends', label: 'SEARCHING FOR FRIENDS', context: 'Travessia rumo a Chaos' },
  { id: 'battle', label: 'BATALHA NORMAL', context: 'Encontros aleatórios' },
  { id: 'boss', label: 'BATALHA DE CHEFE', context: 'Chefes de masmorra' },
  { id: 'boss_metamorphosis', label: 'METAMORPHOSIS', context: 'Chaos Fase 1 e Fenda Secreta' },
  { id: 'final_boss', label: 'CHEFE FINAL - DANCING MAD', context: 'Chaos Fase 2 e 7 Heróis' },
  { id: 'victory', label: 'FANFARRA DE VITÓRIA', context: 'Tela de pós-combate' },
  { id: 'dungeon_prelude', label: 'CAVERNA DO PRELÚDIO - DARK WORLD', context: 'Prelúdio, Passagem e Desafio' },
  { id: 'dungeon_water', label: 'MINAS E TEMPLO DA ÁGUA', context: 'Santuário Submerso' },
  { id: 'dungeon_earth', label: 'SANTUÁRIO DA TERRA', context: 'Catacumbas e Sepulcro' },
  { id: 'dungeon_fire', label: 'MONTE GULG - FOGO', context: 'Vulcão de Marilith' },
  { id: 'dungeon_wind', label: 'TORRE DA MIRAGEM - AR', context: 'Fortaleza de Tiamat' },
  { id: 'dungeon_chaos', label: 'TEMPLO DO CAOS', context: 'Masmorra Final' },
  { id: 'balance_is_restored', label: 'BALANCE IS RESTORED', context: 'Celebração e Créditos Finais' },
];

const SFX_META: Record<string, { label: string; cat: Exclude<SfxCategory, 'ALL'> }> = {
  cursor: { label: 'Cursor Menu', cat: 'SYSTEM' },
  select: { label: 'Confirmar / Selecionar', cat: 'SYSTEM' },
  cancel: { label: 'Cancelar / Erro', cat: 'SYSTEM' },
  turn_start: { label: 'Início de Turno', cat: 'SYSTEM' },
  save: { label: 'Salvar Jogo', cat: 'SYSTEM' },
  levelup: { label: 'Subir de Nível', cat: 'SYSTEM' },
  menu_heal: { label: 'Curar no Menu', cat: 'SYSTEM' },
  door: { label: 'Abrir Porta', cat: 'SYSTEM' },
  stairs: { label: 'Subir / Descer Escada', cat: 'SYSTEM' },
  chest_close: { label: 'Fechar Baú / Portão', cat: 'SYSTEM' },
  battle_start: { label: 'Início de Batalha', cat: 'SYSTEM' },
  runaway: { label: 'Fugir da Batalha', cat: 'SYSTEM' },
  attack: { label: 'Espada / Ataque Normal', cat: 'ATTACK' },
  hit: { label: 'Impacto / Hit', cat: 'ATTACK' },
  huge_attack: { label: 'Golpe Pesado / Crítico', cat: 'ATTACK' },
  punch: { label: 'Soco / Artes Marciais', cat: 'ATTACK' },
  laser: { label: 'Feixe / Rifle Laser', cat: 'ATTACK' },
  miss: { label: 'Errou / Esquiva', cat: 'ATTACK' },
  small_explosion: { label: 'Explosão Pequena', cat: 'ATTACK' },
  explosion: { label: 'Explosão Média', cat: 'ATTACK' },
  canon_explosion: { label: 'Explosão de Canhão', cat: 'ATTACK' },
  distant_boom: { label: 'Estrondo Distante', cat: 'ATTACK' },
  fire: { label: 'Brasa - Fogo 1', cat: 'MAGIC' },
  fire2: { label: 'Incêndio - Fogo 2', cat: 'MAGIC' },
  fire3: { label: 'Fogo Supremo - Fogo 3', cat: 'MAGIC' },
  inferno: { label: 'Inferno', cat: 'MAGIC' },
  little_inferno: { label: 'Pequeno Inferno', cat: 'MAGIC' },
  bolt: { label: 'Trovoada - Raio 1', cat: 'MAGIC' },
  bolt2: { label: 'Trovão - Raio 2', cat: 'MAGIC' },
  bolt3: { label: 'Tempestade - Raio 3', cat: 'MAGIC' },
  ice: { label: 'Gelo 1', cat: 'MAGIC' },
  ice2: { label: 'Geada - 2 Partes', cat: 'MAGIC' },
  ice2_part2: { label: 'Geada - Parte 2', cat: 'MAGIC' },
  ice3: { label: 'Nevasca - Gelo 3', cat: 'MAGIC' },
  wind: { label: 'Vento / Aero', cat: 'MAGIC' },
  earthquake: { label: 'Sismo / Terremoto', cat: 'MAGIC' },
  flare: { label: 'Flare Arcano', cat: 'MAGIC' },
  comet: { label: 'Cometa', cat: 'MAGIC' },
  meteor: { label: 'Meteoro', cat: 'MAGIC' },
  holy: { label: 'Fade / Sagrado', cat: 'MAGIC' },
  ultima: { label: 'Ultima', cat: 'MAGIC' },
  esper_attack: { label: 'Ataque Esper', cat: 'MAGIC' },
  dragon_esper: { label: 'Rugido Dragão Esper', cat: 'MAGIC' },
  dragon_attack: { label: 'Ataque Dragão', cat: 'MAGIC' },
  magic: { label: 'Magia Genérica', cat: 'MAGIC' },
  magic_cast_black: { label: 'Conjuração Negra 1', cat: 'MAGIC' },
  magic_cast_black2: { label: 'Conjuração Negra 2', cat: 'MAGIC' },
  magic_cast_white: { label: 'Conjuração Branca', cat: 'MAGIC' },
  magic_cast_effect: { label: 'Conjuração Efeito', cat: 'MAGIC' },
  cure: { label: 'Cura 1', cat: 'STATUS' },
  cure2: { label: 'Cura 2', cat: 'STATUS' },
  heal: { label: 'Cura Base', cat: 'STATUS' },
  life: { label: 'Vida / Reviver', cat: 'STATUS' },
  curative_item: { label: 'Item Curativo', cat: 'STATUS' },
  phoenix_down: { label: 'Phoenix Down', cat: 'STATUS' },
  elixir: { label: 'Elixir', cat: 'STATUS' },
  protect: { label: 'Escudo / Protect', cat: 'STATUS' },
  shell: { label: 'Fúria / Shell', cat: 'STATUS' },
  haste: { label: 'Pressa / Haste', cat: 'STATUS' },
  sleep: { label: 'Sono / Confusão', cat: 'STATUS' },
  poison: { label: 'Veneno', cat: 'STATUS' },
  bio: { label: 'Bio', cat: 'STATUS' },
  break: { label: 'Lentidão / Break', cat: 'STATUS' },
  silence: { label: 'Silêncio', cat: 'STATUS' },
  blind: { label: 'Cegueira / Imp', cat: 'STATUS' },
  drain: { label: 'Dreno 1', cat: 'STATUS' },
  drain2: { label: 'Dreno 2', cat: 'STATUS' },
  demi: { label: 'Demi / Gravidade', cat: 'STATUS' },
  scan: { label: 'Scan / Análise', cat: 'STATUS' },
  runic: { label: 'Barreira Rúnica', cat: 'STATUS' },
  boss_appear: { label: 'Aparição de Chefe', cat: 'BOSS' },
  boss_death: { label: 'Derrota de Chefe', cat: 'BOSS' },
  eerie: { label: 'Som Sombrio / Eerie', cat: 'BOSS' },
  esper: { label: 'Grito Esper', cat: 'BOSS' },
  ghost: { label: 'Tema Fantasma', cat: 'BOSS' },
  mog: { label: 'Moogle Mog', cat: 'BOSS' },
  dice: { label: 'Dado 1', cat: 'BOSS' },
  dice2: { label: 'Dado 2', cat: 'BOSS' },
};

const MAP_GROUPS: { group: string; maps: { id: MapId; label: string }[] }[] = [
  {
    group: 'MUNDO E CIDADES',
    maps: [
      { id: 'OVERWORLD', label: 'Mapa Mundi - Eldoria' },
      { id: 'FOREST_PROLOGUE', label: 'Floresta do Prólogo' },
      { id: 'TOWN_CORNELIA', label: 'Cidade de Cornélia' },
      { id: 'TOWN_PRAVOCA', label: 'Porto de Pravoca' },
      { id: 'TOWN_GAIA', label: 'Aldeia de Gaia' },
    ],
  },
  {
    group: 'INTERIORES',
    maps: [
      { id: 'INTERIOR_CORNELIA_CASTLE', label: 'Castelo de Cornélia' },
      { id: 'INTERIOR_CORNELIA_INN', label: 'Estalagem Cornélia' },
      { id: 'INTERIOR_CORNELIA_SHOP', label: 'Loja Cornélia' },
      { id: 'INTERIOR_CORNELIA_TOOLSMITH', label: 'Ferraria Cornélia' },
      { id: 'INTERIOR_CORNELIA_HOUSE', label: 'Casa Cornélia' },
      { id: 'INTERIOR_PRAVOCA_INN', label: 'Estalagem Pravoca' },
      { id: 'INTERIOR_PRAVOCA_SHOP', label: 'Loja Pravoca' },
      { id: 'INTERIOR_PRAVOCA_TOOLSMITH', label: 'Ferraria Pravoca' },
      { id: 'INTERIOR_PRAVOCA_HOUSE', label: 'Casa Pravoca' },
      { id: 'INTERIOR_GAIA_INN', label: 'Estalagem Gaia' },
      { id: 'INTERIOR_GAIA_SHOP', label: 'Loja Gaia' },
      { id: 'INTERIOR_GAIA_TOOLSMITH', label: 'Ferraria Gaia' },
      { id: 'INTERIOR_GAIA_HOUSE', label: 'Casa Gaia' },
    ],
  },
  {
    group: 'MASMORRAS INICIAIS',
    maps: [
      { id: 'DUNGEON_PRELUDIO_1', label: 'Prelúdio Andar 1' },
      { id: 'DUNGEON_PRELUDIO_2', label: 'Prelúdio Andar 2' },
      { id: 'DUNGEON_PRELUDIO_3', label: 'Prelúdio Andar 3 - Chefe' },
      { id: 'DUNGEON_PASSAGEM_1', label: 'Passagem Renegados 1' },
      { id: 'DUNGEON_PASSAGEM_2', label: 'Passagem Renegados 2' },
      { id: 'DUNGEON_DESAFIO_1', label: 'Cidadela Desafios 1' },
      { id: 'DUNGEON_DESAFIO_2', label: 'Cidadela Desafios 2' },
      { id: 'DUNGEON_DESAFIO_3', label: 'Cidadela Desafios 3 - Chefe' },
    ],
  },
  {
    group: 'TEMPLOS ELEMENTAIS',
    maps: [
      { id: 'DUNGEON_TERRA_1', label: 'Terra Andar 1' },
      { id: 'DUNGEON_TERRA_2', label: 'Terra Andar 2' },
      { id: 'DUNGEON_TERRA_3', label: 'Terra Andar 3 - Lich' },
      { id: 'DUNGEON_FOGO_1', label: 'Fogo Andar 1' },
      { id: 'DUNGEON_FOGO_2', label: 'Fogo Andar 2' },
      { id: 'DUNGEON_FOGO_3', label: 'Fogo Andar 3' },
      { id: 'DUNGEON_FOGO_4', label: 'Fogo Andar 4 - Marilith' },
      { id: 'DUNGEON_AGUA_1', label: 'Água Andar 1' },
      { id: 'DUNGEON_AGUA_3', label: 'Água Andar 3' },
      { id: 'DUNGEON_AGUA_6', label: 'Água Andar 6 - Kraken' },
      { id: 'DUNGEON_AR_1', label: 'Ar Andar 1' },
      { id: 'DUNGEON_AR_3', label: 'Ar Andar 3' },
      { id: 'DUNGEON_AR_6', label: 'Ar Andar 6 - Tiamat' },
    ],
  },
  {
    group: 'FINAL E FENDA SECRETA',
    maps: [
      { id: 'DUNGEON_FINAL_1', label: 'Templo do Caos 1' },
      { id: 'DUNGEON_FINAL_2', label: 'Templo do Caos 2' },
      { id: 'DUNGEON_FINAL_3', label: 'Templo do Caos 3' },
      { id: 'DUNGEON_FINAL_4', label: 'Templo do Caos 4' },
      { id: 'DUNGEON_FINAL_5', label: 'Templo do Caos 5 - Chaos' },
      { id: 'SECRET_RIFT', label: 'Fenda Dimensional' },
    ],
  },
];

const BOSS_BATTLES: { key: string; label: string; subtitle: string }[] = [
  { key: 'boss_preludio', label: 'Gárgula do Prelúdio', subtitle: 'Caverna do Prelúdio - Chefe 1' },
  { key: 'boss_desafio', label: 'Campeão da Cidadela', subtitle: 'Cidadela dos Desafios - Chefe 2' },
  { key: 'boss_terra', label: 'Lich - Cristal da Terra', subtitle: 'Santuário da Terra' },
  { key: 'boss_fogo', label: 'Marilith - Cristal do Fogo', subtitle: 'Monte Gulg' },
  { key: 'boss_agua', label: 'Kraken - Cristal da Água', subtitle: 'Santuário Submerso' },
  { key: 'boss_ar', label: 'Tiamat - Cristal do Ar', subtitle: 'Torre da Miragem' },
  { key: 'boss_final', label: 'Chaos - Fase 1', subtitle: 'Templo do Caos' },
  { key: 'boss_chaos', label: 'Chaos - Rei Possuído Fase 2', subtitle: 'Batalha Final' },
  { key: 'boss_secret_rift', label: 'Chefe Secreto da Fenda', subtitle: 'Superchefe Opcional' },
  { key: 'secret_7_heroes', label: 'Os 7 Heróis Originais', subtitle: 'Batalha Final Modo Lifye' },
];

const MINI_BOSS_BATTLES: { key: string; label: string }[] = [
  { key: 'mini_boss_preludio', label: 'Mini-Chefe Prelúdio' },
  { key: 'mini_boss_desafio', label: 'Mini-Chefe Desafio' },
  { key: 'mini_boss_terra', label: 'Mini-Chefe Terra' },
  { key: 'mini_boss_fogo', label: 'Mini-Chefe Fogo' },
  { key: 'mini_boss_agua', label: 'Mini-Chefe Água' },
  { key: 'mini_boss_ar', label: 'Mini-Chefe Ar' },
];

const RANDOM_BIOMES: { mapId: MapId; label: string }[] = [
  { mapId: 'FOREST_PROLOGUE', label: 'Floresta do Prólogo' },
  { mapId: 'OVERWORLD', label: 'Overworld Planície' },
  { mapId: 'DUNGEON_PRELUDIO_1', label: 'Caverna do Prelúdio' },
  { mapId: 'DUNGEON_PASSAGEM_1', label: 'Caverna dos Renegados' },
  { mapId: 'DUNGEON_DESAFIO_1', label: 'Cidadela dos Desafios' },
  { mapId: 'DUNGEON_TERRA_1', label: 'Santuário da Terra' },
  { mapId: 'DUNGEON_FOGO_1', label: 'Monte Gulg - Fogo' },
  { mapId: 'DUNGEON_AGUA_1', label: 'Santuário da Água' },
  { mapId: 'DUNGEON_AR_1', label: 'Torre da Miragem - Ar' },
  { mapId: 'DUNGEON_FINAL_2', label: 'Templo do Caos' },
];

const getCutsceneCategory = (id: string): Exclude<CutsceneCategory, 'ALL'> => {
  if (id.startsWith('forest_') || id === 'intro_world') return 'PROLOGUE';
  if (id.startsWith('cornelia_') || id.startsWith('pravoca_') || id.startsWith('enter_preludio') || id.startsWith('enter_desafio') || id.startsWith('desafio_')) {
    if (id === 'cornelia_ending_celebration') return 'CHAOS';
    return 'TOWNS';
  }
  if (id.startsWith('enter_terra') || id.startsWith('enter_fogo') || id.startsWith('enter_agua') || id.startsWith('enter_ar')) {
    return 'ELEMENTALS';
  }
  if (id.startsWith('secret_') || id.startsWith('lifye_')) return 'SECRET';
  return 'CHAOS';
};

export const DevTestRoom: React.FC<DevTestRoomProps> = ({
  isOpen,
  onClose,
  partyPreset,
  onChangePartyPreset,
  onTestCutscene,
  onTestPrologue,
  onTestCredits,
  onTestCharCreation,
  onTestGameOver,
  onWarpToMap,
  onLaunchBossCombat,
  onLaunchRandomCombat,
  onTestTreasureModal,
  onTestToast,
  randomEncountersEnabled,
  onToggleRandomEncounters,
  lifyeUnlocked,
  onToggleLifyeUnlocked,
  onSavesCleared,
  suspendEscape = false,
}) => {
  const [activeTab, setActiveTab] = useState<DevTab>('MUSIC');
  const [sfxCategory, setSfxCategory] = useState<SfxCategory>('ALL');
  const [cutsceneCategory, setCutsceneCategory] = useState<CutsceneCategory>('ALL');
  const [musicStyle, setMusicStyle] = useState<MusicStyle>(() => bgm.getStyle());
  const [activeTrack, setActiveTrack] = useState<MusicTrack>(() => bgm.getTrack());
  const [bgmEnabled, setBgmEnabled] = useState<boolean>(() => bgm.enabled);
  const [bgmVolume, setBgmVolume] = useState<number>(() => bgm.getVolume());
  const [isDucked, setIsDucked] = useState<boolean>(() => bgm.ducked);
  const [sfxEnabled, setSfxEnabled] = useState<boolean>(() => soundFX.enabled);
  const [sfxVolume, setSfxVolume] = useState<number>(() => soundFX.getVolume());
  const [lastSfxPlayed, setLastSfxPlayed] = useState<string>('NENHUM');
  const [confirmWipeSaves, setConfirmWipeSaves] = useState<boolean>(false);
  const [saveSlots, setSaveSlots] = useState<(SaveSlotData | null)[]>(() => getAllSaveSlots());

  useEffect(() => {
    if (!isOpen) return;
    setMusicStyle(bgm.getStyle());
    setActiveTrack(bgm.getTrack());
    setBgmEnabled(bgm.enabled);
    setBgmVolume(bgm.getVolume());
    setIsDucked(bgm.ducked);
    setSfxEnabled(soundFX.enabled);
    setSfxVolume(soundFX.getVolume());
    setConfirmWipeSaves(false);
    setSaveSlots(getAllSaveSlots());
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || suspendEscape) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        soundFX.playCancel();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, suspendEscape, onClose]);

  const allCutscenes = useMemo(() => {
    return Object.values(CUTSCENES_DATA).map((c) => ({
      id: c.id,
      title: c.title,
      hasSteps: Boolean(c.steps && c.steps.length > 0),
      msgCount: c.messages.length,
      category: getCutsceneCategory(c.id),
    }));
  }, []);

  const filteredCutscenes = useMemo(() => {
    if (cutsceneCategory === 'ALL') return allCutscenes;
    return allCutscenes.filter((c) => c.category === cutsceneCategory);
  }, [allCutscenes, cutsceneCategory]);

  const filteredSfx = useMemo(() => {
    return FF6_SOUND_KEYS.filter((k) => {
      if (sfxCategory === 'ALL') return true;
      return (SFX_META[k]?.cat || 'SYSTEM') === sfxCategory;
    });
  }, [sfxCategory]);

  if (!isOpen) return null;

  const tabs: { id: DevTab; label: string }[] = [
    { id: 'MUSIC', label: 'MÚSICAS' },
    { id: 'SFX', label: 'EFEITOS SONOROS' },
    { id: 'CUTSCENES', label: 'CUTSCENES E TELAS' },
    { id: 'MAPS', label: 'MAPAS' },
    { id: 'COMBAT', label: 'COMBATES' },
    { id: 'SAVES', label: 'EDITOR DE SAVE' },
    { id: 'TOOLS', label: 'FERRAMENTAS' },
  ];

  const partyPresetButtons: { id: DevPartyPreset; label: string }[] = [
    { id: 'lv1', label: 'GRUPO NV 1' },
    { id: 'lv25', label: 'GRUPO NV 25' },
    { id: 'lv50', label: 'GRUPO NV 50' },
    { id: 'lifye', label: 'LIFYE SOLO NV 30' },
  ];

  return (
    <div
      id="dev_test_room_backdrop"
      className="fixed inset-0 z-[105] flex items-center justify-center p-3 sm:p-5 bg-black/90 font-mono select-none"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          soundFX.playCancel();
          onClose();
        }
      }}
    >
      <motion.div
        id="dev_test_room_window"
        initial={{ scale: 0.96, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.96, opacity: 0 }}
        transition={{ duration: 0.16 }}
        className="w-full max-w-6xl h-[88vh] max-h-[670px] rounded-lg border-[4px] border-slate-200 p-4 shadow-[inset_0_0_0_2px_#000,0_10px_35px_rgba(0,0,0,0.95)] flex flex-col gap-3 text-white overflow-hidden"
        style={{ background: 'linear-gradient(to bottom, #1e3a8a 0%, #050816 55%, #000000 100%)' }}
      >
        {/* Top Header */}
        <div className="flex items-center justify-between gap-4 border-b-2 border-slate-400/50 pb-2.5 shrink-0">
          <div>
            <div className="text-xs font-bold tracking-[0.22em] text-cyan-300 uppercase">
              ACESSO SECRETO DOS CRIADORES
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-wider text-yellow-300 uppercase drop-shadow-[2px_2px_0_#000]">
              SALA DE TESTES DE ELDORIA
            </h2>
          </div>

          <button
            id="dev_room_close_btn"
            type="button"
            onClick={() => {
              soundFX.playCancel();
              onClose();
            }}
            className="min-h-[40px] px-4 py-2 rounded border-2 border-slate-200 bg-black/55 hover:bg-white/15 text-yellow-300 hover:text-white text-sm font-black uppercase tracking-wider cursor-pointer transition-colors whitespace-nowrap shrink-0"
          >
            VOLTAR AO TÍTULO - ESC
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1.5 flex-wrap shrink-0 pb-1 border-b border-white/15">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`dev_tab_${tab.id.toLowerCase()}`}
                type="button"
                onClick={() => {
                  soundFX.playCursor();
                  setActiveTab(tab.id);
                }}
                className={`min-h-[40px] px-3.5 py-1.5 rounded border-2 text-xs sm:text-sm font-black uppercase tracking-wider cursor-pointer transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                  isActive
                    ? 'border-yellow-300 bg-blue-800/80 text-yellow-300 shadow-[inset_0_0_0_1px_#000]'
                    : 'border-slate-500/60 bg-black/45 text-slate-200 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span>{isActive ? '►' : ''}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Main Tab Content */}
        <div className="flex-1 min-h-0 overflow-y-auto pr-1 custom-scrollbar">
          {/* 1. MUSICAS (BGM JUKEBOX) */}
          {activeTab === 'MUSIC' && (
            <div className="space-y-4">
              {/* Controls bar */}
              <div className="rounded border-2 border-slate-400/50 bg-black/45 p-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playSelect();
                      bgm.setStyle('original');
                      setMusicStyle('original');
                    }}
                    className={`min-h-[40px] px-3 py-1.5 rounded border-2 text-xs font-black uppercase cursor-pointer ${
                      musicStyle === 'original'
                        ? 'border-yellow-300 bg-blue-800 text-yellow-300'
                        : 'border-slate-500 bg-black/50 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    TRILHA ORIGINAL
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playSelect();
                      bgm.setStyle('16bit');
                      setMusicStyle('16bit');
                    }}
                    className={`min-h-[40px] px-3 py-1.5 rounded border-2 text-xs font-black uppercase cursor-pointer ${
                      musicStyle === '16bit'
                        ? 'border-yellow-300 bg-blue-800 text-yellow-300'
                        : 'border-slate-500 bg-black/50 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    TRILHA 16-BIT SNES
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const next = bgm.toggle();
                      setBgmEnabled(next);
                      soundFX.playSelect();
                    }}
                    className={`min-h-[40px] px-3 py-1.5 rounded border-2 text-xs font-black uppercase cursor-pointer ${
                      bgmEnabled
                        ? 'border-emerald-400 bg-emerald-950/70 text-emerald-200'
                        : 'border-red-400 bg-red-950/70 text-red-200'
                    }`}
                  >
                    BGM: {bgmEnabled ? 'LIGADA' : 'MUDO'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const nextDuck = !isDucked;
                      bgm.setDucked(nextDuck);
                      setIsDucked(nextDuck);
                      soundFX.playCursor();
                    }}
                    className={`min-h-[40px] px-3 py-1.5 rounded border-2 text-xs font-black uppercase cursor-pointer ${
                      isDucked
                        ? 'border-amber-300 bg-amber-950/70 text-amber-200'
                        : 'border-slate-500 bg-black/50 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    DUCKING: {isDucked ? 'ATIVO' : 'NORMAL'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playCancel();
                      bgm.stop();
                      setActiveTrack(null);
                    }}
                    className="min-h-[40px] px-3 py-1.5 rounded border-2 border-red-400/80 bg-red-950/60 hover:bg-red-900/70 text-red-200 text-xs font-black uppercase cursor-pointer"
                  >
                    PARAR MÚSICA
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-300 font-bold uppercase tabular-nums">
                    VOLUME {Math.round(bgmVolume * 100)}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(bgmVolume * 100)}
                    onChange={(e) => {
                      const val = Number(e.target.value) / 100;
                      bgm.setVolume(val);
                      setBgmVolume(val);
                      if (!bgmEnabled && val > 0) {
                        bgm.enabled = true;
                        setBgmEnabled(true);
                      }
                    }}
                    className="w-28 accent-yellow-400 cursor-pointer"
                  />
                </div>
              </div>

              <div className="text-xs text-cyan-200 font-bold uppercase tracking-wider">
                FAIXA ATUAL: {activeTrack ? `${activeTrack.toUpperCase()} - ESTILO ${musicStyle.toUpperCase()}` : 'NENHUMA TOCANDO'}
              </div>

              {/* Track Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {TRACK_ENTRIES.map((track) => {
                  const isPlaying = activeTrack === track.id;
                  return (
                    <button
                      key={track.id}
                      type="button"
                      onClick={() => {
                        if (!bgm.enabled) {
                          bgm.enabled = true;
                          setBgmEnabled(true);
                        }
                        soundFX.playSelect();
                        bgm.play(track.id);
                        setActiveTrack(track.id);
                      }}
                      className={`min-h-[54px] p-2.5 rounded border-2 text-left flex flex-col justify-center gap-0.5 cursor-pointer transition-colors ${
                        isPlaying
                          ? 'border-yellow-300 bg-blue-800/85 text-yellow-300'
                          : 'border-slate-500/70 bg-black/50 text-slate-100 hover:bg-white/10'
                      }`}
                    >
                      <div className="text-xs font-black uppercase tracking-wide flex items-center gap-1.5">
                        <span className="text-yellow-300">{isPlaying ? '►' : ''}</span>
                        <span className="truncate">{track.label}</span>
                      </div>
                      <div className="text-[11px] text-slate-300 font-normal truncate">
                        {track.context}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 2. EFEITOS SONOROS (SFX SOUNDBOARD) */}
          {activeTab === 'SFX' && (
            <div className="space-y-3">
              <div className="rounded border-2 border-slate-400/50 bg-black/45 p-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { id: 'ALL', label: 'TODOS' },
                      { id: 'SYSTEM', label: 'SISTEMA' },
                      { id: 'ATTACK', label: 'GOLPES' },
                      { id: 'MAGIC', label: 'MAGIAS' },
                      { id: 'STATUS', label: 'CURA E STATUS' },
                      { id: 'BOSS', label: 'CHEFES' },
                    ] as { id: SfxCategory; label: string }[]
                  ).map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        soundFX.playCursor();
                        setSfxCategory(cat.id);
                      }}
                      className={`min-h-[38px] px-3 py-1 rounded border-2 text-xs font-black uppercase cursor-pointer ${
                        sfxCategory === cat.id
                          ? 'border-yellow-300 bg-blue-800 text-yellow-300'
                          : 'border-slate-500 bg-black/50 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      const next = !sfxEnabled;
                      soundFX.enabled = next;
                      setSfxEnabled(next);
                      if (next) soundFX.playSelect();
                    }}
                    className={`min-h-[38px] px-3 py-1 rounded border-2 text-xs font-black uppercase cursor-pointer ${
                      sfxEnabled
                        ? 'border-emerald-400 bg-emerald-950/70 text-emerald-200'
                        : 'border-red-400 bg-red-950/70 text-red-200'
                    }`}
                  >
                    SFX: {sfxEnabled ? 'LIGADO' : 'MUDO'}
                  </button>
                  <span className="text-xs text-slate-300 font-bold uppercase tabular-nums">
                    VOL {Math.round(sfxVolume * 100)}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(sfxVolume * 100)}
                    onChange={(e) => {
                      const val = Number(e.target.value) / 100;
                      soundFX.setVolume(val);
                      setSfxVolume(val);
                      if (!sfxEnabled && val > 0) {
                        soundFX.enabled = true;
                        setSfxEnabled(true);
                      }
                    }}
                    className="w-24 accent-yellow-400 cursor-pointer"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-cyan-200 font-bold uppercase">
                <span>ÚLTIMO EFEITO DISPARADO: {lastSfxPlayed}</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playGunBurst();
                      setLastSfxPlayed('RAJADA METRALHADORA - COMBO 3 TIROS');
                    }}
                    className="min-h-[36px] px-3 py-1 rounded border-2 border-amber-300 bg-amber-950/50 hover:bg-amber-900/60 text-amber-200 text-xs font-black uppercase cursor-pointer"
                  >
                    TESTAR RAJADA METRALHADORA
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playGeada();
                      setLastSfxPlayed('GEADA COMPLETA - PARTE 1 + 2');
                    }}
                    className="min-h-[36px] px-3 py-1 rounded border-2 border-cyan-300 bg-cyan-950/50 hover:bg-cyan-900/60 text-cyan-200 text-xs font-black uppercase cursor-pointer"
                  >
                    TESTAR GEADA 2 PARTES
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                {filteredSfx.map((key) => {
                  const meta = SFX_META[key];
                  const label = meta?.label || key.toUpperCase();
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        if (!soundFX.enabled) {
                          soundFX.enabled = true;
                          setSfxEnabled(true);
                        }
                        soundFX.playByKey(key);
                        setLastSfxPlayed(`${label.toUpperCase()} - ${key}`);
                      }}
                      className="min-h-[46px] px-3 py-2 rounded border-2 border-slate-500/70 bg-black/50 hover:border-yellow-300 hover:bg-blue-900/60 text-left flex flex-col justify-center cursor-pointer transition-colors"
                    >
                      <span className="text-xs font-black text-white uppercase truncate">{label}</span>
                      <span className="text-[10px] text-slate-400 uppercase truncate">{key}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. CUTSCENES E TELAS */}
          {activeTab === 'CUTSCENES' && (
            <div className="space-y-4">
              {/* Major Cinematics / Game Screens */}
              <div className="space-y-2">
                <div className="text-xs font-black tracking-widest text-yellow-300 uppercase">
                  TELAS ESPECIAIS E CINEMÁTICAS PRINCIPAIS
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playSelect();
                      onTestPrologue();
                    }}
                    className="min-h-[56px] p-3 rounded border-2 border-yellow-300 bg-blue-900/70 hover:bg-blue-800 text-left cursor-pointer"
                  >
                    <div className="text-sm font-black text-yellow-300 uppercase">PRÓLOGO CINEMÁTICO</div>
                    <div className="text-[11px] text-slate-200">Texto inicial + cenas de mapa</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playSelect();
                      onTestCredits();
                    }}
                    className="min-h-[56px] p-3 rounded border-2 border-yellow-300 bg-blue-900/70 hover:bg-blue-800 text-left cursor-pointer"
                  >
                    <div className="text-sm font-black text-yellow-300 uppercase">CRÉDITOS FINAIS</div>
                    <div className="text-[11px] text-slate-200">Créditos + Eldoria em Paz</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playSelect();
                      onTestCharCreation();
                    }}
                    className="min-h-[56px] p-3 rounded border-2 border-slate-300 bg-black/55 hover:bg-white/10 text-left cursor-pointer"
                  >
                    <div className="text-sm font-black text-white uppercase">CRIAÇÃO DE HERÓIS</div>
                    <div className="text-[11px] text-slate-300">Seleção de classe e Lifye</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playSelect();
                      onTestGameOver();
                    }}
                    className="min-h-[56px] p-3 rounded border-2 border-red-400/80 bg-red-950/50 hover:bg-red-900/60 text-left cursor-pointer"
                  >
                    <div className="text-sm font-black text-red-200 uppercase">TELA DE GAME OVER</div>
                    <div className="text-[11px] text-red-100/80">Visualizar derrota e retorno</div>
                  </button>
                </div>
              </div>

              {/* Cutscenes filter */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-black tracking-widest text-yellow-300 uppercase">
                    TODAS AS CUTSCENES DO JOGO - {filteredCutscenes.length} CENAS
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(
                      [
                        { id: 'ALL', label: 'TODAS' },
                        { id: 'PROLOGUE', label: 'FLORESTA' },
                        { id: 'TOWNS', label: 'CIDADES' },
                        { id: 'ELEMENTALS', label: 'TEMPLOS' },
                        { id: 'CHAOS', label: 'CAOS E FINAL' },
                        { id: 'SECRET', label: 'FENDA E LIFYE' },
                      ] as { id: CutsceneCategory; label: string }[]
                    ).map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          soundFX.playCursor();
                          setCutsceneCategory(cat.id);
                        }}
                        className={`min-h-[34px] px-2.5 py-1 rounded border text-[11px] font-black uppercase cursor-pointer ${
                          cutsceneCategory === cat.id
                            ? 'border-yellow-300 bg-blue-800 text-yellow-300'
                            : 'border-slate-500 bg-black/50 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {filteredCutscenes.map((cs) => (
                    <button
                      key={cs.id}
                      type="button"
                      onClick={() => {
                        soundFX.playSelect();
                        onTestCutscene(cs.id);
                      }}
                      className="min-h-[54px] p-2.5 rounded border-2 border-slate-500/70 bg-black/50 hover:border-yellow-300 hover:bg-blue-900/60 text-left flex flex-col justify-center gap-0.5 cursor-pointer transition-colors"
                    >
                      <div className="text-xs font-black text-white uppercase truncate">
                        {cs.title}
                      </div>
                      <div className="text-[10px] text-cyan-200 uppercase truncate">
                        {cs.id} - {cs.hasSteps ? 'COREOGRAFADA' : 'DIÁLOGO'} - {cs.msgCount} FALAS
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 4. MAPAS E TELEPORTE */}
          {activeTab === 'MAPS' && (
            <div className="space-y-4">
              {/* Party Preset Bar */}
              <div className="rounded border-2 border-slate-400/50 bg-black/45 p-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-black text-yellow-300 uppercase">
                  GRUPO DE TESTE PARA TELEPORTE:
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {partyPresetButtons.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        soundFX.playCursor();
                        onChangePartyPreset(p.id);
                      }}
                      className={`min-h-[36px] px-3 py-1 rounded border-2 text-xs font-black uppercase cursor-pointer ${
                        partyPreset === p.id
                          ? 'border-yellow-300 bg-blue-800 text-yellow-300'
                          : 'border-slate-500 bg-black/50 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {MAP_GROUPS.map((grp) => (
                <div key={grp.group} className="space-y-2">
                  <div className="text-xs font-black tracking-widest text-yellow-300 uppercase">
                    {grp.group}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                    {grp.maps.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          soundFX.playDoor();
                          onWarpToMap(m.id);
                        }}
                        className="min-h-[48px] px-3 py-2 rounded border-2 border-slate-500/70 bg-black/50 hover:border-yellow-300 hover:bg-blue-900/60 text-left flex flex-col justify-center cursor-pointer transition-colors"
                      >
                        <span className="text-xs font-black text-white uppercase truncate">{m.label}</span>
                        <span className="text-[10px] text-slate-400 uppercase truncate">{m.id}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 5. COMBATES E CHEFES */}
          {activeTab === 'COMBAT' && (
            <div className="space-y-4">
              {/* Party Preset Bar */}
              <div className="rounded border-2 border-slate-400/50 bg-black/45 p-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-black text-yellow-300 uppercase">
                  GRUPO DE TESTE PARA BATALHA:
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {partyPresetButtons.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        soundFX.playCursor();
                        onChangePartyPreset(p.id);
                      }}
                      className={`min-h-[36px] px-3 py-1 rounded border-2 text-xs font-black uppercase cursor-pointer ${
                        partyPreset === p.id
                          ? 'border-yellow-300 bg-blue-800 text-yellow-300'
                          : 'border-slate-500 bg-black/50 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-black tracking-widest text-yellow-300 uppercase">
                  CHEFES PRINCIPAIS E BATALHAS ESPECIAIS
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {BOSS_BATTLES.map((b) => (
                    <button
                      key={b.key}
                      type="button"
                      onClick={() => {
                        soundFX.playBattleStart();
                        onLaunchBossCombat(b.key);
                      }}
                      className="min-h-[54px] p-2.5 rounded border-2 border-amber-400/70 bg-black/55 hover:border-yellow-300 hover:bg-blue-900/70 text-left flex flex-col justify-center cursor-pointer transition-colors"
                    >
                      <span className="text-xs font-black text-yellow-300 uppercase truncate">{b.label}</span>
                      <span className="text-[11px] text-slate-300 truncate">{b.subtitle}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-black tracking-widest text-cyan-300 uppercase">
                  MINI-CHEFES DAS MASMORRAS
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                  {MINI_BOSS_BATTLES.map((mb) => (
                    <button
                      key={mb.key}
                      type="button"
                      onClick={() => {
                        soundFX.playBattleStart();
                        onLaunchBossCombat(mb.key);
                      }}
                      className="min-h-[46px] px-2.5 py-2 rounded border-2 border-slate-500/70 bg-black/50 hover:border-cyan-300 hover:bg-blue-900/60 text-xs font-black text-white uppercase cursor-pointer"
                    >
                      {mb.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-black tracking-widest text-emerald-300 uppercase">
                  ENCONTROS NORMAIS POR REGIÃO
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                  {RANDOM_BIOMES.map((rb) => (
                    <button
                      key={rb.mapId}
                      type="button"
                      onClick={() => {
                        soundFX.playBattleStart();
                        onLaunchRandomCombat(rb.mapId);
                      }}
                      className="min-h-[46px] px-2.5 py-2 rounded border-2 border-slate-500/70 bg-black/50 hover:border-emerald-300 hover:bg-emerald-950/60 text-xs font-black text-slate-100 uppercase cursor-pointer"
                    >
                      {rb.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 6. FERRAMENTAS DEV */}
          {activeTab === 'TOOLS' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded border-2 border-slate-400/50 bg-black/45 p-3 space-y-2.5">
                  <div className="text-xs font-black tracking-widest text-yellow-300 uppercase">
                    FLAGS E TESTES RÁPIDOS DE UI
                  </div>
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        soundFX.playSelect();
                        onToggleLifyeUnlocked(!lifyeUnlocked);
                      }}
                      className={`min-h-[44px] px-3 py-2 rounded border-2 text-xs font-black uppercase text-left flex items-center justify-between cursor-pointer ${
                        lifyeUnlocked
                          ? 'border-emerald-400 bg-emerald-950/60 text-emerald-200'
                          : 'border-slate-500 bg-black/50 text-slate-200'
                      }`}
                    >
                      <span>MODO SOLO LIFYE NA CRIAÇÃO</span>
                      <span>{lifyeUnlocked ? 'DESBLOQUEADA' : 'BLOQUEADA'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        soundFX.playSelect();
                        onToggleRandomEncounters(!randomEncountersEnabled);
                      }}
                      className={`min-h-[44px] px-3 py-2 rounded border-2 text-xs font-black uppercase text-left flex items-center justify-between cursor-pointer ${
                        randomEncountersEnabled
                          ? 'border-emerald-400 bg-emerald-950/60 text-emerald-200'
                          : 'border-red-400 bg-red-950/60 text-red-200'
                      }`}
                    >
                      <span>ENCONTROS ALEATÓRIOS NO MAPA</span>
                      <span>{randomEncountersEnabled ? 'ATIVADOS' : 'DESATIVADOS'}</span>
                    </button>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          soundFX.playLevelUp();
                          onTestTreasureModal();
                        }}
                        className="min-h-[44px] px-3 py-2 rounded border-2 border-slate-400 bg-black/50 hover:border-yellow-300 text-xs font-black text-white uppercase cursor-pointer"
                      >
                        TESTAR MODAL BAÚ
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          soundFX.playSelect();
                          onTestToast();
                        }}
                        className="min-h-[44px] px-3 py-2 rounded border-2 border-slate-400 bg-black/50 hover:border-yellow-300 text-xs font-black text-white uppercase cursor-pointer"
                      >
                        TESTAR TOAST DE ÁREA
                      </button>
                    </div>
                  </div>
                </div>

                <div className="rounded border-2 border-slate-400/50 bg-black/45 p-3 space-y-2.5">
                  <div className="text-xs font-black tracking-widest text-yellow-300 uppercase">
                    SLOTS DE SAVE LOCAIS
                  </div>
                  <div className="space-y-1.5">
                    {saveSlots.map((slot, i) => {
                      const slotNum = i + 1;
                      return (
                        <div
                          key={slotNum}
                          className="px-3 py-2 rounded border border-slate-600 bg-black/50 flex items-center justify-between text-xs"
                        >
                          <span className="font-black text-yellow-300 uppercase">SLOT {slotNum}</span>
                          {slot ? (
                            <span className="text-slate-200 uppercase truncate max-w-[260px]">
                              {getLocationName(slot.mapId)} - {formatSaveTime(slot.playTimeSeconds)}
                            </span>
                          ) : (
                            <span className="text-slate-500 uppercase">VAZIO</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (!confirmWipeSaves) {
                        soundFX.playCursor();
                        setConfirmWipeSaves(true);
                        return;
                      }
                      soundFX.playCancel();
                      clearAllGameSaves();
                      setSaveSlots(getAllSaveSlots());
                      setConfirmWipeSaves(false);
                      onSavesCleared?.();
                    }}
                    className={`w-full min-h-[42px] px-3 py-2 rounded border-2 text-xs font-black uppercase cursor-pointer ${
                      confirmWipeSaves
                        ? 'border-yellow-300 bg-red-800 text-yellow-300'
                        : 'border-red-400/70 bg-red-950/60 hover:bg-red-900/70 text-red-200'
                    }`}
                  >
                    {confirmWipeSaves ? 'CONFIRMAR - APAGAR TODOS OS SLOTS' : 'APAGAR TODOS OS SAVES'}
                  </button>
                </div>
              </div>

              <div className="rounded border-2 border-slate-400/50 bg-black/45 p-3 space-y-1">
                <div className="text-xs font-black tracking-widest text-cyan-300 uppercase">
                  COMANDO SECRETO DO PC NA TELA DE TÍTULO
                </div>
                <div className="text-xs text-slate-200 uppercase">
                  SALA DE TESTES DEV: CIMA - CIMA - BAIXO - BAIXO - ESQUERDA - DIREITA - ESQUERDA - DIREITA
                </div>
              </div>
            </div>
          )}

          {activeTab === 'SAVES' && (
            <SaveEditorPanel
              lifyeUnlocked={lifyeUnlocked}
              onToggleLifyeUnlocked={onToggleLifyeUnlocked}
              onSavesUpdated={() => {
                setSaveSlots(getAllSaveSlots());
                onSavesCleared?.();
              }}
            />
          )}
        </div>
      </motion.div>
    </div>
  );
};
