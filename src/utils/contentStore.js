import { DEFAULT_PROFILE } from '../data/profile';
import { DEFAULT_TIMELINE } from '../data/timeline';
import { DEFAULT_MEMORIES } from '../data/memories';
import { DEFAULT_LOVE_MESSAGES } from '../data/loveMessages';
import { DEFAULT_QUIZ } from '../data/quiz';
import { DEFAULT_FUTURE_DREAMS } from '../data/futureDreams';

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

export function loadContent() {
  const defaults = getDefaultContent();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    return {
      profile: deepMergeProfile(defaults.profile, parsed.profile),
      timeline: Array.isArray(parsed.timeline) && parsed.timeline.length ? parsed.timeline : defaults.timeline,
      memories: Array.isArray(parsed.memories) && parsed.memories.length ? parsed.memories : defaults.memories,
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
  } catch {
    return defaults;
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

export function resetContent() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  return getDefaultContent();
}
