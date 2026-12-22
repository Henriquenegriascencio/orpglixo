// Background Music (BGM) Manager for Elemental Fantasy
// Supports dual soundtracks: Original (Pixel Remaster) and Classic 16-bit SNES

export type MusicStyle = 'original' | '16bit';

export type MusicTrack = 
  | 'prologue' 
  | 'overworld' 
  | 'town'
  | 'dungeon_water'
  | 'dungeon_chaos'
  | 'dungeon_fire'
  | 'dungeon_earth'
  | 'dungeon_wind'
  | 'dungeon_prelude'
  | 'boss_metamorphosis'
  | 'battle' 
  | 'boss'
  | 'final_boss'
  | 'victory'
  | 'lockes_theme'
  | 'searching_for_friends'
  | 'balance_is_restored'
  | null;

export const ALL_MUSIC_TRACKS: Exclude<MusicTrack, null>[] = [
  'prologue',
  'overworld',
  'town',
  'dungeon_water',
  'dungeon_chaos',
  'dungeon_fire',
  'dungeon_earth',
  'dungeon_wind',
  'dungeon_prelude',
  'boss_metamorphosis',
  'battle',
  'boss',
  'final_boss',
  'victory',
  'lockes_theme',
  'searching_for_friends',
  'balance_is_restored',
];

const ORIGINAL_TRACK_PATHS: Record<Exclude<MusicTrack, null>, string[]> = {
  prologue: ['/musics/prologue.mp3', '/music/prologue.mp3'],
  overworld: ['/musics/overworld theme.mp3', '/music/overworld.mp3', '/music/overworld theme.mp3'],
  town: ['/musics/1-22 Kids Run Through the City.mp3', '/music/1-22 Kids Run Through the City.mp3'],
  dungeon_water: ['/musics/1-04 The Mines of Narshe.mp3', '/music/1-04 The Mines of Narshe.mp3'],
  dungeon_chaos: ['/musics/4-07 Kefka\'s Tower.mp3', '/music/4-07 Kefka\'s Tower.mp3'],
  dungeon_fire: ['/musics/3-14 The Gestahl Empire.mp3', '/music/3-14 The Gestahl Empire.mp3'],
  dungeon_earth: ['/musics/3-27 From That Day On....mp3', '/music/3-27 From That Day On....mp3'],
  dungeon_wind: ['/musics/3-23 Catastrophe.mp3', '/music/3-23 Catastrophe.mp3'],
  dungeon_prelude: ['/musics/3-26 Dark World.mp3', '/music/3-26 Dark World.mp3'],
  boss_metamorphosis: ['/musics/2-05 Metamorphosis.mp3', '/music/2-05 Metamorphosis.mp3'],
  battle: ['/musics/1-07 Battle.mp3', '/music/battle.mp3', '/music/1-07 Battle.mp3'],
  boss: ['/musics/boss battle theme.mp3', '/music/boss.mp3', '/music/boss battle theme.mp3'],
  final_boss: ['/Final Fantasy VI/FF6 PR - Dancing Mad Act 4 [youaretube.com].mp3', '/musics/FF6 PR - Dancing Mad Act 4 [youaretube.com].mp3', '/musics/boss battle theme.mp3'],
  victory: ['/musics/1-08 Victory Fanfare.mp3', '/music/victory.mp3', '/music/1-08 Victory Fanfare.mp3'],
  lockes_theme: ['/musics/1-06 Locke\'s Theme.mp3'],
  searching_for_friends: ['/musics/4-01 Searching For Friends.mp3'],
  balance_is_restored: ['/musics/Balance is restored.mp3']
};

