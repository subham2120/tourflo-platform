import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import CoachSeatModal from '../components/CoachSeatModal';
import Footer from '../components/Footer';
import apiClient from '../api/apiClient';
import OurOfferings from '../components/OurOfferings';
import { Home, Building2, Clock, ArrowRight, Search } from 'lucide-react';

const CITY_CONFIG = {
  Mumbai: ['All Areas', 'Vashi', 'Thane', 'Mulund', 'Mira Bhayandar', 'Kharghar', 'Chembur', 'Borivali West', 'Bkc'],
  Hyderabad: ['All Areas', 'Gachibowli', 'HITEC City', 'Madhapur', 'Kukatpally', 'Kondapur', 'Miyapur', 'Secunderabad'],
  Delhi: ['All Areas', 'Noida Sector 18', 'Gurugram CyberHub', 'Dwarka', 'Rohini', 'Saket', 'Indirapuram', 'Dhaula Kuan'],
  Kolkata: ['All Areas', 'Esplanade', 'New Town', 'Salt Lake Sector V', 'Garia', 'Howrah', 'Airport Gate 1', 'Ruby'],
};

const CITIES = Object.keys(CITY_CONFIG);

// Custom Stylized Map Graphic (Matches the grey street map + yellow & dark navy pins)
function RouteMapThumbnail({ index }) {
  const variants = [
    { start: { x: 85, y: 45 }, end: { x: 135, y: 115 }, path: 'M 85 45 Q 70 85, 110 95 T 135 115' },
    { start: { x: 175, y: 50 }, end: { x: 65, y: 105 }, path: 'M 175 50 Q 140 90, 105 80 T 65 105' },
    { start: { x: 130, y: 42 }, end: { x: 105, y: 105 }, path: 'M 130 42 Q 150 75, 120 90 T 105 105' },
    { start: { x: 185, y: 65 }, end: { x: 60, y: 95 }, path: 'M 185 65 Q 130 45, 95 75 T 60 95' },
  ];
  const v = variants[index % variants.length];

  return (
    <div className="relative h-44 w-full bg-[#E5E7EB] rounded-2xl overflow-hidden border border-slate-200/80 select-none">
      {/* Subtle grey map water & road blocks */}
      <svg viewBox="0 0 260 160" className="w-full h-full">
        {/* Water / Coastline shapes */}
        <path d="M0,0 L75,0 L65,65 L95,115 L55,160 L0,160 Z" fill="#D1D5DB" opacity="0.65" />
        <path d="M210,0 L260,0 L260,160 L195,160 L215,90 Z" fill="#D1D5DB" opacity="0.5" />

        {/* Subtle Map Roads */}
        <path d="M20,30 L240,30 M40,80 L230,75 M30,130 L240,125 M100,10 L110,150 M170,10 L165,150" stroke="#F3F4F6" strokeWidth="3" fill="none" />
        <path d="M70,15 L195,145" stroke="#FFFFFF" strokeWidth="2" strokeDasharray="4 4" fill="none" />

        {/* Active Route Curve */}
        <path
          d={v.path}
          stroke="#0B1F3A"
          strokeWidth="2.5"
          fill="none"
          strokeLinecap="round"
        />

        {/* Origin Pin (Amber Yellow) */}
        <g transform={`translate(${v.start.x - 12}, ${v.start.y - 24})`}>
          <circle cx="12" cy="24" r="4" fill="#FBBF24" opacity="0.4" />
          <path
            d="M12 0C5.37 0 0 5.37 0 12c0 9 12 14 12 14s12-5 12-14c0-6.63-5.37-12-12-12z"
            fill="#FBBF24"
          />
          <circle cx="12" cy="11" r="4.5" fill="#FFFFFF" />
        </g>

        {/* Destination Pin (Dark Navy) */}
        <g transform={`translate(${v.end.x - 12}, ${v.end.y - 24})`}>
          <circle cx="12" cy="24" r="4" fill="#0B1F3A" opacity="0.3" />
          <path
            d="M12 0C5.37 0 0 5.37 0 12c0 9 12 14 12 14s12-5 12-14c0-6.63-5.37-12-12-12z"
            fill="#0B1F3A"
          />
          <rect x="8.5" y="7.5" width="7" height="7" rx="1.5" fill="#FFFFFF" />
        </g>
      </svg>

      {/* Bottom-left Map Watermark */}
      <span className="absolute bottom-2 left-2.5 text-[10px] font-bold text-slate-500 bg-white/80 backdrop-blur px-2 py-0.5 rounded">
        Tourflo Live Map
      </span>
    </div>
  );
}

