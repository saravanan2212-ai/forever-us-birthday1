import { DEFAULT_PROFILE } from '../data/profile';
import { DEFAULT_TIMELINE } from '../data/timeline';
import { DEFAULT_MEMORIES } from '../data/memories';
import { DEFAULT_LOVE_MESSAGES } from '../data/loveMessages';
import { DEFAULT_QUIZ } from '../data/quiz';
import { DEFAULT_FUTURE_DREAMS } from '../data/futureDreams';
import {
  fetchCloudContent,
  isSupabaseConfigured,
  saveCloudContent,
  uploadDataUrlToSupabase,
} from './supabaseClient';

export const STORAGE_KEY = 'forever_us_custom_content_v1';

export function isLocalDataImage(src) {
  return typeof src === 'string' && /^data:/i.test(src.trim());
}

export function getDefaultContent() {
  return {
    profile: DEFAULT_PROFILE,
    timeline: DEFAULT_TIMELINE,
    memories: DEFAULT_MEMORIES,
    loveMessages: DEFAULT_LOVE_MESSAGES,
    quiz: DEFAULT_QUIZ,
    futureDreams: DEFAULT_FUTURE_DREAMS,
  };
}

function deepMergeProfile(base, override) {
  if (!override) return base;
  return {
    ...base,
    ...override,
    envelope: { ...base.envelope, ...(override.envelope || {}) },
    loveLetter: { ...base.loveLetter, ...(override.loveLetter || {}) },
    yearsSection: { ...base.yearsSection, ...(override.yearsSection || {}) },
    celebration: { ...base.celebration, ...(override.celebration || {}) },
    finalSurprise: { ...base.finalSurprise, ...(override.finalSurprise || {}) },
    music: { ...base.music, ...(override.music || {}) },
  };
}

export function mergeWithDefaults(parsed) {
  const defaults = getDefaultContent();
  if (!parsed || typeof parsed !== 'object') return defaults;

  return {
    profile: deepMergeProfile(defaults.profile, parsed.profile),
    timeline:
      Array.isArray(parsed.timeline) && parsed.timeline.length
        ? parsed.timeline
        : defaults.timeline,
    memories:
      Array.isArray(parsed.memories) && parsed.memories.length
        ? parsed.memories
        : defaults.memories,
    loveMessages:
      Array.isArray(parsed.loveMessages) && parsed.loveMessages.length
        ? parsed.loveMessages
        : defaults.loveMessages,
    quiz: parsed.quiz?.questions ? { ...defaults.quiz, ...parsed.quiz } : defaults.quiz,
    futureDreams: parsed.futureDreams
      ? {
          ...defaults.futureDreams,
          ...parsed.futureDreams,
          promiseLetter: {
            ...defaults.futureDreams.promiseLetter,
            ...(parsed.futureDreams.promiseLetter || {}),
          },
        }
      : defaults.futureDreams,
  };
}

export function loadContent() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultContent();
    return mergeWithDefaults(JSON.parse(raw));
  } catch {
    return getDefaultContent();
  }
}

export function saveContent(content) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(content));
    return true;
  } catch {
    return false;
  }
}

export async function saveContentAndSync(content) {
  const localSaved = saveContent(content);
  if (!isSupabaseConfigured()) {
    return { localSaved, cloudSynced: false, error: null };
  }
  try {
    await saveCloudContent(content);
    return { localSaved, cloudSynced: true, error: null };
  } catch (err) {
    return {
      localSaved,
      cloudSynced: false,
      error: err?.message || 'Cloud sync failed.',
    };
  }
}

