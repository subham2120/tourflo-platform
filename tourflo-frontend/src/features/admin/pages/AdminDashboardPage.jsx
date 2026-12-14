import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Bus,
  Ticket,
  ClipboardList,
  Plus,
  Pencil,
  Trash2,
  Search,
  RefreshCw,
  X,
  AlertCircle,
  Menu,
  MapPin,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  IndianRupee,
  TrendingUp,
  Download,
  Calendar,
  CheckCircle2,
  XCircle,
  Clock,
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import apiClient from '../../../api/apiClient';

import AdminSidebar from '../components/AdminSidebar';
import RentalEnquiriesPanel from '../components/RentalEnquiriesPanel';
import RentalFleetPanel from '../components/RentalFleetPanel';
import RentalOccasionsPanel from '../components/RentalOccasionsPanel';
import DriverManagementPanel from '../components/DriverManagementPanel';
import BusManagementPanel from '../components/BusManagementPanel';
import BusAssignmentPanel from '../components/BusAssignmentPanel';
import OwnerManagementPanel from '../components/OwnerManagementPanel';

const PAGE_SIZE = 6;

const EMPTY_ROUTE = {
  busNumber: '',
  tourTitle: '',
  pickupCity: '',
  destinationCity: '',
  departureTime: '',
  duration: '',
  estimatedTravelMinutes: 60,
  coachType: 'Volvo 9600 AC Recliner',
  farePerSeat: 150,
  totalSeats: 32,
  boardingPointsText: '',
  sightseeingSpotsText: '',
};

const getLocalDateString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const formatINR = (amount) => {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
};

const getCorridorLabel = (r) => {
  const fromArea =
    r.boardingPoints && r.boardingPoints.length > 0
      ? r.boardingPoints[0]
      : (r.pickupCity || '').trim();
  const toArea = (r.destinationCity || '').trim();
  return `${fromArea} → ${toArea}`;
};

