import { useState, useEffect, useRef } from 'react';
import { Play, Pause, Volume2, VolumeX, Music, ChevronDown, ChevronUp } from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function MusicPlayer({ musicConfig, hasInteracted, reducedMotion }) {
  const [prefs, setPrefs] = useLocalStorage('forever_us_music_prefs', {
    muted: false,
    wantPlay: false,
    collapsed: false,
  });

  const audioRef = useRef(null);
  const ambientCtxRef = useRef(null);
  const ambientTimerRef = useRef(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [audioAvailable, setAudioAvailable] = useState(true);
  const [usingAmbient, setUsingAmbient] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);

  // Stop Web Audio ambient pad cleanly
  const stopAmbientPad = () => {
    window.clearInterval(ambientTimerRef.current);
    ambientTimerRef.current = null;
    if (ambientCtxRef.current) {
      ambientCtxRef.current.close().catch(() => {});
      ambientCtxRef.current = null;
    }
  };

  // Gentle synthesized ambient chord progression when mp3 is not yet placed
  const startAmbientPad = () => {
    stopAmbientPad();
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    ambientCtxRef.current = ctx;

    const chords = [
      [261.63, 329.63, 392.0, 493.88], // Cmaj7
      [220.0, 261.63, 329.63, 392.0], // Am7
      [174.61, 220.0, 261.63, 349.23], // Fmaj7
      [196.0, 246.94, 293.66, 392.0], // G6
    ];
    let step = 0;

    const playChord = () => {
      if (!ambientCtxRef.current || ambientCtxRef.current.state === 'closed') return;
      const now = ctx.currentTime;
      const notes = chords[step % chords.length];
      step += 1;

      notes.forEach((freq) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        const peak = prefs.muted ? 0.0001 : 0.018;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(peak, now + 0.9);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.6);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 3.7);
      });
    };

    playChord();
    ambientTimerRef.current = window.setInterval(playChord, 3800);
  };

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = !!prefs.muted;
    }
    if (usingAmbient && isPlaying) {
      // Restart ambient volume level cleanly on mute toggle
      startAmbientPad();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefs.muted]);

  useEffect(() => {
    return () => {
      stopAmbientPad();
    };
  }, []);

  const togglePlay = async () => {
    if (!hasInteracted) return;

    if (isPlaying) {
      if (audioRef.current && !usingAmbient) {
        audioRef.current.pause();
      }
      stopAmbientPad();
      setIsPlaying(false);
      setPrefs((p) => ({ ...p, wantPlay: false }));
      return;
    }

    if (audioAvailable && audioRef.current) {
      try {
        audioRef.current.muted = !!prefs.muted;
        await audioRef.current.play();
        setUsingAmbient(false);
        setIsPlaying(true);
        setPrefs((p) => ({ ...p, wantPlay: true }));
        return;
      } catch {
        // Fallback smoothly to gentle ambient synth if mp3 is missing
        setAudioAvailable(false);
      }
    }

    setUsingAmbient(true);
    startAmbientPad();
    setIsPlaying(true);
    setPrefs((p) => ({ ...p, wantPlay: true }));
  };

  const toggleMute = () => {
    setPrefs((p) => ({ ...p, muted: !p.muted }));
  };

  const handleSeek = (e) => {
    if (!audioRef.current || !duration || usingAmbient) return;
    const val = Number(e.target.value);
    audioRef.current.currentTime = val;
    setCurrentTime(val);
  };

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <aside
      aria-label="Music player"
      style={{
        position: 'fixed',
        right: 'clamp(0.75rem, 2.5vw, 1.5rem)',
        bottom: 'calc(4.45rem + env(safe-area-inset-bottom))',
        zIndex: 'var(--z-player)',
        maxWidth: prefs.collapsed ? 210 : 300,
        width: 'calc(100vw - 1.5rem)',
      }}
    >
      <audio
        ref={audioRef}
        src={musicConfig?.src || '/music/our-song.mp3'}
        preload="metadata"
        loop
        onLoadedMetadata={(e) => {
          setDuration(e.currentTarget.duration || 0);
          setAudioAvailable(true);
        }}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
        onError={() => {
          setAudioAvailable(false);
        }}
      />

      <div
        className="glass-panel"
        style={{
          borderRadius: 18,
          padding: prefs.collapsed ? '0.55rem 0.8rem' : '0.75rem 0.9rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.55rem',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.55rem',
          }}
        >
          <button
            type="button"
            onClick={togglePlay}
            disabled={!hasInteracted}
            aria-label={isPlaying ? 'Pause music' : 'Play music'}
            title={
              !hasInteracted
                ? 'Open the envelope first to start audio'
                : isPlaying
                ? 'Pause'
                : 'Play'
            }
            style={{
              width: 34,
              height: 34,
              flexShrink: 0,
              borderRadius: '50%',
              border: '1px solid rgba(255, 126, 182, 0.5)',
              background: 'linear-gradient(135deg, rgba(255,126,182,0.3), rgba(188,167,255,0.22))',
              color: '#FFF7FC',
              display: 'grid',
              placeItems: 'center',
              cursor: hasInteracted ? 'pointer' : 'not-allowed',
              opacity: hasInteracted ? 1 : 0.5,
            }}
          >
            {isPlaying ? <Pause size={14} /> : <Play size={14} style={{ marginLeft: 1 }} />}
          </button>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                fontSize: '0.78rem',
                fontWeight: 600,
                color: 'var(--soft-white)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              <Music size={12} color="#FF7EB6" style={{ flexShrink: 0 }} />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {usingAmbient ? 'Ambient Romantic Melody' : musicConfig?.title || 'Our Song'}
              </span>
            </div>
            <div style={{ fontSize: '0.67rem', color: 'var(--subtle-rose)' }}>
              {usingAmbient
                ? 'Gentle built-in synth'
                : audioAvailable
                ? musicConfig?.artist || 'For Bhavadharani'
                : 'Tap play for ambient mode'}
            </div>
          </div>

          {/* Animated Equalizer */}
          <div
            aria-hidden="true"
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              gap: 2.5,
              height: 15,
              paddingInline: 2,
            }}
          >
            {[0, 1, 2, 3].map((bar) => (
              <span
                key={bar}
                style={{
                  width: 2.5,
                  height: '100%',
                  borderRadius: 99,
                  background: isPlaying ? '#FF7EB6' : 'rgba(255,247,252,0.28)',
                  transformOrigin: 'bottom',
                  transform: isPlaying ? undefined : 'scaleY(0.3)',
                  animation:
                    isPlaying && !reducedMotion
                      ? `eqBar ${0.55 + bar * 0.14}s ease-in-out ${bar * 0.1}s infinite`
                      : 'none',
                }}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={toggleMute}
            aria-label={prefs.muted ? 'Unmute music' : 'Mute music'}
            style={{
              background: 'none',
              border: 'none',
              color: prefs.muted ? 'var(--subtle-rose)' : '#BCA7FF',
              cursor: 'pointer',
              padding: 3,
              display: 'grid',
              placeItems: 'center',
            }}
          >
            {prefs.muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
          </button>

          <button
            type="button"
            onClick={() => setPrefs((p) => ({ ...p, collapsed: !p.collapsed }))}
            aria-label={prefs.collapsed ? 'Expand music player' : 'Minimize music player'}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--subtle-rose)',
              cursor: 'pointer',
              padding: 2,
              display: 'grid',
              placeItems: 'center',
            }}
          >
            {prefs.collapsed ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        </div>

        {!prefs.collapsed && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.66rem', color: 'var(--subtle-rose)', minWidth: 28 }}>
              {usingAmbient ? 'Live' : formatTime(currentTime)}
            </span>
            <input
              type="range"
              aria-label="Music progress"
              min={0}
              max={duration || 100}
              value={usingAmbient ? 50 : currentTime}
              onChange={handleSeek}
              disabled={!duration || usingAmbient}
              style={{
                flex: 1,
                height: 4,
                accentColor: '#FF7EB6',
                cursor: duration && !usingAmbient ? 'pointer' : 'default',
                background: `linear-gradient(90deg, #FF7EB6 ${
                  usingAmbient ? 100 : progressPct
                }%, rgba(255,247,252,0.16) 0%)`,
              }}
            />
            <span style={{ fontSize: '0.66rem', color: 'var(--subtle-rose)', minWidth: 28 }}>
              {usingAmbient ? '∞' : formatTime(duration)}
            </span>
          </div>
        )}
      </div>
    </aside>
  );
}
