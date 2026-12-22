// Authentic 16-bit sound effects using ONLY the Final Fantasy VI audio files (/Final Fantasy VI/*)
import { normKey } from './textFormat';

interface SoundDef {
  path: string;
  volume: number;
  durationMs: number;
}

export interface SoundPlaybackInfo {
  key: string;
  durationMs: number;
  effectiveDurationMs: number;
  playbackRate: number;
  isLongSpecial: boolean;
  waitForCompletion: (minWaitMs?: number) => Promise<void>;
}

const LONG_SPECIAL_SFX_THRESHOLD_MS = 1200;

const FF6_SOUND_MAP: Record<string, SoundDef> = {
  cursor: { path: '/Final Fantasy VI/8d82b5_Final_Fantasy_VI_Pointer_Finger_Sound_Effect.mp3', volume: 0.55, durationMs: 180 },
  select: { path: '/Final Fantasy VI/8d82b5_Final_Fantasy_VI_Pointer_Finger_Sound_Effect.mp3', volume: 0.55, durationMs: 180 },
  cancel: { path: '/Final Fantasy VI/FCMenuTing2.wav', volume: 0.45, durationMs: 450 },
  attack: { path: '/Final Fantasy VI/65SwordSlash.wav', volume: 0.70, durationMs: 1453 },
  attack_fist: { path: '/Final Fantasy VI/33HitFist.wav', volume: 0.75, durationMs: 205 },
  attack_claw: { path: '/Final Fantasy VI/8BClawSlash.wav', volume: 0.75, durationMs: 231 },
  attack_sword: { path: '/Final Fantasy VI/A4SwordSlash.wav', volume: 0.75, durationMs: 269 },
  hit: { path: '/Final Fantasy VI/smallEsplosion.wav', volume: 0.65, durationMs: 521 },
  huge_attack: { path: '/Final Fantasy VI/hugeAttack.wav', volume: 0.75, durationMs: 4833 },
  small_explosion: { path: '/Final Fantasy VI/smallEsplosion.wav', volume: 0.65, durationMs: 521 },
  explosion: { path: '/Final Fantasy VI/13Explosion.wav', volume: 0.75, durationMs: 1749 },
  canon_explosion: { path: '/Final Fantasy VI/10CanonExplosion.wav', volume: 0.75, durationMs: 3284 },
  punch: { path: '/Final Fantasy VI/21ConstantPunching.wav', volume: 0.75, durationMs: 6264 },
  laser: { path: '/Final Fantasy VI/0CLaserAtk.wav', volume: 0.75, durationMs: 4286 },
  miss: { path: '/Final Fantasy VI/0DMiss.wav', volume: 0.60, durationMs: 88 },

  // Magias Elementais e Ofensivas
  fire: { path: '/Final Fantasy VI/16Fire1.wav', volume: 0.70, durationMs: 569 },
  fire2: { path: '/Final Fantasy VI/42Fire2.wav', volume: 0.75, durationMs: 866 },
  fire3: { path: '/Final Fantasy VI/19Fire3.wav', volume: 0.75, durationMs: 1274 },
  inferno: { path: '/Final Fantasy VI/06InFerno.wav', volume: 0.75, durationMs: 3737 },
  little_inferno: { path: '/Final Fantasy VI/littleinferno.wav', volume: 0.70, durationMs: 2061 },
  bolt: { path: '/Final Fantasy VI/43Bolt1.wav', volume: 0.70, durationMs: 634 },
  bolt2: { path: '/Final Fantasy VI/3DBolt2.wav', volume: 0.75, durationMs: 1522 },
  bolt3: { path: '/Final Fantasy VI/15Bolt3.wav', volume: 0.75, durationMs: 1335 },
  ice: { path: '/Final Fantasy VI/18Ice1.wav', volume: 0.70, durationMs: 1472 },
  ice2: { path: '/Final Fantasy VI/36Ice2Part1.wav', volume: 0.75, durationMs: 1793 },
  ice2_part2: { path: '/Final Fantasy VI/37Ice2Part2.wav', volume: 0.75, durationMs: 967 },
  ice3: { path: '/Final Fantasy VI/4DIce3.wav', volume: 0.75, durationMs: 1435 },
  wind: { path: '/Final Fantasy VI/6EWind.wav', volume: 0.70, durationMs: 1479 },
  earthquake: { path: '/Final Fantasy VI/A5Earthquake.wav', volume: 0.75, durationMs: 8732 },
  distant_boom: { path: '/Final Fantasy VI/F0DistantBoom.wav', volume: 0.70, durationMs: 2487 },
  flare: { path: '/Final Fantasy VI/A2Flare.wav', volume: 0.75, durationMs: 3797 },
  comet: { path: '/Final Fantasy VI/25MeteorShorter.wav', volume: 0.75, durationMs: 4416 },
  meteor: { path: '/Final Fantasy VI/1AMeteor.wav', volume: 0.75, durationMs: 4700 },
  holy: { path: '/Final Fantasy VI/3EPeral.wav', volume: 0.75, durationMs: 6079 },
  ultima: { path: '/Final Fantasy VI/05Ultima.wav', volume: 0.80, durationMs: 4455 },
  esper_attack: { path: '/Final Fantasy VI/14EsperAttack.wav', volume: 0.75, durationMs: 3994 },
  dragon_esper: { path: '/Final Fantasy VI/08DragonEsper.wav', volume: 0.75, durationMs: 3256 },
  dragon_attack: { path: '/Final Fantasy VI/0EDragonAttack.wav', volume: 0.75, durationMs: 3437 },

  // Magias de Cura e Restauracao
  cure: { path: '/Final Fantasy VI/66CureSpellPart1.wav', volume: 0.70, durationMs: 2129 },
  cure2: { path: '/Final Fantasy VI/2AHealingSpellFirstPart.wav', volume: 0.72, durationMs: 1928 },
  curaga: { path: '/Final Fantasy VI/66CureSpellPart1.wav', volume: 0.75, durationMs: 2129 },
  heal: { path: '/Final Fantasy VI/66CureSpellPart1.wav', volume: 0.70, durationMs: 2129 },
  life: { path: '/Final Fantasy VI/4CLife.wav', volume: 0.75, durationMs: 1814 },
  curative_item: { path: '/Final Fantasy VI/34CurativeItem.wav', volume: 0.68, durationMs: 2596 },
  phoenix_down: { path: '/Final Fantasy VI/9EPhoenixDown.wav', volume: 0.70, durationMs: 3858 },
  elixir: { path: '/Final Fantasy VI/2fElixir.wav', volume: 0.72, durationMs: 4160 },
  menu_heal: { path: '/Final Fantasy VI/EECureInMenu.wav', volume: 0.75, durationMs: 2461 },

  // Magias de Suporte e Buffs
  protect: { path: '/Final Fantasy VI/SafeProtect.wav', volume: 0.72, durationMs: 2461 },
  shell: { path: '/Final Fantasy VI/45Shell.wav', volume: 0.70, durationMs: 2620 },
  haste: { path: '/Final Fantasy VI/07Haste.wav', volume: 0.72, durationMs: 2697 },

  // Magias de Status e Debuffs
  sleep: { path: '/Final Fantasy VI/39Muddle.wav', volume: 0.65, durationMs: 1000 },
  poison: { path: '/Final Fantasy VI/20Poison.wav', volume: 0.70, durationMs: 1260 },
  bio: { path: '/Final Fantasy VI/20Poison.wav', volume: 0.72, durationMs: 1260 },
  break: { path: '/Final Fantasy VI/35BreakSpell.wav', volume: 0.70, durationMs: 2589 },
  silence: { path: '/Final Fantasy VI/D4NoiseBlaster.wav', volume: 0.65, durationMs: 2229 },
  blind: { path: '/Final Fantasy VI/38ImpSpellPart1.wav', volume: 0.70, durationMs: 2483 },
  drain: { path: '/Final Fantasy VI/0ARasp.wav', volume: 0.70, durationMs: 2841 },
  drain2: { path: '/Final Fantasy VI/0BRasp2.wav', volume: 0.70, durationMs: 2137 },
  demi: { path: '/Final Fantasy VI/1FDemiShort.wav', volume: 0.70, durationMs: 2657 },
  scan: { path: '/Final Fantasy VI/09Scan.wav', volume: 0.65, durationMs: 1778 },
  eerie: { path: '/Final Fantasy VI/0FEerie.wav', volume: 0.70, durationMs: 5599 },

  // Sons de Conjuracao e Chanting
  magic_cast_black: { path: '/Final Fantasy VI/01BlackMagic.wav', volume: 0.65, durationMs: 1665 },
  magic_cast_black2: { path: '/Final Fantasy VI/03BlackMagic2.wav', volume: 0.68, durationMs: 1913 },
  magic_cast_white: { path: '/Final Fantasy VI/02WhiteMagic.wav', volume: 0.65, durationMs: 1622 },
  magic_cast_effect: { path: '/Final Fantasy VI/00BlueMagic.wav', volume: 0.65, durationMs: 1873 },
  magic: { path: '/Final Fantasy VI/16Fire1.wav', volume: 0.70, durationMs: 569 },

  // Sistema e Batalha
  runic: { path: '/Final Fantasy VI/Runic.wav', volume: 0.65, durationMs: 1333 },
  runaway: { path: '/Final Fantasy VI/runaway.wav', volume: 0.65, durationMs: 1208 },
  boss_appear: { path: '/Final Fantasy VI/EFBossAppearingEscaping.wav', volume: 0.70, durationMs: 1663 },
  boss_death: { path: '/Final Fantasy VI/F2BossDeath.wav', volume: 0.75, durationMs: 1669 },
  monster_death: { path: '/Final Fantasy VI/2DMonsterDeath.wav', volume: 0.75, durationMs: 1023 },
  block_shield: { path: '/Final Fantasy VI/A0BlockShield.wav', volume: 0.78, durationMs: 499 },
  chest_close: { path: '/Final Fantasy VI/F7CloseBigNear.wav', volume: 0.60, durationMs: 305 },
  dice: { path: '/Final Fantasy VI/F3DiceThrown.wav', volume: 0.60, durationMs: 516 },
  dice2: { path: '/Final Fantasy VI/FADice2.wav', volume: 0.60, durationMs: 480 },
  mog: { path: '/Final Fantasy VI/F9Mog.wav', volume: 0.60, durationMs: 306 },
  esper: { path: '/Final Fantasy VI/esperCry.wav', volume: 0.70, durationMs: 4526 },
  ghost: { path: '/Final Fantasy VI/FBGhostMusic.wav', volume: 0.60, durationMs: 6167 },
  levelup: { path: '/Final Fantasy VI/8d82b5_Final_Fantasy_VI_Save_Game_Chime_Sound_Effect.mp3', volume: 0.65, durationMs: 1200 },
  save: { path: '/Final Fantasy VI/29SaveTingEcho.wav', volume: 0.65, durationMs: 1311 },
  turn_start: { path: '/Final Fantasy VI/44Ting.wav', volume: 0.60, durationMs: 1515 },
  door: { path: '/Final Fantasy VI/8d82b5_Final_Fantasy_VI_Door_Sound_Effect.mp3', volume: 0.55, durationMs: 400 },
  stairs: { path: '/Final Fantasy VI/8d82b5_Final_Fantasy_VI_Door_Sound_Effect.mp3', volume: 0.55, durationMs: 400 },
  battle_start: { path: '/Final Fantasy VI/C1Encounter.wav', volume: 0.75, durationMs: 995 },
  achievement: { path: '/xbox-360-achievement-sound.mp3', volume: 0.78, durationMs: 1800 },
};

