import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateCreateBookingPayload,
  validateReschedulePayload,
  validateStatusTransition,
} from '../src/modules/booking/validators/bookingValidator.js';
import { generateBookingId } from '../src/utils/generateBookingId.js';

test('generateBookingId produces NM-YYYYMMDD-XXXXXX format', () => {
  const id = generateBookingId();
  assert.match(id, /^NM-\d{8}-[A-F0-9]{6}$/);
});

test('validateCreateBookingPayload accepts valid Instant Booking', () => {
  assert.doesNotThrow(() =>
    validateCreateBookingPayload({
      serviceId: 'srv-mech-01',
      serviceName: 'Bike Breakdown & Puncture Repair',
      providerId: 'prov-101',
      bookingType: 'Instant Booking',
      problemDescription: 'Rear tyre punctured near Peelamedu signal.',
      serviceLocation: { address: '42 Avinashi Road, Peelamedu' },
    })
  );
});

test('validateCreateBookingPayload rejects Scheduled Booking without date/time', () => {
  assert.throws(
    () =>
      validateCreateBookingPayload({
        serviceId: 'srv-plumb-01',
        serviceName: 'Pipe Leak & Tap Repair',
        providerId: 'prov-102',
        bookingType: 'Scheduled Booking',
        problemDescription: 'Kitchen sink pipe leaking continuously.',
        serviceLocation: { address: '18 Cross Cut Road' },
      }),
    /Booking validation failed/
  );
});

test('validateCreateBookingPayload allows Emergency Booking without fixed providerId', () => {
  assert.doesNotThrow(() =>
    validateCreateBookingPayload({
      serviceId: 'srv-elec-01',
      serviceName: 'Switchboard & Wiring Fault Fix',
      bookingType: 'Emergency Booking',
      problemDescription: 'Main switchboard sparking urgently.',
      serviceLocation: { address: '9 DB Road, RS Puram' },
    })
  );
});

test('validateStatusTransition enforces valid workflow transitions', () => {
  assert.doesNotThrow(() => validateStatusTransition('Pending', 'Accepted'));
  assert.doesNotThrow(() => validateStatusTransition('Accepted', 'On the way'));
  assert.doesNotThrow(() => validateStatusTransition('On the way', 'In progress'));
  assert.doesNotThrow(() => validateStatusTransition('In progress', 'Completed'));

  assert.throws(() => validateStatusTransition('Pending', 'Completed'), /Cannot transition/);
  assert.throws(() => validateStatusTransition('Rejected', 'Accepted'), /Cannot transition/);
  assert.throws(() => validateStatusTransition('Cancelled', 'In progress'), /Cannot transition/);
});

test('validateReschedulePayload rejects past date', () => {
  assert.throws(
    () =>
      validateReschedulePayload({
        scheduledDate: '2020-01-01',
        scheduledTime: '10:00',
      }),
    /Reschedule validation failed/
  );
});
