import { useState, useEffect, useCallback, useRef, lazy, Suspense } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

import './styles/tokens.css';
import './styles/global.css';
import './styles/animations.css';

import {
  loadContent,
  loadCloudSyncedContent,
  saveContentAndSync,
  resetContent,
} from './utils/contentStore';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useReducedMotionPref } from './hooks/useReducedMotionPref';
import { useSoundEffects } from './hooks/useSoundEffects';
import { useSwipeNavigation } from './hooks/useSwipeNavigation';

import LoadingScreen from './components/LoadingScreen';
import StarBackground from './components/StarBackground';
import CustomCursor from './components/CustomCursor';
import Navigation from './components/Navigation';
import EnvelopeIntro from './components/EnvelopeIntro';
import AdminEditor from './components/AdminEditor';

// Lazy-load heavy/subsequent story chapters for snappy initial paint
const LoveLetter = lazy(() => import('./components/LoveLetter'));
const LoveTimeline = lazy(() => import('./components/LoveTimeline'));
const MemoryGallery = lazy(() => import('./components/MemoryGallery'));
const OurYearsJourney = lazy(() => import('./components/OurYearsJourney'));
const SecretMessages = lazy(() => import('./components/SecretMessages'));
const LoveQuiz = lazy(() => import('./components/LoveQuiz'));
const BirthdayCelebration = lazy(() => import('./components/BirthdayCelebration'));
const FutureDreams = lazy(() => import('./components/FutureDreams'));
const FinalSurprise = lazy(() => import('./components/FinalSurprise'));

const CHAPTERS = [
  { id: 'envelope', shortLabel: 'Envelope', title: 'The Secret Envelope', subtitle: 'A quiet surprise waiting just for you' },
  { id: 'letter', shortLabel: 'Love Letter', title: 'Personal Love Letter', subtitle: 'From my heart to yours' },
  { id: 'timeline', shortLabel: 'Our Story', title: 'Our Love Story Timeline', subtitle: 'Every chapter has you in it' },
  { id: 'gallery', shortLabel: 'Gallery', title: 'Our Private Photo Gallery', subtitle: 'Frames we hold close' },
  { id: 'years', shortLabel: '9+ Years', title: 'Our 9+ Years Together', subtitle: 'Countless memories, one special person' },
  { id: 'messages', shortLabel: 'Open When', title: 'Secret Love Messages', subtitle: 'Sealed envelopes for every mood' },
  { id: 'quiz', shortLabel: 'Love Quiz', title: 'Our Little Love Quiz', subtitle: 'A playful moment together' },
  { id: 'celebration', shortLabel: 'Birthday', title: 'Birthday Celebration', subtitle: 'Make a wish, my love' },
  { id: 'future', shortLabel: 'Future', title: 'Our Future Dreams', subtitle: 'Our story is still being written' },
  { id: 'final', shortLabel: 'Forever Us', title: 'The Final Surprise', subtitle: 'Always my favourite person' },
];