export const FF6_SOUND_KEYS = Object.keys(FF6_SOUND_MAP);

class SoundFX {
  public enabled: boolean = true;
  private masterVolume: number = 0.75;
  private audioCache: Map<string, HTMLAudioElement[]> = new Map();
  private synthCtx: AudioContext | null = null;

  private blobUrls: Map<string, string> = new Map();
  private preloadPromise: Promise<void> | null = null;
  private isPreloaded: boolean = false;

  constructor() {
    if (typeof window !== 'undefined') {
      const savedVol = localStorage.getItem('eldoria_sfx_volume');
      if (savedVol !== null) {
        const parsed = parseFloat(savedVol);
        if (!isNaN(parsed)) {
          this.masterVolume = Math.max(0, Math.min(1, parsed));
        }
      }
    }
  }

  public get volume(): number {
    return this.masterVolume;
  }

  public getVolume(): number {
    return this.masterVolume;
  }

  public setVolume(vol: number): void {
    this.masterVolume = Math.max(0, Math.min(1, vol));
    if (typeof window !== 'undefined') {
      localStorage.setItem('eldoria_sfx_volume', String(this.masterVolume));
    }
    // Update existing audio instances in cache
    this.audioCache.forEach((pool, name) => {
      const soundDef = FF6_SOUND_MAP[name] || { path: '', volume: 0.5 };
      pool.forEach(audio => {
        audio.volume = Math.max(0, Math.min(1, soundDef.volume * this.masterVolume));
      });
    });
  }