const SNES_16BIT_TRACK_PATHS: Record<Exclude<MusicTrack, null>, string[]> = {
  prologue: ['/music-16bit/TubePull_-予兆.mp3', '/musics/prologue.mp3', '/music/prologue.mp3'],
  overworld: ['/music-16bit/01. Terra\'s Theme.mp3'],
  town: ['/music-16bit/20. Kids Run Through the City.mp3'],
  dungeon_water: ['/music-16bit/02. The Mines of Narshe.mp3'],
  dungeon_chaos: ['/music-16bit/13. Kefka\'s Tower.mp3'],
  dungeon_fire: ['/music-16bit/13. The Gestahl Empire.mp3'],
  dungeon_earth: ['/music-16bit/06. From That Day On....mp3'],
  dungeon_wind: ['/music-16bit/02. Catastrophe.mp3'],
  dungeon_prelude: ['/music-16bit/05. Dark World.mp3'],
  boss_metamorphosis: ['/music-16bit/25. Metamorphosis.mp3'],
  battle: ['/music-16bit/05. Battle.mp3'],
  boss: ['/music-16bit/24. The Decisive Battle.mp3'],
  final_boss: ['/music-16bit/14. Dancing Mad.mp3'],
  victory: ['/music-16bit/06. Victory Fanfare.mp3'],
  lockes_theme: ['/music-16bit/04. Locke\'s Theme.mp3', '/musics/1-06 Locke\'s Theme.mp3'],
  searching_for_friends: ['/music-16bit/07. Searching for Friends.mp3', '/musics/4-01 Searching For Friends.mp3'],
  balance_is_restored: ['/music-16bit/15. Balance Is Restored.mp3', '/musics/Balance is restored.mp3']
};

class MusicManager {
  private currentAudio: HTMLAudioElement | null = null;
  private currentTrack: MusicTrack = null;
  private currentAudioStyle: MusicStyle | null = null;
  private targetTrack: MusicTrack = null;
  private style: MusicStyle = 'original';
  private isEnabled: boolean = true;
  private volume: number = 0.65;
  private isDucked: boolean = false;
  private fadingAudios: Map<HTMLAudioElement, ReturnType<typeof setInterval>> = new Map();
  private duckInterval: any = null;
  private userInteracted: boolean = false;

  // Preloaded audio elements & blob urls keyed by "<style>:<track>" for instant zero-delay playback
  private preloadedAudios: Map<string, HTMLAudioElement> = new Map();
  private blobUrls: Map<string, string> = new Map();
  private inFlightPreloads: Map<string, Promise<boolean>> = new Map();

