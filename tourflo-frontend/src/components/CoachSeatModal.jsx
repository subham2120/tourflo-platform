import React, { useState } from 'react';
import { X, MapPin, Zap } from 'lucide-react';
import apiClient from '../api/apiClient';

const ROWS = [1, 2, 3, 4, 5, 6, 7, 8];

export default function CoachSeatModal({ tour, onClose, onSuccess }) {
  const [selectedSeat, setSelectedSeat] = useState(null);
  const [boardingPoint, setBoardingPoint] = useState(tour.boardingPoints?.[0] || '');
  const [travelDate, setTravelDate] = useState(new Date().toISOString().split('T')[0]);
  const [passengerName, setPassengerName] = useState('');
  const [passengerPhone, setPassengerPhone] = useState('');
  const [loading, setLoading] = useState(false);

  const handleBook = async (e) => {
    e.preventDefault();
    if (!selectedSeat) return;

    setLoading(true);
    try {
      await apiClient.post(`/tours/${tour.id}/book`, {
        seatNumber: selectedSeat,
        boardingPoint,
        travelDate,
        passengerName,
        passengerPhone,
      });
      onSuccess(selectedSeat);
      onClose();
    } catch (err) {
      alert(err.response?.data?.message || 'Seat booking failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 md:p-8 shadow-2xl my-6">
        <div className="flex justify-between items-start border-b pb-4">
          <div>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 bg-amber-100 px-2.5 py-0.5 rounded-full">
              <Zap size={12} /> 60-Sec Express Booking
            </span>
            <h3 className="text-lg font-extrabold text-slate-900 mt-1">{tour.tourTitle}</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {tour.coachType} • Departs: {tour.departureTime} • ₹{tour.farePerSeat}
            </p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full">
            <X size={20} />
          </button>
        </div>

        {/* Live AC Bus Seat Map */}
        <div className="my-5 bg-slate-50 p-4 rounded-2xl border border-slate-200">
          <div className="flex justify-between text-xs font-semibold text-slate-400 mb-3">
            <span>WINDOW (A / D)</span>
            <span>CAPTAIN →</span>
          </div>
          <div className="space-y-2">
            {ROWS.map((row) => (
              <div key={row} className="flex justify-between items-center">
                <div className="flex gap-2">
                  {['A', 'B'].map((col) => {
                    const seat = `${row}${col}`;
                    const booked = tour.bookedSeats?.includes(seat);
                    const active = selectedSeat === seat;
                    return (
                      <button
                        key={seat}
                        type="button"
                        disabled={booked}
                        onClick={() => setSelectedSeat(seat)}
                        className={`w-10 h-10 rounded-lg text-xs font-bold transition ${
                          booked
                            ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                            : active
                            ? 'bg-amber-400 text-slate-900 ring-2 ring-slate-900'
                            : 'bg-white border border-slate-300 hover:border-amber-400'
                        }`}
                      >
                        {seat}
                      </button>
                    );
                  })}
                </div>
                <span className="text-[10px] text-slate-300 font-bold">AISLE</span>
                <div className="flex gap-2">
                  {['C', 'D'].map((col) => {
                    const seat = `${row}${col}`;
                    const booked = tour.bookedSeats?.includes(seat);
                    const active = selectedSeat === seat;
                    return (
                      <button
                        key={seat}
                        type="button"
                        disabled={booked}
                        onClick={() => setSelectedSeat(seat)}
                        className={`w-10 h-10 rounded-lg text-xs font-bold transition ${
                          booked
                            ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                            : active
                            ? 'bg-amber-400 text-slate-900 ring-2 ring-slate-900'
                            : 'bg-white border border-slate-300 hover:border-amber-400'
                        }`}
                      >
                        {seat}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Fast Booking Form */}
        <form onSubmit={handleBook} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-500 flex items-center gap-1 mb-1">
                <MapPin size={12} /> Pickup Stop
              </label>
              <select
                value={boardingPoint}
                onChange={(e) => setBoardingPoint(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
              >
                {tour.boardingPoints?.map((bp, idx) => (
                  <option key={idx} value={bp}>{bp}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 mb-1 block">Travel Date</label>
              <input
                type="date"
                required
                value={travelDate}
                onChange={(e) => setTravelDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder="Your Name"
              value={passengerName}
              onChange={(e) => setPassengerName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
            <input
              type="tel"
              required
              placeholder="Mobile Number"
              value={passengerPhone}
              onChange={(e) => setPassengerPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={!selectedSeat || loading}
            className="w-full bg-amber-400 hover:bg-amber-500 disabled:bg-slate-200 text-slate-900 font-bold py-3 rounded-xl transition"
          >
            {loading
              ? 'Booking in progress...'
              : selectedSeat
              ? `Instant Book Seat ${selectedSeat} • ₹${tour.farePerSeat}`
              : 'Select a Seat Above'}
          </button>
          <p className="text-[11px] text-center text-slate-400">
            Free anytime cancellation available in "My Tickets"
          </p>
        </form>
      </div>
    </div>
  );
}