import { useState } from 'react';
import Card from '../../../../components/common/Card.jsx';
import Input from '../../../../components/common/Input.jsx';
import Button from '../../../../components/common/Button.jsx';
import PasswordStrength from '../../components/PasswordStrength.jsx';
import { validateConfirmPassword, validatePassword } from '../../utils/validation.js';

function getUtf8ByteLength(value = '') {
  if (typeof window !== 'undefined' && window.TextEncoder) {
    return new window.TextEncoder().encode(value).length;
  }
  return value.length;
}

/**
 * Reusable Change Password form with client-side validation, password strength,
 * visibility controls, and loading/error states.
 */
function PasswordChangeForm({ onSubmit, onCancel, isSubmitting = false, status = null }) {
  const [formValues, setFormValues] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});

  const handleChange = (field) => (event) => {
    const value = event.target.value;
    setFormValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    let newPasswordError = validatePassword(formValues.newPassword, {
      minLength: 8,
      label: 'New Password',
    });

    if (!newPasswordError && getUtf8ByteLength(formValues.newPassword) > 72) {
      newPasswordError = 'New Password must not exceed 72 UTF-8 bytes.';
    }

    if (
      !newPasswordError &&
      formValues.currentPassword &&
      formValues.newPassword === formValues.currentPassword
    ) {
      newPasswordError = 'New Password must be different from your current password.';
    }

    const nextErrors = {
      currentPassword: validatePassword(formValues.currentPassword, {
        requiredOnly: true,
        label: 'Current Password',
      }),
      newPassword: newPasswordError,
      confirmPassword: validateConfirmPassword(
        formValues.newPassword,
        formValues.confirmPassword
      ),
    };

    setErrors(nextErrors);
    return !Object.values(nextErrors).some(Boolean);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    if (!validateForm()) {
      return;
    }

    if (onSubmit) {
      const result = await onSubmit({
        currentPassword: formValues.currentPassword,
        newPassword: formValues.newPassword,
        confirmPassword: formValues.confirmPassword,
      });

      if (result?.success) {
        setFormValues({
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        });
        setErrors({});
      } else if (result?.fieldErrors && typeof result.fieldErrors === 'object') {
        setErrors((prev) => ({ ...prev, ...result.fieldErrors }));
      }
    }
  };

  return (
    <Card
      title="Change Password"
      subtitle="Enter your current password and choose a strong new password"
    >
      {status?.message && (
        <div
          role={status.type === 'error' ? 'alert' : 'status'}
          aria-live="polite"
          className={[
            'mb-5 rounded-nm border px-4 py-3 text-sm',
            status.type === 'error'
              ? 'bg-danger-light border-danger/30 text-danger'
              : status.type === 'success'
                ? 'bg-success-light border-success/30 text-success'
                : 'bg-primary-light border-primary/30 text-text-primary',
          ].join(' ')}
        >
          {status.title && <p className="font-semibold mb-0.5">{status.title}</p>}
          <p>{status.message}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          id="change-current-password"
          name="currentPassword"
          type="password"
          label="Current Password"
          placeholder="Enter your current password"
          autoComplete="current-password"
          value={formValues.currentPassword}
          onChange={handleChange('currentPassword')}
          error={errors.currentPassword}
          disabled={isSubmitting}
          required
        />

        <div>
          <Input
            id="change-new-password"
            name="newPassword"
            type="password"
            label="New Password"
            placeholder="Minimum 8 characters"
            autoComplete="new-password"
            value={formValues.newPassword}
            onChange={handleChange('newPassword')}
            error={errors.newPassword}
            disabled={isSubmitting}
            required
          />
          <PasswordStrength password={formValues.newPassword} />
        </div>

        <Input
          id="change-confirm-password"
          name="confirmPassword"
          type="password"
          label="Confirm New Password"
          placeholder="Re-enter your new password"
          autoComplete="new-password"
          value={formValues.confirmPassword}
          onChange={handleChange('confirmPassword')}
          error={errors.confirmPassword}
          disabled={isSubmitting}
          required
        />

        <div className="pt-4 border-t border-border flex flex-wrap items-center justify-end gap-3">
          {onCancel && (
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
          )}
          <Button type="submit" variant="primary" loading={isSubmitting}>
            {isSubmitting ? 'Updating Password...' : 'Update Password'}
          </Button>
        </div>
      </form>
    </Card>
  );
}

export default PasswordChangeForm;
