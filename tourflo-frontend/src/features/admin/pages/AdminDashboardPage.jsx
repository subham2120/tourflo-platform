import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import apiClient from '../../../api/apiClient';

import AdminLayout from '../layout/AdminLayout';
import DashboardOverviewPanel from '../components/DashboardOverviewPanel';
import RoutesManagementPanel from '../components/RoutesManagementPanel';
import BookingsManagementPanel from '../components/BookingsManagementPanel';
import ServiceRequestsPanel from '../components/ServiceRequestsPanel';
import RentalEnquiriesPanel from '../components/RentalEnquiriesPanel';
import RentalFleetPanel from '../components/RentalFleetPanel';
import RentalOccasionsPanel from '../components/RentalOccasionsPanel';
import DriverManagementPanel from '../components/DriverManagementPanel';
import VehiclesManagementPanel from '../components/VehiclesManagementPanel';
import OwnerManagementPanel from '../components/OwnerManagementPanel';
import BusAssignmentPanel from '../components/BusAssignmentPanel';

const getLocalDateString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getCorridorLabel = (r) => {
  const fromArea =
    r.boardingPoints && r.boardingPoints.length > 0
      ? r.boardingPoints[0]
      : (r.pickupCity || '').trim();
  const toArea = (r.destinationCity || '').trim();
  return `${fromArea} → ${toArea}`;
};

const TAB_INFO = {
  dashboard: {
    title: 'Dashboard & Revenue',
    subtitle: 'Track daily collections, bus seat occupancy, and city hubs at a glance.',
  },
  drivers: {
    title: 'Driver Management',
    subtitle: 'Manage driver profiles, contact details, licenses and availability.',
  },
  vehicles: {
    title: 'Vehicle Management',
    subtitle: 'Manage Tourflo fleet, partner vehicles and vehicle verification.',
  },
  assignments: {
    title: 'Bus Assignments',
    subtitle: 'Manage driver and bus assignments across daily schedules.',
  },
  owners: {
    title: 'Partner Owners',
    subtitle: 'Verify fleet owners, KYC documents, and partner accounts.',
  },
  documents: {
    title: 'Document Verification',
    subtitle: 'Review, approve or reject partner KYC, vehicle and driver documents.',
  },
  payouts: {
    title: 'Partner Payouts & Settlements',
    subtitle: 'Track pending settlements, UTR references, and partner payout history.',
  },
  routes: {
    title: 'Manage Bus Routes',
    subtitle: 'Add, edit, or filter AC bus schedules and boarding stops by city.',
  },
  bookings: {
    title: 'Bookings & Payments',
    subtitle: 'View confirmed tickets, Razorpay IDs, and manage cancellations.',
  },
  requests: {
    title: 'Service & Corporate Requests',
    subtitle: 'Follow up on Corporate Pass, LUXE Cabs, Ads, and Careers leads.',
  },
  rentals: {
    title: 'Rental Enquiries',
    subtitle: 'Review and respond to group bus and outstation charter leads.',
  },
  fleet: {
    title: 'Rental Fleet',
    subtitle: 'Manage charter coaches, tempo travellers, and vehicle pricing.',
  },
  occasions: {
    title: 'Occasions',
    subtitle: 'Configure wedding, corporate offsite, and pilgrimage packages.',
  },
};

