import Input from '../../../components/common/Input.jsx';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import {
  AVAILABILITY_FILTER_OPTIONS,
  DISCOVERY_CATEGORIES,
  SORT_OPTIONS,
} from '../constants/discoveryConstants.js';

function DiscoveryFiltersBar({
  filters,
  categories = [],
  viewMode,
  onFilterChange,
  onResetFilters,
  onViewModeChange,
}) {
  const categoryList =
    categories.length > 0
      ? categories
      : DISCOVERY_CATEGORIES.map((name) => ({ name, activeServiceCount: null }));

  return (
    <Card
      title="Search & Filters"
      subtitle="Filter nearby services by category, availability, price range, rating, and verification."
      headerAction={
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'providers', label: 'Providers' },
            { id: 'compare', label: 'Compare Prices' },
          ].map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => onViewModeChange(mode.id)}
              className={[
                'px-3 py-1.5 rounded-nm text-xs font-semibold border transition-colors nm-focus-ring',
                viewMode === mode.id
                  ? 'bg-primary text-white border-primary'
                  : 'bg-surface text-text-secondary border-border hover:text-text-primary',
              ].join(' ')}
            >
              {mode.label}
            </button>
          ))}
          <Button type="button" variant="outline" size="sm" onClick={onResetFilters}>
            Clear Filters
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onFilterChange('category', '')}
            className={[
              'px-3 py-1.5 rounded-full text-xs font-medium border transition-colors nm-focus-ring',
              !filters.category
                ? 'bg-primary text-white border-primary'
                : 'bg-background text-text-secondary border-border hover:text-text-primary',
            ].join(' ')}
          >
            All Categories
          </button>
          {categoryList.map((cat) => {
            const active = filters.category === cat.name;
            return (
              <button
                key={cat.name}
                type="button"
                onClick={() => onFilterChange('category', active ? '' : cat.name)}
                className={[
                  'px-3 py-1.5 rounded-full text-xs font-medium border transition-colors nm-focus-ring',
                  active
                    ? 'bg-primary text-white border-primary'
                    : 'bg-background text-text-secondary border-border hover:text-text-primary',
                ].join(' ')}
              >
                {cat.name}
                {typeof cat.activeServiceCount === 'number'
                  ? ` (${cat.activeServiceCount})`
                  : ''}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
          <div className="lg:col-span-2">
            <Input
              id="discovery-keyword"
              label="Search Service or Provider"
              placeholder="e.g., mechanic, plumber, AC repair..."
              value={filters.q}
              onChange={(e) => onFilterChange('q', e.target.value)}
            />
          </div>

          <div>
            <label
              htmlFor="discovery-availability"
              className="block text-sm font-medium text-text-primary mb-1.5"
            >
              Availability
            </label>
            <select
              id="discovery-availability"
              value={filters.availability || 'all'}
              onChange={(e) => onFilterChange('availability', e.target.value)}
              className="w-full h-10 px-3 text-sm text-text-primary bg-surface border border-border rounded-nm nm-focus-ring"
            >
              {AVAILABILITY_FILTER_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <Input
            id="discovery-min-price"
            type="number"
            min="0"
            label="Min Price (₹)"
            placeholder="0"
            value={filters.minPrice}
            onChange={(e) => onFilterChange('minPrice', e.target.value)}
          />

          <Input
            id="discovery-max-price"
            type="number"
            min="0"
            label="Max Price (₹)"
            placeholder="5000"
            value={filters.maxPrice}
            onChange={(e) => onFilterChange('maxPrice', e.target.value)}
          />

          <div>
            <label
              htmlFor="discovery-sort"
              className="block text-sm font-medium text-text-primary mb-1.5"
            >
              Sort By
            </label>
            <select
              id="discovery-sort"
              value={filters.sortBy}
              onChange={(e) => onFilterChange('sortBy', e.target.value)}
              className="w-full h-10 px-3 text-sm text-text-primary bg-surface border border-border rounded-nm nm-focus-ring"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <label htmlFor="discovery-rating" className="text-text-secondary font-medium">
              Min Rating:
            </label>
            <select
              id="discovery-rating"
              value={filters.minRating}
              onChange={(e) => onFilterChange('minRating', e.target.value)}
              className="h-9 px-2.5 text-sm text-text-primary bg-surface border border-border rounded-nm nm-focus-ring"
            >
              <option value="">Any</option>
              <option value="3">3.0+ ★</option>
              <option value="4">4.0+ ★</option>
              <option value="4.5">4.5+ ★</option>
            </select>
          </div>

          <label className="inline-flex items-center gap-2 text-text-primary cursor-pointer select-none">
            <input
              type="checkbox"
              checked={Boolean(filters.verifiedOnly)}
              onChange={(e) => onFilterChange('verifiedOnly', e.target.checked)}
              className="w-4 h-4 rounded border-border text-primary focus:ring-primary/30"
            />
            <span>Verified Providers Only</span>
          </label>
        </div>
      </div>
    </Card>
  );
}

export default DiscoveryFiltersBar;
