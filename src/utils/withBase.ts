// Prefix root-relative asset URLs with Vite's base path so the app also works
// when hosted under a sub-path (e.g. GitHub Pages: /P6_Term1_Quiz/).
export function withBase(url: string): string;
export function withBase(url: string | null): string | null;
export function withBase(url: string | null): string | null {
  if (!url || !url.startsWith('/') || url.startsWith('//')) return url;
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
  if (base && url.startsWith(base + '/')) return url;
  return base + url;
}

// True for static hosting builds (no Express server / API available).
export const IS_STATIC_HOSTING = import.meta.env.VITE_STATIC_HOSTING === 'true';
