import { useRef, useCallback } from 'react';

/**
 * Synthesizes gentle romantic chimes & sparkle sounds via Web Audio API.
 * Strictly triggered only by direct user interaction and respects soundEnabled flag.
 */
export function useSoundEffects(soundEnabled) {
  const ctxRef = useRef(null);

  const getContext = useCallback(() => {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctxRef.current) {
      ctxRef.current = new AudioCtx();
    }
    if (ctxRef.current.state === 'suspended') {
      ctxRef.current.resume().catch(() => {});
    }
    return ctxRef.current;
  }, []);

  const playTone = useCallback(
    (freq, startOffset = 0, duration = 0.45, gainPeak = 0.045, type = 'sine') => {
      if (!soundEnabled) return;
      const ctx = getContext();
      if (!ctx) return;

      const now = ctx.currentTime + startOffset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    },
    [soundEnabled, getContext]
  );

  const playEnvelopeReveal = useCallback(() => {
    // Warm rising major-9th arpeggio
    [523.25, 659.25, 783.99, 987.77, 1174.66].forEach((f, idx) => {
      playTone(f, idx * 0.075, 0.75, 0.04, 'sine');
    });
  }, [playTone]);

  const playChime = useCallback(() => {
    playTone(783.99, 0, 0.35, 0.03, 'sine');
    playTone(1046.5, 0.08, 0.42, 0.028, 'triangle');
  }, [playTone]);

  const playCelebration = useCallback(() => {
    [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, idx) => {
      playTone(f, idx * 0.06, 0.85, 0.042, 'triangle');
    });
  }, [playTone]);

  const playHeartbeat = useCallback(() => {
    playTone(110, 0, 0.14, 0.05, 'sine');
    playTone(92, 0.16, 0.18, 0.038, 'sine');
  }, [playTone]);

  return {
    playEnvelopeReveal,
    playChime,
    playCelebration,
    playHeartbeat,
  };
}
