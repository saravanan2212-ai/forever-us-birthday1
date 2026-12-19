import { useMemo } from 'react';

// Eagerly bundle local assets from src/assets/memories (supports JPG, PNG, WebP, SVG)
const bundledMemories = import.meta.glob('../assets/memories/*.{jpg,jpeg,png,webp,svg}', {
  eager: true,
  import: 'default',
});

const ASSET_MAP = {};
Object.entries(bundledMemories).forEach(([fullPath, url]) => {
  const filename = fullPath.split('/').pop();
  if (!filename) return;
  ASSET_MAP[filename.toLowerCase()] = url;
  // Also index by basename without extension, preferring raster photos over placeholder SVGs
  const dotIdx = filename.lastIndexOf('.');
  const base = dotIdx > 0 ? filename.slice(0, dotIdx).toLowerCase() : filename.toLowerCase();
  const ext = dotIdx > 0 ? filename.slice(dotIdx + 1).toLowerCase() : '';
  const isRaster = ['jpg', 'jpeg', 'png', 'webp'].includes(ext);
  if (!ASSET_MAP[base] || isRaster) {
    ASSET_MAP[base] = url;
  }
});

/**
 * Resolves an image reference from data files or Admin Editor:
 * - Supports data URLs (uploaded via Admin Editor)
 * - Supports /images/... public paths
 * - Supports src/assets/memories/<filename> (auto-preferring .jpg/.png/.webp if added alongside .svg placeholder)
 */
export function resolveMemoryImage(src) {
  if (!src) return '';
  if (src.startsWith('data:') || src.startsWith('http://') || src.startsWith('https://') || src.startsWith('/')) {
    return src;
  }

  const clean = src.replace(/^src\/assets\/memories\//i, '').replace(/^\.\//, '');
  const lower = clean.toLowerCase();

  // If user added a real .jpg/.png/.webp with the same base name, prefer it automatically
  const dotIdx = lower.lastIndexOf('.');
  const base = dotIdx > 0 ? lower.slice(0, dotIdx) : lower;
  if (ASSET_MAP[base]) {
    return ASSET_MAP[base];
  }

  if (ASSET_MAP[lower]) {
    return ASSET_MAP[lower];
  }

  return `/images/${clean}`;
}

export function useResolvedImage(src) {
  return useMemo(() => resolveMemoryImage(src), [src]);
}
