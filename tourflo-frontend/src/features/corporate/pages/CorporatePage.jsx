import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Building2,
  Factory,
  Globe,
  Bus,
  CheckCircle2,
  ArrowRight,
  Cpu,
  Smartphone,
  Video,
  BarChart3,
  TrendingDown,
  Car,
  Mail,
  Phone,
  MessageCircle,
} from 'lucide-react';
import apiClient from '../../../api/apiClient';
import Footer from '../../../components/layout/Footer';

const INDUSTRIES = {
  Corporate: {
    tag: 'On-time commutes',
    title: 'Corporate Offices & Business Parks',
    desc: 'Reduce late arrivals, improve employee satisfaction with consistent, transparent, on-time commutes.',
    points: [
      'Seamless doorstep pickups and drops, even for late night shifts',
      'First & last mile connectivity to metros & railway stations',
      'Flexible slot-based scheduling for hybrid teams',
    ],
  },
  Factories: {
    tag: '24/7 Shift Reliability',
    title: 'Manufacturing Plants & Industrial Hubs',
    desc: 'Synchronize multi-shift plant operations with high-capacity, punctual AC & non-AC employee shuttles.',
    points: [
      'Zero-delay shift handovers across morning, evening & night rosters',
      '100% GPS-tracked routes with automated gate entry logs',
      'Dedicated backup fleet buffer for uninterrupted plant output',
    ],
  },
  GCCs: {
    tag: 'Global Capability Centers',
    title: '24/7 Tech & Global Capability Centers',
    desc: 'Enterprise-grade safety, women-safe night escort protocols, and API-integrated employee transport.',
    points: [
      'Automated SOS alerts, live route deviation monitoring & safe-drop verification',
      'Direct HRMS & SSO integration for instant employee seat allocation',
      'Executive LUXE cabs for visiting global leadership & CXOs',
    ],
  },
  Rentals: {
    tag: 'Offsites & Conferences',
    title: 'Corporate Events, Offsites & MICE',
    desc: 'Move 50 to 5,000+ employees seamlessly across hotels, airports, and convention venues.',
    points: [
      'Single trip manager coordinating multi-bus arrivals & departures',
      'Custom-branded bus wraps & onboard welcome kits',
      'Consolidated GST invoicing with transparent km/hour billing',
    ],
  },
};

const WHY_CORPORATE = [
  {
    title: 'Scalable fleet for teams of all sizes',
    desc: 'From high-capacity buses for large team movements to premium chauffeured cabs designed for CXO travel, client meetings, and dynamic day plans.',
  },
  {
    title: 'Wide network coverage, built for growth',
    desc: '100+ active routes across major cities like Mumbai, Delhi, Hyderabad, and Pune. Scale effortlessly as your workforce grows, with top-tier vehicles and priority servicing through partnerships with BharatBenz and Eicher Volvo.',
  },
  {
    title: 'Robust maintenance systems for 99.99% fleet uptime',
    desc: 'Minimized downtime with dedicated cleaning and maintenance teams. In-city workshops, mobile units, and a 2% fleet buffer ensure operations never stop.',
  },
  {
    title: 'Skilled, Verified Drivers; Trained for Excellence',
    desc: 'Background-verified, safety-trained drivers with 97% retention, which means consistent service from familiar faces, trained in defensive driving and professional etiquette.',
  },
];

const TECH_SUITE = [
  {
    eyebrow: 'PROACTIVE DRIVER MONITORING',
    title: 'AI-Driven Safety Features',
    desc: 'Leverage cutting-edge tech for real-time safety monitoring, ensuring a secure commute with QR boarding systems, SOS alerts, and live location tracking.',
    icon: Cpu,
  },
  {
    eyebrow: 'SMARTER EMPLOYEE COMMUTES',
    title: 'Unlock power-packed features on the Tourflo app',
    desc: 'Employees can book, track, and manage rides effortlessly with features like seat selection, real-time tracking, and cashless payments.',
    icon: Smartphone,
  },
  {
    eyebrow: 'LIVE SAFETY STACK',
    title: 'Reduce Incident Risks by 80% with Smart Safety Cameras',
    desc: 'All vehicles are equipped with AI-powered monitoring systems onboard that send real-time alerts for distracted driving, fatigue as well as lane departure and collision warnings.',
    icon: Video,
  },
  {
    eyebrow: 'Data-Driven Fleet Management',
    title: '360° Admin Dashboard',
    desc: 'Monitor fleet performance, trip analytics, and employee usage to make informed, data-backed decisions.',
    icon: BarChart3,
  },
  {
    eyebrow: 'OPTIMIZED EFFICIENCY',
    title: 'Save 20% Savings on Transportation Costs',
    desc: 'Maximize employee coverage and minimize costs with data-driven, optimized route planning that ensures high occupancy and reduced delays.',
    icon: TrendingDown,
  },
  {
    eyebrow: 'SIMPLIFIED CAB BOOKINGS',
    title: 'Centralized cab booking & management platform',
    desc: 'Employees can request chauffeured cab services through a dedicated, intuitive admin dashboard — with instant allocation, live tracking, and end-to-end ride management handled by Tourflo.',
    icon: Car,
  },
];

