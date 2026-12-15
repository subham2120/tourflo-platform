import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';

import VehicleForm from '../components/VehicleForm';
import partnerService from '../services/partnerService';

export default function AddVehiclePage() {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async ({ vehicle, documents }) => {
    setSaving(true);
    setError('');
    setSuccess('');

    let createdVehicle = null;

    try {
      // Step 1: Create vehicle
      const response = await partnerService.createVehicle({
        vehicleCategory: vehicle.vehicleCategory,
        registrationNumber: vehicle.registrationNumber,
        vehicleName: vehicle.vehicleName,
        vehicleModel: vehicle.vehicleModel,
        seatingCapacity: vehicle.seatingCapacity,
        fuelType: vehicle.fuelType,
        manufacturingYear: vehicle.manufacturingYear,
      });

      createdVehicle = response.data;

      // Step 2: Upload vehicle documents
      for (const [documentType, files] of Object.entries(documents)) {
        for (const file of files) {
          await partnerService.uploadDocument(
            documentType,
            file,
            createdVehicle.id
          );
        }
      }

      setSuccess('Vehicle and all documents registered successfully.');

      setTimeout(() => {
        navigate(`/partner/vehicles/${createdVehicle.id}`);
      }, 1000);
    } catch (err) {
      if (createdVehicle) {
        setError(
          `Vehicle #${createdVehicle.id} was created, but document upload failed. ` +
            'Open its details page and check the uploaded documents before registering another vehicle. ' +
            (err.response?.data?.message || err.message)
        );
      } else {
        setError(
          err.response?.data?.message ||
            'Unable to register vehicle. Please try again.'
        );
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      {/* Compact Header */}
      <div className="flex flex-col justify-between gap-2 border-b border-slate-200 pb-3 sm:flex-row sm:items-center">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-widest text-amber-600">
            Fleet Registration
          </p>
          <h1 className="text-lg font-black text-[#0B1F3A] sm:text-xl">
            Register New Vehicle
          </h1>
          <p className="text-xs text-slate-500">
            Add vehicle information and upload its required documents.
          </p>
        </div>

        <Link
          to="/partner/vehicles"
          className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-[#0B1F3A] transition hover:border-[#0B1F3A]"
        >
          <ArrowLeft size={14} />
          <span>Back to Vehicles</span>
        </Link>
      </div>

      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-xs font-semibold text-emerald-700">
          <CheckCircle2 size={15} className="shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <VehicleForm onSubmit={handleSubmit} saving={saving} />
    </div>
  );
}
