import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Heart, RotateCcw, ArrowRight } from 'lucide-react';

export default function LoveQuiz({ quiz, onNext, onChime }) {
  const [step, setStep] = useState(0);
  const [selectedMap, setSelectedMap] = useState({});
  const [completed, setCompleted] = useState(false);

  const questions = quiz.questions || [];
  const currentQ = questions[step];
  const chosenIdx = currentQ ? selectedMap[currentQ.id] : undefined;
  const chosenOption =
    currentQ && chosenIdx !== undefined ? currentQ.options[chosenIdx] : null;

  const handleSelectOption = (idx) => {
    if (!currentQ) return;
    onChime?.();
    setSelectedMap((prev) => ({ ...prev, [currentQ.id]: idx }));
  };

  const handleNextQ = () => {
    if (step < questions.length - 1) {
      setStep((s) => s + 1);
    } else {
      setCompleted(true);
    }
  };

  const handleRestart = () => {
    setSelectedMap({});
    setStep(0);
    setCompleted(false);
  };

  return (
    <section className="chapter-stage" aria-label="Interactive Love Quiz">
      <div className="chapter-scroll-inner">
        <div className="chapter-container" style={{ maxWidth: 680, gap: '1.5rem' }}>
          <div style={{ textAlign: 'center' }}>
            <p className="chapter-eyebrow">Experience 07 · Playful Moments (Optional)</p>
            <h2 className="chapter-heading">{quiz.heading}</h2>
            <p className="chapter-subtitle">{quiz.subtitle}</p>
          </div>

          <AnimatePresence mode="wait">
            {!completed && currentQ ? (
              <motion.div
                key={currentQ.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.35 }}
                className="glass-panel"
                style={{
                  width: '100%',
                  borderRadius: 'var(--radius-lg)',
                  padding: 'clamp(1.4rem, 3.6vw, 2.2rem)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1.15rem',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '0.78rem',
                    color: 'var(--rose-gold)',
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                  }}
                >
                  <span>
                    Question {step + 1} of {questions.length}
                  </span>
                  <button
                    type="button"
                    onClick={onNext}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--lavender)',
                      cursor: 'pointer',
                      fontSize: '0.78rem',
                      textDecoration: 'underline',
                    }}
                  >
                    Skip to Birthday Surprise →
                  </button>
                </div>

                <h3
                  className="font-display"
                  style={{ fontSize: 'clamp(1.45rem, 3vw, 1.9rem)', lineHeight: 1.22 }}
                >
                  {currentQ.question}
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  {currentQ.options.map((opt, idx) => {
                    const selected = chosenIdx === idx;
                    return (
                      <motion.button
                        key={idx}
                        type="button"
                        whileHover={{ x: 4 }}
                        whileTap={{ scale: 0.99 }}
                        onClick={() => handleSelectOption(idx)}
                        style={{
                          textAlign: 'left',
                          padding: '0.95rem 1.15rem',
                          borderRadius: 'var(--radius-md)',
                          border: selected
                            ? '1px solid rgba(255, 126, 182, 0.85)'
                            : '1px solid rgba(255, 247, 252, 0.14)',
                          background: selected
                            ? 'linear-gradient(135deg, rgba(255,126,182,0.24), rgba(188,167,255,0.18))'
                            : 'rgba(255, 247, 252, 0.04)',
                          color: 'var(--soft-white)',
                          fontSize: '0.94rem',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '0.75rem',
                        }}
                      >
                        <span>{opt.label}</span>
                        {selected && <Heart size={15} color="#FF7EB6" fill="#FF7EB6" />}
                      </motion.button>
                    );
                  })}
                </div>

                <AnimatePresence>
                  {chosenOption && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      style={{
                        padding: '1rem 1.1rem',
                        borderRadius: 'var(--radius-md)',
                        background: 'rgba(188, 167, 255, 0.12)',
                        border: '1px solid rgba(188, 167, 255, 0.28)',
                        color: 'var(--soft-white)',
                        fontSize: '0.92rem',
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '0.6rem',
                      }}
                    >
                      <Sparkles size={16} color="#FF7EB6" style={{ flexShrink: 0, marginTop: 3 }} />
                      <span>{chosenOption.reply}</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginTop: '0.25rem',
                  }}
                >
                  <button
                    type="button"
                    className="btn-ghost"
                    disabled={step === 0}
                    onClick={() => setStep((s) => Math.max(0, s - 1))}
                  >
                    Back
                  </button>

                  <button
                    type="button"
                    className="btn-luxury"
                    onClick={handleNextQ}
                    disabled={chosenIdx === undefined}
                  >
                    <span>
                      {step < questions.length - 1 ? 'Next Question' : 'See Our Result'}
                    </span>
                    <ArrowRight size={15} />
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="quiz-done"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass-panel"
                style={{
                  width: '100%',
                  borderRadius: 'var(--radius-lg)',
                  padding: '2.2rem 1.6rem',
                  textAlign: 'center',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '1rem',
                }}
              >
                <div
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: '50%',
                    background: 'rgba(255, 126, 182, 0.16)',
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  <Heart size={26} color="#FF7EB6" fill="#FF7EB6" />
                </div>
                <h3 className="font-display" style={{ fontSize: '2rem' }}>
                  Verdict: 100% Meant To Be ❤️
                </h3>
                <p style={{ color: 'var(--muted-rose)', maxWidth: 460 }}>
                  No matter who is more stubborn or who says sorry first, after 9+ years together
                  there is only one real answer — we are always better together.
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '0.5rem' }}>
                  <button type="button" className="btn-ghost" onClick={handleRestart}>
                    <RotateCcw size={15} />
                    Play Again
                  </button>
                  <button type="button" className="btn-luxury" onClick={onNext}>
                    <span>Continue to Birthday Celebration</span>
                    <ArrowRight size={16} />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
