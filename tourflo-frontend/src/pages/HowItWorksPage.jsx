import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Search,
  Bus,
  RefreshCw,
  XCircle,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Clock,
  Headphones,
  Package,
  QrCode,
  MapPin,
} from 'lucide-react';
import Footer from '../components/Footer';

const GUIDE_TABS = [
  {
    id: 'booking',
    label: 'Booking',
    eyebrow: 'Step by step',
    heading: 'How to book a ride',
    subheading: '2 steps. Under a minute.',
    steps: [
      {
        num: '01',
        title: 'Search for your route',
        desc: 'Enter your pickup and drop location across any active city hub.',
        icon: Search,
      },
      {
        num: '02',
        title: 'Select your bus',
        desc: 'Pick your departure slot, reclining seat, and see stop details.',
        icon: Bus,
      },
    ],
    pass: {
      badge: 'CONFIRMED IN 42 SEC',
      title: 'Ride booked!',
      subtitle: "Confirmed. You're all set.",
      route: 'Esplanade Hub → Salt Lake Sector V',
      seat: '2A • Window Recliner',
      time: '08:30 AM • Volvo 9600 AC',
    },
  },
  {
    id: 'modify',
    label: 'Modify Ride',
    eyebrow: 'Zero-stress flexibility',
    heading: 'Reschedule or change stops',
    subheading: 'Change time or stops, up to 5 mins after pickup time.',
    steps: [
      {
        num: '01',
        title: 'Open My Tickets',
        desc: 'Tap your active Tourflo boarding pass from the top bar.',
        icon: Clock,
      },
      {
        num: '02',
        title: 'Pick new slot or boarding stop',
        desc: 'Switch to an earlier or later AC bus with zero extra fee.',
        icon: RefreshCw,
      },
    ],
    pass: {
      badge: 'FREE RESCHEDULE',
      title: 'Ride updated!',
      subtitle: 'New slot locked with zero charges.',
      route: 'New Town Axis Mall → Sector V',
      seat: '3D • Window Recliner',
      time: '09:15 AM • Updated Slot',
    },
  },
  {
    id: 'packs',
    label: 'Packs',
    eyebrow: 'Smart commuter savings',
    heading: 'Save up to 35% with Ride Packs',
    subheading: 'One pass, multiple rides, instant 1-tap checkout.',
    steps: [
      {
        num: '01',
        title: 'Choose Weekly or Monthly Pack',
        desc: 'Pick a 10-ride or 40-ride pack tailored to your commute.',
        icon: Package,
      },
      {
        num: '02',
        title: 'Book seats in 10 seconds',
        desc: 'Ride credits auto-apply at checkout with priority seat lock.',
        icon: Sparkles,
      },
    ],
    pass: {
      badge: 'MONTHLY PRO PASS',
      title: 'Pack activated!',
      subtitle: '38 of 40 AC rides remaining.',
      route: 'All City AC Express Routes',
      seat: 'Priority Window Access',
      time: 'Valid for 45 Days',
    },
  },
  {
    id: 'tracking',
    label: 'Tracking & Support',
    eyebrow: 'Real-time peace of mind',
    heading: 'Live GPS & 24/7 Support',
    subheading: 'Step out only when your AC bus is 2 minutes away.',
    steps: [
      {
        num: '01',
        title: 'Track live bus location',
        desc: 'See exact ETA and walking directions to your boarding point.',
        icon: MapPin,
      },
      {
        num: '02',
        title: 'Instant Captain & Chat Help',
        desc: 'Call your verified Tourflo captain or get live support anytime.',
        icon: Headphones,
      },
    ],
    pass: {
      badge: 'LIVE GPS ACTIVE',
      title: 'Bus arriving in 2 mins',
      subtitle: 'Captain Rajesh Sharma (4.9★)',
      route: 'Approaching Boarding Stop #2',
      seat: 'Coach: WB-04-AC-9921',
      time: 'On-Time • Wi-Fi Active',
    },
  },
];

