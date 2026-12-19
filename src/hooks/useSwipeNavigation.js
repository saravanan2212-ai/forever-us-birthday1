import { useRef, useCallback } from 'react';

export function useSwipeNavigation({ onNext, onPrev, enabled = true, threshold = 55 }) {
  const touchStart = useRef(null);

  const onTouchStart = useCallback(
    (e) => {
      if (!enabled || e.touches.length !== 1) return;
      const t = e.touches[0];
      touchStart.current = { x: t.clientX, y: t.clientY, time: Date.now() };
    },
    [enabled]
  );

  const onTouchEnd = useCallback(
    (e) => {
      if (!enabled || !touchStart.current || e.changedTouches.length !== 1) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - touchStart.current.x;
      const dy = t.clientY - touchStart.current.y;
      const dt = Date.now() - touchStart.current.time;
      touchStart.current = null;

      // Only trigger horizontal chapter swipe when clearly horizontal & quick
      if (dt < 600 && Math.abs(dx) > threshold && Math.abs(dx) > Math.abs(dy) * 1.45) {
        if (dx < 0) onNext?.();
        else onPrev?.();
      }
    },
    [enabled, threshold, onNext, onPrev]
  );

  return { onTouchStart, onTouchEnd };
}
