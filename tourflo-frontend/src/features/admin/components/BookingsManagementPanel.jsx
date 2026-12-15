import React, { useState, useMemo } from 'react';
import { Search, Download, CheckCircle2 } from 'lucide-react';
import PaginationBar from './PaginationBar';

const PAGE_SIZE = 6;

const getLocalDateString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export default function BookingsManagementPanel({ bookings, onCancelBooking }) {
  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState('ALL');
  const [bookingsPage, setBookingsPage] = useState(1);
  const [cancellingBookingId, setCancellingBookingId] = useState(null);

  const filteredBookings = useMemo(() => {
    const q = bookingSearch.trim().toLowerCase();
    return bookings.filter((b) => {
      const matchesStatus = bookingStatusFilter === 'ALL' || b.status === bookingStatusFilter;
      const matchesQuery =
        !q ||
        String(b.id).includes(q) ||
        (b.passengerName || '').toLowerCase().includes(q) ||
        (b.passengerPhone || '').includes(q) ||
        (b.tourRoute?.tourTitle || '').toLowerCase().includes(q) ||
        (b.tourRoute?.busNumber || '').toLowerCase().includes(q) ||
        (b.seatNumber || '').toLowerCase().includes(q) ||
        (b.razorpayPaymentId || '').toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [bookings, bookingStatusFilter, bookingSearch]);

  const paginatedBookings = useMemo(() => {
    const start = (bookingsPage - 1) * PAGE_SIZE;
    return filteredBookings.slice(start, start + PAGE_SIZE);
  }, [filteredBookings, bookingsPage]);

  const downloadCsv = () => {
    const headers = [
      'Booking ID',
      'Bus Number',
      'Route',
      'Travel Date',
      'Seat',
      'Passenger Name',
      'Mobile',
      'Amount Paid (INR)',
      'Payment Status',
      'Booking Status',
      'Razorpay Payment ID',
    ];
    const rows = filteredBookings.map((b) => [
      b.id,
      b.tourRoute?.busNumber || 'N/A',
      `"${(b.tourRoute?.tourTitle || 'Deleted Route').replace(/"/g, '""')}"`,
      b.travelDate || '',
      b.seatNumber || '',
      `"${(b.passengerName || '').replace(/"/g, '""')}"`,
      b.passengerPhone || '',
      b.amountPaid ?? b.bookingAmount ?? 0,
      b.paymentStatus || '',
      b.status || '',
      b.razorpayPaymentId || 'N/A',
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `Tourflo_Revenue_Bookings_${getLocalDateString()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCancelClick = async (booking) => {
    setCancellingBookingId(booking.id);
    try {
      await onCancelBooking(booking);
    } finally {
      setCancellingBookingId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search
            size={14}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            placeholder="Search ID, passenger, phone, bus no, seat, or Payment ID..."
            value={bookingSearch}
            onChange={(e) => {
              setBookingSearch(e.target.value);
              setBookingsPage(1);
            }}
            className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-white border border-slate-300 text-xs focus:border-amber-400 focus:outline-none"
          />
        </div>
        <select
          value={bookingStatusFilter}
          onChange={(e) => {
            setBookingStatusFilter(e.target.value);
            setBookingsPage(1);
          }}
          className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs font-bold"
        >
          <option value="ALL">All Statuses</option>
          <option value="CONFIRMED">CONFIRMED</option>
          <option value="PENDING_PAYMENT">PENDING_PAYMENT</option>
          <option value="PAYMENT_FAILED">PAYMENT_FAILED</option>
          <option value="CANCELLED">CANCELLED</option>
        </select>
        <button
          type="button"
          onClick={downloadCsv}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0B1F3A] hover:bg-slate-800 text-white text-xs font-bold transition"
        >
          <Download size={14} /> Export CSV
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-300 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200 text-slate-600 uppercase text-[11px]">
                <th className="py-3 px-3">ID</th>
                <th className="py-3 px-3">Passenger</th>
                <th className="py-3 px-3">Bus &amp; Route</th>
                <th className="py-3 px-3">Seat</th>
                <th className="py-3 px-3">Date</th>
                <th className="py-3 px-3">Amount &amp; Payment ID</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70">
              {paginatedBookings.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50 transition">
                  <td className="py-3 px-3 font-extrabold text-[#0B1F3A]">#{b.id}</td>
                  <td className="py-3 px-3">
                    <div className="font-bold text-[#0B1F3A]">{b.passengerName}</div>
                    <div className="text-slate-500">{b.passengerPhone}</div>
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-semibold">
                      {b.tourRoute?.tourTitle || 'Deleted Route'}
                    </div>
                    {b.tourRoute?.busNumber && (
                      <div className="text-[11px] font-bold text-amber-700">
                        {b.tourRoute.busNumber}
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-3 font-extrabold">{b.seatNumber}</td>
                  <td className="py-3 px-3 whitespace-nowrap">{b.travelDate}</td>
                  <td className="py-3 px-3">
                    <div className="font-extrabold text-emerald-700">
                      ₹{b.amountPaid ?? b.bookingAmount ?? 0}
                    </div>
                    <div className="text-[10px] font-mono text-slate-400">
                      {b.razorpayPaymentId || b.paymentStatus || '—'}
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${
                        b.status === 'CONFIRMED'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-400'
                          : b.status === 'CANCELLED' || b.status === 'PAYMENT_FAILED'
                            ? 'bg-rose-50 text-rose-700 border-rose-400'
                            : 'bg-amber-50 text-amber-800 border-amber-400'
                      }`}
                    >
                      {b.status === 'CONFIRMED' && <CheckCircle2 size={10} />}
                      {b.status}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right whitespace-nowrap">
                    {b.status === 'CONFIRMED' ? (
                      <button
                        type="button"
                        disabled={cancellingBookingId === b.id}
                        onClick={() => handleCancelClick(b)}
                        className="px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-300 hover:bg-rose-100 text-rose-700 font-bold text-[11px] disabled:opacity-50 transition"
                      >
                        {cancellingBookingId === b.id ? 'Cancelling...' : 'Cancel'}
                      </button>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <PaginationBar
          currentPage={bookingsPage}
          totalItems={filteredBookings.length}
          pageSize={PAGE_SIZE}
          onPageChange={setBookingsPage}
        />
      </div>
    </div>
  );
}