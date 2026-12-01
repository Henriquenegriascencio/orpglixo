// Authentic 16-bit sound effects using ONLY the Final Fantasy VI audio files (/Final Fantasy VI/*)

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

  // Magias Elementais e Ofensivas
  fire: { path: '/Final Fantasy VI/16Fire1.wav', volume: 0.70 },
  fire2: { path: '/Final Fantasy VI/42Fire2.wav', volume: 0.75 },
  fire3: { path: '/Final Fantasy VI/19Fire3.wav', volume: 0.75 },
  bolt: { path: '/Final Fantasy VI/43Bolt1.wav', volume: 0.70 },
  bolt2: { path: '/Final Fantasy VI/3DBolt2.wav', volume: 0.75 },
  bolt3: { path: '/Final Fantasy VI/15Bolt3.wav', volume: 0.75 },
  ice: { path: '/Final Fantasy VI/18Ice1.wav', volume: 0.70 },
  ice2: { path: '/Final Fantasy VI/36Ice2Part1.wav', volume: 0.75 },
  ice3: { path: '/Final Fantasy VI/4DIce3.wav', volume: 0.75 },
  wind: { path: '/Final Fantasy VI/6EWind.wav', volume: 0.70 },
  earthquake: { path: '/Final Fantasy VI/A5Earthquake.wav', volume: 0.75 },
  flare: { path: '/Final Fantasy VI/A2Flare.wav', volume: 0.75 },
  comet: { path: '/Final Fantasy VI/1AMeteor.wav', volume: 0.75 },
  holy: { path: '/Final Fantasy VI/3EPeral.wav', volume: 0.75 },
  ultima: { path: '/Final Fantasy VI/05Ultima.wav', volume: 0.80 },

  // Magias de Cura e Restauracao
  cure: { path: '/Final Fantasy VI/66CureSpellPart1.wav', volume: 0.70 },
  cure2: { path: '/Final Fantasy VI/CBCureSpellPart2.wav', volume: 0.70 },
  heal: { path: '/Final Fantasy VI/66CureSpellPart1.wav', volume: 0.70 },
  life: { path: '/Final Fantasy VI/4CLife.wav', volume: 0.75 },
  curative_item: { path: '/Final Fantasy VI/34CurativeItem.wav', volume: 0.65 },
  phoenix_down: { path: '/Final Fantasy VI/9EPhoenixDown.wav', volume: 0.70 },
  elixir: { path: '/Final Fantasy VI/2fElixir.wav', volume: 0.70 },
  menu_heal: { path: '/Final Fantasy VI/EECureInMenu.wav', volume: 0.65 },

  // Magias de Suporte e Buffs
  protect: { path: '/Final Fantasy VI/3bBuffProtect.wav', volume: 0.70 },
  shell: { path: '/Final Fantasy VI/45Shell.wav', volume: 0.70 },
  haste: { path: '/Final Fantasy VI/07Haste.wav', volume: 0.70 },

  // Magias de Status e Debuffs
  sleep: { path: '/Final Fantasy VI/39Muddle.wav', volume: 0.70 },
  poison: { path: '/Final Fantasy VI/20Poison.wav', volume: 0.70 },
  bio: { path: '/Final Fantasy VI/22Bio.wav', volume: 0.70 },
  break: { path: '/Final Fantasy VI/35BreakSpell.wav', volume: 0.70 },
  silence: { path: '/Final Fantasy VI/D4NoiseBlaster.wav', volume: 0.70 },
  blind: { path: '/Final Fantasy VI/38ImpSpellPart1.wav', volume: 0.70 },

  // Sons de Conjuracao e Chanting
  magic_cast_black: { path: '/Final Fantasy VI/01BlackMagic.wav', volume: 0.65 },
  magic_cast_white: { path: '/Final Fantasy VI/02WhiteMagic.wav', volume: 0.65 },
  magic_cast_effect: { path: '/Final Fantasy VI/00BlueMagic.wav', volume: 0.65 },
  magic: { path: '/Final Fantasy VI/16Fire1.wav', volume: 0.70 },

  // Sistema e Batalha
  runic: { path: '/Final Fantasy VI/Runic.wav', volume: 0.65 },
  runaway: { path: '/Final Fantasy VI/runaway.wav', volume: 0.65 },
  boss_appear: { path: '/Final Fantasy VI/EFBossAppearingEscaping.wav', volume: 0.70 },
  boss_death: { path: '/Final Fantasy VI/F2BossDeath.wav', volume: 0.70 },
  explosion: { path: '/Final Fantasy VI/F0DistantBoom.wav', volume: 0.65 },
  chest_close: { path: '/Final Fantasy VI/F7CloseBigNear.wav', volume: 0.60 },
  dice: { path: '/Final Fantasy VI/F3DiceThrown.wav', volume: 0.60 },
  mog: { path: '/Final Fantasy VI/F9Mog.wav', volume: 0.60 },
  esper: { path: '/Final Fantasy VI/esperCry.wav', volume: 0.70 },
  ghost: { path: '/Final Fantasy VI/FBGhostMusic.wav', volume: 0.60 },
  levelup: { path: '/Final Fantasy VI/8d82b5_Final_Fantasy_VI_Save_Game_Chime_Sound_Effect.mp3', volume: 0.65 },
  save: { path: '/Final Fantasy VI/8d82b5_Final_Fantasy_VI_Save_Game_Chime_Sound_Effect.mp3', volume: 0.65 },
  turn_start: { path: '/Final Fantasy VI/44Ting.wav', volume: 0.60 },
  door: { path: '/Final Fantasy VI/8d82b5_Final_Fantasy_VI_Door_Sound_Effect.mp3', volume: 0.55 },
  stairs: { path: '/Final Fantasy VI/8d82b5_Final_Fantasy_VI_Door_Sound_Effect.mp3', volume: 0.55 },
  battle_start: { path: '/Final Fantasy VI/F5FightTing.wav', volume: 0.75 },
};

