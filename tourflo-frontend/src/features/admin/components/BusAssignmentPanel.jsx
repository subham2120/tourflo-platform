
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
  <label className="block space-y-1.5">
    <span className="text-sm font-medium text-slate-700">{label}</span>
    {children}
  </label>
);

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10';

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

      return [driverName, phone, registration, busName]
        .some((value) => String(value).toLowerCase().includes(query));
    });
  }, [activeView, activeAssignments, returnedAssignments, search]);

  const closeAssignModal = () => {
    setShowAssignModal(false);
    setAssignForm({ driverId: '', busId: '', startingKm: '' });
  };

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

      closeAssignModal();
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

  const closeReturnModal = () => {
    setReturningAssignment(null);
    setReturnForm({ endingKm: '', remarks: '' });
  };

  const stats = [
    {
      label: 'Total Assignments',
      value: assignments.length,
      icon: ClipboardList,
      color: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Active Assignments',
      value: activeAssignments.length,
      icon: Clock3,
      color: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Available Buses',
      value: buses.length,
      icon: Bus,
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Active Drivers',
      value: drivers.length,
      icon: Users,
      color: 'bg-violet-50 text-violet-600',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm font-medium text-blue-600">
            <Bus size={17} />
            Fleet Operations
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Bus Assignments
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Assign buses to drivers and manage vehicle returns.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={loadData}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
          <button
            onClick={() => {
              setError('');
              setShowAssignModal(true);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
          >
            <Plus size={17} />
            Assign Bus
          </button>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>{error}</span>
          <button onClick={() => setError('')} className="ml-auto">
            <X size={17} />
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-700">
          <CheckCircle2 size={18} />
          {success}
          <button onClick={() => setSuccess('')} className="ml-auto">
            <X size={17} />
          </button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">{stat.label}</p>
                  <p className="mt-2 text-2xl font-bold text-slate-900">
                    {loading ? '—' : stat.value}
                  </p>
                </div>
                <div className={`rounded-xl p-3 ${stat.color}`}>
                  <Icon size={21} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Assignment list */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <h2 className="font-semibold text-slate-900">Assignment Records</h2>
            <p className="mt-1 text-xs text-slate-500">
              View current and completed bus assignments.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search driver or bus..."
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500 sm:w-64"
              />
            </div>

            <div className="flex rounded-xl bg-slate-100 p-1">
              <button
                onClick={() => setActiveView('active')}
                className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                  activeView === 'active'
                    ? 'bg-white text-blue-700 shadow-sm'
                    : 'text-slate-500'
                }`}
              >
                Active ({activeAssignments.length})
              </button>
              <button
                onClick={() => setActiveView('returned')}
                className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                  activeView === 'returned'
                    ? 'bg-white text-blue-700 shadow-sm'
                    : 'text-slate-500'
                }`}
              >
                Returned ({returnedAssignments.length})
              </button>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500">
            <RefreshCw size={18} className="animate-spin" />
            Loading assignments...
          </div>
        ) : visibleAssignments.length === 0 ? (
          <div className="flex flex-col items-center px-4 py-16 text-center">
            <div className="rounded-2xl bg-slate-100 p-4 text-slate-400">
              <ClipboardList size={28} />
            </div>
            <h3 className="mt-4 font-semibold text-slate-800">
              No {activeView} assignments found
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              {activeView === 'active'
                ? 'Assign an available bus to an active driver to get started.'
                : 'Completed assignments will appear here.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Driver</th>
                  <th className="px-5 py-3.5 font-semibold">Bus</th>
                  <th className="px-5 py-3.5 font-semibold">Starting KM</th>
                  <th className="px-5 py-3.5 font-semibold">Ending KM</th>
                  <th className="px-5 py-3.5 font-semibold">Assigned At</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  {activeView === 'active' && (
                    <th className="px-5 py-3.5 text-right font-semibold">Action</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleAssignments.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-800">
                        {item.driver?.driverName || 'Driver'}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {item.driver?.phone || '—'}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-800">
                        {item.bus?.registrationNumber || '—'}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {item.bus?.busName || item.bus?.busModel || 'Bus'}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-sm font-medium text-slate-700">
                      {item.startingKm ?? '—'} KM
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-700">
                      {item.endingKm == null ? '—' : `${item.endingKm} KM`}
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-600">
                      {formatDate(item.assignedAt)}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                          item.status === 'ASSIGNED'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        {item.status}
                      </span>
                    </td>
                    {activeView === 'active' && (
                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() => {
                            setError('');
                            setReturnForm({ endingKm: '', remarks: '' });
                            setReturningAssignment(item);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                        >
                          <RotateCcw size={14} />
                          Return Bus
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Assign modal */}
      {showAssignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <h2 className="font-bold text-slate-900">Assign a Bus</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Select an active driver and an available bus.
                </p>
              </div>
              <button
                onClick={closeAssignModal}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAssign} className="space-y-4 p-5">
              <Field label="Select Driver">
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

              <Field label="Select Available Bus">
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

              <Field label="Starting KM">
                <div className="relative">
                  <Gauge
                    size={17}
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
                    className={`${inputClass} pl-10`}
                  />
                </div>
              </Field>

              {drivers.length === 0 || buses.length === 0 ? (
                <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-700">
                  {drivers.length === 0 && buses.length === 0
                    ? 'No active drivers or available buses found.'
                    : drivers.length === 0
                    ? 'No active drivers available.'
                    : 'No available buses found.'}
                  {' '}Add or activate the required records first.
                </p>
              ) : null}

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={closeAssignModal}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || drivers.length === 0 || buses.length === 0}
                  className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? 'Assigning...' : 'Confirm Assignment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Return modal */}
      {returningAssignment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <h2 className="font-bold text-slate-900">Return Bus</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Complete the vehicle return details.
                </p>
              </div>
              <button
                onClick={closeReturnModal}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleReturn} className="space-y-4 p-5">
              <div className="rounded-xl bg-slate-50 p-4">
                <div className="flex justify-between gap-3 text-sm">
                  <span className="text-slate-500">Driver</span>
                  <span className="font-semibold text-slate-800">
                    {returningAssignment.driver?.driverName || '—'}
                  </span>
                </div>
                <div className="mt-2 flex justify-between gap-3 text-sm">
                  <span className="text-slate-500">Bus</span>
                  <span className="font-semibold text-slate-800">
                    {returningAssignment.bus?.registrationNumber || '—'}
                  </span>
                </div>
                <div className="mt-2 flex justify-between gap-3 text-sm">
                  <span className="text-slate-500">Starting KM</span>
                  <span className="font-semibold text-slate-800">
                    {returningAssignment.startingKm} KM
                  </span>
                </div>
              </div>

              <Field label="Ending KM">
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
                  rows={3}
                  maxLength={500}
                  value={returnForm.remarks}
                  onChange={(e) =>
                    setReturnForm((prev) => ({ ...prev, remarks: e.target.value }))
                  }
                  placeholder="Vehicle condition, fuel, damage or other notes..."
                  className={inputClass}
                />
              </Field>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={closeReturnModal}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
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
