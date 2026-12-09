import { ShoppingBag } from 'lucide-react';
import ModulePlaceholder from '@/components/dashboard/ModulePlaceholder';

export default function OrderDetailsPage() {
  return (
    <ModulePlaceholder
      title="Order details"
      description="Order records, customer shipping details, payment status, and fulfillment status are not connected in this dashboard."
      unavailableReason="The verified backend does not expose an order detail or order status API. No order data or sample confirmation is shown."
      icon={ShoppingBag}
      relatedHref="/dashboard/orders"
      relatedLabel="Back to orders"
    />
  );
}
