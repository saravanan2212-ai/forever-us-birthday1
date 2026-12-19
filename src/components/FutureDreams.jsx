import { motion } from 'framer-motion';
import { Sparkles, Compass, Sun, Star, Heart, ArrowRight } from 'lucide-react';

const ICON_MAP = {
  sparkles: Sparkles,
  compass: Compass,
  sun: Sun,
  star: Star,
  heart: Heart,
};

export default function FutureDreams({ futureDreams, onNext }) {
  const { heading, subtitle, cards, promiseLetter } = futureDreams;

  return (
    <section className="chapter-stage" aria-label="Our Future Dreams">
      <div className="chapter-scroll-inner">
        <div className="chapter-container" style={{ gap: '1.85rem' }}>
          <div style={{ textAlign: 'center' }}>
            <p className="chapter-eyebrow">Experience 09 · What Awaits Us</p>
            <h2 className="chapter-heading">{heading}</h2>
            <p className="chapter-subtitle">{subtitle}</p>
          </div>

          {/* Dream Cards */}
          <div
            style={{
              width: '100%',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
              gap: '1rem',
            }}
          >
            {cards.map((card, idx) => {
              const Icon = ICON_MAP[card.icon] || Heart;
              return (
                <motion.div
                  key={card.id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -5 }}
                  transition={{ duration: 0.4, delay: idx * 0.06 }}
                  className="glass-panel-soft"
                  style={{
                    borderRadius: 'var(--radius-md)',
                    padding: '1.35rem 1.2rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.6rem',
                  }}
                >
                  <div
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 12,
                      background: 'rgba(255, 126, 182, 0.14)',
                      border: '1px solid rgba(255, 126, 182, 0.28)',
                      display: 'grid',
                      placeItems: 'center',
                    }}
                  >
                    <Icon size={18} color="#FF7EB6" />
                  </div>
                  <h3 className="font-display" style={{ fontSize: '1.38rem', fontWeight: 600 }}>
                    {card.title}
                  </h3>
                  <p style={{ fontSize: '0.86rem', color: 'var(--muted-rose)', lineHeight: 1.6 }}>
                    {card.description}
                  </p>
                </motion.div>
              );
            })}
          </div>

          {/* Handwritten Promise Letter */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.2 }}
            className="paper-sheet"
            style={{
              width: '100%',
              maxWidth: 740,
              borderRadius: 'var(--radius-lg)',
              padding: 'clamp(1.5rem, 3.8vw, 2.5rem)',
            }}
          >
            <h3
              className="font-script"
              style={{
                fontSize: 'clamp(1.75rem, 3.5vw, 2.25rem)',
                color: '#631f4b',
                marginBottom: '1rem',
                position: 'relative',
                zIndex: 1,
              }}
            >
              {promiseLetter.title}
            </h3>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '0.7rem',
                position: 'relative',
                zIndex: 1,
              }}
            >
              {promiseLetter.lines.map((line, i) => (
                <p
                  key={i}
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '1.18rem',
                    lineHeight: 1.65,
                    color: '#2b1834',
                    fontWeight: 500,
                  }}
                >
                  • {line}
                </p>
              ))}
            </div>

            <p
              className="font-script"
              style={{
                marginTop: '1.25rem',
                textAlign: 'right',
                fontSize: '1.7rem',
                color: '#8f255f',
                position: 'relative',
                zIndex: 1,
              }}
            >
              {promiseLetter.signoff}
            </p>
          </motion.div>

          <button type="button" className="btn-luxury" onClick={onNext}>
            <span>The Final Surprise</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </section>
  );
}
