import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CarFront,
  BusFront,
  Truck,
  Users,
  RefreshCw,
  Search,
  CheckCircle2,
  Clock3,
  AlertCircle,
  ShieldCheck,
  ExternalLink,
  Settings2,
  ArrowLeft,
  X,
} from 'lucide-react';

import apiClient from '../../../api/apiClient';
import BusManagementPanel from './BusManagementPanel';

const CATEGORIES = [
  { id: 'ALL', label: 'All Vehicles' },
  { id: 'CAR', label: 'Cars' },
  { id: 'BUS', label: 'Buses' },
  { id: 'MINI_BUS', label: 'Mini Bus' },
  { id: 'TEMPO_TRAVELLER', label: 'Tempo Traveller' },
  { id: 'LUXURY_CAR', label: 'Luxury Cars' },
];

const normalizeCategory = (value) =>
  String(value || 'OTHER')
    .trim()
    .toUpperCase()
    .replace(/[\s-]+/g, '_');

const categoryLabel = (value) => {
  const category = CATEGORIES.find(
    (item) => item.id === normalizeCategory(value)
  );
  return category?.label || value || 'Other';
};

const getErrorMessage = (error, fallback) => {
  const data = error?.response?.data;
  if (typeof data === 'string') return data;
  return data?.message || data?.detail || error?.message || fallback;
};

function StatusBadge({ value }) {
  const status = String(value || 'UNKNOWN').toUpperCase();

  const styles = {
    APPROVED: 'border-emerald-300 bg-emerald-50 text-emerald-700',
    AVAILABLE: 'border-emerald-300 bg-emerald-50 text-emerald-700',
    PENDING: 'border-amber-300 bg-amber-50 text-amber-800',
    INACTIVE: 'border-slate-300 bg-slate-100 text-slate-600',
    REJECTED: 'border-rose-300 bg-rose-50 text-rose-700',
    MAINTENANCE: 'border-rose-300 bg-rose-50 text-rose-700',
    ASSIGNED: 'border-sky-300 bg-sky-50 text-sky-700',
    UNKNOWN: 'border-slate-300 bg-slate-50 text-slate-600',
  };

  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold ${
        styles[status] || styles.UNKNOWN
      }`}
    >
      {status}
    </span>
  );
}

function StatCard({ label, sub, value, icon: Icon, border, iconBg }) {
  return (
    <div
      className={`flex items-center justify-between rounded-xl border ${border} bg-white p-3.5`}
    >
      <div>
        <p className="text-[11px] font-bold text-slate-500">{label}</p>
        <p className="mt-1 text-2xl font-black text-[#0B1F3A]">{value}</p>
        <p className="mt-0.5 text-[10px] text-slate-400">{sub}</p>
      </div>

      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconBg}`}
      >
        <Icon size={19} />
      </div>
    </div>
  );
}

