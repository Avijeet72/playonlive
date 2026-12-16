import { useCallback, useEffect, useRef, useState } from "react";

// Visible by default. While `enabled`, hides again `delayMs` after the last poke().
export function useAutoHide(enabled: boolean, delayMs = 3000) {
  const [visible, setVisible] = useState(true);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const enabledRef = useRef(enabled);

  const clear = useCallback(() => {
    if (timer.current !== undefined) {
      clearTimeout(timer.current);
      timer.current = undefined;
    }
  }, []);

  const poke = useCallback(() => {
    setVisible(true);
    clear();
    if (enabledRef.current) {
      timer.current = setTimeout(() => setVisible(false), delayMs);
    }
  }, [clear, delayMs]);

  useEffect(() => {
    enabledRef.current = enabled;
    poke();
    return clear;
  }, [enabled, poke, clear]);

  return { visible, poke };
}
