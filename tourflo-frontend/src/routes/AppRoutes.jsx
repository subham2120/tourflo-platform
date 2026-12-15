import { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';

import HomePage from '../features/marketing/pages/HomePage';
import AvailableRoutesPage from '../features/routes/pages/AvailableRoutesPage';
import HowItWorksPage from '../features/marketing/pages/HowItWorksPage';
import RentalsPage from '../features/rentals/pages/RentalsPage';
import LuxeCabsPage from '../features/marketing/pages/LuxeCabsPage';
import CorporatePage from '../features/corporate/pages/CorporatePage';
import CorporatePassPage from '../features/corporate/pages/CorporatePassPage';
import AdsPage from '../features/marketing/pages/AdsPage';
import CareersPage from '../features/marketing/pages/CareersPage';

import LoginPage from '../features/authentication/pages/LoginPage';
import RegisterPage from '../features/authentication/pages/RegisterPage';
import ProfilePage from '../features/marketing/pages/ProfilePage';

import AdminLoginPage from '../features/admin/pages/AdminLoginPage';
import AdminDashboardPage from '../features/admin/pages/AdminDashboardPage';

import ProtectedBookRoute from './ProtectedBookRoute';

import PartnerLoginPage from '../features/partner/pages/PartnerLoginPage';
import PartnerDashboardPage from '../features/partner/pages/PartnerDashboardPage';
import PartnerLayout from '../features/partner/layout/PartnerLayout';
import PartnerVehiclesPage from '../features/partner/pages/PartnerVehiclesPage';
import AddVehiclePage from '../features/partner/pages/AddVehiclePage';
import VehicleDetailsPage from '../features/partner/pages/VehicleDetailsPage';
import PartnerDriversPage from '../features/partner/pages/PartnerDriversPage.jsx';
import PartnerDocumentsPage from '../features/partner/pages/PartnerDocumentsPage.jsx';

export default function AppRoutes({ refreshTrigger, onBookingUpdated }) {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [location.pathname]);

  return (
    <Routes location={location}>
      {/* Marketing & Public Routes */}
      <Route path="/" element={<HomePage />} />
      <Route path="/how-it-works" element={<HowItWorksPage />} />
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

      {/* Customer Booking & Auth Routes */}
      <Route
        path="/book"
        element={<ProtectedBookRoute onBookingUpdated={onBookingUpdated} />}
      />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/profile" element={<ProfilePage />} />

      {/* Admin Routes */}
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route path="/admin" element={<AdminDashboardPage />} />

      {/* Partner Routes (Sidebar & Header stay fixed without re-rendering) */}
      {/* Partner Routes */}
      <Route path="/partner/login" element={<PartnerLoginPage />} />

      <Route path="/partner" element={<PartnerLayout />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<PartnerDashboardPage />} />
        <Route path="vehicles" element={<PartnerVehiclesPage />} />
        <Route path="vehicles/add" element={<AddVehiclePage />} />
        <Route path="vehicles/:id" element={<VehicleDetailsPage />} />
        <Route path="drivers" element={<PartnerDriversPage />} />
        <Route path="documents" element={<PartnerDocumentsPage />} />
      </Route>

      {/* Fallback Route */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}