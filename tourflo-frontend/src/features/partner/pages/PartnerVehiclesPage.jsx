
import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Plus, CarFront, RefreshCw } from 'lucide-react';

import { useAuth } from '../../../context/AuthContext';
import apiClient from '../../../api/apiClient';
import VehicleCard from '../components/VehicleCard';

export default function PartnerVehiclesPage() {
  const { user, authLoading } = useAuth();

  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadVehicles = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await apiClient.get('/owner/vehicles');

      setVehicles(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load vehicles.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && user) {
      loadVehicles();
    }
  }, [authLoading, user, loadVehicles]);

  if (authLoading || (user && loading)) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <RefreshCw className="animate-spin text-blue-700" size={28} />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/partner/login" replace />;
  }

  return (
    <div className="space-y-6">

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            My Vehicles
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            View and manage all your registered vehicles.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={loadVehicles}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold hover:bg-gray-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <Link
            to="/partner/vehicles/add"
            className="flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
          >
            <Plus size={17} />
            Add Vehicle
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {!error && vehicles.length > 0 && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {vehicles.map((vehicle) => (
            <VehicleCard
              key={vehicle.id}
              vehicle={vehicle}
            />
          ))}
        </div>
      )}

      {!error && vehicles.length === 0 && (
        <div className="rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center">
          <CarFront size={45} className="mx-auto text-gray-300" />

          <h3 className="mt-4 text-lg font-bold text-gray-900">
            No Vehicles Found
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            You haven't registered any vehicles yet.
          </p>

          <Link
            to="/partner/vehicles/add"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800"
          >
            <Plus size={17} />
            Register Your First Vehicle
          </Link>
        </div>
      )}

    </div>
  );
}