export default function CorporatePage() {
  const contactRef = useRef(null);
  const [activeIndustry, setActiveIndustry] = useState('Corporate');

  // Enterprise Lead Form State
  const [name, setName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [officeLocation, setOfficeLocation] = useState('');
  const [designation, setDesignation] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [contactNo, setContactNo] = useState('');
  const [interestedIn, setInterestedIn] = useState('Dedicated Buses For Company');
  const [city, setCity] = useState('Mumbai');
  const [submitted, setSubmitted] = useState(false);

  const scrollToForm = (presetInterest) => {
    if (presetInterest) setInterestedIn(presetInterest);
    setSubmitted(false);
    contactRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await apiClient.post('/tours/service-request', {
        serviceType: 'CORPORATE_TIEUP',
        customerName: `${name} (${designation}) - ${companyName}`,
        phoneOrEmail: `${workEmail} | ${contactNo}`,
        city: `${city} (${officeLocation})`,
        details: `Interested in: ${interestedIn}`,
      });
      setSubmitted(true);
    } catch (err) {
      alert('Unable to submit request. Please try again later.');
    }
  };

  const currentInd = INDUSTRIES[activeIndustry];

  return (
    <div className="bg-[#F8FAFC] text-[#0B1F3A] overflow-x-hidden">
      {/* 1. COMPACT BALANCED SPLIT HERO (No empty right side, mobile-ready) */}
      <section className="bg-[#0B1F3A] text-white pt-6 pb-10 px-4 sm:px-6 relative overflow-hidden">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-7 items-center relative z-10">
          {/* Left Copy */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-amber-400 text-[#0B1F3A] text-[11px] font-extrabold px-3 py-1 rounded-full">
                India’s #1 employee transport provider
              </span>
              <span className="inline-flex items-center gap-1.5 bg-white/10 text-emerald-300 border border-white/15 text-[11px] font-bold px-3 py-1 rounded-full">
                <ShieldCheck size={13} /> ISO 27001:2022 Certified
              </span>
            </div>

            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-[1.08]"
            >
              Transforming Employee Transport,{' '}
              <span className="text-amber-400 block sm:inline">One Ride at a Time.</span>
            </motion.h1>

            <p className="text-slate-300 text-sm sm:text-base max-w-xl leading-relaxed">
              Tech-powered mobility solutions that you and your team can rely on.
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-3">
              <button
                onClick={() => scrollToForm('Dedicated Buses For Company')}
                className="bg-amber-400 hover:bg-amber-300 text-[#0B1F3A] font-extrabold px-5 py-3 rounded-xl text-xs sm:text-sm shadow-lg shadow-amber-400/20 transition inline-flex items-center gap-2"
              >
                <span>Request A Quote</span>
                <ArrowRight size={16} />
              </button>
              <Link
                to="/corporate-pass"
                className="bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold px-5 py-3 rounded-xl text-xs sm:text-sm transition"
              >
                Explore Corporate Pass
              </Link>
            </div>
          </div>

          {/* Right Compact Enterprise Stats & Quick Desk Card */}
          <div className="lg:col-span-5 bg-white/5 border border-white/15 rounded-2xl p-5 space-y-4">
            <div className="grid grid-cols-3 gap-2.5 text-center sm:text-left">
              <div className="bg-white/5 p-3 rounded-xl border border-white/10">
                <p className="text-base sm:text-xl font-black text-white">1000+</p>
                <p className="text-[10px] sm:text-[11px] text-slate-400 mt-0.5">AC Vehicles</p>
              </div>
              <div className="bg-white/5 p-3 rounded-xl border border-white/10">
                <p className="text-base sm:text-xl font-black text-amber-400">Pan India</p>
                <p className="text-[10px] sm:text-[11px] text-slate-400 mt-0.5">IT &amp; Industrial</p>
              </div>
              <div className="bg-white/5 p-3 rounded-xl border border-white/10">
                <p className="text-base sm:text-xl font-black text-emerald-400">4.8 / 5</p>
                <p className="text-[10px] sm:text-[11px] text-slate-400 mt-0.5">Rider Rating</p>
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div>
                <p className="font-extrabold text-white">24/7 Enterprise Control Room</p>
                <p className="text-[11px] text-slate-400">99.99% uptime with 2% standby fleet</p>
              </div>
              <a
                href="tel:02248900198"
                className="bg-amber-400 text-[#0B1F3A] font-extrabold px-3 py-1.5 rounded-lg text-[11px] shrink-0"
              >
                022-48900198
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TRUSTED BY LOGOS STRIP */}
      <section className="bg-white border-b border-slate-200/80 py-6 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-[11px] font-extrabold uppercase tracking-widest text-slate-400 mb-4">
            Trusted by the biggest names in the business
          </p>
          <div className="flex flex-wrap justify-center gap-2.5 sm:gap-4 text-xs font-black text-slate-500">
            {['TCS', 'INFOSYS', 'DELOITTE', 'KPMG', 'ACCENTURE', 'CAPGEMINI', 'HDFC BANK'].map((brand) => (
              <span key={brand} className="px-4 py-2 bg-[#F8FAFC] rounded-xl border border-slate-200/70">
                {brand}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 3. TRANSPORT SOLUTIONS FOR EVERY TYPE OF INDUSTRY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="max-w-2xl mb-6">
          <h2 className="text-2xl sm:text-3xl font-black text-[#0B1F3A] tracking-tight">
            Transport solutions for every type of industry
          </h2>
          <p className="text-slate-600 mt-1 text-xs sm:text-sm">
            Comprehensive transport for diverse industries and needs.
          </p>
        </div>

        {/* 4 Industry Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {[
            { id: 'Corporate', icon: Building2 },
            { id: 'Factories', icon: Factory },
            { id: 'GCCs', icon: Globe },
            { id: 'Rentals', icon: Bus },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeIndustry === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveIndustry(tab.id)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold transition ${
                  active
                    ? 'bg-[#0B1F3A] text-amber-400 shadow-sm'
                    : 'bg-white text-slate-700 border border-slate-200 hover:border-amber-400'
                }`}
              >
                <Icon size={14} />
                <span>{tab.id}</span>
              </button>
            );
          })}
        </div>

        {/* Active Industry Feature Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeIndustry}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-7 shadow-sm grid lg:grid-cols-12 gap-6 items-center"
          >
            <div className="lg:col-span-7 space-y-3">
              <span className="inline-block text-[11px] font-extrabold uppercase tracking-wider bg-amber-100 text-amber-800 px-3 py-1 rounded-full">
                {currentInd.tag}
              </span>
              <h3 className="text-xl sm:text-2xl font-extrabold text-[#0B1F3A]">
                {currentInd.title}
              </h3>
              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">{currentInd.desc}</p>

              <ul className="space-y-2 pt-1">
                {currentInd.points.map((pt, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs sm:text-sm font-semibold text-slate-800">
                    <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-5 bg-[#0B1F3A] text-white rounded-2xl p-5 sm:p-6 space-y-3">
              <span className="text-[11px] font-extrabold text-amber-400 uppercase">
                Custom {activeIndustry} Mobility Plan
              </span>
              <h4 className="text-lg font-extrabold">
                Deploy dedicated AC shuttles &amp; cabs in 7 days
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                Our route-planning engineers analyze employee pin codes to design optimal stops with maximum seat occupancy.
              </p>
              <button
                onClick={() => scrollToForm('Dedicated Buses For Company')}
                className="w-full bg-amber-400 hover:bg-amber-300 text-[#0B1F3A] font-extrabold py-3 rounded-xl text-xs transition"
              >
                Get Custom {activeIndustry} Quote
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      </section>

      {/* 4. WHY CHOOSE TOURFLO CORPORATE */}
      <section className="bg-white border-y border-slate-200/80 py-10 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mb-6">
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-amber-600">
              Why Choose Tourflo Corporate?
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0B1F3A] mt-0.5">
              Operational Excellence, Designed for Scale
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {WHY_CORPORATE.map((item, idx) => (
              <div
                key={item.title}
                className="p-5 rounded-2xl bg-[#F8FAFC] border border-slate-200/80"
              >
                <span className="text-xs font-black text-amber-600">0{idx + 1}</span>
                <h3 className="text-base sm:text-lg font-extrabold text-[#0B1F3A] mt-1">{item.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. TECH-SUITE THAT DRIVES 20% MORE EFFICIENT COMMUTES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="max-w-2xl mb-6">
          <h2 className="text-2xl sm:text-3xl font-black text-[#0B1F3A] tracking-tight">
            Tech-Suite That Drives 20% More Efficient Commutes
          </h2>
          <p className="text-slate-600 mt-1 text-xs sm:text-sm">
            Streamline your fleet management with our advanced tools.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {TECH_SUITE.map((tech) => {
            const Icon = tech.icon;
            return (
              <div
                key={tech.title}
                className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm hover:border-amber-400 transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded-full">
                      {tech.eyebrow}
                    </span>
                    <Icon size={18} className="text-[#0B1F3A] shrink-0" />
                  </div>
                  <h3 className="text-base font-extrabold text-[#0B1F3A]">{tech.title}</h3>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{tech.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. FLEXIBLE TRANSPORT MODELS FOR YOU */}
      <section className="bg-[#0B1F3A] text-white py-10 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mb-6">
            <h2 className="text-2xl sm:text-3xl font-black">
              Flexible Transport Models for You
            </h2>
            <p className="text-slate-300 mt-1 text-xs sm:text-sm">
              Choose a model that works for you. Upscale or downscale anytime.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            {/* Model 1: Corporate Pass (Pay per seat) */}
            <div className="bg-white/5 border border-white/15 rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <span className="bg-amber-400 text-[#0B1F3A] text-[11px] font-extrabold px-3 py-0.5 rounded-full">
                  Hybrid &amp; Mid-Size Teams
                </span>
                <h3 className="text-xl sm:text-2xl font-extrabold mt-3">
                  Corporate Pass (Pay per seat)
                </h3>
                <p className="text-slate-300 text-xs sm:text-sm mt-2 leading-relaxed">
                  Employees book rides on Tourflo’s existing route network. Pay by the seat, not for the entire vehicle.
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap items-center gap-3">
                <Link
                  to="/how-it-works"
                  className="text-xs font-extrabold text-slate-300 hover:text-white underline"
                >
                  How it works
                </Link>
                <Link
                  to="/corporate-pass"
                  className="bg-amber-400 hover:bg-amber-300 text-[#0B1F3A] font-extrabold px-4 py-2.5 rounded-xl text-xs transition"
                >
                  Explore Corporate Pass
                </Link>
              </div>
            </div>

            {/* Model 2: Exclusive Fleet */}
            <div className="bg-white text-[#0B1F3A] rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <span className="bg-[#0B1F3A] text-amber-400 text-[11px] font-extrabold px-3 py-0.5 rounded-full">
                  Enterprise &amp; Large Campuses
                </span>
                <h3 className="text-xl sm:text-2xl font-extrabold mt-3">
                  Exclusive Fleet
                </h3>
                <p className="text-slate-600 text-xs sm:text-sm mt-2 leading-relaxed">
                  For organizations that demand consistency and efficiency everyday. Pan India coverage.
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-200 flex flex-wrap items-center gap-3">
                <Link
                  to="/how-it-works"
                  className="text-xs font-extrabold text-slate-600 hover:text-[#0B1F3A] underline"
                >
                  How it works
                </Link>
                <button
                  onClick={() => scrollToForm('Dedicated Buses For Company')}
                  className="bg-[#0B1F3A] hover:bg-slate-800 text-white font-extrabold px-4 py-2.5 rounded-xl text-xs transition"
                >
                  Request Quote
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. ENTERPRISE CONTACT & QUOTE FORM */}
      <section ref={contactRef} className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-8 shadow-lg shadow-slate-200/40 grid lg:grid-cols-12 gap-7">
          {/* Left Contact Info */}
          <div className="lg:col-span-5 space-y-3.5">
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-amber-600">
              Contact
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0B1F3A] leading-tight">
              Ready to transform your employees' commutes?
            </h2>
            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
              We're here to assist you with any inquiries.
            </p>

            <div className="space-y-2 pt-1 text-xs sm:text-sm font-bold">
              <a
                href="mailto:corporate@tourflo.in"
                className="flex items-center gap-2.5 p-3 rounded-xl bg-[#F8FAFC] hover:bg-amber-50 transition"
              >
                <Mail size={16} className="text-amber-600 shrink-0" />
                <span className="truncate">corporate@tourflo.in</span>
              </a>
              <a
                href="tel:02248900198"
                className="flex items-center gap-2.5 p-3 rounded-xl bg-[#F8FAFC] hover:bg-amber-50 transition"
              >
                <Phone size={16} className="text-amber-600 shrink-0" />
                <span>022-48900198</span>
              </a>
              <a
                href="https://wa.me/912248900198"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2.5 p-3 rounded-xl bg-emerald-50 text-emerald-800 hover:bg-emerald-100 transition"
              >
                <MessageCircle size={16} className="text-emerald-600 shrink-0" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Right Enterprise Form */}
          <div className="lg:col-span-7">
            {submitted ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-8 space-y-3 bg-[#F8FAFC] rounded-2xl p-6">
                <CheckCircle2 size={44} className="text-emerald-600" />
                <h3 className="text-xl font-extrabold">Enterprise Inquiry Sent!</h3>
                <p className="text-xs sm:text-sm text-slate-600 max-w-md">
                  Thank you, <strong>{name}</strong>. Our Tourflo Corporate Solutions team will reach out to <strong>{workEmail}</strong> within 2 business hours.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="mt-2 bg-[#0B1F3A] text-white text-xs font-extrabold px-5 py-2.5 rounded-full"
                >
                  Submit Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">Name</label>
                    <input
                      type="text"
                      required
                      placeholder="Full Name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm font-semibold"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">Company Name</label>
                    <input
                      type="text"
                      required
                      placeholder="Organization Name"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm font-semibold"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">Office Location</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. BKC, Sector V, HITEC City"
                      value={officeLocation}
                      onChange={(e) => setOfficeLocation(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm font-semibold"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">Designation</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Admin Head, HR Manager"
                      value={designation}
                      onChange={(e) => setDesignation(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm font-semibold"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">Work Email</label>
                    <input
                      type="email"
                      required
                      placeholder="you@company.com"
                      value={workEmail}
                      onChange={(e) => setWorkEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm font-semibold"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">Contact No.</label>
                    <input
                      type="tel"
                      required
                      placeholder="9876543210"
                      value={contactNo}
                      onChange={(e) => setContactNo(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm font-semibold"
                    />
                  </div>
                </div>

                {/* Interested In Pills */}
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1.5">Interested in</label>
                  <div className="flex flex-wrap gap-1.5">
                    {['Dedicated Buses For Company', 'Pay-Per-Seat Model', 'LUXE Cabs', 'Other'].map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setInterestedIn(opt)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                          interestedIn === opt
                            ? 'bg-[#0B1F3A] text-amber-400 border-[#0B1F3A]'
                            : 'bg-[#F8FAFC] text-slate-700 border-slate-200'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                {/* City Pills */}
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1.5">City</label>
                  <div className="flex flex-wrap gap-1.5">
                    {['Mumbai', 'Hyderabad', 'Delhi', 'Kolkata', 'Other'].map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setCity(c)}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition ${
                          city === c
                            ? 'bg-amber-400 text-[#0B1F3A] border-amber-400 font-extrabold'
                            : 'bg-[#F8FAFC] text-slate-700 border-slate-200'
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-amber-400 hover:bg-amber-300 text-[#0B1F3A] font-extrabold py-3.5 rounded-xl text-xs sm:text-sm transition shadow-sm"
                >
                  Get in touch
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* 8. FOOTER */}
      <Footer />
    </div>
  );
}