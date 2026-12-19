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

export async function loadCloudSyncedContent(localSnapshot) {
  if (!isSupabaseConfigured()) return null;
  const remote = await fetchCloudContent();
  if (!remote) return null;

  const mergedRemote = mergeWithDefaults(remote);

  // Preserve any unmigrated local-only data: photos so a phone doesn't lose them
  // before migration completes; once migrated, remote URLs win across all devices.
  const localDataMemories = (localSnapshot?.memories || []).filter(
    (m) =>
      typeof m.image === 'string' &&
      m.image.startsWith('data:') &&
      !mergedRemote.memories.some((rm) => rm.id === m.id && rm.image?.startsWith('http'))
  );

  if (localDataMemories.length > 0) {
    const existingIds = new Set(mergedRemote.memories.map((m) => m.id));
    localDataMemories.forEach((lm) => {
      if (existingIds.has(lm.id)) {
        mergedRemote.memories = mergedRemote.memories.map((rm) =>
          rm.id === lm.id ? lm : rm
        );
      } else {
        mergedRemote.memories = [...mergedRemote.memories, lm];
      }
    });
  }

  const localDataTimeline = (localSnapshot?.timeline || []).filter(
    (t) => typeof t.image === 'string' && t.image.startsWith('data:')
  );
  if (localDataTimeline.length > 0) {
    mergedRemote.timeline = mergedRemote.timeline.map((rt) => {
      if (rt.image?.startsWith('http')) return rt;
      const localMatch = localDataTimeline.find((lt) => lt.id === rt.id);
      return localMatch || rt;
    });
  }

  saveContent(mergedRemote);
  return mergedRemote;
}

export function countLocalDataImages(content) {
  if (!content) return 0;
  const timelineCount = (content.timeline || []).filter(
    (t) => typeof t.image === 'string' && t.image.startsWith('data:')
  ).length;
  const memoryCount = (content.memories || []).filter(
    (m) => typeof m.image === 'string' && m.image.startsWith('data:')
  ).length;
  return timelineCount + memoryCount;
}

/**
 * Converts existing base64 data: URLs in timeline & memories into permanent
 * Supabase Storage public URLs and syncs the updated manifest to the cloud.
 */
export async function migrateLocalPhotosToCloud(content, onProgress) {
  if (!isSupabaseConfigured()) {
    throw new Error('Configure Supabase environment variables before migrating.');
  }

  const next = structuredClone(content);
  const total = countLocalDataImages(next);
  let done = 0;

  for (let i = 0; i < (next.timeline || []).length; i += 1) {
    const item = next.timeline[i];
    if (typeof item.image === 'string' && item.image.startsWith('data:')) {
      const publicUrl = await uploadDataUrlToSupabase(item.image, item.id || `timeline-${i}`);
      next.timeline[i] = { ...item, image: publicUrl };
      done += 1;
      onProgress?.(done, total);
    }
  }

  for (let i = 0; i < (next.memories || []).length; i += 1) {
    const mem = next.memories[i];
    if (typeof mem.image === 'string' && mem.image.startsWith('data:')) {
      const publicUrl = await uploadDataUrlToSupabase(mem.image, mem.id || `memory-${i}`);
      next.memories[i] = { ...mem, image: publicUrl };
      done += 1;
      onProgress?.(done, total);
    }
  }

  saveContent(next);
  await saveCloudContent(next);
  return next;
}

export function resetContent() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  return getDefaultContent();
}
