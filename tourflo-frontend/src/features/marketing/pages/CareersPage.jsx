import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Terminal,
  Briefcase,
  X,
  ShieldCheck,
  Bus,
  Code2,
  Globe,
  Maximize2,
  Copy,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import apiClient from '../../../api/apiClient';

const WHY_TOURFLO = [
  {
    num: '01',
    title: 'A real-world problem, at national scale.',
    desc: "Millions of people across India need to get to work every day. That's what you're solving.",
  },
  {
    num: '02',
    title: 'Ownership, not tickets.',
    desc: 'Take a problem from idea to shipped, and keep owning it after.',
  },
  {
    num: '03',
    title: 'AI in how we work, not just the pitch.',
    desc: "We build our own AI tools and put them in every team's workflow.",
  },
  {
    num: '04',
    title: 'Fast-moving, product-focused culture.',
    desc: 'Collaborative and close to the ground. You sit next to the ops, support and product people who use what you build.',
  },
];

const CULTURE_PHOTOS = [
  {
    id: 1,
    tag: 'Weekday Floor',
    caption: 'Live dispatch & route optimization war-room during morning peak.',
    url: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 2,
    tag: 'Tourflo Cricket League',
    caption: 'Friday night turf cricket with engineering, ops, and bus captains.',
    url: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 3,
    tag: 'Holi at HQ',
    caption: 'Colours, thandai, and zero staging after the morning shuttle rush.',
    url: 'https://images.unsplash.com/photo-1551887373-3c5bd224f6e2?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 4,
    tag: "Women's Day",
    caption: 'Celebrating the women leading Tourflo product, safety & fleet ops.',
    url: 'https://images.unsplash.com/photo-1573164713988-8665fc963095?auto=format&fit=crop&w=900&q=80',
  },
];

const ENGINEERING_ROLES = [
  {
    id: 'backend-java',
    title: 'Senior Backend Engineer (Java / Spring Boot)',
    location: 'Full-time · On-site in Mumbai',
    team: 'Core Routing & Payments',
    brief:
      'Architect sub-second seat locking, dynamic dispatch algorithms, and high-throughput ledger pipelines powering 20M+ annual AC bus & tour bookings.',
    assignment: 'Build a concurrency-safe 60-second seat reservation & instant cancellation engine.',
  },
  {
    id: 'ai-systems',
    title: 'Applied AI & Agentic Systems Engineer',
    location: 'Full-time · On-site in Mumbai',
    team: 'AI & Autonomous Ops',
    brief:
      'Build internal AI agents for live route demand forecasting, ADAS driver safety telemetry, and automated commuter support across 1,200+ buses.',
    assignment: 'Design an MCP-connected route occupancy optimizer using historical commuter pings.',
  },
  {
    id: 'frontend-react',
    title: 'Product Frontend Engineer (React / Mobile Web)',
    location: 'Full-time · On-site in Mumbai',
    team: 'Consumer & Corporate Experience',
    brief:
      'Craft zero-latency booking flows, live GPS bus tracking maps, and enterprise HR dashboards used daily by thousands of commuters.',
    assignment: 'Build an interactive live seat-map & multi-city route filter with smooth state transitions.',
  },
];

const NON_ENG_ROLES = [
  {
    id: 'fleet-ops',
    title: 'City Fleet & Tour Operations Lead',
    location: 'Mumbai · Delhi NCR · Kolkata · Hyderabad',
    team: 'Ground Operations',
    brief:
      'Own 99.99% on-time departures, captain onboarding, pre-trip bus audits, and outstation tour logistics.',
  },
  {
    id: 'b2b-corp',
    title: 'Enterprise Sales Manager — Tourflo Corporate',
    location: 'Mumbai · Hyderabad',
    team: 'Corporate B2B',
    brief:
      'Partner with IT parks, GCCs, and Fortune 500 admin teams to transition employee commutes to Tourflo AC shuttles.',
  },
  {
    id: 'cx-support',
    title: 'Commuter Experience & Live Control Specialist',
    location: 'Mumbai · Kolkata',
    team: 'Customer Support',
    brief:
      'Monitor live GPS corridors during peak hours and resolve rider reschedules or backup bus dispatches in under 60 seconds.',
  },
];

