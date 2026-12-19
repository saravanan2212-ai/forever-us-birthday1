import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  Maximize2,
  Minimize2,
  Volume2,
  VolumeX,
  Compass,
  X,
  Lock,
  Sparkles,
} from 'lucide-react';

export default function Navigation({
  chapters,
  currentIndex,
  onSelectChapter,
  onNext,
  onPrev,
  soundEnabled,
  onToggleSound,
  reducedMotion,
  onToggleReducedMotion,
  isFullscreen,
  onToggleFullscreen,
  onOpenAdmin,
  siteTitle,
  onSecretHeartTap,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const secretTapCount = useRef(0);
  const secretTimer = useRef(null);

  const handleBrandHeartClick = () => {
    secretTapCount.current += 1;
    window.clearTimeout(secretTimer.current);
    secretTimer.current = window.setTimeout(() => {
      secretTapCount.current = 0;
    }, 1800);
    onSecretHeartTap?.();
    if (secretTapCount.current >= 5) {
      secretTapCount.current = 0;
      onOpenAdmin?.();
    }
  };

  const progressPct = ((currentIndex + 1) / chapters.length) * 100;
  const currentChapter = chapters[currentIndex];

  return (
    <>
      {/* Top Cinematic Header */}
      <header
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 'var(--z-chrome)',
          padding: '0.85rem clamp(0.9rem, 3vw, 2rem)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
          pointerEvents: 'none',
        }}
      >
        {/* Brand + Easter egg heart tap */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.6rem',
            pointerEvents: 'auto',
          }}
        >
          <button
            type="button"
            onClick={handleBrandHeartClick}
            title="Forever Us"
            aria-label="Forever Us heart emblem"
            style={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              border: '1px solid rgba(255, 126, 182, 0.35)',
              background: 'rgba(23, 12, 41, 0.7)',
              backdropFilter: 'blur(12px)',
              display: 'grid',
              placeItems: 'center',
              cursor: 'pointer',
              color: '#FF7EB6',
            }}
          >
            <Heart size={16} fill="#FF7EB6" />
          </button>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span
              className="font-display"
              style={{
                fontSize: '1.05rem',
                fontWeight: 600,
                letterSpacing: '0.12em',
                color: 'var(--soft-white)',
              }}
            >
              {siteTitle.replace('❤️', '').trim()}
            </span>
            <span
              style={{
                fontSize: '0.68rem',
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
                color: 'var(--rose-gold)',
              }}
            >
              {String(currentIndex + 1).padStart(2, '0')} / {String(chapters.length).padStart(2, '0')} ·{' '}
              {currentChapter.shortLabel}
            </span>
          </div>
        </div>

        {/* Utility Controls */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.45rem',
            pointerEvents: 'auto',
          }}
        >
          <button
            type="button"
            className="btn-ghost"
            onClick={() => setMenuOpen(true)}
            aria-label="Open chapter selector"
            style={{ padding: '0.5rem 0.85rem', fontSize: '0.78rem' }}
          >
            <Compass size={15} color="#BCA7FF" />
            <span className="hide-xs">Chapters</span>
          </button>

          <button
            type="button"
            className="btn-ghost"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            title={soundEnabled ? 'Sound Effects On' : 'Sound Effects Off'}
            style={{ padding: '0.5rem', width: 36, height: 36 }}
          >
            {soundEnabled ? <Volume2 size={15} color="#FF7EB6" /> : <VolumeX size={15} />}
          </button>

          <button
            type="button"
            className="btn-ghost"
            onClick={onToggleReducedMotion}
            aria-label={reducedMotion ? 'Enable full animations' : 'Reduce motion'}
            title={reducedMotion ? 'Reduced Motion Active' : 'Full Animations'}
            style={{ padding: '0.5rem', width: 36, height: 36 }}
          >
            <Sparkles size={15} color={reducedMotion ? '#8a7fa3' : '#BCA7FF'} />
          </button>

          <button
            type="button"
            className="btn-ghost hide-xs"
            onClick={onToggleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            style={{ padding: '0.5rem', width: 36, height: 36 }}
          >
            {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
          </button>

          {/* Discreet private editor icon */}
          <button
            type="button"
            className="btn-ghost"
            onClick={onOpenAdmin}
            aria-label="Open private content editor"
            title="Private Content Editor (Ctrl+Shift+E)"
            style={{
              padding: '0.5rem',
              width: 34,
              height: 34,
              opacity: 0.45,
            }}
          >
            <Lock size={13} />
          </button>
        </div>
      </header>

      {/* Bottom Chapter Progress & Prev/Next Bar (Hidden on Secret Envelope before opening) */}
      {currentIndex > 0 && (
        <nav
          aria-label="Chapter navigation"
          style={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            zIndex: 'var(--z-chrome)',
            padding: '0.75rem clamp(0.9rem, 3vw, 2rem) calc(0.85rem + env(safe-area-inset-bottom))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
            pointerEvents: 'none',
          }}
        >
          <button
            type="button"
            className="btn-ghost"
            onClick={onPrev}
            disabled={currentIndex === 0}
            aria-label="Previous chapter"
            style={{ pointerEvents: 'auto', backdropFilter: 'blur(12px)' }}
          >
            <ChevronLeft size={16} />
            <span className="hide-xs">Previous</span>
          </button>

          {/* Progress Track */}
          <div
            style={{
              flex: 1,
              maxWidth: 380,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '0.4rem',
              pointerEvents: 'auto',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
              }}
            >
              {chapters.map((ch, idx) => {
                const active = idx === currentIndex;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => onSelectChapter(idx)}
                    aria-label={`Go to ${ch.title}`}
                    title={ch.title}
                    style={{
                      width: active ? 22 : 7,
                      height: 7,
                      borderRadius: 999,
                      border: 'none',
                      cursor: 'pointer',
                      background: active
                        ? 'var(--grad-romantic)'
                        : idx < currentIndex
                        ? 'rgba(255, 126, 182, 0.52)'
                        : 'rgba(255, 247, 252, 0.2)',
                      transition: 'all 0.28s ease',
                    }}
                  />
                );
              })}
            </div>
            <div
              style={{
                width: '100%',
                height: 2,
                borderRadius: 999,
                background: 'rgba(255, 247, 252, 0.08)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${progressPct}%`,
                  height: '100%',
                  background: 'var(--grad-romantic)',
                  transition: 'width 0.38s ease',
                }}
              />
            </div>
          </div>

          <button
            type="button"
            className="btn-ghost"
            onClick={onNext}
            disabled={currentIndex >= chapters.length - 1}
            aria-label="Next chapter"
            style={{
              pointerEvents: 'auto',
              backdropFilter: 'blur(12px)',
              borderColor: 'rgba(255, 126, 182, 0.35)',
            }}
          >
            <span className="hide-xs">Next</span>
            <ChevronRight size={16} />
          </button>
        </nav>
      )}

      {/* Chapter Selector Drawer Modal */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 'var(--z-modal)',
              background: 'rgba(8, 6, 17, 0.82)',
              backdropFilter: 'blur(14px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1.25rem',
            }}
            onClick={() => setMenuOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 12 }}
              className="glass-panel"
              style={{
                width: '100%',
                maxWidth: 520,
                maxHeight: '82dvh',
                overflowY: 'auto',
                borderRadius: 'var(--radius-lg)',
                padding: '1.6rem',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '1.15rem',
                }}
              >
                <div>
                  <p className="chapter-eyebrow" style={{ textAlign: 'left', marginBottom: 2 }}>
                    Story Chapters
                  </p>
                  <h2 className="font-display" style={{ fontSize: '1.65rem' }}>
                    Jump To Any Scene
                  </h2>
                </div>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close chapters"
                  style={{ width: 38, height: 38, padding: 0 }}
                >
                  <X size={18} />
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                {chapters.map((ch, idx) => {
                  const isCurrent = idx === currentIndex;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => {
                        onSelectChapter(idx);
                        setMenuOpen(false);
                      }}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        padding: '0.85rem 1rem',
                        borderRadius: 'var(--radius-md)',
                        border: isCurrent
                          ? '1px solid rgba(255, 126, 182, 0.7)'
                          : '1px solid rgba(255, 247, 252, 0.1)',
                        background: isCurrent
                          ? 'linear-gradient(135deg, rgba(255,126,182,0.2), rgba(188,167,255,0.16))'
                          : 'rgba(255, 247, 252, 0.03)',
                        color: 'var(--soft-white)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.75rem',
                        transition: 'all 0.2s ease',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                        <span
                          style={{
                            fontSize: '0.76rem',
                            fontWeight: 600,
                            color: 'var(--rose-pink)',
                            minWidth: 24,
                          }}
                        >
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <div>
                          <div style={{ fontWeight: 500, fontSize: '0.95rem' }}>{ch.title}</div>
                          <div style={{ fontSize: '0.76rem', color: 'var(--subtle-rose)' }}>
                            {ch.subtitle}
                          </div>
                        </div>
                      </div>
                      {isCurrent && <Heart size={15} color="#FF7EB6" fill="#FF7EB6" />}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        @media (max-width: 520px) {
          .hide-xs { display: none !important; }
        }
      `}</style>
    </>
  );
}
