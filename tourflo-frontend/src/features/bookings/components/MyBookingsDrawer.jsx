import React, { useState } from 'react';
import { X, Search, Ticket, Ban } from 'lucide-react';
import apiClient from '../../../api/apiClient';
import PrintableTicket from './PrintableTicket';

export default function MyBookingsDrawer({ onClose, onTicketCancelled }) {
  const [phone, setPhone] = useState('');
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  const fetchTickets = async (event) => {
    if (event) event.preventDefault();
    const cleanPhone = phone.trim();
    if (!/^[0-9]{10}$/.test(cleanPhone)) {
      setError('Please enter a valid 10-digit mobile number.');
      setTickets([]);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const response = await apiClient.get('/tours/my-tickets', {
        params: { phone: cleanPhone },
      });
      setTickets(Array.isArray(response.data) ? response.data : []);
    } catch (requestError) {
      console.error('Ticket lookup failed:', requestError);
      setTickets([]);
      setError(requestError.response?.data?.message || 'Unable to fetch tickets. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelTicket = async (bookingId) => {
    if (!window.confirm('Kya aap sach mein ye AC bus ticket cancel karna chahte hain?')) return;

    setCancellingId(bookingId);
    try {
      await apiClient.put(`/tours/bookings/${bookingId}/cancel`);
      await fetchTickets();
      if (onTicketCancelled) onTicketCancelled();
    } catch (requestError) {
      alert(requestError.response?.data?.message || 'Unable to cancel the ticket. Please try again.');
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
          <button type="button" onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full" aria-label="Close tickets">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={fetchTickets} className="mt-4 flex gap-2">
          <input
            type="tel"
            required
            inputMode="numeric"
            maxLength={10}
            placeholder="Enter booked mobile number"
            value={phone}
            onChange={(event) => setPhone(event.target.value.replace(/\D/g, '').slice(0, 10))}
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
          <button type="submit" disabled={loading} className="bg-slate-900 text-white px-4 rounded-xl hover:bg-slate-800 disabled:opacity-60">
            <Search size={18} />
          </button>
        </form>

        {error && <p className="mt-3 text-xs text-rose-600">{error}</p>}

        <div className="mt-6 space-y-3 overflow-y-auto flex-1">
          {loading && <p className="text-xs text-center text-slate-500 mt-10">Searching tickets...</p>}
          {!loading && tickets.length === 0 && !error && (
            <p className="text-xs text-center text-slate-400 mt-10">
              Apna booked mobile number dalkar search karein.
            </p>
          )}

          {tickets.map((ticket) => {
            const isCancelled = ticket.status === 'CANCELLED';
            const canPrint = ticket.paymentStatus === 'CAPTURED' || Boolean(ticket.razorpayPaymentId);

            return (
              <div
                key={ticket.id}
                className={`p-4 rounded-2xl border ${
                  isCancelled ? 'border-slate-200 bg-slate-100 opacity-75' : 'border-amber-300 bg-amber-50/40'
                }`}
              >
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold bg-slate-900 text-amber-400 px-2.5 py-0.5 rounded-md">
                    Seat {ticket.seatNumber}
                  </span>
                  <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                    isCancelled ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                  }`}>
                    {ticket.status || 'PENDING'}
                  </span>
                </div>

                <h4 className="font-bold text-slate-900 mt-2">{ticket.tourRoute?.tourTitle || 'Tourflo AC Coach'}</h4>
                <p className="text-xs text-slate-600 mt-1">
                  Pickup: <strong>{ticket.selectedBoardingPoint}</strong> • {ticket.travelDate} ({ticket.tourRoute?.departureTime})
                </p>
                <p className="text-xs text-slate-500 mt-0.5">Passenger: {ticket.passengerName}</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Amount: ₹{Number(ticket.amountPaid ?? ticket.bookingAmount ?? 0).toFixed(2)} · Payment: {ticket.paymentStatus || 'Not recorded'}
                </p>

                {canPrint && (
                  <div className="mt-3">
                    <PrintableTicket booking={ticket} />
                  </div>
                )}

                {!isCancelled && ticket.status === 'CONFIRMED' && (
                  <button
                    type="button"
                    onClick={() => handleCancelTicket(ticket.id)}
                    disabled={cancellingId === ticket.id}
                    className="mt-3 w-full flex items-center justify-center gap-1.5 text-xs font-bold text-red-600 bg-white border border-red-200 hover:bg-red-50 py-2 rounded-xl transition disabled:opacity-60"
                  >
                    <Ban size={14} />
                    <span>{cancellingId === ticket.id ? 'Cancelling...' : 'Cancel Ticket'}</span>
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
