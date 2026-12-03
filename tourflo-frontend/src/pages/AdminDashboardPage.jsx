import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Bus,
  Ticket,
  ClipboardList,
  LogOut,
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
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import apiClient from '../api/apiClient';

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

// Helper: Extract clean "Kahan se -> Kahan tak" corridor label for a route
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
    <div className="px-4 py-3.5 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
      <span className="font-semibold text-slate-600">
        Showing <strong className="text-slate-900">{start}–{end}</strong> of{' '}
        <strong className="text-slate-900">{totalItems}</strong>
      </span>

      <div className="flex items-center gap-1.5 flex-wrap">
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white font-bold text-slate-700 disabled:opacity-40 hover:bg-slate-100"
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
                ? 'bg-[#0B1F3A] text-amber-400'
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
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white font-bold text-slate-700 disabled:opacity-40 hover:bg-slate-100"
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

  // Mobile 3-line sidebar state
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [activeTab, setActiveTab] = useState('dashboard'); // dashboard | routes | bookings | requests
  const [summary, setSummary] = useState(null);
  const [routes, setRoutes] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // 2-Step Cascading Filter: Step 1 (City) -> Step 2 (Area Corridor: Kahan se -> Kahan tak)
  const [selectedCityFilter, setSelectedCityFilter] = useState('ALL');
  const [selectedCorridorFilter, setSelectedCorridorFilter] = useState('ALL');
  const [routeSearch, setRouteSearch] = useState('');
  const [routesPage, setRoutesPage] = useState(1);

  // Route Add/Edit Modal State
  const [routeModalOpen, setRouteModalOpen] = useState(false);
  const [editingRouteId, setEditingRouteId] = useState(null);
  const [routeForm, setRouteForm] = useState(EMPTY_ROUTE);
  const [savingRoute, setSavingRoute] = useState(false);

  // Booking Filters & Pagination
  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState('ALL');
  const [bookingsPage, setBookingsPage] = useState(1);

  // Service Request Filter & Pagination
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

  // Step 1: City-wise bus counts
  const cityCounts = useMemo(() => {
    const map = {};
    for (const r of routes) {
      const city = (r.pickupCity || 'Other').trim();
      map[city] = (map[city] || 0) + 1;
    }
    return Object.entries(map).sort((a, b) => a[0].localeCompare(b[0]));
  }, [routes]);

  // Step 2: Area-to-Area Corridors inside the selected City ("Kahan se -> Kahan tak")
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

  // Helper to select a city and reset corridor + pagination
  const handleSelectCity = (city, openRoutesTab = false) => {
    setSelectedCityFilter(city);
    setSelectedCorridorFilter('ALL');
    setRoutesPage(1);
    if (openRoutesTab) setActiveTab('routes');
  };

  // Filtered & Paginated Routes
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

  // Filtered & Paginated Bookings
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
        (b.seatNumber || '').toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [bookings, bookingStatusFilter, bookingSearch]);

  const paginatedBookings = useMemo(() => {
    const start = (bookingsPage - 1) * PAGE_SIZE;
    return filteredBookings.slice(start, start + PAGE_SIZE);
  }, [filteredBookings, bookingsPage]);

  // Filtered & Paginated Service Requests
  const filteredRequests = useMemo(() => {
    return requests.filter(
      (r) => requestStatusFilter === 'ALL' || r.status === requestStatusFilter
    );
  }, [requests, requestStatusFilter]);

  const paginatedRequests = useMemo(() => {
    const start = (requestsPage - 1) * PAGE_SIZE;
    return filteredRequests.slice(start, start + PAGE_SIZE);
  }, [filteredRequests, requestsPage]);

  if (!localStorage.getItem('tourflo_admin_token')) {
    return <Navigate to="/admin/login" replace />;
  }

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

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'routes', label: 'Manage Routes', icon: Bus },
    { id: 'bookings', label: 'Bookings', icon: Ticket },
    { id: 'requests', label: 'Service Requests', icon: ClipboardList },
  ];

  const SidebarContent = () => (
    <div className="flex flex-col justify-between h-full">
      <div>
        <div className="p-6 border-b border-white/10 flex items-center justify-between">
          <div>
            <div className="text-2xl font-extrabold tracking-tight text-white">
              tour<span className="text-amber-400">flo</span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Fleet & Operations Admin</p>
            {adminUser?.email && (
              <p className="text-[11px] text-amber-300 mt-1 truncate max-w-[180px]">
                {adminUser.email}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-2 rounded-lg bg-white/10 text-white"
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="p-4 flex flex-col gap-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => switchTab(item.id)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition text-left ${
                  active
                    ? 'bg-amber-400 text-slate-950'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon size={16} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-white/10">
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-rose-500/20 text-slate-200 hover:text-rose-200 text-xs font-bold transition"
        >
          <LogOut size={15} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8F8F6] flex flex-col lg:flex-row">
      {/* Mobile Top Bar with 3-Line Hamburger Button */}
      <header className="lg:hidden sticky top-0 z-30 bg-[#0B1F3A] text-white px-4 h-14 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation menu"
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white"
          >
            <Menu size={20} />
          </button>
          <span className="text-lg font-extrabold tracking-tight">
            tour<span className="text-amber-400">flo</span>{' '}
            <span className="text-xs font-semibold text-slate-300">Admin</span>
          </span>
        </div>

        <button
          onClick={handleLogout}
          className="text-xs font-bold bg-white/10 px-3 py-1.5 rounded-lg text-amber-300"
        >
          Logout
        </button>
      </header>

      {/* Mobile Slide-Over Sidebar Drawer */}
      {sidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSidebarOpen(false);
          }}
        >
          <aside className="w-64 bg-[#0B1F3A] text-white h-full shadow-2xl">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block lg:w-64 bg-[#0B1F3A] text-white shrink-0">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-6 lg:p-10 overflow-x-hidden">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#0B1F3A]">
                {activeTab === 'dashboard'
                  ? 'Operations Overview'
                  : activeTab === 'routes'
                    ? 'City & Area Corridor Fleet'
                    : activeTab === 'bookings'
                      ? 'Passenger Seat Bookings'
                      : 'Service & Rental Inquiries'}
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Select City → Choose Area Corridor (Kahan se Kahan tak)
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              {activeTab === 'routes' && (
                <button
                  onClick={openAddRoute}
                  className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5"
                >
                  <Plus size={15} />
                  <span>Add Bus / Route</span>
                </button>
              )}
              <button
                onClick={loadAllAdminData}
                className="bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold px-3.5 py-2.5 rounded-xl text-xs flex items-center gap-1.5"
              >
                <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          {error && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          {/* TAB 1: DASHBOARD STATISTICS + CITY -> AREA EXPLORER */}
          {activeTab === 'dashboard' && summary && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                {[
                  { label: 'Total Buses / Routes', value: summary.totalRoutes, accent: 'border-l-4 border-l-[#0B1F3A]' },
                  { label: 'Total Bookings', value: summary.totalBookings, accent: 'border-l-4 border-l-amber-400' },
                  { label: 'Confirmed Bookings', value: summary.confirmedBookings, accent: 'border-l-4 border-l-emerald-500' },
                  { label: 'Pending Payments', value: summary.pendingPayments, accent: 'border-l-4 border-l-orange-400' },
                  { label: 'Cancelled Bookings', value: summary.cancelledBookings, accent: 'border-l-4 border-l-rose-500' },
                  { label: 'Total Service Inquiries', value: summary.totalServiceRequests, accent: 'border-l-4 border-l-sky-500' },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className={`bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 ${stat.accent}`}
                  >
                    <p className="text-xs font-bold text-slate-500">{stat.label}</p>
                    <p className="text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] mt-2">{stat.value}</p>
                  </div>
                ))}
              </div>

              {/* Interactive Step 1 (City) -> Step 2 (Area Corridor) Card on Dashboard */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-extrabold text-[#0B1F3A]">
                      Fleet Explorer: City & Area Routes (Kahan se Kahan tak)
                    </h2>
                    <p className="text-xs text-slate-500">
                      1. Select a city to see total buses · 2. Pick an area corridor to view assigned buses
                    </p>
                  </div>
                  <button
                    onClick={() => handleSelectCity('ALL', true)}
                    className="text-xs font-bold text-[#0B1F3A] underline"
                  >
                    Open Full Route Table ({routes.length}) →
                  </button>
                </div>

                {/* Step 1: City Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
                  {cityCounts.map(([city, count]) => {
                    const active = selectedCityFilter === city;
                    return (
                      <button
                        key={city}
                        type="button"
                        onClick={() => handleSelectCity(city, false)}
                        className={`p-4 rounded-2xl border text-left transition ${
                          active
                            ? 'bg-[#0B1F3A] text-white border-[#0B1F3A] shadow-md'
                            : 'bg-[#F8F8F6] hover:bg-amber-50 border-slate-200 hover:border-amber-400 text-[#0B1F3A]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="inline-flex items-center gap-1 text-xs font-extrabold">
                            <MapPin size={13} className="text-amber-500" /> {city}
                          </span>
                          <Bus size={14} className={active ? 'text-amber-400' : 'text-slate-400'} />
                        </div>
                        <p className="text-2xl font-extrabold mt-2">{count}</p>
                        <p className={`text-[11px] font-semibold ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                          {count === 1 ? 'AC Bus Active' : 'AC Buses Active'}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {/* Step 2: Area Corridors inside Selected City */}
                {selectedCityFilter !== 'ALL' && (
                  <div className="pt-4 border-t border-slate-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-amber-700">
                        {selectedCityFilter} — Area Corridors (Kahan se Kahan tak)
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveTab('routes')}
                        className="text-xs font-extrabold text-[#0B1F3A] inline-flex items-center gap-1 hover:underline"
                      >
                        <span>Manage {selectedCityFilter} Buses</span>
                        <ArrowRight size={13} />
                      </button>
                    </div>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {cityCorridors.map(([corridor, busCount]) => (
                        <button
                          key={corridor}
                          type="button"
                          onClick={() => {
                            setSelectedCorridorFilter(corridor);
                            setRoutesPage(1);
                            setActiveTab('routes');
                          }}
                          className="p-3.5 rounded-xl bg-amber-50/70 hover:bg-amber-100 border border-amber-200 flex items-center justify-between gap-2 text-left transition"
                        >
                          <span className="text-xs font-extrabold text-[#0B1F3A] truncate">
                            {corridor}
                          </span>
                          <span className="shrink-0 px-2.5 py-0.5 rounded-full bg-[#0B1F3A] text-amber-400 text-[11px] font-extrabold">
                            {busCount} {busCount === 1 ? 'Bus' : 'Buses'}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: 2-STEP CITY -> AREA CORRIDOR MANAGE ROUTES WITH PAGINATION */}
          {activeTab === 'routes' && (
            <div className="space-y-4">
              {/* Step 1: City Selection Bar + Search */}
              <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-3.5">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 block mb-2">
                      Step 1 · Select City
                    </span>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => handleSelectCity('ALL', false)}
                        className={`px-3.5 py-2 rounded-full text-xs font-extrabold transition ${
                          selectedCityFilter === 'ALL'
                            ? 'bg-[#0B1F3A] text-amber-400'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        All Cities ({routes.length})
                      </button>

                      {cityCounts.map(([city, count]) => (
                        <button
                          key={city}
                          type="button"
                          onClick={() => handleSelectCity(city, false)}
                          className={`px-3.5 py-2 rounded-full text-xs font-extrabold transition ${
                            selectedCityFilter === city
                              ? 'bg-[#0B1F3A] text-amber-400'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {city} ({count})
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="relative md:w-72 self-end">
                    <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search bus no, stop, corridor..."
                      value={routeSearch}
                      onChange={(e) => {
                        setRouteSearch(e.target.value);
                        setRoutesPage(1);
                      }}
                      className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs"
                    />
                  </div>
                </div>

                {/* Step 2: Area-to-Area Corridor Filter (Appears when a City is selected) */}
                {selectedCityFilter !== 'ALL' && cityCorridors.length > 0 && (
                  <div className="pt-3 border-t border-slate-100">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-700 block mb-2">
                      Step 2 · {selectedCityFilter} Areas — Kahan se Kahan tak
                    </span>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCorridorFilter('ALL');
                          setRoutesPage(1);
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition ${
                          selectedCorridorFilter === 'ALL'
                            ? 'bg-amber-400 text-slate-950'
                            : 'bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100'
                        }`}
                      >
                        All {selectedCityFilter} Routes ({cityCorridors.reduce((acc, [, c]) => acc + c, 0)})
                      </button>

                      {cityCorridors.map(([corridor, count]) => (
                        <button
                          key={corridor}
                          type="button"
                          onClick={() => {
                            setSelectedCorridorFilter(corridor);
                            setRoutesPage(1);
                          }}
                          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition ${
                            selectedCorridorFilter === corridor
                              ? 'bg-amber-400 text-slate-950 shadow-xs'
                              : 'bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100'
                          }`}
                        >
                          {corridor} ({count})
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Routes Table */}
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase">
                        <th className="py-3.5 px-4">Bus No.</th>
                        <th className="py-3.5 px-4">City</th>
                        <th className="py-3.5 px-4">Kahan se Kahan tak (Corridor)</th>
                        <th className="py-3.5 px-4">Departure</th>
                        <th className="py-3.5 px-4">Coach & Seats</th>
                        <th className="py-3.5 px-4">Fare</th>
                        <th className="py-3.5 px-4">Via Boarding Stops</th>
                        <th className="py-3.5 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {paginatedRoutes.length === 0 ? (
                        <tr>
                          <td colSpan="8" className="py-8 text-center text-slate-500 font-semibold">
                            No buses/routes match the selected city or area corridor.
                          </td>
                        </tr>
                      ) : (
                        paginatedRoutes.map((r) => (
                          <tr key={r.id} className="hover:bg-slate-50/70">
                            <td className="py-3.5 px-4 font-extrabold text-[#0B1F3A] whitespace-nowrap">
                              <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900">
                                {r.busNumber || `TF-${String(r.id).padStart(3, '0')}`}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 font-bold text-slate-700 whitespace-nowrap">
                              {r.pickupCity}
                            </td>
                            <td className="py-3.5 px-4">
                              <div className="font-extrabold text-[#0B1F3A]">
                                {getCorridorLabel(r)}
                              </div>
                              <div className="text-[11px] text-slate-500">{r.tourTitle}</div>
                            </td>
                            <td className="py-3.5 px-4 font-semibold whitespace-nowrap">{r.departureTime}</td>
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              {r.coachType} ({r.totalSeats} seats)
                            </td>
                            <td className="py-3.5 px-4 font-extrabold text-emerald-700 whitespace-nowrap">
                              ₹{r.farePerSeat}
                            </td>
                            <td className="py-3.5 px-4 text-slate-500 max-w-xs truncate">
                              {(r.boardingPoints || []).join(' → ') || '-'}
                            </td>
                            <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-2">
                              <button
                                onClick={() => openEditRoute(r)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-amber-100 text-slate-800 font-bold"
                              >
                                <Pencil size={13} /> Edit
                              </button>
                              <button
                                onClick={() => handleDeleteRoute(r)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold"
                              >
                                <Trash2 size={13} /> Delete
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

          {/* TAB 3: BOOKINGS MANAGEMENT WITH PAGINATION */}
          {activeTab === 'bookings' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search by ID, passenger name, phone, bus no, route, or seat..."
                    value={bookingSearch}
                    onChange={(e) => {
                      setBookingSearch(e.target.value);
                      setBookingsPage(1);
                    }}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-300 text-xs"
                  />
                </div>
                <select
                  value={bookingStatusFilter}
                  onChange={(e) => {
                    setBookingStatusFilter(e.target.value);
                    setBookingsPage(1);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-xs font-bold"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="CONFIRMED">CONFIRMED</option>
                  <option value="PENDING_PAYMENT">PENDING_PAYMENT</option>
                  <option value="PAYMENT_FAILED">PAYMENT_FAILED</option>
                  <option value="CANCELLED">CANCELLED</option>
                </select>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase">
                        <th className="py-3.5 px-3">ID</th>
                        <th className="py-3.5 px-3">Passenger</th>
                        <th className="py-3.5 px-3">Bus & Route</th>
                        <th className="py-3.5 px-3">Seat</th>
                        <th className="py-3.5 px-3">Travel Date</th>
                        <th className="py-3.5 px-3">Amount</th>
                        <th className="py-3.5 px-3">Paid</th>
                        <th className="py-3.5 px-3">Payment Status</th>
                        <th className="py-3.5 px-3">Booking Status</th>
                        <th className="py-3.5 px-3">Booked At</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {paginatedBookings.map((b) => (
                        <tr key={b.id} className="hover:bg-slate-50/70">
                          <td className="py-3 px-3 font-bold">#{b.id}</td>
                          <td className="py-3 px-3">
                            <div className="font-bold text-[#0B1F3A]">{b.passengerName}</div>
                            <div className="text-slate-500">{b.passengerPhone}</div>
                          </td>
                          <td className="py-3 px-3">
                            <div className="font-semibold">{b.tourRoute?.tourTitle || 'Deleted Route'}</div>
                            {b.tourRoute?.busNumber && (
                              <div className="text-[11px] font-bold text-amber-700">{b.tourRoute.busNumber}</div>
                            )}
                          </td>
                          <td className="py-3 px-3 font-extrabold">{b.seatNumber}</td>
                          <td className="py-3 px-3 whitespace-nowrap">{b.travelDate}</td>
                          <td className="py-3 px-3 font-bold">₹{b.bookingAmount ?? 0}</td>
                          <td className="py-3 px-3 font-bold text-emerald-700">
                            {b.amountPaid != null ? `₹${b.amountPaid}` : '—'}
                          </td>
                          <td className="py-3 px-3">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                              {b.paymentStatus}
                            </span>
                          </td>
                          <td className="py-3 px-3">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                                b.status === 'CONFIRMED'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : b.status === 'CANCELLED' || b.status === 'PAYMENT_FAILED'
                                    ? 'bg-rose-100 text-rose-700'
                                    : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {b.status}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-slate-500 whitespace-nowrap">
                            {b.bookedAt ? String(b.bookedAt).replace('T', ' ').slice(0, 16) : '-'}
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

          {/* TAB 4: SERVICE REQUESTS WITH PAGINATION */}
          {activeTab === 'requests' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <select
                  value={requestStatusFilter}
                  onChange={(e) => {
                    setRequestStatusFilter(e.target.value);
                    setRequestsPage(1);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-xs font-bold"
                >
                  <option value="ALL">All Inquiry Statuses</option>
                  <option value="SUBMITTED">SUBMITTED</option>
                  <option value="CONTACTED">CONTACTED</option>
                  <option value="CLOSED">CLOSED</option>
                </select>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase">
                        <th className="py-3.5 px-4">Customer</th>
                        <th className="py-3.5 px-4">Contact</th>
                        <th className="py-3.5 px-4">Service Type</th>
                        <th className="py-3.5 px-4">City</th>
                        <th className="py-3.5 px-4">Details</th>
                        <th className="py-3.5 px-4">Submitted</th>
                        <th className="py-3.5 px-4">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {paginatedRequests.map((req) => (
                        <tr key={req.id} className="hover:bg-slate-50/70">
                          <td className="py-3.5 px-4 font-bold text-[#0B1F3A]">{req.customerName}</td>
                          <td className="py-3.5 px-4">{req.phoneOrEmail}</td>
                          <td className="py-3.5 px-4 font-extrabold text-amber-700">{req.serviceType}</td>
                          <td className="py-3.5 px-4">{req.city}</td>
                          <td className="py-3.5 px-4 max-w-xs">{req.details}</td>
                          <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                            {req.createdAt ? String(req.createdAt).replace('T', ' ').slice(0, 16) : '-'}
                          </td>
                          <td className="py-3.5 px-4">
                            <select
                              value={req.status || 'SUBMITTED'}
                              onChange={(e) => handleStatusChange(req.id, e.target.value)}
                              className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white font-bold text-xs"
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
        </div>
      </main>

      {/* ADD / EDIT ROUTE MODAL (WITH BUS NUMBER & AREA CORRIDOR) */}
      {routeModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setRouteModalOpen(false);
          }}
        >
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-4 mb-5">
              <h2 className="text-xl font-extrabold text-[#0B1F3A]">
                {editingRouteId ? `Edit Bus Route #${editingRouteId}` : 'Add New AC Bus & Route'}
              </h2>
              <button
                onClick={() => setRouteModalOpen(false)}
                className="p-2 rounded-full bg-slate-100 hover:bg-slate-200"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveRoute} className="space-y-4 text-xs">
              <div className="grid sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Bus Registration No.</label>
                  <input
                    type="text"
                    placeholder="e.g. MH-01-TF-409"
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
                    placeholder="e.g. Borivali West → BKC Express"
                    value={routeForm.tourTitle}
                    onChange={(e) => setRouteForm({ ...routeForm, tourTitle: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-600 block mb-1">City (Hub)</label>
                  <input
                    type="text"
                    required
                    placeholder="Mumbai / Hyderabad / Delhi / Kolkata"
                    value={routeForm.pickupCity}
                    onChange={(e) => setRouteForm({ ...routeForm, pickupCity: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-600 block mb-1">Kahan Tak (Drop Area)</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. BKC / HITEC City / Sector V"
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
                  Kahan Se & Via Boarding Stops (First stop = Starting Area, comma-separated)
                </label>
                <input
                  type="text"
                  placeholder="Borivali Station West, Kandivali, Malad, Andheri Flyover"
                  value={routeForm.boardingPointsText}
                  onChange={(e) => setRouteForm({ ...routeForm, boardingPointsText: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="font-bold text-slate-600 block mb-1">
                  Key Landmarks / Sightseeing Spots (Comma-separated)
                </label>
                <input
                  type="text"
                  placeholder="Western Express Highway, Bandra Kurla Complex"
                  value={routeForm.sightseeingSpotsText}
                  onChange={(e) => setRouteForm({ ...routeForm, sightseeingSpotsText: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setRouteModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-slate-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingRoute}
                  className="px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold"
                >
                  {savingRoute ? 'Saving...' : editingRouteId ? 'Update Bus Route' : 'Create Bus Route'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}