  constructor() {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('eldoria_music_enabled');
      if (saved !== null) {
        this.isEnabled = saved === 'true';
      }

      const savedStyle = localStorage.getItem('eldoria_music_style');
      if (savedStyle === '16bit' || savedStyle === 'original') {
        this.style = savedStyle;
      }

      const savedVol = localStorage.getItem('eldoria_music_volume');
      if (savedVol !== null) {
        const parsed = parseFloat(savedVol);
        if (!isNaN(parsed)) {
          this.volume = Math.max(0, Math.min(1, parsed));
        }
      }

      // Unlock browser autoplay policy on first user interaction
      const unlockAudio = () => {
        this.unlockAudio();
        window.removeEventListener('pointerdown', unlockAudio);
        window.removeEventListener('keydown', unlockAudio);
      };

      window.addEventListener('pointerdown', unlockAudio, { passive: true });
      window.addEventListener('keydown', unlockAudio, { passive: true });
    }
  }

  private getCacheKey(track: Exclude<MusicTrack, null>, style: MusicStyle = this.style): string {
    return `${style}:${track}`;
  }

  private getTrackPaths(track: Exclude<MusicTrack, null>, style: MusicStyle = this.style): string[] {
    return style === '16bit' ? SNES_16BIT_TRACK_PATHS[track] : ORIGINAL_TRACK_PATHS[track];
  }

  public get enabled(): boolean {
    return this.isEnabled;
  }

  public set enabled(val: boolean) {
    this.isEnabled = val;
    if (typeof window !== 'undefined') {
      localStorage.setItem('eldoria_music_enabled', val ? 'true' : 'false');
    }
    if (!val) {
      this.pauseCurrent();
    } else if (this.targetTrack) {
      this.play(this.targetTrack);
    }
  }

  public toggle(): boolean {
    this.enabled = !this.enabled;
    return this.enabled;
  }

  public getStyle(): MusicStyle {
    return this.style;
  }

  public setStyle(nextStyle: MusicStyle): void {
    if (this.style === nextStyle) return;
    this.style = nextStyle;
    if (typeof window !== 'undefined') {
      localStorage.setItem('eldoria_music_style', nextStyle);
    }

    const activeTrack = this.targetTrack || this.currentTrack;
    this.stopAllFadingAudios();
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
    }
    this.stopAllPreloadedExcept(null);
    this.currentAudio = null;
    this.currentTrack = null;
    this.currentAudioStyle = null;

    if (activeTrack && this.isEnabled) {
      this.play(activeTrack);
    }
  }

  public getVolume(): number {
    return this.volume;
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (typeof window !== 'undefined') {
      localStorage.setItem('eldoria_music_volume', String(this.volume));
    }
    if (this.currentAudio) {
      const target = this.isDucked ? Math.max(0.05, this.volume * 0.22) : this.volume;
      this.currentAudio.volume = target;
    }
  }

  public setDucked(ducked: boolean) {
    this.isDucked = ducked;
    if (!this.currentAudio) return;

    if (this.duckInterval) {
      clearInterval(this.duckInterval);
      this.duckInterval = null;
    }

    const targetVol = ducked ? Math.max(0.06, this.volume * 0.22) : this.volume;
    const currentVol = this.currentAudio.volume;
    const diff = targetVol - currentVol;
    const steps = 8;
    let stepCount = 0;

    this.duckInterval = setInterval(() => {
      stepCount++;
      if (!this.currentAudio || stepCount >= steps) {
        clearInterval(this.duckInterval);
        this.duckInterval = null;
        if (this.currentAudio) {
          this.currentAudio.volume = targetVol;
        }
      } else {
        const nextVol = currentVol + (diff * (stepCount / steps));
        this.currentAudio.volume = Math.max(0, Math.min(1, nextVol));
      }
    }, 25);
  }

  public get ducked(): boolean {
    return this.isDucked;
  }

  public getTrack(): MusicTrack {
    return this.currentTrack;
  }

  private clearAudioFade(audio: HTMLAudioElement, stopAudio: boolean) {
    const timer = this.fadingAudios.get(audio);
    if (timer !== undefined) {
      clearInterval(timer);
      this.fadingAudios.delete(audio);
    }
    if (stopAudio) {
      audio.pause();
      audio.currentTime = 0;
      audio.volume = this.volume;
    }
  }

  private stopAllFadingAudios(exceptAudio?: HTMLAudioElement | null) {
    for (const audio of Array.from(this.fadingAudios.keys())) {
      if (audio === exceptAudio) continue;
      this.clearAudioFade(audio, true);
    }
  }

  private stopAllPreloadedExcept(keepPrimary?: HTMLAudioElement | null, keepSecondary?: HTMLAudioElement | null) {
    for (const audio of this.preloadedAudios.values()) {
      if (audio === keepPrimary || audio === keepSecondary) continue;
      if (!audio.paused || audio.currentTime > 0 || this.fadingAudios.has(audio)) {
        this.clearAudioFade(audio, true);
      }
    }
  }

  private startFadeOut(audio: HTMLAudioElement, durationMs: number) {
    this.clearAudioFade(audio, false);
    if (audio.paused) {
      audio.pause();
      audio.currentTime = 0;
      audio.volume = this.volume;
      return;
    }

    const startVol = audio.volume;
    const intervalMs = 30;
    const totalSteps = Math.max(4, Math.round(durationMs / intervalMs));
    let step = 0;

    const timer = setInterval(() => {
      step++;
      const progress = Math.min(1, step / totalSteps);
      audio.volume = Math.max(0, startVol * (1 - progress));
      if (progress >= 1) {
        this.clearAudioFade(audio, true);
      }
    }, intervalMs);

    this.fadingAudios.set(audio, timer);
  }

  private pauseCurrent() {
    this.stopAllFadingAudios();
    if (this.currentAudio) {
      this.currentAudio.pause();
    }
  }

  /**
   * Preloads an individual music track into memory as a Blob URL for the active or specified style.
   */
  public async preloadTrack(track: Exclude<MusicTrack, null>, style: MusicStyle = this.style): Promise<boolean> {
    const cacheKey = this.getCacheKey(track, style);
    if (this.preloadedAudios.has(cacheKey)) {
      return true;
    }
    const existingPromise = this.inFlightPreloads.get(cacheKey);
    if (existingPromise) {
      return existingPromise;
    }

    const promise = (async (): Promise<boolean> => {
      const paths = this.getTrackPaths(track, style);
      for (const path of paths) {
        const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const timer = controller ? setTimeout(() => controller.abort(), 16000) : null;
        try {
          const res = await fetch(encodeURI(path), controller ? { signal: controller.signal } : undefined);
          const contentType = (res.headers.get('content-type') || '').toLowerCase();
          if (res.ok && !contentType.includes('text/html')) {
            const blob = await res.blob();
            if (this.preloadedAudios.has(cacheKey)) {
              return true;
            }
            const blobUrl = URL.createObjectURL(blob);
            this.blobUrls.set(cacheKey, blobUrl);

            const audio = new Audio(blobUrl);
            audio.loop = track !== 'victory';
            audio.preload = 'auto';
            audio.volume = this.volume;
            try {
              audio.load();
            } catch {
              // Ignore load errors on restricted browsers
            }
            this.preloadedAudios.set(cacheKey, audio);
            return true;
          }
        } catch {
          // Continue to fallback path
        } finally {
          if (timer !== null) clearTimeout(timer);
        }
      }

      // Fallback: instantiate direct HTMLAudioElement
      try {
        if (this.preloadedAudios.has(cacheKey)) {
          return true;
        }
        const audio = new Audio(encodeURI(paths[0]));
        audio.loop = track !== 'victory';
        audio.preload = 'auto';
        audio.volume = this.volume;
        this.preloadedAudios.set(cacheKey, audio);
        return true;
      } catch {
        return false;
      }
    })();

    this.inFlightPreloads.set(cacheKey, promise);
    try {
      return await promise;
    } finally {
      this.inFlightPreloads.delete(cacheKey);
    }
  }

  /**
   * Unlocks all audio playback on first user gesture without interrupting active music.
   */
  public unlockAudio(): void {
    if (this.userInteracted) return;
    this.userInteracted = true;

    if (this.currentAudio && this.isEnabled) {
      const targetVol = this.isDucked ? Math.max(0.06, this.volume * 0.22) : this.volume;
      this.currentAudio.volume = targetVol;
      this.currentAudio.play().catch(() => {});
    }

    if (this.targetTrack && this.isEnabled && (!this.currentAudio || this.currentAudio.paused)) {
      this.play(this.targetTrack);
    }
  }

  public play(track: Exclude<MusicTrack, null>) {
    this.targetTrack = track;
    if (!this.isEnabled) return;

    // Se ja estiver tocando a mesma faixa no mesmo estilo e nao estiver pausada, mantem reproducao
    if (
      this.currentTrack === track &&
      this.currentAudioStyle === this.style &&
      this.currentAudio &&
      !this.currentAudio.paused
    ) {
      return;
    }

    // Se a mesma faixa no mesmo estilo estava pausada, retoma imediatamente
    if (
      this.currentTrack === track &&
      this.currentAudioStyle === this.style &&
      this.currentAudio &&
      this.currentAudio.paused
    ) {
      const targetVol = this.isDucked ? Math.max(0.06, this.volume * 0.22) : this.volume;
      this.currentAudio.volume = targetVol;
      this.currentAudio.play().catch(() => {});
      return;
    }

    const activeStyle = this.style;
    const cacheKey = this.getCacheKey(track, activeStyle);

    // Obter audio precarregado ou criar instancia
    let nextAudio = this.preloadedAudios.get(cacheKey);
    if (!nextAudio) {
      const paths = this.getTrackPaths(track, activeStyle);
      const audio = new Audio(encodeURI(paths[0]));
      audio.loop = track !== 'victory';
      audio.preload = 'auto';
      audio.volume = this.volume;
      if (paths.length > 1) {
        let fallbackIdx = 1;
        audio.addEventListener('error', () => {
          if (fallbackIdx < paths.length) {
            audio.src = encodeURI(paths[fallbackIdx++]);
            if (this.currentAudio === audio && this.isEnabled) {
              audio.play().catch(() => {});
            }
          }
        });
      }
      nextAudio = audio;
      this.preloadedAudios.set(cacheKey, nextAudio);
    }

    // Se a faixa desejada estava em fadeout, cancela o fadeout dela sem parar a reproducao
    this.clearAudioFade(nextAudio, false);

    // Para quaisquer outras faixas que estavam em fadeout (evita faixas orfas como Locke's Theme no inicio de batalha)
    this.stopAllFadingAudios(nextAudio);

    // Suaviza saida do audio anterior (mantendo-o rastreado em fadingAudios)
    const oldAudio = this.currentAudio && this.currentAudio !== nextAudio ? this.currentAudio : null;
    if (oldAudio) {
      this.startFadeOut(oldAudio, 120);
    }
    this.stopAllPreloadedExcept(nextAudio, oldAudio);

    nextAudio.currentTime = 0;
    const targetVol = this.isDucked ? Math.max(0.06, this.volume * 0.22) : this.volume;
    nextAudio.volume = targetVol;
    this.currentAudio = nextAudio;
    this.currentTrack = track;
    this.currentAudioStyle = activeStyle;

    const playPromise = nextAudio.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        // Reproduzira na primeira interacao do usuario caso o navegador bloqueie
      });
    }
  }

  public playPrologue() {
    this.play('prologue');
  }

  public playOverworld() {
    this.play('overworld');
  }

  public playTown() {
    this.play('town');
  }

  public playDungeonWater() {
    this.play('dungeon_water');
  }

  public playDungeonChaos() {
    this.play('dungeon_chaos');
  }

  public playDungeonFire() {
    this.play('dungeon_fire');
  }

  public playDungeonEarth() {
    this.play('dungeon_earth');
  }

  public playDungeonWind() {
    this.play('dungeon_wind');
  }

  public playDungeonPrelude() {
    this.play('dungeon_prelude');
  }

  public playBossMetamorphosis() {
    this.play('boss_metamorphosis');
  }

  public playBattle() {
    this.play('battle');
  }

  public playBoss() {
    this.play('boss');
  }

  public playFinalBoss() {
    this.play('final_boss');
  }

  public playVictory() {
    this.play('victory');
  }

  public playLockesTheme() {
    this.play('lockes_theme');
  }

  public playSearchingForFriends() {
    this.play('searching_for_friends');
  }

  public playBalanceIsRestored() {
    this.play('balance_is_restored');
  }

  public fadeOutAndStop(durationMs: number = 1400) {
    const audioToFade = this.currentAudio;
    this.stopAllFadingAudios(audioToFade);
    this.targetTrack = null;
    this.currentTrack = null;
    this.currentAudioStyle = null;
    this.currentAudio = null;

    if (!audioToFade) {
      this.stopAllPreloadedExcept(null);
      return;
    }

    this.startFadeOut(audioToFade, durationMs);
  }

  public stop() {
    this.targetTrack = null;
    this.currentTrack = null;
    this.currentAudioStyle = null;
    this.pauseCurrent();
    if (this.currentAudio) {
      this.currentAudio.currentTime = 0;
      this.currentAudio.volume = this.volume;
      this.currentAudio = null;
    }
    this.stopAllPreloadedExcept(null);
  }
}

export const bgm = new MusicManager();
