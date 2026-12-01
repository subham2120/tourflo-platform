import React, { useState } from 'react';
import { Zap, Armchair, RotateCcw, MapPin } from 'lucide-react';

const STEPS = [
  {
    id: 1,
    badge: 'Step 01',
    title: 'Select Any City & Pickup Stop',
    subtitle: 'Multi-City AC Bus Network',
    description:
      'Apni city choose karein aur ghar ke sabse nazdeek ka AC boarding point select karein. Sabhi major cities mein routes live hain.',
    icon: MapPin,
    highlight: 'Available across Kolkata, Mumbai, Delhi, Bengaluru & more',
  },
  {
    id: 2,
    badge: 'Step 02',
    title: 'Book Your AC Seat in 60 Seconds',
    subtitle: '1-Tap Live Seat Map',
    description:
      'Live bus layout se apni window ya aisle seat select karein, naam aur mobile number dalein—sirf 60 second mein aapka e-ticket ready.',
    icon: Zap,
    highlight: 'Zero waiting, instant digital boarding pass',
  },
  {
    id: 3,
    badge: 'Step 03',
    title: 'Cancel Anytime with Zero Hassle',
    subtitle: '100% Flexible Travel',
    description:
      'Plan change ho gaya? "My Tickets" mein jaakar kisi bhi waqt 1-click mein apni seat cancel karein—seat turant release ho jayegi.',
    icon: RotateCcw,
    highlight: 'Instant cancellation up to departure time',
  },
  {
    id: 4,
    badge: 'Step 04',
    title: 'Board & Travel in Reclining AC Comfort',
    subtitle: 'Guaranteed Seat, No Standing',
    description:
      'Bus captain ko apna digital ticket dikhayein, reclining AC seat par aaram se baithein aur bina stress ke destination pahunchein.',
    icon: Armchair,
    highlight: 'Verified captains & sanitized luxury AC buses',
  },
];

export default function HowTourWorks() {
  const [active, setActive] = useState(STEPS[0]);

  return (
    <section id="how-it-works" className="py-20 bg-slate-50">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-bold uppercase tracking-widest text-amber-700 bg-amber-100 px-3 py-1 rounded-full">
            60-Second Booking • Anytime Cancel
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mt-4">
            How AC Bus Booking Works
          </h2>
          <p className="text-slate-600 mt-3">
           Book your AC seat in just 60 seconds in any city, and cancel anytime if your plans change.
          </p>
        </div>

        <div className="grid md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-6 space-y-4">
            {STEPS.map((step) => {
              const Icon = step.icon;
              const isSelected = active.id === step.id;
              return (
                <button
                  key={step.id}
                  onClick={() => setActive(step)}
                  className={`w-full text-left p-5 rounded-2xl border transition-all flex items-start gap-4 ${
                    isSelected
                      ? 'bg-white border-amber-400 shadow-lg shadow-amber-100/50'
                      : 'bg-white/60 border-slate-200 hover:bg-white'
                  }`}
                >
                  <div
                    className={`p-3 rounded-xl shrink-0 ${
                      isSelected ? 'bg-amber-400 text-slate-900' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    <Icon size={22} />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-amber-600">{step.badge}</span>
                    <h3 className="text-lg font-bold text-slate-900">{step.title}</h3>
                    <p className="text-sm text-slate-500 mt-1">{step.subtitle}</p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="md:col-span-6">
            <div className="bg-slate-900 text-white rounded-3xl p-8 md:p-10 shadow-xl relative overflow-hidden">
              <div className="absolute -right-12 -top-12 w-48 h-48 bg-amber-400/20 rounded-full blur-2xl" />
              <span className="inline-block bg-amber-400 text-slate-900 text-xs font-extrabold px-3 py-1 rounded-full">
                {active.badge}
              </span>
              <h3 className="text-2xl font-bold mt-4">{active.title}</h3>
              <p className="text-slate-300 mt-4 leading-relaxed">{active.description}</p>

              <div className="mt-8 pt-6 border-t border-slate-800 flex items-center gap-3">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-sm font-medium text-emerald-300">{active.highlight}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}