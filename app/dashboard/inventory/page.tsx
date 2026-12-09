import { Boxes } from 'lucide-react';
import ModulePlaceholder from '@/components/dashboard/ModulePlaceholder';

export default function InventoryPage() {
  return (
    <ModulePlaceholder
      title="Inventory"
      description="Stock quantities can currently be viewed and edited on product records."
      unavailableReason="There is no dedicated inventory, adjustment history, reservation, or low-stock threshold API. To change a quantity, edit the corresponding product."
      icon={Boxes}
      relatedHref="/dashboard/products"
      relatedLabel="Open product stock"
    />
  );
}