  public async preloadSounds(
    onProgress?: (loaded: number, total: number, key: string) => void
  ): Promise<void> {
    if (this.isPreloaded) {
      const totalUnique = new Set(Object.values(FF6_SOUND_MAP).map(d => d.path)).size;
      onProgress?.(totalUnique, totalUnique, 'ready');
      return;
    }
    if (this.preloadPromise) {
      return this.preloadPromise;
    }

    this.preloadPromise = (async () => {
      // Group sound keys by unique file path so shared audio files are fetched ONLY ONCE
      const pathToKeys = new Map<string, string[]>();
      for (const [key, def] of Object.entries(FF6_SOUND_MAP)) {
        const list = pathToKeys.get(def.path) || [];
        list.push(key);
        pathToKeys.set(def.path, list);
      }

      const entries = Array.from(pathToKeys.entries());
      const total = entries.length;
      let loaded = 0;
      const BATCH_SIZE = 6;

      for (let i = 0; i < entries.length; i += BATCH_SIZE) {
        const batch = entries.slice(i, i + BATCH_SIZE);
        await Promise.all(batch.map(async ([path, keys]) => {
          let blobUrl = this.blobUrls.get(path);
          if (!blobUrl) {
            const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
            const timer = controller ? setTimeout(() => controller.abort(), 12000) : null;
            try {
              const res = await fetch(encodeURI(path), controller ? { signal: controller.signal } : undefined);
              const contentType = (res.headers.get('content-type') || '').toLowerCase();
              if (res.ok && !contentType.includes('text/html')) {
                const blob = await res.blob();
                blobUrl = URL.createObjectURL(blob);
                this.blobUrls.set(path, blobUrl);
              }
            } catch {
              // Fallback to direct path on demand if a single file fails
            } finally {
              if (timer !== null) clearTimeout(timer);
            }
          }

          const finalSrc = blobUrl || encodeURI(path);
          for (const key of keys) {
            const soundDef = FF6_SOUND_MAP[key];
            if (!soundDef) continue;
            const pool: HTMLAudioElement[] = [];
            const poolSize = key === 'cursor' || key === 'select' || key === 'attack_sword' || key === 'hit' ? 3 : 2;
            for (let p = 0; p < poolSize; p++) {
              const audio = new Audio(finalSrc);
              audio.preload = 'auto';
              audio.volume = Math.max(0, Math.min(1, soundDef.volume * this.masterVolume));
              pool.push(audio);
            }
            this.audioCache.set(key, pool);
          }

          loaded++;
          onProgress?.(loaded, total, keys[0] || 'sfx');
        }));

        // Yield briefly between batches so the loading bar stays fluid
        await new Promise(resolve => setTimeout(resolve, 0));
      }

      this.isPreloaded = true;
    })();

    try {
      await this.preloadPromise;
    } finally {
      this.preloadPromise = null;
    }
  }

  public unlockAudio(): void {
    // Resume/unlock when user interacts
    try {
      if (this.synthCtx && this.synthCtx.state === 'suspended') {
        this.synthCtx.resume().catch(() => {});
      }
    } catch {
      // Ignore AudioContext unlock errors
    }
  }

  private getOrCreateAudio(name: string): HTMLAudioElement {
    const soundDef = FF6_SOUND_MAP[name] || { path: `/Final Fantasy VI/${name}.wav`, volume: 0.5, durationMs: 600 };
    let pool = this.audioCache.get(name);
    if (!pool) {
      pool = [];
      this.audioCache.set(name, pool);
    }
    const computedVol = Math.max(0, Math.min(1, soundDef.volume * this.masterVolume));
    // Find an available (ended or paused) audio element
    const available = pool.find(a => a.paused || a.ended);
    if (available) {
      available.onended = null;
      available.currentTime = 0;
      available.playbackRate = 1;
      available.volume = computedVol;
      return available;
    }
    // Otherwise spawn a new one (pool up to 5 concurrent instances per sound)
    const audio = new Audio(soundDef.path);
    audio.preload = 'auto';
    audio.playbackRate = 1;
    audio.volume = computedVol;
    pool.push(audio);
    return audio;
  }

