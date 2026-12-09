import { Users } from 'lucide-react';
import ModulePlaceholder from '@/components/dashboard/ModulePlaceholder';

export default function CustomersPage() {
  return (
    <ModulePlaceholder
      title="Customers"
      description="Customer directory integration is waiting for backend support."
      unavailableReason="The available profile endpoint returns the signed-in user only; it is not a tenant customer directory."
      icon={Users}
    />
  );
}
