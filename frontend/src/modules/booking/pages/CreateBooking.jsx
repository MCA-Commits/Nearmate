import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import BookingShell from '../components/BookingShell.jsx';
import BookingForm from '../components/BookingForm.jsx';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import Loader from '../../../components/common/Loader.jsx';
import { createBooking, getCatalog } from '../services/bookingService.js';

function CreateBooking() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [catalog, setCatalog] = useState({ services: [], providers: [] });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdBooking, setCreatedBooking] = useState(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const data = await getCatalog();
        if (active) {
          setCatalog({
            services: data?.services || [],
            providers: data?.providers || [],
          });
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (formData) => {
    setSubmitting(true);
    setError('');
    try {
      const response = await createBooking(formData);
      setCreatedBooking(response.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <BookingShell
      pageTitle="Book a Service"
      pageSubtitle="Request an instant, scheduled, or emergency service from verified nearby professionals."
      pageActions={
        <Button variant="outline" onClick={() => navigate('/bookings')}>
          Back to Dashboard
        </Button>
      }
    >
      {loading ? (
        <div className="py-16 flex justify-center">
          <Loader size="lg" showLabel label="Loading services and nearby providers..." />
        </div>
      ) : createdBooking ? (
        <Card>
          <div className="py-6 text-center max-w-lg mx-auto space-y-4">
            <div className="w-12 h-12 rounded-full bg-success-light text-success flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-bold text-text-primary">Booking Request Submitted!</h2>
            <p className="text-sm text-text-secondary">
              Your reference ID is{' '}
              <span className="font-bold text-primary">{createdBooking.bookingId}</span>.{' '}
              {createdBooking.isEmergencyBroadcast
                ? 'Nearby eligible providers have been notified.'
                : `${createdBooking.providerName || 'The selected provider'} has been notified.`}
            </p>
            <div className="p-4 rounded-nm bg-background border border-border text-left text-sm space-y-1.5">
              <p>
                <span className="text-text-secondary">Service:</span>{' '}
                <strong className="text-text-primary">{createdBooking.serviceName}</strong>
              </p>
              <p>
                <span className="text-text-secondary">Type:</span>{' '}
                <strong className="text-text-primary">{createdBooking.bookingType}</strong>
              </p>
              <p>
                <span className="text-text-secondary">Status:</span>{' '}
                <strong className="text-warning">{createdBooking.status}</strong>
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Button
                variant="primary"
                onClick={() => navigate(`/bookings/${createdBooking.bookingId}`)}
              >
                Track Booking Status
              </Button>
              <Button
                variant="outline"
                onClick={() => setCreatedBooking(null)}
              >
                Book Another Service
              </Button>
            </div>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {error && (
            <div className="p-4 rounded-nm-lg bg-danger-light border border-danger/20 text-sm text-danger">
              {error}
            </div>
          )}
          <BookingForm
            services={catalog.services}
            providers={catalog.providers}
            initialServiceId={searchParams.get('serviceId') || ''}
            initialProviderId={searchParams.get('providerId') || ''}
            onSubmit={handleSubmit}
            submitting={submitting}
          />
        </div>
      )}
    </BookingShell>
  );
}

export default CreateBooking;
