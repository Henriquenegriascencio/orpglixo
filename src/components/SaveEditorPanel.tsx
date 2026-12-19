import React, { useState, useEffect } from 'react';
import { Hero, MapId, Player } from '../types';
import { soundFX } from '../utils/audio';
import {
  SaveSlotData,
  formatSaveTime,
  getAllSaveSlots,
  getLocationName,
  isLifyeModeUnlocked,
  saveGameToSlot,
  unlockLifyeMode,
} from '../utils/saveSystem';

interface SaveEditorPanelProps {
  onSavesUpdated?: () => void;
  onToggleLifyeUnlocked?: (unlocked: boolean) => void;
  lifyeUnlocked: boolean;
}

const EDITABLE_MAPS: { id: MapId; label: string }[] = [
  { id: 'FOREST_PROLOGUE', label: 'Floresta do Prólogo' },
  { id: 'OVERWORLD', label: 'Mapa Mundi - Eldória' },
  { id: 'TOWN_CORNELIA', label: 'Cidade de Cornélia' },
  { id: 'INTERIOR_CORNELIA_CASTLE', label: 'Castelo de Cornélia' },
  { id: 'TOWN_PRAVOCA', label: 'Cidade de Pravoca' },
  { id: 'TOWN_GAIA', label: 'Cidade de Gaia' },
  { id: 'DUNGEON_PRELUDIO_1', label: 'Caverna do Prelúdio 1' },
  { id: 'DUNGEON_PRELUDIO_3', label: 'Caverna do Prelúdio 3' },
  { id: 'DUNGEON_DESAFIO_1', label: 'Cidadela dos Desafios 1' },
  { id: 'DUNGEON_DESAFIO_3', label: 'Cidadela dos Desafios 3' },
  { id: 'DUNGEON_TERRA_1', label: 'Santuário da Terra 1' },
  { id: 'DUNGEON_FOGO_1', label: 'Vulcão de Fogo 1' },
  { id: 'DUNGEON_AGUA_1', label: 'Templo da Água 1' },
  { id: 'DUNGEON_AR_1', label: 'Torre do Ar 1' },
  { id: 'DUNGEON_FINAL_1', label: 'Templo do Caos 1' },
  { id: 'DUNGEON_FINAL_5', label: 'Templo do Caos 5' },
  { id: 'SECRET_RIFT', label: 'Fenda Secreta' },
];

