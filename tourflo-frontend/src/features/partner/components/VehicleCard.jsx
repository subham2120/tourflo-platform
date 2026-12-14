
import { Link } from 'react-router-dom';
import {
  CarFront,
  Users,
  CalendarDays,
  Fuel,
  ArrowRight
} from 'lucide-react';

const statusStyles = {
  APPROVED: 'bg-emerald-50 text-emerald-700',
  REJECTED: 'bg-red-50 text-red-700',
  PENDING: 'bg-amber-50 text-amber-700'
};

export default function VehicleCard({ vehicle }) {
  const status = (vehicle.verificationStatus || 'PENDING').toUpperCase();

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 transition hover:-translate-y-1 hover:shadow-md">

      <div className="flex items-start justify-between gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
          <CarFront size={24} />
        </div>

        <span className={`rounded-full px-3 py-1 text-xs font-bold ${
          statusStyles[status] || statusStyles.PENDING
        }`}>
          {status}
        </span>
      </div>

      <h3 className="mt-4 text-lg font-bold text-gray-900">
        {vehicle.vehicleName} {vehicle.vehicleModel}
      </h3>

      <p className="mt-1 text-sm font-medium text-gray-500">
        {vehicle.registrationNumber}
      </p>

      <div className="mt-5 grid grid-cols-2 gap-4 border-t border-gray-100 pt-4">

        <div>
          <p className="text-xs text-gray-400">Category</p>
          <p className="mt-1 text-sm font-semibold text-gray-800">
            {vehicle.vehicleCategory || '—'}
          </p>
        </div>

        <div>
          <p className="text-xs text-gray-400">Seating Capacity</p>
          <p className="mt-1 flex items-center gap-1 text-sm font-semibold text-gray-800">
            <Users size={15} />
            {vehicle.seatingCapacity || '—'} seats
          </p>
        </div>

        <div>
          <p className="text-xs text-gray-400">Manufacturing Year</p>
          <p className="mt-1 flex items-center gap-1 text-sm font-semibold text-gray-800">
            <CalendarDays size={15} />
            {vehicle.manufacturingYear || '—'}
          </p>
        </div>

        <div>
          <p className="text-xs text-gray-400">Fuel Type</p>
          <p className="mt-1 flex items-center gap-1 text-sm font-semibold text-gray-800">
            <Fuel size={15} />
            {vehicle.fuelType || '—'}
          </p>
        </div>

      </div>

      {vehicle.adminRemarks && (
        <div className="mt-4 rounded-lg bg-red-50 p-3 text-xs text-red-700">
          <strong>Admin Remarks:</strong> {vehicle.adminRemarks}
        </div>
      )}

      <Link
        to={`/partner/vehicles/${vehicle.id}`}
        className="mt-5 flex items-center justify-between rounded-xl bg-gray-50 px-4 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-50"
      >
        View Vehicle & Documents
        <ArrowRight size={17} />
      </Link>

    </div>
  );
}
