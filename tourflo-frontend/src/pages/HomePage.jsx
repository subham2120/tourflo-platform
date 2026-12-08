
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import HowTourWorks from '../components/HowTourWorks';
import CoachSeatModal from '../components/CoachSeatModal';
import MyBookingsDrawer from '../components/MyBookingsDrawer';
import apiClient from '../api/apiClient';
import Footer from '../components/Footer';
import {
  Search,
  Clock,
  ArrowRight,
  Zap,
  RotateCcw,
  Bus,
  Car,
  Building2,
  BriefcaseBusiness,
  Megaphone,
  ShieldCheck,
  Headphones,
  MapPin,
  Users,
  Star,
  CheckCircle2,
  ChevronRight,
  Sparkles,
  CalendarDays,
  Route,
  Wallet,
  MoveRight
} from 'lucide-react';

const CITIES = ['All Cities', 'Kolkata', 'Mumbai', 'Delhi', 'Bengaluru'];

const SERVICES = [
  {
    title: 'AC Bus Booking',
    description: 'Comfortable AC bus rides with guaranteed seats and easy online booking.',
    icon: Bus,
    link: '/routes',
    tag: 'Daily Commute',
    color: 'bg-amber-100 text-amber-700'
  },
  {
    title: 'Vehicle Rentals',
    description: 'Book vehicles for family trips, weddings, events and group travel.',
    icon: Car,
    link: '/rentals',
    tag: 'Flexible Rentals',
    color: 'bg-blue-100 text-blue-700'
  },
  {
    title: 'Tourflo Luxe',
    description: 'Premium travel experiences for comfortable and special journeys.',
    icon: Sparkles,
    link: '/luxe-cabs',
    tag: 'Premium Travel',
    color: 'bg-purple-100 text-purple-700'
  },
  {
    title: 'Corporate Travel',
    description: 'Reliable transportation solutions for teams and businesses.',
    icon: Building2,
    link: '/corporate',
    tag: 'For Businesses',
    color: 'bg-emerald-100 text-emerald-700'
  },
  {
    title: 'Corporate Pass',
    description: 'Simplify regular employee commuting with convenient travel passes.',
    icon: BriefcaseBusiness,
    link: '/corporate-pass',
    tag: 'Smart Commuting',
    color: 'bg-orange-100 text-orange-700'
  },
  {
    title: 'Advertising',
    description: 'Connect your brand with travellers through advertising opportunities.',
    icon: Megaphone,
    link: '/ads',
    tag: 'Brand Visibility',
    color: 'bg-pink-100 text-pink-700'
  }
];

const BENEFITS = [
  {
    icon: ShieldCheck,
    title: 'Reliable Travel',
    description: 'A simple and dependable travel booking experience.'
  },
  {
    icon: Zap,
    title: 'Quick Booking',
    description: 'Find your route and book your AC seat in just a few steps.'
  },
  {
    icon: Wallet,
    title: 'Transparent Pricing',
    description: 'Know your seat fare before confirming your booking.'
  },
  {
    icon: Headphones,
    title: 'Customer Support',
    description: 'Get assistance whenever you need help with your journey.'
  }
];

