import React, { useState, useMemo } from 'react';
import {
  Bus,
  Ticket,
  ClipboardList,
  MapPin,
  ArrowRight,
  IndianRupee,
  TrendingUp,
  Download,
  Calendar,
  CheckCircle2,
  XCircle,
  Clock,
} from 'lucide-react';
import PaginationBar from './PaginationBar';

const PAGE_SIZE = 6;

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

export default function DashboardOverviewPanel({
  summary,
  routes,
  bookings,
  filteredRequestsCount,
  selectedCityFilter,
  cityCorridors,
  onSwitchTab,
  onSelectCity,
  onSelectCorridorAndGoRoutes,
  onDownloadManifestCsv,
  onDownloadRevenueCsv,
}) {
  const [overviewSection, setOverviewSection] = useState('occupancy');
  const [occupancyDate, setOccupancyDate] = useState(getLocalDateString);
  const [occupancyPage, setOccupancyPage] = useState(1);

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

  if (!summary) return null;

  return (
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
                count: `${filteredRequestsCount} Inquiries`,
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
                  onClick={() => onSwitchTab(q.tab)}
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
              onClick={onDownloadRevenueCsv}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold transition"
            >
              <Download size={13} /> Export Revenue CSV
            </button>
          )}
        </div>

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
                            onClick={() => onDownloadManifestCsv(route, passengers, occupancyDate)}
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

        {overviewSection === 'cities' && (
          <div className="p-5 space-y-5">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {revenueStats.cityBreakdown.map((item) => {
                const active = selectedCityFilter === item.city;
                return (
                  <button
                    key={item.city}
                    type="button"
                    onClick={() => onSelectCity(item.city, false)}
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
                    onClick={() => onSwitchTab('routes')}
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
                      onClick={() => onSelectCorridorAndGoRoutes(corridor)}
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
  );
}