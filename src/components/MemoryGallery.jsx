import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Heart,
  X,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Camera,
} from 'lucide-react';
import { useResolvedImage } from '../utils/assetResolver';
import { useLocalStorage } from '../hooks/useLocalStorage';

function PolaroidCard({
  item,
  index,
  liked,
  onToggleLike,
  onOpen,
  reducedMotion,
}) {
  const src = useResolvedImage(item.image);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [burst, setBurst] = useState(false);

  const handlePointerMove = (e) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 10, ry: px * 10 });
  };

  const handleHeart = (e) => {
    e.stopPropagation();
    onToggleLike(item.id);
    setBurst(true);
    window.setTimeout(() => setBurst(false), 650);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: index * 0.06 }}
      style={{
        breakInside: 'avoid',
        marginBottom: '1.25rem',
        perspective: 900,
      }}
    >
      <div
        role="button"
        tabIndex={0}
        onClick={() => onOpen(index)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpen(index);
          }
        }}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
        aria-label={`Open photo ${item.title}`}
        className="glass-panel"
        style={{
          borderRadius: 16,
          padding: '0.75rem 0.75rem 1rem',
          cursor: 'pointer',
          transform: reducedMotion
            ? 'none'
            : `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) rotate(${item.rotation || 0}deg)`,
          transition: 'transform 0.22s ease, box-shadow 0.25s ease',
          position: 'relative',
        }}
      >
        <div
          style={{
            borderRadius: 10,
            overflow: 'hidden',
            background: '#0c0817',
          }}
        >
          {/* Preserves original aspect ratio cleanly without cropping faces */}
          <img
            src={src}
            alt={item.title}
            loading="lazy"
            style={{
              width: '100%',
              height: 'auto',
              display: 'block',
            }}
          />
        </div>

        <div
          style={{
            marginTop: '0.75rem',
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '0.6rem',
          }}
        >
          <div>
            <h3
              className="font-display"
              style={{ fontSize: '1.15rem', fontWeight: 600, color: 'var(--soft-white)' }}
            >
              {item.title}
            </h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--muted-rose)', marginTop: 2 }}>
              {item.caption}
            </p>
          </div>

          <button
            type="button"
            onClick={handleHeart}
            aria-label={liked ? 'Remove heart reaction' : 'Send heart reaction'}
            style={{
              position: 'relative',
              width: 34,
              height: 34,
              flexShrink: 0,
              borderRadius: '50%',
              border: '1px solid rgba(255, 126, 182, 0.35)',
              background: liked ? 'rgba(255, 126, 182, 0.25)' : 'rgba(255, 247, 252, 0.04)',
              display: 'grid',
              placeItems: 'center',
              cursor: 'pointer',
            }}
          >
            <Heart
              size={15}
              color="#FF7EB6"
              fill={liked ? '#FF7EB6' : 'transparent'}
            />
            {burst && !reducedMotion && (
              <motion.span
                initial={{ scale: 0.6, opacity: 1, y: 0 }}
                animate={{ scale: 1.8, opacity: 0, y: -22 }}
                transition={{ duration: 0.55 }}
                style={{
                  position: 'absolute',
                  color: '#FF7EB6',
                  pointerEvents: 'none',
                  fontSize: '14px',
                }}
              >
                ♥
              </motion.span>
            )}
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function LightboxModal({
  memories,
  activeIndex,
  onClose,
  onChangeIndex,
  likes,
  onToggleLike,
}) {
  const item = memories[activeIndex];
  const src = useResolvedImage(item?.image);
  const modalRef = useRef(null);
  const touchStartX = useRef(null);
  const [isFs, setIsFs] = useState(false);

  const goPrev = useCallback(() => {
    onChangeIndex((i) => (i - 1 + memories.length) % memories.length);
  }, [memories.length, onChangeIndex]);

  const goNext = useCallback(() => {
    onChangeIndex((i) => (i + 1) % memories.length);
  }, [memories.length, onChangeIndex]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') {
        e.stopPropagation();
        goPrev();
      } else if (e.key === 'ArrowRight') {
        e.stopPropagation();
        goNext();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose, goPrev, goNext]);

  const toggleFs = () => {
    if (!document.fullscreenElement && modalRef.current?.requestFullscreen) {
      modalRef.current.requestFullscreen().then(() => setIsFs(true)).catch(() => {});
    } else if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().then(() => setIsFs(false)).catch(() => {});
    }
  };

  if (!item) return null;
  const liked = !!likes[item.id];

  return (
    <motion.div
      ref={modalRef}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(dx) > 45) {
          if (dx < 0) goNext();
          else goPrev();
        }
      }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 'var(--z-modal)',
        background: 'rgba(8, 6, 17, 0.93)',
        backdropFilter: 'blur(18px)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Photo lightbox"
    >
      {/* Top Bar */}
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 960,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '0.75rem',
        }}
      >
        <span style={{ fontSize: '0.84rem', color: 'var(--rose-gold)', letterSpacing: '0.12em' }}>
          {activeIndex + 1} / {memories.length}
        </span>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => onToggleLike(item.id)}
            aria-label="Heart photo"
          >
            <Heart size={16} color="#FF7EB6" fill={liked ? '#FF7EB6' : 'transparent'} />
          </button>
          <button
            type="button"
            className="btn-ghost"
            onClick={toggleFs}
            aria-label="Toggle fullscreen image"
          >
            {isFs ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>
          <button type="button" className="btn-ghost" onClick={onClose} aria-label="Close lightbox">
            <X size={17} />
          </button>
        </div>
      </div>

      {/* Main Photo */}
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          position: 'relative',
          maxWidth: '92vw',
          maxHeight: '68dvh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <button
          type="button"
          className="btn-ghost"
          onClick={goPrev}
          aria-label="Previous photo"
          style={{ position: 'absolute', left: -14, zIndex: 2, width: 42, height: 42, padding: 0 }}
        >
          <ChevronLeft size={20} />
        </button>

        <AnimatePresence mode="wait">
          <motion.img
            key={item.id}
            src={src}
            alt={item.title}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.25 }}
            style={{
              maxWidth: '86vw',
              maxHeight: '68dvh',
              width: 'auto',
              height: 'auto',
              objectFit: 'contain',
              borderRadius: 16,
              border: '1px solid rgba(255, 126, 182, 0.28)',
              boxShadow: '0 24px 64px rgba(0, 0, 0, 0.85)',
            }}
          />
        </AnimatePresence>

        <button
          type="button"
          className="btn-ghost"
          onClick={goNext}
          aria-label="Next photo"
          style={{ position: 'absolute', right: -14, zIndex: 2, width: 42, height: 42, padding: 0 }}
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Caption */}
      <div
        onClick={(e) => e.stopPropagation()}
        style={{ textAlign: 'center', marginTop: '1rem', maxWidth: 620 }}
      >
        <h3 className="font-display" style={{ fontSize: '1.5rem', color: 'var(--soft-white)' }}>
          {item.title}
        </h3>
        <p style={{ fontSize: '0.92rem', color: 'var(--muted-rose)', marginTop: 4 }}>
          {item.caption}
        </p>
        {item.dateLabel && (
          <p style={{ fontSize: '0.75rem', color: 'var(--lavender)', marginTop: 6 }}>
            {item.dateLabel}
          </p>
        )}
      </div>
    </motion.div>
  );
}

