import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Navbar from './components/Navbar';
import MyBookingsDrawer from './components/MyBookingsDrawer';
import { AuthProvider, useAuth } from './context/AuthContext';
import HomePage from './pages/HomePage';
import AvailableRoutesPage from './pages/AvailableRoutesPage';
import HowItWorksPage from './pages/HowItWorksPage';
import RentalsPage from './pages/RentalsPage';
import LuxeCabsPage from './pages/LuxeCabsPage';
import CorporatePage from './pages/CorporatePage';
import CorporatePassPage from './pages/CorporatePassPage';
import AdsPage from './pages/AdsPage';
import CareersPage from './pages/CareersPage';
import BookNowPage from './pages/BookNowPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminDashboardPage from './pages/AdminDashboardPage';

function ProtectedBookRoute({ onBookingUpdated }) {
  const { user, authLoading } = useAuth();
  if (authLoading) return null;
  if (!user) {
    return <Navigate to="/login" replace state={{ from: '/book' }} />;
  }
  return <BookNowPage onBookingUpdated={onBookingUpdated} />;
}

function AnimatedRoutes({ refreshTrigger, onBookingUpdated }) {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [location.pathname]);

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -14 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
      >
        <Routes location={location}>
          {/* Default Homepage */}
          <Route path="/" element={<HomePage />} />

          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/routes" element={<AvailableRoutesPage refreshTrigger={refreshTrigger} />} />
          <Route path="/rentals" element={<RentalsPage />} />
          <Route path="/luxe-cabs" element={<LuxeCabsPage />} />
          <Route path="/corporate" element={<CorporatePage />} />
          <Route path="/corporate-pass" element={<CorporatePassPage />} />
          <Route path="/ads" element={<AdsPage />} />
          <Route path="/careers" element={<CareersPage />} />

          {/* Protected Booking Route: redirects to /login if not logged in */}
          <Route
            path="/book"
            element={<ProtectedBookRoute onBookingUpdated={onBookingUpdated} />}
          />

          {/* Customer Authentication & Profile */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/profile" element={<ProfilePage />} />

          {/* Admin Authentication & Operations Dashboard */}
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<AdminDashboardPage />} />

          {/* Unknown URL */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

function AppShell() {
  const location = useLocation();
  const [showTickets, setShowTickets] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <div className="min-h-screen bg-white text-slate-900 antialiased selection:bg-amber-300">
      {!isAdminRoute && <Navbar onOpenTickets={() => setShowTickets(true)} />}

      <AnimatedRoutes
        refreshTrigger={refreshTrigger}
        onBookingUpdated={() => setRefreshTrigger((prev) => prev + 1)}
      />

      {!isAdminRoute && showTickets && (
        <MyBookingsDrawer
          onClose={() => setShowTickets(false)}
          onTicketCancelled={() => setRefreshTrigger((prev) => prev + 1)}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}