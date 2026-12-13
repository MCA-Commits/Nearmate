import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarPlus } from 'lucide-react';
import BookingShell from '../components/BookingShell.jsx';
import BookingCard from '../components/BookingCard.jsx';
import BookingFilters from '../components/BookingFilters.jsx';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import Loader from '../../../components/common/Loader.jsx';
import { getMyBookings } from '../services/bookingService.js';
import { useBookingSocket } from '../hooks/useBookingSocket.js';

function MyBookings() {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [bookingType, setBookingType] = useState('All');
  const [sort, setSort] = useState('newest');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadBookings = useCallback(async () => {
    setError('');
    try {
      const res = await getMyBookings({ search, status, bookingType, sort });
      setBookings(res?.bookings || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, status, bookingType, sort]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  useBookingSocket({
    onEvent: {
      'booking:updated': () => loadBookings(),
    },
  });

  return (
    <BookingShell
      pageTitle="My Bookings"
      pageSubtitle="Search, filter, track, and manage all your service bookings."
      pageActions={
        <Button
          variant="primary"
          leftIcon={<CalendarPlus className="w-4 h-4" />}
          onClick={() => navigate('/bookings/new')}
        >
          New Booking
        </Button>
      }
    >
      <div className="space-y-6">
        <Card padding="sm">
          <BookingFilters
            search={search}
            onSearchChange={setSearch}
            status={status}
            onStatusChange={setStatus}
            bookingType={bookingType}
            onBookingTypeChange={setBookingType}
            sort={sort}
            onSortChange={setSort}
          />
        </Card>

        {error && (
          <div className="p-4 rounded-nm-lg bg-danger-light border border-danger/20 text-sm text-danger">
            {error}
          </div>
        )}

        {loading ? (
          <div className="py-12 flex justify-center">
            <Loader size="lg" showLabel label="Loading bookings..." />
          </div>
        ) : bookings.length === 0 ? (
          <Card>
            <div className="text-center py-10 space-y-3">
              <p className="text-sm text-text-secondary">No bookings found matching your filters.</p>
              <Button variant="primary" onClick={() => navigate('/bookings/new')}>
                Book a Service
              </Button>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {bookings.map((booking) => (
              <BookingCard
                key={booking.bookingId}
                booking={booking}
                role="customer"
                onViewDetails={(b) => navigate(`/bookings/${b.bookingId}`)}
                onOpenChat={(b) => navigate(`/messages?bookingId=${b.bookingId}`)}
              />
            ))}
          </div>
        )}
      </div>
    </BookingShell>
  );
}

export default MyBookings;
