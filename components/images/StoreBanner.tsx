'use client';

import ImageUploader from '@/components/images/ImageUploader';
import { UploadProgressHandler } from '@/lib/api';

interface StoreBannerProps {
  imageUrl?: string | null;
  disabled?: boolean;
  onUpload: (file: File, onProgress: UploadProgressHandler) => Promise<string>;
  onRemove: () => Promise<void>;
}

export default function StoreBanner({ imageUrl, disabled, onUpload, onRemove }: StoreBannerProps) {
  return (
    <ImageUploader
      label="Store banner"
      currentImageUrl={imageUrl}
      variant="banner"
      disabled={disabled}
      onUpload={onUpload}
      onRemove={onRemove}
    />
  );
}
