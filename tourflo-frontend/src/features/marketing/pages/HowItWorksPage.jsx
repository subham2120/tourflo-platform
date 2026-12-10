import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Armchair,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Navigation,
  Clock,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  ChevronDown,
  Smartphone,
  Bus,
  PhoneCall,
  AlertCircle,
} from 'lucide-react';
import Footer from '../../../components/layout/Footer';

const WORKFLOW_TABS = {
  Booking: {
    badge: '60-Second Booking',
    headline: 'From your doorstep to your office desk, reserved in 3 taps.',
    phoneHeader: 'Step 1–3 · Book AC Ride',
    phoneTitle: 'Borivali West → BKC',
    phoneMeta: '08:15 AM · Volvo 9600 AC · Seat 3A',
    phoneStatus: 'Seat 3A Locked • QR Pass Ready',
    steps: [
      {
        num: '01',
        title: 'Enter home & office stops',
        desc: 'Pick your nearest residential pickup point and office drop hub across Mumbai, Hyderabad, Delhi NCR, or Kolkata.',
      },
      {
        num: '02',
        title: 'Choose your time slot & exact seat',
        desc: 'View live AC buses running every 15–20 mins, pick Window or Aisle on the seat map, and lock it in 60 seconds.',
      },
      {
        num: '03',
        title: 'Board with your digital QR pass',
        desc: 'No paper tickets or cash. Walk up to your stop 3 minutes before arrival and scan your Tourflo pass.',
      },
    ],
  },
  'Modify Ride': {
    badge: 'Zero-Stress Flexibility',
    headline: 'Meeting ran late? Shift your bus or cancel in one tap.',
    phoneHeader: 'Manage Active Ticket',
    phoneTitle: 'Reschedule or Cancel',
    phoneMeta: '08:15 AM → Shifted to 09:00 AM',
    phoneStatus: 'Free Reschedule Applied • ₹0 Fee',
    steps: [
      {
        num: '01',
        title: 'Free reschedule up to 5 mins post-pickup',
        desc: 'Running behind schedule? Switch to any earlier or later bus on the same route at zero extra charge.',
      },
      {
        num: '02',
        title: 'Instant anytime cancellation',
        desc: 'Plans changed completely? Cancel directly from Book Now or My Tickets and release your seat immediately.',
      },
      {
        num: '03',
        title: 'Auto-credit to Tourflo Wallet',
        desc: 'Refunds reflect instantly in your Tourflo Cash balance so your next morning ride is ready to book.',
      },
    ],
  },
  Packs: {
    badge: 'Save Up To 35%',
    headline: 'Daily commuter or hybrid 3-day schedule? Pick your pass.',
    phoneHeader: 'Tourflo Passes & Packs',
    phoneTitle: 'FLEXI PASS • 12 Rides',
    phoneMeta: 'Valid 30 Days · ₹129/ride',
    phoneStatus: 'Active Pass • 11 Rides Remaining',
    steps: [
      {
        num: '01',
        title: 'Single Ride (Pay-as-you-go)',
        desc: 'Try Tourflo with zero commitment and get up to ₹200 Tourflo Cash on your first signup.',
      },
      {
        num: '02',
        title: 'Flexi Pass for hybrid workweeks',
        desc: 'Built for 3-days-a-week office schedules. Book any day or timing with full refund on cancellation.',
      },
      {
        num: '03',
        title: '15-Ride & Unlimited Value Packs',
        desc: 'Lock the lowest per-ride fares starting at ₹99/ride for everyday commuters.',
      },
    ],
  },
  'Tracking & Support': {
    badge: 'Live GPS & 24/7 Control Room',
    headline: 'Know the exact ETA of your bus down to the minute.',
    phoneHeader: 'Live Trip Telemetry',
    phoneTitle: 'Coach MH-01-TF-409',
    phoneMeta: '2 mins away from pickup stop',
    phoneStatus: 'Captain: Rajesh K. • ADAS & CCTV Active',
    steps: [
      {
        num: '01',
        title: 'Live GPS map & captain details',
        desc: 'Track your AC coach live on the map with captain name, vehicle number, and real-time arrival countdown.',
      },
      {
        num: '02',
        title: 'AI-monitored 3-way safety stack',
        desc: 'Every bus features background-verified drivers, reserved women seating, cabin CCTV, and SOS alerts.',
      },
      {
        num: '03',
        title: '60-second human control-room support',
        desc: 'Need help during a trip? Reach our live ops desk via WhatsApp or call 020-48556149.',
      },
    ],
  },
};

