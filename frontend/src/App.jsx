import { useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Button from './components/common/Button.jsx';
import Input from './components/common/Input.jsx';
import Card from './components/common/Card.jsx';
import Loader from './components/common/Loader.jsx';
import Modal from './components/common/Modal.jsx';
import DashboardLayout from './components/layouts/DashboardLayout.jsx';
import AuthLayout from './components/layouts/AuthLayout.jsx';
import theme from './styles/theme.js';
import { AuthModule } from './modules/auth';
import BookingDashboard from './modules/booking/pages/BookingDashboard.jsx';
import CreateBooking from './modules/booking/pages/CreateBooking.jsx';
import MyBookings from './modules/booking/pages/MyBookings.jsx';
import BookingDetails from './modules/booking/pages/BookingDetails.jsx';
import BookingHistory from './modules/booking/pages/BookingHistory.jsx';
import ProviderBookingsDashboard from './modules/booking/pages/ProviderBookingsDashboard.jsx';
import Messages from './modules/booking/pages/Messages.jsx';
import Notifications from './modules/booking/pages/Notifications.jsx';
import Reviews from './modules/booking/pages/Reviews.jsx';

const DEMO_NAV_LINKS = [
  { id: 'overview', label: 'Design System', href: '#overview', active: true },
  { id: 'components', label: 'Components', href: '#components', active: false },
  { id: 'layouts', label: 'Layouts', href: '#layouts', active: false },
];

const DEMO_SIDEBAR_ITEMS = [
  { id: 'tokens', label: 'Theme & Colors', href: '#tokens', active: true },
  { id: 'buttons', label: 'Buttons & Inputs', href: '#buttons', active: false },
  { id: 'cards', label: 'Cards & Modals', href: '#cards', active: false },
  { id: 'loaders', label: 'Loaders', href: '#loaders', active: false },
];

/**
 * Preserved NearMate Design System Preview (accessible at /design-system).
 */
function DesignSystemPreview() {
  const [viewMode, setViewMode] = useState('dashboard');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  if (viewMode === 'auth') {
    return (
      <AuthLayout
        title="Welcome to NearMate"
        subtitle="Preview of the shared AuthLayout for login, registration, and password reset."
        footer={
          <Button variant="outline" size="sm" onClick={() => setViewMode('dashboard')}>
            Back to Dashboard Preview
          </Button>
        }
      >
        <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
          <Input
            type="email"
            label="Email Address"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            type="password"
            label="Password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Button type="submit" variant="primary" fullWidth>
            Sign In
          </Button>
        </form>
      </AuthLayout>
    );
  }

  return (
    <DashboardLayout
      navLinks={DEMO_NAV_LINKS}
      sidebarItems={DEMO_SIDEBAR_ITEMS}
      pageTitle={`${theme.brand.name} Design System`}
      pageSubtitle={theme.brand.tagline}
      pageActions={
        <>
          <Button variant="outline" onClick={() => setViewMode('auth')}>
            Preview AuthLayout
          </Button>
          <Button variant="primary" onClick={() => setIsModalOpen(true)}>
            Open Modal
          </Button>
        </>
      }
      navbarRightContent={
        <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-primary-light text-primary">
          UI Foundation Ready
        </span>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card
          id="buttons"
          title="Button Variants"
          subtitle="Standardized button styles, sizes, and states"
        >
          <div className="flex flex-wrap gap-3">
            <Button variant="primary">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="danger">Danger</Button>
            <Button variant="primary" loading>
              Loading
            </Button>
            <Button variant="outline" disabled>
              Disabled
            </Button>
          </div>
        </Card>

        <Card
          id="inputs"
          title="Form Inputs"
          subtitle="Consistent labels, required indicators, and error states"
        >
          <div className="space-y-4">
            <Input
              label="Full Name"
              placeholder="Enter your name"
              required
            />
            <Input
              type="email"
              label="Email"
              placeholder="name@nearmate.app"
              error="Please enter a valid email address."
              required
            />
          </div>
        </Card>

        <Card
          id="loaders"
          title="Loaders"
          subtitle="Shared loading animations across modules"
        >
          <div className="flex items-center gap-6">
            <Loader size="sm" />
            <Loader size="md" />
            <Loader size="lg" showLabel label="Loading services..." />
          </div>
        </Card>

        <Card
          id="tokens"
          title="Brand Color Tokens"
          subtitle="Centralized palette from src/styles/colors.js"
        >
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              { name: 'Primary', hex: theme.colors.primary },
              { name: 'Secondary', hex: theme.colors.secondary },
              { name: 'Success', hex: theme.colors.success },
              { name: 'Warning', hex: theme.colors.warning },
              { name: 'Danger', hex: theme.colors.danger },
            ].map((swatch) => (
              <div
                key={swatch.name}
                className="border border-border rounded-nm p-2 text-center bg-surface"
              >
                <div
                  className="h-8 w-full rounded mb-1.5"
                  style={{ backgroundColor: swatch.hex }}
                />
                <p className="text-xs font-semibold text-text-primary">{swatch.name}</p>
                <p className="text-[11px] text-text-secondary">{swatch.hex}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Centralized Modal Component"
        description="Shared accessible dialog for confirmations, details, and forms."
        footer={
          <>
            <Button variant="outline" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={() => setIsModalOpen(false)}>
              Confirm
            </Button>
          </>
        }
      >
        <p className="text-text-secondary">
          All five NearMate modules should import and reuse this Modal component instead of building custom overlays.
        </p>
      </Modal>
    </DashboardLayout>
  );
}

/**
 * Root application router.
 * Uses a single BrowserRouter and mounts AuthModule, Module 4 (Booking & Communication),
 * and the preserved Design System Preview.
 */
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/design-system" element={<DesignSystemPreview />} />
        <Route path="/bookings" element={<BookingDashboard />} />
        <Route path="/bookings/new" element={<CreateBooking />} />
        <Route path="/bookings/list" element={<MyBookings />} />
        <Route path="/bookings/history" element={<BookingHistory />} />
        <Route path="/bookings/:id" element={<BookingDetails />} />
        <Route path="/provider/bookings" element={<ProviderBookingsDashboard />} />
        <Route path="/messages" element={<Messages />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/reviews" element={<Reviews />} />
        <Route path="/*" element={<AuthModule />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
