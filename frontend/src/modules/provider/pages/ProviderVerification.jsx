import { useEffect, useId, useState } from 'react';
import Card from '../../../components/common/Card.jsx';
import Button from '../../../components/common/Button.jsx';
import Input from '../../../components/common/Input.jsx';
import Loader from '../../../components/common/Loader.jsx';
import VerificationStatus from '../components/VerificationStatus.jsx';
import {
  BUSINESS_DOCUMENT_TYPES,
  IDENTITY_DOCUMENT_TYPES,
  MAX_VERIFICATION_DOCS,
  PROVIDER_PAGES,
  PROVIDER_TYPES,
  VERIFICATION_STATUSES,
} from '../constants/providerConstants.js';
import { uploadProviderFile } from '../services/providerApi.js';
import {
  resubmitVerification,
  submitVerification,
} from '../services/verificationApi.js';
import {
  isSafeMediaUrl,
  validateFileSelection,
  validateVerificationSubmission,
} from '../utils/validation.js';

function DocumentSection({
  title,
  helperText,
  docTypeOptions,
  documents,
  scope,
  required = false,
  disabled = false,
  onAddDocument,
  onRemoveDocument,
  error = '',
}) {
  const selectId = useId();
  const fileInputId = useId();

  const [docType, setDocType] = useState(docTypeOptions[0]);
  const [docNumberMasked, setDocNumberMasked] = useState('');
  const [docUrl, setDocUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [localError, setLocalError] = useState('');

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setLocalError('');
    if (documents.length >= MAX_VERIFICATION_DOCS) {
      setLocalError(`Maximum ${MAX_VERIFICATION_DOCS} documents allowed.`);
      return;
    }

    const validationError = validateFileSelection(file, 'document');
    if (validationError) {
      setLocalError(validationError);
      return;
    }

    setUploading(true);
    try {
      const uploaded = await uploadProviderFile(file, scope);
      onAddDocument({
        ...uploaded,
        docType,
        docNumberMasked: docNumberMasked.trim(),
      });
      setDocNumberMasked('');
    } catch (err) {
      setLocalError(
        err?.message ||
          'Cloud upload is unavailable right now. You can attach a hosted document URL below.'
      );
    } finally {
      setUploading(false);
    }
  };

  const handleAttachUrl = () => {
    setLocalError('');
    if (documents.length >= MAX_VERIFICATION_DOCS) {
      setLocalError(`Maximum ${MAX_VERIFICATION_DOCS} documents allowed.`);
      return;
    }
    if (!isSafeMediaUrl(docUrl)) {
      setLocalError('Enter a valid http(s) URL for the uploaded document.');
      return;
    }
    onAddDocument({
      docType,
      docNumberMasked: docNumberMasked.trim(),
      fileName: docType,
      url: docUrl.trim(),
      mimeType: 'application/pdf',
      size: 0,
    });
    setDocUrl('');
    setDocNumberMasked('');
  };

  return (
    <div className="space-y-3 p-4 rounded-nm bg-background border border-border">
      <div>
        <h3 className="text-sm font-semibold text-text-primary">
          {title}
          {required && <span className="text-danger ml-1">*</span>}
        </h3>
        <p className="text-xs text-text-secondary mt-0.5">{helperText}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label
            htmlFor={selectId}
            className="block text-sm font-medium text-text-primary mb-1.5"
          >
            Document Type
          </label>
          <select
            id={selectId}
            value={docType}
            disabled={disabled}
            onChange={(e) => setDocType(e.target.value)}
            className="w-full h-10 rounded-nm bg-surface text-sm text-text-primary px-3.5 border border-border focus:outline-none focus:ring-2 focus:border-primary focus:ring-primary/20"
          >
            {docTypeOptions.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <Input
          label="Masked Reference / Last 4 Digits (Optional)"
          placeholder="e.g., XXXX-XXXX-1234"
          value={docNumberMasked}
          disabled={disabled}
          onChange={(e) => setDocNumberMasked(e.target.value)}
        />
      </div>

      <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-end">
        <div className="flex-1">
          <Input
            label="Document URL (if already hosted)"
            placeholder="https://example.com/document.pdf"
            value={docUrl}
            disabled={disabled}
            onChange={(e) => setDocUrl(e.target.value)}
          />
        </div>
        <Button
          type="button"
          variant="outline"
          disabled={disabled}
          onClick={handleAttachUrl}
          className="shrink-0"
        >
          Attach URL
        </Button>

        <label
          htmlFor={fileInputId}
          className={[
            'inline-flex items-center justify-center h-10 px-4 rounded-nm text-sm font-medium border border-border bg-surface text-text-primary hover:bg-slate-50 nm-focus-ring shrink-0',
            disabled || uploading ? 'opacity-50 pointer-events-none' : 'cursor-pointer',
          ].join(' ')}
        >
          {uploading ? 'Uploading...' : 'Upload File'}
        </label>
        <input
          id={fileInputId}
          type="file"
          accept="image/jpeg,image/png,image/webp,application/pdf"
          disabled={disabled || uploading}
          onChange={handleFileChange}
          className="sr-only"
        />
      </div>

      {(localError || error) && (
        <p role="alert" className="text-xs font-medium text-danger">
          {localError || error}
        </p>
      )}

      {documents.length > 0 && (
        <ul className="space-y-2 pt-1">
          {documents.map((doc, idx) => (
            <li
              key={`${doc.url}-${idx}`}
              className="flex items-center justify-between gap-3 px-3 py-2 rounded-nm bg-surface border border-border text-xs"
            >
              <div className="min-w-0">
                <p className="font-semibold text-text-primary truncate">{doc.docType}</p>
                <p className="text-text-secondary truncate">
                  {doc.docNumberMasked ? `Ref: ${doc.docNumberMasked} • ` : ''}
                  {doc.url}
                </p>
              </div>
              {!disabled && (
                <Button
                  type="button"
                  size="sm"
                  variant="danger"
                  onClick={() => onRemoveDocument(idx)}
                >
                  Remove
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ProviderVerification({
  profile,
  verification,
  hasProfile = true,
  loading = false,
  onVerificationChanged,
  onNavigate,
}) {
  const notesId = useId();
  const status =
    verification?.status ||
    profile?.verification?.status ||
    VERIFICATION_STATUSES.NOT_SUBMITTED;
  const providerType = profile?.providerType || PROVIDER_TYPES.INDIVIDUAL;
  const isBusiness = providerType === PROVIDER_TYPES.BUSINESS;

  const [identityDocuments, setIdentityDocuments] = useState(
    verification?.identityDocuments || []
  );
  const [businessDocuments, setBusinessDocuments] = useState(
    verification?.businessDocuments || []
  );
  const [notes, setNotes] = useState(verification?.notes || '');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (!verification) return;
    setIdentityDocuments(
      Array.isArray(verification.identityDocuments) ? verification.identityDocuments : []
    );
    setBusinessDocuments(
      Array.isArray(verification.businessDocuments) ? verification.businessDocuments : []
    );
    setNotes(verification.notes || '');
  }, [verification]);

  if (loading) {
    return (
      <div className="py-16 flex justify-center">
        <Loader size="lg" showLabel label="Loading verification details..." />
      </div>
    );
  }

  if (!hasProfile) {
    return (
      <Card
        title="Provider Profile Required"
        subtitle="Create your provider profile before submitting verification documents."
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

  const canSubmit = status === VERIFICATION_STATUSES.NOT_SUBMITTED;
  const canResubmit = status === VERIFICATION_STATUSES.REJECTED;
  const formEditable = canSubmit || canResubmit;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');
    setSuccessMessage('');

    const payload = {
      identityDocuments,
      businessDocuments,
      notes: notes.trim(),
    };

    const validationErrors = validateVerificationSubmission(payload, providerType);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const updated = canResubmit
        ? await resubmitVerification(payload)
        : await submitVerification(payload);
      setSuccessMessage(
        canResubmit
          ? 'Updated documents resubmitted for Module 5 Admin review.'
          : 'Verification documents submitted for Module 5 Admin review.'
      );
      if (onVerificationChanged) {
        await onVerificationChanged(updated);
      }
    } catch (err) {
      setServerError(err?.message || 'Unable to submit verification documents.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <VerificationStatus verification={verification} />

      <Card
        title={
          canResubmit
            ? 'Resubmit Verification Documents'
            : 'Submit Verification Documents'
        }
        subtitle="Upload valid identity documents (JPG, PNG, WEBP, or PDF up to 10 MB). Only NearMate Administrators can approve or reject verification."
      >
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {serverError && (
            <div
              role="alert"
              className="rounded-nm border border-danger/30 bg-danger-light px-4 py-3 text-sm text-danger font-medium"
            >
              {serverError}
            </div>
          )}

          {successMessage && (
            <div
              role="status"
              className="rounded-nm border border-success/30 bg-success-light px-4 py-3 text-sm text-success font-medium"
            >
              {successMessage}
            </div>
          )}

          {!formEditable && (
            <div className="rounded-nm border border-primary/25 bg-primary-light px-4 py-3 text-sm text-text-primary">
              {status === VERIFICATION_STATUSES.PENDING
                ? 'Your documents are currently under review by the NearMate Admin team. Submissions are locked until review is completed.'
                : 'Your account is already verified and approved.'}
            </div>
          )}

          <DocumentSection
            title="Identity Documents"
            helperText="Provide government-issued photo ID (e.g., Aadhaar, PAN, Driving License)."
            docTypeOptions={IDENTITY_DOCUMENT_TYPES}
            documents={identityDocuments}
            scope="verification_identity"
            required
            disabled={!formEditable}
            error={errors.identityDocuments}
            onAddDocument={(doc) => {
              setIdentityDocuments((prev) => [...prev, doc]);
              setErrors((prev) => ({ ...prev, identityDocuments: '' }));
            }}
            onRemoveDocument={(index) =>
              setIdentityDocuments((prev) => prev.filter((_, idx) => idx !== index))
            }
          />

          <DocumentSection
            title="Business / Shop Documents"
            helperText={
              isBusiness
                ? 'Required for Business / Shop accounts (e.g., Shop License, GST, Udyam certificate).'
                : 'Optional for individual providers; attach any trade certificate if available.'
            }
            docTypeOptions={BUSINESS_DOCUMENT_TYPES}
            documents={businessDocuments}
            scope="verification_business"
            required={isBusiness}
            disabled={!formEditable}
            error={errors.businessDocuments}
            onAddDocument={(doc) => {
              setBusinessDocuments((prev) => [...prev, doc]);
              setErrors((prev) => ({ ...prev, businessDocuments: '' }));
            }}
            onRemoveDocument={(index) =>
              setBusinessDocuments((prev) => prev.filter((_, idx) => idx !== index))
            }
          />

          <div>
            <label
              htmlFor={notesId}
              className="block text-sm font-medium text-text-primary mb-1.5"
            >
              Notes for Admin Reviewer (Optional)
            </label>
            <textarea
              id={notesId}
              rows={3}
              disabled={!formEditable}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add any clarifying context about your submitted documents."
              className="w-full rounded-nm bg-surface text-sm text-text-primary px-3.5 py-2.5 border border-border placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:border-primary focus:ring-primary/20 disabled:bg-slate-100"
            />
          </div>

          {formEditable && (
            <div className="flex justify-end pt-3 border-t border-border">
              <Button type="submit" variant="primary" loading={submitting}>
                {canResubmit ? 'Resubmit Documents' : 'Submit for Verification'}
              </Button>
            </div>
          )}
        </form>
      </Card>
    </div>
  );
}

export default ProviderVerification;
