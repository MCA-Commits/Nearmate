# NearMate UI Style Guide

**NearMate — Discover Nearby. Connect Instantly.**

This document defines the centralized UI design system, reusable component library, and team conventions for the NearMate frontend (`frontend/`). Every module across the application must follow these standards to maintain a consistent, accessible, and maintainable user interface.

---

## 1. Brand Identity

- **Project Name:** NearMate
- **Tagline:** Discover Nearby. Connect Instantly.
- **Logo Component:** `NearMateLogo` exported from `frontend/src/components/common/Navbar.jsx`

---

## 2. Color Palette

All colors are defined in [`frontend/src/styles/colors.js`](frontend/src/styles/colors.js), mapped to CSS variables in [`frontend/src/styles/global.css`](frontend/src/styles/global.css), and registered in [`frontend/tailwind.config.js`](frontend/tailwind.config.js).

| Token | Hex | Tailwind Class Example | Usage |
| :--- | :--- | :--- | :--- |
| **Primary** | `#2878D0` | `bg-primary`, `text-primary`, `border-primary` | Primary buttons, active nav indicators, links, focus rings |
| **Secondary** | `#172B4D` | `bg-secondary`, `text-secondary` | Secondary buttons, brand wordmark, dark overlays |
| **Background** | `#F3F6FA` | `bg-background` | Page canvas and layout backgrounds |
| **Surface** | `#FFFFFF` | `bg-surface` | Cards, modals, navbar, sidebar, form inputs |
| **Primary Text** | `#172B4D` | `text-text-primary` | Headings, labels, primary body content |
| **Secondary Text** | `#64748B` | `text-text-secondary` | Subtitles, helper text, muted captions, inactive links |
| **Success** | `#16A34A` | `bg-success`, `text-success` | Verified badges, booking confirmations, available status |
| **Danger** | `#DC2626` | `bg-danger`, `text-danger`, `border-danger` | Destructive actions, validation errors, required `*` |
| **Warning** | `#F59E0B` | `bg-warning`, `text-warning` | Pending states, busy indicators, caution notices |
| **Border** | `#E2E8F0` | `border-border` | Card borders, input borders, dividers |

> **Rule:** Never hardcode hex values inside feature components. Always use Tailwind theme classes (`bg-primary`, `text-text-primary`, `border-border`) or import tokens from `src/styles/colors.js` / `src/styles/theme.js`.

---

## 3. Typography & Visual Standards

- **Font Family:** `Inter` (loaded in `frontend/index.html` and configured in `global.css` and `tailwind.config.js`).
- **Font Weights:**
  - Headings (`h1`–`h6`): `600` (semibold) to `700` (bold)
  - Body text & labels: `400` (regular) to `500` (medium)
- **Border Radius:**
  - Interactive controls (buttons, inputs, nav items): `8px` (`rounded-nm`)
  - Containers (cards, modals): `12px` (`rounded-nm-lg`)
- **Shadows:**
  - Cards: `shadow-nm-card` (hoverable cards: `shadow-nm-card-hover`)
  - Modals/drawers: `shadow-nm-modal`
- **Consistent Control Heights:**
  - Buttons: `sm` (`36px` / `h-9`), `md` (`40px` / `h-10`), `lg` (`44px` / `h-11`)
  - Inputs: `40px` (`h-10`)
- **Responsiveness:** Every view must work cleanly on mobile (`< 640px`), tablet (`640px–1023px`), and desktop (`>= 1024px`).

---

## 4. Folder Structure

```text
frontend/
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vite.config.js
└── src/
    ├── main.jsx                  # Imports ./styles/global.css
    ├── App.jsx
    ├── styles/
    │   ├── colors.js             # Brand & semantic color tokens
    │   ├── theme.js              # Theme scale, typography, spacing, shadows
    │   └── global.css            # Tailwind directives, CSS variables, base styles
    └── components/
        ├── common/               # Shared UI primitives (module-agnostic)
        │   ├── Button.jsx
        │   ├── Input.jsx
        │   ├── Card.jsx
        │   ├── Navbar.jsx
        │   ├── Sidebar.jsx
        │   ├── Modal.jsx
        │   └── Loader.jsx
        └── layouts/              # Shared page shells
            ├── AuthLayout.jsx
            └── DashboardLayout.jsx
```

