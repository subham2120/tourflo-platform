import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Snowflake,
  ShieldCheck,
  Droplets,
  BatteryCharging,
  Armchair,
  ArrowRight,
  Star,
  Gift,
  Phone,
  MessageCircle,
  HelpCircle,
  CheckCircle2,
  X,
  MapPin,
  Calendar,
  Plane,
  Clock,
  Car,
} from 'lucide-react';
import apiClient from '../../../api/apiClient';
import Footer from '../../../components/layout/Footer';

const BYD_VIEWS = [
  {
    id: 'view1',
    label: 'Exterior',
    title: 'BYD eMAX 7 • Whisper-Quiet Electric MPV',
    caption: 'Zero engine vibration, signature Dragon Face LEDs, and executive road presence for airport & CXO runs.',
    specs: '100% Electric · 530 km Range · Zero Emissions',
    image: 'https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'view2',
    label: 'Captain Seats',
    title: 'First-Class Ventilated Captain Chairs',
    caption: 'Plush leatherette captain seats with generous legroom, armrests, and individual climate control.',
    specs: '6/7 Seater Captain Layout · Dual-Zone AC',
    image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'view3',
    label: 'Sky Roof',
    title: 'Panoramic Glass Roof & Acoustic Cabin',
    caption: 'Double-glazed acoustic glass blocks city traffic noise while the panoramic roof opens up the sky.',
    specs: 'Acoustic Glass · Ambient Cabin Lighting',
    image: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'view4',
    label: 'Rear Console',
    title: '60W Fast USB-C & Refreshment Kit',
    caption: 'Dedicated rear AC vents, high-speed laptop/phone charging, chilled bottled water & tissues.',
    specs: '60W Fast Charging · Chilled Water',
    image: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'view5',
    label: 'Luggage Bay',
    title: '4-Suitcase Airport Luggage Capacity',
    caption: 'Fits up to 4 large check-in bags effortlessly with a hands-free electric tailgate.',
    specs: '4 Large Suitcases · Power Tailgate',
    image: 'https://images.unsplash.com/photo-1542282088-fe8426682b8f?auto=format&fit=crop&w=1200&q=80',
  },
];

const INCLUDED_ITEMS = [
  { icon: Armchair, label: 'Captain Seats' },
  { icon: Snowflake, label: 'Chilled AC' },
  { icon: Sparkles, label: 'Sanitised Cabin' },
  { icon: ShieldCheck, label: 'Verified Chauffeur' },
  { icon: Droplets, label: 'Bottled Water' },
  { icon: BatteryCharging, label: '60W USB-C' },
];

const WHY_LUXE = [
  {
    num: '01',
    title: 'Zero Driver Cancellations',
    desc: 'Once reserved, your chauffeur and BYD eMAX 7 are 100% locked—even during peak rain or 4 AM flights.',
  },
  {
    num: '02',
    title: '₹500/hr Unlimited Kms',
    desc: 'Transparent hourly packages with zero surge multipliers and zero hidden night charges.',
  },
  {
    num: '03',
    title: '15-Min Early Arrival SLA',
    desc: 'Uniformed, background-verified chauffeurs report 15 minutes ahead of pickup with live GPS tracking.',
  },
  {
    num: '04',
    title: 'Free Cancellation',
    desc: 'Plans changed? Cancel or reschedule free of charge up to 2 hours before pickup.',
  },
];

const USE_CASES = [
  {
    title: 'Airport Transfers',
    tag: 'Flight-Tracked',
    price: 'Reserve @ ₹300',
    desc: 'Seamless T1/T2 terminal pickups & drops with 4-bag luggage space.',
    category: 'Airport Transfers',
    icon: Plane,
  },
  {
    title: 'Hourly Rentals',
    tag: 'Unlimited Kms',
    price: '₹500 / hour',
    desc: 'Keep your chauffeur-driven EV waiting across back-to-back city meetings.',
    category: 'Hourly Rentals',
    icon: Clock,
  },
  {
    title: 'Outstation Trips',
    tag: 'Weekend Luxury',
    price: 'Zero Surge',
    desc: 'Lonavala, Pune, Shirdi, Digha & intercity getaways in first-class comfort.',
    category: 'Outstation Trips',
    icon: MapPin,
  },
  {
    title: 'VIP & Special Events',
    tag: 'Chauffeur Protocol',
    price: 'Custom Fleet',
    desc: 'Arrive in style at weddings, galas, and executive conferences.',
    category: 'Special Events',
    icon: Car,
  },
];

