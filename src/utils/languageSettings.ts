import { useCallback, useEffect, useState } from 'react';

export type GameLanguage = 'pt' | 'en';

export const LANGUAGE_STORAGE_KEY = 'eldoria_language';
const LANGUAGE_EVENT = 'eldoria-language-changed';

export function getLanguage(): GameLanguage {
  if (typeof window === 'undefined') return 'pt';
  const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);
  return stored === 'en' ? 'en' : 'pt';
}

export function isEnglish(): boolean {
  return getLanguage() === 'en';
}

export function setLanguage(lang: GameLanguage): void {
  if (typeof window === 'undefined') return;
  const normalized: GameLanguage = lang === 'en' ? 'en' : 'pt';
  localStorage.setItem(LANGUAGE_STORAGE_KEY, normalized);
  window.dispatchEvent(new CustomEvent<GameLanguage>(LANGUAGE_EVENT, { detail: normalized }));
}

export function useLanguage(): [GameLanguage, (lang: GameLanguage) => void] {
  const [lang, setLangState] = useState<GameLanguage>(() => getLanguage());

  useEffect(() => {
    const handleEvent = (e: Event) => {
      const custom = e as CustomEvent<GameLanguage>;
      if (custom.detail === 'en' || custom.detail === 'pt') {
        setLangState(custom.detail);
      } else {
        setLangState(getLanguage());
      }
    };
    const handleStorage = (e: StorageEvent) => {
      if (e.key === LANGUAGE_STORAGE_KEY) {
        setLangState(e.newValue === 'en' ? 'en' : 'pt');
      }
    };
    window.addEventListener(LANGUAGE_EVENT, handleEvent);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(LANGUAGE_EVENT, handleEvent);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const update = useCallback((next: GameLanguage) => {
    setLangState(next);
    setLanguage(next);
  }, []);

  return [lang, update];
}

export function tr(pt: string, en: string, lang: GameLanguage = getLanguage()): string {
  return lang === 'en' ? en : pt;
}
