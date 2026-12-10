import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Megaphone,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Mail,
  Phone,
  Download,
} from 'lucide-react';
import apiClient from '../../../api/apiClient';
import Footer from '../../../components/layout/Footer';

const AD_FORMATS = [
  {
    id: 'bus-wrap',
    label: 'Full Bus Exterior Wrap',
    badge: 'High-Impact Citywide Reach',
    title: 'Moving Billboards Across Prime Business Corridors',
    desc: 'Wrap our sleek Volvo and Mercedes AC coaches in your brand identity. Visible across BKC, Lower Parel, Salt Lake Sector V, CyberHub, and HITEC City during peak traffic hours.',
    stats: [
      { val: '1.2L+', lbl: 'Daily street impressions / bus' },
      { val: '16 hrs', lbl: 'Daily road visibility' },
    ],
    highlights: [
      'Full-body vinyl wrap + rear glass high-visibility panel',
      'GPS route heatmaps proving daily corridor coverage',
      'Ideal for brand launches, fintech, real estate & OTT releases',
    ],
    previewTag: 'EXTERIOR WRAP • 45-FT AC COACH',
    image: 'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'digital-screens',
    label: 'In-Bus 4K Digital Screens',
    badge: 'Captive 45-Min Attention',
    title: 'High-Definition In-Cabin Video & Brand Stories',
    desc: 'Engage relaxed, seated corporate commuters with crisp 15–30 second HD video spots on dual overhead 4K screens inside every Tourflo AC coach.',
    stats: [
      { val: '45 mins', lbl: 'Avg uninterrupted dwell time' },
      { val: '92%', lbl: 'Unaided brand recall rate' },
    ],
    highlights: [
      'Loop playback every 8 minutes during morning & evening commutes',
      'Time-of-day & route-specific targeting (e.g. IT parks only)',
      'Verified play-log proof & impression analytics dashboard',
    ],
    previewTag: 'IN-CABIN HD SCREEN • LOOP SPOT',
    image: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'seat-back-qr',
    label: 'Seat-Back Branding & QR',
    badge: 'Direct Performance & Scans',
    title: 'Eye-Level Seat-Back Panels with Instant QR Conversion',
    desc: 'Every reclining seat back becomes an eye-level touchpoint right in front of the passenger—built for instant QR scans, app downloads, and exclusive promo codes.',
    stats: [
      { val: '4.8x', lbl: 'Higher CTR vs static OOH' },
      { val: '32–45', lbl: 'Captive seats per coach' },
    ],
    highlights: [
      'Custom trackable UTM QR codes per route & city',
      'Scratch-card / exclusive commuter discount integration',
      'Paired with in-app Tourflo banner retargeting',
    ],
    previewTag: 'SEAT-BACK PANEL • DIRECT QR',
    image: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'sampling',
    label: 'Product Sampling & Kits',
    badge: 'Tactile Brand Experience',
    title: 'Put Your Product Directly Into Commuters’ Hands',
    desc: 'Distribute beverages, healthy snacks, grooming kits, or welcome hampers through our uniformed Tourflo bus captains as passengers board.',
    stats: [
      { val: '100%', lbl: 'Verified working professionals' },
      { val: 'Zero', lbl: 'Wastage or unverified distribution' },
    ],
    highlights: [
      'Captain-assisted distribution during morning check-in',
      'Instant post-ride feedback poll inside the Tourflo app',
      'Ideal for D2C FMCG, coffee, wellness & lifestyle brands',
    ],
    previewTag: 'ONBOARD SAMPLING • D2C ACTIVATION',
    image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1200&q=80',
  },
];

const AUDIENCE_METRICS = [
  { val: '78%', label: 'Aged 24–40 yrs (Decision makers & early adopters)' },
  { val: '₹12L+', label: 'Average annual household income of Tourflo riders' },
  { val: '45 mins', label: 'Average single-trip captive cabin dwell time' },
  { val: '85%', label: 'Repeat weekly ridership (5–10 exposures per week)' },
];