const POLICY_CARDS = [
  {
    type: 'Reschedule Policy',
    highlight: '100% Free Rescheduling',
    window: 'Up to 5 minutes after scheduled pickup time',
    points: [
      'Move your seat to an earlier or later slot on the same corridor with ₹0 penalty.',
      'Seat availability updates in real time across all morning & evening departures.',
      'Ideal when client calls or sprint standups run overtime.',
    ],
  },
  {
    type: 'Cancellation Policy',
    highlight: 'Instant Self-Serve Cancellation',
    window: 'Cancel anytime before departure',
    points: [
      'One-click cancellation directly from the Book Now console or My Tickets drawer.',
      'Your seat is immediately released back to the live coach map for fellow commuters.',
      'Pass rides are credited straight back to your active balance.',
    ],
  },
];

const FAQS = [
  {
    q: 'How early should I reach my Tourflo pickup point?',
    a: 'We recommend reaching your designated boarding point 3 to 5 minutes before the scheduled arrival time. You can track the live bus location on the app so you never wait unnecessarily.',
  },
  {
    q: 'What if I miss my booked morning bus?',
    a: 'No stress! You can reschedule your ride free of cost up to 5 minutes after your scheduled pickup time to the next available bus on the same route.',
  },
  {
    q: 'Are seats guaranteed on every Tourflo bus?',
    a: 'Yes, 100%. Tourflo is strictly a reserved-seat AC service—there is no standing travel. The exact seat number (e.g. 3A) you select while booking is yours for the entire trip.',
  },
  {
    q: 'How is Tourflo safer than regular transport?',
    a: 'Every captain is police-verified and trained in defensive driving. All coaches are ISO 27001:2022 compliant, equipped with live GPS, cabin CCTV, ADAS collision alerts, and reserved seating for women.',
  },
];

