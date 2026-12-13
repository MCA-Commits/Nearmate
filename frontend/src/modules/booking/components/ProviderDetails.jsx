import { CheckCircle2, MapPin, MessageCircle, Phone, Star } from 'lucide-react';
import { buildTelLink, buildWhatsAppLink, formatCurrency } from '../utils/formatters.js';

function ProviderDetails({ provider, servicePrice, showContactActions = true, bookingId = '' }) {
  if (!provider) {
    return (
      <div className="p-4 rounded-nm bg-background border border-border text-sm text-text-secondary">
        No provider selected yet. For Emergency Bookings, your request will be broadcast to nearby eligible providers.
      </div>
    );
  }

  const telHref = buildTelLink(provider.phone);
  const waHref = buildWhatsAppLink(
    provider.whatsapp || provider.phone,
    bookingId
      ? `Hello ${provider.ownerName || provider.businessName}, regarding NearMate booking ${bookingId}.`
      : `Hello ${provider.ownerName || provider.businessName}, I found you on NearMate.`
  );

  return (
    <div className="p-4 rounded-nm-lg bg-background border border-border space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <h4 className="text-sm font-semibold text-text-primary truncate">
              {provider.businessName || provider.name}
            </h4>
            {provider.verified && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-success-light text-success">
                <CheckCircle2 className="w-3 h-3" />
                Verified
              </span>
            )}
          </div>
          {provider.ownerName && (
            <p className="text-xs text-text-secondary mt-0.5">
              Technician: {provider.ownerName}
            </p>
          )}
        </div>

        <div className="text-right shrink-0">
          <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-nm bg-surface border border-border text-xs font-semibold text-text-primary">
            <Star className="w-3.5 h-3.5 text-warning fill-warning" />
            <span>{Number(provider.rating || 0).toFixed(1)}</span>
            {provider.reviewCount > 0 && (
              <span className="text-text-secondary font-normal">({provider.reviewCount})</span>
            )}
          </div>
          {servicePrice > 0 && (
            <p className="text-xs font-semibold text-primary mt-1">
              From {formatCurrency(servicePrice)}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-secondary">
        {provider.availability && (
          <span className="inline-flex items-center gap-1.5 font-medium text-success">
            <span className="w-2 h-2 rounded-full bg-success" />
            {provider.availability}
          </span>
        )}
        {provider.distanceKm !== undefined && (
          <span>{provider.distanceKm} km away</span>
        )}
        {provider.address && (
          <span className="inline-flex items-center gap-1 truncate">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            {provider.address}
          </span>
        )}
      </div>

      {showContactActions && (telHref || waHref) && (
        <div className="flex flex-wrap gap-2 pt-2 border-t border-border">
          {telHref && (
            <a
              href={telHref}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-nm text-xs font-medium bg-surface border border-border text-text-primary hover:bg-primary-light hover:text-primary hover:border-primary/30 transition-colors no-underline nm-focus-ring"
            >
              <Phone className="w-3.5 h-3.5" />
              Call Provider
            </a>
          )}
          {waHref && (
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-nm text-xs font-medium bg-success-light border border-success/20 text-success hover:bg-success hover:text-white transition-colors no-underline nm-focus-ring"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp Chat
            </a>
          )}
        </div>
      )}
    </div>
  );
}

export default ProviderDetails;
