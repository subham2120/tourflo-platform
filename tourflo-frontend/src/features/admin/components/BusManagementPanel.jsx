
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BusFront,
  Plus,
  Search,
  RefreshCw,
  Pencil,
  X,
  Users,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Hash,
  Settings2,
  Armchair,
} from 'lucide-react';

import apiClient from '../../../api/apiClient';

const EMPTY_FORM = {
  registrationNumber: '',
  busName: '',
  busModel: '',
  seatingCapacity: '',
  busType: '',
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

function BusModal({
  open,
  editingBus,
  onClose,
  onSave,
  saving,
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!open) return;

    setForm(
      editingBus
        ? {
            registrationNumber: editingBus.registrationNumber || '',
            busName: editingBus.busName || '',
            busModel: editingBus.busModel || '',
            seatingCapacity: editingBus.seatingCapacity ?? '',
            busType: editingBus.busType || '',
          }
        : EMPTY_FORM
    );

    setFormError('');
  }, [open, editingBus]);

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

    const capacity = Number(form.seatingCapacity);

    const payload = {
      registrationNumber: form.registrationNumber.trim().toUpperCase(),
      busName: form.busName.trim(),
      busModel: form.busModel.trim(),
      seatingCapacity: capacity,
      busType: form.busType.trim(),
    };

    if (!payload.registrationNumber) {
      setFormError('Registration number is required.');
      return;
    }

    if (!Number.isInteger(capacity) || capacity < 1) {
      setFormError('Enter a valid seating capacity.');
      return;
    }

    try {
      await onSave(payload);
    } catch (error) {
      setFormError(error.message || 'Unable to save bus.');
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
              {editingBus ? 'Edit Bus Details' : 'Register New Bus'}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Enter the vehicle registration and capacity details.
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
                Registration Number *
              </label>
              <input
                required
                maxLength={30}
                value={form.registrationNumber}
                onChange={(e) =>
                  updateField('registrationNumber', e.target.value)
                }
                placeholder="Example: WB 06 AB 1234"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Bus Name
              </label>
              <input
                maxLength={100}
                value={form.busName}
                onChange={(e) => updateField('busName', e.target.value)}
                placeholder="Example: Tourflo Express"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Bus Model
              </label>
              <input
                maxLength={100}
                value={form.busModel}
                onChange={(e) => updateField('busModel', e.target.value)}
                placeholder="Example: Volvo 9600"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Seating Capacity *
              </label>
              <input
                required
                type="number"
                min="1"
                step="1"
                value={form.seatingCapacity}
                onChange={(e) =>
                  updateField('seatingCapacity', e.target.value)
                }
                placeholder="Example: 40"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                Bus Type
              </label>
              <input
                maxLength={50}
                value={form.busType}
                onChange={(e) => updateField('busType', e.target.value)}
                placeholder="Example: AC Sleeper"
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
              {saving ? 'Saving...' : editingBus ? 'Update Bus' : 'Register Bus'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function BusManagementPanel() {
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingBus, setEditingBus] = useState(null);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadBuses = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await apiClient.get('/admin/buses');

      setBuses(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (err) {
      setError(
        getErrorMessage(err, 'Failed to load buses.')
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBuses();
  }, [loadBuses]);

  const stats = useMemo(() => {
    const available = buses.filter(
      (bus) => bus.status === 'AVAILABLE'
    ).length;

    const maintenance = buses.filter(
      (bus) => bus.status === 'MAINTENANCE'
    ).length;

    return {
      total: buses.length,
      available,
      other: buses.length - available - maintenance,
      maintenance,
    };
  }, [buses]);

  const filteredBuses = useMemo(() => {
    const query = search.trim().toLowerCase();

    return buses.filter((bus) => {
      const matchesStatus =
        statusFilter === 'ALL' || bus.status === statusFilter;

      const matchesSearch =
        !query ||
        (bus.registrationNumber || '').toLowerCase().includes(query) ||
        (bus.busName || '').toLowerCase().includes(query) ||
        (bus.busModel || '').toLowerCase().includes(query) ||
        (bus.busType || '').toLowerCase().includes(query);

      return matchesStatus && matchesSearch;
    });
  }, [buses, search, statusFilter]);

  const openAddModal = () => {
    setEditingBus(null);
    setModalOpen(true);
    setError('');
    setSuccess('');
  };

  const openEditModal = (bus) => {
    setEditingBus(bus);
    setModalOpen(true);
    setError('');
    setSuccess('');
  };

  const handleSaveBus = async (payload) => {
    setSaving(true);

    try {
      if (editingBus) {
        await apiClient.put(
          `/admin/buses/${editingBus.id}`,
          payload
        );

        setSuccess('Bus details updated successfully.');
      } else {
        await apiClient.post('/admin/buses', payload);

        setSuccess('New bus registered successfully.');
      }

      setModalOpen(false);
      setEditingBus(null);

      await loadBuses();
    } catch (err) {
      throw new Error(
        getErrorMessage(err, 'Could not save bus.')
      );
    } finally {
      setSaving(false);
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'AVAILABLE':
        return 'border-emerald-200 bg-emerald-50 text-emerald-700';

      case 'MAINTENANCE':
        return 'border-rose-200 bg-rose-50 text-rose-700';

      default:
        return 'border-amber-200 bg-amber-50 text-amber-800';
    }
  };

  return (
    <div className="space-y-5">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard
          title="Total Buses"
          value={stats.total}
          icon={BusFront}
          color="bg-blue-50 text-blue-700"
        />

        <StatCard
          title="Available Buses"
          value={stats.available}
          icon={CheckCircle2}
          color="bg-emerald-50 text-emerald-700"
        />

        <StatCard
          title="Maintenance"
          value={stats.maintenance}
          icon={Settings2}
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
                Bus Register
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Manage registered buses, vehicle details and capacity.
              </p>
            </div>

            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1F3A] px-4 py-2.5 text-xs font-extrabold text-amber-400 transition hover:bg-slate-800"
            >
              <Plus size={16} />
              Register New Bus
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
                placeholder="Search registration, name or model..."
                className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pl-10 pr-4 text-xs outline-none transition focus:border-amber-400 focus:bg-white"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-bold text-[#0B1F3A] outline-none focus:border-amber-400"
            >
              <option value="ALL">All Buses</option>
              <option value="AVAILABLE">Available</option>
              <option value="MAINTENANCE">Maintenance</option>
            </select>

            <button
              type="button"
              onClick={loadBuses}
              disabled={loading}
              title="Refresh buses"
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
                <th className="px-5 py-4">Vehicle</th>
                <th className="px-5 py-4">Registration</th>
                <th className="px-5 py-4">Model & Type</th>
                <th className="px-5 py-4">Capacity</th>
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
                      Loading buses...
                    </p>
                  </td>
                </tr>
              ) : filteredBuses.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-16 text-center">
                    <BusFront
                      size={30}
                      className="mx-auto text-slate-300"
                    />
                    <p className="mt-3 font-bold text-slate-600">
                      No buses found
                    </p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      Try changing your search or register a new bus.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredBuses.map((bus) => (
                  <tr
                    key={bus.id}
                    className="transition hover:bg-amber-50/30"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0B1F3A] text-amber-400">
                          <BusFront size={19} />
                        </div>

                        <div>
                          <p className="font-extrabold text-[#0B1F3A]">
                            {bus.busName || 'Unnamed Bus'}
                          </p>
                          <p className="mt-1 text-[10px] text-slate-400">
                            Bus ID: #{bus.id}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 font-extrabold text-[#0B1F3A]">
                        <Hash size={13} className="text-slate-400" />
                        {bus.registrationNumber}
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-bold text-slate-700">
                        {bus.busModel || 'Model not provided'}
                      </p>
                      <p className="mt-1 text-[10px] text-slate-500">
                        {bus.busType || 'Type not provided'}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 font-extrabold text-[#0B1F3A]">
                        <Armchair size={15} className="text-slate-400" />
                        {bus.seatingCapacity ?? '—'} Seats
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] font-extrabold ${getStatusStyle(bus.status)}`}
                      >
                        {bus.status || 'UNKNOWN'}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => openEditModal(bus)}
                        title="Edit bus"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[10px] font-extrabold text-amber-800 transition hover:bg-amber-100"
                      >
                        <Pencil size={13} />
                        Edit
                      </button>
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
                {filteredBuses.length}
              </strong>{' '}
              of{' '}
              <strong className="text-[#0B1F3A]">
                {buses.length}
              </strong>{' '}
              buses
            </p>

            <p className="flex items-center gap-1 text-[10px] text-slate-400">
              <Users size={12} />
              Fleet records synced with Tourflo backend
            </p>
          </div>
        )}
      </div>

      <BusModal
        open={modalOpen}
        editingBus={editingBus}
        onClose={() => {
          if (!saving) {
            setModalOpen(false);
            setEditingBus(null);
          }
        }}
        onSave={handleSaveBus}
        saving={saving}
      />
    </div>
  );
}