class SoundFX {
  public enabled: boolean = true;
  private masterVolume: number = 0.75;
  private audioCache: Map<string, HTMLAudioElement[]> = new Map();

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

  private playSoundFile(name: string) {
    if (!this.enabled || this.masterVolume <= 0) return;
    try {
      const audio = this.getOrCreateAudio(name);
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // Playback blocked or not ready
        });
      }
    } catch {
      // Ignored
    }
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

  // Punch / Physical Impact alias
  playPunch() {
    this.playSoundFile('hit');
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
      const lower = spellNameOrElement.toLowerCase();

      // Cura e Restauracao
      if (lower.includes('cura') || lower.includes('curaga') || lower.includes('milagre')) {
        this.playHeal(spellNameOrElement);
        return;
      }
      if (lower.includes('vida') || lower.includes('reviver') || lower.includes('raise') || lower.includes('life')) {
        this.playLife();
        return;
      }
      if (lower.includes('remedio') || lower.includes('antidoto')) {
        this.playCurativeItem();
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

      // Gelo / Nevasca
      if (lower.includes('gelo 2') || lower.includes('ice 2') || lower.includes('gelo_2') || lower.includes('blizzard 2') || lower.includes('nevasca')) {
        this.playIce(2);
        return;
      }
      if (lower.includes('gelo') || lower.includes('geada') || lower.includes('ice') || lower.includes('blizzard')) {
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
      if (lower.includes('cometa') || lower.includes('meteoro')) {
        this.playComet();
        return;
      }
      if (lower.includes('fade') || lower.includes('sagrado') || lower.includes('holy') || lower.includes('pearl')) {
        this.playHoly();
        return;
      }

      // Buffs e Suporte
      if (lower.includes('escudo') || lower.includes('protect')) {
        this.playProtect();
        return;
      }
      if (lower.includes('furia') || lower.includes('shell')) {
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
      if (lower.includes('silencio') || lower.includes('silence')) {
        this.playSilence();
        return;
      }
      if (lower.includes('cegueira') || lower.includes('blind')) {
        this.playBlind();
        return;
      }
      if (lower.includes('lentidao') || lower.includes('desarmar') || lower.includes('break')) {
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

  // Pre-casting chant sound based on magic category
  playMagicCast(category?: 'Cura' | 'Ataque' | 'Efeito' | string) {
    if (category === 'Cura') {
      this.playSoundFile('magic_cast_white');
    } else if (category === 'Efeito') {
      this.playSoundFile('magic_cast_effect');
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

  // 9. Ice / Blizzard magic (FF6 Ice 1, 2, 3)
  playIce(tier: number | string = 1) {
    const t = String(tier);
    if (t === '2') {
      this.playSoundFile('ice2');
    } else if (t === '3') {
      this.playSoundFile('ice3');
    } else {
      this.playSoundFile('ice');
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

  // 13. Comet / Meteor (FF6 1AMeteor)
  playComet() {
    this.playSoundFile('comet');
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

  // 19. Healing chime (FF6 66CureSpellPart1)
  playHeal(spellOrItemName?: string) {
    if (spellOrItemName) {
      const lower = spellOrItemName.toLowerCase();
      if (lower.includes('vida') || lower.includes('life')) {
        this.playSoundFile('life');
        return;
      }
      if (lower.includes('remedio') || lower.includes('antidoto') || lower.includes('pocao') || lower.includes('item')) {
        this.playSoundFile('curative_item');
        return;
      }
      if (lower.includes('cura 2') || lower.includes('cura_2')) {
        this.playSoundFile('cure2');
        return;
      }
    }
    this.playSoundFile('cure');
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

  // 24. Sleep (FF6 39Muddle)
  playSleep() {
    this.playSoundFile('sleep');
  }

  // 25. Poison (FF6 20Poison)
  playPoison() {
    this.playSoundFile('poison');
  }

  // 26. Bio (FF6 22Bio)
  playBio() {
    this.playSoundFile('bio');
  }

  // 27. Break / Lentidao / Desarmar (FF6 35BreakSpell)
  playBreak() {
    this.playSoundFile('break');
  }

  // 28. Silence (FF6 D4NoiseBlaster)
  playSilence() {
    this.playSoundFile('silence');
  }

  // 29. Blind / Imp (FF6 38ImpSpellPart1)
  playBlind() {
    this.playSoundFile('blind');
  }

  // 30. Runic / Shield (FF6 Runic)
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

  // 25. Unit Knockout / Defeat sound
  playDefeat() {
    // Silenciado conforme pedido do usuario
  }

  // 26. Battle Encounter / Start sound (FF6 F5FightTing)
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
