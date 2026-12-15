import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Plus, CarFront, RefreshCw, AlertCircle } from 'lucide-react';

import { useAuth } from '../../../context/AuthContext';
import apiClient from '../../../api/apiClient';
import VehicleCard from '../components/VehicleCard';

export default function PartnerVehiclesPage() {
  const { user, authLoading } = useAuth();

  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const hasToken = Boolean(localStorage.getItem('tourflo_user_token'));

  const loadVehicles = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await apiClient.get('/owner/vehicles');
      setVehicles(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load vehicles.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && (user || hasToken)) {
      loadVehicles();
    }
  }, [authLoading, user, hasToken, loadVehicles]);

  if (authLoading || (hasToken && loading && vehicles.length === 0)) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <RefreshCw className="animate-spin text-[#0B1F3A]" size={26} />
      </div>
    );
  }

  if (!user && !hasToken) {
    return <Navigate to="/partner/login" replace />;
  }

  return (
    <div className="space-y-4">
      {/* Compact Header */}
      <div className="flex flex-col justify-between gap-3 border-b border-slate-200 pb-3 sm:flex-row sm:items-center">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-widest text-amber-600">
            Fleet Directory
          </p>
          <h2 className="text-lg font-black text-[#0B1F3A] sm:text-xl">
            My Vehicles
          </h2>
          <p className="text-xs text-slate-500">
            View and manage all your registered vehicles ({vehicles.length}).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadVehicles}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-[#0B1F3A] transition hover:border-[#0B1F3A] disabled:opacity-50"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>

          <Link
            to="/partner/vehicles/add"
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500 bg-amber-400 px-3.5 py-2 text-xs font-extrabold text-[#0B1F3A] transition hover:bg-amber-300"
          >
            <Plus size={14} strokeWidth={2.5} />
            <span>Add Vehicle</span>
          </Link>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
          <AlertCircle size={15} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!error && vehicles.length > 0 && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {vehicles.map((vehicle) => (
            <VehicleCard key={vehicle.id} vehicle={vehicle} />
          ))}
        </div>
      )}

      {!error && vehicles.length === 0 && (
        <div className="rounded-2xl border border-slate-300 bg-white px-5 py-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0B1F3A] text-amber-400">
            <CarFront size={24} />
          </div>

          <h3 className="mt-3 text-sm font-black text-[#0B1F3A]">
            No Vehicles Found
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            You haven&apos;t registered any vehicles yet.
          </p>

          <Link
            to="/partner/vehicles/add"
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-amber-500 bg-amber-400 px-4 py-2.5 text-xs font-extrabold text-[#0B1F3A] transition hover:bg-amber-300"
          >
            <Plus size={14} strokeWidth={2.5} />
            <span>Register Your First Vehicle</span>
          </Link>
        </div>
      )}
    </div>
  );
}