export default function CareersPage() {
  const engRef = useRef(null);
  const nonEngRef = useRef(null);

  const [selectedRole, setSelectedRole] = useState(ENGINEERING_ROLES[0]);
  const [enlargedPhoto, setEnlargedPhoto] = useState(null);
  const [showSignInModal, setShowSignInModal] = useState(false);
  const [copiedMcp, setCopiedMcp] = useState(false);

  // Tour & Travel Candidate Sign-In State
  const [authProvider, setAuthProvider] = useState('GitHub');
  const [candidateName, setCandidateName] = useState('');
  const [candidateEmail, setCandidateEmail] = useState('');
  const [candidatePhone, setCandidatePhone] = useState('');
  const [preferredCity, setPreferredCity] = useState('Mumbai');
  const [domainTrack, setDomainTrack] = useState('Engineering & AI');
  const [experienceYears, setExperienceYears] = useState('1–3 Years');
  const [travelMobilityExp, setTravelMobilityExp] = useState('');
  const [signedInUser, setSignedInUser] = useState(null);

  const handleCopyMcp = () => {
    navigator.clipboard?.writeText('npx @tourflo/careers-mcp connect --role=' + selectedRole.id);
    setCopiedMcp(true);
    setTimeout(() => setCopiedMcp(false), 2500);
  };

  const handleSignInSubmit = async (e) => {
    e.preventDefault();
    try {
      await apiClient.post('/tours/service-request', {
        serviceType: 'CAREERS_SIGNIN',
        customerName: `${candidateName} (${authProvider})`,
        phoneOrEmail: `${candidateEmail} | ${candidatePhone}`,
        city: preferredCity,
        details: `Track: ${domainTrack} | Exp: ${experienceYears} | Role: ${selectedRole.title} | Tour/Mobility Note: ${travelMobilityExp}`,
      });
      setSignedInUser({
        name: candidateName,
        track: domainTrack,
        city: preferredCity,
      });
      setShowSignInModal(false);
    } catch (err) {
      alert('Sign in / profile submission failed. Please try again later.');
    }
  };

  return (
    <div className="bg-[#0B1F3A] text-white min-h-screen overflow-x-hidden">
      {/* 1. COMPACT CAREERS SUB-HEADER */}
      <div className="border-b border-white/10 bg-[#0B1F3A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-12 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Link to="/routes" className="text-lg font-extrabold tracking-tight text-white">
              tour<span className="text-amber-400">flo</span>
            </Link>
            <span className="text-slate-600">|</span>
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">careers</span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 text-xs font-bold">
            <button
              onClick={() => engRef.current?.scrollIntoView({ behavior: 'smooth' })}
              className="hidden sm:inline-flex px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/15 text-white transition"
            >
              Engineering
            </button>
            <button
              onClick={() => nonEngRef.current?.scrollIntoView({ behavior: 'smooth' })}
              className="hidden sm:inline-flex px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/15 text-white transition"
            >
              Operations &amp; B2B
            </button>
            <button
              onClick={() => setShowSignInModal(true)}
              className="px-4 py-1.5 rounded-full bg-amber-400 text-[#0B1F3A] font-extrabold hover:bg-amber-300 transition"
            >
              {signedInUser ? `Hi, ${signedInUser.name.split(' ')[0]} ✓` : 'Sign in →'}
            </button>
          </div>
        </div>
      </div>

      {/* 2. BALANCED SPLIT HERO */}
      <section className="pt-5 pb-9 sm:pt-6 sm:pb-10 px-4 sm:px-6 relative overflow-hidden border-b border-white/10">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-7 lg:gap-10 items-center relative z-10">
          {/* Left Mission Copy */}
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-amber-400">
              <Sparkles size={14} /> Careers at Tourflo
            </span>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-[1.08]">
              Build how Indian cities{' '}
              <span className="text-amber-400">get to work.</span>
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
              Tourflo runs India’s daily home-to-office commute &amp; outstation AC tour network across metros at{' '}
              <span className="text-amber-400 font-extrabold">20+ million bookings annually</span>. Join the team building the systems powering urban mobility.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={() => engRef.current?.scrollIntoView({ behavior: 'smooth' })}
                className="bg-amber-400 hover:bg-amber-300 text-[#0B1F3A] font-extrabold px-5 py-3 rounded-xl text-xs sm:text-sm transition"
              >
                Engineering Roles
              </button>
              <button
                onClick={() => nonEngRef.current?.scrollIntoView({ behavior: 'smooth' })}
                className="bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold px-5 py-3 rounded-xl text-xs sm:text-sm transition"
              >
                Non-Engineering Roles
              </button>
            </div>
          </div>

          {/* Right Compact Fleet Visual Card */}
          <div className="lg:col-span-5">
            <div className="relative rounded-3xl overflow-hidden shadow-xl border border-white/15 h-56 sm:h-68">
              <img
                src="https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1000&q=80"
                alt="Tourflo AC Commute"
                className="w-full h-full object-cover brightness-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F3A] via-transparent to-transparent p-5 flex flex-col justify-end">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-400">
                  Mumbai · Delhi NCR · Kolkata · Hyderabad
                </span>
                <p className="text-sm font-bold text-white mt-0.5">
                  Lean team · High ownership · Real-world scale
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. WHY TOURFLO (01 - 04) */}
      <section className="bg-white text-[#0B1F3A] py-10 sm:py-12 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mb-7">
            <span className="text-xs font-extrabold uppercase tracking-widest text-amber-600">
              Why Tourflo
            </span>
            <h2 className="text-2xl sm:text-4xl font-black mt-1 tracking-tight">
              Lean team. Real systems. Things that move.
            </h2>
            <p className="text-slate-600 text-xs sm:text-sm mt-2 leading-relaxed">
              You own things end to end—the app people open before their commute, the buses that show up on time, and the payments that have to be right.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {WHY_TOURFLO.map((item) => (
              <div
                key={item.num}
                className="p-5 rounded-2xl bg-[#F8FAFC] border border-slate-200/80 hover:border-amber-400 transition"
              >
                <span className="text-xs font-black text-amber-600">{item.num}</span>
                <h3 className="text-base font-extrabold text-[#0B1F3A] mt-2 leading-snug">{item.title}</h3>
                <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. LIFE AT TOURFLO GALLERY */}
      <section className="bg-[#0B1F3A] text-white py-10 sm:py-12 px-4 sm:px-6 border-y border-white/10">
        <div className="max-w-7xl mx-auto">
          <p className="text-slate-200 text-sm sm:text-base max-w-3xl mb-6 leading-relaxed font-medium">
            The floor on a normal weekday, and life off it: cricket, Holi, Women&apos;s Day.{' '}
            <span className="text-amber-400 font-extrabold">Hover for colour, click a photo to enlarge.</span>
          </p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CULTURE_PHOTOS.map((photo) => (
              <div
                key={photo.id}
                onClick={() => setEnlargedPhoto(photo)}
                className="group cursor-pointer relative rounded-2xl overflow-hidden border border-white/15 bg-slate-900 h-56 shadow-md"
              >
                <img
                  src={photo.url}
                  alt={photo.tag}
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent p-4 flex flex-col justify-between">
                  <div className="flex justify-between items-center">
                    <span className="bg-black/65 backdrop-blur text-amber-400 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full">
                      {photo.tag}
                    </span>
                    <Maximize2 size={15} className="text-white/75 group-hover:text-amber-400 transition" />
                  </div>
                  <p className="text-xs text-slate-100 font-semibold leading-snug">
                    {photo.caption}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. OPEN ROLES TRACKS + HOW WE HIRE */}
      <section className="bg-white text-[#0B1F3A] py-10 sm:py-12 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto space-y-12">
          {/* 2 Track Cards */}
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-amber-600">
              Open roles
            </span>
            <h2 className="text-2xl sm:text-4xl font-black mt-1 tracking-tight">
              Where you&apos;d come in.
            </h2>

            <div className="grid md:grid-cols-2 gap-5 mt-6">
              <div className="p-6 rounded-3xl bg-[#0B1F3A] text-white flex flex-col justify-between gap-5">
                <div>
                  <Terminal className="text-amber-400 mb-3" size={26} />
                  <h3 className="text-xl sm:text-2xl font-extrabold">Engineering &amp; AI</h3>
                  <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
                    Build the app, the pipelines, and the systems behind every ride. Apply directly with your coding agent.
                  </p>
                </div>
                <button
                  onClick={() => engRef.current?.scrollIntoView({ behavior: 'smooth' })}
                  className="self-start bg-amber-400 hover:bg-amber-300 text-[#0B1F3A] font-extrabold px-5 py-2.5 rounded-xl text-xs transition inline-flex items-center gap-2"
                >
                  <span>See engineering roles</span>
                  <ArrowRight size={14} />
                </button>
              </div>

              <div className="p-6 rounded-3xl bg-[#F8FAFC] border border-slate-200 flex flex-col justify-between gap-5">
                <div>
                  <Briefcase className="text-[#0B1F3A] mb-3" size={26} />
                  <h3 className="text-xl sm:text-2xl font-extrabold text-[#0B1F3A]">Non-engineering roles</h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
                    Corporate B2B, Ground Operations, Customer Support, Marketing, Finance &amp; HR across metros.
                  </p>
                </div>
                <button
                  onClick={() => nonEngRef.current?.scrollIntoView({ behavior: 'smooth' })}
                  className="self-start bg-[#0B1F3A] hover:bg-slate-800 text-white font-extrabold px-5 py-2.5 rounded-xl text-xs transition inline-flex items-center gap-2"
                >
                  <span>View operations &amp; B2B roles</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </div>

          {/* How We Hire (MCP Workflow) */}
          <div className="bg-[#F8FAFC] rounded-3xl border border-slate-200 p-6 sm:p-8">
            <div className="max-w-3xl">
              <span className="text-xs font-extrabold uppercase tracking-widest text-amber-600">
                How we hire
              </span>
              <h2 className="text-2xl sm:text-3xl font-black mt-1 tracking-tight">
                Apply with your coding agent.
              </h2>
              <p className="text-slate-600 text-xs sm:text-sm mt-2 leading-relaxed">
                Sign in, point your agent at our MCP server, and complete a real Tourflo-shaped take-home problem. We review both the code and your workflow.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-4 mt-6">
              {[
                {
                  step: '01',
                  title: 'Sign in',
                  desc: 'GitHub or LinkedIn to prefill your Tourflo candidate profile.',
                },
                {
                  step: '02',
                  title: 'Connect agent to MCP',
                  desc: 'Claude Code, Cursor, or Claude Desktop handles profile & assignment tools.',
                },
                {
                  step: '03',
                  title: 'Solve a real assignment',
                  desc: 'A genuine Tourflo mobility problem solved the way you actually work.',
                },
              ].map((s) => (
                <div
                  key={s.step}
                  className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm"
                >
                  <span className="inline-block bg-amber-400 text-[#0B1F3A] text-xs font-black px-2.5 py-0.5 rounded-full">
                    {s.step}
                  </span>
                  <h3 className="text-base font-extrabold mt-3">{s.title}</h3>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-5 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs font-extrabold text-slate-700">
                No take-home theatre. Just real engineering done the way our team ships.
              </p>
              <button
                onClick={() => setShowSignInModal(true)}
                className="bg-[#0B1F3A] text-amber-400 font-extrabold px-5 py-2.5 rounded-xl text-xs self-start"
              >
                Sign in &amp; Start Assignment →
              </button>
            </div>
          </div>

          {/* 6. OPEN ENGINEERING ROLES */}
          <div ref={engRef} className="scroll-mt-32">
            <span className="text-xs font-extrabold uppercase tracking-widest text-amber-600">
              Engineering
            </span>
            <h2 className="text-2xl sm:text-3xl font-black mt-0.5">
              Open engineering roles.
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Full-time &amp; on-site in Mumbai. Select a role to view the brief.
            </p>

            <div className="grid lg:grid-cols-12 gap-6 mt-6">
              <div className="lg:col-span-5 space-y-2.5">
                {ENGINEERING_ROLES.map((role) => {
                  const active = selectedRole.id === role.id;
                  return (
                    <button
                      key={role.id}
                      onClick={() => setSelectedRole(role)}
                      className={`w-full text-left p-4 rounded-2xl border-2 transition ${active
                          ? 'bg-[#0B1F3A] text-white border-[#0B1F3A] shadow-md'
                          : 'bg-white border-slate-200 hover:border-amber-400'
                        }`}
                    >
                      <span className="text-[10px] font-extrabold uppercase text-amber-500 tracking-wider">
                        {role.team}
                      </span>
                      <h3 className="text-sm sm:text-base font-extrabold mt-1">{role.title}</h3>
                      <p className="text-xs opacity-75 mt-0.5">{role.location}</p>
                    </button>
                  );
                })}
              </div>

              <div className="lg:col-span-7">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={selectedRole.id}
                    initial={{ opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -12 }}
                    transition={{ duration: 0.2 }}
                    className="bg-[#F8FAFC] rounded-3xl border border-slate-200 p-6 sm:p-7 flex flex-col justify-between h-full"
                  >
                    <div>
                      <span className="text-[11px] font-extrabold bg-amber-100 text-amber-800 px-3 py-1 rounded-full">
                        {selectedRole.location}
                      </span>
                      <h3 className="text-xl sm:text-2xl font-extrabold mt-3">{selectedRole.title}</h3>
                      <p className="text-xs sm:text-sm text-slate-600 mt-2.5 leading-relaxed">{selectedRole.brief}</p>

                      <div className="mt-4 p-4 rounded-2xl bg-white border border-slate-200">
                        <p className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">
                          Take-Home MCP Problem Preview
                        </p>
                        <p className="text-xs sm:text-sm font-bold text-[#0B1F3A] mt-1">
                          {selectedRole.assignment}
                        </p>
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-200 flex flex-wrap items-center gap-3">
                      <button
                        onClick={() => {
                          setDomainTrack('Engineering & AI');
                          setShowSignInModal(true);
                        }}
                        className="bg-amber-400 hover:bg-amber-300 text-[#0B1F3A] font-extrabold px-5 py-2.5 rounded-xl text-xs transition"
                      >
                        Sign in to Apply
                      </button>
                      <button
                        onClick={handleCopyMcp}
                        className="inline-flex items-center gap-1.5 bg-white border border-slate-300 text-slate-800 font-bold px-4 py-2.5 rounded-xl text-xs hover:bg-slate-100 transition"
                      >
                        <Copy size={14} />
                        <span>{copiedMcp ? 'MCP Command Copied!' : 'Copy MCP Command'}</span>
                      </button>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Non-Engineering Roles */}
          <div ref={nonEngRef} className="scroll-mt-32 pt-8 border-t border-slate-200">
            <h3 className="text-xl sm:text-2xl font-black text-[#0B1F3A] mb-5">
              Tour &amp; Travel Operations, B2B &amp; Support Roles
            </h3>
            <div className="grid md:grid-cols-3 gap-4">
              {NON_ENG_ROLES.map((r) => (
                <div
                  key={r.id}
                  className="p-5 rounded-2xl border border-slate-200 bg-white flex flex-col justify-between shadow-sm hover:border-amber-400 transition"
                >
                  <div>
                    <span className="text-[10px] font-extrabold uppercase text-amber-600">{r.team}</span>
                    <h4 className="text-base sm:text-lg font-extrabold mt-1.5">{r.title}</h4>
                    <p className="text-xs text-slate-500 mt-1">{r.location}</p>
                    <p className="text-xs text-slate-600 mt-2.5 leading-relaxed">{r.brief}</p>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedRole(r);
                      setDomainTrack('Tour & Fleet Ops');
                      setShowSignInModal(true);
                    }}
                    className="mt-4 self-start text-xs font-extrabold text-[#0B1F3A] underline hover:text-amber-600"
                  >
                    Sign in &amp; Apply →
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. CAREERS FOOTER */}
      <footer className="bg-[#08172B] text-slate-300 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between pb-7 border-b border-white/10 gap-4">
            <div>
              <Link to="/routes" className="text-2xl font-extrabold tracking-tight text-white">
                tour<span className="text-amber-400">flo</span>
              </Link>
              <p className="text-xs sm:text-sm font-bold text-white mt-1">
                The daily home-to-office commute &amp; tour network.
              </p>
              <p className="text-xs text-amber-400 font-semibold mt-0.5">
                Mumbai · Delhi NCR · Kolkata · Hyderabad
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                to="/routes"
                className="bg-amber-400 text-[#0B1F3A] text-xs font-extrabold px-5 py-2.5 rounded-full"
              >
                Download the app
              </Link>
              <span className="inline-flex items-center gap-1.5 bg-white/5 border border-white/10 px-3.5 py-2 rounded-full text-xs font-bold text-emerald-400">
                <ShieldCheck size={14} /> ISO 27001:2022 Certified
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-6 py-8 text-xs">
            <div>
              <h4 className="text-white font-extrabold uppercase tracking-wider mb-3">Support</h4>
              <ul className="space-y-2 text-slate-400 font-medium">
                <li><Link to="/corporate" className="hover:text-amber-400">Contact Us</Link></li>
                <li><Link to="/how-it-works" className="hover:text-amber-400">Customer Guidelines</Link></li>
                <li><Link to="/how-it-works" className="hover:text-amber-400">FAQs</Link></li>
                <li><Link to="/how-it-works" className="hover:text-amber-400">How It Works</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-extrabold uppercase tracking-wider mb-3">Company</h4>
              <ul className="space-y-2 text-slate-400 font-medium">
                <li><Link to="/careers" className="hover:text-amber-400">Careers</Link></li>
                <li><Link to="/how-it-works" className="hover:text-amber-400">Privacy Policy</Link></li>
                <li><Link to="/how-it-works" className="hover:text-amber-400">Refunds &amp; Cancellation</Link></li>
                <li><Link to="/corporate-pass" className="hover:text-amber-400">Subscription Policy</Link></li>
                <li><Link to="/how-it-works" className="hover:text-amber-400">Terms &amp; Conditions</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-extrabold uppercase tracking-wider mb-3">Tourflo Mobility</h4>
              <ul className="space-y-2 text-slate-400 font-medium">
                <li><Link to="/routes" className="hover:text-amber-400">Available AC Bus Routes</Link></li>
                <li><Link to="/rentals" className="hover:text-amber-400">Bus &amp; Outstation Rentals</Link></li>
                <li><Link to="/luxe-cabs" className="hover:text-amber-400">LUXE Cabs</Link></li>
                <li><Link to="/corporate" className="hover:text-amber-400">Tourflo Corporate</Link></li>
              </ul>
            </div>
          </div>

          <div className="pt-6 border-t border-white/10 text-xs text-slate-500">
            © 2026 Tourflo. All rights reserved.
          </div>
        </div>
      </footer>

      {/* SIGN IN MODAL */}
      <AnimatePresence>
        {showSignInModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 16 }}
              className="bg-white text-[#0B1F3A] rounded-2xl max-w-lg w-full p-6 shadow-2xl my-4"
            >
              <div className="flex justify-between items-start border-b pb-3">
                <div>
                  <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full">
                    <Bus size={12} /> Tourflo Careers Portal
                  </span>
                  <h3 className="text-lg font-extrabold mt-1">Sign in to Tourflo Careers</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Complete your candidate profile to unlock MCP assignment &amp; interviews.
                  </p>
                </div>
                <button onClick={() => setShowSignInModal(false)} className="p-1.5 hover:bg-slate-100 rounded-full">
                  <X size={18} />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5 mt-4">
                {[
                  { id: 'GitHub', icon: Code2, label: 'GitHub' },
                  { id: 'LinkedIn', icon: Globe, label: 'LinkedIn' },
                ].map((p) => {
                  const Icon = p.icon;
                  const active = authProvider === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setAuthProvider(p.id)}
                      className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-extrabold transition ${active
                          ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                        }`}
                    >
                      <Icon size={15} />
                      <span>Continue with {p.label}</span>
                    </button>
                  );
                })}
              </div>

              <form onSubmit={handleSignInSubmit} className="mt-4 space-y-3">
                <div className="grid sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[11px] font-bold text-slate-500 block mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      placeholder="Enter your name"
                      value={candidateName}
                      onChange={(e) => setCandidateName(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm font-semibold"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-500 block mb-1">Mobile Number</label>
                    <input
                      type="tel"
                      required
                      placeholder="9876543210"
                      value={candidatePhone}
                      onChange={(e) => setCandidatePhone(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm font-semibold"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-500 block mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="you@domain.com"
                    value={candidateEmail}
                    onChange={(e) => setCandidateEmail(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm font-semibold"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block mb-1">Department</label>
                    <select
                      value={domainTrack}
                      onChange={(e) => setDomainTrack(e.target.value)}
                      className="w-full px-2.5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold bg-white"
                    >
                      <option>Engineering &amp; AI</option>
                      <option>Tour &amp; Fleet Ops</option>
                      <option>Corporate B2B</option>
                      <option>LUXE Cabs &amp; Rentals</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block mb-1">Base City</label>
                    <select
                      value={preferredCity}
                      onChange={(e) => setPreferredCity(e.target.value)}
                      className="w-full px-2.5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold bg-white"
                    >
                      <option>Mumbai</option>
                      <option>Delhi NCR</option>
                      <option>Kolkata</option>
                      <option>Hyderabad</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block mb-1">Experience</label>
                    <select
                      value={experienceYears}
                      onChange={(e) => setExperienceYears(e.target.value)}
                      className="w-full px-2.5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold bg-white"
                    >
                      <option>Fresher / 0–1 Yr</option>
                      <option>1–3 Years</option>
                      <option>3–6 Years</option>
                      <option>6+ Years</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-500 block mb-1">
                    Mobility Experience or GitHub/Portfolio Link
                  </label>
                  <textarea
                    rows="2"
                    required
                    placeholder="e.g. Built Spring Boot + React travel booking systems..."
                    value={travelMobilityExp}
                    onChange={(e) => setTravelMobilityExp(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm font-medium"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-amber-400 hover:bg-amber-300 text-[#0B1F3A] font-extrabold py-3 rounded-xl text-xs sm:text-sm transition"
                >
                  Sign in &amp; Submit Tourflo Profile
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ENLARGED CULTURE PHOTO LIGHTBOX */}
      <AnimatePresence>
        {enlargedPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setEnlargedPhoto(null)}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-2xl w-full bg-slate-900 rounded-2xl overflow-hidden border border-white/15 shadow-2xl"
            >
              <img src={enlargedPhoto.url} alt={enlargedPhoto.tag} className="w-full max-h-[65vh] object-cover" />
              <div className="p-4 sm:p-5 flex items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-extrabold text-amber-400">{enlargedPhoto.tag}</span>
                  <p className="text-xs sm:text-sm text-white mt-0.5">{enlargedPhoto.caption}</p>
                </div>
                <button
                  onClick={() => setEnlargedPhoto(null)}
                  className="px-4 py-2 rounded-full bg-white/10 text-xs font-bold hover:bg-white/20 shrink-0"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}