function PaginationBar({ currentPage, totalItems, pageSize, onPageChange }) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  if (totalItems === 0) return null;

  const start = (currentPage - 1) * pageSize + 1;
  const end = Math.min(totalItems, currentPage * pageSize);

  return (
    <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
      <span className="font-medium text-slate-500">
        Showing <strong className="text-[#0B1F3A]">{start}–{end}</strong> of{' '}
        <strong className="text-[#0B1F3A]">{totalItems}</strong> records
      </span>

      <div className="flex items-center gap-1.5 flex-wrap">
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white font-bold text-slate-700 disabled:opacity-40 hover:bg-slate-100 transition"
        >
          <ChevronLeft size={14} /> Prev
        </button>

        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
          <button
            key={page}
            type="button"
            onClick={() => onPageChange(page)}
            className={`w-8 h-8 rounded-lg font-extrabold transition ${
              page === currentPage
                ? 'bg-[#0B1F3A] text-amber-400 border border-[#0B1F3A]'
                : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
            }`}
          >
            {page}
          </button>
        ))}

        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white font-bold text-slate-700 disabled:opacity-40 hover:bg-slate-100 transition"
        >
          Next <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  const { adminUser, logoutAdmin } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Persist activeTab in URL (?tab=...) so page refresh keeps the user on the same tab
  const activeTab = searchParams.get('tab') || 'dashboard';
  const setActiveTab = useCallback(
    (tabId) => {
      setSearchParams({ tab: tabId }, { replace: true });
    },
    [setSearchParams]
  );

  const [overviewSection, setOverviewSection] = useState('occupancy'); // 'occupancy' | 'cities'

  const [summary, setSummary] = useState(null);
  const [routes, setRoutes] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [occupancyDate, setOccupancyDate] = useState(getLocalDateString);
  const [occupancyPage, setOccupancyPage] = useState(1);

  // Route Filters & Pagination
  const [selectedCityFilter, setSelectedCityFilter] = useState('ALL');
  const [selectedCorridorFilter, setSelectedCorridorFilter] = useState('ALL');
  const [routeSearch, setRouteSearch] = useState('');
  const [routesPage, setRoutesPage] = useState(1);

  // Route Modal State
  const [routeModalOpen, setRouteModalOpen] = useState(false);
  const [editingRouteId, setEditingRouteId] = useState(null);
  const [routeForm, setRouteForm] = useState(EMPTY_ROUTE);
  const [savingRoute, setSavingRoute] = useState(false);

  // Bookings Filters & Pagination
  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState('ALL');
  const [bookingsPage, setBookingsPage] = useState(1);
  const [cancellingBookingId, setCancellingBookingId] = useState(null);

  // Requests Filter & Pagination
  const [requestStatusFilter, setRequestStatusFilter] = useState('ALL');
  const [requestsPage, setRequestsPage] = useState(1);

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

  // Revenue & Occupancy Metrics
  const revenueStats = useMemo(() => {
    const today = getLocalDateString();
    const confirmed = bookings.filter((b) => b.status === 'CONFIRMED');
    const cancelled = bookings.filter((b) => b.status === 'CANCELLED');

    const getAmount = (b) =>
      Number(b.amountPaid ?? b.bookingAmount ?? b.tourRoute?.farePerSeat ?? 0);

    const totalRevenue = confirmed.reduce((sum, b) => sum + getAmount(b), 0);

    const todaysRevenue = confirmed
      .filter((b) => {
        const bookedDate = b.bookedAt ? String(b.bookedAt).slice(0, 10) : '';
        return b.travelDate === today || bookedDate === today;
      })
      .reduce((sum, b) => sum + getAmount(b), 0);

    const refundedAmount = cancelled.reduce((sum, b) => sum + getAmount(b), 0);

    const cityMap = new Map();
    for (const r of routes) {
      const city = (r.pickupCity || 'Other').trim();
      if (!cityMap.has(city)) {
        cityMap.set(city, { city, buses: 0, confirmedTickets: 0, revenue: 0 });
      }
      cityMap.get(city).buses += 1;
    }

    for (const b of confirmed) {
      const city = (b.tourRoute?.pickupCity || 'Other').trim();
      if (!cityMap.has(city)) {
        cityMap.set(city, { city, buses: 0, confirmedTickets: 0, revenue: 0 });
      }
      const entry = cityMap.get(city);
      entry.confirmedTickets += 1;
      entry.revenue += getAmount(b);
    }

    const cityBreakdown = Array.from(cityMap.values()).sort((a, b) => b.revenue - a.revenue);

    const busOccupancy = routes.map((route) => {
      const passengers = confirmed.filter(
        (b) => b.tourRoute?.id === route.id && b.travelDate === occupancyDate
      );
      const capacity = Number(route.totalSeats) || 32;
      const bookedCount = passengers.length;
      const percent = Math.min(100, Math.round((bookedCount / capacity) * 100));
      return { route, passengers, bookedCount, capacity, percent };
    });

    return {
      totalRevenue,
      todaysRevenue,
      refundedAmount,
      confirmedCount: confirmed.length,
      cancelledCount: cancelled.length,
      cityBreakdown,
      busOccupancy,
    };
  }, [bookings, routes, occupancyDate]);

  const paginatedOccupancy = useMemo(() => {
    const start = (occupancyPage - 1) * PAGE_SIZE;
    return revenueStats.busOccupancy.slice(start, start + PAGE_SIZE);
  }, [revenueStats.busOccupancy, occupancyPage]);

  const cityCounts = useMemo(() => {
    const map = {};
    for (const r of routes) {
      const city = (r.pickupCity || 'Other').trim();
      map[city] = (map[city] || 0) + 1;
    }
    return Object.entries(map).sort((a, b) => a[0].localeCompare(b[0]));
  }, [routes]);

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

  const handleSelectCity = (city, openRoutesTab = false) => {
    setSelectedCityFilter(city);
    setSelectedCorridorFilter('ALL');
    setRoutesPage(1);
    if (openRoutesTab) setActiveTab('routes');
  };

  const filteredRoutes = useMemo(() => {
    const q = routeSearch.trim().toLowerCase();
    return routes.filter((r) => {
      const city = (r.pickupCity || 'Other').trim();
      const corridor = getCorridorLabel(r);
      const matchesCity = selectedCityFilter === 'ALL' || city === selectedCityFilter;
      const matchesCorridor =
        selectedCorridorFilter === 'ALL' || corridor === selectedCorridorFilter;
      const matchesQuery =
        !q ||
        (r.busNumber || '').toLowerCase().includes(q) ||
        (r.tourTitle || '').toLowerCase().includes(q) ||
        (r.pickupCity || '').toLowerCase().includes(q) ||
        (r.destinationCity || '').toLowerCase().includes(q) ||
        (r.boardingPoints || []).some((bp) => bp.toLowerCase().includes(q));
      return matchesCity && matchesCorridor && matchesQuery;
    });
  }, [routes, selectedCityFilter, selectedCorridorFilter, routeSearch]);

  const paginatedRoutes = useMemo(() => {
    const start = (routesPage - 1) * PAGE_SIZE;
    return filteredRoutes.slice(start, start + PAGE_SIZE);
  }, [filteredRoutes, routesPage]);

  const filteredBookings = useMemo(() => {
    const q = bookingSearch.trim().toLowerCase();
    return bookings.filter((b) => {
      const matchesStatus = bookingStatusFilter === 'ALL' || b.status === bookingStatusFilter;
      const matchesQuery =
        !q ||
        String(b.id).includes(q) ||
        (b.passengerName || '').toLowerCase().includes(q) ||
        (b.passengerPhone || '').includes(q) ||
        (b.tourRoute?.tourTitle || '').toLowerCase().includes(q) ||
        (b.tourRoute?.busNumber || '').toLowerCase().includes(q) ||
        (b.seatNumber || '').toLowerCase().includes(q) ||
        (b.razorpayPaymentId || '').toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [bookings, bookingStatusFilter, bookingSearch]);

  const paginatedBookings = useMemo(() => {
    const start = (bookingsPage - 1) * PAGE_SIZE;
    return filteredBookings.slice(start, start + PAGE_SIZE);
  }, [filteredBookings, bookingsPage]);

  const filteredRequests = useMemo(() => {
    return requests.filter(
      (r) =>
        r.serviceType !== 'RENTALS' &&
        (requestStatusFilter === 'ALL' || r.status === requestStatusFilter)
    );
  }, [requests, requestStatusFilter]);

  const paginatedRequests = useMemo(() => {
    const start = (requestsPage - 1) * PAGE_SIZE;
    return filteredRequests.slice(start, start + PAGE_SIZE);
  }, [filteredRequests, requestsPage]);

  if (!localStorage.getItem('tourflo_admin_token')) {
    return <Navigate to="/admin/login" replace />;
  }

  // CSV Exports
  const downloadTripManifestCsv = (route, passengers) => {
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
        occupancyDate,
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
    link.setAttribute('download', `Manifest_${route.busNumber || route.id}_${occupancyDate}.csv`);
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
    const rows = filteredBookings.map((b) => [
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

  const switchTab = (tabId) => {
    setActiveTab(tabId);
    setSidebarOpen(false);
  };

  const openAddRoute = () => {
    setEditingRouteId(null);
    setRouteForm({
      ...EMPTY_ROUTE,
      pickupCity: selectedCityFilter !== 'ALL' ? selectedCityFilter : '',
    });
    setRouteModalOpen(true);
  };

  const openEditRoute = (r) => {
    setEditingRouteId(r.id);
    setRouteForm({
      busNumber: r.busNumber || '',
      tourTitle: r.tourTitle || '',
      pickupCity: r.pickupCity || '',
      destinationCity: r.destinationCity || '',
      departureTime: r.departureTime || '',
      duration: r.duration || '',
      estimatedTravelMinutes: r.estimatedTravelMinutes ?? 60,
      coachType: r.coachType || '',
      farePerSeat: r.farePerSeat ?? 150,
      totalSeats: r.totalSeats ?? 32,
      boardingPointsText: (r.boardingPoints || []).join(', '),
      sightseeingSpotsText: (r.sightseeingSpots || []).join(', '),
    });
    setRouteModalOpen(true);
  };

  const handleSaveRoute = async (e) => {
    e.preventDefault();
    setSavingRoute(true);
    const payload = {
      busNumber: routeForm.busNumber.trim().toUpperCase(),
      tourTitle: routeForm.tourTitle.trim(),
      pickupCity: routeForm.pickupCity.trim(),
      destinationCity: routeForm.destinationCity.trim(),
      departureTime: routeForm.departureTime.trim(),
      duration: routeForm.duration.trim(),
      estimatedTravelMinutes: Number(routeForm.estimatedTravelMinutes) || 60,
      coachType: routeForm.coachType.trim(),
      farePerSeat: Number(routeForm.farePerSeat),
      totalSeats: Number(routeForm.totalSeats),
      boardingPoints: routeForm.boardingPointsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      sightseeingSpots: routeForm.sightseeingSpotsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };

    try {
      if (editingRouteId) {
        await apiClient.put(`/admin/routes/${editingRouteId}`, payload);
      } else {
        await apiClient.post('/admin/routes', payload);
      }
      setRouteModalOpen(false);
      await loadAllAdminData();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not save route.');
    } finally {
      setSavingRoute(false);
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
    setCancellingBookingId(booking.id);
    try {
      await apiClient.put(`/tours/bookings/${booking.id}/cancel`);
      await loadAllAdminData();
    } catch (err) {
      alert(err.response?.data?.message || 'Could not cancel booking.');
    } finally {
      setCancellingBookingId(null);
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

  const TAB_INFO = {
    dashboard: {
      title: 'Dashboard & Revenue',
      subtitle: 'Track daily collections, bus seat occupancy, and city hubs at a glance.',
    },
    drivers: {
      title: 'Driver Management',
      subtitle: 'Manage driver profiles, contact details, licenses and availability.',
    },
    buses: {
      title: 'Bus Register',
      subtitle: 'Manage vehicle registration, bus models, seating capacity and fleet records.',
    },
    assignments: {
      title: 'Bus Assignments',
      subtitle: 'Manage driver and bus assignments across daily schedules.',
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

  const currentHeader = TAB_INFO[activeTab] || TAB_INFO.dashboard;

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col lg:flex-row">
      {/* Mobile Top Bar */}
      <header className="lg:hidden sticky top-0 z-30 bg-[#0B1F3A] text-white px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white"
          >
            <Menu size={20} />
          </button>
          <span className="text-lg font-extrabold tracking-tight">
            tour<span className="text-amber-400">flo</span>{' '}
            <span className="text-xs font-medium text-slate-300">Admin</span>
          </span>
        </div>

        <button
          onClick={handleLogout}
          className="text-xs font-bold bg-white/10 px-3 py-1.5 rounded-lg text-amber-300"
        >
          Logout
        </button>
      </header>

      {/* Sidebar */}
      <AdminSidebar
        activeTab={activeTab}
        onTabChange={switchTab}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        adminUser={adminUser}
        onLogout={handleLogout}
        badges={{
          routes: routes.length,
          bookings: bookings.length,
          requests: filteredRequests.length,
        }}
      />

      {/* Main Workspace */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-[#0B1F3A] tracking-tight">
                {currentHeader.title}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                {currentHeader.subtitle}
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              {activeTab === 'routes' && (
                <button
                  onClick={openAddRoute}
                  className="bg-amber-400 hover:bg-amber-300 text-[#0B1F3A] font-extrabold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 border border-amber-500 transition"
                >
                  <Plus size={15} />
                  <span>Add Bus Route</span>
                </button>
              )}
              <button
                onClick={loadAllAdminData}
                className="bg-white border border-slate-300 hover:border-[#0B1F3A] text-[#0B1F3A] font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 transition"
              >
                <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          {error && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-300 text-rose-700 text-xs font-semibold flex items-center gap-2">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          {/* ==================================================================
              TAB 1: DASHBOARD & REVENUE (No Outer Borders, Aligned Columns, Paginated)
             ================================================================== */}
          {activeTab === 'dashboard' && summary && (
            <div className="space-y-6">
              {/* 3 Equal-Height Vertical Columns WITHOUT Outer Borders */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
                {/* COLUMN 1: QUICK ACTIONS */}
                <div className="flex flex-col">
                  <div className="mb-3">
                    <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#0B1F3A]">
                      Quick Actions
                    </h2>
                    <p className="text-[11px] text-slate-500">Tap to open section</p>
                  </div>

                  <div className="flex-1 flex flex-col justify-between gap-2.5">
                    {[
                      {
                        label: 'Add / Edit Routes',
                        tab: 'routes',
                        icon: Bus,
                        count: `${routes.length} Active Buses`,
                        border: 'border-amber-400 hover:bg-amber-50/40',
                        iconBg: 'bg-amber-100 text-amber-800',
                      },
                      {
                        label: 'View Bookings',
                        tab: 'bookings',
                        icon: Ticket,
                        count: `${bookings.length} Total Tickets`,
                        border: 'border-emerald-400 hover:bg-emerald-50/40',
                        iconBg: 'bg-emerald-100 text-emerald-800',
                      },
                      {
                        label: 'Service Leads',
                        tab: 'requests',
                        icon: ClipboardList,
                        count: `${filteredRequests.length} Inquiries`,
                        border: 'border-sky-400 hover:bg-sky-50/40',
                        iconBg: 'bg-sky-100 text-sky-800',
                      },
                      {
                        label: 'Rental Fleet',
                        tab: 'fleet',
                        icon: MapPin,
                        count: 'Manage Vehicles',
                        border: 'border-indigo-400 hover:bg-indigo-50/40',
                        iconBg: 'bg-indigo-100 text-indigo-800',
                      },
                    ].map((q) => {
                      const Icon = q.icon;
                      return (
                        <button
                          key={q.tab}
                          type="button"
                          onClick={() => switchTab(q.tab)}
                          className={`w-full flex-1 bg-white border ${q.border} rounded-xl p-3.5 text-left flex items-center justify-between transition`}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${q.iconBg}`}>
                              <Icon size={17} />
                            </div>
                            <div>
                              <p className="text-xs sm:text-sm font-extrabold text-[#0B1F3A]">{q.label}</p>
                              <p className="text-[11px] font-medium text-slate-500">{q.count}</p>
                            </div>
                          </div>
                          <ArrowRight size={15} className="text-slate-400 shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* COLUMN 2: REVENUE SUMMARY */}
                <div className="flex flex-col">
                  <div className="mb-3">
                    <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#0B1F3A]">
                      Revenue Summary
                    </h2>
                    <p className="text-[11px] text-slate-500">Ticket collections &amp; refunds</p>
                  </div>

                  <div className="flex-1 flex flex-col justify-between gap-2.5">
                    {/* Total Confirmed Revenue */}
                   <div className="flex-1 bg-white p-4 rounded-xl border border-amber-400 flex flex-col justify-between">
  <div className="flex items-center justify-between">
    <span className="text-xs font-bold text-slate-600">Total Confirmed Revenue</span>
    <IndianRupee size={15} className="text-amber-600" />
  </div>
  <p className="text-2xl sm:text-3xl font-black text-[#0B1F3A] my-1">
    {formatINR(revenueStats.totalRevenue)}
  </p>
  <p className="text-[11px] text-amber-700 font-bold">
    From {revenueStats.confirmedCount} confirmed tickets
  </p>
</div>

                    {/* Today's Collection */}
                    <div className="flex-1 bg-white p-4 rounded-xl border border-emerald-400 flex flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-600">Today&apos;s Collection</span>
                        <TrendingUp size={15} className="text-emerald-600" />
                      </div>
                      <p className="text-2xl font-black text-[#0B1F3A] my-1">
                        {formatINR(revenueStats.todaysRevenue)}
                      </p>
                      <p className="text-[11px] text-emerald-700 font-bold">
                        Date: {getLocalDateString()}
                      </p>
                    </div>

                    {/* Cancelled / Refunded */}
                    <div className="flex-1 bg-white p-4 rounded-xl border border-rose-400 flex flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-600">Cancelled / Refunded</span>
                        <XCircle size={15} className="text-rose-500" />
                      </div>
                      <p className="text-2xl font-black text-[#0B1F3A] my-1">
                        {formatINR(revenueStats.refundedAmount)}
                      </p>
                      <p className="text-[11px] text-rose-600 font-bold">
                        {revenueStats.cancelledCount} cancelled bookings
                      </p>
                    </div>
                  </div>
                </div>

                {/* COLUMN 3: OPERATIONS STATUS */}
                <div className="flex flex-col">
                  <div className="mb-3">
                    <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#0B1F3A]">
                      Operations Status
                    </h2>
                    <p className="text-[11px] text-slate-500">Live fleet &amp; booking counts</p>
                  </div>

                  <div className="flex-1 flex flex-col justify-between gap-2.5">
                    {[
                      {
                        label: 'Active Buses',
                        sub: 'Running across cities',
                        value: summary.totalRoutes,
                        icon: Bus,
                        border: 'border-slate-300',
                        iconColor: 'text-[#0B1F3A]',
                      },
                      {
                        label: 'Confirmed Tickets',
                        sub: 'Paid & seat locked',
                        value: summary.confirmedBookings,
                        icon: CheckCircle2,
                        border: 'border-emerald-400',
                        iconColor: 'text-emerald-600',
                      },
                      {
                        label: 'Pending Payments',
                        sub: 'Awaiting checkout',
                        value: summary.pendingPayments,
                        icon: Clock,
                        border: 'border-amber-400',
                        iconColor: 'text-amber-600',
                      },
                      {
                        label: 'Total Inquiries',
                        sub: 'Corporate, Ads & Cabs',
                        value: summary.totalServiceRequests,
                        icon: ClipboardList,
                        border: 'border-sky-400',
                        iconColor: 'text-sky-600',
                      },
                    ].map((stat) => {
                      const Icon = stat.icon;
                      return (
                        <div
                          key={stat.label}
                          className={`flex-1 bg-white p-3.5 rounded-xl border ${stat.border} flex items-center justify-between`}
                        >
                          <div className="flex items-center gap-3">
                            <Icon size={18} className={`${stat.iconColor} shrink-0`} />
                            <div>
                              <p className="text-xs sm:text-sm font-extrabold text-[#0B1F3A]">{stat.label}</p>
                              <p className="text-[11px] text-slate-500">{stat.sub}</p>
                            </div>
                          </div>
                          <p className="text-xl font-black text-[#0B1F3A]">{stat.value}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 4. Daily Bus Seat Load (WITH PAGINATION) & City Revenue Panel */}
              <div className="bg-white rounded-2xl border border-slate-300 overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setOverviewSection('occupancy')}
                      className={`px-4 py-2 rounded-xl text-xs font-extrabold transition ${
                        overviewSection === 'occupancy'
                          ? 'bg-[#0B1F3A] text-amber-400 border border-[#0B1F3A]'
                          : 'bg-white border border-slate-300 text-slate-700 hover:border-amber-400'
                      }`}
                    >
                      1. Daily Bus Seat Load &amp; Manifests
                    </button>
                    <button
                      type="button"
                      onClick={() => setOverviewSection('cities')}
                      className={`px-4 py-2 rounded-xl text-xs font-extrabold transition ${
                        overviewSection === 'cities'
                          ? 'bg-[#0B1F3A] text-amber-400 border border-[#0B1F3A]'
                          : 'bg-white border border-slate-300 text-slate-700 hover:border-amber-400'
                      }`}
                    >
                      2. City-Wise Revenue &amp; Corridors
                    </button>
                  </div>

                  {overviewSection === 'occupancy' ? (
                    <div className="flex items-center gap-2 bg-white px-3.5 py-1.5 rounded-xl border border-amber-400">
                      <Calendar size={14} className="text-amber-600" />
                      <input
                        type="date"
                        value={occupancyDate}
                        onChange={(e) => {
                          setOccupancyDate(e.target.value);
                          setOccupancyPage(1);
                        }}
                        className="text-xs font-extrabold text-[#0B1F3A] bg-transparent focus:outline-none"
                      />
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={downloadBookingsRevenueCsv}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold transition"
                    >
                      <Download size={13} /> Export Revenue CSV
                    </button>
                  )}
                </div>

                {/* VIEW A: Paginated Daily Bus Occupancy Cards */}
                {overviewSection === 'occupancy' && (
                  <>
                    <div className="p-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {paginatedOccupancy.length === 0 ? (
                        <p className="col-span-full text-center text-xs text-slate-500 py-6">
                          No active bus routes found. Add a route in Manage Routes.
                        </p>
                      ) : (
                        paginatedOccupancy.map(
                          ({ route, passengers, bookedCount, capacity, percent }) => {
                            const cardBorder =
                              percent >= 75
                                ? 'border-emerald-400 bg-emerald-50/15'
                                : percent > 0
                                  ? 'border-amber-400 bg-amber-50/15'
                                  : 'border-slate-300 bg-white';

                            return (
                              <div
                                key={route.id}
                                className={`p-4 rounded-xl border ${cardBorder} flex flex-col justify-between gap-3`}
                              >
                                <div>
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-[11px] font-extrabold bg-[#0B1F3A] text-amber-400 px-2.5 py-0.5 rounded-md">
                                      {route.busNumber || `TF-${String(route.id).padStart(3, '0')}`}
                                    </span>
                                    <span className="text-[11px] font-bold text-slate-600">
                                      {route.pickupCity} · {route.departureTime}
                                    </span>
                                  </div>
                                  <p className="text-xs font-extrabold text-[#0B1F3A] mt-2">
                                    {route.tourTitle}
                                  </p>
                                </div>

                                <div className="space-y-2">
                                  <div className="flex justify-between text-[11px] font-bold">
                                    <span className="text-slate-600">
                                      {bookedCount} / {capacity} Seats
                                    </span>
                                    <span
                                      className={
                                        percent >= 75
                                          ? 'text-emerald-700'
                                          : percent > 0
                                            ? 'text-amber-700'
                                            : 'text-slate-500'
                                      }
                                    >
                                      {percent}% Full
                                    </span>
                                  </div>
                                  <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden">
                                    <div
                                      className={`h-full rounded-full ${
                                        percent >= 75
                                          ? 'bg-emerald-500'
                                          : percent > 0
                                            ? 'bg-amber-400'
                                            : 'bg-slate-300'
                                      }`}
                                      style={{ width: `${percent}%` }}
                                    />
                                  </div>

                                  <button
                                    type="button"
                                    disabled={passengers.length === 0}
                                    onClick={() => downloadTripManifestCsv(route, passengers)}
                                    className="w-full mt-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-slate-50 border border-slate-300 hover:border-[#0B1F3A] disabled:opacity-45 text-[11px] font-extrabold text-[#0B1F3A] transition"
                                  >
                                    <Download size={12} />
                                    <span>Download Passenger List ({passengers.length})</span>
                                  </button>
                                </div>
                              </div>
                            );
                          }
                        )
                      )}
                    </div>

                    <PaginationBar
                      currentPage={occupancyPage}
                      totalItems={revenueStats.busOccupancy.length}
                      pageSize={PAGE_SIZE}
                      onPageChange={setOccupancyPage}
                    />
                  </>
                )}

                {/* VIEW B: City-Wise Revenue & Corridor Explorer */}
                {overviewSection === 'cities' && (
                  <div className="p-5 space-y-5">
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                      {revenueStats.cityBreakdown.map((item) => {
                        const active = selectedCityFilter === item.city;
                        return (
                          <button
                            key={item.city}
                            type="button"
                            onClick={() => handleSelectCity(item.city, false)}
                            className={`p-4 rounded-xl border text-left transition ${
                              active
                                ? 'bg-[#0B1F3A] text-white border-amber-400'
                                : 'bg-[#F8FAFC] hover:bg-white border-slate-300 hover:border-amber-400 text-[#0B1F3A]'
                            }`}
                          >
                            <div className="flex items-center justify-between text-xs font-extrabold">
                              <span>{item.city}</span>
                              <span className={active ? 'text-amber-400' : 'text-emerald-700'}>
                                {formatINR(item.revenue)}
                              </span>
                            </div>
                            <p className={`text-[11px] mt-1.5 ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                              {item.buses} AC Buses · {item.confirmedTickets} Tickets
                            </p>
                          </button>
                        );
                      })}
                    </div>

                    {selectedCityFilter !== 'ALL' && cityCorridors.length > 0 && (
                      <div className="pt-4 border-t border-slate-200 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-extrabold text-[#0B1F3A]">
                            Corridors in {selectedCityFilter} (Click to manage)
                          </span>
                          <button
                            type="button"
                            onClick={() => setActiveTab('routes')}
                            className="text-xs font-bold text-amber-600 hover:underline inline-flex items-center gap-1"
                          >
                            Open {selectedCityFilter} Routes <ArrowRight size={12} />
                          </button>
                        </div>

                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                          {cityCorridors.map(([corridor, busCount]) => (
                            <button
                              key={corridor}
                              type="button"
                              onClick={() => {
                                setSelectedCorridorFilter(corridor);
                                setRoutesPage(1);
                                setActiveTab('routes');
                              }}
                              className="p-3 rounded-xl bg-amber-50/70 hover:bg-amber-100 border border-amber-300 flex items-center justify-between gap-2 text-left transition"
                            >
                              <span className="text-xs font-bold text-[#0B1F3A] truncate">
                                {corridor}
                              </span>
                              <span className="shrink-0 px-2 py-0.5 rounded-md bg-[#0B1F3A] text-amber-400 text-[10px] font-extrabold">
                                {busCount} Bus
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ==================================================================
              TAB 2: MANAGE ROUTES
             ================================================================== */}
          {activeTab === 'routes' && (
            <div className="space-y-4">
              <div className="bg-white p-4 rounded-2xl border border-slate-300 space-y-3.5">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleSelectCity('ALL', false)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border transition ${
                        selectedCityFilter === 'ALL'
                          ? 'bg-[#0B1F3A] text-amber-400 border-[#0B1F3A]'
                          : 'bg-slate-50 text-slate-700 border-slate-300 hover:border-amber-400'
                      }`}
                    >
                      All Cities ({routes.length})
                    </button>

                    {cityCounts.map(([city, count]) => (
                      <button
                        key={city}
                        type="button"
                        onClick={() => handleSelectCity(city, false)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border transition ${
                          selectedCityFilter === city
                            ? 'bg-[#0B1F3A] text-amber-400 border-[#0B1F3A]'
                            : 'bg-slate-50 text-slate-700 border-slate-300 hover:border-amber-400'
                        }`}
                      >
                        {city} ({count})
                      </button>
                    ))}
                  </div>

                  <div className="relative md:w-72">
                    <Search
                      size={14}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="text"
                      placeholder="Search bus no, stop, route..."
                      value={routeSearch}
                      onChange={(e) => {
                        setRouteSearch(e.target.value);
                        setRoutesPage(1);
                      }}
                      className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs focus:bg-white focus:border-amber-400 focus:outline-none"
                    />
                  </div>
                </div>

                {selectedCityFilter !== 'ALL' && cityCorridors.length > 0 && (
                  <div className="pt-3 border-t border-slate-200 flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCorridorFilter('ALL');
                        setRoutesPage(1);
                      }}
                      className={`px-3 py-1 rounded-lg text-xs font-bold border transition ${
                        selectedCorridorFilter === 'ALL'
                          ? 'bg-amber-400 text-[#0B1F3A] border-amber-500'
                          : 'bg-slate-50 text-slate-700 border-slate-300 hover:border-amber-400'
                      }`}
                    >
                      All {selectedCityFilter} Corridors
                    </button>

                    {cityCorridors.map(([corridor, count]) => (
                      <button
                        key={corridor}
                        type="button"
                        onClick={() => {
                          setSelectedCorridorFilter(corridor);
                          setRoutesPage(1);
                        }}
                        className={`px-3 py-1 rounded-lg text-xs font-bold border transition ${
                          selectedCorridorFilter === corridor
                            ? 'bg-amber-400 text-[#0B1F3A] border-amber-500'
                            : 'bg-slate-50 text-slate-700 border-slate-300 hover:border-amber-400'
                        }`}
                      >
                        {corridor} ({count})
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-white rounded-2xl border border-slate-300 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-100 border-b border-slate-200 text-slate-600 uppercase text-[11px]">
                        <th className="py-3 px-4">Bus No.</th>
                        <th className="py-3 px-4">City</th>
                        <th className="py-3 px-4">Route &amp; Corridor</th>
                        <th className="py-3 px-4">Time</th>
                        <th className="py-3 px-4">Coach</th>
                        <th className="py-3 px-4">Fare</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/70">
                      {paginatedRoutes.length === 0 ? (
                        <tr>
                          <td colSpan="7" className="py-10 text-center text-slate-500 font-medium">
                            No routes match your current filter.
                          </td>
                        </tr>
                      ) : (
                        paginatedRoutes.map((r) => (
                          <tr key={r.id} className="hover:bg-amber-50/30 transition">
                            <td className="py-3 px-4 font-extrabold text-[#0B1F3A] whitespace-nowrap">
                              <span className="px-2.5 py-1 rounded-md bg-[#0B1F3A] text-amber-400">
                                {r.busNumber || `TF-${String(r.id).padStart(3, '0')}`}
                              </span>
                            </td>
                            <td className="py-3 px-4 font-bold text-slate-700 whitespace-nowrap">
                              {r.pickupCity}
                            </td>
                            <td className="py-3 px-4">
                              <div className="font-extrabold text-[#0B1F3A]">
                                {getCorridorLabel(r)}
                              </div>
                              <div className="text-[11px] text-slate-500 truncate max-w-xs">
                                {r.tourTitle}
                              </div>
                            </td>
                            <td className="py-3 px-4 font-semibold whitespace-nowrap">
                              {r.departureTime}
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap text-slate-600">
                              {r.coachType} ({r.totalSeats} seats)
                            </td>
                            <td className="py-3 px-4 font-extrabold text-emerald-700 whitespace-nowrap">
                              ₹{r.farePerSeat}
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                              <button
                                onClick={() => openEditRoute(r)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-50 border border-amber-300 hover:bg-amber-100 text-[#0B1F3A] font-bold transition"
                              >
                                <Pencil size={12} /> Edit
                              </button>
                              <button
                                onClick={() => handleDeleteRoute(r)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 border border-rose-300 hover:bg-rose-100 text-rose-700 font-bold transition"
                              >
                                <Trash2 size={12} /> Delete
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                <PaginationBar
                  currentPage={routesPage}
                  totalItems={filteredRoutes.length}
                  pageSize={PAGE_SIZE}
                  onPageChange={setRoutesPage}
                />
              </div>
            </div>
          )}

          {/* FLEET OPERATIONS PANELS */}
          {activeTab === 'drivers' && <DriverManagementPanel />}
          {activeTab === 'buses' && <BusManagementPanel />}
          {activeTab === 'assignments' && <BusAssignmentPanel />}
          {activeTab === 'owners' && <OwnerManagementPanel />}

          {/* ==================================================================
              TAB 3: BOOKINGS & PAYMENTS
             ================================================================== */}
          {activeTab === 'bookings' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search
                    size={14}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="text"
                    placeholder="Search ID, passenger, phone, bus no, seat, or Payment ID..."
                    value={bookingSearch}
                    onChange={(e) => {
                      setBookingSearch(e.target.value);
                      setBookingsPage(1);
                    }}
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-white border border-slate-300 text-xs focus:border-amber-400 focus:outline-none"
                  />
                </div>
                <select
                  value={bookingStatusFilter}
                  onChange={(e) => {
                    setBookingStatusFilter(e.target.value);
                    setBookingsPage(1);
                  }}
                  className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs font-bold"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="CONFIRMED">CONFIRMED</option>
                  <option value="PENDING_PAYMENT">PENDING_PAYMENT</option>
                  <option value="PAYMENT_FAILED">PAYMENT_FAILED</option>
                  <option value="CANCELLED">CANCELLED</option>
                </select>
                <button
                  type="button"
                  onClick={downloadBookingsRevenueCsv}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0B1F3A] hover:bg-slate-800 text-white text-xs font-bold transition"
                >
                  <Download size={14} /> Export CSV
                </button>
              </div>

              <div className="bg-white rounded-2xl border border-slate-300 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-100 border-b border-slate-200 text-slate-600 uppercase text-[11px]">
                        <th className="py-3 px-3">ID</th>
                        <th className="py-3 px-3">Passenger</th>
                        <th className="py-3 px-3">Bus &amp; Route</th>
                        <th className="py-3 px-3">Seat</th>
                        <th className="py-3 px-3">Date</th>
                        <th className="py-3 px-3">Amount &amp; Payment ID</th>
                        <th className="py-3 px-3">Status</th>
                        <th className="py-3 px-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/70">
                      {paginatedBookings.map((b) => (
                        <tr key={b.id} className="hover:bg-slate-50 transition">
                          <td className="py-3 px-3 font-extrabold text-[#0B1F3A]">#{b.id}</td>
                          <td className="py-3 px-3">
                            <div className="font-bold text-[#0B1F3A]">{b.passengerName}</div>
                            <div className="text-slate-500">{b.passengerPhone}</div>
                          </td>
                          <td className="py-3 px-3">
                            <div className="font-semibold">
                              {b.tourRoute?.tourTitle || 'Deleted Route'}
                            </div>
                            {b.tourRoute?.busNumber && (
                              <div className="text-[11px] font-bold text-amber-700">
                                {b.tourRoute.busNumber}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-3 font-extrabold">{b.seatNumber}</td>
                          <td className="py-3 px-3 whitespace-nowrap">{b.travelDate}</td>
                          <td className="py-3 px-3">
                            <div className="font-extrabold text-emerald-700">
                              ₹{b.amountPaid ?? b.bookingAmount ?? 0}
                            </div>
                            <div className="text-[10px] font-mono text-slate-400">
                              {b.razorpayPaymentId || b.paymentStatus || '—'}
                            </div>
                          </td>
                          <td className="py-3 px-3">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${
                                b.status === 'CONFIRMED'
                                  ? 'bg-emerald-50 text-emerald-800 border-emerald-400'
                                  : b.status === 'CANCELLED' || b.status === 'PAYMENT_FAILED'
                                    ? 'bg-rose-50 text-rose-700 border-rose-400'
                                    : 'bg-amber-50 text-amber-800 border-amber-400'
                              }`}
                            >
                              {b.status === 'CONFIRMED' && <CheckCircle2 size={10} />}
                              {b.status}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right whitespace-nowrap">
                            {b.status === 'CONFIRMED' ? (
                              <button
                                type="button"
                                disabled={cancellingBookingId === b.id}
                                onClick={() => handleCancelBooking(b)}
                                className="px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-300 hover:bg-rose-100 text-rose-700 font-bold text-[11px] disabled:opacity-50 transition"
                              >
                                {cancellingBookingId === b.id ? 'Cancelling...' : 'Cancel'}
                              </button>
                            ) : (
                              <span className="text-slate-400">—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <PaginationBar
                  currentPage={bookingsPage}
                  totalItems={filteredBookings.length}
                  pageSize={PAGE_SIZE}
                  onPageChange={setBookingsPage}
                />
              </div>
            </div>
          )}

          {/* ==================================================================
              TAB 4: SERVICE REQUESTS
             ================================================================== */}
          {activeTab === 'requests' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <select
                  value={requestStatusFilter}
                  onChange={(e) => {
                    setRequestStatusFilter(e.target.value);
                    setRequestsPage(1);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs font-bold"
                >
                  <option value="ALL">All Inquiry Statuses</option>
                  <option value="SUBMITTED">SUBMITTED</option>
                  <option value="CONTACTED">CONTACTED</option>
                  <option value="CLOSED">CLOSED</option>
                </select>
              </div>

              <div className="bg-white rounded-2xl border border-slate-300 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-100 border-b border-slate-200 text-slate-600 uppercase text-[11px]">
                        <th className="py-3 px-4">Customer</th>
                        <th className="py-3 px-4">Contact</th>
                        <th className="py-3 px-4">Service Type</th>
                        <th className="py-3 px-4">City</th>
                        <th className="py-3 px-4">Details</th>
                        <th className="py-3 px-4">Submitted</th>
                        <th className="py-3 px-4">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/70">
                      {paginatedRequests.map((req) => (
                        <tr key={req.id} className="hover:bg-slate-50 transition">
                          <td className="py-3 px-4 font-bold text-[#0B1F3A]">
                            {req.customerName}
                          </td>
                          <td className="py-3 px-4">{req.phoneOrEmail}</td>
                          <td className="py-3 px-4">
                            <span className="px-2.5 py-0.5 rounded-md bg-amber-50 border border-amber-400 font-extrabold text-amber-800 text-[11px]">
                              {req.serviceType}
                            </span>
                          </td>
                          <td className="py-3 px-4">{req.city}</td>
                          <td className="py-3 px-4 max-w-xs">{req.details}</td>
                          <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                            {req.createdAt
                              ? String(req.createdAt).replace('T', ' ').slice(0, 16)
                              : '-'}
                          </td>
                          <td className="py-3 px-4">
                            <select
                              value={req.status || 'SUBMITTED'}
                              onChange={(e) => handleStatusChange(req.id, e.target.value)}
                              className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-bold text-xs"
                            >
                              <option value="SUBMITTED">SUBMITTED</option>
                              <option value="CONTACTED">CONTACTED</option>
                              <option value="CLOSED">CLOSED</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <PaginationBar
                  currentPage={requestsPage}
                  totalItems={filteredRequests.length}
                  pageSize={PAGE_SIZE}
                  onPageChange={setRequestsPage}
                />
              </div>
            </div>
          )}

          {/* ==================================================================
              TAB 5, 6 & 7: RENTAL PANELS
             ================================================================== */}
          {activeTab === 'rentals' && <RentalEnquiriesPanel />}
          {activeTab === 'fleet' && <RentalFleetPanel />}
          {activeTab === 'occasions' && <RentalOccasionsPanel />}
        </div>
      </main>

      {/* ADD / EDIT ROUTE MODAL */}
      {routeModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setRouteModalOpen(false);
          }}
        >
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl border border-slate-300">
            <div className="flex items-center justify-between border-b pb-3.5 mb-4">
              <h2 className="text-lg font-extrabold text-[#0B1F3A]">
                {editingRouteId ? `Edit Bus Route #${editingRouteId}` : 'Add New AC Bus & Route'}
              </h2>
              <button
                onClick={() => setRouteModalOpen(false)}
                className="p-1.5 rounded-full bg-slate-100 hover:bg-slate-200"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveRoute} className="space-y-3.5 text-xs">
              <div className="grid sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Bus Reg. No.</label>
                  <input
                    type="text"
                    placeholder="MH-01-TF-409"
                    value={routeForm.busNumber}
                    onChange={(e) => setRouteForm({ ...routeForm, busNumber: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm uppercase font-bold"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-600 block mb-1">Route Title</label>
                  <input
                    type="text"
                    required
                    placeholder="Borivali West → BKC Express"
                    value={routeForm.tourTitle}
                    onChange={(e) => setRouteForm({ ...routeForm, tourTitle: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-600 block mb-1">City Hub</label>
                  <input
                    type="text"
                    required
                    placeholder="Mumbai / Hyderabad / Delhi NCR / Kolkata"
                    value={routeForm.pickupCity}
                    onChange={(e) => setRouteForm({ ...routeForm, pickupCity: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Destination Area</label>
                  <input
                    type="text"
                    required
                    placeholder="BKC / HITEC City / Sector V"
                    value={routeForm.destinationCity}
                    onChange={(e) => setRouteForm({ ...routeForm, destinationCity: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Departure Time</label>
                  <input
                    type="text"
                    required
                    placeholder="08:15 AM"
                    value={routeForm.departureTime}
                    onChange={(e) => setRouteForm({ ...routeForm, departureTime: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Fare Per Seat (₹)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={routeForm.farePerSeat}
                    onChange={(e) => setRouteForm({ ...routeForm, farePerSeat: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Total Seats (Max 32)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    max="32"
                    value={routeForm.totalSeats}
                    onChange={(e) => setRouteForm({ ...routeForm, totalSeats: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Coach Type</label>
                  <input
                    type="text"
                    required
                    placeholder="Volvo 9600 AC Recliner"
                    value={routeForm.coachType}
                    onChange={(e) => setRouteForm({ ...routeForm, coachType: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Duration</label>
                  <input
                    type="text"
                    placeholder="1 hr 15 mins"
                    value={routeForm.duration}
                    onChange={(e) => setRouteForm({ ...routeForm, duration: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-600 block mb-1">
                  Boarding Stops (Comma-separated, first stop = starting area)
                </label>
                <input
                  type="text"
                  placeholder="Borivali Station West, Kandivali, Malad, Andheri"
                  value={routeForm.boardingPointsText}
                  onChange={(e) => setRouteForm({ ...routeForm, boardingPointsText: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="font-bold text-slate-600 block mb-1">
                  Key Landmarks (Comma-separated)
                </label>
                <input
                  type="text"
                  placeholder="Western Express Highway, Bandra Kurla Complex"
                  value={routeForm.sightseeingSpotsText}
                  onChange={(e) => setRouteForm({ ...routeForm, sightseeingSpotsText: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setRouteModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingRoute}
                  className="px-5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#0B1F3A] font-extrabold border border-amber-500"
                >
                  {savingRoute ? 'Saving...' : editingRouteId ? 'Update Route' : 'Create Route'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}