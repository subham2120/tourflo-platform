import React, { useState } from 'react';
import { X, Search, Ticket, Ban } from 'lucide-react';
import apiClient from '../api/apiClient';

export default function MyBookingsDrawer({ onClose, onTicketCancelled }) {
  const [phone, setPhone] = useState('');
  const [tickets, setTickets] = useState([]);
  const [cancellingId, setCancellingId] = useState(null);

  const fetchTickets = async (e) => {
    if (e) e.preventDefault();
    if (!phone) return;
    const res = await apiClient.get('/tours/my-tickets', { params: { phone } });
    setTickets(res.data);
  };

  const handleCancelTicket = async (bookingId) => {
    if (!window.confirm('Kya aap sach mein ye AC bus ticket cancel karna chahte hain?')) return;

    setCancellingId(bookingId);
    try {
      await apiClient.put(`/tours/bookings/${bookingId}/cancel`);
      await fetchTickets();
      if (onTicketCancelled) onTicketCancelled();
    } catch (err) {
      alert(err.response?.data?.message || 'Cancel karne mein error aaya');
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex justify-end">
      <div className="bg-white w-full max-w-md h-full p-6 flex flex-col shadow-2xl">
        <div className="flex justify-between items-center border-b pb-4">
          <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <Ticket className="text-amber-500" /> My AC Bus Tickets
          </h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={fetchTickets} className="mt-4 flex gap-2">
          <input
            type="tel"
            required
            placeholder="Enter booked mobile number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
          <button
            type="submit"
            className="bg-slate-900 text-white px-4 rounded-xl hover:bg-slate-800"
          >
            <Search size={18} />
          </button>
        </form>

        <div className="mt-6 space-y-3 overflow-y-auto flex-1">
          {tickets.length === 0 && (
            <p className="text-xs text-center text-slate-400 mt-10">
              Apna booked mobile number dalkar search karein.
            </p>
          )}
          {tickets.map((t) => {
            const isCancelled = t.status === 'CANCELLED';
            return (
              <div
                key={t.id}
                className={`p-4 rounded-2xl border ${
                  isCancelled ? 'border-slate-200 bg-slate-100 opacity-75' : 'border-amber-300 bg-amber-50/40'
                }`}
              >
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold bg-slate-900 text-amber-400 px-2.5 py-0.5 rounded-md">
                    Seat {t.seatNumber}
                  </span>
                  <span
                    className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                      isCancelled ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {t.status || 'CONFIRMED'}
                  </span>
                </div>

                <h4 className="font-bold text-slate-900 mt-2">{t.tourRoute?.tourTitle}</h4>
                <p className="text-xs text-slate-600 mt-1">
                  Pickup: <strong>{t.selectedBoardingPoint}</strong> • {t.travelDate} ({t.tourRoute?.departureTime})
                </p>
                <p className="text-xs text-slate-500 mt-0.5">Passenger: {t.passengerName}</p>

                {!isCancelled && (
                  <button
                    onClick={() => handleCancelTicket(t.id)}
                    disabled={cancellingId === t.id}
                    className="mt-3 w-full flex items-center justify-center gap-1.5 text-xs font-bold text-red-600 bg-white border border-red-200 hover:bg-red-50 py-2 rounded-xl transition"
                  >
                    <Ban size={14} />
                    <span>{cancellingId === t.id ? 'Cancelling...' : 'Cancel Ticket Anytime'}</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}