function preserveLocalDataPhotos(target, localSnapshot) {
  if (!localSnapshot) return target;
  const result = structuredClone(target);

  const localDataMemories = (localSnapshot.memories || []).filter(
    (m) =>
      isLocalDataImage(m.image) &&
      !result.memories.some((rm) => rm.id === m.id && /^https?:\/\//i.test(rm.image || ''))
  );

  if (localDataMemories.length > 0) {
    const existingIds = new Set(result.memories.map((m) => m.id));
    localDataMemories.forEach((lm) => {
      if (existingIds.has(lm.id)) {
        result.memories = result.memories.map((rm) => (rm.id === lm.id ? lm : rm));
      } else {
        result.memories = [...result.memories, lm];
      }
    });
  }

  const localDataTimeline = (localSnapshot.timeline || []).filter((t) =>
    isLocalDataImage(t.image)
  );
  if (localDataTimeline.length > 0) {
    result.timeline = result.timeline.map((rt) => {
      if (/^https?:\/\//i.test(rt.image || '')) return rt;
      const localMatch = localDataTimeline.find((lt) => lt.id === rt.id);
      return localMatch || rt;
    });
  }

  return result;
}

export async function loadCloudSyncedContent(localSnapshot) {
  if (!isSupabaseConfigured()) return null;
  const remote = await fetchCloudContent();
  if (!remote) return null;

  const mergedRemote = preserveLocalDataPhotos(mergeWithDefaults(remote), localSnapshot);
  saveContent(mergedRemote);
  return mergedRemote;
}

export function getLocalDataImageBreakdown(content) {
  if (!content) return { total: 0, timelineCount: 0, memoryCount: 0 };
  const timelineCount = (content.timeline || []).filter((t) =>
    isLocalDataImage(t.image)
  ).length;
  const memoryCount = (content.memories || []).filter((m) =>
    isLocalDataImage(m.image)
  ).length;
  return {
    total: timelineCount + memoryCount,
    timelineCount,
    memoryCount,
  };
}

export function countLocalDataImages(content) {
  return getLocalDataImageBreakdown(content).total;
}

/**
 * Safely uploads each local base64 photo to Supabase Storage BEFORE replacing its
 * local reference. Never deletes or clears any local photo if an upload fails.
 */
export async function migrateLocalPhotosToCloud(content, onProgress) {
  if (!isSupabaseConfigured()) {
    throw new Error(
      'Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in Vercel and redeploy.'
    );
  }

  const next = structuredClone(content);
  const { total } = getLocalDataImageBreakdown(next);
  if (total === 0) {
    return {
      content: next,
      migratedCount: 0,
      failedCount: 0,
      total: 0,
      errors: [],
    };
  }

  let attempted = 0;
  let migratedCount = 0;
  const errors = [];

  for (let i = 0; i < (next.timeline || []).length; i += 1) {
    const item = next.timeline[i];
    if (isLocalDataImage(item.image)) {
      attempted += 1;
      onProgress?.({ current: attempted, total, label: item.title || `Timeline #${i + 1}` });
      try {
        const publicUrl = await uploadDataUrlToSupabase(
          item.image,
          item.id || `timeline-${i + 1}`
        );
        if (!publicUrl || !/^https?:\/\//i.test(publicUrl)) {
          throw new Error('Invalid cloud URL returned after upload.');
        }
        next.timeline[i] = { ...item, image: publicUrl };
        migratedCount += 1;
      } catch (err) {
        // Keep original local base64 photo intact on failure
        errors.push(`${item.title || `Timeline #${i + 1}`}: ${err?.message || 'Upload failed'}`);
      }
    }
  }

  for (let i = 0; i < (next.memories || []).length; i += 1) {
    const mem = next.memories[i];
    if (isLocalDataImage(mem.image)) {
      attempted += 1;
      onProgress?.({ current: attempted, total, label: mem.title || `Gallery #${i + 1}` });
      try {
        const publicUrl = await uploadDataUrlToSupabase(
          mem.image,
          mem.id || `memory-${i + 1}`
        );
        if (!publicUrl || !/^https?:\/\//i.test(publicUrl)) {
          throw new Error('Invalid cloud URL returned after upload.');
        }
        next.memories[i] = { ...mem, image: publicUrl };
        migratedCount += 1;
      } catch (err) {
        // Keep original local base64 photo intact on failure
        errors.push(`${mem.title || `Gallery #${i + 1}`}: ${err?.message || 'Upload failed'}`);
      }
    }
  }

  // Only persist & sync if at least one photo was actually uploaded to Supabase
  if (migratedCount > 0) {
    saveContent(next);
    try {
      await saveCloudContent(next);
    } catch (syncErr) {
      errors.push(`Cloud manifest sync: ${syncErr?.message || 'Failed to save site-content.json'}`);
    }
  }

  return {
    content: next,
    migratedCount,
    failedCount: errors.length,
    total,
    errors,
  };
}

export function resetContent() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  return getDefaultContent();
}