const FLAG_GROUPS: { title: string; flags: { key: string; label: string }[] }[] = [
  {
    title: 'PRÓLOGO E CORNÉLIA',
    flags: [
      { key: 'forest_intro', label: 'Intro Floresta' },
      { key: 'forest_victory', label: 'Vitória Floresta' },
      { key: 'intro_world', label: 'Intro Mapa Mundi' },
      { key: 'cornelia_arrival', label: 'Chegada Cornélia' },
      { key: 'cornelia_castle_audience', label: 'Audiência com Rei' },
      { key: 'boss_preludio_defeated', label: 'Gárgula Prelúdio Derrotada' },
      { key: 'cornelia_king_rewarded', label: 'Recompensa do Rei' },
      { key: 'cornelia_bridge_unlocked', label: 'Ponte Real Liberada' },
      { key: 'map_unlocked', label: 'Mapa Mundi Desbloqueado' },
    ],
  },
  {
    title: 'PRAVOCA E DESAFIO',
    flags: [
      { key: 'pravoca_arrival', label: 'Chegada Pravoca' },
      { key: 'enter_desafio', label: 'Entrada Desafio' },
      { key: 'desafio_prison_arrival', label: 'Prisão Desafio' },
      { key: 'desafio_gate_opened', label: 'Portão Desafio Aberto' },
      { key: 'boss_desafio_defeated', label: 'Chefe Desafio Derrotado' },
      { key: 'cidadela_desafios_defeated', label: 'Cidadela Concluída' },
      { key: 'desafio_boss_victory_sage', label: 'Sábio Pós Desafio' },
      { key: 'class_promoted', label: 'Classes Evoluídas' },
    ],
  },
  {
    title: 'CRISTAIS E GAIA',
    flags: [
      { key: 'boss_terra_defeated', label: 'Chefe Terra Derrotado' },
      { key: 'boss_fogo_defeated', label: 'Chefe Fogo Derrotado' },
      { key: 'boss_agua_defeated', label: 'Chefe Água Derrotado' },
      { key: 'boss_ar_defeated', label: 'Chefe Ar Derrotado' },
      { key: 'gaia_sage_reunion', label: 'Reunião em Gaia' },
      { key: 'gaia_sage_chaos_voyage_done', label: 'Viagem para Chaos' },
      { key: 'gaia_destroyed', label: 'Gaia Destruída' },
    ],
  },
  {
    title: 'FINAL, FENDA E LIFYE',
    flags: [
      { key: 'boss_final_defeated', label: 'Chaos Fase 1 Derrotado' },
      { key: 'boss_chaos_defeated', label: 'Chaos Final Derrotado' },
      { key: 'chaos_defeated', label: 'Chaos Vencido' },
      { key: 'game_cleared', label: 'Campanha Zerada' },
      { key: 'win_condition', label: 'Win Condition' },
      { key: 'empty_world', label: 'Mapa Vazio Ativo' },
      { key: 'peaceful_world', label: 'Mundo em Paz e Feiras' },
      { key: 'secret_rift_encounter_seen', label: 'Encontro Fenda Secreta' },
      { key: 'secret_rift_boss_defeated', label: 'Mulher Misteriosa Derrotada' },
      { key: 'boss_secret_rift_defeated', label: 'Chefe Fenda Derrotado' },
      { key: 'lifye_cornelia_met', label: 'Encontrou Lifye na Feira' },
      { key: 'lifye_joined_party', label: 'Lifye Entrou na Equipe' },
      { key: 'lifye_mode', label: 'Modo Lifye Ativo' },
      { key: 'lifye_chaos_empty_seen', label: 'Lifye Viu Altar Vazio' },
      { key: 'lifye_secret_rift_7heroes_defeated', label: '7 Heróis Derrotados' },
    ],
  },
];

const ARTIFACT_LIST = ['Terra', 'Fogo', 'Agua', 'Ar'];

const clampInt = (raw: string, min: number, max: number, fallback: number): number => {
  const n = Math.floor(Number(raw));
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
};