export default function MemoryGallery({ memories, reducedMotion, onChime }) {
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [likes, setLikes] = useLocalStorage('forever_us_gallery_likes', {});

  const toggleLike = (id) => {
    onChime?.();
    setLikes((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section className="chapter-stage" aria-label="Our Private Photo Gallery">
      <div className="chapter-scroll-inner">
        <div className="chapter-container">
          <div style={{ textAlign: 'center', marginBottom: '1.65rem' }}>
            <p className="chapter-eyebrow">Experience 04 · Private Polaroid Vault</p>
            <h2 className="chapter-heading">Our Private Photo Gallery</h2>
            <p className="chapter-subtitle">
              Tap any photograph to view fullscreen, swipe or use arrow keys, and drop your own JPG,
              PNG, or WebP photos inside <code style={{ color: '#FF7EB6' }}>src/assets/memories/</code>.
            </p>
          </div>

          {/* Responsive Masonry Layout */}
          <div className="masonry-gallery" style={{ width: '100%' }}>
            {memories.map((item, idx) => (
              <PolaroidCard
                key={item.id}
                item={item}
                index={idx}
                liked={!!likes[item.id]}
                onToggleLike={toggleLike}
                onOpen={(i) => {
                  onChime?.();
                  setLightboxIdx(i);
                }}
                reducedMotion={reducedMotion}
              />
            ))}
          </div>

          <div
            style={{
              marginTop: '0.75rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.45rem',
              fontSize: '0.78rem',
              color: 'var(--subtle-rose)',
            }}
          >
            <Camera size={14} color="#BCA7FF" />
            <span>{memories.length} cherished frames · Original aspect ratios preserved</span>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {lightboxIdx !== null && (
          <LightboxModal
            memories={memories}
            activeIndex={lightboxIdx}
            onClose={() => setLightboxIdx(null)}
            onChangeIndex={setLightboxIdx}
            likes={likes}
            onToggleLike={toggleLike}
          />
        )}
      </AnimatePresence>

      <style>{`
        .masonry-gallery {
          column-count: 3;
          column-gap: 1.25rem;
        }
        @media (max-width: 920px) {
          .masonry-gallery {
            column-count: 2;
          }
        }
        @media (max-width: 580px) {
          .masonry-gallery {
            column-count: 1;
          }
        }
      `}</style>
    </section>
  );
}
