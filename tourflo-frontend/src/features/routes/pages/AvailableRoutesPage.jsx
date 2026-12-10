import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import CoachSeatModal from '../../bookings/components/CoachSeatModal';
import SmartBusSearch from '../components/SmartBusSearch';
import RouteDetailsPage from './RouteDetailsPage';
import Footer from '../../../components/layout/Footer';
import apiClient from '../../../api/apiClient';
import OurOfferings from '../components/OurOfferings';
import { Home, Building2, Clock, ArrowRight, Search, RefreshCw } from 'lucide-react';

// Keep the date in the browser's local timezone (not UTC).
const getLocalDateString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getRouteList = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.content)) return data.content;
  if (Array.isArray(data?.routes)) return data.routes;
  return [];
};

const cleanText = (value) => (typeof value === 'string' ? value.trim() : '');

// Decorative route preview only. It is not a live map or GPS route.
function RouteMapThumbnail({ index }) {
  const variants = [
    { start: { x: 85, y: 45 }, end: { x: 135, y: 115 }, path: 'M 85 45 Q 70 85, 110 95 T 135 115' },
    { start: { x: 175, y: 50 }, end: { x: 65, y: 105 }, path: 'M 175 50 Q 140 90, 105 80 T 65 105' },
    { start: { x: 130, y: 42 }, end: { x: 105, y: 105 }, path: 'M 130 42 Q 150 75, 120 90 T 105 105' },
    { start: { x: 185, y: 65 }, end: { x: 60, y: 95 }, path: 'M 185 65 Q 130 45, 95 75 T 60 95' },
  ];
  const variant = variants[index % variants.length];

  return (
    <div className="relative h-44 w-full bg-[#E5E7EB] rounded-2xl overflow-hidden border border-slate-200/80 select-none">
      <svg viewBox="0 0 260 160" className="w-full h-full" aria-hidden="true">
        <path d="M0,0 L75,0 L65,65 L95,115 L55,160 L0,160 Z" fill="#D1D5DB" opacity="0.65" />
        <path d="M210,0 L260,0 L260,160 L195,160 L215,90 Z" fill="#D1D5DB" opacity="0.5" />
        <path d="M20,30 L240,30 M40,80 L230,75 M30,130 L240,125 M100,10 L110,150 M170,10 L165,150" stroke="#F3F4F6" strokeWidth="3" fill="none" />
        <path d="M70,15 L195,145" stroke="#FFFFFF" strokeWidth="2" strokeDasharray="4 4" fill="none" />
        <path d={variant.path} stroke="#0B1F3A" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <g transform={`translate(${variant.start.x - 12}, ${variant.start.y - 24})`}>
          <circle cx="12" cy="24" r="4" fill="#FBBF24" opacity="0.4" />
          <path d="M12 0C5.37 0 0 5.37 0 12c0 9 12 14 12 14s12-5 12-14c0-6.63-5.37-12-12-12z" fill="#FBBF24" />
          <circle cx="12" cy="11" r="4.5" fill="#FFFFFF" />
        </g>
        <g transform={`translate(${variant.end.x - 12}, ${variant.end.y - 24})`}>
          <circle cx="12" cy="24" r="4" fill="#0B1F3A" opacity="0.3" />
          <path d="M12 0C5.37 0 0 5.37 0 12c0 9 12 14 12 14s12-5 12-14c0-6.63-5.37-12-12-12z" fill="#0B1F3A" />
          <rect x="8.5" y="7.5" width="7" height="7" rx="1.5" fill="#FFFFFF" />
        </g>
      </svg>
      <span className="absolute bottom-2 left-2.5 text-[10px] font-bold text-slate-500 bg-white/80 backdrop-blur px-2 py-0.5 rounded">
        Route Preview
      </span>
    </div>
  );
}

