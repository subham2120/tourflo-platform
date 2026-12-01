import React, { useState } from 'react';
import { Car, Sparkles, Building2, CreditCard, Megaphone, Briefcase, CheckCircle2 } from 'lucide-react';
import apiClient from '../api/apiClient';

const SERVICES = [
  {
    id: 'rentals',
    serviceType: 'RENTALS',
    title: 'Tourflo AC Bus & Coach Rentals',
    badge: 'Hourly & Outstation Tours',
    icon: Car,
    description: 'Family tour, corporate offsite, ya outstation trip ke liye 12-seater se 45-seater luxury AC coach rent karein.',
    options: ['12-Seater Force Urbania AC (₹4,500/day)', '27-Seater Mini Luxury Tour Coach (₹7,500/day)', '45-Seater Volvo AC Tour Bus (₹12,000/day)'],
    cta: 'Request Rental Quote',
  },
  {
    id: 'luxe',
    serviceType: 'LUXE_CAB',
    title: 'Tourflo LUXE Cabs',
    badge: 'Airport & Outstation Cabs',
    icon: Sparkles,
    description: 'Zero surge pricing, verified uniformed chauffeurs, aur premium sedans/SUVs airport transfers aur sightseeing tours ke liye.',
    options: ['Sedan Executive (4 Hrs / 40 Km - ₹1,299)', 'Innova Crysta LUXE (8 Hrs / 80 Km - ₹2,799)', 'Airport Express Transfer (Flat ₹899)'],
    cta: 'Book LUXE Cab',
  },
  {
    id: 'corporate',
    serviceType: 'CORPORATE_TIEUP',
    title: 'Tourflo Corporate',
    badge: 'For Companies & HR',
    icon: Building2,
    description: 'Apni company ke employees ke liye dedicated GPS-tracked AC shuttle aur corporate tour packages set up karein.',
    options: ['50 - 200 Employees Fleet', '200 - 1000 Employees Dedicated Routes', '1000+ Enterprise Custom Travel Plan'],
    cta: 'Schedule Corporate Demo',
  },
  {
    id: 'pass',
    serviceType: 'CORPORATE_PASS',
    title: 'Corporate Pass',
    badge: 'NEW • Save up to 35%',
    icon: CreditCard,
    description: 'Frequent AC bus travelers ke liye flexible pass—1-click seat reservation, priority window seats, aur free anytime cancellation.',
    options: ['Weekly 10-Ride Pass (₹799)', 'Monthly 40-Ride Unlimited Pass (₹2,499)', 'Flexi 20-Ride Travel Wallet Pass (₹1,399)'],
    cta: 'Activate Corporate Pass',
  },
  {
    id: 'ads',
    serviceType: 'ADS',
    title: 'Ads with Tourflo',
    badge: 'High-Impact Brand Reach',
    icon: Megaphone,
    description: 'Daily & outstation AC bus travelers tak pahunchein exterior bus wraps aur in-bus HD digital screens ke zariye.',
    options: ['Full AC Coach Exterior Wrap', 'In-Bus Digital Screen + Seat-Back Branding', 'Travel Kit Sample Distribution'],
    cta: 'Get Media Kit & Rates',
  },
  {
    id: 'careers',
    serviceType: 'CAREERS',
    title: 'Careers at Tourflo',
    badge: 'We Are Hiring',
    icon: Briefcase,
    description: 'India ke tour aur AC bus travel ko transform karne ke liye humari Tech, Fleet Operations, aur Captain team join karein.',
    options: ['Full Stack Developer (Java + React)', 'City Fleet & Tour Operations Manager', 'Verified Luxury AC Bus Captain'],
    cta: 'Apply Now',
  },
];

