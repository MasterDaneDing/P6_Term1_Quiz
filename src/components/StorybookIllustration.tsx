import { useEffect, useState } from 'react';
import { resolveAssetUrl } from '../utils/assetUrl';
import { renderFallbackSvgForAsset } from '../utils/svgArt';

export interface AssetStatusEntry {
  id: string;
  url: string | null;
  source: 'generated' | 'builtin' | 'svg-fallback';
  updatedAt?: number;
}

interface StorybookIllustrationProps {
  assetId: string;
  alt: string;
  assetEntry?: AssetStatusEntry;
  className?: string;
}

export function StorybookIllustration({
  assetId,
  alt,
  assetEntry,
  className = '',
}: StorybookIllustrationProps) {
  const imageUrl = assetEntry?.url ? resolveAssetUrl(assetEntry.url) : null;
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [imageUrl, assetId]);

  if (imageUrl && !hasError) {
    return (
      <img
        src={imageUrl}
        alt={alt}
        draggable={false}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        className={`h-full w-full object-cover block select-none ${className}`}
      />
    );
  }

  return (
    <div
      role="img"
      aria-label={alt}
      className={`h-full w-full select-none ${className}`}
      dangerouslySetInnerHTML={{ __html: renderFallbackSvgForAsset(assetId) }}
    />
  );
}
