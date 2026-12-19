import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Wind, RotateCcw, Sparkles, ArrowRight } from 'lucide-react';
import BirthdayCake from './BirthdayCake';

function FireworksAndConfettiCanvas({ active, reducedMotion }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!active || reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const colors = ['#FF7EB6', '#D9A5A5', '#BCA7FF', '#FFF7FC', '#FFD166'];
    const confetti = Array.from({ length: 90 }, () => ({
      x: Math.random() * width,
      y: -Math.random() * height * 0.5,
      w: Math.random() * 8 + 4,
      h: Math.random() * 5 + 3,
      vx: (Math.random() - 0.5) * 2.4,
      vy: Math.random() * 2.6 + 1.8,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.14,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));

    const sparks = [];
    const spawnBurst = (bx, by) => {
      const col = colors[Math.floor(Math.random() * colors.length)];
      for (let i = 0; i < 38; i += 1) {
        const a = (i / 38) * Math.PI * 2;
        const speed = Math.random() * 4.5 + 1.5;
        sparks.push({
          x: bx,
          y: by,
          vx: Math.cos(a) * speed,
          vy: Math.sin(a) * speed,
          alpha: 1,
          color: col,
          r: Math.random() * 2.3 + 1.1,
        });
      }
    };

    // Initial celebratory firework bursts
    spawnBurst(width * 0.28, height * 0.26);
    spawnBurst(width * 0.72, height * 0.24);
    const burstInterval = window.setInterval(() => {
      spawnBurst(width * (0.2 + Math.random() * 0.6), height * (0.16 + Math.random() * 0.3));
    }, 1350);

    let rafId = 0;
    const draw = () => {
      rafId = requestAnimationFrame(draw);
      if (document.hidden) return;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < confetti.length; i += 1) {
        const c = confetti[i];
        c.x += c.vx;
        c.y += c.vy;
        c.rot += c.vRot;
        if (c.y > height + 20) {
          c.y = -15;
          c.x = Math.random() * width;
        }
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.fillStyle = c.color;
        ctx.globalAlpha = 0.88;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
      }

      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.045;
        s.alpha -= 0.016;
        if (s.alpha <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = s.alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    draw();

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearInterval(burstInterval);
      window.removeEventListener('resize', onResize);
    };
  }, [active, reducedMotion]);

  if (!active || reducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 'var(--z-particles)',
        pointerEvents: 'none',
      }}
    />
  );
}

export default function BirthdayCelebration({
  profile,
  onCelebrationSound,
  onNext,
  reducedMotion,
}) {
  const { celebration } = profile;
  const [candlesLit, setCandlesLit] = useState(true);
  const [wishRevealed, setWishRevealed] = useState(false);

  const handleBlowCandles = () => {
    setCandlesLit(false);
    setWishRevealed(true);
    onCelebrationSound?.();
  };

  const handleRelight = () => {
    setCandlesLit(true);
    setWishRevealed(false);
  };

  return (
    <section className="chapter-stage" aria-label="Birthday Celebration">
      <FireworksAndConfettiCanvas active={wishRevealed} reducedMotion={reducedMotion} />

      <div className="chapter-scroll-inner">
        <div className="chapter-container" style={{ gap: '1.1rem', textAlign: 'center' }}>
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <p className="chapter-eyebrow">Experience 08 · December 22 Celebration</p>
            <h2
              className="font-display"
              style={{
                fontSize: 'clamp(1.65rem, 4vw, 2.7rem)',
                letterSpacing: '0.16em',
                color: 'var(--rose-gold)',
                fontWeight: 600,
              }}
            >
              {celebration.headlineTop}
            </h2>
            <h1
              className="font-display shimmer-text"
              style={{
                fontSize: 'clamp(2.25rem, 6vw, 4.1rem)',
                fontWeight: 700,
                lineHeight: 1.08,
                marginTop: '0.25rem',
              }}
            >
              {celebration.headlineName}
            </h1>
            <p className="chapter-subtitle" style={{ marginInline: 'auto' }}>
              {celebration.subtext}
            </p>
          </motion.div>

          {/* 3D Interactive Birthday Cake */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <BirthdayCake candlesLit={candlesLit} reducedMotion={reducedMotion} />
            <span style={{ fontSize: '0.72rem', color: 'var(--subtle-rose)' }}>
              Drag the cake gently to admire it in 3D
            </span>
          </div>

          {/* Interactive Candle Controls */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.8rem', justifyContent: 'center' }}>
            {candlesLit ? (
              <button type="button" className="btn-luxury" onClick={handleBlowCandles}>
                <Wind size={17} color="#FF7EB6" />
                <span>{celebration.blowButtonLabel}</span>
              </button>
            ) : (
              <>
                <button type="button" className="btn-ghost" onClick={handleRelight}>
                  <RotateCcw size={15} />
                  <span>{celebration.relightButtonLabel}</span>
                </button>
                <button type="button" className="btn-luxury" onClick={onNext}>
                  <Sparkles size={16} color="#FF7EB6" />
                  <span>See Our Future Dreams</span>
                  <ArrowRight size={16} />
                </button>
              </>
            )}
          </div>

          {/* Revealed Birthday Wish Card */}
          <AnimatePresence>
            {wishRevealed && (
              <motion.div
                initial={{ opacity: 0, y: 18, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="glass-panel"
                style={{
                  maxWidth: 660,
                  borderRadius: 'var(--radius-lg)',
                  padding: '1.6rem clamp(1.2rem, 3.5vw, 2.2rem)',
                  marginTop: '0.35rem',
                  boxShadow: '0 24px 60px rgba(0,0,0,0.7), 0 0 42px rgba(255, 126, 182, 0.25)',
                }}
              >
                <h3
                  className="font-script text-gradient-romantic"
                  style={{ fontSize: 'clamp(1.9rem, 4vw, 2.6rem)', marginBottom: '0.5rem' }}
                >
                  {celebration.wishPrompt}
                </h3>
                <p
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '1.2rem',
                    lineHeight: 1.7,
                    color: 'var(--soft-white)',
                  }}
                >
                  {celebration.afterWishMessage}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
