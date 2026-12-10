import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Plane,
  Clock,
  MapPin,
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
} from 'lucide-react';
import apiClient from '../../../api/apiClient';

const BYD_VIEWS = [
  {
    id: 'view1',
    label: 'byd view 1',
    title: 'BYD eMAX 7 • Exterior Aero Profile',
    caption: 'Whisper-quiet all-electric luxury MPV with signature Dragon Face LED headlamps.',
    specs: 'All-Electric • 530 km Range • Zero Emissions',
    image: 'https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'view2',
    label: 'byd view 2',
    title: 'First-Class Captain Seats',
    caption: 'Plush ventilated leatherette captain chairs with extra legroom for airport & corporate runs.',
    specs: '6/7 Seater Captain Layout • Dual-Zone AC',
    image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'view3',
    label: 'byd view 3',
    title: 'Panoramic Sky Roof & Ambient Cabin',
    caption: 'Full-length panoramic glass roof with acoustic laminated glass for a calm, noise-free ride.',
    specs: 'Acoustic Glass • Ambient Lighting',
    image: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'view4',
    label: 'byd view 4',
    title: 'Executive Rear Console & Fast USB-C',
    caption: 'Dedicated rear AC vents, 60W fast charging ports, chilled bottled water & paper towels.',
    specs: '60W Fast Charging • Chilled Water',
    image: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'view5',
    label: 'byd view 5',
    title: 'Generous Airport Luggage Bay',
    caption: 'Fits up to 4 large check-in suitcases effortlessly without compromising passenger comfort.',
    specs: '4 Large Suitcases • Power Tailgate',
    image: 'https://images.unsplash.com/photo-1542282088-fe8426682b8f?auto=format&fit=crop&w=1200&q=80',
  },
];

const INCLUDED_ITEMS = [
  { icon: Armchair, label: 'Premium seats' },
  { icon: Snowflake, label: 'Chilled AC' },
  { icon: Sparkles, label: 'Deep cleaned' },
  { icon: ShieldCheck, label: 'Paper towels' },
  { icon: Droplets, label: 'Bottled water' },
  { icon: BatteryCharging, label: 'USB charging' },
];

const WHY_LUXE = [
  {
    title: 'Zero cancellations',
    desc: '100% guaranteed, every single time',
  },
  {
    title: 'Unlimited kms at ₹500/hr',
    desc: 'No surge pricing, no hidden costs',
  },
  {
    title: '24/7 ride availability',
    desc: 'Early flights to late-night events',
  },
  {
    title: 'Free cancellation',
    desc: 'Up to 2 hours before pickup',
  },
];

const USE_CASES = [
  {
    title: 'Airport transfers',
    desc: 'Stress-free airport rides',
    category: 'Airport Transfers',
  },
  {
    title: 'Outstation trips',
    desc: 'Weekend plans made easy',
    category: 'Outstation Trips',
  },
  {
    title: 'Special events',
    desc: 'Arrive in style, always',
    category: 'Special Events',
  },
  {
    title: 'Hourly rentals',
    desc: 'Your car, by the hour',
    category: 'Hourly Rentals',
  },
];

const RIDER_REVIEWS = [
  {
    name: 'Ananya Deshmukh',
    role: 'VP Product • Mumbai',
    quote: 'Booked a 4:30 AM T2 airport transfer—the BYD eMAX 7 arrived 15 minutes early, spotless cabin, zero surge, and only ₹300 upfront!',
  },
  {
    name: 'Rohan Malhotra',
    role: 'Consultant • Bengaluru',
    quote: 'Used the ₹500/hr unlimited km package for back-to-back client meetings. Having a uniformed chauffeur waiting all day felt effortless.',
  },
  {
    name: 'Siddharth Sen',
    role: 'Founder • Kolkata',
    quote: 'Zero driver cancellations even during heavy monsoon rains. Tourflo LUXE has completely replaced regular app cabs for my family.',
  },
];

