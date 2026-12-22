import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';

export type DeviceMode = 'pc' | 'mobile';

const STORAGE_KEY = 'eldoria_device_mode';

export const detectSuggestedDeviceMode = (): DeviceMode => {
  if (typeof window === 'undefined') return 'pc';
  const hasCoarsePointer = window.matchMedia?.('(pointer: coarse)')?.matches ?? false;
  const hasTouch = (navigator?.maxTouchPoints ?? 0) > 0;
  const narrowViewport = window.innerWidth <= 920 || window.innerHeight <= 560;
  const mobileUA = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent || '');
  if (mobileUA || (hasCoarsePointer && (hasTouch || narrowViewport)) || (hasTouch && window.innerWidth < 1024)) {
    return 'mobile';
  }
  return 'pc';
};

interface DeviceModeContextValue {
  deviceMode: DeviceMode;
  suggestedMode: DeviceMode;
  isMobile: boolean;
  isLandscape: boolean;
  isMobileLandscape: boolean;
  setDeviceMode: (mode: DeviceMode) => void;
  viewportSize: { width: number; height: number };
}

const DeviceModeContext = createContext<DeviceModeContextValue>({
  deviceMode: 'pc',
  suggestedMode: 'pc',
  isMobile: false,
  isLandscape: true,
  isMobileLandscape: false,
  setDeviceMode: () => {},
  viewportSize: { width: 1280, height: 720 },
});

const readViewportSize = (): { width: number; height: number } => {
  if (typeof window === 'undefined') return { width: 1280, height: 720 };
  const vv = window.visualViewport;
  return {
    width: Math.round(vv?.width || window.innerWidth),
    height: Math.round(vv?.height || window.innerHeight),
  };
};

export const DeviceModeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const suggestedMode = useMemo(() => detectSuggestedDeviceMode(), []);

  const [deviceMode, setDeviceModeState] = useState<DeviceMode>(() => {
    if (typeof window === 'undefined') return 'pc';
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'pc' || saved === 'mobile') return saved;
    } catch {
      // Ignore storage access errors
    }
    return detectSuggestedDeviceMode();
  });

  const [viewportSize, setViewportSize] = useState<{ width: number; height: number }>(() => readViewportSize());

  useEffect(() => {
    let rafId = 0;
    const handleResize = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        setViewportSize(readViewportSize());
      });
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    window.visualViewport?.addEventListener('resize', handleResize);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
      window.visualViewport?.removeEventListener('resize', handleResize);
    };
  }, []);

  const isLandscape = viewportSize.width > viewportSize.height;
  const isMobile = deviceMode === 'mobile';
  const isMobileLandscape = isMobile && isLandscape;

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.deviceMode = deviceMode;
      document.documentElement.dataset.orientation = isLandscape ? 'landscape' : 'portrait';
    }
  }, [deviceMode, isLandscape]);

  const setDeviceMode = useCallback((mode: DeviceMode) => {
    setDeviceModeState(mode);
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const value = useMemo<DeviceModeContextValue>(
    () => ({
      deviceMode,
      suggestedMode,
      isMobile,
      isLandscape,
      isMobileLandscape,
      setDeviceMode,
      viewportSize,
    }),
    [deviceMode, suggestedMode, isMobile, isLandscape, isMobileLandscape, setDeviceMode, viewportSize]
  );

  return <DeviceModeContext.Provider value={value}>{children}</DeviceModeContext.Provider>;
};

export const useDeviceMode = () => useContext(DeviceModeContext);
