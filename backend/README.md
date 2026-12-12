# NearMate Backend API

**NearMate – Discover Nearby. Connect Instantly.**

Node.js + Express.js + MongoDB Atlas (Mongoose) REST API for NearMate.

---

## Authentication Architecture (Module 1)

- **Pattern:** Modular layered architecture (`auth.routes.js` → `auth.validation.js` → `auth.controller.js` → `auth.service.js` → `User` model).
- **Password Hashing:** `bcryptjs` with configurable cost factor (`BCRYPT_SALT_ROUNDS=12`). Plain-text passwords are never stored or returned.
- **Tokens:**
  - **Access Token (`JWT_ACCESS_SECRET`):** Short-lived (`15m`), carries `{ sub, role, type: "access" }`. Used in `Authorization: Bearer <token>` headers.
  - **Refresh Token (`JWT_REFRESH_SECRET`):** Longer-lived (`7d`), carries `{ sub, jti, type: "refresh" }`. Only its SHA-256 hash (`refreshTokenHash`) is stored in MongoDB.
- **Logout Behavior:** `POST /api/v1/auth/logout` clears `refreshTokenHash` in MongoDB so the refresh token can no longer be used. Because access tokens are stateless JWTs, an already-issued access token remains valid until its short (`15m`) expiration.

---

## Required Environment Variables

Configure these in `backend/.env` (see `backend/.env.example`):

```env
PORT=5000
NODE_ENV=development

MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@CLUSTER.mongodb.net/
DB_NAME=nearmate

CLIENT_URL=http://localhost:5173

JWT_ACCESS_SECRET=replace_with_a_long_random_secret
JWT_REFRESH_SECRET=replace_with_another_long_random_secret
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
BCRYPT_SALT_ROUNDS=12

SMTP_HOST=
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=
SMTP_PASS=
SMTP_FROM=

FRONTEND_URL=http://localhost:5173
PASSWORD_RESET_EXPIRES_MINUTES=15

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

---

## Starting the Backend

```bash
cd backend
npm install
npm run dev
```

Or for production:

```bash
npm start
```

---

## API Endpoints (`/api/v1`)

### Health Check
- `GET /api/v1/health` — Returns API and MongoDB connection status (`200` when connected, `503` when disconnected).

### 1. Customer Registration
- `POST /api/v1/auth/register`
- **Request Body:**
```json
{
  "firstName": "Mahi",
  "lastName": "Balan",
  "email": "customer@example.com",
  "mobile": "9876543210",
  "password": "Secure@123",
  "confirmPassword": "Secure@123"
}
```
- **Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "user": {
      "id": "...",
      "firstName": "Mahi",
      "lastName": "Balan",
      "email": "customer@example.com",
      "mobile": "9876543210",
      "role": "customer"
    },
    "tokens": {
      "accessToken": "...",
      "refreshToken": "..."
    }
  }
}
```

### 2. Customer Login
- `POST /api/v1/auth/login`
- Accepts either registered `email` or 10-digit Indian `mobile` in `identifier`.
- **Request Body:**
```json
{
  "identifier": "customer@example.com",
  "password": "Secure@123"
}
```
- **Response (`200 OK`):** Same safe `user` + `tokens` structure as registration.
- **Invalid Credentials (`401 Unauthorized`):** Returns a generic error message (`Invalid email/mobile or password.`) without revealing whether the account exists.

### 3. Get Current Authenticated User
- `GET /api/v1/auth/me`
- **Headers:** `Authorization: Bearer <accessToken>`
- **Response (`200 OK`):** Returns `{ success: true, message: "Authenticated user retrieved", data: { user: { ... } } }`.

### 4. Customer Logout
- `POST /api/v1/auth/logout`
- **Headers:** `Authorization: Bearer <accessToken>`
- **Response (`200 OK`):** Clears `refreshTokenHash` in MongoDB and returns `{ success: true, message: "Logout successful", data: null }`.

### 5. Forgot Password
- `POST /api/v1/auth/forgot-password`
- **Request Body:**
```json
{
  "email": "customer@example.com"
}
```
- **Response (`200 OK`):**
```json
{
  "success": true,
  "message": "If an account exists with this email, password reset instructions will be sent.",
  "data": null
}
```
- **Lifecycle & Security:** Generates a `32`-byte random hex token (`crypto.randomBytes(32).toString('hex')`), stores only its SHA-256 hash (`resetPasswordTokenHash`) with a `15`-minute expiry (`resetPasswordExpiresAt`), and emails `${FRONTEND_URL}/reset-password?token=<RAW_TOKEN>` via Nodemailer SMTP. Returns the same generic `200` response whether or not the email exists. If SMTP delivery fails, the stored reset token is immediately cleared.

### 6. Reset Password
- `POST /api/v1/auth/reset-password`
- **Request Body:**
```json
{
  "token": "RAW_RESET_TOKEN",
  "newPassword": "NewSecure@123",
  "confirmPassword": "NewSecure@123"
}
```
- **Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Password reset successful. Please log in with your new password.",
  "data": null
}
```
- **Lifecycle & Security:** Hashes the submitted token with SHA-256, atomically updates the password (`bcryptjs`) only if the token matches and has not expired, clears `resetPasswordTokenHash`, `resetPasswordExpiresAt`, and `refreshTokenHash` (single-use enforcement). Does not auto-login or issue new JWTs. Stateless access tokens already issued remain valid until their short `15m` expiration.

---

## Customer Profile Endpoints (`/api/v1/customers`)

All customer endpoints require `Authorization: Bearer <accessToken>` and `role === "customer"`.

### 1. Get Customer Profile
- `GET /api/v1/customers/me`
- **Response (`200 OK`):** Returns `{ success: true, message: "Customer profile retrieved successfully.", data: { profile: { id, firstName, lastName, fullName, email, mobile, alternateMobile, profilePhoto, role, createdAt, updatedAt } } }`.

### 2. Update Customer Profile
- `PATCH /api/v1/customers/me`
- **Permitted Fields:** `firstName` (min 2 chars), `lastName` (min 2 chars), `mobile` (unique Indian 10-digit starting 6–9), `alternateMobile` (optional Indian 10-digit).
- **Known Limitation:** Direct `email` updates are rejected (`400`) until an email verification flow is implemented. Protected fields (`role`, `isActive`, `password`, tokens) and unknown fields are also rejected (`400`).

### 3. Upload Customer Profile Photo
- `POST /api/v1/customers/me/photo` (`multipart/form-data`, field name: `photo`)
- **Validation:** JPG, JPEG, PNG, or WEBP only; maximum `5 MB`.
- **Storage:** Uploads to Cloudinary (`nearmate/customers/avatars`), stores `{ url, publicId }` in MongoDB, and deletes any previous `publicId` after replacement. Returns `503` if Cloudinary environment variables are not configured.

### 4. Delete Customer Profile Photo
- `DELETE /api/v1/customers/me/photo`
- Deletes the existing Cloudinary asset (when present), sets `profilePhoto` to `null` in MongoDB, and returns the updated profile.

---

## Security Considerations

- Helmet security headers, restricted CORS (`CLIENT_URL`), `100kb` JSON body limit, global `/api/v1` rate limiting, and stricter rate limiting on `/register` and `/login`.
- Unique database indexes on `email` and `mobile` prevent duplicate-account race conditions.
- `password` and `refreshTokenHash` are marked `select: false` on the `User` schema and are never included in API responses or logs.

---

## Running Verification Checks

Syntax check:
```bash
node --check src/server.js
```
