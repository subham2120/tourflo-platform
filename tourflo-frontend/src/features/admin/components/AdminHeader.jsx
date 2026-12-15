import React from 'react';
import { Menu, Plus, RefreshCw } from 'lucide-react';

export default function AdminHeader({
  title,
  subtitle,
  loading = false,
  showAddRoute = false,
  onAddRoute,
  onRefresh,
  onOpenSidebar,
  onLogout,
}) {
  return (
    <>
      {/* Mobile Top Bar */}
      <header className="lg:hidden sticky top-0 z-30 bg-[#0B1F3A] text-white px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenSidebar}
            aria-label="Open menu"
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white"
          >
            <Menu size={20} />
          </button>
          <span className="text-lg font-extrabold tracking-tight">
            tour<span className="text-amber-400">flo</span>{' '}
            <span className="text-xs font-medium text-slate-300">Admin</span>
          </span>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="text-xs font-bold bg-white/10 px-3 py-1.5 rounded-lg text-amber-300"
        >
          Logout
        </button>
      </header>

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#0B1F3A] tracking-tight">
            {title}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            {subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {showAddRoute && (
            <button
              type="button"
              onClick={onAddRoute}
              className="bg-amber-400 hover:bg-amber-300 text-[#0B1F3A] font-extrabold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 border border-amber-500 transition"
            >
              <Plus size={15} />
              <span>Add Bus Route</span>
            </button>
          )}
          <button
            type="button"
            onClick={onRefresh}
            className="bg-white border border-slate-300 hover:border-[#0B1F3A] text-[#0B1F3A] font-bold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 transition"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
        </div>
      </div>
    </>
  );
}