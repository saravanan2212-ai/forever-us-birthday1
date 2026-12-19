import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, MailOpen, Heart, X } from 'lucide-react';

export default function SecretMessages({
  messages,
  onMoodChange,
  onChime,
  reducedMotion,
}) {
  const [activeCard, setActiveCard] = useState(null);
  const [openedIds, setOpenedIds] = useState({});

  useEffect(() => {
    if (activeCard) {
      onMoodChange?.(activeCard.moodTint);
    } else {
      onMoodChange?.(null);
    }
    return () => onMoodChange?.(null);
  }, [activeCard, onMoodChange]);

  const handleOpen = (card) => {
    onChime?.();
    setOpenedIds((prev) => ({ ...prev, [card.id]: true }));
    setActiveCard(card);
  };

  return (
    <section className="chapter-stage" aria-label="Secret Love Messages">
      <div className="chapter-scroll-inner">
        <div className="chapter-container" style={{ gap: '1.75rem' }}>
          <div style={{ textAlign: 'center' }}>
            <p className="chapter-eyebrow">Experience 06 · Sealed Just For You</p>
            <h2 className="chapter-heading">Secret Love Messages</h2>
            <p className="chapter-subtitle">
              Choose an envelope whenever your heart needs it. Every note inside is written for you.
            </p>
          </div>

          <div
            style={{
              width: '100%',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: '1rem',
            }}
          >
            {messages.map((card, idx) => {
              const wasOpened = !!openedIds[card.id];
              return (
                <motion.button
                  key={card.id}
                  type="button"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={reducedMotion ? {} : { y: -5, scale: 1.015 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.35, delay: idx * 0.05 }}
                  onClick={() => handleOpen(card)}
                  className="glass-panel"
                  style={{
                    textAlign: 'left',
                    borderRadius: 'var(--radius-md)',
                    padding: '1.4rem 1.3rem',
                    cursor: 'pointer',
                    color: 'var(--soft-white)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '1.1rem',
                    minHeight: 156,
                    borderColor: wasOpened
                      ? 'rgba(255, 126, 182, 0.5)'
                      : 'var(--glass-border)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span
                      style={{
                        fontSize: '0.7rem',
                        letterSpacing: '0.16em',
                        textTransform: 'uppercase',
                        color: 'var(--rose-gold)',
                      }}
                    >
                      {card.tag}
                    </span>
                    <div
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: '50%',
                        background: 'rgba(255, 126, 182, 0.14)',
                        display: 'grid',
                        placeItems: 'center',
                        color: '#FF7EB6',
                      }}
                    >
                      {wasOpened ? <MailOpen size={16} /> : <Mail size={16} />}
                    </div>
                  </div>

                  <div>
                    <h3
                      className="font-display"
                      style={{ fontSize: '1.38rem', fontWeight: 600, lineHeight: 1.2 }}
                    >
                      {card.title}
                    </h3>
                    <p
                      style={{
                        fontSize: '0.76rem',
                        color: 'var(--lavender)',
                        marginTop: '0.45rem',
                      }}
                    >
                      {wasOpened ? 'Opened · Tap to read again' : 'Sealed · Tap to unseal'}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Opened Message Modal */}
      <AnimatePresence>
        {activeCard && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveCard(null)}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 'var(--z-modal)',
              background: 'rgba(8, 6, 17, 0.78)',
              backdropFilter: 'blur(16px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1.25rem',
            }}
            role="dialog"
            aria-modal="true"
            aria-label={activeCard.title}
          >
            <motion.div
              initial={{ scale: 0.88, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 14 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel"
              style={{
                position: 'relative',
                width: '100%',
                maxWidth: 540,
                borderRadius: 'var(--radius-lg)',
                padding: 'clamp(1.6rem, 4vw, 2.5rem)',
                overflow: 'hidden',
                boxShadow:
                  '0 28px 75px rgba(0,0,0,0.8), 0 0 48px rgba(255, 126, 182, 0.25)',
              }}
            >
              {/* Animated heart particles inside opened card */}
              {!reducedMotion &&
                Array.from({ length: 7 }).map((_, i) => (
                  <motion.div
                    key={i}
                    aria-hidden="true"
                    initial={{ opacity: 0, y: 40, x: (i - 3) * 36 }}
                    animate={{ opacity: [0, 0.7, 0], y: -110 }}
                    transition={{
                      duration: 2.6,
                      delay: i * 0.14,
                      repeat: Infinity,
                      repeatDelay: 1.5,
                    }}
                    style={{
                      position: 'absolute',
                      bottom: 12,
                      left: '50%',
                      pointerEvents: 'none',
                    }}
                  >
                    <Heart size={12} color="#FF7EB6" fill="#FF7EB6" />
                  </motion.div>
                ))}

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '1rem',
                }}
              >
                <span
                  style={{
                    fontSize: '0.72rem',
                    letterSpacing: '0.2em',
                    textTransform: 'uppercase',
                    color: 'var(--rose-pink)',
                  }}
                >
                  {activeCard.tag}
                </span>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => setActiveCard(null)}
                  aria-label="Close message"
                  style={{ width: 36, height: 36, padding: 0 }}
                >
                  <X size={16} />
                </button>
              </div>

              <h3
                className="font-display"
                style={{ fontSize: 'clamp(1.6rem, 3.5vw, 2.1rem)', marginBottom: '1rem' }}
              >
                {activeCard.title}
              </h3>

              <p
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.25rem',
                  lineHeight: 1.72,
                  color: 'var(--soft-white)',
                }}
              >
                {activeCard.message}
              </p>

              <div
                style={{
                  marginTop: '1.5rem',
                  display: 'flex',
                  justifyContent: 'flex-end',
                }}
              >
                <button
                  type="button"
                  className="btn-luxury"
                  onClick={() => setActiveCard(null)}
                  style={{ padding: '0.65rem 1.4rem', fontSize: '0.85rem' }}
                >
                  <Heart size={14} color="#FF7EB6" fill="#FF7EB6" />
                  Keep Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