  private playSoundFile(name: string, playbackRate: number = 1): HTMLAudioElement | null {
    if (!this.enabled || this.masterVolume <= 0) return null;
    try {
      const audio = this.getOrCreateAudio(name);
      const safeRate = Math.max(0.5, Math.min(2.5, playbackRate));
      audio.playbackRate = safeRate;
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // Playback blocked or not ready
        });
      }
      return audio;
    } catch {
      return null;
    }
  }

  public getSoundDurationMs(name: string): number {
    return FF6_SOUND_MAP[name]?.durationMs ?? 600;
  }

  private createSynthPlaybackInfo(key: string, durationMs: number, playbackRate: number = 1): SoundPlaybackInfo {
    const safeRate = Math.max(0.5, Math.min(2.5, playbackRate));
    const effectiveDurationMs = Math.round(durationMs / safeRate);
    return {
      key,
      durationMs,
      effectiveDurationMs,
      playbackRate: safeRate,
      isLongSpecial: durationMs >= LONG_SPECIAL_SFX_THRESHOLD_MS,
      waitForCompletion: (minWaitMs = 520) => {
        const waitMs = Math.max(minWaitMs, effectiveDurationMs);
        return new Promise(resolve => setTimeout(resolve, waitMs));
      },
    };
  }

  private playSoundTracked(name: string, playbackRate: number = 1, durationOverrideMs?: number): SoundPlaybackInfo {
    const safeRate = Math.max(0.5, Math.min(2.5, playbackRate));
    const durationMs = durationOverrideMs ?? this.getSoundDurationMs(name);
    const effectiveDurationMs = Math.round(durationMs / safeRate);
    const audio = this.playSoundFile(name, safeRate);

    const waitForCompletion = (minWaitMs: number = 520): Promise<void> => {
      const targetWaitMs = Math.max(minWaitMs, effectiveDurationMs);
      if (!audio || typeof window === 'undefined') {
        return new Promise(resolve => setTimeout(resolve, targetWaitMs));
      }

      return new Promise(resolve => {
        let settled = false;
        let audioEnded = false;
        let minElapsed = false;

        const cleanup = () => {
          audio.removeEventListener('ended', handleEnded);
          audio.removeEventListener('error', handleError);
          clearTimeout(minTimer);
          clearTimeout(safetyTimer);
        };

        const tryFinish = () => {
          if (settled) return;
          if (audioEnded && minElapsed) {
            settled = true;
            cleanup();
            resolve();
          }
        };

        const handleEnded = () => {
          audioEnded = true;
          tryFinish();
        };

        const handleError = () => {
          audioEnded = true;
          tryFinish();
        };

        // Ensure animation completes even if audio ended slightly earlier or was blocked
        const minTimer = window.setTimeout(() => {
          minElapsed = true;
          if (audio.ended || audio.paused) {
            audioEnded = true;
          }
          tryFinish();
        }, targetWaitMs);

        // Safety cap so combat never hangs on sluggish browser audio events
        const safetyTimer = window.setTimeout(() => {
          if (!settled) {
            settled = true;
            cleanup();
            resolve();
          }
        }, targetWaitMs + 320);

        audio.addEventListener('ended', handleEnded, { once: true });
        audio.addEventListener('error', handleError, { once: true });
      });
    };

    return {
      key: name,
      durationMs,
      effectiveDurationMs,
      playbackRate: safeRate,
      isLongSpecial: durationMs >= LONG_SPECIAL_SFX_THRESHOLD_MS,
      waitForCompletion,
    };
  }

  private getSynthContext(): AudioContext | null {
    if (!this.enabled || this.masterVolume <= 0 || typeof window === 'undefined') return null;
    try {
      if (!this.synthCtx) {
        const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctx) return null;
        this.synthCtx = new Ctx();
      }
      if (this.synthCtx.state === 'suspended') {
        this.synthCtx.resume().catch(() => {});
      }
      return this.synthCtx;
    } catch {
      return null;
    }
  }

  private playRetroSynthTone(
    notes: Array<{
      delay: number;
      dur: number;
      freqStart: number;
      freqEnd?: number;
      type?: OscillatorType;
      gain?: number;
    }>
  ): void {
    const ctx = this.getSynthContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const volScale = Math.max(0, Math.min(1, this.masterVolume));

    notes.forEach(n => {
      try {
        const osc = ctx.createOscillator();
        const amp = ctx.createGain();
        osc.type = n.type || 'triangle';
        const t0 = now + n.delay;
        const t1 = t0 + n.dur;
        osc.frequency.setValueAtTime(Math.max(40, n.freqStart), t0);
        if (n.freqEnd && n.freqEnd !== n.freqStart) {
          osc.frequency.exponentialRampToValueAtTime(Math.max(40, n.freqEnd), t1);
        }
        const peak = Math.max(0.001, (n.gain ?? 0.16) * volScale);
        amp.gain.setValueAtTime(0.0001, t0);
        amp.gain.linearRampToValueAtTime(peak, t0 + Math.min(0.025, n.dur * 0.25));
        amp.gain.exponentialRampToValueAtTime(0.0001, t1);
        osc.connect(amp);
        amp.connect(ctx.destination);
        osc.start(t0);
        osc.stop(t1 + 0.02);
      } catch {
        // Ignore synth node failure
      }
    });
  }

  public playByKey(key: string): void {
    if (!key) return;
    if (key === 'ice2') {
      this.playGeada();
      return;
    }
    this.playSoundFile(key);
  }

  // 1. Cursor movement sound (FF6 Ting)
  playCursor() {
    this.playSoundFile('cursor');
  }

  // 2. Selection / Confirm sound (FF6 Fight Ting)
  playSelect() {
    this.playSoundFile('select');
  }

  // Equip sound
  playEquip() {
    this.playSoundFile('select');
  }

  // 3. Cancel / Back sound
  playCancel() {
    this.playSoundFile('cancel');
  }

  // 4. Physical Attack / Weapon Slash sound by hero class
  playAttack(heroClass?: string, playbackRate: number = 1): SoundPlaybackInfo {
    const cls = normKey(heroClass);
    if (cls.includes('monge') || cls.includes('mestre') || cls.includes('lutador')) {
      return this.playSoundTracked('attack_fist', playbackRate);
    }
    if (cls.includes('ladrao') || cls.includes('ninja')) {
      return this.playSoundTracked('attack_claw', playbackRate);
    }
    if (cls.includes('guerreiro') || cls.includes('cavalheiro') || cls.includes('cavaleiro')) {
      return this.playSoundTracked('attack_sword', playbackRate);
    }
    return this.playSoundTracked('attack', playbackRate);
  }

  // Sword slash alias
  playSword(playbackRate: number = 1): SoundPlaybackInfo {
    return this.playSoundTracked('attack', playbackRate);
  }

  // Punch / Physical Impact alias (FF6 21ConstantPunching)
  playPunch(playbackRate: number = 1): SoundPlaybackInfo {
    return this.playSoundTracked('punch', playbackRate);
  }

  // Laser Attack (FF6 0CLaserAtk)
  playLaser(playbackRate: number = 1): SoundPlaybackInfo {
    return this.playSoundTracked('laser', playbackRate);
  }

  // Miss / Evade sound (FF6 0DMiss)
  playMiss() {
    this.playSoundFile('miss');
  }

  // Drain / Rasp MP & HP sound (FF6 0ARasp)
  playDrain(playbackRate: number = 1): SoundPlaybackInfo {
    return this.playSoundTracked('drain', playbackRate);
  }

  // Demi / Gravity sound (FF6 1FDemiShort)
  playDemi(playbackRate: number = 1): SoundPlaybackInfo {
    return this.playSoundTracked('demi', playbackRate);
  }

  // Dragon Esper / Roar (FF6 08DragonEsper)
  playDragonEsper(playbackRate: number = 1): SoundPlaybackInfo {
    return this.playSoundTracked('dragon_esper', playbackRate);
  }

  // Eerie / Void Ambience (FF6 0FEerie)
  playEerie(playbackRate: number = 1): SoundPlaybackInfo {
    return this.playSoundTracked('eerie', playbackRate);
  }

  // Devastating / Special / Critical strike (FF6 hugeAttack)
  playHugeAttack(playbackRate: number = 1): SoundPlaybackInfo {
    return this.playSoundTracked('huge_attack', playbackRate);
  }

  // 5. Impact / Damage Hit sound (FF6 smallEsplosion)
  playHit() {
    this.playSoundFile('hit');
  }

  // 6. Magic / Skill Cast sound (FF6 elemental spells and debuffs)
  playMagic(spellNameOrElement?: string, playbackRate: number = 1): SoundPlaybackInfo {
    if (spellNameOrElement) {
      const lower = normKey(spellNameOrElement);

      // Remedio (antidoto magico - deve checar antes de cura generica)
      if (lower.includes('remedio') || lower.includes('antidoto')) {
        return this.playRemedy(playbackRate);
      }

      // Cura e Restauracao
      if (lower.includes('cura') || lower.includes('curaga') || lower.includes('milagre')) {
        return this.playHeal(spellNameOrElement, playbackRate);
      }
      if (lower.includes('vida') || lower.includes('reviver') || lower.includes('raise') || lower.includes('life')) {
        return this.playLife(playbackRate);
      }

      // Fogo / Brasa / Incendio
      if (lower.includes('fogo 2') || lower.includes('fire 2') || lower.includes('fogo_2') || lower.includes('incendio')) {
        return this.playFire(2, playbackRate);
      }
      if (lower.includes('fogo') || lower.includes('fire') || lower.includes('inferno') || lower.includes('chama') || lower.includes('brasa')) {
        return this.playFire(1, playbackRate);
      }

      // Trovao / Trovoada
      if (lower.includes('trovao 2') || lower.includes('bolt 2') || lower.includes('trovao_2') || (lower.includes('trovao') && !lower.includes('trovoada'))) {
        return this.playBolt(2, playbackRate);
      }
      if (lower.includes('trovoada') || lower.includes('raio') || lower.includes('bolt') || lower.includes('zap') || lower.includes('eletric')) {
        return this.playBolt(1, playbackRate);
      }

      // Gelo / Geada / Nevasca
      if (lower.includes('gelo 3') || lower.includes('ice 3') || lower.includes('nevasca') || lower.includes('blizzard 2')) {
        return this.playIce(3, playbackRate);
      }
      if (lower.includes('geada') || lower.includes('gelo 2') || lower.includes('ice 2') || lower.includes('gelo_2')) {
        return this.playGeada(playbackRate);
      }
      if (lower.includes('gelo') || lower.includes('ice') || lower.includes('blizzard')) {
        return this.playIce(1, playbackRate);
      }

      // Terra / Sismo
      if (lower.includes('sismo') || lower.includes('terra') || lower.includes('terremoto') || lower.includes('quake') || lower.includes('pedra')) {
        return this.playEarthquake(playbackRate);
      }

      // Vento
      if (lower.includes('vento') || lower.includes('ar') || lower.includes('aero') || lower.includes('tempest')) {
        return this.playWind(playbackRate);
      }

      // Magias Supremas
      if (lower.includes('flare')) {
        return this.playFlare(playbackRate);
      }
      if (lower.includes('ultima')) {
        return this.playUltima(playbackRate);
      }
      if (lower.includes('cometa')) {
        return this.playComet(playbackRate);
      }
      if (lower.includes('meteoro')) {
        return this.playMeteor(playbackRate);
      }
      if (lower.includes('fade') || lower.includes('sagrado') || lower.includes('holy') || lower.includes('pearl')) {
        return this.playHoly(playbackRate);
      }

      // Buffs e Suporte
      if (lower.includes('escudo') || lower.includes('protect') || lower.includes('safe')) {
        return this.playProtect(playbackRate);
      }
      if (lower.includes('furia') || lower.includes('bserk') || lower.includes('berserk')) {
        return this.playBerserk(playbackRate);
      }
      if (lower.includes('shell')) {
        return this.playShell(playbackRate);
      }
      if (lower.includes('pressa') || lower.includes('haste')) {
        return this.playHaste(playbackRate);
      }

      // Debuffs e Status
      if (lower.includes('sono') || lower.includes('sleep')) {
        return this.playSleep(playbackRate);
      }
      if (lower.includes('bio')) {
        return this.playBio(playbackRate);
      }
      if (lower.includes('veneno') || lower.includes('poison')) {
        return this.playPoison(playbackRate);
      }
      if (lower.includes('silencio') || lower.includes('silence') || lower.includes('mute')) {
        return this.playSilence(playbackRate);
      }
      if (lower.includes('cegueira') || lower.includes('blind')) {
        return this.playBlind(playbackRate);
      }
      if (lower.includes('lentidao') || lower.includes('slow')) {
        return this.playSlow(playbackRate);
      }
      if (lower.includes('desarmar') || lower.includes('break') || lower.includes('dispel')) {
        return this.playBreak(playbackRate);
      }

      if (lower.includes('runic') || lower.includes('absorver') || lower.includes('barreira')) {
        return this.playRunic(playbackRate);
      }
    }
    return this.playSoundTracked('magic', playbackRate);
  }

  // Pre-casting chant sound based on magic category and optional spell tier
  playMagicCast(category?: 'Cura' | 'Ataque' | 'Efeito' | string, spellName?: string) {
    const k = normKey(spellName || '');
    if (k.includes('fade')) {
      this.playSoundFile('magic_cast_white');
      return;
    }
    if (category === 'Cura') {
      this.playSoundFile('magic_cast_white');
    } else if (category === 'Efeito') {
      this.playSoundFile('magic_cast_effect');
    } else if (k.includes('flare') || k.includes('cometa') || k.includes('sismo') || k.includes('incendio') || k.includes('nevasca') || k === 'trovao') {
      this.playSoundFile('magic_cast_black2');
    } else {
      this.playSoundFile('magic_cast_black');
    }
  }

  // 7. Fire magic (FF6 Fire 1, 2, 3)
  playFire(tier: number | string = 1, playbackRate: number = 1): SoundPlaybackInfo {
    const t = String(tier);
    if (t === '2') {
      return this.playSoundTracked('fire2', playbackRate);
    } else if (t === '3') {
      return this.playSoundTracked('fire3', playbackRate);
    }
    return this.playSoundTracked('fire', playbackRate);
  }

  // 8. Bolt / Lightning magic (FF6 Bolt 1, 2, 3)
  playBolt(tier: number | string = 1, playbackRate: number = 1): SoundPlaybackInfo {
    const t = String(tier);
    if (t === '2') {
      return this.playSoundTracked('bolt2', playbackRate);
    } else if (t === '3') {
      return this.playSoundTracked('bolt3', playbackRate);
    }
    return this.playSoundTracked('bolt', playbackRate);
  }

  // 9. Ice / Blizzard magic (FF6 Ice 1, Ice 2 2-part, Ice 3)
  playIce(tier: number | string = 1, playbackRate: number = 1): SoundPlaybackInfo {
    const t = String(tier);
    if (t === '2') {
      return this.playGeada(playbackRate);
    } else if (t === '3') {
      return this.playSoundTracked('ice3', playbackRate);
    }
    return this.playSoundTracked('ice', playbackRate);
  }

  // Geada (FF6 36Ice2Part1 + 37Ice2Part2)
  playGeada(playbackRate: number = 1): SoundPlaybackInfo {
    const safeRate = Math.max(0.5, Math.min(2.5, playbackRate));
    const totalMs = this.getSoundDurationMs('ice2') + this.getSoundDurationMs('ice2_part2');
    const effectiveTotalMs = Math.round(totalMs / safeRate);
    const part1 = this.playSoundFile('ice2', safeRate);
    let part2: HTMLAudioElement | null = null;
    const part2Waiters: Array<() => void> = [];

    if (part1) {
      part1.onended = () => {
        part1.onended = null;
        part2 = this.playSoundFile('ice2_part2', safeRate);
        if (part2) {
          part2.addEventListener('ended', () => {
            part2Waiters.forEach(fn => fn());
          }, { once: true });
          part2.addEventListener('error', () => {
            part2Waiters.forEach(fn => fn());
          }, { once: true });
        } else {
          part2Waiters.forEach(fn => fn());
        }
      };
    }

    return {
      key: 'ice2',
      durationMs: totalMs,
      effectiveDurationMs: effectiveTotalMs,
      playbackRate: safeRate,
      isLongSpecial: true,
      waitForCompletion: (minWaitMs = 520) => {
        const waitMs = Math.max(minWaitMs, effectiveTotalMs);
        if (!part1 || typeof window === 'undefined') {
          return new Promise(resolve => setTimeout(resolve, waitMs));
        }
        return new Promise(resolve => {
          let settled = false;
          let part2Done = false;
          let minDone = false;
          const tryFinish = () => {
            if (!settled && part2Done && minDone) {
              settled = true;
              clearTimeout(minTimer);
              clearTimeout(safetyTimer);
              resolve();
            }
          };
          part2Waiters.push(() => {
            part2Done = true;
            tryFinish();
          });
          const minTimer = window.setTimeout(() => {
            minDone = true;
            if (!part2 && (part1.ended || part1.paused)) {
              part2Done = true;
            }
            tryFinish();
          }, waitMs);
          const safetyTimer = window.setTimeout(() => {
            if (!settled) {
              settled = true;
              clearTimeout(minTimer);
              resolve();
            }
          }, waitMs + 350);
        });
      },
    };
  }

  // 10. Wind / Aero magic (FF6 6EWind)
  playWind(playbackRate: number = 1): SoundPlaybackInfo {
    return this.playSoundTracked('wind', playbackRate);
  }

  // 11. Earth / Earthquake magic (FF6 A5Earthquake)
  playEarthquake(playbackRate: number = 1): SoundPlaybackInfo {
    return this.playSoundTracked('earthquake', playbackRate);
  }

  // 12. Flare (FF6 A2Flare)
  playFlare(playbackRate: number = 1): SoundPlaybackInfo {
    return this.playSoundTracked('flare', playbackRate);
  }

  // 13. Comet (FF6 25MeteorShorter) & Meteor (FF6 1AMeteor)
  playComet(playbackRate: number = 1): SoundPlaybackInfo {
    return this.playSoundTracked('comet', playbackRate);
  }

  playMeteor(playbackRate: number = 1): SoundPlaybackInfo {
    return this.playSoundTracked('meteor', playbackRate);
  }

  // 14. Holy / Fade (FF6 3EPeral)
  playHoly(playbackRate: number = 1): SoundPlaybackInfo {
    return this.playSoundTracked('holy', playbackRate);
  }

  // 15. Ultima (FF6 05Ultima)
  playUltima(playbackRate: number = 1): SoundPlaybackInfo {
    return this.playSoundTracked('ultima', playbackRate);
  }

  // 16. Protect / Escudo (FF6 3bBuffProtect)
  playProtect(playbackRate: number = 1): SoundPlaybackInfo {
    return this.playSoundTracked('protect', playbackRate);
  }

  // 17. Shell / Furia (FF6 45Shell)
  playShell(playbackRate: number = 1): SoundPlaybackInfo {
    return this.playSoundTracked('shell', playbackRate);
  }

  // 18. Haste / Pressa (FF6 07Haste)
  playHaste(playbackRate: number = 1): SoundPlaybackInfo {
    return this.playSoundTracked('haste', playbackRate);
  }

  // 19. Healing chime (FF6 Cure / Cure 2 / Cure 3 / Remedy / Milagre)
  playHeal(spellOrItemName?: string, playbackRate: number = 1): SoundPlaybackInfo {
    const safeRate = Math.max(0.5, Math.min(2.5, playbackRate));
    if (spellOrItemName) {
      const lower = normKey(spellOrItemName);
      if (lower.includes('vida') || lower.includes('life')) {
        return this.playSoundTracked('life', safeRate);
      }
      if (lower.includes('milagre') || lower.includes('elixir')) {
        return this.playSoundTracked('elixir', safeRate);
      }
      if (lower.includes('curaga') || lower.includes('cure 3') || lower.includes('aura')) {
        this.playSoundFile('cure2', safeRate);
        const delayMs = Math.round(140 / safeRate);
        const totalMs = this.getSoundDurationMs('cure') + 140;
        setTimeout(() => this.playSoundFile('cure', safeRate), delayMs);
        this.playRetroSynthTone([
          { delay: 0.08, dur: 0.14, freqStart: 987, freqEnd: 1480, type: 'sine', gain: 0.11 },
          { delay: 0.22, dur: 0.16, freqStart: 1318, freqEnd: 1975, type: 'sine', gain: 0.11 },
          { delay: 0.36, dur: 0.22, freqStart: 1568, freqEnd: 2349, type: 'triangle', gain: 0.10 },
        ]);
        return this.createSynthPlaybackInfo('curaga', totalMs, safeRate);
      }
      if (lower.includes('remedio') || lower.includes('antidoto')) {
        return this.playRemedy(safeRate);
      }
      if (lower.includes('pocao') || lower.includes('item')) {
        return this.playSoundTracked('curative_item', safeRate);
      }
      if (lower.includes('cura 2') || lower.includes('cura_2') || lower.includes('cure 2') || lower.includes('prece')) {
        this.playSoundFile('cure2', safeRate);
        const delayMs = Math.round(170 / safeRate);
        const totalMs = this.getSoundDurationMs('cure') + 170;
        setTimeout(() => this.playSoundFile('cure', safeRate), delayMs);
        return this.createSynthPlaybackInfo('cure2', totalMs, safeRate);
      }
    }
    return this.playSoundTracked('cure', safeRate);
  }

  // Remedy purification rain chime (FF6 Remedy)
  playRemedy(playbackRate: number = 1): SoundPlaybackInfo {
    const info = this.playSoundTracked('curative_item', playbackRate);
    this.playRetroSynthTone([
      { delay: 0.05, dur: 0.10, freqStart: 1480, freqEnd: 988, type: 'triangle', gain: 0.11 },
      { delay: 0.14, dur: 0.10, freqStart: 1760, freqEnd: 1175, type: 'triangle', gain: 0.11 },
      { delay: 0.24, dur: 0.12, freqStart: 1976, freqEnd: 1318, type: 'sine', gain: 0.11 },
      { delay: 0.35, dur: 0.18, freqStart: 1318, freqEnd: 2093, type: 'sine', gain: 0.10 },
    ]);
    return info;
  }

  // 20. Revival / Life (FF6 4CLife)
  playLife(playbackRate: number = 1): SoundPlaybackInfo {
    return this.playSoundTracked('life', playbackRate);
  }

  // 21. Curative Item (FF6 34CurativeItem)
  playCurativeItem(playbackRate: number = 1): SoundPlaybackInfo {
    return this.playSoundTracked('curative_item', playbackRate);
  }

  // 22. Phoenix Down (FF6 9EPhoenixDown)
  playPhoenixDown(playbackRate: number = 1): SoundPlaybackInfo {
    return this.playSoundTracked('phoenix_down', playbackRate);
  }

  // 23. Elixir (FF6 2fElixir)
  playElixir(playbackRate: number = 1): SoundPlaybackInfo {
    return this.playSoundTracked('elixir', playbackRate);
  }

  // 24. Sleep (FF6 Sleep descending moon lullaby chime)
  playSleep(playbackRate: number = 1): SoundPlaybackInfo {
    this.playRetroSynthTone([
      { delay: 0.00, dur: 0.26, freqStart: 987.77, freqEnd: 932.33, type: 'sine', gain: 0.18 },
      { delay: 0.16, dur: 0.28, freqStart: 880.00, freqEnd: 830.61, type: 'sine', gain: 0.17 },
      { delay: 0.33, dur: 0.32, freqStart: 783.99, freqEnd: 739.99, type: 'sine', gain: 0.16 },
      { delay: 0.52, dur: 0.48, freqStart: 659.25, freqEnd: 587.33, type: 'triangle', gain: 0.14 },
    ]);
    return this.createSynthPlaybackInfo('sleep', 1000, playbackRate);
  }

  // 25. Poison (FF6 20Poison)
  playPoison(playbackRate: number = 1): SoundPlaybackInfo {
    return this.playSoundTracked('poison', playbackRate);
  }

  // 26. Bio (FF6 20Poison + acid bubble sizzle)
  playBio(playbackRate: number = 1): SoundPlaybackInfo {
    const info = this.playSoundTracked('bio', playbackRate);
    this.playRetroSynthTone([
      { delay: 0.06, dur: 0.09, freqStart: 220, freqEnd: 460, type: 'square', gain: 0.08 },
      { delay: 0.17, dur: 0.10, freqStart: 280, freqEnd: 540, type: 'square', gain: 0.08 },
      { delay: 0.29, dur: 0.11, freqStart: 240, freqEnd: 510, type: 'sawtooth', gain: 0.07 },
    ]);
    return info;
  }

  // 27. Slow (FF6 Slow descending time-warp & clock tick)
  playSlow(playbackRate: number = 1): SoundPlaybackInfo {
    this.playRetroSynthTone([
      { delay: 0.00, dur: 0.36, freqStart: 880, freqEnd: 240, type: 'sawtooth', gain: 0.12 },
      { delay: 0.12, dur: 0.38, freqStart: 660, freqEnd: 175, type: 'triangle', gain: 0.15 },
      { delay: 0.36, dur: 0.14, freqStart: 420, freqEnd: 210, type: 'square', gain: 0.11 },
      { delay: 0.52, dur: 0.24, freqStart: 310, freqEnd: 140, type: 'triangle', gain: 0.13 },
    ]);
    return this.createSynthPlaybackInfo('slow', 820, playbackRate);
  }

  // 27B. Berserk / Furia (FF6 Bserk fierce rage warble)
  playBerserk(playbackRate: number = 1): SoundPlaybackInfo {
    this.playRetroSynthTone([
      { delay: 0.00, dur: 0.14, freqStart: 240, freqEnd: 620, type: 'sawtooth', gain: 0.14 },
      { delay: 0.13, dur: 0.14, freqStart: 640, freqEnd: 320, type: 'square', gain: 0.12 },
      { delay: 0.26, dur: 0.16, freqStart: 340, freqEnd: 780, type: 'sawtooth', gain: 0.14 },
      { delay: 0.41, dur: 0.26, freqStart: 780, freqEnd: 410, type: 'square', gain: 0.12 },
    ]);
    return this.createSynthPlaybackInfo('furia', 720, playbackRate);
  }

  // 28. Break / Dispel / Desarmar (FF6 35BreakSpell)
  playBreak(playbackRate: number = 1): SoundPlaybackInfo {
    return this.playSoundTracked('break', playbackRate);
  }

  // 29. Silence / Mute (FF6 Mute seal thud + ring)
  playSilence(playbackRate: number = 1): SoundPlaybackInfo {
    this.playRetroSynthTone([
      { delay: 0.00, dur: 0.09, freqStart: 1320, freqEnd: 1760, type: 'sine', gain: 0.12 },
      { delay: 0.12, dur: 0.12, freqStart: 320, freqEnd: 145, type: 'triangle', gain: 0.20 },
      { delay: 0.27, dur: 0.14, freqStart: 280, freqEnd: 120, type: 'triangle', gain: 0.20 },
      { delay: 0.42, dur: 0.10, freqStart: 210, freqEnd: 110, type: 'square', gain: 0.10 },
    ]);
    return this.createSynthPlaybackInfo('silence', 680, playbackRate);
  }

  // 30. Blind / Imp (FF6 38ImpSpellPart1)
  playBlind(playbackRate: number = 1): SoundPlaybackInfo {
    return this.playSoundTracked('blind', playbackRate);
  }

  // 31. Runic / Shield (FF6 Runic)
  playRunic(playbackRate: number = 1): SoundPlaybackInfo {
    return this.playSoundTracked('runic', playbackRate);
  }

  // 15. Escape / Run Away (FF6 runaway)
  playRunAway() {
    this.playSoundFile('runaway');
  }

  // 16. Boss Appear / Encounter (FF6 EFBossAppearingEscaping)
  playBossAppear() {
    this.playSoundFile('boss_appear');
  }

  // 17. Boss Death / Knockout (FF6 F2BossDeath)
  playBossDeath() {
    this.playSoundFile('boss_death');
  }

  // Normal Monster Death (FF6 2DMonsterDeath)
  playMonsterDeath() {
    this.playSoundFile('monster_death');
  }

  // Physical Shield Block / Magic Block (FF6 A0BlockShield)
  playBlockShield() {
    this.playSoundFile('block_shield');
  }

  // 18. Heavy Explosion (FF6 13Explosion)
  playExplosion(playbackRate: number = 1): SoundPlaybackInfo {
    return this.playSoundTracked('explosion', playbackRate);
  }

  playSmallExplosion() {
    this.playSoundFile('explosion');
  }

  // 19. Chest Close / Heavy Gate Close (FF6 F7CloseBigNear)
  playChestClose() {
    this.playSoundFile('chest_close');
  }

  // 20. Dice Throw (FF6 F3DiceThrown)
  playDice() {
    this.playSoundFile('dice');
  }

  // 21. Mog Moogle Sound (FF6 F9Mog)
  playMog() {
    this.playSoundFile('mog');
  }

  // 22. Esper Cry / Summon Roar (FF6 esperCry)
  playEsper() {
    this.playSoundFile('esper');
  }

  // 23. Ghost / Eerie Ambience (FF6 FBGhostMusic)
  playGhost() {
    this.playSoundFile('ghost');
  }

  // 24. Level Up fanfare (FF6 29SaveTingEcho)
  playLevelUp() {
    this.playSoundFile('levelup');
  }

  // Achievement unlock sound
  playAchievement() {
    this.playSoundFile('achievement');
  }

  // Authentic Hero Class Skills / Specials audio routing
  playSkill(skillName: string, heroClass?: string, playbackRate: number = 1): SoundPlaybackInfo {
    const s = normKey(skillName);
    const c = normKey(heroClass);

    // 1. Monge / Mestre / Lutador / Socos / Chutes / Artes Marciais
    if (s.includes('soco') || s.includes('chute') || s.includes('palma') || s.includes('tigre') || s.includes('ki') || s.includes('punho') || c.includes('monge') || c.includes('mestre') || c.includes('lutador')) {
      if (s.includes('ki') || s.includes('deuses') || s.includes('infinito') || s.includes('furacao')) {
        return this.playHugeAttack(playbackRate);
      }
      return this.playPunch(playbackRate);
    }

    // 1B. Lifye / Rifle e Drones / Submetralhadoras / Raios / Sobrevelocidade
    if (s.includes('rifle')) {
      if (s.includes('carregado')) {
        return this.playHugeAttack(playbackRate);
      }
      return this.playLaser(playbackRate);
    }
    if (s.includes('drone')) {
      if (s.includes('barreira') || s.includes('escudo')) {
        return this.playProtect(playbackRate);
      }
      return this.playGunBurst(playbackRate);
    }
    if (s.includes('rajada') || s.includes('submetralhadora') || s.includes('metralhadora')) {
      return this.playGunBurst(playbackRate);
    }
    if (s.includes('eletric') || s.includes('descarga') || s.includes('tempestade') || s.includes('raio')) {
      return this.playBolt(s.includes('tempestade') ? 3 : 2, playbackRate);
    }
    if (s.includes('sobrevelocidade') || s.includes('velocidade')) {
      const info = this.playProtect(playbackRate);
      setTimeout(() => this.playTurnStart(), Math.round(75 / Math.max(0.5, playbackRate)));
      return info;
    }

    // 2. Inventor / Lasers / Maquinas
    if (s.includes('laser') || s.includes('feixe') || s.includes('raio arcano') || c.includes('inventor')) {
      if (s.includes('autodestruicao')) {
        return this.playExplosion(playbackRate);
      }
      return this.playLaser(playbackRate);
    }

    // 3. Alquimista / Pocoes / Bombas / Veneno
    if (s.includes('explosiva') || s.includes('frasco') || s.includes('bomba')) {
      return this.playExplosion(playbackRate);
    }
    if (s.includes('veneno') || s.includes('gas') || s.includes('toxico')) {
      return this.playPoison(playbackRate);
    }

    // 4. Dreno
    if (s.includes('dreno') || s.includes('rasp') || s.includes('absorver')) {
      return this.playDrain(playbackRate);
    }

    // 5. Magias Supremas e Feiticos de Magos
    if (s.includes('cometa')) {
      return this.playComet(playbackRate);
    }
    if (s.includes('meteoro')) {
      return this.playMeteor(playbackRate);
    }
    if (s.includes('apocalipse') || s.includes('singularidade') || s.includes('cataclisma') || s.includes('suprema') || s.includes('divina')) {
      if (s.includes('divina') && !s.includes('luz')) {
        return this.playHugeAttack(playbackRate);
      }
      if (s.includes('luz')) {
        return this.playHoly(playbackRate);
      }
      return this.playUltima(playbackRate);
    }
    if (s.includes('luz') || s.includes('sagrada') || s.includes('julgamento') || s.includes('santo') || s.includes('celestial')) {
      return this.playHoly(playbackRate);
    }
    if (s.includes('arcano') || s.includes('arcana') || s.includes('estouro') || s.includes('explosao astral') || s.includes('magia dupla')) {
      return this.playFlare(playbackRate);
    }

    // 6. Escudos e Baluartes
    if (s.includes('escudo') || s.includes('baluarte') || s.includes('defesa')) {
      return this.playProtect(playbackRate);
    }

    // 7. Curas e Suporte
    if (s.includes('prece') || s.includes('aura') || s.includes('elixir') || s.includes('curativa')) {
      return this.playHeal(skillName, playbackRate);
    }

    // 8. Arqueiro / Flechas
    if (s.includes('flecha') || s.includes('tiro') || c.includes('arqueiro')) {
      if (s.includes('fatal')) {
        return this.playHugeAttack(playbackRate);
      }
      return this.playAttack(undefined, playbackRate);
    }

    // 9. Ninja / Ladrao / Furtivo / Perfurante
    if (s.includes('shuriken') || s.includes('ninjutsu') || s.includes('sombras') || s.includes('assalto') || s.includes('passo')) {
      return this.playHugeAttack(playbackRate);
    }

    // 10. Golpes Lendarios e Supremas de Espada
    if (s.includes('supremo') || s.includes('lamina') || s.includes('mestre') || s.includes('esmagador') || s.includes('real')) {
      return this.playHugeAttack(playbackRate);
    }

    return this.playAttack(undefined, playbackRate);
  }

  playGunBurst(playbackRate: number = 1): SoundPlaybackInfo {
    const safeRate = Math.max(0.5, Math.min(2.5, playbackRate));
    this.playSoundFile('attack', safeRate);
    setTimeout(() => this.playSoundFile('attack', safeRate), Math.round(85 / safeRate));
    setTimeout(() => this.playSoundFile('attack', safeRate), Math.round(170 / safeRate));
    return this.createSynthPlaybackInfo('gun_burst', this.getSoundDurationMs('attack') + 170, safeRate);
  }

  // Authentic Boss & Enemy Special Signature Moves audio routing
  playBossSpecial(magicKind?: string, moveName?: string, playbackRate: number = 1): SoundPlaybackInfo {
    const m = normKey(magicKind);
    const n = normKey(moveName);

    if (m.includes('supernova') || n.includes('supernova') || m.includes('cosmos') || n.includes('cosmos') || n.includes('apocalipse')) {
      if (m.includes('julgamento') || n.includes('julgamento')) {
        return this.playHoly(playbackRate);
      }
      return this.playUltima(playbackRate);
    }
    if (m.includes('vortice') || m.includes('eerie') || n.includes('fim dos tempos') || m.includes('voz') || n.includes('canto')) {
      return this.playEerie(playbackRate);
    }
    if (m.includes('grito') || m.includes('esper') || n.includes('primordial') || n.includes('chaos')) {
      return this.playDragonEsper(playbackRate);
    }
    if (m.includes('juizo') || m.includes('laser') || n.includes('raio do juizo')) {
      return this.playLaser(playbackRate);
    }
    if (m.includes('trov') || m.includes('raio') || n.includes('raio') || m.includes('eletric') || n.includes('eletrico') || n.includes('tempestade')) {
      return this.playBolt(3, playbackRate);
    }
    if (m.includes('tsunami') || m.includes('maremoto') || m.includes('abismo') || m.includes('terremoto') || m.includes('sismo') || m.includes('fenda')) {
      return this.playEarthquake(playbackRate);
    }
    if (m.includes('flare') || n.includes('seis laminas')) {
      return this.playFlare(playbackRate);
    }
    if (m.includes('inferno')) {
      return this.playSoundTracked('inferno', playbackRate);
    }
    if (m.includes('fogo') || m.includes('magma') || m.includes('corte igneo')) {
      return this.playFire(3, playbackRate);
    }
    if (m.includes('tentaculo') || m.includes('esmagamento') || m.includes('impacto')) {
      return this.playPunch(playbackRate);
    }
    if (m.includes('veneno') || m.includes('presas') || m.includes('toxico') || n.includes('envenenado')) {
      return this.playPoison(playbackRate);
    }
    if (m.includes('nevasca') || n.includes('nevasca')) {
      return this.playIce(3, playbackRate);
    }
    if (m.includes('gelo') || m.includes('glac') || n.includes('gelida')) {
      return this.playIce(2, playbackRate);
    }
    if (m.includes('vento') || m.includes('ar') || n.includes('aereo') || n.includes('firmamento')) {
      return this.playWind(playbackRate);
    }
    if (m.includes('tiro') || m.includes('rajada') || n.includes('submetralhadora') || n.includes('rajada')) {
      return this.playGunBurst(playbackRate);
    }
    return this.playHugeAttack(playbackRate);
  }

  // 25. Unit Knockout / Defeat sound
  playDefeat() {
    // Silenciado conforme pedido do usuario
  }

  // 26. Battle Encounter / Start sound (FF6 C1Encounter)
  playBattleStart() {
    this.playSoundFile('battle_start');
  }

  // 27. Victory Fanfare
  playVictory() {
    // Deferido para a trilha sonora BGM de vitoria
  }

  // Save fanfare (FF6 29SaveTingEcho)
  playSave() {
    this.playSoundFile('save');
  }

  // Cure item / spell in world menu (FF6 EECureInMenu)
  playMenuHeal() {
    this.playSoundFile('menu_heal');
  }

  // Turn start chime (FF6 44Ting)
  playTurnStart() {
    this.playSoundFile('turn_start');
  }

  // Door opening transition sound (FF6 F7CloseBigNear)
  playDoor() {
    this.playSoundFile('door');
  }

  // Stairs transition sound (FF6 FCMenuTing2)
  playStairs() {
    this.playSoundFile('stairs');
  }

  // Aliases
  playEncounter() {
    this.playBattleStart();
  }

  playFanfare() {
    this.playLevelUp();
  }
}

export const soundFX = new SoundFX();
export { bgm } from './music';
