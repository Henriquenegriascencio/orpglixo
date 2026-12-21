import { getLanguage } from './languageSettings';

export const stripAccents = (value?: string | null): string => {
  if (!value) return '';
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
};

export const normKey = (value?: string | null): string => {
  return stripAccents(value).toLowerCase().trim();
};

const HERO_CLASS_DISPLAY_MAP: Record<string, string> = {
  Ladrao: 'Ladrão',
  Cavalheiro: 'Cavaleiro',
};

const HERO_CLASS_EN_MAP: Record<string, string> = {
  guerreiro: 'Warrior',
  cavaleiro: 'Knight',
  cavalheiro: 'Knight',
  ladrao: 'Thief',
  ninja: 'Ninja',
  monge: 'Monk',
  mestre: 'Master',
  'mago branco': 'White Mage',
  'mago branco superior': 'White Wizard',
  'mago negro': 'Black Mage',
  'mago negro superior': 'Black Wizard',
  'mago vermelho': 'Red Mage',
  'mago vermelho superior': 'Red Wizard',
  lifye: 'Lifye',
  'lifye despertada': 'Awakened Lifye',
  aventureiro: 'Adventurer',
  heroi: 'Hero',
};

export const formatHeroClassLabel = (heroClass?: string | null): string => {
  if (!heroClass) return '';
  if (getLanguage() === 'en') {
    const key = normKey(heroClass);
    return HERO_CLASS_EN_MAP[key] ?? HERO_CLASS_DISPLAY_MAP[heroClass] ?? heroClass;
  }
  return HERO_CLASS_DISPLAY_MAP[heroClass] ?? heroClass;
};
