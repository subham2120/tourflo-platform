
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  CarFront,
  PlusCircle,
  FileText,
  Users,
  LogOut,
  X
} from 'lucide-react';

const menuItems = [
  {
    label: 'Dashboard',
    path: '/partner/dashboard',
    icon: LayoutDashboard
  },
  {
    label: 'My Vehicles',
    path: '/partner/vehicles',
    icon: CarFront
  },
  {
    label: 'Add Vehicle',
    path: '/partner/vehicles/add',
    icon: PlusCircle
  },
  {
    label: 'Documents',
    path: '/partner/documents',
    icon: FileText
  },
  {
    label: 'Drivers',
    path: '/partner/drivers',
    icon: Users
  }
];

export default function PartnerSidebar({ open, onClose, onLogout }) {
  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50 flex w-64 flex-col
          border-r border-gray-200 bg-white
          transition-transform duration-300
          lg:static lg:translate-x-0
          ${open ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <div className="flex h-16 items-center justify-between border-b px-5">
          <div>
            <h2 className="text-xl font-bold text-blue-700">TOURFLO</h2>
            <p className="text-xs text-gray-500">Partner Portal</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 hover:bg-gray-100 lg:hidden"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-4">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
            Main Menu
          </p>

          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
                    isActive
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`
                }
              >
                <Icon size={19} />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t p-4">
          <button
            type="button"
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-red-600 hover:bg-red-50"
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
