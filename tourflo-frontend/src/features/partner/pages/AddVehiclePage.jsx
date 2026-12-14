
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';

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
        manufacturingYear: vehicle.manufacturingYear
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
    <div className="mx-auto max-w-5xl space-y-6">

      <div>
        <Link
          to="/partner/vehicles"
          className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-blue-700"
        >
          <ArrowLeft size={17} />
          Back to Vehicles
        </Link>

        <h1 className="mt-4 text-2xl font-bold text-gray-900">
          Register New Vehicle
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Add vehicle information and upload its required documents.
        </p>
      </div>

      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <CheckCircle2 size={19} />
          {success}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <VehicleForm
        onSubmit={handleSubmit}
        saving={saving}
      />

    </div>
  );
}
