import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Navbar from './components/Navbar';
import MyBookingsDrawer from './components/MyBookingsDrawer';

import AvailableRoutesPage from './pages/AvailableRoutesPage';
import HowItWorksPage from './pages/HowItWorksPage';
import RentalsPage from './pages/RentalsPage';
import LuxeCabsPage from './pages/LuxeCabsPage';
import CorporatePage from './pages/CorporatePage';
import CorporatePassPage from './pages/CorporatePassPage';
import AdsPage from './pages/AdsPage';
import CareersPage from './pages/CareersPage';
import BookNowPage from './pages/BookNowPage';

function AnimatedRoutes({ refreshTrigger, onBookingUpdated }) {
  const location = useLocation();

  // Har route change par page ko bilkul top se start karein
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
          <Route
            path="/"
            element={<Navigate to="/how-it-works" replace />}
          />

          <Route
            path="/how-it-works"
            element={<HowItWorksPage />}
          />

          <Route
            path="/routes"
            element={<AvailableRoutesPage refreshTrigger={refreshTrigger} />}
          />

          <Route path="/rentals" element={<RentalsPage />} />
          <Route path="/luxe-cabs" element={<LuxeCabsPage />} />
          <Route path="/corporate" element={<CorporatePage />} />
          <Route path="/corporate-pass" element={<CorporatePassPage />} />
          <Route path="/ads" element={<AdsPage />} />
          <Route path="/careers" element={<CareersPage />} />

          <Route
            path="/book"
            element={<BookNowPage onBookingUpdated={onBookingUpdated} />}
          />

          {/* Unknown URL */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

      </motion.div>
    </AnimatePresence>
  );
}

export default function App() {
  const [showTickets, setShowTickets] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  return (
    <div className="min-h-screen bg-white text-slate-900 antialiased selection:bg-amber-300">
      <Navbar onOpenTickets={() => setShowTickets(true)} />
      <AnimatedRoutes
        refreshTrigger={refreshTrigger}
        onBookingUpdated={() => setRefreshTrigger((prev) => prev + 1)}
      />
      {showTickets && (
        <MyBookingsDrawer
          onClose={() => setShowTickets(false)}
          onTicketCancelled={() => setRefreshTrigger((prev) => prev + 1)}
        />
      )}
    </div>
  );
}