import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';

import { SERVICES } from '../constants/servicesData';
import { submitServiceRequest } from '../services/serviceRequestApi';

export default function CityfloServices({ activeTab, setActiveTab }) {
  const selectedService =
    SERVICES.find((s) => s.id === activeTab) || SERVICES[3];

  const [customerName, setCustomerName] = useState('');
  const [phoneOrEmail, setPhoneOrEmail] = useState('');
  const [city, setCity] = useState('Kolkata');
  const [selectedPlan, setSelectedPlan] = useState(
    selectedService.options[0]
  );
  const [submitted, setSubmitted] = useState(false);

  const handleTabChange = (service) => {
    setActiveTab(service.id);
    setSelectedPlan(service.options[0]);
    setSubmitted(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await submitServiceRequest({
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
      alert('Unable to submit request. Please try again later.');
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
                <Icon
                  size={15}
                  className={active ? 'text-amber-400' : 'text-slate-500'}
                />
                <span>{s.title}</span>
              </button>
            );
          })}
        </div>

        <div className="bg-slate-50 rounded-3xl border border-slate-200 p-8 md:p-10 grid md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-6 space-y-4">
            <span className="inline-block bg-amber-400 text-slate-900 text-xs font-extrabold px-3 py-1 rounded-full">
              {selectedService.badge}
            </span>

            <h3 className="text-2xl md:text-3xl font-extrabold text-slate-900">
              {selectedService.title}
            </h3>

            <p className="text-slate-600 leading-relaxed">
              {selectedService.description}
            </p>

            <div className="space-y-2 pt-2">
              {selectedService.options.map((opt, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 text-sm font-semibold text-slate-800"
                >
                  <CheckCircle2
                    size={16}
                    className="text-emerald-600 shrink-0"
                  />
                  <span>{opt}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="md:col-span-6 bg-white p-6 md:p-8 rounded-2xl border border-slate-200 shadow-sm">
            {submitted ? (
              <div className="text-center py-8 space-y-3">
                <CheckCircle2
                  size={44}
                  className="text-emerald-500 mx-auto"
                />

                <h4 className="text-xl font-extrabold text-slate-900">
                  Request Confirmed!
                </h4>

                <p className="text-sm text-slate-500">
                  Tourflo team 15 minute ke andar aapke{' '}
                  {selectedService.title} request par contact karegi.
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
                <h4 className="font-extrabold text-lg text-slate-900">
                  {selectedService.cta}
                </h4>

                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1">
                    Select Plan / Role
                  </label>

                  <select
                    value={selectedPlan}
                    onChange={(e) => setSelectedPlan(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    {selectedService.options.map((opt, i) => (
                      <option key={i} value={opt}>
                        {opt}
                      </option>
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