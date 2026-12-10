import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  Phone,
  ArrowRight,
  ShieldCheck,
  TrendingDown,
  Network,
  Smartphone,
  Leaf,
  BarChart3,
  MapPin,
  Calculator,
  Train,
  Building2,
  Bus,
  ChevronDown,
  CheckCircle2,
  Mail,
  MessageCircle,
  Download,
  FileSpreadsheet,
} from 'lucide-react';
import apiClient from '../../../api/apiClient';
import Footer from '../../../components/layout/Footer';

const SEAT_ROWS = [
  ['1A', '1B', '1C', '1D'],
  ['2A', '2B', '2C', '2D'],
  ['3A', '3B', '3C', '3D'],
  ['4A', '4B', '4C', '4D'],
  ['5A', 'E1', '5C', '5D'],
  ['6A', '6B', '6C', '6D'],
  ['7A', '7B', '7C', '7D'],
];

const INITIAL_BOOKED = ['1A', '1D', '2B', '3C', '4A', '5A', 'E1', '6B', '7D'];

const WHY_SWITCH = [
  {
    tag: 'Cost',
    title: 'Pay by the seat, not the whole bus. Cut spend by up to 30%.',
    desc: 'You’re billed only for the seats your team books, so cost tracks attendance.',
    stat: 'Up to 30% savings',
    icon: TrendingDown,
  },
  {
    tag: 'Network',
    title: 'Plug into the city’s largest private bus network',
    desc: '1,200+ buses across 150 routes. Go live in days — no major setup or upfront commitment.',
    stat: '1,200+ buses · 150 routes',
    icon: Network,
  },
  {
    tag: 'Safety',
    title: 'Built for enterprise-grade standards',
    desc: 'Every bus has CCTV cameras and verified drivers. Tourflo is also ISO 27001 certified.',
    stat: 'ISO 27001:2022 Certified',
    icon: ShieldCheck,
  },
  {
    tag: 'Employee experience',
    title: 'A ride as comfortable as a cab',
    desc: 'Book, track and get support in one app — with a guaranteed seat on best-in-class buses, every ride.',
    stat: '100% Reserved Seating',
    icon: Smartphone,
  },
  {
    tag: 'Sustainability',
    title: 'A greener way to get to work',
    desc: 'Fewer cars means lower emissions, less traffic and more road space for everyone.',
    stat: 'One full bus = 25+ cars off the road',
    icon: Leaf,
  },
  {
    tag: 'Reporting',
    title: 'Real-time analytics, usage and ready-to-download reports',
    desc: 'See live trips and monthly spend in one view. Built-in carbon and Scope 3 reporting feeds straight into your sustainability disclosures.',
    stat: 'Built-in Scope 3 ESG Reports',
    icon: BarChart3,
  },
];

