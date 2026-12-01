import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-900">
      <div className="max-w-7xl mx-auto px-6 py-16">
        {/* Top Brand + Certification Row */}
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-12 border-b border-slate-800 gap-4">
          <div>
            <Link to="/routes" className="text-3xl font-extrabold tracking-tight text-white">
              tour<span className="text-amber-400">flo</span>
            </Link>
            <p className="text-xs text-slate-400 mt-1">
              Premium AC Bus Commute, Outstation Tours & LUXE Chauffeur Mobility.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 bg-slate-900 border border-slate-800 px-4 py-2 rounded-full text-xs font-bold text-emerald-400">
            <ShieldCheck size={16} />
            <span>ISO 27001:2022 Certified</span>
          </div>
        </div>

        {/* 4-Column Navigation Links */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 py-12 text-sm">
          {/* Column 1: Support */}
          <div>
            <h4 className="text-white font-extrabold uppercase tracking-wider text-xs mb-4">
              Support
            </h4>
            <ul className="space-y-2.5 text-slate-400 text-xs font-medium">
              <li><Link to="/corporate" className="hover:text-amber-400 transition">Contact Us</Link></li>
              <li><Link to="/how-it-works" className="hover:text-amber-400 transition">Customer Guidelines</Link></li>
              <li><Link to="/how-it-works" className="hover:text-amber-400 transition">FAQs</Link></li>
              <li><Link to="/how-it-works" className="hover:text-amber-400 transition">How It Works</Link></li>
            </ul>
          </div>

          {/* Column 2: Company */}
          <div>
            <h4 className="text-white font-extrabold uppercase tracking-wider text-xs mb-4">
              Company
            </h4>
            <ul className="space-y-2.5 text-slate-400 text-xs font-medium">
              <li><Link to="/careers" className="hover:text-amber-400 transition">Careers</Link></li>
              <li><Link to="/how-it-works" className="hover:text-amber-400 transition">Disclosures</Link></li>
              <li><Link to="/how-it-works" className="hover:text-amber-400 transition">Privacy Policy</Link></li>
              <li><Link to="/how-it-works" className="hover:text-amber-400 transition">Refunds & Cancellation</Link></li>
              <li><Link to="/corporate-pass" className="hover:text-amber-400 transition">Subscription Policy</Link></li>
              <li><Link to="/how-it-works" className="hover:text-amber-400 transition">Terms & Conditions</Link></li>
              <li><Link to="/how-it-works" className="hover:text-amber-400 transition">Cookie Preferences</Link></li>
            </ul>
          </div>

          {/* Column 3: Our Services */}
          <div>
            <h4 className="text-white font-extrabold uppercase tracking-wider text-xs mb-4">
              Our Services
            </h4>
            <ul className="space-y-2.5 text-slate-400 text-xs font-medium">
              <li><Link to="/routes" className="hover:text-amber-400 transition">Home to Office AC Bus</Link></li>
              <li><Link to="/luxe-cabs" className="hover:text-amber-400 transition">LUXE Cabs</Link></li>
              <li><Link to="/rentals" className="hover:text-amber-400 transition">Bus Rentals</Link></li>
              <li><Link to="/corporate" className="hover:text-amber-400 transition">Tourflo Corporate</Link></li>
              <li><Link to="/corporate-pass" className="hover:text-amber-400 transition">Corporate Pass</Link></li>
            </ul>
          </div>

          {/* Column 4: LUXE Cabs */}
          <div>
            <h4 className="text-white font-extrabold uppercase tracking-wider text-xs mb-4">
              LUXE Cabs
            </h4>
            <ul className="space-y-2.5 text-slate-400 text-xs font-medium">
              <li><Link to="/luxe-cabs" className="hover:text-amber-400 transition">Mumbai Airport taxi</Link></li>
              <li><Link to="/luxe-cabs" className="hover:text-amber-400 transition">Navi Mumbai Airport taxi</Link></li>
              <li><Link to="/luxe-cabs" className="hover:text-amber-400 transition">Outstation cabs from Mumbai</Link></li>
              <li><Link to="/luxe-cabs" className="hover:text-amber-400 transition">Local cabs in Mumbai</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-8 border-t border-slate-900 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500 gap-2">
          <p>© {new Date().getFullYear()} Tourflo Mobility Pvt. Ltd. All rights reserved.</p>
          <p>Up to ₹200 Tourflo Cash on signup • Cancel Anytime</p>
        </div>
      </div>
    </footer>
  );
}