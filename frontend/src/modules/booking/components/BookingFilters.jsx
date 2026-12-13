import { Search } from 'lucide-react';
import Input from '../../../components/common/Input.jsx';
import { BOOKING_STATUSES, BOOKING_TYPES } from '../utils/bookingConstants.js';

function BookingFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
  bookingType,
  onBookingTypeChange,
  sort,
  onSortChange,
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      <Input
        placeholder="Search ID, service, or address..."
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        leftIcon={<Search className="w-4 h-4" />}
      />

      <select
        aria-label="Filter by status"
        value={status}
        onChange={(e) => onStatusChange(e.target.value)}
        className="w-full h-10 px-3 rounded-nm bg-surface border border-border text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
      >
        <option value="All">All Statuses</option>
        {BOOKING_STATUSES.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>

      <select
        aria-label="Filter by booking type"
        value={bookingType}
        onChange={(e) => onBookingTypeChange(e.target.value)}
        className="w-full h-10 px-3 rounded-nm bg-surface border border-border text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
      >
        <option value="All">All Booking Types</option>
        {BOOKING_TYPES.map((t) => (
          <option key={t} value={t}>
            {t}
          </option>
        ))}
      </select>

      <select
        aria-label="Sort bookings"
        value={sort}
        onChange={(e) => onSortChange(e.target.value)}
        className="w-full h-10 px-3 rounded-nm bg-surface border border-border text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
      >
        <option value="newest">Newest First</option>
        <option value="oldest">Oldest First</option>
      </select>
    </div>
  );
}

export default BookingFilters;
