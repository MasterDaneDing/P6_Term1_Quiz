export function resolveAssetUrl(rawUrl: string): string {
  if (
    !rawUrl ||
    rawUrl.startsWith('http://') ||
    rawUrl.startsWith('https://') ||
    rawUrl.startsWith('data:') ||
    rawUrl.startsWith('blob:')
  ) {
    return rawUrl;
  }

  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;

  if (rawUrl.startsWith(normalizedBase)) {
    return rawUrl;
  }

  const trimmed = rawUrl.replace(/^\/+/, '');
  return `${normalizedBase}${trimmed}`;
}