export default function VehiclesManagementPanel({ onSwitchTab }) {
  const [partnerVehicles, setPartnerVehicles] = useState([]);
  const [internalBuses, setInternalBuses] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [warning, setWarning] = useState('');
  const [success, setSuccess] = useState('');

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [sourceFilter, setSourceFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const [showInternalBusManager, setShowInternalBusManager] = useState(false);
  const [processingId, setProcessingId] = useState(null);

  const loadVehicles = useCallback(async () => {
    setLoading(true);
    setError('');
    setWarning('');
    setSuccess('');

    const [partnerResult, busResult] = await Promise.allSettled([
      apiClient.get('/admin/vehicles'),
      apiClient.get('/admin/buses'),
    ]);

    const warnings = [];

    if (partnerResult.status === 'fulfilled') {
      setPartnerVehicles(
        Array.isArray(partnerResult.value.data) ? partnerResult.value.data : []
      );
    } else {
      setPartnerVehicles([]);
      warnings.push(
        getErrorMessage(
          partnerResult.reason,
          'Partner vehicles could not be loaded.'
        )
      );
    }

    if (busResult.status === 'fulfilled') {
      setInternalBuses(
        Array.isArray(busResult.value.data) ? busResult.value.data : []
      );
    } else {
      setInternalBuses([]);
      warnings.push(
        getErrorMessage(
          busResult.reason,
          'Tourflo internal buses could not be loaded.'
        )
      );
    }

    if (warnings.length === 2) {
      setError(warnings.join(' '));
    } else if (warnings.length === 1) {
      setWarning(warnings[0]);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    loadVehicles();
  }, [loadVehicles]);

  const vehicles = useMemo(() => {
    const ownerRecords = partnerVehicles.map((vehicle) => ({
      id: `PARTNER-${vehicle.id}`,
      recordId: vehicle.id,
      source: 'PARTNER',
      category: normalizeCategory(vehicle.vehicleCategory),
      registrationNumber: vehicle.registrationNumber,
      name: vehicle.vehicleName,
      model: vehicle.vehicleModel,
      seatingCapacity: vehicle.seatingCapacity,
      ownerId: vehicle.ownerId,
      ownerName: vehicle.ownerName,
      verificationStatus: vehicle.verificationStatus,
      availabilityStatus: vehicle.availabilityStatus,
      adminRemarks: vehicle.adminRemarks,
    }));

    const internalRecords = internalBuses.map((bus) => ({
      id: `TOURFLO-${bus.id}`,
      recordId: bus.id,
      source: 'TOURFLO',
      category: 'BUS',
      registrationNumber: bus.registrationNumber,
      name: bus.busName,
      model: bus.busModel,
      seatingCapacity: bus.seatingCapacity,
      ownerId: null,
      ownerName: 'Tourflo Internal Fleet',
      verificationStatus: 'N/A',
      availabilityStatus: bus.status,
      adminRemarks: null,
    }));

    return [...ownerRecords, ...internalRecords];
  }, [partnerVehicles, internalBuses]);

  const filteredVehicles = useMemo(() => {
    const query = search.trim().toLowerCase();

    return vehicles.filter((vehicle) => {
      const matchesCategory =
        categoryFilter === 'ALL' || vehicle.category === categoryFilter;

      const matchesSource =
        sourceFilter === 'ALL' || vehicle.source === sourceFilter;

      const matchesStatus =
        statusFilter === 'ALL' ||
        vehicle.verificationStatus === statusFilter ||
        vehicle.availabilityStatus === statusFilter;

      const searchValues = [
        vehicle.registrationNumber,
        vehicle.name,
        vehicle.model,
        vehicle.ownerName,
        vehicle.category,
      ];

      const matchesSearch =
        !query ||
        searchValues.some((value) =>
          String(value || '').toLowerCase().includes(query)
        );

      return matchesCategory && matchesSource && matchesStatus && matchesSearch;
    });
  }, [vehicles, search, categoryFilter, sourceFilter, statusFilter]);

  const stats = useMemo(
    () => ({
      total: vehicles.length,
      partner: partnerVehicles.length,
      internal: internalBuses.length,
      pending: partnerVehicles.filter(
        (vehicle) => vehicle.verificationStatus === 'PENDING'
      ).length,
    }),
    [vehicles, partnerVehicles, internalBuses]
  );

  const handleVerification = async (vehicle, status) => {
    let remarks = '';

    if (status === 'REJECTED') {
      remarks = window.prompt('Enter reason for rejecting this vehicle:') || '';
      if (!remarks.trim()) return;
    } else {
      const confirmed = window.confirm(
        `Approve vehicle ${vehicle.registrationNumber}?`
      );
      if (!confirmed) return;
    }

    setProcessingId(vehicle.id);
    setError('');
    setWarning('');
    setSuccess('');

    try {
      await apiClient.put(
        `/admin/vehicles/${vehicle.recordId}/verification`,
        {
          status,
          remarks: remarks.trim(),
        }
      );

      setSuccess(
        status === 'APPROVED'
          ? 'Vehicle approved successfully.'
          : 'Vehicle rejected successfully.'
      );

      await loadVehicles();
    } catch (err) {
      setError(
        getErrorMessage(err, 'Vehicle verification could not be updated.')
      );
    } finally {
      setProcessingId(null);
    }
  };

  const handleOpenOwnerDocuments = () => {
    if (onSwitchTab) {
      onSwitchTab('owners');
    }
  };

  if (showInternalBusManager) {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => setShowInternalBusManager(false)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-[#0B1F3A] transition hover:border-[#0B1F3A]"
        >
          <ArrowLeft size={14} />
          <span>Back to All Vehicles</span>
        </button>

        <BusManagementPanel />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Compact Stats */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Vehicles"
          sub="Combined fleet count"
          value={loading ? '—' : stats.total}
          icon={CarFront}
          border="border-slate-300"
          iconBg="bg-slate-100 text-[#0B1F3A]"
        />

        <StatCard
          label="Partner Vehicles"
          sub="Owner registered"
          value={loading ? '—' : stats.partner}
          icon={Users}
          border="border-indigo-400"
          iconBg="bg-indigo-50 text-indigo-700"
        />

        <StatCard
          label="Tourflo Internal Buses"
          sub="Company owned coaches"
          value={loading ? '—' : stats.internal}
          icon={BusFront}
          border="border-emerald-400"
          iconBg="bg-emerald-50 text-emerald-700"
        />

        <StatCard
          label="Pending Verification"
          sub="Awaiting KYC approval"
          value={loading ? '—' : stats.pending}
          icon={Clock3}
          border="border-amber-400"
          iconBg="bg-amber-50 text-amber-700"
        />
      </div>

      {/* Feedback Alerts */}
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
          <AlertCircle size={15} className="shrink-0" />
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError('')}
            className="ml-auto rounded p-0.5 hover:bg-rose-100"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {warning && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs font-semibold text-amber-800">
          <AlertCircle size={15} className="shrink-0" />
          <span>{warning}</span>
          <button
            type="button"
            onClick={() => setWarning('')}
            className="ml-auto rounded p-0.5 hover:bg-amber-100"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-xs font-semibold text-emerald-700">
          <CheckCircle2 size={15} className="shrink-0" />
          <span>{success}</span>
          <button
            type="button"
            onClick={() => setSuccess('')}
            className="ml-auto rounded p-0.5 hover:bg-emerald-100"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Category Filter Pills & Internal Bus Action */}
      <div className="flex flex-col justify-between gap-2.5 rounded-2xl border border-slate-300 bg-white p-2.5 sm:flex-row sm:items-center">
        <div className="overflow-x-auto">
          <div className="flex min-w-max gap-1.5">
            {CATEGORIES.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => setCategoryFilter(category.id)}
                className={`rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                  categoryFilter === category.id
                    ? 'bg-[#0B1F3A] text-amber-400'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-[#0B1F3A]'
                }`}
              >
                {category.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowInternalBusManager(true)}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-amber-500 bg-amber-400 px-3.5 py-2 text-xs font-extrabold text-[#0B1F3A] transition hover:bg-amber-300"
        >
          <Settings2 size={14} />
          <span>Manage Tourflo Buses</span>
        </button>
      </div>

      {/* Search & Dropdown Filters */}
      <section className="space-y-2.5 rounded-2xl border border-slate-300 bg-white p-3.5">
        <div className="flex flex-col gap-2.5 lg:flex-row">
          <div className="relative flex-1">
            <Search
              size={14}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search registration, vehicle, model or owner..."
              className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pl-9 pr-4 text-xs text-[#0B1F3A] outline-none transition focus:border-amber-400 focus:bg-white"
            />
          </div>

          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-bold text-[#0B1F3A] outline-none focus:border-amber-400"
          >
            <option value="ALL">All Sources</option>
            <option value="PARTNER">Partner Vehicles</option>
            <option value="TOURFLO">Tourflo Internal</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-bold text-[#0B1F3A] outline-none focus:border-amber-400"
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
            <option value="AVAILABLE">Available</option>
            <option value="INACTIVE">Inactive</option>
            <option value="MAINTENANCE">Maintenance</option>
            <option value="ASSIGNED">Assigned</option>
          </select>
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-500">
          <span>
            Showing{' '}
            <strong className="text-[#0B1F3A]">{filteredVehicles.length}</strong>{' '}
            of <strong className="text-[#0B1F3A]">{vehicles.length}</strong>{' '}
            vehicles
          </span>

          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCategoryFilter('ALL');
              setSourceFilter('ALL');
              setStatusFilter('ALL');
            }}
            className="font-extrabold text-amber-700 hover:underline"
          >
            Clear filters
          </button>
        </div>
      </section>

      {/* Vehicle Records Table */}
      <section className="overflow-hidden rounded-2xl border border-slate-300 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <div>
            <h3 className="text-sm font-black text-[#0B1F3A]">Vehicle Records</h3>
            <p className="text-[11px] text-slate-500">
              Partner and Tourflo internal fleet
            </p>
          </div>

          <ShieldCheck size={18} className="text-slate-400" />
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-xs font-semibold text-slate-500">
            <RefreshCw size={16} className="animate-spin text-[#0B1F3A]" />
            <span>Loading vehicles...</span>
          </div>
        ) : filteredVehicles.length === 0 ? (
          <div className="px-4 py-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0B1F3A] text-amber-400">
              <CarFront size={22} />
            </div>
            <p className="mt-3 text-xs font-extrabold text-[#0B1F3A]">
              No vehicles found
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Try changing the category or search filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] border-collapse text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-100 text-[11px] uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3">Vehicle</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Source / Owner</th>
                  <th className="px-4 py-3">Capacity</th>
                  <th className="px-4 py-3">Verification</th>
                  <th className="px-4 py-3">Availability</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200/70">
                {filteredVehicles.map((vehicle) => (
                  <tr
                    key={vehicle.id}
                    className="transition hover:bg-amber-50/30"
                  >
                    <td className="px-4 py-3">
                      <p className="font-extrabold text-[#0B1F3A]">
                        {vehicle.name || categoryLabel(vehicle.category)}
                      </p>
                      <span className="mt-1 inline-block rounded-md bg-[#0B1F3A] px-2 py-0.5 font-mono text-[11px] font-extrabold text-amber-400">
                        {vehicle.registrationNumber || '—'}
                      </span>
                      {vehicle.model && (
                        <p className="mt-1 text-[11px] text-slate-500">
                          {vehicle.model}
                        </p>
                      )}
                    </td>

                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1.5 font-bold text-[#0B1F3A]">
                        {vehicle.category === 'BUS' ? (
                          <BusFront size={14} className="text-amber-600" />
                        ) : vehicle.category === 'TEMPO_TRAVELLER' ? (
                          <Truck size={14} className="text-amber-600" />
                        ) : (
                          <CarFront size={14} className="text-amber-600" />
                        )}
                        {categoryLabel(vehicle.category)}
                      </span>
                    </td>

                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold ${
                          vehicle.source === 'PARTNER'
                            ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
                            : 'border-sky-300 bg-sky-50 text-sky-700'
                        }`}
                      >
                        {vehicle.source === 'PARTNER'
                          ? 'PARTNER VEHICLE'
                          : 'TOURFLO INTERNAL'}
                      </span>
                      <p className="mt-1 font-bold text-[#0B1F3A]">
                        {vehicle.ownerName || '—'}
                      </p>
                      {vehicle.ownerId && (
                        <p className="text-[10px] text-slate-400">
                          Owner ID: #{vehicle.ownerId}
                        </p>
                      )}
                    </td>

                    <td className="px-4 py-3 font-extrabold text-[#0B1F3A]">
                      {vehicle.seatingCapacity
                        ? `${vehicle.seatingCapacity} seats`
                        : '—'}
                    </td>

                    <td className="px-4 py-3">
                      {vehicle.source === 'PARTNER' ? (
                        <StatusBadge value={vehicle.verificationStatus} />
                      ) : (
                        <span className="text-[11px] text-slate-400">
                          Not required
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-3">
                      <StatusBadge value={vehicle.availabilityStatus} />
                    </td>

                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      {vehicle.source === 'PARTNER' ? (
                        vehicle.verificationStatus === 'PENDING' ? (
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              disabled={processingId === vehicle.id}
                              onClick={() =>
                                handleVerification(vehicle, 'APPROVED')
                              }
                              className="rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-extrabold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-50"
                            >
                              Approve
                            </button>

                            <button
                              type="button"
                              disabled={processingId === vehicle.id}
                              onClick={() =>
                                handleVerification(vehicle, 'REJECTED')
                              }
                              className="rounded-lg border border-rose-300 bg-rose-50 px-2.5 py-1.5 text-[11px] font-extrabold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
                            >
                              Reject
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={handleOpenOwnerDocuments}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#0B1F3A] transition hover:border-[#0B1F3A]"
                          >
                            <span>Owner Details</span>
                            <ExternalLink size={11} />
                          </button>
                        )
                      ) : (
                        <button
                          type="button"
                          onClick={() => setShowInternalBusManager(true)}
                          className="rounded-lg border border-amber-400 bg-amber-50 px-2.5 py-1.5 text-[11px] font-extrabold text-[#0B1F3A] transition hover:bg-amber-400"
                        >
                          Manage Bus
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p className="text-[11px] leading-relaxed text-slate-400">
        Partner vehicles are loaded from owner registrations. Tourflo internal
        buses are loaded from the existing bus register. These records remain in
        their existing database tables.
      </p>
    </div>
  );
}
