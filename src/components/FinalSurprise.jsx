import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, RotateCcw } from 'lucide-react';

export default function FinalSurprise({
  profile,
  onReplay,
  onHeartbeatSound,
  reducedMotion,
}) {
  const { finalSurprise } = profile;
  const lines = finalSurprise.lines || [];
  const [visibleCount, setVisibleCount] = useState(1);
  const [showFinale, setShowFinale] = useState(false);

  const effectiveCount = reducedMotion ? lines.length : visibleCount;
  const effectiveFinale = reducedMotion || showFinale;

  useEffect(() => {
    if (reducedMotion) return;

    const timers = [];
    for (let i = 2; i <= lines.length; i += 1) {
      timers.push(
        window.setTimeout(() => {
          setVisibleCount(i);
        }, (i - 1) * 1450)
      );
    }

    timers.push(
      window.setTimeout(() => {
        setShowFinale(true);
        onHeartbeatSound?.();
      }, lines.length * 1450 + 400)
    );

    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [lines.length, reducedMotion, onHeartbeatSound]);

  return (
    <section
      className="chapter-stage"
      aria-label="Final Surprise"
      style={{
        background:
          'radial-gradient(circle at 50% 45%, rgba(255, 126, 182, 0.14) 0%, rgba(23, 12, 41, 0.65) 45%, rgba(8, 6, 17, 0.92) 85%)',
      }}
    >
      <div className="chapter-scroll-inner">
        <div
          className="chapter-container"
          style={{
            maxWidth: 740,
            textAlign: 'center',
            gap: '1.65rem',
          }}
        >
          {/* Central Glowing Pulsing Heart */}
          <motion.div
            animate={
              reducedMotion
                ? {}
                : {
                    scale: [1, 1.14, 1, 1.09, 1],
                  }
            }
            transition={{ duration: 1.9, repeat: Infinity, ease: 'easeInOut' }}
            onClick={onHeartbeatSound}
            style={{
              width: 92,
              height: 92,
              borderRadius: '50%',
              display: 'grid',
              placeItems: 'center',
              background:
                'radial-gradient(circle, rgba(255,126,182,0.32) 0%, rgba(188,167,255,0.12) 70%)',
              border: '1px solid rgba(255, 126, 182, 0.45)',
              boxShadow: '0 0 46px rgba(255, 126, 182, 0.45)',
              cursor: 'pointer',
            }}
            title="Tap to feel heartbeat"
          >
            <Heart size={42} color="#FF7EB6" fill="#FF7EB6" />
          </motion.div>

          {/* Slow Line-by-Line Reveal */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.85rem',
              minHeight: 190,
              justifyContent: 'center',
            }}
          >
            {lines.slice(0, effectiveCount).map((line, idx) => (
              <motion.p
                key={idx}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.85, ease: 'easeOut' }}
                className="font-display"
                style={{
                  fontSize: 'clamp(1.3rem, 3vw, 1.95rem)',
                  color: idx === lines.length - 1 ? '#FFF7FC' : 'var(--muted-rose)',
                  fontStyle: idx % 2 === 0 ? 'normal' : 'italic',
                }}
              >
                {line}
              </motion.p>
            ))}
          </div>

          {/* Final Declaration */}
          <AnimatePresence>
            {effectiveFinale && (
              <motion.div
                initial={{ opacity: 0, scale: 0.94, y: 14 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.75rem',
                  marginTop: '0.5rem',
                }}
              >
                <h1
                  className="font-display shimmer-text"
                  style={{
                    fontSize: 'clamp(2.1rem, 5.5vw, 3.8rem)',
                    fontWeight: 700,
                    lineHeight: 1.1,
                  }}
                >
                  {finalSurprise.finalDeclaration}
                </h1>
                <p
                  style={{
                    fontSize: 'clamp(1rem, 2.2vw, 1.25rem)',
                    color: 'var(--rose-gold)',
                    fontFamily: 'var(--font-display)',
                    fontStyle: 'italic',
                  }}
                >
                  {finalSurprise.finalSubline}
                </p>
                <p
                  className="font-script"
                  style={{
                    fontSize: 'clamp(1.75rem, 3.8vw, 2.4rem)',
                    color: '#FF7EB6',
                    marginTop: '0.3rem',
                  }}
                >
                  {finalSurprise.closingLine}
                </p>

                <p style={{ fontSize: '0.8rem', color: 'var(--subtle-rose)', marginTop: '0.2rem' }}>
                  {profile.secondaryTagline}
                </p>

                <button
                  type="button"
                  className="btn-luxury"
                  onClick={onReplay}
                  style={{ marginTop: '0.9rem' }}
                >
                  <RotateCcw size={16} />
                  <span>{finalSurprise.replayLabel}</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