export default function AvailableRoutesPage({ refreshTrigger }) {
  const [selectedCity, setSelectedCity] = useState('ALL');
  const [showAllCities, setShowAllCities] = useState(false);
  const [selectedArea, setSelectedArea] = useState('ALL');
  const [showAllAreas, setShowAllAreas] = useState(false);
  const [selectedDestination, setSelectedDestination] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [allTours, setAllTours] = useState([]);
  const [selectedTour, setSelectedTour] = useState(null);
  const [selectedRouteDetails, setSelectedRouteDetails] = useState(null);
  const [bookingTravelDate, setBookingTravelDate] = useState(getLocalDateString);
  const [routesLoading, setRoutesLoading] = useState(true);
  const [routesError, setRoutesError] = useState('');
  const [availabilityByRoute, setAvailabilityByRoute] = useState({});
  const [availabilityLoading, setAvailabilityLoading] = useState(false);
  const [availabilityRefreshKey, setAvailabilityRefreshKey] = useState(0);
  const [selectedAvailabilityDate, setSelectedAvailabilityDate] = useState(getLocalDateString);

  // Fetch all routes from the database. The backend search endpoint must
  // return all active routes when pickup and destination are empty strings.
  const loadRoutes = useCallback(async () => {
    setRoutesLoading(true);
    setRoutesError('');

    try {
      const response = await apiClient.get('/tours/search', {
        params: { pickup: '', destination: '' },
      });
      const routes = getRouteList(response.data).filter((route) => route && route.id != null);
      setAllTours(routes);
      setAvailabilityByRoute({});
      // Also refresh seat counts when routes are reloaded after a booking.
      setAvailabilityRefreshKey((current) => current + 1);

      // If the selected city is no longer present in the refreshed data,
      // return to All Cities instead of leaving an empty filter selected.
      const availablePickupCities = new Set(
        routes.map((route) => cleanText(route.pickupCity)).filter(Boolean)
      );
      setSelectedCity((current) =>
        current !== 'ALL' && !availablePickupCities.has(current) ? 'ALL' : current
      );
      return routes;
    } catch (error) {
      console.error('Error fetching routes:', error);
      setRoutesError(
        error.response?.data?.message ||
          'Routes load nahi ho paaye. Backend connection aur /tours/search API check karein.'
      );
      setAllTours([]);
      setAvailabilityByRoute({});
      return [];
    } finally {
      setRoutesLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRoutes();
  }, [loadRoutes, refreshTrigger]);

  // City tabs are generated from the route data, not from a hardcoded city list.
  const cities = useMemo(() => {
    return [...new Set(allTours.map((tour) => cleanText(tour.pickupCity)).filter(Boolean))].sort(
      (a, b) => a.localeCompare(b)
    );
  }, [allTours]);

  const cityTours = useMemo(() => {
    if (selectedCity === 'ALL') return allTours;
    return allTours.filter((tour) => cleanText(tour.pickupCity) === selectedCity);
  }, [allTours, selectedCity]);

  // Boarding-area filters are also created from the selected city's route data.
  const areas = useMemo(() => {
    const values = new Set();
    cityTours.forEach((tour) => {
      (Array.isArray(tour.boardingPoints) ? tour.boardingPoints : []).forEach((point) => {
        const area = cleanText(point);
        if (area) values.add(area);
      });
    });
    return [...values].sort((a, b) => a.localeCompare(b));
  }, [cityTours]);

  // Show only three boarding areas initially. Keep the selected area visible
  // when the list is collapsed so the active filter remains clear.
  const visibleAreas = useMemo(() => {
    if (showAllAreas || areas.length <= 3) return areas;

    const firstAreas = areas.slice(0, 3);
    if (selectedArea !== 'ALL' && !firstAreas.includes(selectedArea)) {
      return [...areas.slice(0, 2), selectedArea];
    }
    return firstAreas;
  }, [areas, showAllAreas, selectedArea]);

  useEffect(() => {
    if (selectedArea !== 'ALL' && !areas.includes(selectedArea)) {
      setSelectedArea('ALL');
    }
  }, [areas, selectedArea]);

  // Fetch date-specific booked seats for the routes currently being displayed.
  // If an individual availability request fails, its card will show
  // "Availability unavailable" rather than displaying a misleading seat count.
  const routeIds = useMemo(
    () => cityTours.map((tour) => tour.id).filter((id) => id != null),
    [cityTours]
  );
  const routeIdsKey = routeIds.join(',');

  useEffect(() => {
    let isActive = true;

    const loadAvailability = async () => {
      if (routeIds.length === 0) {
        setAvailabilityByRoute({});
        setAvailabilityLoading(false);
        return;
      }

      setAvailabilityLoading(true);
      setAvailabilityByRoute({});

      const results = await Promise.all(
        routeIds.map(async (routeId) => {
          try {
            const response = await apiClient.get(`/tours/${routeId}/seats`, {
              params: { date: selectedAvailabilityDate },
            });
            const data = response.data;
            const bookedSeats = Array.isArray(data)
              ? data
              : Array.isArray(data?.bookedSeats)
                ? data.bookedSeats
                : [];
            return [routeId, { ok: true, bookedSeats }];
          } catch (error) {
            console.error(`Could not load seats for route ${routeId}:`, error);
            return [routeId, { ok: false, bookedSeats: [] }];
          }
        })
      );

      if (isActive) {
        setAvailabilityByRoute(Object.fromEntries(results));
        setAvailabilityLoading(false);
      }
    };

    loadAvailability();
    return () => {
      isActive = false;
    };
    // routeIdsKey represents the route IDs; selectedAvailabilityDate is fixed
    // to today's local date for this page visit.
  }, [routeIdsKey, selectedAvailabilityDate, availabilityRefreshKey]);

  const handleCityClick = (city) => {
    setSelectedCity(city);
    setSelectedDestination('ALL');
    setSelectedArea('ALL');
    setShowAllAreas(false);
    setSearchQuery('');
  };

  // Show only three city tabs by default. If a city selected in Smart Search
  // is outside the first three, keep that selected city visible as the third tab.
  const visibleCities = useMemo(() => {
    if (showAllCities || cities.length <= 3) return cities;

    const firstCities = cities.slice(0, 3);
    if (selectedCity !== 'ALL' && !firstCities.includes(selectedCity)) {
      return [...cities.slice(0, 2), selectedCity];
    }
    return firstCities;
  }, [cities, showAllCities, selectedCity]);

  const filteredTours = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return cityTours.filter((tour) => {
      const boardingPoints = Array.isArray(tour.boardingPoints) ? tour.boardingPoints : [];
      const searchableText = [
        tour.tourTitle,
        tour.pickupCity,
        tour.destinationCity,
        tour.coachType,
        tour.departureTime,
        ...boardingPoints,
      ]
        .map(cleanText)
        .join(' ')
        .toLowerCase();

      const areaMatch =
        selectedArea === 'ALL' ||
        boardingPoints.some((point) => cleanText(point) === selectedArea);
      const queryMatch = !query || searchableText.includes(query);
      const destinationMatch =
        selectedDestination === 'ALL' ||
        cleanText(tour.destinationCity) === selectedDestination;

      return areaMatch && queryMatch && destinationMatch;
    });
  }, [cityTours, selectedArea, searchQuery, selectedDestination]);

  const handleBookingSuccess = async (seat) => {
    alert(`Seat ${seat} successfully booked. You can manage your ticket in the "My Tickets" section.`);
    await loadRoutes();
  };

  // Show the selected route as a dedicated in-app details screen.
  if (selectedRouteDetails) {
    return (
      <>
        <RouteDetailsPage
          tour={selectedRouteDetails}
          initialTravelDate={selectedAvailabilityDate}
          refreshTrigger={availabilityRefreshKey}
          onBack={() => setSelectedRouteDetails(null)}
          onBook={(route, date) => {
            setBookingTravelDate(date);
            setSelectedTour(route);
          }}
        />
        {selectedTour && (
          <CoachSeatModal
            tour={selectedTour}
            initialTravelDate={bookingTravelDate}
            onClose={() => setSelectedTour(null)}
            onSuccess={handleBookingSuccess}
          />
        )}
      </>
    );
  }

  return (
    <div className="bg-white text-slate-900 min-h-screen">
      <div className="max-w-7xl mx-auto px-6 pt-12 pb-20">
        {/* Header + route search */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-[#0B1F3A] tracking-tight">
              Available routes
            </h1>
            <p className="text-slate-500 text-sm md:text-base mt-1.5">
              Find a route that works best for you and book a stress-free ride
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search city, stop or destination..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-full border border-slate-200 bg-slate-50 text-xs font-semibold focus:outline-none focus:border-amber-400 focus:bg-white transition"
            />
          </div>
        </div>

        {/* Smart search: pickup city + destination + travel date */}
        <SmartBusSearch
          routes={allTours}
          initialDate={selectedAvailabilityDate}
          onSearch={({ pickup, destination, date }) => {
            setSelectedCity(pickup || 'ALL');
            setSelectedDestination(destination || 'ALL');
            setSelectedArea('ALL');
            setShowAllAreas(false);
            setSearchQuery('');
            setSelectedAvailabilityDate(date || getLocalDateString());
          }}
        />

        {/* Dynamic city tabs: show three cities first, then View More. */}
        <div className="mt-8 border-b border-slate-200 flex flex-wrap items-center gap-x-8 gap-y-3">
          {['ALL', ...visibleCities].map((city) => {
            const isActive = selectedCity === city;
            return (
              <button
                key={city}
                type="button"
                onClick={() => handleCityClick(city)}
                className={`relative pb-3.5 text-sm md:text-base font-bold transition whitespace-nowrap ${
                  isActive ? 'text-[#0B1F3A]' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {city === 'ALL' ? 'All Cities' : city}
                {isActive && (
                  <motion.div
                    layoutId="cityUnderline"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    className="absolute bottom-0 left-0 right-0 h-[3px] bg-amber-400 rounded-full"
                  />
                )}
              </button>
            );
          })}

          {cities.length > 3 && (
            <button
              type="button"
              onClick={() => setShowAllCities((current) => !current)}
              aria-expanded={showAllCities}
              className="mb-3 text-xs font-extrabold text-amber-700 hover:text-amber-800 whitespace-nowrap transition"
            >
              {showAllCities ? 'View Less' : `View More (${cities.length - 3})`}
            </button>
          )}

          <button
            type="button"
            onClick={loadRoutes}
            title="Refresh routes and seat availability"
            className="ml-auto mb-2 p-2 rounded-full text-slate-500 hover:text-[#0B1F3A] hover:bg-slate-100"
          >
            <RefreshCw size={16} className={routesLoading || availabilityLoading ? 'animate-spin' : ''} />
          </button>
        </div>

        {/* Boarding-area filters: show three areas first, with View More. */}
        {areas.length > 0 && (
          <div className="flex flex-wrap items-center gap-2.5 mt-6">
            {['ALL', ...visibleAreas].map((area) => {
              const isSelected = selectedArea === area;
              return (
                <button
                  key={area}
                  type="button"
                  onClick={() => setSelectedArea(area)}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                    isSelected
                      ? 'bg-[#0B1F3A] text-white shadow-sm'
                      : 'bg-[#ECECE6] text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {area === 'ALL' ? 'All Areas' : area}
                </button>
              );
            })}

            {areas.length > 3 && (
              <button
                type="button"
                onClick={() => setShowAllAreas((current) => !current)}
                aria-expanded={showAllAreas}
                className="px-4 py-2 rounded-full text-xs font-extrabold text-amber-700 bg-amber-50 hover:bg-amber-100 transition-all"
              >
                {showAllAreas ? 'View Less ↑' : `View More +${areas.length - visibleAreas.length}`}
              </button>
            )}
          </div>
        )}

        {/* Route cards */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${selectedCity}-${selectedArea}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22 }}
            className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {routesLoading && allTours.length === 0 ? (
              <div className="col-span-full py-16 text-center text-sm font-semibold text-slate-500">
                Loading routes from database...
              </div>
            ) : routesError ? (
              <div className="col-span-full py-12 text-center bg-rose-50 rounded-3xl border border-rose-100">
                <p className="text-sm font-bold text-rose-700">{routesError}</p>
                <button
                  type="button"
                  onClick={loadRoutes}
                  className="mt-3 text-xs font-extrabold text-[#0B1F3A] underline"
                >
                  Try again
                </button>
              </div>
            ) : filteredTours.length === 0 ? (
              <div className="col-span-full py-16 text-center bg-slate-50 rounded-3xl border border-dashed border-slate-200">
                <p className="text-slate-600 font-bold">
                  {selectedCity === 'ALL' ? 'Abhi koi route available nahi hai.' : `${selectedCity} ke liye abhi koi route nahi mila.`}
                </p>
                <p className="text-xs text-slate-500 mt-2">
                  Database mein active routes aur pickup points check karein.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCity('ALL');
                    setSelectedDestination('ALL');
                    setSelectedArea('ALL');
                    setSearchQuery('');
                  }}
                  className="mt-3 text-xs font-extrabold text-amber-600 underline"
                >
                  Show all routes
                </button>
              </div>
            ) : (
              filteredTours.map((tour, index) => {
                const boardingPoints = Array.isArray(tour.boardingPoints) ? tour.boardingPoints : [];
                const pickupArea = boardingPoints[0] || tour.pickupCity || 'Pickup point not set';
                const availability = availabilityByRoute[tour.id];
                const totalSeats = Math.max(0, Number(tour.totalSeats) || 32);
                const freeSeats = availability?.ok
                  ? Math.max(0, totalSeats - availability.bookedSeats.length)
                  : null;

                return (
                  <motion.div
                    key={tour.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`View route details for ${tour.tourTitle || `${pickupArea} to ${tour.destinationCity || 'destination'}`}`}
                    onClick={() => {
                      setSelectedRouteDetails(tour);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        setSelectedRouteDetails(tour);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }
                    }}
                    whileHover={{ y: -5 }}
                    className="cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white rounded-3xl border border-slate-200/90 p-3.5 shadow-sm hover:shadow-xl hover:border-amber-400 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <RouteMapThumbnail index={index} />

                      <div className="px-2 pt-4 space-y-3">
                        <div>
                          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
                            <span className="w-2 h-2 rounded-full bg-amber-400" />
                            <Home size={12} className="text-slate-400" />
                            <span>Pickup Area</span>
                          </div>
                          <p className="text-base font-extrabold text-[#0B1F3A] mt-0.5 pl-3.5">
                            {pickupArea}
                          </p>
                        </div>

                        <div>
                          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
                            <span className="w-2 h-2 rounded-full bg-[#0B1F3A]" />
                            <Building2 size={12} className="text-slate-400" />
                            <span>Drop Area</span>
                          </div>
                          <p className="text-sm font-bold text-slate-700 mt-0.5 pl-3.5">
                            {tour.destinationCity || 'Destination not set'}
                          </p>
                        </div>

                        {tour.tourTitle && (
                          <p className="text-xs text-slate-500 font-semibold">{tour.tourTitle}</p>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 px-2 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1">
                          <Clock size={11} /> {tour.departureTime || 'Time not set'}
                        </span>
                        <span className="text-base font-black text-slate-900">
                          ₹{Number(tour.farePerSeat) || 0}
                        </span>
                        <span className="block text-[10px] font-bold text-emerald-600 mt-0.5">
                          {availabilityLoading && !availability
                            ? 'Checking seats...'
                            : freeSeats == null
                              ? 'Availability unavailable'
                              : `${freeSeats} seats available on selected date`}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          setSelectedRouteDetails(tour);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="shrink-0 bg-[#0B1F3A] hover:bg-slate-800 text-white text-xs font-extrabold px-3.5 py-2.5 rounded-xl flex items-center gap-1 transition"
                      >
                        <span>View Route</span>
                        <ArrowRight size={13} className="text-amber-400" />
                      </button>
                    </div>
                  </motion.div>
                );
              })
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <OurOfferings
        onSelectSingleRide={() => {
          if (filteredTours.length > 0) {
            setSelectedRouteDetails(filteredTours[0]);
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }}
      />

      <Footer />

      {selectedTour && (
        <CoachSeatModal
          tour={selectedTour}
          initialTravelDate={bookingTravelDate}
          onClose={() => setSelectedTour(null)}
          onSuccess={handleBookingSuccess}
        />
      )}
    </div>
  );
}
