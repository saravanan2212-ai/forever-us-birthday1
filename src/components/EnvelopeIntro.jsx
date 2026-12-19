import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Sparkles } from 'lucide-react';

export default function EnvelopeIntro({
  profile,
  onOpenComplete,
  onPlayRevealSound,
  reducedMotion,
}) {
  const [phase, setPhase] = useState('idle'); // 'idle' | 'opening' | 'zooming'

  const handleOpen = () => {
    if (phase !== 'idle') return;
    onPlayRevealSound?.();
    setPhase('opening');

    const zoomDelay = reducedMotion ? 180 : 1250;
    const finishDelay = reducedMotion ? 380 : 2150;

    window.setTimeout(() => setPhase('zooming'), zoomDelay);
    window.setTimeout(() => onOpenComplete?.(), finishDelay);
  };

  const floatingHearts = [
    { left: '16%', top: '24%', delay: 0, size: 16 },
    { left: '82%', top: '26%', delay: 0.7, size: 14 },
    { left: '20%', top: '72%', delay: 1.3, size: 13 },
    { left: '78%', top: '70%', delay: 0.4, size: 18 },
    { left: '50%', top: '14%', delay: 1.1, size: 12 },
  ];

  return (
    <motion.section
      className="chapter-stage"
      animate={
        phase === 'zooming'
          ? { scale: reducedMotion ? 1 : 1.18, opacity: 0 }
          : { scale: 1, opacity: 1 }
      }
      transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
      style={{
        padding: '2rem 1.25rem',
        perspective: '1200px',
      }}
      aria-label="Secret Envelope Opening"
    >
      {/* Floating tiny glowing hearts */}
      {!reducedMotion &&
        floatingHearts.map((h, i) => (
          <motion.div
            key={i}
            aria-hidden="true"
            initial={{ opacity: 0.25, y: 0 }}
            animate={{
              opacity: [0.2, 0.65, 0.2],
              y: [-8, 10, -8],
              scale: [0.9, 1.12, 0.9],
            }}
            transition={{
              duration: 4.5 + i * 0.4,
              repeat: Infinity,
              delay: h.delay,
              ease: 'easeInOut',
            }}
            style={{
              position: 'absolute',
              left: h.left,
              top: h.top,
              pointerEvents: 'none',
              filter: 'drop-shadow(0 0 10px rgba(255, 126, 182, 0.75))',
            }}
          >
            <Heart size={h.size} color="#FF7EB6" fill="#FF7EB6" />
          </motion.div>
        ))}

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: '1.8rem',
          maxWidth: 560,
          width: '100%',
          position: 'relative',
          zIndex: 2,
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <p className="chapter-eyebrow" style={{ marginBottom: '0.65rem' }}>
            {profile.envelope.eyebrow}
          </p>
          <h1
            className="font-display shimmer-text"
            style={{
              fontSize: 'clamp(2.1rem, 6vw, 3.5rem)',
              fontWeight: 600,
              lineHeight: 1.1,
            }}
          >
            {profile.envelope.title}
          </h1>
        </motion.div>

        {/* Interactive 3D Envelope */}
        <motion.div
          animate={
            phase === 'idle' && !reducedMotion
              ? { y: [0, -10, 0], rotateX: [0, 2.5, 0], rotateY: [-2, 2, -2] }
              : { y: 0, rotateX: 0, rotateY: 0 }
          }
          transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
          onClick={handleOpen}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleOpen();
            }
          }}
          aria-label="Click to open the secret envelope"
          style={{
            position: 'relative',
            width: 'min(330px, 84vw)',
            height: 215,
            cursor: phase === 'idle' ? 'pointer' : 'default',
            transformStyle: 'preserve-3d',
          }}
        >
          {/* Ambient glow behind envelope */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: -16,
              borderRadius: 28,
              background:
                'radial-gradient(circle, rgba(255,126,182,0.34) 0%, rgba(188,167,255,0.16) 55%, transparent 75%)',
              filter: 'blur(18px)',
              zIndex: 0,
            }}
          />

          {/* Letter sliding out on open */}
          <motion.div
            initial={{ y: 12, opacity: 0.9 }}
            animate={
              phase !== 'idle'
                ? { y: -84, opacity: 1, scale: 1.03 }
                : { y: 12, opacity: 0.85, scale: 0.96 }
            }
            transition={{ duration: 0.85, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
            style={{
              position: 'absolute',
              left: '8%',
              right: '8%',
              top: 18,
              height: 155,
              borderRadius: 14,
              background: 'linear-gradient(180deg, #FFF7FC 0%, #F7E8F1 100%)',
              border: '1px solid rgba(217, 165, 165, 0.65)',
              boxShadow: '0 12px 32px rgba(0, 0, 0, 0.45)',
              padding: '1.15rem 1rem',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.35rem',
              color: '#2a1634',
              zIndex: 2,
            }}
          >
            <Heart size={18} color="#FF7EB6" fill="#FF7EB6" />
            <span className="font-script" style={{ fontSize: '1.35rem', color: '#4c1e4a' }}>
              Dearest {profile.recipientShortName},
            </span>
            <span style={{ fontSize: '0.72rem', opacity: 0.72, letterSpacing: '0.06em' }}>
              {profile.birthday} · {profile.relationshipDurationLabel}
            </span>
          </motion.div>

          {/* Envelope Base Body */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: 18,
              background:
                'linear-gradient(145deg, rgba(35, 18, 62, 0.96) 0%, rgba(18, 10, 34, 0.98) 100%)',
              border: '1.5px solid rgba(255, 126, 182, 0.55)',
              boxShadow:
                '0 22px 55px rgba(0, 0, 0, 0.75), 0 0 32px rgba(255, 126, 182, 0.28), inset 0 1px 0 rgba(255,255,255,0.18)',
              overflow: 'hidden',
              zIndex: 3,
            }}
          >
            {/* Diagonal envelope fold lines */}
            <svg
              viewBox="0 0 330 215"
              preserveAspectRatio="none"
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
            >
              <defs>
                <linearGradient id="envEdge" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#FF7EB6" stopOpacity="0.6" />
                  <stop offset="100%" stopColor="#BCA7FF" stopOpacity="0.45" />
                </linearGradient>
              </defs>
              <path
                d="M0 215 L165 104 L330 215 Z"
                fill="rgba(255, 126, 182, 0.06)"
                stroke="url(#envEdge)"
                strokeWidth="1.2"
              />
              <path
                d="M0 0 L165 118 L330 0"
                fill="none"
                stroke="url(#envEdge)"
                strokeWidth="1.1"
                strokeOpacity="0.55"
              />
            </svg>
          </div>

          {/* 3D Animated Top Flap */}
          <motion.div
            initial={{ rotateX: 0 }}
            animate={phase !== 'idle' ? { rotateX: 165 } : { rotateX: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: 120,
              transformOrigin: 'top center',
              transformStyle: 'preserve-3d',
              zIndex: phase !== 'idle' ? 1 : 4,
              pointerEvents: 'none',
            }}
          >
            <svg viewBox="0 0 330 120" preserveAspectRatio="none" style={{ width: '100%', height: '100%' }}>
              <path
                d="M2 2 L328 2 L165 116 Z"
                fill="#1f1137"
                stroke="rgba(255, 126, 182, 0.65)"
                strokeWidth="1.6"
              />
            </svg>
          </motion.div>

          {/* Wax Heart Seal */}
          <motion.div
            animate={
              phase !== 'idle'
                ? { scale: 0, opacity: 0 }
                : { scale: [1, 1.08, 1], opacity: 1 }
            }
            transition={{
              scale: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' },
              opacity: { duration: 0.3 },
            }}
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -32%)',
              width: 52,
              height: 52,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #FF7EB6 0%, #D9A5A5 100%)',
              boxShadow: '0 0 24px rgba(255, 126, 182, 0.7)',
              display: 'grid',
              placeItems: 'center',
              zIndex: 5,
            }}
          >
            <Heart size={22} color="#170C29" fill="#170C29" />
          </motion.div>

          {/* Heart particle burst on click */}
          <AnimatePresence>
            {phase !== 'idle' &&
              !reducedMotion &&
              Array.from({ length: 12 }).map((_, idx) => {
                const angle = (idx / 12) * Math.PI * 2;
                const dist = 95 + (idx % 3) * 32;
                return (
                  <motion.div
                    key={idx}
                    initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
                    animate={{
                      x: Math.cos(angle) * dist,
                      y: Math.sin(angle) * dist - 20,
                      scale: 1.15,
                      opacity: 0,
                    }}
                    transition={{ duration: 1.05, ease: 'easeOut' }}
                    style={{
                      position: 'absolute',
                      left: '50%',
                      top: '45%',
                      zIndex: 6,
                      pointerEvents: 'none',
                    }}
                  >
                    <Heart size={15} color={idx % 2 === 0 ? '#FF7EB6' : '#BCA7FF'} fill="#FF7EB6" />
                  </motion.div>
                );
              })}
          </AnimatePresence>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}
        >
          <button
            type="button"
            className="btn-luxury"
            onClick={handleOpen}
            disabled={phase !== 'idle'}
          >
            <Sparkles size={17} color="#FF7EB6" />
            <span>{profile.envelope.cta}</span>
          </button>
          <p style={{ fontSize: '0.78rem', color: 'var(--subtle-rose)', maxWidth: 380 }}>
            {profile.mainTagline}
          </p>
        </motion.div>
      </div>
    </motion.section>
  );
}
