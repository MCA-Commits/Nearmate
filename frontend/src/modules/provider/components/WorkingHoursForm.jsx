import { useEffect, useId, useState } from 'react';
import Button from '../../../components/common/Button.jsx';
import Input from '../../../components/common/Input.jsx';
import {
  COVERAGE_RADIUS_OPTIONS,
  WORKING_DAYS,
} from '../constants/providerConstants.js';
import { validateAvailabilitySettings } from '../utils/validation.js';

function buildInitialSchedule(availability) {
  const defaultOpen = availability?.openingTime || '09:00';
  const defaultClose = availability?.closingTime || '18:00';
  const activeSet = new Set(
    availability?.workingDays || ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
  );

  if (Array.isArray(availability?.weeklySchedule) && availability.weeklySchedule.length > 0) {
    const byDay = new Map(availability.weeklySchedule.map((entry) => [entry.day, entry]));
    return WORKING_DAYS.map((dayObj) => {
      const found = byDay.get(dayObj.value);
      return (
        found || {
          day: dayObj.value,
          isOpen: activeSet.has(dayObj.value),
          openingTime: defaultOpen,
          closingTime: defaultClose,
          breaks: [],
        }
      );
    });
  }

  return WORKING_DAYS.map((dayObj) => ({
    day: dayObj.value,
    isOpen: activeSet.has(dayObj.value),
    openingTime: defaultOpen,
    closingTime: defaultClose,
    breaks: [],
  }));
}

