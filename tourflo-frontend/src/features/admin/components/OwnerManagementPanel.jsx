
import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw, Search, Download, UserRound, CarFront, FileText } from 'lucide-react';
import apiClient from '../../../api/apiClient';

const statusStyle = {
  APPROVED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  REJECTED: 'bg-rose-50 text-rose-700 border-rose-200',
  PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
};

function Status({ value }) {
  const status = value || 'PENDING';
  return (
    <span className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-extrabold ${statusStyle[status] || statusStyle.PENDING}`}>
      {status}
    </span>
  );
}

export default function OwnerManagementPanel() {
  const [tab, setTab] = useState('owners');
  const [owners, setOwners] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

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
      setError(err.response?.data?.message || 'Unable to load owner management data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const downloadDocument = async (id) => {
    try {
      const response = await apiClient.get(`/admin/documents/${id}/download`, {
        responseType: 'blob',
      });

      const url = URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      link.download = `tourflo-document-${id}`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch {
      alert('Document download failed.');
    }
  };

  const filtered = (items, fields) =>
    items.filter((item) =>
      fields.some((field) =>
        String(item[field] || '').toLowerCase().includes(search.toLowerCase())
      )
    );

  const tabs = [
    { id: 'owners', label: 'Owners', count: owners.length, icon: UserRound },
    { id: 'vehicles', label: 'Vehicles', count: vehicles.length, icon: CarFront },
    { id: 'documents', label: 'Documents', count: documents.length, icon: FileText },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-black text-[#0B1F3A]">Owner Management</h2>
          <p className="mt-1 text-xs text-slate-500">
            Manage partner profiles, vehicles and verification documents.
          </p>
        </div>
        <button
          onClick={loadData}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1F3A] px-4 py-2.5 text-xs font-bold text-white disabled:opacity-50"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {tabs.map(({ id, label, count, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`rounded-2xl border p-4 text-left transition ${
              tab === id
                ? 'border-amber-400 bg-amber-50'
                : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <Icon size={20} className="text-[#0B1F3A]" />
              <span className="text-xl font-black text-[#0B1F3A]">{count}</span>
            </div>
            <p className="mt-3 text-xs font-extrabold text-slate-600">{label}</p>
          </button>
        ))}
      </div>

      <div className="relative">
        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={`Search ${tab}...`}
          className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-4 text-xs outline-none focus:border-amber-400"
        />
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Loading records...
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-[10px] uppercase text-slate-500">
                {tab === 'owners' && (
                  <tr>
                    <th className="p-4">Owner</th>
                    <th className="p-4">Business</th>
                    <th className="p-4">City</th>
                    <th className="p-4">PAN / GST</th>
                    <th className="p-4">Verification</th>
                  </tr>
                )}
                {tab === 'vehicles' && (
                  <tr>
                    <th className="p-4">Vehicle</th>
                    <th className="p-4">Registration</th>
                    <th className="p-4">Owner</th>
                    <th className="p-4">Capacity</th>
                    <th className="p-4">Verification</th>
                  </tr>
                )}
                {tab === 'documents' && (
                  <tr>
                    <th className="p-4">Document</th>
                    <th className="p-4">Owner ID</th>
                    <th className="p-4">Vehicle ID</th>
                    <th className="p-4">Uploaded file</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Action</th>
                  </tr>
                )}
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tab === 'owners' && filtered(owners, ['name', 'email', 'phone', 'businessName', 'city']).map((o) => (
                  <tr key={o.id}>
                    <td className="p-4">
                      <p className="font-extrabold text-[#0B1F3A]">{o.name}</p>
                      <p className="mt-1 text-slate-500">{o.email}</p>
                      <p className="text-slate-500">{o.phone}</p>
                    </td>
                    <td className="p-4">{o.businessName || o.ownerType}</td>
                    <td className="p-4">{o.city || '—'}</td>
                    <td className="p-4">{o.panNumber || '—'}<br />{o.gstNumber || '—'}</td>
                    <td className="p-4"><Status value={o.verificationStatus} /></td>
                  </tr>
                ))}

                {tab === 'vehicles' && filtered(vehicles, ['ownerName', 'registrationNumber', 'vehicleName', 'vehicleModel', 'vehicleCategory']).map((v) => (
                  <tr key={v.id}>
                    <td className="p-4">
                      <p className="font-extrabold text-[#0B1F3A]">{v.vehicleName || v.vehicleCategory}</p>
                      <p className="text-slate-500">{v.vehicleModel}</p>
                    </td>
                    <td className="p-4 font-bold">{v.registrationNumber}</td>
                    <td className="p-4">{v.ownerName} <span className="text-slate-400">#{v.ownerId}</span></td>
                    <td className="p-4">{v.seatingCapacity}</td>
                    <td className="p-4"><Status value={v.verificationStatus} /></td>
                  </tr>
                ))}

                {tab === 'documents' && filtered(documents, ['documentType', 'originalFileName', 'verificationStatus']).map((d) => (
                  <tr key={d.id}>
                    <td className="p-4 font-extrabold">{d.documentType}</td>
                    <td className="p-4">#{d.ownerId}</td>
                    <td className="p-4">{d.vehicleId ? `#${d.vehicleId}` : 'Owner KYC'}</td>
                    <td className="p-4 max-w-48 truncate">{d.originalFileName}</td>
                    <td className="p-4"><Status value={d.verificationStatus} /></td>
                    <td className="p-4">
                      <button
                        onClick={() => downloadDocument(d.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 font-bold hover:bg-slate-50"
                      >
                        <Download size={13} /> Download
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!loading && (
            <div className="border-t border-slate-100 p-5 text-center text-xs text-slate-400">
              {tab === 'owners' && owners.length === 0 && 'No owners registered yet.'}
              {tab === 'vehicles' && vehicles.length === 0 && 'No vehicles registered yet.'}
              {tab === 'documents' && documents.length === 0 && 'No documents uploaded yet.'}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
