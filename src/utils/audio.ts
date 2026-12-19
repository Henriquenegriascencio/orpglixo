// Authentic 16-bit sound effects using ONLY the Final Fantasy VI audio files (/Final Fantasy VI/*)
import { normKey } from './textFormat';

interface SoundDef {
  path: string;
  volume: number;
}

const FF6_SOUND_MAP: Record<string, SoundDef> = {
  cursor: { path: '/Final Fantasy VI/8d82b5_Final_Fantasy_VI_Pointer_Finger_Sound_Effect.mp3', volume: 0.55 },
  select: { path: '/Final Fantasy VI/8d82b5_Final_Fantasy_VI_Pointer_Finger_Sound_Effect.mp3', volume: 0.55 },
  cancel: { path: '/Final Fantasy VI/FCMenuTing2.wav', volume: 0.45 },
  attack: { path: '/Final Fantasy VI/65SwordSlash.wav', volume: 0.70 },
  hit: { path: '/Final Fantasy VI/smallEsplosion.wav', volume: 0.65 },
  huge_attack: { path: '/Final Fantasy VI/hugeAttack.wav', volume: 0.75 },
  small_explosion: { path: '/Final Fantasy VI/smallEsplosion.wav', volume: 0.65 },
  explosion: { path: '/Final Fantasy VI/13Explosion.wav', volume: 0.75 },
  canon_explosion: { path: '/Final Fantasy VI/10CanonExplosion.wav', volume: 0.75 },
  punch: { path: '/Final Fantasy VI/21ConstantPunching.wav', volume: 0.75 },
  laser: { path: '/Final Fantasy VI/0CLaserAtk.wav', volume: 0.75 },
  miss: { path: '/Final Fantasy VI/0DMiss.wav', volume: 0.60 },

  // Magias Elementais e Ofensivas
  fire: { path: '/Final Fantasy VI/16Fire1.wav', volume: 0.70 },
  fire2: { path: '/Final Fantasy VI/42Fire2.wav', volume: 0.75 },
  fire3: { path: '/Final Fantasy VI/19Fire3.wav', volume: 0.75 },
  inferno: { path: '/Final Fantasy VI/06InFerno.wav', volume: 0.75 },
  little_inferno: { path: '/Final Fantasy VI/littleinferno.wav', volume: 0.70 },
  bolt: { path: '/Final Fantasy VI/43Bolt1.wav', volume: 0.70 },
  bolt2: { path: '/Final Fantasy VI/3DBolt2.wav', volume: 0.75 },
  bolt3: { path: '/Final Fantasy VI/15Bolt3.wav', volume: 0.75 },
  ice: { path: '/Final Fantasy VI/18Ice1.wav', volume: 0.70 },
  ice2: { path: '/Final Fantasy VI/36Ice2Part1.wav', volume: 0.75 },
  ice2_part2: { path: '/Final Fantasy VI/37Ice2Part2.wav', volume: 0.75 },
  ice3: { path: '/Final Fantasy VI/4DIce3.wav', volume: 0.75 },
  wind: { path: '/Final Fantasy VI/6EWind.wav', volume: 0.70 },
  earthquake: { path: '/Final Fantasy VI/A5Earthquake.wav', volume: 0.75 },
  distant_boom: { path: '/Final Fantasy VI/F0DistantBoom.wav', volume: 0.70 },
  flare: { path: '/Final Fantasy VI/A2Flare.wav', volume: 0.75 },
  comet: { path: '/Final Fantasy VI/25MeteorShorter.wav', volume: 0.75 },
  meteor: { path: '/Final Fantasy VI/1AMeteor.wav', volume: 0.75 },
  holy: { path: '/Final Fantasy VI/3EPeral.wav', volume: 0.75 },
  ultima: { path: '/Final Fantasy VI/05Ultima.wav', volume: 0.80 },
  esper_attack: { path: '/Final Fantasy VI/14EsperAttack.wav', volume: 0.75 },
  dragon_esper: { path: '/Final Fantasy VI/08DragonEsper.wav', volume: 0.75 },
  dragon_attack: { path: '/Final Fantasy VI/0EDragonAttack.wav', volume: 0.75 },

  // Magias de Cura e Restauracao
  cure: { path: '/Final Fantasy VI/66CureSpellPart1.wav', volume: 0.70 },
  cure2: { path: '/Final Fantasy VI/2AHealingSpellFirstPart.wav', volume: 0.72 },
  curaga: { path: '/Final Fantasy VI/66CureSpellPart1.wav', volume: 0.75 },
  heal: { path: '/Final Fantasy VI/66CureSpellPart1.wav', volume: 0.70 },
  life: { path: '/Final Fantasy VI/4CLife.wav', volume: 0.75 },
  curative_item: { path: '/Final Fantasy VI/34CurativeItem.wav', volume: 0.68 },
  phoenix_down: { path: '/Final Fantasy VI/9EPhoenixDown.wav', volume: 0.70 },
  elixir: { path: '/Final Fantasy VI/2fElixir.wav', volume: 0.72 },
  menu_heal: { path: '/Final Fantasy VI/EECureInMenu.wav', volume: 0.65 },

  // Magias de Suporte e Buffs
  protect: { path: '/Final Fantasy VI/SafeProtect.wav', volume: 0.72 },
  shell: { path: '/Final Fantasy VI/45Shell.wav', volume: 0.70 },
  haste: { path: '/Final Fantasy VI/07Haste.wav', volume: 0.72 },

  // Magias de Status e Debuffs
  sleep: { path: '/Final Fantasy VI/39Muddle.wav', volume: 0.65 },
  poison: { path: '/Final Fantasy VI/20Poison.wav', volume: 0.70 },
  bio: { path: '/Final Fantasy VI/20Poison.wav', volume: 0.72 },
  break: { path: '/Final Fantasy VI/35BreakSpell.wav', volume: 0.70 },
  silence: { path: '/Final Fantasy VI/D4NoiseBlaster.wav', volume: 0.65 },
  blind: { path: '/Final Fantasy VI/38ImpSpellPart1.wav', volume: 0.70 },
  drain: { path: '/Final Fantasy VI/0ARasp.wav', volume: 0.70 },
  drain2: { path: '/Final Fantasy VI/0BRasp2.wav', volume: 0.70 },
  demi: { path: '/Final Fantasy VI/1FDemiShort.wav', volume: 0.70 },
  scan: { path: '/Final Fantasy VI/09Scan.wav', volume: 0.65 },
  eerie: { path: '/Final Fantasy VI/0FEerie.wav', volume: 0.70 },

  // Sons de Conjuracao e Chanting
  magic_cast_black: { path: '/Final Fantasy VI/01BlackMagic.wav', volume: 0.65 },
  magic_cast_black2: { path: '/Final Fantasy VI/03BlackMagic2.wav', volume: 0.68 },
  magic_cast_white: { path: '/Final Fantasy VI/02WhiteMagic.wav', volume: 0.65 },
  magic_cast_effect: { path: '/Final Fantasy VI/00BlueMagic.wav', volume: 0.65 },
  magic: { path: '/Final Fantasy VI/16Fire1.wav', volume: 0.70 },

  // Sistema e Batalha
  runic: { path: '/Final Fantasy VI/Runic.wav', volume: 0.65 },
  runaway: { path: '/Final Fantasy VI/runaway.wav', volume: 0.65 },
  boss_appear: { path: '/Final Fantasy VI/EFBossAppearingEscaping.wav', volume: 0.70 },
  boss_death: { path: '/Final Fantasy VI/F2BossDeath.wav', volume: 0.70 },
  chest_close: { path: '/Final Fantasy VI/F7CloseBigNear.wav', volume: 0.60 },
  dice: { path: '/Final Fantasy VI/F3DiceThrown.wav', volume: 0.60 },
  dice2: { path: '/Final Fantasy VI/FADice2.wav', volume: 0.60 },
  mog: { path: '/Final Fantasy VI/F9Mog.wav', volume: 0.60 },
  esper: { path: '/Final Fantasy VI/esperCry.wav', volume: 0.70 },
  ghost: { path: '/Final Fantasy VI/FBGhostMusic.wav', volume: 0.60 },
  levelup: { path: '/Final Fantasy VI/8d82b5_Final_Fantasy_VI_Save_Game_Chime_Sound_Effect.mp3', volume: 0.65 },
  save: { path: '/Final Fantasy VI/29SaveTingEcho.wav', volume: 0.65 },
  turn_start: { path: '/Final Fantasy VI/44Ting.wav', volume: 0.60 },
  door: { path: '/Final Fantasy VI/8d82b5_Final_Fantasy_VI_Door_Sound_Effect.mp3', volume: 0.55 },
  stairs: { path: '/Final Fantasy VI/8d82b5_Final_Fantasy_VI_Door_Sound_Effect.mp3', volume: 0.55 },
  battle_start: { path: '/Final Fantasy VI/C1Encounter.wav', volume: 0.75 },
  achievement: { path: '/xbox-360-achievement-sound.mp3', volume: 0.78 },
};

