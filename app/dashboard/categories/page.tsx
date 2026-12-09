import { Tags } from 'lucide-react';
import ModulePlaceholder from '@/components/dashboard/ModulePlaceholder';

export default function CategoriesPage() {
  return (
    <ModulePlaceholder
      title="Categories"
      description="Category values are available as text on product records."
      unavailableReason="There is no category resource or management endpoint in the verified backend. You can set a category label while creating or editing a product."
      icon={Tags}
      relatedHref="/dashboard/products"
      relatedLabel="Manage product category labels"
    />
  );
}
