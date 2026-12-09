import Link from 'next/link';
import type { LucideIcon } from 'lucide-react';
import { ArrowRight } from 'lucide-react';
import EmptyState from './EmptyState';

interface ModulePlaceholderProps {
  title: string;
  description: string;
  unavailableReason: string;
  icon: LucideIcon;
  relatedHref?: string;
  relatedLabel?: string;
}

export default function ModulePlaceholder({
  title,
  description,
  unavailableReason,
  icon,
  relatedHref,
  relatedLabel,
}: ModulePlaceholderProps) {
  return (
    <div className="space-y-7">
      <div>
        <p className="text-sm font-medium text-emerald-700">Business workspace</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">{title}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">{description}</p>
      </div>
      <EmptyState
        title="Integration unavailable"
        description={unavailableReason}
        icon={icon}
        action={
          relatedHref && relatedLabel ? (
            <Link
              href={relatedHref}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-700"
            >
              {relatedLabel}
              <ArrowRight size={15} />
            </Link>
          ) : undefined
        }
      />
    </div>
  );
}
