import Button from '../../../components/common/Button.jsx';
import Card from '../../../components/common/Card.jsx';
import {
  AVAILABILITY_META,
  PRICE_UNIT_LABELS,
} from '../constants/discoveryConstants.js';

function sanitizePhone(phone = '') {
  return String(phone).replace(/[^\d+]/g, '');
}

function buildWhatsAppUrl(phone = '') {
  const digits = String(phone).replace(/\D/g, '');
  if (!digits) return '#';
  const normalized = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${normalized}`;
}

function buildDirectionsHref(provider, customerCoords) {
  if (provider?.coordinates && customerCoords) {
    return `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${customerCoords.lat}%2C${customerCoords.lng}%3B${provider.coordinates.lat}%2C${provider.coordinates.lng}`;
  }
  if (provider?.coordinates) {
    return `https://www.openstreetmap.org/?mlat=${provider.coordinates.lat}&mlon=${provider.coordinates.lng}#map=16/${provider.coordinates.lat}/${provider.coordinates.lng}`;
  }
  const q = encodeURIComponent(
    `${provider?.address || ''}, ${provider?.city || ''} ${provider?.pinCode || ''}`.trim()
  );
  return `https://www.openstreetmap.org/search?query=${q}`;
}

function ProviderDiscoveryCard({ provider, customerCoords, onViewDetails }) {
  const availMeta =
    AVAILABILITY_META[provider.availability?.status] ||
    AVAILABILITY_META.offline;
  const displayName =
    provider.businessName || provider.ownerName || 'NearMate Provider';
  const callHref = provider.contactNumber
    ? `tel:${sanitizePhone(provider.contactNumber)}`
    : null;
  const whatsappNumber = provider.whatsappNumber || provider.contactNumber;
  const whatsappHref = whatsappNumber ? buildWhatsAppUrl(whatsappNumber) : null;

  return (
    <Card hoverable className="flex flex-col justify-between h-full">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            {provider.profileImage?.url ? (
              <img
                src={provider.profileImage.url}
                alt={displayName}
                className="w-12 h-12 rounded-nm object-cover border border-border shrink-0"
              />
            ) : (
              <div className="w-12 h-12 rounded-nm bg-primary-light text-primary font-bold flex items-center justify-center shrink-0">
                {displayName.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <h3 className="text-base font-semibold text-text-primary truncate">
                  {displayName}
                </h3>
                {provider.isVerified && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-primary-light text-primary">
                    Verified
                  </span>
                )}
              </div>
              <p className="text-xs text-text-secondary truncate">
                {provider.providerType === 'business'
                  ? `Owner: ${provider.ownerName}`
                  : 'Individual Professional'}{' '}
                &bull; {provider.yearsOfExperience || 0} yrs exp
              </p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold shrink-0 ${availMeta.badgeClass}`}
          >
            <span className={`w-2 h-2 rounded-full ${availMeta.dotClass}`} />
            {availMeta.label}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-secondary">
          <span>
            {provider.city} ({provider.pinCode})
          </span>
          {provider.distanceKm !== null && provider.distanceKm !== undefined && (
            <span className="font-semibold text-primary">
              {provider.distanceKm} km away
            </span>
          )}
          <span>
            {provider.reviewCount > 0
              ? `★ ${provider.rating} (${provider.reviewCount})`
              : 'No reviews yet'}
          </span>
          {provider.startingPrice !== null && provider.startingPrice !== undefined && (
            <span className="font-semibold text-text-primary">
              From ₹{provider.startingPrice}
            </span>
          )}
        </div>

        {provider.availability?.isStale && (
          <p className="text-[11px] text-warning font-medium">
            Availability was last updated over 24 hours ago.
          </p>
        )}

        {provider.businessDescription && (
          <p className="text-sm text-text-secondary line-clamp-2">
            {provider.businessDescription}
          </p>
        )}

        <div>
          <p className="text-xs font-semibold text-text-primary mb-1.5">
            Offered Services ({provider.services?.length || 0})
          </p>
          {provider.services && provider.services.length > 0 ? (
            <div className="space-y-1.5">
              {provider.services.slice(0, 3).map((srv) => (
                <div
                  key={srv._id}
                  className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-nm bg-background border border-border text-xs"
                >
                  <div className="min-w-0">
                    <span className="font-medium text-text-primary truncate block">
                      {srv.serviceName}
                    </span>
                    <span className="text-[11px] text-text-secondary">
                      {srv.category}
                    </span>
                  </div>
                  <span className="font-semibold text-text-primary shrink-0">
                    ₹{srv.startingPrice}{' '}
                    <span className="font-normal text-text-secondary">
                      {PRICE_UNIT_LABELS[srv.priceUnit] || ''}
                    </span>
                  </span>
                </div>
              ))}
              {provider.services.length > 3 && (
                <p className="text-[11px] text-primary font-medium">
                  +{provider.services.length - 3} more service(s)
                </p>
              )}
            </div>
          ) : (
            <p className="text-xs text-text-secondary italic">
              No active services listed yet.
            </p>
          )}
        </div>
      </div>

      <div className="pt-4 mt-4 border-t border-border flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="primary"
          size="sm"
          onClick={() => onViewDetails(provider)}
        >
          View Details
        </Button>
        {callHref && (
          <a
            href={callHref}
            className="inline-flex items-center justify-center h-9 px-3 text-sm font-semibold rounded-nm border border-border text-text-primary bg-surface hover:bg-background transition-colors nm-focus-ring"
          >
            Call
          </a>
        )}
        {whatsappHref && (
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center h-9 px-3 text-sm font-semibold rounded-nm border border-border text-success bg-surface hover:bg-background transition-colors nm-focus-ring"
          >
            WhatsApp
          </a>
        )}
        <a
          href={buildDirectionsHref(provider, customerCoords)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center h-9 px-3 text-sm font-medium rounded-nm text-primary hover:underline ml-auto"
        >
          Directions
        </a>
      </div>
    </Card>
  );
}

export default ProviderDiscoveryCard;
