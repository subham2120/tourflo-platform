import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Menu, X, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user } = useAuth() || {};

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
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* 1. Logo */}
        <Link
          to="/"
          onClick={closeMenu}
          className="flex items-center gap-2.5 shrink-0"
        >
          <img
            src="/tourflo-logo.png"
            alt="Tourflo Logo"
            className="w-9 h-9 object-contain"
          />
          <span className="text-2xl font-extrabold tracking-tight text-[#0B1F3A]">
            tour<span className="text-amber-500">flo</span>
          </span>
        </Link>

        {/* 2. Desktop Links */}
        <div className="hidden lg:flex items-center gap-5 xl:gap-6">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `relative py-5 text-[13px] transition-colors ${
                  isActive
                    ? 'text-[#0B1F3A] font-bold after:content-[""] after:absolute after:bottom-0 after:left-0 after:w-full after:h-[2.5px] after:bg-amber-400'
                    : 'text-slate-600 font-medium hover:text-[#0B1F3A]'
                }`
              }
            >
              {item.label}
              {item.isNew && (
                <span className="ml-1.5 bg-amber-100 text-amber-800 text-[9px] font-extrabold px-1.5 py-0.5 rounded-full">
                  NEW
                </span>
              )}
            </NavLink>
          ))}
        </div>

        {/* 3. Right Side Buttons */}
        <div className="flex items-center gap-3">
          {user ? (
            <Link
              to="/profile"
              onClick={closeMenu}
              className="hidden sm:inline-flex items-center gap-1.5 text-[#0B1F3A] bg-amber-50 hover:bg-amber-100 border border-amber-200/70 text-xs font-bold px-3.5 py-2 rounded-lg transition whitespace-nowrap"
            >
              <User size={14} className="text-amber-600" />
              <span>{user.name.split(' ')[0]}</span>
            </Link>
          ) : (
            <Link
              to="/login"
              onClick={closeMenu}
              className="hidden sm:inline-flex items-center text-xs font-semibold text-slate-700 hover:text-[#0B1F3A] px-3 py-2 rounded-lg transition whitespace-nowrap"
            >
              Login
            </Link>
          )}

          <Link
            to="/book"
            onClick={closeMenu}
            className="bg-[#0B1F3A] hover:bg-slate-800 text-white text-xs font-semibold px-4 sm:px-5 py-2.5 rounded-lg shadow-sm transition whitespace-nowrap"
          >
            Book Now
          </Link>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            className="lg:hidden flex items-center justify-center w-9 h-9 rounded-lg text-slate-700 hover:bg-slate-100 transition"
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </nav>

      {/* 4. Mobile Dropdown */}
      {menuOpen && (
        <div className="lg:hidden bg-white border-b border-slate-200 px-4 pt-2 pb-4 shadow-lg">
          <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={closeMenu}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition ${
                    isActive
                      ? 'bg-amber-50 text-[#0B1F3A] font-bold'
                      : 'text-slate-600 font-medium hover:bg-slate-50 hover:text-[#0B1F3A]'
                  }`
                }
              >
                <span>{item.label}</span>
                {item.isNew && (
                  <span className="bg-amber-100 text-amber-800 text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                    NEW
                  </span>
                )}
              </NavLink>
            ))}

            {/* Mobile Account Buttons */}
            <div className="border-t border-slate-100 mt-2 pt-3 flex gap-2">
              {user ? (
                <Link
                  to="/profile"
                  onClick={closeMenu}
                  className="flex-1 flex items-center justify-center gap-1.5 bg-amber-50 text-[#0B1F3A] text-xs font-bold py-2.5 rounded-lg"
                >
                  <User size={14} className="text-amber-600" />
                  <span>My Profile ({user.name.split(' ')[0]})</span>
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={closeMenu}
                    className="flex-1 text-center border border-slate-200 text-slate-800 text-xs font-semibold py-2.5 rounded-lg"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={closeMenu}
                    className="flex-1 text-center bg-[#0B1F3A] text-white text-xs font-semibold py-2.5 rounded-lg"
                  >
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}