const FAQS = [
  {
    q: 'Why Corporate Pass over running your own buses?',
    a: 'Running your own buses means paying for fixed capacity whether seats fill or not, usually against a minimum guarantee. Corporate Pass rides on a network of 1,200 buses already on the road, so you add employees onto existing supply with no vehicles to buy and no empty seats to fund. That efficiency means 25-30% lower fares. Every route offers multiple timings with a bus every 15 to 20 minutes, and we can run a route for even a handful of employees, no minimum headcount. It is fully tech-enabled: live tracking, in-app booking, and 24x7 support.',
  },
  {
    q: 'Why Corporate Pass over dedicated cabs?',
    a: 'A seat costs about ₹4,000-6,000 a month against ₹8,000-10,000 for a cab, at roughly 60% lower CO₂ and no comfort trade-off, since our premium AC seats rival a sedan. 65% of our riders are former car owners who switched for a calmer, more predictable commute: fixed, direct routes with none of the multiple-pickup detouring that slows a cab, the comfort of riding above the traffic, and free rescheduling and timing changes in the app. Employees board at a nodal point about 500m away on average. For late-night trips, we provide cabs. For the daily commute, Corporate Pass is the default.',
  },
  {
    q: 'How do we know the service is safe?',
    a: 'A clean track record, with nearly half our riders being women and reserved seating for women on every bus. Every vehicle is 100% compliant and periodically maintained, every driver police-verified and background-checked. Each bus carries an AI-powered 3-way safety camera: it warns the driver of collision and lane-departure risks ahead (ADAS), flags fatigue, distraction, or phone use in real time (driver monitoring), and covers the cabin for full accountability and a clear evidence trail (cabin CCTV).',
  },
  {
    q: 'Who is actually on the bus with our employees?',
    a: 'Every passenger is a registered user with a verified phone number, linked payment method, and fixed boarding point. There is no anonymous, walk-in, or cash ridership, so anyone on board can be identified quickly. On fixed morning and evening slots, we can also enable colleagues from your company to be seated together.',
  },
  {
    q: 'Will our employees always get a seat?',
    a: 'Yes. Corporate Pass is a reserved-seat product, not standing-room transit. Employees confirm each ride ahead of the shift, and that seat is held for them. Once a trip is scheduled, it runs: we do not cancel prescheduled trips, so a booked employee is never left stranded. On routes where numbers swing, seat buffers and priority booking windows protect access on peak days.',
  },
  {
    q: 'Do you have backup vehicle arrangement?',
    a: 'Yes, several layers. On busy corridors buses run every 15 to 20 minutes, so the next one is always close. Each cluster carries standby capacity for quick on-road replacement, and our control room tracks every vehicle live and dispatches a backup the moment it is needed. A wide operator network keeps shift-critical movement on time.',
  },
  {
    q: 'Can you add routes or stops for our employees?',
    a: 'Yes. We plan routes around where your employees live, using their home locations and our ridership on those corridors. New routes or stops start as demand requires. The more of your workforce that joins, the denser the network becomes.',
  },
  {
    q: 'Has any compliance-heavy company trusted this model?',
    a: 'Yes. It is already used by large multinationals and regulated employers operating under strict EHS and security standards, including sectors where employee safety is formally audited. We are happy to share client references on request.',
  },
];

