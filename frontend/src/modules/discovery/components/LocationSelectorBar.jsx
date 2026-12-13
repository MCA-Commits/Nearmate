import Button from '../../../components/common/Button.jsx';
import Card from '../../../components/common/Card.jsx';
import Input from '../../../components/common/Input.jsx';
import {
  QUICK_CITY_PRESETS,
  RADIUS_OPTIONS,
} from '../constants/discoveryConstants.js';

function LocationSelectorBar({
  city,
  pinCode,
  radiusKm,
  gpsCoords,
  gpsStatus,
  isLocating,
  savedAddresses = [],
  onCityChange,
  onPinCodeChange,
  onRadiusChange,
  onDetectGps,
  onClearLocation,
  onSelectSavedAddress,
  onApplySearch,
}) {
  return (
    <Card
      title="Location & Radius"
      subtitle="Use GPS for Unknown Location Mode or search providers in any city, town, village, or PIN code."
      headerAction={
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="primary"
            size="sm"
            loading={isLocating}
            onClick={onDetectGps}
          >
            {gpsCoords ? 'Update GPS' : 'Use My GPS'}
          </Button>
          {(city || pinCode || gpsCoords) && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClearLocation}
            >
              Reset Location
            </Button>
          )}
        </div>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
          <Input
            id="discovery-city"
            label="City / Town / Locality"
            placeholder="e.g., Coimbatore, Erode"
            value={city}
            onChange={(e) => onCityChange(e.target.value)}
          />
          <Input
            id="discovery-pincode"
            label="PIN Code"
            placeholder="e.g., 641004"
            inputMode="numeric"
            maxLength={6}
            value={pinCode}
            onChange={(e) => onPinCodeChange(e.target.value.replace(/\D/g, ''))}
          />
          <div>
            <label
              htmlFor="discovery-radius"
              className="block text-sm font-medium text-text-primary mb-1.5"
            >
              Search Radius
            </label>
            <select
              id="discovery-radius"
              value={radiusKm}
              onChange={(e) => onRadiusChange(e.target.value)}
              className="w-full h-10 px-3 text-sm text-text-primary bg-surface border border-border rounded-nm nm-focus-ring"
            >
              {RADIUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <Button type="button" variant="secondary" fullWidth onClick={onApplySearch}>
            Search Area
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-medium text-text-secondary">Quick cities:</span>
          {QUICK_CITY_PRESETS.map((preset) => {
            const active = city.trim().toLowerCase() === preset.toLowerCase();
            return (
              <button
                key={preset}
                type="button"
                onClick={() => onCityChange(preset, true)}
                className={[
                  'px-2.5 py-1 rounded-full border transition-colors nm-focus-ring',
                  active
                    ? 'bg-primary text-white border-primary'
                    : 'bg-background text-text-secondary border-border hover:text-text-primary',
                ].join(' ')}
              >
                {preset}
              </button>
            );
          })}
        </div>

        {savedAddresses.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-medium text-text-secondary">Saved addresses:</span>
            {savedAddresses.map((addr) => (
              <button
                key={addr.id}
                type="button"
                onClick={() => onSelectSavedAddress(addr)}
                className="px-2.5 py-1 rounded-full border border-border bg-primary-light/60 text-primary hover:bg-primary-light transition-colors nm-focus-ring"
              >
                {addr.addressType}: {addr.city} ({addr.postalCode})
              </button>
            ))}
          </div>
        )}

        {gpsStatus && (
          <p className="text-xs text-text-secondary">
            {gpsStatus}
            {gpsCoords
              ? ` (${gpsCoords.lat.toFixed(4)}, ${gpsCoords.lng.toFixed(4)})`
              : ''}
          </p>
        )}
      </div>
    </Card>
  );
}

export default LocationSelectorBar;
