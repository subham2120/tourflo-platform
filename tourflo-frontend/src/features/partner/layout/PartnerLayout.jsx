
import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';

import PartnerSidebar from '../components/PartnerSidebar';
import PartnerHeader from '../components/PartnerHeader';
import { useAuth } from '../../../context/AuthContext';

export default function PartnerLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const { user, logoutCustomer } = useAuth();

  const handleLogout = () => {
    logoutCustomer();
    navigate('/partner/login', { replace: true });
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <PartnerSidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={handleLogout}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <PartnerHeader
          onMenuClick={() => setSidebarOpen(true)}
          partnerName={user?.name || user?.fullName || 'Partner'}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
