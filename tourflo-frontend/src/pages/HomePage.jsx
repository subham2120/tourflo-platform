import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import HowTourWorks from '../components/HowTourWorks';
import CoachSeatModal from '../components/CoachSeatModal';
import MyBookingsDrawer from '../components/MyBookingsDrawer';
import apiClient from '../api/apiClient';
import { Search, Clock, ArrowRight, Zap, RotateCcw } from 'lucide-react';

const CITIES = ['All Cities', 'Kolkata', 'Mumbai', 'Delhi', 'Bengaluru'];

export default function HomePage() {
  const [pickup, setPickup] = useState('');
  const [destination, setDestination] = useState('');
  const [activeCity, setActiveCity] = useState('All Cities');
  const [tours, setTours] = useState([]);
  const [selectedTour, setSelectedTour] = useState(null);
  const [showTickets, setShowTickets] = useState(false);

  const searchTours = async (cityFilter = pickup) => {
    try {
      const res = await apiClient.get('/tours/search', {
        params: { pickup: cityFilter, destination },
      });
      setTours(res.data);
    } catch (err) {
      console.error('Error loading routes:', err);
    }
  };

  useEffect(() => {
    searchTours();
  }, []);

  const handleCitySelect = (city) => {
    setActiveCity(city);
    const query = city === 'All Cities' ? '' : city;
    setPickup(query);
    searchTours(query);
  };

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <Navbar onOpenTickets={() => setShowTickets(true)} />

      {/* Hero Section */}
      <header className="max-w-6xl mx-auto px-6 pt-14 pb-20">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-3 bg-amber-50 border border-amber-200 px-3.5 py-1.5 rounded-full text-xs font-bold text-amber-800 mb-5">
            <span className="flex items-center gap-1"><Zap size={14} /> Book in 60 Seconds</span>
            <span>•</span>
            <span className="flex items-center gap-1"><RotateCcw size={14} /> Cancel Anytime</span>
          </div>

          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight">
            Book your AC bus seat in{' '}
            <span className="underline decoration-amber-400 decoration-8 underline-offset-4">
              60 seconds.
            </span>
          </h1>
          <p className="text-lg text-slate-600 mt-6 leading-relaxed">
            Book a guaranteed reclining AC seat from your nearest pickup point in any city — and cancel anytime with just one click if your plans change.
          </p>
        </div>

        {/* Quick City Filter Tabs */}
        <div className="flex flex-wrap gap-2 mt-8">
          {CITIES.map((city) => (
            <button
              key={city}
              onClick={() => handleCitySelect(city)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition ${
                activeCity === city
                  ? 'bg-slate-900 text-amber-400'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {city}
            </button>
          ))}
        </div>

        {/* Search Bar */}
        <div
          id="search-tours"
          className="mt-5 bg-white p-4 rounded-2xl shadow-xl border border-slate-200 grid md:grid-cols-12 gap-4"
        >
          <div className="md:col-span-5">
            <label className="text-xs font-bold text-slate-400 uppercase">Your City / Pickup Hub</label>
            <input
              type="text"
              placeholder="e.g., Kolkata, Mumbai, Delhi"
              value={pickup}
              onChange={(e) => setPickup(e.target.value)}
              className="w-full mt-1 font-semibold text-slate-900 focus:outline-none"
            />
          </div>
          <div className="md:col-span-5 border-t md:border-t-0 md:border-l border-slate-200 pt-3 md:pt-0 md:pl-4">
            <label className="text-xs font-bold text-slate-400 uppercase">Destination Hub</label>
            <input
              type="text"
              placeholder="e.g., Sector V, BKC, Digha"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="w-full mt-1 font-semibold text-slate-900 focus:outline-none"
            />
          </div>
          <div className="md:col-span-2 flex items-center">
            <button
              onClick={() => searchTours(pickup)}
              className="w-full bg-amber-400 hover:bg-amber-500 text-slate-900 font-bold py-3.5 px-6 rounded-xl flex items-center justify-center gap-2 transition"
            >
              <Search size={18} />
              <span>Find Bus</span>
            </button>
          </div>
        </div>

        {/* Live AC Buses */}
        <div className="mt-10 grid md:grid-cols-2 gap-5">
          {tours.map((tour) => (
            <div
              key={tour.id}
              className="p-6 rounded-3xl border border-slate-200 hover:border-amber-400 transition flex flex-col justify-between bg-white shadow-sm"
            >
              <div>
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold bg-amber-100 text-amber-800 px-3 py-1 rounded-full">
                    {tour.coachType}
                  </span>
                  <span className="text-xs font-semibold text-emerald-600">
                    {tour.totalSeats - (tour.bookedSeats?.length || 0)} AC seats free
                  </span>
                </div>

                <h3 className="text-xl font-extrabold text-slate-900 mt-3">{tour.tourTitle}</h3>

                <div className="flex items-center gap-2 font-bold text-sm text-slate-700 mt-2">
                  <span>{tour.pickupCity}</span>
                  <ArrowRight size={16} className="text-amber-500" />
                  <span>{tour.destinationCity}</span>
                </div>

                <div className="flex items-center gap-4 text-xs text-slate-500 mt-3">
                  <span className="flex items-center gap-1">
                    <Clock size={14} /> Departs {tour.departureTime}
                  </span>
                  <span>• Free Anytime Cancel</span>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-400 block">AC Seat Fare</span>
                  <span className="text-xl font-extrabold text-slate-900">₹{tour.farePerSeat}</span>
                </div>
                <button
                  onClick={() => setSelectedTour(tour)}
                  className="bg-slate-900 text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-slate-800 transition"
                >
                  Select Seat
                </button>
              </div>
            </div>
          ))}
        </div>
      </header>

      <HowTourWorks />

      {selectedTour && (
        <CoachSeatModal
          tour={selectedTour}
          onClose={() => setSelectedTour(null)}
          onSuccess={(seat) => {
            alert(`Seat ${seat} 60 second mein book ho gayi! "My Tickets" se kabhi bhi cancel kar sakte hain.`);
            searchTours(pickup);
          }}
        />
      )}

      {showTickets && (
        <MyBookingsDrawer
          onClose={() => setShowTickets(false)}
          onTicketCancelled={() => searchTours(pickup)}
        />
      )}
    </div>
  );
}