export const SaveEditorPanel: React.FC<SaveEditorPanelProps> = ({
  onSavesUpdated,
  onToggleLifyeUnlocked,
  lifyeUnlocked,
}) => {
  const [slots, setSlots] = useState<(SaveSlotData | null)[]>(() => getAllSaveSlots());
  const [selectedSlotId, setSelectedSlotId] = useState<number>(() => {
    const all = getAllSaveSlots();
    const first = all.find(Boolean);
    return first ? first.slotId : 1;
  });
  const [draft, setDraft] = useState<SaveSlotData | null>(null);
  const [selectedHeroIdx, setSelectedHeroIdx] = useState<number>(0);
  const [customFlagKey, setCustomFlagKey] = useState<string>('');
  const [statusMsg, setStatusMsg] = useState<string>('');

  const reloadSlots = (targetSlotId?: number) => {
    const all = getAllSaveSlots();
    setSlots(all);
    const id = targetSlotId ?? selectedSlotId;
    const found = all[id - 1];
    if (found) {
      setDraft(JSON.parse(JSON.stringify(found)) as SaveSlotData);
    } else {
      setDraft(null);
    }
    setSelectedHeroIdx(0);
  };

  useEffect(() => {
    reloadSlots(selectedSlotId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSlotId]);

  const showStatus = (msg: string) => {
    setStatusMsg(msg);
    window.setTimeout(() => setStatusMsg(''), 3000);
  };

  const updatePlayer = (updater: (p: Player) => Player) => {
    setDraft(prev => (prev ? { ...prev, player: updater(prev.player) } : prev));
  };

  const updateHero = (heroIdx: number, updater: (h: Hero) => Hero) => {
    updatePlayer(p => {
      const nextParty = p.party.map((h, i) => (i === heroIdx ? updater(h) : h));
      return { ...p, party: nextParty };
    });
  };

  const setHeroStat = (heroIdx: number, statKey: keyof Hero['stats'], value: number) => {
    updateHero(heroIdx, h => {
      const nextStats = { ...h.stats, [statKey]: value };
      const nextBase = h.baseStats ? { ...h.baseStats, [statKey]: value } : undefined;
      return { ...h, stats: nextStats, ...(nextBase ? { baseStats: nextBase } : {}) };
    });
  };

  const toggleFlag = (key: string) => {
    soundFX.playCursor();
    updatePlayer(p => {
      const nextFlags = { ...(p.storyFlags || {}) };
      if (nextFlags[key]) {
        delete nextFlags[key];
      } else {
        nextFlags[key] = true;
      }
      return { ...p, storyFlags: nextFlags };
    });
  };

  const toggleArtifact = (art: string) => {
    soundFX.playCursor();
    updatePlayer(p => {
      const current = p.artifacts || [];
      const next = current.includes(art)
        ? current.filter(a => a !== art)
        : [...current, art];
      return { ...p, artifacts: next };
    });
  };

  const handleSaveChanges = () => {
    if (!draft) return;
    soundFX.playSave();
    const saved = saveGameToSlot(
      draft.slotId,
      draft.player,
      draft.mapId,
      draft.overworldPos,
      draft.artifacts || [],
      draft.totalSteps || 0,
      draft.playTimeSeconds || 0
    );
    setSlots(getAllSaveSlots());
    setDraft(JSON.parse(JSON.stringify(saved)) as SaveSlotData);
    onToggleLifyeUnlocked?.(isLifyeModeUnlocked());
    onSavesUpdated?.();
    showStatus(`SAVE DO SLOT ${draft.slotId} ATUALIZADO COM SUCESSO`);
  };

  const handleAddCustomFlag = () => {
    const clean = customFlagKey.trim().replace(/\s+/g, '_');
    if (!clean) return;
    soundFX.playSelect();
    updatePlayer(p => ({
      ...p,
      storyFlags: { ...(p.storyFlags || {}), [clean]: true },
    }));
    setCustomFlagKey('');
  };

  const activeHero = draft?.player.party[selectedHeroIdx] || draft?.player.party[0];
  const activeFlags = draft?.player.storyFlags || {};
  const knownFlagKeys = new Set(FLAG_GROUPS.flatMap(g => g.flags.map(f => f.key)));
  const extraFlags = Object.keys(activeFlags).filter(k => activeFlags[k] && !knownFlagKeys.has(k));

  return (
    <div className="space-y-4">
      {/* Slot Picker */}
      <div className="rounded border-2 border-slate-400/50 bg-black/45 p-3 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-black tracking-widest text-yellow-300 uppercase">
            EDITOR DE SAVE - SELECIONE UM SLOT
          </div>
          <div className="flex items-center gap-2">
            {statusMsg && (
              <span className="text-xs font-black text-emerald-300 uppercase">{statusMsg}</span>
            )}
            <button
              type="button"
              onClick={() => {
                soundFX.playCursor();
                reloadSlots(selectedSlotId);
              }}
              className="px-3 py-1.5 rounded border border-slate-400 bg-black/60 hover:bg-white/15 text-xs font-black uppercase text-cyan-200 cursor-pointer"
            >
              RECARREGAR
            </button>
            <button
              id="dev_save_editor_apply_btn"
              type="button"
              disabled={!draft}
              onClick={handleSaveChanges}
              className={`px-4 py-1.5 rounded border-2 text-xs font-black uppercase cursor-pointer ${
                draft
                  ? 'border-yellow-300 bg-emerald-700 hover:bg-emerald-600 text-white'
                  : 'border-slate-600 bg-slate-800 text-slate-400 cursor-not-allowed'
              }`}
            >
              SALVAR ALTERACOES
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {[1, 2, 3].map(id => {
            const s = slots[id - 1];
            const isSel = selectedSlotId === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  soundFX.playCursor();
                  setSelectedSlotId(id);
                }}
                className={`p-2.5 rounded border-2 text-left cursor-pointer transition-colors ${
                  isSel
                    ? 'border-yellow-300 bg-blue-900/70'
                    : 'border-slate-500/60 bg-black/50 hover:bg-white/10'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-black uppercase">
                  <span className={isSel ? 'text-yellow-300' : 'text-cyan-200'}>SLOT {id}</span>
                  <span className={s ? 'text-emerald-300' : 'text-slate-500'}>
                    {s ? `NV ${s.player.party[0]?.level || 1}` : 'VAZIO'}
                  </span>
                </div>
                {s ? (
                  <div className="text-[11px] text-slate-200 mt-0.5 truncate">
                    {getLocationName(s.mapId)} - {formatSaveTime(s.playTimeSeconds)} - {s.player.gold} OURO
                  </div>
                ) : (
                  <div className="text-[11px] text-slate-400 mt-0.5">Nenhum save encontrado</div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {!draft ? (
        <div className="rounded border-2 border-slate-500/40 bg-black/45 p-6 text-center text-sm text-slate-300 uppercase">
          Este slot esta vazio. Crie ou salve um jogo neste slot para poder edita-lo aqui.
        </div>
      ) : (
        <>
          {/* General Campaign State */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <div className="rounded border-2 border-slate-400/50 bg-black/45 p-3 space-y-2.5">
              <div className="text-xs font-black tracking-widest text-cyan-300 uppercase">
                DADOS GERAIS E POSICAO
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <label className="space-y-1">
                  <span className="text-slate-300 uppercase font-bold block">Ouro</span>
                  <input
                    type="number"
                    min={0}
                    max={9999999}
                    value={draft.player.gold}
                    onChange={e => updatePlayer(p => ({ ...p, gold: clampInt(e.target.value, 0, 9999999, p.gold) }))}
                    className="w-full px-2 py-1.5 rounded border border-slate-400 bg-black/75 text-yellow-300 font-bold"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-slate-300 uppercase font-bold block">Mapa Atual</span>
                  <select
                    value={draft.mapId}
                    onChange={e => setDraft(prev => prev ? { ...prev, mapId: e.target.value as MapId } : prev)}
                    className="w-full px-2 py-1.5 rounded border border-slate-400 bg-black/85 text-white font-bold"
                  >
                    {EDITABLE_MAPS.map(m => (
                      <option key={m.id} value={m.id}>{m.label}</option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="text-slate-300 uppercase font-bold block">Posicao X</span>
                  <input
                    type="number"
                    min={0}
                    max={159}
                    value={draft.player.x}
                    onChange={e => updatePlayer(p => ({ ...p, x: clampInt(e.target.value, 0, 159, p.x) }))}
                    className="w-full px-2 py-1.5 rounded border border-slate-400 bg-black/75 text-white font-bold"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-slate-300 uppercase font-bold block">Posicao Y</span>
                  <input
                    type="number"
                    min={0}
                    max={119}
                    value={draft.player.y}
                    onChange={e => updatePlayer(p => ({ ...p, y: clampInt(e.target.value, 0, 119, p.y) }))}
                    className="w-full px-2 py-1.5 rounded border border-slate-400 bg-black/75 text-white font-bold"
                  />
                </label>
              </div>
              <div className="space-y-1 pt-1">
                <span className="text-xs text-slate-300 uppercase font-bold block">Cristais Obtidos</span>
                <div className="flex flex-wrap gap-1.5">
                  {ARTIFACT_LIST.map(art => {
                    const has = (draft.player.artifacts || []).includes(art);
                    return (
                      <button
                        key={art}
                        type="button"
                        onClick={() => toggleArtifact(art)}
                        className={`px-3 py-1 rounded border text-xs font-black uppercase cursor-pointer ${
                          has
                            ? 'border-yellow-300 bg-amber-600/80 text-white'
                            : 'border-slate-600 bg-black/60 text-slate-400 hover:bg-white/10'
                        }`}
                      >
                        {art} - {has ? 'ON' : 'OFF'}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="rounded border-2 border-slate-400/50 bg-black/45 p-3 space-y-2.5">
              <div className="text-xs font-black tracking-widest text-cyan-300 uppercase">
                CONDICOES GLOBAIS DA CAMPANHA
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playCursor();
                    updatePlayer(p => {
                      const nextCleared = !p.winCondition;
                      const nextFlags = { ...(p.storyFlags || {}) };
                      if (nextCleared) {
                        nextFlags['win_condition'] = true;
                        nextFlags['game_cleared'] = true;
                      } else {
                        delete nextFlags['win_condition'];
                        delete nextFlags['game_cleared'];
                      }
                      return { ...p, winCondition: nextCleared, storyFlags: nextFlags };
                    });
                  }}
                  className={`p-2 rounded border text-xs font-black uppercase cursor-pointer ${
                    draft.player.winCondition
                      ? 'border-emerald-300 bg-emerald-800/75 text-white'
                      : 'border-slate-600 bg-black/60 text-slate-300'
                  }`}
                >
                  CAMPANHA ZERADA - {draft.player.winCondition ? 'SIM' : 'NAO'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playCursor();
                    updatePlayer(p => ({ ...p, lifyeMode: !p.lifyeMode }));
                  }}
                  className={`p-2 rounded border text-xs font-black uppercase cursor-pointer ${
                    draft.player.lifyeMode
                      ? 'border-purple-300 bg-purple-800/75 text-white'
                      : 'border-slate-600 bg-black/60 text-slate-300'
                  }`}
                >
                  MODO LIFYE - {draft.player.lifyeMode ? 'ATIVO' : 'OFF'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playCursor();
                    const next = !lifyeUnlocked;
                    if (next) {
                      unlockLifyeMode();
                    } else {
                      try { localStorage.removeItem('eldoria_lifye_unlocked'); } catch { /* ignore */ }
                    }
                    onToggleLifyeUnlocked?.(next);
                  }}
                  className={`p-2 rounded border text-xs font-black uppercase cursor-pointer sm:col-span-2 ${
                    lifyeUnlocked
                      ? 'border-cyan-300 bg-cyan-800/70 text-white'
                      : 'border-slate-600 bg-black/60 text-slate-300'
                  }`}
                >
                  NOVA CAMPANHA LIFYE DESBLOQUEADA - {lifyeUnlocked ? 'SIM' : 'NAO'}
                </button>
              </div>
              <div className="text-[11px] text-slate-300 pt-1">
                Lembre de clicar em SALVAR ALTERACOES no topo apos editar os valores.
              </div>
            </div>
          </div>

          {/* Hero Stats Editor */}
          {activeHero && (
            <div className="rounded border-2 border-slate-400/50 bg-black/45 p-3 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-black tracking-widest text-yellow-300 uppercase">
                  ATRIBUTOS DOS HEROIS
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playMenuHeal();
                      updateHero(selectedHeroIdx, h => ({
                        ...h,
                        stats: { ...h.stats, hp: h.stats.maxHp, mp: h.stats.maxMp },
                      }));
                    }}
                    className="px-2.5 py-1 rounded border border-emerald-400 bg-emerald-900/70 hover:bg-emerald-800 text-xs font-black uppercase text-emerald-100 cursor-pointer"
                  >
                    CURAR HP E MP
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playLevelUp();
                      updateHero(selectedHeroIdx, h => {
                        const nextLv = Math.min(99, h.level + 10);
                        const nextStats = {
                          ...h.stats,
                          maxHp: Math.min(9999, h.stats.maxHp + 180),
                          hp: Math.min(9999, h.stats.maxHp + 180),
                          maxMp: Math.min(999, h.stats.maxMp + 60),
                          mp: Math.min(999, h.stats.maxMp + 60),
                          vigor: Math.min(255, (h.stats.vigor || 10) + 12),
                          batPwr: Math.min(255, (h.stats.batPwr || 10) + 12),
                        };
                        return { ...h, level: nextLv, stats: nextStats, baseStats: h.baseStats ? { ...h.baseStats, ...nextStats } : undefined };
                      });
                    }}
                    className="px-2.5 py-1 rounded border border-yellow-300 bg-amber-700/70 hover:bg-amber-600 text-xs font-black uppercase text-white cursor-pointer"
                  >
                    MAIS 10 NIVEIS
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {draft.player.party.map((h, idx) => (
                  <button
                    key={h.id || idx}
                    type="button"
                    onClick={() => {
                      soundFX.playCursor();
                      setSelectedHeroIdx(idx);
                    }}
                    className={`px-3 py-1.5 rounded border-2 text-xs font-black uppercase cursor-pointer ${
                      idx === selectedHeroIdx
                        ? 'border-yellow-300 bg-blue-800/80 text-yellow-300'
                        : 'border-slate-600 bg-black/60 text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    {h.name} - {h.heroClass} - NV {h.level}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                <label className="space-y-1">
                  <span className="text-slate-300 uppercase font-bold block">Nivel</span>
                  <input
                    type="number"
                    min={1}
                    max={99}
                    value={activeHero.level}
                    onChange={e => updateHero(selectedHeroIdx, h => ({ ...h, level: clampInt(e.target.value, 1, 99, h.level) }))}
                    className="w-full px-2 py-1.5 rounded border border-slate-400 bg-black/75 text-yellow-300 font-bold"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-slate-300 uppercase font-bold block">HP Atual</span>
                  <input
                    type="number"
                    min={0}
                    max={9999}
                    value={activeHero.stats.hp}
                    onChange={e => setHeroStat(selectedHeroIdx, 'hp', clampInt(e.target.value, 0, 9999, activeHero.stats.hp))}
                    className="w-full px-2 py-1.5 rounded border border-slate-400 bg-black/75 text-emerald-300 font-bold"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-slate-300 uppercase font-bold block">HP Maximo</span>
                  <input
                    type="number"
                    min={1}
                    max={9999}
                    value={activeHero.stats.maxHp}
                    onChange={e => setHeroStat(selectedHeroIdx, 'maxHp', clampInt(e.target.value, 1, 9999, activeHero.stats.maxHp))}
                    className="w-full px-2 py-1.5 rounded border border-slate-400 bg-black/75 text-emerald-200 font-bold"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-slate-300 uppercase font-bold block">MP Atual</span>
                  <input
                    type="number"
                    min={0}
                    max={999}
                    value={activeHero.stats.mp}
                    onChange={e => setHeroStat(selectedHeroIdx, 'mp', clampInt(e.target.value, 0, 999, activeHero.stats.mp))}
                    className="w-full px-2 py-1.5 rounded border border-slate-400 bg-black/75 text-cyan-300 font-bold"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-slate-300 uppercase font-bold block">MP Maximo</span>
                  <input
                    type="number"
                    min={0}
                    max={999}
                    value={activeHero.stats.maxMp}
                    onChange={e => setHeroStat(selectedHeroIdx, 'maxMp', clampInt(e.target.value, 0, 999, activeHero.stats.maxMp))}
                    className="w-full px-2 py-1.5 rounded border border-slate-400 bg-black/75 text-cyan-200 font-bold"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-slate-300 uppercase font-bold block">Forca - Vigor</span>
                  <input
                    type="number"
                    min={1}
                    max={255}
                    value={activeHero.stats.vigor ?? 10}
                    onChange={e => setHeroStat(selectedHeroIdx, 'vigor', clampInt(e.target.value, 1, 255, activeHero.stats.vigor ?? 10))}
                    className="w-full px-2 py-1.5 rounded border border-slate-400 bg-black/75 text-orange-300 font-bold"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-slate-300 uppercase font-bold block">Poder de Batalha</span>
                  <input
                    type="number"
                    min={1}
                    max={255}
                    value={activeHero.stats.batPwr ?? 10}
                    onChange={e => setHeroStat(selectedHeroIdx, 'batPwr', clampInt(e.target.value, 1, 255, activeHero.stats.batPwr ?? 10))}
                    className="w-full px-2 py-1.5 rounded border border-slate-400 bg-black/75 text-orange-200 font-bold"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-slate-300 uppercase font-bold block">Defesa</span>
                  <input
                    type="number"
                    min={0}
                    max={255}
                    value={activeHero.stats.def ?? 10}
                    onChange={e => setHeroStat(selectedHeroIdx, 'def', clampInt(e.target.value, 0, 255, activeHero.stats.def ?? 10))}
                    className="w-full px-2 py-1.5 rounded border border-slate-400 bg-black/75 text-slate-100 font-bold"
                  />
                </label>
              </div>
            </div>
          )}

          {/* Story Flags / Gatilhos */}
          <div className="rounded border-2 border-slate-400/50 bg-black/45 p-3 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-black tracking-widest text-cyan-300 uppercase">
                GATILHOS E CONDICOES DA CAMPANHA
              </div>
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  placeholder="Novo gatilho custom"
                  value={customFlagKey}
                  onChange={e => setCustomFlagKey(e.target.value)}
                  className="px-2 py-1 rounded border border-slate-400 bg-black/75 text-xs text-white"
                />
                <button
                  type="button"
                  onClick={handleAddCustomFlag}
                  className="px-2.5 py-1 rounded border border-cyan-300 bg-blue-800 hover:bg-blue-700 text-xs font-black uppercase text-white cursor-pointer"
                >
                  ATIVAR
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {FLAG_GROUPS.map(group => (
                <div key={group.title} className="space-y-1.5">
                  <div className="text-[11px] font-black text-yellow-300 uppercase">{group.title}</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5">
                    {group.flags.map(flag => {
                      const on = Boolean(activeFlags[flag.key]);
                      return (
                        <button
                          key={flag.key}
                          type="button"
                          onClick={() => toggleFlag(flag.key)}
                          className={`px-2.5 py-1.5 rounded border text-left text-[11px] font-bold uppercase cursor-pointer flex items-center justify-between gap-2 ${
                            on
                              ? 'border-emerald-300 bg-emerald-900/65 text-emerald-100'
                              : 'border-slate-600/80 bg-black/55 text-slate-400 hover:bg-white/10'
                          }`}
                        >
                          <span className="truncate">{flag.label}</span>
                          <span className={on ? 'text-emerald-300 shrink-0' : 'text-slate-500 shrink-0'}>
                            {on ? 'ON' : 'OFF'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              {extraFlags.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-black text-purple-300 uppercase">OUTROS GATILHOS ATIVOS</div>
                  <div className="flex flex-wrap gap-1.5">
                    {extraFlags.map(k => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => toggleFlag(k)}
                        className="px-2.5 py-1 rounded border border-purple-300 bg-purple-900/60 text-[11px] font-bold text-purple-100 cursor-pointer"
                      >
                        {k} - REMOVER
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
