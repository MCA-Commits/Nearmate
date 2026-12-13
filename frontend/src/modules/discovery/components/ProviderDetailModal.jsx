import Button from '../../../components/common/Button.jsx';
import Loader from '../../../components/common/Loader.jsx';
import Modal from '../../../components/common/Modal.jsx';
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

function ProviderDetailModal({
  provider,
  isOpen,
  isLoading,
  customerCoords,
  onClose,
}) {
  const displayName =
    provider?.businessName || provider?.ownerName || 'Provider Details';
  const availMeta =
    AVAILABILITY_META[provider?.availability?.status] ||
    AVAILABILITY_META.offline;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={displayName}
      description={
        provider
          ? `${provider.city || ''} (${provider.pinCode || ''}) • ${
              provider.isVerified ? 'Verified Provider' : 'Provider Profile'
            }`
          : 'Loading provider profile'
      }
      size="lg"
      footer={
        <div className="flex flex-wrap items-center justify-end gap-2 w-full">
          {provider?.contactNumber && (
            <a
              href={`tel:${sanitizePhone(provider.contactNumber)}`}
              className="inline-flex items-center justify-center h-10 px-4 text-sm font-semibold rounded-nm bg-primary text-white hover:bg-primary-hover transition-colors"
            >
              Call {provider.contactNumber}
            </a>
          )}
          {(provider?.whatsappNumber || provider?.contactNumber) && (
            <a
              href={buildWhatsAppUrl(
                provider.whatsappNumber || provider.contactNumber
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center h-10 px-4 text-sm font-semibold rounded-nm border border-border text-success bg-surface hover:bg-background transition-colors"
            >
              WhatsApp
            </a>
          )}
          {provider && (
            <a
              href={buildDirectionsHref(provider, customerCoords)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center h-10 px-4 text-sm font-semibold rounded-nm border border-border text-primary bg-surface hover:bg-background transition-colors"
            >
              Get Directions
            </a>
          )}
          <Button type="button" variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      }
    >
      {isLoading ? (
        <div className="py-10 flex justify-center">
          <Loader size="md" showLabel label="Loading provider details..." />
        </div>
      ) : !provider ? (
        <p className="text-sm text-text-secondary">
          Unable to load provider details.
        </p>
      ) : (
        <div className="space-y-5 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${availMeta.badgeClass}`}
            >
              <span className={`w-2 h-2 rounded-full ${availMeta.dotClass}`} />
              {availMeta.label}
            </span>
            {provider.distanceKm !== null && provider.distanceKm !== undefined && (
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-primary-light text-primary">
                {provider.distanceKm} km away
              </span>
            )}
            <span className="text-xs text-text-secondary">
              Coverage Radius: {provider.availability?.coverageRadiusKm ?? 5} km
            </span>
            <span className="text-xs text-text-secondary">
              Experience: {provider.yearsOfExperience || 0} years
            </span>
          </div>

          <div className="p-3 rounded-nm bg-background border border-border space-y-1">
            <p className="font-semibold text-text-primary">
              Contact & Location
            </p>
            <p className="text-text-secondary">
              Owner / Worker: <span className="text-text-primary">{provider.ownerName}</span>
            </p>
            <p className="text-text-secondary">
              Address:{' '}
              <span className="text-text-primary">
                {provider.address}, {provider.city} - {provider.pinCode}
              </span>
            </p>
            <p className="text-text-secondary">
              Hours:{' '}
              <span className="text-text-primary">
                {provider.availability?.openingTime || '09:00'} –{' '}
                {provider.availability?.closingTime || '18:00'}
              </span>
            </p>
          </div>

          {provider.businessDescription && (
            <div>
              <h4 className="font-semibold text-text-primary mb-1">About</h4>
              <p className="text-text-secondary leading-relaxed">
                {provider.businessDescription}
              </p>
            </div>
          )}

          <div>
            <h4 className="font-semibold text-text-primary mb-2">
              Services & Starting Prices ({provider.services?.length || 0})
            </h4>
            {provider.services && provider.services.length > 0 ? (
              <div className="space-y-2">
                {provider.services.map((srv) => (
                  <div
                    key={srv._id}
                    className="p-3 rounded-nm border border-border bg-surface flex items-start justify-between gap-3"
                  >
                    <div>
                      <p className="font-semibold text-text-primary">
                        {srv.serviceName}
                      </p>
                      <p className="text-xs text-primary font-medium">
                        {srv.category}
                      </p>
                      <p className="text-xs text-text-secondary mt-1">
                        {srv.description}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-bold text-text-primary">
                        ₹{srv.startingPrice}
                      </p>
                      <p className="text-[11px] text-text-secondary">
                        {PRICE_UNIT_LABELS[srv.priceUnit] || ''}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-text-secondary">
                No active services listed by this provider yet.
              </p>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}

export default ProviderDetailModal;
