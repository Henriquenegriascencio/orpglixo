// Global Gamepad (Xbox, PlayStation, Switch, generic USB/BT) and Smart TV Remote input bridge
// Dispatches normalized synthetic KeyboardEvents onto window so every game screen works seamlessly.

const TV_KEY_MAP: Record<string, { key: string; code: string; allowOnInput?: boolean }> = {
  // Confirm / OK / Select
  Select: { key: 'Enter', code: 'Enter', allowOnInput: false },
  MediaSelect: { key: 'Enter', code: 'Enter', allowOnInput: false },
  Accept: { key: 'Enter', code: 'Enter', allowOnInput: false },
  DPadCenter: { key: 'Enter', code: 'Enter', allowOnInput: false },
  NumpadEnter: { key: 'Enter', code: 'Enter', allowOnInput: false },
  ColorF1Green: { key: 'Enter', code: 'Enter', allowOnInput: false },

  // Back / Return / Cancel
  Back: { key: 'Escape', code: 'Escape', allowOnInput: true },
  GoBack: { key: 'Escape', code: 'Escape', allowOnInput: true },
  BrowserBack: { key: 'Escape', code: 'Escape', allowOnInput: true },
  XF86Back: { key: 'Escape', code: 'Escape', allowOnInput: true },
  Exit: { key: 'Escape', code: 'Escape', allowOnInput: true },
  Stop: { key: 'Escape', code: 'Escape', allowOnInput: false },
  MediaStop: { key: 'Escape', code: 'Escape', allowOnInput: false },
  ColorF0Red: { key: 'Escape', code: 'Escape', allowOnInput: false },
  Backspace: { key: 'Escape', code: 'Escape', allowOnInput: false },

  // Directional aliases used by some Smart TV browsers
  Up: { key: 'ArrowUp', code: 'ArrowUp', allowOnInput: false },
  Down: { key: 'ArrowDown', code: 'ArrowDown', allowOnInput: false },
  Left: { key: 'ArrowLeft', code: 'ArrowLeft', allowOnInput: false },
  Right: { key: 'ArrowRight', code: 'ArrowRight', allowOnInput: false },
  DPadUp: { key: 'ArrowUp', code: 'ArrowUp', allowOnInput: false },
  DPadDown: { key: 'ArrowDown', code: 'ArrowDown', allowOnInput: false },
  DPadLeft: { key: 'ArrowLeft', code: 'ArrowLeft', allowOnInput: false },
  DPadRight: { key: 'ArrowRight', code: 'ArrowRight', allowOnInput: false },

  // Menu / Pause
  Menu: { key: 'm', code: 'KeyM', allowOnInput: false },
  ContextMenu: { key: 'm', code: 'KeyM', allowOnInput: false },
  MediaPlayPause: { key: 'm', code: 'KeyM', allowOnInput: false },
  Play: { key: 'm', code: 'KeyM', allowOnInput: false },
  Pause: { key: 'm', code: 'KeyM', allowOnInput: false },
  ColorF3Blue: { key: 'm', code: 'KeyM', allowOnInput: false },

  // Speed toggle / secondary action
  ColorF2Yellow: { key: 'z', code: 'KeyZ', allowOnInput: false },
  Info: { key: 'Tab', code: 'Tab', allowOnInput: false },

  // Channel / Media seek -> quick horizontal nav / tab
  ChannelUp: { key: 'ArrowUp', code: 'ArrowUp', allowOnInput: false },
  ChannelDown: { key: 'ArrowDown', code: 'ArrowDown', allowOnInput: false },
  MediaRewind: { key: 'ArrowLeft', code: 'ArrowLeft', allowOnInput: false },
  MediaTrackPrevious: { key: 'ArrowLeft', code: 'ArrowLeft', allowOnInput: false },
  MediaFastForward: { key: 'ArrowRight', code: 'ArrowRight', allowOnInput: false },
  MediaTrackNext: { key: 'ArrowRight', code: 'ArrowRight', allowOnInput: false },
};