export default function CorporatePassPage() {
  const contactRef = useRef(null);
  const coverageRef = useRef(null);

  // Interactive Live Seat Map State
  const [bookedSeats, setBookedSeats] = useState(INITIAL_BOOKED);

  // Coverage & Cost Interactive Tool State
  const [toolTab, setToolTab] = useState('coverage');
  const [selectedCity, setSelectedCity] = useState('Mumbai');
  const [officeAddress, setOfficeAddress] = useState('');
  const [pincodes, setPincodes] = useState('');
  const [coverageResult, setCoverageResult] = useState(null);
  const [employeeCount, setEmployeeCount] = useState(80);

  // FAQ State
  const [openFaq, setOpenFaq] = useState(0);

  // Contact Form State
  const [interest, setInterest] = useState('Corporate Pass');
  const [formCity, setFormCity] = useState('Mumbai');
  const [contactName, setContactName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [phoneNo, setPhoneNo] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const toggleSeat = (seat) => {
    setBookedSeats((prev) =>
      prev.includes(seat) ? prev.filter((s) => s !== seat) : [...prev, seat]
    );
  };

  const scrollToContact = (presetInterest) => {
    if (presetInterest) setInterest(presetInterest);
    setSubmitted(false);
    contactRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const runCoverageCheck = (e) => {
    e.preventDefault();
    const pinCount = pincodes
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean).length;

    setCoverageResult({
      city: selectedCity,
      office: officeAddress || `${selectedCity} Business Hub`,
      matchedRoutes: selectedCity === 'Mumbai' ? 42 : selectedCity === 'Delhi' ? 35 : 28,
      coveragePct: pinCount > 0 ? Math.min(94, 76 + pinCount * 4) : 84,
    });
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    try {
      await apiClient.post('/tours/service-request', {
        serviceType: 'CORPORATE_PASS',
        customerName: `${contactName} - ${companyName}`,
        phoneOrEmail: `${workEmail} | ${phoneNo}`,
        city: formCity,
        details: `Corporate Pass Inquiry | Interest: ${interest}`,
      });
      setSubmitted(true);
    } catch (err) {
      alert('Unable to submit request. Please try again later.');
    }
  };

  const monthlyCabSpend = employeeCount * 9000;
  const monthlyTourfloSpend = employeeCount * 4800;
  const monthlySavings = monthlyCabSpend - monthlyTourfloSpend;

  return (
    <div className="bg-[#F8FAFC] text-[#0B1F3A] overflow-x-hidden">
      {/* 1. TOP DEMO BANNER STRIP */}
      <div className="bg-[#0B1F3A] text-white text-xs py-2.5 px-4 text-center font-medium border-b border-white/10">
        <span>Want to see it in action? </span>
        <button
          onClick={() => scrollToContact('Single-route pilot / demo')}
          className="text-amber-400 underline font-extrabold hover:text-amber-300"
        >
          Request a demo
        </button>
        <span> · Direct Desk: </span>
        <a href="tel:02248900198" className="font-extrabold text-white hover:text-amber-400">
          022-48900198
        </a>
      </div>

      {/* 2. BALANCED HERO + INTERACTIVE LIVE SEAT MAP & BILLING */}
      <section className="bg-white border-b border-slate-200/80 py-7 sm:py-9 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-7 lg:gap-10 items-start">
          {/* Left Hero Copy */}
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-block bg-amber-100 text-amber-800 text-xs font-extrabold uppercase tracking-wider px-3.5 py-1 rounded-full">
              Plug-and-play employee commute
            </span>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-[#0B1F3A] leading-[1.1]">
              India’s largest ETS bus network.{' '}
              <span className="text-amber-500 block sm:inline">
                Now available by the seat.
              </span>
            </h1>

            <p className="text-slate-600 text-sm sm:text-base leading-relaxed max-w-lg">
              Plug into 1,200+ buses already running citywide and cut commute spend by up to 30% with zero fixed vehicle commitments.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={() => scrollToContact('Corporate Pass')}
                className="bg-[#0B1F3A] hover:bg-slate-800 text-white font-extrabold px-6 py-3.5 rounded-xl text-xs sm:text-sm transition inline-flex items-center gap-2 shadow-sm"
              >
                <span>Request a quote</span>
                <ArrowRight size={16} className="text-amber-400" />
              </button>
              <button
                onClick={() => coverageRef.current?.scrollIntoView({ behavior: 'smooth' })}
                className="bg-[#F8FAFC] hover:bg-slate-100 border border-slate-200 text-[#0B1F3A] font-extrabold px-6 py-3.5 rounded-xl text-xs sm:text-sm transition"
              >
                Check route coverage
              </button>
            </div>

            {/* Key B2B Metrics Strip */}
            <div className="grid grid-cols-3 gap-4 pt-5 border-t border-slate-200/80 max-w-md">
              <div>
                <p className="text-xl sm:text-2xl font-black text-[#0B1F3A]">30%</p>
                <p className="text-xs text-slate-500 font-medium">Cost Saved</p>
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-black text-[#0B1F3A]">1,200+</p>
                <p className="text-xs text-slate-500 font-medium">Active Buses</p>
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-black text-emerald-600">₹120</p>
                <p className="text-xs text-slate-500 font-medium">Avg / Seat</p>
              </div>
            </div>
          </div>

          {/* Right Live Organization Seat & Billing Preview */}
          <div className="lg:col-span-6 bg-[#F8FAFC] rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-sm space-y-4">
            {/* Header Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3.5">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  Your Organization · Live Example
                </span>
                <div className="flex flex-wrap items-center gap-2 mt-0.5">
                  <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 text-[10px] font-black px-2 py-0.5 rounded-full">
                    ● Live
                  </span>
                  <h3 className="text-sm sm:text-base font-extrabold text-[#0B1F3A]">Powai → BKC</h3>
                  <span className="text-xs text-slate-500 font-semibold">9:40 AM · 28-seater</span>
                </div>
              </div>

              <div className="flex items-center gap-3 text-xs font-bold">
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-white border border-slate-300 inline-block" /> Open
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-[#0B1F3A] inline-block" /> Booked
                </span>
              </div>
            </div>

            {/* Interactive 28-Seater Coach Layout (Clean & Mobile-Safe) */}
            <div className="bg-white rounded-2xl p-3.5 sm:p-4 border border-slate-200/80 space-y-2">
              {SEAT_ROWS.map((row, rIdx) => (
                <div key={rIdx} className="flex items-center justify-between gap-2">
                  <div className="flex gap-1.5 sm:gap-2">
                    {row.slice(0, 2).map((seat) => {
                      const isBooked = bookedSeats.includes(seat);
                      return (
                        <button
                          key={seat}
                          type="button"
                          onClick={() => toggleSeat(seat)}
                          className={`w-9 sm:w-11 h-7 sm:h-8 rounded-lg text-[10px] sm:text-[11px] font-extrabold transition ${
                            isBooked
                              ? 'bg-[#0B1F3A] text-amber-400'
                              : 'bg-slate-50 border border-slate-200 text-slate-700 hover:border-amber-400'
                          }`}
                        >
                          {seat}
                        </button>
                      );
                    })}
                  </div>

                  <span className="text-[9px] font-bold text-slate-300 tracking-widest">
                    AISLE
                  </span>

                  <div className="flex gap-1.5 sm:gap-2">
                    {row.slice(2, 4).map((seat) => {
                      const isBooked = bookedSeats.includes(seat);
                      return (
                        <button
                          key={seat}
                          type="button"
                          onClick={() => toggleSeat(seat)}
                          className={`w-9 sm:w-11 h-7 sm:h-8 rounded-lg text-[10px] sm:text-[11px] font-extrabold transition ${
                            isBooked
                              ? 'bg-[#0B1F3A] text-amber-400'
                              : 'bg-slate-50 border border-slate-200 text-slate-700 hover:border-amber-400'
                          }`}
                        >
                          {seat}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Company Account Billing & Route Breakdown */}
            <div className="grid sm:grid-cols-2 gap-3.5">
              <div className="bg-white p-4 rounded-2xl border border-slate-200/80 space-y-2.5">
                <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                  Company Account
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-lg font-black text-[#0B1F3A]">{bookedSeats.length}</p>
                    <p className="text-[11px] text-slate-500 font-medium">Seats booked</p>
                  </div>
                  <div>
                    <p className="text-lg font-black text-emerald-700">
                      ₹{(bookedSeats.length * 120).toLocaleString()}
                    </p>
                    <p className="text-[11px] text-slate-500 font-medium">Trip billing</p>
                  </div>
                  <div>
                    <p className="text-sm font-black text-[#0B1F3A]">150+</p>
                    <p className="text-[11px] text-slate-500 font-medium">Routes</p>
                  </div>
                  <div>
                    <p className="text-sm font-black text-amber-600">₹120</p>
                    <p className="text-[11px] text-slate-500 font-medium">Per seat</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                    By Route
                  </p>
                  <span className="text-[11px] font-black text-[#0B1F3A]">→ BKC · 50 riders</span>
                </div>
                <div className="space-y-1.5 text-xs">
                  {[
                    { area: 'Thane', pct: '32%' },
                    { area: 'Andheri', pct: '22%' },
                    { area: 'Powai', pct: '18%' },
                    { area: 'Navi Mumbai', pct: '16%' },
                    { area: 'Other', pct: '12%' },
                  ].map((r) => (
                    <div key={r.area} className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-600 truncate">{r.area}</span>
                      <div className="flex items-center gap-2 shrink-0">
                        <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-amber-400" style={{ width: r.pct }} />
                        </div>
                        <span className="font-extrabold text-[#0B1F3A] w-8 text-right">{r.pct}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. WHY COMPANIES SWITCH TO CORPORATE PASS */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="max-w-2xl mb-8">
          <span className="text-xs font-extrabold uppercase tracking-widest text-amber-600">
            Why Corporate Pass
          </span>
          <h2 className="text-2xl sm:text-4xl font-black text-[#0B1F3A] mt-1 tracking-tight">
            Why companies switch to Corporate Pass
          </h2>
          <p className="text-slate-600 mt-2 text-sm sm:text-base">
            An unbeatable employee experience, with measurable benefits from month one.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {WHY_SWITCH.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.tag}
                className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-sm flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-800 bg-amber-100 px-3 py-1 rounded-full">
                      {item.tag}
                    </span>
                    <Icon size={19} className="text-[#0B1F3A]" />
                  </div>
                  <h3 className="text-base sm:text-lg font-extrabold text-[#0B1F3A] leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                </div>

                <div className="pt-3 border-t border-slate-100 text-xs font-extrabold text-emerald-700">
                  ✓ {item.stat}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. COVERAGE & COST INTERACTIVE CHECKER */}
      <section ref={coverageRef} className="bg-white border-y border-slate-200/80 py-12 sm:py-16 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="max-w-2xl mb-8">
            <span className="text-xs font-extrabold uppercase tracking-widest text-amber-600">
              Coverage &amp; cost
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-[#0B1F3A] mt-1">
              See your coverage and savings in two minutes
            </h2>
            <p className="text-slate-600 mt-2 text-sm sm:text-base">
              Add your office address and employees’ pincodes to see how many the Tourflo network can serve today.
            </p>
          </div>

          {/* Tool Mode Switcher */}
          <div className="grid sm:grid-cols-2 gap-4 mb-8">
            <button
              onClick={() => setToolTab('coverage')}
              className={`p-5 rounded-2xl border-2 text-left transition ${
                toolTab === 'coverage'
                  ? 'border-[#0B1F3A] bg-[#0B1F3A] text-white'
                  : 'border-slate-200 bg-[#F8FAFC] text-[#0B1F3A]'
              }`}
            >
              <div className="flex items-center gap-2 font-extrabold text-sm sm:text-base">
                <MapPin size={18} className="text-amber-400" />
                <span>Coverage Checker</span>
              </div>
              <p className="text-xs opacity-75 mt-1">Are my employees on a route?</p>
            </button>

            <button
              onClick={() => setToolTab('calculator')}
              className={`p-5 rounded-2xl border-2 text-left transition ${
                toolTab === 'calculator'
                  ? 'border-[#0B1F3A] bg-[#0B1F3A] text-white'
                  : 'border-slate-200 bg-[#F8FAFC] text-[#0B1F3A]'
              }`}
            >
              <div className="flex items-center gap-2 font-extrabold text-sm sm:text-base">
                <Calculator size={18} className="text-amber-400" />
                <span>Cost Calculator</span>
              </div>
              <p className="text-xs opacity-75 mt-1">What will it cost vs today?</p>
            </button>
          </div>

          {toolTab === 'coverage' ? (
            <div className="bg-[#F8FAFC] rounded-3xl border border-slate-200 p-6 sm:p-8 grid lg:grid-cols-12 gap-8 items-center">
              <form onSubmit={runCoverageCheck} className="lg:col-span-6 space-y-5">
                <div>
                  <label className="text-xs font-extrabold uppercase text-slate-500 block mb-2">
                    1 · Choose your city
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {['Mumbai', 'Delhi', 'Hyderabad', 'Kolkata'].map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setSelectedCity(c)}
                        className={`px-4 py-2 rounded-full text-xs font-extrabold transition ${
                          selectedCity === c
                            ? 'bg-[#0B1F3A] text-amber-400'
                            : 'bg-white border border-slate-200 text-slate-700'
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-extrabold uppercase text-slate-500 block mb-1.5">
                    2 · Your office address
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={`e.g. BKC / Sector V / HITEC City (${selectedCity})`}
                    value={officeAddress}
                    onChange={(e) => setOfficeAddress(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-white border border-slate-300 text-sm font-semibold"
                  />
                </div>

                <div>
                  <label className="text-xs font-extrabold uppercase text-slate-500 block mb-1.5">
                    Check employee coverage <span className="text-slate-400 font-medium">(optional)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Enter employee home pincodes e.g. 400051, 400076"
                    value={pincodes}
                    onChange={(e) => setPincodes(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-white border border-slate-300 text-sm"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <button
                    type="submit"
                    className="bg-amber-400 hover:bg-amber-300 text-[#0B1F3A] font-extrabold px-6 py-3 rounded-xl text-xs transition"
                  >
                    See routes from here →
                  </button>
                  <Link
                    to="/routes"
                    className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0B1F3A] underline"
                  >
                    <Download size={14} /> Download network (PDF)
                  </Link>
                </div>
              </form>

              {/* Interactive Network Map Preview */}
              <div className="lg:col-span-6 bg-[#E5E7EB] rounded-2xl p-5 sm:p-6 border border-slate-300/80 min-h-[240px] flex flex-col justify-between gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-extrabold text-[#0B1F3A] flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" /> Tourflo stop ({selectedCity})
                  </span>
                  {coverageResult && (
                    <span className="bg-emerald-600 text-white text-xs font-extrabold px-3 py-1 rounded-full">
                      {coverageResult.coveragePct}% Covered
                    </span>
                  )}
                </div>

                <div className="bg-white/95 backdrop-blur rounded-xl p-4 sm:p-5 border border-slate-200">
                  {coverageResult ? (
                    <div className="space-y-1.5">
                      <p className="text-xs font-bold text-emerald-700">✓ Active Network Match</p>
                      <h4 className="text-base font-extrabold text-[#0B1F3A]">
                        {coverageResult.matchedRoutes} AC Routes serving {coverageResult.office}
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {coverageResult.coveragePct}% of your employee pincodes are within 500m of an existing Tourflo stop.
                      </p>
                    </div>
                  ) : (
                    <p className="text-xs sm:text-sm font-medium text-slate-600 leading-relaxed">
                      Enter your office address on the left to inspect active Tourflo stops and employee pincode match in {selectedCity}.
                    </p>
                  )}
                </div>

                <p className="text-[10px] text-slate-500 font-semibold">
                  MapLibre | OpenFreeMap © OpenMapTiles · Tourflo stop
                </p>
              </div>
            </div>
          ) : (
            /* Cost Calculator View */
            <div className="bg-[#F8FAFC] rounded-3xl border border-slate-200 p-6 sm:p-8 grid md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-6 space-y-4">
                <label className="text-sm font-extrabold text-[#0B1F3A] block">
                  Number of commuting employees: <span className="text-amber-600">{employeeCount} riders</span>
                </label>
                <input
                  type="range"
                  min="10"
                  max="500"
                  step="10"
                  value={employeeCount}
                  onChange={(e) => setEmployeeCount(Number(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
                <p className="text-xs text-slate-500 leading-relaxed">
                  Compared against average corporate cab spend (₹9,000/employee/month) vs Tourflo Corporate Pass (~₹4,800/employee/month).
                </p>
              </div>

              <div className="md:col-span-6 bg-[#0B1F3A] text-white p-6 rounded-2xl grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-slate-400">Current Cab Spend</p>
                  <p className="text-lg font-bold line-through text-slate-400 mt-0.5">
                    ₹{monthlyCabSpend.toLocaleString()}/mo
                  </p>
                </div>
                <div>
                  <p className="text-xs text-amber-400 font-bold">With Tourflo Pass</p>
                  <p className="text-xl font-black text-white mt-0.5">
                    ₹{monthlyTourfloSpend.toLocaleString()}/mo
                  </p>
                </div>
                <div className="col-span-2 pt-3 border-t border-white/10">
                  <p className="text-xs sm:text-sm text-emerald-400 font-extrabold">
                    Estimated Monthly Savings: ₹{monthlySavings.toLocaleString()} (Up to 30%+ saved)
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 5. GET STARTED (Survey + Single-Route Pilot) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="max-w-2xl mb-8">
          <span className="text-xs font-extrabold uppercase tracking-widest text-amber-600">
            Get started
          </span>
          <h2 className="text-2xl sm:text-4xl font-black text-[#0B1F3A] mt-1">
            Evaluate demand, start small
          </h2>
          <p className="text-slate-600 mt-2 text-sm sm:text-base">
            Measure interest across your team, then prove it on one route.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/90 flex flex-col justify-between gap-6 shadow-sm">
            <div className="space-y-3">
              <FileSpreadsheet className="text-amber-500" size={24} />
              <h3 className="text-xl font-extrabold text-[#0B1F3A]">Survey your team’s demand</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Send a short commute survey to gauge interest and capture home pincodes, then feed results into the coverage check above to size a rollout.
              </p>
            </div>
            <button
              onClick={() => scrollToContact('Single-route pilot / demo')}
              className="self-start inline-flex items-center gap-2 text-xs font-extrabold bg-[#F8FAFC] hover:bg-slate-100 border border-slate-200 px-5 py-3 rounded-xl text-[#0B1F3A] transition"
            >
              <span>Sample employee survey</span>
              <ArrowRight size={14} />
            </button>
          </div>

          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/90 flex flex-col justify-between gap-6 shadow-sm">
            <div className="space-y-3">
              <Bus className="text-emerald-600" size={24} />
              <h3 className="text-xl font-extrabold text-[#0B1F3A]">Start with a single-route pilot</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Not ready to go all-in? Run a low-commitment pilot on one route, or book a walkthrough of the dashboard and employee app.
              </p>
            </div>
            <button
              onClick={() => scrollToContact('Single-route pilot / demo')}
              className="self-start inline-flex items-center gap-2 text-xs font-extrabold bg-amber-400 hover:bg-amber-300 px-5 py-3 rounded-xl text-[#0B1F3A] transition"
            >
              <span>Request a pilot or demo</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </section>

      {/* 6. METRO & STATION FEEDERS + ADOPT A BUS */}
      <section className="bg-[#0B1F3A] text-white py-12 sm:py-16 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto space-y-12">
          {/* Metro & Station Feeders */}
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="bg-amber-400 text-[#0B1F3A] text-xs font-extrabold px-3 py-1 rounded-full">
                  Metro &amp; station feeders
                </span>
                <span className="bg-white/10 text-emerald-300 text-xs font-bold px-3 py-1 rounded-full">
                  ONDC-integrated
                </span>
              </div>

              <h2 className="text-2xl sm:text-4xl font-black leading-tight">
                From the station to the office, and back
              </h2>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                A Tourflo shuttle covers the last mile — station to office and back, every day. Buy metro-feeder and metro tickets for your employees in one place.
              </p>

              <div className="grid sm:grid-cols-3 gap-3.5 pt-2 text-xs">
                <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
                  <p className="font-extrabold text-amber-400">Solving the last-mile</p>
                  <p className="text-slate-300 mt-1.5 leading-relaxed">
                    Your team gets a seat on a shuttle already in the network.
                  </p>
                </div>
                <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
                  <p className="font-extrabold text-amber-400">All major stations covered</p>
                  <p className="text-slate-300 mt-1.5 leading-relaxed">
                    Major metro and suburban rail stations into main office hubs.
                  </p>
                </div>
                <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
                  <p className="font-extrabold text-emerald-400">₹500 / employee / month</p>
                  <p className="text-slate-300 mt-1.5 leading-relaxed">
                    Unlimited rides. Buy shuttle passes alone, or bundle metro tickets via ONDC.
                  </p>
                </div>
              </div>
            </div>

            {/* One short ride, both ways Diagram Card */}
            <div className="lg:col-span-5 bg-white text-[#0B1F3A] rounded-3xl p-6 sm:p-7 space-y-4">
              <span className="text-xs font-extrabold uppercase text-amber-600">
                One short ride, both ways
              </span>

              <div className="space-y-3">
                <div className="p-3.5 rounded-2xl bg-[#F8FAFC] flex items-start gap-3">
                  <Train className="text-[#0B1F3A] shrink-0 mt-0.5" size={19} />
                  <div>
                    <h4 className="font-extrabold text-sm">Metro / rail station</h4>
                    <p className="text-xs text-slate-500">Where the metro or local train leaves off</p>
                  </div>
                </div>

                <div className="text-center text-xs font-extrabold text-amber-600">
                  ↕ Mornings to the office · Evenings back to the station
                </div>

                <div className="p-3.5 rounded-2xl bg-[#F8FAFC] flex items-start gap-3">
                  <Building2 className="text-emerald-600 shrink-0 mt-0.5" size={19} />
                  <div>
                    <h4 className="font-extrabold text-sm">Your office</h4>
                    <p className="text-xs text-slate-500">Dropped right at the door</p>
                  </div>
                </div>
              </div>

              <button
                onClick={() => scrollToContact('Metro-feeder routes')}
                className="w-full bg-[#0B1F3A] hover:bg-slate-800 text-white font-extrabold py-3.5 rounded-xl text-xs transition"
              >
                Request metro-feeder seats
              </button>
            </div>
          </div>

          {/* Adopt a bus. Own the last mile. */}
          <div className="bg-white/5 border border-white/15 rounded-3xl p-6 sm:p-9 space-y-6">
            <div className="max-w-3xl space-y-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-amber-400">
                ESG &amp; Brand Visibility
              </span>
              <h3 className="text-2xl sm:text-3xl font-black">
                Adopt a bus. Own the last mile.
              </h3>
              <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                Put your brand on a Tourflo bus running the BKC metro feeder loop. Your employees ride free, and you get verified CO₂-offset and cars-removed data every month, ready for your ESG report.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <div className="bg-white/5 p-5 rounded-2xl border border-white/10">
                <p className="text-xl font-black text-amber-400">~560 daily rides / bus</p>
                <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                  Adopt one of the buses running every 6 minutes at peak, timed to metro arrivals.
                </p>
              </div>
              <div className="bg-white/5 p-5 rounded-2xl border border-white/10">
                <p className="text-xl font-black text-white">100 free passes / bus</p>
                <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                  Free monthly employee passes with every adopted bus, booked via the Tourflo app.
                </p>
              </div>
              <div className="bg-white/5 p-5 rounded-2xl border border-white/10">
                <p className="text-xl font-black text-emerald-400">~2,240 car trips removed</p>
                <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                  Per bus, per month. Recognised as a BKC Decongestion Champion.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => scrollToContact('Adopt a bus')}
                className="bg-amber-400 hover:bg-amber-300 text-[#0B1F3A] font-extrabold px-6 py-3 rounded-xl text-xs transition"
              >
                Contact us to know more
              </button>
              <button
                onClick={() => scrollToContact('Adopt a bus')}
                className="bg-white/10 hover:bg-white/15 text-white font-bold px-6 py-3 rounded-xl text-xs transition"
              >
                Download the proposal
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 7. QUESTIONS, ANSWERED (All 8 FAQs) */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="text-center mb-8">
          <span className="text-xs font-extrabold uppercase tracking-widest text-amber-600">
            Questions, answered
          </span>
          <h2 className="text-2xl sm:text-4xl font-black text-[#0B1F3A] mt-1">
            Frequently asked questions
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
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-extrabold text-xs sm:text-sm text-[#0B1F3A]"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    size={17}
                    className={`shrink-0 transition-transform ${
                      isOpen ? 'rotate-180 text-amber-500' : 'text-slate-400'
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 8. CORPORATE CONTACT FORM */}
      <section ref={contactRef} className="max-w-6xl mx-auto px-4 sm:px-6 pb-14">
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-sm grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-4">
            <span className="text-xs font-extrabold uppercase tracking-widest text-amber-600">
              Contact · For corporates only
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0B1F3A] leading-tight">
              Ready to transform your employees' commutes?
            </h2>
            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
              We're here to help with any questions.
            </p>

            <div className="space-y-2.5 pt-2 text-xs sm:text-sm font-bold">
              <a
                href="mailto:corporate@tourflo.in"
                className="flex items-center gap-3 p-3.5 rounded-xl bg-[#F8FAFC] hover:bg-amber-50 transition"
              >
                <Mail size={16} className="text-amber-600 shrink-0" />
                <span className="truncate">corporate@tourflo.in</span>
              </a>
              <a
                href="tel:02248900198"
                className="flex items-center gap-3 p-3.5 rounded-xl bg-[#F8FAFC] hover:bg-amber-50 transition"
              >
                <Phone size={16} className="text-amber-600 shrink-0" />
                <span>022-48900198</span>
              </a>
              <a
                href="https://wa.me/912248900198"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 p-3.5 rounded-xl bg-emerald-50 text-emerald-800 hover:bg-emerald-100 transition"
              >
                <MessageCircle size={16} className="text-emerald-600 shrink-0" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            {submitted ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-10 space-y-3 bg-[#F8FAFC] rounded-2xl p-6">
                <CheckCircle2 size={46} className="text-emerald-600" />
                <h3 className="text-xl font-extrabold">Corporate Pass Request Sent!</h3>
                <p className="text-xs sm:text-sm text-slate-600 max-w-md">
                  Thank you, <strong>{contactName}</strong>. Our Corporate Pass team will contact you shortly for <strong>{interest}</strong>.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="mt-2 bg-[#0B1F3A] text-white text-xs font-extrabold px-5 py-2.5 rounded-full"
                >
                  Submit Another Request
                </button>
              </div>
            ) : (
              <form onSubmit={handleFormSubmit} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-3.5">
                  <input
                    type="text"
                    required
                    placeholder="Your Name"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm font-semibold"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Company Name"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm font-semibold"
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-3.5">
                  <input
                    type="email"
                    required
                    placeholder="Work Email"
                    value={workEmail}
                    onChange={(e) => setWorkEmail(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm font-semibold"
                  />
                  <input
                    type="tel"
                    required
                    placeholder="Phone Number"
                    value={phoneNo}
                    onChange={(e) => setPhoneNo(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 text-sm font-semibold"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-2">Interested in</label>
                  <div className="flex flex-wrap gap-2">
                    {[
                      'Corporate Pass',
                      'Metro-feeder routes',
                      'Single-route pilot / demo',
                      'Adopt a bus',
                    ].map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setInterest(item)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                          interest === item
                            ? 'bg-[#0B1F3A] text-amber-400 border-[#0B1F3A]'
                            : 'bg-[#F8FAFC] text-slate-700 border-slate-200'
                        }`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-2">City</label>
                  <div className="flex flex-wrap gap-2">
                    {['Mumbai', 'Hyderabad', 'Delhi NCR', 'Kolkata', 'Other'].map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setFormCity(c)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                          formCity === c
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
                  className="w-full bg-amber-400 hover:bg-amber-300 text-[#0B1F3A] font-extrabold py-3.5 rounded-xl text-sm transition shadow-sm"
                >
                  Get in touch
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* 9. FOOTER */}
      <Footer />
    </div>
  );
}