export default function AdminDashboardPage() {
  const { adminUser, logoutAdmin } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const requestedTab = searchParams.get('tab');

  const activeTab =
    requestedTab === 'buses'
      ? 'vehicles'
      : requestedTab || 'dashboard';
  const setActiveTab = useCallback(
    (tabId) => {
      setSearchParams({ tab: tabId }, { replace: true });
    },
    [setSearchParams]
  );

  const [summary, setSummary] = useState(null);
  const [routes, setRoutes] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedCityFilter, setSelectedCityFilter] = useState('ALL');
  const [selectedCorridorFilter, setSelectedCorridorFilter] = useState('ALL');
  const [routeModalOpen, setRouteModalOpen] = useState(false);

  const handleLogout = useCallback(() => {
    logoutAdmin();
    navigate('/admin/login', { replace: true });
  }, [logoutAdmin, navigate]);

  const loadAllAdminData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [sumRes, routesRes, bookingsRes, reqRes] = await Promise.all([
        apiClient.get('/admin/summary'),
        apiClient.get('/admin/routes'),
        apiClient.get('/admin/bookings'),
        apiClient.get('/admin/service-requests'),
      ]);
      setSummary(sumRes.data);
      setRoutes(Array.isArray(routesRes.data) ? routesRes.data : []);
      setBookings(Array.isArray(bookingsRes.data) ? bookingsRes.data : []);
      setRequests(Array.isArray(reqRes.data) ? reqRes.data : []);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        handleLogout();
      } else {
        setError(err.response?.data?.message || 'Failed to load admin dashboard data.');
      }
    } finally {
      setLoading(false);
    }
  }, [handleLogout]);

  useEffect(() => {
    if (localStorage.getItem('tourflo_admin_token')) {
      loadAllAdminData();
    }
  }, [loadAllAdminData]);

  const cityCorridors = useMemo(() => {
    if (selectedCityFilter === 'ALL') return [];
    const map = {};
    for (const r of routes) {
      const city = (r.pickupCity || 'Other').trim();
      if (city !== selectedCityFilter) continue;
      const corridor = getCorridorLabel(r);
      map[corridor] = (map[corridor] || 0) + 1;
    }
    return Object.entries(map).sort((a, b) => a[0].localeCompare(b[0]));
  }, [routes, selectedCityFilter]);

  const nonRentalRequestsCount = useMemo(
    () => requests.filter((r) => r.serviceType !== 'RENTALS').length,
    [requests]
  );

  if (!localStorage.getItem('tourflo_admin_token')) {
    return <Navigate to="/admin/login" replace />;
  }

  const downloadTripManifestCsv = (route, passengers, dateStr) => {
    const headers = [
      'Bus Number',
      'Route',
      'Travel Date',
      'Seat Number',
      'Passenger Name',
      'Mobile Number',
      'Pickup Stop',
      'Status',
    ];
    const rows = [...passengers]
      .sort((a, b) => (a.seatNumber || '').localeCompare(b.seatNumber || ''))
      .map((p) => [
        route.busNumber || `TF-${String(route.id).padStart(3, '0')}`,
        `"${(route.tourTitle || '').replace(/"/g, '""')}"`,
        dateStr,
        p.seatNumber || '',
        `"${(p.passengerName || '').replace(/"/g, '""')}"`,
        p.passengerPhone || '',
        `"${(p.boardingPoint || '').replace(/"/g, '""')}"`,
        p.status || 'CONFIRMED',
      ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `Manifest_${route.busNumber || route.id}_${dateStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadBookingsRevenueCsv = () => {
    const headers = [
      'Booking ID',
      'Bus Number',
      'Route',
      'Travel Date',
      'Seat',
      'Passenger Name',
      'Mobile',
      'Amount Paid (INR)',
      'Payment Status',
      'Booking Status',
      'Razorpay Payment ID',
    ];
    const rows = bookings.map((b) => [
      b.id,
      b.tourRoute?.busNumber || 'N/A',
      `"${(b.tourRoute?.tourTitle || 'Deleted Route').replace(/"/g, '""')}"`,
      b.travelDate || '',
      b.seatNumber || '',
      `"${(b.passengerName || '').replace(/"/g, '""')}"`,
      b.passengerPhone || '',
      b.amountPaid ?? b.bookingAmount ?? 0,
      b.paymentStatus || '',
      b.status || '',
      b.razorpayPaymentId || 'N/A',
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `Tourflo_Revenue_Bookings_${getLocalDateString()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSaveRoute = async (editingRouteId, payload) => {
    try {
      if (editingRouteId) {
        await apiClient.put(`/admin/routes/${editingRouteId}`, payload);
      } else {
        await apiClient.post('/admin/routes', payload);
      }
      await loadAllAdminData();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not save route.');
      throw err;
    }
  };

  const handleDeleteRoute = async (route) => {
    if (!window.confirm(`Delete bus route "${route.tourTitle}"?`)) return;
    try {
      await apiClient.delete(`/admin/routes/${route.id}`);
      await loadAllAdminData();
    } catch (err) {
      if (err.response?.status === 409) {
        const msg = err.response.data?.message || 'Route has existing bookings. Force delete?';
        if (window.confirm(msg)) {
          await apiClient.delete(`/admin/routes/${route.id}?force=true`);
          await loadAllAdminData();
        }
      } else {
        alert(err.response?.data?.message || 'Could not delete route.');
      }
    }
  };

  const handleCancelBooking = async (booking) => {
    if (
      !window.confirm(
        `Cancel Booking #${booking.id} (Seat ${booking.seatNumber} for ${booking.passengerName})?`
      )
    ) {
      return;
    }
    try {
      await apiClient.put(`/tours/bookings/${booking.id}/cancel`);
      await loadAllAdminData();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not cancel booking.');
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await apiClient.put(`/admin/service-requests/${id}/status`, { status: newStatus });
      setRequests((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status: newStatus } : r))
      );
    } catch (err) {
      alert(err.response?.data?.message || 'Status update failed.');
    }
  };

  const currentHeader = TAB_INFO[activeTab] || TAB_INFO.dashboard;

  return (
    <AdminLayout
      activeTab={activeTab}
      onTabChange={setActiveTab}
      adminUser={adminUser}
      onLogout={handleLogout}
      badges={{
        routes: routes.length,
        bookings: bookings.length,
        requests: nonRentalRequestsCount,
      }}
      headerTitle={currentHeader.title}
      headerSubtitle={currentHeader.subtitle}
      loading={loading}
      showAddRoute={activeTab === 'routes'}
      onAddRoute={() => setRouteModalOpen(true)}
      onRefresh={loadAllAdminData}
    >
      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-300 text-rose-700 text-xs font-semibold flex items-center gap-2">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {activeTab === 'dashboard' && (
        <DashboardOverviewPanel
          summary={summary}
          routes={routes}
          bookings={bookings}
          filteredRequestsCount={nonRentalRequestsCount}
          selectedCityFilter={selectedCityFilter}
          cityCorridors={cityCorridors}
          onSwitchTab={setActiveTab}
          onSelectCity={(city) => {
            setSelectedCityFilter(city);
            setSelectedCorridorFilter('ALL');
          }}
          onSelectCorridorAndGoRoutes={(corridor) => {
            setSelectedCorridorFilter(corridor);
            setActiveTab('routes');
          }}
          onDownloadManifestCsv={downloadTripManifestCsv}
          onDownloadRevenueCsv={downloadBookingsRevenueCsv}
        />
      )}

      {activeTab === 'routes' && (
        <RoutesManagementPanel
          routes={routes}
          selectedCityFilter={selectedCityFilter}
          selectedCorridorFilter={selectedCorridorFilter}
          onSelectCity={(city) => {
            setSelectedCityFilter(city);
            setSelectedCorridorFilter('ALL');
          }}
          onSelectCorridor={setSelectedCorridorFilter}
          modalOpen={routeModalOpen}
          onCloseModal={() => setRouteModalOpen(false)}
          onOpenAddModal={() => setRouteModalOpen(true)}
          onSaveRoute={handleSaveRoute}
          onDeleteRoute={handleDeleteRoute}
        />
      )}

      {activeTab === 'bookings' && (
        <BookingsManagementPanel
          bookings={bookings}
          onCancelBooking={handleCancelBooking}
        />
      )}

      {activeTab === 'requests' && (
        <ServiceRequestsPanel
          requests={requests}
          onStatusChange={handleStatusChange}
        />
      )}

      {activeTab === 'drivers' && <DriverManagementPanel />}
      {activeTab === 'vehicles' && (
        <VehiclesManagementPanel onSwitchTab={setActiveTab} />
      )}
      {activeTab === 'assignments' && <BusAssignmentPanel />}
      {activeTab === 'owners' && <OwnerManagementPanel />}

      {activeTab === 'documents' && (
        <OwnerManagementPanel mode="documents" />
      )}
      {activeTab === 'rentals' && <RentalEnquiriesPanel />}
      {activeTab === 'fleet' && <RentalFleetPanel />}
      {activeTab === 'occasions' && <RentalOccasionsPanel />}
    </AdminLayout>
  );
}