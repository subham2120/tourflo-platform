
import { Menu, Bell, UserCircle } from 'lucide-react';

export default function PartnerHeader({ onMenuClick, partnerName }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-gray-200 bg-white px-4 sm:px-6">

      {/* Left Section */}
      <div className="flex items-center gap-3">

        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 lg:hidden"
          aria-label="Open sidebar"
        >
          <Menu size={22} />
        </button>

        <div>
          <h1 className="text-sm font-semibold text-gray-800 sm:text-base">
            Partner Dashboard
          </h1>

          <p className="hidden text-xs text-gray-500 sm:block">
            Manage your Tourflo business
          </p>
        </div>

      </div>

      {/* Right Section */}
      <div className="flex items-center gap-3">

        <button
          type="button"
          className="relative rounded-full p-2 text-gray-500 transition hover:bg-gray-100"
          aria-label="Notifications"
        >
          <Bell size={20} />

          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
        </button>

        <div className="flex items-center gap-2 border-l border-gray-200 pl-3">

          <UserCircle size={28} className="text-gray-500" />

          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-gray-800">
              {partnerName || 'Partner'}
            </p>

            <p className="text-xs text-gray-500">
              Vehicle Partner
            </p>
          </div>

        </div>

      </div>

    </header>
  );
}
