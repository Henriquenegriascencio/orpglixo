// Central translation utility.
// Safe by design: preserves all internal IDs, saves, and game logic untouched.
// When language is 'pt', every helper returns the original string unchanged.

import type { Cutscene } from '../types';
import type { TownNPC } from '../data/townData';
import { getLanguage, GameLanguage } from '../utils/languageSettings';
import { normKey } from '../utils/textFormat';
import { EN_ACHIEVEMENTS, EN_ACHIEVEMENT_CATEGORIES, EN_CLASS_LABELS, EN_CORE_TERMS } from './enCore';
import { EN_CUTSCENES } from './enCutscenes';
import { EN_TOWN_NPCS } from './enTowns';

// Build normalized lookup table once for fast case/accent-insensitive matching
const NORMALIZED_CORE_MAP = new Map<string, string>();
for (const [pt, en] of Object.entries(EN_CORE_TERMS)) {
  NORMALIZED_CORE_MAP.set(normKey(pt), en);
}

export function translateClassLabel(label: string, lang: GameLanguage = getLanguage()): string {
  if (lang !== 'en' || !label) return label;
  const key = normKey(label);
  return EN_CLASS_LABELS[key] || label;
}

export function translateSpeaker(speaker: string, lang: GameLanguage = getLanguage()): string {
  if (lang !== 'en' || !speaker) return speaker;
  if (EN_CORE_TERMS[speaker]) return EN_CORE_TERMS[speaker];
  const n = normKey(speaker);
  if (NORMALIZED_CORE_MAP.has(n)) return NORMALIZED_CORE_MAP.get(n)!;

  // Handle dynamic "Name - Class" pattern (e.g., "Caelen - Guerreiro")
  const dashIdx = speaker.indexOf(' - ');
  if (dashIdx > 0) {
    const left = speaker.slice(0, dashIdx).trim();
    const right = speaker.slice(dashIdx + 3).trim();
    const enRight = translateClassLabel(right, lang);
    const enLeft = EN_CORE_TERMS[left] || NORMALIZED_CORE_MAP.get(normKey(left)) || left;
    return `${enLeft} - ${enRight}`;
  }
  return speaker;
}

export function translateText(text: string, lang: GameLanguage = getLanguage()): string {
  if (lang !== 'en' || !text) return text;
  if (EN_CORE_TERMS[text]) return EN_CORE_TERMS[text];
  const n = normKey(text);
  if (NORMALIZED_CORE_MAP.has(n)) return NORMALIZED_CORE_MAP.get(n)!;

  // Dynamic patterns for common world/combat/toast strings
  const dmgMatch = text.match(/^(.+?) causou (\d+) de dano em (.+?)(!)?$/i);
  if (dmgMatch) {
    return `${translateText(dmgMatch[1], lang)} dealt ${dmgMatch[2]} damage to ${translateText(dmgMatch[3], lang)}${dmgMatch[4] || ''}`;
  }

  const healMatch = text.match(/^(.+?) restaurou (\d+) HP de (.+?)(!)?$/i);
  if (healMatch) {
    return `${translateText(healMatch[1], lang)} restored ${healMatch[2]} HP to ${translateText(healMatch[3], lang)}${healMatch[4] || ''}`;
  }

  const goldMatch = text.match(/^(\d+) Moedas(.*?)$/i);
  if (goldMatch) {
    return `${goldMatch[1]} Gold`;
  }

  const slotMatch = text.match(/^Slot (\d+) apagado com sucesso$/i);
  if (slotMatch) {
    return `Slot ${slotMatch[1]} deleted`;
  }

  const heroMatch = text.match(/^Her[oó]i (\d+)$/i);
  if (heroMatch) {
    return `Hero ${heroMatch[1]}`;
  }

  return text;
}

export function localizeCutscene(cutscene: Cutscene, lang: GameLanguage = getLanguage()): Cutscene {
  if (lang !== 'en') return cutscene;
  const entry = EN_CUTSCENES[cutscene.id];
  if (!entry) {
    return {
      ...cutscene,
      title: translateText(cutscene.title, lang),
      messages: cutscene.messages.map((m) => ({
        ...m,
        speaker: translateSpeaker(m.speaker, lang),
        text: translateText(m.text, lang),
      })),
      steps: cutscene.steps?.map((s) =>
        s.type === 'DIALOGUE'
          ? { ...s, speaker: translateSpeaker(s.speaker, lang), text: translateText(s.text, lang) }
          : s
      ),
    };
  }

  const messages = cutscene.messages.map((m, idx) => ({
    ...m,
    speaker: translateSpeaker(m.speaker, lang),
    text: entry.messages[idx] ?? translateText(m.text, lang),
  }));

  let dialIdx = 0;
  const steps = cutscene.steps?.map((s) => {
    if (s.type !== 'DIALOGUE') return s;
    const replacement = entry.stepDialogues[dialIdx] ?? entry.messages[dialIdx] ?? s.text;
    dialIdx += 1;
    return {
      ...s,
      speaker: translateSpeaker(s.speaker, lang),
      text: replacement,
    };
  });

  return {
    ...cutscene,
    title: entry.title,
    messages,
    steps,
  };
}

export function localizeNpc(npc: TownNPC, lang: GameLanguage = getLanguage()): TownNPC {
  if (lang !== 'en') return npc;
  const entry = EN_TOWN_NPCS[npc.id];
  if (!entry) {
    return {
      ...npc,
      name: translateText(npc.name, lang),
      role: translateText(npc.role, lang),
    };
  }
  return {
    ...npc,
    name: entry.name ?? npc.name,
    role: entry.role ?? npc.role,
    dialogue: entry.dialogue,
  };
}

export function localizeAchievementCategory(category: string, lang: GameLanguage = getLanguage()): string {
  if (lang !== 'en') return category;
  return EN_ACHIEVEMENT_CATEGORIES[category] || category;
}

export function localizeAchievement<T extends { id: string; title: string; description: string; category: string }>(
  ach: T,
  lang: GameLanguage = getLanguage()
): T {
  if (lang !== 'en') return ach;
  const entry = EN_ACHIEVEMENTS[ach.id];
  return {
    ...ach,
    title: entry?.title ?? ach.title,
    description: entry?.description ?? ach.description,
    category: (EN_ACHIEVEMENT_CATEGORIES[ach.category] || ach.category) as T['category'],
  };
}
