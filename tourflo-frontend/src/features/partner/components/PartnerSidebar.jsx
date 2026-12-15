import { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  CarFront,
  PlusCircle,
  FileText,
  Users,
  LogOut,
  X,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  CalendarDays,
  Wallet,
  CreditCard,
  BarChart3,
  Bell,
  UserRound,
  LifeBuoy,
} from 'lucide-react';

const MENU_GROUPS = [
  {
    title: 'OVERVIEW',
    items: [
      {
        label: 'Dashboard',
        path: '/partner/dashboard',
        icon: LayoutDashboard,
        end: true,
      },
      {
        label: 'Bookings',
        path: '/partner/bookings',
        icon: CalendarDays,
        comingSoon: true,
      },
    ],
  },
  {
    title: 'FLEET & TEAM',
    items: [
      {
        label: 'My Vehicles',
        path: '/partner/vehicles',
        icon: CarFront,
        end: true,
      },
      {
        label: 'Add Vehicle',
        path: '/partner/vehicles/add',
        icon: PlusCircle,
        end: true,
      },
      {
        label: 'Drivers',
        path: '/partner/drivers',
        icon: Users,
        end: true,
      },
      {
        label: 'Documents',
        path: '/partner/documents',
        icon: FileText,
        end: true,
      },
    ],
  },
  {
    title: 'FINANCE & REPORTS',
    items: [
      {
        label: 'My Earnings',
        path: '/partner/earnings',
        icon: Wallet,
        comingSoon: true,
      },
      {
        label: 'Payments & Settlements',
        path: '/partner/settlements',
        icon: CreditCard,
        comingSoon: true,
      },
      {
        label: 'Reports & Analytics',
        path: '/partner/reports',
        icon: BarChart3,
        comingSoon: true,
      },
    ],
  },
  {
    title: 'ACCOUNT',
    items: [
      {
        label: 'Notifications',
        path: '/partner/notifications',
        icon: Bell,
        comingSoon: true,
      },
      {
        label: 'My Profile',
        path: '/partner/profile',
        icon: UserRound,
        comingSoon: true,
      },
      {
        label: 'Help & Support',
        path: '/partner/support',
        icon: LifeBuoy,
        comingSoon: true,
      },
    ],
  },
];

export default function PartnerSidebar({
  open,
  onClose,
  onLogout,
  partnerName = 'Partner',
  partnerEmail = 'Vehicle Partner',
}) {
  const [collapsed, setCollapsed] = useState(false);
  const initial = (partnerName || 'P').charAt(0).toUpperCase();

  // Close mobile drawer on Escape key
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  return (
    <>
      {/* Mobile Backdrop */}
      {open && (
        <div
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col bg-[#0B1F3A] text-white select-none transition-all duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'
          } ${collapsed ? 'lg:w-[74px]' : 'w-[256px]'}`}
      >
        {/* Top Brand Header */}
        <div
          className={`flex h-16 items-center border-b border-white/10 ${collapsed ? 'justify-center px-2' : 'justify-between px-4'
            }`}
        >
          {!collapsed && (
            <div>
              <div className="text-2xl font-black tracking-tight leading-none">
                tour<span className="text-amber-400">flo</span>
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                <ShieldCheck size={12} className="shrink-0 text-amber-400" />
                <span>Partner Portal</span>
              </div>
            </div>
          )}

          {/* Desktop Collapse Button */}
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden rounded-xl bg-white/10 p-2 text-slate-200 transition hover:bg-amber-400 hover:text-[#0B1F3A] lg:inline-flex"
          >
            {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
          </button>

          {/* Mobile Close Button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="rounded-xl bg-white/10 p-2 text-white transition hover:bg-white/20 lg:hidden"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-5">
          {MENU_GROUPS.map((group) => (
            <div key={group.title}>
              {!collapsed && (
                <p className="mb-2 px-2.5 text-[10px] font-extrabold tracking-widest text-slate-400">
                  {group.title}
                </p>
              )}

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;

                  const itemClass = `group flex items-center rounded-xl transition-all duration-150 ${collapsed
                      ? 'justify-center p-2.5'
                      : 'gap-2.5 px-3 py-2.5 text-left'
                    }`;

                  if (item.comingSoon) {
                    return (
                      <div
                        key={item.path}
                        title={collapsed ? `${item.label} - Coming Soon` : item.label}
                        aria-disabled="true"
                        className={`${itemClass} cursor-not-allowed text-slate-400 opacity-70`}
                      >
                        <Icon size={17} className="shrink-0" />

                        {!collapsed && (
                          <>
                            <span className="flex-1 truncate text-xs font-semibold">
                              {item.label}
                            </span>

                            <span className="rounded-md bg-white/10 px-1.5 py-1 text-[9px] font-bold text-amber-300">
                              SOON
                            </span>
                          </>
                        )}
                      </div>
                    );
                  }

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={item.end}
                      title={collapsed ? item.label : undefined}
                      onClick={onClose}
                      className={({ isActive }) =>
                        `${itemClass} ${isActive
                          ? 'bg-amber-400 font-extrabold text-[#0B1F3A] shadow-xs'
                          : 'font-semibold text-slate-300 hover:bg-white/[0.08] hover:text-white'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <Icon
                            size={17}
                            strokeWidth={isActive ? 2.5 : 2}
                            className="shrink-0"
                          />

                          {!collapsed && (
                            <>
                              <span className="flex-1 truncate text-xs">
                                {item.label}
                              </span>

                              {isActive && (
                                <ChevronRight size={14} strokeWidth={2.5} />
                              )}
                            </>
                          )}
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom Partner Profile & Logout */}
        <div className="border-t border-white/10 p-3">
          {!collapsed ? (
            <>
              <div className="mb-2.5 flex items-center gap-2.5 rounded-xl bg-white/[0.06] p-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-400 text-xs font-black text-[#0B1F3A]">
                  {initial}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-extrabold text-white">
                    {partnerName}
                  </p>
                  <p className="truncate text-[10px] text-slate-400">
                    {partnerEmail}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onLogout}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-400/25 bg-rose-500/10 px-3 py-2.5 text-xs font-extrabold text-rose-200 transition hover:bg-rose-500/20"
              >
                <LogOut size={14} />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onLogout}
              title="Logout"
              className="flex w-full items-center justify-center rounded-xl border border-rose-400/25 bg-rose-500/10 p-2.5 text-rose-200 transition hover:bg-rose-500/20"
            >
              <LogOut size={16} />
            </button>
          )}
        </div>
      </aside>
    </>
  );
}