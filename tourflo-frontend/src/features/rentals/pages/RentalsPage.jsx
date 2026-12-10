import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Phone,
  Bus,
  MessageCircle,
  ShieldCheck,
  Fuel,
  Receipt,
  Headphones,
  ArrowRight,
  Users,
  Calendar,
  MapPin,
  CheckCircle2,
  ChevronDown,
  Star,
} from 'lucide-react';
import apiClient from '../../../api/apiClient';
import Footer from '../../../components/layout/Footer';

const PASSENGER_TIERS = [
  { range: '1–5', label: 'Car' },
  { range: '6–13', label: '7-seater cars' },
  { range: '14–20', label: 'Tempo, mini bus' },
  { range: '21–40', label: 'Bus' },
  { range: '41–49', label: 'Large coach' },
  { range: '50+', label: '2+ buses' },
];

const PURPOSES = ['Corporate', 'Wedding', 'Family trip', 'Pilgrimage', 'Trek', 'School trip', 'Event', 'Other'];

const OCCASIONS = [
  {
    title: 'Weddings',
    desc: 'Guest shuttles and baraat buses, for the whole wedding party.',
    purposeTag: 'Wedding',
  },
  {
    title: 'Team outings and conferences',
    desc: 'Shuttles between office, hotel and venue.',
    purposeTag: 'Corporate',
  },
  {
    title: 'Corporate offsites',
    desc: 'Get the whole team to the venue together, and back again.',
    purposeTag: 'Corporate',
  },
  {
    title: 'Pilgrimages',
    desc: 'Shirdi, Tirupati and religious tours.',
    purposeTag: 'Pilgrimage',
  },
  {
    title: 'Family trips and group travel',
    desc: 'Weekend getaways and family outings, in the city or out of it.',
    purposeTag: 'Family trip',
  },
];

const EVENTS_SHOWCASE = [
  {
    name: 'Sunburn Festival',
    meta: 'Music festival · multi-day',
    desc: '100+ buses shuttled the audience across a multi-day festival, alongside crew transport.',
  },
  {
    name: 'Pro Govinda League',
    meta: 'Sports league · Mumbai · two seasons',
    desc: 'Mobility partner two years running. Buses in full league branding carried the audience to the matches.',
  },
  {
    name: 'Kargil Vijay Diwas 2026',
    meta: 'National commemoration',
    desc: 'Official mobility partner, with heritage-themed bus wraps honouring the Indian Armed Forces and transport for dignitaries.',
  },
];



const REVIEWS = [
  {
    quote: 'A class apart',
    body: 'The service is truly a class apart from other rental services I previously used, as our family travels twice a year to Shirdi. There’s no stress to take, the drivers are great and so are the buses. The team helps you in any way possible and ensures you have a great journey.',
    author: 'Harvinder kaur Neeraj',
  },
  {
    quote: 'Felt like a vacation',
    body: 'Tourflo Rentals has made renting buses effortless with their prompt team, professional drivers and also great buses. Reliability of their service also ensures that a vacation is like an actual vacation, ‘stress free’.',
    author: 'Nihar Garath',
  },
  {
    quote: 'Prompt & reliable',
    body: 'I had booked a 49 seater bus from Tourflo Rentals, and was ecstatic that it was a Volvo. Their team was prompt in making the arrangements and ensuring everything was on track. I truly appreciate the level of service provided, and would recommend it to anyone.',
    author: 'Ravaria Patel',
  },
];

