import { useCallback, useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  CarFront,
  CheckCircle2,
  Clock,
  FileText,
  RefreshCw,
  Building2,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';

import { useAuth } from '../../../context/AuthContext';
import apiClient from '../../../api/apiClient';

const getStatusStyle = (status) => {
  switch ((status || 'PENDING').toUpperCase()) {
    case 'APPROVED':
      return 'border-emerald-400 bg-emerald-50 text-emerald-700';
    case 'REJECTED':
      return 'border-rose-400 bg-rose-50 text-rose-700';
    default:
      return 'border-amber-400 bg-amber-50 text-amber-800';
  }
};

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-extrabold ${getStatusStyle(status)}`}
    >
      <ShieldCheck size={12} />
      {status || 'PENDING'}
    </span>
  );
}

export default function PartnerDashboardPage() {
  const { user, authLoading, logoutCustomer } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [vehicles, setVehicles] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const hasToken = Boolean(localStorage.getItem('tourflo_user_token'));

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const [profileRes, vehicleRes, documentRes] = await Promise.all([
        apiClient.get('/owner/profile'),
        apiClient.get('/owner/vehicles'),
        apiClient.get('/owner/documents'),
      ]);

      setProfile(profileRes.data);
      setVehicles(Array.isArray(vehicleRes.data) ? vehicleRes.data : []);
      setDocuments(Array.isArray(documentRes.data) ? documentRes.data : []);
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) {
        logoutCustomer();
        navigate('/partner/login', { replace: true });
      } else {
        setError(
          err.response?.data?.message || 'Unable to load partner dashboard.'
        );
      }
    } finally {
      setLoading(false);
    }
  }, [logoutCustomer, navigate]);

  useEffect(() => {
    if (!authLoading && (user || hasToken)) {
      loadDashboard();
    }
  }, [authLoading, user, hasToken, loadDashboard]);

  if (authLoading || (hasToken && !profile && loading)) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <RefreshCw size={28} className="animate-spin text-[#0B1F3A]" />
      </div>
    );
  }

  if (!user && !hasToken) {
    return <Navigate to="/partner/login" replace />;
  }

  const approvedVehicles = vehicles.filter(
    (v) => v.verificationStatus === 'APPROVED'
  ).length;

  const pendingVehicles = vehicles.filter(
    (v) => v.verificationStatus === 'PENDING'
  ).length;

  const pendingDocuments = documents.filter(
    (d) => d.verificationStatus === 'PENDING'
  ).length;

  const stats = [
    {
      label: 'Total Vehicles',
      sub: 'Registered in fleet',
      value: vehicles.length,
      icon: CarFront,
      border: 'border-slate-300',
      iconBg: 'bg-slate-100 text-[#0B1F3A]',
    },
    {
      label: 'Approved Vehicles',
      sub: 'Ready for dispatch',
      value: approvedVehicles,
      icon: CheckCircle2,
      border: 'border-emerald-400',
      iconBg: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Pending Vehicles',
      sub: 'Under admin review',
      value: pendingVehicles,
      icon: Clock,
      border: 'border-amber-400',
      iconBg: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Pending Documents',
      sub: 'Awaiting verification',
      value: pendingDocuments,
      icon: FileText,
      border: 'border-sky-400',
      iconBg: 'bg-sky-50 text-sky-700',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Action Bar (Single Refresh Control) */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-black text-[#0B1F3A] sm:text-xl">
            Overview
          </h2>
          <p className="text-xs text-slate-500">
            Live summary of your fleet &amp; account status
          </p>
        </div>

        <button
          type="button"
          onClick={loadDashboard}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-[#0B1F3A] transition hover:border-[#0B1F3A] disabled:opacity-50"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 p-3.5 text-xs font-semibold text-rose-700">
          <AlertCircle size={16} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 4 KPI Stat Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className={`flex items-center justify-between rounded-xl border ${item.border} bg-white p-4`}
            >
              <div>
                <p className="text-xs font-extrabold text-slate-600">
                  {item.label}
                </p>
                <p className="mt-1 text-2xl font-black text-[#0B1F3A]">
                  {item.value}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">{item.sub}</p>
              </div>

              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${item.iconBg}`}
              >
                <Icon size={20} />
              </div>
            </div>
          );
        })}
      </section>

      {/* Owner Profile & Verification Card */}
      <section className="rounded-2xl border border-slate-300 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0B1F3A] text-amber-400">
              <Building2 size={20} />
            </div>
            <div>
              <h3 className="text-sm font-black text-[#0B1F3A] sm:text-base">
                Owner Profile &amp; Verification
              </h3>
              <p className="text-xs text-slate-500">
                Registered business &amp; contact details
              </p>
            </div>
          </div>

          <StatusBadge status={profile?.verificationStatus} />
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 text-xs sm:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5">
            <span className="block text-[11px] font-bold uppercase text-slate-400">
              Partner Name
            </span>
            <span className="mt-1 block truncate text-sm font-extrabold text-[#0B1F3A]">
              {profile?.name || user?.name || '—'}
            </span>
          </div>

          <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5">
            <span className="block text-[11px] font-bold uppercase text-slate-400">
              Email Address
            </span>
            <span className="mt-1 block truncate text-sm font-extrabold text-[#0B1F3A]">
              {profile?.email || user?.email || '—'}
            </span>
          </div>

          <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5">
            <span className="block text-[11px] font-bold uppercase text-slate-400">
              Mobile Number
            </span>
            <span className="mt-1 block text-sm font-extrabold text-[#0B1F3A]">
              {profile?.phone || '—'}
            </span>
          </div>

          <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5">
            <span className="block text-[11px] font-bold uppercase text-slate-400">
              Owner Type
            </span>
            <span className="mt-1 block text-sm font-extrabold text-[#0B1F3A]">
              {profile?.ownerType || '—'}
            </span>
          </div>

          <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5">
            <span className="block text-[11px] font-bold uppercase text-slate-400">
              Operating City
            </span>
            <span className="mt-1 block text-sm font-extrabold text-[#0B1F3A]">
              {profile?.city || '—'}
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}