export default function AvailableRoutesPage({ refreshTrigger }) {
  const [selectedCity, setSelectedCity] = useState('Mumbai');
  const [selectedArea, setSelectedArea] = useState('All Areas');
  const [searchQuery, setSearchQuery] = useState('');
  const [allTours, setAllTours] = useState([]);
  const [selectedTour, setSelectedTour] = useState(null);

  const loadRoutes = async (city = selectedCity) => {
    try {
      const res = await apiClient.get('/tours/search', {
        params: { pickup: city, destination: '' },
      });
      setAllTours(res.data);
    } catch (err) {
      console.error('Error fetching routes:', err);
    }
  };

  useEffect(() => {
    loadRoutes(selectedCity);
  }, [selectedCity, refreshTrigger]);

  const handleCityClick = (city) => {
    setSelectedCity(city);
    setSelectedArea('All Areas');
    setSearchQuery('');
  };

  // Filter by Area Pill & Search Input
  const filteredTours = allTours.filter((t) => {
    const areaMatch =
      selectedArea === 'All Areas' ||
      t.tourTitle?.toLowerCase().includes(selectedArea.toLowerCase()) ||
      t.destinationCity?.toLowerCase().includes(selectedArea.toLowerCase()) ||
      t.boardingPoints?.some((bp) => bp.toLowerCase().includes(selectedArea.toLowerCase()));

    const queryMatch =
      !searchQuery ||
      t.tourTitle?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.destinationCity?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.boardingPoints?.some((bp) => bp.toLowerCase().includes(searchQuery.toLowerCase()));

    return areaMatch && queryMatch;
  });

  return (
    <div className="bg-white text-slate-900 min-h-screen">
      <div className="max-w-7xl mx-auto px-6 pt-12 pb-20">
        {/* 1. HEADER + QUICK SEARCH */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-[#0B1F3A] tracking-tight">
              Available routes
            </h1>
            <p className="text-slate-500 text-sm md:text-base mt-1.5">
              Find a route that works best for you and book a stress-free ride in 60 seconds
            </p>
          </div>

          {/* Compact Search Filter */}
          <div className="relative w-full md:w-72">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder={`Search stops in ${selectedCity}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-full border border-slate-200 bg-slate-50 text-xs font-semibold focus:outline-none focus:border-amber-400 focus:bg-white transition"
            />
          </div>
        </div>

        {/* 2. CITY TABS WITH AMBER UNDERLINE (Mumbai | Hyderabad | Delhi | Kolkata) */}
        <div className="mt-8 border-b border-slate-200 flex items-center gap-8 overflow-x-auto">
          {CITIES.map((city) => {
            const isActive = selectedCity === city;
            return (
              <button
                key={city}
                onClick={() => handleCityClick(city)}
                className={`relative pb-3.5 text-sm md:text-base font-bold transition whitespace-nowrap ${
                  isActive ? 'text-[#0B1F3A]' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {city}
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
        </div>

        {/* 3. NEIGHBORHOOD / HUB PILLS (Vashi, Thane, Mulund, Borivali West, Bkc...) */}
        <div className="flex flex-wrap items-center gap-2.5 mt-6">
          {CITY_CONFIG[selectedCity].map((area) => {
            const isSelected = selectedArea === area;
            return (
              <button
                key={area}
                onClick={() => setSelectedArea(area)}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                  isSelected
                    ? 'bg-[#0B1F3A] text-white shadow-sm'
                    : 'bg-[#ECECE6] text-slate-700 hover:bg-slate-200'
                }`}
              >
                {area}
              </button>
            );
          })}
        </div>

        {/* 4. 4-COLUMN MAP ROUTE CARDS GRID */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${selectedCity}-${selectedArea}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22 }}
            className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {filteredTours.length === 0 ? (
              <div className="col-span-full py-16 text-center bg-slate-50 rounded-3xl border border-dashed border-slate-200">
                <p className="text-slate-600 font-bold">
                  {selectedCity} ({selectedArea}) ke liye abhi koi route filter match nahi hua.
                </p>
                <button
                  onClick={() => {
                    setSelectedArea('All Areas');
                    setSearchQuery('');
                  }}
                  className="mt-3 text-xs font-extrabold text-amber-600 underline"
                >
                  Show all routes in {selectedCity}
                </button>
              </div>
            ) : (
              filteredTours.map((tour, idx) => {
                const pickupArea = tour.boardingPoints?.[0] || tour.pickupCity;
                const freeSeats = tour.totalSeats - (tour.bookedSeats?.length || 0);

                return (
                  <motion.div
                    key={tour.id}
                    whileHover={{ y: -5 }}
                    className="bg-white rounded-3xl border border-slate-200/90 p-3.5 shadow-sm hover:shadow-xl hover:border-amber-400 transition-all flex flex-col justify-between"
                  >
                    <div>
                      {/* Stylized Map Preview */}
                      <RouteMapThumbnail index={idx} />

                      {/* Pickup Area & Drop Area Details (Exact Screenshot Style) */}
                      <div className="px-2 pt-4 space-y-3">
                        {/* Pickup Area */}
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

                        {/* Drop Area */}
                        <div>
                          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
                            <span className="w-2 h-2 rounded-full bg-[#0B1F3A]" />
                            <Building2 size={12} className="text-slate-400" />
                            <span>Drop Area</span>
                          </div>
                          <p className="text-sm font-bold text-slate-700 mt-0.5 pl-3.5">
                            {tour.destinationCity}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Bottom Fare + 60s Seat Booking Trigger */}
                    <div className="mt-4 pt-3 border-t border-slate-100 px-2 flex items-center justify-between">
                      <div>
                        <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1">
                          <Clock size={11} /> {tour.departureTime}
                        </span>
                        <span className="text-base font-black text-slate-900">
                          ₹{tour.farePerSeat}
                        </span>
                        <span className="text-[10px] font-bold text-emerald-600 ml-1.5">
                          ({freeSeats} left)
                        </span>
                      </div>

                      <button
                        onClick={() => setSelectedTour(tour)}
                        className="bg-[#0B1F3A] hover:bg-slate-800 text-white text-xs font-extrabold px-3.5 py-2.5 rounded-xl flex items-center gap-1 transition"
                      >
                        <span>Book</span>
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

      {/* Our Offerings Section (Footer se thik pehle) */}
      <OurOfferings
        onSelectSingleRide={() => {
          if (filteredTours.length > 0) {
            setSelectedTour(filteredTours[0]);
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }}
      />

      <Footer />

      {selectedTour && (
        <CoachSeatModal
          tour={selectedTour}
          onClose={() => setSelectedTour(null)}
          onSuccess={(seat) => {
            alert(`Seat ${seat} 60 second mein book ho gayi! "My Tickets" se kabhi bhi cancel kar sakte hain.`);
            loadRoutes(selectedCity);
          }}
        />
      )}
    </div>
  );
}