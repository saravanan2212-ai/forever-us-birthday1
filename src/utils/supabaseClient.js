import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL?.trim() || '';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || '';
export const SUPABASE_BUCKET =
  import.meta.env.VITE_SUPABASE_BUCKET?.trim() || 'forever-us-media';

const CONTENT_MANIFEST_PATH = 'content/site-content.json';

export function isSupabaseConfigured() {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

export const supabase = isSupabaseConfigured()
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

function sanitizeFilename(name) {
  return (name || 'memory')
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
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

/**
 * Uploads an image File/Blob to Supabase Storage and returns its permanent public URL.
 */
export async function uploadPhotoToSupabase(file, folder = 'photos') {
  if (!supabase) {
    throw new Error(
      'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in Vercel and redeploy.'
    );
  }

  const ext = file.name?.includes('.')
    ? file.name.split('.').pop().toLowerCase()
    : getExtensionFromMime(file.type);
  const baseName = sanitizeFilename(file.name?.replace(/\.[^.]+$/, '') || 'memory');
  const uniqueId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const filePath = `${folder}/${uniqueId}-${baseName}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(SUPABASE_BUCKET)
    .upload(filePath, file, {
      cacheControl: '31536000',
      upsert: false,
      contentType: file.type || 'image/jpeg',
    });

  if (uploadError) {
    throw new Error(uploadError.message || 'Failed to upload photo to Supabase Storage.');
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
  const file = new File([blob], `${sanitizeFilename(nameHint)}.${ext}`, {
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
    throw new Error(error.message || 'Failed to sync content to Supabase Storage.');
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
