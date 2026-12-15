import { Link } from 'react-router-dom';
import {
  CarFront,
  Users,
  CalendarDays,
  Fuel,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';

const statusStyles = {
  APPROVED: 'border-emerald-300 bg-emerald-50 text-emerald-700',
  REJECTED: 'border-rose-300 bg-rose-50 text-rose-700',
  PENDING: 'border-amber-300 bg-amber-50 text-amber-800',
};

export default function VehicleCard({ vehicle }) {
  const status = (vehicle.verificationStatus || 'PENDING').toUpperCase();

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-300 bg-white p-4 transition hover:border-amber-400">
      <div>
        {/* Top Icon & Status Badge */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B1F3A] text-amber-400">
            <CarFront size={20} />
          </div>

          <span
            className={`rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold ${
              statusStyles[status] || statusStyles.PENDING
            }`}
          >
            {status}
          </span>
        </div>

        {/* Vehicle Title & Reg No */}
        <h3 className="mt-3 text-base font-black text-[#0B1F3A]">
          {vehicle.vehicleName} {vehicle.vehicleModel}
        </h3>

        <p className="mt-0.5 font-mono text-xs font-bold text-slate-500">
          {vehicle.registrationNumber || '—'}
        </p>

        {/* Specs Grid */}
        <div className="mt-3.5 grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-3">
          <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-2.5">
            <p className="text-[10px] font-bold uppercase text-slate-400">Category</p>
            <p className="mt-0.5 truncate text-xs font-extrabold text-[#0B1F3A]">
              {vehicle.vehicleCategory || '—'}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-2.5">
            <p className="text-[10px] font-bold uppercase text-slate-400">Capacity</p>
            <p className="mt-0.5 flex items-center gap-1 text-xs font-extrabold text-[#0B1F3A]">
              <Users size={13} className="text-amber-600" />
              {vehicle.seatingCapacity || '—'} seats
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-2.5">
            <p className="text-[10px] font-bold uppercase text-slate-400">Mfg. Year</p>
            <p className="mt-0.5 flex items-center gap-1 text-xs font-extrabold text-[#0B1F3A]">
              <CalendarDays size={13} className="text-amber-600" />
              {vehicle.manufacturingYear || '—'}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-2.5">
            <p className="text-[10px] font-bold uppercase text-slate-400">Fuel Type</p>
            <p className="mt-0.5 flex items-center gap-1 text-xs font-extrabold text-[#0B1F3A]">
              <Fuel size={13} className="text-amber-600" />
              {vehicle.fuelType || '—'}
            </p>
          </div>
        </div>

        {/* Admin Remarks */}
        {vehicle.adminRemarks && (
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-2.5 text-[11px] text-rose-700">
            <AlertCircle size={14} className="mt-0.5 shrink-0" />
            <div>
              <strong>Admin Remarks:</strong> {vehicle.adminRemarks}
            </div>
          </div>
        )}
      </div>

      {/* Action Link */}
      <Link
        to={`/partner/vehicles/${vehicle.id}`}
        className="mt-4 flex items-center justify-between rounded-xl border border-slate-300 bg-[#F8FAFC] px-3.5 py-2.5 text-xs font-extrabold text-[#0B1F3A] transition hover:border-amber-400 hover:bg-amber-400"
      >
        <span>View Vehicle &amp; Documents</span>
        <ArrowRight size={15} />
      </Link>
    </div>
  );
}