export default function HowItWorksPage() {
  const [activeTab, setActiveTab] = useState('Booking');
  const [openFaq, setOpenFaq] = useState(0);

  const currentFlow = WORKFLOW_TABS[activeTab];

  return (
    <div className="bg-[#F8F8F6] text-[#0B1F3A] min-h-screen">
      {/* 1. HERO SECTION */}
      <section className="bg-[#0B1F3A] text-white pt-16 pb-24 px-6 relative overflow-hidden">
        <div className="absolute -right-24 -top-24 w-[34rem] h-[34rem] bg-amber-400/15 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-6xl mx-auto text-center relative z-10">
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-1.5 bg-amber-400 text-slate-950 text-xs font-extrabold uppercase tracking-wider px-4 py-1.5 rounded-full mb-6"
          >
            <Sparkles size={14} /> How Tourflo Works
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight leading-[1.06] max-w-4xl mx-auto"
          >
            Your daily office commute,{' '}
            <span className="text-amber-400">upgraded to first class.</span>
          </motion.h1>

          <p className="text-slate-300 text-lg md:text-xl max-w-2xl mx-auto mt-6 leading-relaxed">
            Guaranteed AC recliner seats, live GPS bus tracking, and 60-second booking across Mumbai, Hyderabad, Delhi NCR, and Kolkata.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/book"
              className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold px-8 py-4 rounded-2xl text-sm shadow-xl shadow-amber-400/20 transition inline-flex items-center gap-2"
            >
              <span>Book Your First Ride</span>
              <ArrowRight size={17} />
            </Link>
            <Link
              to="/routes"
              className="bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold px-7 py-4 rounded-2xl text-sm transition"
            >
              Explore Available Routes
            </Link>
          </div>
        </div>
      </section>

      {/* 2. INTERACTIVE 4-TAB WORKFLOW + LIVE APP SIMULATOR */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        {/* Category Switcher Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 mb-12">
          {Object.keys(WORKFLOW_TABS).map((tab) => {
            const isSelected = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-3 rounded-full text-xs sm:text-sm font-extrabold transition ${
                  isSelected
                    ? 'bg-[#0B1F3A] text-amber-400 shadow-lg'
                    : 'bg-white text-slate-700 border border-slate-200 hover:border-amber-400'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* Active Flow Grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.25 }}
            className="grid lg:grid-cols-12 gap-10 items-center"
          >
            {/* Left 3 Steps */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <span className="inline-block bg-amber-100 text-amber-800 text-xs font-extrabold px-3.5 py-1 rounded-full">
                  {currentFlow.badge}
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B1F3A] mt-3 leading-tight">
                  {currentFlow.headline}
                </h2>
              </div>

              <div className="space-y-4">
                {currentFlow.steps.map((s) => (
                  <div
                    key={s.num}
                    className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm flex items-start gap-4"
                  >
                    <span className="w-10 h-10 rounded-2xl bg-[#0B1F3A] text-amber-400 font-black text-xs flex items-center justify-center shrink-0">
                      {s.num}
                    </span>
                    <div>
                      <h3 className="text-lg font-extrabold text-[#0B1F3A]">{s.title}</h3>
                      <p className="text-sm text-slate-600 mt-1 leading-relaxed">{s.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Interactive Live Phone Preview */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="w-full max-w-[350px] bg-[#0B1F3A] rounded-[2.75rem] p-3.5 shadow-2xl border-4 border-slate-800">
                <div className="bg-white rounded-[2.2rem] overflow-hidden">
                  {/* Status Bar */}
                  <div className="px-6 pt-3 pb-2 flex items-center justify-between text-[11px] font-bold text-slate-800">
                    <span>9:30</span>
                    <div className="w-20 h-5 bg-slate-950 rounded-full" />
                    <span>5G 100%</span>
                  </div>

                  {/* Screen Header */}
                  <div className="px-5 py-3 bg-[#F8F8F6] border-b border-slate-200/70 flex items-center justify-between">
                    <span className="text-xs font-extrabold text-[#0B1F3A]">
                      {currentFlow.phoneHeader}
                    </span>
                    <Smartphone size={15} className="text-amber-500" />
                  </div>

                  {/* Screen Body */}
                  <div className="p-5 space-y-4">
                    <div className="p-4 rounded-2xl bg-[#0B1F3A] text-white space-y-2">
                      <span className="text-[10px] font-extrabold uppercase text-amber-400 tracking-wider">
                        Tourflo Live Pass
                      </span>
                      <h4 className="text-lg font-extrabold">{currentFlow.phoneTitle}</h4>
                      <p className="text-xs text-slate-300">{currentFlow.phoneMeta}</p>

                      <div className="pt-3 mt-3 border-t border-white/10 flex items-center justify-between">
                        <span className="text-[11px] font-bold text-emerald-400">
                          ✓ {currentFlow.phoneStatus}
                        </span>
                        <QrCode size={28} className="text-amber-400 shrink-0" />
                      </div>
                    </div>

                    <div className="bg-[#F8F8F6] p-4 rounded-2xl border border-slate-200/80 space-y-2.5 text-xs">
                      <div className="flex items-center justify-between font-bold">
                        <span className="text-slate-500">AC Coach Comfort</span>
                        <span className="text-[#0B1F3A]">Volvo / Mercedes</span>
                      </div>
                      <div className="flex items-center justify-between font-bold">
                        <span className="text-slate-500">Reschedule Fee</span>
                        <span className="text-emerald-700">₹0 (Free)</span>
                      </div>
                      <div className="flex items-center justify-between font-bold">
                        <span className="text-slate-500">Support SLA</span>
                        <span className="text-[#0B1F3A]">Under 60 Seconds</span>
                      </div>
                    </div>

                    <Link
                      to="/book"
                      className="block w-full text-center bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold py-3.5 rounded-xl text-xs transition"
                    >
                      Try Live Seat Booking →
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </section>

      {/* 3. RESCHEDULE & CANCELLATION POLICIES */}
      <section className="bg-white border-y border-slate-200/80 py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="max-w-2xl mb-12">
            <span className="text-xs font-extrabold uppercase tracking-widest text-amber-600">
              Commuter-First Policies
            </span>
            <h2 className="text-3xl md:text-5xl font-extrabold text-[#0B1F3A] mt-2">
              Plans change. Your ticket adapts.
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-7">
            {POLICY_CARDS.map((card) => (
              <div
                key={card.type}
                className="p-8 rounded-[2rem] bg-[#F8F8F6] border border-slate-200/80 flex flex-col justify-between"
              >
                <div>
                  <span className="text-xs font-extrabold uppercase text-amber-700 bg-amber-100 px-3 py-1 rounded-full">
                    {card.type}
                  </span>
                  <h3 className="text-2xl font-extrabold text-[#0B1F3A] mt-4">
                    {card.highlight}
                  </h3>
                  <p className="text-xs font-bold text-emerald-700 mt-1 flex items-center gap-1.5">
                    <Clock size={14} /> {card.window}
                  </p>

                  <ul className="mt-5 space-y-2.5">
                    {card.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2 text-sm text-slate-600 font-medium">
                        <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. SAFETY & RELIABILITY GUARANTEES */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: ShieldCheck,
              title: 'ISO 27001:2022 Certified',
              desc: 'Enterprise-grade safety, verified captains & reserved seating for women.',
            },
            {
              icon: Navigation,
              title: 'Live GPS Tracking',
              desc: 'Track your bus on the map and share live trip status with family.',
            },
            {
              icon: Bus,
              title: '99.99% Fleet Uptime',
              desc: '2% standby bus buffer in every cluster ensures zero stranded commuters.',
            },
            {
              icon: PhoneCall,
              title: '60-Sec Human Support',
              desc: 'Real operations specialists on call & WhatsApp during every shift.',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="bg-white p-6 rounded-3xl border border-slate-200/80">
                <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mb-4">
                  <Icon size={22} />
                </div>
                <h3 className="text-lg font-extrabold text-[#0B1F3A]">{item.title}</h3>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. FAQS ACCORDION */}
      <section className="max-w-4xl mx-auto px-6 pb-20">
        <div className="text-center mb-10">
          <span className="text-xs font-extrabold uppercase tracking-widest text-amber-600">
            FAQs
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold text-[#0B1F3A] mt-2">
            Common questions, answered.
          </h2>
        </div>

        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={item.q}
                className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 font-extrabold text-sm md:text-base text-[#0B1F3A]"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    size={18}
                    className={`shrink-0 transition-transform ${
                      isOpen ? 'rotate-180 text-amber-500' : 'text-slate-400'
                    }`}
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

      {/* 6. READY TO RIDE CTA */}
      <section className="max-w-6xl mx-auto px-6 pb-20">
        <div className="bg-[#0B1F3A] text-white rounded-[2.5rem] p-10 md:p-14 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="text-3xl md:text-5xl font-extrabold">Ready to ride?</h2>
            <p className="text-slate-300 mt-2 text-base">
              Pick your route and lock your AC window seat in 60 seconds.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/book"
              className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold px-7 py-4 rounded-2xl text-sm transition"
            >
              Book Now
            </Link>
            <Link
              to="/routes"
              className="bg-white/10 hover:bg-white/15 text-white font-bold px-7 py-4 rounded-2xl text-sm transition"
            >
              View Routes
            </Link>
          </div>
        </div>
      </section>

      {/* 7. FOOTER */}
      <Footer />
    </div>
  );
}