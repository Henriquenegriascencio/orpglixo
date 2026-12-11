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
  setDeviceMode: (mode: DeviceMode) => void;
  viewportSize: { width: number; height: number };
}

const DeviceModeContext = createContext<DeviceModeContextValue>({
  deviceMode: 'pc',
  suggestedMode: 'pc',
  isMobile: false,
  setDeviceMode: () => {},
  viewportSize: { width: 1280, height: 720 },
});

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

  const [viewportSize, setViewportSize] = useState<{ width: number; height: number }>(() => {
    if (typeof window === 'undefined') return { width: 1280, height: 720 };
    return { width: window.innerWidth, height: window.innerHeight };
  });

  useEffect(() => {
    const handleResize = () => {
      setViewportSize({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.deviceMode = deviceMode;
    }
  }, [deviceMode]);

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
      isMobile: deviceMode === 'mobile',
      setDeviceMode,
      viewportSize,
    }),
    [deviceMode, suggestedMode, setDeviceMode, viewportSize]
  );

  return <DeviceModeContext.Provider value={value}>{children}</DeviceModeContext.Provider>;
};

export const useDeviceMode = () => useContext(DeviceModeContext);
