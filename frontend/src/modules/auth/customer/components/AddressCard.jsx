import Card from '../../../../components/common/Card.jsx';
import Button from '../../../../components/common/Button.jsx';

/**
 * Displays a single saved customer address with type/default badges and actions.
 */
function AddressCard({
  address,
  onEdit,
  onDelete,
  onSetDefault,
  isBusy = false,
}) {
  const locationParts = [address.city, address.state, address.postalCode]
    .filter(Boolean)
    .join(', ');

  return (
    <Card
      hoverable
      className={address.isDefault ? 'border-primary/50' : ''}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {!address.isDefault && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onSetDefault(address)}
                disabled={isBusy}
              >
                Set as Default
              </Button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onEdit(address)}
              disabled={isBusy}
            >
              Edit
            </Button>
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={() => onDelete(address)}
              disabled={isBusy}
            >
              Delete
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-semibold text-text-primary">
            {address.fullName}
          </h3>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary-light text-primary">
              {address.addressType}
            </span>
            {address.isDefault && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-success-light text-success">
                Default
              </span>
            )}
          </div>
        </div>

        <div className="text-sm text-text-secondary space-y-1">
          <p className="text-text-primary">{address.addressLine1}</p>
          {address.addressLine2 && <p>{address.addressLine2}</p>}
          {address.landmark && (
            <p className="text-xs text-text-secondary">
              Landmark: {address.landmark}
            </p>
          )}
          <p>{locationParts}</p>
          <p>{address.country}</p>
          <p className="pt-1 font-medium text-text-primary">
            Phone: {address.phone}
          </p>
        </div>
      </div>
    </Card>
  );
}

export default AddressCard;
