import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, ShieldCheck, MessageCircle } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#0B1F3A] text-slate-300 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        {/* Top Company Introduction & Links */}
        <div className="grid lg:grid-cols-12 gap-8 pb-8 border-b border-white/10">
          <div className="lg:col-span-5 space-y-3">
            <Link to="/" className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white inline-block">
              tour<span className="text-amber-400">flo</span>
            </Link>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-md">
              Tourflo is an AC bus booking and enterprise mobility platform built for reliable daily office commutes, inter-corridor shuttles, chauffeur-driven rentals, and corporate employee transport.
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 bg-white/5 border border-white/10 px-3 py-1 rounded-full text-[11px] font-bold text-emerald-400">
                <ShieldCheck size={14} /> ISO 27001:2022 Certified
              </span>
              <span className="text-[11px] font-semibold text-slate-400">
                Mumbai · Delhi NCR · Hyderabad · Kolkata
              </span>
            </div>
          </div>

          {/* 3 Link Columns */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-6">
            {/* Services */}
            <div>
              <h4 className="text-white font-extrabold uppercase tracking-wider text-xs mb-3">
                Mobility Services
              </h4>
              <ul className="space-y-2 text-slate-300 text-xs font-medium">
                <li><Link to="/routes" className="hover:text-amber-400 transition">AC Bus Booking</Link></li>
                <li><Link to="/rentals" className="hover:text-amber-400 transition">Bus &amp; Group Rentals</Link></li>
                <li><Link to="/luxe-cabs" className="hover:text-amber-400 transition">LUXE Cabs</Link></li>
                <li><Link to="/corporate" className="hover:text-amber-400 transition">Tourflo Corporate</Link></li>
                <li><Link to="/corporate-pass" className="hover:text-amber-400 transition">Corporate Pass</Link></li>
                <li><Link to="/ads" className="hover:text-amber-400 transition">Ads with Tourflo</Link></li>
              </ul>
            </div>

            {/* Company & Policies */}
            <div>
              <h4 className="text-white font-extrabold uppercase tracking-wider text-xs mb-3">
                Company &amp; Legal
              </h4>
              <ul className="space-y-2 text-slate-300 text-xs font-medium">
                <li><Link to="/how-it-works" className="hover:text-amber-400 transition">How It Works</Link></li>
                <li><Link to="/careers" className="hover:text-amber-400 transition">Careers</Link></li>
                <li><Link to="/how-it-works" className="hover:text-amber-400 transition">Privacy Policy</Link></li>
                <li><Link to="/how-it-works" className="hover:text-amber-400 transition">Terms &amp; Conditions</Link></li>
                <li><Link to="/how-it-works" className="hover:text-amber-400 transition">Cancellation &amp; Refund</Link></li>
              </ul>
            </div>

            {/* Contact Details */}
            <div className="col-span-2 sm:col-span-1">
              <h4 className="text-white font-extrabold uppercase tracking-wider text-xs mb-3">
                Contact &amp; Support
              </h4>
              <ul className="space-y-2.5 text-slate-300 text-xs">
                <li>
                  <a
                    href="mailto:support@tourflo.in"
                    className="flex items-center gap-2 hover:text-amber-400 transition"
                  >
                    <Mail size={14} className="text-amber-400 shrink-0" />
                    <span className="truncate">support@tourflo.in</span>
                  </a>
                </li>
                <li>
                  <a
                    href="tel:02248900198"
                    className="flex items-center gap-2 hover:text-amber-400 transition"
                  >
                    <Phone size={14} className="text-amber-400 shrink-0" />
                    <span>022-48900198</span>
                  </a>
                </li>
                <li>
                  <a
                    href="https://wa.me/912248900198"
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2 text-emerald-400 hover:text-emerald-300 font-semibold transition"
                  >
                    <MessageCircle size={14} className="shrink-0" />
                    <span>WhatsApp Support</span>
                  </a>
                </li>
                <li className="flex items-start gap-2 text-slate-400">
                  <MapPin size={14} className="text-amber-400 shrink-0 mt-0.5" />
                  <span>BKC, Mumbai · Sector V, Kolkata · India</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Portals */}
        <div className="pt-6 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-400 gap-3">
          <p>© {new Date().getFullYear()} Tourflo (A Beltuz Company). All rights reserved.</p>
          <div className="flex items-center gap-4 font-semibold">
            <Link to="/login" className="hover:text-amber-400 transition">Customer Login</Link>
            <span className="text-slate-600">|</span>
            <Link to="/admin/login" className="hover:text-amber-400 transition">Admin Portal</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}