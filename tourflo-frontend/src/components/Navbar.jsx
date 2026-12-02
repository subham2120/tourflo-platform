
import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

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

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="sticky top-3 z-50 px-3 sm:px-4">
      <nav className="max-w-7xl mx-auto bg-white/95 backdrop-blur-md shadow-lg shadow-slate-200/60 border border-slate-100 rounded-full px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between">

        {/* Logo */}
        <Link
          to="/routes"
          onClick={closeMenu}
          className="text-2xl font-extrabold tracking-tight text-slate-900 flex items-center shrink-0"
        >
          tour<span className="text-amber-500">flo</span>
        </Link>

        {/* Desktop Navigation */}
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
                <span className="absolute -top-3 right-0 bg-amber-400 text-slate-900 text-[9px] font-extrabold px-1.5 py-0.5 rounded">
                  NEW
                </span>
              )}
              {item.label}
            </NavLink>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Link
            to="/book"
            onClick={closeMenu}
            className="bg-[#0B1F3A] hover:bg-slate-800 text-white text-xs font-bold px-4 sm:px-5 py-2.5 rounded-full transition whitespace-nowrap"
          >
            Book Now
          </Link>

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            className="lg:hidden flex items-center justify-center w-10 h-10 rounded-full bg-slate-100 hover:bg-amber-100 text-slate-900 transition"
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      {/* Mobile Dropdown */}
      {menuOpen && (
        <div
          id="mobile-navigation"
          className="lg:hidden max-w-7xl mx-auto mt-2 bg-white/95 backdrop-blur-md border border-slate-100 rounded-2xl shadow-xl p-3 max-h-[75vh] overflow-y-auto"
        >
          <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={closeMenu}
                className={({ isActive }) =>
                  `flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition ${
                    isActive
                      ? 'bg-amber-50 text-slate-950'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'
                  }`
                }
              >
                <span>{item.label}</span>

                {item.isNew && (
                  <span className="bg-amber-400 text-slate-900 text-[9px] font-extrabold px-2 py-1 rounded-full">
                    NEW
                  </span>
                )}
              </NavLink>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
