import React, { useState, useEffect, useCallback, useRef } from 'react';
import { X, MapPin, Zap, RefreshCw } from 'lucide-react';
import apiClient from '../api/apiClient';

const SEAT_COLUMNS_LEFT = ['A', 'B'];
const SEAT_COLUMNS_RIGHT = ['C', 'D'];
const MAX_SEAT_ROWS = 8;
const SEATS_PER_ROW = 4;

// Use the browser's local date instead of UTC so the date does not shift
// for users in time zones ahead of UTC.
const getLocalDateString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export default function CoachSeatModal({ tour, onClose, onSuccess, initialTravelDate }) {
  const [selectedSeat, setSelectedSeat] = useState(null);
  const [boardingPoint, setBoardingPoint] = useState(
    tour?.boardingPoints?.[0] || tour?.pickupCity || ''
  );
  const [travelDate, setTravelDate] = useState(() => {
    const today = getLocalDateString();
    return initialTravelDate && initialTravelDate >= today ? initialTravelDate : today;
  });
  const [passengerName, setPassengerName] = useState('');
  const [passengerPhone, setPassengerPhone] = useState('');
  const [loading, setLoading] = useState(false);

  // Keep the date in sync when the user opens the booking popup from a route detail page.
  useEffect(() => {
    const today = getLocalDateString();
    if (initialTravelDate && initialTravelDate >= today) {
      setTravelDate(initialTravelDate);
      setSelectedSeat(null);
    }
  }, [initialTravelDate]);

  // Seat availability is fetched for the selected route AND travel date.
  const [bookedSeats, setBookedSeats] = useState([]);
  const [seatsLoading, setSeatsLoading] = useState(true);
  const [seatsReady, setSeatsReady] = useState(false);
  const [seatsError, setSeatsError] = useState('');
  const latestRequestRef = useRef(0);

  // Let the user close the popup with the Escape key as well.
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape') onClose?.();
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  const boardingPoints =
    Array.isArray(tour?.boardingPoints) && tour.boardingPoints.length > 0
      ? tour.boardingPoints
      : tour?.pickupCity
        ? [tour.pickupCity]
        : [];

  // This project currently supports the 1A-8D (32-seat) seat numbering
  // used by the backend validation.
  const totalSeats = Math.min(
    MAX_SEAT_ROWS * SEATS_PER_ROW,
    Math.max(1, Number(tour?.totalSeats) || MAX_SEAT_ROWS * SEATS_PER_ROW)
  );
  const totalRows = Math.ceil(totalSeats / SEATS_PER_ROW);

  const fetchBookedSeats = useCallback(
    async (date) => {
      if (!tour?.id || !date) return false;

      const requestId = ++latestRequestRef.current;
      setSeatsLoading(true);
      setSeatsReady(false);
      setSeatsError('');

      try {
        const response = await apiClient.get(`/tours/${tour.id}/seats`, {
          params: { date },
        });

        // Supports either { bookedSeats: [...] } or a direct array response.
        const data = response.data;
        const seats = Array.isArray(data)
          ? data
          : Array.isArray(data?.bookedSeats)
            ? data.bookedSeats
            : [];

        // Ignore an older request if the user has already changed the date.
        if (requestId !== latestRequestRef.current) return false;

        setBookedSeats(seats);
        setSeatsReady(true);
        return true;
      } catch (error) {
        if (requestId !== latestRequestRef.current) return false;

        console.error('Seat availability fetch error:', error);
        setBookedSeats([]);
        setSeatsError(
          error.response?.data?.message ||
            'Seat availability load nahi hui. Dobara try karein.'
        );
        return false;
      } finally {
        if (requestId === latestRequestRef.current) {
          setSeatsLoading(false);
        }
      }
    },
    [tour?.id]
  );

  // Reload available seats whenever the route or travel date changes.
  useEffect(() => {
    setSelectedSeat(null);
    fetchBookedSeats(travelDate);

    return () => {
      // Prevent an old response from overwriting newer route/date data.
      latestRequestRef.current += 1;
    };
  }, [fetchBookedSeats, travelDate]);

  // Keep the pickup stop in sync if the selected tour changes.
  useEffect(() => {
    setBoardingPoint(tour?.boardingPoints?.[0] || tour?.pickupCity || '');
  }, [tour?.id, tour?.pickupCity, tour?.boardingPoints?.[0]]);

  const isSeatBooked = (seat) => bookedSeats.includes(seat);
  const isSeatWithinCapacity = (row, column) =>
    (row - 1) * SEATS_PER_ROW + ['A', 'B', 'C', 'D'].indexOf(column) < totalSeats;

  const handleDateChange = (event) => {
    setTravelDate(event.target.value);
    setSelectedSeat(null);
  };

  const handleBook = async (event) => {
    event.preventDefault();

    if (!tour?.id) {
      alert('Route details nahi mile. Please route dobara select karein.');
      return;
    }

    if (!selectedSeat) {
      alert('Please pehle ek seat select karein.');
      return;
    }

    if (!seatsReady || seatsLoading) {
      alert('Seat availability load hone ka wait karein.');
      return;
    }

    if (isSeatBooked(selectedSeat)) {
      setSelectedSeat(null);
      alert('Ye seat abhi book ho chuki hai. Please doosri seat select karein.');
      await fetchBookedSeats(travelDate);
      return;
    }

    if (!boardingPoint) {
      alert('Please pickup stop select karein.');
      return;
    }

    setLoading(true);

    try {
      const response = await apiClient.post(`/tours/${tour.id}/book`, {
        seatNumber: selectedSeat,
        boardingPoint,
        travelDate,
        passengerName: passengerName.trim(),
        passengerPhone: passengerPhone.trim(),
      });

      const bookedSeat = selectedSeat;

      // The booking is already saved. Refresh availability before closing.
      await fetchBookedSeats(travelDate);
      if (typeof onSuccess === 'function') {
        await onSuccess(bookedSeat, response.data);
      }
      onClose?.();
    } catch (error) {
      console.error('Seat booking error:', error);
      alert(
        error.response?.data?.message ||
          'Seat booking failed. Please dobara try karein.'
      );
      // The seat may have been booked by another passenger in the meantime.
      await fetchBookedSeats(travelDate);
    } finally {
      setLoading(false);
    }
  };

  const renderSeat = (row, column) => {
    if (!isSeatWithinCapacity(row, column)) {
      return <span key={`${row}${column}`} className="w-10 h-10" />;
    }

    const seat = `${row}${column}`;
    const booked = isSeatBooked(seat);
    const active = selectedSeat === seat;
    const disabled = booked || seatsLoading || !seatsReady || loading;

    return (
      <button
        key={seat}
        type="button"
        disabled={disabled}
        aria-label={`Seat ${seat}${booked ? ', booked' : ''}`}
        aria-pressed={active}
        onClick={() => setSelectedSeat(seat)}
        className={`w-10 h-10 rounded-lg text-xs font-bold transition ${
          booked
            ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
            : active
              ? 'bg-amber-400 text-slate-900 ring-2 ring-slate-900'
              : disabled
                ? 'bg-white border border-slate-200 text-slate-300 cursor-wait'
                : 'bg-white border border-slate-300 hover:border-amber-400'
        }`}
      >
        {seat}
      </button>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="coach-seat-modal-title"
        onMouseDown={(event) => event.stopPropagation()}
        className="bg-white rounded-3xl max-w-xl w-full max-h-[calc(100vh-1.5rem)] overflow-y-auto p-5 sm:p-6 md:p-8 shadow-2xl relative"
      >
        <div className="sticky top-0 z-20 bg-white flex justify-between items-start border-b pb-4 mb-1">
          <div className="pr-3">
            <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 bg-amber-100 px-2.5 py-0.5 rounded-full">
              <Zap size={12} /> Express Booking
            </span>
            <h3 id="coach-seat-modal-title" className="text-lg font-extrabold text-slate-900 mt-1">
              {tour?.tourTitle || 'Bus Route'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {tour?.coachType || 'AC Coach'} • Departs: {tour?.departureTime || 'Time not available'} • ₹
              {tour?.farePerSeat ?? '--'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onClose?.()}
            aria-label="Close booking modal"
            title="Close"
            className="shrink-0 w-10 h-10 flex items-center justify-center rounded-full bg-slate-100 border border-slate-300 text-slate-800 hover:bg-rose-100 hover:border-rose-300 hover:text-rose-700 shadow-sm transition"
          >
            <X size={22} strokeWidth={2.5} />
          </button>
        </div>

        {/* Date-wise AC bus seat map */}
        <div className="my-5 bg-slate-50 p-4 rounded-2xl border border-slate-200">
          <div className="flex justify-between items-center text-xs font-semibold text-slate-400 mb-3">
            <span>WINDOW (A / D)</span>
            <span>CAPTAIN →</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-slate-500 mb-3">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-white border border-slate-300" /> Available
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-amber-400" /> Selected
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-slate-200" /> Booked
            </span>
          </div>

          {seatsLoading ? (
            <div className="py-8 text-center text-sm text-slate-500">
              Loading seats for {travelDate}...
            </div>
          ) : seatsError ? (
            <div className="py-5 text-center">
              <p className="text-sm text-rose-600 mb-3">{seatsError}</p>
              <button
                type="button"
                onClick={() => fetchBookedSeats(travelDate)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-bold"
              >
                <RefreshCw size={13} /> Retry seat loading
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {Array.from({ length: totalRows }, (_, index) => index + 1).map((row) => (
                <div key={row} className="flex justify-between items-center">
                  <div className="flex gap-2">
                    {SEAT_COLUMNS_LEFT.map((column) => renderSeat(row, column))}
                  </div>
                  <span className="text-[10px] text-slate-300 font-bold">AISLE</span>
                  <div className="flex gap-2">
                    {SEAT_COLUMNS_RIGHT.map((column) => renderSeat(row, column))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Booking form */}
        <form onSubmit={handleBook} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-500 flex items-center gap-1 mb-1">
                <MapPin size={12} /> Pickup Stop
              </label>
              <select
                required
                value={boardingPoint}
                onChange={(event) => setBoardingPoint(event.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="" disabled>
                  Select pickup stop
                </option>
                {boardingPoints.map((point, index) => (
                  <option key={`${point}-${index}`} value={point}>
                    {point}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-500 mb-1 block">
                Travel Date
              </label>
              <input
                type="date"
                required
                min={getLocalDateString()}
                value={travelDate}
                onChange={handleDateChange}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              required
              minLength={2}
              maxLength={80}
              placeholder="Your Name"
              value={passengerName}
              onChange={(event) => setPassengerName(event.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
            <input
              type="tel"
              required
              minLength={10}
              maxLength={10}
              pattern="[0-9]{10}"
              title="Please enter a valid 10-digit mobile number"
              placeholder="10-digit Mobile Number"
              value={passengerPhone}
              onChange={(event) =>
                setPassengerPhone(event.target.value.replace(/\D/g, '').slice(0, 10))
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={!selectedSeat || loading || seatsLoading || !seatsReady}
            className="w-full bg-amber-400 hover:bg-amber-500 disabled:bg-slate-200 disabled:text-slate-400 text-slate-900 font-bold py-3 rounded-xl transition"
          >
            {loading
              ? 'Booking in progress...'
              : seatsLoading
                ? 'Loading seat availability...'
                : !seatsReady
                  ? 'Seat availability unavailable'
                  : selectedSeat
                    ? `Instant Book Seat ${selectedSeat} • ₹${tour?.farePerSeat ?? '--'}`
                    : 'Select a Seat Above'}
          </button>

          <p className="text-[11px] text-center text-slate-400">
            Free anytime cancellation available in "My Tickets"
          </p>

          <button
            type="button"
            onClick={() => onClose?.()}
            className="w-full border border-slate-300 text-slate-700 hover:bg-slate-50 font-semibold py-2.5 rounded-xl text-sm transition"
          >
            Close
          </button>
        </form>
      </div>
    </div>
  );
}
