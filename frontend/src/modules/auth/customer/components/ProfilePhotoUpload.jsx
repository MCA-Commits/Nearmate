import { useEffect, useRef, useState } from 'react';
import Button from '../../../../components/common/Button.jsx';
import Modal from '../../../../components/common/Modal.jsx';

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'NM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function isSupportedImageFile(file) {
  const mimeValid = ALLOWED_MIME_TYPES.includes((file.type || '').toLowerCase());
  const lowerName = (file.name || '').toLowerCase();
  const extValid = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  return mimeValid || extValid;
}

/**
 * Profile Photo Upload & Removal component connected to backend photo APIs.
 * Validates format/size on the client, shows loading states, and confirms deletion.
 */
function ProfilePhotoUpload({
  currentPhotoUrl = '',
  fullName = '',
  onUpload,
  onRemove,
  loading = false,
  disabled = false,
}) {
  const fileInputRef = useRef(null);
  const objectUrlRef = useRef(null);
  const [tempPreviewUrl, setTempPreviewUrl] = useState('');
  const [error, setError] = useState('');
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  const isBusy = loading || disabled;
  const displayedPhotoUrl = tempPreviewUrl || currentPhotoUrl;

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        window.URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
    };
  }, []);

  const clearTempPreview = () => {
    if (objectUrlRef.current) {
      window.URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setTempPreviewUrl('');
  };

  const handleTriggerSelect = () => {
    if (isBusy) return;
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || isBusy) return;

    if (!isSupportedImageFile(file)) {
      setError('Unsupported file format. Please choose a JPG, JPEG, PNG, or WEBP image.');
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setError('File size exceeds 5 MB. Please select a smaller image.');
      return;
    }

    setError('');
    clearTempPreview();

    const previewUrl = window.URL.createObjectURL(file);
    objectUrlRef.current = previewUrl;
    setTempPreviewUrl(previewUrl);

    if (onUpload) {
      try {
        await onUpload(file);
      } catch (err) {
        setError(err?.message || 'Unable to upload profile photo.');
      } finally {
        clearTempPreview();
      }
    }
  };

  const handleConfirmRemove = async () => {
    setIsConfirmOpen(false);
    setError('');
    clearTempPreview();

    if (onRemove) {
      try {
        await onRemove();
      } catch (err) {
        setError(err?.message || 'Unable to remove profile photo.');
      }
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
        <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-border bg-primary-light flex items-center justify-center shrink-0">
          {displayedPhotoUrl ? (
            <img
              src={displayedPhotoUrl}
              alt={`${fullName || 'Customer'} profile`}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-2xl font-bold text-primary select-none">
              {getInitials(fullName)}
            </span>
          )}
        </div>

        <div className="space-y-2 min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleTriggerSelect}
              loading={loading}
              disabled={isBusy}
            >
              {loading
                ? 'Processing...'
                : currentPhotoUrl
                  ? 'Change Photo'
                  : 'Select Photo'}
            </Button>

            {currentPhotoUrl && (
              <Button
                type="button"
                variant="danger"
                size="sm"
                onClick={() => setIsConfirmOpen(true)}
                disabled={isBusy}
              >
                Remove Photo
              </Button>
            )}
          </div>

          <p className="text-xs text-text-secondary">
            Accepted formats: JPG, JPEG, PNG, WEBP. Maximum file size: 5 MB.
          </p>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="sr-only"
        aria-label="Upload profile photograph"
        disabled={isBusy}
      />

      {error && (
        <p role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      )}

      <Modal
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        title="Remove Profile Photo"
        description="Are you sure you want to delete your current profile photo?"
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setIsConfirmOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleConfirmRemove} loading={loading}>
              Remove Photo
            </Button>
          </>
        }
      >
        <p className="text-text-secondary">
          Your profile will revert to displaying your initials until you upload a new photo.
        </p>
      </Modal>
    </div>
  );
}

export default ProfilePhotoUpload;
