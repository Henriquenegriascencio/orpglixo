import { bgm } from './music';
import { soundFX } from './audio';

export interface AssetLoadStep {
  id: string;
  name: string;
  action: () => Promise<any>;
}

export const ASSET_LOAD_STEPS: AssetLoadStep[] = [
  {
    id: 'font',
    name: 'Fonte Tipográfica do Reino',
    action: async () => {
      try {
        await fetch('/fonts/final_fantasy_36_font.woff');
        if (typeof document !== 'undefined' && 'fonts' in document) {
          await Promise.all([
            (document as any).fonts.load("16px 'Final Fantasy 3/6 Font Regular'"),
            (document as any).fonts.load("16px 'Final Fantasy VI SNESb'"),
          ]);
        }
      } catch {
        // Fallback gracefully
      }
    }
  },
  {
    id: 'sfx',
    name: 'Efeitos Sonoros de Combate e Menu',
    action: async () => {
      await soundFX.preloadSounds();
    }
  },
  {
    id: 'bgm_prologue',
    name: 'Tema Musical do Prólogo',
    action: async () => {
      await bgm.preloadTrack('prologue');
    }
  },
  {
    id: 'bgm_overworld',
    name: 'Sinfonia do Mapa-Múndi',
    action: async () => {
      await bgm.preloadTrack('overworld');
    }
  },
  {
    id: 'bgm_town',
    name: 'Tema das Cidades e Vilas',
    action: async () => {
      await bgm.preloadTrack('town');
    }
  },
  {
    id: 'bgm_dungeon_water',
    name: 'Tema da Masmorra da Água',
    action: async () => {
      await bgm.preloadTrack('dungeon_water');
    }
  },
  {
    id: 'bgm_dungeon_chaos',
    name: 'Tema da Masmorra do Caos',
    action: async () => {
      await bgm.preloadTrack('dungeon_chaos');
    }
  },
  {
    id: 'bgm_dungeon_fire',
    name: 'Tema da Masmorra de Fogo',
    action: async () => {
      await bgm.preloadTrack('dungeon_fire');
    }
  },
  {
    id: 'bgm_dungeon_earth',
    name: 'Tema da Masmorra de Terra',
    action: async () => {
      await bgm.preloadTrack('dungeon_earth');
    }
  },
  {
    id: 'bgm_dungeon_wind',
    name: 'Tema da Masmorra do Vento',
    action: async () => {
      await bgm.preloadTrack('dungeon_wind');
    }
  },
  {
    id: 'bgm_dungeon_prelude',
    name: 'Tema da Masmorra do Prelúdio',
    action: async () => {
      await bgm.preloadTrack('dungeon_prelude');
    }
  },
  {
    id: 'bgm_boss_metamorphosis',
    name: 'Tema do Chefe do Desafio de Classe',
    action: async () => {
      await bgm.preloadTrack('boss_metamorphosis');
    }
  },
  {
    id: 'bgm_battle',
    name: 'Tema de Batalha Elemental',
    action: async () => {
      await bgm.preloadTrack('battle');
    }
  },
  {
    id: 'bgm_boss',
    name: 'Tema dos Guardiões dos Cristais',
    action: async () => {
      await bgm.preloadTrack('boss');
    }
  },
  {
    id: 'bgm_final_boss',
    name: 'Tema do Chefe Final Supremo',
    action: async () => {
      await bgm.preloadTrack('final_boss');
    }
  },
  {
    id: 'bgm_victory',
    name: 'Fanfarra da Vitória Lendária',
    action: async () => {
      await bgm.preloadTrack('victory');
    }
  },
  {
    id: 'bgm_lockes_theme',
    name: 'Tema Heróico dos Guardiões',
    action: async () => {
      await bgm.preloadTrack('lockes_theme');
    }
  },
  {
    id: 'bgm_searching_for_friends',
    name: 'Tema da Jornada Secreta',
    action: async () => {
      await bgm.preloadTrack('searching_for_friends');
    }
  },
  {
    id: 'bgm_balance_is_restored',
    name: 'Sinfonia do Equilíbrio Restaurado',
    action: async () => {
      await bgm.preloadTrack('balance_is_restored');
    }
  }
];

export async function loadGameAssets(
  onProgress: (current: number, total: number, label: string) => void
): Promise<void> {
  const total = ASSET_LOAD_STEPS.length;
  let current = 0;

  for (const step of ASSET_LOAD_STEPS) {
    onProgress(current, total, step.name);
    try {
      await step.action();
    } catch {
      // Ignora falhas isoladas de rede para nunca travar a inicializacao
    }
    current++;
    onProgress(current, total, step.name);
  }
}
