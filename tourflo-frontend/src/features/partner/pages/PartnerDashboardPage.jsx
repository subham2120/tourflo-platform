
import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  CarFront,
  CheckCircle2,
  Clock,
  FileText,
  Plus,
  RefreshCw,
  ArrowRight,
  Building2
} from 'lucide-react';

import { useAuth } from '../../../context/AuthContext';
import apiClient from '../../../api/apiClient';

const getStatusStyle = (status) => {
  switch ((status || 'PENDING').toUpperCase()) {
    case 'APPROVED':
      return 'bg-emerald-50 text-emerald-700';
    case 'REJECTED':
      return 'bg-red-50 text-red-700';
    default:
      return 'bg-amber-50 text-amber-700';
  }
};

function StatusBadge({ status }) {
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-bold ${getStatusStyle(status)}`}>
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

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const [profileRes, vehicleRes, documentRes] = await Promise.all([
        apiClient.get('/owner/profile'),
        apiClient.get('/owner/vehicles'),
        apiClient.get('/owner/documents')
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
          err.response?.data?.message ||
          'Unable to load partner dashboard.'
        );
      }
    } finally {
      setLoading(false);
    }
  }, [logoutCustomer, navigate]);

  useEffect(() => {
    if (!authLoading && user) {
      loadDashboard();
    }
  }, [authLoading, user, loadDashboard]);

  if (authLoading || (user && loading)) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <RefreshCw size={30} className="animate-spin text-blue-700" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/partner/login" replace />;
  }

  const approvedVehicles = vehicles.filter(
    (vehicle) => vehicle.verificationStatus === 'APPROVED'
  ).length;

  const pendingVehicles = vehicles.filter(
    (vehicle) => vehicle.verificationStatus === 'PENDING'
  ).length;

  const pendingDocuments = documents.filter(
    (doc) => doc.verificationStatus === 'PENDING'
  ).length;

  const stats = [
    {
      label: 'Total Vehicles',
      value: vehicles.length,
      icon: CarFront,
      color: 'bg-blue-50 text-blue-700'
    },
    {
      label: 'Approved Vehicles',
      value: approvedVehicles,
      icon: CheckCircle2,
      color: 'bg-emerald-50 text-emerald-700'
    },
    {
      label: 'Pending Vehicles',
      value: pendingVehicles,
      icon: Clock,
      color: 'bg-amber-50 text-amber-700'
    },
    {
      label: 'Pending Documents',
      value: pendingDocuments,
      icon: FileText,
      color: 'bg-purple-50 text-purple-700'
    }
  ];

  return (
    <div className="space-y-7">

      {/* Welcome Section */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-gray-500">Welcome back,</p>

          <h2 className="mt-1 text-2xl font-bold text-gray-900">
            {profile?.name || user?.name || 'Partner'}
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Manage your vehicles and documents from one place.
          </p>
        </div>

        <button
          type="button"
          onClick={loadDashboard}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </section>

      {/* Error Message */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-2xl border border-gray-200 bg-white p-5"
            >
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.color}`}>
                <Icon size={21} />
              </div>

              <h3 className="mt-4 text-2xl font-bold text-gray-900">
                {item.value}
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                {item.label}
              </p>
            </div>
          );
        })}
      </section>

      {/* Profile and Quick Actions */}
      <section className="grid gap-5 lg:grid-cols-2">

        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <Building2 size={22} />
            </div>

            <div>
              <h3 className="font-bold text-gray-900">Owner Profile</h3>
              <p className="text-xs text-gray-500">Your registered information</p>
            </div>
          </div>

          <div className="mt-6 space-y-4 text-sm">
            <div className="flex justify-between gap-3">
              <span className="text-gray-500">Name</span>
              <span className="font-semibold text-gray-800">
                {profile?.name || '—'}
              </span>
            </div>

            <div className="flex justify-between gap-3">
              <span className="text-gray-500">Email</span>
              <span className="break-all text-right font-semibold text-gray-800">
                {profile?.email || '—'}
              </span>
            </div>

            <div className="flex justify-between gap-3">
              <span className="text-gray-500">Phone</span>
              <span className="font-semibold text-gray-800">
                {profile?.phone || '—'}
              </span>
            </div>

            <div className="flex justify-between gap-3">
              <span className="text-gray-500">Owner Type</span>
              <span className="font-semibold text-gray-800">
                {profile?.ownerType || '—'}
              </span>
            </div>

            <div className="flex justify-between gap-3">
              <span className="text-gray-500">City</span>
              <span className="font-semibold text-gray-800">
                {profile?.city || '—'}
              </span>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-4">
            <span className="text-sm font-semibold text-gray-700">
              Owner Verification
            </span>
            <StatusBadge status={profile?.verificationStatus} />
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <h3 className="font-bold text-gray-900">Quick Actions</h3>
          <p className="mt-1 text-sm text-gray-500">
            Manage your partner account.
          </p>

          <div className="mt-5 space-y-3">

            <Link
              to="/partner/vehicles/add"
              className="flex items-center justify-between rounded-xl border border-gray-200 p-4 transition hover:border-blue-300 hover:bg-blue-50/40"
            >
              <div className="flex items-center gap-3">
                <Plus className="text-blue-700" />
                <span className="text-sm font-semibold text-gray-800">
                  Register New Vehicle
                </span>
              </div>
              <ArrowRight size={18} className="text-gray-400" />
            </Link>

            <Link
              to="/partner/vehicles"
              className="flex items-center justify-between rounded-xl border border-gray-200 p-4 transition hover:border-blue-300 hover:bg-blue-50/40"
            >
              <div className="flex items-center gap-3">
                <CarFront className="text-blue-700" />
                <span className="text-sm font-semibold text-gray-800">
                  View My Vehicles
                </span>
              </div>
              <ArrowRight size={18} className="text-gray-400" />
            </Link>

            <Link
              to="/partner/documents"
              className="flex items-center justify-between rounded-xl border border-gray-200 p-4 transition hover:border-blue-300 hover:bg-blue-50/40"
            >
              <div className="flex items-center gap-3">
                <FileText className="text-blue-700" />
                <span className="text-sm font-semibold text-gray-800">
                  Owner Documents
                </span>
              </div>
              <ArrowRight size={18} className="text-gray-400" />
            </Link>

          </div>
        </div>
      </section>

      {/* Recent Vehicles */}
      <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-gray-900">Recent Vehicles</h3>
            <p className="mt-1 text-xs text-gray-500">
              Your recently registered vehicles
            </p>
          </div>

          <Link
            to="/partner/vehicles"
            className="text-sm font-semibold text-blue-700 hover:underline"
          >
            View All
          </Link>
        </div>

        {vehicles.length === 0 ? (
          <div className="py-10 text-center">
            <CarFront size={35} className="mx-auto text-gray-300" />

            <p className="mt-3 font-semibold text-gray-700">
              No vehicles registered yet
            </p>

            <p className="mt-1 text-sm text-gray-500">
              Register your first vehicle to get started.
            </p>

            <Link
              to="/partner/vehicles/add"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
            >
              <Plus size={17} />
              Add Vehicle
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {vehicles.slice(0, 5).map((vehicle) => (
              <div
                key={vehicle.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-gray-100 p-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gray-100 text-gray-600">
                    <CarFront size={21} />
                  </div>

                  <div>
                    <h4 className="font-semibold text-gray-900">
                      {vehicle.vehicleName} {vehicle.vehicleModel}
                    </h4>

                    <p className="mt-1 text-xs text-gray-500">
                      {vehicle.registrationNumber}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <StatusBadge status={vehicle.verificationStatus} />

                  <Link
                    to={`/partner/vehicles/${vehicle.id}`}
                    className="text-sm font-semibold text-blue-700 hover:underline"
                  >
                    Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

    </div>
  );
}
