# NearMate

**Discover Nearby. Connect Instantly.**

**NearMate** is a centralized, location-based local service discovery and booking platform that connects customers with nearby service providers such as bike mechanics, plumbers, electricians, carpenters, painters, AC technicians, and other essential service professionals.

The platform helps users find reliable service providers in unfamiliar locations, check their availability, view contact details, compare services, and book professionals from a single web application.

---

## Table of Contents

1. [Problem Statement](#1-problem-statement)
2. [Proposed Solution](#2-proposed-solution)
3. [Main Objectives](#3-main-objectives)
4. [Five Major Modules](#4-five-major-modules)
   - [Module 1: User Authentication & Customer Management](#module-1-user-authentication--customer-management)
   - [Module 2: Service Provider & Service Management](#module-2-service-provider--service-management)
   - [Module 3: Location-Based Service Discovery](#module-3-location-based-service-discovery)
   - [Module 4: Booking & Communication Management](#module-4-booking--communication-management)
   - [Module 5: Admin Dashboard & Platform Management](#module-5-admin-dashboard--platform-management)
5. [Service Categories](#5-service-categories)
6. [Unique Features](#6-unique-features)
7. [Technology Stack](#7-technology-stack)
8. [Database Architecture](#8-database-architecture)
9. [Application Workflow](#9-application-workflow)
10. [Project Development Phases](#10-project-development-phases)
11. [Team Member Allocation](#11-team-member-allocation)
12. [Project Folder Structure](#12-project-folder-structure)
13. [Future Enhancements](#13-future-enhancements)
14. [Expected Outcome](#14-expected-outcome)
15. [Project Information](#15-project-information)

---

## 1. Problem Statement

When people visit an unfamiliar town, village, or city, they often struggle to find nearby service providers when they need assistance.

**For example:**

- A bike breaks down, but the user does not know any nearby mechanics.
- A water pipe leaks, but finding a plumber is difficult.
- An electrical issue occurs, but the user cannot identify an available electrician.
- A user needs an AC technician, carpenter, or cleaning service in an unfamiliar locality.

People usually depend on random internet searches, asking local residents, or contacting friends.

There is no single centralized platform that combines local service discovery, provider availability, contact information, and booking facilities.

---

## 2. Proposed Solution

NearMate provides a centralized platform where users can:

- Discover nearby service providers using GPS.
- Search for services in any selected location.
- View provider contact information and business details.
- Check provider availability.
- Compare service prices and ratings.
- Book services instantly or schedule appointments.
- Send emergency service requests.
- Track booking status.
- Review service providers after completion.

Service providers can register, manage their services, update availability, and receive booking requests.

Administrators can verify providers and manage the entire platform.

---

## 3. Main Objectives

1. Centralize essential local services in one platform.
2. Simplify service discovery in unfamiliar locations.
3. Connect customers with nearby service professionals.
4. Provide accurate provider availability information.
5. Reduce the time required to find local services.
6. Support both registered shops and individual workers.
7. Improve trust through provider verification and customer reviews.

---

## 4. Five Major Modules

The application is divided into five independent modules for five team members.

### Module 1: User Authentication & Customer Management

**Responsible: Team Member 1**

This module manages customer accounts, authentication, and user profiles.

**Features:**

- Customer registration.
- Login and logout.
- JWT-based authentication.
- Forgot password and password reset.
- Role-based access control.
- Customer profile management.
- Profile photo upload.
- Contact information management.
- Multiple saved addresses.
- Current location selection.
- Booking history.
- Favourite service providers.
- Account settings.
- Password change.

**User Roles:**

- Customer
- Service Provider
- Administrator

**Expected Output:** A secure authentication system with separate dashboards and permissions for each user role.

---

### Module 2: Service Provider & Service Management

**Responsible: Team Member 2**

This module allows local service providers, shops, and individual workers to register and manage their professional profiles.

**Provider Registration:**

- Provider registration and login.
- Individual worker or business registration.
- Business/shop name.
- Owner or worker details.
- Contact number and WhatsApp number.
- Profile image and business photographs.
- Address and service location.
- Experience details.
- Identity/business document submission.

**Service Management:**

- Add new services.
- Edit existing services.
- Delete services.
- Select service categories.
- Add service descriptions.
- Set starting prices.
- Upload completed-work photographs.
- Manage multiple services under one profile.

**Availability Management:**

- Available now.
- Busy.
- Offline.
- Set working days.
- Set working hours.
- Set temporary unavailability.
- Define service coverage radius.
- Update availability status.

**Provider Verification:**

- Submit verification documents.
- View verification status.
- Receive approval or rejection.
- Display verified provider status.

**Expected Output:** A complete service provider dashboard where providers can manage profiles, services, pricing, and availability.

---

### Module 3: Location-Based Service Discovery

**Responsible: Team Member 3**

This is the core module of NearMate. It helps customers discover local service providers based on their current or selected location.

**Location Management:**

- Detect current location using GPS.
- Manual location selection.
- Search by city, town, or village.
- Search using locality or PIN code.
- Display current location on an interactive map.

**Service Discovery:**

- Browse service categories.
- Search mechanics, plumbers, electricians, and other professionals.
- Find providers near the selected location.
- Display providers using map markers.
- View provider details.
- Display distance between customer and provider.
- Show available providers first.

**Search Filters:**

- Filter by service category.
- Filter by distance.
- Filter by availability.
- Filter by ratings.
- Filter by price range.
- Sort by nearest provider.
- Sort by highest-rated provider.

**Map Integration:**

- Interactive map using Leaflet.
- OpenStreetMap integration.
- Provider location markers.
- Customer current location marker.
- Provider location details.
- Directions to provider locations.

**Search Radius:**

- 1 KM
- 5 KM
- 10 KM
- 20 KM

**Expected Output:** An interactive location-based discovery system that displays nearby service providers with distance, availability, ratings, and contact information.

---

### Module 4: Booking & Communication Management

**Responsible: Team Member 4**

This module manages the interaction between customers and service providers.

**Service Booking:**

- Instant booking.
- Scheduled booking.
- Emergency service requests.
- Select required service.
- Select preferred provider.
- Enter problem description.
- Upload problem photographs.
- Select service date and time.
- Enter service location.
- Submit booking request.

**Booking Management:**

- Provider accepts booking.
- Provider rejects booking.
- Customer cancels booking.
- Reschedule booking.
- Booking confirmation.
- Unique booking reference ID.
- View booking history.

**Booking Status Tracking:**

- Pending
- Accepted
- Rejected
- Confirmed
- On the way
- In progress
- Completed
- Cancelled

**Communication:**

- Direct phone calling.
- WhatsApp integration.
- In-app notifications.
- Booking updates.
- Customer-provider messaging.

**Ratings and Reviews:**

- Rate completed services.
- Submit written feedback.
- View provider ratings.
- Report unsatisfactory services.

**Emergency Request System:**

- Send urgent service requests.
- Notify multiple eligible nearby providers.
- Allow providers to accept emergency requests.
- Notify the customer when a provider accepts.

**Expected Output:** A complete booking and communication system that connects customers with service providers and manages service requests from submission to completion.

---

### Module 5: Admin Dashboard & Platform Management

**Responsible: Team Member 5**

This module gives administrators complete control over the NearMate platform.

**Dashboard Analytics:**

- Total registered customers.
- Total registered providers.
- Total service categories.
- Total bookings.
- Pending bookings.
- Completed bookings.
- Cancelled bookings.
- Provider verification statistics.

**User Management:**

- View registered customers.
- View registered providers.
- Search and filter users.
- Block or unblock accounts.
- Manage user roles.

**Provider Management:**

- Review provider registration.
- Verify identity documents.
- Approve provider accounts.
- Reject invalid registrations.
- Suspend fraudulent providers.
- View provider activity.

**Service Category Management:**

- Add service categories.
- Edit categories.
- Delete categories.
- Manage category descriptions.
- Manage category icons.

**Booking Management:**

- View all bookings.
- Monitor booking status.
- Search bookings.
- Handle booking disputes.
- Monitor emergency requests.

**Complaint Management:**

- View customer complaints.
- Investigate reported providers.
- Resolve complaints.
- Maintain complaint history.

**Reports and Analytics:**

- Customer registration reports.
- Provider registration reports.
- Booking statistics.
- Popular service categories.
- Most searched services.
- Location-wise service statistics.

**Expected Output:** A centralized administration dashboard to monitor users, providers, services, bookings, and platform activity.

---

## 5. Service Categories

The platform initially supports the following categories.

| Category           | Available Services                                   |
| :----------------- | :--------------------------------------------------- |
| Vehicle Services   | Bike mechanic, car mechanic, puncture repair, towing |
| Plumbing           | Pipe repair, tap repair, water tank cleaning         |
| Electrical         | Wiring, fan repair, switchboard repair               |
| Home Appliances    | AC, refrigerator, washing machine, TV repair         |
| Construction       | Carpenter, painter, mason, welder                    |
| Home Services      | Cleaning, laundry, gardening, pest control           |
| Essential Services | Pharmacy, clinics, ambulance contacts                |
| Other Services     | Courier, movers, internet technicians                |

Administrators can add new categories whenever required.

---

## 6. Unique Features

These features differentiate NearMate from a normal service directory.

### 6.1 Unknown Location Mode

Users can discover nearby service providers even when visiting an unfamiliar town or village.

**How it works:**

1. Detect the customer's current location.
2. Identify the surrounding locality.
3. Display nearby service categories.
4. Find providers within the selected radius.
5. Show available providers with contact details.
6. Allow customers to book or contact them.

### 6.2 Real-Time Provider Availability

Providers can update their current availability.

- Available now
- Busy
- Offline
- Temporarily unavailable

The platform should track the last availability update and avoid displaying outdated statuses as current availability.

### 6.3 Emergency Service Broadcasting

Customers can send one urgent request to multiple eligible nearby providers.

The system notifies matching providers, and the first eligible provider to accept can be assigned to the request.

### 6.4 Multi-Location Search

Customers can search for service providers in a location other than their current location.

**Example:** A user currently in Coimbatore can search for a mechanic in Erode.

### 6.5 Service Price Comparison

Customers can compare starting prices from multiple providers offering the same service.

### 6.6 Verified Service Providers

Administrators verify providers before granting a verified badge.

### 6.7 Multilingual Support

Initial languages:

- English
- Tamil

---

## 7. Technology Stack

| Layer                   | Technology                         |
| :---------------------- | :--------------------------------- |
| Frontend                | React.js                           |
| Styling                 | Tailwind CSS                       |
| Backend                 | Node.js                            |
| Backend Framework       | Express.js                         |
| Database                | MongoDB                            |
| Authentication          | JWT                                |
| API Communication       | Axios / Fetch                      |
| Maps                    | Leaflet                            |
| Map Data                | OpenStreetMap                      |
| Geolocation             | Browser Geolocation API            |
| Image Storage           | Cloudinary                         |
| Real-Time Communication | Socket.IO                          |
| Version Control         | Git and GitHub                     |
| Deployment              | Vercel and Node-compatible hosting |

---

## 8. Database Architecture

The application uses MongoDB collections.

| Collection    | Purpose                                       |
| :------------ | :-------------------------------------------- |
| users         | Customer, provider, and admin account details |
| providers     | Provider profiles and verification details    |
| categories    | Service categories                            |
| services      | Services offered by providers                 |
| locations     | Provider coordinates and service areas        |
| availability  | Provider working hours and status             |
| bookings      | Customer booking information                  |
| reviews       | Customer ratings and feedback                 |
| notifications | Application notifications                     |
| messages      | Customer-provider messages                    |
| complaints    | Customer complaints and disputes              |
| adminLogs     | Administrative activity records               |

### Important Relationships

- One user can have one provider profile.
- One provider can offer multiple services.
- One category can contain multiple services.
- One provider can have multiple availability schedules.
- One customer can create multiple bookings.
- One provider can receive multiple bookings.
- One completed booking can receive a review.

---

## 9. Application Workflow

### Customer Workflow

1. Customer registers or logs in.
2. Selects current location or manually searches for a location.
3. Selects a service category.
4. Views nearby service providers.
5. Checks provider availability and ratings.
6. Opens a provider profile.
7. Contacts the provider or submits a booking.
8. Receives booking confirmation.
9. Tracks booking progress.
10. Reviews the provider after service completion.

### Provider Workflow

1. Provider registers.
2. Completes professional profile.
3. Submits verification documents.
4. Waits for administrator approval.
5. Adds services and pricing.
6. Sets availability and working hours.
7. Receives booking requests.
8. Accepts or rejects requests.
9. Completes the service.
10. Receives customer feedback.

### Admin Workflow

1. Administrator logs in.
2. Monitors platform statistics.
3. Reviews provider registrations.
4. Approves or rejects providers.
5. Manages users and categories.
6. Monitors bookings.
7. Resolves complaints.
8. Generates reports.

---

## 10. Project Development Phases

| Phase   | Development Work                                   |
| :------ | :------------------------------------------------- |
| Phase 1 | Project setup, database design, and authentication |
| Phase 2 | Provider registration and service management       |
| Phase 3 | GPS, maps, and nearby service discovery            |
| Phase 4 | Booking and communication system                   |
| Phase 5 | Admin dashboard and platform management            |
| Phase 6 | Module integration and testing                     |
| Phase 7 | Deployment and documentation                       |

---

## 11. Team Member Allocation

| Team Member | Module                               | Responsibility                            |
| :---------- | :----------------------------------- | :---------------------------------------- |
| Member 1    | Authentication & Customer Management | Login, registration, profiles             |
| Member 2    | Service Provider Management          | Provider profiles, services, availability |
| Member 3    | Location-Based Discovery             | GPS, maps, search, filters                |
| Member 4    | Booking & Communication              | Bookings, notifications, messaging        |
| Member 5    | Admin Dashboard                      | Verification, user management, reports    |

All five members should work using a shared GitHub repository and common API specifications.

---

## 12. Project Folder Structure

To keep all five feature branches cleanly synchronized without merge conflicts, shared code lives in centralized folders (managed through `main`), while each developer places their module-specific pages, components, API services, routes, controllers, and models inside their dedicated module folder.

> **UI Standards:** All frontend modules must reuse the shared components and theme tokens documented in [UI_STYLE_GUIDE.md](UI_STYLE_GUIDE.md).

### Repository Directory Tree

```text
One-credit/
├── .gitignore
├── README.md
├── UI_STYLE_GUIDE.md                     # Centralized UI standards & team rules
│
├── frontend/                             # React + Vite + Tailwind CSS
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── eslint.config.js
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx                      # Global CSS entry point
│       ├── App.jsx                       # Root app & route mounting
│       │
│       ├── styles/                       # [Shared] Centralized design tokens
│       │   ├── colors.js
│       │   ├── theme.js
│       │   └── global.css
│       │
│       ├── components/                   # [Shared] Common UI & page shells
│       │   ├── common/
│       │   │   ├── Button.jsx
│       │   │   ├── Card.jsx
│       │   │   ├── Input.jsx
│       │   │   ├── Loader.jsx
│       │   │   ├── Modal.jsx
│       │   │   ├── Navbar.jsx
│       │   │   └── Sidebar.jsx
│       │   └── layouts/
│       │       ├── AuthLayout.jsx
│       │       └── DashboardLayout.jsx
│       │
│       ├── services/                     # [Shared] Base Axios/fetch API client
│       ├── routes/                       # [Shared] App router & role guards
│       │
│       └── modules/                      # [Module-Owned] Feature workspaces
│           ├── auth/                     # Member 1: Login, register, customer profile
│           │   ├── pages/
│           │   ├── components/
│           │   └── services/
│           ├── provider/                 # Member 2: Provider profile, services, availability
│           │   ├── pages/
│           │   ├── components/
│           │   └── services/
│           ├── discovery/                # Member 3: GPS, Leaflet maps, search, filters
│           │   ├── pages/
│           │   ├── components/
│           │   └── services/
│           ├── booking/                  # Member 4: Bookings, emergency requests, chat, reviews
│           │   ├── pages/
│           │   ├── components/
│           │   └── services/
│           └── admin/                    # Member 5: Verification, user/category management, reports
│               ├── pages/
│               ├── components/
│               └── services/
│
└── backend/                              # Node.js + Express.js + MongoDB
    ├── package.json
    ├── .env.example
    └── src/
        ├── app.js                        # Express app & middleware setup
        ├── server.js                     # Server entry point & Socket.IO initialization
        ├── config/                       # [Shared] DB connection, Cloudinary, env config
        ├── middleware/                   # [Shared] JWT auth, role checks, error handler
        ├── utils/                        # [Shared] Helpers & Socket.IO utilities
        └── modules/                      # [Module-Owned] Backend feature workspaces
            ├── auth/                     # Member 1: auth & customer routes/controllers/models
            ├── provider/                 # Member 2: provider, service & availability APIs
            ├── discovery/                # Member 3: location & geospatial search APIs
            ├── booking/                  # Member 4: booking, messaging, notifications & review APIs
            └── admin/                    # Member 5: verification, categories, complaints & reports APIs
```

### Module Ownership & Branch Mapping

| Team Member | GitHub Branch      | Frontend Folder                   | Backend Folder                   |
| :---------- | :----------------- | :-------------------------------- | :------------------------------- |
| Member 1    | `feature/Module-1` | `frontend/src/modules/auth/`      | `backend/src/modules/auth/`      |
| Member 2    | `feature/Module-2` | `frontend/src/modules/provider/`  | `backend/src/modules/provider/`  |
| Member 3    | `module3`          | `frontend/src/modules/discovery/` | `backend/src/modules/discovery/` |
| Member 4    | `Module-4`         | `frontend/src/modules/booking/`   | `backend/src/modules/booking/`   |
| Member 5    | `feature/module-5` | `frontend/src/modules/admin/`     | `backend/src/modules/admin/`     |

### Team Sync Rules

1. **Work inside your assigned module folder:** Push new pages, module-specific components, API wrappers, controllers, and models only inside your own `modules/<name>/` directory.
2. **Do not duplicate shared files:** Always import UI components from `frontend/src/components/common/` and `frontend/src/components/layouts/`, and styles from `frontend/src/styles/`.
3. **Sync shared changes through `main`:** Any update to shared folders (`styles/`, `components/`, `services/`, `routes/`, `backend/src/config/`, `backend/src/middleware/`, or `App.jsx`) should be merged into `main` first, then pulled/merged into all five module branches.

---

## 13. Future Enhancements

- AI-powered service provider recommendations.
- Smart provider matching based on distance, ratings, and availability.
- Voice-based service search.
- Online payments and invoices.
- Live provider location tracking after acceptance.
- Mobile application for Android.
- Provider performance analytics.
- Subscription plans for service providers.
- Automated service demand analysis.
- Expansion to more cities and states.

---

## 14. Expected Outcome

NearMate aims to simplify the process of finding local service professionals by bringing customers, local shops, and individual service workers into one centralized digital platform.

It reduces the difficulty of finding reliable services in unfamiliar locations and provides a structured way to discover, contact, compare, and book nearby professionals.

**NearMate – Discover Nearby. Connect Instantly.**

---

## 15. Project Information

| Property      | Details                                              |
| :------------ | :--------------------------------------------------- |
| Project Name  | NearMate                                             |
| Project Type  | Full-Stack Web Application                           |
| Domain        | Local Services Marketplace / Location-Based Services |
| Architecture  | Client-Server Architecture                           |
| Frontend      | React.js                                             |
| Backend       | Node.js and Express.js                               |
| Database      | MongoDB                                              |
| Team Size     | 5 Members                                            |
| Primary Users | Customers, Service Providers, and Administrators     |

---

<p align="center">
  <strong>NearMate – Discover Nearby. Connect Instantly.</strong>
</p>