export default function App() {
  const [content, setContent] = useState(() => loadContent());
  const [loading, setLoading] = useState(true);

  const [savedChapter, setSavedChapter] = useLocalStorage('forever_us_chapter', 0);
  const [currentIndex, setCurrentIndex] = useState(() => {
    const idx = Number(savedChapter);
    return Number.isInteger(idx) && idx >= 0 && idx < CHAPTERS.length ? idx : 0;
  });

  const [soundEnabled, setSoundEnabled] = useLocalStorage('forever_us_sound_fx', true);
  const [moodTint, setMoodTint] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [easterEggNote, setEasterEggNote] = useState(false);

  const { reducedMotion, userReducedMotion, setUserReducedMotion } = useReducedMotionPref();
  const sounds = useSoundEffects(soundEnabled);
  const musicAudioRef = useRef(null);

  // Start the background song directly from the envelope click interaction.
  // Calling play() here (rather than in an effect) respects browser autoplay rules.
  const playBackgroundMusic = () => {
    const audio = musicAudioRef.current;
    if (!audio) return;

    audio.volume = 0.8;
    audio.loop = true;
    audio.play().catch((error) => {
      console.error('Background music could not start:', error);
    });
  };

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), reducedMotion ? 220 : 950);
    return () => window.clearTimeout(timer);
  }, [reducedMotion]);

  // Automatically fetch cloud-synced photos & content on every device
  useEffect(() => {
    let active = true;
    loadCloudSyncedContent(loadContent()).then((synced) => {
      if (active && synced) {
        setContent(synced);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setSavedChapter(currentIndex);
  }, [currentIndex, setSavedChapter]);

  // Interaction state is initialized from restored chapter index or set on envelope/chapter interaction

  const goToChapter = useCallback(
    (idx) => {
      const clamped = Math.max(0, Math.min(CHAPTERS.length - 1, idx));
      setCurrentIndex(clamped);
      if (clamped !== 5) setMoodTint(null);
    },
    []
  );

  const handleNext = useCallback(() => {
    sounds.playChime();
    goToChapter(currentIndex + 1);
  }, [currentIndex, goToChapter, sounds]);

  const handlePrev = useCallback(() => {
    sounds.playChime();
    goToChapter(currentIndex - 1);
  }, [currentIndex, goToChapter, sounds]);

  const handleReplay = useCallback(() => {
    sounds.playEnvelopeReveal();
    setCurrentIndex(0);
  }, [sounds]);

  // Keyboard navigation + Ctrl+Shift+E for Private Editor
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        setAdminOpen((o) => !o);
        return;
      }

      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || adminOpen) return;

      if (e.key === 'ArrowRight' && currentIndex > 0 && currentIndex < CHAPTERS.length - 1) {
        handleNext();
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        handlePrev();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentIndex, adminOpen, handleNext, handlePrev]);

  // Fullscreen listener
  useEffect(() => {
    const onFsChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  };

  // Touch swipe navigation between chapters
  const swipeHandlers = useSwipeNavigation({
    enabled: currentIndex > 0 && !adminOpen,
    onNext: handleNext,
    onPrev: handlePrev,
  });

  const handleSaveContent = async (updated) => {
    setContent(updated);
    return saveContentAndSync(updated);
  };

  const handleResetContent = async () => {
    const defaults = resetContent();
    setContent(defaults);
    await saveContentAndSync(defaults);
    return defaults;
  };

  const handleSecretHeartTap = () => {
    setEasterEggNote(true);
    sounds.playHeartbeat();
    window.setTimeout(() => setEasterEggNote(false), 2400);
  };

  const renderChapter = () => {
    switch (currentIndex) {
      case 0:
        return (
          <EnvelopeIntro
            profile={content.profile}
            reducedMotion={reducedMotion}
            onPlayRevealSound={() => {
              sounds.playEnvelopeReveal();
              playBackgroundMusic();
            }}
            onOpenComplete={() => goToChapter(1)}
          />
        );
      case 1:
        return (
          <LoveLetter
            profile={content.profile}
            onNext={handleNext}
            reducedMotion={reducedMotion}
          />
        );
      case 2:
        return <LoveTimeline timeline={content.timeline} onNext={handleNext} />;
      case 3:
        return (
          <MemoryGallery
            memories={content.memories}
            reducedMotion={reducedMotion}
            onChime={sounds.playChime}
          />
        );
      case 4:
        return <OurYearsJourney profile={content.profile} />;
      case 5:
        return (
          <SecretMessages
            messages={content.loveMessages}
            onMoodChange={setMoodTint}
            onChime={sounds.playChime}
            reducedMotion={reducedMotion}
          />
        );
      case 6:
        return (
          <LoveQuiz
            quiz={content.quiz}
            onNext={handleNext}
            onChime={sounds.playChime}
          />
        );
      case 7:
        return (
          <BirthdayCelebration
            profile={content.profile}
            onCelebrationSound={sounds.playCelebration}
            onNext={handleNext}
            reducedMotion={reducedMotion}
          />
        );
      case 8:
        return <FutureDreams futureDreams={content.futureDreams} onNext={handleNext} />;
      case 9:
        return (
          <FinalSurprise
            profile={content.profile}
            onReplay={handleReplay}
            onHeartbeatSound={sounds.playHeartbeat}
            reducedMotion={reducedMotion}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div
      className={`cinema-app ${reducedMotion ? 'reduced-motion' : ''}`}
      {...swipeHandlers}
    >
      <LoadingScreen
        visible={loading}
        title={content.profile.siteTitle}
        tagline={content.profile.secondaryTagline}
      />

      <StarBackground reducedMotion={reducedMotion} moodTint={moodTint} />
      <CustomCursor reducedMotion={reducedMotion} />

      <audio
        ref={musicAudioRef}
        src={content.profile.music.src === '/music/our-song.mp3' ? '/music/dheema.mp3' : content.profile.music.src}
        loop
        preload="auto"
        aria-hidden="true"
        style={{ display: 'none' }}
      />

      <Navigation
        chapters={CHAPTERS}
        currentIndex={currentIndex}
        onSelectChapter={(idx) => {
          sounds.playChime();
          goToChapter(idx);
        }}
        onNext={handleNext}
        onPrev={handlePrev}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((s) => !s)}
        reducedMotion={userReducedMotion}
        onToggleReducedMotion={() => setUserReducedMotion((r) => !r)}
        isFullscreen={isFullscreen}
        onToggleFullscreen={toggleFullscreen}
        onOpenAdmin={() => setAdminOpen(true)}
        siteTitle={content.profile.siteTitle}
        onSecretHeartTap={handleSecretHeartTap}
      />

      {/* Secret heart easter egg toast */}
      <AnimatePresence>
        {easterEggNote && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            style={{
              position: 'fixed',
              top: 66,
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 'var(--z-modal)',
              padding: '0.45rem 1rem',
              borderRadius: 999,
              background: 'rgba(23, 12, 41, 0.88)',
              border: '1px solid rgba(255, 126, 182, 0.5)',
              fontSize: '0.78rem',
              color: '#FFF7FC',
              pointerEvents: 'none',
            }}
          >
            {content.profile.mainTagline} ❤️
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Full-Screen Chapter Viewport */}
      <main style={{ flex: 1, position: 'relative', width: '100%', height: '100%' }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={CHAPTERS[currentIndex].id}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -14, scale: 0.99 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            style={{ width: '100%', height: '100%' }}
          >
            <Suspense
              fallback={
                <div
                  className="chapter-stage"
                  style={{ color: 'var(--rose-gold)', fontSize: '0.9rem' }}
                >
                  Preparing this memory...
                </div>
              }
            >
              {renderChapter()}
            </Suspense>
          </motion.div>
        </AnimatePresence>
      </main>

      <AdminEditor
        open={adminOpen}
        onClose={() => setAdminOpen(false)}
        content={content}
        onSaveContent={handleSaveContent}
        onResetContent={handleResetContent}
        onApplyMigratedContent={(migrated) => setContent(migrated)}
      />
    </div>
  );
}