export default function HomePage() {
  const [pickup, setPickup] = useState('');
  const [destination, setDestination] = useState('');
  const [activeCity, setActiveCity] = useState('All Cities');
  const [tours, setTours] = useState([]);
  const [selectedTour, setSelectedTour] = useState(null);
  const [showTickets, setShowTickets] = useState(false);
  const [loading, setLoading] = useState(false);

  const searchTours = async (cityFilter = pickup) => {
    try {
      setLoading(true);

      const res = await apiClient.get('/tours/search', {
        params: {
          pickup: cityFilter,
          destination
        }
      });

      setTours(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Error loading routes:', err);
      setTours([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    searchTours('');
  }, []);

  const handleCitySelect = (city) => {
    setActiveCity(city);

    const query = city === 'All Cities' ? '' : city;

    setPickup(query);
    searchTours(query);
  };

  const handleSearch = () => {
    setActiveCity('All Cities');
    searchTours(pickup);
  };

  return (
    <main className="min-h-screen bg-white text-slate-900 overflow-hidden">

      {/* HERO SECTION */}
      <section className="relative bg-slate-950 text-white overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900" />

        <div className="absolute -top-40 -right-20 w-96 h-96 bg-amber-400/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 pt-16 md:pt-24 pb-16">

          <div className="grid lg:grid-cols-2 gap-12 items-center">

            <div>
              <div className="inline-flex items-center gap-2 bg-white/10 border border-white/10 rounded-full px-4 py-2 text-xs font-bold text-amber-300 mb-7">
                <Sparkles size={15} />
                ONE PLATFORM. EVERY JOURNEY.
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-7xl font-black leading-[1.08] tracking-tight">
                Your Journey.
                <br />
                Your Way.
                <br />
                <span className="text-amber-400">With Tourflo.</span>
              </h1>

              <p className="text-slate-300 text-base md:text-lg leading-relaxed mt-7 max-w-xl">
                From daily AC bus rides to premium rentals and corporate
                travel, discover smarter and more comfortable ways to move
                with Tourflo.
              </p>

              <div className="flex flex-wrap gap-3 mt-8">
                <a
                  href="#search-tours"
                  className="inline-flex items-center gap-2 bg-amber-400 hover:bg-amber-300 text-slate-950 px-6 py-3.5 rounded-xl font-bold transition"
                >
                  Book a Bus
                  <ArrowRight size={18} />
                </a>

                <Link
                  to="/rentals"
                  className="inline-flex items-center gap-2 border border-white/20 hover:bg-white/10 px-6 py-3.5 rounded-xl font-bold transition"
                >
                  Explore Rentals
                  <ChevronRight size={18} />
                </Link>
              </div>

              <div className="flex flex-wrap gap-6 mt-10 text-sm text-slate-300">
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={17} className="text-amber-400" />
                  Easy Booking
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={17} className="text-amber-400" />
                  Comfortable Travel
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={17} className="text-amber-400" />
                  Multiple Services
                </span>
              </div>
            </div>

            {/* HERO VISUAL */}
            <div className="relative">
              <div className="absolute -inset-5 bg-amber-400/10 rounded-[40px] blur-2xl" />

              <div className="relative bg-gradient-to-br from-slate-800 to-slate-900 border border-white/10 rounded-[32px] p-5 sm:p-8 shadow-2xl">

                <div className="flex justify-between items-center mb-8">
                  <div>
                    <p className="text-xs text-slate-400 font-semibold uppercase tracking-widest">
                      Travel made simple
                    </p>
                    <h3 className="text-2xl font-black mt-1">
                      Explore More.
                    </h3>
                  </div>

                  <div className="w-12 h-12 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center">
                    <Route size={25} />
                  </div>
                </div>

                <div className="space-y-4">

                  <div className="bg-white/5 border border-white/10 p-5 rounded-2xl flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-amber-400/15 text-amber-400 flex items-center justify-center">
                      <Bus size={24} />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold">AC Bus Booking</h4>
                      <p className="text-xs text-slate-400 mt-1">
                        Your daily commute, simplified.
                      </p>
                    </div>
                    <ArrowRight className="text-amber-400" size={20} />
                  </div>

                  <div className="bg-white/5 border border-white/10 p-5 rounded-2xl flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-400/15 text-blue-400 flex items-center justify-center">
                      <Car size={24} />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold">Vehicle Rentals</h4>
                      <p className="text-xs text-slate-400 mt-1">
                        Perfect vehicles for every occasion.
                      </p>
                    </div>
                    <ArrowRight className="text-blue-400" size={20} />
                  </div>

                  <div className="bg-white/5 border border-white/10 p-5 rounded-2xl flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-purple-400/15 text-purple-400 flex items-center justify-center">
                      <Sparkles size={24} />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold">Tourflo Luxe</h4>
                      <p className="text-xs text-slate-400 mt-1">
                        Make every journey special.
                      </p>
                    </div>
                    <ArrowRight className="text-purple-400" size={20} />
                  </div>

                </div>

                <div className="mt-6 pt-5 border-t border-white/10 flex justify-between items-center">
                  <span className="text-sm text-slate-400">
                    One destination for all your travel needs.
                  </span>
                  <Sparkles size={18} className="text-amber-400" />
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* SERVICES SECTION */}
      <section className="py-20 md:py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">

          <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-5 mb-12">
            <div>
              <span className="text-amber-600 font-bold text-xs uppercase tracking-[0.2em]">
                Explore Tourflo
              </span>
              <h2 className="text-3xl md:text-5xl font-black mt-3 tracking-tight">
                Everything you need,
                <br className="hidden sm:block" />
                <span className="text-slate-400">all in one place.</span>
              </h2>
            </div>

            <p className="text-slate-500 max-w-md leading-relaxed">
              Whether you are travelling daily, planning a family trip or
              managing employee transportation, Tourflo has a solution.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {SERVICES.map((service) => {
              const Icon = service.icon;

              return (
                <Link
                  key={service.title}
                  to={service.link}
                  className="group bg-white border border-slate-200 rounded-3xl p-6 hover:border-amber-400 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                >
                  <div className="flex justify-between items-start">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${service.color}`}>
                      <Icon size={26} />
                    </div>

                    <span className="text-[10px] uppercase tracking-wider font-bold bg-slate-100 text-slate-500 px-3 py-1.5 rounded-full">
                      {service.tag}
                    </span>
                  </div>

                  <h3 className="text-xl font-extrabold mt-6 group-hover:text-amber-600 transition">
                    {service.title}
                  </h3>

                  <p className="text-sm text-slate-500 leading-relaxed mt-3 min-h-[48px]">
                    {service.description}
                  </p>

                  <div className="flex items-center justify-between mt-7 pt-5 border-t border-slate-100">
                    <span className="text-sm font-bold">Explore Service</span>
                    <span className="w-9 h-9 rounded-full bg-slate-100 group-hover:bg-amber-400 flex items-center justify-center transition">
                      <ArrowRight size={17} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

        </div>
      </section>

      {/* BUS SEARCH SECTION */}
      <section id="search-tours" className="py-20 md:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">

          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-amber-600 font-bold text-xs uppercase tracking-[0.2em]">
              AC Bus Booking
            </span>
            <h2 className="text-3xl md:text-5xl font-black mt-3">
              Find your next ride.
            </h2>
            <p className="text-slate-500 mt-4 leading-relaxed">
              Choose your city, enter your destination and find available AC buses.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-2 mb-6">
            {CITIES.map((city) => (
              <button
                key={city}
                onClick={() => handleCitySelect(city)}
                className={`px-5 py-2.5 rounded-full text-xs font-bold transition ${
                  activeCity === city
                    ? 'bg-slate-950 text-amber-400'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {city}
              </button>
            ))}
          </div>

          <div className="bg-white border border-slate-200 shadow-xl rounded-3xl p-5 md:p-7 grid md:grid-cols-12 gap-5">

            <div className="md:col-span-5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Your City / Pickup Hub
              </label>
              <div className="flex items-center gap-3 mt-3">
                <MapPin className="text-amber-500" size={21} />
                <input
                  type="text"
                  placeholder="e.g. Kolkata, Mumbai, Delhi"
                  value={pickup}
                  onChange={(e) => setPickup(e.target.value)}
                  className="w-full font-semibold text-slate-900 focus:outline-none"
                />
              </div>
            </div>

            <div className="md:col-span-5 md:border-l border-slate-200 md:pl-6">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Destination Hub
              </label>
              <div className="flex items-center gap-3 mt-3">
                <MapPin className="text-amber-500" size={21} />
                <input
                  type="text"
                  placeholder="e.g. Sector V, BKC, Digha"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="w-full font-semibold text-slate-900 focus:outline-none"
                />
              </div>
            </div>

            <div className="md:col-span-2 flex items-center">
              <button
                onClick={handleSearch}
                disabled={loading}
                className="w-full bg-amber-400 hover:bg-amber-500 disabled:opacity-60 text-slate-950 font-extrabold py-4 px-5 rounded-xl flex items-center justify-center gap-2 transition"
              >
                <Search size={18} />
                {loading ? 'Searching' : 'Find Bus'}
              </button>
            </div>

          </div>

          {/* BUS RESULTS */}
          <div className="mt-10">

            <div className="flex justify-between items-center mb-5">
              <h3 className="text-xl font-extrabold">
                Available AC Buses
              </h3>
              <span className="text-xs font-semibold text-slate-400">
                {tours.length} routes found
              </span>
            </div>

            {loading && (
              <div className="text-center py-12 text-slate-500">
                Searching available buses...
              </div>
            )}

            {!loading && tours.length === 0 && (
              <div className="text-center py-12 bg-slate-50 rounded-3xl border border-slate-200">
                <Bus size={36} className="mx-auto text-slate-300" />
                <h4 className="font-bold text-slate-700 mt-4">
                  No buses found
                </h4>
                <p className="text-sm text-slate-500 mt-2">
                  Try another city or destination.
                </p>
              </div>
            )}

            {!loading && tours.length > 0 && (
              <div className="grid md:grid-cols-2 gap-5">
                {tours.map((tour) => (
                  <div
                    key={tour.id}
                    className="p-6 rounded-3xl border border-slate-200 hover:border-amber-400 hover:shadow-lg transition bg-white"
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold bg-amber-100 text-amber-800 px-3 py-1.5 rounded-full">
                        {tour.coachType}
                      </span>

                      <span className="text-xs font-semibold text-emerald-600">
                        {tour.totalSeats - (tour.bookedSeats?.length || 0)} AC seats free
                      </span>
                    </div>

                    <h3 className="text-xl font-extrabold text-slate-900 mt-4">
                      {tour.tourTitle}
                    </h3>

                    <div className="flex items-center gap-3 font-bold text-sm text-slate-700 mt-3">
                      <span>{tour.pickupCity}</span>
                      <ArrowRight size={17} className="text-amber-500" />
                      <span>{tour.destinationCity}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 mt-4">
                      <span className="flex items-center gap-1.5">
                        <Clock size={14} />
                        Departs {tour.departureTime}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <RotateCcw size={14} />
                        Free Anytime Cancel
                      </span>
                    </div>

                    <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-between">
                      <div>
                        <span className="text-xs text-slate-400 block">
                          AC Seat Fare
                        </span>
                        <span className="text-2xl font-black text-slate-950">
                          ₹{tour.farePerSeat}
                        </span>
                      </div>

                      <button
                        onClick={() => setSelectedTour(tour)}
                        className="bg-slate-950 text-white text-sm font-bold px-5 py-3 rounded-xl hover:bg-amber-400 hover:text-slate-950 transition"
                      >
                        Select Seat
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

          </div>
        </div>
      </section>

      {/* WHY TOURFLO */}
      <section className="py-20 md:py-24 bg-slate-950 text-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">

          <div className="max-w-2xl mb-12">
            <span className="text-amber-400 font-bold text-xs uppercase tracking-[0.2em]">
              Why Tourflo
            </span>
            <h2 className="text-3xl md:text-5xl font-black mt-3">
              Travel should be
              <span className="text-amber-400"> simple.</span>
            </h2>
            <p className="text-slate-400 mt-5 leading-relaxed">
              We bring different travel services together to make your
              journey easier, more convenient and more comfortable.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {BENEFITS.map((benefit) => {
              const Icon = benefit.icon;

              return (
                <div
                  key={benefit.title}
                  className="border border-white/10 bg-white/5 rounded-3xl p-6 hover:bg-white/10 transition"
                >
                  <div className="w-12 h-12 rounded-xl bg-amber-400/15 text-amber-400 flex items-center justify-center">
                    <Icon size={24} />
                  </div>

                  <h3 className="font-extrabold text-lg mt-6">
                    {benefit.title}
                  </h3>

                  <p className="text-sm text-slate-400 mt-3 leading-relaxed">
                    {benefit.description}
                  </p>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* HOW IT WORKS PREVIEW */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">

          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <span className="text-amber-600 font-bold text-xs uppercase tracking-[0.2em]">
                Simple Process
              </span>

              <h2 className="text-3xl md:text-5xl font-black mt-3 leading-tight">
                Your journey starts
                <span className="text-amber-500"> in a few steps.</span>
              </h2>

              <p className="text-slate-500 mt-5 leading-relaxed">
                Booking your AC bus seat with Tourflo is designed to be
                simple. Search your route, choose your seat and manage
                your booking with ease.
              </p>

              <div className="mt-8 space-y-5">
                {[
                  ['01', 'Search your route', 'Choose your pickup and destination.'],
                  ['02', 'Select your seat', 'Find an available AC seat for your journey.'],
                  ['03', 'Confirm your booking', 'Complete the booking and manage your ticket.']
                ].map(([number, title, description]) => (
                  <div key={number} className="flex gap-4 items-start">
                    <div className="w-11 h-11 shrink-0 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-black">
                      {number}
                    </div>
                    <div>
                      <h3 className="font-extrabold">{title}</h3>
                      <p className="text-sm text-slate-500 mt-1">
                        {description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <Link
                to="/how-it-works"
                className="inline-flex items-center gap-2 mt-8 bg-slate-950 text-white px-6 py-3.5 rounded-xl font-bold hover:bg-amber-400 hover:text-slate-950 transition"
              >
                See How It Works
                <ArrowRight size={18} />
              </Link>
            </div>

            <div className="bg-slate-50 rounded-[32px] p-8 md:p-12 border border-slate-200">
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-xs text-slate-400 font-bold uppercase">
                      Your next journey
                    </p>
                    <h3 className="text-xl font-black mt-1">Kolkata to Digha</h3>
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
                    <Bus size={24} />
                  </div>
                </div>

                <div className="flex items-center gap-3 mt-8">
                  <div className="w-3 h-3 rounded-full bg-emerald-500" />
                  <div className="flex-1 border-t-2 border-dashed border-slate-300" />
                  <div className="w-3 h-3 rounded-full bg-amber-500" />
                </div>

                <div className="flex justify-between mt-3 text-sm">
                  <div>
                    <p className="font-extrabold">Kolkata</p>
                    <p className="text-xs text-slate-400 mt-1">Pickup</p>
                  </div>
                  <div className="text-right">
                    <p className="font-extrabold">Digha</p>
                    <p className="text-xs text-slate-400 mt-1">Destination</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 mt-8">
                  <div className="bg-slate-50 rounded-xl p-4">
                    <Clock size={18} className="text-amber-600" />
                    <p className="text-xs text-slate-400 mt-2">Quick booking</p>
                    <p className="font-bold text-sm">Easy process</p>
                  </div>
                  <div className="bg-slate-50 rounded-xl p-4">
                    <ShieldCheck size={18} className="text-emerald-600" />
                    <p className="text-xs text-slate-400 mt-2">Travel comfort</p>
                    <p className="font-bold text-sm">AC seating</p>
                  </div>
                </div>
              </div>

              <p className="text-center text-xs text-slate-400 mt-5">
                A simpler way to plan your next ride.
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* FINAL CTA */}
      <section className="px-5 sm:px-8 pb-20">
        <div className="max-w-7xl mx-auto bg-amber-400 rounded-[32px] p-8 md:p-14 relative overflow-hidden">
          <div className="absolute -right-10 -top-20 w-72 h-72 rounded-full border-[40px] border-slate-950/5" />

          <div className="relative flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="max-w-2xl">
              <span className="text-xs uppercase tracking-[0.2em] font-black text-slate-700">
                Ready to move?
              </span>
              <h2 className="text-3xl md:text-5xl font-black mt-3 text-slate-950">
                Your next journey begins with Tourflo.
              </h2>
              <p className="text-slate-800 mt-4 leading-relaxed">
                Discover smarter travel options for your everyday commute,
                special occasions and business needs.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 shrink-0">
              <a
                href="#search-tours"
                className="bg-slate-950 text-white px-6 py-4 rounded-xl font-bold flex items-center gap-2 hover:bg-slate-800 transition"
              >
                Book Now
                <ArrowRight size={18} />
              </a>

              <Link
                to="/rentals"
                className="bg-white text-slate-950 px-6 py-4 rounded-xl font-bold flex items-center gap-2 hover:bg-slate-100 transition"
              >
                Explore Rentals
                <Car size={18} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Existing booking components */}
      {selectedTour && (
        <CoachSeatModal
          tour={selectedTour}
          onClose={() => setSelectedTour(null)}
          onSuccess={(seat) => {
            alert(
              `Seat ${seat} successfully booked. You can manage your ticket in the "My Tickets" section.`
            );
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
      <Footer />
    </main>
  );
}
