import React from 'react';
import { NavLink, Link } from 'react-router-dom';

export default function Navbar() {
  const navItems = [
    { path: '/how-it-works', label: 'How It Works' },
    { path: '/routes', label: 'Available Routes' },
    { path: '/rentals', label: 'Rentals' },
    { path: '/luxe-cabs', label: 'LUXE Cabs' },
    { path: '/corporate', label: 'Tourflo Corporate' },
    { path: '/corporate-pass', label: 'Corporate Pass', isNew: true },
    { path: '/ads', label: 'Ads with Tourflo' },
    { path: '/careers', label: 'Careers' },
  ];

  return (
    <div className="sticky top-4 z-40 px-4">
      <nav className="max-w-7xl mx-auto bg-white/95 backdrop-blur-md shadow-lg shadow-slate-200/60 border border-slate-100 rounded-full px-6 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link
          to="/routes"
          className="text-2xl font-extrabold tracking-tight text-slate-900 flex items-center"
        >
          tour<span className="text-amber-500">flo</span>
        </Link>

        {/* Dedicated Page Links */}
        <div className="hidden lg:flex items-center gap-6 text-[13px] font-semibold text-slate-600">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `relative py-1.5 transition ${
                  isActive
                    ? 'text-slate-950 font-extrabold after:content-[""] after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:bg-amber-400 after:rounded-full'
                    : 'hover:text-slate-950'
                }`
              }
            >
              {item.isNew && (
                <span className="absolute -top-3 right-0 bg-amber-400 text-slate-900 text-[9px] font-extrabold px-1.5 py-0.2 rounded">
                  NEW
                </span>
              )}
              {item.label}
            </NavLink>
          ))}
        </div>

        {/* Right Action Button (Sirf Book Now) */}
        <Link
          to="/book"
          className="bg-[#0B1F3A] hover:bg-slate-800 text-white text-xs font-bold px-5 py-2.5 rounded-full transition"
        >
          Book Now
        </Link>
      </nav>
    </div>
  );
}