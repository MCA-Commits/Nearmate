# NearMate — Module 4: Booking & Communication Management

**Responsible:** Team Member 4 (`Module-4` branch)

This module implements the complete end-to-end **Booking & Communication Management** system for NearMate, including customer service bookings (Instant, Scheduled, and Emergency Broadcast), provider booking management, real-time status tracking, customer–provider messaging, direct calling (`tel:`) and WhatsApp integration, in-app notifications, and post-completion ratings & reviews.

---

## 1. Features Implemented

- **Customer Booking System:**
  - Instant, Scheduled (date & time validated), and Emergency Booking (broadcast to eligible nearby providers).
  - Problem description validation and multi-image problem photograph upload (JPG/PNG/WEBP, max 5 MB each, up to 5 images) with Cloudinary support and local `/uploads` fallback.
  - Unique booking reference ID generation (`NM-YYYYMMDD-XXXXXX`).
- **Provider Booking Management:**
  - Dedicated Provider Booking Dashboard with summary metrics, search, filters, and sorting.
  - Accept, Reject (with mandatory reason saved to history), Confirm, On the way, In progress, and Completed actions.
  - Atomic assignment (`findOneAndUpdate`) for Emergency Broadcasts so only one eligible provider can claim an urgent request.
- **Booking Status Tracking:**
  - Exact status lifecycle: `Pending`, `Accepted`, `Rejected`, `Confirmed`, `On the way`, `In progress`, `Completed`, `Cancelled`.
  - Visual `BookingTimeline` with status history timestamps, cancellation, and rescheduling (with provider confirmation).
- **Real-Time Communication & Notifications:**
  - Socket.IO real-time booking status updates, chat messages, typing indicators, read receipts, and unread notification badges.
  - Direct telephone (`tel:`) and WhatsApp click-to-chat (`https://wa.me/...`) links restricted to authorized booking participants.
- **Ratings & Reviews:**
  - 5-star rating + written feedback for completed bookings (one review per completed booking, backend-validated).
  - Option to flag/report unsatisfactory service for Admin review.
  - Automatic average provider rating recalculation and Module 2 sync contract.

---

## 2. Folder Structure

### Frontend (`frontend/src/modules/booking/`)
- `pages/`: `BookingDashboard.jsx`, `ProviderBookingsDashboard.jsx`, `CreateBooking.jsx`, `MyBookings.jsx`, `BookingDetails.jsx`, `BookingHistory.jsx`, `Messages.jsx`, `Notifications.jsx`, `Reviews.jsx`
- `components/`: `BookingShell.jsx`, `BookingCard.jsx`, `BookingForm.jsx`, `BookingStatus.jsx`, `BookingTimeline.jsx`, `ProviderDetails.jsx`, `BookingFilters.jsx`, `ChatWindow.jsx`, `MessageInput.jsx`, `NotificationItem.jsx`, `ReviewForm.jsx`
- `services/`: `apiClient.js`, `bookingService.js`, `messageService.js`, `notificationService.js`, `reviewService.js`
- `hooks/`: `useBookingSocket.js`
- `utils/`: `bookingConstants.js`, `bookingValidation.js`, `formatters.js`

### Backend (`backend/`)
- `src/config/`: `env.js`, `db.js`, `cloudinary.js`
- `src/middleware/`: `auth.js`, `errorHandler.js`, `upload.js`
- `src/utils/`: `apiResponse.js`, `generateBookingId.js`, `socket.js`
- `src/modules/booking/`:
  - `models/`: `Booking.js`, `Message.js`, `Notification.js`, `Review.js`
  - `controllers/`: `bookingController.js`, `messageController.js`, `notificationController.js`, `reviewController.js`
  - `routes/`: `bookingRoutes.js`, `messageRoutes.js`, `notificationRoutes.js`, `reviewRoutes.js`
  - `services/`: `integrationService.js`, `notificationService.js`
  - `sockets/`: `bookingSocket.js`
  - `validators/`: `bookingValidator.js`

---

## 3. Setup & Running Locally

### Backend Setup
```bash
cd backend
npm install
# Configure backend/.env using backend/.env.example (set MONGODB_URI and JWT_SECRET)
npm run dev
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### Production Build & Lint
```bash
cd frontend
npm run lint
npm run build
```

---

## 4. Environment Configuration (`backend/.env`)

```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/nearmate?retryWrites=true&w=majority
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173

