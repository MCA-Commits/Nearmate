# NearMate Frontend

**NearMate – Discover Nearby. Connect Instantly.**

React 19 + Vite + Tailwind CSS 3.4 frontend for NearMate.

---

## Environment Configuration

Create `frontend/.env` from `frontend/.env.example`:

```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

Never place MongoDB, JWT, SMTP, or Cloudinary secrets in frontend environment variables.

---

## Running Frontend and Backend Together

1. Start the backend (`http://localhost:5000`):
```bash
cd backend
npm run dev
```

2. Start the frontend (`http://localhost:5173`):
```bash
cd frontend
npm install
npm run dev
```

---

## Authentication Integration (Module 1)

- **Axios Client ([apiClient.js](src/services/apiClient.js)):** Configured with `VITE_API_BASE_URL` (default `http://localhost:5000/api/v1`), attaches `Authorization: Bearer <accessToken>` from in-memory state, and normalizes HTTP `400/401/403/404/409/429/500/503` and network errors.
- **Auth Context ([AuthContext.jsx](src/modules/auth/context/AuthContext.jsx)):** Manages `user`, `accessToken`, `isAuthenticated`, `isLoading`, `login`, `register`, `logout`, and `fetchCurrentUser` (`/auth/me`).
- **Protected Routes ([ProtectedRoute.jsx](src/modules/auth/components/ProtectedRoute.jsx)):** Protects `/customer/profile` and `/customer/profile/edit`, redirecting unauthenticated users to `/login`.
- **Token Handling & Known Limitations:**
  - Access tokens are stored **in memory only** (never in `localStorage` or `sessionStorage`), and refresh tokens are not stored in browser storage.
  - Because no refresh-token cookie/endpoint is implemented yet, refreshing the browser clears the in-memory session and requires signing in again.
  - On logout, `POST /api/v1/auth/logout` clears `refreshTokenHash` in MongoDB and clears frontend state; stateless JWT access tokens remain valid until their `15m` expiration.
