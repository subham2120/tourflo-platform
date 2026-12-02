import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CalendarDays, MapPin, RotateCcw, Search } from 'lucide-react';

const getLocalDateString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getText = (value) => (typeof value === 'string' ? value.trim() : '');

export default function SmartBusSearch({ routes = [], initialDate, onSearch }) {
  const today = getLocalDateString();
  const [fromCity, setFromCity] = useState('');
  const [toCity, setToCity] = useState('');
  const [travelDate, setTravelDate] = useState(
    initialDate && initialDate >= today ? initialDate : today
  );

  useEffect(() => {
    if (initialDate && initialDate >= getLocalDateString()) {
      setTravelDate(initialDate);
    }
  }, [initialDate]);

  const fromCities = useMemo(() => {
    return [...new Set(routes.map((route) => getText(route?.pickupCity)).filter(Boolean))]
      .sort((a, b) => a.localeCompare(b));
  }, [routes]);

  const destinations = useMemo(() => {
    if (!fromCity) return [];
    return [...new Set(
      routes
        .filter((route) => getText(route?.pickupCity) === fromCity)
        .map((route) => getText(route?.destinationCity))
        .filter(Boolean)
    )].sort((a, b) => a.localeCompare(b));
  }, [routes, fromCity]);

  const handleFromChange = (event) => {
    setFromCity(event.target.value);
    setToCity('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!fromCity || !toCity || !travelDate) return;
    onSearch?.({ pickup: fromCity, destination: toCity, date: travelDate });
  };

  const handleReset = () => {
    setFromCity('');
    setToCity('');
    setTravelDate(getLocalDateString());
    onSearch?.({ pickup: '', destination: '', date: getLocalDateString() });
  };

  return (
    <section className="mt-7 rounded-3xl border border-slate-200 bg-[#F8F8F6] p-4 sm:p-5 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-amber-700">Smart bus search</p>
          <h2 className="text-lg sm:text-xl font-extrabold text-[#0B1F3A] mt-1">
            Where would you like to travel?
          </h2>
        </div>
        <span className="text-xs font-semibold text-slate-500">Find AC buses by city and date</span>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto_auto] gap-3 items-end">
        <div>
          <label htmlFor="tourflo-from-city" className="block text-xs font-bold text-slate-600 mb-1.5">
            From city
          </label>
          <div className="relative">
            <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-amber-600 pointer-events-none" />
            <select
              id="tourflo-from-city"
              required
              value={fromCity}
              onChange={handleFromChange}
              className="w-full appearance-none rounded-xl border border-slate-300 bg-white py-3 pl-9 pr-3 text-sm font-semibold text-slate-800 outline-none focus:border-amber-400"
            >
              <option value="">Select pickup city</option>
              {fromCities.map((city) => <option key={city} value={city}>{city}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="tourflo-to-city" className="block text-xs font-bold text-slate-600 mb-1.5">
            To destination
          </label>
          <div className="relative">
            <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#0B1F3A] pointer-events-none" />
            <select
              id="tourflo-to-city"
              required
              value={toCity}
              onChange={(event) => setToCity(event.target.value)}
              disabled={!fromCity || destinations.length === 0}
              className="w-full appearance-none rounded-xl border border-slate-300 bg-white py-3 pl-9 pr-3 text-sm font-semibold text-slate-800 outline-none focus:border-amber-400 disabled:bg-slate-100 disabled:text-slate-400"
            >
              <option value="">{fromCity ? 'Select destination' : 'Select from city first'}</option>
              {destinations.map((city) => <option key={city} value={city}>{city}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="tourflo-travel-date" className="block text-xs font-bold text-slate-600 mb-1.5">
            Travel date
          </label>
          <div className="relative">
            <CalendarDays size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
            <input
              id="tourflo-travel-date"
              type="date"
              required
              min={today}
              value={travelDate}
              onChange={(event) => setTravelDate(event.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-9 pr-3 text-sm font-semibold text-slate-800 outline-none focus:border-amber-400"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={!fromCity || !toCity || !travelDate}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-extrabold text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
        >
          <Search size={16} /> Search buses <ArrowRight size={15} />
        </button>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-100"
        >
          <RotateCcw size={15} /> Reset
        </button>
      </form>
    </section>
  );
}
