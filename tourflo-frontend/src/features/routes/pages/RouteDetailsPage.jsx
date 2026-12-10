import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bus,
  CalendarDays,
  Clock3,
  MapPin,
  Navigation,
  Route as RouteIcon,
  Ticket,
  Timer,
  Wallet,
} from 'lucide-react';
import apiClient from '../../../api/apiClient';
import Footer from '../../../components/layout/Footer';

const getLocalDateString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getDurationMinutes = (tour) => {
  const numericValue = Number(
    tour?.estimatedTravelMinutes ?? tour?.estimatedDurationMinutes ?? tour?.travelTimeMinutes
  );
  if (Number.isFinite(numericValue) && numericValue > 0) return numericValue;

  const durationText = String(tour?.estimatedTravelTime || tour?.duration || '').trim();
  if (!durationText || !/\d/.test(durationText)) return null;

  const hours = durationText.match(/(\d+(?:\.\d+)?)\s*(?:h|hr|hrs|hour|hours)/i);
  const minutes = durationText.match(/(\d+)\s*(?:m|min|mins|minute|minutes)/i);
  const total = (hours ? Number(hours[1]) * 60 : 0) + (minutes ? Number(minutes[1]) : 0);
  if (total > 0) return Math.round(total);

  const simpleNumber = durationText.match(/^\s*(\d+)\s*$/);
  return simpleNumber ? Number(simpleNumber[1]) : null;
};

const formatDuration = (minutes) => {
  if (!minutes) return 'Not configured';
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  if (hours && remainingMinutes) return `${hours} hr ${remainingMinutes} min`;
  if (hours) return `${hours} hr`;
  return `${remainingMinutes} min`;
};

const getArrivalTime = (departureTime, durationMinutes) => {
  if (!departureTime || !durationMinutes) return null;
  const match = String(departureTime).match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return null;

  let hours = Number(match[1]) % 12;
  const minutes = Number(match[2]);
  if (match[3].toUpperCase() === 'PM') hours += 12;
  const arrival = new Date();
  arrival.setHours(hours, minutes + durationMinutes, 0, 0);
  return arrival.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
};