Module-specific pages and components should live under a clean feature folder (for example, `src/features/<module>/` or `src/pages/<module>/`) and import shared UI from `src/components/common/` and `src/components/layouts/`.

---

## 5. Component Usage & Import Examples

### `Button` (`src/components/common/Button.jsx`)

Supports `variant` (`primary`, `secondary`, `outline`, `danger`), `size` (`sm`, `md`, `lg`), `loading`, `disabled`, `fullWidth`, `leftIcon`, and `rightIcon`.

```jsx
import Button from '../components/common/Button.jsx';

<Button variant="primary" onClick={handleSave}>
  Book Service
</Button>
<Button variant="secondary">Save Draft</Button>
<Button variant="outline">Cancel</Button>
<Button variant="danger" loading={isDeleting}>
  Delete Service
</Button>
```

### `Input` (`src/components/common/Input.jsx`)

Supports `text`, `email`, `password` (with built-in visibility toggle), `label`, `placeholder`, `error`, `helperText`, `required`, `disabled`, `leftIcon`, and `rightElement`.

```jsx
import Input from '../components/common/Input.jsx';

<Input
  type="email"
  label="Email Address"
  placeholder="you@example.com"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
  error={errors.email}
  required
/>
```

### `Card` (`src/components/common/Card.jsx`)

Supports `title`, `subtitle`, `headerAction`, `footer`, `padding` (`none`, `sm`, `md`, `lg`), and `hoverable`.

```jsx
import Card from '../components/common/Card.jsx';

<Card
  title="Nearby Mechanics"
  subtitle="Within 5 KM of your current location"
  headerAction={<Button size="sm" variant="outline">Refresh</Button>}
  hoverable
>
  <p>Provider list goes here.</p>
</Card>
```

### `Navbar` (`src/components/common/Navbar.jsx`)

Provides NearMate branding, desktop links, responsive mobile menu, and optional sidebar toggle.

```jsx
import Navbar from '../components/common/Navbar.jsx';

<Navbar
  links={[
    { id: 'discover', label: 'Discover', href: '/discover', active: true },
    { id: 'bookings', label: 'Bookings', href: '/bookings', active: false },
  ]}
  rightContent={<Button size="sm">Sign Out</Button>}
/>
```

### `Sidebar` (`src/components/common/Sidebar.jsx`)

Provides dashboard navigation with an active indicator, icon slot, optional badge, and mobile drawer behavior.

```jsx
import Sidebar from '../components/common/Sidebar.jsx';

<Sidebar
  items={[
    { id: 'overview', label: 'Overview', href: '/dashboard', active: true },
    { id: 'requests', label: 'Requests', href: '/requests', badge: 3 },
  ]}
  isOpen={sidebarOpen}
  onClose={() => setSidebarOpen(false)}
/>
```

### `Modal` (`src/components/common/Modal.jsx`)

Accessible dialog with `Escape` key and backdrop click dismissal.

```jsx
import Modal from '../components/common/Modal.jsx';

<Modal
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  title="Confirm Booking"
  description="Review your service request details before submitting."
  footer={
    <>
      <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
      <Button variant="primary" onClick={handleConfirm}>Confirm</Button>
    </>
  }
>
  <p>Booking summary content.</p>
</Modal>
```

### `Loader` (`src/components/common/Loader.jsx`)

Supports `size` (`sm`, `md`, `lg`), `variant` (`primary`, `secondary`, `white`), `label`, `showLabel`, and `fullScreen`.

```jsx
import Loader from '../components/common/Loader.jsx';

<Loader size="md" showLabel label="Finding nearby providers..." />
```

### `AuthLayout` (`src/components/layouts/AuthLayout.jsx`)