function WorkingHoursForm({
  availability,
  saving = false,
  serverError = '',
  onSaveSchedule,
}) {
  const radiusId = useId();
  const [workingDays, setWorkingDays] = useState(
    availability?.workingDays || ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
  );
  const [openingTime, setOpeningTime] = useState(availability?.openingTime || '09:00');
  const [closingTime, setClosingTime] = useState(availability?.closingTime || '18:00');
  const [coverageRadiusKm, setCoverageRadiusKm] = useState(availability?.coverageRadiusKm ?? 5);
  const [breaks, setBreaks] = useState(availability?.breaks || []);
  const [weeklySchedule, setWeeklySchedule] = useState(() => buildInitialSchedule(availability));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!availability) return;
    setWorkingDays(
      availability.workingDays || ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
    );
    setOpeningTime(availability.openingTime || '09:00');
    setClosingTime(availability.closingTime || '18:00');
    setCoverageRadiusKm(availability.coverageRadiusKm ?? 5);
    setBreaks(Array.isArray(availability.breaks) ? availability.breaks : []);
    setWeeklySchedule(buildInitialSchedule(availability));
  }, [availability]);

  const toggleDay = (dayValue) => {
    setWorkingDays((prev) => {
      const next = prev.includes(dayValue)
        ? prev.filter((item) => item !== dayValue)
        : [...prev, dayValue];
      setWeeklySchedule((sched) =>
        sched.map((entry) =>
          entry.day === dayValue ? { ...entry, isOpen: next.includes(dayValue) } : entry
        )
      );
      return next;
    });
  };

  const applyDefaultHoursToSchedule = () => {
    setWeeklySchedule((prev) =>
      prev.map((entry) => ({
        ...entry,
        isOpen: workingDays.includes(entry.day),
        openingTime,
        closingTime,
        breaks: breaks.map((b) => ({ ...b })),
      }))
    );
  };

  const handleScheduleChange = (dayValue, field, value) => {
    setWeeklySchedule((prev) =>
      prev.map((entry) => (entry.day === dayValue ? { ...entry, [field]: value } : entry))
    );
    if (field === 'isOpen') {
      setWorkingDays((prev) =>
        value
          ? prev.includes(dayValue)
            ? prev
            : [...prev, dayValue]
          : prev.filter((d) => d !== dayValue)
      );
    }
  };

  const handleAddBreak = () => {
    if (breaks.length >= 5) return;
    setBreaks((prev) => [
      ...prev,
      { label: 'Lunch Break', startTime: '13:00', endTime: '14:00' },
    ]);
  };

  const handleUpdateBreak = (index, field, value) => {
    setBreaks((prev) =>
      prev.map((slot, idx) => (idx === index ? { ...slot, [field]: value } : slot))
    );
  };

  const handleRemoveBreak = (index) => {
    setBreaks((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationErrors = validateAvailabilitySettings({
      openingTime,
      closingTime,
      coverageRadiusKm,
      breaks,
    });
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    await onSaveSchedule({
      workingDays,
      openingTime,
      closingTime,
      coverageRadiusKm: Number(coverageRadiusKm),
      breaks,
      weeklySchedule,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {serverError && (
        <div
          role="alert"
          className="rounded-nm border border-danger/30 bg-danger-light px-4 py-3 text-sm text-danger font-medium"
        >
          {serverError}
        </div>
      )}

      <div className="space-y-2">
        <p className="text-sm font-medium text-text-primary">Working Days</p>
        <div className="flex flex-wrap gap-2">
          {WORKING_DAYS.map((day) => {
            const active = workingDays.includes(day.value);
            return (
              <button
                key={day.value}
                type="button"
                onClick={() => toggleDay(day.value)}
                aria-pressed={active}
                className={[
                  'px-3.5 py-2 rounded-nm text-xs font-semibold border transition-colors nm-focus-ring',
                  active
                    ? 'bg-primary text-white border-primary'
                    : 'bg-surface text-text-secondary border-border hover:bg-background',
                ].join(' ')}
              >
                {day.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Input
          type="time"
          label="Default Opening Time"
          value={openingTime}
          onChange={(e) => setOpeningTime(e.target.value)}
          error={errors.openingTime}
          required
        />
        <Input
          type="time"
          label="Default Closing Time"
          value={closingTime}
          onChange={(e) => setClosingTime(e.target.value)}
          error={errors.closingTime}
          required
        />
        <div>
          <label
            htmlFor={radiusId}
            className="block text-sm font-medium text-text-primary mb-1.5"
          >
            Service Coverage Radius
          </label>
          <select
            id={radiusId}
            value={coverageRadiusKm}
            onChange={(e) => setCoverageRadiusKm(Number(e.target.value))}
            className="w-full h-10 rounded-nm bg-surface text-sm text-text-primary px-3.5 border border-border focus:outline-none focus:ring-2 focus:border-primary focus:ring-primary/20"
          >
            {COVERAGE_RADIUS_OPTIONS.map((km) => (
              <option key={km} value={km}>
                Within {km} km
              </option>
            ))}
          </select>
          {errors.coverageRadiusKm && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-danger">
              {errors.coverageRadiusKm}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-3 pt-2 border-t border-border">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-text-primary">Break Times</p>
            <p className="text-xs text-text-secondary">
              Optional daily breaks (e.g., lunch break) excluded from booking slots.
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={handleAddBreak}
            disabled={breaks.length >= 5}
          >
            Add Break
          </Button>
        </div>

        {errors.breaks && (
          <p role="alert" className="text-xs font-medium text-danger">
            {errors.breaks}
          </p>
        )}

        {breaks.length === 0 ? (
          <p className="text-xs text-text-secondary">No break times configured.</p>
        ) : (
          <div className="space-y-2.5">
            {breaks.map((slot, index) => (
              <div
                key={`break-${index}`}
                className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end p-3 rounded-nm bg-background border border-border"
              >
                <Input
                  label="Break Label"
                  value={slot.label || ''}
                  onChange={(e) => handleUpdateBreak(index, 'label', e.target.value)}
                  placeholder="Lunch Break"
                />
                <Input
                  type="time"
                  label="Start Time"
                  value={slot.startTime}
                  onChange={(e) => handleUpdateBreak(index, 'startTime', e.target.value)}
                />
                <Input
                  type="time"
                  label="End Time"
                  value={slot.endTime}
                  onChange={(e) => handleUpdateBreak(index, 'endTime', e.target.value)}
                />
                <Button
                  type="button"
                  size="sm"
                  variant="danger"
                  onClick={() => handleRemoveBreak(index)}
                >
                  Remove
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-3 pt-2 border-t border-border">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <p className="text-sm font-medium text-text-primary">Weekly Schedule</p>
            <p className="text-xs text-text-secondary">
              Fine-tune opening and closing hours for individual days of the week.
            </p>
          </div>
          <Button type="button" size="sm" variant="outline" onClick={applyDefaultHoursToSchedule}>
            Apply Default Hours to All Days
          </Button>
        </div>

        <div className="divide-y divide-border border border-border rounded-nm overflow-hidden bg-surface">
          {weeklySchedule.map((entry) => {
            const dayLabel =
              WORKING_DAYS.find((d) => d.value === entry.day)?.label || entry.day;
            return (
              <div
                key={entry.day}
                className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-center px-4 py-3"
              >
                <label className="flex items-center gap-2.5 text-sm font-medium text-text-primary cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(entry.isOpen)}
                    onChange={(e) => handleScheduleChange(entry.day, 'isOpen', e.target.checked)}
                    className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
                  />
                  <span>{dayLabel}</span>
                </label>

                <Input
                  type="time"
                  aria-label={`${dayLabel} opening time`}
                  value={entry.openingTime}
                  disabled={!entry.isOpen}
                  onChange={(e) => handleScheduleChange(entry.day, 'openingTime', e.target.value)}
                />

                <Input
                  type="time"
                  aria-label={`${dayLabel} closing time`}
                  value={entry.closingTime}
                  disabled={!entry.isOpen}
                  onChange={(e) => handleScheduleChange(entry.day, 'closingTime', e.target.value)}
                />

                <span
                  className={`text-xs font-medium ${
                    entry.isOpen ? 'text-success' : 'text-text-secondary'
                  }`}
                >
                  {entry.isOpen ? 'Open' : 'Closed'}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex justify-end pt-3 border-t border-border">
        <Button type="submit" variant="primary" loading={saving}>
          Save Working Hours & Schedule
        </Button>
      </div>
    </form>
  );
}

export default WorkingHoursForm;
