import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { Heart, ArrowRight, Feather } from 'lucide-react';

export default function LoveLetter({ profile, onNext, reducedMotion }) {
  const { loveLetter } = profile;
  const [revealAll, setRevealAll] = useState(reducedMotion);
  const letterRef = useRef(null);

  useEffect(() => {
    if (reducedMotion || revealAll || !letterRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.letter-line-reveal',
        { opacity: 0, y: 14, filter: 'blur(4px)' },
        {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          duration: 0.85,
          stagger: 0.35,
          ease: 'power2.out',
        }
      );
      gsap.fromTo(
        '.letter-signature-reveal',
        { opacity: 0, scale: 0.92, y: 10 },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.9,
          delay: 0.35 * (loveLetter.paragraphs.length + 1),
          ease: 'power2.out',
        }
      );
    }, letterRef);

    return () => ctx.revert();
  }, [reducedMotion, revealAll, loveLetter.paragraphs.length]);

  const petals = reducedMotion
    ? []
    : Array.from({ length: 8 }, (_, i) => ({
        left: `${10 + i * 11}%`,
        delay: `${i * 0.9}s`,
        duration: `${7 + (i % 4) * 1.4}s`,
      }));

  return (
    <section className="chapter-stage" aria-label="Personal Love Letter">
      {/* Subtle Falling Rose Petals */}
      <div
        aria-hidden="true"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}
      >
        {petals.map((p, idx) => (
          <div
            key={idx}
            style={{
              position: 'absolute',
              top: -20,
              left: p.left,
              width: 14,
              height: 18,
              borderRadius: '70% 30% 70% 30%',
              background:
                idx % 2 === 0
                  ? 'linear-gradient(135deg, rgba(255,126,182,0.55), rgba(217,165,165,0.35))'
                  : 'linear-gradient(135deg, rgba(217,165,165,0.45), rgba(188,167,255,0.3))',
              animation: `petalFall ${p.duration} linear ${p.delay} infinite`,
            }}
          />
        ))}
      </div>

      <div className="chapter-scroll-inner" ref={letterRef}>
        <div className="chapter-container" style={{ maxWidth: 820 }}>
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            style={{ marginBottom: '1.6rem', textAlign: 'center' }}
          >
            <p className="chapter-eyebrow">Experience 02 · A Letter From My Heart</p>
            <h2 className="chapter-heading">{loveLetter.heading}</h2>
          </motion.div>

          {/* Luxury Textured Paper Letter */}
          <motion.article
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="paper-sheet"
            style={{
              width: '100%',
              borderRadius: 'var(--radius-lg)',
              padding: 'clamp(1.6rem, 4vw, 3rem) clamp(1.35rem, 4.5vw, 3.2rem)',
              position: 'relative',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '1.3rem',
                position: 'relative',
                zIndex: 1,
              }}
            >
              <span
                className="font-script"
                style={{
                  fontSize: 'clamp(1.55rem, 3.2vw, 2.15rem)',
                  color: '#5b1e49',
                  fontWeight: 600,
                }}
              >
                {loveLetter.salutation}
              </span>

              {!revealAll && !reducedMotion && (
                <button
                  type="button"
                  onClick={() => setRevealAll(true)}
                  style={{
                    border: '1px solid rgba(91, 30, 73, 0.25)',
                    background: 'rgba(255, 126, 182, 0.14)',
                    color: '#5b1e49',
                    fontSize: '0.72rem',
                    padding: '0.32rem 0.75rem',
                    borderRadius: 999,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                  }}
                >
                  <Feather size={12} />
                  Show full letter
                </button>
              )}
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '1.05rem',
                position: 'relative',
                zIndex: 1,
              }}
            >
              {loveLetter.paragraphs.map((para, idx) => (
                <p
                  key={idx}
                  className={revealAll ? '' : 'letter-line-reveal'}
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 'clamp(1.12rem, 2.2vw, 1.32rem)',
                    lineHeight: 1.72,
                    color: '#2b1834',
                    fontWeight: 500,
                  }}
                >
                  {para}
                </p>
              ))}
            </div>

            {/* Animated Signature */}
            <div
              className={revealAll ? '' : 'letter-signature-reveal'}
              style={{
                marginTop: '1.9rem',
                paddingTop: '1rem',
                borderTop: '1px solid rgba(91, 30, 73, 0.14)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-end',
                position: 'relative',
                zIndex: 1,
              }}
            >
              <span
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.05rem',
                  color: '#5a3a5e',
                  fontStyle: 'italic',
                }}
              >
                {loveLetter.closing}
              </span>
              <span
                className="font-script"
                style={{
                  fontSize: 'clamp(1.7rem, 3.6vw, 2.35rem)',
                  color: '#8f255f',
                  marginTop: '0.15rem',
                }}
              >
                {loveLetter.signature}
              </span>
            </div>
          </motion.article>

          <div style={{ marginTop: '1.75rem' }}>
            <button type="button" className="btn-luxury" onClick={onNext}>
              <Heart size={16} color="#FF7EB6" fill="#FF7EB6" />
              <span>{loveLetter.cta}</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
