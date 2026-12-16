import React, { useCallback, useEffect, useState } from 'react';
import {
  RefreshCw,
  Search,
  Download,
  UserRound,
  CarFront,
  FileText,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from 'lucide-react';
import apiClient from '../../../api/apiClient';

const statusStyle = {
  APPROVED: 'bg-emerald-50 text-emerald-700 border-emerald-300',
  REJECTED: 'bg-rose-50 text-rose-700 border-rose-300',
  PENDING: 'bg-amber-50 text-amber-800 border-amber-300',
};

function Status({ value }) {
  const status = (value || 'PENDING').toUpperCase();
  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold ${
        statusStyle[status] || statusStyle.PENDING
      }`}
    >
      {status}
    </span>
  );
}

export default function OwnerManagementPanel({ mode = 'owners' }) {
  const [tab, setTab] = useState(mode === 'documents' ? 'documents' : 'owners');
  const [owners, setOwners] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [updatingDocId, setUpdatingDocId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setTab(mode === 'documents' ? 'documents' : 'owners');
    setSearch('');
  }, [mode]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [ownerRes, vehicleRes, documentRes] = await Promise.all([
        apiClient.get('/admin/owners'),
        apiClient.get('/admin/vehicles'),
        apiClient.get('/admin/documents'),
      ]);

      setOwners(Array.isArray(ownerRes.data) ? ownerRes.data : []);
      setVehicles(Array.isArray(vehicleRes.data) ? vehicleRes.data : []);
      setDocuments(Array.isArray(documentRes.data) ? documentRes.data : []);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load owner management data.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const downloadDocument = async (id, fileName) => {
    try {
      const response = await apiClient.get(`/admin/documents/${id}/download`, {
        responseType: 'blob',
      });

      const url = URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName || `tourflo-document-${id}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch {
      alert('Document download failed.');
    }
  };

  const updateVerification = async (document, status) => {
    let remarks = '';

    if (status === 'REJECTED') {
      remarks = window.prompt('Enter rejection reason:') || '';
      if (!remarks.trim()) return;
    } else {
      if (!window.confirm(`Approve document ${document.documentType}?`)) return;
    }

    setUpdatingDocId(document.id);
    try {
      await apiClient.put(`/admin/documents/${document.id}/verification`, {
        status,
        remarks: remarks.trim(),
      });

      await loadData();
    } catch (err) {
      alert(err.response?.data?.message || 'Document verification failed.');
    } finally {
      setUpdatingDocId(null);
    }
  };

  const filtered = (items, fields) =>
    items.filter((item) =>
      fields.some((field) =>
        String(item[field] || '')
          .toLowerCase()
          .includes(search.toLowerCase())
      )
    );

  const tabs =
    mode === 'documents'
      ? [
          {
            id: 'documents',
            label: 'Documents',
            count: documents.length,
            icon: FileText,
          },
        ]
      : [
          { id: 'owners', label: 'Owners', count: owners.length, icon: UserRound },
          {
            id: 'vehicles',
            label: 'Vehicles',
            count: vehicles.length,
            icon: CarFront,
          },
        ];

  const filteredOwners = filtered(owners, [
    'name',
    'email',
    'phone',
    'businessName',
    'city',
  ]);
  const filteredVehicles = filtered(vehicles, [
    'ownerName',
    'registrationNumber',
    'vehicleName',
    'vehicleModel',
    'vehicleCategory',
  ]);
  const filteredDocuments = filtered(documents, [
    'documentType',
    'originalFileName',
    'verificationStatus',
  ]);

  return (
    <div className="space-y-4">
      {/* Mode Tabs (hidden on documents page) */}
      {mode !== 'documents' && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {tabs.map(({ id, label, count, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`rounded-xl border p-3.5 text-left transition ${
                tab === id
                  ? 'border-amber-400 bg-amber-50/70'
                  : 'border-slate-300 bg-white hover:border-amber-400'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0B1F3A] text-amber-400">
                  <Icon size={17} />
                </div>
                <span className="text-2xl font-black text-[#0B1F3A]">{count}</span>
              </div>
              <p className="mt-2 text-xs font-extrabold text-[#0B1F3A]">{label}</p>
            </button>
          ))}
        </div>
      )}

      {/* Search Bar */}
      <div className="relative">
        <Search
          size={14}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={
            mode === 'documents'
              ? 'Search document type, filename or status...'
              : `Search ${tab}...`
          }
          className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-4 text-xs text-[#0B1F3A] outline-none transition focus:border-amber-400"
        />
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
          <AlertCircle size={15} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white p-10 text-xs font-semibold text-slate-500">
          <RefreshCw size={16} className="animate-spin text-[#0B1F3A]" />
          <span>Loading records...</span>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-300 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-100 text-[11px] uppercase text-slate-600">
                {tab === 'owners' && (
                  <tr>
                    <th className="px-4 py-3">Owner</th>
                    <th className="px-4 py-3">Business</th>
                    <th className="px-4 py-3">City</th>
                    <th className="px-4 py-3">PAN / GST</th>
                    <th className="px-4 py-3">Verification</th>
                  </tr>
                )}
                {tab === 'vehicles' && (
                  <tr>
                    <th className="px-4 py-3">Vehicle</th>
                    <th className="px-4 py-3">Registration</th>
                    <th className="px-4 py-3">Owner</th>
                    <th className="px-4 py-3">Capacity</th>
                    <th className="px-4 py-3">Verification</th>
                  </tr>
                )}
                {tab === 'documents' && (
                  <tr>
                    <th className="px-4 py-3">Document</th>
                    <th className="px-4 py-3">Owner ID</th>
                    <th className="px-4 py-3">Vehicle ID</th>
                    <th className="px-4 py-3">Uploaded File</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                )}
              </thead>
              <tbody className="divide-y divide-slate-200/70">
                {tab === 'owners' &&
                  filteredOwners.map((o) => (
                    <tr key={o.id} className="transition hover:bg-amber-50/30">
                      <td className="px-4 py-3">
                        <p className="font-extrabold text-[#0B1F3A]">{o.name}</p>
                        <p className="text-[11px] text-slate-500">{o.email}</p>
                        <p className="text-[11px] text-slate-500">{o.phone}</p>
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-700">
                        {o.businessName || o.ownerType || '—'}
                      </td>
                      <td className="px-4 py-3 text-slate-700">{o.city || '—'}</td>
                      <td className="px-4 py-3 font-mono text-[11px] text-slate-600">
                        <div>{o.panNumber || '—'}</div>
                        <div>{o.gstNumber || '—'}</div>
                      </td>
                      <td className="px-4 py-3">
                        <Status value={o.verificationStatus} />
                      </td>
                    </tr>
                  ))}

                {tab === 'vehicles' &&
                  filteredVehicles.map((v) => (
                    <tr key={v.id} className="transition hover:bg-amber-50/30">
                      <td className="px-4 py-3">
                        <p className="font-extrabold text-[#0B1F3A]">
                          {v.vehicleName || v.vehicleCategory}
                        </p>
                        <p className="text-[11px] text-slate-500">{v.vehicleModel}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-md bg-[#0B1F3A] px-2 py-0.5 font-mono text-[11px] font-extrabold text-amber-400">
                          {v.registrationNumber}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-700">
                        {v.ownerName}{' '}
                        <span className="text-slate-400">#{v.ownerId}</span>
                      </td>
                      <td className="px-4 py-3 font-bold text-slate-700">
                        {v.seatingCapacity ? `${v.seatingCapacity} seats` : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <Status value={v.verificationStatus} />
                      </td>
                    </tr>
                  ))}

                {tab === 'documents' &&
                  filteredDocuments.map((d) => {
                    const isUpdating = updatingDocId === d.id;
                    const docStatus = (d.verificationStatus || 'PENDING').toUpperCase();

                    return (
                      <tr key={d.id} className="transition hover:bg-amber-50/30">
                        <td className="px-4 py-3 font-extrabold text-[#0B1F3A]">
                          {d.documentType}
                        </td>
                        <td className="px-4 py-3 font-bold text-slate-600">
                          #{d.ownerId}
                        </td>
                        <td className="px-4 py-3">
                          {d.vehicleId ? (
                            <span className="rounded bg-slate-100 px-2 py-0.5 font-bold text-[#0B1F3A]">
                              #{d.vehicleId}
                            </span>
                          ) : (
                            <span className="text-slate-500">Owner KYC</span>
                          )}
                        </td>
                        <td className="max-w-48 truncate px-4 py-3 font-medium text-slate-700">
                          {d.originalFileName || '—'}
                          {d.adminRemarks && (
                            <p className="mt-0.5 truncate text-[10px] font-semibold text-rose-600">
                              Remarks: {d.adminRemarks}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <Status value={docStatus} />
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => downloadDocument(d.id, d.originalFileName)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#0B1F3A] transition hover:border-[#0B1F3A]"
                            >
                              <Download size={12} />
                              <span>Download</span>
                            </button>

                            <button
                              type="button"
                              disabled={isUpdating || docStatus === 'APPROVED'}
                              onClick={() => updateVerification(d, 'APPROVED')}
                              className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-extrabold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-40"
                            >
                              <CheckCircle2 size={12} />
                              <span>Approve</span>
                            </button>

                            <button
                              type="button"
                              disabled={isUpdating || docStatus === 'REJECTED'}
                              onClick={() => updateVerification(d, 'REJECTED')}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-300 bg-rose-50 px-2.5 py-1.5 text-[11px] font-extrabold text-rose-700 transition hover:bg-rose-100 disabled:opacity-40"
                            >
                              <XCircle size={12} />
                              <span>Reject</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>

          {!loading && (
            <>
              {tab === 'owners' && filteredOwners.length === 0 && (
                <div className="border-t border-slate-100 p-6 text-center text-xs text-slate-400">
                  {owners.length === 0
                    ? 'No owners registered yet.'
                    : 'No owners match your search.'}
                </div>
              )}
              {tab === 'vehicles' && filteredVehicles.length === 0 && (
                <div className="border-t border-slate-100 p-6 text-center text-xs text-slate-400">
                  {vehicles.length === 0
                    ? 'No vehicles registered yet.'
                    : 'No vehicles match your search.'}
                </div>
              )}
              {tab === 'documents' && filteredDocuments.length === 0 && (
                <div className="border-t border-slate-100 p-6 text-center text-xs text-slate-400">
                  {documents.length === 0
                    ? 'No documents uploaded yet.'
                    : 'No documents match your search.'}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