export const FF6_SOUND_KEYS = Object.keys(FF6_SOUND_MAP);

class SoundFX {
  public enabled: boolean = true;
  private masterVolume: number = 0.75;
  private audioCache: Map<string, HTMLAudioElement[]> = new Map();
  private synthCtx: AudioContext | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      const savedVol = localStorage.getItem('eldoria_sfx_volume');
      if (savedVol !== null) {
        const parsed = parseFloat(savedVol);
        if (!isNaN(parsed)) {
          this.masterVolume = Math.max(0, Math.min(1, parsed));
        }
      }

      // Preload FF6 audio elements in browser
      Object.keys(FF6_SOUND_MAP).forEach(name => {
        this.getOrCreateAudio(name);
      });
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

  public async preloadSounds(): Promise<void> {
    const soundKeys = Object.keys(FF6_SOUND_MAP);
    await Promise.all(soundKeys.map(async (key) => {
      try {
        const soundDef = FF6_SOUND_MAP[key];
        if (!soundDef) return;
        const res = await fetch(soundDef.path);
        if (res.ok) {
          const blob = await res.blob();
          const url = URL.createObjectURL(blob);
          const pool: HTMLAudioElement[] = [];
          for (let i = 0; i < 4; i++) {
            const audio = new Audio(url);
            audio.preload = 'auto';
            audio.volume = Math.max(0, Math.min(1, soundDef.volume * this.masterVolume));
            pool.push(audio);
          }
          this.audioCache.set(key, pool);
        }
      } catch {
        // Fallback to on-demand Audio loading
      }
    }));
  }

