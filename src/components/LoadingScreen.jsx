import { motion, AnimatePresence } from 'framer-motion';
import { Heart } from 'lucide-react';

export default function LoadingScreen({ visible, title, tagline }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="loading-screen"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.7, ease: 'easeInOut' } }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 'var(--z-loader)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem',
            background:
              'radial-gradient(circle at 50% 45%, #1d0f35 0%, #0d081a 55%, #080611 100%)',
          }}
          aria-live="polite"
        >
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              gap: '1.15rem',
            }}
          >
            <div
              className="animate-pulse-glow"
              style={{
                width: 68,
                height: 68,
                borderRadius: '50%',
                display: 'grid',
                placeItems: 'center',
                background: 'rgba(255, 126, 182, 0.12)',
                border: '1px solid rgba(255, 126, 182, 0.35)',
              }}
            >
              <Heart size={30} color="#FF7EB6" fill="#FF7EB6" />
            </div>

            <h1
              className="font-display shimmer-text"
              style={{
                fontSize: 'clamp(1.85rem, 4.5vw, 2.8rem)',
                fontWeight: 600,
                letterSpacing: '0.14em',
              }}
            >
              {title}
            </h1>

            <p
              style={{
                maxWidth: 440,
                fontSize: '0.92rem',
                color: 'var(--muted-rose)',
                letterSpacing: '0.03em',
              }}
            >
              {tagline}
            </p>

            <div
              style={{
                width: 180,
                height: 2,
                borderRadius: 999,
                background: 'rgba(255, 247, 252, 0.12)',
                overflow: 'hidden',
                marginTop: '0.4rem',
              }}
            >
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '100%' }}
                transition={{ duration: 1.15, repeat: Infinity, ease: 'easeInOut' }}
                style={{
                  width: '55%',
                  height: '100%',
                  background: 'var(--grad-romantic)',
                }}
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