export default function HowItWorksPage() {
  const [activeTab, setActiveTab] = useState(GUIDE_TABS[0]);

  return (
    <div className="bg-[#FAFAFC] text-slate-900 overflow-hidden">
      {/* 1. HERO SECTION WITH DOT GRID & AMBIENT GLOW */}
      <section className="relative bg-dot-pattern border-b border-slate-200/60 pt-16 pb-20">
        <div className="absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-amber-100/40 via-white/60 to-transparent pointer-events-none" />

        <div className="relative max-w-5xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 bg-white shadow-sm border border-amber-200/80 text-slate-900 text-xs font-extrabold px-4 py-2 rounded-full mb-7"
          >
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
            <span className="text-amber-700">Up to ₹200 Tourflo Cash on signup</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="text-5xl md:text-7xl font-extrabold tracking-tight text-slate-950 leading-[1.06]"
          >
            Your commute, <br />
            <span className="relative inline-block">
              <span className="relative z-10">simplified</span>
              <span className="absolute bottom-2 left-0 w-full h-4 bg-amber-300/80 -z-0 rounded-sm" />
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.35 }}
            className="text-lg md:text-xl text-slate-600 max-w-xl mx-auto mt-6 leading-relaxed font-medium"
          >
            Book a seat on a premium AC bus in under 60 seconds.
            <span className="block text-slate-900 font-semibold mt-1">
              Reschedule or cancel anytime.
            </span>
          </motion.p>

          {/* Animated Sliding Pill Tabs */}
          <div className="mt-10 inline-flex flex-wrap justify-center gap-1.5 bg-white p-1.5 rounded-full shadow-md shadow-slate-200/60 border border-slate-200/80">
            {GUIDE_TABS.map((tab) => {
              const isSelected = activeTab.id === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab)}
                  className={`relative px-5 py-2.5 rounded-full text-xs md:text-sm font-bold transition-colors ${
                    isSelected ? 'text-white' : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="activeGuidePill"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 bg-[#0B1F3A] rounded-full -z-0"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. STEP BY STEP + DIGITAL BOARDING PASS PREVIEW */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.25 }}
          >
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-widest text-amber-600 bg-amber-100/80 px-3 py-1 rounded-full">
                  {activeTab.eyebrow}
                </span>
                <h2 className="text-3xl md:text-5xl font-extrabold text-slate-950 mt-3 tracking-tight">
                  {activeTab.heading}
                </h2>
              </div>
              <p className="text-base font-bold text-slate-500">{activeTab.subheading}</p>
            </div>

            <div className="grid lg:grid-cols-12 gap-6 items-stretch">
              {/* Steps 1 & 2 */}
              <div className="lg:col-span-7 grid sm:grid-cols-2 gap-6">
                {activeTab.steps.map((step, index) => {
                  const Icon = step.icon;
                  return (
                    <motion.div
                      key={step.num}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      whileHover={{ y: -5 }}
                      className="bg-white rounded-[2rem] p-8 border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-amber-300 transition-all flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-8">
                          <span className="text-3xl font-black text-amber-400">{step.num}</span>
                          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-800 flex items-center justify-center">
                            <Icon size={22} />
                          </div>
                        </div>
                        <h3 className="text-xl font-extrabold text-slate-950 leading-snug">
                          {step.title}
                        </h3>
                        <p className="text-sm text-slate-600 mt-3 leading-relaxed">{step.desc}</p>
                      </div>

                      <div className="mt-8 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-slate-400">
                        <span>Tourflo Express</span>
                        <span>~15 sec</span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Step 3: Realistic Digital Ticket / Boarding Pass Card */}
              <motion.div
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.15 }}
                className="lg:col-span-5 bg-[#0B1F3A] text-white rounded-[2rem] p-8 shadow-2xl relative overflow-hidden flex flex-col justify-between"
              >
                <div className="absolute -right-12 -top-12 w-44 h-44 bg-amber-400/20 rounded-full blur-2xl" />

                <div>
                  <div className="flex items-center justify-between">
                    <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[11px] font-extrabold px-3 py-1 rounded-full">
                      {activeTab.pass.badge}
                    </span>
                    <div className="w-10 h-10 rounded-full bg-emerald-500 text-slate-950 font-black flex items-center justify-center shadow-lg shadow-emerald-500/30">
                      ✓
                    </div>
                  </div>

                  <h3 className="text-2xl font-extrabold mt-5">{activeTab.pass.title}</h3>
                  <p className="text-sm text-slate-300 mt-1">{activeTab.pass.subtitle}</p>

                  {/* Ticket Tear-Off Divider */}
                  <div className="my-6 border-t-2 border-dashed border-slate-700/80 relative">
                    <span className="w-5 h-5 rounded-full bg-[#FAFAFC] absolute -left-10 -top-2.5" />
                    <span className="w-5 h-5 rounded-full bg-[#FAFAFC] absolute -right-10 -top-2.5" />
                  </div>

                  <div className="bg-white/5 rounded-2xl p-4 border border-white/10 flex items-center justify-between">
                    <div className="space-y-1 text-xs">
                      <p className="text-amber-400 font-bold">{activeTab.pass.route}</p>
                      <p className="text-white font-semibold">{activeTab.pass.seat}</p>
                      <p className="text-slate-400">{activeTab.pass.time}</p>
                    </div>
                    <div className="p-2.5 bg-white text-slate-950 rounded-xl">
                      <QrCode size={32} />
                    </div>
                  </div>
                </div>

                <Link
                  to="/routes"
                  className="mt-6 w-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold py-3.5 rounded-xl flex items-center justify-center gap-2 text-sm transition"
                >
                  <span>Book Your Seat Now</span>
                  <ArrowRight size={16} />
                </Link>
              </motion.div>
            </div>
          </motion.div>
        </AnimatePresence>
      </section>

      {/* 3. POLICIES SECTION (Clean Bento Cards) */}
      <section className="max-w-6xl mx-auto px-6 pb-24">
        <div className="mb-10">
          <span className="text-xs font-extrabold uppercase tracking-widest text-amber-600">
            Zero Hidden Rules
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold text-slate-950 mt-1">Policies</h2>
        </div>

        <div className="grid md:grid-cols-12 gap-6">
          {/* Reschedule Card */}
          <motion.div
            whileHover={{ y: -4 }}
            className="md:col-span-5 bg-gradient-to-br from-emerald-50 to-white p-8 rounded-[2rem] border border-emerald-200/80 shadow-sm flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shadow-md shadow-emerald-200 mb-6">
                <RefreshCw size={22} />
              </div>
              <h3 className="text-2xl font-extrabold text-slate-950">Reschedule</h3>
              <p className="text-lg font-extrabold text-emerald-700 mt-3">
                Always free, no charges
              </p>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                Change time or stops, up to <strong>5 mins after the pickup time</strong> directly from your Tourflo pass.
              </p>
            </div>

            <div className="mt-8 pt-4 border-t border-emerald-200/60 text-xs font-extrabold text-emerald-800">
              ✓ Unlimited 1-tap slot changes
            </div>
          </motion.div>

          {/* Cancellation Card */}
          <motion.div
            whileHover={{ y: -4 }}
            className="md:col-span-7 bg-white p-8 rounded-[2rem] border border-slate-200/80 shadow-sm"
          >
            <div className="flex items-center gap-3.5 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center shadow-md shadow-amber-100">
                <XCircle size={22} />
              </div>
              <div>
                <h3 className="text-2xl font-extrabold text-slate-950">Cancellation</h3>
                <p className="text-xs font-semibold text-slate-500">Instant refund to original mode or Tourflo Cash</p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3.5">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
                <span className="text-xs font-extrabold uppercase text-slate-400">Ride packs</span>
                <p className="text-sm font-bold text-slate-900 mt-1">
                  Free if 30+ min before, non-refundable otherwise
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/70">
                <span className="text-xs font-extrabold uppercase text-emerald-700">30+ min before</span>
                <p className="text-sm font-extrabold text-emerald-950 mt-1">
                  100% Free • Full Refund
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/70">
                <span className="text-xs font-extrabold uppercase text-amber-700">Under 30 min</span>
                <p className="text-sm font-extrabold text-amber-950 mt-1">
                  ₹40 fee, rest refunded
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-rose-50/70 border border-rose-200/70">
                <span className="text-xs font-extrabold uppercase text-rose-700">Post departure</span>
                <p className="text-sm font-extrabold text-rose-950 mt-1">
                  Non-refundable
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 4. READY TO RIDE CTA BANNER */}
      <section className="max-w-6xl mx-auto px-6 pb-24">
        <div className="bg-gradient-to-r from-[#0B1F3A] via-[#102A4C] to-[#0B1F3A] text-white rounded-[2.5rem] p-10 md:p-16 relative overflow-hidden shadow-2xl">
          <div className="absolute right-0 top-0 w-96 h-96 bg-amber-400/15 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-xl">
              <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight">
                Ready to ride?
              </h2>
              <p className="text-slate-300 text-lg mt-3">
                Join thousands who've switched to a calmer commute.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-4 text-xs font-bold">
                <span className="inline-flex items-center gap-1.5 bg-amber-400/15 text-amber-300 border border-amber-400/30 px-3.5 py-2 rounded-full">
                  <Sparkles size={14} /> Up to ₹200 Tourflo Cash on signup
                </span>
                <span className="inline-flex items-center gap-1.5 bg-emerald-400/15 text-emerald-300 border border-emerald-400/30 px-3.5 py-2 rounded-full">
                  <ShieldCheck size={14} /> ISO 27001:2022 Certified
                </span>
              </div>
            </div>

            <div className="shrink-0">
              <Link
                to="/routes"
                className="inline-flex items-center gap-3 bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold px-8 py-4 rounded-2xl text-base shadow-xl shadow-amber-400/20 transition-all hover:scale-105"
              >
                <span>Book AC Bus Now</span>
                <ArrowRight size={20} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. FOOTER */}
      <Footer />
    </div>
  );
}