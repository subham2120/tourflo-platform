import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Menu, Bell, Plus, ShieldCheck, CheckCircle2 } from 'lucide-react';

export default function PartnerHeader({
  onMenuClick,
  partnerName,
  title = 'Partner Dashboard',
  subtitle = 'Manage your Tourflo fleet, documents & bookings',
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);

  const displayName = partnerName || 'Partner';
  const initial = displayName.charAt(0).toUpperCase();

  // Close notification dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Left Section: Mobile Menu + Brand / Page Title */}
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Open partner menu"
            className="rounded-xl border border-slate-300 bg-[#F8FAFC] p-2 text-[#0B1F3A] transition hover:border-amber-400 hover:bg-amber-50 lg:hidden"
          >
            <Menu size={20} />
          </button>

          {/* Mobile Brand Mark */}
          <div className="flex items-center gap-2 lg:hidden">
            <span className="text-lg font-black tracking-tight text-[#0B1F3A]">
              tour<span className="text-amber-500">flo</span>
            </span>
            <span className="rounded-md bg-[#0B1F3A] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-400">
              Partner
            </span>
          </div>

          {/* Desktop Page Heading */}
          <div className="hidden min-w-0 lg:block">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-base font-black tracking-tight text-[#0B1F3A]">
                {title}
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-700">
                <ShieldCheck size={11} /> Partner Portal
              </span>
            </div>
            <p className="truncate text-xs text-slate-500">{subtitle}</p>
          </div>
        </div>

        {/* Right Section: Quick Action + Notifications + Partner Profile */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Quick Register Vehicle CTA */}
          <Link
            to="/partner/vehicles/add"
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500 bg-amber-400 px-3 py-2 text-xs font-extrabold text-[#0B1F3A] transition hover:bg-amber-300"
          >
            <Plus size={14} strokeWidth={2.5} />
            <span className="hidden sm:inline">Add Vehicle</span>
            <span className="sm:hidden">Add</span>
          </Link>

          {/* Notification Bell with Dropdown */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              aria-label="Notifications"
              className="relative rounded-xl border border-slate-200 bg-[#F8FAFC] p-2 text-[#0B1F3A] transition hover:border-amber-400 hover:bg-amber-50/40"
            >
              <Bell size={18} />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-amber-500 ring-2 ring-white" />
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-slate-300 bg-white p-3.5 shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-xs font-extrabold text-[#0B1F3A]">
                    Partner Updates
                  </span>
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-800">
                    Active
                  </span>
                </div>

                <div className="mt-2.5 space-y-2 text-xs">
                  <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/40 p-2.5">
                    <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-emerald-600" />
                    <div>
                      <p className="font-bold text-[#0B1F3A]">Portal Connected</p>
                      <p className="text-[11px] text-slate-600">
                        Keep RC, Insurance &amp; Permit updated for instant dispatch.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Partner Profile Badge */}
          <div className="flex items-center gap-2.5 border-l border-slate-200 pl-2.5 sm:pl-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-400 bg-[#0B1F3A] text-xs font-black text-amber-400">
              {initial}
            </div>

            <div className="hidden text-left sm:block">
              <p className="max-w-[140px] truncate text-xs font-extrabold text-[#0B1F3A]">
                {displayName}
              </p>
              <p className="text-[11px] font-semibold text-slate-500">
                Vehicle Partner
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}