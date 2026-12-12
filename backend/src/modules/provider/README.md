# NearMate – Module 2: Service Provider & Service Management (Backend)

**Branch:** `feature/Module-2`  
**Owner:** Member 2 – Service Provider & Service Management

---

## 1. Module Purpose

Provides the complete backend domain layer for NearMate service providers (both individual workers and registered businesses/shops):

- Provider profile creation, viewing, updating, media metadata validation, and profile completion calculation.
- Full Service CRUD (`create`, `list`, `get`, `update`, `delete`, and `activate/deactivate`).
- Real-time availability status (`available_now`, `busy`, `offline`, `temporarily_unavailable`), working days, opening/closing times, break slots, weekly schedule, temporary unavailability windows, and coverage radius.
- Provider verification document submission, status tracking, rejection reason retrieval, and resubmission workflow (with strict prevention of provider self-approval; approval/rejection belongs exclusively to Module 5 Admin).

---

## 2. Folder Structure

```text
backend/src/modules/provider/
├── README.md
├── index.js
├── constants/
│   └── providerConstants.js
├── controllers/
│   ├── availabilityController.js
│   ├── providerController.js
│   ├── serviceController.js
│   └── verificationController.js
├── middleware/
│   └── providerAuthMiddleware.js
├── models/
│   ├── Availability.js
│   ├── Provider.js
│   └── Service.js
├── routes/
│   ├── availabilityRoutes.js
│   ├── providerRoutes.js
│   ├── serviceRoutes.js
│   └── verificationRoutes.js
├── services/
│   ├── availabilityService.js
│   ├── providerService.js
│   ├── serviceManagementService.js
│   ├── uploadService.js
│   └── verificationService.js
├── tests/
│   └── providerModule.test.js
├── utils/
│   └── ModuleError.js
└── validators/
    ├── availabilityValidator.js
    ├── providerValidator.js
    ├── serviceValidator.js
    ├── validationHelpers.js
    └── verificationValidator.js
```

---

## 3. REST API Endpoints

Mount the module router at `/api/providers` in `backend/src/app.js`.

### Provider Profile & Utilities
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/providers/profile` | Required | Create provider profile for authenticated user |
| `GET` | `/api/providers/me` | Required | Fetch authenticated user's provider profile |
| `PUT` | `/api/providers/me` | Required | Update authenticated user's provider profile |
| `GET` | `/api/providers/categories` | Public | Fetch shared categories (falls back to 8 canonical categories) |
| `GET` | `/api/providers/uploads/config` | Required | Check upload limits and Cloudinary configuration status |
| `POST` | `/api/providers/uploads/sign` | Required | Generate signed Cloudinary upload parameters |
| `POST` | `/api/providers/uploads` | Required | Upload image/document via shared Cloudinary adapter |
| `GET` | `/api/providers/:id` | Public | Fetch public provider profile (private verification docs stripped) |

### Service Management
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/providers/services` | Required | Add a new service |
| `GET` | `/api/providers/services` | Required | List authenticated provider's services |
| `GET` | `/api/providers/services/:id` | Required | View single owned service |
| `PUT` | `/api/providers/services/:id` | Required | Update owned service |
| `DELETE` | `/api/providers/services/:id` | Required | Delete owned service |
| `PATCH` | `/api/providers/services/:id/status` | Required | Activate or deactivate owned service |

### Availability Management
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/providers/availability` | Required | Get authenticated provider availability |
| `PUT` | `/api/providers/availability` | Required | Update status, radius, working days, hours, breaks |
| `PUT` | `/api/providers/availability/schedule` | Required | Update 7-day weekly schedule |
| `PUT` | `/api/providers/availability/temporary` | Required | Enable or clear temporary unavailability |

### Provider Verification
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/providers/verification` | Required | Submit initial identity & business documents (`not_submitted` → `pending`) |
| `GET` | `/api/providers/verification` | Required | View status, uploaded docs, and admin rejection reason |
| `POST` | `/api/providers/verification/resubmit` | Required | Resubmit updated documents (`rejected` → `pending`) |

---

## 4. Database Models & Shared MongoDB Atlas Expectations

This module **does not create a separate MongoDB connection**. All models attach to the shared default Mongoose instance connected by `backend/src/config/db.js`.

| Model | Collection | Key References | Notes |
| :--- | :--- | :--- | :--- |
| `Provider` | `providers` | `userId → users._id` (unique) | Includes `2dsphere` sparse index on `location.coordinates` for Module 3 and `verification` subdocument for Module 5 |
| `Service` | `services` | `providerId → providers._id`, `userId → users._id`, `categoryId → categories._id` | Indexed by `{ providerId, isActive }` and `{ category, isActive }` |
| `Availability` | `availability` | `providerId → providers._id` (unique), `userId → users._id` (unique) | Explicit collection name `availability` |

Shared collections referenced (owned by other modules):
- `users` (Module 1)
- `categories` (Module 5; read-only reuse with fallback to the 8 default NearMate categories)

---

## 5. Environment Variable Requirements

Configure these variables in the server `.env` file (never commit `.env` or hardcode secrets):

```env
MONGODB_URI=<PRIVATE_MONGODB_ATLAS_CONNECTION_STRING>

# Optional Cloudinary configuration for direct/server uploads
CLOUDINARY_CLOUD_NAME=<YOUR_CLOUDINARY_CLOUD_NAME>
CLOUDINARY_API_KEY=<YOUR_CLOUDINARY_API_KEY>
CLOUDINARY_API_SECRET=<YOUR_CLOUDINARY_API_SECRET>
```

---

## 6. Cross-Module Dependencies & Integration Instructions

### Module 1 (Authentication)
- Module 2 relies on Module 1 JWT middleware populating `req.user` (`_id` or `id` or `userId`, and `role`).
- Accepted provider roles default to `['provider', 'service_provider']` (override via `allowedRoles` or `enforceRole` in `createProviderModule`).

### Module 5 (Admin Verification)
- Module 2 only sets `verification.status` to `'pending'` on submit/resubmit.
- Module 5 Admin controllers should update `providers.verification.status` (`'approved'` | `'rejected'`), `rejectionReason`, `reviewedAt`, and `reviewedBy`.

### Module 3 (Discovery) & Module 4 (Booking)
- Module 3 can query `providers`, `services`, and `availability` directly or import `toPublicProviderDTO` and `serviceManagementService.getPublicServicesForProvider(providerId)` from `backend/src/modules/provider/index.js`.

### Proposed Shared Wiring (`backend/src/app.js`)

```js
const express = require('express');
const mongoose = require('mongoose');
const { protect } = require('./middleware/authMiddleware'); // Module 1 JWT middleware
const { createProviderModule } = require('./modules/provider');

const providerModule = createProviderModule({
  express,
  mongoose,
  authMiddleware: protect,
});

app.use('/api/providers', providerModule.router);
```

---

## 7. Testing Instructions

Run the module unit and integration-logic test suite with Node.js (v18+ / v26):

```bash
node --test backend/src/modules/provider/tests/providerModule.test.js
```

Note: Live MongoDB Atlas integration tests require the shared `backend/` Express + Mongoose runtime (`express`, `mongoose`) and a configured `MONGODB_URI`.
