import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, ChevronLeft, ChevronRight, Quote, ArrowRight } from 'lucide-react';
import { useResolvedImage } from '../utils/assetResolver';

function TimelineChapterCard({ item }) {
  const resolvedSrc = useResolvedImage(item.image);

  return (
    <motion.div
      key={item.id}
      initial={{ opacity: 0, x: 24, scale: 0.98 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: -24, scale: 0.98 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="glass-panel"
      style={{
        width: '100%',
        borderRadius: 'var(--radius-lg)',
        overflow: 'hidden',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        alignItems: 'stretch',
      }}
    >
      {/* Image Container preserving aspect ratio without distorting faces */}
      <div
        style={{
          background: 'rgba(8, 6, 17, 0.72)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1rem',
          minHeight: 240,
        }}
      >
        <img
          src={resolvedSrc}
          alt={item.title}
          loading="lazy"
          style={{
            width: '100%',
            height: 'auto',
            maxHeight: 360,
            objectFit: 'contain',
            borderRadius: 14,
            boxShadow: '0 14px 35px rgba(0,0,0,0.45)',
          }}
        />
      </div>

      {/* Story Copy */}
      <div
        style={{
          padding: 'clamp(1.4rem, 3.2vw, 2.4rem)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: '0.9rem',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '0.65rem',
          }}
        >
          <span
            style={{
              fontSize: '0.72rem',
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: 'var(--rose-pink)',
              fontWeight: 600,
            }}
          >
            {item.chapterNumber}
          </span>
          {item.date && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                fontSize: '0.76rem',
                padding: '0.24rem 0.65rem',
                borderRadius: 999,
                background: 'rgba(188, 167, 255, 0.14)',
                border: '1px solid rgba(188, 167, 255, 0.25)',
                color: 'var(--lavender)',
              }}
            >
              <Calendar size={12} />
              {item.date}
            </span>
          )}
        </div>

        <h3
          className="font-display"
          style={{
            fontSize: 'clamp(1.65rem, 3.2vw, 2.3rem)',
            fontWeight: 600,
            lineHeight: 1.15,
            color: 'var(--soft-white)',
          }}
        >
          {item.title}
        </h3>

        <p
          style={{
            fontSize: '0.97rem',
            lineHeight: 1.72,
            color: 'var(--muted-rose)',
          }}
        >
          {item.description}
        </p>

        {item.quote && (
          <blockquote
            style={{
              marginTop: '0.35rem',
              paddingLeft: '0.9rem',
              borderLeft: '2px solid rgba(255, 126, 182, 0.6)',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '0.5rem',
              fontFamily: 'var(--font-display)',
              fontStyle: 'italic',
              fontSize: '1.08rem',
              color: 'var(--rose-gold)',
            }}
          >
            <Quote size={14} style={{ flexShrink: 0, marginTop: 4 }} />
            <span>{item.quote}</span>
          </blockquote>
        )}
      </div>
    </motion.div>
  );
}

export default function LoveTimeline({ timeline, onNext }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = timeline[activeIdx] || timeline[0];

  const handlePrevChapter = () => setActiveIdx((i) => Math.max(0, i - 1));
  const handleNextChapter = () => setActiveIdx((i) => Math.min(timeline.length - 1, i + 1));

  return (
    <section className="chapter-stage" aria-label="Our Love Story Timeline">
      <div className="chapter-scroll-inner">
        <div className="chapter-container" style={{ maxWidth: 980, gap: '1.4rem' }}>
          <div style={{ textAlign: 'center' }}>
            <p className="chapter-eyebrow">Experience 03 · Our Love Story Timeline</p>
            <h2 className="chapter-heading">Every Chapter Has You In It</h2>
          </div>

          {/* Scroll-independent interactive chapter ribbon */}
          <div
            role="tablist"
            aria-label="Timeline chapters"
            style={{
              width: '100%',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: '0.45rem',
            }}
          >
            {timeline.map((item, idx) => {
              const selected = idx === activeIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveIdx(idx)}
                  style={{
                    padding: '0.48rem 0.9rem',
                    borderRadius: 999,
                    border: selected
                      ? '1px solid rgba(255, 126, 182, 0.8)'
                      : '1px solid rgba(255, 247, 252, 0.14)',
                    background: selected
                      ? 'linear-gradient(135deg, rgba(255,126,182,0.28), rgba(188,167,255,0.2))'
                      : 'rgba(23, 12, 41, 0.5)',
                    color: selected ? '#FFF7FC' : 'var(--muted-rose)',
                    fontSize: '0.78rem',
                    fontWeight: selected ? 600 : 400,
                    cursor: 'pointer',
                    transition: 'all 0.22s ease',
                  }}
                >
                  {String(idx + 1).padStart(2, '0')}. {item.title}
                </button>
              );
            })}
          </div>

          {/* Active Chapter Stage */}
          <div style={{ width: '100%' }}>
            <AnimatePresence mode="wait">
              {current && <TimelineChapterCard key={current.id} item={current} />}
            </AnimatePresence>
          </div>

          {/* Timeline controls */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.85rem',
            }}
          >
            <button
              type="button"
              className="btn-ghost"
              onClick={handlePrevChapter}
              disabled={activeIdx === 0}
            >
              <ChevronLeft size={16} />
              Previous Memory
            </button>

            <span style={{ fontSize: '0.82rem', color: 'var(--rose-gold)' }}>
              {activeIdx + 1} / {timeline.length}
            </span>

            {activeIdx < timeline.length - 1 ? (
              <button type="button" className="btn-luxury" onClick={handleNextChapter}>
                Next Memory
                <ChevronRight size={16} />
              </button>
            ) : (
              <button type="button" className="btn-luxury" onClick={onNext}>
                Visit Our Photo Gallery
                <ArrowRight size={16} />
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
