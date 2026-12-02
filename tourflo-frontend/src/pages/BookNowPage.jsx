import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Zap,
  RotateCcw,
  MapPin,
  Clock,
  Calendar,
  QrCode,
  Sparkles,
  Bus,
  ArrowRight,
  Ban,
  RefreshCw,
  Ticket,
  Search,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import apiClient from '../api/apiClient';
import Footer from '../components/Footer';

const CITIES = ['Mumbai', 'Hyderabad', 'Delhi', 'Kolkata'];
const ROWS = [1, 2, 3, 4, 5, 6, 7, 8];

// Use the browser's local date (avoids UTC date shifting).
const getLocalDate = () => {
  const now = new Date();
  const localTime = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return localTime.toISOString().slice(0, 10);
};

export default function BookNowPage({ onBookingUpdated }) {
  const [selectedCity, setSelectedCity] = useState('Mumbai');
  const [routes, setRoutes] = useState([]);
  const [routesLoading, setRoutesLoading] = useState(true);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [selectedSeat, setSelectedSeat] = useState(null);
  const [bookedSeats, setBookedSeats] = useState([]);
  const [seatsLoading, setSeatsLoading] = useState(false);
  const [seatsError, setSeatsError] = useState('');
  const seatRequestId = useRef(0);
  const [seatFilter, setSeatFilter] = useState('ALL'); // 'ALL' | 'WINDOW' | 'AISLE'

  // This is a browser-side selection timer only; it does not reserve a seat on the server.
  const [holdSeconds, setHoldSeconds] = useState(300);

  // Checkout Form State
  const [boardingPoint, setBoardingPoint] = useState('');
  const [travelDate, setTravelDate] = useState(getLocalDate);
  const [passengerName, setPassengerName] = useState('');
  const [passengerPhone, setPassengerPhone] = useState('');
  const [applyTourfloCash, setApplyTourfloCash] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Confirmed Ticket & Cancel State
  const [confirmedTicket, setConfirmedTicket] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  // Dynamic My Bookings Lookup by Phone
  const [lookupPhone, setLookupPhone] = useState('');
  const [myBookings, setMyBookings] = useState([]);
  const [lookupLoading, setLookupLoading] = useState(false);

  const fetchCityRoutes = useCallback(async (city, keepRouteId = null) => {
    setRoutesLoading(true);
    try {
      const res = await apiClient.get('/tours/search', {
        params: { pickup: city, destination: '' },
      });
      const list = Array.isArray(res.data) ? res.data : [];
      setRoutes(list);

      if (list.length > 0) {
        const matched = keepRouteId ? list.find((r) => r.id === keepRouteId) : null;
        const active = matched || list[0];
        setSelectedRoute(active);
        setBoardingPoint((prev) =>
          active.boardingPoints?.includes(prev) ? prev : active.boardingPoints?.[0] || active.pickupCity
        );
      } else {
        setSelectedRoute(null);
      }
    } catch (err) {
      console.error('Dynamic routes fetch error:', err);
      setRoutes([]);
      setSelectedRoute(null);
    } finally {
      setRoutesLoading(false);
    }
  }, []);

  // Load booked seats for one route and one travel date.
  const fetchBookedSeats = useCallback(async (routeId, date) => {
    const requestId = ++seatRequestId.current;

    if (!routeId || !date) {
      setBookedSeats([]);
      setSeatsError('');
      setSeatsLoading(false);
      return [];
    }

    setSeatsLoading(true);
    setSeatsError('');

    try {
      const res = await apiClient.get(`/tours/${routeId}/seats`, {
        params: { date },
      });

      const seats = Array.isArray(res.data)
        ? res.data
        : Array.isArray(res.data?.bookedSeats)
        ? res.data.bookedSeats
        : [];

      // Ignore an older response if the user changed route/date while it was loading.
      if (requestId === seatRequestId.current) {
        setBookedSeats(seats);
      }

      return seats;
    } catch (err) {
      console.error('Booked seats fetch error:', err);
      if (requestId === seatRequestId.current) {
        setBookedSeats([]);
        setSeatsError('Seat availability load nahi ho paayi. Please retry karein.');
      }
      return null;
    } finally {
      if (requestId === seatRequestId.current) {
        setSeatsLoading(false);
      }
    }
  }, []);

  const fetchBookingsByPhone = useCallback(async (phone) => {
    const clean = phone.trim();
    if (!clean) return;
    setLookupLoading(true);
    try {
      const res = await apiClient.get('/tours/bookings', {
        params: { phone: clean },
      });
      setMyBookings(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Bookings lookup error:', err);
      setMyBookings([]);
    } finally {
      setLookupLoading(false);
    }
  }, []);

  // Initial + City change dynamic load
  useEffect(() => {
    fetchCityRoutes(selectedCity);
    setSelectedSeat(null);
    setConfirmedTicket(null);
  }, [selectedCity, fetchCityRoutes]);

  // Fetch seat availability whenever the selected route or travel date changes.
  useEffect(() => {
    setSelectedSeat(null);
    if (selectedRoute?.id) {
      fetchBookedSeats(selectedRoute.id, travelDate);
    } else {
      // Invalidate any seat request that may still be running for the previous route.
      fetchBookedSeats(null, travelDate);
    }
  }, [selectedRoute?.id, travelDate, fetchBookedSeats]);

  // Countdown timer when a seat is selected
  useEffect(() => {
    if (!selectedSeat) {
      setHoldSeconds(300);
      return;
    }
    setHoldSeconds(300);
    const timer = setInterval(() => {
      setHoldSeconds((prev) => {
        if (prev <= 1) {
          setSelectedSeat(null);
          return 300;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [selectedSeat]);

  const handleRouteSelect = (route) => {
    setSelectedRoute(route);
    setBoardingPoint(route.boardingPoints?.[0] || route.pickupCity);
    setSelectedSeat(null);
    setConfirmedTicket(null);
  };

  const isSeatAllowedByFilter = (seat) => {
    if (seatFilter === 'WINDOW') return seat.endsWith('A') || seat.endsWith('D');
    if (seatFilter === 'AISLE') return seat.endsWith('B') || seat.endsWith('C');
    return true;
  };

  const baseFare = Number(selectedRoute?.farePerSeat || 0);
  const discount = applyTourfloCash && baseFare > 60 ? 50 : 0;
  const finalFare = Math.max(0, baseFare - discount);

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    if (!selectedRoute || !selectedSeat || seatsLoading || seatsError) return;

    setSubmitting(true);
    try {
      const res = await apiClient.post(`/tours/${selectedRoute.id}/book`, {
        seatNumber: selectedSeat,
        boardingPoint,
        travelDate,
        passengerName,
        passengerPhone,
      });

      const bookedObj = {
        ...res.data,
        tourRoute: selectedRoute,
        finalFare,
      };
      setConfirmedTicket(bookedObj);
      setSelectedSeat(null);
      setLookupPhone(passengerPhone);

      await fetchCityRoutes(selectedCity, selectedRoute.id);
      await fetchBookedSeats(selectedRoute.id, travelDate);
      await fetchBookingsByPhone(passengerPhone);
      if (onBookingUpdated) onBookingUpdated();
    } catch (err) {
      alert(err.response?.data?.message || 'Seat booking failed, dobara try karein.');
      await fetchBookedSeats(selectedRoute.id, travelDate);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelBooking = async (bookingId, phoneToRefresh) => {
    if (!bookingId) return;
    if (!window.confirm('Kya aap ye ticket cancel karke seat turant free karna chahte hain?')) return;

    setCancellingId(bookingId);
    try {
      await apiClient.put(`/tours/bookings/${bookingId}/cancel`);
      if (confirmedTicket?.id === bookingId) {
        setConfirmedTicket(null);
      }
      await fetchCityRoutes(selectedCity, selectedRoute?.id);
      if (selectedRoute?.id) {
        await fetchBookedSeats(selectedRoute.id, travelDate);
      }
      const targetPhone = phoneToRefresh || lookupPhone;
      if (targetPhone) await fetchBookingsByPhone(targetPhone);
      if (onBookingUpdated) onBookingUpdated();
    } catch (err) {
      alert(err.response?.data?.message || 'Cancel karne mein error aaya.');
    } finally {
      setCancellingId(null);
    }
  };

  const mins = String(Math.floor(holdSeconds / 60)).padStart(2, '0');
  const secs = String(holdSeconds % 60).padStart(2, '0');

  return (
    <div className="bg-[#F8F8F6] text-[#0B1F3A] min-h-screen">
      {/* 1. DYNAMIC EXPRESS BOOKING HEADER */}
      <section className="bg-[#0B1F3A] text-white pt-10 pb-14 px-6">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="inline-flex flex-wrap items-center gap-2.5 bg-amber-400/15 border border-amber-400/30 text-amber-300 text-xs font-extrabold px-3.5 py-1.5 rounded-full mb-3">
              <Zap size={14} className="text-amber-400" />
              <span>60-Second Dynamic Seat Engine</span>
              <span>•</span>
              <RotateCcw size={13} />
              <span>Instant Anytime Cancel</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
              Book your AC bus seat now.
            </h1>
          </div>

          {/* City Switcher Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {CITIES.map((city) => (
              <button
                key={city}
                onClick={() => setSelectedCity(city)}
                className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-extrabold transition ${
                  selectedCity === city
                    ? 'bg-amber-400 text-slate-950 shadow-lg'
                    : 'bg-white/10 text-slate-200 hover:bg-white/20'
                }`}
              >
                {city}
              </button>
            ))}
            <button
              onClick={() => {
                fetchCityRoutes(selectedCity, selectedRoute?.id);
                if (selectedRoute?.id) fetchBookedSeats(selectedRoute.id, travelDate);
              }}
              title="Refresh routes and seats"
              className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-amber-300 transition"
            >
              <RefreshCw size={16} className={routesLoading ? 'animate-spin' : ''} />
            </button>
          </div>
        </div>
      </section>

      {/* 2. 3-STEP LIVE INTERACTIVE BOOKING CONSOLE */}
      <section className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* COLUMN 1: STEP 1 — SELECT ROUTE & SLOT (4 Cols) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-amber-600">
                Step 01 · Select Route ({selectedCity})
              </span>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                ● {routes.length} live
              </span>
            </div>

            {routesLoading && routes.length === 0 ? (
              <div className="space-y-3">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-28 rounded-3xl bg-slate-200/70 animate-pulse" />
                ))}
              </div>
            ) : routes.length === 0 ? (
              <div className="bg-white p-8 rounded-3xl border border-dashed border-slate-300 text-center space-y-2">
                <p className="text-sm font-extrabold text-slate-700">
                  {selectedCity} mein abhi koi route database mein nahi mila.
                </p>
                <p className="text-xs text-slate-500">
                  MySQL `tour_coach_routes` check karein ya doosri city chunein.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {routes.map((route) => {
                  const isSelected = selectedRoute?.id === route.id;
                  const totalSeats = Number(route.totalSeats || 32);
                  const freeSeats = Math.max(0, totalSeats - bookedSeats.length);

                  return (
                    <motion.div
                      key={route.id}
                      whileHover={{ x: 3 }}
                      onClick={() => handleRouteSelect(route)}
                      className={`cursor-pointer p-5 rounded-3xl border-2 transition-all ${
                        isSelected
                          ? 'bg-[#0B1F3A] text-white border-[#0B1F3A] shadow-xl'
                          : 'bg-white border-slate-200/90 hover:border-amber-400'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span
                          className={`px-2.5 py-0.5 rounded-full flex items-center gap-1 ${
                            isSelected ? 'bg-amber-400 text-slate-950' : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          <Clock size={11} /> {route.departureTime}
                        </span>
                        <span className={isSelected ? 'text-emerald-400' : 'text-emerald-600'}>
                          {isSelected
                            ? seatsLoading
                              ? 'Checking...'
                              : seatsError
                              ? 'Unavailable'
                              : `${freeSeats}/${totalSeats} free`
                            : `${totalSeats} seats`}
                        </span>
                      </div>

                      <h3 className="text-base font-extrabold mt-2.5">{route.tourTitle}</h3>
                      <div className="flex items-center justify-between mt-1.5">
                        <p className={`text-xs ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                          {route.coachType}
                        </p>
                        <span className={`text-sm font-black ${isSelected ? 'text-amber-400' : 'text-[#0B1F3A]'}`}>
                          ₹{route.farePerSeat}
                        </span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>

          {/* COLUMN 2: STEP 2 — LIVE AC BUS SEAT MAP + WINDOW/AISLE FILTER (4 Cols) */}
          <div className="lg:col-span-4 bg-white rounded-[2rem] border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-xs font-black uppercase tracking-wider text-amber-600">
                  Step 02 · Pick Your Seat
                </span>
                <h3 className="text-lg font-extrabold text-[#0B1F3A] mt-0.5">
                  {selectedRoute ? selectedRoute.coachType : 'No route selected'}
                </h3>
              </div>
              <Bus size={22} className="text-slate-400" />
            </div>

            {/* Window / Aisle Filter Pills */}
            <div className="flex items-center gap-1.5 mt-4 bg-[#F8F8F6] p-1 rounded-xl text-[11px] font-extrabold">
              {[
                { id: 'ALL', label: 'All Seats' },
                { id: 'WINDOW', label: 'Window (A/D)' },
                { id: 'AISLE', label: 'Aisle (B/C)' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setSeatFilter(f.id)}
                  className={`flex-1 py-1.5 rounded-lg transition ${
                    seatFilter === f.id
                      ? 'bg-[#0B1F3A] text-amber-400 shadow-sm'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* Legend */}
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 my-3 px-1">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-white border border-slate-300 inline-block" /> Free
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-amber-400 inline-block" /> Selected
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-slate-200 inline-block" /> Booked
              </span>
            </div>

            {selectedRoute && seatsLoading && (
              <p className="text-xs text-slate-500 text-center my-3">
                Loading seats for {travelDate}...
              </p>
            )}

            {selectedRoute && seatsError && (
              <div className="my-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-center">
                <p className="text-xs text-rose-700">{seatsError}</p>
                <button
                  type="button"
                  onClick={() => fetchBookedSeats(selectedRoute.id, travelDate)}
                  className="mt-2 text-xs font-bold text-rose-800 underline"
                >
                  Retry seat loading
                </button>
              </div>
            )}

            {/* Coach Seat Grid */}
            {selectedRoute && (
              <div className="bg-[#F8F8F6] p-4 rounded-2xl border border-slate-200/70">
                <div className="flex justify-between text-[10px] font-extrabold text-slate-400 mb-3">
                  <span>WINDOW</span>
                  <span>CAPTAIN →</span>
                </div>

                <div className="space-y-2">
                  {ROWS.map((row) => (
                    <div key={row} className="flex justify-between items-center">
                      <div className="flex gap-2">
                        {['A', 'B'].map((col) => {
                          const seat = `${row}${col}`;
                          const isBooked = bookedSeats.includes(seat);
                          const isChosen = selectedSeat === seat;
                          const matchesFilter = isSeatAllowedByFilter(seat);

                          return (
                            <button
                              key={seat}
                              type="button"
                              disabled={isBooked || seatsLoading || Boolean(seatsError) || !matchesFilter}
                              onClick={() => setSelectedSeat(seat)}
                              className={`w-10 h-9 rounded-lg text-xs font-extrabold transition ${
                                isBooked
                                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                                  : isChosen
                                  ? 'bg-amber-400 text-slate-950 ring-2 ring-[#0B1F3A] scale-105'
                                  : matchesFilter
                                  ? 'bg-white border border-slate-300 hover:border-amber-400 text-slate-800'
                                  : 'bg-white/50 border border-slate-200/60 text-slate-300'
                              }`}
                            >
                              {seat}
                            </button>
                          );
                        })}
                      </div>

                      <span className="text-[9px] font-bold text-slate-300">AISLE</span>

                      <div className="flex gap-2">
                        {['C', 'D'].map((col) => {
                          const seat = `${row}${col}`;
                          const isBooked = bookedSeats.includes(seat);
                          const isChosen = selectedSeat === seat;
                          const matchesFilter = isSeatAllowedByFilter(seat);

                          return (
                            <button
                              key={seat}
                              type="button"
                              disabled={isBooked || seatsLoading || Boolean(seatsError) || !matchesFilter}
                              onClick={() => setSelectedSeat(seat)}
                              className={`w-10 h-9 rounded-lg text-xs font-extrabold transition ${
                                isBooked
                                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                                  : isChosen
                                  ? 'bg-amber-400 text-slate-950 ring-2 ring-[#0B1F3A] scale-105'
                                  : matchesFilter
                                  ? 'bg-white border border-slate-300 hover:border-amber-400 text-slate-800'
                                  : 'bg-white/50 border border-slate-200/60 text-slate-300'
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
            )}
          </div>

          {/* COLUMN 3: STEP 3 — INSTANT CHECKOUT OR LIVE BOARDING PASS (4 Cols) */}
          <div className="lg:col-span-4">
            <AnimatePresence mode="wait">
              {confirmedTicket ? (
                <motion.div
                  key="boarding-pass"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-[#0B1F3A] text-white rounded-[2rem] p-7 shadow-2xl relative overflow-hidden"
                >
                  <div className="flex items-center justify-between">
                    <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[11px] font-extrabold px-3 py-1 rounded-full">
                      ✓ SEAT {confirmedTicket.seatNumber} CONFIRMED
                    </span>
                    <span className="text-xs font-extrabold text-amber-400">
                      #{confirmedTicket.id}
                    </span>
                  </div>

                  <h3 className="text-xl font-extrabold mt-4">
                    {confirmedTicket.tourRoute?.tourTitle}
                  </h3>
                  <p className="text-xs text-slate-300 mt-1">
                    Passenger: <strong>{confirmedTicket.passengerName}</strong> ({confirmedTicket.passengerPhone})
                  </p>

                  <div className="my-5 border-t-2 border-dashed border-slate-700" />

                  <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center justify-between gap-3">
                    <div className="space-y-1 text-xs">
                      <p className="text-amber-400 font-bold">
                        Pickup: {confirmedTicket.selectedBoardingPoint}
                      </p>
                      <p className="text-white font-semibold">
                        {confirmedTicket.travelDate} • {confirmedTicket.tourRoute?.departureTime}
                      </p>
                      <p className="text-emerald-400 font-bold">
                        Fare: ₹{confirmedTicket.finalFare}
                      </p>
                    </div>
                    <div className="p-2 bg-white text-slate-950 rounded-xl shrink-0">
                      <QrCode size={36} />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 mt-6">
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="bg-white/10 hover:bg-white/20 text-white font-extrabold py-3 rounded-xl text-xs flex items-center justify-center gap-1.5 transition"
                    >
                      <Printer size={14} />
                      <span>Print Pass</span>
                    </button>

                    <button
                      type="button"
                      disabled={cancellingId === confirmedTicket.id}
                      onClick={() =>
                        handleCancelBooking(confirmedTicket.id, confirmedTicket.passengerPhone)
                      }
                      className="bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-200 font-extrabold py-3 rounded-xl text-xs flex items-center justify-center gap-1.5 transition"
                    >
                      <Ban size={14} />
                      <span>{cancellingId === confirmedTicket.id ? 'Cancelling...' : 'Cancel Anytime'}</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setConfirmedTicket(null)}
                    className="mt-2.5 w-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold py-3 rounded-xl text-xs transition"
                  >
                    Book Another Seat
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key="checkout-form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-white rounded-[2rem] border border-slate-200 p-6 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black uppercase tracking-wider text-amber-600">
                      Step 03 · 60-Sec Checkout
                    </span>
                    {selectedSeat && (
                      <span className="text-[11px] font-extrabold bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full">
                        Selection {mins}:{secs}
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg font-extrabold text-[#0B1F3A] mt-0.5">
                    {selectedSeat ? `Locking Seat ${selectedSeat}` : 'Select a seat from Step 02'}
                  </h3>

                  <form onSubmit={handleConfirmBooking} className="mt-4 space-y-3.5">
                    <div>
                      <label className="text-xs font-bold text-slate-500 flex items-center gap-1 mb-1">
                        <MapPin size={12} /> Boarding Stop
                      </label>
                      <select
                        value={boardingPoint}
                        onChange={(e) => setBoardingPoint(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold bg-white"
                      >
                        {selectedRoute?.boardingPoints?.map((bp, i) => (
                          <option key={i} value={bp}>{bp}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-500 flex items-center gap-1 mb-1">
                        <Calendar size={12} /> Travel Date
                      </label>
                      <input
                        type="date"
                        required
                        value={travelDate}
                        min={getLocalDate()}
                        onChange={(e) => {
                          setTravelDate(e.target.value);
                          setSelectedSeat(null);
                        }}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold"
                      />
                    </div>

                    <input
                      type="text"
                      required
                      placeholder="Passenger Full Name"
                      value={passengerName}
                      onChange={(e) => setPassengerName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold"
                    />

                    <input
                      type="tel"
                      required
                      placeholder="Mobile Number (for E-Ticket & Cancel)"
                      value={passengerPhone}
                      onChange={(e) => setPassengerPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold"
                    />

                    <label className="flex items-center justify-between p-3 rounded-xl bg-amber-50/80 border border-amber-200 cursor-pointer">
                      <div className="flex items-center gap-2 text-xs font-extrabold text-amber-900">
                        <Sparkles size={15} className="text-amber-600" />
                        <span>Apply ₹50 Tourflo Cash</span>
                      </div>
                      <input
                        type="checkbox"
                        checked={applyTourfloCash}
                        onChange={(e) => setApplyTourfloCash(e.target.checked)}
                        className="accent-[#0B1F3A] w-4 h-4"
                      />
                    </label>

                    <button
                      type="submit"
                      disabled={!selectedSeat || submitting || seatsLoading || Boolean(seatsError)}
                      className="w-full bg-amber-400 hover:bg-amber-300 disabled:bg-slate-200 disabled:text-slate-400 text-slate-950 font-extrabold py-4 rounded-2xl text-sm transition flex items-center justify-center gap-2 shadow-md shadow-amber-200/60"
                    >
                      <span>
                        {submitting
                          ? 'Confirming Seat...'
                          : selectedSeat
                          ? `Confirm Seat ${selectedSeat} · ₹${finalFare}`
                          : 'Pick a Seat to Continue'}
                      </span>
                      {selectedSeat && <ArrowRight size={16} />}
                    </button>

                    <p className="text-[11px] text-center text-slate-500 font-semibold flex items-center justify-center gap-1">
                      <ShieldCheck size={13} className="text-emerald-600" /> Free reschedule • Cancel anytime
                    </p>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* 3. DYNAMIC MY BOOKINGS LOOKUP & INSTANT CANCEL BAR */}
        <div className="mt-14 bg-white rounded-[2rem] border border-slate-200 p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase text-amber-600">
                <Ticket size={14} /> Manage & Cancel Anytime
              </span>
              <h3 className="text-xl font-extrabold text-[#0B1F3A] mt-0.5">
                Find your booked tickets by mobile number
              </h3>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                fetchBookingsByPhone(lookupPhone);
              }}
              className="flex items-center gap-2 w-full md:w-auto"
            >
              <div className="relative flex-1 md:w-64">
                <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="tel"
                  placeholder="Enter mobile number"
                  value={lookupPhone}
                  onChange={(e) => setLookupPhone(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-300 text-xs font-bold"
                />
              </div>
              <button
                type="submit"
                className="bg-[#0B1F3A] hover:bg-slate-800 text-white text-xs font-extrabold px-5 py-2.5 rounded-xl transition"
              >
                {lookupLoading ? 'Searching...' : 'Fetch Tickets'}
              </button>
            </form>
          </div>

          {myBookings.length > 0 && (
            <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {myBookings.map((b) => {
                const isCancelled = b.status === 'CANCELLED';
                return (
                  <div
                    key={b.id}
                    className={`p-5 rounded-2xl border flex flex-col justify-between ${
                      isCancelled ? 'bg-slate-50 border-slate-200 opacity-70' : 'bg-[#F8F8F6] border-slate-200'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs font-extrabold">
                        <span className="text-[#0B1F3A]">Seat {b.seatNumber}</span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] ${
                            isCancelled
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {b.status || 'CONFIRMED'}
                        </span>
                      </div>
                      <p className="text-sm font-extrabold text-[#0B1F3A] mt-2">
                        {b.tourRoute?.tourTitle || 'Tourflo AC Coach'}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        {b.selectedBoardingPoint} • {b.travelDate}
                      </p>
                    </div>

                    {!isCancelled && (
                      <button
                        type="button"
                        disabled={cancellingId === b.id}
                        onClick={() => handleCancelBooking(b.id, b.passengerPhone)}
                        className="mt-4 w-full py-2 rounded-xl border border-rose-300 text-rose-700 hover:bg-rose-50 text-xs font-extrabold transition"
                      >
                        {cancellingId === b.id ? 'Cancelling...' : 'Cancel Ticket Now'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}