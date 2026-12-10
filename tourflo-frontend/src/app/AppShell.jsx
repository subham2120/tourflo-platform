
import { useState } from 'react';
import { useLocation } from 'react-router-dom';

import Navbar from '../components/layout/Navbar';
import MyBookingsDrawer from '../features/bookings/components/MyBookingsDrawer';
import AppRoutes from '../routes/AppRoutes';

export default function AppShell() {
  const location = useLocation();

  const [showTickets, setShowTickets] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const isAdminRoute = location.pathname.startsWith('/admin');

  const handleBookingUpdated = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 antialiased selection:bg-amber-300">
      {!isAdminRoute && (
        <Navbar onOpenTickets={() => setShowTickets(true)} />
      )}

      <AppRoutes
        refreshTrigger={refreshTrigger}
        onBookingUpdated={handleBookingUpdated}
      />

      {!isAdminRoute && showTickets && (
        <MyBookingsDrawer
          onClose={() => setShowTickets(false)}
          onTicketCancelled={handleBookingUpdated}
        />
      )}
    </div>
  );
}
