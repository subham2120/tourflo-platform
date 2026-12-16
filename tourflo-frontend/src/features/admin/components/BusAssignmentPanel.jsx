import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bus,
  Users,
  ClipboardList,
  RefreshCw,
  Plus,
  Search,
  X,
  CheckCircle2,
  Clock3,
  RotateCcw,
  AlertCircle,
  Gauge,
} from 'lucide-react';
import apiClient from '../../../api/apiClient';

const formatDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
};

const getErrorMessage = (error) =>
  error?.response?.data?.message ||
  error?.response?.data?.error ||
  error?.message ||
  'Something went wrong. Please try again.';

const Field = ({ label, children }) => (
  <label className="block space-y-1">
    <span className="text-[11px] font-bold text-slate-600">{label}</span>
    {children}
  </label>
);

const inputClass =
  'w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-[#0B1F3A] outline-none transition focus:border-amber-400';

export default function BusAssignmentPanel() {
  const [assignments, setAssignments] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [buses, setBuses] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [activeView, setActiveView] = useState('active');
  const [search, setSearch] = useState('');
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [returningAssignment, setReturningAssignment] = useState(null);

  const [assignForm, setAssignForm] = useState({
    driverId: '',
    busId: '',
    startingKm: '',
  });

  const [returnForm, setReturnForm] = useState({
    endingKm: '',
    remarks: '',
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const [assignmentRes, driverRes, busRes] = await Promise.all([
        apiClient.get('/admin/assignments'),
        apiClient.get('/admin/drivers/active'),
        apiClient.get('/admin/buses/available'),
      ]);

      setAssignments(Array.isArray(assignmentRes.data) ? assignmentRes.data : []);
      setDrivers(Array.isArray(driverRes.data) ? driverRes.data : []);
      setBuses(Array.isArray(busRes.data) ? busRes.data : []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const closeAssignModal = useCallback(() => {
    if (saving) return;
    setShowAssignModal(false);
    setAssignForm({ driverId: '', busId: '', startingKm: '' });
  }, [saving]);

  const closeReturnModal = useCallback(() => {
    if (saving) return;
    setReturningAssignment(null);
    setReturnForm({ endingKm: '', remarks: '' });
  }, [saving]);

  // Close open modals on Escape key
  useEffect(() => {
    if (!showAssignModal && !returningAssignment) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (showAssignModal) closeAssignModal();
        if (returningAssignment) closeReturnModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showAssignModal, returningAssignment, closeAssignModal, closeReturnModal]);

  const activeAssignments = useMemo(
    () => assignments.filter((item) => item.status === 'ASSIGNED'),
    [assignments]
  );

  const returnedAssignments = useMemo(
    () => assignments.filter((item) => item.status === 'RETURNED'),
    [assignments]
  );

  const visibleAssignments = useMemo(() => {
    const source =
      activeView === 'active' ? activeAssignments : returnedAssignments;

    const query = search.trim().toLowerCase();
    if (!query) return source;

    return source.filter((item) => {
      const driverName = item.driver?.driverName || '';
      const phone = item.driver?.phone || '';
      const registration = item.bus?.registrationNumber || '';
      const busName = item.bus?.busName || '';

      return [driverName, phone, registration, busName].some((value) =>
        String(value).toLowerCase().includes(query)
      );
    });
  }, [activeView, activeAssignments, returnedAssignments, search]);

  const handleAssign = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (!assignForm.driverId || !assignForm.busId || assignForm.startingKm === '') {
      setError('Please fill all required fields.');
      return;
    }

    const startingKm = Number(assignForm.startingKm);
    if (!Number.isFinite(startingKm) || startingKm < 0) {
      setError('Starting KM must be a valid non-negative number.');
      return;
    }

    setSaving(true);
    try {
      await apiClient.post('/admin/assignments', {
        driverId: Number(assignForm.driverId),
        busId: Number(assignForm.busId),
        startingKm,
      });

      setShowAssignModal(false);
      setAssignForm({ driverId: '', busId: '', startingKm: '' });
      setSuccess('Bus assigned successfully.');
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleReturn = async (event) => {
    event.preventDefault();
    if (!returningAssignment) return;

    setError('');
    setSuccess('');

    const endingKm = Number(returnForm.endingKm);
    const startingKm = Number(returningAssignment.startingKm);

    if (
      returnForm.endingKm === '' ||
      !Number.isFinite(endingKm) ||
      endingKm < startingKm
    ) {
      setError(`Ending KM must be at least ${startingKm} KM.`);
      return;
    }

    setSaving(true);
    try {
      await apiClient.post(
        `/admin/assignments/${returningAssignment.id}/return`,
        {
          endingKm,
          remarks: returnForm.remarks.trim(),
        }
      );

      setReturningAssignment(null);
      setReturnForm({ endingKm: '', remarks: '' });
      setSuccess('Bus returned successfully.');
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const stats = [
    {
      label: 'Total Assignments',
      sub: 'All dispatch logs',
      value: assignments.length,
      icon: ClipboardList,
      border: 'border-slate-300',
      iconBg: 'bg-slate-100 text-[#0B1F3A]',
    },
    {
      label: 'Active Assignments',
      sub: 'Currently on duty',
      value: activeAssignments.length,
      icon: Clock3,
      border: 'border-amber-400',
      iconBg: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Available Buses',
      sub: 'Ready for dispatch',
      value: buses.length,
      icon: Bus,
      border: 'border-emerald-400',
      iconBg: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Active Drivers',
      sub: 'Verified & available',
      value: drivers.length,
      icon: Users,
      border: 'border-sky-400',
      iconBg: 'bg-sky-50 text-sky-700',
    },
  ];

  return (
    <div className="space-y-4">
      {/* Compact Stats */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className={`flex items-center justify-between rounded-xl border ${stat.border} bg-white p-3.5`}
            >
              <div>
                <p className="text-[11px] font-bold text-slate-500">{stat.label}</p>
                <p className="mt-1 text-2xl font-black text-[#0B1F3A]">
                  {loading ? '—' : stat.value}
                </p>
                <p className="mt-0.5 text-[10px] text-slate-400">{stat.sub}</p>
              </div>
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${stat.iconBg}`}
              >
                <Icon size={19} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Alerts */}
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

      {/* Assignment Directory */}
      <section className="overflow-hidden rounded-2xl border border-slate-300 bg-white">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-black text-[#0B1F3A]">Assignment Records</h2>
            <p className="text-[11px] text-slate-500">
              Assign buses to drivers and log vehicle returns
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Search */}
            <div className="relative">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search driver or bus..."
                className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2 pl-8 pr-3 text-xs outline-none transition focus:border-amber-400 focus:bg-white sm:w-52"
              />
            </div>

            {/* View Toggle */}
            <div className="flex rounded-xl border border-slate-200 bg-slate-100 p-0.5">
              <button
                type="button"
                onClick={() => setActiveView('active')}
                className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                  activeView === 'active'
                    ? 'bg-[#0B1F3A] text-amber-400'
                    : 'text-slate-600 hover:text-[#0B1F3A]'
                }`}
              >
                Active ({activeAssignments.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveView('returned')}
                className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                  activeView === 'returned'
                    ? 'bg-[#0B1F3A] text-amber-400'
                    : 'text-slate-600 hover:text-[#0B1F3A]'
                }`}
              >
                Returned ({returnedAssignments.length})
              </button>
            </div>

            {/* Refresh & Assign Actions */}
            <button
              type="button"
              onClick={loadData}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-[#0B1F3A] transition hover:border-[#0B1F3A] disabled:opacity-50"
            >
              <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
              <span>Refresh</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setError('');
                setShowAssignModal(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500 bg-amber-400 px-3.5 py-2 text-xs font-extrabold text-[#0B1F3A] transition hover:bg-amber-300"
            >
              <Plus size={14} strokeWidth={2.5} />
              <span>Assign Bus</span>
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-xs font-semibold text-slate-500">
            <RefreshCw size={16} className="animate-spin text-[#0B1F3A]" />
            <span>Loading assignments...</span>
          </div>
        ) : visibleAssignments.length === 0 ? (
          <div className="flex flex-col items-center px-4 py-12 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0B1F3A] text-amber-400">
              <ClipboardList size={22} />
            </div>
            <h3 className="mt-3 text-xs font-extrabold text-[#0B1F3A]">
              No {activeView} assignments found
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              {activeView === 'active'
                ? 'Assign an available bus to an active driver to get started.'
                : 'Completed assignments will appear here.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-100 text-[11px] uppercase text-slate-600">
                  <th className="px-4 py-3">Driver</th>
                  <th className="px-4 py-3">Bus</th>
                  <th className="px-4 py-3">Starting KM</th>
                  <th className="px-4 py-3">Ending KM</th>
                  <th className="px-4 py-3">Assigned At</th>
                  <th className="px-4 py-3">Status</th>
                  {activeView === 'active' && (
                    <th className="px-4 py-3 text-right">Action</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70">
                {visibleAssignments.map((item) => {
                  const hasDistance =
                    item.endingKm != null && item.startingKm != null;
                  const distanceRun = hasDistance
                    ? Number(item.endingKm) - Number(item.startingKm)
                    : null;

                  return (
                    <tr key={item.id} className="transition hover:bg-amber-50/30">
                      <td className="px-4 py-3">
                        <p className="font-extrabold text-[#0B1F3A]">
                          {item.driver?.driverName || 'Driver'}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {item.driver?.phone || '—'}
                        </p>
                      </td>

                      <td className="px-4 py-3">
                        <span className="inline-block rounded-md bg-[#0B1F3A] px-2 py-0.5 font-mono text-[11px] font-extrabold text-amber-400">
                          {item.bus?.registrationNumber || '—'}
                        </span>
                        <p className="mt-1 text-[11px] text-slate-500">
                          {item.bus?.busName || item.bus?.busModel || 'Bus'}
                        </p>
                      </td>

                      <td className="px-4 py-3 font-bold text-[#0B1F3A] whitespace-nowrap">
                        {item.startingKm ?? '—'} KM
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap">
                        {item.endingKm == null ? (
                          <span className="text-slate-400">—</span>
                        ) : (
                          <div>
                            <span className="font-bold text-[#0B1F3A]">
                              {item.endingKm} KM
                            </span>
                            {distanceRun !== null && distanceRun >= 0 && (
                              <span className="ml-1.5 rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-700">
                                +{distanceRun} km
                              </span>
                            )}
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                        {formatDate(item.assignedAt)}
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold ${
                            item.status === 'ASSIGNED'
                              ? 'border-amber-300 bg-amber-50 text-amber-800'
                              : 'border-emerald-300 bg-emerald-50 text-emerald-700'
                          }`}
                        >
                          {item.status === 'ASSIGNED' ? (
                            <Clock3 size={10} />
                          ) : (
                            <CheckCircle2 size={10} />
                          )}
                          {item.status}
                        </span>
                      </td>

                      {activeView === 'active' && (
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              setError('');
                              setReturnForm({ endingKm: '', remarks: '' });
                              setReturningAssignment(item);
                            }}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400 bg-amber-50 px-3 py-1.5 text-[11px] font-extrabold text-[#0B1F3A] transition hover:bg-amber-400"
                          >
                            <RotateCcw size={12} />
                            <span>Return Bus</span>
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Assign Modal */}
      {showAssignModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-xs"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeAssignModal();
          }}
        >
          <div className="my-auto w-full max-w-lg rounded-2xl border border-slate-300 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <div>
                <h2 className="text-base font-black text-[#0B1F3A]">Assign a Bus</h2>
                <p className="text-[11px] text-slate-500">
                  Select an active driver and an available bus
                </p>
              </div>
              <button
                type="button"
                onClick={closeAssignModal}
                className="rounded-lg bg-slate-100 p-1.5 text-slate-600 hover:bg-slate-200"
              >
                <X size={17} />
              </button>
            </div>

            <form onSubmit={handleAssign} className="space-y-3.5 p-5">
              <Field label="Select Driver *">
                <select
                  required
                  value={assignForm.driverId}
                  onChange={(e) =>
                    setAssignForm((prev) => ({ ...prev, driverId: e.target.value }))
                  }
                  className={inputClass}
                >
                  <option value="">Choose an active driver</option>
                  {drivers.map((driver) => (
                    <option key={driver.id} value={driver.id}>
                      {driver.driverName} — {driver.phone}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Select Available Bus *">
                <select
                  required
                  value={assignForm.busId}
                  onChange={(e) =>
                    setAssignForm((prev) => ({ ...prev, busId: e.target.value }))
                  }
                  className={inputClass}
                >
                  <option value="">Choose an available bus</option>
                  {buses.map((bus) => (
                    <option key={bus.id} value={bus.id}>
                      {bus.registrationNumber} — {bus.busName || bus.busModel}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Starting KM *">
                <div className="relative">
                  <Gauge
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    required
                    type="number"
                    min="0"
                    step="0.1"
                    value={assignForm.startingKm}
                    onChange={(e) =>
                      setAssignForm((prev) => ({
                        ...prev,
                        startingKm: e.target.value,
                      }))
                    }
                    placeholder="Enter current odometer reading"
                    className={`${inputClass} pl-9`}
                  />
                </div>
              </Field>

              {(drivers.length === 0 || buses.length === 0) && (
                <p className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs font-semibold text-amber-800">
                  {drivers.length === 0 && buses.length === 0
                    ? 'No active drivers or available buses found.'
                    : drivers.length === 0
                      ? 'No active drivers available.'
                      : 'No available buses found.'}{' '}
                  Add or activate the required records first.
                </p>
              )}

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-3.5">
                <button
                  type="button"
                  onClick={closeAssignModal}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || drivers.length === 0 || buses.length === 0}
                  className="rounded-xl border border-amber-500 bg-amber-400 px-5 py-2 text-xs font-extrabold text-[#0B1F3A] hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? 'Assigning...' : 'Confirm Assignment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Return Modal */}
      {returningAssignment && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-xs"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeReturnModal();
          }}
        >
          <div className="my-auto w-full max-w-lg rounded-2xl border border-slate-300 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <div>
                <h2 className="text-base font-black text-[#0B1F3A]">Return Bus</h2>
                <p className="text-[11px] text-slate-500">
                  Complete the vehicle return details
                </p>
              </div>
              <button
                type="button"
                onClick={closeReturnModal}
                className="rounded-lg bg-slate-100 p-1.5 text-slate-600 hover:bg-slate-200"
              >
                <X size={17} />
              </button>
            </div>

            <form onSubmit={handleReturn} className="space-y-3.5 p-5">
              <div className="space-y-2 rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 text-xs">
                <div className="flex justify-between gap-3">
                  <span className="text-slate-500">Driver</span>
                  <span className="font-extrabold text-[#0B1F3A]">
                    {returningAssignment.driver?.driverName || '—'}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-slate-500">Bus</span>
                  <span className="font-mono font-extrabold text-[#0B1F3A]">
                    {returningAssignment.bus?.registrationNumber || '—'}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-slate-500">Starting KM</span>
                  <span className="font-extrabold text-[#0B1F3A]">
                    {returningAssignment.startingKm} KM
                  </span>
                </div>
              </div>

              <Field label="Ending KM *">
                <input
                  required
                  type="number"
                  min={returningAssignment.startingKm}
                  step="0.1"
                  value={returnForm.endingKm}
                  onChange={(e) =>
                    setReturnForm((prev) => ({ ...prev, endingKm: e.target.value }))
                  }
                  placeholder="Enter final odometer reading"
                  className={inputClass}
                />
              </Field>

              <Field label="Return Remarks (Optional)">
                <textarea
                  rows={2}
                  maxLength={500}
                  value={returnForm.remarks}
                  onChange={(e) =>
                    setReturnForm((prev) => ({ ...prev, remarks: e.target.value }))
                  }
                  placeholder="Vehicle condition, fuel, damage or other notes..."
                  className={inputClass}
                />
              </Field>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-3.5">
                <button
                  type="button"
                  onClick={closeReturnModal}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#0B1F3A] px-5 py-2 text-xs font-extrabold text-amber-400 hover:bg-slate-800 disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Confirm Return'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
