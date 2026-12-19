import { useState, useEffect } from 'react';
import { useLocalStorage } from './useLocalStorage';

export function useReducedMotionPref() {
  const [userPref, setUserPref] = useLocalStorage('forever_us_reduced_motion', false);
  const [systemPref, setSystemPref] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (e) => setSystemPref(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return {
    reducedMotion: userPref || systemPref,
    userReducedMotion: userPref,
    setUserReducedMotion: setUserPref,
  };
}