export default function CityfloServices({ activeTab, setActiveTab }) {
  const selectedService = SERVICES.find((s) => s.id === activeTab) || SERVICES[3];
  const [customerName, setCustomerName] = useState('');
  const [phoneOrEmail, setPhoneOrEmail] = useState('');
  const [city, setCity] = useState('Kolkata');
  const [selectedPlan, setSelectedPlan] = useState(selectedService.options[0]);
  const [submitted, setSubmitted] = useState(false);

  const handleTabChange = (service) => {
    setActiveTab(service.id);
    setSelectedPlan(service.options[0]);
    setSubmitted(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await apiClient.post('/tours/service-request', {
        serviceType: selectedService.serviceType,
        customerName,
        phoneOrEmail,
        city,
        details: selectedPlan,
      });
      setSubmitted(true);
      setCustomerName('');
      setPhoneOrEmail('');
    } catch (err) {
      alert('Request submit karne mein dikkat aayi, backend check karein.');
    }
  };

  return (
    <section id="services" className="py-20 bg-white border-t border-slate-100">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-amber-700 bg-amber-100 px-3 py-1 rounded-full">
            Tourflo Travel & Mobility Ecosystem
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mt-4">
            More Ways to Travel with Tourflo
          </h2>
        </div>

        {/* Interactive Feature Switcher Pills */}
        <div className="flex flex-wrap justify-center gap-2.5 mb-10">
          {SERVICES.map((s) => {
            const Icon = s.icon;
            const active = selectedService.id === s.id;
            return (
              <button
                key={s.id}
                onClick={() => handleTabChange(s)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold transition ${
                  active
                    ? 'bg-[#0B1F3A] text-white shadow-md'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Icon size={15} className={active ? 'text-amber-400' : 'text-slate-500'} />
                <span>{s.title}</span>
              </button>
            );
          })}
        </div>

        {/* Active Feature Card + Instant Booking/Inquiry Form */}
        <div className="bg-slate-50 rounded-3xl border border-slate-200 p-8 md:p-10 grid md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-6 space-y-4">
            <span className="inline-block bg-amber-400 text-slate-900 text-xs font-extrabold px-3 py-1 rounded-full">
              {selectedService.badge}
            </span>
            <h3 className="text-2xl md:text-3xl font-extrabold text-slate-900">
              {selectedService.title}
            </h3>
            <p className="text-slate-600 leading-relaxed">{selectedService.description}</p>

            <div className="space-y-2 pt-2">
              {selectedService.options.map((opt, idx) => (
                <div key={idx} className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                  <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                  <span>{opt}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="md:col-span-6 bg-white p-6 md:p-8 rounded-2xl border border-slate-200 shadow-sm">
            {submitted ? (
              <div className="text-center py-8 space-y-3">
                <CheckCircle2 size={44} className="text-emerald-500 mx-auto" />
                <h4 className="text-xl font-extrabold text-slate-900">Request Confirmed!</h4>
                <p className="text-sm text-slate-500">
                  Tourflo team 15 minute ke andar aapke {selectedService.title} request par contact karegi.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="mt-4 text-xs font-bold underline text-slate-900"
                >
                  Submit Another Request
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h4 className="font-extrabold text-lg text-slate-900">{selectedService.cta}</h4>

                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1">Select Plan / Role</label>
                  <select
                    value={selectedPlan}
                    onChange={(e) => setSelectedPlan(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    {selectedService.options.map((opt, i) => (
                      <option key={i} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Full Name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option value="Kolkata">Kolkata</option>
                    <option value="Mumbai">Mumbai</option>
                    <option value="Delhi">Delhi NCR</option>
                    <option value="Bengaluru">Bengaluru</option>
                  </select>
                </div>

                <input
                  type="text"
                  required
                  placeholder="Mobile Number or Email"
                  value={phoneOrEmail}
                  onChange={(e) => setPhoneOrEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />

                <button
                  type="submit"
                  className="w-full bg-amber-400 hover:bg-amber-500 text-slate-900 font-bold py-3 rounded-xl transition"
                >
                  {selectedService.cta}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}