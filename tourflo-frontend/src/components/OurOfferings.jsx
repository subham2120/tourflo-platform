import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Ticket, Clock, Calendar, Monitor, RefreshCw } from 'lucide-react';

const OFFERINGS = [
  {
    id: 'single',
    title: 'Single Ride',
    badgeType: 'arrow',
    description: (
      <>
        Up to <span className="text-amber-400 font-bold">₹200 Tourflo Cash</span> on signup
      </>
    ),
  },
  {
    id: 'pack',
    title: 'Ride Pack',
    badgeType: 'pill',
    pillText: 'RIDE',
    description: (
      <>
        Value Packs: 15 rides and Unlimited rides{' '}
        <span className="text-amber-400 font-bold">starting at ₹3/ride</span>
      </>
    ),
  },
  {
    id: 'flexi',
    title: 'FLEXI PASS',
    badgeType: 'ticket',
    titleAmber: true,
    description: (
      <>
        Flexible weekly and monthly plans for frequent travellers,{' '}
        <span className="text-amber-400 font-bold">starting at ₹129/ride.</span>
      </>
    ),
  },
];

export default function OurOfferings({ onSelectSingleRide }) {
  const [selected, setSelected] = useState('flexi');
  const navigate = useNavigate();

  return (
    <section className="bg-[#062138] text-white py-20 px-6 overflow-hidden">
      <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-12 items-center">
        {/* LEFT COLUMN: Heading + 3 Interactive Dark Glass Cards */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight text-white">
              Our Offerings
            </h2>
            <p className="text-slate-300 text-lg mt-2">
              There’s a ride for everyone.
            </p>
          </div>

          <div className="space-y-4 pt-2">
            {OFFERINGS.map((item) => {
              const isSelected = selected === item.id;
              return (
                <motion.div
                  key={item.id}
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => setSelected(item.id)}
                  className={`cursor-pointer rounded-3xl p-6 transition-all border ${
                    isSelected
                      ? 'bg-[#13324D] border-amber-400/80 shadow-xl shadow-black/25'
                      : 'bg-[#0F2C44] border-white/10 hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {item.badgeType === 'arrow' && (
                      <ArrowRight size={22} className="text-amber-400 stroke-[2.5]" />
                    )}
                    {item.badgeType === 'pill' && (
                      <span className="bg-amber-400 text-slate-950 text-[10px] font-black px-2 py-0.5 rounded-full tracking-wider">
                        {item.pillText}
                      </span>
                    )}
                    {item.badgeType === 'ticket' && (
                      <Ticket size={22} className="text-amber-400 fill-amber-400/20" />
                    )}

                    <h3
                      className={`text-2xl font-extrabold tracking-tight ${
                        item.titleAmber ? 'text-amber-400' : 'text-white'
                      }`}
                    >
                      {item.title}
                    </h3>
                  </div>

                  <p className="text-slate-200 text-base mt-2.5 leading-relaxed">
                    {item.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* RIGHT COLUMN: Realistic Phone Mockup ("Select Booking Type") */}
        <div className="lg:col-span-6 flex justify-center lg:justify-end">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}
            className="w-full max-w-[350px] bg-[#F4F6F8] text-slate-900 rounded-[2.75rem] p-3.5 shadow-2xl border-[6px] border-white/15"
          >
            {/* Phone Status Bar + Dynamic Island */}
            <div className="bg-white rounded-[2.2rem] overflow-hidden shadow-inner">
              <div className="px-6 pt-3 pb-2 flex items-center justify-between text-[11px] font-bold text-slate-800">
                <span>9:30</span>
                <div className="w-20 h-5 bg-slate-950 rounded-full" />
                <div className="flex items-center gap-1">
                  <span>▲</span>
                  <span>▮</span>
                </div>
              </div>

              {/* App Header */}
              <div className="px-4 py-2.5 border-b border-slate-100 flex items-center gap-2 text-xs font-extrabold text-[#062138]">
                <span>‹</span>
                <span>Select Booking Type</span>
              </div>

              {/* Phone Screen Body */}
              <div className="p-3.5 space-y-3 bg-[#F8FAFC]">
                {/* Card 1: Book One-way ride */}
                <div
                  onClick={() => setSelected('single')}
                  className={`cursor-pointer rounded-2xl bg-white border transition-all overflow-hidden ${
                    selected === 'single'
                      ? 'border-[#062138] ring-2 ring-amber-400'
                      : 'border-slate-200'
                  }`}
                >
                  <div className="p-3.5">
                    <h4 className="text-xs font-extrabold text-slate-900">Book One-way ride</h4>
                    <p className="text-[10px] text-slate-500 flex items-center gap-1 mt-1">
                      <Clock size={11} /> Free rescheduling, Cancel anytime
                    </p>
                    <div className="mt-3 flex items-center justify-between">
                      <div>
                        <span className="text-[11px] text-slate-400 line-through mr-1.5">₹229</span>
                        <span className="text-base font-black text-slate-950">₹49</span>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (onSelectSingleRide) onSelectSingleRide();
                        }}
                        className="bg-[#062138] hover:bg-slate-800 text-white text-[11px] font-bold px-4 py-1.5 rounded-full transition"
                      >
                        Proceed
                      </button>
                    </div>
                  </div>
                  <div className="bg-emerald-700 text-white text-[9px] font-bold px-3.5 py-1.5 flex items-center gap-1.5">
                    <span className="bg-white text-emerald-700 rounded-full w-3.5 h-3.5 inline-flex items-center justify-center font-black">
                      %
                    </span>
                    <span>Enjoy your first ride with an exclusive offer!</span>
                  </div>
                </div>

                {/* Card 2: Book Flexi Pass (Warm Cream Highlighted Card) */}
                <div
                  onClick={() => setSelected('flexi')}
                  className={`cursor-pointer rounded-2xl bg-[#FEF6D8] border p-3.5 transition-all ${
                    selected === 'flexi'
                      ? 'border-amber-500 ring-2 ring-amber-400'
                      : 'border-amber-200'
                  }`}
                >
                  <h4 className="text-xs font-extrabold text-slate-900">
                    Book{' '}
                    <span className="underline decoration-amber-400 decoration-2 underline-offset-2">
                      Flexi Pass
                    </span>{' '}
                    for frequent travel
                  </h4>

                  <ul className="mt-2.5 space-y-1.5 text-[10px] text-slate-700 font-medium">
                    <li className="flex items-start gap-1.5">
                      <Calendar size={12} className="text-slate-700 shrink-0 mt-0.5" />
                      <span>Flexible passes for regular and hybrid travel pattern, 3 days a week</span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <Monitor size={12} className="text-slate-700 shrink-0 mt-0.5" />
                      <span>No daily booking hassle</span>
                    </li>
                    <li className="flex items-start gap-1.5">
                      <RefreshCw size={12} className="text-slate-700 shrink-0 mt-0.5" />
                      <span>Reschedule to any day, time or get full refund on cancellation</span>
                    </li>
                  </ul>

                  <div className="mt-3 pt-2 flex items-center justify-between">
                    <div>
                      <span className="text-[9px] text-slate-500 block">Starting at</span>
                      <span className="text-base font-black text-slate-950">₹129</span>
                      <span className="text-[10px] text-slate-600">/ride</span>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate('/corporate-pass');
                      }}
                      className="bg-white hover:bg-slate-50 border border-slate-300 text-slate-900 text-[11px] font-bold px-4 py-1.5 rounded-full transition"
                    >
                      Proceed
                    </button>
                  </div>
                </div>

                {/* Card 3: Ride Pack - Pack of rides */}
                <div
                  onClick={() => setSelected('pack')}
                  className={`cursor-pointer rounded-2xl bg-white border p-3.5 transition-all ${
                    selected === 'pack'
                      ? 'border-emerald-600 ring-2 ring-amber-400'
                      : 'border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="bg-emerald-700 text-white text-[9px] font-extrabold px-2 py-0.5 rounded-full">
                      Ride Pack
                    </span>
                    <h4 className="text-xs font-extrabold text-slate-900">Pack of rides</h4>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1">
                    Best price, no refund on cancellation
                  </p>

                  <div className="mt-2.5 flex items-center justify-between">
                    <div>
                      <span className="text-sm font-black text-slate-950">₹99</span>
                      <span className="text-[10px] text-slate-600">/ride</span>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate('/corporate-pass');
                      }}
                      className="bg-white hover:bg-slate-50 border border-slate-300 text-slate-900 text-[11px] font-bold px-4 py-1.5 rounded-full transition"
                    >
                      Proceed
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}