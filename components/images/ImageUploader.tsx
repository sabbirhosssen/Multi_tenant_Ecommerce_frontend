'use client';

import { ChangeEvent, DragEvent, useEffect, useId, useState } from 'react';
import { ImagePlus, Loader2, Trash2, Upload } from 'lucide-react';
import { getApiErrorMessage } from '@/lib/api-errors';
import ImagePreview from '@/components/images/ImagePreview';
import { UploadProgressHandler } from '@/lib/api';

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

interface ImageUploaderProps {
  label: string;
  currentImageUrl?: string | null;
  variant?: 'square' | 'banner' | 'product';
  deferredUpload?: boolean;
  disabled?: boolean;
  saving?: boolean;
  uploadProgress?: number;
  onUpload?: (file: File, onProgress: UploadProgressHandler) => Promise<string>;
  onRemove?: () => Promise<void>;
  onFileSelected?: (file: File | null) => void;
}

export default function ImageUploader({
  label,
  currentImageUrl,
  variant = 'square',
  deferredUpload = false,
  disabled = false,
  saving = false,
  uploadProgress,
  onUpload,
  onRemove,
  onFileSelected,
}: ImageUploaderProps) {
  const inputId = useId();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const busy = disabled || saving || uploading || removing;

  useEffect(() => {
    if (!previewUrl) return;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const clearSelection = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    onFileSelected?.(null);
  };

  const selectFile = (file: File | undefined) => {
    setError('');
    setMessage('');
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) {
      clearSelection();
      setError('Choose a JPEG, PNG, or WebP image.');
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      clearSelection();
      setError('Image must be 5 MiB or smaller.');
      return;
    }
    setPreviewUrl(URL.createObjectURL(file));
    setSelectedFile(file);
    onFileSelected?.(file);
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    selectFile(event.target.files?.[0]);
    event.target.value = '';
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    if (!busy) selectFile(event.dataTransfer.files[0]);
  };

  const upload = async () => {
    if (!selectedFile || !onUpload) return;
    setUploading(true);
    setProgress(0);
    setError('');
    setMessage('');
    try {
      await onUpload(selectedFile, setProgress);
      clearSelection();
      setProgress(100);
      setMessage('Image saved.');
    } catch (uploadError) {
      setError(getApiErrorMessage(uploadError, 'Could not upload this image.'));
    } finally {
      setUploading(false);
    }
  };

  const remove = async () => {
    if (!onRemove) return;
    setRemoving(true);
    setError('');
    setMessage('');
    try {
      await onRemove();
      clearSelection();
      setMessage('Image removed.');
    } catch (removeError) {
      setError(getApiErrorMessage(removeError, 'Could not remove this image.'));
    } finally {
      setRemoving(false);
    }
  };

  const previewSrc = previewUrl || currentImageUrl;
  const hasSavedImage = Boolean(currentImageUrl);

  return (
    <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row">
        <div
          className={
            variant === 'square'
              ? 'mx-auto w-full max-w-36 shrink-0 sm:mx-0'
              : 'w-full shrink-0 sm:w-64'
          }
        >
          <ImagePreview
            src={previewSrc}
            alt={selectedFile ? `${label} preview` : label}
            variant={variant}
          />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="font-semibold text-slate-900">{label}</h3>
          <p className="mt-1 text-sm leading-6 text-slate-500">
            JPEG, PNG, or WebP · up to 5 MiB (backend default)
          </p>
          {selectedFile && (
            <p className="mt-2 break-all text-xs text-slate-600">Selected: {selectedFile.name}</p>
          )}

          <label
            htmlFor={inputId}
            onDragOver={(event) => event.preventDefault()}
            onDrop={handleDrop}
            className={`mt-4 flex min-h-20 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-4 text-center text-sm font-medium text-slate-700 transition hover:border-emerald-500 hover:bg-emerald-50 focus-within:ring-4 focus-within:ring-emerald-500/10 ${
              busy ? 'pointer-events-none opacity-60' : ''
            }`}
          >
            <ImagePlus className="h-5 w-5 shrink-0 text-emerald-700" />
            <span>Drop an image here or choose a file</span>
            <input
              id={inputId}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              disabled={busy}
              onChange={handleChange}
            />
          </label>

          <div className="mt-3 flex flex-wrap gap-2">
            {selectedFile && !deferredUpload && onUpload && (
              <button
                type="button"
                onClick={() => void upload()}
                disabled={busy}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3.5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {uploading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                {uploading ? `Uploading ${progress}%` : 'Upload image'}
              </button>
            )}
            {selectedFile && deferredUpload && (
              <p className="self-center text-sm font-medium text-emerald-800" role="status">
                {saving
                  ? `Saving image${uploadProgress !== undefined ? ` · ${uploadProgress}%` : ''}…`
                  : 'Image will upload after the product is created.'}
              </p>
            )}
            {selectedFile && !saving && (
              <button
                type="button"
                onClick={clearSelection}
                disabled={busy}
                className="rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                Clear selection
              </button>
            )}
            {!selectedFile && hasSavedImage && onRemove && (
              <button
                type="button"
                onClick={() => void remove()}
                disabled={busy}
                className="inline-flex items-center gap-2 rounded-lg border border-rose-200 px-3.5 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-60"
              >
                {removing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4" />
                )}
                {removing ? 'Removing…' : 'Remove image'}
              </button>
            )}
          </div>
          {error && (
            <p className="mt-3 text-sm text-rose-700" role="alert">
              {error}
            </p>
          )}
          {message && (
            <p className="mt-3 text-sm text-emerald-700" role="status">
              {message}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
