import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#0B1F3A] text-slate-300 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-6 py-14">
        {/* Top Company Introduction */}
        <div className="grid lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          <div className="lg:col-span-5 space-y-3">
            <Link to="/routes" className="text-3xl font-extrabold tracking-tight text-white inline-block">
              tour<span className="text-amber-400">flo</span>
            </Link>
            <p className="text-sm text-slate-300 leading-relaxed max-w-md">
              Tourflo is an AC bus booking and enterprise mobility platform built for reliable daily office commutes, inter-corridor shuttles, chauffeur-driven rentals, and corporate employee transport.
            </p>
          </div>

          {/* 3 Link Columns */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
            {/* Services */}
            <div>
              <h4 className="text-white font-extrabold uppercase tracking-wider text-xs mb-4">
                Mobility Services
              </h4>
              <ul className="space-y-2.5 text-slate-300 text-xs font-medium">
                <li><Link to="/routes" className="hover:text-amber-400 transition">AC Bus Booking</Link></li>
                <li><Link to="/rentals" className="hover:text-amber-400 transition">Rentals</Link></li>
                <li><Link to="/luxe-cabs" className="hover:text-amber-400 transition">LUXE Cabs</Link></li>
                <li><Link to="/corporate" className="hover:text-amber-400 transition">Corporate Services</Link></li>
                <li><Link to="/corporate-pass" className="hover:text-amber-400 transition">Corporate Pass</Link></li>
              </ul>
            </div>

            {/* Company & Policies */}
            <div>
              <h4 className="text-white font-extrabold uppercase tracking-wider text-xs mb-4">
                Company & Legal
              </h4>
              <ul className="space-y-2.5 text-slate-300 text-xs font-medium">
                <li><Link to="/how-it-works" className="hover:text-amber-400 transition">About Tourflo</Link></li>
                <li><Link to="/how-it-works" className="hover:text-amber-400 transition">Customer Support</Link></li>
                <li><Link to="/how-it-works" className="hover:text-amber-400 transition">Privacy Policy</Link></li>
                <li><Link to="/how-it-works" className="hover:text-amber-400 transition">Terms and Conditions</Link></li>
                <li><Link to="/how-it-works" className="hover:text-amber-400 transition">Cancellation and Refund Policy</Link></li>
              </ul>
            </div>

            {/* Contact Details (Clearly Labelled Placeholders) */}
            <div className="col-span-2 sm:col-span-1">
              <h4 className="text-white font-extrabold uppercase tracking-wider text-xs mb-4">
                Contact & Support
              </h4>
              <ul className="space-y-2.5 text-slate-300 text-xs">
                <li className="flex items-start gap-2">
                  <Mail size={14} className="text-amber-400 shrink-0 mt-0.5" />
                  <span>[Support Email Placeholder: support@tourflo.example]</span>
                </li>
                <li className="flex items-start gap-2">
                  <Phone size={14} className="text-amber-400 shrink-0 mt-0.5" />
                  <span>[Support Phone Placeholder: +91-00000-00000]</span>
                </li>
                <li className="flex items-start gap-2">
                  <MapPin size={14} className="text-amber-400 shrink-0 mt-0.5" />
                  <span>[Registered Office Address Placeholder — City, State, India]</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-400 gap-3">
          <p>© {new Date().getFullYear()} Tourflo [Company Legal Name Placeholder]. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link to="/login" className="hover:text-amber-400 transition">Customer Login</Link>
            <Link to="/admin/login" className="hover:text-amber-400 transition">Admin Portal</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}