const TV_KEYCODE_MAP: Record<number, { key: string; code: string; allowOnInput?: boolean }> = {
  // Android TV / Google TV / Fire TV / Apple TV
  23: { key: 'Enter', code: 'Enter', allowOnInput: false }, // DPAD_CENTER
  4: { key: 'Escape', code: 'Escape', allowOnInput: true }, // Android Back
  // LG webOS & Samsung Tizen
  461: { key: 'Escape', code: 'Escape', allowOnInput: true }, // webOS Back
  10009: { key: 'Escape', code: 'Escape', allowOnInput: true }, // Tizen Return
  10252: { key: 'm', code: 'KeyM', allowOnInput: false }, // Tizen MediaPlayPause
  // TV Color Buttons
  403: { key: 'Escape', code: 'Escape', allowOnInput: false }, // Red
  404: { key: 'Enter', code: 'Enter', allowOnInput: false }, // Green
  405: { key: 'z', code: 'KeyZ', allowOnInput: false }, // Yellow
  406: { key: 'm', code: 'KeyM', allowOnInput: false }, // Blue
  // Media & Channels
  415: { key: 'm', code: 'KeyM', allowOnInput: false }, // Play
  19: { key: 'm', code: 'KeyM', allowOnInput: false }, // Pause
  413: { key: 'Escape', code: 'Escape', allowOnInput: false }, // Stop
  412: { key: 'ArrowLeft', code: 'ArrowLeft', allowOnInput: false }, // Rewind
  417: { key: 'ArrowRight', code: 'ArrowRight', allowOnInput: false }, // FastForward
  427: { key: 'ArrowUp', code: 'ArrowUp', allowOnInput: false }, // ChannelUp
  428: { key: 'ArrowDown', code: 'ArrowDown', allowOnInput: false }, // ChannelDown
};

const DIRECTION_KEYS = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
const FOCUS_CLASS = 'gamepad-tv-focus';

