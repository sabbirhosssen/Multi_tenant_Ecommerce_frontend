'use client';

import ImageUploader from '@/components/images/ImageUploader';
import { UploadProgressHandler } from '@/lib/api';

interface StoreLogoProps {
  imageUrl?: string | null;
  disabled?: boolean;
  onUpload: (file: File, onProgress: UploadProgressHandler) => Promise<string>;
  onRemove: () => Promise<void>;
}

export default function StoreLogo({ imageUrl, disabled, onUpload, onRemove }: StoreLogoProps) {
  return (
    <ImageUploader
      label="Store logo"
      currentImageUrl={imageUrl}
      variant="square"
      disabled={disabled}
      onUpload={onUpload}
      onRemove={onRemove}
    />
  );
}
