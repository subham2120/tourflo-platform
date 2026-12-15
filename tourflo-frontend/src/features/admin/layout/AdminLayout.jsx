import React, { useState } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import AdminHeader from '../components/AdminHeader';

export default function AdminLayout({
  activeTab,
  onTabChange,
  adminUser,
  onLogout,
  badges,
  headerTitle,
  headerSubtitle,
  loading = false,
  showAddRoute = false,
  onAddRoute,
  onRefresh,
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleTabSwitch = (tabId) => {
    onTabChange(tabId);
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col lg:flex-row">
      <AdminSidebar
        activeTab={activeTab}
        onTabChange={handleTabSwitch}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        adminUser={adminUser}
        onLogout={onLogout}
        badges={badges}
      />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden">
        <div className="max-w-7xl mx-auto space-y-6">
          <AdminHeader
            title={headerTitle}
            subtitle={headerSubtitle}
            loading={loading}
            showAddRoute={showAddRoute}
            onAddRoute={onAddRoute}
            onRefresh={onRefresh}
            onOpenSidebar={() => setSidebarOpen(true)}
            onLogout={onLogout}
          />

          {children}
        </div>
      </main>
    </div>
  );
}