export default function AdsPage() {
  const formRef = useRef(null);
  const [activeFormat, setActiveFormat] = useState(AD_FORMATS[0]);

  // Campaign Inquiry Form State
  const [brandName, setBrandName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [phoneNo, setPhoneNo] = useState('');
  const [selectedCity, setSelectedCity] = useState('Mumbai');
  const [selectedAdFormat, setSelectedAdFormat] = useState('Full Bus Exterior Wrap');
  const [budgetRange, setBudgetRange] = useState('₹2L – ₹5L');
  const [submitted, setSubmitted] = useState(false);

  const scrollToForm = (presetFormat) => {
    if (presetFormat) setSelectedAdFormat(presetFormat);
    setSubmitted(false);
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleCampaignSubmit = async (e) => {
    e.preventDefault();
    try {
      await apiClient.post('/tours/service-request', {
        serviceType: 'ADS',
        customerName: `${contactPerson} - ${brandName}`,
        phoneOrEmail: `${workEmail} | ${phoneNo}`,
        city: selectedCity,
        details: `Format: ${selectedAdFormat} | Budget: ${budgetRange}`,
      });
      setSubmitted(true);
    } catch (err) {
      alert('Unable to submit request. Please try again later.');
    }
  };

  return (
    <div className="bg-[#F8FAFC] text-[#0B1F3A] overflow-x-hidden">
      {/* 1. COMPACT BALANCED SPLIT HERO */}
      <section className="bg-[#0B1F3A] text-white pt-6 pb-10 px-4 sm:px-6 relative overflow-hidden">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-7 items-center relative z-10">
          {/* Left Copy */}
          <div className="lg:col-span-7 space-y-4">
            <motion.span
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-1.5 bg-amber-400 text-[#0B1F3A] text-[11px] font-extrabold uppercase tracking-wider px-3.5 py-1 rounded-full"
            >
              <Megaphone size={13} /> Ads with Tourflo
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-[1.08]"
            >
              Turn daily commutes into{' '}
              <span className="text-amber-400">unmissable brand moments.</span>
            </motion.h1>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-xl">
              Reach 50,000+ high-intent corporate professionals every day through moving AC bus wraps, 4K in-cabin screens, and direct product sampling.
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-3">
              <button
                onClick={() => scrollToForm(activeFormat.label)}
                className="bg-amber-400 hover:bg-amber-300 text-[#0B1F3A] font-extrabold px-5 py-3 rounded-xl text-xs sm:text-sm shadow-lg shadow-amber-400/20 transition inline-flex items-center gap-2"
              >
                <span>Download Media Kit &amp; Rate Card</span>
                <ArrowRight size={15} />
              </button>
              <a
                href="mailto:ads@tourflo.in"
                className="bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold px-5 py-3 rounded-xl text-xs sm:text-sm transition"
              >
                ads@tourflo.in
              </a>
            </div>
          </div>

          {/* Right 2x2 Impact Metrics Grid */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            {[
              { val: '1,200+', lbl: 'Luxury AC buses on road' },
              { val: '50,000+', lbl: 'Daily corporate commuters' },
              { val: '45 mins', lbl: 'Uninterrupted dwell time' },
              { val: '4 Metros', lbl: 'Mumbai · Delhi · Hyd · Kol' },
            ].map((s) => (
              <div key={s.lbl} className="bg-white/5 border border-white/10 p-4 rounded-2xl">
                <p className="text-xl sm:text-2xl font-black text-amber-400">{s.val}</p>
                <p className="text-[11px] font-semibold text-slate-300 mt-1 leading-snug">{s.lbl}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. INTERACTIVE AD FORMATS EXPLORER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="max-w-2xl mb-6">
          <span className="text-[11px] font-extrabold uppercase tracking-widest text-amber-600">
            High-Recall Formats
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-[#0B1F3A] mt-0.5 tracking-tight">
            Inside and outside the bus.
          </h2>
          <p className="text-slate-600 mt-1 text-xs sm:text-sm">
            Choose a format below to inspect placement details, reach metrics, and campaign options.
          </p>
        </div>

        {/* Format Tabs (Mobile-Friendly Wrap) */}
        <div className="flex flex-wrap gap-2 mb-6">
          {AD_FORMATS.map((f) => {
            const isSelected = activeFormat.id === f.id;
            return (
              <button
                key={f.id}
                onClick={() => setActiveFormat(f)}
                className={`px-4 py-2 rounded-full text-xs font-extrabold transition ${
                  isSelected
                    ? 'bg-[#0B1F3A] text-amber-400 shadow-sm'
                    : 'bg-white text-slate-700 border border-slate-200 hover:border-amber-400'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        {/* Active Format Showcase Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeFormat.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22 }}
            className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-sm grid lg:grid-cols-12"
          >
            {/* Left Image Preview */}
            <div className="lg:col-span-5 h-56 sm:h-72 lg:h-auto bg-slate-900 relative overflow-hidden">
              <img
                src={activeFormat.image}
                alt={activeFormat.title}
                className="w-full h-full object-cover opacity-90"
              />
              <span className="absolute top-3.5 left-3.5 bg-[#0B1F3A]/85 backdrop-blur text-amber-400 text-[10px] font-extrabold px-3 py-1 rounded-full tracking-wider">
                {activeFormat.previewTag}
              </span>
            </div>

            {/* Right Specs & Metrics */}
            <div className="lg:col-span-7 p-5 sm:p-7 flex flex-col justify-between gap-5">
              <div>
                <span className="inline-block bg-amber-100 text-amber-800 text-[11px] font-extrabold px-3 py-0.5 rounded-full">
                  {activeFormat.badge}
                </span>
                <h3 className="text-xl sm:text-2xl font-extrabold text-[#0B1F3A] mt-2.5 leading-snug">
                  {activeFormat.title}
                </h3>
                <p className="text-slate-600 text-xs sm:text-sm mt-2 leading-relaxed">
                  {activeFormat.desc}
                </p>

                {/* 2 Format Stats */}
                <div className="grid grid-cols-2 gap-3 my-4 p-3.5 rounded-2xl bg-[#F8FAFC] border border-slate-200/70">
                  {activeFormat.stats.map((st) => (
                    <div key={st.lbl}>
                      <p className="text-lg sm:text-xl font-black text-[#0B1F3A]">{st.val}</p>
                      <p className="text-[11px] font-semibold text-slate-500">{st.lbl}</p>
                    </div>
                  ))}
                </div>

                <ul className="space-y-2">
                  {activeFormat.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2 text-xs sm:text-sm font-semibold text-slate-700">
                      <CheckCircle2 size={15} className="text-emerald-600 shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                onClick={() => scrollToForm(activeFormat.label)}
                className="self-start bg-[#0B1F3A] hover:bg-slate-800 text-white font-extrabold px-5 py-3 rounded-xl text-xs inline-flex items-center gap-2 transition"
              >
                <span>Request {activeFormat.label} Rates</span>
                <ArrowRight size={14} className="text-amber-400" />
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      </section>

      {/* 3. AUDIENCE DEMOGRAPHICS */}
      <section className="bg-white border-y border-slate-200/80 py-10 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mb-6">
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-amber-600">
              Verified Audience
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0B1F3A] mt-0.5">
              Who rides with Tourflo?
            </h2>
            <p className="text-slate-600 mt-1 text-xs sm:text-sm">
              No bots, no skipped ads—just urban working professionals commuting to India’s top business districts.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {AUDIENCE_METRICS.map((m) => (
              <div key={m.label} className="p-5 rounded-2xl bg-[#F8FAFC] border border-slate-200/80">
                <p className="text-2xl sm:text-3xl font-black text-[#0B1F3A]">{m.val}</p>
                <p className="text-xs sm:text-sm font-semibold text-slate-600 mt-2 leading-relaxed">{m.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. CAMPAIGN INQUIRY & MEDIA KIT FORM */}
      <section ref={formRef} className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="bg-[#0B1F3A] text-white rounded-3xl p-5 sm:p-8 shadow-xl grid lg:grid-cols-12 gap-7 items-center">
          {/* Left Pitch */}
          <div className="lg:col-span-5 space-y-4">
            <span className="inline-flex items-center gap-1.5 bg-amber-400/15 text-amber-300 border border-amber-400/30 text-[11px] font-extrabold px-3 py-1 rounded-full">
              <Sparkles size={13} /> Launch in 5 Days
            </span>
            <h2 className="text-2xl sm:text-3xl font-black leading-tight">
              Get the Tourflo Media Kit &amp; Custom Campaign Plan
            </h2>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
              Share your target city and ad format. Our Brand Partnerships team will share corridor impressions, route maps, and custom pricing.
            </p>

            <div className="space-y-2 pt-1 text-xs font-bold text-slate-300">
              <p className="flex items-center gap-2"><Mail size={15} className="text-amber-400 shrink-0" /> ads@tourflo.in</p>
              <p className="flex items-center gap-2"><Phone size={15} className="text-amber-400 shrink-0" /> 022-48900198</p>
            </div>
          </div>

          {/* Right Form */}
          <div className="lg:col-span-7 bg-white text-[#0B1F3A] rounded-2xl p-5 sm:p-7">
            {submitted ? (
              <div className="text-center py-8 space-y-3">
                <CheckCircle2 size={44} className="text-emerald-600 mx-auto" />
                <h3 className="text-xl font-extrabold">Media Kit Sent!</h3>
                <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
                  Thank you, <strong>{contactPerson}</strong>. We’ve emailed the Tourflo Ad Rate Card for <strong>{selectedCity}</strong> to <strong>{workEmail}</strong>.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="mt-2 bg-[#0B1F3A] text-white text-xs font-extrabold px-5 py-2.5 rounded-full"
                >
                  Plan Another Campaign
                </button>
              </div>
            ) : (
              <form onSubmit={handleCampaignSubmit} className="space-y-3.5">
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-slate-500 block mb-1">Brand / Agency Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Acme Fintech"
                      value={brandName}
                      onChange={(e) => setBrandName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm font-semibold"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-500 block mb-1">Your Name</label>
                    <input
                      type="text"
                      required
                      placeholder="Full Name"
                      value={contactPerson}
                      onChange={(e) => setContactPerson(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm font-semibold"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-slate-500 block mb-1">Work Email</label>
                    <input
                      type="email"
                      required
                      placeholder="name@brand.com"
                      value={workEmail}
                      onChange={(e) => setWorkEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm font-semibold"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-500 block mb-1">Phone Number</label>
                    <input
                      type="tel"
                      required
                      placeholder="9876543210"
                      value={phoneNo}
                      onChange={(e) => setPhoneNo(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm font-semibold"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-slate-500 block mb-1">Target City</label>
                    <select
                      value={selectedCity}
                      onChange={(e) => setSelectedCity(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-bold bg-white"
                    >
                      <option>Mumbai</option>
                      <option>Delhi NCR</option>
                      <option>Hyderabad</option>
                      <option>Kolkata</option>
                      <option>All 4 Metros</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-500 block mb-1">Ad Format</label>
                    <select
                      value={selectedAdFormat}
                      onChange={(e) => setSelectedAdFormat(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-bold bg-white"
                    >
                      <option>Full Bus Exterior Wrap</option>
                      <option>In-Bus 4K Digital Screens</option>
                      <option>Seat-Back Branding &amp; QR</option>
                      <option>Product Sampling &amp; Kits</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-500 block mb-1">Est. Budget</label>
                    <select
                      value={budgetRange}
                      onChange={(e) => setBudgetRange(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-bold bg-white"
                    >
                      <option>₹1L – ₹2L</option>
                      <option>₹2L – ₹5L</option>
                      <option>₹5L – ₹15L</option>
                      <option>₹15L+ Enterprise</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-amber-400 hover:bg-amber-300 text-[#0B1F3A] font-extrabold py-3.5 rounded-xl text-xs sm:text-sm transition inline-flex items-center justify-center gap-2 shadow-sm"
                >
                  <Download size={15} />
                  <span>Get Media Kit &amp; Campaign Proposal</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* 5. FULL TOURFLO FOOTER */}
      <Footer />
    </div>
  );
}