const FAQS = [
  {
    q: 'What types of buses are available?',
    a: 'We offer a wide range of vehicles including Toyota Hyryder (5-seater), Toyota Innova Crysta & BYD eMAX 7 (7-seater), Urbania (15–17 seater), Tempo Travellers (13–25 seater), Bharatbenz and Eicher buses (30–40 seater), and Volvo Luxury buses (45+ seater). All vehicles are AC and well-maintained.',
  },
  {
    q: 'What is the minimum booking duration?',
    a: 'For local trips, the minimum booking is 4 hours or 40 km (whichever is higher). For outstation trips, there is no minimum duration.',
  },
  {
    q: 'Is the driver included in the price?',
    a: 'Yes, all our prices include a professional, verified driver. Fuel costs are also included.',
  },
  {
    q: 'What areas do you serve?',
    a: 'Trips that start or end in Mumbai, Hyderabad, Delhi or Kolkata, within the city or outstation. Outstation trips go across Maharashtra and on popular routes to Goa, Karnataka, Gujarat and Rajasthan.',
  },
  {
    q: 'What is your cancellation policy?',
    a: 'Cancellation terms depend on the trip and are confirmed with your quote. To cancel, call us on 020-48556149 or message us on WhatsApp.',
  },
  {
    q: 'How far in advance should I book?',
    a: 'We recommend booking at least 3–5 days in advance for the best availability. However, we can accommodate last-minute bookings subject to availability.',
  },
  {
    q: 'What payment methods do you accept?',
    a: 'Our rentals team confirms the fare and shares how to pay when they send your quote.',
  },
  {
    q: 'Do you provide GST invoices?',
    a: "Yes. Share your company's GST number with our rentals team when you confirm the booking. 5% GST is added to the fare, and the invoice carries your company details.",
  },
  {
    q: 'What happens if the bus breaks down?',
    a: 'In the rare event of a breakdown, we arrange a replacement vehicle at no extra cost. Our 24/7 support team monitors all trips.',
  },
  {
    q: 'Can I modify my booking after confirmation?',
    a: 'Yes, you can modify your booking details by contacting our support team at 020-48556149 or via WhatsApp. Changes are subject to availability.',
  },
];