const RIDER_REVIEWS = [
  {
    name: 'Ananya Deshmukh',
    role: 'VP Product · Mumbai',
    quote: 'Booked a 4:30 AM T2 airport transfer—the BYD eMAX 7 arrived 15 minutes early, spotless cabin, zero surge, and only ₹300 upfront!',
  },
  {
    name: 'Rohan Malhotra',
    role: 'Consultant · Hyderabad',
    quote: 'Used the ₹500/hr unlimited km package for back-to-back client meetings. Having a uniformed chauffeur waiting all day felt effortless.',
  },
  {
    name: 'Siddharth Sen',
    role: 'Founder · Kolkata',
    quote: 'Zero driver cancellations even during heavy monsoon rains. Tourflo LUXE has completely replaced regular app cabs for my family.',
  },
];

export default function LuxeCabsPage() {
  const bookingRef = useRef(null);
  const [activeView, setActiveView] = useState(BYD_VIEWS[0]);

  // Inline Instant Booking State
  const [tripCategory, setTripCategory] = useState('Airport Transfers');
  const [city, setCity] = useState('Mumbai');
  const [pickupPoint, setPickupPoint] = useState('');
  const [pickupDate, setPickupDate] = useState('');
  const [passengerName, setPassengerName] = useState('');
  const [passengerPhone, setPassengerPhone] = useState('');
  const [bookingStep, setBookingStep] = useState(1);
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Corporate Referral Modal State
  const [showReferralModal, setShowReferralModal] = useState(false);
  const [refCompany, setRefCompany] = useState('');
  const [refHrContact, setRefHrContact] = useState('');
  const [refYourPhone, setRefYourPhone] = useState('');
  const [referralSent, setReferralSent] = useState(false);

  const selectCategoryAndScroll = (cat) => {
    setTripCategory(cat);
    setBookingConfirmed(false);
    setBookingStep(1);
    bookingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleCabBooking = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiClient.post('/tours/service-request', {
        serviceType: 'LUXE_CAB',
        customerName: passengerName,
        phoneOrEmail: passengerPhone,
        city,
        details: `${tripCategory} | ₹300 First Ride Offer | Pickup: ${pickupPoint} | Date: ${pickupDate}`,
      });
      setBookingConfirmed(true);
    } catch (err) {
      alert('Unable to submit request. Please try again later.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReferralSubmit = async (e) => {
    e.preventDefault();
    try {
      await apiClient.post('/tours/service-request', {
        serviceType: 'CORPORATE_REFERRAL',
        customerName: refCompany,
        phoneOrEmail: `${refHrContact} | Referrer: ${refYourPhone}`,
        city: 'Corporate Referral ₹10,000',
        details: '₹10,000 Corporate Referral Reward Claim',
      });
      setReferralSent(true);
    } catch (err) {
      alert('Unable to submit request. Please try again later.');
    }
  };

  return (
    <div className="bg-[#F8FAFC] text-[#0B1F3A] overflow-x-hidden">
      {/* 1. LUXE SUB-HEADER BAR */}
      <div className="bg-[#0B1F3A] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-12 flex items-center justify-between text-xs font-bold">
          <div className="flex items-center gap-2">
            <span className="text-sm font-extrabold tracking-tight">
              tour<span className="text-amber-400">flo</span>
            </span>
            <span className="bg-amber-400 text-[#0B1F3A] px-2 py-0.5 rounded text-[10px] font-black tracking-widest uppercase">
              LUXE
            </span>
          </div>

          <div className="hidden md:flex items-center gap-6 text-slate-300">
            {['Airport Transfers', 'Hourly Rentals', 'Outstation Trips', 'Special Events'].map((tab) => (
              <button
                key={tab}
                onClick={() => selectCategoryAndScroll(tab)}
                className={`hover:text-amber-400 transition ${
                  tripCategory === tab ? 'text-amber-400' : ''
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <a
            href="tel:02048556149"
            className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-amber-300 px-3.5 py-1 rounded-full transition"
          >
            <Phone size={12} />
            <span>24/7 Concierge</span>
          </a>
        </div>
      </div>

      {/* 2. SPLIT LUXURY HERO + LIVE INLINE CAB RESERVATION CARD */}
      <section ref={bookingRef} className="bg-[#0B1F3A] text-white pt-7 pb-12 px-4 sm:px-6 relative overflow-hidden">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-8 items-center relative z-10">
          {/* Left Executive Pitch */}
          <div className="lg:col-span-6 space-y-4">
            <div className="inline-flex items-center gap-1.5 bg-amber-400/15 text-amber-300 border border-amber-400/30 text-[11px] font-extrabold px-3.5 py-1 rounded-full">
              <Sparkles size={13} className="text-amber-400" />
              <span>All-Electric BYD eMAX 7 · Chauffeur-Driven</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-[1.08]">
              First-class electric rides.{' '}
              <span className="text-amber-400 block sm:inline">Lock yours for ₹300.</span>
            </h1>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-lg">
              Whisper-quiet BYD eMAX 7 luxury MPVs with uniformed chauffeurs for airport transfers, hourly city runs, and outstation getaways. Pay the balance after your trip.
            </p>

            {/* 4 Key Proof Pills */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
              {[
                { val: '100%', lbl: 'On-Time SLA' },
                { val: '4.8★', lbl: 'Rider Rating' },
                { val: '₹500/hr', lbl: 'Unlimited Kms' },
                { val: 'Zero', lbl: 'Cancellations' },
              ].map((stat) => (
                <div key={stat.lbl} className="bg-white/5 border border-white/10 p-3 rounded-xl">
                  <p className="text-base sm:text-lg font-black text-amber-400">{stat.val}</p>
                  <p className="text-[11px] text-slate-300 font-medium">{stat.lbl}</p>
                </div>
              ))}
            </div>

            <div className="pt-1 flex flex-wrap items-center gap-4 text-xs font-bold text-slate-300">
              <span>✓ Free cancellation up to 2 hrs prior</span>
              <span>✓ Instant GST Invoice</span>
            </div>
          </div>

          {/* Right Instant Inline Reservation Card */}
          <div className="lg:col-span-6 bg-white text-[#0B1F3A] rounded-3xl p-5 sm:p-6 shadow-2xl border border-slate-200">
            {bookingConfirmed ? (
              <div className="text-center py-8 space-y-3">
                <CheckCircle2 size={46} className="text-emerald-600 mx-auto" />
                <h3 className="text-xl font-black">LUXE Cab Reserved!</h3>
                <p className="text-xs sm:text-sm text-slate-600 max-w-sm mx-auto">
                  Your <strong>{tripCategory}</strong> in <strong>{city}</strong> is locked for ₹300. Chauffeur &amp; BYD eMAX 7 details have been sent to <strong>{passengerPhone}</strong>.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setBookingConfirmed(false);
                    setBookingStep(1);
                  }}
                  className="bg-[#0B1F3A] hover:bg-slate-800 text-white text-xs font-extrabold px-5 py-2.5 rounded-full transition"
                >
                  Book Another LUXE Ride
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-600">
                      New Rider Privilege
                    </span>
                    <h2 className="text-base sm:text-lg font-black text-[#0B1F3A]">
                      Reserve Chauffeur-Driven LUXE
                    </h2>
                  </div>
                  <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-black px-3 py-1 rounded-full">
                    ₹300 Lock
                  </span>
                </div>

                {/* Ride Type Selector Pills */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {['Airport Transfers', 'Hourly Rentals', 'Outstation Trips', 'Special Events'].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setTripCategory(cat)}
                      className={`px-2.5 py-2 rounded-xl text-[11px] font-extrabold border text-center transition ${
                        tripCategory === cat
                          ? 'bg-[#0B1F3A] text-amber-400 border-[#0B1F3A]'
                          : 'bg-[#F8FAFC] text-slate-700 border-slate-200 hover:border-amber-400'
                      }`}
                    >
                      {cat.replace(' Transfers', '').replace(' Rentals', '').replace(' Trips', '')}
                    </button>
                  ))}
                </div>

                {bookingStep === 1 ? (
                  <div className="space-y-3">
                    <div className="grid sm:grid-cols-2 gap-2.5">
                      <div className="bg-[#F8FAFC] px-3.5 py-2.5 rounded-xl border border-slate-200/90">
                        <label className="text-[10px] font-extrabold uppercase text-slate-400 block">
                          City
                        </label>
                        <select
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="w-full mt-0.5 bg-transparent text-xs sm:text-sm font-bold text-[#0B1F3A] focus:outline-none"
                        >
                          <option>Mumbai</option>
                          <option>Hyderabad</option>
                          <option>Delhi NCR</option>
                          <option>Kolkata</option>
                        </select>
                      </div>

                      <div className="bg-[#F8FAFC] px-3.5 py-2.5 rounded-xl border border-slate-200/90">
                        <label className="text-[10px] font-extrabold uppercase text-slate-400 flex items-center gap-1">
                          <Calendar size={10} className="text-amber-500" /> Pickup Date &amp; Time
                        </label>
                        <input
                          type="datetime-local"
                          value={pickupDate}
                          onChange={(e) => setPickupDate(e.target.value)}
                          className="w-full mt-0.5 bg-transparent text-xs font-bold text-[#0B1F3A] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="bg-[#F8FAFC] px-3.5 py-2.5 rounded-xl border border-slate-200/90">
                      <label className="text-[10px] font-extrabold uppercase text-slate-400 flex items-center gap-1">
                        <MapPin size={10} className="text-amber-500" /> Pickup Address / Airport Terminal
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Mumbai T2 Arrivals / Powai / HITEC City"
                        value={pickupPoint}
                        onChange={(e) => setPickupPoint(e.target.value)}
                        className="w-full mt-0.5 bg-transparent text-xs sm:text-sm font-bold text-[#0B1F3A] focus:outline-none"
                      />
                    </div>

                    <div className="flex items-center justify-between bg-amber-50/80 border border-amber-200/80 px-3.5 py-2.5 rounded-xl text-xs">
                      <span className="font-bold text-[#0B1F3A]">
                        {tripCategory === 'Hourly Rentals'
                          ? 'Package: ₹500/hr · Unlimited Kms'
                          : 'First Ride Offer: Pay ₹300 now, balance post-trip'}
                      </span>
                      <span className="font-black text-amber-700">BYD eMAX 7</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setBookingStep(2)}
                      className="w-full bg-amber-400 hover:bg-amber-300 text-[#0B1F3A] font-extrabold py-3.5 rounded-xl text-xs sm:text-sm transition flex items-center justify-center gap-2 shadow-md shadow-amber-400/20"
                    >
                      <span>Continue to Lock Ride</span>
                      <ArrowRight size={16} />
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleCabBooking} className="space-y-3">
                    <div className="flex items-center justify-between text-xs bg-[#F8FAFC] px-3.5 py-2 rounded-xl border border-slate-200">
                      <span className="font-bold text-slate-600">
                        {tripCategory} · {city}
                      </span>
                      <button
                        type="button"
                        onClick={() => setBookingStep(1)}
                        className="font-extrabold text-amber-600 underline"
                      >
                        Edit
                      </button>
                    </div>

                    <input
                      type="text"
                      required
                      placeholder="Passenger Full Name"
                      value={passengerName}
                      onChange={(e) => setPassengerName(e.target.value)}
                      className="w-full px-3.5 py-3 rounded-xl border border-slate-300 text-xs sm:text-sm font-semibold"
                    />
                    <input
                      type="tel"
                      required
                      placeholder="WhatsApp / Mobile Number"
                      value={passengerPhone}
                      onChange={(e) => setPassengerPhone(e.target.value)}
                      className="w-full px-3.5 py-3 rounded-xl border border-slate-300 text-xs sm:text-sm font-semibold"
                    />

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full bg-[#0B1F3A] hover:bg-slate-800 disabled:opacity-60 text-white font-extrabold py-3.5 rounded-xl text-xs sm:text-sm transition"
                    >
                      {submitting ? 'Locking Chauffeur...' : 'Confirm Reservation for ₹300 →'}
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 3. MEET YOUR FLEET (BYD eMAX 7 Interactive 5-View Showcase) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-11">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-6">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-amber-600">
              All-Electric Flagship Fleet
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0B1F3A] mt-0.5">
              Inside the BYD eMAX 7
            </h2>
          </div>

          {/* BYD 5-View Switcher Pills */}
          <div className="flex flex-wrap gap-1.5">
            {BYD_VIEWS.map((v) => {
              const isSelected = activeView.id === v.id;
              return (
                <button
                  key={v.id}
                  onClick={() => setActiveView(v)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold transition ${
                    isSelected
                      ? 'bg-[#0B1F3A] text-amber-400 shadow-sm'
                      : 'bg-white text-slate-600 border border-slate-200 hover:border-amber-400'
                  }`}
                >
                  {v.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Showcase Frame */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeView.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22 }}
            className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-sm grid lg:grid-cols-12"
          >
            <div className="lg:col-span-7 h-60 sm:h-80 bg-slate-900 relative overflow-hidden">
              <img
                src={activeView.image}
                alt={activeView.title}
                className="w-full h-full object-cover opacity-95"
              />
              <span className="absolute top-3.5 left-3.5 bg-[#0B1F3A]/85 backdrop-blur text-amber-400 text-[11px] font-extrabold px-3 py-1 rounded-full uppercase">
                {activeView.label}
              </span>
            </div>

            <div className="lg:col-span-5 p-6 sm:p-7 flex flex-col justify-between gap-5">
              <div className="space-y-2.5">
                <span className="inline-block text-[11px] font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-3 py-1 rounded-full">
                  {activeView.specs}
                </span>
                <h3 className="text-xl font-extrabold text-[#0B1F3A] leading-snug">
                  {activeView.title}
                </h3>
                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                  {activeView.caption}
                </p>
              </div>

              <button
                onClick={() => selectCategoryAndScroll('Airport Transfers')}
                className="w-full bg-[#0B1F3A] hover:bg-slate-800 text-white font-extrabold py-3.5 rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 transition"
              >
                <span>Reserve BYD eMAX 7 for ₹300</span>
                <ArrowRight size={15} className="text-amber-400" />
              </button>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* 6 Complimentary Cabin Amenities */}
        <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {INCLUDED_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="flex items-center gap-2.5 p-3 rounded-2xl bg-white border border-slate-200/80 shadow-sm"
              >
                <div className="p-2 rounded-xl bg-amber-100 text-amber-700 shrink-0">
                  <Icon size={16} />
                </div>
                <span className="text-xs font-extrabold text-[#0B1F3A]">{item.label}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. WHERE CAN WE TAKE YOU? (4 Ride Packages with Clear Pricing) */}
      <section className="bg-white border-y border-slate-200/80 py-11 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="mb-7">
            <span className="text-xs font-extrabold uppercase tracking-widest text-amber-600">
              Tailored Packages
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0B1F3A] mt-0.5">
              Where Can We Take You?
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {USE_CASES.map((uc) => {
              const Icon = uc.icon;
              return (
                <motion.div
                  key={uc.title}
                  whileHover={{ y: -4 }}
                  onClick={() => selectCategoryAndScroll(uc.category)}
                  className="cursor-pointer bg-[#F8FAFC] hover:bg-white p-5 rounded-2xl border border-slate-200/90 hover:border-amber-400 shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="w-9 h-9 rounded-xl bg-[#0B1F3A] text-amber-400 flex items-center justify-center">
                        <Icon size={17} />
                      </div>
                      <span className="text-[10px] font-extrabold uppercase bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full">
                        {uc.tag}
                      </span>
                    </div>
                    <h3 className="text-base font-extrabold text-[#0B1F3A]">{uc.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{uc.desc}</p>
                  </div>

                  <div className="pt-3 border-t border-slate-200/70 flex items-center justify-between text-xs font-extrabold">
                    <span className="text-emerald-700">{uc.price}</span>
                    <span className="text-[#0B1F3A] inline-flex items-center gap-1">
                      Book <ArrowRight size={13} className="text-amber-500" />
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. WHY RIDERS CHOOSE LUXE */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-11">
        <div className="mb-7">
          <span className="text-xs font-extrabold uppercase tracking-widest text-amber-600">
            The LUXE Standard
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-[#0B1F3A] mt-0.5">
            Why Riders Choose Luxe
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {WHY_LUXE.map((item) => (
            <div
              key={item.num}
              className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm flex flex-col justify-between gap-3"
            >
              <span className="text-xs font-black text-amber-600">{item.num}</span>
              <div>
                <h3 className="text-base font-extrabold text-[#0B1F3A]">{item.title}</h3>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. RIDER REVIEWS + CORPORATE REFERRAL BANNER */}
      <section className="bg-white border-t border-slate-200/80 py-11 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto space-y-10">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0B1F3A] mb-6">
              What Riders Are Saying
            </h2>

            <div className="grid md:grid-cols-3 gap-4">
              {RIDER_REVIEWS.map((rev) => (
                <div key={rev.name} className="p-5 rounded-2xl bg-[#F8FAFC] border border-slate-200/80 flex flex-col justify-between">
                  <div>
                    <div className="flex gap-1 text-amber-400 mb-2">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} size={13} className="fill-amber-400" />
                      ))}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">“{rev.quote}”</p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-200/70">
                    <p className="text-xs font-extrabold text-[#0B1F3A]">{rev.name}</p>
                    <p className="text-[11px] text-slate-500">{rev.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Corporate Referral Banner */}
          <div className="bg-[#0B1F3A] text-white rounded-3xl p-6 sm:p-8 grid lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-2.5">
              <span className="inline-flex items-center gap-1.5 bg-amber-400 text-[#0B1F3A] text-[11px] font-extrabold px-3 py-0.5 rounded-full">
                <Gift size={13} /> Corporate Referral Program
              </span>
              <h3 className="text-2xl sm:text-3xl font-black">
                Refer Your Company, Earn <span className="text-amber-400">₹10,000</span>
              </h3>
              <p className="text-slate-300 text-xs sm:text-sm leading-relaxed max-w-2xl">
                Connect us with your HR or Admin team. Once they onboard Tourflo for employee commutes or executive cabs, receive ₹10,000 via Amazon voucher or direct bank transfer.
              </p>
              <button
                onClick={() => {
                  setReferralSent(false);
                  setShowReferralModal(true);
                }}
                className="mt-1 bg-amber-400 hover:bg-amber-300 text-[#0B1F3A] font-extrabold px-5 py-2.5 rounded-xl text-xs transition"
              >
                Participate Now →
              </button>
            </div>

            <div className="lg:col-span-4 bg-white/5 border border-white/10 rounded-2xl p-5 text-center">
              <p className="text-[11px] uppercase font-bold text-amber-400 tracking-wider">
                Guaranteed Reward
              </p>
              <p className="text-3xl font-black mt-1">₹10,000</p>
              <p className="text-[11px] text-slate-400 mt-1">Amazon Voucher or Bank Transfer</p>
            </div>
          </div>

          {/* Quick Help Bar */}
          <div className="bg-[#F8FAFC] rounded-2xl border border-slate-200/90 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h3 className="text-base sm:text-lg font-extrabold text-[#0B1F3A]">Need help with a custom booking?</h3>
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-extrabold">
              <Link
                to="/how-it-works"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-slate-200 hover:bg-slate-100 text-[#0B1F3A]"
              >
                <HelpCircle size={14} /> Read FAQs
              </Link>
              <a
                href="tel:02048556149"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-slate-200 hover:bg-slate-100 text-[#0B1F3A]"
              >
                <Phone size={14} /> 020-48556149
              </a>
              <a
                href="https://wa.me/912048556149"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-600 text-white hover:bg-emerald-700"
              >
                <MessageCircle size={14} /> WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 7. UNIFORM SHARED FOOTER */}
      <Footer />

      {/* CORPORATE REFERRAL MODAL */}
      {showReferralModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white text-[#0B1F3A] rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="text-base font-extrabold">Refer &amp; Earn ₹10,000</h3>
              <button onClick={() => setShowReferralModal(false)} className="p-1.5 hover:bg-slate-100 rounded-full">
                <X size={18} />
              </button>
            </div>

            {referralSent ? (
              <div className="text-center py-7 space-y-2">
                <CheckCircle2 size={44} className="text-emerald-600 mx-auto" />
                <h4 className="text-lg font-extrabold">Referral Registered!</h4>
                <p className="text-xs text-slate-600">
                  Once your HR/Admin team partners with Tourflo, ₹10,000 reward will be credited to you.
                </p>
              </div>
            ) : (
              <form onSubmit={handleReferralSubmit} className="mt-4 space-y-3">
                <input
                  type="text"
                  required
                  placeholder="Company Name"
                  value={refCompany}
                  onChange={(e) => setRefCompany(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="HR / Admin Name & Email/Phone"
                  value={refHrContact}
                  onChange={(e) => setRefHrContact(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm"
                />
                <input
                  type="tel"
                  required
                  placeholder="Your Mobile Number (for ₹10,000 reward)"
                  value={refYourPhone}
                  onChange={(e) => setRefYourPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm"
                />
                <button
                  type="submit"
                  className="w-full bg-[#0B1F3A] hover:bg-slate-800 text-white font-extrabold py-3 rounded-xl text-xs sm:text-sm transition"
                >
                  Submit Referral
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}