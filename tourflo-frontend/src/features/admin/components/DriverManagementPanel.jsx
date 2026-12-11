
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Users,
  UserPlus,
  Search,
  RefreshCw,
  Pencil,
  X,
  Phone,
  IdCard,
  CalendarDays,
  MapPin,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  Loader2,
} from 'lucide-react';

import apiClient from '../../../api/apiClient';

const EMPTY_FORM = {
  driverName: '',
  phone: '',
  licenseNumber: '',
  licenseExpiryDate: '',
  address: '',
};

const formatDate = (value) => {
  if (!value) return 'Not provided';

  const date = new Date(`${value}`.slice(0, 10) + 'T00:00:00');

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const getErrorMessage = (error, fallback) => {
  const data = error.response?.data;

  if (typeof data === 'string') return data;

  return (
    data?.message ||
    data?.detail ||
    error.message ||
    fallback
  );
};

function StatCard({ title, value, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-slate-500">{title}</p>
          <p className="mt-2 text-2xl font-black text-[#0B1F3A]">
            {value}
          </p>
        </div>

        <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${color}`}>
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

function DriverModal({
  open,
  editingDriver,
  onClose,
  onSave,
  saving,
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!open) return;

    setForm(
      editingDriver
        ? {
            driverName: editingDriver.driverName || '',
            phone: editingDriver.phone || '',
            licenseNumber: editingDriver.licenseNumber || '',
            licenseExpiryDate: editingDriver.licenseExpiryDate
              ? String(editingDriver.licenseExpiryDate).slice(0, 10)
              : '',
            address: editingDriver.address || '',
          }
        : EMPTY_FORM
    );

    setFormError('');
  }, [open, editingDriver]);

  if (!open) return null;

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');

    const payload = {
      driverName: form.driverName.trim(),
      phone: form.phone.trim(),
      licenseNumber: form.licenseNumber.trim().toUpperCase(),
      licenseExpiryDate: form.licenseExpiryDate || null,
      address: form.address.trim(),
    };

    if (!payload.driverName || !payload.phone || !payload.licenseNumber) {
      setFormError('Please fill in all required fields.');
      return;
    }

    if (!/^[0-9+\-\s]{7,15}$/.test(payload.phone)) {
      setFormError('Please enter a valid phone number.');
      return;
    }

    try {
      await onSave(payload);
    } catch (error) {
      setFormError(error.message || 'Unable to save driver.');
    }
  };

  const inputClass =
    'w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-sm text-[#0B1F3A] outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-100';

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4">
          <div>
            <h2 className="text-lg font-black text-[#0B1F3A]">
              {editingDriver ? 'Edit Driver' : 'Add New Driver'}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Enter the driver's personal and license details.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-xl bg-slate-100 p-2 text-slate-600 transition hover:bg-slate-200 disabled:opacity-50"
          >
            <X size={19} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-5">
          {formError && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
              <AlertCircle size={17} className="mt-0.5 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Driver Name *
              </label>
              <input
                required
                maxLength={100}
                value={form.driverName}
                onChange={(e) => updateField('driverName', e.target.value)}
                placeholder="Enter full name"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Phone Number *
              </label>
              <input
                required
                type="tel"
                maxLength={15}
                value={form.phone}
                onChange={(e) => updateField('phone', e.target.value)}
                placeholder="Enter phone number"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                License Number *
              </label>
              <input
                required
                maxLength={50}
                value={form.licenseNumber}
                onChange={(e) => updateField('licenseNumber', e.target.value)}
                placeholder="Enter license number"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                License Expiry Date
              </label>
              <input
                type="date"
                value={form.licenseExpiryDate}
                onChange={(e) => updateField('licenseExpiryDate', e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Address
              </label>
              <input
                maxLength={500}
                value={form.address}
                onChange={(e) => updateField('address', e.target.value)}
                placeholder="Enter address"
                className={inputClass}
              />
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1F3A] px-5 py-2.5 text-sm font-extrabold text-amber-400 transition hover:bg-slate-800 disabled:opacity-60"
            >
              {saving && <Loader2 size={16} className="animate-spin" />}
              {saving ? 'Saving...' : editingDriver ? 'Update Driver' : 'Save Driver'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function DriverManagementPanel() {
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState(null);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadDrivers = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await apiClient.get('/admin/drivers');

      setDrivers(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (err) {
      setError(
        getErrorMessage(err, 'Failed to load drivers.')
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDrivers();
  }, [loadDrivers]);

  const stats = useMemo(() => {
    const active = drivers.filter(
      (driver) => driver.status === 'ACTIVE'
    ).length;

    const inactive = drivers.filter(
      (driver) => driver.status === 'INACTIVE'
    ).length;

    return {
      total: drivers.length,
      active,
      inactive,
    };
  }, [drivers]);

  const filteredDrivers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return drivers.filter((driver) => {
      const matchesStatus =
        statusFilter === 'ALL' || driver.status === statusFilter;

      const matchesSearch =
        !query ||
        (driver.driverName || '').toLowerCase().includes(query) ||
        (driver.phone || '').toLowerCase().includes(query) ||
        (driver.licenseNumber || '').toLowerCase().includes(query);

      return matchesStatus && matchesSearch;
    });
  }, [drivers, search, statusFilter]);

  const openAddModal = () => {
    setEditingDriver(null);
    setModalOpen(true);
    setError('');
    setSuccess('');
  };

  const openEditModal = (driver) => {
    setEditingDriver(driver);
    setModalOpen(true);
    setError('');
    setSuccess('');
  };

  const handleSaveDriver = async (payload) => {
    setSaving(true);

    try {
      if (editingDriver) {
        await apiClient.put(
          `/admin/drivers/${editingDriver.id}`,
          payload
        );

        setSuccess('Driver details updated successfully.');
      } else {
        await apiClient.post('/admin/drivers', payload);

        setSuccess('New driver added successfully.');
      }

      setModalOpen(false);
      setEditingDriver(null);

      await loadDrivers();
    } catch (err) {
      throw new Error(
        getErrorMessage(err, 'Could not save driver.')
      );
    } finally {
      setSaving(false);
    }
  };

  const handleStatusToggle = async (driver) => {
    const nextStatus =
      driver.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';

    const confirmed = window.confirm(
      `Are you sure you want to mark ${driver.driverName} as ${nextStatus}?`
    );

    if (!confirmed) return;

    setUpdatingId(driver.id);
    setError('');
    setSuccess('');

    try {
      await apiClient.put(
        `/admin/drivers/${driver.id}/status`,
        null,
        {
          params: { status: nextStatus },
        }
      );

      setSuccess(
        `${driver.driverName} is now ${nextStatus.toLowerCase()}.`
      );

      await loadDrivers();
    } catch (err) {
      setError(
        getErrorMessage(err, 'Could not update driver status.')
      );
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard
          title="Total Drivers"
          value={stats.total}
          icon={Users}
          color="bg-blue-50 text-blue-700"
        />

        <StatCard
          title="Active Drivers"
          value={stats.active}
          icon={CheckCircle2}
          color="bg-emerald-50 text-emerald-700"
        />

        <StatCard
          title="Inactive Drivers"
          value={stats.inactive}
          icon={XCircle}
          color="bg-rose-50 text-rose-700"
        />
      </div>

      {/* Main Panel */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {/* Toolbar */}
        <div className="flex flex-col gap-4 border-b border-slate-200 p-4 sm:p-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-base font-black text-[#0B1F3A]">
                Driver Directory
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Manage driver profiles, licenses and availability.
              </p>
            </div>

            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1F3A] px-4 py-2.5 text-xs font-extrabold text-amber-400 transition hover:bg-slate-800"
            >
              <UserPlus size={16} />
              Add New Driver
            </button>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, phone or license number..."
                className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pl-10 pr-4 text-xs outline-none transition focus:border-amber-400 focus:bg-white"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-bold text-[#0B1F3A] outline-none focus:border-amber-400"
            >
              <option value="ALL">All Drivers</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>

            <button
              type="button"
              onClick={loadDrivers}
              disabled={loading}
              title="Refresh drivers"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-[#0B1F3A] transition hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={15}
                className={loading ? 'animate-spin' : ''}
              />
              Refresh
            </button>
          </div>
        </div>

        {/* Feedback */}
        {error && (
          <div className="mx-4 mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 sm:mx-5">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mx-4 mt-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-700 sm:mx-5">
            <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
            <span>{success}</span>
            <button
              type="button"
              onClick={() => setSuccess('')}
              className="ml-auto"
            >
              <X size={14} />
            </button>
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-4">Driver</th>
                <th className="px-5 py-4">Contact</th>
                <th className="px-5 py-4">License Details</th>
                <th className="px-5 py-4">Address</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="6" className="py-16 text-center">
                    <Loader2
                      size={26}
                      className="mx-auto animate-spin text-amber-500"
                    />
                    <p className="mt-3 text-xs font-semibold text-slate-500">
                      Loading drivers...
                    </p>
                  </td>
                </tr>
              ) : filteredDrivers.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-16 text-center">
                    <Users
                      size={30}
                      className="mx-auto text-slate-300"
                    />
                    <p className="mt-3 font-bold text-slate-600">
                      No drivers found
                    </p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      Try changing your search or add a new driver.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredDrivers.map((driver) => (
                  <tr
                    key={driver.id}
                    className="transition hover:bg-amber-50/30"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0B1F3A] text-sm font-black text-amber-400">
                          {(driver.driverName || 'D')
                            .charAt(0)
                            .toUpperCase()}
                        </div>

                        <div>
                          <p className="font-extrabold text-[#0B1F3A]">
                            {driver.driverName}
                          </p>
                          <p className="mt-1 text-[10px] text-slate-400">
                            Driver ID: #{driver.id}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 font-semibold text-slate-700">
                        <Phone size={13} className="text-slate-400" />
                        {driver.phone || '—'}
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 font-bold text-[#0B1F3A]">
                        <IdCard size={14} className="text-slate-400" />
                        {driver.licenseNumber || '—'}
                      </div>

                      <div className="mt-1 flex items-center gap-1.5 text-[10px] text-slate-500">
                        <CalendarDays size={12} />
                        Expires: {formatDate(driver.licenseExpiryDate)}
                      </div>
                    </td>

                    <td className="max-w-[180px] px-5 py-4">
                      <div className="flex items-start gap-1.5 text-slate-600">
                        <MapPin size={13} className="mt-0.5 shrink-0 text-slate-400" />
                        <span className="line-clamp-2">
                          {driver.address || 'Not provided'}
                        </span>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-extrabold ${
                          driver.status === 'ACTIVE'
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : 'border-rose-200 bg-rose-50 text-rose-700'
                        }`}
                      >
                        {driver.status === 'ACTIVE' ? (
                          <CheckCircle2 size={11} />
                        ) : (
                          <XCircle size={11} />
                        )}
                        {driver.status || 'UNKNOWN'}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(driver)}
                          title="Edit driver"
                          className="rounded-lg border border-amber-200 bg-amber-50 p-2 text-amber-800 transition hover:bg-amber-100"
                        >
                          <Pencil size={14} />
                        </button>

                        <button
                          type="button"
                          disabled={updatingId === driver.id}
                          onClick={() => handleStatusToggle(driver)}
                          title={
                            driver.status === 'ACTIVE'
                              ? 'Deactivate driver'
                              : 'Activate driver'
                          }
                          className={`min-w-[88px] rounded-lg border px-2.5 py-2 text-[10px] font-extrabold transition disabled:opacity-50 ${
                            driver.status === 'ACTIVE'
                              ? 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                              : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          }`}
                        >
                          {updatingId === driver.id
                            ? 'Updating...'
                            : driver.status === 'ACTIVE'
                              ? 'Deactivate'
                              : 'Activate'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        {!loading && (
          <div className="flex flex-col gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[11px] font-medium text-slate-500">
              Showing{' '}
              <strong className="text-[#0B1F3A]">
                {filteredDrivers.length}
              </strong>{' '}
              of{' '}
              <strong className="text-[#0B1F3A]">
                {drivers.length}
              </strong>{' '}
              drivers
            </p>

            <p className="flex items-center gap-1 text-[10px] text-slate-400">
              <Clock size={12} />
              Data synced with Tourflo backend
            </p>
          </div>
        )}
      </div>

      <DriverModal
        open={modalOpen}
        editingDriver={editingDriver}
        onClose={() => {
          if (!saving) {
            setModalOpen(false);
            setEditingDriver(null);
          }
        }}
        onSave={handleSaveDriver}
        saving={saving}
      />
    </div>
  );
}
