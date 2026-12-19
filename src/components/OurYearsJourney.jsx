import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Heart, Sparkles, Infinity as InfinityIcon, CalendarHeart } from 'lucide-react';

function AnimatedNumber({ target }) {
  const [val, setVal] = useState(0);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const duration = 1200;

    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - p) ** 3;
      setVal(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  return <span>{val.toLocaleString()}</span>;
}

function parseAccurateStats(startDateStr) {
  if (!startDateStr || !/^\d{4}-\d{2}-\d{2}$/.test(startDateStr.trim())) {
    return null;
  }
  const start = new Date(`${startDateStr.trim()}T00:00:00`);
  const now = new Date();
  if (Number.isNaN(start.getTime()) || start > now) return null;
  const diffMs = now.getTime() - start.getTime();
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const years = Math.floor(days / 365.25);
  return { days, years };
}

export default function OurYearsJourney({ profile }) {
  const { yearsSection, relationshipStartDate } = profile;
  const exactStats = parseAccurateStats(relationshipStartDate);

  return (
    <section className="chapter-stage" aria-label="Our 9+ Years">
      <div className="chapter-scroll-inner">
        <div className="chapter-container" style={{ gap: '1.85rem' }}>
          <div style={{ textAlign: 'center' }}>
            <p className="chapter-eyebrow">Experience 05 · More Than Nine Years</p>
            <h2 className="chapter-heading">{yearsSection.heading}</h2>
            <p className="chapter-subtitle">{yearsSection.subtitle}</p>
          </div>

          {/* Accurate Stats Banner (animates numbers only if exact date is provided) */}
          <div
            style={{
              width: '100%',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
              gap: '1rem',
            }}
          >
            {yearsSection.pillars.map((pillar, idx) => {
              const displayValue =
                idx === 0 && exactStats
                  ? `${exactStats.years}+ Years`
                  : pillar.value;

              return (
                <motion.div
                  key={pillar.id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: idx * 0.08 }}
                  className="glass-panel"
                  style={{
                    borderRadius: 'var(--radius-md)',
                    padding: '1.35rem 1.25rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.45rem',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  <span
                    style={{
                      fontSize: '0.72rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.18em',
                      color: 'var(--lavender)',
                    }}
                  >
                    {pillar.label}
                  </span>
                  <div
                    className="font-display text-gradient-romantic"
                    style={{ fontSize: '2.2rem', fontWeight: 700, lineHeight: 1.1 }}
                  >
                    {displayValue}
                  </div>
                  <p style={{ fontSize: '0.84rem', color: 'var(--muted-rose)', lineHeight: 1.5 }}>
                    {pillar.note}
                  </p>
                </motion.div>
              );
            })}
          </div>

          {/* Optional exact days card ONLY when accurate relationshipStartDate is provided */}
          {exactStats && (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass-panel-soft"
              style={{
                padding: '0.9rem 1.5rem',
                borderRadius: 999,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.75rem',
              }}
            >
              <CalendarHeart size={18} color="#FF7EB6" />
              <span style={{ fontSize: '0.95rem', color: 'var(--soft-white)' }}>
                <strong style={{ color: '#FF7EB6' }}>
                  <AnimatedNumber target={exactStats.days} />
                </strong>{' '}
                days of walking together
              </span>
            </motion.div>
          )}

          {/* Glowing Journey Line & Floating Memory Cards */}
          <div style={{ width: '100%', position: 'relative', paddingTop: '0.6rem' }}>
            <div
              aria-hidden="true"
              style={{
                height: 2,
                width: '100%',
                background:
                  'linear-gradient(90deg, transparent 0%, #FF7EB6 25%, #D9A5A5 50%, #BCA7FF 75%, transparent 100%)',
                boxShadow: '0 0 18px rgba(255, 126, 182, 0.6)',
                marginBottom: '1.5rem',
              }}
            />

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: '1rem',
              }}
            >
              {yearsSection.floatingCards.map((card, i) => (
                <motion.div
                  key={card.title}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -5 }}
                  transition={{ duration: 0.45, delay: 0.15 + i * 0.08 }}
                  className="glass-panel-soft"
                  style={{
                    borderRadius: 'var(--radius-md)',
                    padding: '1.35rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.5rem',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    {i === 0 ? (
                      <Heart size={16} color="#FF7EB6" fill="#FF7EB6" />
                    ) : i === 1 ? (
                      <Sparkles size={16} color="#BCA7FF" />
                    ) : (
                      <InfinityIcon size={16} color="#D9A5A5" />
                    )}
                    <h3 className="font-display" style={{ fontSize: '1.35rem' }}>
                      {card.title}
                    </h3>
                  </div>
                  <p style={{ fontSize: '0.88rem', color: 'var(--muted-rose)', lineHeight: 1.6 }}>
                    {card.text}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
