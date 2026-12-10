import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { SERVICES, BENEFITS } from '../constants/homePageData';
import { fetchTours } from '../services/tourSearchApi';
import CoachSeatModal from '../../bookings/components/CoachSeatModal';
import MyBookingsDrawer from '../../bookings/components/MyBookingsDrawer';
import Footer from '../../../components/layout/Footer';
import {
  Clock,
  ArrowRight,
  Bus,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  Ticket
} from 'lucide-react';

export default function HomePage() {
  const [tours, setTours] = useState([]);
  const [selectedTour, setSelectedTour] = useState(null);
  const [showTickets, setShowTickets] = useState(false);
  const [loading, setLoading] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);

  // Fallback bus photos (agar backend se imageUrl na aaye toh ye dikhengi)
  const fallbackBusImages = [
    'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1000&q=80',
    'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?auto=format&fit=crop&w=1000&q=80',
    'https://images.unsplash.com/photo-1557223562-6c77ef16210f?auto=format&fit=crop&w=1000&q=80',
  ];

  const loadFeaturedTours = async () => {
    try {
      setLoading(true);
      const res = await fetchTours('', '');
      setTours(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Error loading featured buses:', err);
      setTours([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFeaturedTours();
  }, []);

  // Auto-advance hero slider every 3.5 seconds
  useEffect(() => {
    if (tours.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % tours.length);
    }, 3500);
    return () => clearInterval(timer);
  }, [tours.length]);

  const activeBus = tours[currentSlide] || tours[0];

  return (
    <main className="min-h-screen bg-[#F8FAFC] text-[#0B1F3A]">
      
      {/* 1. COMPACT HERO + LIVE FLEET SLIDER (Navy & Amber Theme) */}
      <section className="relative bg-gradient-to-b from-amber-50/60 via-white to-[#F8FAFC] pt-4 md:pt-6 pb-12 overflow-hidden border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            
            {/* Left Copy & Direct Page Links */}
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 bg-[#0B1F3A] text-amber-300 rounded-full px-3.5 py-1.5 text-xs font-bold tracking-wide mb-4 shadow-sm">
                <Sparkles size={13} className="text-amber-400" />
                <span>One Platform. Every Journey.</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-black text-[#0B1F3A] leading-[1.08] tracking-tight">
                Upgrade how you{' '}
                <span className="relative inline-block text-amber-500">
                  move
                  <svg
                    className="absolute -bottom-1.5 left-0 w-full h-2.5 text-amber-400/50"
                    viewBox="0 0 100 12"
                    preserveAspectRatio="none"
                  >
                    <path d="M0 10 Q 50 0 100 10" stroke="currentColor" strokeWidth="4" fill="none" />
                  </svg>
                </span>{' '}
                every day.
              </h1>

              <p className="text-slate-600 text-sm sm:text-base md:text-lg leading-relaxed mt-4 max-w-xl">
                Reserved AC coaches, zero surge pricing, and live GPS tracking. Whether it’s your daily office route or a weekend getaway, Tourflo gets you there refreshed.
              </p>

              {/* Direct Navigation CTAs */}
              <div className="flex flex-wrap items-center gap-3 mt-6">
                <Link
                  to="/routes"
                  className="inline-flex items-center gap-2 bg-amber-400 hover:bg-amber-300 text-[#0B1F3A] px-5 py-3 rounded-xl text-sm font-extrabold shadow-md shadow-amber-400/20 transition-all active:scale-95"
                >
                  Explore Available Routes
                  <ArrowRight size={16} />
                </Link>

                <Link
                  to="/rentals"
                  className="inline-flex items-center gap-2 bg-white hover:bg-slate-50 text-[#0B1F3A] border border-slate-200 px-5 py-3 rounded-xl text-sm font-bold transition"
                >
                  Explore Rentals
                  <ChevronRight size={16} />
                </Link>

                <button
                  type="button"
                  onClick={() => setShowTickets(true)}
                  className="inline-flex items-center gap-1.5 text-[#0B1F3A] hover:text-amber-600 px-3 py-3 text-sm font-bold transition"
                >
                  <Ticket size={17} className="text-amber-500" />
                  My Tickets
                </button>
              </div>

              {/* Mini Trust Metrics */}
              <div className="grid grid-cols-3 gap-4 mt-7 pt-5 border-t border-slate-200/80 max-w-md">
                <div>
                  <p className="text-xl sm:text-2xl font-black text-[#0B1F3A]">99.2%</p>
                  <p className="text-[11px] sm:text-xs text-slate-500 font-medium mt-0.5">On-Time Arrival</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-black text-[#0B1F3A]">₹0</p>
                  <p className="text-[11px] sm:text-xs text-slate-500 font-medium mt-0.5">Surge Pricing</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-black text-[#0B1F3A]">100%</p>
                  <p className="text-[11px] sm:text-xs text-slate-500 font-medium mt-0.5">AC Recliner Fleet</p>
                </div>
              </div>
            </div>

            {/* Right Full-Bleed Live Bus Slider */}
            <div className="lg:col-span-6">
              <div className="relative h-[410px] sm:h-[435px] w-full rounded-3xl overflow-hidden shadow-2xl shadow-[#0B1F3A]/15 bg-[#0B1F3A] ring-1 ring-slate-200">
                {loading ? (
                  <div className="w-full h-full flex flex-col items-center justify-center text-slate-200 gap-3">
                    <Bus size={30} className="text-amber-400 animate-bounce" />
                    <p className="text-sm font-medium">Loading live coaches...</p>
                  </div>
                ) : !activeBus ? (
                  <div className="w-full h-full relative flex flex-col items-center justify-center text-center p-6">
                    <img
                      src={fallbackBusImages[0]}
                      alt="Tourflo Coach"
                      className="absolute inset-0 w-full h-full object-cover opacity-40"
                    />
                    <div className="relative z-10 text-white">
                      <Bus size={34} className="mx-auto text-amber-400 mb-3" />
                      <h3 className="text-xl font-extrabold">Tourflo AC Fleet</h3>
                      <p className="text-xs text-slate-300 mt-1 mb-4">
                        Check all scheduled routes and timings.
                      </p>
                      <Link
                        to="/routes"
                        className="inline-flex items-center gap-1.5 bg-amber-400 text-[#0B1F3A] text-xs font-extrabold px-5 py-2.5 rounded-xl"
                      >
                        View Routes <ArrowRight size={14} />
                      </Link>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* 100% Full-Card Bus Image */}
                    <img
                      key={activeBus.id || currentSlide}
                      src={
                        activeBus.imageUrl ||
                        fallbackBusImages[currentSlide % fallbackBusImages.length]
                      }
                      alt={activeBus.tourTitle}
                      className="absolute inset-0 w-full h-full object-cover object-center transition-all duration-700"
                    />

                    {/* Deep Navy Gradient Overlay */}
                    <div
                      className="absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(11,31,58,0.42) 0%, rgba(11,31,58,0.12) 38%, rgba(11,31,58,0.88) 76%, rgba(11,31,58,0.98) 100%)',
                      }}
                    />

                    {/* Top Floating Badges */}
                    <div className="absolute top-4 left-4 right-4 z-20 flex items-center justify-between">
                      <span className="bg-amber-400 text-[#0B1F3A] text-xs font-extrabold px-3 py-1 rounded-full shadow">
                        {activeBus.coachType || 'AC Executive Coach'}
                      </span>
                      <span className="bg-[#0B1F3A]/80 backdrop-blur-md text-emerald-300 border border-white/15 text-xs font-bold px-3 py-1 rounded-full">
                        {activeBus.totalSeats - (activeBus.bookedSeats?.length || 0)} Seats Left
                      </span>
                    </div>

                    {/* Left & Right Slider Controls */}
                    {tours.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setCurrentSlide((prev) => (prev - 1 + tours.length) % tours.length)
                          }
                          aria-label="Previous Bus"
                          className="absolute left-3.5 top-[44%] -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-[#0B1F3A]/55 hover:bg-[#0B1F3A]/85 text-white border border-white/20 flex items-center justify-center backdrop-blur-md transition"
                        >
                          <ChevronLeft size={18} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setCurrentSlide((prev) => (prev + 1) % tours.length)}
                          aria-label="Next Bus"
                          className="absolute right-3.5 top-[44%] -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-[#0B1F3A]/55 hover:bg-[#0B1F3A]/85 text-white border border-white/20 flex items-center justify-center backdrop-blur-md transition"
                        >
                          <ChevronRight size={18} />
                        </button>
                      </>
                    )}

                    {/* Bottom Route & Fare Overlaid Directly on Image */}
                    <div className="absolute bottom-0 left-0 right-0 z-20 p-5 sm:p-6 text-white">
                      <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/15 rounded-full px-3 py-1 text-xs font-bold text-amber-300">
                        <span>{activeBus.pickupCity}</span>
                        <ArrowRight size={13} />
                        <span>{activeBus.destinationCity}</span>
                      </div>

                      <h3 className="text-lg sm:text-2xl font-extrabold text-white mt-2 line-clamp-1">
                        {activeBus.tourTitle}
                      </h3>

                      <div className="flex items-center justify-between mt-3.5 pt-3.5 border-t border-white/15">
                        <div>
                          <span className="text-xs text-slate-300 flex items-center gap-1.5">
                            <Clock size={13} className="text-amber-400" />
                            Departs {activeBus.departureTime}
                          </span>
                          <span className="text-2xl font-black text-white mt-0.5 block">
                            ₹{activeBus.farePerSeat}
                            <span className="text-xs font-normal text-slate-300"> / seat</span>
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => setSelectedTour(activeBus)}
                          className="bg-amber-400 hover:bg-amber-300 text-[#0B1F3A] text-xs sm:text-sm font-extrabold px-5 py-2.5 rounded-xl shadow-lg transition"
                        >
                          Select Seat
                        </button>
                      </div>

                      {/* Slide Progress Pills */}
                      {tours.length > 1 && (
                        <div className="flex justify-center gap-1.5 mt-3.5">
                          {tours.map((t, idx) => (
                            <button
                              key={t.id || idx}
                              type="button"
                              onClick={() => setCurrentSlide(idx)}
                              aria-label={`Slide ${idx + 1}`}
                              className={`h-1.5 rounded-full transition-all ${
                                currentSlide === idx
                                  ? 'w-7 bg-amber-400'
                                  : 'w-2 bg-white/35 hover:bg-white/70'
                              }`}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. SLEEK COMPACT SERVICES SECTION */}
      <section className="py-12 md:py-14 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-7">
            <div>
              <span className="text-amber-600 font-extrabold text-[11px] uppercase tracking-widest">
                Complete Mobility Suite
              </span>
              <h2 className="text-2xl md:text-3xl font-black text-[#0B1F3A] mt-0.5">
                Designed for every kind of trip
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md">
              From solo office commutes to luxury chauffeur-driven rides and corporate fleet passes.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {SERVICES.map((service, index) => {
              const Icon = service.icon;
              const isFeatured = index === 0;
              return (
                <Link
                  key={service.title}
                  to={service.link}
                  className={`group relative rounded-2xl p-4 sm:p-5 transition-all duration-200 flex items-start gap-4 ${
                    isFeatured
                      ? 'bg-[#0B1F3A] text-white shadow-md shadow-[#0B1F3A]/15 hover:-translate-y-0.5'
                      : 'bg-[#F8FAFC] hover:bg-white text-[#0B1F3A] border border-slate-200/90 hover:border-amber-400 hover:shadow-md hover:-translate-y-0.5'
                  }`}
                >
                  {/* Left Compact Icon Box */}
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                      isFeatured ? 'bg-amber-400 text-[#0B1F3A]' : service.color
                    }`}
                  >
                    <Icon size={20} />
                  </div>

                  {/* Right Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[10px] font-extrabold uppercase tracking-wider ${
                          isFeatured ? 'text-amber-400' : 'text-slate-400'
                        }`}
                      >
                        {service.tag}
                      </span>

                      <ArrowRight
                        size={15}
                        className={`shrink-0 transition-transform duration-200 group-hover:translate-x-1 ${
                          isFeatured
                            ? 'text-amber-400'
                            : 'text-slate-400 group-hover:text-amber-600'
                        }`}
                      />
                    </div>

                    <h3
                      className={`text-base font-extrabold mt-0.5 truncate transition ${
                        isFeatured ? 'text-white' : 'group-hover:text-amber-600'
                      }`}
                    >
                      {service.title}
                    </h3>

                    <p
                      className={`text-xs leading-relaxed mt-1 line-clamp-2 ${
                        isFeatured ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {service.description}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. WHY TOURFLO & 3-STEP EXPERIENCE */}
      <section className="py-12 md:py-14 bg-[#0B1F3A] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-8">
            <span className="text-amber-400 font-extrabold text-[11px] uppercase tracking-widest">
              The Tourflo Standard
            </span>
            <h2 className="text-2xl md:text-3xl font-black mt-0.5">
              Why thousands switch to Tourflo
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {BENEFITS.map((benefit) => {
              const Icon = benefit.icon;
              return (
                <div
                  key={benefit.title}
                  className="border border-white/10 bg-white/[0.04] hover:bg-white/[0.08] rounded-2xl p-5 transition"
                >
                  <div className="w-10 h-10 rounded-xl bg-amber-400/15 text-amber-400 flex items-center justify-center">
                    <Icon size={20} />
                  </div>
                  <h3 className="font-extrabold text-base mt-3.5">{benefit.title}</h3>
                  <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                    {benefit.description}
                  </p>
                </div>
              );
            })}
          </div>

          {/* 3-Step Boarding Strip */}
          <div className="mt-10 pt-8 border-t border-white/10 grid md:grid-cols-3 gap-4">
            {[
              ['01', 'Pick Your Route', 'Browse available AC routes and timings in seconds.'],
              ['02', 'Reserve AC Seat', 'Choose your exact seat with transparent fares.'],
              ['03', 'Board Seamlessly', 'Show your digital pass and enjoy a punctual ride.']
            ].map(([num, title, desc]) => (
              <div
                key={num}
                className="flex items-start gap-3.5 bg-white/[0.03] border border-white/10 rounded-2xl p-4"
              >
                <span className="w-9 h-9 rounded-xl bg-amber-400 text-[#0B1F3A] font-black text-xs flex items-center justify-center shrink-0">
                  {num}
                </span>
                <div>
                  <h4 className="font-extrabold text-sm">{title}</h4>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. COMPACT FINAL CTA BANNER */}
      <section className="py-10 px-4 sm:px-6 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto bg-amber-50/90 border border-amber-200/80 rounded-3xl p-6 md:p-9 flex flex-col md:flex-row justify-between items-center gap-5">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-amber-700">
              Start Riding Smarter
            </span>
            <h2 className="text-2xl md:text-3xl font-black text-[#0B1F3A] mt-0.5">
              Ready for your next journey?
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-lg">
              Explore all daily AC coach routes or book a private rental for your group.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/routes"
              className="bg-amber-400 hover:bg-amber-300 text-[#0B1F3A] text-xs sm:text-sm font-extrabold px-5 py-3 rounded-xl flex items-center gap-2 shadow-sm transition"
            >
              View Available Routes
              <ArrowRight size={16} />
            </Link>
            <Link
              to="/rentals"
              className="bg-[#0B1F3A] hover:bg-slate-800 text-white text-xs sm:text-sm font-bold px-5 py-3 rounded-xl flex items-center gap-2 transition"
            >
              Explore Rentals
            </Link>
          </div>
        </div>
      </section>

      {/* Modals & Drawers */}
      {selectedTour && (
        <CoachSeatModal
          tour={selectedTour}
          onClose={() => setSelectedTour(null)}
          onSuccess={(seat) => {
            alert(
              `Seat ${seat} successfully booked. You can manage your ticket in the "My Tickets" section.`
            );
            loadFeaturedTours();
          }}
        />
      )}

      {showTickets && (
        <MyBookingsDrawer
          onClose={() => setShowTickets(false)}
          onTicketCancelled={() => loadFeaturedTours()}
        />
      )}

      <Footer />
    </main>
  );
}