import Card from '../../../../components/common/Card.jsx';
import Button from '../../../../components/common/Button.jsx';

/**
 * Security settings card for Customer Account Settings.
 */
function AccountSecurity({
  onChangePassword,
  onSignOut,
  isSigningOut = false,
}) {
  return (
    <Card
      title="Security Settings"
      subtitle="Manage your password and active session"
    >
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-border">
          <div className="space-y-1">
            <h4 className="text-sm font-semibold text-text-primary">Password</h4>
            <p className="text-sm text-text-secondary">
              Update your password regularly to keep your NearMate account secure. Changing your
              password invalidates existing refresh tokens and requires signing in again.
            </p>
          </div>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={onChangePassword}
            className="shrink-0"
          >
            Change Password
          </Button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <h4 className="text-sm font-semibold text-text-primary">Current Session</h4>
            <p className="text-sm text-text-secondary">
              Sign out from this browser session and clear your local authentication state.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onSignOut}
            loading={isSigningOut}
            className="shrink-0"
          >
            Sign Out
          </Button>
        </div>
      </div>
    </Card>
  );
}

export default AccountSecurity;
