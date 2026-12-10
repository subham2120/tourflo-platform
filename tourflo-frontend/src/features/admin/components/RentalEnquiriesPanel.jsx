
import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  RefreshCw,
  Eye,
  X,
  Phone,
  Calendar,
  MapPin,
  ClipboardList,
  Save,
  AlertCircle,
} from 'lucide-react';
import apiClient from '../../../api/apiClient';

const STATUSES = [
  'SUBMITTED',
  'CONTACTED',
  'QUOTE_SENT',
  'CONFIRMED',
  'CLOSED',
  'REJECTED',
];

const formatDate = (value) => {
  if (!value) return '-';
  return String(value).replace('T', ' ').slice(0, 16);
};

function DetailRow({ label, value }) {
  return (
    <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
      <p className="text-[10px] uppercase font-extrabold tracking-wide text-slate-400">
        {label}
      </p>
      <p className="text-sm font-bold text-slate-800 mt-1 break-words">
        {value || '-'}
      </p>
    </div>
  );
}

export default function RentalEnquiriesPanel() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const [selected, setSelected] = useState(null);
  const [editStatus, setEditStatus] = useState('SUBMITTED');
  const [editNotes, setEditNotes] = useState('');

  const loadEnquiries = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await apiClient.get('/admin/rentals/enquiries');
      setEnquiries(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Could not load rental enquiries.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEnquiries();
  }, []);

  const filteredEnquiries = useMemo(() => {
    const query = search.trim().toLowerCase();

    return enquiries.filter((item) => {
      const matchesStatus =
        statusFilter === 'ALL' || item.status === statusFilter;

      const matchesSearch =
        !query ||
        String(item.id).includes(query) ||
        (item.customerName || '').toLowerCase().includes(query) ||
        (item.phoneOrEmail || '').toLowerCase().includes(query) ||
        (item.pickupLocation || '').toLowerCase().includes(query) ||
        (item.dropLocation || '').toLowerCase().includes(query) ||
        (item.city || '').toLowerCase().includes(query);

      return matchesStatus && matchesSearch;
    });
  }, [enquiries, search, statusFilter]);

  const openDetails = (item) => {
    setSelected(item);
    setEditStatus(item.status || 'SUBMITTED');
    setEditNotes(item.adminNotes || '');
    setMessage('');
  };

  const saveChanges = async () => {
    if (!selected) return;

    setSaving(true);
    setError('');
    setMessage('');

    try {
      const response = await apiClient.put(
        `/admin/rentals/enquiries/${selected.id}`,
        {
          status: editStatus,
          adminNotes: editNotes,
        }
      );

      const updated = response.data;

      setEnquiries((previous) =>
        previous.map((item) =>
          item.id === updated.id ? updated : item
        )
      );

      setSelected(updated);
      setEditStatus(updated.status);
      setEditNotes(updated.adminNotes || '');
      setMessage('Enquiry updated successfully.');
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Could not update rental enquiry.'
      );
    } finally {
      setSaving(false);
    }
  };

  const countStatus = (status) =>
    enquiries.filter((item) => item.status === status).length;

  return (
    <div className="space-y-5">

      {/* Overview Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <p className="text-xs text-slate-500 font-bold">Total Enquiries</p>
          <p className="text-2xl font-black text-[#0B1F3A] mt-1">
            {enquiries.length}
          </p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <p className="text-xs text-slate-500 font-bold">Submitted</p>
          <p className="text-2xl font-black text-amber-600 mt-1">
            {countStatus('SUBMITTED')}
          </p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <p className="text-xs text-slate-500 font-bold">Quote Sent</p>
          <p className="text-2xl font-black text-blue-600 mt-1">
            {countStatus('QUOTE_SENT')}
          </p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200">
          <p className="text-xs text-slate-500 font-bold">Confirmed</p>
          <p className="text-2xl font-black text-emerald-600 mt-1">
            {countStatus('CONFIRMED')}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            size={15}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer, phone, pickup, destination or ID..."
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 text-xs"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-3 rounded-xl border border-slate-300 text-xs font-bold"
        >
          <option value="ALL">All Statuses</option>
          {STATUSES.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>

        <button
          type="button"
          onClick={loadEnquiries}
          className="px-4 py-3 rounded-xl bg-[#0B1F3A] text-white text-xs font-bold flex items-center justify-center gap-2"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
          <AlertCircle size={15} />
          {error}
        </div>
      )}

      {/* Enquiry Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100">
          <h2 className="font-extrabold text-[#0B1F3A]">
            Rental Enquiries
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            View complete customer and trip information.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Pickup → Destination</th>
                <th className="px-4 py-3">Passengers</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Details</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="8" className="py-10 text-center text-slate-500">
                    Loading rental enquiries...
                  </td>
                </tr>
              ) : filteredEnquiries.length === 0 ? (
                <tr>
                  <td colSpan="8" className="py-10 text-center text-slate-500">
                    No rental enquiries found.
                  </td>
                </tr>
              ) : (
                filteredEnquiries.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-extrabold">#{item.id}</td>

                    <td className="px-4 py-3 font-bold text-[#0B1F3A]">
                      {item.customerName || '-'}
                    </td>

                    <td className="px-4 py-3 whitespace-nowrap">
                      {item.phoneOrEmail || '-'}
                    </td>

                    <td className="px-4 py-3">
                      <div className="font-bold">
                        {item.pickupLocation || item.city || '-'}
                      </div>
                      <div className="text-slate-500">
                        → {item.dropLocation || '-'}
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      {item.passengerTier || '-'}
                    </td>

                    <td className="px-4 py-3 whitespace-nowrap">
                      {item.travelDateTime || '-'}
                    </td>

                    <td className="px-4 py-3">
                      <span className="px-2 py-1 rounded-full bg-amber-50 text-amber-800 font-extrabold">
                        {item.status}
                      </span>
                    </td>

                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => openDetails(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0B1F3A] text-white font-bold"
                      >
                        <Eye size={13} />
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Complete Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-3 sm:p-6"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSelected(null);
          }}
        >
          <div className="bg-white w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-3xl shadow-2xl">

            <div className="sticky top-0 bg-white border-b border-slate-200 p-5 flex items-center justify-between z-10">
              <div>
                <h2 className="font-extrabold text-lg text-[#0B1F3A]">
                  Rental Enquiry #{selected.id}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Submitted: {formatDate(selected.createdAt)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-5 sm:p-7 space-y-6">

              {/* Customer Details */}
              <section>
                <h3 className="font-extrabold text-[#0B1F3A] mb-3 flex items-center gap-2">
                  <Phone size={16} />
                  Customer Details
                </h3>

                <div className="grid sm:grid-cols-3 gap-3">
                  <DetailRow label="Customer Name" value={selected.customerName} />
                  <DetailRow label="Phone / WhatsApp" value={selected.phoneOrEmail} />
                  <DetailRow label="City" value={selected.city} />
                </div>
              </section>

              {/* Trip Details */}
              <section>
                <h3 className="font-extrabold text-[#0B1F3A] mb-3 flex items-center gap-2">
                  <MapPin size={16} />
                  Complete Trip Details
                </h3>

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <DetailRow label="Trip Scope" value={selected.tripScope} />
                  <DetailRow label="Trip Mode" value={selected.tripMode} />
                  <DetailRow label="Pickup Location" value={selected.pickupLocation || selected.city} />
                  <DetailRow label="Drop Destination" value={selected.dropLocation} />
                  <DetailRow label="Travel Date & Time" value={selected.travelDateTime} />
                  <DetailRow label="Passenger Category" value={selected.passengerTier} />
                  <DetailRow label="Purpose" value={selected.tripPurpose} />
                </div>

                <div className="mt-3 rounded-xl border border-slate-200 p-4">
                  <p className="text-[10px] uppercase font-extrabold tracking-wide text-slate-400">
                    Original Enquiry Details
                  </p>
                  <p className="text-sm text-slate-700 mt-2 whitespace-pre-wrap">
                    {selected.details || 'No additional details.'}
                  </p>
                </div>
              </section>

              {/* Admin Controls */}
              <section className="rounded-2xl bg-slate-50 border border-slate-200 p-4 sm:p-5">
                <h3 className="font-extrabold text-[#0B1F3A] mb-4 flex items-center gap-2">
                  <ClipboardList size={16} />
                  Admin Follow-up
                </h3>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-2">
                      Enquiry Status
                    </label>

                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value)}
                      className="w-full px-3 py-3 rounded-xl border border-slate-300 bg-white text-sm font-bold"
                    >
                      {STATUSES.map((status) => (
                        <option key={status} value={status}>{status}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-2">
                      Internal Admin Notes
                    </label>

                    <textarea
                      rows="4"
                      maxLength="4000"
                      value={editNotes}
                      onChange={(e) => setEditNotes(e.target.value)}
                      placeholder="Add quotation details, customer preferences, follow-up notes..."
                      className="w-full px-3 py-3 rounded-xl border border-slate-300 bg-white text-sm"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 mt-4">
                  <a
                    href={`tel:${selected.phoneOrEmail || ''}`}
                    className="inline-flex items-center gap-2 text-sm font-bold text-emerald-700"
                  >
                    <Phone size={15} />
                    Call Customer
                  </a>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={saveChanges}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 text-sm font-extrabold"
                  >
                    <Save size={15} />
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>

                {message && (
                  <p className="mt-3 text-sm font-bold text-emerald-700">
                    {message}
                  </p>
                )}
              </section>

            </div>
          </div>
        </div>
      )}
    </div>
  );
}
