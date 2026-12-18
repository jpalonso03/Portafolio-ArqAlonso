import React, { useLayoutEffect, useRef, useState } from 'react';
import { isImageReady } from '../utils/imagePreloader';
import { getResponsiveImageMeta, ImageVariant } from '../utils/responsiveImage';

interface ResponsivePictureProps {
  src: string;
  alt: string;
  variant?: ImageVariant;
  sizes?: string;
  className?: string;
  style?: React.CSSProperties;
  draggable?: boolean;
  referrerPolicy?: React.HTMLAttributeReferrerPolicy;
  loading?: 'eager' | 'lazy';
  decoding?: 'sync' | 'async' | 'auto';
  fetchPriority?: 'high' | 'low' | 'auto';
  ariaHidden?: boolean;
  retryKey?: number;
  onDoubleClick?: (e: React.MouseEvent<HTMLImageElement>) => void;
  onFinalError?: () => void;
}

export function ResponsivePicture({
  src,
  alt,
  variant = 'stage',
  sizes,
  className = '',
  style,
  draggable = false,
  referrerPolicy = 'no-referrer',
  loading = 'eager',
  decoding = 'async',
  fetchPriority = 'auto',
  ariaHidden,
  retryKey = 0,
  onDoubleClick,
  onFinalError,
}: ResponsivePictureProps) {
  const meta = getResponsiveImageMeta(src, variant);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [fallbackToJpg, setFallbackToJpg] = useState(false);
  const [loaded, setLoaded] = useState(() => isImageReady(src, variant));

  useLayoutEffect(() => {
    setFallbackToJpg(false);
    const el = imgRef.current;
    if (
      isImageReady(src, variant) ||
      (el && el.complete && el.naturalWidth > 0)
    ) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src, variant, retryKey]);

  const handleLoad = () => {
    setLoaded(true);
  };

  const handleError = () => {
    if (meta.isBookAsset && !fallbackToJpg) {
      setFallbackToJpg(true);
      return;
    }
    onFinalError?.();
  };

  const defaultSizes =
    variant === 'thumb'
      ? '(max-width: 640px) 92vw, 460px'
      : variant === 'cover'
        ? '(max-width: 768px) 92vw, 760px'
        : variant === 'zoom'
          ? '100vw'
          : '(max-width: 767px) 95vw, (max-width: 1360px) 47vw, 630px';

  return (
    <picture className="contents">
      {meta.isBookAsset && !fallbackToJpg && (
        <source
          type="image/webp"
          srcSet={meta.srcSet}
          sizes={sizes || defaultSizes}
        />
      )}
      <img
        ref={imgRef}
        src={meta.jpg}
        alt={alt}
        aria-hidden={ariaHidden}
        referrerPolicy={referrerPolicy}
        loading={loading}
        decoding={decoding}
        fetchPriority={fetchPriority}
        draggable={draggable}
        onLoad={handleLoad}
        onError={handleError}
        onDoubleClick={onDoubleClick}
        style={style}
        className={`${className} transition-opacity duration-150 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </picture>
  );
}
