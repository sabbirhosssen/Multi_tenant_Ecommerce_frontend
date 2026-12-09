import { Truck } from 'lucide-react';

const providers = ['Pathao', 'Steadfast', 'Carrybee'];

export default function CourierIntegrationsPlaceholder() {
  return (
    <section
      aria-labelledby="courier-integrations-heading"
      className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-7"
    >
      <div>
        <p className="text-sm font-medium text-emerald-700">Fulfillment preparation</p>
        <h2 id="courier-integrations-heading" className="mt-1 text-xl font-semibold text-slate-950">
          Courier integrations
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Provider adapters are prepared as contracts only. Setup is unavailable until secure
          backend support and provider documentation are supplied.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {providers.map((provider) => (
          <div key={provider} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-slate-500" />
              <h3 className="font-semibold text-slate-900">{provider}</h3>
            </div>
            <p className="mt-2 text-xs font-medium text-amber-800">Not configured</p>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              No booking, price quote, or tracking calls are enabled.
            </p>
          </div>
        ))}
      </div>
      <p className="text-xs leading-5 text-slate-500">
        Never enter courier secrets in this page or a public frontend environment variable. Store
        credentials in a trusted backend secret store when server-side integrations are available.
      </p>
    </section>
  );
}
