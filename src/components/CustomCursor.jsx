import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function CustomCursor({ reducedMotion }) {
  const [finePointer, setFinePointer] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  });
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [bursts, setBursts] = useState([]);

  const enabled = !reducedMotion && finePointer;

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const onMq = (e) => setFinePointer(e.matches);
    mq.addEventListener('change', onMq);

    if (!enabled) {
      return () => mq.removeEventListener('change', onMq);
    }

    const handleMove = (e) => {
      setPos({ x: e.clientX, y: e.clientY });
    };

    const handleClick = (e) => {
      const id = Date.now() + Math.random();
      setBursts((prev) => [...prev.slice(-6), { id, x: e.clientX, y: e.clientY }]);
      window.setTimeout(() => {
        setBursts((prev) => prev.filter((b) => b.id !== id));
      }, 750);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerdown', handleClick, { passive: true });
    return () => {
      mq.removeEventListener('change', onMq);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerdown', handleClick);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 'var(--z-cursor)',
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
    >
      {/* Soft glowing aura follower */}
      <div
        style={{
          position: 'fixed',
          left: pos.x,
          top: pos.y,
          width: 28,
          height: 28,
          borderRadius: '50%',
          border: '1px solid rgba(255, 126, 182, 0.55)',
          background: 'radial-gradient(circle, rgba(255,126,182,0.2) 0%, transparent 70%)',
          transform: 'translate(-50%, -50%)',
          transition: 'transform 0.08s ease-out',
          boxShadow: '0 0 18px rgba(255, 126, 182, 0.35)',
        }}
      />

      {/* Special heart-click interaction */}
      <AnimatePresence>
        {bursts.map((b) => (
          <motion.div
            key={b.id}
            initial={{ opacity: 0.95, scale: 0.4, y: 0 }}
            animate={{ opacity: 0, scale: 1.5, y: -34 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            style={{
              position: 'fixed',
              left: b.x - 10,
              top: b.y - 10,
              color: '#FF7EB6',
              fontSize: '18px',
              textShadow: '0 0 12px rgba(255, 126, 182, 0.8)',
            }}
          >
            ♥
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
