import { useState } from 'react';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import ServiceForm from '../components/ServiceForm.jsx';
import {
  PROVIDER_PAGES,
  SERVICE_CATEGORIES,
} from '../constants/providerConstants.js';
import { createService } from '../services/serviceApi.js';

function AddService({
  categories = SERVICE_CATEGORIES,
  hasProfile = true,
  onCreated,
  onCancel,
  onNavigate,
}) {
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  if (!hasProfile) {
    return (
      <Card
        title="Provider Profile Required"
        subtitle="Set up your provider profile before adding services."
      >
        <Button
          variant="primary"
          onClick={() => onNavigate && onNavigate(PROVIDER_PAGES.PROFILE)}
        >
          Create Provider Profile
        </Button>
      </Card>
    );
  }

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    setServerError('');
    try {
      const created = await createService(payload);
      if (onCreated) {
        await onCreated(created);
      }
    } catch (err) {
      setServerError(err?.message || 'Unable to create service.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card
      title="Add New Service"
      subtitle="Publish a service with category, starting price, description, and photographs."
    >
      <ServiceForm
        categories={categories}
        submitLabel="Create Service"
        submitting={submitting}
        serverError={serverError}
        onSubmit={handleSubmit}
        onCancel={onCancel}
      />
    </Card>
  );
}

export default AddService;