# Optional Cloudinary credentials for image uploads
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Optional downstream service URLs (falls back to dev adapter when omitted)
MODULE_1_API_URL=
MODULE_2_API_URL=
MODULE_3_API_URL=

# Set to false in production once Module 1 JWT auth is active
ALLOW_DEV_AUTH_HEADER=true
```

---

## 5. REST API Endpoints

### Bookings (`/api/bookings`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/bookings/catalog` | Public/Auth | Fetch services & providers (Module 2/3 or dev adapter) |
| `POST` | `/api/bookings` | Customer | Create Instant, Scheduled, or Emergency booking (`multipart/form-data` or JSON) |
| `GET` | `/api/bookings/my-bookings` | Customer | List customer bookings with filters & dashboard summary |
| `GET` | `/api/bookings/provider` | Provider | List provider bookings & eligible emergency broadcasts |
| `GET` | `/api/bookings/:id` | Participant/Admin | Get booking details by `bookingId` or `_id` |
| `PATCH` | `/api/bookings/:id/accept` | Provider | Accept booking (atomic assignment for emergency broadcasts) |
| `PATCH` | `/api/bookings/:id/reject` | Provider | Reject pending booking with `rejectionReason` |
| `PATCH` | `/api/bookings/:id/cancel` | Customer/Provider | Cancel booking in `Pending`, `Accepted`, or `Confirmed` |
| `PATCH` | `/api/bookings/:id/reschedule` | Customer | Request reschedule with future date & time |
| `PATCH` | `/api/bookings/:id/status` | Provider | Transition status (`Confirmed`, `On the way`, `In progress`, `Completed`) |
| `GET` | `/api/bookings/admin/all` | Admin | Module 5 read-only paginated booking feed |

### Messages (`/api/messages`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/messages/conversations` | Participant | List booking conversations with last message & unread count |
| `GET` | `/api/messages/:bookingId` | Participant | Fetch booking chat history and mark incoming as read |
| `POST` | `/api/messages` | Participant | Send message and emit Socket.IO event + notification |
| `PATCH` | `/api/messages/:id/read` | Receiver | Mark a specific message as read |

### Notifications (`/api/notifications`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/notifications` | Auth User | List notifications and unread count |
| `PATCH` | `/api/notifications/read-all` | Auth User | Mark all notifications as read |
| `PATCH` | `/api/notifications/:id/read` | Owner | Mark single notification as read |

### Reviews (`/api/reviews`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/reviews` | Customer | Submit 1–5 star review for a `Completed` booking |
| `GET` | `/api/reviews/provider/:providerId` | Public | Get provider reviews and average rating |
| `GET` | `/api/reviews/my-reviews` | Customer | List reviews submitted by current customer |

---

## 6. Socket.IO Events

- **Client → Server:** `booking:join` (`bookingId`), `booking:leave` (`bookingId`), `chat:typing` (`{ bookingId, isTyping }`)
- **Server → Client:** `booking:new`, `booking:updated`, `booking:emergency`, `booking:emergency_claimed`, `chat:message`, `chat:read`, `chat:typing`, `notification:new`

---

## 7. Integration with Other Modules

1. **Module 1 (Auth & Customer):** Reads JWT (`Authorization: Bearer <token>`) signed with shared `JWT_SECRET`, normalizing `id`/`_id`/`userId`, `role`, `name`, `email`, `phone`. In standalone dev mode (`ALLOW_DEV_AUTH_HEADER=true`), `BookingShell` provides a Customer/Provider switcher via `x-dev-user-*` headers.
2. **Module 2 (Provider & Service):** Fetches services/providers from `MODULE_2_API_URL` (`GET /api/services`, `GET /api/providers`) and syncs updated average ratings via `PATCH /api/providers/:providerId/rating`. Falls back to `integrationService.js` dev adapter when `MODULE_2_API_URL` is unset.
3. **Module 3 (Discovery):** Queries `MODULE_3_API_URL` (`GET /api/discovery/nearby`) to find eligible nearby providers for Emergency Broadcasts.
4. **Module 5 (Admin):** Exposes `GET /api/bookings/admin/all` for admin booking monitoring and dispute oversight.
