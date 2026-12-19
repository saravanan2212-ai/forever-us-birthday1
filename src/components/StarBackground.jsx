import { useEffect, useRef } from 'react';

export default function StarBackground({
  reducedMotion = false,
  moodTint = null,
  intensity = 1,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const isLowPower = width < 768;
    const starCount = Math.floor((isLowPower ? 58 : 115) * intensity);
    const heartCount = isLowPower ? 7 : 14;

    const stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.65 + 0.35,
      alpha: Math.random() * 0.65 + 0.2,
      speed: Math.random() * 0.015 + 0.005,
      phase: Math.random() * Math.PI * 2,
      tint: Math.random() > 0.72 ? '#FF7EB6' : Math.random() > 0.45 ? '#BCA7FF' : '#FFF7FC',
    }));

    const hearts = Array.from({ length: heartCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 7 + 5,
      vy: -(Math.random() * 0.28 + 0.14),
      vx: (Math.random() - 0.5) * 0.22,
      alpha: Math.random() * 0.22 + 0.08,
      phase: Math.random() * Math.PI * 2,
    }));

    const drawHeart = (x, y, size, alpha) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#FF7EB6';
      ctx.beginPath();
      const s = size * 0.55;
      ctx.moveTo(0, s * 0.35);
      ctx.bezierCurveTo(s * 0.6, -s * 0.4, s * 1.35, s * 0.25, 0, s * 1.25);
      ctx.bezierCurveTo(-s * 1.35, s * 0.25, -s * 0.6, -s * 0.4, 0, s * 0.35);
      ctx.fill();
      ctx.restore();
    };

    const drawFrame = (time) => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < stars.length; i += 1) {
        const st = stars[i];
        const twinkle = reducedMotion
          ? st.alpha
          : st.alpha * (0.55 + 0.45 * Math.sin(time * st.speed * 0.06 + st.phase));
        ctx.globalAlpha = twinkle;
        ctx.fillStyle = st.tint;
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reducedMotion) {
        for (let i = 0; i < hearts.length; i += 1) {
          const h = hearts[i];
          h.y += h.vy;
          h.x += h.vx + Math.sin(time * 0.0008 + h.phase) * 0.14;
          if (h.y < -20) {
            h.y = height + 20;
            h.x = Math.random() * width;
          }
          if (h.x < -20) h.x = width + 20;
          if (h.x > width + 20) h.x = -20;
          drawHeart(h.x, h.y, h.size, h.alpha);
        }
      }
      ctx.globalAlpha = 1;
    };

    let last = 0;
    const loop = (t) => {
      if (document.hidden) {
        rafId = requestAnimationFrame(loop);
        return;
      }
      if (t - last > 30) {
        last = t;
        drawFrame(t);
      }
      if (!reducedMotion) {
        rafId = requestAnimationFrame(loop);
      }
    };

    drawFrame(0);
    if (!reducedMotion) {
      rafId = requestAnimationFrame(loop);
    }

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      if (reducedMotion) drawFrame(0);
    };

    window.addEventListener('resize', handleResize);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, [reducedMotion, intensity]);

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 'var(--z-bg)',
        pointerEvents: 'none',
        background: moodTint
          ? `radial-gradient(circle at 50% 40%, ${moodTint}, transparent 65%), var(--grad-ambient)`
          : 'var(--grad-ambient)',
        transition: 'background 0.8s ease',
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          width: '100%',
          height: '100%',
          display: 'block',
        }}
      />
    </div>
  );
}
