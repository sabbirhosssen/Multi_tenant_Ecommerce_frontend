import { ShoppingBag } from 'lucide-react';
import ModulePlaceholder from '@/components/dashboard/ModulePlaceholder';

export default function OrdersPage() {
  return (
    <ModulePlaceholder
      title="Orders"
      description="Order records and fulfillment status are not connected in this dashboard."
      unavailableReason="The verified backend does not expose order, payment, or order-status endpoints. No sample orders or success states are shown."
      icon={ShoppingBag}
    />
  );
}
