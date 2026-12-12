import { useEffect, useState } from 'react';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import Loader from '../../../components/common/Loader.jsx';
import ServiceForm from '../components/ServiceForm.jsx';
import { SERVICE_CATEGORIES } from '../constants/providerConstants.js';
import { getServiceById, updateService } from '../services/serviceApi.js';

function EditService({
  serviceId,
  initialService = null,
  categories = SERVICE_CATEGORIES,
  onUpdated,
  onCancel,
}) {
  const [service, setService] = useState(initialService);
  const [loading, setLoading] = useState(!initialService && Boolean(serviceId));
  const [loadError, setLoadError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    if (initialService) {
      setService(initialService);
      setLoading(false);
      return;
    }
    if (!serviceId) return;

    let active = true;
    setLoading(true);
    setLoadError('');
    getServiceById(serviceId)
      .then((data) => {
        if (active) setService(data);
      })
      .catch((err) => {
        if (active) setLoadError(err?.message || 'Unable to load service details.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [serviceId, initialService]);

  if (loading) {
    return (
      <div className="py-16 flex justify-center">
        <Loader size="lg" showLabel label="Loading service details..." />
      </div>
    );
  }

  if (loadError || !service) {
    return (
      <Card
        title="Service Unavailable"
        subtitle={loadError || 'Select a service from My Services to edit its details.'}
      >
        {onCancel && (
          <Button variant="outline" onClick={onCancel}>
            Back to My Services
          </Button>
        )}
      </Card>
    );
  }

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    setServerError('');
    try {
      const updated = await updateService(service._id, payload);
      if (onUpdated) {
        await onUpdated(updated);
      }
    } catch (err) {
      setServerError(err?.message || 'Unable to update service.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card
      title={`Edit Service: ${service.serviceName}`}
      subtitle="Update pricing, category, description, images, or active visibility."
    >
      <ServiceForm
        key={service._id}
        initialValues={service}
        categories={categories}
        submitLabel="Update Service"
        submitting={submitting}
        serverError={serverError}
        onSubmit={handleSubmit}
        onCancel={onCancel}
      />
    </Card>
  );
}

export default EditService;
