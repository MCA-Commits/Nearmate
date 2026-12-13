import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BookingShell from '../components/BookingShell.jsx';
import BookingCard from '../components/BookingCard.jsx';
import Card from '../../../components/common/Card.jsx';
import Input from '../../../components/common/Input.jsx';
import Loader from '../../../components/common/Loader.jsx';
import { getMyBookings } from '../services/bookingService.js';

const ARCHIVE_STATUSES = ['Completed', 'Cancelled', 'Rejected'];

function BookingHistory() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  const loadHistory = useCallback(async () => {
    try {
      const res = await getMyBookings({ search, sort: 'newest' });
      const archived = (res?.bookings || []).filter((b) => ARCHIVE_STATUSES.includes(b.status));
      setBookings(archived);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const filtered = useMemo(() => {
    if (statusFilter === 'All') return bookings;
    return bookings.filter((b) => b.status === statusFilter);
  }, [bookings, statusFilter]);

  return (
    <BookingShell
      pageTitle="Booking History"
      pageSubtitle="Review past completed, cancelled, and declined service requests."
    >
      <div className="space-y-6">
        <Card padding="sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              placeholder="Search past bookings..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              aria-label="Filter history status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full h-10 px-3 rounded-nm bg-surface border border-border text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            >
              <option value="All">All Past Statuses</option>
              {ARCHIVE_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </Card>

        {loading ? (
          <div className="py-12 flex justify-center">
            <Loader size="lg" showLabel label="Loading booking history..." />
          </div>
        ) : filtered.length === 0 ? (
          <Card>
            <p className="text-sm text-text-secondary text-center py-8">
              No historical bookings yet.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((booking) => (
              <BookingCard
                key={booking.bookingId}
                booking={booking}
                role="customer"
                onViewDetails={(b) => navigate(`/bookings/${b.bookingId}`)}
              />
            ))}
          </div>
        )}
      </div>
    </BookingShell>
  );
}

export default BookingHistory;