Used for Login, Registration, Forgot Password, and Reset Password pages.

```jsx
import AuthLayout from '../components/layouts/AuthLayout.jsx';

<AuthLayout
  title="Sign in to NearMate"
  subtitle="Access local services near you."
  footer={<a href="/register">Create an account</a>}
>
  {/* Form inputs and submit Button */}
</AuthLayout>
```

### `DashboardLayout` (`src/components/layouts/DashboardLayout.jsx`)

Used for Customer, Service Provider, Discovery, Booking, and Admin dashboard pages.

```jsx
import DashboardLayout from '../components/layouts/DashboardLayout.jsx';

<DashboardLayout
  navLinks={navLinks}
  sidebarItems={sidebarItems}
  pageTitle="Provider Dashboard"
  pageSubtitle="Manage your services and availability"
  pageActions={<Button variant="primary">Add Service</Button>}
>
  {/* Page cards and content */}
</DashboardLayout>
```

---

## 6. Naming Conventions

- **React Components:** `PascalCase.jsx` (e.g., `ProviderCard.jsx`, `BookingModal.jsx`).
- **Style & Utility Modules:** `camelCase.js` (e.g., `colors.js`, `theme.js`).
- **CSS Custom Properties:** `--nm-<category>-<name>` (e.g., `--nm-primary`, `--nm-radius-card`).
- **Tailwind Custom Tokens:** `nm-<token>` for custom radii/shadows (e.g., `rounded-nm`, `rounded-nm-lg`, `shadow-nm-card`).
- **Props:** Boolean flags use clear affirmative names (`loading`, `disabled`, `required`, `isOpen`, `hoverable`, `fullWidth`).

---

## 7. Rules for All Five Developers

This design system is shared across all five NearMate feature branches:

1. **Module 1:** Authentication & Customer Management (`feature/authentication`)
2. **Module 2:** Service Provider Management (`feature/provider-management`)
3. **Module 3:** Location-Based Service Discovery (`feature/location-discovery`)
4. **Module 4:** Booking & Communication (`feature/booking`)
5. **Module 5:** Admin Dashboard (`feature/admin-dashboard`)

**Mandatory Rules:**

1. **Reuse common components:** Always import `Button`, `Input`, `Card`, `Navbar`, `Sidebar`, `Modal`, `Loader`, `AuthLayout`, and `DashboardLayout` from `src/components/`.
2. **No duplicate shared primitives:** Do not create module-specific replacements for buttons, inputs, cards, navbars, sidebars, modals, loaders, or page layouts.
3. **No inline brand hex codes:** Always use Tailwind theme classes or tokens from `src/styles/colors.js` and `src/styles/theme.js`.
4. **Keep common components module-agnostic:** Never add business logic, API calls, or module-specific state inside `src/components/common/` or `src/components/layouts/`.
5. **Accessibility first:** Preserve labels, `aria-*` attributes, keyboard navigation, and focus rings (`nm-focus-ring`) in all views.
6. **Verify before pushing:** Run `npm run lint` and `npm run build` inside `frontend/` before opening a pull request.

---

## 8. Requesting or Introducing Global UI Changes

To keep all five branches synchronized without merge conflicts or visual drift:

1. **Propose the change:** Open an issue or coordinate with the team describing why a new shared component, variant, or token is needed (and confirm it cannot be solved by passing props to an existing component).
2. **Target `main` first:** Make changes to `src/styles/` or `src/components/common/` / `src/components/layouts/` in a dedicated PR into `main`, not buried inside a module feature PR.
3. **Update documentation:** Update `UI_STYLE_GUIDE.md` with any new tokens, props, or usage examples in the same PR.
4. **Test across layouts:** Run `npm run lint` and `npm run build` in `frontend/` and verify responsive behavior across desktop, tablet, and mobile viewports.
5. **Sync all module branches:** Once merged to `main`, all five developers must merge or rebase `main` into their feature branch (`feature/*`) before continuing work.
