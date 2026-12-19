import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  X,
  Lock,
  Save,
  RotateCcw,
  Download,
  Plus,
  Trash2,
  Upload,
  Cloud,
  CloudOff,
  Loader2,
  AlertTriangle,
} from 'lucide-react';
import { isSupabaseConfigured, uploadPhotoToSupabase } from '../utils/supabaseClient';
import {
  getLocalDataImageBreakdown,
  isLocalDataImage,
  loadContent,
  migrateLocalPhotosToCloud,
} from '../utils/contentStore';
import { resolveMemoryImage } from '../utils/assetResolver';

const fieldStyle = {
  width: '100%',
  padding: '0.6rem 0.75rem',
  borderRadius: 10,
  border: '1px solid rgba(255, 247, 252, 0.18)',
  background: 'rgba(8, 6, 17, 0.65)',
  color: '#FFF7FC',
  fontSize: '0.88rem',
  fontFamily: 'var(--font-sans)',
};

const labelStyle = {
  display: 'block',
  fontSize: '0.74rem',
  color: 'var(--rose-gold)',
  marginBottom: 4,
  letterSpacing: '0.05em',
};

export default function AdminEditor({
  open,
  onClose,
  content,
  onSaveContent,
  onResetContent,
  onApplyMigratedContent,
}) {
  const [unlocked, setUnlocked] = useState(false);
  const [passInput, setPassInput] = useState('');
  const [passError, setPassError] = useState('');
  const [tab, setTab] = useState('profile');
  const [draft, setDraft] = useState(() => structuredClone(content));
  const [savedMsg, setSavedMsg] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadingKey, setUploadingKey] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [migrating, setMigrating] = useState(false);
  const [migrateProgress, setMigrateProgress] = useState({ current: 0, total: 0, label: '' });
  const [migrateResult, setMigrateResult] = useState(null); // { type: 'success' | 'warning' | 'error', message: string }

  const cloudReady = isSupabaseConfigured();
  const localBreakdown = getLocalDataImageBreakdown(draft);
  const localPhotoCount = localBreakdown.total;

  const showTempMsg = (msg) => {
    setSavedMsg(msg);
    window.setTimeout(() => setSavedMsg(''), 3500);
  };

  const handleUnlock = (e) => {
    e.preventDefault();
    const expected = content.profile.adminPasscode || '1222';
    if (passInput === expected) {
      // Combine latest in-memory content with any unmigrated localStorage photos without erasing anything
      const latestLocal = loadContent();
      const base = structuredClone(content);
      const localMemories = (latestLocal.memories || []).filter((m) => isLocalDataImage(m.image));
      localMemories.forEach((lm) => {
        const idx = base.memories.findIndex((bm) => bm.id === lm.id);
        if (idx >= 0 && !/^https?:\/\//i.test(base.memories[idx].image || '')) {
          base.memories[idx] = lm;
        } else if (idx === -1) {
          base.memories.push(lm);
        }
      });
      (latestLocal.timeline || []).forEach((lt) => {
        if (!isLocalDataImage(lt.image)) return;
        const idx = base.timeline.findIndex((bt) => bt.id === lt.id);
        if (idx >= 0 && !/^https?:\/\//i.test(base.timeline[idx].image || '')) {
          base.timeline[idx] = lt;
        }
      });

      setDraft(base);
      setUnlocked(true);
      setPassError('');
      setUploadError('');
      setMigrateResult(null);
    } else {
      setPassError('Incorrect passcode.');
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setUploadError('');
    try {
      const result = await onSaveContent(draft);
      if (result?.error) {
        setUploadError(result.error);
        showTempMsg('Saved locally (cloud sync failed).');
      } else if (result?.cloudSynced) {
        showTempMsg('Saved & synced to all devices ❤️');
      } else {
        showTempMsg('Saved locally in this browser.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'forever-us-content.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImageFile = async (file, uploadKey, folder, applyUrl) => {
    if (!file) return;
    setUploadError('');
    setUploadingKey(uploadKey);

    try {
      if (cloudReady) {
        const publicUrl = await uploadPhotoToSupabase(file, folder);
        const updatedDraft = applyUrl(publicUrl);
        setDraft(updatedDraft);
        const result = await onSaveContent(updatedDraft);
        if (result?.cloudSynced) {
          showTempMsg('Photo uploaded to Supabase & synced ❤️');
        } else if (result?.error) {
          setUploadError(result.error);
        }
      } else {
        const dataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
          reader.onerror = () => reject(new Error('Could not read selected image file.'));
          reader.readAsDataURL(file);
        });
        if (dataUrl) {
          const updatedDraft = applyUrl(dataUrl);
          setDraft(updatedDraft);
          showTempMsg('Saved locally (configure Supabase for all devices).');
        }
      }
    } catch (err) {
      setUploadError(err?.message || 'Photo upload failed.');
    } finally {
      setUploadingKey('');
    }
  };

  const handleMigrateLocalPhotos = async () => {
    if (migrating) return;
    if (!cloudReady) {
      setMigrateResult({
        type: 'error',
        message:
          'Supabase environment variables (VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY) are missing. Add them in Vercel Settings → Environment Variables and redeploy, then click Migrate to Cloud again. Your local photos are safely preserved.',
      });
      return;
    }

    setMigrating(true);
    setUploadError('');
    setMigrateResult(null);
    setMigrateProgress({ current: 0, total: localPhotoCount, label: 'Preparing local photos...' });

    try {
      const result = await migrateLocalPhotosToCloud(draft, (progress) => {
        setMigrateProgress(progress);
      });

      setDraft(result.content);
      if (result.migratedCount > 0) {
        onApplyMigratedContent?.(result.content);
      }

      if (result.failedCount === 0 && result.migratedCount > 0) {
        setMigrateResult({
          type: 'success',
          message: `Migrated ${result.migratedCount} photo${
            result.migratedCount > 1 ? 's' : ''
          } to Supabase Cloud ❤️ Every device will now display them automatically.`,
        });
        showTempMsg('All local photos migrated to cloud ❤️');
      } else if (result.migratedCount > 0 && result.failedCount > 0) {
        setMigrateResult({
          type: 'warning',
          message: `Migrated ${result.migratedCount} of ${result.total} photos. ${
            result.failedCount
          } photo${
            result.failedCount > 1 ? 's' : ''
          } failed and remained safely preserved locally: ${result.errors.join(' | ')}`,
        });
      } else if (result.failedCount > 0) {
        setMigrateResult({
          type: 'error',
          message: `Migration failed — all local photos were kept safely untouched. Error: ${result.errors.join(
            ' | '
          )}`,
        });
      }
    } catch (err) {
      setMigrateResult({
        type: 'error',
        message: `Migration failed — all local photos were kept safely untouched. ${
          err?.message || ''
        }`,
      });
    } finally {
      setMigrating(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 'var(--z-modal)',
            background: 'rgba(8, 6, 17, 0.86)',
            backdropFilter: 'blur(16px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
          }}
          role="dialog"
          aria-modal="true"
          aria-label="Private Content Editor"
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel"
            style={{
              width: '100%',
              maxWidth: 840,
              maxHeight: '88dvh',
              borderRadius: 'var(--radius-lg)',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            }}
          >
            {/* Header */}
            <div
              style={{
                padding: '1.1rem 1.4rem',
                borderBottom: '1px solid rgba(255, 247, 252, 0.12)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <Lock size={17} color="#FF7EB6" />
                <div>
                  <h2 className="font-display" style={{ fontSize: '1.45rem' }}>
                    Private Content Editor
                  </h2>
                  <p style={{ fontSize: '0.72rem', color: 'var(--subtle-rose)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    {cloudReady ? (
                      <>
                        <Cloud size={12} color="#FF7EB6" />
                        <span>Supabase Cloud connected — uploads sync across all devices.</span>
                      </>
                    ) : (
                      <>
                        <CloudOff size={12} color="#D9A5A5" />
                        <span>Local mode — add Supabase env vars to sync photos across devices.</span>
                      </>
                    )}
                  </p>
                </div>
              </div>

              <button
                type="button"
                className="btn-ghost"
                onClick={onClose}
                style={{ width: 36, height: 36, padding: 0 }}
                aria-label="Close editor"
              >
                <X size={17} />
              </button>
            </div>

            {!unlocked ? (
              <form
                onSubmit={handleUnlock}
                style={{
                  padding: '2.2rem 1.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '1rem',
                  textAlign: 'center',
                }}
              >
                <p style={{ color: 'var(--muted-rose)', maxWidth: 420, fontSize: '0.9rem' }}>
                  Enter your local editor passcode (default: <code>1222</code>, configurable once
                  unlocked). Note: client-side passcodes only keep the editor tucked away from the
                  recipient UI and are not server authentication.
                </p>
                <input
                  type="password"
                  value={passInput}
                  onChange={(e) => setPassInput(e.target.value)}
                  placeholder="Enter passcode"
                  style={{ ...fieldStyle, maxWidth: 260, textAlign: 'center' }}
                  autoFocus
                />
                {passError && (
                  <p style={{ color: '#FF7EB6', fontSize: '0.82rem' }}>{passError}</p>
                )}
                <button type="submit" className="btn-luxury">
                  Unlock Editor
                </button>
              </form>
            ) : (
              <>
                {/* Tabs */}
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '0.4rem',
                    padding: '0.75rem 1.4rem',
                    borderBottom: '1px solid rgba(255, 247, 252, 0.1)',
                  }}
                >
                  {[
                    ['profile', 'Profile & Letter'],
                    ['timeline', 'Timeline'],
                    ['memories', 'Photo Gallery'],
                    ['messages', 'Secret Messages'],
                    ['quiz', 'Quiz'],
                    ['future', 'Future & Final'],
                  ].map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setTab(id)}
                      style={{
                        padding: '0.42rem 0.85rem',
                        borderRadius: 999,
                        border:
                          tab === id
                            ? '1px solid rgba(255, 126, 182, 0.8)'
                            : '1px solid rgba(255, 247, 252, 0.14)',
                        background:
                          tab === id ? 'rgba(255, 126, 182, 0.24)' : 'rgba(255, 247, 252, 0.04)',
                        color: '#FFF7FC',
                        fontSize: '0.78rem',
                        cursor: 'pointer',
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {/* Body */}
                <div
                  style={{
                    flex: 1,
                    overflowY: 'auto',
                    padding: '1.25rem 1.4rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1rem',
                  }}
                >
                  {/* Cloud status / migration banner (visible whenever local base64 photos exist) */}
                  {uploadError && (
                    <div
                      style={{
                        padding: '0.7rem 0.9rem',
                        borderRadius: 12,
                        background: 'rgba(255, 92, 141, 0.16)',
                        border: '1px solid rgba(255, 126, 182, 0.45)',
                        color: '#FFD4E6',
                        fontSize: '0.82rem',
                      }}
                    >
                      {uploadError}
                    </div>
                  )}

                  {migrateResult && (
                    <div
                      role="status"
                      style={{
                        padding: '0.78rem 1rem',
                        borderRadius: 12,
                        background:
                          migrateResult.type === 'success'
                            ? 'rgba(72, 213, 151, 0.14)'
                            : migrateResult.type === 'warning'
                            ? 'rgba(255, 196, 92, 0.14)'
                            : 'rgba(255, 92, 141, 0.16)',
                        border:
                          migrateResult.type === 'success'
                            ? '1px solid rgba(72, 213, 151, 0.45)'
                            : migrateResult.type === 'warning'
                            ? '1px solid rgba(255, 196, 92, 0.45)'
                            : '1px solid rgba(255, 126, 182, 0.45)',
                        color: '#FFF7FC',
                        fontSize: '0.82rem',
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '0.55rem',
                      }}
                    >
                      {migrateResult.type === 'success' ? (
                        <CheckCircle2 size={16} color="#5ce0a8" style={{ flexShrink: 0, marginTop: 2 }} />
                      ) : (
                        <AlertTriangle
                          size={16}
                          color={migrateResult.type === 'warning' ? '#ffd166' : '#ff7eb6'}
                          style={{ flexShrink: 0, marginTop: 2 }}
                        />
                      )}
                      <span>{migrateResult.message}</span>
                    </div>
                  )}

                  {localPhotoCount > 0 && (
                    <div
                      style={{
                        padding: '0.9rem 1rem',
                        borderRadius: 12,
                        background: 'rgba(188, 167, 255, 0.14)',
                        border: '1px solid rgba(188, 167, 255, 0.38)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.65rem',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '0.7rem',
                        }}
                      >
                        <div style={{ fontSize: '0.82rem', color: 'var(--soft-white)' }}>
                          <strong>{localPhotoCount}</strong> local-only photo
                          {localPhotoCount > 1 ? 's' : ''} found on this device
                          {localBreakdown.timelineCount > 0 || localBreakdown.memoryCount > 0
                            ? ` (Timeline: ${localBreakdown.timelineCount}, Gallery: ${localBreakdown.memoryCount})`
                            : ''}
                          .{' '}
                          <span style={{ color: 'var(--muted-rose)' }}>
                            {migrating
                              ? `Uploading ${migrateProgress.current} of ${migrateProgress.total}: ${migrateProgress.label}`
                              : cloudReady
                              ? 'Migrate to Supabase Cloud so every device can see them.'
                              : 'Configure Supabase env vars on Vercel, then click Migrate to Cloud.'}
                          </span>
                        </div>
                        <button
                          type="button"
                          className="btn-luxury"
                          onClick={handleMigrateLocalPhotos}
                          disabled={migrating}
                          style={{ padding: '0.48rem 1rem', fontSize: '0.78rem' }}
                        >
                          {migrating ? <Loader2 size={14} className="spin" /> : <Cloud size={14} />}
                          <span>{migrating ? 'Migrating...' : 'Migrate to Cloud'}</span>
                        </button>
                      </div>

                      {migrating && migrateProgress.total > 0 && (
                        <div
                          aria-label="Migration progress"
                          style={{
                            width: '100%',
                            height: 6,
                            borderRadius: 999,
                            background: 'rgba(255, 247, 252, 0.14)',
                            overflow: 'hidden',
                          }}
                        >
                          <div
                            style={{
                              width: `${Math.round(
                                (migrateProgress.current / migrateProgress.total) * 100
                              )}%`,
                              height: '100%',
                              background: 'var(--grad-romantic)',
                              transition: 'width 0.25s ease',
                            }}
                          />
                        </div>
                      )}
                    </div>
                  )}
                  {tab === 'profile' && (
                    <>
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                          gap: '0.85rem',
                        }}
                      >
                        <div>
                          <label style={labelStyle}>Recipient Full Name</label>
                          <input
                            style={fieldStyle}
                            value={draft.profile.recipientFullName}
                            onChange={(e) =>
                              setDraft((d) => ({
                                ...d,
                                profile: { ...d.profile, recipientFullName: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div>
                          <label style={labelStyle}>Short Name</label>
                          <input
                            style={fieldStyle}
                            value={draft.profile.recipientShortName}
                            onChange={(e) =>
                              setDraft((d) => ({
                                ...d,
                                profile: { ...d.profile, recipientShortName: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div>
                          <label style={labelStyle}>Exact Start Date (optional YYYY-MM-DD)</label>
                          <input
                            style={fieldStyle}
                            placeholder="YYYY-MM-DD (blank = no exact day counter)"
                            value={draft.profile.relationshipStartDate}
                            onChange={(e) =>
                              setDraft((d) => ({
                                ...d,
                                profile: { ...d.profile, relationshipStartDate: e.target.value },
                              }))
                            }
                          />
                        </div>
                        <div>
                          <label style={labelStyle}>Editor Passcode</label>
                          <input
                            style={fieldStyle}
                            value={draft.profile.adminPasscode}
                            onChange={(e) =>
                              setDraft((d) => ({
                                ...d,
                                profile: { ...d.profile, adminPasscode: e.target.value },
                              }))
                            }
                          />
                        </div>
                      </div>

                      <div>
                        <label style={labelStyle}>Music File Path (e.g. /music/our-song.mp3)</label>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                          <input
                            style={fieldStyle}
                            value={draft.profile.music.src}
                            onChange={(e) =>
                              setDraft((d) => ({
                                ...d,
                                profile: {
                                  ...d.profile,
                                  music: { ...d.profile.music, src: e.target.value },
                                },
                              }))
                            }
                          />
                          <input
                            style={fieldStyle}
                            value={draft.profile.music.title}
                            onChange={(e) =>
                              setDraft((d) => ({
                                ...d,
                                profile: {
                                  ...d.profile,
                                  music: { ...d.profile.music, title: e.target.value },
                                },
                              }))
                            }
                          />
                        </div>
                      </div>

                      <div>
                        <label style={labelStyle}>Love Letter Paragraphs (one paragraph per line)</label>
                        <textarea
                          rows={7}
                          style={{ ...fieldStyle, resize: 'vertical', lineHeight: 1.5 }}
                          value={draft.profile.loveLetter.paragraphs.join('\n\n')}
                          onChange={(e) =>
                            setDraft((d) => ({
                              ...d,
                              profile: {
                                ...d.profile,
                                loveLetter: {
                                  ...d.profile.loveLetter,
                                  paragraphs: e.target.value
                                    .split(/\n{2,}/)
                                    .map((p) => p.trim())
                                    .filter(Boolean),
                                },
                              },
                            }))
                          }
                        />
                      </div>

                      <div>
                        <label style={labelStyle}>Birthday Message (After Blowing Candles)</label>
                        <textarea
                          rows={3}
                          style={fieldStyle}
                          value={draft.profile.celebration.afterWishMessage}
                          onChange={(e) =>
                            setDraft((d) => ({
                              ...d,
                              profile: {
                                ...d.profile,
                                celebration: {
                                  ...d.profile.celebration,
                                  afterWishMessage: e.target.value,
                                },
                              },
                            }))
                          }
                        />
                      </div>
                    </>
                  )}

                  {tab === 'timeline' &&
                    draft.timeline.map((item, idx) => (
                      <div
                        key={item.id}
                        className="glass-panel-soft"
                        style={{ padding: '1rem', borderRadius: 14, display: 'grid', gap: '0.6rem' }}
                      >
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
                          <input
                            style={fieldStyle}
                            value={item.title}
                            onChange={(e) =>
                              setDraft((d) => {
                                const next = [...d.timeline];
                                next[idx] = { ...next[idx], title: e.target.value };
                                return { ...d, timeline: next };
                              })
                            }
                          />
                          <input
                            style={fieldStyle}
                            value={item.date}
                            onChange={(e) =>
                              setDraft((d) => {
                                const next = [...d.timeline];
                                next[idx] = { ...next[idx], date: e.target.value };
                                return { ...d, timeline: next };
                              })
                            }
                          />
                        </div>
                        <textarea
                          rows={2}
                          style={fieldStyle}
                          value={item.description}
                          onChange={(e) =>
                            setDraft((d) => {
                              const next = [...d.timeline];
                              next[idx] = { ...next[idx], description: e.target.value };
                              return { ...d, timeline: next };
                            })
                          }
                        />
                        <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
                          {resolveMemoryImage(item.image) ? (
                            <img
                              src={resolveMemoryImage(item.image)}
                              alt={item.title}
                              style={{
                                width: 44,
                                height: 44,
                                objectFit: 'cover',
                                borderRadius: 8,
                                border: '1px solid rgba(255,126,182,0.3)',
                                flexShrink: 0,
                                background: '#080611',
                              }}
                            />
                          ) : (
                            <div
                              style={{
                                width: 44,
                                height: 44,
                                borderRadius: 8,
                                border: '1px solid rgba(255,126,182,0.2)',
                                flexShrink: 0,
                                background: '#080611',
                              }}
                            />
                          )}
                          <input
                            style={fieldStyle}
                            value={item.image.startsWith('data:') ? '[Local device image — migrate or re-upload]' : item.image}
                            onChange={(e) =>
                              setDraft((d) => {
                                const next = [...d.timeline];
                                next[idx] = { ...next[idx], image: e.target.value };
                                return { ...d, timeline: next };
                              })
                            }
                          />
                          <label
                            className="btn-ghost"
                            style={{
                              cursor: uploadingKey ? 'wait' : 'pointer',
                              flexShrink: 0,
                              opacity: uploadingKey === `timeline-${idx}` ? 0.7 : 1,
                            }}
                          >
                            {uploadingKey === `timeline-${idx}` ? (
                              <Loader2 size={14} className="spin" />
                            ) : (
                              <Upload size={14} />
                            )}
                            <span>{uploadingKey === `timeline-${idx}` ? 'Uploading...' : 'Photo'}</span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp,image/*"
                              hidden
                              disabled={Boolean(uploadingKey)}
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                e.target.value = '';
                                handleImageFile(file, `timeline-${idx}`, 'timeline', (url) => {
                                  const next = [...draft.timeline];
                                  next[idx] = { ...next[idx], image: url };
                                  return { ...draft, timeline: next };
                                });
                              }}
                            />
                          </label>
                        </div>
                      </div>
                    ))}

                  {tab === 'memories' && (
                    <>
                      {draft.memories.map((mem, idx) => (
                        <div
                          key={mem.id}
                          className="glass-panel-soft"
                          style={{ padding: '1rem', borderRadius: 14, display: 'grid', gap: '0.6rem' }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                            <input
                              style={fieldStyle}
                              value={mem.title}
                              onChange={(e) =>
                                setDraft((d) => {
                                  const next = [...d.memories];
                                  next[idx] = { ...next[idx], title: e.target.value };
                                  return { ...d, memories: next };
                                })
                              }
                            />
                            <button
                              type="button"
                              className="btn-ghost"
                              onClick={() =>
                                setDraft((d) => ({
                                  ...d,
                                  memories: d.memories.filter((_, i) => i !== idx),
                                }))
                              }
                              aria-label="Remove photo"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '0.5rem' }}>
                            <input
                              style={fieldStyle}
                              placeholder="Caption"
                              value={mem.caption}
                              onChange={(e) =>
                                setDraft((d) => {
                                  const next = [...d.memories];
                                  next[idx] = { ...next[idx], caption: e.target.value };
                                  return { ...d, memories: next };
                                })
                              }
                            />
                            <input
                              style={fieldStyle}
                              placeholder="Date label"
                              value={mem.dateLabel || ''}
                              onChange={(e) =>
                                setDraft((d) => {
                                  const next = [...d.memories];
                                  next[idx] = { ...next[idx], dateLabel: e.target.value };
                                  return { ...d, memories: next };
                                })
                              }
                            />
                          </div>
                          <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
                            {resolveMemoryImage(mem.image) ? (
                              <img
                                src={resolveMemoryImage(mem.image)}
                                alt={mem.title}
                                style={{
                                  width: 44,
                                  height: 44,
                                  objectFit: 'cover',
                                  borderRadius: 8,
                                  border: '1px solid rgba(255,126,182,0.3)',
                                  flexShrink: 0,
                                  background: '#080611',
                                }}
                              />
                            ) : (
                              <div
                                style={{
                                  width: 44,
                                  height: 44,
                                  borderRadius: 8,
                                  border: '1px solid rgba(255,126,182,0.2)',
                                  flexShrink: 0,
                                  background: '#080611',
                                }}
                              />
                            )}
                            <input
                              style={fieldStyle}
                              value={mem.image.startsWith('data:') ? '[Local device image — migrate or re-upload]' : mem.image}
                              onChange={(e) =>
                                setDraft((d) => {
                                  const next = [...d.memories];
                                  next[idx] = { ...next[idx], image: e.target.value };
                                  return { ...d, memories: next };
                                })
                              }
                            />
                            <label
                              className="btn-ghost"
                              style={{
                                cursor: uploadingKey ? 'wait' : 'pointer',
                                flexShrink: 0,
                                opacity: uploadingKey === `memory-${idx}` ? 0.7 : 1,
                              }}
                            >
                              {uploadingKey === `memory-${idx}` ? (
                                <Loader2 size={14} className="spin" />
                              ) : (
                                <Upload size={14} />
                              )}
                              <span>{uploadingKey === `memory-${idx}` ? 'Uploading...' : 'Upload'}</span>
                              <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp,image/*"
                                hidden
                                disabled={Boolean(uploadingKey)}
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  e.target.value = '';
                                  handleImageFile(file, `memory-${idx}`, 'gallery', (url) => {
                                    const next = [...draft.memories];
                                    next[idx] = { ...next[idx], image: url };
                                    return { ...draft, memories: next };
                                  });
                                }}
                              />
                            </label>
                          </div>
                        </div>
                      ))}

                      <button
                        type="button"
                        className="btn-ghost"
                        onClick={() =>
                          setDraft((d) => ({
                            ...d,
                            memories: [
                              ...d.memories,
                              {
                                id: `mem-${Date.now()}`,
                                image: 'gallery-01-portrait.svg',
                                title: 'New Memory',
                                caption: 'Write a romantic caption here.',
                                dateLabel: 'Editable Date',
                                rotation: 0,
                              },
                            ],
                          }))
                        }
                      >
                        <Plus size={15} />
                        Add Photo Card
                      </button>
                    </>
                  )}

                  {tab === 'messages' &&
                    draft.loveMessages.map((msg, idx) => (
                      <div
                        key={msg.id}
                        className="glass-panel-soft"
                        style={{ padding: '1rem', borderRadius: 14, display: 'grid', gap: '0.55rem' }}
                      >
                        <input
                          style={fieldStyle}
                          value={msg.title}
                          onChange={(e) =>
                            setDraft((d) => {
                              const next = [...d.loveMessages];
                              next[idx] = { ...next[idx], title: e.target.value };
                              return { ...d, loveMessages: next };
                            })
                          }
                        />
                        <textarea
                          rows={3}
                          style={fieldStyle}
                          value={msg.message}
                          onChange={(e) =>
                            setDraft((d) => {
                              const next = [...d.loveMessages];
                              next[idx] = { ...next[idx], message: e.target.value };
                              return { ...d, loveMessages: next };
                            })
                          }
                        />
                      </div>
                    ))}

                  {tab === 'quiz' &&
                    draft.quiz.questions.map((q, qIdx) => (
                      <div
                        key={q.id}
                        className="glass-panel-soft"
                        style={{ padding: '1rem', borderRadius: 14, display: 'grid', gap: '0.6rem' }}
                      >
                        <label style={labelStyle}>Question {qIdx + 1}</label>
                        <input
                          style={fieldStyle}
                          value={q.question}
                          onChange={(e) =>
                            setDraft((d) => {
                              const next = [...d.quiz.questions];
                              next[qIdx] = { ...next[qIdx], question: e.target.value };
                              return { ...d, quiz: { ...d.quiz, questions: next } };
                            })
                          }
                        />
                        {q.options.map((opt, oIdx) => (
                          <div
                            key={oIdx}
                            style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: '0.5rem' }}
                          >
                            <input
                              style={fieldStyle}
                              value={opt.label}
                              onChange={(e) =>
                                setDraft((d) => {
                                  const nextQ = [...d.quiz.questions];
                                  const nextOpts = [...nextQ[qIdx].options];
                                  nextOpts[oIdx] = { ...nextOpts[oIdx], label: e.target.value };
                                  nextQ[qIdx] = { ...nextQ[qIdx], options: nextOpts };
                                  return { ...d, quiz: { ...d.quiz, questions: nextQ } };
                                })
                              }
                            />
                            <input
                              style={fieldStyle}
                              value={opt.reply}
                              onChange={(e) =>
                                setDraft((d) => {
                                  const nextQ = [...d.quiz.questions];
                                  const nextOpts = [...nextQ[qIdx].options];
                                  nextOpts[oIdx] = { ...nextOpts[oIdx], reply: e.target.value };
                                  nextQ[qIdx] = { ...nextQ[qIdx], options: nextOpts };
                                  return { ...d, quiz: { ...d.quiz, questions: nextQ } };
                                })
                              }
                            />
                          </div>
                        ))}
                      </div>
                    ))}

                  {tab === 'future' && (
                    <>
                      <div>
                        <label style={labelStyle}>Promise Letter Lines (one per line)</label>
                        <textarea
                          rows={5}
                          style={fieldStyle}
                          value={draft.futureDreams.promiseLetter.lines.join('\n')}
                          onChange={(e) =>
                            setDraft((d) => ({
                              ...d,
                              futureDreams: {
                                ...d.futureDreams,
                                promiseLetter: {
                                  ...d.futureDreams.promiseLetter,
                                  lines: e.target.value.split('\n').filter(Boolean),
                                },
                              },
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label style={labelStyle}>Final Surprise Reveal Lines (one per line)</label>
                        <textarea
                          rows={5}
                          style={fieldStyle}
                          value={draft.profile.finalSurprise.lines.join('\n')}
                          onChange={(e) =>
                            setDraft((d) => ({
                              ...d,
                              profile: {
                                ...d.profile,
                                finalSurprise: {
                                  ...d.profile.finalSurprise,
                                  lines: e.target.value.split('\n').filter(Boolean),
                                },
                              },
                            }))
                          }
                        />
                      </div>
                      <div>
                        <label style={labelStyle}>Final Declaration</label>
                        <input
                          style={fieldStyle}
                          value={draft.profile.finalSurprise.finalDeclaration}
                          onChange={(e) =>
                            setDraft((d) => ({
                              ...d,
                              profile: {
                                ...d.profile,
                                finalSurprise: {
                                  ...d.profile.finalSurprise,
                                  finalDeclaration: e.target.value,
                                },
                              },
                            }))
                          }
                        />
                      </div>
                    </>
                  )}
                </div>

                {/* Footer Actions */}
                <div
                  style={{
                    padding: '0.9rem 1.4rem',
                    borderTop: '1px solid rgba(255, 247, 252, 0.12)',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.6rem',
                  }}
                >
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn-ghost"
                      onClick={async () => {
                        const fresh = await onResetContent();
                        setDraft(structuredClone(fresh));
                        showTempMsg('Reset to defaults.');
                      }}
                    >
                      <RotateCcw size={14} />
                      Reset Defaults
                    </button>
                    <button type="button" className="btn-ghost" onClick={handleExport}>
                      <Download size={14} />
                      Export JSON
                    </button>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    {savedMsg && (
                      <span style={{ fontSize: '0.78rem', color: '#FF7EB6' }}>{savedMsg}</span>
                    )}
                    <button
                      type="button"
                      className="btn-luxury"
                      onClick={handleSave}
                      disabled={saving || Boolean(uploadingKey)}
                    >
                      {saving ? <Loader2 size={15} className="spin" /> : <Save size={15} />}
                      <span>{saving ? 'Syncing...' : 'Save Changes'}</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