export default function RentalsPage() {
  const formRef = useRef(null);

  // Booking Form State
  const [scope, setScope] = useState('Outstation'); // 'Outstation' | 'Local'
  const [tripMode, setTripMode] = useState('Return'); // 'One way' | 'Return'
  const [pickupLocation, setPickupLocation] = useState('');
  const [dropLocation, setDropLocation] = useState('');
  const [leaveDateTime, setLeaveDateTime] = useState('');
  const [passengerTier, setPassengerTier] = useState('21–40');
  const [purpose, setPurpose] = useState('Corporate');
  const [step, setStep] = useState(1); // Step 1: Trip details | Step 2: Contact info
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Fleet & FAQ Interactive State
  
// Fleet & FAQ Interactive State
const [fleetList, setFleetList] = useState([]);
const [activeFleet, setActiveFleet] = useState(null);
const [fleetLoading, setFleetLoading] = useState(true);
const [fleetError, setFleetError] = useState('');
const [openFaqIdx, setOpenFaqIdx] = useState(0);

// Load fleet vehicles from backend
useEffect(() => {
  let cancelled = false;

  const fetchFleet = async () => {
    try {
      setFleetLoading(true);
      setFleetError('');

      const response = await apiClient.get('/tours/rentals/fleet');

      const vehicles = Array.isArray(response.data)
        ? response.data
        : Array.isArray(response.data?.data)
          ? response.data.data
          : [];

      // Convert backend fields into the existing UI structure
      const formattedVehicles = vehicles.map((vehicle) => ({
        id: vehicle.slug || vehicle.id,
        name: vehicle.vehicleName,
        seats: vehicle.passengerCapacity,
        badge: vehicle.vehicleType || 'AC Vehicle',
        desc: vehicle.description || '',
        specs: Array.isArray(vehicle.features) ? vehicle.features : [],
        imageUrl: vehicle.imageUrl || '',
        startingPrice: vehicle.startingPrice ?? null,
      }));

      if (!cancelled) {
        setFleetList(formattedVehicles);
        setActiveFleet(formattedVehicles[0] || null);

        if (formattedVehicles.length === 0) {
          setFleetError('No fleet vehicles are currently available.');
        }
      }
    } catch (error) {
      console.error('Fleet loading error:', error);

      if (!cancelled) {
        setFleetError(
          'Unable to load fleet vehicles. Please try again later.'
        );
      }
    } finally {
      if (!cancelled) {
        setFleetLoading(false);
      }
    }
  };

  fetchFleet();

  return () => {
    cancelled = true;
  };
}, []);


  const scrollToFormWithPreset = (presetPurpose, presetTier) => {
    if (presetPurpose) setPurpose(presetPurpose);
    if (presetTier) setPassengerTier(presetTier);
    setStep(1);
    setSubmitted(false);
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleFinalSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiClient.post('/tours/service-request', {
        serviceType: 'RENTALS',
        customerName: contactName,
        phoneOrEmail: contactPhone,
        city: pickupLocation || 'Multi-City',
        tripScope: scope,
        tripMode: tripMode,
        pickupLocation: pickupLocation,
        dropLocation: dropLocation,
        travelDateTime: leaveDateTime,
        passengerTier: passengerTier,
        tripPurpose: purpose,
        details: `${scope} (${tripMode}) | ${pickupLocation} -> ${dropLocation} | Date: ${leaveDateTime} | Pax: ${passengerTier} | Purpose: ${purpose}`,
      });

      setSubmitted(true);
    } catch (err) {
      alert('Unable to submit request. Please try again later.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F7F7F5] text-[#0B1F3A]">
      {/* 1. HERO + STATS + INTERACTIVE RENTAL CALCULATOR */}
      <section ref={formRef} className="bg-white border-b border-slate-200/80 pt-12 pb-20">
        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-12 gap-12 items-start">
          {/* Left Editorial Column */}
          <div className="lg:col-span-6 space-y-6 pt-2">
            <span className="inline-block text-xs font-extrabold uppercase tracking-widest text-amber-700 bg-amber-100/80 px-3.5 py-1.5 rounded-full">
              Tourflo Rentals
            </span>

            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-[#0B1F3A] leading-[1.06]">
              Rent a bus, <br />
              <span className="underline decoration-amber-400 decoration-8 underline-offset-4">
                driver included.
              </span>
            </h1>

            <p className="text-slate-600 text-lg leading-relaxed max-w-xl">
              AC buses, tempo travellers and premium cabs for corporate events, team outings, weddings and more. One partner for all your ground transport.
            </p>

            {/* 4 Key Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4">
              {[
                { val: '9,000+', lbl: 'Trips completed' },
                { val: '250+', lbl: 'Corporate clients' },
                { val: '1,900+', lbl: 'Vehicles' },
                { val: '11 yrs', lbl: 'In mobility' },
              ].map((stat) => (
                <div key={stat.lbl} className="bg-[#F7F7F5] p-4 rounded-2xl border border-slate-200/70">
                  <p className="text-2xl font-black text-[#0B1F3A]">{stat.val}</p>
                  <p className="text-xs font-semibold text-slate-500 mt-0.5">{stat.lbl}</p>
                </div>
              ))}
            </div>

            {/* Direct Call & WhatsApp Bar */}
            <div className="pt-2 flex flex-wrap items-center gap-4 text-sm font-bold">
              <span className="text-xs bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1.5 rounded-full">
                ✓ Driver and fuel included
              </span>
              <span className="text-xs bg-slate-100 text-slate-700 px-3 py-1.5 rounded-full">
                ✓ GST invoice
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1 text-sm font-extrabold">
              <a href="tel:02048556149" className="inline-flex items-center gap-2 text-[#0B1F3A] hover:text-amber-600">
                <Phone size={16} className="text-amber-500" />
                <span>020-48556149</span>
              </a>
              <span className="text-slate-300">|</span>
              <a
                href="https://wa.me/912048556149"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-emerald-700 hover:text-emerald-800"
              >
                <MessageCircle size={16} />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Right Interactive Trip Configurator Card */}
          <div className="lg:col-span-6 bg-white rounded-[2rem] border border-slate-200 shadow-xl shadow-slate-200/60 p-6 sm:p-8">
            {submitted ? (
              <div className="text-center py-12 space-y-4">
                <CheckCircle2 size={52} className="text-emerald-600 mx-auto" />
                <h3 className="text-2xl font-extrabold text-[#0B1F3A]">Enquiry Submitted</h3>
                <p className="text-sm text-slate-600 max-w-sm mx-auto">
                  Your rental enquiry has been submitted successfully. Our team will contact you shortly.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setStep(1);
                    setContactName('');
                    setContactPhone('');
                  }}
                  className="bg-[#0B1F3A] text-white text-xs font-extrabold px-6 py-3 rounded-full"
                >
                  Plan Another Trip
                </button>
              </div>
            ) : step === 1 ? (
              <div className="space-y-5">
                {/* Outstation vs Local + One Way vs Return */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="inline-flex bg-[#F7F7F5] p-1 rounded-xl">
                    {[
                      { id: 'Outstation', sub: 'Out of the city' },
                      { id: 'Local', sub: 'Within the city' },
                    ].map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setScope(t.id)}
                        className={`px-4 py-2 rounded-lg text-left transition ${
                          scope === t.id ? 'bg-[#0B1F3A] text-white shadow-sm' : 'text-slate-600'
                        }`}
                      >
                        <span className="block text-xs font-extrabold">{t.id}</span>
                        <span className="block text-[10px] opacity-75">{t.sub}</span>
                      </button>
                    ))}
                  </div>

                  <div className="inline-flex bg-[#F7F7F5] p-1 rounded-xl text-xs font-bold">
                    {['One way', 'Return'].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setTripMode(m)}
                        className={`px-3.5 py-2 rounded-lg transition ${
                          tripMode === m ? 'bg-amber-400 text-slate-950 font-extrabold' : 'text-slate-600'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Pickup, Drop & Leave Date/Time */}
                <div className="grid sm:grid-cols-2 gap-3">
                  <div className="bg-[#F7F7F5] px-4 py-3 rounded-xl border border-slate-200/70">
                    <label className="text-[10px] font-extrabold uppercase text-slate-400 flex items-center gap-1">
                      <MapPin size={11} /> Pick-up City / Area
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Mumbai, Kolkata"
                      value={pickupLocation}
                      onChange={(e) => setPickupLocation(e.target.value)}
                      className="w-full mt-1 bg-transparent text-sm font-bold focus:outline-none"
                    />
                  </div>
                  <div className="bg-[#F7F7F5] px-4 py-3 rounded-xl border border-slate-200/70">
                    <label className="text-[10px] font-extrabold uppercase text-slate-400 flex items-center gap-1">
                      <MapPin size={11} /> Drop Destination
                    </label>
                    <input
                      type="text"
                      placeholder={scope === 'Local' ? 'Within City Tour' : 'e.g. Lonavala, Shirdi, Digha'}
                      value={dropLocation}
                      onChange={(e) => setDropLocation(e.target.value)}
                      className="w-full mt-1 bg-transparent text-sm font-bold focus:outline-none"
                    />
                  </div>
                </div>

                <div className="bg-[#F7F7F5] px-4 py-3 rounded-xl border border-slate-200/70">
                  <label className="text-[10px] font-extrabold uppercase text-slate-400 flex items-center gap-1">
                    <Calendar size={11} /> Leave · Date and time
                  </label>
                  <input
                    type="datetime-local"
                    value={leaveDateTime}
                    onChange={(e) => setLeaveDateTime(e.target.value)}
                    className="w-full mt-1 bg-transparent text-sm font-bold focus:outline-none"
                  />
                </div>

                {/* Passengers Grid */}
                <div>
                  <label className="text-xs font-extrabold text-slate-700 flex items-center gap-1.5 mb-2">
                    <Users size={14} className="text-amber-500" /> Passengers
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {PASSENGER_TIERS.map((tier) => {
                      const active = passengerTier === tier.range;
                      return (
                        <button
                          key={tier.range}
                          type="button"
                          onClick={() => setPassengerTier(tier.range)}
                          className={`p-2.5 rounded-xl border text-left transition ${
                            active
                              ? 'border-amber-400 bg-amber-50/70 ring-1 ring-amber-400'
                              : 'border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <span className="block text-sm font-black text-[#0B1F3A]">{tier.range}</span>
                          <span className="block text-[11px] font-semibold text-slate-500">{tier.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Purpose of Trip (Optional) */}
                <div>
                  <label className="text-xs font-extrabold text-slate-700 block mb-2">
                    Purpose of trip <span className="text-slate-400 font-medium">(optional)</span>
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {PURPOSES.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPurpose(p)}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${
                          purpose === p
                            ? 'bg-[#0B1F3A] text-white'
                            : 'bg-[#F7F7F5] text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="w-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold py-4 rounded-2xl text-sm transition flex items-center justify-center gap-2 shadow-md shadow-amber-200/50"
                >
                  <span>Continue</span>
                  <ArrowRight size={17} />
                </button>
              </div>
            ) : (
              /* Step 2: Confirm Contact Details */
              <form onSubmit={handleFinalSubmit} className="space-y-4">
                <div className="flex items-center justify-between border-b pb-3">
                  <h3 className="text-lg font-extrabold">Where should we send your quote?</h3>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="text-xs font-bold text-amber-600 underline"
                  >
                    Edit Trip
                  </button>
                </div>

                <div className="bg-amber-50/70 border border-amber-200 p-3.5 rounded-xl text-xs font-semibold text-slate-700">
                  <strong>{scope}</strong> ({tripMode}) • <strong>{passengerTier}</strong> passengers • {purpose}
                </div>

                <input
                  type="text"
                  required
                  placeholder="Your Full Name"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="w-full px-4 py-3.5 rounded-xl border border-slate-300 text-sm font-semibold"
                />
                <input
                  type="tel"
                  required
                  placeholder="WhatsApp / Mobile Number"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  className="w-full px-4 py-3.5 rounded-xl border border-slate-300 text-sm font-semibold"
                />

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-[#0B1F3A] hover:bg-slate-800 disabled:opacity-60 text-white font-extrabold py-4 rounded-2xl text-sm transition"
                >
                  {submitting ? 'Submitting Enquiry...' : 'Submit Rental Enquiry'}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* 4 Inclusion Trust Strip */}
        <div className="max-w-7xl mx-auto px-6 mt-16 pt-12 border-t border-slate-200/80 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: Fuel,
              title: 'Driver and fuel included',
              desc: 'A professional, trained driver and the fuel come with every trip.',
            },
            {
              icon: Receipt,
              title: 'Basic tolls included',
              desc: 'Paid parking and extra tolls are on top. 5% GST is added if you need a GST invoice.',
            },
            {
              icon: ShieldCheck,
              title: 'Pre-trip audited buses',
              desc: 'Every vehicle is checked and cleaned before it leaves.',
            },
            {
              icon: Headphones,
              title: 'Dedicated trip manager',
              desc: 'One person to call from pick-up to drop.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="bg-[#F7F7F5] p-6 rounded-2xl border border-slate-200/60">
                <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-[#0B1F3A] mb-4">
                  <Icon size={20} />
                </div>
                <h3 className="font-extrabold text-base text-[#0B1F3A]">{item.title}</h3>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. OCCASIONS SECTION ("One ride. Many reasons.") */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="max-w-2xl mb-12">
          <span className="text-xs font-extrabold uppercase tracking-widest text-amber-600">
            Occasions
          </span>
          <h2 className="text-3xl md:text-5xl font-extrabold text-[#0B1F3A] mt-2 tracking-tight">
            One ride. Many reasons.
          </h2>
          <p className="text-slate-600 mt-3 text-base">
            From a 7-seater for the family to a fleet of coaches for the whole company, tell us the occasion and we'll suggest the right vehicles.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {OCCASIONS.map((occ) => (
            <motion.div
              key={occ.title}
              whileHover={{ y: -4 }}
              className="bg-white p-7 rounded-3xl border border-slate-200/80 shadow-sm flex flex-col justify-between"
            >
              <div>
                <h3 className="text-xl font-extrabold text-[#0B1F3A]">{occ.title}</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{occ.desc}</p>
              </div>

              <button
                onClick={() => scrollToFormWithPreset(occ.purposeTag)}
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-extrabold text-amber-600 hover:text-amber-700"
              >
                <span>Get a quote</span>
                <ArrowRight size={15} />
              </button>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 3. EVENTS SHOWCASE SECTION ("Moving the crowd at big events.") */}
      <section className="bg-[#0B1F3A] text-white py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <span className="text-xs font-extrabold uppercase tracking-widest text-amber-400">
                Events
              </span>
              <h2 className="text-3xl md:text-5xl font-extrabold mt-2 tracking-tight">
                Moving the crowd at big events.
              </h2>
              <p className="text-slate-300 mt-3 text-base">
                Festivals, leagues and conferences: we move the audience, the crew and the guests of honour, with one trip manager running the day with your team.
              </p>
            </div>

            <button
              onClick={() => scrollToFormWithPreset('Event', '50+')}
              className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold px-6 py-3.5 rounded-xl text-sm self-start transition"
            >
              Plan your event
            </button>
          </div>

          {/* 3 Flagship Case Studies */}
          <div className="grid md:grid-cols-3 gap-6">
            {EVENTS_SHOWCASE.map((ev) => (
              <div key={ev.name} className="bg-white/5 border border-white/10 rounded-3xl p-7">
                <span className="text-[11px] font-bold text-amber-400 uppercase">{ev.meta}</span>
                <h3 className="text-xl font-extrabold mt-2">{ev.name}</h3>
                <p className="text-sm text-slate-300 mt-3 leading-relaxed">{ev.desc}</p>
              </div>
            ))}
          </div>

          {/* 4 Event Capabilities Strip */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8 pt-8 border-t border-white/10 text-xs">
            <div className="bg-white/5 p-4 rounded-2xl">
              <p className="font-extrabold text-amber-400">Audience shuttles</p>
              <p className="text-slate-300 mt-1">AC buses of 30 seats and up between parking, stations and the venue.</p>
            </div>
            <div className="bg-white/5 p-4 rounded-2xl">
              <p className="font-extrabold text-amber-400">Crew transport</p>
              <p className="text-slate-300 mt-1">Tempo Travellers and Force Urbania for production and backstage teams.</p>
            </div>
            <div className="bg-white/5 p-4 rounded-2xl">
              <p className="font-extrabold text-amber-400">Artist and VIP cars</p>
              <p className="text-slate-300 mt-1">Innova Crysta and BYD eMAX 7, with a chauffeur.</p>
            </div>
            <div className="bg-white/5 p-4 rounded-2xl">
              <p className="font-extrabold text-amber-400">Your brand on the bus</p>
              <p className="text-slate-300 mt-1">Full-body wraps in your event's design.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. THE FLEET INTERACTIVE EXPLORER ("From 5 seats to a convoy.") */}
      
{/* 4. THE FLEET INTERACTIVE EXPLORER */}
<section className="max-w-7xl mx-auto px-6 py-20">
  <div className="max-w-2xl mb-10">
    <span className="text-xs font-extrabold uppercase tracking-widest text-amber-600">
      The fleet
    </span>

    <h2 className="text-3xl md:text-5xl font-extrabold text-[#0B1F3A] mt-2 tracking-tight">
      From 5 seats to a convoy.
    </h2>

    <p className="text-slate-600 mt-2 text-base">
      Every vehicle is air-conditioned and comes with a driver.
    </p>
  </div>

  {fleetLoading ? (
    <div className="bg-white rounded-3xl p-10 text-center border border-slate-200">
      <p className="text-sm font-bold text-slate-500">
        Loading available vehicles...
      </p>
    </div>
  ) : fleetList.length === 0 ? (
    <div className="bg-white rounded-3xl p-10 text-center border border-slate-200">
      <p className="text-sm font-bold text-slate-600">
        {fleetError || 'No vehicles available right now.'}
      </p>
    </div>
  ) : (
    <div className="grid lg:grid-cols-12 gap-8 items-start">

      {/* Left Vehicle Selector List */}
      <div className="lg:col-span-5 space-y-2.5">
        {fleetList.map((vehicle) => {
          const isSelected = activeFleet?.id === vehicle.id;

          return (
            <button
              key={vehicle.id}
              type="button"
              onClick={() => setActiveFleet(vehicle)}
              className={`w-full text-left px-5 py-4 rounded-2xl border transition flex items-center justify-between gap-3 ${
                isSelected
                  ? 'bg-[#0B1F3A] text-white border-[#0B1F3A] shadow-lg'
                  : 'bg-white text-slate-800 border-slate-200 hover:border-amber-400'
              }`}
            >
              <span className="font-extrabold text-sm">
                {vehicle.name}
              </span>

              <span
                className={`text-xs font-bold px-3 py-1 rounded-full whitespace-nowrap ${
                  isSelected
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {vehicle.seats} seats
              </span>
            </button>
          );
        })}
      </div>

      {/* Right Selected Vehicle Showcase Card */}
      <div className="lg:col-span-7">
        {activeFleet && (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeFleet.id}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.2 }}
              className="bg-white rounded-[2rem] border border-slate-200 p-8 md:p-10 shadow-sm"
            >

{/* Selected Vehicle Image */}
<div className="w-full h-56 md:h-72 mb-7 overflow-hidden rounded-2xl bg-slate-100">
  {activeFleet.imageUrl ? (
    <img
      src={activeFleet.imageUrl}
      alt={activeFleet.name}
      className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
      onError={(e) => {
        e.currentTarget.style.display = "none";
      }}
    />
  ) : (
    <div className="w-full h-full flex flex-col items-center justify-center text-slate-400">
      <Bus size={42} />
      <span className="text-sm mt-3">Vehicle image not available</span>
    </div>
  )}
</div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <span className="text-xs font-extrabold uppercase bg-amber-100 text-amber-800 px-3.5 py-1.5 rounded-full">
                  {activeFleet.badge}
                </span>

                <div className="text-right">
                  <span className="text-4xl font-black text-[#0B1F3A]">
                    {activeFleet.seats}
                  </span>
                  <span className="text-xs font-bold text-slate-400 block">
                    seats
                  </span>
                </div>
              </div>

              <h3 className="text-3xl font-extrabold text-[#0B1F3A] mt-4">
                {activeFleet.name}
              </h3>

              <p className="text-slate-600 mt-3 leading-relaxed text-base">
                {activeFleet.desc}
              </p>

              {activeFleet.specs.length > 0 && (
                <div className="grid sm:grid-cols-2 gap-3 mt-6 pt-6 border-t border-slate-100">
                  {activeFleet.specs.map((spec) => (
                    <div
                      key={spec}
                      className="flex items-center gap-2 text-xs font-bold text-slate-700"
                    >
                      <CheckCircle2
                        size={15}
                        className="text-emerald-600 shrink-0"
                      />
                      <span>{spec}</span>
                    </div>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={() => scrollToFormWithPreset()}
                className="mt-8 inline-flex items-center gap-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold px-6 py-3.5 rounded-xl text-sm transition"
              >
                <span>Get a quote</span>
                <ArrowRight size={16} />
              </button>
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  )}
</section>


      {/* 5. WHY CHOOSE TOURFLO + HOW IT WORKS (01 - 04) */}
      <section className="bg-white border-y border-slate-200/80 py-20 px-6">
        <div className="max-w-7xl mx-auto">
          {/* Why Choose Tourflo */}
          <div className="max-w-2xl mb-12">
            <span className="text-xs font-extrabold uppercase tracking-widest text-amber-600">
              Why Tourflo
            </span>
            <h2 className="text-3xl md:text-5xl font-extrabold text-[#0B1F3A] mt-2">
              Why choose Tourflo?
            </h2>
            <p className="text-slate-600 mt-3">
              The standards behind Tourflo's office commute, running since 2015, applied to your group's trip.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 pb-20 border-b border-slate-200">
            {[
              {
                num: '01',
                title: 'Clean, sanitised buses',
                desc: 'Our fleet undergoes a thorough cleaning & disinfection process before every trip to ensure the highest standards of hygiene.',
              },
              {
                num: '02',
                title: 'Safe, experienced drivers',
                desc: 'Our verified drivers are trained in the highest safety driving standards, and have years of experience making local and outstation trips.',
              },
              {
                num: '03',
                title: 'High reliability',
                desc: 'Our buses are comfortable, well-maintained and always on time so that your trip is hassle-free.',
              },
              {
                num: '04',
                title: 'Dedicated support',
                desc: 'From the time you book your trip till your return, your Tourflo trip manager will be a call away to assist you.',
              },
            ].map((w) => (
              <div key={w.num} className="bg-[#F7F7F5] p-6 rounded-3xl">
                <span className="text-xs font-black text-amber-600">{w.num}</span>
                <h3 className="text-lg font-extrabold text-[#0B1F3A] mt-2">{w.title}</h3>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">{w.desc}</p>
              </div>
            ))}
          </div>

          {/* How It Works: From request to road */}
          <div className="pt-20">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-widest text-amber-600">
                  How it works
                </span>
                <h2 className="text-3xl md:text-5xl font-extrabold text-[#0B1F3A] mt-2">
                  From request to road.
                </h2>
              </div>
              <button
                onClick={() => scrollToFormWithPreset()}
                className="bg-[#0B1F3A] text-white text-xs font-extrabold px-6 py-3.5 rounded-xl self-start"
              >
                Plan your trip
              </button>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  step: '01',
                  title: 'Tell us about your trip',
                  desc: 'Pick-up, drop, date and group size, on the form above.',
                },
                {
                  step: '02',
                  title: 'Instant confirmation',
                  desc: 'Your enquiry is logged immediately with our dispatch desk. Need edits? Call or WhatsApp anytime.',
                },
                {
                  step: '03',
                  title: 'Hear from our rentals team',
                  desc: 'They call with the vehicles that fit your group and the fare, and confirm the booking.',
                },
                {
                  step: '04',
                  title: 'Travel with a trip manager',
                  desc: 'One person to call from pick-up to drop.',
                },
              ].map((s) => (
                <div key={s.step} className="border border-slate-200 rounded-3xl p-6">
                  <span className="inline-block bg-amber-400 text-slate-950 text-xs font-black px-3 py-1 rounded-full">
                    {s.step}
                  </span>
                  <h3 className="text-lg font-extrabold text-[#0B1F3A] mt-4">{s.title}</h3>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. REVIEWS ("In their words.") + TEAMS THAT TRAVEL WITH US */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="mb-12">
          <span className="text-xs font-extrabold uppercase tracking-widest text-amber-600">
            Reviews
          </span>
          <h2 className="text-3xl md:text-5xl font-extrabold text-[#0B1F3A] mt-2">
            In their words.
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {REVIEWS.map((r) => (
            <div key={r.author} className="bg-white p-7 rounded-3xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex gap-1 text-amber-400 mb-3">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={15} className="fill-amber-400" />
                  ))}
                </div>
                <h3 className="text-lg font-extrabold text-[#0B1F3A]">“{r.quote}”</h3>
                <p className="text-sm text-slate-600 mt-3 leading-relaxed">{r.body}</p>
              </div>
              <p className="text-xs font-extrabold text-[#0B1F3A] mt-6 pt-4 border-t border-slate-100">
                — {r.author}
              </p>
            </div>
          ))}
        </div>

        {/* Teams that travel with us */}
        <div className="mt-16 pt-12 border-t border-slate-200 text-center">
          <p className="text-xs font-extrabold uppercase tracking-widest text-slate-400 mb-6">
            Teams that travel with us
          </p>
          <div className="flex flex-wrap justify-center gap-4 sm:gap-8 text-sm font-black text-slate-400">
            {['TATA CONSULTANCY', 'DELOITTE', 'INFOSYS', 'KPMG', 'RELIANCE', 'HDFC BANK'].map((brand) => (
              <span key={brand} className="px-5 py-2.5 bg-white rounded-xl border border-slate-200/70">
                {brand}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 7. FAQS ACCORDION SECTION */}
      <section className="max-w-4xl mx-auto px-6 pb-20">
        <div className="text-center mb-10">
          <span className="text-xs font-extrabold uppercase tracking-widest text-amber-600">
            FAQs
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold text-[#0B1F3A] mt-2">
            Questions, answered.
          </h2>
          <p className="text-sm text-slate-600 mt-2">
            Something else? Call us on{' '}
            <a href="tel:02048556149" className="font-extrabold text-[#0B1F3A] underline">
              020 4855 6149
            </a>
            .
          </p>
        </div>

        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div
                key={item.q}
                className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden"
              >
                <button
                  onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 font-extrabold text-sm md:text-base text-[#0B1F3A]"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    size={18}
                    className={`shrink-0 transition-transform ${isOpen ? 'rotate-180 text-amber-500' : 'text-slate-400'}`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 8. BOTTOM CTA BANNER ("Your next journey starts here.") */}
      <section className="max-w-7xl mx-auto px-6 pb-20">
        <div className="bg-[#0B1F3A] text-white rounded-[2.5rem] p-10 md:p-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-xl">
            <h2 className="text-3xl md:text-5xl font-extrabold">
              Your next journey starts here.
            </h2>
            <p className="text-slate-300 mt-3 text-base">
              Tell us where and when. Our rentals team will call you with the right vehicle and fare.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <button
              onClick={() => scrollToFormWithPreset()}
              className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold px-7 py-4 rounded-2xl text-sm transition"
            >
              Plan your trip
            </button>
            <div className="text-xs space-y-1">
              <a href="tel:02048556149" className="block font-extrabold text-white hover:text-amber-400">
                Call 020 4855 6149
              </a>
              <a
                href="https://wa.me/912048556149"
                target="_blank"
                rel="noreferrer"
                className="block font-bold text-emerald-400 hover:underline"
              >
                Or message us on WhatsApp →
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 9. FULL TOURFLO FOOTER */}
      <Footer />
    </div>
  );
}