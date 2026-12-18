import ImagePreview from '@/components/images/ImagePreview';

interface ProductImageGalleryProps {
  imageUrl?: string | null;
  productName: string;
}

export default function ProductImageGallery({ imageUrl, productName }: ProductImageGalleryProps) {
  return (
    <>
      <ImagePreview
        src={imageUrl}
        alt={productName}
        variant="square"
        className="rounded-3xl"
        priority
      />
    </>
  );
}