export default function LuxeCabsPage() {
  const bookingSectionRef = useRef(null);
  const [activeSubNav, setActiveSubNav] = useState('Airport Transfers');
  const [activeView, setActiveView] = useState(BYD_VIEWS[0]);

  // Booking Modal / Inline Drawer State
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showReferralModal, setShowReferralModal] = useState(false);

  const [tripCategory, setTripCategory] = useState('Airport Transfers');
  const [city, setCity] = useState('Mumbai');
  const [pickupPoint, setPickupPoint] = useState('');
  const [pickupDate, setPickupDate] = useState('');
  const [passengerName, setPassengerName] = useState('');
  const [passengerPhone, setPassengerPhone] = useState('');
  const [bookingConfirmed, setBookingConfirmed] = useState(false);

  // Referral Form State
  const [refCompany, setRefCompany] = useState('');
  const [refHrContact, setRefHrContact] = useState('');
  const [refYourPhone, setRefYourPhone] = useState('');
  const [referralSent, setReferralSent] = useState(false);

  const openBookingWithCategory = (cat) => {
    setTripCategory(cat);
    setBookingConfirmed(false);
    setShowBookingModal(true);
  };

  const handleCabBooking = async (e) => {
    e.preventDefault();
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
    <div className="bg-[#FAF9F6] text-[#0B1F3A]">
      {/* 1. LUXE SUB-HEADER BAR (Tourflo LUXE | Airport Transfers | Hourly Rentals | Outstation Trips | Login) */}
      <div className="bg-slate-950 text-white border-b border-white/10 mt-4">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between text-xs font-bold">
          <div className="flex items-center gap-2">
            <span className="text-base font-extrabold tracking-tight">
              tour<span className="text-amber-400">flo</span>
            </span>
            <span className="bg-amber-400/15 text-amber-300 border border-amber-400/30 px-2 py-0.5 rounded text-[10px] tracking-widest uppercase">
              LUXE
            </span>
          </div>

          <div className="hidden md:flex items-center gap-7 text-slate-300">
            {['Airport Transfers', 'Hourly Rentals', 'Outstation Trips'].map((tab) => (
              <button
                key={tab}
                onClick={() => {
                  setActiveSubNav(tab);
                  openBookingWithCategory(tab);
                }}
                className={`hover:text-amber-400 transition ${
                  activeSubNav === tab ? 'text-amber-400' : ''
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <button
            onClick={() => openBookingWithCategory('Airport Transfers')}
            className="bg-white/10 hover:bg-white/20 text-white px-4 py-1.5 rounded-full transition"
          >
            Login
          </button>
        </div>
      </div>

      {/* 2. HERO SECTION ("Book your first ride for just ₹300") */}
      <section ref={bookingSectionRef} className="bg-slate-950 text-white pt-16 pb-24 px-6 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-[32rem] h-[32rem] bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-6xl mx-auto text-center relative z-10">
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-1.5 bg-amber-400/15 text-amber-300 border border-amber-400/30 text-xs font-extrabold px-4 py-1.5 rounded-full mb-6"
          >
            <Sparkles size={14} /> Tourflo LUXE • Chauffeur-Driven EV & Luxury Fleet
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight leading-[1.08]"
          >
            Book your first ride <br />
            for just <span className="text-amber-400">₹300</span>
          </motion.h1>

          <p className="text-slate-300 text-base sm:text-xl max-w-xl mx-auto mt-5 font-medium">
            New to Luxe? Reserve now, settle the rest after your trip.
          </p>

          <div className="mt-9">
            <button
              onClick={() => openBookingWithCategory(activeSubNav)}
              className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold px-9 py-4 rounded-2xl text-base shadow-xl shadow-amber-400/20 transition-transform hover:scale-105"
            >
              Book Your Cab Now
            </button>
          </div>

          {/* 4 Hero Guarantee Badges */}
          <div className="mt-12 pt-8 border-t border-white/10 flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-xs sm:text-sm font-bold text-slate-200">
            <span>✓ 100% On-Time</span>
            <span>✓ 4.8★ Rating</span>
            <span>✓ 20,000+ Rides</span>
            <span>✓ Free cancellation</span>
          </div>
        </div>
      </section>

      {/* 3. MEET YOUR FLEET (BYD View 1 - 5 Interactive Gallery) */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-amber-600">
              All-Electric Luxury MPV
            </span>
            <h2 className="text-3xl md:text-5xl font-extrabold text-[#0B1F3A] mt-1">
              Meet Your Fleet
            </h2>
          </div>

          {/* BYD View 1 to 5 Switcher Pills */}
          <div className="flex flex-wrap gap-2">
            {BYD_VIEWS.map((v) => {
              const isSelected = activeView.id === v.id;
              return (
                <button
                  key={v.id}
                  onClick={() => setActiveView(v)}
                  className={`px-4 py-2 rounded-full text-xs font-extrabold uppercase tracking-wider transition ${
                    isSelected
                      ? 'bg-[#0B1F3A] text-amber-400 shadow-md'
                      : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {v.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active BYD Showcase Frame */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeView.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.25 }}
            className="bg-white rounded-[2.5rem] border border-slate-200/80 overflow-hidden shadow-sm grid lg:grid-cols-12"
          >
            <div className="lg:col-span-7 h-72 sm:h-96 bg-slate-900 relative overflow-hidden">
              <img
                src={activeView.image}
                alt={activeView.title}
                className="w-full h-full object-cover opacity-90"
              />
              <span className="absolute top-4 left-4 bg-slate-950/80 backdrop-blur text-amber-400 text-xs font-extrabold px-3.5 py-1.5 rounded-full uppercase">
                {activeView.label}
              </span>
            </div>

            <div className="lg:col-span-5 p-8 md:p-10 flex flex-col justify-between">
              <div>
                <span className="text-xs font-extrabold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
                  {activeView.specs}
                </span>
                <h3 className="text-2xl font-extrabold text-[#0B1F3A] mt-4">
                  {activeView.title}
                </h3>
                <p className="text-slate-600 text-sm mt-3 leading-relaxed">
                  {activeView.caption}
                </p>
              </div>

              <button
                onClick={() => openBookingWithCategory('Airport Transfers')}
                className="mt-8 w-full bg-[#0B1F3A] hover:bg-slate-800 text-white font-extrabold py-3.5 rounded-xl text-sm flex items-center justify-center gap-2 transition"
              >
                <span>Reserve BYD eMAX 7 for ₹300</span>
                <ArrowRight size={16} className="text-amber-400" />
              </button>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Included with Every Ride (6 Amenities Strip) */}
        <div className="mt-12 bg-white rounded-3xl border border-slate-200/80 p-7">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-400 mb-5">
            Included with Every Ride
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {INCLUDED_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#FAF9F6] border border-slate-200/60"
                >
                  <div className="p-2 rounded-xl bg-amber-100 text-amber-700 shrink-0">
                    <Icon size={18} />
                  </div>
                  <span className="text-xs font-extrabold text-[#0B1F3A]">{item.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. WHY RIDERS CHOOSE LUXE (4 Pillars) */}
      <section className="bg-white border-y border-slate-200/80 py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-extrabold text-[#0B1F3A] mb-12">
            Why Riders Choose Luxe
          </h2>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {WHY_LUXE.map((item, idx) => (
              <div
                key={item.title}
                className="p-7 rounded-3xl bg-[#FAF9F6] border border-slate-200/70 flex flex-col justify-between"
              >
                <span className="text-xs font-black text-amber-600">0{idx + 1}</span>
                <div className="mt-6">
                  <h3 className="text-xl font-extrabold text-[#0B1F3A]">{item.title}</h3>
                  <p className="text-sm text-slate-600 mt-2">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. WHERE CAN WE TAKE YOU? (4 Clickable Occasion Cards) */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <h2 className="text-3xl md:text-5xl font-extrabold text-[#0B1F3A] mb-10">
          Where Can We Take You?
        </h2>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {USE_CASES.map((uc) => (
            <motion.div
              key={uc.title}
              whileHover={{ y: -4 }}
              onClick={() => openBookingWithCategory(uc.category)}
              className="cursor-pointer bg-white p-7 rounded-3xl border border-slate-200/90 hover:border-amber-400 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-extrabold text-[#0B1F3A]">{uc.title}</h3>
                <span className="w-9 h-9 rounded-full bg-amber-100 text-amber-700 font-black flex items-center justify-center">
                  →
                </span>
              </div>
              <p className="text-sm text-slate-600 mt-4">{uc.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 6. WHAT RIDERS ARE SAYING + TRUSTED BY TEAMS */}
      <section className="bg-white border-y border-slate-200/80 py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-extrabold text-[#0B1F3A] mb-10">
            What Riders Are Saying
          </h2>

          <div className="grid md:grid-cols-3 gap-6">
            {RIDER_REVIEWS.map((rev) => (
              <div key={rev.name} className="p-7 rounded-3xl bg-[#FAF9F6] border border-slate-200/70 flex flex-col justify-between">
                <div>
                  <div className="flex gap-1 text-amber-400 mb-3">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={15} className="fill-amber-400" />
                    ))}
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">“{rev.quote}”</p>
                </div>
                <div className="mt-6 pt-4 border-t border-slate-200/70">
                  <p className="text-sm font-extrabold text-[#0B1F3A]">{rev.name}</p>
                  <p className="text-xs text-slate-500">{rev.role}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-14 pt-10 border-t border-slate-200 text-center">
            <p className="text-sm font-extrabold text-slate-500">
              Trusted by teams at <span className="text-[#0B1F3A]">TCS, Infosys, Deloitte & more</span>
            </p>
          </div>
        </div>
      </section>

      {/* 7. CORPORATE REFERRAL (Earn ₹10,000) + GOT QUESTIONS? */}
      <section className="max-w-6xl mx-auto px-6 py-20 space-y-12">
        <div className="bg-gradient-to-r from-slate-950 via-[#0B1F3A] to-slate-950 text-white rounded-[2.5rem] p-8 md:p-14 grid lg:grid-cols-12 gap-8 items-center shadow-2xl">
          <div className="lg:col-span-8 space-y-4">
            <span className="inline-flex items-center gap-1.5 bg-amber-400 text-slate-950 text-xs font-extrabold px-3.5 py-1 rounded-full">
              <Gift size={14} /> Corporate Referral
            </span>
            <h2 className="text-3xl md:text-5xl font-extrabold">
              Refer Your Company, Earn <span className="text-amber-400">₹10000</span>
            </h2>
            <p className="text-slate-300 text-base leading-relaxed max-w-2xl">
              Simply refer us to your HR or admin team. Once they partner with us, you'll receive a guaranteed ₹10,000 Amazon voucher or bank transfer as our way of saying thank you.
            </p>
            <button
              onClick={() => {
                setReferralSent(false);
                setShowReferralModal(true);
              }}
              className="mt-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold px-7 py-3.5 rounded-xl text-sm transition"
            >
              Participate Now
            </button>
          </div>

          <div className="lg:col-span-4 bg-white/5 border border-white/10 rounded-3xl p-6 text-center">
            <p className="text-xs uppercase font-bold text-amber-400 tracking-wider">
              Corporate employees in luxury transportation
            </p>
            <p className="text-4xl font-black mt-3">₹10,000</p>
            <p className="text-xs text-slate-400 mt-1">Amazon Voucher or Direct Bank Transfer</p>
          </div>
        </div>

        {/* Got Questions? Strip */}
        <div className="bg-white rounded-3xl border border-slate-200 p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h3 className="text-2xl font-extrabold text-[#0B1F3A]">Got Questions?</h3>
          <div className="flex flex-wrap items-center gap-3 text-xs font-extrabold">
            <Link
              to="/how-it-works"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-900"
            >
              <HelpCircle size={15} /> Read FAQs
            </Link>
            <a
              href="tel:02048556149"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-900"
            >
              <Phone size={15} /> Call Us
            </a>
            <a
              href="https://wa.me/912048556149"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-emerald-600 text-white hover:bg-emerald-700"
            >
              <MessageCircle size={15} /> WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* 8. LUXE FOOTER (Exact Links with Tourflo Branding) */}
      <footer className="bg-slate-950 text-slate-300 border-t border-slate-900">
        <div className="max-w-7xl mx-auto px-6 py-16">
          <div className="flex flex-col md:flex-row md:items-center justify-between pb-10 border-b border-slate-800 gap-4">
            <div>
              <Link to="/routes" className="text-3xl font-extrabold tracking-tight text-white">
                tour<span className="text-amber-400">flo</span>
              </Link>
              <p className="text-xs text-emerald-400 font-bold mt-1.5 flex items-center gap-1.5">
                <ShieldCheck size={15} /> ISO/IEC 27001:2022 Certified
              </p>
            </div>

            <Link
              to="/routes"
              className="bg-amber-400 text-slate-950 text-xs font-extrabold px-5 py-2.5 rounded-full self-start"
            >
              Install App
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-8 py-12 text-xs">
            {/* Services */}
            <div>
              <h4 className="text-white font-extrabold uppercase tracking-wider mb-4">Services</h4>
              <ul className="space-y-2.5 text-slate-400 font-medium">
                <li><button onClick={() => openBookingWithCategory('Airport Transfers')} className="hover:text-amber-400">Airport Transfers</button></li>
                <li><button onClick={() => openBookingWithCategory('Navi Mumbai Airport Taxi')} className="hover:text-amber-400">Navi Mumbai Airport Taxi</button></li>
                <li><button onClick={() => openBookingWithCategory('Local Trips')} className="hover:text-amber-400">Local Trips</button></li>
                <li><button onClick={() => openBookingWithCategory('Hourly Rentals')} className="hover:text-amber-400">Hourly Rentals</button></li>
                <li><button onClick={() => openBookingWithCategory('Outstation Trips')} className="hover:text-amber-400">Outstation Trips</button></li>
                <li><Link to="/rentals" className="hover:text-amber-400">Events</Link></li>
                <li><Link to="/corporate" className="hover:text-amber-400">Corporate</Link></li>
                <li><Link to="/rentals" className="hover:text-amber-400">Bus Rentals</Link></li>
                <li><Link to="/routes" className="hover:text-amber-400">Home to Office AC Bus</Link></li>
              </ul>
            </div>

            {/* Support */}
            <div>
              <h4 className="text-white font-extrabold uppercase tracking-wider mb-4">Support</h4>
              <ul className="space-y-2.5 text-slate-400 font-medium">
                <li><a href="tel:02048556149" className="hover:text-amber-400">Call Us</a></li>
                <li><a href="https://wa.me/912048556149" target="_blank" rel="noreferrer" className="hover:text-amber-400">WhatsApp</a></li>
                <li><a href="mailto:support@tourflo.in" className="hover:text-amber-400">Email</a></li>
                <li><Link to="/how-it-works" className="hover:text-amber-400">FAQs</Link></li>
              </ul>
            </div>

            {/* Company */}
            <div>
              <h4 className="text-white font-extrabold uppercase tracking-wider mb-4">Company</h4>
              <ul className="space-y-2.5 text-slate-400 font-medium">
                <li><Link to="/how-it-works" className="hover:text-amber-400">Privacy Policy</Link></li>
                <li><Link to="/how-it-works" className="hover:text-amber-400">Terms & Conditions</Link></li>
                <li><Link to="/careers" className="hover:text-amber-400">Blog</Link></li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-900 text-xs text-slate-500">
            © {new Date().getFullYear()} Tourflo LUXE Mobility. All rights reserved.
          </div>
        </div>
      </footer>

      {/* BOOK YOUR CAB NOW MODAL (₹300 First Ride Offer) */}
      {showBookingModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 rounded-3xl max-w-md w-full p-7 shadow-2xl">
            <div className="flex justify-between items-center border-b pb-3">
              <div>
                <span className="text-[10px] font-extrabold uppercase bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full">
                  First Ride Offer • ₹300 Upfront
                </span>
                <h3 className="text-lg font-extrabold mt-1">Book Tourflo LUXE Cab</h3>
              </div>
              <button onClick={() => setShowBookingModal(false)} className="p-1.5 hover:bg-slate-100 rounded-full">
                <X size={20} />
              </button>
            </div>

            {bookingConfirmed ? (
              <div className="text-center py-8 space-y-3">
                <CheckCircle2 size={46} className="text-emerald-600 mx-auto" />
                <h4 className="text-xl font-extrabold">LUXE Cab Reserved!</h4>
                <p className="text-xs text-slate-600">
                  Your <strong>{tripCategory}</strong> ({city}) is locked for ₹300. Chauffeur details sent via SMS.
                </p>
              </div>
            ) : (
              <form onSubmit={handleCabBooking} className="mt-4 space-y-3">
                <select
                  value={tripCategory}
                  onChange={(e) => setTripCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-bold bg-white"
                >
                  <option>Airport Transfers</option>
                  <option>Navi Mumbai Airport Taxi</option>
                  <option>Hourly Rentals (₹500/hr Unlimited Kms)</option>
                  <option>Outstation Trips</option>
                  <option>Special Events</option>
                </select>

                <div className="grid grid-cols-2 gap-2.5">
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold bg-white"
                  >
                    <option>Mumbai</option>
                    <option>Hyderabad</option>
                    <option>Delhi</option>
                    <option>Kolkata</option>
                  </select>
                  <input
                    type="datetime-local"
                    required
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold"
                  />
                </div>

                <input
                  type="text"
                  required
                  placeholder="Pickup Address / Terminal"
                  value={pickupPoint}
                  onChange={(e) => setPickupPoint(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Passenger Full Name"
                  value={passengerName}
                  onChange={(e) => setPassengerName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
                <input
                  type="tel"
                  required
                  placeholder="Mobile Number"
                  value={passengerPhone}
                  onChange={(e) => setPassengerPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />

                <button
                  type="submit"
                  className="w-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold py-3.5 rounded-xl text-sm transition"
                >
                  Reserve Now for ₹300
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* CORPORATE REFERRAL MODAL (Earn ₹10,000) */}
      {showReferralModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 rounded-3xl max-w-md w-full p-7 shadow-2xl">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="text-lg font-extrabold">Refer & Earn ₹10,000</h3>
              <button onClick={() => setShowReferralModal(false)} className="p-1.5 hover:bg-slate-100 rounded-full">
                <X size={20} />
              </button>
            </div>

            {referralSent ? (
              <div className="text-center py-8 space-y-2">
                <CheckCircle2 size={44} className="text-emerald-600 mx-auto" />
                <h4 className="text-xl font-extrabold">Referral Registered!</h4>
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
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="HR / Admin Name & Email/Phone"
                  value={refHrContact}
                  onChange={(e) => setRefHrContact(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
                <input
                  type="tel"
                  required
                  placeholder="Your Mobile Number (for ₹10,000 reward)"
                  value={refYourPhone}
                  onChange={(e) => setRefYourPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
                <button
                  type="submit"
                  className="w-full bg-[#0B1F3A] text-white font-extrabold py-3.5 rounded-xl text-sm"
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