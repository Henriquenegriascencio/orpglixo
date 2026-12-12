import { useCallback, useEffect, useState } from 'react';

export const INSTANT_TEXT_STORAGE_KEY = 'eldoria_instant_text';
const TEXT_SETTING_EVENT = 'eldoria-text-settings-changed';

export function getInstantTextEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem(INSTANT_TEXT_STORAGE_KEY) === 'true';
}

export function setInstantTextEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(INSTANT_TEXT_STORAGE_KEY, String(enabled));
  window.dispatchEvent(new CustomEvent<boolean>(TEXT_SETTING_EVENT, { detail: enabled }));
}

export function useInstantTextSetting(): [boolean, (enabled: boolean) => void] {
  const [instantText, setInstantTextState] = useState<boolean>(() => getInstantTextEnabled());

  useEffect(() => {
    const handleEvent = (e: Event) => {
      const custom = e as CustomEvent<boolean>;
      if (typeof custom.detail === 'boolean') {
        setInstantTextState(custom.detail);
      } else {
        setInstantTextState(getInstantTextEnabled());
      }
    };
    const handleStorage = (e: StorageEvent) => {
      if (e.key === INSTANT_TEXT_STORAGE_KEY) {
        setInstantTextState(e.newValue === 'true');
      }
    };
    window.addEventListener(TEXT_SETTING_EVENT, handleEvent);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(TEXT_SETTING_EVENT, handleEvent);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const update = useCallback((enabled: boolean) => {
    setInstantTextState(enabled);
    setInstantTextEnabled(enabled);
  }, []);

  return [instantText, update];
}

export function useTypewriterText(fullText: string, charIntervalMs = 22) {
  const [instantText] = useInstantTextSetting();
  const [state, setState] = useState<{ target: string; count: number }>(() => ({
    target: fullText,
    count: instantText ? fullText.length : 0,
  }));

  useEffect(() => {
    if (!fullText || instantText) {
      setState({ target: fullText, count: fullText.length });
      return;
    }

    setState({ target: fullText, count: 0 });
    const interval = window.setInterval(() => {
      setState((prev) => {
        if (prev.target !== fullText) {
          return { target: fullText, count: 1 };
        }
        if (prev.count >= fullText.length) {
          window.clearInterval(interval);
          return prev;
        }
        return { target: fullText, count: prev.count + 1 };
      });
    }, charIntervalMs);

    return () => window.clearInterval(interval);
  }, [fullText, instantText, charIntervalMs]);

  const revealAll = useCallback(() => {
    setState({ target: fullText, count: fullText.length });
  }, [fullText]);

  const effectiveCount =
    instantText || !fullText
      ? fullText.length
      : state.target === fullText
      ? Math.min(state.count, fullText.length)
      : 0;

  const isTyping = !instantText && effectiveCount < fullText.length;
  const displayedText = isTyping ? fullText.slice(0, effectiveCount) : fullText;

  return {
    displayedText,
    isTyping,
    revealAll,
    instantText,
  };
}
