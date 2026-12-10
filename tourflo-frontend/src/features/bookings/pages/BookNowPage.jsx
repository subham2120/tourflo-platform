import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  MapPin,
  Clock,
  Calendar,
  User,
  Phone,
  ShieldCheck,
  RefreshCw,
  ArrowLeft,
  CheckCircle2,
  Bus,
} from 'lucide-react';
import apiClient from '../../../api/apiClient';
import { startTourfloPayment } from '../../../utils/razorpayCheckout';
import { useAuth } from '../../../context/AuthContext';
import Footer from '../../../components/layout/Footer';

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

export default function BookNowPage({ onBookingUpdated }) {
  const { user } = useAuth() || {};

  // Mobile Step Wizard: 1 = Route, 2 = Seat, 3 = Checkout
  const [mobileStep, setMobileStep] = useState(1);

  const [routes, setRoutes] = useState([]);
  const [routesLoading, setRoutesLoading] = useState(true);
  const [selectedCity, setSelectedCity] = useState('ALL');
  const [selectedTour, setSelectedTour] = useState(null);

  // Seat & Filter State
  const [seatFilter, setSeatFilter] = useState('ALL'); // ALL | WINDOW | AISLE
  const [selectedSeat, setSelectedSeat] = useState(null);
  const [bookedSeats, setBookedSeats] = useState([]);
  const [seatsLoading, setSeatsLoading] = useState(false);
  const [seatsError, setSeatsError] = useState('');
  const latestSeatReqRef = useRef(0);

  // Checkout Form State
  const [boardingPoint, setBoardingPoint] = useState('');
  const [travelDate, setTravelDate] = useState(getLocalDateString);
  const [passengerName, setPassengerName] = useState(() => user?.name || '');
  const [passengerPhone, setPassengerPhone] = useState(() => user?.phone || '');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user?.name && !passengerName) setPassengerName(user.name);
    if (user?.phone && !passengerPhone) setPassengerPhone(user.phone);
  }, [user?.name, user?.phone]);

  // Load all active AC bus routes
  useEffect(() => {
    const fetchRoutes = async () => {
      setRoutesLoading(true);
      try {
        const res = await apiClient.get('/tours/search');
        const list = Array.isArray(res.data) ? res.data : [];
        setRoutes(list);
        if (list.length > 0) {
          setSelectedTour(list[0]);
          setBoardingPoint(list[0].boardingPoints?.[0] || list[0].pickupCity || '');
        }
      } catch (err) {
        console.error('Routes fetch error:', err);
      } finally {
        setRoutesLoading(false);
      }
    };
    fetchRoutes();
  }, []);

  const cities = useMemo(() => {
    const unique = new Set(
      routes.map((r) => (r.pickupCity || '').trim()).filter(Boolean)
    );
    return ['ALL', ...Array.from(unique)];
  }, [routes]);

  const filteredRoutes = useMemo(() => {
    if (selectedCity === 'ALL') return routes;
    return routes.filter((r) => (r.pickupCity || '').trim() === selectedCity);
  }, [routes, selectedCity]);

  // Fetch booked seats for selected route & travel date
  const fetchBookedSeats = useCallback(async (tourId, date) => {
    if (!tourId || !date) return;
    const reqId = ++latestSeatReqRef.current;
    setSeatsLoading(true);
    setSeatsError('');
    try {
      const res = await apiClient.get(`/tours/${tourId}/seats`, {
        params: { date },
      });
      if (reqId !== latestSeatReqRef.current) return;
      const seats = Array.isArray(res.data)
        ? res.data
        : Array.isArray(res.data?.bookedSeats)
          ? res.data.bookedSeats
          : [];
      setBookedSeats(seats);
    } catch (err) {
      if (reqId !== latestSeatReqRef.current) return;
      setBookedSeats([]);
      setSeatsError(err.response?.data?.message || 'Could not load seat availability.');
    } finally {
      if (reqId === latestSeatReqRef.current) setSeatsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (selectedTour?.id) {
      setSelectedSeat(null);
      fetchBookedSeats(selectedTour.id, travelDate);
    }
  }, [selectedTour?.id, travelDate, fetchBookedSeats]);

  // Handlers
  const handleSelectRoute = (tour) => {
    setSelectedTour(tour);
    setBoardingPoint(tour?.boardingPoints?.[0] || tour?.pickupCity || '');
    setSelectedSeat(null);
    setMobileStep(2); // Automatically advance to Seat selection on phone
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectSeat = (seat) => {
    setSelectedSeat(seat);
    setMobileStep(3); // Automatically advance to Checkout on phone
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!selectedTour?.id || !selectedSeat || !boardingPoint) return;

    setSubmitting(true);
    try {
      const result = await startTourfloPayment(selectedTour.id, {
        seatNumber: selectedSeat,
        boardingPoint,
        travelDate,
        passengerName: passengerName.trim(),
        passengerPhone: passengerPhone.trim(),
      });

      if (result.status === 'success') {
        await fetchBookedSeats(selectedTour.id, travelDate);
        setSelectedSeat(null);
        setMobileStep(1);
        onBookingUpdated?.();
      } else if (result.status === 'failed' || result.status === 'verification_failed') {
        alert(result.message || 'Payment could not be completed. Please try again.');
        await fetchBookedSeats(selectedTour.id, travelDate);
      }
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Could not initiate payment.');
      await fetchBookedSeats(selectedTour.id, travelDate);
    } finally {
      setSubmitting(false);
    }
  };

  const totalSeats = Math.min(
    MAX_SEAT_ROWS * SEATS_PER_ROW,
    Math.max(1, Number(selectedTour?.totalSeats) || 32)
  );
  const totalRows = Math.ceil(totalSeats / SEATS_PER_ROW);
  const freeSeatsCount = Math.max(0, totalSeats - bookedSeats.length);

  const boardingOptions =
    Array.isArray(selectedTour?.boardingPoints) && selectedTour.boardingPoints.length > 0
      ? selectedTour.boardingPoints
      : selectedTour?.pickupCity
        ? [selectedTour.pickupCity]
        : [];

  const renderSeatButton = (row, col) => {
    const index = (row - 1) * SEATS_PER_ROW + ['A', 'B', 'C', 'D'].indexOf(col);
    if (index >= totalSeats) return <span key={`${row}${col}`} className="w-10 h-10" />;

    const seat = `${row}${col}`;
    const booked = bookedSeats.includes(seat);
    const active = selectedSeat === seat;
    const isWindow = col === 'A' || col === 'D';
    const isAisle = col === 'B' || col === 'C';
    const dimmed =
      (seatFilter === 'WINDOW' && !isWindow) ||
      (seatFilter === 'AISLE' && !isAisle);

    return (
      <button
        key={seat}
        type="button"
        disabled={booked || seatsLoading || submitting}
        onClick={() => handleSelectSeat(seat)}
        className={`w-10 h-10 rounded-xl text-xs font-extrabold transition ${
          booked
            ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
            : active
              ? 'bg-amber-400 text-slate-950 ring-2 ring-[#0B1F3A] shadow-sm'
              : dimmed
                ? 'bg-slate-50 border border-slate-200 text-slate-300'
                : 'bg-white border border-slate-300 text-slate-800 hover:border-amber-400'
        }`}
      >
        {seat}
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-[#F8F8F6] flex flex-col justify-between">
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        {/* Top City Filter Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1F3A]">
              Express AC Bus Booking
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Select route, pick your seat, and complete instant Razorpay checkout
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {cities.map((city) => (
              <button
                key={city}
                type="button"
                onClick={() => {
                  setSelectedCity(city);
                  setMobileStep(1);
                }}
                className={`px-3.5 py-2 rounded-full text-xs font-extrabold transition ${
                  selectedCity === city
                    ? 'bg-[#0B1F3A] text-amber-400'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {city === 'ALL' ? `All Cities (${routes.length})` : city}
              </button>
            ))}
          </div>
        </div>

        {/* MOBILE-ONLY STEP PROGRESS INDICATOR (< lg) */}
        <div className="lg:hidden bg-white rounded-2xl border border-slate-200 p-2 grid grid-cols-3 gap-1.5 text-xs">
          {[
            { step: 1, label: '1. Route', done: Boolean(selectedTour) },
            { step: 2, label: '2. Seat', done: Boolean(selectedSeat), disabled: !selectedTour },
            { step: 3, label: '3. Pay', done: false, disabled: !selectedSeat },
          ].map((item) => (
            <button
              key={item.step}
              type="button"
              disabled={item.disabled}
              onClick={() => setMobileStep(item.step)}
              className={`py-2.5 px-2 rounded-xl font-extrabold flex items-center justify-center gap-1 transition ${
                mobileStep === item.step
                  ? 'bg-[#0B1F3A] text-amber-400'
                  : item.disabled
                    ? 'text-slate-300 cursor-not-allowed'
                    : 'bg-slate-50 text-slate-700'
              }`}
            >
              {item.done && mobileStep !== item.step && (
                <CheckCircle2 size={13} className="text-emerald-600 shrink-0" />
              )}
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        {/* 3-STEP GRID (Responsive Wizard on Mobile, 3 Columns on Desktop) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* ==============================================================
              STEP 01: SELECT ROUTE
             ============================================================== */}
          <div
            className={`lg:col-span-4 space-y-3 ${
              mobileStep !== 1 ? 'hidden lg:block' : 'block'
            }`}
          >
            <div className="flex items-center justify-between px-1">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-700">
                STEP 01 · SELECT ROUTE ({selectedCity})
              </span>
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                • {filteredRoutes.length} live
              </span>
            </div>

            {routesLoading ? (
              <div className="bg-white rounded-3xl p-8 text-center text-xs font-semibold text-slate-500 border border-slate-200">
                Loading active AC bus routes...
              </div>
            ) : filteredRoutes.length === 0 ? (
              <div className="bg-white rounded-3xl p-8 text-center text-xs font-semibold text-slate-500 border border-slate-200">
                No routes available for this city.
              </div>
            ) : (
              <div className="space-y-3 max-h-[65vh] overflow-y-auto pr-1">
                {filteredRoutes.map((route) => {
                  const isSelected = selectedTour?.id === route.id;
                  return (
                    <button
                      key={route.id}
                      type="button"
                      onClick={() => handleSelectRoute(route)}
                      className={`w-full text-left p-5 rounded-3xl border transition ${
                        isSelected
                          ? 'bg-[#0B1F3A] text-white border-[#0B1F3A] shadow-lg'
                          : 'bg-white hover:border-amber-400 text-[#0B1F3A] border-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full ${
                            isSelected
                              ? 'bg-amber-400 text-slate-950'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          <Clock size={11} /> {route.departureTime}
                        </span>
                        <span
                          className={`text-[11px] font-bold ${
                            isSelected ? 'text-emerald-300' : 'text-emerald-700'
                          }`}
                        >
                          {isSelected
                            ? `${freeSeatsCount}/${totalSeats} free`
                            : `${route.totalSeats || 32} seats`}
                        </span>
                      </div>

                      <h3 className="text-sm sm:text-base font-extrabold mt-2.5 leading-snug">
                        {route.tourTitle}
                      </h3>

                      <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-current/10 text-xs">
                        <span className={isSelected ? 'text-slate-300' : 'text-slate-500'}>
                          {route.coachType || 'AC Coach'}
                        </span>
                        <span
                          className={`text-sm font-extrabold ${
                            isSelected ? 'text-amber-400' : 'text-[#0B1F3A]'
                          }`}
                        >
                          ₹{route.farePerSeat}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* ==============================================================
              STEP 02: PICK YOUR SEAT
             ============================================================== */}
          <div
            className={`lg:col-span-4 bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs ${
              mobileStep !== 2 ? 'hidden lg:block' : 'block'
            }`}
          >
            {/* Mobile Back Button */}
            <div className="lg:hidden mb-4 pb-3 border-b border-slate-100 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setMobileStep(1)}
                className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0B1F3A] bg-slate-100 px-3 py-1.5 rounded-xl"
              >
                <ArrowLeft size={14} /> Change Route
              </button>
              <span className="text-xs font-extrabold text-amber-700">
                ₹{selectedTour?.farePerSeat ?? '--'} / seat
              </span>
            </div>

            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-700">
                  STEP 02 · PICK YOUR SEAT
                </span>
                <h2 className="text-lg font-extrabold text-[#0B1F3A] mt-0.5">
                  {selectedTour?.coachType || 'Volvo 9600 AC Recliner'}
                </h2>
                <p className="text-[11px] text-slate-500 lg:hidden mt-0.5">
                  {selectedTour?.tourTitle}
                </p>
              </div>
              <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-[#0B1F3A] shrink-0">
                <Bus size={18} />
              </div>
            </div>

            {/* Seat Type Filter Pills */}
            <div className="grid grid-cols-3 gap-2 my-4">
              {[
                { id: 'ALL', label: 'All Seats' },
                { id: 'WINDOW', label: 'Window (A/D)' },
                { id: 'AISLE', label: 'Aisle (B/C)' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSeatFilter(tab.id)}
                  className={`py-2 px-2 rounded-xl text-[11px] font-extrabold transition ${
                    seatFilter === tab.id
                      ? 'bg-[#0B1F3A] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Legend */}
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 pb-3 mb-3 border-b border-slate-100">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-white border border-slate-300" /> Free
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-amber-400" /> Selected
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-slate-200" /> Booked
              </span>
            </div>

            <div className="flex justify-between text-[10px] font-extrabold text-slate-400 mb-2.5 px-1">
              <span>WINDOW</span>
              <span>CAPTAIN →</span>
            </div>

            {seatsLoading ? (
              <div className="py-10 text-center text-xs font-semibold text-slate-500">
                Checking seat availability for {travelDate}...
              </div>
            ) : seatsError ? (
              <div className="py-8 text-center space-y-3">
                <p className="text-xs font-semibold text-rose-600">{seatsError}</p>
                <button
                  type="button"
                  onClick={() => fetchBookedSeats(selectedTour?.id, travelDate)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B1F3A] text-white text-xs font-bold"
                >
                  <RefreshCw size={13} /> Retry
                </button>
              </div>
            ) : (
              <div className="space-y-2 max-w-[260px] mx-auto">
                {Array.from({ length: totalRows }, (_, i) => i + 1).map((row) => (
                  <div key={row} className="flex justify-between items-center">
                    <div className="flex gap-2">
                      {SEAT_COLUMNS_LEFT.map((col) => renderSeatButton(row, col))}
                    </div>
                    <span className="text-[9px] font-extrabold text-slate-300">AISLE</span>
                    <div className="flex gap-2">
                      {SEAT_COLUMNS_RIGHT.map((col) => renderSeatButton(row, col))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ==============================================================
              STEP 03: 60-SEC CHECKOUT & PAYMENT
             ============================================================== */}
          <div
            className={`lg:col-span-4 bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs ${
              mobileStep !== 3 ? 'hidden lg:block' : 'block'
            }`}
          >
            {/* Mobile Back Button */}
            <div className="lg:hidden mb-4 pb-3 border-b border-slate-100 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setMobileStep(2)}
                className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0B1F3A] bg-slate-100 px-3 py-1.5 rounded-xl"
              >
                <ArrowLeft size={14} /> Change Seat
              </button>
              {selectedSeat && (
                <span className="text-xs font-extrabold bg-amber-100 text-amber-900 px-2.5 py-1 rounded-lg">
                  Seat {selectedSeat}
                </span>
              )}
            </div>

            <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-700">
              STEP 03 · 60-SEC CHECKOUT
            </span>
            <h2 className="text-lg font-extrabold text-[#0B1F3A] mt-0.5">
              {selectedSeat
                ? `Seat ${selectedSeat} • ₹${selectedTour?.farePerSeat ?? '--'}`
                : 'Select a seat from Step 02'}
            </h2>
            {selectedTour && (
              <p className="text-xs text-slate-500 mt-0.5">
                {selectedTour.tourTitle} ({selectedTour.departureTime})
              </p>
            )}

            <form onSubmit={handleCheckout} className="mt-5 space-y-3.5">
              <div>
                <label className="text-xs font-bold text-slate-600 flex items-center gap-1 mb-1">
                  <MapPin size={13} /> Boarding Stop
                </label>
                <select
                  required
                  value={boardingPoint}
                  onChange={(e) => setBoardingPoint(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  <option value="" disabled>
                    Select boarding stop
                  </option>
                  {boardingOptions.map((stop, idx) => (
                    <option key={`${stop}-${idx}`} value={stop}>
                      {stop}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 flex items-center gap-1 mb-1">
                  <Calendar size={13} /> Travel Date
                </label>
                <input
                  type="date"
                  required
                  min={getLocalDateString()}
                  value={travelDate}
                  onChange={(e) => setTravelDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 flex items-center gap-1 mb-1">
                  <User size={13} /> Passenger Full Name
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  placeholder="Passenger Full Name"
                  value={passengerName}
                  onChange={(e) => setPassengerName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 flex items-center gap-1 mb-1">
                  <Phone size={13} /> Mobile Number (for E-Ticket & Cancel)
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
                  onChange={(e) =>
                    setPassengerPhone(e.target.value.replace(/\D/g, '').slice(0, 10))
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={!selectedSeat || submitting || seatsLoading}
                className="w-full bg-amber-400 hover:bg-amber-300 disabled:bg-slate-200 disabled:text-slate-400 text-slate-950 font-extrabold py-3.5 rounded-xl text-sm transition shadow-xs"
              >
                {submitting
                  ? 'Opening Razorpay Checkout...'
                  : selectedSeat
                    ? `Proceed to Pay ₹${selectedTour?.farePerSeat ?? '--'} (Seat ${selectedSeat})`
                    : 'Pick a Seat to Continue'}
              </button>

              <p className="text-[11px] text-center text-slate-500 flex items-center justify-center gap-1 pt-1">
                <ShieldCheck size={13} className="text-emerald-600" />
                <span>Secured by Razorpay • Cancel anytime in My Tickets</span>
              </p>
            </form>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}