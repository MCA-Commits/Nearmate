import Button from '../../../components/common/Button.jsx';
import Card from '../../../components/common/Card.jsx';
import {
  AVAILABILITY_META,
  PRICE_UNIT_LABELS,
} from '../constants/discoveryConstants.js';

function ServiceCompareGrid({ services = [], onInspectProvider }) {
  if (services.length === 0) {
    return (
      <Card
        title="No Matching Services"
        subtitle="Try widening your price range, clearing category filters, or searching a different city."
      >
        <p className="text-sm text-text-secondary">
          Services added by Module 2 providers appear here automatically for side-by-side price comparison.
        </p>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      {services.map((srv) => {
        const provider = srv.provider || {};
        const availMeta =
          AVAILABILITY_META[provider.availability?.status] ||
          AVAILABILITY_META.offline;
        const providerTitle =
          provider.businessName || provider.ownerName || 'NearMate Provider';

        return (
          <Card key={srv._id} hoverable className="flex flex-col justify-between h-full">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="inline-block text-[11px] font-semibold text-primary bg-primary-light px-2 py-0.5 rounded-full mb-1">
                    {srv.category}
                  </span>
                  <h3 className="text-base font-semibold text-text-primary">
                    {srv.serviceName}
                  </h3>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-lg font-bold text-text-primary">
                    ₹{srv.startingPrice}
                  </p>
                  <p className="text-[11px] text-text-secondary">
                    {PRICE_UNIT_LABELS[srv.priceUnit] || srv.priceUnit}
                  </p>
                </div>
              </div>

              <p className="text-sm text-text-secondary line-clamp-2">
                {srv.description}
              </p>

              <div className="p-2.5 rounded-nm bg-background border border-border space-y-1 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-text-primary truncate">
                    {providerTitle}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${availMeta.badgeClass}`}
                  >
                    {availMeta.label}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-text-secondary">
                  <span>{provider.city}</span>
                  {provider.distanceKm !== null && provider.distanceKm !== undefined && (
                    <span className="font-medium text-primary">
                      {provider.distanceKm} km away
                    </span>
                  )}
                  {provider.isVerified && (
                    <span className="font-medium text-success">Verified</span>
                  )}
                </div>
              </div>
            </div>

            <div className="pt-3 mt-3 border-t border-border flex items-center justify-between gap-2">
              <Button
                type="button"
                variant="primary"
                size="sm"
                fullWidth
                onClick={() => onInspectProvider(provider.providerId)}
              >
                View Provider & Contact
              </Button>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

export default ServiceCompareGrid;
