import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import {
  formatCurrency,
  formatPriceUnit,
  getToneBadgeClasses,
} from '../utils/formatters.js';

function ServiceCard({
  service,
  onView,
  onEdit,
  onDelete,
  onToggleStatus,
  toggling = false,
}) {
  const coverImage = Array.isArray(service.images) && service.images.length > 0
    ? service.images[0].url
    : '';
  const isActive = Boolean(service.isActive);

  return (
    <Card
      hoverable
      padding="none"
      className="flex flex-col h-full overflow-hidden"
    >
      <div className="h-40 bg-background border-b border-border relative overflow-hidden">
        {coverImage ? (
          <img
            src={coverImage}
            alt={service.serviceName}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-text-secondary px-4 text-center">
            <svg
              className="w-8 h-8 mb-1.5 text-primary/60"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <path
                d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="text-xs font-medium">{service.category}</span>
          </div>
        )}

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${getToneBadgeClasses(
              isActive ? 'success' : 'neutral'
            )}`}
          >
            {isActive ? 'Active' : 'Inactive'}
          </span>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-base font-semibold text-text-primary leading-snug">
              {service.serviceName}
            </h3>
          </div>

          <span className="inline-flex items-center px-2 py-0.5 rounded-nm text-xs font-medium bg-primary-light text-primary">
            {service.category}
          </span>

          <p className="text-sm text-text-secondary line-clamp-3">
            {service.description}
          </p>
        </div>

        <div className="space-y-3 pt-3 border-t border-border">
          <div className="flex items-baseline justify-between">
            <span className="text-xs font-medium text-text-secondary">Starting Price</span>
            <span className="text-base font-bold text-text-primary">
              {formatCurrency(service.startingPrice)}{' '}
              <span className="text-xs font-normal text-text-secondary">
                / {formatPriceUnit(service.priceUnit)}
              </span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {onView && (
              <Button size="sm" variant="outline" onClick={() => onView(service)}>
                View
              </Button>
            )}
            {onEdit && (
              <Button size="sm" variant="outline" onClick={() => onEdit(service)}>
                Edit
              </Button>
            )}
            {onToggleStatus && (
              <Button
                size="sm"
                variant={isActive ? 'secondary' : 'primary'}
                loading={toggling}
                onClick={() => onToggleStatus(service, !isActive)}
              >
                {isActive ? 'Deactivate' : 'Activate'}
              </Button>
            )}
            {onDelete && (
              <Button size="sm" variant="danger" onClick={() => onDelete(service)}>
                Delete
              </Button>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}

export default ServiceCard;
