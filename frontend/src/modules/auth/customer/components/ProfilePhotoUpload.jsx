import { useEffect, useRef, useState } from 'react';
import Button from '../../../../components/common/Button.jsx';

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
 * Browser-side Profile Photo selector with format/size validation and circular preview.
 * Uses URL.createObjectURL for temporary preview only (never uploads or stores base64).
 */
function ProfilePhotoUpload({
  currentPhotoUrl = '',
  fullName = '',
  onPhotoSelect,
  onPhotoRemove,
  disabled = false,
}) {
  const fileInputRef = useRef(null);
  const objectUrlRef = useRef(null);
  const [error, setError] = useState('');

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        window.URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
    };
  }, []);

  const handleTriggerSelect = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!isSupportedImageFile(file)) {
      setError('Unsupported file format. Please choose a JPG, JPEG, PNG, or WEBP image.');
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setError('File size exceeds 5 MB. Please select a smaller image.');
      return;
    }

    setError('');

    if (objectUrlRef.current) {
      window.URL.revokeObjectURL(objectUrlRef.current);
    }

    const previewUrl = window.URL.createObjectURL(file);
    objectUrlRef.current = previewUrl;

    if (onPhotoSelect) {
      onPhotoSelect({ file, previewUrl });
    }
  };

  const handleRemove = () => {
    setError('');
    if (objectUrlRef.current) {
      window.URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    if (onPhotoRemove) {
      onPhotoRemove();
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
        <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-border bg-primary-light flex items-center justify-center shrink-0">
          {currentPhotoUrl ? (
            <img
              src={currentPhotoUrl}
              alt={`${fullName || 'Customer'} preview`}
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
              disabled={disabled}
            >
              {currentPhotoUrl ? 'Change Photo' : 'Select Photo'}
            </Button>

            {currentPhotoUrl && (
              <Button
                type="button"
                variant="danger"
                size="sm"
                onClick={handleRemove}
                disabled={disabled}
              >
                Remove Photo
              </Button>
            )}
          </div>

          <p className="text-xs text-text-secondary">
            Accepted formats: JPG, JPEG, PNG, WEBP. Maximum file size: 5 MB. Browser-side preview only.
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
        disabled={disabled}
      />

      {error && (
        <p role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export default ProfilePhotoUpload;
