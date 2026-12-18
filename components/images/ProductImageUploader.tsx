'use client';

import ImageUploader from '@/components/images/ImageUploader';
import { UploadProgressHandler } from '@/lib/api';

interface ProductImageUploaderProps {
  imageUrl?: string | null;
  deferredUpload?: boolean;
  disabled?: boolean;
  saving?: boolean;
  uploadProgress?: number;
  onUpload?: (file: File, onProgress: UploadProgressHandler) => Promise<string>;
  onRemove?: () => Promise<void>;
  onFileSelected?: (file: File | null) => void;
}

export default function ProductImageUploader({
  imageUrl,
  deferredUpload,
  disabled,
  saving,
  uploadProgress,
  onUpload,
  onRemove,
  onFileSelected,
}: ProductImageUploaderProps) {
  return (
    <ImageUploader
      label="Product image"
      currentImageUrl={imageUrl}
      variant="product"
      deferredUpload={deferredUpload}
      disabled={disabled}
      saving={saving}
      uploadProgress={uploadProgress}
      onUpload={onUpload}
      onRemove={onRemove}
      onFileSelected={onFileSelected}
    />
  );
}
