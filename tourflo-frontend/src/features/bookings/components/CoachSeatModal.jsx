import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  X,
  MapPin,
  Zap,
  RefreshCw,
  Calendar,
  User,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import apiClient from '../../../api/apiClient';
import { startTourfloPayment } from '../../../utils/razorpayCheckout';
import { useAuth } from '../../../context/AuthContext';

const SEAT_COLUMNS_LEFT = ['A', 'B'];
const SEAT_COLUMNS_RIGHT = ['C', 'D'];
const MAX_SEAT_ROWS = 8;
const SEATS_PER_ROW = 4;

const getLocalDateString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export default function CoachSeatModal({ tour, onClose, onSuccess, initialTravelDate }) {
  const { user, authLoading } = useAuth() || {};
  const navigate = useNavigate();
  const location = useLocation();
  const checkoutFormRef = useRef(null);

  const [selectedSeat, setSelectedSeat] = useState(null);
  const [boardingPoint, setBoardingPoint] = useState(
    tour?.boardingPoints?.[0] || tour?.pickupCity || ''
  );
  const [travelDate, setTravelDate] = useState(() => {
    const today = getLocalDateString();
    return initialTravelDate && initialTravelDate >= today ? initialTravelDate : today;
  });
  const [passengerName, setPassengerName] = useState(() => user?.name || '');
  const [passengerPhone, setPassengerPhone] = useState(() => user?.phone || '');
  const [loading, setLoading] = useState(false);

  const [bookedSeats, setBookedSeats] = useState([]);
  const [seatsLoading, setSeatsLoading] = useState(true);
  const [seatsReady, setSeatsReady] = useState(false);
  const [seatsError, setSeatsError] = useState('');
  const latestRequestRef = useRef(0);

  // Redirect unauthenticated users to /login immediately
  useEffect(() => {
    if (!authLoading && !user) {
      onClose?.();
      navigate('/login', { replace: true, state: { from: location.pathname } });
    }
  }, [authLoading, user, navigate, location.pathname, onClose]);

  useEffect(() => {
    if (user?.name && !passengerName) setPassengerName(user.name);
    if (user?.phone && !passengerPhone) setPassengerPhone(user.phone);
  }, [user?.name, user?.phone]);

  useEffect(() => {
    const today = getLocalDateString();
    if (initialTravelDate && initialTravelDate >= today) {
      setTravelDate(initialTravelDate);
      setSelectedSeat(null);
    }
  }, [initialTravelDate]);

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

        const data = response.data;
        const seats = Array.isArray(data)
          ? data
          : Array.isArray(data?.bookedSeats)
            ? data.bookedSeats
            : [];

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
            'Seat availability could not be loaded. Please retry.'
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

  useEffect(() => {
    if (!user) return;
    setSelectedSeat(null);
    fetchBookedSeats(travelDate);
    return () => {
      latestRequestRef.current += 1;
    };
  }, [fetchBookedSeats, travelDate, user]);

  useEffect(() => {
    setBoardingPoint(tour?.boardingPoints?.[0] || tour?.pickupCity || '');
  }, [tour?.id, tour?.pickupCity, tour?.boardingPoints?.[0]]);

  if (!user) return null;

  const isSeatBooked = (seat) => bookedSeats.includes(seat);
  const isSeatWithinCapacity = (row, column) =>
    (row - 1) * SEATS_PER_ROW + ['A', 'B', 'C', 'D'].indexOf(column) < totalSeats;

  const handleDateChange = (event) => {
    setTravelDate(event.target.value);
    setSelectedSeat(null);
  };

  const handleSeatClick = (seat) => {
    setSelectedSeat(seat);
    // Smoothly scroll down to payment button on smaller screens
    setTimeout(() => {
      checkoutFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 100);
  };

  const handleBook = async (event) => {
    event.preventDefault();

    if (!tour?.id || !selectedSeat || !seatsReady || seatsLoading || !boardingPoint) {
      return;
    }

    if (isSeatBooked(selectedSeat)) {
      setSelectedSeat(null);
      alert('This seat is already booked. Refreshing availability.');
      await fetchBookedSeats(travelDate);
      return;
    }

    setLoading(true);
    try {
      const result = await startTourfloPayment(tour.id, {
        seatNumber: selectedSeat,
        boardingPoint,
        travelDate,
        passengerName: passengerName.trim(),
        passengerPhone: passengerPhone.trim(),
      });

      if (result.status === 'success') {
        await fetchBookedSeats(travelDate);
        if (typeof onSuccess === 'function') {
          await onSuccess(selectedSeat, result.booking);
        }
        onClose?.();
      } else if (result.status === 'failed' || result.status === 'verification_failed') {
        alert(result.message || 'Payment could not be completed. Check status in My Tickets.');
        await fetchBookedSeats(travelDate);
      }
    } catch (error) {
      console.error('Tourflo payment error:', error);
      alert(error.response?.data?.message || error.message || 'Could not start payment.');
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
        onClick={() => handleSeatClick(seat)}
        className={`w-10 h-10 rounded-xl text-xs font-extrabold transition ${
          booked
            ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
            : active
              ? 'bg-amber-400 text-slate-950 ring-2 ring-[#0B1F3A] shadow-sm'
              : disabled
                ? 'bg-white border border-slate-200 text-slate-300 cursor-wait'
                : 'bg-white border border-slate-300 text-slate-800 hover:border-amber-400'
        }`}
      >
        {seat}
      </button>
    );
  };

  const availableCount = Math.max(0, totalSeats - bookedSeats.length);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0B1F3A]/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="coach-seat-modal-title"
        onMouseDown={(event) => event.stopPropagation()}
        className="bg-white rounded-3xl max-w-xl w-full max-h-[calc(100vh-1.5rem)] overflow-y-auto shadow-2xl border border-slate-200"
      >
        {/* Navy Brand Header */}
        <div className="sticky top-0 z-20 bg-[#0B1F3A] text-white px-5 sm:px-7 py-4 flex justify-between items-start">
          <div className="pr-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-slate-950 bg-amber-400 px-2.5 py-0.5 rounded-full">
                <Zap size={12} /> {tour?.busNumber || 'AC Bus Seat Booking'}
              </span>
              {seatsReady && !seatsLoading && (
                <span className="text-[11px] font-bold text-emerald-300">
                  {availableCount} of {totalSeats} seats available
                </span>
              )}
            </div>
            <h3 id="coach-seat-modal-title" className="text-lg font-extrabold mt-1.5 leading-snug">
              {tour?.tourTitle || 'Bus Route'}
            </h3>
            <p className="text-xs text-slate-300 mt-0.5">
              {tour?.coachType || 'AC Coach'} • Departs: {tour?.departureTime || 'Scheduled'} • ₹
              {tour?.farePerSeat ?? '--'} / seat
            </p>
          </div>
          <button
            type="button"
            onClick={() => onClose?.()}
            aria-label="Close booking modal"
            className="shrink-0 w-9 h-9 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white transition"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-5 sm:p-7 space-y-5">
          {/* Date & Pickup Selection Top Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-600 flex items-center gap-1 mb-1">
                <Calendar size={13} className="text-[#0B1F3A]" /> Travel Date
              </label>
              <input
                type="date"
                required
                min={getLocalDateString()}
                value={travelDate}
                onChange={handleDateChange}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900 bg-white"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-600 flex items-center gap-1 mb-1">
                <MapPin size={13} className="text-[#0B1F3A]" /> Pickup Stop
              </label>
              <select
                required
                value={boardingPoint}
                onChange={(event) => setBoardingPoint(event.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900 bg-white"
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
          </div>

          {/* Date-wise AC bus seat map */}
          <div className="bg-[#F8F8F6] p-4 rounded-2xl border border-slate-200">
            <div className="flex justify-between items-center text-[11px] font-bold text-slate-500 mb-3">
              <span>WINDOW (A / D)</span>
              <span>FRONT / DRIVER →</span>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-[11px] font-bold text-slate-600 mb-3 pb-2.5 border-b border-slate-200/80">
              <span className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded bg-white border border-slate-300" /> Available
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded bg-amber-400 border border-[#0B1F3A]" /> Selected
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded bg-slate-200" /> Booked
              </span>
            </div>

            {seatsLoading ? (
              <div className="py-8 text-center text-sm font-semibold text-slate-500">
                Checking live seat availability for {travelDate}...
              </div>
            ) : seatsError ? (
              <div className="py-5 text-center">
                <p className="text-sm text-rose-600 font-semibold mb-3">{seatsError}</p>
                <button
                  type="button"
                  onClick={() => fetchBookedSeats(travelDate)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0B1F3A] text-white text-xs font-bold"
                >
                  <RefreshCw size={13} /> Retry Seat Check
                </button>
              </div>
            ) : (
              <div className="space-y-2 max-w-xs mx-auto">
                {Array.from({ length: totalRows }, (_, index) => index + 1).map((row) => (
                  <div key={row} className="flex justify-between items-center">
                    <div className="flex gap-2">
                      {SEAT_COLUMNS_LEFT.map((column) => renderSeat(row, column))}
                    </div>
                    <span className="text-[10px] text-slate-400 font-bold">AISLE</span>
                    <div className="flex gap-2">
                      {SEAT_COLUMNS_RIGHT.map((column) => renderSeat(row, column))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Passenger Details & Razorpay Payment Trigger */}
          <form ref={checkoutFormRef} onSubmit={handleBook} className="space-y-3">
            <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 px-3.5 py-2 rounded-xl text-xs">
              <span className="font-bold text-emerald-800">
                Signed in as {user.name} ({user.email})
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-600 flex items-center gap-1 mb-1">
                  <User size={13} /> Passenger Name
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  placeholder="Full Name"
                  value={passengerName}
                  onChange={(event) => setPassengerName(event.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 flex items-center gap-1 mb-1">
                  <Phone size={13} /> Mobile Number
                </label>
                <input
                  type="tel"
                  required
                  minLength={10}
                  maxLength={10}
                  pattern="[6-9][0-9]{9}"
                  title="Enter a valid 10-digit Indian mobile number"
                  placeholder="10-digit Mobile Number"
                  value={passengerPhone}
                  onChange={(event) =>
                    setPassengerPhone(event.target.value.replace(/\D/g, '').slice(0, 10))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={!selectedSeat || loading || seatsLoading || !seatsReady}
              className="w-full bg-amber-400 hover:bg-amber-300 disabled:bg-slate-200 disabled:text-slate-400 text-slate-950 font-extrabold py-3.5 rounded-xl text-sm transition shadow-sm"
            >
              {loading
                ? 'Opening Razorpay Checkout...'
                : seatsLoading
                  ? 'Loading seat availability...'
                  : !seatsReady
                    ? 'Seat availability unavailable'
                    : selectedSeat
                      ? `Proceed to Pay ₹${tour?.farePerSeat ?? '--'} (Seat ${selectedSeat})`
                      : 'Select an Available Seat Above'}
            </button>

            <div className="flex items-center justify-between pt-1">
              <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                <ShieldCheck size={13} className="text-emerald-600" /> Secured by Razorpay • Cancel anytime in My Tickets
              </span>
              <button
                type="button"
                onClick={() => onClose?.()}
                className="text-xs font-bold text-slate-600 hover:text-slate-950 underline"
              >
                Close
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}