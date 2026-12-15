import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';

import PartnerSidebar from '../components/PartnerSidebar';
import PartnerHeader from '../components/PartnerHeader';
import { useAuth } from '../../../context/AuthContext';

export default function PartnerLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const auth = useAuth();
  const user = auth?.user ?? null;
  const logoutCustomer = auth?.logoutCustomer;

  const handleLogout = () => {
    if (typeof logoutCustomer === 'function') {
      logoutCustomer();
    }
    navigate('/partner/login', { replace: true });
  };

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      <PartnerSidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={handleLogout}
        partnerName={user?.name || user?.fullName || 'Partner'}
        partnerEmail={user?.email || 'Vehicle Partner'}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <PartnerHeader
          onMenuClick={() => setSidebarOpen(true)}
          partnerName={user?.name || user?.fullName || 'Partner'}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="mx-auto w-full max-w-7xl"
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
}