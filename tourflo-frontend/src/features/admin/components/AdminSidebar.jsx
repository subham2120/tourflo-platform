
import React, { useState, useEffect, useMemo } from 'react';
import {
  LayoutDashboard,
  Users,
  UsersRound,
  BusFront,
  ClipboardCheck,
  Route,
  Ticket,
  Headset,
  CarFront,
  CalendarDays,
  LogOut,
  X,
  Search,
  ChevronDown,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  FileCheck,
  Wallet,
  CreditCard,
  BarChart3,
  Bell,
  UserRound,
  RotateCcw,
  ClipboardList,
  Settings,
} from 'lucide-react';

const NAV_GROUPS = [
  {
    id: 'overview',
    title: 'OVERVIEW',
    items: [
      {
        id: 'dashboard',
        label: 'Dashboard & Revenue',
        shortLabel: 'Dashboard',
        icon: LayoutDashboard,
      },
    ],
  },

  {
    id: 'booking',
    title: 'BOOKING & OPERATIONS',
    items: [
      {
        id: 'bookings',
        label: 'Bookings & Payments',
        shortLabel: 'Bookings',
        icon: Ticket,
      },
      {
        id: 'routes',
        label: 'Manage Routes',
        shortLabel: 'Routes',
        icon: Route,
      },
    ],
  },

  {
    id: 'fleet',
    title: 'FLEET & PARTNERS',
    items: [
      {
        id: 'vehicles',
        label: 'Vehicles',
        shortLabel: 'Vehicles',
        icon: CarFront,
      },
      {
        id: 'drivers',
        label: 'Driver Management',
        shortLabel: 'Drivers',
        icon: Users,
      },
      {
        id: 'assignments',
        label: 'Daily Assignment',
        shortLabel: 'Assign',
        icon: ClipboardCheck,
      },
      {
        id: 'routes',
        label: 'Manage Routes',
        shortLabel: 'Routes',
        icon: Route,
      },
      {
        id: 'owners',
        label: 'Owners & Documents',
        shortLabel: 'Owners',
        icon: FileCheck,
      },
    ],
  },

  {
    id: 'business',
    title: 'RENTALS & SERVICES',
    items: [
      {
        id: 'requests',
        label: 'Service Requests',
        shortLabel: 'Requests',
        icon: Headset,
      },
      {
        id: 'rentals',
        label: 'Rental Enquiries',
        shortLabel: 'Rentals',
        icon: CarFront,
      },
      {
        id: 'fleet',
        label: 'Rental Fleet',
        shortLabel: 'Fleet',
        icon: BusFront,
      },
      {
        id: 'occasions',
        label: 'Occasions',
        shortLabel: 'Occasions',
        icon: CalendarDays,
      },
    ],
  },

  {
    id: 'finance',
    title: 'FINANCE & REPORTS',
    items: [
      {
        id: 'payouts',
        label: 'Partner Payouts',
        shortLabel: 'Payouts',
        icon: Wallet,
        comingSoon: true,
      },
      {
        id: 'refunds',
        label: 'Refund Management',
        shortLabel: 'Refunds',
        icon: RotateCcw,
        comingSoon: true,
      },
      {
        id: 'financialReports',
        label: 'Financial Reports',
        shortLabel: 'Reports',
        icon: BarChart3,
        comingSoon: true,
      },
    ],
  },

  {
    id: 'system',
    title: 'CUSTOMERS & SYSTEM',
    items: [
      {
        id: 'customers',
        label: 'Customer Management',
        shortLabel: 'Customers',
        icon: UserRound,
        comingSoon: true,
      },
      {
        id: 'notifications',
        label: 'Notifications',
        shortLabel: 'Notifications',
        icon: Bell,
        comingSoon: true,
      },
      {
        id: 'adminUsers',
        label: 'Admin Users & Roles',
        shortLabel: 'Admin Users',
        icon: UsersRound,
        comingSoon: true,
      },
      {
        id: 'activityLogs',
        label: 'Activity Logs',
        shortLabel: 'Activity Logs',
        icon: ClipboardList,
        comingSoon: true,
      },
      {
        id: 'settings',
        label: 'System Settings',
        shortLabel: 'Settings',
        icon: Settings,
        comingSoon: true,
      },
    ],
  },
];

