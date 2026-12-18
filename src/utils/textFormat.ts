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

export const formatHeroClassLabel = (heroClass?: string | null): string => {
  if (!heroClass) return '';
  return HERO_CLASS_DISPLAY_MAP[heroClass] ?? heroClass;
};
