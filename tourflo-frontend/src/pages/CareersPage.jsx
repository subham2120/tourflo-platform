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
import apiClient from '../api/apiClient';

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

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] },
  }),
};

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
      alert('Sign in / profile save karne mein error aaya, backend check karein.');
    }
  };

  return (
    <div className="bg-[#061D33] text-white min-h-screen overflow-x-hidden">
      {/* 1. CAREERS SUB-HEADER */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="border-b border-white/10 bg-[#061D33]/90 backdrop-blur-md sticky top-20 z-30 mt-4"
      >
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/routes" className="text-2xl font-extrabold tracking-tight text-white">
              tour<span className="text-amber-400">flo</span>
            </Link>
            <span className="text-slate-600 text-lg">|</span>
            <span className="text-base font-bold text-slate-300 tracking-wide">careers</span>
          </div>

          <div className="flex items-center gap-3 text-sm font-bold">
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => engRef.current?.scrollIntoView({ behavior: 'smooth' })}
              className="hidden sm:inline-flex px-4 py-2 rounded-full bg-white/10 hover:bg-white/15 text-white transition"
            >
              Engineering roles
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => nonEngRef.current?.scrollIntoView({ behavior: 'smooth' })}
              className="hidden sm:inline-flex px-4 py-2 rounded-full bg-white/10 hover:bg-white/15 text-white transition"
            >
              Non-engineering roles
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowSignInModal(true)}
              className="px-5 py-2 rounded-full bg-amber-400 text-slate-950 font-extrabold hover:bg-amber-300 shadow-lg shadow-amber-400/20 transition"
            >
              {signedInUser ? `Hi, ${signedInUser.name.split(' ')[0]} ✓` : 'Sign in →'}
            </motion.button>
          </div>
        </div>
      </motion.div>

      {/* 2. HERO SECTION */}
      <section className="relative py-16 md:py-24 px-6 overflow-hidden">
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[44rem] h-[24rem] bg-amber-400/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-[#041322] to-transparent pointer-events-none" />

        <div className="max-w-5xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="relative max-w-3xl mx-auto rounded-[2rem] overflow-hidden shadow-2xl border border-white/15"
          >
            <motion.img
              initial={{ scale: 1.12 }}
              animate={{ scale: 1 }}
              transition={{ duration: 1.4, ease: 'easeOut' }}
              src="https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1200&q=80"
              alt="Tourflo AC Commute"
              className="w-full h-80 sm:h-[26rem] object-cover brightness-75"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#061D33]/95 via-black/35 to-transparent flex flex-col items-center justify-center p-8">
              <motion.h1
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.6 }}
                className="text-5xl sm:text-7xl font-extrabold tracking-tight leading-[1.05] text-white drop-shadow-lg"
              >
                Build how Indian <br />
                cities <span className="text-amber-400">get to work.</span>
              </motion.h1>

              <motion.div
                animate={{ y: [0, 8, 0] }}
                transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
                className="mt-8 flex flex-col items-center"
              >
                <span className="text-xs font-extrabold tracking-[0.28em] uppercase text-slate-300">
                  SCROLL
                </span>
                <div className="w-0.5 h-7 bg-amber-400 mt-2 rounded-full" />
              </motion.div>
            </div>
          </motion.div>

          {/* Editorial Mission Copy */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={fadeUp}
            className="max-w-3xl mx-auto text-left mt-16 space-y-6"
          >
            <span className="inline-flex items-center gap-1.5 text-sm font-extrabold uppercase tracking-[0.22em] text-amber-400">
              <Sparkles size={15} /> CAREERS
            </span>
            <p className="text-xl sm:text-3xl font-semibold text-slate-100 leading-relaxed">
              Tourflo runs the best daily home-to-office commute & outstation AC tour network across Indian metros, now at{' '}
              <span className="text-amber-400 font-extrabold">20+ million bookings annually</span>. We’re solving a real-world problem that impacts millions every day. Join the team that builds the systems powering efficient operations and a great customer experience, at a fast-growing company shaping Indian urban mobility.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-3">
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => engRef.current?.scrollIntoView({ behavior: 'smooth' })}
                className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold px-8 py-4 rounded-full text-base shadow-xl shadow-amber-400/20 transition"
              >
                Engineering roles
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => nonEngRef.current?.scrollIntoView({ behavior: 'smooth' })}
                className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold px-8 py-4 rounded-full text-base shadow-xl shadow-amber-400/20 transition"
              >
                Non-engineering roles
              </motion.button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 3. WHY TOURFLO (01 - 04) */}
      <section className="bg-white text-[#0B1F3A] py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            variants={fadeUp}
            className="max-w-3xl mb-16"
          >
            <span className="text-sm font-extrabold uppercase tracking-widest text-amber-600">
              Why Tourflo
            </span>
            <h2 className="text-4xl sm:text-6xl font-extrabold mt-2 tracking-tight leading-[1.08]">
              Lean team. Real systems. Things that move.
            </h2>
            <p className="text-slate-600 text-lg sm:text-xl mt-5 leading-relaxed">
              We're a strong, lean team for the scale we run. You own things end to end, not a slice. What you do isn't a report nobody reads: it's the app people open before their commute, the buses that show up on time, the payments that have to be exactly right.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-7">
            {WHY_TOURFLO.map((item, idx) => (
              <motion.div
                key={item.num}
                custom={idx}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                variants={fadeUp}
                whileHover={{ y: -6 }}
                className="p-9 rounded-[2rem] bg-[#F7F7F5] border border-slate-200/80 hover:border-amber-400 hover:shadow-xl transition-all"
              >
                <span className="text-sm font-black text-amber-600 tracking-wider">{item.num}</span>
                <h3 className="text-2xl font-extrabold text-[#0B1F3A] mt-3 leading-snug">{item.title}</h3>
                <p className="text-base text-slate-600 mt-3 leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. LIFE AT TOURFLO GALLERY */}
      <section className="bg-[#061D33] text-white py-24 px-6 border-y border-white/10">
        <div className="max-w-6xl mx-auto">
          <motion.p
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            className="text-slate-200 text-xl sm:text-2xl max-w-4xl mb-12 leading-relaxed font-medium"
          >
            The floor on a normal weekday, and life off it: cricket, Holi, Women's Day. No staging. Scroll to set the pace,{' '}
            <span className="text-amber-400 font-extrabold">move the cursor to bring colour back, click a photo to enlarge.</span>
          </motion.p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {CULTURE_PHOTOS.map((photo, idx) => (
              <motion.div
                key={photo.id}
                custom={idx}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                whileHover={{ y: -8, scale: 1.02 }}
                onClick={() => setEnlargedPhoto(photo)}
                className="group cursor-pointer relative rounded-3xl overflow-hidden border border-white/15 bg-slate-900 h-80 shadow-xl"
              >
                <img
                  src={photo.url}
                  alt={photo.tag}
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent p-6 flex flex-col justify-between">
                  <div className="flex justify-between items-center">
                    <span className="bg-black/65 backdrop-blur text-amber-400 text-xs font-extrabold px-3 py-1 rounded-full">
                      {photo.tag}
                    </span>
                    <Maximize2 size={17} className="text-white/70 group-hover:text-amber-400 transition" />
                  </div>
                  <p className="text-sm text-slate-100 font-semibold leading-snug">
                    {photo.caption}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. OPEN ROLES TRACKS + HOW WE HIRE */}
      <section className="bg-white text-[#0B1F3A] py-24 px-6">
        <div className="max-w-6xl mx-auto space-y-24">
          <div>
            <span className="text-sm font-extrabold uppercase tracking-widest text-amber-600">
              Open roles
            </span>
            <h2 className="text-4xl sm:text-6xl font-extrabold mt-2 tracking-tight">
              Where you'd come in.
            </h2>

            <div className="grid md:grid-cols-2 gap-8 mt-10">
              <motion.div
                whileHover={{ y: -5 }}
                className="p-9 rounded-[2rem] bg-[#061D33] text-white flex flex-col justify-between shadow-xl"
              >
                <div>
                  <Terminal className="text-amber-400 mb-5" size={32} />
                  <h3 className="text-3xl font-extrabold">Engineering & AI</h3>
                  <p className="text-base text-slate-300 mt-3 leading-relaxed">
                    Build the app, the pipelines, and the systems behind every ride. You'll apply with your coding agent.
                  </p>
                </div>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => engRef.current?.scrollIntoView({ behavior: 'smooth' })}
                  className="mt-8 self-start bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold px-6 py-3.5 rounded-xl text-sm transition inline-flex items-center gap-2"
                >
                  <span>See engineering roles</span>
                  <ArrowRight size={16} />
                </motion.button>
              </motion.div>

              <motion.div
                whileHover={{ y: -5 }}
                className="p-9 rounded-[2rem] bg-[#F7F7F5] border border-slate-200 flex flex-col justify-between"
              >
                <div>
                  <Briefcase className="text-[#0B1F3A] mb-5" size={32} />
                  <h3 className="text-3xl font-extrabold text-[#0B1F3A]">Non-engineering roles</h3>
                  <p className="text-base text-slate-600 mt-3 leading-relaxed">
                    Corporate B2B, Operations, Customer Support, Marketing, Finance and HR, on our careers portal.
                  </p>
                </div>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => nonEngRef.current?.scrollIntoView({ behavior: 'smooth' })}
                  className="mt-8 self-start bg-[#0B1F3A] hover:bg-slate-800 text-white font-extrabold px-6 py-3.5 rounded-xl text-sm transition inline-flex items-center gap-2"
                >
                  <span>View roles on Tourflo Portal</span>
                  <ArrowRight size={16} />
                </motion.button>
              </motion.div>
            </div>
          </div>

          {/* How We Hire */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={fadeUp}
            className="bg-[#F7F7F5] rounded-[2.5rem] border border-slate-200 p-8 md:p-14"
          >
            <div className="max-w-3xl">
              <span className="text-sm font-extrabold uppercase tracking-widest text-amber-600">
                How we hire
              </span>
              <h2 className="text-4xl sm:text-5xl font-extrabold mt-2 tracking-tight">
                Apply with your agent.
              </h2>
              <p className="text-slate-600 text-base sm:text-lg mt-4 leading-relaxed">
                The way you drive your coding agent is the signal, so that's how you apply. Sign in, point your agent at our MCP server, and it fills your profile, attaches your resume, and completes a real take-home: the kind of problem you'd actually see here. We read the result and the session log.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6 mt-10">
              {[
                {
                  step: '01',
                  title: 'Sign in',
                  desc: 'LinkedIn or GitHub. We use it to prefill your Tour & Travel candidate profile. Nothing gets posted on your behalf.',
                },
                {
                  step: '02',
                  title: 'Point your agent at our MCP',
                  desc: 'Claude Code, Cursor, or Claude Desktop. Your agent handles profile, resume, and the assignment through our tools.',
                },
                {
                  step: '03',
                  title: 'Solve a real assignment',
                  desc: 'A genuine Tourflo-shaped problem, solved the way you actually work. Graded on the result and the trajectory.',
                },
              ].map((s, idx) => (
                <motion.div
                  key={s.step}
                  custom={idx}
                  variants={fadeUp}
                  whileHover={{ y: -4 }}
                  className="bg-white p-7 rounded-3xl border border-slate-200/80 shadow-sm"
                >
                  <span className="inline-block bg-amber-400 text-slate-950 text-sm font-black px-3 py-1 rounded-full">
                    {s.step}
                  </span>
                  <h3 className="text-xl font-extrabold mt-4">{s.title}</h3>
                  <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">{s.desc}</p>
                </motion.div>
              ))}
            </div>

            <div className="mt-10 pt-6 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-sm font-extrabold text-slate-800">
                No take-home theatre. No “prove you didn't use AI.” Just the work, done the way this team does it.
              </p>
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setShowSignInModal(true)}
                className="bg-[#0B1F3A] text-amber-400 font-extrabold px-7 py-3.5 rounded-xl text-sm self-start shadow-md"
              >
                Sign in & Start Assignment →
              </motion.button>
            </div>
          </motion.div>

          {/* 6. OPEN ENGINEERING ROLES */}
          <div ref={engRef} className="scroll-mt-36">
            <span className="text-sm font-extrabold uppercase tracking-widest text-amber-600">
              Engineering
            </span>
            <h2 className="text-4xl sm:text-5xl font-extrabold mt-1 tracking-tight">
              Open engineering roles.
            </h2>
            <p className="text-base text-slate-500 mt-2">
              All roles are full-time and on-site in Mumbai. Pick one to see the brief.
            </p>

            <div className="grid lg:grid-cols-12 gap-7 mt-10">
              <div className="lg:col-span-5 space-y-3.5">
                {ENGINEERING_ROLES.map((role) => {
                  const active = selectedRole.id === role.id;
                  return (
                    <motion.button
                      key={role.id}
                      whileHover={{ x: 4 }}
                      onClick={() => setSelectedRole(role)}
                      className={`w-full text-left p-6 rounded-2xl border-2 transition ${
                        active
                          ? 'bg-[#061D33] text-white border-[#061D33] shadow-xl'
                          : 'bg-white border-slate-200 hover:border-amber-400'
                      }`}
                    >
                      <span className="text-xs font-extrabold uppercase text-amber-500 tracking-wider">
                        {role.team}
                      </span>
                      <h3 className="text-lg font-extrabold mt-1.5">{role.title}</h3>
                      <p className="text-sm opacity-75 mt-1">{role.location}</p>
                    </motion.button>
                  );
                })}
              </div>

              <div className="lg:col-span-7">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={selectedRole.id}
                    initial={{ opacity: 0, x: 18 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -18 }}
                    transition={{ duration: 0.25 }}
                    className="bg-[#F7F7F5] rounded-[2rem] border border-slate-200 p-8 sm:p-10 flex flex-col justify-between h-full"
                  >
                    <div>
                      <span className="text-xs font-extrabold bg-amber-100 text-amber-800 px-3.5 py-1.5 rounded-full">
                        {selectedRole.location}
                      </span>
                      <h3 className="text-2xl sm:text-3xl font-extrabold mt-4">{selectedRole.title}</h3>
                      <p className="text-base text-slate-600 mt-3.5 leading-relaxed">{selectedRole.brief}</p>

                      <div className="mt-6 p-5 rounded-2xl bg-white border border-slate-200">
                        <p className="text-xs font-extrabold uppercase text-slate-400 tracking-wider">
                          Take-Home MCP Problem Preview
                        </p>
                        <p className="text-sm font-bold text-[#0B1F3A] mt-1.5">
                          {selectedRole.assignment}
                        </p>
                      </div>
                    </div>

                    <div className="mt-8 pt-6 border-t border-slate-200 flex flex-wrap items-center gap-3.5">
                      <motion.button
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => {
                          setDomainTrack('Engineering & AI');
                          setShowSignInModal(true);
                        }}
                        className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold px-7 py-3.5 rounded-xl text-sm transition"
                      >
                        Sign in to Apply
                      </motion.button>
                      <button
                        onClick={handleCopyMcp}
                        className="inline-flex items-center gap-2 bg-white border border-slate-300 text-slate-800 font-bold px-5 py-3.5 rounded-xl text-sm hover:bg-slate-100 transition"
                      >
                        <Copy size={15} />
                        <span>{copiedMcp ? 'MCP Command Copied!' : 'Copy MCP Server Command'}</span>
                      </button>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Non-Engineering Roles */}
          <div ref={nonEngRef} className="scroll-mt-36 pt-10 border-t border-slate-200">
            <h3 className="text-3xl font-extrabold text-[#0B1F3A] mb-8">
              Tour & Travel Operations, B2B & Support Roles
            </h3>
            <div className="grid md:grid-cols-3 gap-6">
              {NON_ENG_ROLES.map((r) => (
                <motion.div
                  key={r.id}
                  whileHover={{ y: -5 }}
                  className="p-7 rounded-3xl border border-slate-200 bg-white flex flex-col justify-between shadow-sm hover:border-amber-400 transition"
                >
                  <div>
                    <span className="text-xs font-extrabold uppercase text-amber-600">{r.team}</span>
                    <h4 className="text-xl font-extrabold mt-2">{r.title}</h4>
                    <p className="text-sm text-slate-500 mt-1.5">{r.location}</p>
                    <p className="text-sm text-slate-600 mt-3.5 leading-relaxed">{r.brief}</p>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedRole(r);
                      setDomainTrack('Tour & Fleet Ops');
                      setShowSignInModal(true);
                    }}
                    className="mt-6 self-start text-sm font-extrabold text-[#0B1F3A] underline hover:text-amber-600"
                  >
                    Sign in & Apply →
                  </button>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. CAREERS FOOTER */}
      <footer className="bg-[#041322] text-slate-300 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-16">
          <div className="flex flex-col md:flex-row md:items-center justify-between pb-10 border-b border-white/10 gap-4">
            <div>
              <Link to="/routes" className="text-3xl font-extrabold tracking-tight text-white">
                tour<span className="text-amber-400">flo</span>
              </Link>
              <p className="text-base font-bold text-white mt-2">
                The daily home-to-office commute & tour network.
              </p>
              <p className="text-sm text-amber-400 font-semibold mt-1">
                Mumbai · Delhi NCR · Kolkata · Hyderabad
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/routes"
                className="bg-amber-400 text-slate-950 text-sm font-extrabold px-6 py-3 rounded-full"
              >
                Download the app
              </Link>
              <span className="inline-flex items-center gap-1.5 bg-white/5 border border-white/10 px-4 py-2.5 rounded-full text-sm font-bold text-emerald-400">
                <ShieldCheck size={16} /> ISO 27001:2022 Certified
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-8 py-12 text-sm">
            <div>
              <h4 className="text-white font-extrabold uppercase tracking-wider text-xs mb-4">Support</h4>
              <ul className="space-y-3 text-slate-400 font-medium">
                <li><Link to="/corporate" className="hover:text-amber-400">Contact Us</Link></li>
                <li><Link to="/how-it-works" className="hover:text-amber-400">Customer Guidelines</Link></li>
                <li><Link to="/how-it-works" className="hover:text-amber-400">FAQs</Link></li>
                <li><Link to="/how-it-works" className="hover:text-amber-400">How It Works</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-extrabold uppercase tracking-wider text-xs mb-4">Company</h4>
              <ul className="space-y-3 text-slate-400 font-medium">
                <li><Link to="/careers" className="hover:text-amber-400">Careers</Link></li>
                <li><Link to="/how-it-works" className="hover:text-amber-400">Privacy Policy</Link></li>
                <li><Link to="/how-it-works" className="hover:text-amber-400">Refunds & Cancellation</Link></li>
                <li><Link to="/corporate-pass" className="hover:text-amber-400">Subscription Policy</Link></li>
                <li><Link to="/how-it-works" className="hover:text-amber-400">Terms & Conditions</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-extrabold uppercase tracking-wider text-xs mb-4">Tourflo Mobility</h4>
              <ul className="space-y-3 text-slate-400 font-medium">
                <li><Link to="/routes" className="hover:text-amber-400">Available AC Bus Routes</Link></li>
                <li><Link to="/rentals" className="hover:text-amber-400">Bus & Outstation Rentals</Link></li>
                <li><Link to="/luxe-cabs" className="hover:text-amber-400">LUXE Cabs</Link></li>
                <li><Link to="/corporate" className="hover:text-amber-400">Tourflo Corporate</Link></li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-white/10 text-sm text-slate-500">
            © 2026 Tourflo. All rights reserved.
          </div>
        </div>
      </footer>

      {/* SIGN IN MODAL (Tour & Travel Candidate Profile) */}
      <AnimatePresence>
        {showSignInModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 20 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              className="bg-white text-slate-900 rounded-3xl max-w-lg w-full p-8 shadow-2xl my-6"
            >
              <div className="flex justify-between items-start border-b pb-4">
                <div>
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold uppercase bg-amber-100 text-amber-800 px-3 py-1 rounded-full">
                    <Bus size={13} /> Tourflo Careers & Mobility Portal
                  </span>
                  <h3 className="text-2xl font-extrabold mt-2">Sign in to Tourflo Careers</h3>
                  <p className="text-sm text-slate-500 mt-0.5">
                    Complete your Tour & Travel candidate profile to unlock MCP assignment & priority interviews.
                  </p>
                </div>
                <button onClick={() => setShowSignInModal(false)} className="p-2 hover:bg-slate-100 rounded-full">
                  <X size={20} />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 mt-5">
                {[
                  { id: 'GitHub', icon: Code2, label: 'Continue with GitHub' },
                  { id: 'LinkedIn', icon: Globe, label: 'Continue with LinkedIn' },
                ].map((p) => {
                  const Icon = p.icon;
                  const active = authProvider === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setAuthProvider(p.id)}
                      className={`flex items-center justify-center gap-2 py-3 px-3 rounded-xl border text-sm font-extrabold transition ${
                        active
                          ? 'bg-[#061D33] text-white border-[#061D33]'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      <Icon size={16} />
                      <span>{p.label}</span>
                    </button>
                  );
                })}
              </div>

              <form onSubmit={handleSignInSubmit} className="mt-5 space-y-3.5">
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-slate-500 block mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      placeholder="Enter your name"
                      value={candidateName}
                      onChange={(e) => setCandidateName(e.target.value)}
                      className="w-full px-3.5 py-3 rounded-xl border border-slate-300 text-sm font-semibold"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 block mb-1">Mobile Number</label>
                    <input
                      type="tel"
                      required
                      placeholder="9876543210"
                      value={candidatePhone}
                      onChange={(e) => setCandidatePhone(e.target.value)}
                      className="w-full px-3.5 py-3 rounded-xl border border-slate-300 text-sm font-semibold"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="you@domain.com"
                    value={candidateEmail}
                    onChange={(e) => setCandidateEmail(e.target.value)}
                    className="w-full px-3.5 py-3 rounded-xl border border-slate-300 text-sm font-semibold"
                  />
                </div>

                <div className="grid sm:grid-cols-3 gap-2.5">
                  <div>
                    <label className="text-xs font-bold text-slate-500 block mb-1">Department</label>
                    <select
                      value={domainTrack}
                      onChange={(e) => setDomainTrack(e.target.value)}
                      className="w-full px-3 py-3 rounded-xl border border-slate-300 text-xs font-bold bg-white"
                    >
                      <option>Engineering & AI</option>
                      <option>Tour & Fleet Ops</option>
                      <option>Corporate B2B</option>
                      <option>LUXE Cabs & Rentals</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-500 block mb-1">Base City</label>
                    <select
                      value={preferredCity}
                      onChange={(e) => setPreferredCity(e.target.value)}
                      className="w-full px-3 py-3 rounded-xl border border-slate-300 text-xs font-bold bg-white"
                    >
                      <option>Mumbai</option>
                      <option>Delhi NCR</option>
                      <option>Kolkata</option>
                      <option>Hyderabad</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-500 block mb-1">Experience</label>
                    <select
                      value={experienceYears}
                      onChange={(e) => setExperienceYears(e.target.value)}
                      className="w-full px-3 py-3 rounded-xl border border-slate-300 text-xs font-bold bg-white"
                    >
                      <option>Fresher / 0–1 Yr</option>
                      <option>1–3 Years</option>
                      <option>3–6 Years</option>
                      <option>6+ Years</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1">
                    Tour & Travel / Mobility Experience or GitHub/Portfolio Link
                  </label>
                  <textarea
                    rows="2"
                    required
                    placeholder="e.g. Built Spring Boot + React travel booking systems / Managed 50+ AC fleet routes..."
                    value={travelMobilityExp}
                    onChange={(e) => setTravelMobilityExp(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold py-4 rounded-xl text-base transition"
                >
                  Sign in & Submit Tourflo Profile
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
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-3xl w-full bg-slate-900 rounded-3xl overflow-hidden border border-white/15 shadow-2xl"
            >
              <img src={enlargedPhoto.url} alt={enlargedPhoto.tag} className="w-full max-h-[70vh] object-cover" />
              <div className="p-6 flex items-center justify-between">
                <div>
                  <span className="text-sm font-extrabold text-amber-400">{enlargedPhoto.tag}</span>
                  <p className="text-base text-white mt-1">{enlargedPhoto.caption}</p>
                </div>
                <button
                  onClick={() => setEnlargedPhoto(null)}
                  className="px-5 py-2.5 rounded-full bg-white/10 text-sm font-bold hover:bg-white/20"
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