function SidebarContent({
  activeTab,
  onTabChange,
  onClose,
  adminUser,
  onLogout,
  badges = {},
  collapsed = false,
  onToggleCollapse,
  isMobile = false,
}) {
  const [menuSearch, setMenuSearch] = useState('');

  const [openGroups, setOpenGroups] = useState({
    overview: true,
    booking: true,
    fleet: true,
    business: true,
    finance: true,
    system: true,
  });

  const adminName = adminUser?.name || 'Tourflo Admin';
  const adminEmail = adminUser?.email || 'Administrator';
  const initial = adminName.charAt(0).toUpperCase();

  const toggleGroup = (groupId) => {
    setOpenGroups((prev) => ({
      ...prev,
      [groupId]: !prev[groupId],
    }));
  };

  const filteredGroups = useMemo(() => {
    const q = menuSearch.trim().toLowerCase();

    if (!q) return NAV_GROUPS;

    return NAV_GROUPS.map((group) => ({
      ...group,
      items: group.items.filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.id.toLowerCase().includes(q)
      ),
    })).filter((group) => group.items.length > 0);
  }, [menuSearch]);

  return (
    <div className="flex h-full flex-col bg-[#0B1F3A] text-white select-none">

      {/* Brand Header */}
      <div
        className={`flex items-center border-b border-white/10 py-4 ${collapsed && !isMobile
            ? 'justify-center px-2'
            : 'justify-between px-4'
          }`}
      >
        {(!collapsed || isMobile) && (
          <div>
            <div className="text-2xl font-black tracking-tight leading-none">
              tour<span className="text-amber-400">flo</span>
            </div>

            <div className="mt-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              <ShieldCheck
                size={12}
                className="text-amber-400 shrink-0"
              />
              <span>Admin Panel</span>
            </div>
          </div>
        )}

        {/* Collapse Button */}
        {!isMobile && onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="rounded-xl bg-white/10 p-2 text-slate-200 hover:bg-amber-400 hover:text-[#0B1F3A] transition"
          >
            {collapsed ? (
              <PanelLeftOpen size={17} />
            ) : (
              <PanelLeftClose size={17} />
            )}
          </button>
        )}

        {/* Mobile Close */}
        {isMobile && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-xl bg-white/10 p-2 text-white hover:bg-white/20 transition"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Quick Search */}
      {(!collapsed || isMobile) && (
        <div className="px-3 pt-3">
          <div className="relative">
            <Search
              size={13}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={menuSearch}
              onChange={(e) => setMenuSearch(e.target.value)}
              placeholder="Quick jump..."
              className="w-full rounded-xl bg-white/[0.07] border border-white/10 pl-8 pr-7 py-2 text-xs text-white placeholder:text-slate-400 focus:border-amber-400 focus:bg-white/[0.1] focus:outline-none transition"
            />

            {menuSearch && (
              <button
                type="button"
                onClick={() => setMenuSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                <X size={12} />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Navigation Groups */}
      <nav className="flex-1 space-y-4 overflow-y-auto px-2.5 py-4">
        {filteredGroups.length === 0 ? (
          <p className="px-3 py-4 text-center text-xs text-slate-400">
            No matching menu found
          </p>
        ) : (
          filteredGroups.map((group) => {
            const isGroupOpen = menuSearch.trim()
              ? true
              : openGroups[group.id];

            return (
              <div key={group.id}>

                {/* Group Header */}
                {(!collapsed || isMobile) && (
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.id)}
                    className="mb-1.5 flex w-full items-center justify-between px-2.5 text-[10px] font-extrabold tracking-widest text-slate-400 hover:text-amber-300 transition"
                  >
                    <span>{group.title}</span>

                    <ChevronDown
                      size={12}
                      className={`transition-transform duration-200 ${isGroupOpen ? 'rotate-0' : '-rotate-90'
                        }`}
                    />
                  </button>
                )}

                {isGroupOpen && (
                  <div className="space-y-1">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const active = activeTab === item.id;
                      const badgeCount = badges[item.id];

                      const itemClass = `group relative flex w-full items-center rounded-xl transition-all duration-150 ${collapsed && !isMobile
                          ? 'justify-center p-2.5'
                          : 'gap-2.5 px-3 py-2.5 text-left'
                        }`;

                      {/* Future Modules */ }
                      if (item.comingSoon) {
                        return (
                          <button
                            key={item.id}
                            type="button"
                            disabled
                            aria-disabled="true"
                            title={
                              collapsed && !isMobile
                                ? `${item.label} - Coming Soon`
                                : undefined
                            }
                            className={`${itemClass} cursor-not-allowed text-slate-400 opacity-65`}
                          >
                            <Icon
                              size={17}
                              className="shrink-0"
                            />

                            {(!collapsed || isMobile) && (
                              <>
                                <span className="flex-1 truncate text-xs font-semibold">
                                  {item.label}
                                </span>

                                <span className="rounded-md bg-white/10 px-1.5 py-1 text-[9px] font-bold text-amber-300">
                                  SOON
                                </span>
                              </>
                            )}
                          </button>
                        );
                      }

                      {/* Existing Active Modules */ }
                      return (
                        <button
                          key={item.id}
                          type="button"
                          title={
                            collapsed && !isMobile
                              ? item.label
                              : undefined
                          }
                          onClick={() => {
                            onTabChange(item.id);

                            if (isMobile) {
                              onClose();
                            }
                          }}
                          className={`${itemClass} ${active
                              ? 'bg-amber-400 text-[#0B1F3A] font-extrabold shadow-sm'
                              : 'text-slate-300 font-semibold hover:bg-white/[0.08] hover:text-white'
                            }`}
                        >
                          <Icon
                            size={17}
                            strokeWidth={active ? 2.5 : 2}
                            className="shrink-0"
                          />

                          {(!collapsed || isMobile) && (
                            <>
                              <span className="flex-1 truncate text-xs">
                                {item.label}
                              </span>

                              {badgeCount !== undefined &&
                                badgeCount !== null && (
                                  <span
                                    className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${active
                                        ? 'bg-[#0B1F3A] text-amber-400'
                                        : 'bg-white/10 text-slate-200'
                                      }`}
                                  >
                                    {badgeCount}
                                  </span>
                                )}
                            </>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })
        )}
      </nav>

      {/* Admin Profile & Logout */}
      <div className="border-t border-white/10 p-3">
        {!collapsed || isMobile ? (
          <>
            <div className="mb-2.5 flex items-center gap-2.5 rounded-xl bg-white/[0.06] p-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-400 text-xs font-black text-[#0B1F3A]">
                {initial}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-extrabold text-white">
                  {adminName}
                </p>

                <p className="truncate text-[10px] text-slate-400">
                  {adminEmail}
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
    </div>
  );
}

export default function AdminSidebar({
  activeTab,
  onTabChange,
  isOpen,
  onClose,
  adminUser,
  onLogout,
  badges = {},
}) {
  const [collapsed, setCollapsed] = useState(false);

  // Close mobile drawer on Escape key
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 transition-all duration-200 lg:block ${collapsed ? 'w-[74px]' : 'w-[256px]'
          }`}
      >
        <SidebarContent
          activeTab={activeTab}
          onTabChange={onTabChange}
          onClose={onClose}
          adminUser={adminUser}
          onLogout={onLogout}
          badges={badges}
          collapsed={collapsed}
          onToggleCollapse={() => {
            setCollapsed((prev) => !prev);
          }}
        />
      </aside>

      {/* Mobile Drawer */}
      {isOpen && (
        <div
          className="fixed inset-0 z-[60] flex bg-slate-950/60 backdrop-blur-xs lg:hidden"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              onClose();
            }
          }}
        >
          <aside className="h-full w-[270px] max-w-[82vw] shadow-2xl">
            <SidebarContent
              activeTab={activeTab}
              onTabChange={onTabChange}
              onClose={onClose}
              adminUser={adminUser}
              onLogout={onLogout}
              badges={badges}
              isMobile
            />
          </aside>
        </div>
      )}
    </>
  );
}
