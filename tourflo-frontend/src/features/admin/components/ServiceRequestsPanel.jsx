import React, { useState, useMemo } from 'react';
import PaginationBar from './PaginationBar';

const PAGE_SIZE = 6;

export default function ServiceRequestsPanel({ requests, onStatusChange }) {
  const [requestStatusFilter, setRequestStatusFilter] = useState('ALL');
  const [requestsPage, setRequestsPage] = useState(1);

  const filteredRequests = useMemo(() => {
    return requests.filter(
      (r) =>
        r.serviceType !== 'RENTALS' &&
        (requestStatusFilter === 'ALL' || r.status === requestStatusFilter)
    );
  }, [requests, requestStatusFilter]);

  const paginatedRequests = useMemo(() => {
    const start = (requestsPage - 1) * PAGE_SIZE;
    return filteredRequests.slice(start, start + PAGE_SIZE);
  }, [filteredRequests, requestsPage]);

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <select
          value={requestStatusFilter}
          onChange={(e) => {
            setRequestStatusFilter(e.target.value);
            setRequestsPage(1);
          }}
          className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs font-bold"
        >
          <option value="ALL">All Inquiry Statuses</option>
          <option value="SUBMITTED">SUBMITTED</option>
          <option value="CONTACTED">CONTACTED</option>
          <option value="CLOSED">CLOSED</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-slate-300 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200 text-slate-600 uppercase text-[11px]">
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Contact</th>
                <th className="py-3 px-4">Service Type</th>
                <th className="py-3 px-4">City</th>
                <th className="py-3 px-4">Details</th>
                <th className="py-3 px-4">Submitted</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70">
              {paginatedRequests.map((req) => (
                <tr key={req.id} className="hover:bg-slate-50 transition">
                  <td className="py-3 px-4 font-bold text-[#0B1F3A]">
                    {req.customerName}
                  </td>
                  <td className="py-3 px-4">{req.phoneOrEmail}</td>
                  <td className="py-3 px-4">
                    <span className="px-2.5 py-0.5 rounded-md bg-amber-50 border border-amber-400 font-extrabold text-amber-800 text-[11px]">
                      {req.serviceType}
                    </span>
                  </td>
                  <td className="py-3 px-4">{req.city}</td>
                  <td className="py-3 px-4 max-w-xs">{req.details}</td>
                  <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                    {req.createdAt
                      ? String(req.createdAt).replace('T', ' ').slice(0, 16)
                      : '-'}
                  </td>
                  <td className="py-3 px-4">
                    <select
                      value={req.status || 'SUBMITTED'}
                      onChange={(e) => onStatusChange(req.id, e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-bold text-xs"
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
  );
}