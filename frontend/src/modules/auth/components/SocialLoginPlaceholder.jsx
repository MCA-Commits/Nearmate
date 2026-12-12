import Button from '../../../components/common/Button.jsx';

/**
 * Placeholder section for future social/OAuth login providers.
 * Disabled until backend OAuth integration is implemented.
 */
function SocialLoginPlaceholder({ actionLabel = 'Continue with Google' }) {
  return (
    <div className="mt-6">
      <div className="relative flex items-center justify-center my-4">
        <div className="w-full border-t border-border" aria-hidden="true" />
        <span className="px-3 bg-surface text-xs font-medium text-text-secondary uppercase tracking-wider shrink-0">
          Or
        </span>
        <div className="w-full border-t border-border" aria-hidden="true" />
      </div>

      <Button
        type="button"
        variant="outline"
        fullWidth
        disabled
        title="Social authentication will be available after backend integration"
        leftIcon={
          <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="currentColor"
              d="M21.35 11.1h-9.17v2.98h5.27c-.23 1.48-1.71 4.34-5.27 4.34-3.17 0-5.76-2.62-5.76-5.85s2.59-5.85 5.76-5.85c1.81 0 3.02.77 3.71 1.43l2.53-2.44C16.79 4.2 14.68 3.3 12.18 3.3 7.07 3.3 2.93 7.45 2.93 12.57s4.14 9.27 9.25 9.27c5.34 0 8.88-3.75 8.88-9.03 0-.61-.07-1.08-.16-1.71Z"
            />
          </svg>
        }
      >
        {actionLabel} (Coming Soon)
      </Button>
    </div>
  );
}

export default SocialLoginPlaceholder;
