# NearMate – Module 2: Service Provider & Service Management (Frontend)

**Branch:** `feature/Module-2`  
**Owner:** Member 2 – Service Provider & Service Management

---

## 1. Module Purpose

Delivers the complete Service Provider dashboard and management portal built exclusively on the centralized NearMate Design System (`UI_STYLE_GUIDE.md`, `frontend/src/components/common/`, `frontend/src/components/layouts/`, and `frontend/src/styles/`).

---

## 2. Folder Structure

```text
frontend/src/modules/provider/
├── README.md
├── index.js
├── ProviderWorkspace.jsx
├── components/
│   ├── AvailabilityStatus.jsx
│   ├── ProviderProfileCard.jsx
│   ├── ServiceCard.jsx
│   ├── ServiceForm.jsx
│   ├── VerificationStatus.jsx
│   └── WorkingHoursForm.jsx
├── constants/
│   └── providerConstants.js
├── hooks/
│   └── useProviderModule.js
├── pages/
│   ├── AddService.jsx
│   ├── EditService.jsx
│   ├── ProviderAvailability.jsx
│   ├── ProviderDashboard.jsx
│   ├── ProviderProfile.jsx
│   ├── ProviderServices.jsx
│   └── ProviderVerification.jsx
├── services/
│   ├── apiClient.js
│   ├── availabilityApi.js
│   ├── providerApi.js
│   ├── serviceApi.js
│   └── verificationApi.js
└── utils/
    ├── formatters.js
    └── validation.js
```

---

## 3. Features Implemented

1. **Provider Dashboard (`ProviderDashboard.jsx`)**: Personalized welcome header, quick actions, verification status card, total/active services KPIs, real-time availability switcher, working hours summary, and profile completion progress bar.
2. **Provider Profile (`ProviderProfile.jsx`)**: Create/edit Individual or Business/Shop profiles, contact & WhatsApp numbers, email, address, city/town/village, 6-digit PIN code, optional GPS coordinates, profile image & up to 8 business photographs, and live completion percentage.
3. **Service Management (`ProviderServices.jsx`, `AddService.jsx`, `EditService.jsx`)**: Add, view modal, edit, delete confirmation modal, activate/deactivate toggle, search, category filter, and status filter across the 8 NearMate categories.
4. **Availability Management (`ProviderAvailability.jsx`)**: Real-time status (`Available Now`, `Busy`, `Offline`, `Temporarily Unavailable`), working days, opening/closing hours, break slots, 7-day weekly schedule, service coverage radius (1–50 km), temporary unavailability date range, and last updated timestamp.
5. **Verification Management (`ProviderVerification.jsx`)**: Identity & business document attachment (signed upload or hosted URL), status timeline, rejection reason display, and resubmission workflow (when `Rejected`).

---

## 4. Integration Instructions

### Option A: Mount the Full Workspace (`frontend/src/App.jsx` or shared router)

```jsx
import { ProviderWorkspace } from './modules/provider';

// Render inside authenticated provider route:
<ProviderWorkspace />
```

### Option B: Mount Individual Pages in Shared Router

```jsx
import {
  ProviderDashboard,
  ProviderProfile,
  ProviderServices,
  AddService,
  EditService,
  ProviderAvailability,
  ProviderVerification,
} from './modules/provider';
```

### Authentication & API Expectations
- `services/apiClient.js` reads the Module 1 JWT token from `window.localStorage` (`nearmate_token`, `token`, `authToken`, or `accessToken`) and sends `Authorization: Bearer <token>`.
- Configure optional `VITE_API_BASE_URL` in `frontend/.env` when the backend runs on a different origin (defaults to relative `/api/providers/...`).

---

## 5. Verification Commands

From `frontend/`:

```bash
npm run lint
npm run build
```
