import { createClient } from '@supabase/supabase-js';

function stripSurroundingQuotes(value) {
  return (value || '').trim().replace(/^["']+|["']+$/g, '').trim();
}

export function normalizeSupabaseUrl(rawUrl) {
  const cleaned = stripSurroundingQuotes(rawUrl);
  if (!cleaned) return '';
  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return '';
    }
    // Always use the bare project origin (e.g. https://<ref>.supabase.co) so
    // an accidental /rest/v1 or /storage/v1 suffix in env vars never routes
    // storage requests into PostgREST (which triggers PGRST125 invalid path).
    return parsed.origin;
  } catch {
    return '';
  }
}

export function normalizeBucketName(rawBucket) {
  const cleaned = stripSurroundingQuotes(rawBucket)
    .replace(/^\/+|\/+$/g, '')
    .split('/')[0]
    .trim();
  return cleaned || 'forever-us-media';
}

const SUPABASE_URL = normalizeSupabaseUrl(import.meta.env.VITE_SUPABASE_URL);
const SUPABASE_ANON_KEY = stripSurroundingQuotes(import.meta.env.VITE_SUPABASE_ANON_KEY);
export const SUPABASE_BUCKET = normalizeBucketName(import.meta.env.VITE_SUPABASE_BUCKET);

const CONTENT_MANIFEST_PATH = 'content/site-content.json';

export function isSupabaseConfigured() {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

export const supabase = isSupabaseConfigured()
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

function sanitizePathSegment(name, fallback = 'memory') {
  const cleaned = (name || '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return cleaned || fallback;
}

function getExtensionFromMime(mimeType, fallback = 'jpg') {
  if (!mimeType) return fallback;
  if (mimeType.includes('png')) return 'png';
  if (mimeType.includes('webp')) return 'webp';
  if (mimeType.includes('gif')) return 'gif';
  if (mimeType.includes('svg')) return 'svg';
  if (mimeType.includes('heic')) return 'heic';
  return 'jpg';
}

/**
 * Builds a clean, relative Supabase Storage object path (no leading slash,
 * no empty segments, no full URL, and safe ASCII filename/extension).
 */
export function buildStorageObjectPath(file, folder = 'photos') {
  const cleanFolder = sanitizePathSegment(folder, 'photos');

  const rawName = typeof file?.name === 'string' ? file.name.trim() : '';
  const lastDot = rawName.lastIndexOf('.');
  const rawBase = lastDot > 0 ? rawName.slice(0, lastDot) : rawName;
  const rawExt = lastDot > 0 ? rawName.slice(lastDot + 1) : '';

  const safeExt =
    rawExt.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 10) ||
    getExtensionFromMime(file?.type);
  const safeBase = sanitizePathSegment(rawBase, 'memory');
  const uniqueId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  const objectPath = `${cleanFolder}/${uniqueId}-${safeBase}.${safeExt}`
    .replace(/^\/+|\/+$/g, '')
    .replace(/\/+/g, '/');

  if (!objectPath || objectPath.startsWith('http') || objectPath.includes('..')) {
    throw new Error('Generated an invalid storage object path.');
  }

  return objectPath;
}

/**
 * Reliable cross-browser converter from base64 data: URL to Blob
 * (avoids mobile WebView fetch(dataUrl) length limits).
 */
export function dataUrlToBlob(dataUrl) {
  const trimmed = (dataUrl || '').trim();
  const commaIdx = trimmed.indexOf(',');
  if (commaIdx === -1) {
    throw new Error('Invalid local image data format.');
  }

  const header = trimmed.slice(0, commaIdx);
  const body = trimmed.slice(commaIdx + 1);
  const mimeMatch = header.match(/data:([^;]+)/i);
  const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';

  if (/;base64/i.test(header)) {
    const binaryStr = window.atob(body);
    const len = binaryStr.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i += 1) {
      bytes[i] = binaryStr.charCodeAt(i);
    }
    return new Blob([bytes], { type: mimeType });
  }

  const decoded = decodeURIComponent(body);
  return new Blob([decoded], { type: mimeType });
}

function formatStorageError(err, contextLabel) {
  const msg = err?.message || `Failed to ${contextLabel} in Supabase Storage.`;
  if (/invalid path specified in request url/i.test(msg)) {
    return `${msg} Verify VITE_SUPABASE_URL is your project root (https://<project-ref>.supabase.co, without /rest/v1) and VITE_SUPABASE_BUCKET="${SUPABASE_BUCKET}".`;
  }
  return msg;
}

/**
 * Uploads an image File/Blob to Supabase Storage and returns its permanent public URL.
 */
export async function uploadPhotoToSupabase(file, folder = 'photos') {
  if (!supabase) {
    throw new Error(
      'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in Vercel and redeploy.'
    );
  }
  if (!file) {
    throw new Error('No image file selected for upload.');
  }

  const filePath = buildStorageObjectPath(file, folder);

  const { error: uploadError } = await supabase.storage
    .from(SUPABASE_BUCKET)
    .upload(filePath, file, {
      cacheControl: '31536000',
      upsert: false,
      contentType: file.type || 'image/jpeg',
    });

  if (uploadError) {
    throw new Error(formatStorageError(uploadError, 'upload photo'));
  }

  const { data } = supabase.storage.from(SUPABASE_BUCKET).getPublicUrl(filePath);
  if (!data?.publicUrl) {
    throw new Error('Could not generate public URL for uploaded photo.');
  }

  return data.publicUrl;
}

/**
 * Converts a local base64 data URL (e.g. from older localStorage uploads) into a File
 * and uploads it to Supabase Storage, returning the permanent public URL.
 */
export async function uploadDataUrlToSupabase(dataUrl, nameHint = 'migrated-photo') {
  if (!dataUrl || !/^data:/i.test(dataUrl.trim())) return dataUrl;
  const blob = dataUrlToBlob(dataUrl);
  const ext = getExtensionFromMime(blob.type);
  const safeHint = sanitizePathSegment(nameHint, 'migrated-photo');
  const file = new File([blob], `${safeHint}.${ext}`, {
    type: blob.type || 'image/jpeg',
  });
  return uploadPhotoToSupabase(file, 'migrated');
}

/**
 * Publishes the shared site content JSON (including photo URLs, captions, timeline, etc.)
 * to Supabase Storage so every device automatically receives the latest memories.
 */
export async function saveCloudContent(content) {
  if (!supabase) return false;

  const payload = JSON.stringify(
    {
      ...content,
      _syncedAt: new Date().toISOString(),
    },
    null,
    2
  );

  const blob = new Blob([payload], { type: 'application/json' });
  const { error } = await supabase.storage
    .from(SUPABASE_BUCKET)
    .upload(CONTENT_MANIFEST_PATH, blob, {
      cacheControl: '0',
      upsert: true,
      contentType: 'application/json',
    });

  if (error) {
    throw new Error(formatStorageError(error, 'sync content'));
  }

  return true;
}

/**
 * Fetches the shared site content JSON from Supabase Storage (bypassing CDN/browser cache)
 * so any device opening the website sees all uploaded photos and edits automatically.
 */
export async function fetchCloudContent() {
  if (!supabase) return null;

  const { data } = supabase.storage.from(SUPABASE_BUCKET).getPublicUrl(CONTENT_MANIFEST_PATH);
  if (!data?.publicUrl) return null;

  try {
    const bustUrl = `${data.publicUrl}?t=${Date.now()}`;
    const res = await fetch(bustUrl, { cache: 'no-store' });
    if (!res.ok) return null;
    const json = await res.json();
    if (!json || typeof json !== 'object') return null;
    return json;
  } catch {
    return null;
  }
}
