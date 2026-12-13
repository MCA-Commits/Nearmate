import { useEffect, useState } from 'react';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import Input from '../../../components/common/Input.jsx';
import Loader from '../../../components/common/Loader.jsx';
import AvailabilityStatus from '../components/AvailabilityStatus.jsx';
import WorkingHoursForm from '../components/WorkingHoursForm.jsx';
import { PROVIDER_PAGES } from '../constants/providerConstants.js';
import {
  updateAvailability,
  updateTemporaryUnavailability,
  updateWeeklySchedule,
} from '../services/availabilityApi.js';
import { formatDateInputValue } from '../utils/formatters.js';
import { validateTemporaryUnavailabilityForm } from '../utils/validation.js';

function ProviderAvailability({
  availability,
  hasProfile = true,
  loading = false,
  onAvailabilityChanged,
  onNavigate,
}) {
  const [statusBusy, setStatusBusy] = useState(false);
  const [scheduleBusy, setScheduleBusy] = useState(false);
  const [tempBusy, setTempBusy] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  const [tempErrors, setTempErrors] = useState({});

  const [tempForm, setTempForm] = useState({
    isEnabled: Boolean(availability?.temporaryUnavailability?.isEnabled),
    reason: availability?.temporaryUnavailability?.reason || '',
    startDate: formatDateInputValue(availability?.temporaryUnavailability?.startDate),
    endDate: formatDateInputValue(availability?.temporaryUnavailability?.endDate),
  });

  useEffect(() => {
    setTempForm({
      isEnabled: Boolean(availability?.temporaryUnavailability?.isEnabled),
      reason: availability?.temporaryUnavailability?.reason || '',
      startDate: formatDateInputValue(availability?.temporaryUnavailability?.startDate),
      endDate: formatDateInputValue(availability?.temporaryUnavailability?.endDate),
    });
  }, [availability]);

  if (loading) {
    return (
      <div className="py-16 flex justify-center">
        <Loader size="lg" showLabel label="Loading availability settings..." />
      </div>
    );
  }

  if (!hasProfile) {
    return (
      <Card
        title="Provider Profile Required"
        subtitle="Create your provider profile before configuring availability and working hours."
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

  const handleStatusChange = async (status) => {
    setStatusBusy(true);
    setFeedback('');
    setError('');
    try {
      const updated = await updateAvailability({ status });
      setFeedback('Availability status updated.');
      if (onAvailabilityChanged) await onAvailabilityChanged(updated);
    } catch (err) {
      setError(err?.message || 'Unable to update availability status.');
    } finally {
      setStatusBusy(false);
    }
  };

  const handleSaveSchedule = async (schedulePayload) => {
    setScheduleBusy(true);
    setFeedback('');
    setError('');
    try {
      const updated = await updateWeeklySchedule(schedulePayload);
      setFeedback('Working hours, break times, and coverage radius saved.');
      if (onAvailabilityChanged) await onAvailabilityChanged(updated);
    } catch (err) {
      setError(err?.message || 'Unable to save weekly schedule.');
    } finally {
      setScheduleBusy(false);
    }
  };

  const handleSaveTemporary = async (event) => {
    event.preventDefault();
    setFeedback('');
    setError('');

    const validationErrors = validateTemporaryUnavailabilityForm(tempForm);
    if (Object.keys(validationErrors).length > 0) {
      setTempErrors(validationErrors);
      return;
    }

    setTempErrors({});
    setTempBusy(true);
    try {
      const updated = await updateTemporaryUnavailability({
        isEnabled: tempForm.isEnabled,
        reason: tempForm.reason.trim(),
        startDate: tempForm.isEnabled ? tempForm.startDate : null,
        endDate: tempForm.isEnabled ? tempForm.endDate : null,
      });
      setFeedback(
        tempForm.isEnabled
          ? 'Temporary unavailability enabled.'
          : 'Temporary unavailability cleared.'
      );
      if (onAvailabilityChanged) await onAvailabilityChanged(updated);
    } catch (err) {
      setError(err?.message || 'Unable to update temporary unavailability.');
    } finally {
      setTempBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          role="status"
          className="rounded-nm border border-success/30 bg-success-light px-4 py-3 text-sm text-success font-medium"
        >
          {feedback}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-nm border border-danger/30 bg-danger-light px-4 py-3 text-sm text-danger font-medium"
        >
          {error}
        </div>
      )}

      <AvailabilityStatus
        availability={availability}
        updating={statusBusy}
        onSelectStatus={handleStatusChange}
      />

      <Card
        title="Working Hours, Breaks & Weekly Schedule"
        subtitle="Define your operating hours, break slots, and service coverage radius."
      >
        <WorkingHoursForm
          availability={availability}
          saving={scheduleBusy}
          onSaveSchedule={handleSaveSchedule}
        />
      </Card>

      <Card
        title="Temporary Unavailability"
        subtitle="Pause incoming service visibility during holidays, travel, or maintenance."
      >
        <form onSubmit={handleSaveTemporary} className="space-y-4" noValidate>
          <label className="flex items-center gap-2.5 text-sm font-medium text-text-primary cursor-pointer">
            <input
              type="checkbox"
              checked={tempForm.isEnabled}
              onChange={(e) =>
                setTempForm((prev) => ({ ...prev, isEnabled: e.target.checked }))
              }
              className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
            />
            <span>Enable Temporary Unavailability</span>
          </label>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              label="Reason (Optional)"
              placeholder="e.g., Out of town until Monday"
              value={tempForm.reason}
              onChange={(e) => setTempForm((prev) => ({ ...prev, reason: e.target.value }))}
            />
            <Input
              type="date"
              label="Start Date"
              value={tempForm.startDate}
              disabled={!tempForm.isEnabled}
              onChange={(e) => setTempForm((prev) => ({ ...prev, startDate: e.target.value }))}
              error={tempErrors.dateRange}
            />
            <Input
              type="date"
              label="End Date"
              value={tempForm.endDate}
              disabled={!tempForm.isEnabled}
              onChange={(e) => setTempForm((prev) => ({ ...prev, endDate: e.target.value }))}
              error={tempErrors.endDate}
            />
          </div>

          <div className="flex justify-end pt-2 border-t border-border">
            <Button type="submit" variant="secondary" loading={tempBusy}>
              Save Temporary Unavailability
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

export default ProviderAvailability;