export default function RouteDetailsPage({
  tour,
  initialTravelDate,
  onBack,
  onBook,
  refreshTrigger = 0,
}) {
  const [travelDate, setTravelDate] = useState(() => initialTravelDate || getLocalDateString());
  const [bookedSeats, setBookedSeats] = useState([]);
  const [seatsLoading, setSeatsLoading] = useState(true);
  const [seatsError, setSeatsError] = useState('');

  const boardingPoints = useMemo(() => {
    const points = Array.isArray(tour?.boardingPoints)
      ? tour.boardingPoints.map((point) => String(point || '').trim()).filter(Boolean)
      : [];
    return points.length ? points : [tour?.pickupCity || 'Pickup point not set'];
  }, [tour?.boardingPoints, tour?.pickupCity]);

  const firstPickup = boardingPoints[0];
  const destination = tour?.destinationCity || 'Destination not set';
  const durationMinutes = getDurationMinutes(tour);
  const durationLabel = formatDuration(durationMinutes);
  const arrivalTime = getArrivalTime(tour?.departureTime, durationMinutes);
  const totalSeats = Math.max(0, Number(tour?.totalSeats) || 32);
  const availableSeats = Math.max(0, totalSeats - bookedSeats.length);

  const originForMap = `${firstPickup}, ${tour?.pickupCity || ''}, India`;
  const destinationForMap = `${destination}, ${tour?.pickupCity || ''}, India`;
  const mapEmbedUrl = `https://maps.google.com/maps?output=embed&saddr=${encodeURIComponent(
    originForMap
  )}&daddr=${encodeURIComponent(destinationForMap)}`;

  const mapDirectionsUrl = useMemo(() => {
    const params = new URLSearchParams({
      api: '1',
      origin: originForMap,
      destination: destinationForMap,
      travelmode: 'driving',
    });
    if (boardingPoints.length > 1) {
      params.set(
        'waypoints',
        boardingPoints
          .slice(1)
          .map((point) => `${point}, ${tour?.pickupCity || ''}, India`)
          .join('|')
      );
    }
    return `https://www.google.com/maps/dir/?${params.toString()}`;
  }, [originForMap, destinationForMap, boardingPoints, tour?.pickupCity]);

  useEffect(() => {
    let active = true;

    const loadSeats = async () => {
      if (!tour?.id || !travelDate) return;
      setSeatsLoading(true);
      setSeatsError('');
      try {
        const response = await apiClient.get(`/tours/${tour.id}/seats`, {
          params: { date: travelDate },
        });
        const data = response.data;
        const seats = Array.isArray(data)
          ? data
          : Array.isArray(data?.bookedSeats)
            ? data.bookedSeats
            : [];
        if (active) setBookedSeats(seats);
      } catch (error) {
        console.error('Route detail seat availability error:', error);
        if (active) {
          setBookedSeats([]);
          setSeatsError(
            error.response?.data?.message || 'Seat availability load nahi ho paayi.'
          );
        }
      } finally {
        if (active) setSeatsLoading(false);
      }
    };

    loadSeats();
    return () => {
      active = false;
    };
  }, [tour?.id, travelDate, refreshTrigger]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0B1F3A]">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-12">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-600 hover:text-[#0B1F3A] mb-4 transition"
        >
          <ArrowLeft size={16} className="text-amber-500" /> Back to available routes
        </button>

        {/* Top Route Banner (Deep Navy + Amber Theme) */}
        <section className="bg-[#0B1F3A] text-white rounded-3xl p-5 sm:p-7 shadow-lg">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 bg-amber-400/15 border border-amber-300/30 text-amber-300 text-xs font-extrabold px-3 py-1 rounded-full">
                <Bus size={13} className="text-amber-400" /> AC BUS ROUTE
              </span>
              <h1 className="text-2xl sm:text-4xl font-black mt-3 tracking-tight">
                {tour?.tourTitle || `${firstPickup} to ${destination}`}
              </h1>
              <p className="text-slate-300 text-xs sm:text-sm mt-1">
                {tour?.coachType || 'AC Coach'} · Route #{tour?.id}
              </p>
            </div>
            <div className="lg:text-right">
              <p className="text-xs text-slate-300 font-semibold">Fare per seat</p>
              <p className="text-3xl font-black text-amber-400">
                ₹{Number(tour?.farePerSeat) || 0}
              </p>
            </div>
          </div>
        </section>

        {/* 4 Key Telemetry Cards */}
        <section className="grid sm:grid-cols-2 xl:grid-cols-4 gap-3 mt-4">
          <div className="bg-white border border-slate-200/90 rounded-2xl p-4">
            <div className="flex items-center gap-2 text-slate-500 text-xs font-bold">
              <Clock3 size={15} className="text-amber-500" /> Departure
            </div>
            <p className="text-lg font-extrabold text-[#0B1F3A] mt-1.5">
              {tour?.departureTime || 'Not set'}
            </p>
          </div>
          <div className="bg-white border border-slate-200/90 rounded-2xl p-4">
            <div className="flex items-center gap-2 text-slate-500 text-xs font-bold">
              <Timer size={15} className="text-amber-500" /> Estimated journey time
            </div>
            <p className="text-lg font-extrabold text-[#0B1F3A] mt-1.5">{durationLabel}</p>
            {!durationMinutes && (
              <p className="text-[11px] text-amber-700 mt-1">Route duration needs to be configured</p>
            )}
          </div>
          <div className="bg-white border border-slate-200/90 rounded-2xl p-4">
            <div className="flex items-center gap-2 text-slate-500 text-xs font-bold">
              <Navigation size={15} className="text-amber-500" /> Estimated arrival
            </div>
            <p className="text-lg font-extrabold text-[#0B1F3A] mt-1.5">
              {arrivalTime || 'Not available'}
            </p>
          </div>
          <div className="bg-white border border-slate-200/90 rounded-2xl p-4">
            <div className="flex items-center gap-2 text-slate-500 text-xs font-bold">
              <Ticket size={15} className="text-emerald-600" /> Seats available
            </div>
            <p className="text-lg font-extrabold text-[#0B1F3A] mt-1.5">
              {seatsLoading ? 'Checking...' : seatsError ? 'Unavailable' : `${availableSeats} / ${totalSeats}`}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">For selected travel date</p>
          </div>
        </section>

        {/* Map + Stops & Booking Sidebar */}
        <div className="grid lg:grid-cols-12 gap-5 mt-5 items-start">
          <section className="lg:col-span-8 bg-white border border-slate-200/90 rounded-3xl p-4 sm:p-5 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3.5">
              <div>
                <h2 className="text-lg font-extrabold text-[#0B1F3A]">Route map</h2>
                <p className="text-xs text-slate-500 mt-0.5">{firstPickup} → {destination}</p>
              </div>
              <a
                href={mapDirectionsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-[#0B1F3A] border border-amber-200/70 text-xs font-extrabold transition"
              >
                Open in Google Maps <ArrowRight size={14} className="text-amber-600" />
              </a>
            </div>

            <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
              <iframe
                title={`Route map from ${firstPickup} to ${destination}`}
                src={mapEmbedUrl}
                width="100%"
                height="390"
                style={{ border: 0 }}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
            <p className="text-[11px] text-slate-400 mt-2">
              Map preview is based on the pickup and destination names saved for this route.
            </p>
          </section>

          <aside className="lg:col-span-4 space-y-4">
            {/* Route Stops Timeline */}
            <section className="bg-white border border-slate-200/90 rounded-3xl p-5 shadow-sm">
              <div className="flex items-center gap-2">
                <RouteIcon size={18} className="text-amber-500" />
                <h2 className="font-extrabold text-[#0B1F3A]">Route stops</h2>
              </div>
              <div className="mt-4">
                {boardingPoints.map((point, index) => (
                  <div key={`${point}-${index}`} className="flex gap-3 relative pb-4 last:pb-0">
                    <div className="flex flex-col items-center">
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold ${
                          index === 0
                            ? 'bg-amber-400 text-[#0B1F3A]'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {index + 1}
                      </span>
                      {index < boardingPoints.length && (
                        <span className="w-px flex-1 min-h-4 bg-slate-200" />
                      )}
                    </div>
                    <div className="pt-1">
                      <p className="text-sm font-bold text-[#0B1F3A]">{point}</p>
                      <p className="text-[11px] text-slate-500">
                        {index === 0 ? 'First pickup stop' : 'Boarding stop'}
                      </p>
                    </div>
                  </div>
                ))}
                <div className="flex gap-3">
                  <div className="w-7 h-7 rounded-full bg-[#0B1F3A] text-white flex items-center justify-center shrink-0">
                    <MapPin size={14} />
                  </div>
                  <div className="pt-1">
                    <p className="text-sm font-bold text-[#0B1F3A]">{destination}</p>
                    <p className="text-[11px] text-slate-500">Destination</p>
                  </div>
                </div>
              </div>
            </section>

            {/* Booking Box */}
            <section className="bg-white border border-slate-200/90 rounded-3xl p-5 shadow-sm">
              <h2 className="font-extrabold text-[#0B1F3A]">Book this AC bus</h2>
              <label className="block text-xs font-bold text-slate-500 mt-3.5 mb-1.5">
                <CalendarDays size={13} className="inline mr-1 text-amber-500" /> Travel date
              </label>
              <input
                type="date"
                min={getLocalDateString()}
                value={travelDate}
                onChange={(event) => setTravelDate(event.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-[#F8FAFC] text-sm font-bold text-[#0B1F3A] focus:outline-none focus:border-amber-400"
              />

              <div className="flex items-center justify-between mt-3.5 py-2.5 border-y border-slate-100">
                <span className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                  <Wallet size={14} className="text-amber-500" /> Fare per seat
                </span>
                <span className="font-black text-lg text-[#0B1F3A]">
                  ₹{Number(tour?.farePerSeat) || 0}
                </span>
              </div>

              {seatsError && <p className="text-xs text-rose-600 mt-2.5">{seatsError}</p>}

              <button
                type="button"
                disabled={seatsLoading || Boolean(seatsError) || availableSeats <= 0}
                onClick={() => onBook?.(tour, travelDate)}
                className="w-full mt-3.5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-slate-200 disabled:text-slate-400 text-[#0B1F3A] font-extrabold text-sm flex items-center justify-center gap-2 shadow-md shadow-amber-400/20 transition"
              >
                {seatsLoading ? 'Checking seats...' : availableSeats <= 0 ? 'No seats available' : 'Book a seat'}
                {!seatsLoading && availableSeats > 0 && <ArrowRight size={16} />}
              </button>
              <p className="text-[11px] text-center text-slate-500 mt-2.5">
                Seat availability is checked for the selected date.
              </p>
            </section>
          </aside>
        </div>
      </main>
      <Footer />
    </div>
  );
}