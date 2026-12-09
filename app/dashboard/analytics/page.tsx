import { ChartNoAxesCombined } from 'lucide-react';
import ModulePlaceholder from '@/components/dashboard/ModulePlaceholder';

export default function AnalyticsPage() {
  return (
    <ModulePlaceholder
      title="Analytics"
      description="Only verified backend data is displayed in this dashboard."
      unavailableReason="The backend does not currently expose revenue, sales, customer, or product-performance analytics endpoints."
      icon={ChartNoAxesCombined}
    />
  );
}