const isTypingTarget = (target: EventTarget | null): boolean => {
  if (!target || !(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
};

const isElementVisible = (el: HTMLElement): boolean => {
  if (el.offsetParent === null && getComputedStyle(el).position !== 'fixed') return false;
  const style = getComputedStyle(el);
  if (style.visibility === 'hidden' || style.display === 'none' || parseFloat(style.opacity) === 0) return false;
  const rect = el.getBoundingClientRect();
  return rect.width > 4 && rect.height > 4;
};

const getInteractiveElements = (): HTMLElement[] => {
  // Prefer elements inside the topmost visible fixed overlay/modal if one exists
  const all = Array.from(
    document.querySelectorAll<HTMLElement>(
      'button:not([disabled]), [role="button"]:not([aria-disabled="true"]), a[href], [tabindex="0"]'
    )
  ).filter(isElementVisible);

  if (all.length === 0) return [];

  // Scope focus to the highest z-index fixed dialog/modal overlay when present
  const fixedOverlays = Array.from(document.querySelectorAll<HTMLElement>('div.fixed, section.fixed, aside.fixed'))
    .filter(el => {
      const style = getComputedStyle(el);
      if (style.visibility === 'hidden' || style.display === 'none' || style.pointerEvents === 'none') return false;
      const rect = el.getBoundingClientRect();
      if (rect.width < 160 || rect.height < 100) return false;
      return el.querySelector('button:not([disabled]), [role="button"], a[href]') !== null;
    })
    .sort((a, b) => {
      const za = parseInt(getComputedStyle(a).zIndex || '0', 10) || 0;
      const zb = parseInt(getComputedStyle(b).zIndex || '0', 10) || 0;
      return zb - za;
    });

  if (fixedOverlays.length > 0) {
    const topOverlay = fixedOverlays[0];
    const inside = all.filter(el => topOverlay.contains(el));
    if (inside.length > 0) return inside;
  }

  return all;
};

export interface GamepadTvControllerOptions {
  onFirstInput?: () => void;
}

export function initGamepadAndTvInput(options: GamepadTvControllerOptions = {}): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {};
  }

  const syntheticEvents = new WeakSet<Event>();
  const activeHeldKeys = new Set<string>();
  const buttonPressed = new Map<string, boolean>();
  const repeatTimers = new Map<string, { nextAt: number }>();

  let rafId = 0;
  let lastFocusedEl: HTMLElement | null = null;
  let navModeActive = false;
  let firstInputFired = false;

  const fireFirstInput = () => {
    if (firstInputFired) return;
    firstInputFired = true;
    try {
      options.onFirstInput?.();
    } catch {}
  };

  const clearFocusRing = () => {
    if (lastFocusedEl) {
      lastFocusedEl.classList.remove(FOCUS_CLASS);
      lastFocusedEl = null;
    }
    navModeActive = false;
  };

  const applyFocusRing = (el: HTMLElement) => {
    if (lastFocusedEl && lastFocusedEl !== el) {
      lastFocusedEl.classList.remove(FOCUS_CLASS);
    }
    lastFocusedEl = el;
    navModeActive = true;
    el.classList.add(FOCUS_CLASS);
    try {
      el.focus({ preventScroll: true });
    } catch {
      try {
        el.focus();
      } catch {}
    }
    try {
      el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
    } catch {}
  };

  const moveSpatialFocus = (dirKey: string) => {
    const items = getInteractiveElements();
    if (items.length === 0) return;

    const current =
      (lastFocusedEl && items.includes(lastFocusedEl) && lastFocusedEl) ||
      (document.activeElement instanceof HTMLElement && items.includes(document.activeElement)
        ? document.activeElement
        : null);

    if (!current) {
      applyFocusRing(items[0]);
      return;
    }

    const curRect = current.getBoundingClientRect();
    const cx = curRect.left + curRect.width / 2;
    const cy = curRect.top + curRect.height / 2;

    let bestEl: HTMLElement | null = null;
    let bestScore = Infinity;

    for (const candidate of items) {
      if (candidate === current) continue;
      const r = candidate.getBoundingClientRect();
      const tx = r.left + r.width / 2;
      const ty = r.top + r.height / 2;
      const dx = tx - cx;
      const dy = ty - cy;

      let primary = 0;
      let ortho = 0;
      if (dirKey === 'ArrowRight') {
        if (dx <= 6) continue;
        primary = dx;
        ortho = Math.abs(dy);
      } else if (dirKey === 'ArrowLeft') {
        if (dx >= -6) continue;
        primary = -dx;
        ortho = Math.abs(dy);
      } else if (dirKey === 'ArrowDown') {
        if (dy <= 6) continue;
        primary = dy;
        ortho = Math.abs(dx);
      } else if (dirKey === 'ArrowUp') {
        if (dy >= -6) continue;
        primary = -dy;
        ortho = Math.abs(dx);
      }

      const score = primary + ortho * 2.4;
      if (score < bestScore) {
        bestScore = score;
        bestEl = candidate;
      }
    }

    if (bestEl) {
      applyFocusRing(bestEl);
    } else if (items.length > 1) {
      // Wrap around gently for TV remote usability
      const idx = items.indexOf(current);
      const nextIdx =
        dirKey === 'ArrowDown' || dirKey === 'ArrowRight'
          ? (idx + 1) % items.length
          : (idx - 1 + items.length) % items.length;
      applyFocusRing(items[nextIdx]);
    }
  };

  const dispatchSyntheticKey = (type: 'keydown' | 'keyup', key: string, code: string, repeat = false): boolean => {
    const evt = new KeyboardEvent(type, {
      key,
      code,
      bubbles: true,
      cancelable: true,
      repeat,
    });
    syntheticEvents.add(evt);
    const notCancelled = window.dispatchEvent(evt);
    return !notCancelled; // true if a game listener called preventDefault()
  };

  const handlePress = (key: string, code: string, repeat = false) => {
    fireFirstInput();
    const handledByGame = dispatchSyntheticKey('keydown', key, code, repeat);

    if (!handledByGame) {
      if (DIRECTION_KEYS.has(key)) {
        moveSpatialFocus(key);
      } else if (key === 'Enter' && navModeActive && lastFocusedEl && document.body.contains(lastFocusedEl)) {
        lastFocusedEl.click();
      }
    }
  };

  const handleRelease = (key: string, code: string) => {
    dispatchSyntheticKey('keyup', key, code, false);
  };

  const setVirtualKey = (id: string, isDown: boolean, key: string, code: string, now: number, repeatable: boolean) => {
    const wasDown = buttonPressed.get(id) || false;
    if (isDown && !wasDown) {
      buttonPressed.set(id, true);
      activeHeldKeys.add(id);
      handlePress(key, code, false);
      if (repeatable) {
        repeatTimers.set(id, { nextAt: now + 260 });
      }
    } else if (isDown && wasDown && repeatable) {
      const rt = repeatTimers.get(id);
      if (rt && now >= rt.nextAt) {
        rt.nextAt = now + 115;
        handlePress(key, code, true);
      }
    } else if (!isDown && wasDown) {
      buttonPressed.set(id, false);
      activeHeldKeys.delete(id);
      repeatTimers.delete(id);
      handleRelease(key, code);
    }
  };

  const pollGamepads = (now: number) => {
    const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
    let up = false;
    let down = false;
    let left = false;
    let right = false;
    let confirm = false;
    let cancel = false;
    let speed = false;
    let menu = false;
    let start = false;
    let select = false;
    let lb = false;
    let rb = false;

    const deadzone = 0.38;

    for (let i = 0; i < gamepads.length; i++) {
      const gp = gamepads[i];
      if (!gp || !gp.connected) continue;

      const ax = gp.axes[0] || 0;
      const ay = gp.axes[1] || 0;
      const rx = gp.axes[2] || 0;
      const ry = gp.axes[3] || 0;

      if (gp.buttons[12]?.pressed || ay < -deadzone || ry < -0.65) up = true;
      if (gp.buttons[13]?.pressed || ay > deadzone || ry > 0.65) down = true;
      if (gp.buttons[14]?.pressed || ax < -deadzone || rx < -0.65) left = true;
      if (gp.buttons[15]?.pressed || ax > deadzone || rx > 0.65) right = true;

      if (gp.buttons[0]?.pressed) confirm = true; // A / Cross / B-Switch
      if (gp.buttons[1]?.pressed) cancel = true; // B / Circle / A-Switch
      if (gp.buttons[2]?.pressed) speed = true; // X / Square
      if (gp.buttons[3]?.pressed) menu = true; // Y / Triangle
      if (gp.buttons[4]?.pressed) lb = true; // LB / L1
      if (gp.buttons[5]?.pressed) rb = true; // RB / R1
      if (gp.buttons[8]?.pressed) select = true; // Select / Back / Share
      if (gp.buttons[9]?.pressed) start = true; // Start / Options
    }

    setVirtualKey('gp_up', up, 'ArrowUp', 'ArrowUp', now, true);
    setVirtualKey('gp_down', down, 'ArrowDown', 'ArrowDown', now, true);
    setVirtualKey('gp_left', left, 'ArrowLeft', 'ArrowLeft', now, true);
    setVirtualKey('gp_right', right, 'ArrowRight', 'ArrowRight', now, true);

    setVirtualKey('gp_confirm', confirm, 'Enter', 'Enter', now, false);
    setVirtualKey('gp_cancel', cancel, 'Escape', 'Escape', now, false);
    setVirtualKey('gp_speed', speed, 'z', 'KeyZ', now, false);
    setVirtualKey('gp_menu', menu, 'm', 'KeyM', now, false);
    setVirtualKey('gp_select', select, 'Tab', 'Tab', now, false);
    setVirtualKey('gp_start', start, 'm', 'KeyM', now, false);
    setVirtualKey('gp_lb', lb, 'ArrowLeft', 'ArrowLeft', now, true);
    setVirtualKey('gp_rb', rb, 'ArrowRight', 'ArrowRight', now, true);

    rafId = requestAnimationFrame(pollGamepads);
  };

  // TV Remote / exotic keyboard key normalization
  const handleNativeKeyDown = (e: KeyboardEvent) => {
    if (syntheticEvents.has(e)) return;
    fireFirstInput();

    const mapped = TV_KEY_MAP[e.key] || TV_KEYCODE_MAP[e.keyCode];
    if (mapped) {
      if (!mapped.allowOnInput && isTypingTarget(e.target)) return;
      e.preventDefault();
      e.stopPropagation();
      const handledByGame = dispatchSyntheticKey('keydown', mapped.key, mapped.code, e.repeat);
      if (!handledByGame) {
        if (DIRECTION_KEYS.has(mapped.key)) {
          moveSpatialFocus(mapped.key);
        } else if (mapped.key === 'Enter' && navModeActive && lastFocusedEl && document.body.contains(lastFocusedEl)) {
          lastFocusedEl.click();
        }
      }
      return;
    }

    // Standard Arrow/Enter keys from TV remotes that report normal key names
    if (DIRECTION_KEYS.has(e.key) && !isTypingTarget(e.target)) {
      queueMicrotask(() => {
        if (!e.defaultPrevented && (document.activeElement === document.body || navModeActive)) {
          // Only trigger spatial navigation when no game screen intercepted arrows
          moveSpatialFocus(e.key);
        }
      });
    }
  };

  const handleNativeKeyUp = (e: KeyboardEvent) => {
    if (syntheticEvents.has(e)) return;
    const mapped = TV_KEY_MAP[e.key] || TV_KEYCODE_MAP[e.keyCode];
    if (mapped) {
      if (!mapped.allowOnInput && isTypingTarget(e.target)) return;
      e.preventDefault();
      e.stopPropagation();
      dispatchSyntheticKey('keyup', mapped.key, mapped.code, false);
    }
  };

  const handlePointer = () => {
    clearFocusRing();
  };

  const handleBlur = () => {
    activeHeldKeys.forEach(id => {
      if (id.includes('up')) handleRelease('ArrowUp', 'ArrowUp');
      else if (id.includes('down')) handleRelease('ArrowDown', 'ArrowDown');
      else if (id.includes('left') || id === 'gp_lb') handleRelease('ArrowLeft', 'ArrowLeft');
      else if (id.includes('right') || id === 'gp_rb') handleRelease('ArrowRight', 'ArrowRight');
    });
    activeHeldKeys.clear();
    buttonPressed.clear();
    repeatTimers.clear();
  };

  const onGamepadConnected = () => {
    fireFirstInput();
  };

  window.addEventListener('keydown', handleNativeKeyDown, { capture: true });
  window.addEventListener('keyup', handleNativeKeyUp, { capture: true });
  window.addEventListener('pointerdown', handlePointer, { passive: true });
  window.addEventListener('blur', handleBlur);
  window.addEventListener('gamepadconnected', onGamepadConnected);
  rafId = requestAnimationFrame(pollGamepads);

  return () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener('keydown', handleNativeKeyDown, { capture: true });
    window.removeEventListener('keyup', handleNativeKeyUp, { capture: true });
    window.removeEventListener('pointerdown', handlePointer);
    window.removeEventListener('blur', handleBlur);
    window.removeEventListener('gamepadconnected', onGamepadConnected);
    clearFocusRing();
  };
}
