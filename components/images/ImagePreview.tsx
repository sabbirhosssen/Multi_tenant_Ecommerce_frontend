'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { getMediaIdFromUrl, mediaAPI, resolveImageUrl } from '@/lib/api';

interface ImagePreviewProps {
  src?: string | null;
  alt: string;
  variant?: 'square' | 'banner' | 'product';
  className?: string;
  priority?: boolean;
  fill?: boolean;
}

const aspectClasses = {
  square: 'aspect-square',
  banner: 'aspect-[16/7]',
  product: 'aspect-[4/3]',
};

export default function ImagePreview({
  src,
  alt,
  variant = 'product',
  className = '',
  priority = false,
  fill = false,
}: ImagePreviewProps) {
  const mediaId = getMediaIdFromUrl(src);
  const [mediaResult, setMediaResult] = useState<{
    id: number;
    url: string | null;
    failed: boolean;
  } | null>(null);

  useEffect(() => {
    if (!mediaId) return;
    let active = true;
    let objectUrl: string | null = null;

    mediaAPI
      .getImage(mediaId)
      .then((image) => {
        objectUrl = URL.createObjectURL(image);
        if (active) {
          setMediaResult({ id: mediaId, url: objectUrl, failed: false });
        } else {
          URL.revokeObjectURL(objectUrl);
        }
      })
      .catch(() => {
        if (active) setMediaResult({ id: mediaId, url: null, failed: true });
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [mediaId]);

  const imageUrl = mediaId
    ? mediaResult?.id === mediaId
      ? mediaResult.url
      : null
    : resolveImageUrl(src);
  const loadingMedia = Boolean(mediaId && mediaResult?.id !== mediaId);

  return (
    <div
      className={`${fill ? 'absolute inset-0' : `relative ${aspectClasses[variant]}`} overflow-hidden rounded-xl bg-slate-100 ${className}`}
    >
      {imageUrl ? (
        <Image
          src={imageUrl}
          alt={alt}
          fill
          unoptimized
          priority={priority}
          sizes={variant === 'product' ? '(max-width: 640px) 100vw, 50vw' : '100vw'}
          className={variant === 'square' ? 'object-contain p-3' : 'object-cover'}
        />
      ) : (
        <div className="flex h-full items-center justify-center px-4 text-center text-sm text-slate-400">
          {loadingMedia
            ? 'Loading image…'
            : mediaResult?.id === mediaId && mediaResult.failed
              ? 'Image could not be loaded.'
              : 'Image not available'}
        </div>
      )}
    </div>
  );
}
