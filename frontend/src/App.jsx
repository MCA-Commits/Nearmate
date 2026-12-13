import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import BookingDashboard from './modules/booking/pages/BookingDashboard.jsx';
import CreateBooking from './modules/booking/pages/CreateBooking.jsx';
import MyBookings from './modules/booking/pages/MyBookings.jsx';
import BookingDetails from './modules/booking/pages/BookingDetails.jsx';
import BookingHistory from './modules/booking/pages/BookingHistory.jsx';
import ProviderBookingsDashboard from './modules/booking/pages/ProviderBookingsDashboard.jsx';
import Messages from './modules/booking/pages/Messages.jsx';
import Notifications from './modules/booking/pages/Notifications.jsx';
import Reviews from './modules/booking/pages/Reviews.jsx';

/**
 * Root App mounting Module 4 (Booking & Communication Management) routes.
 * Other modules can mount their own routes alongside these inside BrowserRouter.
 */
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/bookings" replace />} />
        <Route path="/bookings" element={<BookingDashboard />} />
        <Route path="/bookings/new" element={<CreateBooking />} />
        <Route path="/bookings/list" element={<MyBookings />} />
        <Route path="/bookings/history" element={<BookingHistory />} />
        <Route path="/bookings/:id" element={<BookingDetails />} />
        <Route path="/provider/bookings" element={<ProviderBookingsDashboard />} />
        <Route path="/messages" element={<Messages />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/reviews" element={<Reviews />} />
        <Route path="*" element={<Navigate to="/bookings" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