  public unlockAudio(): void {
    // Resume/unlock when user interacts
  }

  private getOrCreateAudio(name: string): HTMLAudioElement {
    const soundDef = FF6_SOUND_MAP[name] || { path: `/Final Fantasy VI/${name}.wav`, volume: 0.5 };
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
      available.volume = computedVol;
      return available;
    }
    // Otherwise spawn a new one (pool up to 5 concurrent instances per sound)
    const audio = new Audio(soundDef.path);
    audio.preload = 'auto';
    audio.volume = computedVol;
    pool.push(audio);
    return audio;
  }

  private playSoundFile(name: string): HTMLAudioElement | null {
    if (!this.enabled || this.masterVolume <= 0) return null;
    try {
      const audio = this.getOrCreateAudio(name);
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

  // 4. Physical Attack / Weapon Slash sound (Sword slash)
  playAttack() {
    this.playSoundFile('attack');
  }

  // Sword slash alias
  playSword() {
    this.playSoundFile('attack');
  }

  // Punch / Physical Impact alias (FF6 21ConstantPunching)
  playPunch() {
    this.playSoundFile('punch');
  }

  // Laser Attack (FF6 0CLaserAtk)
  playLaser() {
    this.playSoundFile('laser');
  }

  // Miss / Evade sound (FF6 0DMiss)
  playMiss() {
    this.playSoundFile('miss');
  }

  // Drain / Rasp MP & HP sound (FF6 0ARasp)
  playDrain() {
    this.playSoundFile('drain');
  }

  // Demi / Gravity sound (FF6 1FDemiShort)
  playDemi() {
    this.playSoundFile('demi');
  }

  // Dragon Esper / Roar (FF6 08DragonEsper)
  playDragonEsper() {
    this.playSoundFile('dragon_esper');
  }

  // Eerie / Void Ambience (FF6 0FEerie)
  playEerie() {
    this.playSoundFile('eerie');
  }

  // Devastating / Special / Critical strike (FF6 hugeAttack)
  playHugeAttack() {
    this.playSoundFile('huge_attack');
  }

  // 5. Impact / Damage Hit sound (FF6 smallEsplosion)
  playHit() {
    this.playSoundFile('hit');
  }

  // 6. Magic / Skill Cast sound (FF6 elemental spells and debuffs)
  playMagic(spellNameOrElement?: string) {
    if (spellNameOrElement) {
      const lower = normKey(spellNameOrElement);

      // Remedio (antidoto magico - deve checar antes de cura generica)
      if (lower.includes('remedio') || lower.includes('antidoto')) {
        this.playRemedy();
        return;
      }

      // Cura e Restauracao
      if (lower.includes('cura') || lower.includes('curaga') || lower.includes('milagre')) {
        this.playHeal(spellNameOrElement);
        return;
      }
      if (lower.includes('vida') || lower.includes('reviver') || lower.includes('raise') || lower.includes('life')) {
        this.playLife();
        return;
      }

      // Fogo / Brasa / Incendio
      if (lower.includes('fogo 2') || lower.includes('fire 2') || lower.includes('fogo_2') || lower.includes('incendio')) {
        this.playFire(2);
        return;
      }
      if (lower.includes('fogo') || lower.includes('fire') || lower.includes('inferno') || lower.includes('chama') || lower.includes('brasa')) {
        this.playFire(1);
        return;
      }

      // Trovao / Trovoada
      if (lower.includes('trovao 2') || lower.includes('bolt 2') || lower.includes('trovao_2') || (lower.includes('trovao') && !lower.includes('trovoada'))) {
        this.playBolt(2);
        return;
      }
      if (lower.includes('trovoada') || lower.includes('raio') || lower.includes('bolt') || lower.includes('zap') || lower.includes('eletric')) {
        this.playBolt(1);
        return;
      }

      // Gelo / Geada / Nevasca
      if (lower.includes('gelo 3') || lower.includes('ice 3') || lower.includes('nevasca') || lower.includes('blizzard 2')) {
        this.playIce(3);
        return;
      }
      if (lower.includes('geada') || lower.includes('gelo 2') || lower.includes('ice 2') || lower.includes('gelo_2')) {
        this.playGeada();
        return;
      }
      if (lower.includes('gelo') || lower.includes('ice') || lower.includes('blizzard')) {
        this.playIce(1);
        return;
      }

      // Terra / Sismo
      if (lower.includes('sismo') || lower.includes('terra') || lower.includes('terremoto') || lower.includes('quake') || lower.includes('pedra')) {
        this.playEarthquake();
        return;
      }

      // Vento
      if (lower.includes('vento') || lower.includes('ar') || lower.includes('aero') || lower.includes('tempest')) {
        this.playWind();
        return;
      }

      // Magias Supremas
      if (lower.includes('flare')) {
        this.playFlare();
        return;
      }
      if (lower.includes('ultima')) {
        this.playUltima();
        return;
      }
      if (lower.includes('cometa')) {
        this.playComet();
        return;
      }
      if (lower.includes('meteoro')) {
        this.playMeteor();
        return;
      }
      if (lower.includes('fade') || lower.includes('sagrado') || lower.includes('holy') || lower.includes('pearl')) {
        this.playHoly();
        return;
      }

      // Buffs e Suporte
      if (lower.includes('escudo') || lower.includes('protect') || lower.includes('safe')) {
        this.playProtect();
        return;
      }
      if (lower.includes('furia') || lower.includes('bserk') || lower.includes('berserk')) {
        this.playBerserk();
        return;
      }
      if (lower.includes('shell')) {
        this.playShell();
        return;
      }
      if (lower.includes('pressa') || lower.includes('haste')) {
        this.playHaste();
        return;
      }

      // Debuffs e Status
      if (lower.includes('sono') || lower.includes('sleep')) {
        this.playSleep();
        return;
      }
      if (lower.includes('bio')) {
        this.playBio();
        return;
      }
      if (lower.includes('veneno') || lower.includes('poison')) {
        this.playPoison();
        return;
      }
      if (lower.includes('silencio') || lower.includes('silence') || lower.includes('mute')) {
        this.playSilence();
        return;
      }
      if (lower.includes('cegueira') || lower.includes('blind')) {
        this.playBlind();
        return;
      }
      if (lower.includes('lentidao') || lower.includes('slow')) {
        this.playSlow();
        return;
      }
      if (lower.includes('desarmar') || lower.includes('break') || lower.includes('dispel')) {
        this.playBreak();
        return;
      }

      if (lower.includes('runic') || lower.includes('absorver') || lower.includes('barreira')) {
        this.playRunic();
        return;
      }
    }
    this.playSoundFile('magic');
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
  playFire(tier: number | string = 1) {
    const t = String(tier);
    if (t === '2') {
      this.playSoundFile('fire2');
    } else if (t === '3') {
      this.playSoundFile('fire3');
    } else {
      this.playSoundFile('fire');
    }
  }

  // 8. Bolt / Lightning magic (FF6 Bolt 1, 2, 3)
  playBolt(tier: number | string = 1) {
    const t = String(tier);
    if (t === '2') {
      this.playSoundFile('bolt2');
    } else if (t === '3') {
      this.playSoundFile('bolt3');
    } else {
      this.playSoundFile('bolt');
    }
  }

  // 9. Ice / Blizzard magic (FF6 Ice 1, Ice 2 2-part, Ice 3)
  playIce(tier: number | string = 1) {
    const t = String(tier);
    if (t === '2') {
      this.playGeada();
    } else if (t === '3') {
      this.playSoundFile('ice3');
    } else {
      this.playSoundFile('ice');
    }
  }

  // Geada (FF6 36Ice2Part1 + 37Ice2Part2)
  playGeada() {
    const part1 = this.playSoundFile('ice2');
    if (part1) {
      part1.onended = () => {
        part1.onended = null;
        this.playSoundFile('ice2_part2');
      };
    }
  }

  // 10. Wind / Aero magic (FF6 6EWind)
  playWind() {
    this.playSoundFile('wind');
  }

  // 11. Earth / Earthquake magic (FF6 A5Earthquake)
  playEarthquake() {
    this.playSoundFile('earthquake');
  }

  // 12. Flare (FF6 A2Flare)
  playFlare() {
    this.playSoundFile('flare');
  }

  // 13. Comet (FF6 25MeteorShorter) & Meteor (FF6 1AMeteor)
  playComet() {
    this.playSoundFile('comet');
  }

  playMeteor() {
    this.playSoundFile('meteor');
  }

  // 14. Holy / Fade (FF6 3EPeral)
  playHoly() {
    this.playSoundFile('holy');
  }

  // 15. Ultima (FF6 05Ultima)
  playUltima() {
    this.playSoundFile('ultima');
  }

  // 16. Protect / Escudo (FF6 3bBuffProtect)
  playProtect() {
    this.playSoundFile('protect');
  }

  // 17. Shell / Furia (FF6 45Shell)
  playShell() {
    this.playSoundFile('shell');
  }

  // 18. Haste / Pressa (FF6 07Haste)
  playHaste() {
    this.playSoundFile('haste');
  }

  // 19. Healing chime (FF6 Cure / Cure 2 / Cure 3 / Remedy / Milagre)
  playHeal(spellOrItemName?: string) {
    if (spellOrItemName) {
      const lower = normKey(spellOrItemName);
      if (lower.includes('vida') || lower.includes('life')) {
        this.playSoundFile('life');
        return;
      }
      if (lower.includes('milagre')) {
        this.playSoundFile('elixir');
        return;
      }
      if (lower.includes('curaga') || lower.includes('cure 3')) {
        this.playSoundFile('cure2');
        setTimeout(() => this.playSoundFile('cure'), 140);
        this.playRetroSynthTone([
          { delay: 0.08, dur: 0.14, freqStart: 987, freqEnd: 1480, type: 'sine', gain: 0.11 },
          { delay: 0.22, dur: 0.16, freqStart: 1318, freqEnd: 1975, type: 'sine', gain: 0.11 },
          { delay: 0.36, dur: 0.22, freqStart: 1568, freqEnd: 2349, type: 'triangle', gain: 0.10 },
        ]);
        return;
      }
      if (lower.includes('remedio') || lower.includes('antidoto')) {
        this.playRemedy();
        return;
      }
      if (lower.includes('pocao') || lower.includes('item')) {
        this.playSoundFile('curative_item');
        return;
      }
      if (lower.includes('cura 2') || lower.includes('cura_2') || lower.includes('cure 2')) {
        this.playSoundFile('cure2');
        setTimeout(() => this.playSoundFile('cure'), 170);
        return;
      }
    }
    this.playSoundFile('cure');
  }

  // Remedy purification rain chime (FF6 Remedy)
  playRemedy() {
    this.playSoundFile('curative_item');
    this.playRetroSynthTone([
      { delay: 0.05, dur: 0.10, freqStart: 1480, freqEnd: 988, type: 'triangle', gain: 0.11 },
      { delay: 0.14, dur: 0.10, freqStart: 1760, freqEnd: 1175, type: 'triangle', gain: 0.11 },
      { delay: 0.24, dur: 0.12, freqStart: 1976, freqEnd: 1318, type: 'sine', gain: 0.11 },
      { delay: 0.35, dur: 0.18, freqStart: 1318, freqEnd: 2093, type: 'sine', gain: 0.10 },
    ]);
  }

  // 20. Revival / Life (FF6 4CLife)
  playLife() {
    this.playSoundFile('life');
  }

  // 21. Curative Item (FF6 34CurativeItem)
  playCurativeItem() {
    this.playSoundFile('curative_item');
  }

  // 22. Phoenix Down (FF6 9EPhoenixDown)
  playPhoenixDown() {
    this.playSoundFile('phoenix_down');
  }

  // 23. Elixir (FF6 2fElixir)
  playElixir() {
    this.playSoundFile('elixir');
  }

  // 24. Sleep (FF6 Sleep descending moon lullaby chime)
  playSleep() {
    this.playRetroSynthTone([
      { delay: 0.00, dur: 0.26, freqStart: 987.77, freqEnd: 932.33, type: 'sine', gain: 0.18 },
      { delay: 0.16, dur: 0.28, freqStart: 880.00, freqEnd: 830.61, type: 'sine', gain: 0.17 },
      { delay: 0.33, dur: 0.32, freqStart: 783.99, freqEnd: 739.99, type: 'sine', gain: 0.16 },
      { delay: 0.52, dur: 0.48, freqStart: 659.25, freqEnd: 587.33, type: 'triangle', gain: 0.14 },
    ]);
  }

  // 25. Poison (FF6 20Poison)
  playPoison() {
    this.playSoundFile('poison');
  }

  // 26. Bio (FF6 20Poison + acid bubble sizzle)
  playBio() {
    this.playSoundFile('bio');
    this.playRetroSynthTone([
      { delay: 0.06, dur: 0.09, freqStart: 220, freqEnd: 460, type: 'square', gain: 0.08 },
      { delay: 0.17, dur: 0.10, freqStart: 280, freqEnd: 540, type: 'square', gain: 0.08 },
      { delay: 0.29, dur: 0.11, freqStart: 240, freqEnd: 510, type: 'sawtooth', gain: 0.07 },
    ]);
  }

  // 27. Slow (FF6 Slow descending time-warp & clock tick)
  playSlow() {
    this.playRetroSynthTone([
      { delay: 0.00, dur: 0.36, freqStart: 880, freqEnd: 240, type: 'sawtooth', gain: 0.12 },
      { delay: 0.12, dur: 0.38, freqStart: 660, freqEnd: 175, type: 'triangle', gain: 0.15 },
      { delay: 0.36, dur: 0.14, freqStart: 420, freqEnd: 210, type: 'square', gain: 0.11 },
      { delay: 0.52, dur: 0.24, freqStart: 310, freqEnd: 140, type: 'triangle', gain: 0.13 },
    ]);
  }

  // 27B. Berserk / Furia (FF6 Bserk fierce rage warble)
  playBerserk() {
    this.playRetroSynthTone([
      { delay: 0.00, dur: 0.14, freqStart: 240, freqEnd: 620, type: 'sawtooth', gain: 0.14 },
      { delay: 0.13, dur: 0.14, freqStart: 640, freqEnd: 320, type: 'square', gain: 0.12 },
      { delay: 0.26, dur: 0.16, freqStart: 340, freqEnd: 780, type: 'sawtooth', gain: 0.14 },
      { delay: 0.41, dur: 0.26, freqStart: 780, freqEnd: 410, type: 'square', gain: 0.12 },
    ]);
  }

  // 28. Break / Dispel / Desarmar (FF6 35BreakSpell)
  playBreak() {
    this.playSoundFile('break');
  }

  // 29. Silence / Mute (FF6 Mute seal thud + ring)
  playSilence() {
    this.playRetroSynthTone([
      { delay: 0.00, dur: 0.09, freqStart: 1320, freqEnd: 1760, type: 'sine', gain: 0.12 },
      { delay: 0.12, dur: 0.12, freqStart: 320, freqEnd: 145, type: 'triangle', gain: 0.20 },
      { delay: 0.27, dur: 0.14, freqStart: 280, freqEnd: 120, type: 'triangle', gain: 0.20 },
      { delay: 0.42, dur: 0.10, freqStart: 210, freqEnd: 110, type: 'square', gain: 0.10 },
    ]);
  }

  // 30. Blind / Imp (FF6 38ImpSpellPart1)
  playBlind() {
    this.playSoundFile('blind');
  }

  // 31. Runic / Shield (FF6 Runic)
  playRunic() {
    this.playSoundFile('runic');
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

  // 18. Distant Boom / Heavy Explosion (FF6 F0DistantBoom)
  playExplosion() {
    this.playSoundFile('explosion');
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
  playSkill(skillName: string, heroClass?: string) {
    const s = normKey(skillName);
    const c = normKey(heroClass);

    // 1. Monge / Mestre / Lutador / Socos / Chutes / Artes Marciais
    if (s.includes('soco') || s.includes('chute') || s.includes('palma') || s.includes('tigre') || s.includes('ki') || s.includes('punho') || c.includes('monge') || c.includes('mestre') || c.includes('lutador')) {
      if (s.includes('ki') || s.includes('deuses') || s.includes('infinito') || s.includes('furacao')) {
        this.playHugeAttack();
      } else {
        this.playPunch();
      }
      return;
    }

    // 1B. Lifye / Rifle e Drones / Submetralhadoras / Raios / Sobrevelocidade
    if (s.includes('rifle')) {
      if (s.includes('carregado')) {
        this.playHugeAttack();
      } else {
        this.playLaser();
      }
      return;
    }
    if (s.includes('drone')) {
      if (s.includes('barreira') || s.includes('escudo')) {
        this.playProtect();
      } else {
        this.playGunBurst();
      }
      return;
    }
    if (s.includes('rajada') || s.includes('submetralhadora') || s.includes('metralhadora')) {
      this.playGunBurst();
      return;
    }
    if (s.includes('eletric') || s.includes('descarga') || s.includes('tempestade') || s.includes('raio')) {
      this.playBolt(s.includes('tempestade') ? 3 : 2);
      return;
    }
    if (s.includes('sobrevelocidade') || s.includes('velocidade')) {
      this.playProtect();
      setTimeout(() => this.playTurnStart(), 75);
      return;
    }

    // 2. Inventor / Lasers / Maquinas
    if (s.includes('laser') || s.includes('feixe') || s.includes('raio arcano') || c.includes('inventor')) {
      if (s.includes('autodestruicao')) {
        this.playSoundFile('explosion');
      } else {
        this.playLaser();
      }
      return;
    }

    // 3. Alquimista / Pocoes / Bombas / Veneno
    if (s.includes('explosiva') || s.includes('frasco') || s.includes('bomba')) {
      this.playSoundFile('explosion');
      return;
    }
    if (s.includes('veneno') || s.includes('gas') || s.includes('toxico')) {
      this.playPoison();
      return;
    }

    // 4. Dreno
    if (s.includes('dreno') || s.includes('rasp') || s.includes('absorver')) {
      this.playDrain();
      return;
    }

    // 5. Magias Supremas e Feiticos de Magos
    if (s.includes('cometa')) {
      this.playComet();
      return;
    }
    if (s.includes('meteoro')) {
      this.playMeteor();
      return;
    }
    if (s.includes('apocalipse') || s.includes('singularidade') || s.includes('cataclisma') || s.includes('suprema') || s.includes('divina')) {
      this.playUltima();
      return;
    }
    if (s.includes('luz') || s.includes('sagrada') || s.includes('julgamento') || s.includes('santo') || s.includes('celestial')) {
      this.playHoly();
      return;
    }
    if (s.includes('arcano') || s.includes('arcana') || s.includes('estouro') || s.includes('explosao astral') || s.includes('magia dupla')) {
      this.playFlare();
      return;
    }

    // 6. Escudos e Baluartes
    if (s.includes('escudo') || s.includes('baluarte') || s.includes('defesa')) {
      this.playProtect();
      return;
    }

    // 7. Curas e Suporte
    if (s.includes('prece') || s.includes('aura') || s.includes('elixir') || s.includes('curativa')) {
      this.playHeal(skillName);
      return;
    }

    // 8. Arqueiro / Flechas
    if (s.includes('flecha') || s.includes('tiro') || c.includes('arqueiro')) {
      if (s.includes('fatal')) {
        this.playHugeAttack();
      } else {
        this.playAttack();
      }
      return;
    }

    // 9. Ninja / Ladrao / Furtivo / Perfurante
    if (s.includes('shuriken') || s.includes('ninjutsu') || s.includes('sombras') || s.includes('assalto') || s.includes('passo')) {
      this.playHugeAttack();
      return;
    }

    // 10. Golpes Lendarios e Supremas de Espada
    if (s.includes('supremo') || s.includes('lamina') || s.includes('mestre') || s.includes('esmagador') || s.includes('real')) {
      this.playHugeAttack();
      return;
    }

    this.playAttack();
  }

  playGunBurst() {
    this.playAttack();
    setTimeout(() => this.playAttack(), 85);
    setTimeout(() => this.playAttack(), 170);
  }

  // Authentic Boss & Enemy Special Signature Moves audio routing
  playBossSpecial(magicKind?: string, moveName?: string) {
    const m = normKey(magicKind);
    const n = normKey(moveName);

    if (m.includes('supernova') || n.includes('supernova') || m.includes('cosmos') || n.includes('cosmos') || n.includes('apocalipse')) {
      this.playUltima();
      return;
    }
    if (m.includes('vortice') || m.includes('eerie') || n.includes('fim dos tempos') || m.includes('voz') || n.includes('canto')) {
      this.playEerie();
      return;
    }
    if (m.includes('grito') || m.includes('esper') || n.includes('primordial') || n.includes('chaos')) {
      this.playDragonEsper();
      return;
    }
    if (m.includes('juizo') || m.includes('laser') || n.includes('raio do juizo')) {
      this.playLaser();
      return;
    }
    if (m.includes('trov') || m.includes('raio') || n.includes('raio') || m.includes('eletric') || n.includes('eletrico') || n.includes('tempestade')) {
      this.playBolt(3);
      return;
    }
    if (m.includes('tsunami') || m.includes('maremoto') || m.includes('abismo') || m.includes('terremoto') || m.includes('sismo') || m.includes('fenda')) {
      this.playEarthquake();
      return;
    }
    if (m.includes('flare') || m.includes('fogo') || m.includes('magma') || m.includes('inferno') || n.includes('seis laminas') || m.includes('corte igneo')) {
      this.playFire(3);
      return;
    }
    if (m.includes('tentaculo') || m.includes('esmagamento') || m.includes('impacto')) {
      this.playPunch();
      return;
    }
    if (m.includes('veneno') || m.includes('presas') || m.includes('toxico') || n.includes('envenenado')) {
      this.playPoison();
      return;
    }
    if (m.includes('nevasca') || n.includes('nevasca')) {
      this.playIce(3);
      return;
    }
    if (m.includes('gelo') || m.includes('glac') || n.includes('gelida')) {
      this.playIce(2);
      return;
    }
    if (m.includes('vento') || m.includes('ar') || n.includes('aereo') || n.includes('firmamento')) {
      this.playWind();
      return;
    }
    if (m.includes('tiro') || m.includes('rajada') || n.includes('submetralhadora') || n.includes('rajada')) {
      this.playGunBurst();
      return;
    }
    this.playHugeAttack();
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
